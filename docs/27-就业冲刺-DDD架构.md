---
title: "DDD架构"
---

#  为什么需要 DDD？
## 传统三层架构的痛点
先看一个典型的传统三层架构代码：

```java
@Controller
public class OrderController { ... }

@Service
public class OrderService {
    // 下单/取消/支付 全堆这里
    public void createOrder() { ... }
    public void cancelOrder() { ... }
    public void payOrder() { ... }
}

@Repository
public class OrderDao { ... }
```

**致命问题：**

1. 所有业务逻辑堆砌在 Service 层，类动辄几千行
2. 业务规则散落各处，校验重复、隐藏 bug 多
3. 改一个功能牵连全局，上线风险高
4. 新人看不懂业务边界，维护成本爆炸

## 什么是贫血模型
传统三层架构中，实体类通常只有 getter/setter，没有业务行为，这叫**贫血模型**：

```java
// 贫血 Bean：只有 get/set，没业务规则
public class Order {
    private Long id;
    private String status;
    // 只有 getter/setter...
}

// 业务规则全散在 Service 里
@Service
public class OrderService {
    public void cancel(Long orderId) {
        Order dbOrder = repo.selectById(orderId);
        if("PAID".equals(dbOrder.getStatus())){
            throw new Exception("不能取消");
        }
        dbOrder.setStatus("CANCEL");
        repo.update(dbOrder);
    }
}
```

**问题本质：** 实体只是一张数据库表的映射，不会自己取消订单、自己支付订单。所有行为全靠外部 Service 指挥。改一个业务规则，要搜全项目、改 N 个地方。

## 三层架构的 Service 划分是"假业务划分"
传统三层：Controller（接请求）→ Service（堆逻辑）→ DAO（查库）

分多个 Service：`OrderService`、`UserService`、`PayService`，只是**文件名分开了**，内部还是：

+ 实体是贫血 Bean，只有 get/set，没业务规则
+ 核心校验、状态判断全散在 Service 里
+ 改一个业务规则，要搜全项目、改 N 个地方

更严重的是，三层 Service 没**边界约束**：`OrderService` 能直接调 `StockService`、改库存、改支付，没有**限界上下文**，业务边界是虚的，全靠程序员自觉。人一懒，跨域的逻辑乱堆，容易乱成一锅粥。

# DDD 是什么？
## 一句话定义
领域驱动设计（DDD）是一种**以业务为核心**的软件设计方法论，核心思想：

> **让代码结构严格对齐真实业务结构，用通用语言、明确边界、对象封装，去实现业务规则。**
>

DDD 核心追求：**让不懂技术的业务人员，能看懂代码的业务划分与核心规则。**

## 三层架构 vs DDD 架构
| **传统开发（三层架构）** | **DDD开发（业务驱动）** |
| --- | --- |
| 按技术分层：Controller → Service → DAO | 按业务边界拆分：订单域 / 商品域 / 用户域 / 支付域 |
| **技术优先**，业务迁就代码 | **业务优先**，用代码去**复刻**业务 |
| 围着数据库转 | 围着业务转 |


## 什么是"技术污染"
以下代码就是业务被技术污染了：

```java
// 被污染的领域对象
@Entity   // JPA框架污染
@Table(name="t_order") // 数据库表名污染
public class Order {
    @Id     // 主键注解污染
    private Long id;

    // 业务规则里还写Redis、MQ、SQL逻辑
    public void cancel(){
        redisTemplate.delete("order:"+id); // 缓存技术污染
        mqSender.send(xxx); // 消息技术污染
    }
}
```

**业务被技术污染的后果：**

+ 换数据库（MySQL→PG）、换框架（Spring→其他）、换中间件时，**核心业务规则要跟着改！**
+ 业务被技术绑死，这就是"技术污染业务"

# DDD 四层架构
## 四层架构概述
DDD 依靠四层架构画**绝对隔离墙**：

+ 把所有技术脏活，全赶到外层/底层；
+ 核心业务关在「领域层」里，不许技术进来捣乱。

四层分别是：

1. **接口层**：只挡 HTTP 请求（技术）
2. **应用层**：只管流程、事务、调接口（轻技术）
3. **领域层**：纯净土！只写业务，啥技术都不许碰
4. **基础设施层**：包揽所有脏活（DB、Redis、MQ、Feign）

> **用分层，把技术污染拦在外面，进不了核心业务。**
>

## 标准目录结构
订单限界上下文（Order Context）是一个独立的 SpringBoot 项目（一个独立的微服务）：

