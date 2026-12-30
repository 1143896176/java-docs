# D8 · 接入层 HAProxy、Nginx 与 HTTPS/WebSocket

> 返回总索引：[美年大健康 Docker Compose 知识网总览](/knowledge/) ｜ 交互式知识网与结构图门户：直接用浏览器打开 <a href="/knowledge-portal/index.html" target="_blank" rel="noopener" class="vp-raw">`index.html`</a>（完全离线可用）
>
> **本域关键词**：L4/L7、TLS/HTTP2、resolver 127.0.0.11、WebSocket、漏桶限流

## 本域导读

统一入口与流量治理。讲透 L4 TCP 与 L7 HTTP 代理分工、HAProxy 健康检查与超时参数、TLS 证书/HTTP2/强制跳转、Nginx 启动期 DNS 陷阱与 resolver+变量 upstream 解法、WebSocket 协议升级与超时、漏桶限流与安全响应头。

## 本域知识结构图（Mermaid Mindmap）

```mermaid
mindmap
  root((接入层 HAProxy、Nginx 与 HTTPS/WebSocket))
    L4 传输层代理（HAProxy TCP）与 L7 应用层代理（Nginx HTTP）的分工
    HAProxy 健康检查阈值、`inter/fall/rise` 防抖动与长连接超时参数
    TLS/HTTPS 配置、证书链、HTTP/2 新指令与 HTTP 强制跳转
    Nginx 启动期 DNS 解析崩溃陷阱与 `resolver 127.0.0.11` + 变量 `proxy_pass` 解法
    WebSocket 反向代理：`Upgrade` 头、`map` 映射与长连接超时
    Nginx 限流（漏桶 `limit_req`）、限连（`limit_conn`）与真实 IP 透传链
```

## 本域知识节点目录

