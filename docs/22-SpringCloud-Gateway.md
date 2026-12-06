---
title: "Gateway"
---

# 什么是网关
网关：Gateway，分布式系统中，网络请求的统一入口就叫做网关。

![](/images/69652b9a4b91c5ac.png)

1. 在分布式系统中，多个微服务（如商品服务、订单服务、支付服务）部署在不同的实例上，前端直接调用各服务需要维护多个端点地址。
2. API网关作为统一入口，对外暴露单一地址。前端只需访问网关，由网关**根据配置的路由规则**决定**请求的路由目标**。
3. 微服务启动时向Nacos注册中心注册服务实例（包含IP/端口等元数据）。网关接收到请求后：  
a) 根据请求路径匹配预配置的路由规则获取目标服务名（如Path=/order/** → 订单服务）  
b) 通过Nacos客户端查询该服务的可用实例列表（首次查询后会缓存并监听变更）
4. 网关从实例列表中使用负载均衡策略（如轮询、随机、权重等）选择实例，转发请求并返回响应。

# 网关的作用
网关作用众多，这里重点描述以下 8 个：

1. **统一入口**：所有客户端请求都通过网关访问后端服务，例如前端只需访问 `**api.yourdomain.com**` 而非每个微服务的独立地址。
2. **请求路由**：网关根据请求路径（如 `**/order/****`）将流量转发到订单服务，而 `**/payment/****` 则路由到支付服务。
3. **负载均衡**：当订单服务有多个实例时，网关按策略（如轮询）选择一台服务器处理请求，避免单节点过载。
4. **流量控制**：网关可限制每秒最多 1000 次登录请求，超出则拒绝，防止系统被刷爆。
5. **身份认证**：网关统一校验 JWT 或 API Key，无效的请求直接拦截，避免每个服务重复实现鉴权逻辑。
6. **协议转换**：前端使用 HTTP/1.1 请求，网关可将其转换为 gRPC 或 WebSocket 与后端服务通信。
7. **系统监控**：网关记录所有请求的耗时、状态码等数据，供 Prometheus 或 Grafana 生成实时流量报表。
8. **安全防护**：网关拦截 SQL 注入、XSS 等恶意请求，或通过 IP 黑名单封禁攻击者。

# 网关产品
**网关的产品众多，有开源的，有云厂商提供的，例如：**

1. **开源的**：
    1. Nginx
    2. Spring Cloud Gateway
2. **云厂商提供的**：
    1. AWS API Gateway（亚马逊的）
    2. Azure API Management（微软的）
    3. Google Cloud API Gateway（谷歌的）
    4. 阿里云 API 网关（阿里的）



Spring Cloud Gateway 官方文档地址：[https://docs.spring.io/spring-cloud-gateway/docs/current/reference/html/](https://docs.spring.io/spring-cloud-gateway/docs/current/reference/html/)



`**Spring Cloud Gateway**`**是响应式的。它由三层技术栈实现：**

+ **Spring WebFlux（响应式Web框架层）**
+ **Project Reactor（响应式编程库层）**
+ **Netty（网络通信层）**

****

**响应式怎么理解？**

1. **收到客户端请求**
2. **转发请求到后端服务**
3. **关键：不等待！线程立即去处理其他请求**
4. **后端响应到达时，系统自动回调**
5. **系统回调 gateway 时，会将响应结果传递给 gateway，gateway 再将结果响应给前端**

# 创建网关
**第一步：由于 gateway 网关不属于业务，因此建议在根工程 **`**jike-cloud**`**下创建子模块 **`**gateway**`

![](/images/37305bcbd0ed884e.png)



**第二步：引入 gateway、nacos、loadbalancer 的依赖**

```xml
&lt;dependencies&gt;
    &lt;dependency&gt;
        &lt;groupId&gt;org.springframework.cloud&lt;/groupId&gt;
        &lt;artifactId&gt;spring-cloud-starter-loadbalancer&lt;/artifactId&gt;
    &lt;/dependency&gt;
    &lt;dependency&gt;
        &lt;groupId&gt;com.alibaba.cloud&lt;/groupId&gt;
        &lt;artifactId&gt;spring-cloud-starter-alibaba-nacos-discovery&lt;/artifactId&gt;
    &lt;/dependency&gt;
    &lt;dependency&gt;
        &lt;groupId&gt;org.springframework.cloud&lt;/groupId&gt;
        &lt;artifactId&gt;spring-cloud-starter-gateway-server-webflux&lt;/artifactId&gt;
    &lt;/dependency&gt;
&lt;/dependencies&gt;
```



**第三步：编写 **`**application.yml**`**配置文件，指定 nacos 的地址**

```yaml
spring:
  application:
    name: gateway
  cloud:
    nacos:
      server-addr: 127.0.0.1:8848 # nacos地址
server:
  port: 80 # 网关默认端口8080，这里修改为80，因为访问时80端口默认是可以省略的。
```

****

**第四步：编写主程序，启动主程序，相当于网关启动了**

```java
package com.jkweilai.gateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class GatewayMainApplication {
    public static void main(String[] args) {
        SpringApplication.run(GatewayMainApplication.class, args);
    }
}

```



**第五步：打开 nacos 控制台，看看 gateway 有没有在服务列表中，在服务列表中则表示 gateway 服务注册成功了。**

![](/images/a0585aa98449b7ee.png)



**第六步：因为网关 gateway 也是要进行服务发现的，因此需要在入口程序上添加以下注解（****这一步可以省略****）**

```java
package com.jkweilai.gateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@EnableDiscoveryClient // 服务发现
@SpringBootApplication
public class GatewayMainApplication {
    public static void main(String[] args) {
        SpringApplication.run(GatewayMainApplication.class, args);
    }
}

```

到此，网关就创建完成了。

注意：响应式网关采用的不是普通 Servlet 编程，底层采用的是 Netty，看启动日志：

![](/images/41b3e4798a82a98e.png)



打开浏览器，访问网关，如果出现以下错误页表示成功了：

![](/images/70e464a484505d49.png)

# 路由
学习 Spring Cloud Gateway 主要学以下 3 方面的内容：

1. 路由
2. 断言
3. 过滤器



这 3 方面的内容在官方文档中的术语表中有相关的描述：

![](/images/1d5b83393302c67e.png)

接下来我们先来学习 **路由** 。



**什么是路由：路由（Route）是网关的核心构建单元，由****ID（标识）、目标URI（去哪）、断言集合（什么条件下匹配）、过滤器集合（匹配后做什么处理）****共同定义。当断言的条件满足时（****所有断言的条件都满足时****），该路由将被匹配。**

## 路由规则配置
需求：

1. 前端发送 `/api/order/**`请求转到 `service-order`服务。
2. 前端发送 `/api/product/**`请求转到 `service-product`服务。
3. 并且以上的请求均为负载均衡方式。



建议创建单独的路由配置文件：`application-route.yml`，然后在 `application.yml`中包含一下

`application.yml`配置如下：

```yaml
spring:
  profiles:
    include: route # 包含application-route.yml配置
  application:
    name: gateway
  cloud:
    nacos:
      server-addr: 127.0.0.1:8848 # nacos地址
server:
  port: 80 # 网关默认端口8080，这里修改为80，因为访问时80端口默认是可以省略的。

```



`application-route.yml`配置如下：

```yaml
spring:
  cloud:
    gateway:
      server:
        webflux:
          routes:
            - id: order-route # 路由的唯一标识，不要重复。
              uri: lb://service-order # 指定路由到哪里：这个配置表示路由到service-order服务，如果service-order服务有多个健康实例，会自动负载均衡
              predicates: # 通过这个指定断言集合（路由的生效条件集合，支持多个条件。）
                - Path=/api/order/** # 指定了当前路由的生效条件是：当请求路径符合 /api/order/** 格式，则该路由生效。
            - id: product-route
              uri: lb://service-product
              predicates:
                - Path=/api/product/**
```

这些配置底层对应的是 Java 程序，可以参考 Java 程序来进行相关的配置：

按住 `ctrl`键，点击上面配置文件中的 `routes`，查看 `routes`配置项对应的类：

![](/images/2d1c3629cde981a3.png)

它是一个 List 集合，说明可以配置多个路由，每一个路由对应的类型是：`RouteDefinition`，代码如下：

![](/images/85524693ed73cc01.png)

通过代码可以看到，路由规则中可以配置：`id`、`predicates`、`filters`、`uri`、`metadata`、`order`。

+ `id`：路由标识
+ `uri`：指定路由要走的服务。
+ `predicates`：断言，是一个 List 集合，可以配置多个断言，断言哪些路径走路由对应的服务。
+ `filters`：过滤器，是一个 List 集合，可以配置多个。
+ `metadata`：额外的元数据配置
+ `order`：优先级，值越小优先级越高。



将 `OrderController`中的 `read`和 `write`方法上 web 接口路径添加上：`/api/order`，代码如下：

```java
@GetMapping("/api/order/read")
public String read(){
    System.out.println("read db");
    return "read database!!!";
}

@GetMapping("/api/order/write")
public String write(){
    System.out.println("write db");
    return "write database!!!";
}
```



启动所有的订单服务，然后访问，看看能不能找到服务，并且观察后端控制台，看看是否支持负载均衡：

![](/images/838be6449f580d49.png)

通过查看后端控制台输出，也可以看到确实进行了负载均衡。

## 路由优先级
默认情况下，配置文件中，越靠上的优先级越高。当然，你可以通过 `order`配置来决定优先级，`order`的值越小优先级越高。



**启用 gateway 的详细日志，看的更清楚，在 **`**application-route.yml**`**中添加以下配置：**

```yaml
logging:
  level:
    org.springframework.cloud.gateway: DEBUG  # 启用 Gateway 详细日志
    org.springframework.http.server.reactive: DEBUG  # 查看请求处理细节
    reactor.netty: DEBUG  # 查看网络层日志
```



**测试一下：不使用 **`**order**`**的情况下，优先级是不是越靠上越高。**

```yaml
spring:
  cloud:
    gateway:
      server:
        webflux:
          routes:
        # 这个路由的优先级最高
            - id: baidu-route
              uri: https://www.baidu.com
              predicates:
                - Path=/**
            - id: order-route
              uri: lb://service-order
              predicates:
                - Path=/api/order/**
            - id: product-route
              uri: lb://service-product
              predicates:
                - Path=/api/product/**
```

发送[http://localhost/api/order/read](http://localhost/api/order/read)请求，报错了，结果如下：

![](/images/9457ee92fa3ef4f3.png)

看后台日志信息：

![](/images/c33de0418ef497b7.png)

可以看出越靠上的优先级越高。



**解决以上问题的第一种方案：将 **`**baidu-route**`**路由放到最后，如下**

```yaml
- id: order-route
  uri: lb://service-order
  predicates:
    - Path=/api/order/**
- id: product-route
  uri: lb://service-product
  predicates:
    - Path=/api/product/**
- id: baidu-route # 放到最后，优先级最低
  uri: https://www.baidu.com
  predicates:
    - Path=/**
```

访问：[http://localhost/](http://localhost/) 和 [http://localhost/api/order/read](http://localhost/api/order/read)

![](/images/a0619e46b3151827.png)

![](/images/bbca26512137e9e4.png)

一切正常。



**解决以上问题的第二种方案：使用 **`**order**`**，值越小优先级越高。将 **`**baidu-route**`**的 **`**order**`**设置的最大，如下：**

```yaml
- id: baidu-route
  uri: https://www.baidu.com
  predicates:
    - Path=/**
  order: 3   # 这是为最低优先级。因为它的order最大
- id: order-route
  uri: lb://service-order
  predicates:
    - Path=/api/order/**
  order: 1
- id: product-route
  uri: lb://service-product
  predicates:
    - Path=/api/product/**
  order: 2
```

再次访问：[http://localhost/](http://localhost/) 和 [http://localhost/api/order/read](http://localhost/api/order/read)

![](/images/a0619e46b3151827.png)

![](/images/bbca26512137e9e4.png)

一切正常。

## 路由工作原理
![](/images/c9f6321d0488de7c.png)



Spring Cloud Gateway 工作原理：

1. **路由加载**：启动时，RouteLocator加载所有路由规则，每个路由包含Predicates（断言）和Filters（过滤器）
2. **路由匹配**：请求到达时，HandlerMapping遍历所有路由，**通过执行每个路由的断言来测试是否匹配**，按照优先级选择匹配的路由。
3. **过滤器链准备**：匹配到的路由及其过滤器链传递给 WebHandler
4. **Pre过滤器执行（前置过滤器）**：按顺序执行该路由关联的过滤器和全局的过滤器的 Pre 过滤。
5. **请求转发**：将处理后的请求代理到目标URI
6. **Post过滤器执行（后置过滤器）**：收到响应后，按顺序执行过滤器的 Post过滤。
7. **响应返回**：最终响应返回客户端

**特殊处理**：如果没有任何路由匹配，网关直接返回404

# 断言
## 断言的理解
1. **断言**是用来决定**某路由**是否生效的。
2. 一个路由可以配置多个断言。一个断言中可以有多个判断条件。

```yaml
# 路由：商品服务路由（多个断言，每个断言可以包含多个子条件）
- id: product-service-route
  uri: lb://service-product
  predicates:
    # 断言1：路径匹配
    - Path=/api/product/**
    
    # 断言2：请求时间限制（After）
    - After=2024-01-01T00:00:00+08:00  # 时间条件：2024年后生效
    
    # 断言3：Header检查（存在性 + 值匹配）
    - Header=X-Request-Id, \d{10,20}  # 必须存在且是10-20位数字
    
    # 断言4：查询参数检查（参数名 + 多值匹配）
    - Query=category, electronics|clothing|books  # category参数值必须是三者之一
```

3. 对于以上的配置来说 `product-service-route`路由什么时候生效？
    1. 第一：当前断言中的所有子条件成立。（断言中的每一个子条件是 and 关系）
    2. 第二：所有的断言都成立。（断言和断言之间也是 and 关系）
    3. 总结：只有当每个断言中的子条件成立，并且所有的断言都成立时，该路由才会生效。
4. **任何一个断言对象都实现了 **`**<font style="color:rgb(15, 17, 21);background-color:rgb(235, 238, 242);">Predicate<ServerWebExchange></font>**`**&lt;font style="color:rgb(15, 17, 21);"&gt; 接口。可见是基于 Java8 的 Predicate&lt;T&gt;函数式接口实现的。断言对象中封装了配置文件中的子条件。&lt;/font&gt;**
5. **所有的断言对象都有 **`**test()**`** 方法，方法返回 true 表示断言通过，false 表示断言失败。**
6. **断言对象是由断言工厂创建的，Gateway 内置了 12 个断言工厂，每个工厂都可以生产断言对象**

![](/images/5b44c77a68e7ac9d.png)

```text
After：检查当前时间是否晚于指定时间，不是就不匹配。
Before：检查当前时间是否早于指定时间，不是就不匹配。
Between：检查当前时间是否在两个时间点之间，不在就不匹配。
Cookie：检查请求是否带了指定Cookie，没带就不匹配。
Header：检查请求头是否有指定头且值匹配，没有就不匹配。
Host：检查请求域名是不是指定的域名，不是就不匹配。
Method：检查HTTP方法是不是指定的方法，不是就不匹配。
Path：检查请求路径是不是指定模式，不是就不匹配。
Query：检查URL参数有没有指定键值对，没有就不匹配。
RemoteAddr：检查客户端IP在不在指定网段，不在就不匹配。
Weight：按配置的权重概率决定是否匹配（用于流量分发）。
XForwardedRemoteAddr：检查代理转发的原始IP在不在指定网段，不在就不匹配。
```

7. 断言的实现原理：**启动时断言工厂根据 application.yml 的配置创建断言对象，****请求到达时****执行这些断言对象的 test() 方法，该路由对应的所有断言对象的 test()方法 全部返回 true 则路由匹配成功。**

## 断言的写法
**断言的编写方式有两种：**

1. **短写法**
2. **全写法**

### 官方文档的描述
![](/images/1d0a6a15b7c924d2.png)

### 全写法
以 `Path`断言为例，来学习它的全写法。

![](/images/6ed6329830e67d7d.png)

![](/images/3731b6d1b8e9ae27.png)

![](/images/8e7f8c486734771d.png)



我们之前编写的就是短写法，现在我们将 `order-route`路由中的断言 Path 的短写法修改为全写法：

![](/images/49c12492b9e5c49b.png)

现在的问题是：name 怎么写？args 怎么写？



以 Path 断言为例，找到 Path 对应断言工厂类，如下：

![](/images/9ac2b30059b45366.png)

name 的写法：将 `PathRoutePredicateFactory`的 `RoutePredicateFactory`去掉，剩下的 `Path`就是 name 的写法。

args 的写法：args 的写法取决于 `PathRoutePredicateFactory`类中提供的内部类：Config，Config 中都有哪些数据，args 就可以写啥：

![](/images/8cc785781779238c.png)

表示 args 中可以编写 `patterns`和 `matchTrailingSlash`两个属性。



具体配置如下：

![](/images/9ec90d26aa955bc6.png)



测试，看看 `/api/order/read`是否仍然可用：

![](/images/ad6895cf947488d4.png)



最后再给大家说一个小技巧，以后断言的 `name`怎么写？可以找到 `RoutePredicateFactory`类，然后找到这个类下的所有子类，如下图：

![](/images/a6d585bbe504e351.png)

以上这些类名的第一个单词就是 `name`。

## Query 断言
先来看看 `Query`断言的 `args`怎么配置？

先找到 `QueryRoutePredicateFactory`类，代码如下：

![](/images/6dbe379ceae8abb3.png)

通过代码可以看出 `Query`断言的 `args`需要两个参数：一个是 `param`用来指定**查询参数名**，另一个是 `regexp`用来指定**查询参数的值**。



**需求：**当请求路径是 `/s`，并且提交的查询参数为 `wd=springcloud`时，走百度

Query 全写法如下：

![](/images/977efaab2dfeb817.png)



测试：

1. 当发送的请求是：[http://localhost/s](http://localhost/s)

![](/images/99440345175db915.png)

2. 当发送的请求是：[http://localhost/s?wd=java](http://localhost/s?wd=java)

![](/images/133a8c8a6e1b1d2c.png)

3. 当发送的请求是：[http://localhost/s?wd=springcloud](http://localhost/s?wd=springcloud)

![](/images/f22b7e64cf49ba9a.png)

配置了以上的 `Path`和 `Query`断言之后，只有当请求路径是：[http://localhost/s?wd=springcloud](http://localhost/s?wd=springcloud) 的时候，才能匹配到该路由。



**以上 **`**Path**`**和 **`**Query**`**断言的短写法是：**

![](/images/902f42e630887ae8.png)

## 自定义断言工厂
如果 Gateway 默认提供的断言无法满足业务需求，可以自行编写断言工厂。不过要遵循下面的编写规范。

我要实现这样一个断言，如下代码：

![](/images/598f8ef1c5df150e.png)

添加一个自定义的 `Vip`断言。

以上配置表示，当同时满足以上的 3 个断言后才会走百度搜索路由。

其中 `Path`断言和 `Query`断言都是 Spring Cloud Gateway 内置的。

`Vip`断言则需要我们自己写一个。



照葫芦画瓢就行，看看 `QueryRoutePredicateFactory`是怎么写的，我们 `VipRoutePredicateFactory`就怎么写：在 `gateway`项目中创建包 `com.jkweilai.gateway.predicate`，创建类 `VipRoutePredicateFactory`，编写代码如下：

```java
package com.jkweilai.gateway.predicate;

import jakarta.validation.constraints.NotEmpty;
import org.springframework.cloud.gateway.handler.predicate.AbstractRoutePredicateFactory;
import org.springframework.cloud.gateway.handler.predicate.GatewayPredicate;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.server.ServerWebExchange;

import java.util.Arrays;
import java.util.List;
import java.util.function.Predicate;

@Component
public class VipRoutePredicateFactory extends AbstractRoutePredicateFactory&lt;VipRoutePredicateFactory.Config&gt; {

    // 无参数构造方法必须提供，让断言工厂使用Config配置。
    public VipRoutePredicateFactory() {
        super(Config.class);
    }

    // 短格式的参数顺序
    @Override
    public List&lt;String&gt; shortcutFieldOrder() {
        return Arrays.asList("name", "value");
    }

    // 具体的判断规则
    @Override
    public Predicate&lt;ServerWebExchange&gt; apply(Config config) {
        return new GatewayPredicate() {
            // 返回true表示断言通过，false表示不通过。
            @Override
            public boolean test(ServerWebExchange serverWebExchange) {
                // 断言的核心判断规则
                ServerHttpRequest request = serverWebExchange.getRequest();
                String value = request.getQueryParams().getFirst(config.name);
                return StringUtils.hasText(value) && value.equals(config.value);
            }
        };
    }

    // 具体的断言配置
    @Validated
    public static class Config {

        @NotEmpty
        private String name;

        private String value;

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getValue() {
            return value;
        }

        public void setValue(String value) {
            this.value = value;
        }
    }
}

```



在 `application-route.yml`中进行断言的配置，代码如下：

![](/images/583423879304893f.png)  


**测试：**

1. 发送请求：[http://localhost/s](http://localhost/s)

![](/images/7c5f1c75949d2c14.png)

2. 发送请求：[http://localhost/s?wd=springcloud](http://localhost/s?wd=springcloud)

![](/images/66792f039cfeef38.png)

3. 发送请求：[http://localhost/s?wd=springcloud&user=laodu](http://localhost/s?wd=springcloud&user=laodu)

![](/images/90a7771df385ce64.png)

4. 发送请求：[http://localhost/s?wd=springcloud&user=jkweilai](http://localhost/s?wd=springcloud&user=jkweilai)

![](/images/55e40213145da5ba.png)

# 过滤器
## 过滤器概述
Gateway 过滤器的实现原理和 JavaWeb 中过滤器的原理相同。都可以在到达目标之前以及之后添加过滤规则：

![](/images/0fd4f60b7da3c28c.png)



Gateway 过滤器的配置方式和断言类似，在配置路由规则时可以指定该路由的多个过滤器：

![](/images/1a8843ba36e22529.png)



Gateway 内置了很多过滤器（38 个），官方文档的例子也非常详细：

![](/images/15c8b155ae733955.png)

和断言一样，过滤器底层也是基于  **过滤器工厂**  实现的。



**38 个过滤器：**

1. **AddRequestHeader**：为请求添加指定的头信息。
2. **AddRequestHeadersIfNotPresent**：仅在请求头不存在时添加指定的头信息。
3. **AddRequestParameter**：为请求添加指定的查询参数。
4. **AddResponseHeader**：为响应添加指定的头信息。
5. **CircuitBreaker**：提供熔断机制，防止服务雪崩。
6. **CacheRequestBody**：缓存请求体，供后续过滤器或服务使用。
7. **DedupeResponseHeader**：去除响应头中的重复值。
8. **FallbackHeaders**：在熔断时添加自定义的异常头信息。
9. **JsonToGrpc**：将JSON请求转换为gRPC格式的请求。
10. **LocalResponseCache**：在网关本地缓存响应数据。
11. **MapRequestHeader**：将请求头的值映射到另一个请求头。
12. **ModifyRequestBody**：修改请求体的内容。
13. **ModifyResponseBody**：修改响应体的内容。
14. **PrefixPath**：为请求路径添加前缀。
15. **PreserveHostHeader**：保留原始请求的Host头信息。
16. **RedirectTo**：将请求重定向到指定URL。
17. **RemoveJsonAttributesResponseBody**：移除响应体中的指定JSON属性。
18. **RemoveRequestHeader**：移除请求中的指定头信息。
19. **RemoveRequestParameter**：移除请求中的指定查询参数。
20. **RemoveResponseHeader**：移除响应中的指定头信息。
21. **RequestHeaderSize**：限制请求头的大小。
22. **RequestRateLimiter**：限制请求速率（基于令牌桶或漏桶算法）。
23. **RewriteLocationResponseHeader**：重写响应中的Location头信息（如重定向URL）。
24. **RewritePath**：重写请求路径（支持正则替换）。
25. **RewriteRequestParameter**：重写请求中的查询参数。
26. **RewriteResponseHeader**：重写响应头中的值（支持正则替换）。
27. **SaveSession**：确保会话状态在转发请求前保存（如Spring Session）。
28. **SecureHeaders**：自动添加安全相关的响应头（如CSP、XSS保护）。
29. **SetPath**：直接设置请求路径（覆盖原路径）。
30. **SetRequestHeader**：设置（覆盖）请求头的值。
31. **SetResponseHeader**：设置（覆盖）响应头的值。
32. **SetStatus**：设置响应的HTTP状态码。
33. **StripPrefix**：移除请求路径的前缀部分。
34. **Retry**：对失败请求进行重试（可配置条件）。
35. **RequestSize**：限制请求体的大小。
36. **SetRequestHostHeader**：设置（覆盖）请求的Host头信息。
37. **TokenRelay**：将OAuth2令牌中继到下游服务。
38. **Default Filters**：全局默认过滤器，自动应用于所有路由。

## 过滤器的基本使用
我们用 `RewritePath`和 `AddResponseHeader`来演示过滤器的基本用法。

### RewritePath
`RewritePath`过滤器可以对请求路径进行重写。

现在 `OrderController`中，每一个 Web 接口的请求路径都以 `/api/order`开头。

使用 `RewritePath`过滤器可以实现路径重写，这样 `OrderController`中所有的路径就不需要添加 `/api/order`前缀了。

包括在 `OrderController`类上也不需要添加 `@RequestMapping("/api/order")`注解了。



配置如下：

![](/images/191760388f389ce7.png)

```yaml
          filters:
            - RewritePath=/api/order/?(?&lt;segment&gt;.*), /$\{segment}
```

第一个参数 `/api/order/?(?<segment>.*)` 是原始 Path，第二个参数 `/$\{segment}` 是重写之后的 Path。

例如：

+ `/api/order/create` 重写之后是 `/create`
+ `/api/order/create/1/2`重写之后是 `/create/1/2`



**第一部分：正则表达式**

![](/images/3ace45813489bcd8.png)

**第二部分：替换目标**

![](/images/1fa280b5a4c5196d.png)



**将 **`**OrderController**`**中所有 Web 接口的请求路径的前缀 **`**/api/order**`**删除掉，进行测试，看看是否可以正常访问：**

![](/images/1066d3dbebec9fbc.png)

![](/images/7117e4db0cbe53a7.png)

没问题，一切正常。

### AddResponseHeader
这个过滤器可以添加响应头信息，发送请求：[http://localhost/api/order/read](http://localhost/api/order/read)，我们来看当前的响应头信息有哪些：

![](/images/118d903672753b9b.png)

针对这个路由，我希望响应头中添加这样的信息：`X-Response-Red: Blue`



配置过滤器：

![](/images/6e00d90de5d1616d.png)

```yaml
            - AddResponseHeader=X-Response-Red, Blue
