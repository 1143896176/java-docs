---
title: "系统架构演变"
---

# 分布式、集群、微服务的区别
## 什么是微服务
微服务是一种**架构风格**，不是一门技术、不是框架、也不是工具。

以前所有的业务代码（用户、订单、支付、库存）都写在一个庞大的工程里，**这叫做单体架构**；

现在**按业务边界**，拆分成一个个**独立的小服务**（比如用户服务、订单服务），每个服务可以独立开发、独立部署、独立的数据库，并且每个服务的语言也可以不同。

**微服务的关键点：按业务边界拆成多个能独立部署的小服务，每个服务管自己的数据，服务间通过网络通信。**

## 什么是分布式
**分布式是一种系统形态，**把一个大任务拆成多个部分，分散到多台自治的计算机上，**通过网络协作完成**，对外表现成一个整体。  

1. **自治：**每个节点是一台独立运行的计算机，各有各的本地状态，不会 "共享内存"；
2. **协作：**节点之间靠网络消息传递（RPC、消息队列）而不是函数调用；
3. **整体：**对使用它的人来说，就像在操作一台机器。

**分布式的关键点：多台机器分工协作，通过网络通信，对外像一个系统。**

## 什么是集群
**集群 = 多个节点干同一件事，对外像一个整体。**

比如一个 Redis 节点扛不住，或者怕它突然宕机，我们就**多复制几个一模一样的节点**出来。大家存着一样的数据，分担一样的压力。这就叫集群，主打一个“人多力量大”和“互相备份”。

## 总结一句话
**微服务不一定是分布式：**

+ 把订单、支付、库存这三个微服务，全部部署在同一台服务器的不同进程里，它们之间通过本地接口通信，这就是微服务，但不是分布式。

**分布式也不一定是微服务：**

+ 一个 Java 项目里，订单表按 user_id 取模拆到 4 个库、每个库再拆 8 张表。每条订单只存在某一个库的某一张表里，不是每个库都存全量订单。这就是分布式，但不是微服务。

# 企业常用搭配方案
**Spring Cloud** 是一套基于 Spring Boot 的**微服务架构开发****组件集**，提供了**服务发现、配置管理、负载均衡、熔断器**等分布式系统所需的核心组件，简化了微服务系统的构建和部署。  （核心定位：用**Spring生态的约定式配置**快速实现分布式系统）



**Spring Cloud Alibaba** 是 **Spring Cloud 的****扩展组件集**，它整合了阿里巴巴开源的微服务解决方案，为微服务架构提供**注册中心、配置管理、流量控制、分布式事务** 等能力。  （核心定位：让 Spring Cloud 用户**无缝使用**阿里云中间件，**补充**企业级分布式功能）



**Spring Cloud** 与 **Spring Cloud Alibaba** 都**不能叫做框架**，可以叫做**组件集**，Spring Cloud 组件集中包含很多组件，同样 Spring Cloud Alibaba 扩展组件集中也包含了很多组件，但不是所有组件都需要用上，目前在国内，对于分布式微服务系统来说，企业常用的组件搭配方案如下：

![](/images/5b34a58025fcd5ee.png)



# 系统架构的演变过程
Java系统架构的演变经历了从简单到复杂的过程，主要可以分为以下几个阶段：

## 单体架构
**架构图：**

![](/images/e1097db53c799035.png)

**核心概念：**

+ 域名：购买域名，更容易让用户记住你的网站。（云服务提供商可以帮你将**域名**与**公网 IP** 进行绑定。）
+ 公网 IP：购买服务器时，云服务提供商会自动提供公网 IP。
+ 节点：服务器称为节点。
+ 应用：例如美团外卖应用。
+ 数据库

**特点**：

+ 所有功能模块打包在一个应用中
+ 单一代码库和数据库
+ 通常使用WAR部署到服务器

**优点**：

+ 开发简单直接
+ 测试和部署方便
+ 初期性能较好

**缺点**：