```text
com/company/biz/
├── OrderApplication.java  // main启动类
├── order/                // 限界上下文：订单域
│   ├── interfaces/       // 1.接口层（对外HTTP/RPC）
│   │   └── OrderController.java
│   ├── application/      // 2. 应用层（流程编排+事务），有@Service注解
│   │   └── OrderAppService.java
│   ├── domain/           // 3. 领域层（纯业务·无框架侵入），这是最核心的
│   │   ├── model/        // 模型层
│   │   │   ├── Order.java       // 聚合根实体
│   │   │   ├── OrderItem.java   // 聚合内的子实体
│   │   │   └── Money.java       // 值对象
│   │   ├── service/      // 领域服务（跨聚合复杂逻辑）
│   │   │   └── OrderSettleDomainService.java
│   │   └── repository/   // 仓储接口（无框架注解）
│   │       └── OrderRepository.java
│   └── infrastructure/   // 4. 基础设施层（技术实现），有 @Repository 注解
│       └── repository/impl/
│           └── OrderRepositoryImpl.java
```

## 第一层：用户接口层 (Interfaces Layer)
**路径：** `order/interfaces/`

**核心定位：** 系统的"大门"，负责处理外部请求（HTTP、RPC等），并将外部数据转化为应用层能懂的数据格式（通常不包含核心业务逻辑）。

`OrderController.java`：

+ **作用：** 接收前端或外部系统发来的 HTTP 请求。它负责解析参数、校验基本格式（如必填项），然后调用 `OrderAppService` 的方法。处理完毕后，负责将结果封装成统一的响应格式（如 JSON 或 RestResult）返回给客户端。
+ **注意：** 这里**不应该**出现复杂的业务判断（比如判断订单能不能被取消），所有的业务流转都委托给应用层。

## 第二层：应用层 (Application Layer)
**路径：** `order/application/`

**核心定位：** 系统的"调度中心"。负责**流程编排**和**事务控制**。它很薄，不包含核心业务规则，只负责把领域层的"积木"拼接起来完成一个用例。

`OrderAppService.java`：

+ **作用：** 编排具体的业务流程。例如"创建订单"：首先开启数据库事务（`@Transactional`），然后通过 `OrderRepository` 把数据库里的数据加载出来恢复成领域对象（`Order`），接着调用领域对象的方法（如 `order.create()`）执行核心业务逻辑，最后调用 `OrderRepository` 将状态持久化保存。
+ **注意：** 它是领域层的"客户"，本身没有任何业务状态，只负责组织业务动作、分配任务。

## 第三层：领域层 (Domain Layer) —— 绝对核心
**路径：** `order/domain/`

**核心定位：** 系统的"大脑"。包含所有的业务概念、规则和逻辑。**纯净无污染，不依赖任何框架（没有 **`@Service`**、没有 **`@Autowired`**）。**

**领域层严禁出现：**

+ Spring 注解：`@Service`、`@Component`
+ 数据库注解：`@Table`、`@Id`、`@Column`
+ 中间件：Redis、MQ、Feign、SQL
+ 任何框架依赖

纯净领域对象示例：

```java
// 纯Java，0框架、0DB、0中间件
public class Order {
    private Long id;
    private OrderStatus status;

    // 只有纯粹业务规则
    public void cancel(){
        if (OrderStatus.PAID.equals(this.status)) {
            throw new BusinessException("已支付订单不可取消");
        }
        this.status = OrderStatus.CANCELLED;
    }
}
```

这个类：

+ 脱离 Spring 能运行
+ 脱离 MySQL 能运行
+ 脱离 Redis/MQ 照样能跑业务逻辑

**业务就是业务，跟用啥技术没关系。**

**模型层 (**`model/`**)：**

+ `Order.java` **（聚合根·实体）**：整个订单业务的核心代表。它拥有全局唯一标识（订单号），并且**负责维护聚合内部的一致性**。外部想要修改订单里的数据，必须通过 `Order` 提供的业务方法（如 `addItem()`、`pay()`），由它来统筹安排，防止业务数据混乱。
+ `OrderItem.java` **（子实体）**：订单里的具体商品项。它有状态（如购买数量），但它不能独立存在，必须依附于 `Order` 这个聚合根。外部通常不能直接修改它，而是通过 `Order` 来操作。
+ `Money.java` **（值对象）**：表示金额。值对象没有唯一 ID，它是"不可变"的。如果你需要修改金额，不是去修改原对象，调用 Money 对象内部加减方法时，都会返回一个新的对象来替代旧对象。

