---
title: "Spring Security和OAuth2和JWT"
---

# Spring Security快速入门
**官方文档：**[https://docs.spring.io/spring-security/reference/index.html](https://docs.spring.io/spring-security/reference/index.html)



**先来记住几个单词：**

1. `**authenticate**`**：动词，认证。（登录的动作）**
2. `**authentication**`**：名词，凭证。（登录成功得到的入场券，凭证中含有****权限列表****）**
3. `**authority**`**：名词，权限。(权限列表/多个权限：**`**authorities**`**)**
4. `**authorize**`**：动词，授权。**

## Spring Security 能做什么
**身份认证：**

+ 身份认证是验证`谁正在访问系统资源`，判断用户是否为合法用户。认证用户的常见方式是要求用户输入用户名和密码。
+ 身份认证本质就是登录。

**授权：**

+ 用户进行身份认证后，系统会控制`谁能访问哪些资源`，这个过程叫做授权。用户无法访问没有权限的资源。

**防御常见攻击**

## 身份认证（authentication）
**官方代码示例：**[https://github.com/spring-projects/spring-security-samples/tree/main](https://github.com/spring-projects/spring-security-samples/tree/main)

### 创建Spring Boot项目
创建 Spring Boot 项目，项目名为：`spring-security-demo`

JDK 版本采用：`21`

SpringBoot 版本采用：`3.5.6`，它自动依赖的 `Spring Security`版本是 `6.5.5`

创建项目过程中选择这些依赖：`web`、`security`、`thymeleaf`

### 创建IndexController
```java
package com.jkweilai.spring.security.demo.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class IndexController {

    @GetMapping("/")
    public String index(){
        return "home";
    }
}

```

### 创建 home.html
在 `templates`目录下新建 `home.html`，并编写以下代码：

```html
&lt;!DOCTYPE html>
&lt;html lang="en" xmlns:th="https://www.thymeleaf.org"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;title&gt;这是一个受Spring Security保护的资源&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;h1&gt;你好，Spring Security！&lt;/h1&gt;
&lt;!-- 注意:Spring Security中自动为我们提供了 /logout 请求的默认处理流程--&gt;
[退出系统](@{/logout})
&lt;/body&gt;
&lt;/html&gt;
```

### 启动项目测试
访问地址：[http://localhost:8080/](http://localhost:8080/)，浏览器自动跳转到登录页面：[http://localhost:8080/login](http://localhost:8080/login)



**Spring Security 默认提供了一个用户：**`**user**`

密码在启动项目时的控制台上可以查看，如下图所示：

![](/images/3ef085d22ad6ec08.png)



输入用户名和密码之后，点击 `Sign in`，登录成功，**才会执行受保护的 **`**IndexController**`，最终跳转到`home.html`，如下图：

![](/images/f108c50e0fe0cc1f.png)



点击退出系统时，会自动跳转到提示页面：

![](/images/6196527e6aeaa39f.png)



点击 `Log Out`后退出系统：

![](/images/711c45632574de15.png)

### Spring Security 帮我们做了什么
1. **保护应用程序URL，要求对应用程序的任何交互进行身份验证**

:::info
**只要你项目中引入 SpringSecurity 的依赖**。 Spring Security 默认会把你整个网站的所有页面和接口都“锁起来”。任何人想访问，都必须先登录（证明自己是合法用户）。除了少数几个默认的端点（如 /login, /error），其他所有请求路径默认都需要认证。你可以通过配置来改变哪些路径需要认证，哪些可以公开。

:::

2. **程序启动时生成一个默认用户：user**

:::info
为了方便你第一次启动项目就能登录测试，Spring Security 会自动创建一个临时账户，用户名就叫 user。只要你没有在配置文件（如 application.properties）中指定自己的用户名和密码，这个默认用户就会被创建。

:::

3. **生成一个默认的随机密码，并将此密码记录在控制台上**

:::info
每次启动应用密码都会变，所以你必须在程序启动时，去 IDE 的控制台日志里找到它才能登录。

:::

4. **生成默认的登录表单，提供了基于表单的登录，以及注销流程**

:::info
它自动给你做了一个非常简单的登录页面（你访问任何受保护的页面都会跳转到这个页面）和一个处理退出的功能。你不需要自己写这两个页面的 HTML 代码。它帮你把“用户输入用户名密码提交登录”和“用户点击退出”这一整套逻辑都做好了。你只需要用就行了。

:::

5. **对于Web请求，重定向到登录页面；对于服务请求，返回401未经授权**

:::info
Web请求：比如你在浏览器里直接输入网站地址。如果没登录，它会友好地跳转到登录页面，让你去登录。

服务请求：比如前端 JavaScript 用 Ajax 调用一个后端 API 接口。如果没登录，它不会返回一个 HTML 登录页面（因为前端程序看不懂），而是直接返回一个标准的 HTTP 401 状态码，告诉前端“你未经授权，请先认证”。

浏览器发的是 `Accept: text/html`，Spring Security 判定为浏览器，未登录就重定向到登录页；而 ApiPost 发的是 `Accept: */*`，被判定为 API 客户端，未登录就直接返回 401。

:::

6. **防止 CSRF 攻击（跨站请求伪造攻击）（****默认开启****）**

:::info
**CSRF 攻击：**

1. 你登录了网银系统，网银系统给你颁发了令牌，令牌存储在浏览器的 cookie 中。
2. 你没有关闭浏览器，在同一个浏览器中，你浏览了其他网站，黑客诱导你点击了某个链接。
3. 这个链接自动向网银发起转账请求，只要请求路径是网银系统的路径，那么请求路径关联的 Cookie 就会自动提交，这是浏览器的默认行为。
4. 因为网银收到了合法 Cookie，网银会认为这是合法的请求，完成向黑客账户的转账。

**Spring Security 的做法**：

1. 它会为**每个表单**生成一个唯一的、随机的“令牌”（Token）。
2. 当提交表单时，必须把这个令牌也一起提交上来。服务器会验证令牌是否正确。

**核心原理：**

1. **Cookie**：浏览器自动带，黑客能用
2. **Spring Security 为表单生成的 Token**：藏在表单里，每次不同，黑客拿不到（**同源策略:**黑客的网站**读不到**网银页面里的内容，所以藏在网银表单里的 Token 它拿不到，也就无法伪造出带正确 Token 的请求）

:::

7. **提供了多种安全机制来防御会话相关的攻击（****HttpOnly 默认开启,Secure 非默认开启****）**

:::info
**安全的 Cookie 标志**：它会在你的登录凭证 Cookie 上设置 HttpOnly 和 Secure 属性。HttpOnly 能防止 JavaScript 窃取 Cookie，Secure 要求 Cookie 只能在 HTTPS 连接下传输。

:::

8. **写入Strict-Transport-Security以确保HTTPS（****非默认开启的****）**

:::info
如果我们在 Spring Security 框架中开启了自动写入Strict-Transport-Security 到响应头。用户通过HTTPS成功访问网站一次，浏览器就会记住"此站点必须使用HTTPS"的规则，后续所有访问（包括HTTP链接）都会自动升级为HTTPS请求。

:::

9. **写入X-Content-Type-Options以处理嗅探攻击（****默认开启****）**

:::info
有些浏览器很“热心”，会主动猜测服务器返回内容的类型（比如一个文本文件，浏览器可能会猜它是 HTML 或 JavaScript）。这就有安全风险，攻击者可能利用这个特性执行恶意代码。

**Spring Security 的做法**：通过设置 `X-Content-Type-Options: nosniff` 这个响应头，直接命令浏览器：“别瞎猜！我说这个文件是什么类型，它就是什么类型。” 这样就关闭了浏览器的内容类型猜测行为。

:::

10. **写入Cache Control头来保护经过身份验证的资源（****默认开启****）**

:::info
登录后的一些敏感页面**可能被浏览器或中间代理服务器缓存下来**。Spring Security 默认会对这些需要认证的请求加上 `Cache-Control` 头，告诉浏览器和缓存服务器“不要缓存这个页面的内容”。

:::

11. **写入X-Frame-Options以处理****点击劫持****攻击（****默认开启****）**

:::info
举个例子，先了解一下两步验证是什么？

很多账号（网银、邮箱、社交平台）都开了**两步验证（2FA）**：登录时除了密码，还要再输入手机短信验证码。

黑客就算偷到了你的密码，没有第二步验证码也登不进去。



黑客通过**点击劫持攻击**可以关闭你的两步验证规则：

1. 你之前登录过某社交平台，浏览器里存着有效的登录 Cookie，且没有退出。
2. 黑客做了个页面，标题是"**免费领取 100 元话费**"，上面有个醒目按钮"**立即领取**"。但页面里偷偷藏了一个透明 iframe，加载的正是那个平台的**账号安全设置页**，用 CSS 设成完全透明、盖在最上层。
3. 黑客通过精确定位，让设置页里的"**确认关闭两步验证**"按钮，正好压在你看到的"**立即领取**"按钮上面。
4. 你点击**立即领取**，实际上点击了**确认关闭两步验证。关闭成功，黑客现在拿窃取的密码即可登录。**



**Spring Security 的做法**：通过设置 `X-Frame-Options: DENY` 这个响应头，告诉浏览器：“不允许任何网站用 iframe 把我嵌入进去。” 这样就从根本上防止了这种攻击。

:::

## Spring Security 的底层原理
**官方文档：**[**https://docs.spring.io/spring-security/reference/servlet/architecture.html**](https://docs.spring.io/spring-security/reference/servlet/architecture.html)

Spring Security 底层的原理是使用传统的 **Servlet 过滤器**完成的。

### 核心架构：过滤器链(Filter Chain)


Spring Security 的本质就是一个精心编排的过滤器链，每个过滤器负责特定的**安全任务**。



**Spring Security 6.5.x**，**默认的**过滤器链如下（按实际执行顺序）：

1. **DisableEncodeUrlFilter**：禁用 URL 重写，防止 `jsessionid` 暴露在地址栏。
2. **WebAsyncManagerIntegrationFilter**：将 SecurityContext 集成到异步请求中，确保异步线程也能访问登录信息。
3. **SecurityContextHolderFilter**：
    1. 从 `SecurityContextRepository` 读取 `SecurityContext`，并设置到 `SecurityContextHolder`。
    2. **把上次请求保存的登录状态读出来，放进当前请求的 SecurityContextHolder 里**
4. **HeaderWriterFilter**：写入安全响应头，如 `X-Frame-Options`、`X-XSS-Protection`等。
5. **CsrfFilter**：CSRF 防护，校验表单或请求头中的 CSRF Token。
6. **LogoutFilter**：每个请求都会走，但它**只对 **`**/logout**`** 生效**，其它请求它看一眼就放行，主要是执行注销逻辑（清除上下文、失效会话）。
7. **UsernamePasswordAuthenticationFilter**：表单登录过滤器，处理 POST /login 认证。
8. **DefaultResourcesFilter**：**放行静态资源请求**，让登录页用的 CSS、JS、图片等静态文件不经过后续的认证授权检查，直接通过。
9. **DefaultLoginPageGeneratingFilter**：未自定义登录页时生成默认登录页。
10. **DefaultLogoutPageGeneratingFilter**：未自定义注销页时生成默认注销确认页。
11. **BasicAuthenticationFilter**：
    1. 处理 HTTP Basic 认证。
    2. HTTP Basic 认证就是把**用户名:密码用 Base64 编码后放在请求头 **`**Authorization: Basic xxx**`** 里**发给服务器来验证身份的一种最基础的认证方式（明文编码、必须配 HTTPS）。开了 httpBasic 该过滤器才存在，然后它**只对带 **`**Authorization: Basic**`** 头的请求做认证，其它请求它直接放行**。
12. **RequestCacheAwareFilter**：缓存被拦截的请求，登录成功后跳回原地址。
13. **SecurityContextHolderAwareRequestFilter**：把原生 request 包装一层，让 `getUserPrincipal()`、`isUserInRole()` 这些 Servlet 自带的安全方法，从原来返回空值变成能真正读到 Spring Security 里的当前登录用户和角色。
14. **AnonymousAuthenticationFilter**：请求没登录时，它给这个请求**塞一个"匿名用户"身份**（不是 null），这样后面的代码拿身份时永远有东西可用，不用到处写判空代码。**强调：**匿名身份只是个"占位符"，保证代码取身份时不报 null；**真正能不能访问，由后面的授权检查决定**，匿名身份照样会被拦。
15. **ExceptionTranslationFilter**：捕获后面的认证/授权异常，决定返回 401（**没登录**）、403（**登录了但没权限**） 还是跳转登录页。
16. **AuthorizationFilter**：最终授权检查，决定请求能否访问目标资源。



**一个过滤器，一个安全任务，排队执行，就像工厂的流水线一样，每个过滤器只负责自己的"工序"。**



**这种设计的好处：**

1. **单一职责**：每个过滤器只做一件事，代码清晰
2. **灵活组合**：可以根据需要启用/禁用特定过滤器
3. **可插拔**：可以自定义过滤器插入到链中任意位置
4. **灵活控制顺序**：过滤器的执行顺序很关键（比如先认证后授权）

### **桥接/委托过滤器** DelegatingFilterProxy
它是 `**Spring 框架**`提供的，`Spring Security`中使用了它。

`DelegatingFilterProxy` 是注册在 Servlet 容器里的一个标准 Filter，**由 Servlet 容器实例化和管理**；它自己不做过滤逻辑，而是**去 Spring 容器里找到真正的 **`**Bean Filter**`，把请求委托给它执行。这样就把 Servlet 容器和 Spring 容器桥接起来了。


![](/images/44f5323f08b3d5d3.png)

### **过滤器链的总入口 **FilterChainProxy
**FilterChainProxy 的作用：**它是 Spring Security 的总入口，它根据请求（URL、HTTP 方法、请求头等条件）匹配到对应的那条 `SecurityFilterChain`，然后按配置顺序把这条链上的所有过滤器依次执行一遍。

![](/images/dbde08bd70c16944.png)

![](/images/81fc1b312d9b6e67.png)

### 过滤器链 SecurityFilterChain
`FilterChainProxy` 匹配到对应的 `SecurityFilterChain` 后，把链上的过滤器组织成一条内部 `FilterChain`，然后调用 `chain.doFilter()`，由它**自动依次执行**链上每个过滤器。



![](/images/a05ac5a12e66af87.png)



### **Servlet 原生链和 Spring Security 安全链之间的对接点**
以下这段源码把 Spring Security 的过滤器列表和原生 Servlet 过滤器链串起来，**逐个执行 Security 过滤器，全部执行完后再交给原生链继续往下走**：

```java
private static final class VirtualFilterChain implements FilterChain {
    
    private final FilterChain originalChain;          // 原生Servlet过滤器链
    private final List&lt;Filter&gt; additionalFilters;     // Spring Security的过滤器列表
    private final int size;                           // 过滤器数量
    private int currentPosition = 0;                  // 当前执行位置

    // 构造函数：传入原生链和Security过滤器
    private VirtualFilterChain(FilterChain chain, List&lt;Filter&gt; additionalFilters) {
        this.originalChain = chain;
        this.additionalFilters = additionalFilters;
        this.size = additionalFilters.size();         // 缓存大小
    }

    @Override
    public void doFilter(ServletRequest request, ServletResponse response) throws IOException, ServletException {
        // 1. 如果Security过滤器都执行完了 → 执行原生链
        if (this.currentPosition == this.size) {
            this.originalChain.doFilter(request, response);
            return;
        }
        
        // 2. 执行下一个Security过滤器
        this.currentPosition++;
        Filter nextFilter = this.additionalFilters.get(this.currentPosition - 1);
        
        // 日志：正在执行第几个过滤器
        if (logger.isTraceEnabled()) {
            String name = nextFilter.getClass().getSimpleName();
            logger.trace(LogMessage.format("Invoking %s (%d/%d)", name, this.currentPosition, this.size));
        }
        
        // 关键：执行过滤器，并传入this（让过滤器能调用链的下一个）
        nextFilter.doFilter(request, response, this);
    }
}
```



## 默认过滤器链
`Spring Security`默认只提供了**一条安全过滤器链**，通过**配置日志**或**断点调试**都可以查看这个**默认的过滤器链**。



`Spring Security`的版本迭代非常快，不同的版本查看效果不同，当前文档中的版本号是：**6.5.5**

### 配置日志
在 `application.properties`中添加以下配置（**实际开发中要去掉，要不然打印日志太多**）：

```yaml
logging.level.org.springframework.security=DEBUG
logging.level.org.springframework.security.web.FilterChainProxy=TRACE
logging.level.org.springframework.security.config=DEBUG
```



然后启动服务器，**复制密码**，清空控制台，访问首页：[http://localhost:8080/](http://localhost:8080/)，查看控制台信息如下（部分截图）：

![](/images/688bf8bfcae81d38.png)



从日志里可以看到，Spring Security 默认的安全过滤器链大约有 16 个过滤器。当发送 `GET /` 请求时，这 16 个过滤器都会被调用。

但被调用不代表都会执行核心逻辑。比如 `LogoutFilter`，虽然它也被调用了，但因为请求路径不是 `/logout`，它会立刻结束，不会做额外处理。所以不用担心效率问题。

另外，为什么有的请求会**走完  整个过滤器链**，有的只走一部分？这涉及 Spring Security 的**过滤器链短路机制**：当某个过滤器已经能完全处理请求时，后续过滤器就不再执行。



### 断点调试
通过断点调试的方式，也可以看到。找到 `DefaultSecurityFilterChain`类，在下图位置添加断点：

![](/images/db8a163ebfc0adc8.png)



直接启动项目，启动项目的时候自动就会走到这个断点上，可以清楚的看到默认有 16 个过滤器，如下图：

![](/images/a59f74edaab2356f.png)



## SecurityProperties
默认情况下 `Spring Security` 将初始的用户名和密码存到了 `SecurityProperties` 类中。这个类中有一个静态内部类 `User`，配置了默认的用户名（name = "user"）和密码（password = uuid）

![](/images/197450b34527b04f.png)



我们也可以将用户名、密码配置在SpringBoot的配置文件中：在application.properties中配置自定义用户名和密码

![](/images/f7256a92b0219684.png)

![](/images/fac1d15021ebaa89.png)

```properties
spring.security.user.name=user
spring.security.user.password=123
```

# Spring Security自定义配置


**官方文档：**[**https://docs.spring.io/spring-security/reference/servlet/configuration/java.html**](https://docs.spring.io/spring-security/reference/servlet/configuration/java.html)

## 基于内存的用户认证
### 创建用户信息查询器
要完成用户认证，需要为 IoC 容器注入一个 `UserDetailsService` 类型的 Bean，内存认证和数据库认证都是如此。

`UserDetailsService` 是 Spring Security 的“用户信息查询器”，核心作用是：根据用户名加载对应的用户信息（用户名、密码、权限等）。

它是一个接口，本身不能被直接注入，真正注入的是它的实现类：

+ **内存认证**：使用 `InMemoryUserDetailsManager`。它把用户信息直接存在应用内存中，既负责存储，也负责认证时按用户名查询。
+ **数据库认证**：使用自定义实现类。用户信息存在数据库里，认证时从数据库查询。

所以，不管用户信息存在哪里，Spring Security 认证时统一通过 `UserDetailsService` 来获取用户。



**编写以下配置：**

```java
package com.example.demo.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;

@Configuration
public class WebSecurityConfig {

    // 注入 UserDetailsService，供 Spring Security 认证时查询用户
    @Bean
    public UserDetailsService userDetailsService() {

        // 基于内存的用户管理器
        InMemoryUserDetailsManager manager = new InMemoryUserDetailsManager();

        // 创建一个用户
        UserDetails user = User.withDefaultPasswordEncoder()
                .username("user")
                .password("123456")
                .roles("USER")
                .build();

        // 存入内存
        manager.createUser(user);

        return manager;
    }
}
```

测试：使用用户名 `user`，密码 `123456`进行登录。`**application.properties**`**文件中配置的用户名密码就没用了。**

### 基于内存的用户认证流程
**一、启动阶段（准备用户数据）**

1. **加载配置**：Spring 启动时，`@EnableWebSecurity` 生效，启用安全框架。
2. **创建用户服务**：执行 `userDetailsService()`，创建内存版用户管理器 `InMemoryUserDetailsManager`。
3. **存储用户**：创建用户对象（用户名、加密密码、角色），存入管理器的内部 Map（key 是用户名，value 是 `UserDetails`）。

结果：框架知道有一个合法用户 `user`，密码是 `123456`。

**二、认证阶段（验证登录）**

1. **拦截请求**：访问受保护页面时，过滤器链发现未登录，重定向到登录页。
2. **提交凭证**：用户输入用户名和密码，点击登录。
3. **核心验证**：
    - **查用户**：认证管理器调用 `UserDetailsService.loadUserByUsername("user")`，从内存 Map 中查出对应的 `UserDetails`。
    - **比密码**：认证器用 `PasswordEncoder` 校验用户提交的明文密码与查出的已存储密码是否匹配。
4. **成功/失败**：
    - **成功**：密码匹配，认证通过，用户信息存入本次会话的 `SecurityContext`，跳转到最初想访问的页面。
    - **失败**：密码不匹配，返回登录错误页。



**三、****了解一下核心代码**

大家可以添加断点，追踪一下以下类中的相关方法，帮助大家理解基于内存的用户认证流程：

1. `UsernamePasswordAuthenticationFilter`的`attemptAuthentication`方法。
2. `InMemoryUserDetailsManager`的`loadUserByUsername`方法。
3. `DaoAuthenticationProvider`的`additionalAuthenticationChecks`方法。



用户名密码认证过滤器`UsernamePasswordAuthenticationFilter`中有一个方法 `attemptAuthentication`，它的作用是：**从请求中取出用户名和密码，封装成认证令牌，交给认证管理器去认证。**

```java
@Override
public Authentication attemptAuthentication(HttpServletRequest request, HttpServletResponse response)
        throws AuthenticationException {
    if (this.postOnly && !request.getMethod().equals("POST")) {
        throw new AuthenticationServiceException("Authentication method not supported: " + request.getMethod());
    }
    // 获取请求提交的用户名
    String username = obtainUsername(request);
    username = (username != null) ? username.trim() : "";
    // 获取请求提交的密码
    String password = obtainPassword(request);
    password = (password != null) ? password : "";
    // 封装成未认证的认证令牌
    UsernamePasswordAuthenticationToken authRequest = UsernamePasswordAuthenticationToken.unauthenticated(username,
            password);
    setDetails(request, authRequest);
    // 交给认证管理器去认证
    return this.getAuthenticationManager().authenticate(authRequest);
}
```

`InMemoryUserDetailsManager`中的 `loadUserByUsername`方法，代码如下：**根据用户名找到内存中存储的用户。**

```java
@Override
public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
    // 按用户名从内存 Map 中查出用户
    UserDetails user = this.users.get(username.toLowerCase(Locale.ROOT));
    if (user == null) {
        throw new UsernameNotFoundException("user '" + username + "' not found");
    }
    if (user instanceof CredentialsContainer) {
        return user;
    }
    return new User(user.getUsername(), user.getPassword(), user.isEnabled(), user.isAccountNonExpired(),
            user.isCredentialsNonExpired(), user.isAccountNonLocked(), user.getAuthorities());
}
```

`DaoAuthenticationProvider`中的 `additionalAuthenticationChecks`方法，代码如下：**用 PasswordEncoder 校验用户提交的密码与已存储的密码是否匹配。**

```java
@Override
@SuppressWarnings("deprecation")
protected void additionalAuthenticationChecks(UserDetails userDetails,
        UsernamePasswordAuthenticationToken authentication) throws AuthenticationException {
    // 用户没提交密码，直接认证失败
    if (authentication.getCredentials() == null) {
        this.logger.debug("Failed to authenticate since no credentials provided");
        throw new BadCredentialsException(this.messages
            .getMessage("AbstractUserDetailsAuthenticationProvider.badCredentials", "Bad credentials"));
    }
    // 获取用户提交的密码
    String presentedPassword = authentication.getCredentials().toString();
    // 用 PasswordEncoder 校验提交的密码与已存密码是否匹配
    if (!this.passwordEncoder.get().matches(presentedPassword, userDetails.getPassword())) {
        this.logger.debug("Failed to authenticate since password does not match stored value");
        throw new BadCredentialsException(this.messages
            .getMessage("AbstractUserDetailsAuthenticationProvider.badCredentials", "Bad credentials"));
    }
}
```

## 为数据库的用户认证准备环境
### 准备表和数据
```sql
-- 创建数据库
CREATE DATABASE `spring-security`;
USE `spring-security`;

-- 创建用户表
CREATE TABLE `user`(
    `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `username` VARCHAR(50) DEFAULT NULL ,
    `password` VARCHAR(500) DEFAULT NULL,
    `enabled` BOOLEAN NOT NULL
);
-- 唯一索引
CREATE UNIQUE INDEX `user_username_unique_index` ON `user`(`username`); 

-- 插入用户数据(密码是 password )
INSERT INTO `user` (`username`, `password`, `enabled`) VALUES
('admin', '{bcrypt}$2a$10$.GyF8EJtw4xeX/MrYTp6xOA2Sz1gC.jj7Hv7v5o8j/B4.rvtlwvKW', TRUE),
('jack', '{bcrypt}$2a$10$bsuU4Bxx9ks3jFmp5GKymOvZKGeXsgGJR.acmIqELyVRN3VjLQkIq', TRUE),
('lucy', '{bcrypt}$2a$10$UUpDXTOLhFUEBCAcuHKQjOnPWKcCt4n893aMDInjVZveR1xWlsO9G', TRUE);
```

### 引入依赖
```xml
&lt;dependency&gt;
    &lt;groupId&gt;com.baomidou&lt;/groupId&gt;
    &lt;artifactId&gt;mybatis-plus-spring-boot3-starter&lt;/artifactId&gt;
    &lt;version&gt;3.5.14&lt;/version&gt;
&lt;/dependency&gt;
&lt;dependency&gt;
    &lt;groupId&gt;com.mysql&lt;/groupId&gt;
    &lt;artifactId&gt;mysql-connector-j&lt;/artifactId&gt;
    &lt;scope&gt;runtime&lt;/scope&gt;
&lt;/dependency&gt;
&lt;dependency&gt;
    &lt;groupId&gt;org.projectlombok&lt;/groupId&gt;
    &lt;artifactId&gt;lombok&lt;/artifactId&gt;
    &lt;optional&gt;true&lt;/optional&gt;
&lt;/dependency&gt;
```

### 配置数据源
```properties
#MySQL数据源
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
spring.datasource.url=jdbc:mysql://localhost:3306/spring-security
spring.datasource.username=root
spring.datasource.password=123456

#SQL日志
mybatis-plus.configuration.log-impl=org.apache.ibatis.logging.stdout.StdOutImpl
```

### 编写实体类
```java
package com.example.demo.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import lombok.Data;

@Data
public class User {
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;
    private String username;
    private String password;
    private Boolean enabled;
}

```

### 编写 Mapper 接口
```java
package com.example.demo.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.example.demo.entity.User;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface UserMapper extends BaseMapper&lt;User&gt; {
}

```

### 编写 Mapper XML 文件
`resources/mapper/UserMapper.xml`

```xml
&lt;?xml version="1.0" encoding="UTF-8"?&gt;
&lt;!DOCTYPE mapper PUBLIC "-//mybatis.org//DTD Mapper 3.0//EN"
        "http://mybatis.org/dtd/mybatis-3-mapper.dtd">

&lt;mapper namespace="com.example.demo.mapper.UserMapper"&gt;
&lt;/mapper&gt;
```

### 编写 Service 接口和实现类
接口

```java
package com.example.demo.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.example.demo.entity.User;

public interface UserService extends IService&lt;User&gt; {
}
```

实现类

```java
package com.example.demo.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.example.demo.entity.User;
import com.example.demo.mapper.UserMapper;
import com.example.demo.service.UserService;
import org.springframework.stereotype.Service;

@Service
public class UserServiceImpl extends ServiceImpl&lt;UserMapper, User&gt; implements UserService {
}

```

### 编写 Controller
```java
package com.example.demo.controller;

import com.example.demo.entity.User;
import com.example.demo.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/user")
public class UserController {

    private final UserService userService;

    @GetMapping("/list")
    public List&lt;User&gt; listUser() {
        return userService.list();
    }
}

```



**测试：**[**http://localhost:8080/user/list**](http://localhost:8080/user/list)

![](/images/107eb0ed58578541.png)

## 基于数据库的用户认证
### 基于数据库的用户认证流程
编写`DBUserDetailsService`实现 `UserDetailsService`接口。



**程序启动时：**

+ 实例化 `DBUserDetailsService`对象。

**校验用户时：**

+ Spring Security 自动调用`DBUserDetailsService`的`loadUserByUsername`方法从数据库中获取User对象。
+ 只要获取到 User 对象，后续的过程就和基于内存的用户认证流程一样了。

### 定义`DBUserDetailsService`
```java
package com.example.demo.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.example.demo.entity.User;
import com.example.demo.mapper.UserMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DBUserDetailsService implements UserDetailsService {

    private final UserMapper userMapper;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        QueryWrapper&lt;User&gt; queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("username", username);
        User user = userMapper.selectOne(queryWrapper);
        if (user == null) {
            throw new UsernameNotFoundException(username);
        }
        // 先给一个空的权限列表，后期从数据库中动态查询这个用户所拥有的权限。
        List&lt;GrantedAuthority&gt; authorities = new ArrayList<>();
        // 构建一个 Spring Security 的 UserDetails 对象并返回。
        return org.springframework.security.core.userdetails.User
                .withUsername(user.getUsername())
                .password(user.getPassword())
                .authorities(authorities)
                .build();
    }
}

```



**将基于内存的用户认证注释掉：**

![](/images/eb12f97983f2e658.png)



测试：输入用户名 `admin`，密码 `password`，查看是否登录成功。

## 安全过滤器链的配置
### 默认配置
框架自带了一个**默认的安全过滤器链**。可以了解一下他的默认配置。

默认配置对应的手册：[https://docs.spring.io/spring-security/reference/servlet/configuration/java.html](https://docs.spring.io/spring-security/reference/servlet/configuration/java.html)



**以下这段配置就是默认的过滤器链，就是它的配置让程序走了 16 个过滤器：**



![](/images/b83d181429142bd5.png)



**把这段代码加入到 **`**WebSecurityConfig**`**中，然后我们来研究一下，默认的过滤器链都干了什么？**

```java
package com.example.demo.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class WebSecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                // 所有请求都必须登录后才能访问
                .authorizeHttpRequests(a -> a.anyRequest().authenticated())
                // 启用表单登录。
                .formLogin(Customizer.withDefaults())
                // 启用 HTTP Basic 登录
                // 请求时在请求头带上 Authorization: Basic xxx，服务端直接校验用户名密码，不走登录页。
                // 当浏览器自动弹出原生输入框让你填用户名密码，填完自动带上 Authorization 头发送请求。
                .httpBasic(Customizer.withDefaults());
        return http.build();
    }
}
```



**官方文档有这样一段描述：也说明了**所有请求都要登录，且支持表单登录和 HTTP Basic 两种认证方式。

![](/images/6a7aa39ea22f71e5.png)



**如果要配置多个不同的安全过滤器链，可以参考官方文档，如下：****不过一般一个项目只需要配置一个过滤器链即可**

![](/images/9cd13b4fe6cbfab3.png)



### 修改配置
**修改上面配置类中的代码就可以定制过滤器链。例如：**

`.formLogin(Customizer.withDefaults())`代码注释掉，则不再自动生成登录和登出页

当你再次访问时，浏览器会自动弹出****登录页来接收用户的输入，如下图：



![](/images/85f02be8fdb42a44.png)



**当你登录成功后，点击退出时，由于没有退出页，会出现以下的错误：**

****

![](/images/52c8d4831c335488.png)



**我们之前的课程中提到过，默认情况下安全过滤器链上有 16 个过滤器，在 **`**DefaultSecurityFilterChain**`**中可以查看， 如下图所示：**

![](/images/a59f74edaab2356f.png)

当我们把 `.formLogin(Customizer.withDefaults())`注释掉之后，再次查看，过滤器链上只剩下 12 个过滤器了，如下图所示：

![](/images/85e9d64bffe39281.png)

对比之后，你会发现少了这 4 个过滤器：

![](/images/7f7b68e4731edd88.png)

这 4 个过滤器都是干啥的？

+ `**UsernamePasswordAuthenticationFilter**`：表单登录核心过滤器，处理表单登录的POST请求（默认 /login）
+ `**DefaultLoginPageGeneratingFilter**`：自动生成默认登录页面
+ `**DefaultLogoutPageGeneratingFilter**`：自动生成注销确认页面
+ `**DefaultResourcesFilter**`：这个过滤器负责提供一些默认的静态资源，在自动生成的登录页面中可能用到的一些基本样式或资源

当你注释掉 `.formLogin(Customizer.withDefaults())`就代表你告诉 `Spring Security`：我不再需要表单登录功能了，因此这 4 个过滤器就不需要再干活了。



另外，如果你将 `.httpBasic(Customizer.withDefaults());` 注释掉，过滤器 `BasicAuthenticationFilter` 将不再工作。

## 实现用户添加
**为什么还需要演示用户添加功能呢？**

+ **因为用户添加涉及到用户密码的加密，这个加密操作肯定要交给 Spring Security 框架来完成。**

### 配置密码编码器
找到 `WebSecurityConfig`配置类，添加如下配置：**注册一个密码加密器**，用来把用户提交的明文密码加密

```java
@Bean
public PasswordEncoder passwordEncoder() {
    return PasswordEncoderFactories.createDelegatingPasswordEncoder();
}
```

### 编写 Controller
在 UserController 中添加以下代码：

```java
@PostMapping
public String saveUser(@RequestBody User user) {
    userService.saveUser(user);
    return "用户保存成功";
}
```

### 编写 Service
UserService 接口中添加以下方法：

```java
void saveUser(User user);
```

UserServiceImpl 实现类中添加方法实现：

```java
@Service
@RequiredArgsConstructor
public class UserServiceImpl extends ServiceImpl&lt;UserMapper, User&gt; implements UserService {

    // 注入密码编码器
    private final PasswordEncoder passwordEncoder;

    @Override
    public void saveUser(User user) {
        // 对用户提供的明文密码进行加密处理
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        // 保存用户
        boolean saved = save(user);
        if (!saved) {
            throw new RuntimeException("用户保存失败");
        }
    }
}
```



### 使用Swagger测试
添加依赖：

```xml
&lt;!--swagger--&gt;
&lt;dependency&gt;
    &lt;groupId&gt;com.github.xiaoymin&lt;/groupId&gt;
    &lt;artifactId&gt;knife4j-openapi3-jakarta-spring-boot-starter&lt;/artifactId&gt;
    &lt;version&gt;4.5.0&lt;/version&gt;
&lt;/dependency&gt;
```



**测试地址：**[http://localhost:8080/doc.html](http://localhost:8080/doc.html)




测试结果如下：显示没有权限（**要测试出这个效果还需要将之前注释掉的表单登录方式再打开**）

![](/images/4af39ff2e5fdda56.png)

什么原因？这是因为默认情况下，`Spring Security`开启了 `csrf`攻击防御功能。

### 关闭csrf攻击防御
**Spring Security 默认开启了 csrf 攻击防御**：它会为每个表单生成一个唯一的、随机的“令牌”（Token）。当你提交表单（比如修改密码、转账）时，必须把这个令牌也一起提交上来。服务器会验证令牌是否正确。恶意网站 B 无法知道这个令牌是什么，所以它伪造的请求就会失败。默认情况下，CSRF 防护是**开启**的，主要保护的是会改变服务器状态的请求（如 POST, PUT, DELETE）。



我们可以看一下登录页的 HTML 源码，看看表单中有没有提交随机的“令牌”，源码如下：

[http://localhost:8080/login](http://localhost:8080/login)

![](/images/4f938a636a7b0bbf.png)

![](/images/5ad7375d74bcc0b4.png)

可以清楚的看到，`Spring Security`会为页面的 form 表单自动生成一个隐藏的 `_csrf`。



我们之前在实现添加用户功能的时候，由于没有编写前端页面，自然就没有把这个 `_csrf`字段的值提交给服务器，因此服务器判定没有权限。

当前我们解决这个问题的最快方式就是将默认的 `csrf`攻击防御功能关闭，可以在 `WebSecurityConfig`类的 `filterChain`方法中修改过滤规则，添加一下代码来关闭攻击防御功能：

```java
// 关闭csrf攻击防御功能（生产环境需要删除的代码）
.csrf(csrf -> csrf.disable())
```



再次重启服务器，测试添加用户的功能：

![](/images/bd52bf1889806128.png)



查看数据库表中的数据是否添加成功，很明显，我们已经成功了：

![](/images/ef218a777202338f.png)



再使用新添加的用户 `lisi/123456`进行登录，你会发现这个用户是可用的。

## 密码加密算法
**参考文档：**[**https://docs.spring.io/spring-security/reference/features/authentication/password-storage.html**](https://docs.spring.io/spring-security/reference/features/authentication/password-storage.html)

### 密码加密方式
#### 明文密码
密码以明文形式存储的问题：

+ 恶意用户通过SQL注入等手段获取到明文密码
+ 数据库管理员可能会将密码泄露

#### Hash算法
安全起见，加密技术一般都是单向转换，不可逆（只能加密不能解密），密码单向转换就必须用 Hash 算法，像常见的加密技术有 MD5、SHA-256、SHA-512 等，它们都使用了 Hash 算法。

哈希算法是单向，无法解密，所以验证时不是“解密比对”，而是**把用户提交的密码用同样的方式再哈希一遍，然后比对两个哈希值是否一致**。



#### 彩虹表（暴力破解）
彩虹表就是预先算好**大量常见密码对应的哈希值**，做成一张“哈希 → 明文”的反查表，用来快速反推哈希背后的原始密码。

然而，现代密码存储通过**加盐**和**慢哈希函数**（如bcrypt、Argon2）有效防御彩虹表攻击。

**加盐确保相同密码产生不同哈希值**，使预计算的彩虹表失效；

**慢哈希函数大幅增加计算成本**，使得生成彩虹表变得不切实际。

#### 如何防御彩虹表
**加盐（Salt）** - 就像给每个人的密码加「独特调料」：

```text
不加盐： "123456" → 哈希"e10adc..."  
加盐后： "123456+用户专属随机码" → 哈希"f82b9e..."（完全不同！）
```

加盐不能保证“绝对破解不了”，它解决的是**批量破解**的问题：

+ **不加盐**：一张彩虹表可以同时破解所有用相同密码的用户。破了一个，等于破了一批。
+ **加盐**：每个用户的盐不同，哈希值也不同。彩虹表只对“恰好用了那个盐”的那一条记录有效，**换一个用户就失效了**。

所以加盐的效果是：把“一次破解、批量命中”变成“一次破解、只命中一个”。



**加盐之后，数据库是如何存储的？后期又是如何进行认证的？**

**注册：**密码 → 生成随机盐 → 计算「密码 + 盐」的哈希 → 把**盐和哈希混在一起**存进数据库（如 `$2a$10$UUpD...`，盐就在这串里）。

**登录：**输入密码 → 按用户名查出那一串 → 编码器**自动从串里解析出盐** → 用盐重新计算「输入密码 + 盐」的哈希 → 与串里的哈希比对，一致则认证通过。

#### 自适应单向函数（慢哈希函数）
普通加盐哈希已经不够安全，因为现代计算机每秒能算数十亿次哈希，暴力破解变得很容易。

于是出现了**自适应单向函数**：验证密码时故意消耗大量 CPU、内存等资源，拖慢计算速度。它还支持配置“工作因子”，可以随着硬件升级而调高，一般建议调到**验证一次密码约需 1 秒**。这样正常用户只慢一点，攻击者却要付出极高代价。

常见的自适应单向函数有：**bcrypt、PBKDF2、scrypt、argon2**。



**防破解的核心原理是：让哈希计算变慢。**

**假设我生成密码的时候采用了 bcrypt 慢哈希，那么黑客在生成彩虹表的时候，自然也需要 bcrypt 进行生成。生成的速度放慢了，自然破解的时间就长了。**



### PasswordEncoder
Spring Security 的 PasswordEncoder 是一个专门用于**密码加密**和**验证**的接口。它提供了多种实现类，不同的实现采用了不同的**密码哈希算法**，如 BCrypt、PBKDF2 等，用于安全地存储和验证用户密码。

![](/images/4c8cc1cf8b66b984.png)

PasswordEncoder 接口的源码如下：

```java
public interface PasswordEncoder {
    
    // 将明文密码编码为加密后的密码字符串
    String encode(CharSequence rawPassword);
    
    // 验证原始密码是否与加密后的密码匹配
    // rawPassword 是原始密码
    // encodedPassword 加密后的密码
    boolean matches(CharSequence rawPassword, String encodedPassword);

    default boolean upgradeEncoding(String encodedPassword) {
        return false;
    }
}
```



| **编码器** | **安全性** | **性能特点** | **适用场景** | **备注** |
| --- | --- | --- | --- | --- |
| **BCryptPasswordEncoder** | 高 | CPU密集型，计算慢 | 通用场景，Web应用 | 当前最广泛使用 |
| **Argon2PasswordEncoder** | 最高 | CPU+内存密集型，抗硬件破解 | 高安全要求系统 | 密码哈希竞赛冠军 |
| **Pbkdf2PasswordEncoder** | 中高 | CPU密集型，可调迭代次数 | 需要合规认证的项目 | 通过FIPS认证 |
| **SCryptPasswordEncoder** | 高 | 内存密集型，高内存占用 | 抵抗硬件破解场景 | 需要大量内存资源 |


### 测试 BCryptPasswordEncoder
编写测试程序测试BCryptPasswordEncoder，代码如下：

```java
package com.jkweilai.spring.security.demo;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@SpringBootTest
class SpringSecurityDemoApplicationTests {

    @Test
    void testBcrypt() {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        String password = encoder.encode("password");

        // 每一次执行输出结果都是不同的。
        // $2a$10$.GyF8EJtw4xeX/MrYTp6xOA2Sz1gC.jj7Hv7v5o8j/B4.rvtlwvKW
        // $2a$ ：算法标识,这表示使用的是 BCrypt 算法
        // 10$：工作因子,默认10，最小4，最大31。这里的 10 意思是 2¹⁰ 次迭代（即 1024 轮）
        // .GyF8EJtw4xeX/MrYTp6xO ：盐。这是一个 22 个字符（16字节）的随机值
        // A2Sz1gC.jj7Hv7v5o8j/B4.rvtlwvKW ：最终的哈希结果，经过 1024 轮计算后得到的 24 字节 的最终密文
        System.out.println(password);

        // 虽然每一次密码都是不一样的，但是这个结果是true？为什么？
        // 不一样是因为盐值不同导致的不同，matches方法每一次都会从密文中提取最新盐值。然后将最新盐值和密码结合之后再重新哈希。
        // 整个过程用户是无感知的。
        System.out.println(encoder.matches("password", password));
    }

}

```

### DelegatingPasswordEncoder
**存储的密码为什么会有一个前缀：**

数据库表中实际存储的密码形式为：`{bcrypt}$2a$10$UUpDXTOLhFUEBCAcuHKQjOnPWKcCt4n893aMDInjVZveR1xWlsO9G`

为什么前面会多一个 `{bcrypt}`？

简单直接的回答是：`{bcrypt}`** 这个前缀是一个密码编码标识符，它的主要作用是告诉 Spring Security：“这个密码是使用 BCrypt 算法进行哈希处理的”。**



**为什么需要这个前缀？—— 核心原因：支持多种密码编码方案**

在现代应用中，你可能会遇到多种不同方式编码的密码：

+ **新用户**：使用当前最推荐的 `BCrypt` 算法进行编码。
+ **老系统迁移来的用户**：他们的密码可能是用 `PBKDF2`、`SCrypt` 甚至是不安全的 `MD5` 或 `SHA-256`（无盐）编码的。
+ **未来**：你可能希望将算法升级到更强大的，比如 `Argon2`。

如果密码字符串没有标识符，认证系统在验证用户输入的密码时，会遇到一个难题：**我该用哪种算法来验证这个密码？**

`{bcrypt}` 前缀就是为了解决这个问题而生的。它解耦了密码存储和验证逻辑。



**格式规范：DelegatingPasswordEncoder**

Spring Security 5 引入了一个核心类叫 DelegatingPasswordEncoder（委托密码编码器），它是实现带标识符密码体系的“大脑”。

工作流程如下：

1. 存储密码（编码）：  
调用 `passwordEncoder.encode(rawPassword)` 时，DelegatingPasswordEncoder 会委托当前配置的默认编码器（如 BCryptPasswordEncoder）生成哈希值。  
在存储字符串前，自动加上对应标识符，格式为 `{id}encodedPassword`。
2. 验证密码（匹配）：  
验证时，DelegatingPasswordEncoder 先从存储密码开头提取 `{id}`。  
根据 id 找到对应的 PasswordEncoder。  
将用户输入的明文密码和去掉 `{id}` 的哈希值交给该编码器验证。

## 自定义登录页面
`Spring Security`中执行安全过滤器链的时候，其中一个过滤器为我们生成了默认的登录页，如果不想使用默认的登录页，也可以定制。

我们先来看看登录页的显示对应的请求 URL 是什么？

![](/images/8e5e3e14ad4161b4.png)

很显然登录页对应的 URL 是：[http://localhost:8080/login](http://localhost:8080/login)

那我们首先第一件事应该做的是：编写一个 `/login`对应的 `Controller`，让请求路径 `/login`走我们的控制器逻辑。

### 编写 LoginController
```java
package com.jkweilai.spring.security.demo.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class LoginController {

    @GetMapping("/login")
    public String login(){
        return "login";
    }
    
}

```

接下来，我们肯定是需要在 `template`目录下编写一个 `login.html`。

### 编写登录页
resources/templates/login.html

```html
&lt;!DOCTYPE html>
&lt;html lang="en" xml:ns="https://www.thymeleaf.org"&gt;
&lt;head&gt;
    &lt;meta charset="UTF-8"&gt;
    &lt;title&gt;自定义登录页&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;h1&gt;自定义登录页&lt;/h1&gt;
&lt;/body&gt;
&lt;/html&gt;
```

内容先不要写全，先简单测试一下，看看能不能跳转到我们自定义的登录页。启动服务器测试：[http://localhost:8080/login](http://localhost:8080/login)

![](/images/178b4c8ca4c222ce.png)

测试结果是：并没有像我们预期的那样，直接跳转到我们自定义的登录页了。这是为什么呢？

主要原因是因为：安全过滤器链没有重新定制，仍然走的是 `Spring Security`默认生成的 `form`表单登录页。压根没走我们自定义的 `LoginController`。

因此我们需要重新定义安全过滤器链中的自动生成登录表单的环节。

![](/images/8ff2d26c0b0b8e37.png)



### 配置SecurityFilterChain
将 `WebSecurityConfig`中的 `.formLogin`部分的代码进行修改，如下：

```java
.formLogin(form -> {
    form.loginPage("/login");
})
```

再次测试，结果如下：

![](/images/d7019755e1cccd39.png)

什么原因导致的？

主要是因为默认的安全过滤器链对所有的请求都进行身份认证，包括我们现在 `/login`请求也会拦截，导致递归重定向。

怎么办？继续添加以下配置，让 `/login`请求不需要身份认证就能访问：

```java
.formLogin(form -> {
    form.loginPage("/login").permitAll(); // 登录页不需要认证就可以访问
})
```

再次测试：成功了！！

![](/images/db8031225f285f63.png)

### 完善登录页
在`login.html`添加登录表单，保证能够提交登录的用户名和密码：

```html
&lt;!DOCTYPE html>
&lt;html lang="en" xml:ns="https://www.thymeleaf.org"&gt;
&lt;head&gt;
    &lt;meta charset="UTF-8"&gt;
    &lt;title&gt;自定义登录页&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;h1&gt;自定义登录页&lt;/h1&gt;
&lt;form th:action="@{/login}" method="post"&gt;
用户名：&lt;input type="text" name="username"&gt;

密码：&lt;input type="password" name="password"&gt;

&lt;input type="submit" value="登录"&gt;
&lt;/form&gt;
&lt;/body&gt;
&lt;/html&gt;
```

重启服务器，测试如下：

![](/images/7bd8aa25067e48e8.png)

![](/images/2630b571a245a01f.png)

### 定制登录失败的返回地址
测试一下，登录失败之后，默认的返回地址是什么？故意输错用户名和密码

![](/images/45482cf0c914567f.png)

返回地址是：[http://localhost:8080/login?error](http://localhost:8080/login?error)



如果你需要定制出错之后的返回地址。可以进行以下配置：

```java
.formLogin(form -> {
    form.loginPage("/login").permitAll()
        .failureUrl("/login?err"); // 自定义登录失败后的返回地址
})
```

再次测试，故意输错用户名密码，看看地址栏上的地址，可以看到自定义配置生效了：

![](/images/bbd6273f7a15b78b.png)



你可能会问？定制这个干啥？有什么用？答案是：在页面上能够用到。如下：

在 `login.html`中添加错误处理代码

```html
&lt;!DOCTYPE html>
&lt;html lang="en" xml:ns="https://www.thymeleaf.org"&gt;
&lt;head&gt;
    &lt;meta charset="UTF-8"&gt;
    &lt;title&gt;自定义登录页&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;h1&gt;自定义登录页&lt;/h1&gt;
&lt;form th:action="@{/login}" method="post"&gt;
用户名：&lt;input type="text" name="username"&gt;

密码：&lt;input type="password" name="password"&gt;

&lt;input type="submit" value="登录"&gt;
&lt;/form&gt;

用户名不存在或者密码错误

&lt;/body&gt;
&lt;/html&gt;
```

当登录失败的时候，测试结果如下：

![](/images/090b1da4059f8a3c.png)

### 定制登录表单的参数名
默认要求在登录表单提交时，提交的参数名必须是：username=xxx&password=yyy

这是 `Spring Security`固定死的，可以通过 `UsernamePasswordAuthenticationFilter`的源码来查看：

![](/images/e21e74bf9b79b2b3.png)

如果你想定制，可以添加以下配置：

```java
.formLogin(form -> {
    form.loginPage("/login").permitAll()
        .failureUrl("/login?err")
        .usernameParameter("name") // 自定义表单参数名
        .passwordParameter("pwd"); // 自定义表单参数名
})
```

配置修改了，那你的登录表单的参数名就需要跟着修改，代码如下：

![](/images/06496b2b4d467b2f.png)

再次测试，看看是否能够正常登录。经过测试，是可以的。

### 关于登录表单是否自动生成 csrf 隐藏字段
之前我们把 `csrf`攻击防御功能关闭了，现在把它打开，将代码注释掉：

![](/images/a2519537537f5415.png)

访问登录页，看看有没有 csrf 隐藏字段，可以看到是有的：

![](/images/2efa19241001cd41.png)

我们把 `login.html`中的动态参数代码修改一下：

![](/images/ae6a74cf36859c98.png)

上图代码修改为：

![](/images/5ef05587da801a69.png)

再次访问登录页，查看源码，如下：

![](/images/de9c86769b10ba9a.png)

可以看到隐藏的 csrf 字段没有了。因此要注意：登录表单需要使用动态参数语法。也就是以下代码：

![](/images/b88e879c5c25eeb9.png)



# JWT(JSON Web Token)
**JWT 是一个完全独立的技术标准（RFC 7519）**，它本身并不隶属于 Spring Security。

## Security 的默认会话机制
Spring Security 默认使用 Session 机制。登录成功后，认证信息会存储在 `HttpSession` 中，同时服务器通过 `JSESSIONID` Cookie 将 Session ID 返回给浏览器；后续请求浏览器自动携带该 Cookie，Spring Security 据此找到对应 Session 并恢复认证信息。默认情况下，`JSESSIONID` 是一个会话 Cookie，浏览器关闭后会被删除，因此用户再次访问时需要重新登录；但服务端的 `HttpSession` 并不会立即销毁，而是等到超时后才被清理。超时时间可在 `application.yml` 中配置，例如：

```yaml
server:
  servlet:
    session:
      timeout: 60m
```



Spring Security 的默认设计面向**传统 Web 应用**，**前后端分离场景下，这套默认机制通常不适用**，核心原因有三个：

1. **跨域问题**：前端（Vue 项目）与后端不同源时，Cookie 的携带需要额外配置（`withCredentials`、CORS 允许凭据等）
2. **多端问题**：移动端 App 无法使用浏览器 Cookie 机制。
3. **横向扩展问题**：Session 存在单台服务器内存中，多实例部署时 Session 共享（如 Redis），增加了架构复杂度。

前后端分离项目一般会**显式关闭 Session 机制**，改为**无状态（Stateless）认证**——通常是客户端持有 JWT 之类的 Token，每次请求通过 `Authorization` 头携带，服务端验签即可恢复认证信息，不创建 `HttpSession`，也不依赖 `HttpSession`。**显式关闭 Session 机制**是在 `SecurityFilterChain` 中配置：

```java
http.sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
```

这样 Spring Security 就不再把 `SecurityContext` 存入 Session，每次请求独立认证。

**默认的 Session 机制是为“浏览器 + 服务端渲染”的传统 Web 流程设计的；前后端分离时应主动切换为无状态 Token 方案。**

**无状态 Token** 指服务端不保存任何会话数据，仅凭客户端每次请求携带的 Token 本身（通过验签和解码）就能验证身份。

## 什么是 JWT
**JWT 是 JSON Web Token 的缩写。**

把它拆开理解就非常简单：

+ **JSON**：说明它使用 **JSON 格式** 来存储信息。就像你平时写的 `{"name": "张三", "age": 25}` 这种键值对。
+ **Web**：说明它是为 **网络应用** 设计的，专门用于在网站、API 之间安全地传递信息。
+ **Token**：意思是 **“令牌”** 或 **“凭证”**。就像开门用的钥匙、进入游乐园的门票。

## JWT 谁颁发、谁提交、谁验证
**谁颁发：** 后端认证服务（登录成功后签发）。  
**谁提交：** 前端（每次请求放在 `Authorization` 头里）。  
**谁验证：** 后端（每个受保护接口的**过滤器**验签）。

## JWT 长什么样
一个 JWT 是一个字符串，由三段组成，中间用两个点（`.`）分隔：

```text
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhZG1pbiIsImlhdCI6MTczNTYwMzIwMCwiZXhwIjoxNzM1Njg5NjAwfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c
```

三段分别是：

```text
Header . Payload . Signature
```

前两段都是 **JSON 字符串经过 ****Base64Url 编码的字符串**，第三段是**签名**，它不是 JSON，也不是把 JSON 编码后的字符串，而是一段**二进制数据再经 Base64Url 编码后的结果**。**第三段生成原理：把前两段编码后的字符串用点拼起来，用****密钥****做一次 HMAC-SHA256得到二进制结果，再 Base64Url 编码成字符串。**

注意：Base64Url 不是加密，只是编码，任何人拿到 JWT 都能解码看到前两段的内容。

### 第一段：Header（头部）
原始 JSON：

```json
{
  "alg": "HS256",
  "typ": "JWT"
}
```

| **字段** | **含义** |
| --- | --- |
| `alg` | 签名算法，如 HS256、RS256 |
| `typ` | token 类型，固定为 JWT |


Header 经过 Base64Url 编码后，成为 JWT 的第一段。

### 第二段：Payload（载荷）
原始 JSON：

```json
{
  "sub": "10086",                                          // 主题，放userId
  "jti": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",           // JWT 唯一 ID，用户主动注销时把它加入 Redis 黑名单
  "iss": "auth-service",                                   // 签发者，认证服务标识
  "aud": "api-gateway",                                    // 接收方，目标服务
  "iat": 1735603200,                                       // 签发时间，秒级时间戳
  "nbf": 1735603200,                                       // 生效时间，秒级时间戳，通常等于 iat
  "exp": 1735603500,                                       // 过期时间，Access Token 通常 5～30 分钟
  "ver": 1                                                 // 密钥版本，配合密钥轮换
}
```

Payload 里放的是**声明**，分三类：

+ **注册声明**：标准字段，如 `sub`（主题）、`exp`（过期时间）、`iat`（签发时间）、`iss`（签发者）、`aud`（接收方）、`jti`（唯一 ID）。
+ **公共声明**：自定义但需避免冲突。
+ **私有声明**：业务自定义字段。

Payload 经过 Base64Url 编码后，成为 JWT 的第二段。

**Payload 是明文可读的，不是加密的。** 所以绝对不能放密码、身份证号、手机号等敏感信息。放一个 `sub`（用户标识）就够了。

### 第三段：Signature（签名）
签名是对前两段做运算得到的，以 HS256 为例：

```text
signature = HMAC-SHA256(Base64Url(Header) + "." + Base64Url(Payload),密钥)
```

注意两点：

1. **参与签名的是编码后的字符串**，不是原始 JSON，且中间有一个点。
2. **用的是 HMAC，不是裸哈希。** HMAC 要求必须把密钥混入运算，没有密钥就算不出正确签名。

签名结果是二进制，再经 Base64Url 编码，成为 JWT 的第三段。

## JWT 的核心原理：签名防伪造/防篡改
JWT 的安全性完全建立在**签名**上。

服务端收到 JWT 后：

1. 拆出 Header、Payload、Signature 三段。
2. 用同样的密钥和算法，对 `Header.Payload` 重新计算一次签名。
3. 把重算结果和第三段比对。
4. 一致 → 说明内容合法可信；不一致 → 直接拒绝。

黑客自己可以模拟吗？模拟没有用，因为它没有密钥。如果密钥泄漏了肯定完了。

黑客截取到 JWT 会怎样，那肯定完了，黑客使用截取的的 JWT，系统会认为是合法用户，正常使用。因此必须想办法不能让黑客截取到。

假设黑客截取到一个过期的 JWT，黑客自己修改 `exp`过期时间，能继续使用这个 JWT 吗？不能，因为 exp 修改后，服务器验签失败，会直接拒绝。

## JWT 的验证流程
服务端拿到 JWT 后，完整流程如下：

1. **拆三段**：按点分割。
2. **解 Header**：取出 `alg`，确认算法（当然服务器会**固定自己期望的算法，不会完全信任 Header 里的 **`alg`）。
3. **重算签名**：用  密钥  对 `Header.Payload` 重算签名。
4. **比对签名**：和第三段一致，说明合法。
5. **校验声明**：检查 `exp` 是否过期、`nbf` 是否生效、`iss`/`aud` 是否匹配。
6. **取出身份**：从 Payload 里读 `sub` 等字段，构建 Authentication 对象。

**全程不查数据库**，这就是“自包含”和“无状态”的含义。

## JWT 的两个特性
**自包含（Self-contained）**

用户身份信息直接写在 Payload 里，服务端验签后直接读取，**不需要查库或查 Session**。这是 JWT 相对于 Session 的最大优势。

**无状态（Stateless）**

服务端不保存任何会话数据。每次请求独立认证，天然支持多实例部署和水平扩展。

## JWT 的局限：它管不了什么
生产环境真正要解决的是 JWT **管不了的事**：

**第一：无法主动注销**

JWT 一旦签发，在 `exp` 到期前一直有效。用户改密码、手机丢失、管理员想踢人——**旧 token 仍然能用**，因为服务端不存 token，验签时只看“签名对不对、有没有过期”。`exp` 只能“等到期”，不能“让它提前到期”。

**解决方案**：引入 Redis 黑名单。用户主动注销时把 token 的 `jti` 写入 Redis，TTL 设为剩余有效期；每次请求验签后**再查一次黑名单**。黑名单中有这个 Token，那就代表失效了。服务器直接拒绝。



**第二： Payload 明文可读**

不能放敏感信息。用户资料、权限详情应通过 `sub` 查库补全。



**第三：密钥是安全命门**

密钥一旦泄露，任何人都能伪造 JWT。生产环境必须：

+ 密钥足够长、足够随机；
+ 放环境变量或密钥管理服务（KMS/Vault），不硬编码；
+ 定期轮换，Header 里的 `kid` 就是用来支持轮换的；
+ 不同环境用不同密钥。

## JWT 被截取了怎么办
**截取到 JWT，就等于截取到了那个用户的登录态。** 在 token 过期前，黑客可以拿着它冒充该用户访问所有受保护接口。

JWT 面临的主要截取途径：

| **途径** | **说明** |
| --- | --- |
| 中间人攻击 | 没用 HTTPS，token 在传输中被抓 |
| XSS 攻击 | token 存 localStorage，被恶意脚本读走 |
| 日志泄露 | token 被打印进日志、监控系统 |
| 黑客攻击了你的设备 | 本地存储被读 |


JWT 能够防伪造，防篡改，但不能防截取，生产环境的防护思路是：**假设 token 可能泄露，通过短有效期 + HTTPS + 黑名单 + 异常检测，把泄露的损失控制在最小范围和最短时间内。**具体措施：

1. **强制 HTTPS**——底线。
2. **缩短有效期**——Access Token 5～30 分钟。
3. **存储位置**——Access Token 放内存，不放 localStorage。
4. **异常检测**——同一 token 从不同 IP/地区访问，判定异常，强制下线。
5. **敏感操作二次验证**——改密码、支付等，不信任 token，重新验证身份。

## Token 续期问题
为了防止 JWT 被黑客截取后能长时间使用 Token，我们设置了Access Token 5～30 分钟，这样把 Token 有效期就缩短了。Token 失效后，黑客需要继续截取，提高了黑客的攻击成本。但这样也会影响用户的体验，假设Access Token 设置 5 分钟有效，用户就需要每隔 5 分钟登录一次。此时就需要解决 Token 的续期问题了。

### 核心方案：双 Token
登录成功后签发两个 token：

| **** | **Access Token** | **Refresh Token** |
| --- | --- | --- |
| 有效期 | 短，5～30 分钟 | 长，7～30 天 |
| 用途 | 用它来访问业务接口 | 用它来更换新的 Access Token |
| 暴露频率 | 高，每个请求都带 | 低，只发 `/refresh` 一个接口 |
| 存储 | 内存 | 不同端采用**最安全的方式存储** |
| 服务端是否存储 | 不存，验签即用 | 必须存到 Redis 中，可以主动作废 |
| 泄露后果 | 比较小，因为快过期 | 比较大，但它极难被偷到 |


### Refresh Token 的存储方案
Refresh Token 必须放在普通代码读不到的地方：不同端采用自己最安全的方式

| **端** | **存储位置** |
| --- | --- |
| Web 浏览器 | HttpOnly + Secure + SameSite Cookie |
| iOS | Keychain |
| Android | Keystore / EncryptedSharedPreferences |
| 小程序 | 平台 storage |
| 桌面客户端 | 系统凭据管理器 |


### 续期流程
1. 前端拿 Access Token 访问接口。
2. 如果 token 过期了，接口会返回 401。
3. 前端再发送 Refresh Token 调用后端的 `/refresh`接口。
4. 服务端查 Redis 确认 Refresh Token 有效。
5. **如果有效则轮换**：签发新 Access Token + 新 Refresh Token，旧 Refresh Token 作废。
6. 前端拿新 Access Token 重试原请求。

**用户全程无感知。**

### Refresh Token 的加固
**1. 轮换**  
每次刷新都换新 Refresh Token，旧的立即作废。

**2. 重放检测**  
如果旧的 Refresh Token 被再次使用，说明泄露了 → **作废该用户所有 Refresh Token，强制重新登录**。攻击者用一次就暴露。

**3. 绑定设备**  
Refresh Token 绑定 `deviceId`、`User-Agent`，换环境刷新直接拒绝。

**4. 只发刷新接口**  
Refresh Token 不参与业务请求，暴露面极小。

### 双 Token 在 Redis 里的结构
```text
# 在Redis中设置 Refresh Token 白名单（只要能从名单中查到就代表有效）
key:   refresh:&lt;jti&gt;
value: {"userId":"10086","deviceId":"xxx"}
TTL:   7天

# 在Redis中设置 Access Token 黑名单（只要名单中有则代表失效）
key:   jwt:blacklist:&lt;jti&gt;
value: "1"
TTL:   Access Token 剩余有效期
```

**白名单 + 黑名单配合：**

+ Refresh Token 用白名单，注销(用户退出)时将 Refresh Token 删除掉。
+ Access Token 用黑名单，注销(用户退出)时把Access Token 写到黑名单。



### 双 Token 的注销流程
**第一步：** Access Token 的 `jti` 写入 Redis 黑名单，TTL 设为剩余有效期。

**第二步：**删除 Redis 里对应的 Refresh Token 记录。

**第三步：**该设备彻底失效。

# Spring Security 前后端分离实战：JWT + Redis 双 Token 认证
## 整体架构说明
**技术栈**

| **组件** | **版本** | **作用** |
| --- | --- | --- |
| Spring Boot | 3.5.6 | 基础框架 |
| Spring Security | 6.x | 认证授权 |
| MyBatis-Plus | 3.5.6 | ORM，Spring Boot 3 专用 starter |
| MySQL | 8.x | 数据库 |
| Redis | 7.x | Refresh Token 白名单 + Access Token 黑名单 |
| JJWT | 0.12.6 | JWT 生成与解析 |
| Hutool | 5.8.40 | 工具库 |
| Lombok | 最新 | 简化实体类代码 |


**认证流程**

```text
登录 → 签发 Access Token + Refresh Token
     → Refresh Token 存入 Redis 白名单

访问受保护的接口 → 携带 Access Token → 验签 → 查黑名单 → 放行

Access Token 过期 → 用 Refresh Token 换新
                 → 旧 Refresh Token 删除（轮换）
                 → 签发新 AT + 新 RT

注销 → Access Token 的 jti 进黑名单
     → Refresh Token 从白名单删除
```

## 项目依赖（pom.xml）
```xml
&lt;?xml version="1.0" encoding="UTF-8"?&gt;

    &lt;modelVersion&gt;4.0.0&lt;/modelVersion&gt;
    
        &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
        &lt;artifactId&gt;spring-boot-starter-parent&lt;/artifactId&gt;
        &lt;version&gt;3.5.6&lt;/version&gt;
        &lt;relativePath/&gt;
    
    &lt;groupId&gt;com.example&lt;/groupId&gt;
    &lt;artifactId&gt;security-jwt-redis&lt;/artifactId&gt;
    &lt;version&gt;1.0.0&lt;/version&gt;
    
        &lt;java.version&gt;21&lt;/java.version&gt;
        &lt;jjwt.version&gt;0.12.6&lt;/jjwt.version&gt;
        &lt;hutool.version&gt;5.8.40&lt;/hutool.version&gt;
        &lt;mybatis-plus.version&gt;3.5.6&lt;/mybatis-plus.version&gt;
    
    &lt;dependencies&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
            &lt;artifactId&gt;spring-boot-starter-web&lt;/artifactId&gt;
        &lt;/dependency&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
            &lt;artifactId&gt;spring-boot-starter-security&lt;/artifactId&gt;
        &lt;/dependency&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
            &lt;artifactId&gt;spring-boot-starter-data-redis&lt;/artifactId&gt;
        &lt;/dependency&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;com.baomidou&lt;/groupId&gt;
            &lt;artifactId&gt;mybatis-plus-spring-boot3-starter&lt;/artifactId&gt;
            &lt;version&gt;${mybatis-plus.version}&lt;/version&gt;
        &lt;/dependency&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;com.mysql&lt;/groupId&gt;
            &lt;artifactId&gt;mysql-connector-j&lt;/artifactId&gt;
            &lt;scope&gt;runtime&lt;/scope&gt;
        &lt;/dependency&gt;
        &lt;!-- JWT：jjwt 三件套 --&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;io.jsonwebtoken&lt;/groupId&gt;
            &lt;artifactId&gt;jjwt-api&lt;/artifactId&gt;
            &lt;version&gt;${jjwt.version}&lt;/version&gt;
        &lt;/dependency&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;io.jsonwebtoken&lt;/groupId&gt;
            &lt;artifactId&gt;jjwt-impl&lt;/artifactId&gt;
            &lt;version&gt;${jjwt.version}&lt;/version&gt;
            &lt;scope&gt;runtime&lt;/scope&gt;
        &lt;/dependency&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;io.jsonwebtoken&lt;/groupId&gt;
            &lt;artifactId&gt;jjwt-jackson&lt;/artifactId&gt;
            &lt;version&gt;${jjwt.version}&lt;/version&gt;
            &lt;scope&gt;runtime&lt;/scope&gt;
        &lt;/dependency&gt;
        &lt;!-- Hutool：工具库，用于 UUID、字符串、日期等 --&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;cn.hutool&lt;/groupId&gt;
            &lt;artifactId&gt;hutool-all&lt;/artifactId&gt;
            &lt;version&gt;${hutool.version}&lt;/version&gt;
        &lt;/dependency&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;org.projectlombok&lt;/groupId&gt;
            &lt;artifactId&gt;lombok&lt;/artifactId&gt;
            &lt;optional&gt;true&lt;/optional&gt;
        &lt;/dependency&gt;
        &lt;!-- 参数校验 --&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
            &lt;artifactId&gt;spring-boot-starter-validation&lt;/artifactId&gt;
        &lt;/dependency&gt;
    &lt;/dependencies&gt;
    &lt;build&gt;
        
            
                &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
                &lt;artifactId&gt;spring-boot-maven-plugin&lt;/artifactId&gt;
                &lt;configuration&gt;
                    &lt;excludes&gt;
                        &lt;exclude&gt;
                            &lt;groupId&gt;org.projectlombok&lt;/groupId&gt;
                            &lt;artifactId&gt;lombok&lt;/artifactId&gt;
                        &lt;/exclude&gt;
                    &lt;/excludes&gt;
                &lt;/configuration&gt;
            
        
    &lt;/build&gt;


```

## 确认 Redis 已安装
**第一步：下载镜像**

```bash
docker pull redis:7.4.2
```



**第二步：在 **`**/root/redis/conf**`**目录下编写 **`**redis.conf**`****

```nginx
bind 0.0.0.0
protected-mode yes
port 6379
tcp-backlog 1024
timeout 0
tcp-keepalive 0
maxclients 10000
requirepass 123456
rename-command FLUSHDB ""
rename-command FLUSHALL ""
loglevel notice
logfile "/var/log/redis/redis-server.log"
slowlog-log-slower-than 10000
slowlog-max-len 128
databases 5
save 900 1
save 300 10
save 60 10000
stop-writes-on-bgsave-error yes
rdbcompression yes
rdbchecksum yes
dbfilename dump.rdb
dir /var/lib/redis
appendonly yes
appendfsync everysec
aof-rewrite-incremental-fsync yes
aof-use-rdb-preamble yes
maxmemory 1gb
maxmemory-policy allkeys-lru
```



**第三步：创建日志目录，并授权**

```bash
mkdir /root/redis/logs
mkdir /root/redis/data

chmod -R 777 /root/redis/logs
chmod -R 777 /root/redis/data
```

****

**第四步：创建并启动容器**

```bash
docker run -it -d --name redis \
-p 6379:6379 \
--restart unless-stopped \
--net dajiankang --ip 172.16.0.11 -m 400m \
-v /root/redis/conf:/usr/local/etc/redis \
-v /root/redis/data:/var/lib/redis \
-v /root/redis/logs:/var/log/redis \
-e TZ=Asia/Shanghai \
redis:7.4.2 \
redis-server /usr/local/etc/redis/redis.conf
```

## application.yml
```yaml
server:
  port: 8080

spring:
  application:
    name: security-jwt-redis

  datasource:
    url: jdbc:mysql://localhost:3306/spring-security?useSSL=false&serverTimezone=Asia/Shanghai&characterEncoding=utf8
    username: root
    password: 123456
    driver-class-name: com.mysql.cj.jdbc.Driver

  data:
    redis:
      host: 192.168.28.200
      port: 6379
      password: 123456
      timeout: 3000ms
      lettuce:
        pool:
          max-active: 8
          max-idle: 8
          min-idle: 0

mybatis-plus:
  configuration:
    map-underscore-to-camel-case: true
  global-config:
    db-config:
      id-type: auto

jwt:
  # 生产环境请放入环境变量，不要硬编码
  secret: ThisIsAVeryLongSecretKeyForJwtSigningMustBeAtLeast256BitsLong1234567890
  access-expiration: 1800000    # Access Token: 30 分钟（毫秒）
  refresh-expiration: 604800000 # Refresh Token: 7 天（毫秒）
  issuer: auth-service
```

**说明：**

+ `jwt.secret` 必须至少 256 位（32 字节），HS256 要求。
+ `access-expiration` 和 `refresh-expiration` 单位是毫秒。
+ 生产环境建议把 `secret` 放到环境变量，用 `${JWT_SECRET}` 引用。

## 统一响应对象（R.java）
```java
package com.example.jwt.common;

import lombok.Data;

import java.io.Serializable;

/**
 * 统一响应对象
 * 所有接口返回这个格式，前端统一处理
 */
@Data
public class R&lt;T&gt; implements Serializable {

    /**
     * 状态码：200 成功，其他失败
     */
    private int code;

    /**
     * 提示信息
     */
    private String message;

    /**
     * 响应数据
     */
    private T data;

    public R() {
    }

    public R(int code, String message, T data) {
        this.code = code;
        this.message = message;
        this.data = data;
    }

    // ========== 成功 ==========

    public static &lt;T&gt; R&lt;T&gt; ok() {
        return new R<>(200, "操作成功", null);
    }

    public static &lt;T&gt; R&lt;T&gt; ok(T data) {
        return new R<>(200, "操作成功", data);
    }

    public static &lt;T&gt; R&lt;T&gt; ok(String message, T data) {
        return new R<>(200, message, data);
    }

    // ========== 失败 ==========

    public static &lt;T&gt; R&lt;T&gt; fail(String message) {
        return new R<>(500, message, null);
    }

    public static &lt;T&gt; R&lt;T&gt; fail(int code, String message) {
        return new R<>(code, message, null);
    }
}
```

## Token 响应 DTO（TokenResponse.java）
```java
package com.example.jwt.common;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 登录成功后返回的 Token 数据
 * 刷新成功后返回的 Token 数据
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TokenResponse {

    /**
     * 访问令牌，用于访问业务接口
     */
    private String accessToken;

    /**
     * 刷新令牌，用于换取新的 Access Token
     */
    private String refreshToken;

    /**
     * Token 类型，固定 Bearer
     */
    private String tokenType = "Bearer";

    /**
     * Access Token 有效期，单位秒
     */
    private long expiresIn;

    public TokenResponse(String accessToken, String refreshToken, long expiresIn) {
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
        this.expiresIn = expiresIn;
    }
}
```

## 全局异常处理
### 自定义业务异常（BusinessException.java）
```java
package com.example.jwt.exception;

import lombok.Getter;

/**
 * 业务异常
 * 用于主动抛出可预知的业务错误
 */
@Getter
public class BusinessException extends RuntimeException {

    /**
     * 错误码
     */
    private final int code;

    public BusinessException(String message) {
        super(message);
        this.code = 500;
    }

    public BusinessException(int code, String message) {
        super(message);
        this.code = code;
    }
}
```

### 全局异常处理器（GlobalExceptionHandler.java）
```java
package com.example.jwt.exception;

import com.example.jwt.common.R;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.stream.Collectors;

/**
 * 全局异常处理器
 * 统一拦截所有异常，返回标准 R 格式
 */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    /**
     * 处理业务异常
     * 状态码由 BusinessException 携带的 code 决定
     */
    @ExceptionHandler(BusinessException.class)
    public ResponseEntity&lt;R&lt;Void&gt;> handleBusinessException(BusinessException e) {
        log.warn("业务异常：code={}, message={}", e.getCode(), e.getMessage());
        return ResponseEntity.status(e.getCode()).body(R.fail(e.getCode(), e.getMessage()));
    }

    /**
     * 处理参数校验异常（@Valid 失败）
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public R&lt;Void&gt; handleValidationException(MethodArgumentNotValidException e) {
        String message = e.getBindingResult().getFieldErrors().stream().map(FieldError::getDefaultMessage).collect(Collectors.joining("；"));
        log.warn("参数校验失败：{}", message);
        return R.fail(400, message);
    }

    /**
     * 处理 Spring Security 认证异常
     */
    @ExceptionHandler(AuthenticationException.class)
    @ResponseStatus(HttpStatus.UNAUTHORIZED)
    public R&lt;Void&gt; handleAuthenticationException(AuthenticationException e) {
        log.warn("认证异常：{}", e.getMessage());
        return R.fail(401, "认证失败：" + e.getMessage());
    }

    /**
     * 处理 Spring Security 授权异常
     */
    @ExceptionHandler(AccessDeniedException.class)
    @ResponseStatus(HttpStatus.FORBIDDEN)
    public R&lt;Void&gt; handleAccessDeniedException(AccessDeniedException e) {
        log.warn("授权异常：{}", e.getMessage());
        return R.fail(403, "无权限访问");
    }

    /**
     * 兜底：处理其他未捕获的异常
     */
    @ExceptionHandler(Exception.class)
    @ResponseStatus(HttpStatus.INTERNAL_SERVER_ERROR)
    public R&lt;Void&gt; handleGenericException(Exception e, HttpServletRequest request) {
        log.error("系统异常，path={}", request.getRequestURI(), e);
        return R.fail(500, "系统繁忙，请稍后再试");
    }
}
```

## 实体类与 Mapper
### User.java
```java
package com.example.jwt.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

/**
 * 用户实体
 */
@Data
@TableName("user")
public class User {

    /**
     * 主键，自增
     */
    @TableId(type = IdType.AUTO)
    private Integer id;

    /**
     * 用户名
     */
    private String username;

    /**
     * 密码，数据库中带 {bcrypt} 前缀
     */
    private String password;

    /**
     * 是否启用
     */
    private Boolean enabled;
}
```

### UserMapper.java
```java
package com.example.jwt.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.example.jwt.entity.User;

public interface UserMapper extends BaseMapper&lt;User&gt; {
}
```

**启动类上添加 Mapper 扫描**

## LoginUser.java
**为了让认证成功后能拿到 **`**userId**`**——Spring Security 默认的 **`**UserDetails**`** 只有 **`**username**`**，没有 **`**userId**`**，自定义一个才能把 **`**userId**`** 带进 **`**SecurityContextHolder**`**，供后续生成 JWT 使用。**

```java
package com.example.jwt.security;

import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;

/**
 * 自定义 UserDetails
 * 携带 userId 和权限集合，供 Spring Security 使用
 */
@Getter
public class LoginUser implements UserDetails {

    /**
     * 用户 ID，JWT 的 sub 存的就是它
     */
    private final Integer userId;

    /**
     * 用户名
     */
    private final String username;

    /**
     * 密码
     */
    private final String password;

    /**
     * 是否启用
     */
    private final boolean enabled;

    /**
     * 权限集合
     */
    private final Collection<? extends GrantedAuthority> authorities;

    public LoginUser(Integer userId, String username, String password, boolean enabled, Collection<? extends GrantedAuthority> authorities) {
        this.userId = userId;
        this.username = username;
        this.password = password;
        this.enabled = enabled;
        this.authorities = authorities;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return authorities;
    }

    @Override
    public String getPassword() {
        return password;
    }

    @Override
    public String getUsername() {
        return username;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return enabled;
    }
}
```

## JWT 工具类（JwtUtil.java）
```java
package com.example.jwt.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.UUID;

/**
 * JWT 工具类
 * 负责生成、解析、校验 JWT
 */
@Component
public class JwtUtil {

    private final SecretKey secretKey;
    private final long accessExpiration;
    private final long refreshExpiration;
    private final String issuer;

    public JwtUtil(@Value("${jwt.secret}") String secret,
                   @Value("${jwt.access-expiration}") long accessExpiration,
                   @Value("${jwt.refresh-expiration}") long refreshExpiration,
                   @Value("${jwt.issuer}") String issuer) {
        // 根据配置里的密钥字符串，生成一个 HMAC 签名专用的密钥对象。
        // jjwt 提供的工具方法，把字节数组转成 HMAC 用的 SecretKey 对象
        this.secretKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.accessExpiration = accessExpiration;
        this.refreshExpiration = refreshExpiration;
        this.issuer = issuer;
    }

    /**
     * 生成 Access Token
     * 含 jti，用于黑名单
     */
    public String generateAccessToken(String userId) {
        Date now = new Date();
        return Jwts.builder().id(UUID.randomUUID().toString())          // jti 设置 JWT 的唯一 ID
                .subject(userId)                            // userId
                .issuer(issuer)                             // iss 设置 JWT 的签发者
                .issuedAt(now)                              // iat 设置 JWT 的签发时间
                .expiration(new Date(now.getTime() + accessExpiration))  // exp 设置 JWT 的过期时间
                .signWith(secretKey).compact(); // 用密钥对 JWT 签名，然后把它压缩成最终的字符串
    }

    /**
     * 生成 Refresh Token
     * 含 jti，用于 Redis 白名单
     */
    public String generateRefreshToken(String userId) {
        Date now = new Date();
        return Jwts.builder().id(UUID.randomUUID().toString())           // jti
                .subject(userId)                            // userId
                .issuer(issuer)                             // iss
                .issuedAt(now)                              // iat
                .expiration(new Date(now.getTime() + refreshExpiration))  // exp
                .signWith(secretKey).compact();
    }

    /**
     * 解析 token，返回 Claims
     * 固定算法，不信任 Header 里的 alg（根据传入的 secretKey 对象本身携带的算法信息，用固定的算法去验签）
     */
    public Claims parseToken(String token) {
        return Jwts.parser().verifyWith(secretKey).requireIssuer(issuer).build().parseSignedClaims(token).getPayload();
    }

    /**
     * 获取 userId
     */
    public String getUserId(String token) {
        return parseToken(token).getSubject();
    }

    /**
     * 获取 jti
     */
    public String getJti(String token) {
        return parseToken(token).getId();
    }

    /**
     * 获取 token 剩余有效期（毫秒）
     * 用于设置黑名单的 TTL
     */
    public long getRemainingTime(String token) {
        try {
            Date exp = parseToken(token).getExpiration();
            return Math.max(0, exp.getTime() - System.currentTimeMillis());
        } catch (Exception e) {
            return 0;
        }
    }

    /**
     * 校验 token 是否有效
     */
    public boolean validateToken(String token) {
        try {
            parseToken(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    /**
     * 获取 Access Token 有效期（秒），供前端 expiresIn 使用
     */
    public long getAccessExpirationSeconds() {
        return accessExpiration / 1000;
    }
}
```

**说明：**

+ `Keys.hmacShaKeyFor` 根据密钥生成 HMAC 密钥，要求密钥至少 256 位。
+ `Jwts.parser().verifyWith(secretKey)` **固定算法**，不读取 Header 里的 `alg`，避免算法混淆攻击。
+ `requireIssuer(issuer)` 校验签发者，防止跨服务 token 混用。
+ `getRemainingTime` 用于设置黑名单 TTL，token 自然过期后黑名单自动清理。

## Redis Token 服务（TokenRedisService.java）
```java
package com.example.jwt.security;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

/**
 * Redis Token 服务
 * 管理 Refresh Token 白名单和 Access Token 黑名单
 */
@Service
@RequiredArgsConstructor
public class TokenRedisService {

    private static final String REFRESH_PREFIX = "jwt:refresh:";
    private static final String BLACKLIST_PREFIX = "jwt:blacklist:";

    private final StringRedisTemplate redisTemplate;

    // ========== Refresh Token 白名单 ==========

    /**
     * 存储 Refresh Token
     * key = jwt:refresh:{jti}, value = userId
     */
    public void saveRefreshToken(String jti, String userId, long expirationMs) {
        redisTemplate.opsForValue().set(REFRESH_PREFIX + jti, userId, expirationMs, TimeUnit.MILLISECONDS);
    }

    /**
     * 校验 Refresh Token 是否在白名单
     */
    public boolean isRefreshTokenValid(String jti) {
        return redisTemplate.hasKey(REFRESH_PREFIX + jti);
    }

    /**
     * 删除 Refresh Token（注销或轮换时）
     */
    public void deleteRefreshToken(String jti) {
        redisTemplate.delete(REFRESH_PREFIX + jti);
    }

    /**
     * 获取 Refresh Token 对应的 userId
     */
    public String getUserIdByRefreshJti(String jti) {
        return redisTemplate.opsForValue().get(REFRESH_PREFIX + jti);
    }

    // ========== Access Token 黑名单 ==========

    /**
     * 将 Access Token 加入黑名单
     * TTL 设为 token 剩余有效期，到期自动清理
     */
    public void blacklistAccessToken(String jti, long remainingMs) {
        if (remainingMs > 0) {
            redisTemplate.opsForValue().set(BLACKLIST_PREFIX + jti, "1", remainingMs, TimeUnit.MILLISECONDS);
        }
    }

    /**
     * 判断 Access Token 是否在黑名单中
     */
    public boolean isAccessTokenBlacklisted(String jti) {
        return redisTemplate.hasKey(BLACKLIST_PREFIX + jti);
    }
}
```

**说明：**

+ **Refresh Token 用白名单**：默认无效，查得到才有效。
+ **Access Token 用黑名单**：默认有效，查得到才无效。
+ 黑名单 TTL 设为剩余有效期，token 自然过期后记录自动清理。

## UserDetailsService
```java
package com.example.jwt.security;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.example.jwt.entity.User;
import com.example.jwt.mapper.UserMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 自定义 UserDetailsService
 * 从数据库加载用户
 */
@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserMapper userMapper;

    /**
     * 按用户名加载（登录时使用）
     */
    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user = userMapper.selectOne(new LambdaQueryWrapper&lt;User&gt;().eq(User::getUsername, username));
        if (user == null) {
            throw new UsernameNotFoundException("用户不存在: " + username);
        }
        return buildLoginUser(user);
    }

    /**
     * 按 userId 加载（JWT 认证时使用）
     */
    public UserDetails loadUserById(String userId) {
        User user = userMapper.selectById(Integer.parseInt(userId));
        if (user == null) {
            throw new UsernameNotFoundException("用户不存在: " + userId);
        }
        return buildLoginUser(user);
    }

    /**
     * 构建 LoginUser
     */
    private LoginUser buildLoginUser(User user) {
        return new LoginUser(
                user.getId(),
                user.getUsername(),
                user.getPassword(),
                Boolean.TRUE.equals(user.getEnabled()),
                List.of()
        );
    }
}
```

**说明：**

+ `loadUserByUsername` 用于登录时认证。
+ `loadUserById` 用于 JWT 认证时根据 userId 恢复用户。
+ 密码带 `{bcrypt}` 前缀，由 `DelegatingPasswordEncoder` 自动识别。

## JWT 认证过滤器（JwtAuthenticationFilter.java）
```java
package com.example.jwt.security;

import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import lombok.extern.slf4j.Slf4j;

import java.io.IOException;

/**
 * JWT 认证过滤器
 * 从 Authorization 头解析 token，验签并恢复认证信息
 * 
 * 职责：
 * 1. 从请求头中取出 JWT
 * 2. 验签、解析出 userId 和 jti
 * 3. 检查 Access Token 黑名单
 * 4. 构建 Authentication 并放入 SecurityContextHolder
 * 
 * 注意：本过滤器只负责“尝试识别用户”，识别失败不直接返回错误，
 * 而是放行，交给后续的 Security 授权规则和 EntryPoint 处理。
 * 因为过滤器只负责“解析 token 恢复身份”，不负责“决定这个请求能不能放行”
 * 放行与否是授权规则（authorizeHttpRequests）的职责，这样职责分离，
 * 未认证时如果访问受保护接口，由 EntryPoint 统一返回 401 JSON。
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    /**
     * JWT 工具类，负责验签和解析
     */
    private final JwtUtil jwtUtil;

    /**
     * 用户加载服务，根据 userId 恢复用户信息
     */
    private final CustomUserDetailsService userDetailsService;

    /**
     * Redis Token 服务，用于检查黑名单
     */
    private final TokenRedisService tokenRedisService;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain) throws ServletException, IOException {

        // 1. 从请求头中取出 Authorization
        String header = request.getHeader("Authorization");

        // 2. 没有 Authorization 头，或不是 Bearer 开头，直接放行
        //    这种情况视为“未携带 token”，后续由 Security 判断是否放行
        if (header == null || !header.startsWith("Bearer ")) {
            chain.doFilter(request, response);
            return;
        }

        // 3. 截掉 "Bearer " 前缀，得到真正的 token
        String token = header.substring(7);

        try {
            // 4. 验签并解析 token，拿到 Claims
            //    签名不对、过期、issuer 不匹配都会抛异常，进入 catch
            Claims claims = jwtUtil.parseToken(token);

            // 5. 从 Claims 中取出 jti 和 userId
            String jti = claims.getId();          // token 唯一 ID，用于黑名单
            String userId = claims.getSubject();  // 用户标识，用于加载用户

            // 6. 检查 Access Token 是否在黑名单中
            //    在黑名单说明已被注销，直接放行（不带认证信息），由 EntryPoint 返回 401
            if (tokenRedisService.isAccessTokenBlacklisted(jti)) {
                chain.doFilter(request, response);
                return;
            }

            // 7. 如果当前请求还没有认证信息，则构建认证信息
            //    避免重复认证（比如过滤链中多次进入）
            if (SecurityContextHolder.getContext().getAuthentication() == null) {

                // 8. 根据 userId 从数据库加载用户
                UserDetails userDetails = userDetailsService.loadUserById(userId);

                // 9. 构建已认证的 Authentication 对象
                //    参数：principal（用户信息）、credentials（凭证，认证后为 null）、authorities（权限）
                UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());

                // 10. 设置认证详情（如 IP、SessionId），便于审计
                auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                // 11. 把认证信息放入 SecurityContextHolder
                //     后续的授权过滤器会从这里读取当前用户
                SecurityContextHolder.getContext().setAuthentication(auth);
            }
        } catch (Exception e) {
            // 12. token 无效（签名错、过期、格式错等），不抛异常，直接放行
            //     这样做的目的：让 Security 的授权规则决定是否拒绝
            //     如果该接口需要认证，最终会由 AuthenticationEntryPoint 返回 401 JSON
            log.error("JWT 解析失败", e);
        }

        // 13. 继续执行后续过滤器
        chain.doFilter(request, response);
    }
}
```

**说明：**继承 `OncePerRequestFilter`，保证每个请求只执行一次。

## 安全配置（SecurityConfig.java）
```java
package com.example.jwt.security;