```



测试结果如下：

![](/images/fdf15e33cd17a45c.png)

## Default Filters
如果你希望一个过滤器能够应用于所有的路由，可以使用 `spring.cloud.gateway.server.webflux.default-filters`。

```yaml
spring:
  cloud:
    gateway:
      server:
        webflux:
          default-filters:
            - AddResponseHeader=X-Response-Red, Blue
```

默认过滤器**会作用到所有路由上**，不需要在每个路由里单独声明。

**假设在路由当中配置了 **`**- AddResponseHeader=X-Response-Red, RED**`**，同时又配置默认过滤器 **`**- AddResponseHeader=X-Response-Red, Blue**`**，最后这两个过滤器都会执行，叠加方式，而非覆盖方式。**

## Global Filters
全局过滤器是：实现 `GlobalFilter` 接口，也会**作用到所有路由上。**

**全局过滤器和默认过滤器的区别是：**

+ 默认过滤器：配置式
+ 全局过滤器：编程式

### 实现记录请求耗时的全局过滤器
在 `gateway`项目中引入 `lombok`，因为要在程序中使用 `@Slf4j`记录日志。



编写全局过滤器，用来记录每一个请求的耗时：

```java
package com.jkweilai.gateway.filter;

import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

@Component
@Slf4j
public class RtGlobalFilter implements GlobalFilter, Ordered {
    // Mono&lt;Void&gt; 是 Reactor 中的一种响应式流对象，表示一个异步的、最多发出一个信号（且不携带数据）的操作
    @Override
    public Mono&lt;Void&gt; filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        // 前置过滤
        ServerHttpRequest request = exchange.getRequest();
        ServerHttpResponse response = exchange.getResponse();