**领域服务层 (**`service/`**)：**

+ `OrderSettleDomainService.java` **（跨聚合复杂逻辑）**：当某一个业务动作涉及到**本上下文内多个聚合根**，且逻辑复杂、放在任何一个单一实体里都不合适时，使用领域服务。例如"订单结算时同时扣减本域内的订单权益聚合"，它负责协调这些跨聚合的纯业务逻辑。

**仓储接口层 (**`repository/`**)：**

+ `OrderRepository.java` **（无框架注解）**：定义了怎么存取 `Order` 聚合（如 `save()`, `findById()`）。**注意，这只是个接口！** 它站在业务的角度认为："我只要把订单交给你，你就能帮我存起来"，它不关心底层到底是 MySQL 还是 MongoDB。

## 第四层：基础设施层 (Infrastructure Layer)
**路径：** `order/infrastructure/`

**核心定位：** 系统的"手脚"。负责提供技术实现，比如数据库读写、缓存、消息队列、第三方接口调用等。

`OrderRepositoryImpl.java`：

+ **作用：** 实现了领域层定义的 `OrderRepository` 接口。在这里，可以使用 MyBatis、JPA 或 JDBC 具体编写 SQL 语句，把领域层的 `Order` 对象转换成数据库表的数据（或者从表数据组装回 `Order` 对象）。
+ **注意：** 它依赖于领域层（实现其接口），而领域层完全不知道它的存在。

## 启动类
`OrderApplication.java`：Spring Boot 应用程序的启动入口，负责初始化 Spring 容器、加载配置等。它不在四层架构的业务流转内，但它是整个单体的"开关"。

## 数据流转（用户发起创建订单请求）
1. 请求到达 `OrderController`（接口层）
2. 转发给 `OrderAppService`（应用层），开启事务
3. 应用层调用 `OrderRepository` 接口，通过 `OrderRepositoryImpl`（基础设施层）查数据
4. 应用层调用 `Order.java`（领域层）的业务方法，执行价格计算、规则校验等核心逻辑
5. 应用层再通过 `OrderRepositoryImpl` 将最终状态存入数据库
6. 返回结果给前端

# DDD 两大核心：战略设计与战术设计
DDD 要解决的核心问题是：**代码结构怎么对齐业务结构**。这个"对齐"分两步走，缺一不可：

**第一步：先搞清楚业务长什么样。** 一个电商系统里，订单、库存、支付、用户是四块不同的事，各自的规则、术语、变化节奏都不一样。如果不先把这些边界划清楚，直接写代码，就会回到第一章的老路——所有逻辑堆在一起，Service 互相乱调。**这一步是"战略设计"：划分业务领地，明确每块地盘的边界、术语和协作方式。**

**第二步：再在每块地盘里把业务规则写对。** 边界划好了，订单域内部怎么表达"订单能取消、不能重复支付"这些规则？用什么对象承载？对象之间怎么关联？**这一步是"战术设计"：用实体、值对象、聚合、仓储这些建模工具，把业务规则内聚到对象里。**

两者的关系是：**战略定"在哪写"，战术定"怎么写"。** 战略错了，战术再精巧也是把好代码写进错误的结构；战术缺失，战略划得再漂亮，代码里还是贫血 Bean 满天飞。

## 战略设计（划边界）
### 限界上下文（Bounded Context）
**定义：** 独立的业务领地，领域名词、规则只在当前上下文生效，互不越界。

**举例（电商标准拆分）：**

+ 订单上下文：只负责下单、改单、取消、履约
+ 商品上下文：只负责上架、下架、库存、规格
+ 用户上下文：只负责注册、身份、权限、档案
+ 支付上下文：只负责扣款、退款、对账、流水

通俗理解：像公司部门，财务不管发货，仓储不管定价。

### 通用语言（Ubiquitous Language）
弄一套通用的语言，让**开发**、**产品**、**业务专家**共用一套名词；**代码里的类名、方法名，完全对齐业务话术，杜绝技术黑话**。

## 战术设计（落地编码）
战术设计有五个核心工具：