import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

/**
 * 前后端分离安全配置
 */
@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    // 配置密码加密器
    @Bean
    public PasswordEncoder passwordEncoder() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }

    // 把 Spring Security 内部自动装配好的 AuthenticationManager 暴露成 Bean，让 AuthController 能直接注入并手动调用 authenticate() 做登录认证。
    // AuthenticationManager 是认证的总入口：接收一个未认证的 Authentication 对象（含用户名密码），调用对应的 Provider 完成校验，成功返回已认证的 Authentication，失败抛异常。
    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                // 1. 启用 CORS
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))

                // 2. 关闭 CSRF（无状态 JWT 不需要）
                .csrf(csrf -> csrf.disable())

                // 3. 关闭表单登录
                .formLogin(form -> form.disable())

                // 4. 关闭 HTTP Basic
                .httpBasic(basic -> basic.disable())

                // 5. 关闭默认注销
                .logout(logout -> logout.disable())

                // 6. 无状态：不创建 HttpSession
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                // 7. 授权规则
                .authorizeHttpRequests(auth -> auth.requestMatchers("/api/auth/login", "/api/auth/refresh").permitAll().anyRequest().authenticated())

                // 8. 异常处理
                .exceptionHandling(ex -> ex.authenticationEntryPoint((req, res, e) -> {
                    res.setContentType("application/json;charset=UTF-8");
                    res.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                    res.getWriter().write("{\"code\":401,\"message\":\"未认证或 token 无效\",\"data\":null}");
                }).accessDeniedHandler((req, res, e) -> {
                    res.setContentType("application/json;charset=UTF-8");
                    res.setStatus(HttpServletResponse.SC_FORBIDDEN);
                    res.getWriter().write("{\"code\":403,\"message\":\"无权限访问\",\"data\":null}");
                }))

                // 9. JWT 过滤器前置
                // 把 JWT 过滤器插到 UsernamePasswordAuthenticationFilter 之前，保证请求在进入 Spring Security 的授权判断之前，就已经根据 token 恢复了认证信息。
                // Spring Security 的过滤器链是有顺序的。授权判断（authorizeHttpRequests）发生在链的后半段，它依赖 SecurityContextHolder 里有没有认证信息。
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    /**
     * CORS 配置
     */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();

        // 允许的前端来源（生产环境改成具体域名）
        // 5173 是 Vite 的默认端口，3000 是 React 系的默认端口
        config.setAllowedOriginPatterns(List.of("http://localhost:5173", "http://localhost:3000"));

        // 允许的请求方法
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));

        // 允许的请求头
        config.setAllowedHeaders(List.of("*"));

        // 允许浏览器在跨域请求时携带凭据（Cookie、Authorization 头等）
        config.setAllowCredentials(true);

        // 浏览器在 3600 秒内对同一跨域请求不再重复发送预检，直接复用上次的 CORS 结果，减少请求次数。
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        // 把上面这份 CORS 配置应用到所有路径（/**），即整个后端接口都按这套跨域规则处理。
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
```



## 认证控制器（AuthController.java）
```java
package com.example.jwt.controller;