+ **无法应对高并发**（因为只有一台服务器，假设一台服务器每秒只能处理 100 个请求，如果同时进来 1000 个请求，服务器就无法同时处理。）
+ **代码臃肿，维护困难**（例如：出现 bug 时，需要在庞大的代码中定位问题模块，日志混合在一起，很难分离关注点）
+ **扩展性差**

## 集群架构
**演进原因**：应对单体架构的**性能瓶颈**和**高可用需求**（**其实现在很多公司的项目也都是采用这种架构的，这种架构可以满足大部分的需求**）

**架构图：**

![](/images/143607da4be4f896.png)

**核心概念：**

+ 副本：对服务器进行复制形成了副本。
+ 网关：所有请求流量的入口，不负责处理真正的业务请求，它把收到的所有请求转给后面真正处理业务的服务器。
+ 路由：网关把所有接收到的请求转给后面真正处理业务的服务器，这个过程称为请求的路由。
+ 负载均衡：在路由的期间会经过负载均衡算法，将请求的流量均分给服务器，这样不至于有的服务器太忙，或者有的服务器太闲。假设一个服务器可以处理 200 个请求，3 台服务器就可以处理 600 个请求。
+ 扩缩容：未来业务进一步扩大，可以对服务器进行增加副本，这个过程叫做扩容。或者业务量变少之后，删除服务器的某些副本，这个过程叫做缩容。

**特点**：

+ 多个相同的单体应用实例组成结构
+ 通过负载均衡(Nginx)分配请求
+ 共享数据库或数据库主从复制（数据库也是一个集群）

**优点**：

+ 提高了系统吞吐量和可用性
+ 实现了水平扩展
+ 故障转移能力增强

**缺点**：

+ 应用本身仍是单体，假设其中订单模块要升级，整个项目需要重新打包，所有的服务器上的项目需要全部下线，模块化升级会导致牵一发而动全身。
+ 应用本身仍是单体，技术栈单一，如果现在项目中需要开发一个新的模块，例如直播模块，而直播模块的实现需要依靠流媒体相关的技术，Java 在流媒体方面就没有 C 语言好，那么使用 C 语言开发的直播模块就无法融入到我们的单体应用中。也就是说，**对于要求多语言开发的团队，以目前的集群架构来说是存在局限性的**。
+ 会话管理需要额外处理(如Session共享)

## 微服务架构
**演进原因**：解决**复杂业务系统的模块化升级**和**多语言团队问题**。



**系统按****业务/功能****拆分为多个服务，数据也进行相应的拆分：**

![](/images/31688cd5b941aff5.png)

系统按照业务/功能拆分出来的每一个服务都叫做：微服务。

数据库也要进行对应的拆分，**支付服务**连接**支付数据库**，**商品服务**连接**商品数据库**，如果**商品服务**需要**支付数据**，则**商品服务**不能直接连接**支付数据库**，而是让**商品服务**去找**支付服务**获取数据。这样就达到了**数据隔离**。

每个微服务都可以独立的部署。

每个微服务的数据是隔离的。

每个微服务实现的语言是可以不同的。

以上体现了每个微服务是自治的。在微服务架构中，**“自治”（Autonomy） 是核心设计原则之一**，指的是每个微服务能够独立运作、自我管理，尽可能减少对外部服务的依赖。



**特点**：

+ 系统按业务/功能拆分为多个服务
+ 服务间通过RPC/REST/gRPC等通信
+ 每个服务可独立开发、部署和扩展

**优点**：

+ 模块化程度高
+ 技术栈灵活
+ 独立扩展和部署
+ 容错性更好

**缺点**：

+ 系统复杂度高
+ 需要处理分布式事务
+ 运维监控难度大
+ 网络延迟问题



**架构图：**

![](/images/7487a3ba415fbfec.png)

**核心概念：**

+ **API 网关：**Spring Cloud Gateway 是 Spring 生态里的 **API 网关**，API 网关是**所有外部请求的统一入口，负责路由转发、鉴权等。**