| **工具** | **详细说明** |
| --- | --- |
| **实体** | 有唯一身份标识（ID），生命周期内状态会变化，所有围绕自身状态的业务规则内聚在实体方法里；外部不能直接 set 状态，必须走业务方法 |
| **值对象** | 没有 ID，不可变，只用来描述某个概念（金额、地址、日期区间）；修改值就是造新对象，不修改原对象 |
| **聚合 / 聚合根** | 聚合是一组强关联、业务上不可拆分的对象集群；
聚合根是这组对象的唯一对外入口，外部只能通过聚合根方法操作内部子对象，禁止绕过根直接改子实体 |
| **领域服务** | 当一条业务规则涉及多个聚合、无法归属到任何一个聚合根时，抽成领域服务进行协调； |
| **仓储** | 领域层只定义纯接口（无框架注解），基础设施层去实现；以聚合为单位整体存取，不是以单张表或单个子实体为单位 |


# DDD 架构项目实战
## IDEA 创建项目步骤
### 项目 1：商品域（product-service）
1. IDEA 菜单：**File → New → Project**
2. 左侧选 **Spring Boot**
3. 填写：
    - **Name**：`product-service`
    - **Group**：`com.example`
    - **Artifact**：`product-service`
    - **Package name**：`com.example.product`
    - **JDK**：21
    - **Java**：21
    - **Packaging**：Jar
4. 点 **Next**
5. Spring Boot 版本选 **4.0.x**（4.0.4 或更高均可）
6. 依赖勾选：**Spring Web**
7. 点 **Create**

### 项目 2：订单域（order-service）
同上，参数改为：

+ **Name**：`order-service`
+ **Artifact**：`order-service`
+ **Package name**：`com.example.order`
+ 依赖同样只勾 **Spring Web**

## 商品域（product-service）完整代码
### pom.xml
```xml
&lt;?xml version="1.0" encoding="UTF-8"?&gt;

    &lt;modelVersion&gt;4.0.0&lt;/modelVersion&gt;
    
        &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
        &lt;artifactId&gt;spring-boot-starter-parent&lt;/artifactId&gt;
        &lt;version&gt;4.1.2&lt;/version&gt;
        &lt;relativePath/&gt;
    
    &lt;groupId&gt;com.example&lt;/groupId&gt;
    &lt;artifactId&gt;product-service&lt;/artifactId&gt;
    &lt;version&gt;0.0.1-SNAPSHOT&lt;/version&gt;
    &lt;name&gt;product-service&lt;/name&gt;
    &lt;description&gt;product-service&lt;/description&gt;
    
        &lt;java.version&gt;21&lt;/java.version&gt;
    
    &lt;dependencies&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
            &lt;artifactId&gt;spring-boot-starter-webmvc&lt;/artifactId&gt;
        &lt;/dependency&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
            &lt;artifactId&gt;spring-boot-starter-webmvc-test&lt;/artifactId&gt;
            &lt;scope&gt;test&lt;/scope&gt;
        &lt;/dependency&gt;
    &lt;/dependencies&gt;
    &lt;build&gt;
        
            
                &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
                &lt;artifactId&gt;spring-boot-maven-plugin&lt;/artifactId&gt;
            
        
    &lt;/build&gt;


```

### 启动类
```java
package com.example.product;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class ProductApplication {
    public static void main(String[] args) {
        SpringApplication.run(ProductApplication.class, args);
    }
}
```

### 领域层：聚合根 Product（纯业务，无框架注解）
```java
package com.example.product.domain.model;

/**
 * 商品聚合根。纯业务对象，不依赖任何框架。
 * 业务规则：价格、库存不能为负；扣减库存时不能超过现有库存。
 */
public class Product {

    private Long id;
    private String name;
    private int stock;
    private long priceCents; // 价格用“分”存储，避免浮点误差

    private Product() {
    }

    /**
     * 工厂方法：统一创建入口，内置校验
     */
    public static Product create(String name, int stock, long priceCents) {
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("商品名称不能为空");
        }
        if (stock &lt; 0) throw new IllegalArgumentException("库存不能为负");
        if (priceCents &lt; 0) throw new IllegalArgumentException("价格不能为负");
        Product p = new Product();
        p.name = name;
        p.stock = stock;
        p.priceCents = priceCents;
        return p;
    }

    /**
     * 业务行为：扣减库存。库存不足时抛异常。
     */
    public void deductStock(int quantity) {
        if (quantity <= 0) throw new IllegalArgumentException("扣减数量必须大于 0");
        if (this.stock &lt; quantity) {
            throw new IllegalStateException("库存不足，当前：" + this.stock);
        }
        this.stock -= quantity;
    }

    /**
     * 仅供基础设施层回填 ID
     */
    public void assignId(Long id) {
        this.id = id;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public int getStock() {
        return stock;
    }

    public long getPriceCents() {
        return priceCents;
    }
}
```