import com.example.jwt.common.R;
import com.example.jwt.common.TokenResponse;
import com.example.jwt.exception.BusinessException;
import com.example.jwt.security.JwtUtil;
import com.example.jwt.security.TokenRedisService;
import io.jsonwebtoken.Claims;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.example.jwt.security.LoginUser;

/**
 * 认证控制器
 * 负责登录、刷新、注销
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;
    private final TokenRedisService tokenRedisService;

    /**
     * 登录
     * 签发 Access Token + Refresh Token
     */
    @PostMapping("/login")
    public R&lt;TokenResponse&gt; login(@Valid @RequestBody LoginRequest request) {
        // 认证，失败抛业务异常
        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
            );
        } catch (BadCredentialsException e) {
            throw new BusinessException(401, "用户名或密码错误");
        }

        // 从 Authentication 中取出 LoginUser，拿 userId
        LoginUser loginUser = (LoginUser) authentication.getPrincipal();
        String userId = String.valueOf(loginUser.getUserId());

        String accessToken = jwtUtil.generateAccessToken(userId);
        String refreshToken = jwtUtil.generateRefreshToken(userId);

        // 存储 Refresh Token 白名单
        Claims refreshClaims = jwtUtil.parseToken(refreshToken);
        tokenRedisService.saveRefreshToken(refreshClaims.getId(), userId, jwtUtil.getRemainingTime(refreshToken));

        TokenResponse data = new TokenResponse(accessToken, refreshToken, jwtUtil.getAccessExpirationSeconds());

        return R.ok("登录成功", data);
    }

    /**
     * 刷新
     * 用 Refresh Token 换新 Access Token（轮换）
     */
    @PostMapping("/refresh")
    public R&lt;TokenResponse&gt; refresh(@Valid @RequestBody RefreshRequest request) {
        String refreshToken = request.getRefreshToken();

        Claims claims;
        try {
            claims = jwtUtil.parseToken(refreshToken);
        } catch (Exception e) {
            // 解析失败：签名错、过期、格式错
            throw new BusinessException(401, "Refresh Token 无效");
        }

        String jti = claims.getId();
        String userId = claims.getSubject();

        // 1. 校验 Refresh Token 是否在白名单
        if (!tokenRedisService.isRefreshTokenValid(jti)) {
            throw new BusinessException(401, "Refresh Token 无效或已失效");
        }

        // 2. 轮换：删除旧 Refresh Token
        tokenRedisService.deleteRefreshToken(jti);

        // 3. 签发新 Access Token 和新 Refresh Token
        String newAccessToken = jwtUtil.generateAccessToken(userId);
        String newRefreshToken = jwtUtil.generateRefreshToken(userId);

        // 4. 存储新 Refresh Token
        Claims newClaims = jwtUtil.parseToken(newRefreshToken);
        tokenRedisService.saveRefreshToken(newClaims.getId(), userId, jwtUtil.getRemainingTime(newRefreshToken));

        TokenResponse data = new TokenResponse(newAccessToken, newRefreshToken, jwtUtil.getAccessExpirationSeconds());

        return R.ok("刷新成功", data);
    }

    /**
     * 注销
     * Access Token 进黑名单，Refresh Token 从白名单删除
     */
    @PostMapping("/logout")
    public R&lt;Void&gt; logout(@RequestHeader(value = "Authorization", required = false) String header,
                          @RequestBody(required = false) RefreshRequest request) {
        // 1. Access Token 进黑名单（如果带了）
        if (header != null && header.startsWith("Bearer ")) {
            String accessToken = header.substring(7);
            try {
                String jti = jwtUtil.getJti(accessToken);
                long remaining = jwtUtil.getRemainingTime(accessToken);
                tokenRedisService.blacklistAccessToken(jti, remaining);
            } catch (Exception ignored) {
                // token 本身无效，忽略即可，不影响注销
            }
        }

        // 2. Refresh Token 从白名单删除（如果带了）
        if (request != null && request.getRefreshToken() != null) {
            try {
                String jti = jwtUtil.getJti(request.getRefreshToken());
                tokenRedisService.deleteRefreshToken(jti);
            } catch (Exception ignored) {
                // token 本身无效，忽略即可，不影响注销
            }
        }

        return R.ok("已退出登录", null);
    }

    // ========== Request DTO ==========

    /**
     * 登录请求
     */
    @Data
    public static class LoginRequest {
        @NotBlank(message = "用户名不能为空")
        private String username;

        @NotBlank(message = "密码不能为空")
        private String password;
    }

    /**
     * 刷新请求
     */
    @Data
    public static class RefreshRequest {
        @NotBlank(message = "Refresh Token 不能为空")
        private String refreshToken;
    }
}
```

**说明：**

+ `@Valid` 触发参数校验，配合 `@NotBlank` 使用。
+ 登录成功返回 `TokenResponse`，包含双 Token。
+ 刷新时**轮换**：删除旧 Refresh Token，签发新的。
+ 注销时 Access Token 进黑名单，Refresh Token 从白名单删除。
+ Request DTO 用静态内部类，简洁。

## 受保护接口（HelloController.java）
```java
package com.example.jwt.controller;