        String uri = request.getURI().toString();
        long begin = System.currentTimeMillis();
        log.info("uri:{}开始，时间{}", uri, begin);
        // =====================以上是前置过滤========================

        // 放行
        // doFinally 会在这个 Mono&lt;Void&gt; 异步操作完成时被回调
        // 异步操作完成指的是：chain.filter(exchange) 走完后面所有过滤链、把请求发到目标服务并拿到响应，整个过程结束。
        Mono&lt;Void&gt; execution = chain.filter(exchange).doFinally((result) -> {
            // 注意：响应式编程的后置过滤需要编写到 doFinally 方法中。
            // doFinally 是响应式编程的"最终回调"，无论请求成功、失败还是取消，它都会在响应式流结束时执行
            long end = System.currentTimeMillis();
            log.info("uri:{}结束，耗时:{}", uri, end - begin);
        });

        return execution;
    }

    // 返回值决定了优先级，值越小优先级越高。
    @Override
    public int getOrder() {
        return 0;
    }
}

```

需要注意的是：响应式编程的后置过滤规则写法和 JavaWeb 是不一样的。



测试结果，在 gateway 的控制台查看日志输出：

![](/images/d1759330805a87ff.png)

![](/images/719fb2b9d387e3c1.png)

### 全局过滤器、默认过滤器、路由过滤器区别
1. **全局过滤器**：通过 Java 代码实现，作用于所有路由。
2. **默认过滤器**：通过配置文件定义，作用于所有路由。
3. **路由过滤器**：仅作用于**单个指定路由**，在该路由下显式配置。
4. **执行顺序**：路由匹配成功后，三类过滤器被合并为一个链，**统一按 **`**order**`** 值排序执行（值越小，优先级越高）**。

## 自定义过滤器工厂
Gateway 中提供了很多过滤器工厂，但实际开发中可能还是无法满足所有的需求。此时可以采用自定义过滤器工厂的方式来满足特定需求。

和自定义断言工厂类似，照葫芦画瓢即可。以 `AddResponseHeaderGatewayFilterFactory`为例。



**需求：编写一个过滤器工厂，过滤器工厂生产的过滤器可以给响应头添加一个一次性的 Token，这个 Token 可以是 uuid 生成，也可以是 jwt 生成，通过配置可以指定生成方式。**

创建软件包：com.jkweilai.gateway.filter。创建类：OnceTokenGatewayFilterFactory。编写代码如下：

```java
package com.jkweilai.gateway.filter;