### 领域层：仓储接口
```java
package com.example.product.domain.repository;

import com.example.product.domain.model.Product;

import java.util.List;

/**
 * 领域层只定义接口，不关心底层是 MySQL 还是内存。
 */
public interface ProductRepository {
    Product findById(Long id);

    List findAll();

    void save(Product product);
}
```

### 应用层：流程编排
```java
package com.example.product.application;

import com.example.product.domain.model.Product;
import com.example.product.domain.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 应用层只做编排：取聚合 → 调领域方法 → 存回去。不写业务规则。
 */
@Service
public class ProductAppService {

    private final ProductRepository productRepository;

    public ProductAppService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public Product findById(Long id) {
        Product p = productRepository.findById(id);
        if (p == null) throw new IllegalArgumentException("商品不存在：" + id);
        return p;
    }

    public List findAll() {
        return productRepository.findAll();
    }

    public Product create(String name, int stock, long priceCents) {
        Product p = Product.create(name, stock, priceCents);
        productRepository.save(p);
        return p;
    }

    /**
     * 扣库存：应用层取聚合 → 调领域方法 → 保存
     */
    public void deductStock(Long productId, int quantity) {
        Product product = findById(productId);
        product.deductStock(quantity);
        productRepository.save(product);
    }
}
```

### 接口层：HTTP API
```java
package com.example.product.interfaces;

import com.example.product.application.ProductAppService;
import com.example.product.domain.model.Product;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 商品域对外接口。订单域通过 HTTP Interface 调用这些路径。
 */
@RestController
@RequestMapping("/api/v1/products")
public class ProductController {

    private final ProductAppService productAppService;

    public ProductController(ProductAppService productAppService) {
        this.productAppService = productAppService;
    }

    @GetMapping("/{id}")
    public Product findById(@PathVariable Long id) {
        return productAppService.findById(id);
    }

    @GetMapping
    public List findAll() {
        return productAppService.findAll();
    }

    @PostMapping
    public Product create(@RequestParam String name, @RequestParam int stock, @RequestParam long priceCents) {
        return productAppService.create(name, stock, priceCents);
    }

    @PostMapping("/{id}/deduct")
    public void deductStock(@PathVariable Long id, @RequestParam int quantity) {
        productAppService.deductStock(id, quantity);
    }
}
```

### 基础设施层：内存仓储
```java
package com.example.product.infrastructure.repository.impl;

import com.example.product.domain.model.Product;
import com.example.product.domain.repository.ProductRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

/**
 * 用内存 Map 模拟的数据库哈。
 */
@Repository
public class ProductRepositoryImpl implements ProductRepository {

    private final Map&lt;Long, Product&gt; store = new ConcurrentHashMap<>();
    private final AtomicLong idGen = new AtomicLong(1);

    @Override
    public Product findById(Long id) {
        return store.get(id);
    }

    @Override
    public List findAll() {
        return List.copyOf(store.values());
    }

    @Override
    public void save(Product product) {
        if (product.getId() == null) {
            product.assignId(idGen.getAndIncrement()); // 模拟自增 ID
        }
        store.put(product.getId(), product);
        System.out.println("[商品域] 保存：" + product.getId() + " - " + product.getName() + "，库存：" + product.getStock());
    }
}
```

### application.yml
```yaml
server:
  port: 8081

spring:
  application:
    name: product-service
```



**写完代码，你的疑问是：这不还是三层架构吗，就改了个包名：**

在传统三层架构里，`application` 层的 Service 里肯定塞满了 if-else 的库存校验；但在真正的 DDD 里，核心业务规则全部锁死在 `domain` 层的 `Product` 实体内部（比如 `deductStock()` 方法自己判断库存够不够并抛异常），而 `application` 层变成了一个毫无业务判断的“跑腿指挥官”，只负责机械地查数据、喊一句 `product.deductStock()`、然后保存。

只要核心规则不在 Service 里，而是在纯粹的实体里，并且技术细节完全被挡在核心之外，它就已经彻底脱离了传统三层架构了。