import com.example.jwt.common.R;
import com.example.jwt.security.LoginUser;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * 这是一个受保护的接口
 */
@RestController
@RequestMapping("/api")
public class HelloController {

    @GetMapping("/me")
    public R&lt;Map&lt;String, Object&gt;> me(Authentication authentication) {
        LoginUser loginUser = (LoginUser) authentication.getPrincipal();
        return R.ok(Map.of(
                "userId", loginUser.getUserId(),
                "username", loginUser.getUsername(),
                "message", "认证成功，你正在访问受保护接口"
        ));
    }
}
```

**说明：**

+ `Authentication` 由 Spring Security 自动注入，包含当前用户信息。
+ 只有携带有效 Access Token 才能访问。

## 启动类
```java
package com.example.jwt;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@MapperScan("com.example.jwt.mapper")
public class JwtApplication {

    public static void main(String[] args) {
        SpringApplication.run(JwtApplication.class, args);
    }

}

```

## 测试
### 登录
```bash
curl -X POST http://localhost:8080/api/auth/login -H "Content-Type: application/json" -d "{\"username\":\"admin\",\"password\":\"password\"}"
```

**响应：**

```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "accessToken": "eyJhbGciO...",
    "refreshToken": "eyJhbGciOiJI...",
    "tokenType": "Bearer",
    "expiresIn": 1800
  }
}
```

### 访问受保护接口
```bash
curl http://localhost:8080/api/me -H "Authorization: Bearer &lt;access token&gt;"
```

**响应：**

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "username": "admin",
    "message": "认证成功，你正在访问受保护接口"
  }
}
```