**假设在 API 网关中配置了这样的路由规则：**

```text
规则：Path=/user/**
转发到：user-service
```

**当请求 **`**GET /user/123**`**到达时，会自动转发到 **`**user-service**`**这个微服务来处理本次请求。**

**如果 **`**user-service**`**这个微服务在注册中心上有多个健康的实例，网关负责来选择其中一个实例来处理请求。**

+ **微服务**：系统按照业务/功能拆分出来的每一个服务叫做微服务。
+ **单点故障**：不要将某个微服务的所有副本放到同一个物理机中，假设将配送微服务包括所有的副本全部放到一台物理机中，如果宕机后，整个项目中就不再有配送相关的功能了，分布式应用就不能再提供完整的功能。因此要消除单点故障【分布式系统的金标准】。（俗话说：不要把所有的鸡蛋放到一个篮子当中。）
+ **远程调用**：假设直播服务需要用户服务提供数据时，直播服务可以发送 HTTP 请求，用户服务返回 JSON 数据给直播服务，这个过程我们称为远程调用。例如通过 RPC（Remote Procedure Call）/REST/gRPC 等方式通信。（**SpringCloud OpenFeign 是基于 HTTP 的 REST 风格的调用**）
+ **注册中心**：提供服务注册与服务发现。保证微服务之间的调用畅通无阻。
+ **配置中心**：项目的所有微服务的配置集中管理，修改配置不需要重新发版。
+ **服务雪崩**：由于某个微服务故障，一个微服务的故障影响到了整个微服务调用链，在高并发的情况下，**瞬间千万个请求**会导致**千万个微服务调用链**发生阻塞，影响到整个应用的运行。被称为服务雪崩。【某个微服务故障（**如响应超时、宕机**）。调用它的**依赖服务**因资源耗尽（如线程池满、连接数超限）而连锁故障。故障沿调用链向上扩散，最终导致整个系统不可用。】

![](/images/8faf97d67e5d30c4.png)

+ **服务熔断**：服务熔断用来解决服务雪崩的问题。

:::info
**场景：用户服务**调用**订单服务**时，订单服务突然卡顿（比如响应变慢或超时）。如果**用户服务一直傻等****订单服务**响应，会导致自己的线程池被占满，进而拖垮整个调用链（雪崩效应）。

**熔断机制的作用**：让用户服务在检测到订单服务不可用时，直接放弃等待，快速返回失败（比如默认值或错误提示），避免自己被拖垮。

**在服务熔断中进行如下配置**：

+ **触发条件（比如）**：5秒内，超过50%的请求卡顿（超时或报错）。
+ **熔断动作**：立即开启熔断，后续所有请求直接失败（不再真正调用订单服务）。
+ **恢复试探（比如）**：过一段时间（如30秒），放一个请求试试订单服务是否恢复。如果成功，就逐步恢复正常调用；如果仍然失败，继续保持熔断状态。

**白话总结**：“订单服务不行了？用户服务直接摆烂不调它了，等它恢复了再说！”（就像电路里的保险丝，电流过大就熔断，保护整个系统）

:::



## 云原生架构
**云原生就是专门为云环境（像搭积木一样）设计应用的开发方法，让你的软件能像乐高一样灵活拼装、自动伸缩、永不宕机。**

+ **传统开发**：盖一栋砖混楼房，盖好了就很难改
+ **云原生**：用**标准化集装箱**搭建，随时可以：
    - 增加或减少房间（自动伸缩）
    - 换掉坏掉的集装箱（故障自愈）
    - 快速拼出新楼层（快速迭代）

**特点**：