## 订单域（order-service）完整代码
### pom.xml
```xml
&lt;?xml version="1.0" encoding="UTF-8"?&gt;

    &lt;modelVersion&gt;4.0.0&lt;/modelVersion&gt;
    
        &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
        &lt;artifactId&gt;spring-boot-starter-parent&lt;/artifactId&gt;
        &lt;version&gt;4.1.2&lt;/version&gt;
        &lt;relativePath/&gt;
    
    &lt;groupId&gt;com.example&lt;/groupId&gt;
    &lt;artifactId&gt;order-service&lt;/artifactId&gt;
    &lt;version&gt;0.0.1-SNAPSHOT&lt;/version&gt;
    &lt;name&gt;order-service&lt;/name&gt;
    &lt;description&gt;order-service&lt;/description&gt;
    
        &lt;java.version&gt;21&lt;/java.version&gt;
    
    &lt;dependencies&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
            &lt;artifactId&gt;spring-boot-starter-webmvc&lt;/artifactId&gt;
        &lt;/dependency&gt;

        &lt;dependency&gt;
            &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
            &lt;artifactId&gt;spring-boot-starter-webmvc-test&lt;/artifactId&gt;
            &lt;scope&gt;test&lt;/scope&gt;
        &lt;/dependency&gt;
    &lt;/dependencies&gt;
    &lt;build&gt;
        
            
                &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
                &lt;artifactId&gt;spring-boot-maven-plugin&lt;/artifactId&gt;
            
        
    &lt;/build&gt;



```

### 启动类
```java
package com.example.order;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class OrderApplication {
    public static void main(String[] args) {
        SpringApplication.run(OrderApplication.class, args);
    }
}
```

### 领域层：子实体 OrderItem
```java
package com.example.order.domain.model;

/**
 * 订单项：子实体，不能独立存在，必须依附于 Order 聚合根。
 */
public class OrderItem {

    private final Long productId;
    private final String productName;
    private final int quantity;
    private final long unitPriceCents;

    public OrderItem(Long productId, String productName, int quantity, long unitPriceCents) {
        if (quantity <= 0) throw new IllegalArgumentException("购买数量必须大于 0");
        this.productId = productId;
        this.productName = productName;
        this.quantity = quantity;
        this.unitPriceCents = unitPriceCents;
    }

    /**
     * 计算这个订单项的小计金额（总价）
     */
    public long subtotalCents() {
        return quantity * unitPriceCents;
    }

    public Long getProductId() {
        return productId;
    }

    public String getProductName() {
        return productName;
    }

    public int getQuantity() {
        return quantity;
    }

    public long getUnitPriceCents() {
        return unitPriceCents;
    }
}
```

### 领域层：聚合根 Order
```java
package com.example.order.domain.model;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * 订单聚合根。维护聚合内一致性：总额始终等于所有订单项小计之和。
 * 外部只能通过 addItem / cancel 操作，不能直接改 items。
 */
public class Order {

    public enum Status {CREATED, CANCELLED}

    private Long id;
    private Status status;
    private final List&lt;OrderItem&gt; items = new ArrayList<>();

    private Order() {
    }

    public static Order create() {
        Order order = new Order();
        order.status = Status.CREATED;
        return order;
    }

    /**
     * 聚合根负责维护子实体集合
     */
    public void addItem(Long productId, String productName, int quantity, long unitPriceCents) {
        if (status == Status.CANCELLED) {
            throw new IllegalStateException("已取消订单不能添加商品");
        }
        items.add(new OrderItem(productId, productName, quantity, unitPriceCents));
    }

    public void cancel() {
        if (status == Status.CANCELLED) {
            throw new IllegalStateException("订单已取消");
        }
        this.status = Status.CANCELLED;
    }

    /**
     * 业务规则内聚：总额由聚合根计算。
     * 遍历所有订单项，累加它们的小计金额。
     */
    public long totalCents() {
        long total = 0L;
        for (OrderItem item : items) {
            total += item.subtotalCents();
        }
        return total;
    }

    /**
     * 这个方法的作用是专门让基础设施层（如数据库）在保存数据后，把生成的自增 ID 回填给纯业务的领域对象
     */
    public void assignId(Long id) {
        this.id = id;
    }

    public Long getId() {
        return id;
    }

    public Status getStatus() {
        return status;
    }

    /**
     * 在 DDD 中，聚合根必须绝对保护自己内部的子对象不被外部随意篡改。
     * Collections.unmodifiableList(items) 的作用是返回一个只读视图，外部只能遍历和读取
     * 外部如果修改就会抛异常
     */
    public List&lt;OrderItem&gt; getItems() {
        return Collections.unmodifiableList(items);
    }
}
```

### 领域层：仓储接口
```java
package com.example.order.domain.repository;

import com.example.order.domain.model.Order;

/**
 * 以聚合为单位存取，findById 返回整个 Order（含 items）。
 */
public interface OrderRepository {
    Order findById(Long id);

    void save(Order order);
}
```