### 刷新
```bash
curl -X POST http://localhost:8080/api/auth/refresh -H "Content-Type: application/json" -d "{\"refreshToken\":\"&lt;refreshToken&gt;\"}"
```

### 注销
```bash
curl -X POST http://localhost:8080/api/auth/logout -H "Authorization: Bearer &lt;accessToken&gt;" -H "Content-Type: application/json" -d "{\"refreshToken\":\"&lt;refreshToken&gt;\"}"
```

### 未认证访问
```bash
curl http://localhost:8080/api/me
```

**响应：**

```json
{
  "code": 401,
  "message": "未认证或 token 无效",
  "data": null
}
```

## 总结关键点
### 双 Token 机制
+ **Access Token**：短效，频繁暴露，泄露窗口小。
+ **Refresh Token**：长效，只发 `/refresh`，暴露面小。
+ 两者配合，兼顾安全和体验。

### Redis 白名单 + 黑名单
+ **Refresh Token 白名单**：默认无效，查得到才有效。
+ **Access Token 黑名单**：默认有效，查得到才无效。
+ 黑名单 TTL 设为剩余有效期，自动清理。

### 轮换机制
每次刷新都删除旧 Refresh Token，签发新的，防止重放攻击。

### 安全要点
+ 固定签名算法，不信任 Header 里的 `alg`。
+ 强制 HTTPS（生产环境）。
+ 密钥放环境变量，不硬编码。
+ 异常处理不暴露内部细节。