import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.factory.AbstractNameValueGatewayFilterFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.UUID;

@Component
public class OnceTokenGatewayFilterFactory extends AbstractNameValueGatewayFilterFactory {
    @Override
    public GatewayFilter apply(NameValueConfig config) {
        // 生产一个过滤器对象
        return new GatewayFilter() {
            @Override
            public Mono&lt;Void&gt; filter(ServerWebExchange exchange, GatewayFilterChain chain) {
                // 因为是对响应进行过滤，因此一上来就应该放行
                Mono&lt;Void&gt; execution = chain.filter(exchange);
                // 放行后，then表示然后，在then中启动一个异步线程来完成向响应头中添加数据
                return execution.then(Mono.fromRunnable(() -> {
                    ServerHttpResponse response = exchange.getResponse();
                    HttpHeaders headers = response.getHeaders();
                    String value = config.getValue();
                    if("uuid".equalsIgnoreCase(value)){
                        value = UUID.randomUUID().toString();
                    }
                    if("jwt".equalsIgnoreCase(value)){
                        value = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNzE5ODQ2MDAwLCJleHAiOjE3MTk4NDk2MDB9.7fXy5XZvZ3Kj9lQyWw8Xo6dT7rR1gH2qY4bN7cP0uM";
                    }
                    headers.add(config.getName(), value);
                }));
            }
        };
    }
}