### 基础设施层：跨域 DTO
```java
package com.example.order.infrastructure.client;

/**
 * 这是商品域传过来的数据副本（DTO）。
 * 订单域绝对不能直接拿去修改商品域的内部对象（商品聚合根）。
 * 订单域需要什么数据，就通过 HTTP 接口查过来，放到这个 ProductResponse 里自己用。
 * 它只是一份用来参考的本地快照，改了它，也不会影响商品域里的真实商品。
 */
public class ProductResponse {

    private Long id;
    private String name;
    private int stock;
    private long priceCents;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public int getStock() {
        return stock;
    }

    public void setStock(int stock) {
        this.stock = stock;
    }

    public long getPriceCents() {
        return priceCents;
    }

    public void setPriceCents(long priceCents) {
        this.priceCents = priceCents;
    }
}
```

### 基础设施层：HTTP Interface 客户端
```java
package com.example.order.infrastructure.client;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.service.annotation.GetExchange;
import org.springframework.web.service.annotation.HttpExchange;
import org.springframework.web.service.annotation.PostExchange;

/**
 * 声明式 HTTP 客户端（SpringBoot4 原生的，更轻量级，代替feign）。
 * Spring 运行时生成代理实现，无需手写实现类。
 */
@HttpExchange("/api/v1/products")
public interface ProductClient {

    @GetExchange("/{id}")
    ProductResponse findById(@PathVariable("id") Long id);

    @PostExchange("/{id}/deduct")
    void deductStock(@PathVariable("id") Long id, @RequestParam("quantity") int quantity);
}
```

### 基础设施层：客户端 Bean 配置
```java
package com.example.order.infrastructure.client;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.support.RestClientAdapter;
import org.springframework.web.service.invoker.HttpServiceProxyFactory;

/**
 * 把 ProductClient 接口变成可注入的 Bean。
 * 底层使用 RestClient（Spring Boot 4 推荐）。
 * 它负责把只有方法声明的 ProductClient 接口，真正“变”成一个能发网络请求的实体对象（Bean）
 */
@Configuration
public class ProductClientConfig {

    @Bean
    public ProductClient productClient() {
        RestClient restClient = RestClient.builder().baseUrl("http://localhost:8081").build();
        RestClientAdapter adapter = RestClientAdapter.create(restClient);
        HttpServiceProxyFactory factory = HttpServiceProxyFactory.builderFor(adapter).build();
        return factory.createClient(ProductClient.class);
    }
}
```

### 基础设施层：内存仓储
```java
package com.example.order.infrastructure.repository.impl;

import com.example.order.domain.model.Order;
import com.example.order.domain.repository.OrderRepository;
import org.springframework.stereotype.Repository;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

/**
 * 内存 Map 模拟数据库。
 */
@Repository
public class OrderRepositoryImpl implements OrderRepository {

    private final Map&lt;Long, Order&gt; store = new ConcurrentHashMap<>();
    private final AtomicLong idGen = new AtomicLong(1);

    @Override
    public Order findById(Long id) {
        return store.get(id);
    }

    @Override
    public void save(Order order) {
        if (order.getId() == null) {
            order.assignId(idGen.getAndIncrement());
        }
        store.put(order.getId(), order);
        System.out.println("[订单域] 保存：" + order.getId() + "，状态：" + order.getStatus() + "，总额：" + order.totalCents() + " 分");
    }
}
```

### 应用层：流程编排（含跨域调用）
```java
package com.example.order.application;

import com.example.order.domain.model.Order;
import com.example.order.domain.repository.OrderRepository;
import com.example.order.infrastructure.client.ProductClient;
import com.example.order.infrastructure.client.ProductResponse;
import org.springframework.stereotype.Service;

/**
 * 应用层编排：调商品域查商品 → 创建订单聚合 → 扣库存 → 保存订单。
 * 核心业务规则在 Order 聚合根里，这里不写规则。
 */
@Service
public class OrderAppService {

    private final OrderRepository orderRepository;
    private final ProductClient productClient;

    public OrderAppService(OrderRepository orderRepository, ProductClient productClient) {
        this.orderRepository = orderRepository;
        this.productClient = productClient;
    }

    public Order createOrder(Long productId, int quantity) {
        // 1. 跨域查询商品
        ProductResponse product = productClient.findById(productId);

        // 2. 创建聚合根，添加订单项（规则在领域层）
        Order order = Order.create();
        order.addItem(product.getId(), product.getName(), quantity, product.getPriceCents());

        // 3. 扣减库存（跨域命令）
        productClient.deductStock(productId, quantity);

        // 4. 保存聚合
        orderRepository.save(order);
        System.out.println("[订单域] 创建成功，总额：" + order.totalCents() + " 分");
        return order;
    }

    public void cancelOrder(Long orderId) {
        Order order = orderRepository.findById(orderId);
        // 应用层里的 if (查不到数据)、if (网络超时)、if (参数没传)，统统合规，这些叫技术容错。
        // 只要不出现 if (订单状态)、if (用户等级)、if (满减金额) 这种业务判断，你的代码就是纯正的 DDD
        if (order == null) throw new IllegalArgumentException("订单不存在：" + orderId);
        order.cancel();
        orderRepository.save(order);
    }

    public Order findById(Long id) {
        Order order = orderRepository.findById(id);
        if (order == null) throw new IllegalArgumentException("订单不存在：" + id);
        return order;
    }
}
```