### 前后端分离配置
+ CORS 开启，允许前端跨域。
+ CSRF 关闭，无状态不需要。
+ formLogin / httpBasic / logout 关闭。
+ STATELESS 无状态。
+ 401/403 返回 JSON。

# 授权的理论知识
## 认证与授权的区别
+ **认证（Authentication）**：解决“你是谁”。用户登录，系统确认身份。
+ **授权（Authorization）**：解决“你能干什么”。身份确认后，判断这个用户有没有权限访问某个资源。

**认证在前，授权在后。** 没通过认证，谈不上授权。

## 授权的核心模型：资源、权限、用户
授权要回答一个问题：**某个用户，能不能访问某个资源？**

拆成三个要素：

| **要素** | **说明** | **例子** |
| --- | --- | --- |
| 资源 | 被访问的对象 | URL、方法、按钮、数据 |
| 权限 | 访问资源所需的资格 | `user:list`、`ROLE_ADMIN` |
| 用户 | 发起访问的主体 | admin、jack |


授权就是：**判断“用户拥有的权限”是否包含“资源要求的权限”。**

## 权限的两种粒度
Spring Security 里，权限统称 `Authority`（`GrantedAuthority`），但习惯上分两种：

| **** | **角色（Role）** | **权限（Permission）** |
| --- | --- | --- |
| 粒度 | 粗 | 细 |
| 表达 | 你是什么人 | 你能干什么 |
| 例子 | `ROLE_ADMIN`、`ROLE_USER` | `user:list`、`user:delete` |
| 控制层级 | URL 级、模块级 | 方法级、按钮级 |
| 变更频率 | 低 | 高 |
| 命名约定 | 带 `ROLE_` 前缀 | 不带前缀 |


**角色本质上是带 **`ROLE_`** 前缀的权限。** 

底层都是 `GrantedAuthority`，`hasRole("ADMIN")` 会自动拼成 `ROLE_ADMIN` 再比对，`hasAuthority("user:list")` 直接按字面比对。

## 授权的三个步骤
### 第一步：声明——哪个资源需要什么权限
程序员在代码里声明资源与权限的对应关系。资源有两种：

+ **URL**：在 `SecurityConfig` 里配。

```java
.requestMatchers("/api/admin/**").hasRole("ADMIN")
.requestMatchers("/api/user/list").hasAuthority("user:list")
```

+ **方法**：在方法上用注解。

```java
@PreAuthorize("hasAuthority('user:delete')")
public void deleteUser() { ... }
```

**权限也有两种：**

+ `hasRole("ADMIN")` → 要求 `ROLE_ADMIN`（粗粒度）。
+ `hasAuthority("user:list")` → 要求 `user:list`（细粒度）。

### 第二步：加载——用户登录后查出所有权限
用户登录成功后，`UserDetailsService` 从数据库查出该用户的所有角色和权限，组装成 `authorities`，放进 `UserDetails`。

典型结构：

```text
用户 → 角色 → 权限
```

+ 角色加 `ROLE_` 前缀，权限原样。
+ 最终 `authorities` 里同时有 `ROLE_ADMIN`、`user:list` 等。
+ 在 JWT 场景下，每次请求恢复用户时也会重新加载，保证权限实时。

### 第三步：比对——访问资源时自动检查
用户访问某个资源时，Spring Security 自动：

1. 取出“资源要求的权限”。
2. 取出“用户拥有的权限集合”。
3. 比对：用户权限里有没有资源要求的那个？
4. 有 → 放行；没有 → 返回 403。

**整个过程不需要程序员手写比对代码，框架自动完成。**

## 授权的两个层级
| **层级** | **配置位置** | **适用** | **特点** |
| --- | --- | --- | --- |
| URL 级 | `SecurityConfig` 的 `authorizeHttpRequests` | 粗粒度 | 稳定，改动少 |
| 方法级 | 方法上的 `@PreAuthorize` | 细粒度 | 跟着接口走，改权限只改注解 |


**主流做法：**

+ URL 级只配放行规则、粗粒度角色规则、兜底规则。
+ 具体接口的细粒度权限下沉到 `@PreAuthorize`。
+ 这样 `SecurityConfig` 保持简洁，权限和接口定义在一起。

## 授权的判断逻辑
底层逻辑很简单，本质是一次集合比对：

```text
资源要求：{ user:delete }
用户拥有：{ ROLE_ADMIN, user:list, user:add, user:delete, ... }

比对：用户拥有里有没有 user:delete？
有 → 放行
没有 → 403
```

Spring Security 内部遍历用户的 `authorities`，看有没有匹配项。匹配成功就放行，匹配失败就拒绝。

## 授权的数据模型
真实项目用 **RBAC 模型**（基于角色的访问控制），一般 5 张表：

| **表** | **作用** |
| --- | --- |
| `user` | 用户 |
| `role` | 角色 |
| `permission` | 权限 |
| `user_role` | 用户挂角色，多对多 |
| `role_permission` | 角色挂权限，多对多 |


**关系链：** 用户 → 角色 → 权限。

+ 一个用户可以有多个角色。
+ 一个角色可以有多个权限。
+ 权限最终决定“能干什么”。

**为什么用角色而不是直接给用户挂权限？** 因为角色是权限的集合，方便批量管理。给用户挂角色，角色挂权限，改权限只改角色，不用逐个用户改。

# 授权表达式（属于 SpEL 表达式）
**授权表达式就是写在 **`**@PreAuthorize**`**、**`**@PostAuthorize**`** 这些注解里的“权限判断语句”，用 SpEL（Spring Expression Language）语法写，框架会自动解析并执行，返回 **`**true**`** 放行、**`**false**`** 拒绝。**

`**@PreAuthorize**`** 是方法执行之前做权限判断的注解——在方法被调用前先检查当前用户有没有权限，有才执行方法，没有直接抛 403，方法体根本不会运行。**

`**@PostAuthorize**`** 是方法执行之后才做权限判断的注解——先执行方法拿到返回值，再根据返回值判断当前用户有没有权限，没权限就抛 403，有权限才把结果返回给调用方。**

### `hasAuthority('xxx')`
**用在哪：** 方法上的 `@PreAuthorize`，偶尔也用在 `SecurityConfig` 的 URL 规则。

**场景：** 控制某个具体接口或按钮能不能访问。

```java
// 方法级：删除用户需要 user:delete 权限
@PreAuthorize("hasAuthority('user:delete')")
@DeleteMapping("/user/delete")
public R&lt;Void&gt; delete() { ... }

// URL 级（不推荐这么细，但也能用）
.requestMatchers("/api/user/delete").hasAuthority("user:delete")
```

### `hasRole('XXX')`
**用在哪：** 主要用在 `SecurityConfig` 的 URL 规则，也用在方法上。

**场景：** 控制一整块区域，比如管理员后台。

```java
// URL 级：管理员区域
.requestMatchers("/api/admin/**").hasRole("ADMIN")

// 方法级：某个接口只要管理员
@PreAuthorize("hasRole('ADMIN')")
@GetMapping("/admin/dashboard")
public R<?&gt; dashboard() { ... }
```

### `hasAnyAuthority('a','b')`
**用在哪：** 方法上的 `@PreAuthorize`。

**场景：** 一个接口，多种权限都能访问。

```java
// 查看订单：有 order:list 或 order:manage 任一即可
@PreAuthorize("hasAnyAuthority('order:list', 'order:manage')")
@GetMapping("/order/list")
public R<?&gt; list() { ... }
```

### `hasAnyRole('A','B')`
**用在哪：** `SecurityConfig` 的 URL 规则，或方法上的 `@PreAuthorize`。

**场景：** 一个区域，多种角色都能进。

```java
// 管理区域：ADMIN 或 MANAGER 都能进
.requestMatchers("/api/manage/**").hasAnyRole("ADMIN", "MANAGER")

// 方法级
@PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
@GetMapping("/manage/report")
public R<?&gt; report() { ... }
```

### `isAuthenticated()`
**用在哪：** 方法上的 `@PreAuthorize`，或 `SecurityConfig`。

**场景：** 只要登录就能访问，不区分角色和权限。