+ **容器化部署(Docker)**：把应用和它的运行环境打包成“标准化集装箱”，在哪台电脑都能一键运行
+ **动态编排(Kubernetes)**：你可以把它看做智能调度系统，自动管理成千上万个“集装箱”的启停、扩容和修复
+ **微服务+DevOps+持续交付：在云原生中，**把大App拆成独立小功能【微服务】，开发和运维用“自动化流水线”协作【DevOps】，可以像手机APP更新一样随时发布新功能【持续交付】
+ **服务网格(Service Mesh)**：服务网格是给所有微服务装上“智能对讲机”，自动处理通信问题
+ **无服务器(Serverless)**：云原生是无服务器的，写代码时完全不用管服务器，像用“云函数”一样，**按实际使用量计费，不用时自动休眠不占资源**

## 架构选择建议
+ 初创项目：单体
+ 中型系统：集群或初步微服务
+ 大型复杂系统：成熟的微服务或云原生架构

架构演进的**核心驱动因素**是**业务规模**和**技术需求的变化**，**没有最好**的架构，**只有最适合**当前场景的架构。

# 创建微服务项目
1. Spring Cloud 是基于 Spring Boot 的，每一个微服务项目都是 Spring Boot 项目。
2. 项目中需要用到：
    1. JDK
    2. Spring Boot
    3. Spring Cloud
    4. Spring Cloud Alibaba