### 接口层：OrderController
```java
package com.example.order.interfaces;

import com.example.order.application.OrderAppService;
import com.example.order.domain.model.Order;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/orders")
public class OrderController {

    private final OrderAppService orderAppService;

    public OrderController(OrderAppService orderAppService) {
        this.orderAppService = orderAppService;
    }

    @PostMapping
    public Order create(@RequestParam Long productId, @RequestParam int quantity) {
        return orderAppService.createOrder(productId, quantity);
    }

    @GetMapping("/{id}")
    public Order findById(@PathVariable Long id) {
        return orderAppService.findById(id);
    }

    @PostMapping("/{id}/cancel")
    public void cancel(@PathVariable Long id) {
        orderAppService.cancelOrder(id);
    }
}
```

### application.yml
```yaml
server:
  port: 8082

spring:
  application:
    name: order-service
```



## 运行验证
### 启动顺序
1. 先启动 `ProductApplication`（端口 8081）
2. 再启动 `OrderApplication`（端口 8082）

### 验证步骤
**1. 创建商品：**

```bash
curl -X POST "http://localhost:8081/api/v1/products?name=keyboard&stock=10&priceCents=29900"
```

预期返回 `id=1`。

**2. 创建订单（会触发跨域调用）：**

```bash
curl -X POST "http://localhost:8082/api/v1/orders?productId=1&quantity=2"
```

订单域控制台应输出：

```text
[订单域] 保存：1，状态：CREATED，总额：59800 分
[订单域] 创建成功，总额：59800 分
```

商品域控制台应输出：

```text
[商品域] 保存：1 - 键盘，库存：8
```

**3. 验证库存已扣减：**

```bash
curl http://localhost:8081/api/v1/products/1
```

返回的 `stock` 应为 `8`。

# 什么时候该用 DDD？
**适合用：**

+ 业务复杂：电商、金融、支付、供应链
+ 业务规则频繁变动、需要长期迭代维护
+ 多团队协作，需要明确业务边界
+ 有产品/业务专家参与梳理领域模型

**不适合用：**

+ 简单 CRUD 后台管理系统
+ 纯报表、纯数据统计类项目
+ 短期小项目、一次性需求
+ 团队无能力梳理业务边界，只求快速上线

# 核心总结
1. **DDD 本质：** 先理清业务边界，再用代码复刻业务，业务内聚到领域对象
2. **三个关键抓手：**
    - **战略**：限界上下文划清业务地盘（划语言 + 划边界）
    - **战术**：实体 / 值对象 / 聚合 / 领域服务封装业务
    - **架构**：四层分层 + 单向依赖，保证领域纯净
3. **终极口诀：** 业务语言即代码语言，业务规则全在领域，技术细节全在底层

# DDD 术语标准对照
| **英文** | **中文** | **通俗理解** |
| --- | --- | --- |
| Domain | 领域 | 核心业务范围 |
| Bounded Context | 限界上下文 | 独立业务边界 |
| Entity | 实体 | 有ID、会变化的业务对象 |
| Value Object | 值对象 | 无ID、不可变的描述属性 |
| Aggregate | 聚合 | 关联对象集群，不可分拆 |
| Aggregate Root | 聚合根 | 聚合唯一对外入口 |
| Repository | 仓储 | 领域对象的存取抽象 |
| Domain Service | 领域服务 | 跨聚合的复杂业务逻辑 |
| Domain Event | 领域事件 | 业务发生的关键动作 |
| Ubiquitous Language | 通用语言 | 技术+业务共用一套话术 |