```java
// 只要登录就能看自己的信息
@PreAuthorize("isAuthenticated()")
@GetMapping("/me")
public R<?&gt; me() { ... }

// URL 级：兜底
.anyRequest().authenticated()
```

### `#argumentName`
**用在哪：** 方法上的 `@PreAuthorize`，引用方法参数。

**场景：** 只能操作自己的数据，不能操作别人的。

```java
// 只能查看自己的订单：URL 里的 userId 必须等于当前登录用户的 userId
@PreAuthorize("#userId == authentication.principal.userId")
@GetMapping("/user/{userId}/orders")
public R<?&gt; myOrders(@PathVariable Integer userId) { ... }

// 或者：只能改自己的资料
@PreAuthorize("#id == authentication.principal.userId")
@PutMapping("/user/{id}")
public R<?&gt; update(@PathVariable Integer id) { ... }
```

`**authentication.principal**`** 的作用是“从当前认证对象里取出用户主体（principal）”，也就是拿到登录成功后放进 **`**SecurityContextHolder**`** 的那个 **`**UserDetails**`** 对象。**

### `@beanName.method()`
**用在哪：** 方法上的 `@PreAuthorize`，调用 Spring Bean 的方法。

**这种方式就是把权限判断从注解里“下沉”到一个 Spring Bean 里，注解只负责调用它；复杂逻辑（查库、查缓存、多条件组合）写在 Java 代码里，可测试、可复用、易维护。**

```java
// 定义一个 Bean
@Service("perm")
public class PermissionService {
    public boolean check(String permission) {
        // 复杂判断：查缓存、查数据库、多条件组合
        return true/false;
    }
}

// 在注解里调用
@PreAuthorize("@perm.check('user:delete')")
@DeleteMapping("/user/delete")
public R&lt;Void&gt; delete() { ... }
```





# 授权的实践
## 数据库表
```sql
USE `spring-security`;

-- ========== 1. 用户表（已有，保留） ==========
-- CREATE TABLE `user` (
--     `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
--     `username` VARCHAR(50) NOT NULL,
--     `password` VARCHAR(500) NOT NULL,
--     `enabled` BOOLEAN NOT NULL DEFAULT TRUE,
--     UNIQUE KEY `uk_username` (`username`)
-- );

-- ========== 2. 角色表 ==========
CREATE TABLE IF NOT EXISTS `role` (
    `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL COMMENT '角色编码，如 ADMIN，不带 ROLE_ 前缀',
    `name` VARCHAR(50) NOT NULL COMMENT '角色名称',
    UNIQUE KEY `uk_role_code` (`code`)
);

-- ========== 3. 权限表 ==========
CREATE TABLE IF NOT EXISTS `permission` (
    `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `code` VARCHAR(100) NOT NULL COMMENT '权限编码，如 user:list',
    `name` VARCHAR(50) NOT NULL COMMENT '权限名称',
    UNIQUE KEY `uk_permission_code` (`code`)
);

-- ========== 4. 用户角色关系表 ==========
CREATE TABLE IF NOT EXISTS `user_role` (
    `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `role_id` INT NOT NULL,
    UNIQUE KEY `uk_user_role` (`user_id`, `role_id`)
);

-- ========== 5. 角色权限关系表 ==========
CREATE TABLE IF NOT EXISTS `role_permission` (
    `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `role_id` INT NOT NULL,
    `permission_id` INT NOT NULL,
    UNIQUE KEY `uk_role_permission` (`role_id`, `permission_id`)
);

-- ========== 初始化数据 ==========

-- 用户（密码都是 password）
-- INSERT IGNORE INTO `user` (`username`, `password`, `enabled`) VALUES
-- ('admin', '{bcrypt}$2a$10$.GyF8EJtw4xeX/MrYTp6xOA2Sz1gC.jj7Hv7v5o8j/B4.rvtlwvKW', TRUE),
-- ('jack',  '{bcrypt}$2a$10$bsuU4Bxx9ks3jFmp5GKymOvZKGeXsgGJR.acmIqELyVRN3VjLQkIq', TRUE),
-- ('lucy',  '{bcrypt}$2a$10$UUpDXTOLhFUEBCAcuHKQjOnPWKcCt4n893aMDInjVZveR1xWlsO9G', TRUE);

-- 角色：两个
INSERT IGNORE INTO `role` (`code`, `name`) VALUES
('ADMIN', '管理员'),
('USER',  '普通用户');

-- 权限：只保留用户相关
INSERT IGNORE INTO `permission` (`code`, `name`) VALUES
('user:list',   '查看用户列表'),
('user:add',    '新增用户'),
('user:edit',   '编辑用户'),
('user:delete', '删除用户'),
('user:export', '导出用户');

-- 用户角色
-- admin → ADMIN
-- jack  → USER
-- lucy  → USER
INSERT IGNORE INTO `user_role` (`user_id`, `role_id`) VALUES
(1, 1),
(2, 2),
(3, 2);

-- 角色权限
-- ADMIN：全部用户权限（permission id 1~5）
INSERT IGNORE INTO `role_permission` (`role_id`, `permission_id`) VALUES
(1, 1), (1, 2), (1, 3), (1, 4), (1, 5);

-- USER：只能查看和导出（user:list、user:export）
INSERT IGNORE INTO `role_permission` (`role_id`, `permission_id`) VALUES
(2, 1), (2, 5);
```

## 新增实体类
### `entity/Role.java`
```java
package com.example.jwt.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

/**
 * 角色实体，对应 role 表
 */
@Data
@TableName("role")
public class Role {

    @TableId(type = IdType.AUTO)
    private Integer id;

    /**
     * 角色编码，如 ADMIN，不带 ROLE_ 前缀
     */
    private String code;

    /**
     * 角色名称
     */
    private String name;
}
```

### `entity/Permission.java`
```java
package com.example.jwt.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

/**
 * 权限实体，对应 permission 表
 */
@Data
@TableName("permission")
public class Permission {

    @TableId(type = IdType.AUTO)
    private Integer id;

    /**
     * 权限编码，如 user:list
     */
    private String code;

    /**
     * 权限名称
     */
    private String name;
}
```

## 新增 Mapper
### `mapper/RoleMapper.java`
```java
package com.example.jwt.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.example.jwt.entity.Role;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

public interface RoleMapper extends BaseMapper&lt;Role&gt; {

    /**
     * 根据 userId 查询用户的所有角色
     */
    @Select("""
                SELECT r.* FROM role r
                INNER JOIN user_role ur ON r.id = ur.role_id
                WHERE ur.user_id = #{userId}
            """)
    List&lt;Role&gt; selectRolesByUserId(@Param("userId") Integer userId);
}
```

### `mapper/PermissionMapper.java`
```java
package com.example.jwt.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.example.jwt.entity.Permission;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

public interface PermissionMapper extends BaseMapper {

    /**
     * 根据 userId 查询用户的所有权限（通过角色关联）
     */
    @Select("""
                SELECT DISTINCT p.* FROM permission p
                INNER JOIN role_permission rp ON p.id = rp.permission_id
                INNER JOIN user_role ur ON rp.role_id = ur.role_id
                WHERE ur.user_id = #{userId}
            """)
    List selectPermissionsByUserId(@Param("userId") Integer userId);
}
```

## `LoginUser.java`（不需要修改）
```java
package com.example.jwt.security;

import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;

/**
 * 自定义 UserDetails
 * 携带 userId 和权限集合，供 Spring Security 使用
 */
@Getter
public class LoginUser implements UserDetails {

    /**
     * 用户 ID，JWT 的 sub 存的就是它
     */
    private final Integer userId;

    /**
     * 用户名
     */
    private final String username;

    /**
     * 密码
     */
    private final String password;

    /**
     * 是否启用
     */
    private final boolean enabled;

    /**
     * 权限集合
     */
    private final Collection<? extends GrantedAuthority> authorities;

    public LoginUser(Integer userId, String username, String password, boolean enabled, Collection<? extends GrantedAuthority> authorities) {
        this.userId = userId;
        this.username = username;
        this.password = password;
        this.enabled = enabled;
        this.authorities = authorities;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return authorities;
    }

    @Override
    public String getPassword() {
        return password;
    }

    @Override
    public String getUsername() {
        return username;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return enabled;
    }
}
```

## 改造 `CustomUserDetailsService.java`
`buildLoginUser`方法中查询当前用户的所有**角色**和**权限**：

```java
private final RoleMapper roleMapper;
private final PermissionMapper permissionMapper;

/**
 * 构建 LoginUser：联表查询角色和权限
 */
private LoginUser buildLoginUser(User user) {
    List&lt;GrantedAuthority&gt; authorities = new ArrayList<>();

    // 1. 查询角色，角色加 ROLE_ 前缀
    List&lt;Role&gt; roles = roleMapper.selectRolesByUserId(user.getId());
    for (Role role : roles) {
        authorities.add(new SimpleGrantedAuthority("ROLE_" + role.getCode()));
    }

    // 2. 查询权限，权限原样放
    List permissions = permissionMapper.selectPermissionsByUserId(user.getId());
    for (Permission permission : permissions) {
        authorities.add(new SimpleGrantedAuthority(permission.getCode()));
    }

    return new LoginUser(
            user.getId(),
            user.getUsername(),
            user.getPassword(),
            Boolean.TRUE.equals(user.getEnabled()),
            authorities
    );
}
```

**说明：**

+ 角色加 `ROLE_` 前缀，权限不加。
+ 最终 `authorities` 里同时有 `ROLE_ADMIN`、`user:list` 等。

## 改造 `SecurityConfig.java`
类上添加以下注解：

```java
@EnableMethodSecurity   // 开启 @PreAuthorize 方法级权限
```

然后添加一行授权规则，在 `authorizeHttpRequests`这里添加：

```java
// 7. 授权规则
.authorizeHttpRequests(auth -> auth
        .requestMatchers("/api/auth/login", "/api/auth/refresh").permitAll()

        // 访问 /api/admin/** 请求时，需要用户拥有 ADMIN 角色；hasRole("ADMIN") 会自动加上 ROLE_ 前缀，实际比对的是 ROLE_ADMIN。
        .requestMatchers("/api/admin/**").hasRole("ADMIN")

        .anyRequest().authenticated())
```

## 示例接口
### `controller/AdminController.java`
```java
package com.example.jwt.controller;

import com.example.jwt.common.R;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @GetMapping("/dashboard")
    public R&lt;String&gt; dashboard() {
        return R.ok("管理员面板");
    }
}
```

### `controller/UserController.java`
```java
package com.example.jwt.controller;

import com.example.jwt.common.R;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/user")
public class UserController {

    @PreAuthorize("hasAuthority('user:list')")
    @GetMapping("/list")
    public R&lt;List&lt;String&gt;> list() {
        return R.ok(List.of("admin", "jack", "lucy"));
    }

    @PreAuthorize("hasAuthority('user:add')")
    @PostMapping("/add")
    public R&lt;String&gt; add() {
        return R.ok("新增成功");
    }

    @PreAuthorize("hasAuthority('user:edit')")
    @PutMapping("/edit")
    public R&lt;String&gt; edit() {
        return R.ok("编辑成功");
    }

    @PreAuthorize("hasAuthority('user:delete')")
    @DeleteMapping("/delete")
    public R&lt;String&gt; delete() {
        return R.ok("删除成功");
    }

    @PreAuthorize("hasAuthority('user:export')")
    @GetMapping("/export")
    public R&lt;String&gt; export() {
        return R.ok("导出成功");
    }
}
```

### `controller/HelloController.java`
**让 **`**/api/me**`** 接口直接返回当前用户的 **`**userId**`**、**`**username**`** 和所有权限，方便测试时一眼看到这个用户有哪些角色和权限。**

```java
package com.example.jwt.controller;

import com.example.jwt.common.R;
import com.example.jwt.security.LoginUser;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class HelloController {

    @GetMapping("/me")
    public R&lt;Map&lt;String, Object&gt;> me(Authentication authentication) {
        LoginUser loginUser = (LoginUser) authentication.getPrincipal();
        return R.ok(Map.of(
                "userId", loginUser.getUserId(),
                "username", loginUser.getUsername(),
                "authorities", loginUser.getAuthorities().stream()
                        .map(GrantedAuthority::getAuthority).toList()
        ));
    }
}
```

## 测试
**1. admin 登录，看权限：**

```text
curl -X POST http://localhost:8080/api/auth/login -H "Content-Type: application/json" -d "{\"username\":\"admin\",\"password\":\"password\"}"

curl http://localhost:8080/api/me -H "Authorization: Bearer &lt;admin的accessToken&gt;"
```

**期望：** `authorities` 包含 `ROLE_ADMIN`、`user:list`、`user:add`、`user:edit`、`user:delete`、`user:export`。

**2. jack 登录，看权限：**

```text
curl -X POST http://localhost:8080/api/auth/login -H "Content-Type: application/json" -d "{\"username\":\"jack\",\"password\":\"password\"}"

curl http://localhost:8080/api/me -H "Authorization: Bearer &lt;jack的accessToken&gt;"
```

**期望：** `authorities` 包含 `ROLE_USER`、`user:list`、`user:export`。



# OAuth2
## OAuth2 简介
### OAuth2 是什么
“Auth” 表示 “授权” Authorization

“O” 是 Open 的简称，表示 “开放”

“2”是版本号

连在一起就表示 **“开放授权”**，OAuth2 是一种**开放授权协议**。

### 用 OAuth2 完成什么功能
用 OAuth2 能完成这样的功能：你在京东商城登录页上使用微信扫一扫授权登录。使用流程是这样的：

**第一步：打开京东商城登录页，点击微信登录**

![](/images/a5616d7691de042e.png)

**第二步：拿起手机扫一扫**

![](/images/47f381a43c9d702d.png)

**第三步：手机上点击允许（当然，也可以拒绝）**

![](/images/34fb44b2cb1b97fd.jpeg)

你点击允许之后，**授权服务器** 会颁发一个**令牌**给京东商城。



**第四步：京东商城登录成功。**

京东拿到**授权服务器**颁发的令牌之后，将令牌发给**资源服务器**，资源服务器判断你的令牌是否有效，如果令牌有效会将微信的昵称和头像等信息发送给京东商城，京东商城根据这些信息去数据库中查找该信息绑定的京东账号，然后登录成功。

### OAuth2 的角色
**OAuth 2 协议包含以下角色：**

1. 资源所有者（Resource Owner）
2. 客户应用（Client）
3. 授权服务器（Authorization Server）
4. 资源服务器（Resource Server）



初次接触四个角色肯定比较懵，我们把 4 个角色代入到京东扫码登录的例子中，你会秒懂：

1. **你（资源所有者）** 在**电脑京东（客户应用）** 点击微信登录，出现二维码。
2. 你用手机微信扫二维码，实际上是跳转到了**微信的授权页面（授权服务器）**。
3. **微信授权服务器**问你：“同意京东使用你的信息吗？”你点击**同意**。
4. 微信授权服务器告诉京东：“用户同意了，这是凭证。”
5. 京东拿着凭证，去找**微信的资源服务器**说：“我有凭证，把扫码用户的昵称头像给我。”
6. **微信资源服务器**验证凭证有效，就把你的基本信息发给京东。
7. 京东根据你的微信信息，找到对应的京东账号，让你成功登录。



**OAuth2.0 到底是什么？**




### OAuth2 的使用场景
OAuth2 解决的核心问题：**让一个应用在不拿到用户密码的前提下，代表用户去访问另一个服务上的资源。**

它的典型使用场景有三种：

**一、第三方登录**

你不想在京东重新注册，于是点“微信登录”。京东把你跳到微信，你在微信那里输入密码（京东看不到），微信确认身份后告诉京东“这是本人”。京东据此给你创建账号或直接登录。你全程没把微信密码给京东。

**二、第三方数据授权**

你用一个旅行规划 App，它要读取你百度网盘里的旅行照片。App 向百度网盘申请权限，你在百度网盘的授权页点“同意”，百度网盘给 App 一个令牌。之后 App 就靠这个令牌拉取你的照片，全程不知道你的百度网盘密码。

**三、服务器对服务器授权**

京东下单时，“订单服务”要调用“库存服务”扣库存。订单服务先向中央授权服务器申请令牌，授权服务器确认它的身份后发一个令牌，订单服务拿着令牌去调库存服务，库存服务验令牌有效才执行。整个过程不涉及用户，是服务之间的合法调用。

**一句话总结：**

凡是需要 A 应用在**不碰用户密码**的前提下，**代表用户**去访问用户在 B 服务上的资源，就是 OAuth2 的典型场景。场景一、二都是“代表用户”，场景三是“代表服务自己”，属于 OAuth2 的客户端授权模式。

### OAuth2 的四种授权模式
OAuth2 提供了四种授权模式：

+ 授权码模式（authorization-code）
+ 隐式模式（implicit）**OAuth2.1 中已废弃**
+ 密码模式（password）**不推荐**
+ 客户端凭证模式（client credentials）

#### 授权码模式
这是**最常见、最安全**的模式。

![](/images/2bb50ed442c46436.png)

**核心关键流程描述**：用户确认授权后（用户扫码点了确认），**授权服务器**生成授权码，**授权服务器**保留一份授权码，并将授权码响应给**客户应用**（此授权码虽然在浏览器上传输，可能会被黑客拿到，但拿到也没有关系），然后**客户应用**会使用自己的**后端服务器**调用**授权服务器**提供的 API 接口，通过该接口提交**客户端秘钥+授权码**，**授权服务器**验证**客户端秘钥和授权码**，如果没问题，**授权服务器**生成**令牌**，将令牌响应给**客户应用的后端服务器**，**客户应用的后端服务器**将令牌保存下来。



什么是**客户端秘钥**，理解它非常关键：假设**客户应用**是知乎，**授权服务器**是微信平台，**客户端秘钥**是当时知乎留给微信平台的“营业执照”，一串高度绝密的字符串，只有知乎平台它自己有，黑客是不知道的，**客户端秘钥**是通过后端服务器提交给微信平台的。因此即使黑客拿到授权码，也没有关系，因为只有授权码，**授权服务器**是不会颁发令牌的。**（客户端秘钥如何获取？知乎平台（客户应用）的开发者在开发的时候需要向微信平台（授权服务器）申请客户端秘钥 ClientSecret，另外，向微信平台申请客户端秘钥的不止有知乎，可能还会有其他平台，因此授权服务器会给每个客户应用再分配一个 ClientId，当客户应用向授权服务器发送请求时，也会携带这个 clientId，这样授权服务器很快就可以通过 clientId 找到当时保存在授权服务器中的客户端秘钥，然后拿着这个客户端秘钥和客户应用提交的客户端秘钥进行比对。）**



**ClientId 与 redirect_uri：**

另外，我们再来看看，当我们在京东登录页，点击了微信登录，浏览器地址栏上的地址是怎样的？

![](/images/87921ecdcd1e3676.png)

![](/images/a070428d1638866c.png)

我把地址拷贝下来了，大家可以看一下：

```text
https://open.weixin.qq.com/connect/qrconnect?
appid=wx827225356b689e24
&
state=BEB28B99624523F6BFFBAC8EF6AF0CB2687B22DB8A3C59C2024746E209555ADE8E82DB14D7B0853546CF0465FB3E2A19
&
redirect_uri=https%3A%2F%2Fqq.jd.com%2Fnew%2Fwx%2Fcallback.action%3F%26uuid%3D72200605386c4eb99624c883e76f37a7
&
response_type=code
&
scope=snsapi_login#wechat_redirect
```

其中有一个 `appid`，还有一个 `redirect_uri`：

+ `**appid**`** ****(wx827225356b689e24)**：就是 `**client_id**`。这是京东应用在微信开放平台注册后获得的**公开身份标识**，用于告诉微信“是哪个应用在请求登录”。
+ `**redirect_uri**`：这是一个回调 URL，将来授权服务器要通过调用这个 URL 给京东传 **授权码**。

#### 其他授权模式
**授权码模式：**最安全、最常用，授权码走浏览器、令牌走后端，换令牌必须带 client_secret，适合有后端的 Web 应用。

**简化模式：**令牌直接通过浏览器返回，不经过后端换令牌这一步，安全性差，只适合纯前端应用，已被 OAuth 2.1 废弃。

**密码模式：**用户直接把用户名密码交给客户应用，客户应用拿密码去换令牌，适合自家高度信任的客户端，已被 OAuth 2.1 废弃。

**客户端模式：**不涉及用户，服务代表自己拿 client_id + client_secret 换令牌，用于服务间调用，如订单服务调库存服务。

## Spring Security 中的 OAuth2
### 回顾 OAuth2 的 4 个角色
1. 资源所有者（Resource Owner）
2. 客户应用（Client）
3. 资源服务器（Resource Server）
4. 授权服务器（Authorization Server）

### Spring Security 中的实现
Spring Security 框架中 OAuth2 的文档：[https://docs.spring.io/spring-security/reference/servlet/oauth2/index.html](https://docs.spring.io/spring-security/reference/servlet/oauth2/index.html)

#### 客户应用 (OAuth2 Client)
**归属：Spring Security 核心项目**

```xml
&lt;!-- 如果你要开发 OAuth2 的客户应用，请引入以下这个依赖： --&gt;
&lt;dependency&gt;
    &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
    &lt;artifactId&gt;spring-boot-starter-oauth2-client&lt;/artifactId&gt;