- [`基础` · L4 传输层代理（HAProxy TCP）与 L7 应用层代理（Nginx HTTP）的分工](#l4-vs-l7-proxy) —— MySQL 客户端与 Proxy 之间跑的是私有 TCP 二进制协议，HAProxy 在 L4 转发 TCP 流即可做负载均衡；HTTP/HTTPS 请求需要看 URL 路径、Header、限流，必须由 L7 的 Nginx 处理。
- [`进阶` · HAProxy 健康检查阈值、`inter/fall/rise` 防抖动与长连接超时参数](#haproxy-health-balance) —— `inter 3s fall 2 rise 2` 表示每 3 秒探测一次、连续失败 2 次摘除、连续成功 2 次恢复，防止一次网络毛刺导致后端来回上下线；TCP 探测存在“端口通但服务卡死”的盲区。
- [`基础` · TLS/HTTPS 配置、证书链、HTTP/2 新指令与 HTTP 强制跳转](#nginx-https-hsts) —— 80 端口保留健康检查外全部 301 跳转 HTTPS；443 使用 `http2 on`（Nginx 1.25.1+ 推荐新指令）、TLSv1.2/1.3 协议、安全响应头与会话缓存。
- [`实战` · Nginx 启动期 DNS 解析崩溃陷阱与 `resolver 127.0.0.11` + 变量 `proxy_pass` 解法](#nginx-dynamic-dns) —— Nginx 若在 upstream 块写死域名会在启动时一次性解析，解析失败直接启动失败；用 set 变量拼接 proxy_pass 并配置 resolver，可强制运行期动态解析，后端未启动也能先拉起网关。
- [`进阶` · WebSocket 反向代理：`Upgrade` 头、`map` 映射与长连接超时](#nginx-websocket) —— WebSocket 通过 HTTP 101 协议升级建立全双工长连接，Nginx 需转发 Upgrade 与 Connection 头并调大空闲超时；`map` 确保普通 HTTP 请求不携带错误的 Upgrade 头。
- [`进阶` · Nginx 限流（漏桶 `limit_req`）、限连（`limit_conn`）与真实 IP 透传链](#nginx-ratelimit-headers) —— `limit_req_zone` 用漏桶算法以 rate=30r/s 平滑处理请求并允许 burst=60 突发队列，保护套餐/下单接口不被脚本刷爆；`limit_conn` 限制单 IP 并发连接数。

---

<a id="l4-vs-l7-proxy"></a>

## L4 传输层代理（HAProxy TCP）与 L7 应用层代理（Nginx HTTP）的分工

- **难度层级**：`基础`　**标签**：`四层负载均衡`、`七层负载均衡`、`MySQL协议`、`HTTP`
- **本方案落地位置**：`deploy/haproxy/haproxy.cfg, deploy/nginx/conf.d/meinian.conf`

**一句话定义**：MySQL 客户端与 Proxy 之间跑的是私有 TCP 二进制协议，HAProxy 在 L4 转发 TCP 流即可做负载均衡；HTTP/HTTPS 请求需要看 URL 路径、Header、限流，必须由 L7 的 Nginx 处理。

### 1. 核心原理与机制详解

按 OSI 网络模型划分代理层级：
- **L4 负载均衡（Transport Layer / 传输层）**：代理只关心 TCP/UDP 连接的 **IP 地址和端口号**。当客户端发起 TCP SYN 握手后，负载均衡器与后端某台服务器也建立一条 TCP 连接，然后把两组字节流（双向数据包）透明地转发搬运（类似一根电话接线总机）。它**看不懂也看不懂不关心里面传的是什么业务内容**。
  - 优点：性能极高（无业务协议解析开销、直接在内核/零拷贝层面搬字节流）、延迟极低、对长连接（如 MySQL 持续几十分钟的连接）天然友好、不侵入 SSL 加密流量（透传加密数据包）。
  - 缺点：不能根据请求内容做路由（例如不能按 URL 把 `/api` 分给服务 A、`/img` 分给服务 B）、不能做 HTTP Cookie 会话保持。
- **L7 负载均衡（Application Layer / 应用层）**：代理自己**终止（Terminate）客户端的 TCP 连接和 HTTP 协议栈**，读懂 HTTP 报文里的方法（GET/POST）、URL、Header（Cookie、Authorization）、Body 内容，然后再**以客户端的身份重新向后端发起一条新的 TCP/HTTP 连接**把请求转发过去。
  - 优点：可以按域名（`server_name`）和路径（`location /api/`、`location /ws/`）精细分流、做 SSL 证书卸载（HTTPS 解密后再内网 HTTP 转发）、HTTP 限流、添加安全响应头、gzip 压缩、静态文件缓存、重写 URL 等丰富功能。
  - 缺点：需要完整处理应用层协议与状态机，CPU/内存开销比纯 L4 略高，且处理的是客户端连接断开后的新建后端连接。

**为什么数据库代理层选 HAProxy L4，对外 Web 入口选 Nginx L7？**
- Spring Boot 的 HikariCP 连接池与 ShardingSphere-Proxy 之间说的是 **MySQL 客户端/服务端协议**——握手握手包、认证包、COM_QUERY 包全是自定义二进制帧，根本不是 HTTP！Nginx 普通的 `http {}` 模块处理不了 MySQL 协议（要用 Nginx 的 `stream {}` 模块，而 `nginx:alpine` 默认是否带 stream 模块存在版本差异，没必要冒险）。HAProxy 在 `mode tcp` 下把 3307 端口的连接按轮询分发给 `sharding-proxy-1:3307` 和 `sharding-proxy-2:3307` 即可。
- 外部患者 H5 页面、微信小程序 API 请求、医生 Web 管理端全都是 HTTPS 请求，需要 `/ws/` WebSocket 升级、SSL 证书配置、限流和路由——交给专业 HTTP 服务器 Nginx 处理最合适。

**为什么架构里同时有两个负载均衡器而不合并？**
流量链路是：
`公网用户浏览器 ──HTTPS──> Nginx(:443, L7) ──HTTP──> Spring Boot app(:8080)`
`Spring Boot app(HikariCP) ──MySQL TCP──> HAProxy(:3307, L4) ──TCP──> ShardingSphere-Proxy-1/2(:3307) ──> MySQL`
入口域名 IP 收敛、证书统一、HTTP 安全归 **Nginx**；数据库连接入口双 Proxy 实例高可用归 **HAProxy**（这样任何一个 `sharding-proxy` 容器重启升级，HikariCP 连接的 `haproxy-proxy:3307` 入口不变，已断开的连接会自动重连到另一台存活的 Proxy 上，业务无感）。生产多机环境还能在 HAProxy 前面再加一层 Keepalived VIP 实现 HAProxy 本身不宕机。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/haproxy/haproxy.cfg`：`defaults` 块设 `mode tcp`，前端 `fe_ssproxy` 绑 `*:3307`，后端 `be_ssproxy` 轮询 `sharding-proxy-1` 和 `sharding-proxy-2`（注意 HAProxy 同时开放了一个 HTTP 端口 8404 用于 Prometheus 指标采集和健康状态返回——说明 HAProxy 本身支持 TCP 与 HTTP 混合模式，按 frontend 分别指定 `mode` 即可）。
- `docker-compose.yml:521`：HAProxy 把 3307 映射到宿主机 `${BIND_IP:-127.0.0.1}:${PROXY_PORT:-3320}`（默认本机 3320，方便开发者在宿主机用 Navicat/DBeaver 连接 Proxy 执行 SQL 调试，而不暴露到公网）。
- `deploy/nginx/conf.d/meinian.conf`：监听 80（301 跳 HTTPS）和 443 SSL（`location /` 反代 `app:8080`），完全不碰数据库端口。

### 3. 常见误区、故障陷阱与排障要点

- **用 Nginx HTTP upstream 去反代 MySQL 3306**：新手有时尝试写 `proxy_pass http://mysql:3306`，Nginx 会向 MySQL 发 `GET / HTTP/1.1`，MySQL 收到乱码握手包直接断开并在 error log 记录 `Aborted connection`——协议不匹配，L7 不能转非 HTTP 的二进制私有协议（除非是 Nginx `stream` 块）。

### 4. 知识扩展与进阶演进

- **云厂商 SLB（负载均衡）产品映射**：阿里云/腾讯云的 SLB（CLB）实例购买后让你选“TCP 监听”或“HTTPS 监听”——选 TCP 监听就是 L4（后端直接看到客户端真实源 IP，无需 X-Forwarded-For），选 HTTPS 监听就是 L7（SSL 在 SLB 卸载，后端收到 HTTP 需靠 `X-Forwarded-For` 获取真实 IP）。本方案 Nginx 里配置的 `X-Real-IP` 和 `X-Forwarded-For` 正是在为后端还原真实客户端 IP 做准备。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [ShardingSphere-Proxy 与 ShardingSphere-JDBC 架构选型对比](./03-shardingsphere-proxy.md#ss-proxy-vs-jdbc)
- [HAProxy 健康检查阈值、`inter/fall/rise` 防抖动与长连接超时参数](#haproxy-health-balance)
- [TLS/HTTPS 配置、证书链、HTTP/2 新指令与 HTTP 强制跳转](#nginx-https-hsts)
- [Bridge 网络分段、`internal: true` 隔离与静态子网规划](./01-docker-compose-engineering.md#compose-networks)
- **反向延伸（其他知识域中被引用于此）**：
  - [Bridge 网络分段、`internal: true` 隔离与静态子网规划](./01-docker-compose-engineering.md#compose-networks)
  - [ShardingSphere-Proxy 与 ShardingSphere-JDBC 架构选型对比](./03-shardingsphere-proxy.md#ss-proxy-vs-jdbc)

<a id="haproxy-health-balance"></a>

## HAProxy 健康检查阈值、`inter/fall/rise` 防抖动与长连接超时参数

- **难度层级**：`进阶`　**标签**：`HAProxy`、`健康检查`、`防抖动`、`timeout`
- **本方案落地位置**：`deploy/haproxy/haproxy.cfg`

**一句话定义**：`inter 3s fall 2 rise 2` 表示每 3 秒探测一次、连续失败 2 次摘除、连续成功 2 次恢复，防止一次网络毛刺导致后端来回上下线；TCP 探测存在“端口通但服务卡死”的盲区。

### 1. 核心原理与机制详解

读 `deploy/haproxy/haproxy.cfg` 里的核心配置块：

```txt
backend be_ssproxy
    balance roundrobin
    option tcp-check
    default-server inter 3s fall 2 rise 2 on-marked-down check-inter 2s
    server proxy1 sharding-proxy-1:3307 check weight 1
    server proxy2 sharding-proxy-2:3307 check weight 1
```

**1. 均衡与重试机制**：
- `balance roundrobin`：轮询把新建 TCP 连接依次分配给 proxy1 和 proxy2（连接级均衡，**不是请求级**——一旦某条 MySQL 长连接建立到了 proxy1，这条连接后续所有的 SQL 查询都固定发往 proxy1，直到这条 TCP 连接断开！这一点与 HTTP 短连接负载均衡很不一样：HTTP 每条请求都可能换后端，而 MySQL 事务连接在连接存续期间绑定同一个后端 Proxy）。
  - *推论*：因为 `app` 的 HikariCP 池可能只建立了 10 条长连接，轮询分配后理论上 5 条连 proxy1、5 条连 proxy2。如果 proxy1 重启，这 5 条连接全部断开报错，HikariCP 会立刻补建 5 条新连接，HAProxy 把它们轮询到健康的 proxy2——**故障恢复只取决于 HikariCP 重建连接的速度（毫秒到秒级），不需要重启 `app`**。
- `retries 3` 与 `option redispatch`（在 defaults 里）：当一次 TCP 连接尝试连接某台后端服务器失败（在连接尚未发出的 TCP SYN 阶段失败）时，HAProxy 会重试 3 次，并通过 `redispatch` **把请求重新分发（换一台后端服务器）**，而不是死磕坏掉那台。这能消除用户偶发碰到一台重启中 Proxy 导致连接拒绝的 502/连接错误。

**2. 健康检查三参数 `inter / fall / rise`（防抖动核心）**：
- `inter 3s`：正常状态下每 3 秒对后端 3307 端口发起一次 TCP 健康检查。
- `fall 2`：连续 **2 次**检查失败才判定该服务器 DOWN（需 3~6 秒）——偶发一次丢包不会立刻把后端摘掉，避免路由池抖动。
- `rise 2`：后端恢复后必须连续 **2 次**检查成功才重新标记为 UP 并接收流量——避免后端刚启动一半（JVM 还没完全初始化好）就被放回流量池打挂。
- `on-marked-down check-inter 2s`：当服务器被标记为 DOWN 后，探测间隔缩短为 2 秒（快速感知故障恢复）。
- 若应用想要更可靠的调度，还可加 `on-marked-up` 平滑加权（慢启动），防止冷启动连接池还没预热完成就瞬间涌入全量流量。

**3. TCP 探活的局限性（与本方案 Proxy 探活相互印证）**：
`option tcp-check` 默认只建立 TCP 连接（三次握手成功即算健康，随后 HAProxy 关闭检查连接）。
- 如果 `sharding-proxy` 进程还活着、Netty 监听 socket 还在接受连接，但 Proxy 内部路由规则错乱或后端存储单元全部连不上——TCP 探测照样显示 UP，HAProxy 依然把数据库连接分发给它。
- 高阶做法：HAProxy 支持 `option mysql-check user <用户>`——发送真正的 MySQL 握手/认证查询包检查 Proxy 是否真能完成数据库协议握手，语义级探活更准。本方案 `docker-compose.yml:243` 里 Proxy 自己的 Docker healthcheck 也是 `</dev/tcp/127.0.0.1/3307`（TCP 端口级），互补控制 Plane 的健康由 `ha-controller` 保障。

**4. 超时参数与连接池匹配**：
- `timeout connect 3s`：连后端 3 秒超时（内网正常 <1ms，3 秒已很宽容）。
- `timeout queue 15s`：后端连接数打满时在队列中最多排队等待 15 秒。
- `timeout client 3600s` / `timeout server 3600s`：**1 小时**无数据传输后关闭空闲连接——对数据库长连接非常关键！如果设为默认常见的 60 秒，HikariCP 空闲连接只要 1 分钟不用就被 HAProxy 悄悄掐断，下次业务来借连接就会拿到断掉的 socket 报错。本方案设 3600 秒远大于应用连接池的回收时间，且大于 Proxy 的 `proxy-frontend-connection-idle-timeout: 1800`（30 分钟），保证由 Proxy 主动先关连接，HAProxy 不做“半路杀手”。

**5. 内建 Prometheus 指标暴露（零额外 Exporter）**：
HAProxy 自带了 Prometheus Exporter 功能（`haproxy.cfg` 底部的 `fe_metrics` 前端）：
```
acl is_metrics path /metrics
http-request use-service prometheus-exporter if is_metrics
http-request return status 200 content-type text/plain string "ok
" if { path /healthz }
```
访问 `http://haproxy-proxy:8404/metrics` 直接返回标准 Prometheus 格式指标（后端 UP/DOWN 状态、当前活跃连接数 `actconn`、连接队列、每秒新建会话速率等），无需再部署一个独立的 `haproxy_exporter` 容器，省钱省力又少维护一个组件！

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/haproxy/haproxy.cfg` 全文配置简洁严谨；`stats socket /tmp/haproxy-admin.sock mode 660 level admin` 还暴露了 Unix 域套接字管理接口，运维可通过 `echo "show servers state be_ssproxy" | socat stdio /tmp/haproxy-admin.sock` 实时查看后端状态（高级运维技巧，不依赖端口暴露）。

### 3. 常见误区、故障陷阱与排障要点

- **TCP 探活导致大量半开连接**：频繁每 3 秒建立 TCP 再立刻关闭，后端 Proxy 日志里可能出现大量的连接打开即关闭记录（若开 debug 日志）。HAProxy 会用 option httpchk 或 keepalive 复用检查减少开销，生产对 MySQL 协议一般接受每 3 秒一次短 TCP 检查（对系统负载微乎其微）。
- 健康检查 `inter` 过长（如默认 5s 且 fall 3）会导致故障发现延迟 15 秒以上，期间约一半新连接都连到挂掉的 Proxy 失败——本方案把 inter 缩到 3s、fall 设为 2，把最坏摘除时间压缩到约 5 秒左右。

### 4. 知识扩展与进阶演进

- **ProxySQL 对比**：如果只需要 Proxy 高可用负载均衡，ProxySQL 还内置了针对 MySQL 的精细 query rule 与镜像流量回放（traffic mirroring，把生产真实 SQL 影子流量发给新版本数据库做压测验证），HAProxy 胜在极致稳定、通用 TCP 负载与极低资源占用。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [L4 传输层代理（HAProxy TCP）与 L7 应用层代理（Nginx HTTP）的分工](#l4-vs-l7-proxy)
- [Proxy 后端连接池隔离、`initializationFailTimeout: -1` 与 `-f` 强制启动容错](./03-shardingsphere-proxy.md#ss-pool-failfast)
- [Prometheus Pull 抓取模型、Exposition 文本格式与 Gauge/Counter 语义](./09-observability-sre.md#prometheus-pull-model)
- [depends_on 三种就绪条件与一次性初始化容器模式](./01-docker-compose-engineering.md#compose-depends-on)
- **反向延伸（其他知识域中被引用于此）**：
  - [ShardingSphere-Proxy 与 ShardingSphere-JDBC 架构选型对比](./03-shardingsphere-proxy.md#ss-proxy-vs-jdbc)

<a id="nginx-https-hsts"></a>

## TLS/HTTPS 配置、证书链、HTTP/2 新指令与 HTTP 强制跳转

- **难度层级**：`基础`　**标签**：`HTTPS`、`TLS1.3`、`http2 on`、`自签证书`
- **本方案落地位置**：`deploy/nginx/conf.d/meinian.conf:1-37, deploy/scripts/init-secrets.sh`

**一句话定义**：80 端口保留健康检查外全部 301 跳转 HTTPS；443 使用 `http2 on`（Nginx 1.25.1+ 推荐新指令）、TLSv1.2/1.3 协议、安全响应头与会话缓存。

### 1. 核心原理与机制详解

**1. 为什么医疗系统必须全站 HTTPS（PRD 4.3）**
体检报告包含姓名、年龄、身份证号、既往病史、化验异常指标——属于《个人信息保护法》和《数据安全法》定义的敏感个人信息。明文 HTTP 在 Wi-Fi 或链路上任何节点都能被直接抓包阅读甚至篡改，全站强制 TLS 加密是底线。TLS 同时提供：**机密性（对称加密数据）+ 完整性（MAC/AEAD 防篡改）+ 身份认证（X.509 证书证明你连的是真服务器而不是钓鱼中间人）**。

**2. TLS 证书与握手要点（简化版）**
- 对称加密（AES-256-GCM 等）速度快但双方要先有同一个密钥；非对称加密（RSA / ECDSA 公钥私钥）慢但方便交换密钥。TLS 握手用非对称加密安全地协商出一个随机会话对称密钥，之后大量数据传输全用高速对称加密。
- **证书（`tls.crt`）与私钥（`tls.key`）配对**：证书是 CA（证书颁发机构）用 CA 私钥对“你的公钥 + 域名 + 有效期”签名的数字文件。浏览器内置了全球根 CA 列表，收到服务器证书后验证签名是否可信、域名是否匹配、是否过期。
- 本方案开发环境用 `deploy/scripts/init-secrets.sh` 里的 `openssl req -x509 -newkey rsa:2048 ... -addext subjectAltName=...` 生成**自签名证书（Self-Signed Certificate）**：没有受信任 CA 签名，所以浏览器会提示“您的连接不是私密连接 / NET::ERR_CERT_AUTHORITY_INVALID”，测试时手动点击“继续前往”即可；生产环境只需把 `./secrets/certs/` 下的 `tls.crt` 和 `tls.key` 换成云厂商免费申请的 Let’s Encrypt / TrustAsia 正式证书（`tls.crt` 需包含服务器证书 + 中间证书完整链），**无需改 Nginx 配置，重启 Nginx 容器生效**（注意如果私钥文件名变了，目录里保持叫 `tls.key` 最省事）。
- `tls.key` 权限保护：本方案挂载整个 `./secrets/certs:/etc/nginx/ssl:ro` 只读进容器，私钥不会被写入镜像或打印到日志。

**3. 协议与加密套件配置精读**：
```
listen 443 ssl;
http2 on;
ssl_protocols TLSv1.2 TLSv1.3;
ssl_ciphers HIGH:!aNULL:!MD5;
ssl_prefer_server_ciphers off;
ssl_session_cache shared:SSL:10m;
ssl_session_timeout 10m;
```
- **`http2 on;`（Nginx 1.25.1+ 新语法）**：在 Nginx 1.25.1 之前，开启 HTTP/2 的写法是 `listen 443 ssl http2;`——但这种写法从 Nginx **1.25.1 起被官方废弃（deprecated）**，会在 error log 刷 `the "listen ... http2" directive is deprecated, use the "http2" directive instead` 警告。本方案镜像用 `nginx:1.27-alpine`（新版本），正确使用了独立的 `http2 on;` 指令！
  - HTTP/2 优势：多路复用（在一个 TCP 连接上并发跑多个 HTTP 请求流而不互相阻塞队头，页面首屏体检套餐列表 + 图片并行加载快得多）、二进制分帧、头部压缩（HPACK）、支持 Server Push（现代用 Preload 替代）。
- `ssl_protocols TLSv1.2 TLSv1.3;`：禁用老旧不安全的 SSLv2、SSLv3、TLSv1.0、TLSv1.1（TLS 1.0/1.1 已于 2021 年被各大浏览器和 RFC 8996 正式废弃）。TLS 1.3 握手只需 1-RTT（比 TLS 1.2 的 2-RTT 更快建立连接）且加密算法前向安全性更强。
- `ssl_ciphers HIGH:!aNULL:!MD5;`：只允许高强度加密套件，显式排除无认证的 `aNULL` 和已知碰撞风险的 MD5 套件。`ssl_prefer_server_ciphers off` 在 TLS 1.3 下服务器端不再强制指定优先顺序（现代客户端均支持强套件，交由客户端偏好选择性能最佳的 AES-GCM 或 ChaCha20-Poly1305 移动端更省电）。
- `ssl_session_cache shared:SSL:10m`：多个 Nginx worker 进程共享 10MB 的 SSL 会话缓存，开启会话复用减少重复 TLS 握手开销。
- HTTP 80 端口的处理很讲究：不是把所有请求一刀切全跳 HTTPS，而是专门留了 `location = /healthz { return 200 "ok\n"; }`（精确匹配 `/healthz`）供 Docker 容器内 healthcheck `wget -q -O /dev/null http://127.0.0.1/healthz` 走本机 HTTP 探活（避免自签证书导致 `wget` 报证书不信任而探活失败！），其余 `location /` 一律 `return 301 https://$host$request_uri;` 永久重定向到 HTTPS。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/nginx/conf.d/meinian.conf`（1-33 行）与 `deploy/nginx/nginx.conf`（`server_tokens off;` 隐藏 Nginx 具体版本号减少攻击者针对性匹配漏洞库）。
- 安全响应头：
  - `X-Content-Type-Options nosniff`：禁止浏览器擅自把 MIME 类型为纯文本的文件猜测当 HTML 执行（防 MIME Sniffing XSS）；
  - `X-Frame-Options SAMEORIGIN`：防点击劫持（Clickjacking，防止恶意网站把你的体检登录页嵌在透明 iframe 里诱导用户点击）；
  - `Referrer-Policy strict-origin-when-cross-origin`：跨域跳转时 Referer 只带源域名不带完整 URL 路径（防 URL 参数里的敏感 token/身份证号泄露给第三方统计站）。
  - 进阶可补 `Strict-Transport-Security: max-age=31536000`（HSTS，强制浏览器后续访问不再尝试 HTTP）和 `Content-Security-Policy`（更严格防 XSS，但需按前端资源实际域名精细调试，配太死会导致小程序或内联脚本报错）。

### 3. 常见误区、故障陷阱与排障要点

- **改自签证书 SAN 列表**：用浏览器或小程序开发工具测试 IP 地址（如 `https://192.168.1.100`）时，即使点忽略证书警告，微信小程序在真机调试或非忽略模式下会校验证书 SAN（Subject Alternative Name）是否包含该 IP。本方案 `init-secrets.sh` 生成证书时带了 `subjectAltName=DNS:localhost,IP:127.0.0.1`（若服务器局域网 IP 变更需要重新生成证书加对应 SAN），测试阶段微信开发者工具勾选“不校验合法域名”最方便。

### 4. 知识扩展与进阶演进

- **证书自动化续期（ACME 协议）**：生产 HTTPS 公网服务推荐用 Caddy 或 Nginx + `acme.sh` / Certbot 自动申请并续期 Let's Encrypt 证书（90 天有效期，自动化脚本每 60 天自动续签并 reload Nginx），避免证书过期半夜被用户投诉打不开。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Nginx 限流（漏桶 `limit_req`）、限连（`limit_conn`）与真实 IP 透传链](#nginx-ratelimit-headers)
- [Nginx 启动期 DNS 解析崩溃陷阱与 `resolver 127.0.0.11` + 变量 `proxy_pass` 解法](#nginx-dynamic-dns)
- [AWS SigV4 签名 `Host` 头陷阱：内外网双 Endpoint 配置（`MEINIAN_MINIO_ENDPOINT` vs `PUBLIC_ENDPOINT`）](./07-minio-ec-storage.md#minio-sigv4-host-pitfall)
- [纵深防御（Defense in Depth）：从网络、进程、账号到日志的多层安全体系](./10-security-compliance-business.md#security-defense-depth)
- **反向延伸（其他知识域中被引用于此）**：
  - [AWS SigV4 签名 `Host` 头陷阱：内外网双 Endpoint 配置（`MEINIAN_MINIO_ENDPOINT` vs `PUBLIC_ENDPOINT`）](./07-minio-ec-storage.md#minio-sigv4-host-pitfall)

<a id="nginx-dynamic-dns"></a>

## Nginx 启动期 DNS 解析崩溃陷阱与 `resolver 127.0.0.11` + 变量 `proxy_pass` 解法

- **难度层级**：`实战`　**标签**：`Nginx`、`resolver`、`proxy_pass变量`、`容器DNS`
- **本方案落地位置**：`deploy/nginx/conf.d/meinian.conf:38-56, docker-compose.yml:779-784`

**一句话定义**：Nginx 若在 upstream 块写死域名会在启动时一次性解析，解析失败直接启动失败；用 set 变量拼接 proxy_pass 并配置 resolver，可强制运行期动态解析，后端未启动也能先拉起网关。

### 1. 核心原理与机制详解

这是 Docker 环境下 Nginx 反向代理最让人崩溃的一个经典现象：
- 现象：你写好 `proxy_pass http://app:8080;`，执行 `docker compose up -d` 启动 Nginx，结果 Nginx 容器**疯狂重启（Restarting）**，`docker logs nginx` 看到一行致命错误：
  `nginx: [emerg] host not found in upstream "app" in /etc/nginx/conf.d/default.conf:xx`
- 原因：**Nginx 在启动读取配置阶段（配置解析器阶段）就会解析 `upstream` 指令和字面量 `proxy_pass` 中域名的 IP 地址**。如果此刻 `app` 容器还没启动（本方案 `app` 在 `app` Profile 里，日常部署时**根本就没启动 `app`**！），Docker 内嵌 DNS（127.0.0.11）查不到 `app` 这个名字，Nginx 配置检查器认为域名非法/不可解析，直接抛出 `[emerg]` 严重错误**拒绝启动退出**！
  - 这就导致一个荒谬的结果：**后端应用还没好，负责返回健康检查页和静态维护页的网关 Nginx 反而先罢工了**；或者运维想先启动网关看静态页面都做不到。
  - 即使 `app` 已经存在所以 Nginx 勉强启动了，之后 `app` 容器重建 IP 地址从 `172.31.2.5` 变成了 `172.31.2.9`，如果 `proxy_pass` 写的是字面量 `http://app:8080`（没有动态变量），Nginx 会**永远把请求发给内存里缓存的旧 IP `172.31.2.5`**，导致 `502 Bad Gateway`（直到重启 Nginx 才恢复）！

**根因原理与解法**：
Nginx 区分两种 `proxy_pass` 解析模式：
1. **字面量（域名直接写在 proxy_pass 或 upstream 块里）**：配置加载（`nginx -t` / 启动）时同步解析并固化到 upstream 地址列表中。
2. **含变量的 `proxy_pass`**：当 `proxy_pass` 的字符串里包含任何 **Nginx 变量（如 `$app_upstream`）** 时，Nginx 意识到目标地址是运行期动态的，无法在启动时静态确定，于是**改为在每次请求处理时（运行期）通过 `resolver` 指定的 DNS 服务器去解析变量里的域名**，并遵循 `resolver` 的 `valid` 缓存有效期！

所以解法分两步缺一不可：
1. 定义 DNS 解析器：
   `resolver 127.0.0.11 ipv6=off valid=5s;`
   - `127.0.0.11` 就是容器内嵌 DNS 的固定地址（前面网络域讲过）；
   - `ipv6=off`：关掉 IPv6 AAAA 记录查询（很多纯 IPv4 容器网络没有配 IPv6 路由，如果同时查 AAAA 记录超时或失败，会导致解析变慢或偶发报错，关掉后只查 A 记录更稳更快）；
   - `valid=5s`：DNS 解析结果**只缓存 5 秒**（默认会遵循 DNS 记录 TTL，Docker 内嵌 DNS 的 TTL 通常是 600 秒 = 10 分钟！如果不用 `valid` 覆盖 TTL，后端 `app` 容器重启换 IP 后，Nginx 还会拿着旧 IP 缓存 10 分钟！`valid=5s` 把故障切换感知时间压缩到 5 秒内，是关键细节！）。
2. 用 `set` 把后端地址赋给变量，再用于 `proxy_pass`：
   ```
   set $app_upstream app:8080;
   proxy_pass http://$app_upstream$request_uri;
   ```
   - 拼接 `$request_uri` 的原因：`proxy_pass` 一旦写成了带变量的形式且**末尾带有 URI 部分（或完整变量形式）**，Nginx 在拼接转发给后端的请求路径时有特殊规则。显式写 `$request_uri`（原始未经解码修改的请求路径，如 `/api/package/list?page=1`）能保证浏览器请求什么路径+查询参数，原封不动地转发给后端 Spring Boot，不会出现路径丢失或参数被吞掉的问题！

**用本方案验证规则**：
日常启动默认 profile（不带 `--profile app`），后端 `app` 容器根本不存在。如果没有 `resolver` + 变量 upstream 这套写法，`docker compose up -d` 里的 `nginx` 会因为解析不到 `app` 而启动失败，`depends_on` 或日常网关自检全部报错。而本方案 Nginx 在只有中间件启动时**依然 `healthy` 健康运行**（`http://127.0.0.1/healthz` 返回 200），访问其他路径暂时返回 502（提示后端未上线），等后续启用 `--profile app` 后端容器一起，`5` 秒内 Nginx 解析到 `app` 的 IP 自动恢复转发，全程不需要碰 Nginx 一下——这就是这套写法强大的工程价值。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/nginx/conf.d/meinian.conf:39-42`：
  `resolver 127.0.0.11 ipv6=off valid=5s;`
- 第 45-46 行与 60-61 行：
  `set $app_upstream app:8080;` / `proxy_pass http://$app_upstream$request_uri;` 和 `set $ws_upstream app:8080;` / `proxy_pass http://$ws_upstream$request_uri;`
- `docker-compose.yml:780`：Nginx healthcheck 用 `wget -q -O /dev/null http://127.0.0.1/healthz || exit 1`（80 端口精确匹配 `/healthz` 返回 200，不依赖后端 `app` 是否在线——所以即使后端没启动，Nginx 自身也是 `healthy`，不会阻塞或报 unhealthy）。

### 3. 常见误区、故障陷阱与排障要点

- **如果用 `upstream` 块（如 `upstream backend { server app:8080 resolve; }`）**：开源版 Nginx 的 `upstream` 不支持 `resolve` 参数（`resolve` 是 **Nginx Plus 商业版**独有功能！开源版在 upstream server 后加 `resolve` 会报错 `invalid parameter "resolve"`）。开源版在 Docker 里做动态 DNS 唯一标准姿势就是 `resolver` + 变量 `proxy_pass`。
- **变量 `proxy_pass` 时丢失请求 Body 或 Content-Type**：通常是因为没有加 `proxy_set_header` 或写错了 `proxy_pass` 路径拼接。本方案显式配了 `proxy_http_version 1.1`、`proxy_set_header Connection ""`（启用后端 HTTP 1.1 keepalive 长连接复用，比默认 1.0 每次请求新建连接性能高得多）、`Host $host`、`X-Real-IP`、`X-Forwarded-For`、`X-Forwarded-Proto`，保持了完整的代理头链。

### 4. 知识扩展与进阶演进

- **`$request_uri` vs `$uri` 的区别（进阶必懂）**：
  - `$request_uri`：原始完整请求 URI（包含 GET 参数如 `/api/list?a=1&b=%20` 原样未解码字符串）；
  - `$uri`：经过 Nginx 内部 URL 解码、合并连续斜杠、`location` rewrite 规则处理之后的规范化路径（**不包含 query string `?` 后面的参数！**）。
  如果你在 `location /` 里写 `proxy_pass http://$up$uri;`，你会发现**传给后端的 GET 参数全部消失了**（因为漏拼了 `$args`）！所以本方案统一用 `$request_uri` 或直接拼 `$uri?$args` 更安全，这也是容器 Nginx 最常见的“参数莫名丢失”事故根因。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Docker 内嵌 DNS `127.0.0.11` 与数据库主机名解析链](./01-docker-compose-engineering.md#compose-dns-resolver)
- [Profiles 按需启停与依赖隔离约束](./01-docker-compose-engineering.md#compose-profiles)
- [TLS/HTTPS 配置、证书链、HTTP/2 新指令与 HTTP 强制跳转](#nginx-https-hsts)
- [Nginx 限流（漏桶 `limit_req`）、限连（`limit_conn`）与真实 IP 透传链](#nginx-ratelimit-headers)
- **反向延伸（其他知识域中被引用于此）**：
  - [Docker 内嵌 DNS `127.0.0.11` 与数据库主机名解析链](./01-docker-compose-engineering.md#compose-dns-resolver)

<a id="nginx-websocket"></a>

## WebSocket 反向代理：`Upgrade` 头、`map` 映射与长连接超时

- **难度层级**：`进阶`　**标签**：`WebSocket`、`Upgrade`、`Connection Upgrade`、`读卡器/IM`
- **本方案落地位置**：`deploy/nginx/conf.d/meinian.conf:58-70, deploy/nginx/nginx.conf`

**一句话定义**：WebSocket 通过 HTTP 101 协议升级建立全双工长连接，Nginx 需转发 Upgrade 与 Connection 头并调大空闲超时；`map` 确保普通 HTTP 请求不携带错误的 Upgrade 头。

### 1. 核心原理与机制详解

美年 TECH-DESIGN 中明确包含两个 WebSocket 场景（对应 `meinian.conf` 注释）：
1. **`/ws/reader` 身份证读卡器通道**：体检中心前台部署身份证读卡器硬件，读卡器采集身份证信息通过长连接实时推送给体检登记 Web 页面（或者本地读卡器桥接服务推送刷卡事件给浏览器）；
2. **`/ws/im` 医患/报告解读 IM 通道**：体检用户、医生或健康管理师在报告解读界面实时收发消息（结合腾讯云 IM 后端长连接推送）。

**HTTP 协议如何升级成 WebSocket（101 Switching Protocols）**：
WebSocket 并不是另起炉灶的新底层协议，它复用 TCP 端口（80/443，WSS 就是 TLS 加密的 WebSocket），它的握手起步于一个标准的 HTTP GET 请求，但带有特殊请求头：
```
GET /ws/im HTTP/1.1
Host: example.com
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==
Sec-WebSocket-Version: 13
```
服务端（Spring Boot WebSocket 端点）收到后返回：
```
HTTP/1.1 101 Switching Protocols
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=
```
之后这条 TCP 连接就**不再是 HTTP 一问一答模式**，而变成全双工双向数据帧自由互推通道（服务端不用等用户先发请求就能主动推消息）。

**Nginx 反向代理 WebSocket 的三个核心坑与解法**：
1. **默认剥离或忽略 `Upgrade` 与 `Connection` 头**：Nginx 默认转发 HTTP 1.0 请求且不透传逐跳头（Hop-by-hop Headers，RFC 2616 规定 `Connection` 等属于逐跳头，默认代理不转发）——如果不显式指定 `proxy_http_version 1.1` 和转发 `Upgrade`/`Connection` 头，后端 Spring Boot 根本收不到升级请求，握手失败返回普通 HTTP 200 或 400！
2. **`Connection` 头不能瞎写死成 `"upgrade"`，否则普通 HTTP 请求会出错**：
   - 如果图省事在普通 `location /` 里写死 `proxy_set_header Connection "upgrade";`，那么所有普通 HTTP 请求都带上 `Connection: upgrade` 头，后端 Tomcat 会一脸懵（客户端想升级成 websocket 但没给合法 `Upgrade: websocket` 头或语义错乱），可能导致连接异常关闭或 HTTP 长连接复用失效！
   - 正确做法是用 `map` 模块按请求里的 `$http_upgrade` 动态计算 `$connection_upgrade`：
     ```
     map $http_upgrade $connection_upgrade {
         default upgrade;   # 只要客户端带了 Upgrade 头（如 websocket），Connection 就设为 upgrade
         '' close;          # 若客户端没带 Upgrade 头（空字符串），Connection 设为 close
     }
     ```
     然后在 `location /ws/` 里写 `proxy_set_header Connection $connection_upgrade;`——有升级头就升级，没有就是普通短连接，两个场景完美兼容。（注：本方案普通 `location /` 里写了 `proxy_set_header Connection "";` 清空 Connection 头以最大化后端 HTTP/1.1 Keep-Alive 复用，只有 `/ws/` 走 `map` 映射，分工极其干净！）
3. **空闲超时（Idle Timeout）导致 WebSocket 隔一会儿就莫名断开**：
   普通 HTTP 请求处理时间几秒就结束，但 WebSocket 连接可能 10 分钟没有人说话（比如体检前台 10 分钟没人刷身份证）。如果 Nginx 的 `proxy_read_timeout` 保持默认 **60 秒**，只要 60 秒内后端没有给 Nginx 发任何字节，**Nginx 就认为后端“读超时”主动切断 TCP 连接**——用户每 1 分钟掉线一次！
   本方案在 `location /ws/` 设置 `proxy_read_timeout 3600s; proxy_send_timeout 3600s;`（1 小时）大幅放宽限制，同时后端应用配合 WebSocket 心跳包（Ping/Pong 帧或应用层心跳 JSON，每 30 秒发一次）保持链路活跃、及时发现死连接。需要注意 Nginx 对 WebSocket 的 Ping/Pong 控制帧是支持透传的。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/nginx/nginx.conf`：`map $http_upgrade $connection_upgrade { default upgrade; '' close; }`；`worker_connections 4096; worker_processes auto;`（单 worker 支持 4096 个并发连接，WebSocket 长连接极占文件描述符数量，`worker_rlimit_nofile 65535;` 同时调大了 worker 进程能打开的文件句柄上限——**Linux 下 WebSocket 长连接服务器经常因为文件描述符默认 1024 太小导致几千人同时在线就报 `too many open files` 拒绝连接**，把 `ulimit` 或 nginx `worker_rlimit_nofile` 调大是必备功课！）。
- `deploy/nginx/conf.d/meinian.conf:58-70`：`location /ws/` 单独匹配 `/ws/` 前缀，开启 `proxy_http_version 1.1`、透传 `Upgrade` 与映射的 `Connection`、传 `Host` 和真实 IP，超时 3600s。

### 3. 常见误区、故障陷阱与排障要点

- **HTTPS 页面里写死 `ws://` 导致混合内容拦截**：如果页面通过 `https://` 打开，前端 JS 必须写 `wss://域名/ws/im`（不能写 `ws://` 明文连接，浏览器会报 Mixed Content 错误直接拦截！）。后端 Spring Boot 收到的请求协议经过 Nginx 转发是 http，因此 Spring Boot 如果根据 `X-Forwarded-Proto` 判断原请求是否为安全协议，需要配置 `SERVER_FORWARD_HEADERS_STRATEGY: framework`（Spring Boot 属性，告诉 Spring 信任并解析 `X-Forwarded-Proto` 等转发头）——本方案 `app` 没显式配这个，若后端生成重定向链接或 WebSocket 地址时自动按请求 scheme 生成 `http` 而非 `https`，生产建议加上 `SERVER_FORWARD_HEADERS_STRATEGY: framework` 确保转发头生效。

### 4. 知识扩展与进阶演进

- **Nginx 1.27 连接池优化**：当大量 WebSocket 或 Keep-Alive 连接上游时，可加 `upstream {}` 配合 `keepalive 32`（不过本方案用变量 upstream 没法配传统 upstream 块——变量 proxy_pass 每次请求动态解析后也可在 variables 层面处理，或者多实例应用场景用 Nginx Plus 或 Envoy）。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Nginx 限流（漏桶 `limit_req`）、限连（`limit_conn`）与真实 IP 透传链](#nginx-ratelimit-headers)
- [Nginx 启动期 DNS 解析崩溃陷阱与 `resolver 127.0.0.11` + 变量 `proxy_pass` 解法](#nginx-dynamic-dns)
- [美年体检业务全链路数据映射：一笔预约如何串起 MySQL、Redis、Proxy、Mongo 与 MinIO](./10-security-compliance-business.md#meinian-data-architecture)

<a id="nginx-ratelimit-headers"></a>

## Nginx 限流（漏桶 `limit_req`）、限连（`limit_conn`）与真实 IP 透传链

- **难度层级**：`进阶`　**标签**：`漏桶算法`、`limit_req`、`防刷接口`、`限流`
- **本方案落地位置**：`deploy/nginx/nginx.conf, deploy/nginx/conf.d/meinian.conf`

**一句话定义**：`limit_req_zone` 用漏桶算法以 rate=30r/s 平滑处理请求并允许 burst=60 突发队列，保护套餐/下单接口不被脚本刷爆；`limit_conn` 限制单 IP 并发连接数。

### 1. 核心原理与机制详解

体检预约平台开售后，可能面临恶意黄牛脚本抢购、爬虫疯狂爬取套餐价格、或者用户浏览器脚本死循环疯狂刷新接口。名额本身有 Redis Lua 原子扣减保底不超卖，但**应用服务器 CPU 和数据库连接不能被垃圾请求白白耗尽**——所以要在网关层先做流量削峰与限流（PRD 防护体系一环）。

**1. 漏桶算法（Leaky Bucket）在 Nginx `limit_req` 中的实现**
Nginx 的 `limit_req` 模块官方称其算法为漏桶（Leaky Bucket），但行为非常像令牌桶的变体（支持匀速放行 + 突发排队）。看本方案配置：
```
# nginx.conf (http 块)
limit_req_zone $binary_remote_addr zone=mnd_api:10m rate=30r/s;

# meinian.conf (location /)
limit_req zone=mnd_api burst=60 nodelay;
```
逐项拆解：
- **`$binary_remote_addr`**：按客户端二进制格式的 IP 地址作为限流统计 Key（用二进制比 `$remote_addr` 字符串省内存，IPv4 只需 4 字节，IPv6 只需 16 字节——前提是 Nginx 看到的 `$remote_addr` 是真实客户端 IP 而不是上游 SLB 的 IP，下面第 4 点讲）。
- **`zone=mnd_api:10m`**：在共享内存中开辟一块名为 `mnd_api`、大小 10MB 的存储区，所有 Nginx worker 进程共享这块内存共同计数（如果是单机多 worker，每个 worker 各自记一份会导致限流翻倍失效，共享内存 `zone` 保证多进程精确共享同一套计数器）。10MB 大约能存几十万个 IP 的限流状态，非常充裕。
- **`rate=30r/s`**：平均漏出速率 = 每秒最多处理 30 个请求（即每 **33 毫秒**放行 1 个请求的平均速度）。
- **`burst=60`**：**突发桶容量**（允许最多积攒 60 个来不及按速率处理的请求排队）。
  - 举例：瞬间 1 秒内涌来 90 个请求（来自同一个 IP）——
  - 没有 `burst` 时，超过 30 个的另外 60 个请求直接返回 **503 Service Temporarily Unavailable** 拒绝；
  - 有 `burst=60` 时，前 30 个照常处理，多出来的 60 个请求**不是立即拒绝，而是放进队列延迟处理**（等后续每个 33ms 空位再慢慢放行），超过 90 个的第 91 个才返回 503。
- **`nodelay`**（延迟拒绝/免延迟突发）：如果只用 `burst=60` 不加 `nodelay`，第 31 个请求要被 Nginx 延迟到 33ms 后才处理、第 60 个请求要排队等 1 秒才处理——用户会觉得“按钮点了转圈 2 秒才出结果”，体验很差！加上 `nodelay` 后：**在 `burst` 桶容量（60 个）范围内的突发请求立刻全部放行处理（不延迟排队），只是超出部分迅速按 30r/s 速率恢复配额**；一旦突发量超过 60+30 直接快速失败返回 503。这兼顾了正常用户短时间连点 3–5 下的顺滑体验，又能把恶意狂刷挡在门外！
  - 另外可设置 `limit_req_status 429;`（放在 server/http 块）——把默认拒绝状态码从 `503` 改为语义更准确的 **`429 Too Many Requests`**（HTTP 429 是业界标准的限流响应码，前端可以据此专门提示“操作太频繁，请稍后再试”，而不是误报“服务器故障 503”！这是低成本提升体验的细节优化）。

**2. 并发连接限制 `limit_conn`**
```
# nginx.conf
limit_conn_zone $binary_remote_addr zone=mnd_conn:10m;
# meinian.conf
limit_conn mnd_conn 100;
```
`limit_conn mnd_conn 100` 限制**同一个客户端 IP 最多同时保持 100 个连接到本服务器**（注意限连是按整个 server 块计数，不是按单个 location 计数），防止单个客户端通过耗尽连接池（Slowloris 慢速 HTTP 攻击——发半个请求头一直不发完占着连接不放）拖垮 Nginx。100 个并发连接对正常用户（一个页面加载几十个资源）绰绰有余，且对 WebSocket 也能起到基础防单 IP 海量连接占用作用。

**3. 其他配套保护参数**：
- `client_max_body_size 20m;`：限制请求体最大 20MB，超过直接返回 `413 Request Entity Too Large`——防止有人往接口上传 2GB 的垃圾文件撑爆 Tomcat 内存。20MB 上限对普通 JSON 接口足够（PDF 文件走预签名直传 MinIO 不经过 Nginx 这条限制），若未来有个别报告上传走应用接口要按需单独 location 放大。
- `client_header_timeout 15s; client_body_timeout 30s;`：限制客户端发送请求头/请求体的最大超时时间，防慢速攻击（Slowloris/Slow POST）占用 worker 连接。
- `X-Real-IP` 与 `X-Forwarded-For`：
  - `proxy_set_header X-Real-IP $remote_addr;`：把 Nginx 直接看到的对端 IP 传给后端；
  - `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;`：把历史已有的 XFF 链条加上当前对端 IP 拼接传递（如果未来 Nginx 前面还有云 SLB，需要用 `set_real_ip_from <SLB网段>; real_ip_header X-Forwarded-For;` 让 Nginx 先还原真实用户 IP 再参与限流和透传，否则 Nginx 会把所有限流都记在 SLB 一个 IP 头上导致误伤全站所有用户——**SLB 后接 Nginx 忘配 `set_real_ip_from` 导致限流失效或全局限流的经典事故**）。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/nginx/nginx.conf:57-58, 62-65` 和 `deploy/nginx/conf.d/meinian.conf:42-44, 51-52` 完整落地。
- Nginx 容器健康检查端口 80 的 `/healthz` 不在 443 `limit_req` 作用域内（`location = /healthz` 独立直接返回 200），所以健康检查探活永远不会因为限流误报 unhealthy。

### 3. 常见误区、故障陷阱与排障要点

- **限流按 IP 误伤公司/家庭 NAT 出口下的大量用户**：企业体检机构网点的医护电脑往往整个科室共用同一个公网出口 NAT IP，如果全站一刀切 30r/s + 60 突发，一个科室 20 个医生同时刷工作台可能触发 429！生产建议：
  - 针对 `/api/package/*`（套餐公开列表浏览）和 `/api/order/*`（下单扣名额）分别设置不同的 `limit_req` zone 策略（下单接口严限如 5r/s，浏览列表宽限如 100r/s），比全站一个参数更精细合理。

### 4. 知识扩展与进阶演进

- **全局限流 vs 应用层分布式限流**：Nginx `limit_req` 是**单机本地**限流（多个 Nginx 实例时每个实例各自限 30r/s，总速率是 N×30）。如果需要全集群统一精确限流（比如整个平台每分钟只允许 1000 笔下单），可在应用网关层用 Redis + Lua 实现分布式令牌桶（Google Guava RateLimiter 单机 / Redisson RRateLimiter 分布式）。本方案用 Nginx 兜底防单机暴破配合 Redis Lua 保库存已非常扎实。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Redis 单线程模型、Lua 脚本原子性与体检名额防超卖（R-01）](./05-redis-sentinel.md#redis-lua-quota)
- [TLS/HTTPS 配置、证书链、HTTP/2 新指令与 HTTP 强制跳转](#nginx-https-hsts)
- [WebSocket 反向代理：`Upgrade` 头、`map` 映射与长连接超时](#nginx-websocket)
- [Nginx 启动期 DNS 解析崩溃陷阱与 `resolver 127.0.0.11` + 变量 `proxy_pass` 解法](#nginx-dynamic-dns)
- **反向延伸（其他知识域中被引用于此）**：
  - [资源限额、JVM 容器感知、日志轮转与 `$$` 转义安全基线](./01-docker-compose-engineering.md#container-limits-security)
  - [Redis 单线程模型、Lua 脚本原子性与体检名额防超卖（R-01）](./05-redis-sentinel.md#redis-lua-quota)
  - [AWS SigV4 签名 `Host` 头陷阱：内外网双 Endpoint 配置（`MEINIAN_MINIO_ENDPOINT` vs `PUBLIC_ENDPOINT`）](./07-minio-ec-storage.md#minio-sigv4-host-pitfall)

---

## 域间导航

- 上一域：[D7 · MinIO 纠删码对象存储与报告安全](./07-minio-ec-storage.md)
- 下一域：[D9 · 可观测性、Prometheus 告警与 SRE 方法论](./09-observability-sre.md)
- 返回：[知识网总索引 README](/knowledge/)