```



在 `application-route.yml`中编写以下的配置，使用这个 `OnceToken`过滤器：

![](/images/994728070fdda393.png)

```yaml
filters:
  - OnceToken=X-Response-Token, jwt
```



测试看看，对于 `/api/order/**`的响应，在响应头中有没有一次性 Token：

![](/images/f08545faf094e4be.png)



到此，我们就自定义了一个简单的过滤器工厂。

# 全局跨域
对于分布式系统来说，项目前后端分离，对于前端系统来说发送 ajax 请求访问后端的微服务，一定存在跨域的问题。

## 单体项目的跨域问题
**第一种方式：SpringMVC 提供的配置类方式。**

```java
@Configuration
public class CorsConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOriginPatterns("*")
                .allowCredentials(true)
                .allowedMethods("GET", "POST", "DELETE", "PUT", "PATCH")
                .allowedHeaders("*")
                .maxAge(3600);
    }
}
```



**第二种方式：配置文件方式也可以**

```yaml
spring:
  mvc:
    cors:
      allowed-origins: "http://localhost:3000,https://your-domain.com"
      allowed-methods: "GET,POST,PUT,DELETE,PATCH,OPTIONS"
      allowed-headers: "*"
      allow-credentials: true
      max-age: 3600
```



**第三种方式：使用 SpringMVC 中的 **`**CorsFilter**`**也可以**

```java
@Bean
public CorsFilter corsFilter() {
    CorsConfiguration config = new CorsConfiguration();
    config.setAllowCredentials(true);
    config.addAllowedOrigin("http://localhost:3000");
    config.addAllowedHeader("*");
    config.addAllowedMethod("*");
    
    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", config);
    
    return new CorsFilter(source);
}
```



但以上无论哪种方式，都是**针对单体项目**的。

## 分布式项目的全局跨域
对于分布式项目来说，服务众多，可以通过 Gateway 进行全局跨域设置。比较方便。

Gateway 官方文档中有关于全局跨域的描述：

![](/images/c9bc710457b19f4b.png)



如果允许所有资源跨域，可以这样配置：

```yaml
spring:
  cloud:
    gateway:
      server:
        webflux:
          globalcors:
            cors-configurations:
              '[/**]': # 匹配所有路径
                allowed-origin-patterns: '*'       # 允许所有来源
                allowed-headers: '*'               # 允许所有请求头
                allowed-methods: '*'               # 允许所有HTTP方法
```



测试一下，看看响应头中是否有允许跨域的信息：

![](/images/e3c913511e6183e8.png)

# 微服务之间的调用
1. 在分布式系统当中，微服务之间的远程调用默认是不会经过网关的，是直接调用。
2. 如果要让微服务之间远程调用也经过网关，可以做以下设置：

![](/images/e01478984b66055f.png)

3. 但在实际开发中，微服务之间的远程调用尽量不要走网关，因为网关主要是为了方便前端系统的。