&lt;/dependency&gt;
```

+ ✅ **内置在 Spring Security 主项目中（Spring Security 下的子项目）**
+ ✅ **有官方 Spring Boot Starter**
+ ✅ **版本与 Spring Security 同步**

#### 资源服务器 (OAuth2 Resource Server)
**归属：Spring Security 核心项目**

```xml
&lt;!-- 如果你要开发 OAuth2 的资源服务器，请引入以下这个依赖： --&gt;
&lt;dependency&gt;
    &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
    &lt;artifactId&gt;spring-boot-starter-oauth2-resource-server&lt;/artifactId&gt;
&lt;/dependency&gt;
```

+ ✅ **内置在 Spring Security 主项目中（Spring Security 下的子项目）**
+ ✅ **有官方 Spring Boot Starter**
+ ✅ **版本与 Spring Security 同步**

#### 授权服务器 (OAuth2 Authorization Server)
**归属：独立项目**

```xml
&lt;!-- 如果你要开发 OAuth2 的授权服务器，请引入以下这个依赖： --&gt;
&lt;dependency&gt;
    &lt;groupId&gt;org.springframework.security&lt;/groupId&gt; &lt;!-- groupId 和其它两个不一样 --&gt;
    &lt;artifactId&gt;spring-security-oauth2-authorization-server&lt;/artifactId&gt;
    &lt;version&gt;1.5.2&lt;/version&gt; &lt;!-- 需要手动指定版本号 --&gt;
&lt;/dependency&gt;
```

+ ❌ **不在 Spring Security 主项目中**
+ ❌ **没有官方 Spring Boot Starter**
+ ❌ **有独立的版本号和发布周期**

****

**在实际开发中，我们多数是开发客户应用，比如我们开发的客户应用中登录功能的实现是交给 github 的，它已经将资源服务器的功能实现了，也将授权服务器的功能实现了。我们只需要开发客户应用就行了。**

# 整合 Security、JWT、OAuth2
## 整体流程
```text
用户点击"GitHub 登录"
→ 前端跳转 http://localhost:8080/oauth2/authorization/github
→ GitHub 授权页，用户同意
→ GitHub 回调（重定向） http://localhost:8080/login/oauth2/code/github
→ Spring Security 用 code 换 access_token，再拿 GitHub 用户信息
→ CustomOAuth2UserService 根据 GitHub ID 查/建本地用户
→ OAuth2AuthenticationSuccessHandler 签发你自己的 JWT
→ 返回 JSON 给前端，前端后续带这个 JWT 访问接口
```

## pom.xml 加依赖
```xml
&lt;!-- OAuth2 客户端 --&gt;
&lt;dependency&gt;
    &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
    &lt;artifactId&gt;spring-boot-starter-oauth2-client&lt;/artifactId&gt;
&lt;/dependency&gt;
```

**作用：** 引入 Spring Security 的 OAuth2 客户端支持，提供 `OAuth2UserService`、`OAuth2UserRequest`、`DefaultOAuth2UserService` 等核心类。

## 数据库加字段
```sql
ALTER TABLE `user` ADD COLUMN `github_id` VARCHAR(50) DEFAULT NULL COMMENT 'GitHub 用户 ID';
ALTER TABLE `user` ADD UNIQUE KEY `uk_github_id` (`github_id`);
```

**作用：** 用 GitHub 的用户 ID 作为唯一标识，绑定本地用户。一个 GitHub 账号对应一个本地账号。

## 修改 `entity/User.java`
```java
package com.example.jwt.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

/**
 * 用户实体
 */
@Data
@TableName("user")
public class User {

    @TableId(type = IdType.AUTO)
    private Integer id;

    private String username;

    private String password;

    private Boolean enabled;

    /** GitHub 用户 ID，用于绑定 OAuth2 登录 */
    private String githubId;
}
```

**作用：** 新增 `githubId` 字段，对应数据库新加的列。MyBatis-Plus 自动映射，无需额外配置。



## application.yml 加 GitHub 配置
```yaml
spring:
  security:
    oauth2:
      client:
        registration:
          github:
            client-id: 你的GitHubClientID
            client-secret: 你的GitHubClientSecret
            scope:
              - user:email
        provider:
          github:
            authorization-uri: https://github.com/login/oauth/authorize
            token-uri: https://github.com/login/oauth/access_token
            user-info-uri: https://api.github.com/user
            user-name-attribute: id
```

**说明：**

| **配置** | **作用** |
| --- | --- |
| `client-id` | GitHub 分配的公开标识 |
| `client-secret` | GitHub 分配的密钥，保密 |
| `scope: user:email` | 申请邮箱权限，GitHub 必须显式申请 |
| `authorization-uri` | 授权页地址 |
| `token-uri` | 换 token 地址 |
| `user-info-uri` | 拿用户信息地址 |
| `user-name-attribute: id` | 用 GitHub 的 `id` 作为用户唯一标识 |


**最后这四个配置告诉 Spring Security：GitHub 的授权页在哪、换 token 的接口在哪、拿用户信息的接口在哪、用哪个字段作为用户唯一标识。**

**GitHub 的这四个地址是官方固定的，写死即可；但换成其他平台（微信、Google）就要换成对应平台的地址。**



## GitHub OAuth App 配置
1. 打开 GitHub → **Settings** → **Developer settings** → **OAuth Apps** → **New OAuth App**。
2. 填写：
    - **Application name**：随便，如 `jwt-demo`
    - **Homepage URL**：`http://localhost:5173`
    - **Authorization callback URL**：`http://localhost:8080/login/oauth2/code/github`
3. 创建后拿到 **Client ID** 和 **Client Secret**，填到 `application.yml`。

**注意：** 回调地址必须是 `http://localhost:8080/login/oauth2/code/github`，这是 Spring Security 的默认回调路径，别写错。

**需要内网穿透吗？不需要：** **GitHub 的授权流程是“浏览器重定向”，不是“GitHub 服务器直接访问你的回调地址”。**

## 新增 `security/OAuth2UserWrapper.java`
```java
package com.example.jwt.security;

import com.example.jwt.entity.User;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.core.user.OAuth2User;

import java.util.Collection;
import java.util.Map;

/**
 * OAuth2User 包装器
 * 保留 GitHub 原始信息，同时携带本地 User
 */
@Getter
public class OAuth2UserWrapper implements OAuth2User {

    private final OAuth2User oAuth2User;
    private final User localUser;

    public OAuth2UserWrapper(OAuth2User oAuth2User, User localUser) {
        this.oAuth2User = oAuth2User;
        this.localUser = localUser;
    }

    @Override
    public Map&lt;String, Object&gt; getAttributes() {
        return oAuth2User.getAttributes();
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return oAuth2User.getAuthorities();
    }

    @Override
    public String getName() {
        return oAuth2User.getName();
    }
}
```

**作用：** GitHub 返回的是标准 `OAuth2User`，我们需要在它基础上额外携带本地 `User`，这样 `SuccessHandler` 才能拿到本地 `userId` 去签发 JWT。



## 新增 `security/CustomOAuth2UserService.java`
```java
package com.example.jwt.security;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.example.jwt.entity.User;
import com.example.jwt.mapper.UserMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

/**
 * 自定义 OAuth2UserService
 * GitHub 登录成功后，根据 GitHub ID 查/建本地用户
 */
@Service
@RequiredArgsConstructor
public class CustomOAuth2UserService implements OAuth2UserService&lt;OAuth2UserRequest, OAuth2User&gt; {

    private final UserMapper userMapper;

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        // 1. 调 GitHub 拿用户信息
        OAuth2User oAuth2User = new DefaultOAuth2UserService().loadUser(userRequest);

        // 2. 取出 GitHub 用户 ID 和用户名
        Object idObj = oAuth2User.getAttribute("id");
        String githubId = idObj == null ? null : idObj.toString();
        String githubLogin = oAuth2User.getAttribute("login");

        if (githubId == null) {
            throw new OAuth2AuthenticationException("GitHub 返回的用户 ID 为空");
        }

        // 3. 查本地是否已绑定
        User user = userMapper.selectOne(
                new LambdaQueryWrapper&lt;User&gt;().eq(User::getGithubId, githubId)
        );

        // 4. 没有则自动注册
        if (user == null) {
            user = new User();
            user.setUsername("gh_" + githubLogin);
            user.setPassword("");       // OAuth 用户无密码
            user.setEnabled(true);
            user.setGithubId(githubId);
            userMapper.insert(user);
        }

        // 5. 包装返回
        return new OAuth2UserWrapper(oAuth2User, user);
    }
}
```

**作用：**

+ 调 GitHub 拿用户信息。
+ 用 GitHub 的 `id` 查本地用户，没有就自动注册。
+ 包装成 `OAuth2UserWrapper`，携带本地 `User`，供后续签发 JWT 使用。



## 新增 `security/OAuth2AuthenticationSuccessHandler.java`
```java
package com.example.jwt.security;

import com.example.jwt.entity.User;
import io.jsonwebtoken.Claims;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * OAuth2 登录成功处理器
 * GitHub 登录成功后，签发自己的 JWT + Redis 双 Token
 */
@Component
@RequiredArgsConstructor
public class OAuth2AuthenticationSuccessHandler implements AuthenticationSuccessHandler {

    private final JwtUtil jwtUtil;
    private final TokenRedisService tokenRedisService;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request,
                                        HttpServletResponse response,
                                        Authentication authentication) throws IOException {

        // 1. 从 principal 中取出本地 User
        OAuth2UserWrapper wrapper = (OAuth2UserWrapper) authentication.getPrincipal();
        User user = wrapper.getLocalUser();
        String userId = String.valueOf(user.getId());

        // 2. 走现有 JWT 签发流程
        String accessToken = jwtUtil.generateAccessToken(userId);
        String refreshToken = jwtUtil.generateRefreshToken(userId);

        // 3. 存储 Refresh Token 白名单
        Claims refreshClaims = jwtUtil.parseToken(refreshToken);
        tokenRedisService.saveRefreshToken(
                refreshClaims.getId(),
                userId,
                jwtUtil.getRemainingTime(refreshToken)
        );

        // 4. 返回 JSON，格式与 /api/auth/login 一致
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write("""
            {"code":200,"message":"GitHub登录成功","data":{"accessToken":"%s","refreshToken":"%s","tokenType":"Bearer","expiresIn":%d}}
            """.formatted(accessToken, refreshToken, jwtUtil.getAccessExpirationSeconds()));
    }
}
```

**作用：** GitHub 登录成功后，走现有的 JWT 签发流程，返回和用户名密码登录一样的 JSON 格式。前端拿到 token 后，后续请求完全走你已有的认证链路。



## 新增 `security/OAuth2AuthenticationFailureHandler.java`
```java
package com.example.jwt.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.authentication.AuthenticationFailureHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * OAuth2 登录失败处理器
 */
@Slf4j
@Component
public class OAuth2AuthenticationFailureHandler implements AuthenticationFailureHandler {

    @Override
    public void onAuthenticationFailure(HttpServletRequest request,
                                        HttpServletResponse response,
                                        AuthenticationException exception) throws IOException {
        log.warn("GitHub 登录失败：{}", exception.getMessage());

        response.setContentType("application/json;charset=UTF-8");
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.getWriter().write(
                "{\"code\":401,\"message\":\"GitHub 登录失败\",\"data\":null}"
        );
    }
}
```

**作用：** GitHub 登录失败时返回统一 JSON，不重定向。



## 修改 `security/SecurityConfig.java`
```java
package com.example.jwt.security;

import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

/**
 * 前后端分离安全配置
 */
@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final CustomOAuth2UserService customOAuth2UserService;
    private final OAuth2AuthenticationSuccessHandler oAuth2AuthenticationSuccessHandler;
    private final OAuth2AuthenticationFailureHandler oAuth2AuthenticationFailureHandler;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(csrf -> csrf.disable())
                .formLogin(form -> form.disable())
                .httpBasic(basic -> basic.disable())
                .logout(logout -> logout.disable())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                // OAuth2 登录配置
                .oauth2Login(oauth2 -> oauth2
                        .userInfoEndpoint(userInfo -> userInfo
                                .userService(customOAuth2UserService))
                        .successHandler(oAuth2AuthenticationSuccessHandler)
                        .failureHandler(oAuth2AuthenticationFailureHandler)
                )

                .authorizeHttpRequests(auth -> auth
                        // 放行登录、刷新、OAuth2 相关路径
                        .requestMatchers(
                                "/api/auth/login",
                                "/api/auth/refresh",
                                "/oauth2/**",
                                "/login/oauth2/**"
                        ).permitAll()

                        // 管理员区域：需要 ROLE_ADMIN
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")

                        .anyRequest().authenticated())

                .exceptionHandling(ex -> ex.authenticationEntryPoint((req, res, e) -> {
                    res.setContentType("application/json;charset=UTF-8");
                    res.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                    res.getWriter().write("{\"code\":401,\"message\":\"未认证或 token 无效\",\"data\":null}");
                }).accessDeniedHandler((req, res, e) -> {
                    res.setContentType("application/json;charset=UTF-8");
                    res.setStatus(HttpServletResponse.SC_FORBIDDEN);
                    res.getWriter().write("{\"code\":403,\"message\":\"无权限访问\",\"data\":null}");
                }))

                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOriginPatterns(List.of("http://localhost:5173", "http://localhost:3000"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
```

**作用：**

+ 注入三个 OAuth2 相关 Bean。
+ 加 `.oauth2Login(...)` 配置，指定用户服务、成功/失败处理器。
+ 放行 `/oauth2/**` 和 `/login/oauth2/**`。
+ /oauth2/** 是发起 OAuth2 登录的入口，/login/oauth2/** 是 GitHub 回调地址；用户访问这两个路径时还没登录，不放行的话 OAuth2 流程直接被 401 拦死。

## 测试
**1. 浏览器访问：**

```text
http://localhost:8080/oauth2/authorization/github
```

**2. 跳转到 GitHub 授权页，点击 Authorize。**

**3. GitHub 回调后，后端返回 JSON：**

```json
{
  "code": 200,
  "message": "GitHub登录成功",
  "data": {
    "accessToken": "eyJhbGci...",
    "refreshToken": "eyJhbGci...",
    "tokenType": "Bearer",
    "expiresIn": 1800
  }
}
```

**4. 用返回的 accessToken 访问 **`/api/me`**：**

```text
curl http://localhost:8080/api/me -H "Authorization: Bearer &lt;accessToken&gt;"
```

**期望：** 返回 GitHub 用户的本地 `userId`、`username`（`gh_xxx`）和权限列表。

## 权限问题
**GitHub 自动注册的用户，默认没有任何角色和权限。**

`CustomOAuth2UserService` 里自动注册时，只插了 `user` 表，没插 `user_role`。所以 GitHub 登录的用户调 `/api/me` 会看到 `authorities: []`，调需要权限的接口会 403。

**如果想让新用户默认有 **`USER`** 角色，在自动注册后加一段代码，向数据库表中插入默认角色即可。**

**或者，登录成功后手动在数据库插入关系：**

```sql
-- 假设 GitHub 注册的用户 id 是 4
INSERT INTO user_role (user_id, role_id) VALUES (4, 2);
```



**GitHub OAuth2 只负责确认身份，登录成功后 **`OAuth2AuthenticationSuccessHandler`** 用你现有的 **`JwtUtil`** 签发自己的双 Token，后续请求完全走你已有的 JWT + Redis 认证链路。**