3. Spring Cloud Alibaba 代码托管在 github 上，Spring Cloud Alibaba 官方文档（中文）：[https://sca.aliyun.com](https://sca.aliyun.com)

## 版本说明
[https://sca.aliyun.com/docs/2025.x/overview/version-explain/](https://sca.aliyun.com/docs/2025.x/overview/version-explain/)

**截至 2026 年 9 月：下面截图来自 Spring Cloud Alibaba 官方文档**

![](/images/e38a7dcefd00e77f.png)



**我们课程中使用的版本号：**

+ JDK21
+ Spring Boot：**3.5.0**
+ Spring Cloud：**2025.0.0**
+ Spring Cloud Alibaba：**2025.0.0.0**

**组件采用的版本号：**

![](/images/a92446465950390d.png)

## 项目工程结构图
![](/images/af00bb7987620bb0.png)

## 创建微服务项目
### 创建 jike-cloud 工程
1. **创建 Spring Boot 工程：**

![](/images/246902676c7c5238.png)



2. **删除没必要的，留下下图的**

![](/images/2ea47a958ba920ac.png)



3. **配置 JDK21**

![](/images/9dd3949d6f36e406.png)



4. **配置 Maven**

![](/images/79180a27e58aef7f.png)



5. **编写 pom.xml**

```xml
&lt;?xml version="1.0" encoding="UTF-8"?&gt;

    &lt;modelVersion&gt;4.0.0&lt;/modelVersion&gt;
    
        &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
        &lt;artifactId&gt;spring-boot-starter-parent&lt;/artifactId&gt;
        &lt;version&gt;3.5.0&lt;/version&gt;
        &lt;relativePath/&gt; &lt;!-- lookup parent from repository --&gt;
    

    &lt;!--打包方式pom--&gt;
    pom

    &lt;groupId&gt;com.jkweilai&lt;/groupId&gt;
    &lt;artifactId&gt;jike-cloud&lt;/artifactId&gt;
    &lt;version&gt;0.0.1-SNAPSHOT&lt;/version&gt;
    &lt;name&gt;jike-cloud&lt;/name&gt;
    &lt;description&gt;jike-cloud&lt;/description&gt;

    &lt;!--版本统一管理--&gt;
    
        &lt;java.version&gt;21&lt;/java.version&gt;
        UTF-8
        &lt;spring-cloud.version&gt;2025.0.0&lt;/spring-cloud.version&gt;
        &lt;spring-cloud-alibaba.version&gt;2025.0.0.0&lt;/spring-cloud-alibaba.version&gt;
    

    &lt;!--依赖统一管理：版本锁定--&gt;
    &lt;dependencyManagement&gt;
        &lt;dependencies&gt;
            &lt;dependency&gt;
                &lt;groupId&gt;org.springframework.cloud&lt;/groupId&gt;
                &lt;artifactId&gt;spring-cloud-dependencies&lt;/artifactId&gt;
                &lt;version&gt;${spring-cloud.version}&lt;/version&gt;
                &lt;!-- 将spring-cloud-dependencies项目的dependencyManagement引入到当前项目中 --&gt;
                &lt;type&gt;pom&lt;/type&gt;
                &lt;scope&gt;import&lt;/scope&gt;
            &lt;/dependency&gt;
            &lt;dependency&gt;
                &lt;groupId&gt;com.alibaba.cloud&lt;/groupId&gt;
                &lt;artifactId&gt;spring-cloud-alibaba-dependencies&lt;/artifactId&gt;
                &lt;version&gt;${spring-cloud-alibaba.version}&lt;/version&gt;
                &lt;!-- 将spring-cloud-alibaba-dependencies项目的dependencyManagement引入到当前项目中 --&gt;
                &lt;type&gt;pom&lt;/type&gt;
                &lt;scope&gt;import&lt;/scope&gt;
            &lt;/dependency&gt;
        &lt;/dependencies&gt;
    &lt;/dependencyManagement&gt;

    &lt;build&gt;
        
            
                &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
                &lt;artifactId&gt;spring-boot-maven-plugin&lt;/artifactId&gt;
            
        
    &lt;/build&gt;



```



6. **删除 src 目录**

![](/images/8b3d57abed3a49b8.png)

### 创建 jike-services
1. **在 jike-cloud 父工程上点击右键，新建模块**

![](/images/23e289a46b06852a.png)

![](/images/eef197d2bd25a8c2.png)

2. **编写 pom.xml 文件**

```xml
&lt;?xml version="1.0" encoding="UTF-8"?&gt;

    &lt;modelVersion&gt;4.0.0&lt;/modelVersion&gt;
    
        &lt;groupId&gt;com.jkweilai&lt;/groupId&gt;
        &lt;artifactId&gt;jike-cloud&lt;/artifactId&gt;
        &lt;version&gt;0.0.1-SNAPSHOT&lt;/version&gt;
    

    &lt;!--打包方式pom--&gt;
    pom

    &lt;artifactId&gt;jike-services&lt;/artifactId&gt;

    
        &lt;maven.compiler.source&gt;21&lt;/maven.compiler.source&gt;
        &lt;maven.compiler.target&gt;21&lt;/maven.compiler.target&gt;
        UTF-8
    


```

3. **删除 src 目录**

![](/images/f2bb0e7f9b5314a3.png)

### 创建 service-product 和 service-order
1. **创建 service-product 模块**

![](/images/bcb51b9806c2ee0c.png)

2. **创建 service-order 模块**

![](/images/0c428545d3b7cebf.png)

3. **查看继承结构是否正确**

![](/images/be0cd4e5ff4445c4.png)

Maven 窗口的右上角有三个点，点击选择 Group Modules 以分组的方式显示结构。可以清楚的看到它们的继承关系。

### 在 jike-services 中引入公共依赖
可以在 jike-services 模块中引入公共依赖，在 pom.xml 中添加以下配置：

```xml
&lt;dependencies&gt;
    &lt;!--注册中心/配置中心：服务注册与服务发现 Spring Cloud Alibaba Nacos--&gt;
    &lt;dependency&gt;
        &lt;groupId&gt;com.alibaba.cloud&lt;/groupId&gt;
        &lt;artifactId&gt;spring-cloud-starter-alibaba-nacos-discovery&lt;/artifactId&gt;
    &lt;/dependency&gt;
    &lt;!--远程调用 Spring Cloud OpenFeign--&gt;
    &lt;dependency&gt;
        &lt;groupId&gt;org.springframework.cloud&lt;/groupId&gt;
        &lt;artifactId&gt;spring-cloud-starter-openfeign&lt;/artifactId&gt;
    &lt;/dependency&gt;
&lt;/dependencies&gt;
```



通过下图可以看到子模块已经自动引入这些依赖：

![](/images/d312946bb9194a56.png)
