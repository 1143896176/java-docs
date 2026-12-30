# D9 · 可观测性、Prometheus 告警与 SRE 方法论

> 返回总索引：[美年大健康 Docker Compose 知识网总览](/knowledge/) ｜ 交互式知识网与结构图门户：直接用浏览器打开 <a href="/knowledge-portal/index.html" target="_blank" rel="noopener" class="vp-raw">`index.html`</a>（完全离线可用）
>
> **本域关键词**：Metrics/Logs/Traces、PromQL、Exporter、Alertmanager、RED/USE

## 本域导读

让高可用可验证、可追责。覆盖三大支柱、Prometheus Pull 模型与 Counter/Gauge、为什么 mysqld-exporter 必须绕过 Proxy 直连 7 实例、node-exporter rootfs 挂载路径导致的告警漏报精读案例、Alertmanager 收敛与看门狗告警、Grafana Provisioning 与 RED/USE。

## 本域知识结构图（Mermaid Mindmap）

```mermaid
mindmap
  root((可观测性、Prometheus 告警与 SRE 方法论))
    可观测性三大支柱（Metrics、Logs、Traces）与传统监控的区别
    Prometheus Pull 抓取模型、Exposition 文本格式与 Gauge/Counter 语义
    mysqld-exporter 直连后端实例、监控账号限连与启动 flag 兼容避坑
    node-exporter 宿主机挂载采集机制与磁盘告警漏报案例精读（真实排障）
    Prometheus 告警触发生命周期、`for` 防毛刺与 Alertmanager 分组/抑制/路由
    Grafana Provisioning（配置即代码）、`__FILE` 双下划线变量与 RED/USE 大盘方法论
```

## 本域知识节点目录

- [`基础` · 可观测性三大支柱（Metrics、Logs、Traces）与传统监控的区别](#observability-3pillars) —— 监控回答“系统有没有坏”（已知问题告警），可观测性通过指标、日志、链路追踪三支柱帮助你回答“为什么坏了、哪里慢了”（定位未知问题）。
- [`基础` · Prometheus Pull 抓取模型、Exposition 文本格式与 Gauge/Counter 语义](#prometheus-pull-model) —— Prometheus 主动按周期 HTTP 拉取各目标 /metrics 端点，文本格式暴露带 TYPE 声明的指标；Gauge 记录瞬时状态值，Counter 单调递增用于 increase()/rate() 计算速率。
- [`实战` · mysqld-exporter 直连后端实例、监控账号限连与启动 flag 兼容避坑](#mysqld-exporter) —— 每个 MySQL 实例配一个独立 mysqld-exporter 直连其 3306，而不是连 ShardingSphere-Proxy——否则所有监控都看到的是代理层汇总而非各物理机复制状态；凭据写入 tmpfs 0600。
- [`实战` · node-exporter 宿主机挂载采集机制与磁盘告警漏报案例精读（真实排障）](#node-exporter-cgroup) —— 容器内 node-exporter 通过挂载宿主机 /proc /sys / 并指定 --path.rootfs=/rootfs 采集宿主机指标，但这会让宿主机根分区在指标里的 mountpoint 变成 /rootfs，导致过滤 mountpoint='/' 的磁盘告警抓不到宿主根盘！
- [`进阶` · Prometheus 告警触发生命周期、`for` 防毛刺与 Alertmanager 分组/抑制/路由](#alertmanager-routing) —— Prometheus 表达式为真进入 Pending（待触发）状态，持续满 `for` 时长才进入 Firing 并发给 Alertmanager；Alertmanager 负责分组去重、抑制风暴和路由到 Webhook 通知。
- [`基础` · Grafana Provisioning（配置即代码）、`__FILE` 双下划线变量与 RED/USE 大盘方法论](#grafana-provisioning) —— 通过 provisioning 目录预置 Prometheus 数据源和 Dashboard JSON，Grafana 启动即自动加载看板无需手工点界面配置；`GF_SECURITY_ADMIN_PASSWORD__FILE` 读取 secret 防泄露。

---

<a id="observability-3pillars"></a>

## 可观测性三大支柱（Metrics、Logs、Traces）与传统监控的区别

- **难度层级**：`基础`　**标签**：`可观测性`、`Metrics/Logs/Traces`、`SLI/SLO`、`OpenTelemetry`
- **本方案落地位置**：`deploy/observability/prometheus/prometheus.yml, docker-compose.yml:25-30, 859-890`

**一句话定义**：监控回答“系统有没有坏”（已知问题告警），可观测性通过指标、日志、链路追踪三支柱帮助你回答“为什么坏了、哪里慢了”（定位未知问题）。

### 1. 核心原理与机制详解

传统运维监控（Monitoring）往往是被动的阈值报警：“CPU 超过 80% 报警”“主机 Ping 不通报警”。但现代分布式微服务系统（Nginx → Spring Boot → Proxy → MGR/Redis/Mongo/MinIO，外加微信支付与腾讯云 IM 外部调用）故障原因千变万化，不会提前把所有故障模式都写好阈值。Google SRE 提出了 **可观测性（Observability）**：通过外部输出数据推断系统内部运行状态的能力，依赖三根支柱：

1. **Metrics（指标）——聚合数值时间序列，回答“整体趋势与异常幅度”**
   - 特点：高度聚合、占用存储极小、查询极快、适合看大盘与做报警。例如：QPS（每秒请求数）、P99 延迟、MGR 健康读副本数 `mnd_ha_healthy_replicas`、磁盘使用率。
   - 局限：只告诉你“某个指标不对”，不会告诉你“具体哪个订单、哪条 SQL 慢”（除非标签维度足够细，但标签值若用用户 ID 会造成基数爆炸 Cardinality Explosion 拖垮时序库——**严禁把用户 ID、手机号、订单号作为 Prometheus 指标 label**！）。

2. **Logs（日志）——离散事件的结构化/半结构化文本记录，回答“具体发生了什么错误细节”**
   - 特点：包含完整上下文（堆栈 Traceback、SQL 报错详情、订单号参数）。例如 Nginx access log、Spring Boot 异常栈、`ha-controller` 的 `MGR PRIMARY switched: mysql-a-m -> mysql-b-m` 切换日志。
   - 局限：量太大！如果全量 debug 日志直接打满磁盘（本方案 json-file 50m×5 轮转与 `sql-show: false` 就是为了约束日志洪峰）。生产常用 **ELK（Elasticsearch + Logstash + Kibana）** 或更轻省资源的 **Loki + Grafana**（日志按标签索引而不全文索引内容，存对象存储成本极低）集中采集检索。

3. **Traces（分布式链路追踪）——把一次请求穿过十几个服务/组件的完整调用路径串联起来，回答“一次慢请求慢在哪一跳”**
   - 原理：请求入口生成一个全局唯一的 `TraceID`，每经过一个服务/内部模块生成一个 `Span`（记录父 SpanId、起止时间、服务名、操作名），通过 W3C Trace Context 标准请求头（`traceparent`）传递给下游服务（包括跨 HTTP、跨 gRPC、甚至通过 MDC 日志把 TraceId 打印进日志里）。
   - 典型价值：用户投诉“我点预约支付按钮等了 5 秒”，查看链路追踪火焰图发现：总耗时 5000ms 中，Nginx 耗时 2ms，Spring Boot Controller 耗时 15ms，其中调用微信支付 JSAPI 下单接口竟然耗时 **4950ms**——立刻定位到瓶颈在外部微信接口或出口网络，而不是瞎猜自家 MySQL 慢了！
   - 实现方案：Java Spring Boot 3 官方推荐 **Micrometer Tracing + OpenTelemetry Agent（javaagent 无侵入探针）**，导出到 **Jaeger / Zipkin / SkyWalking** 可视化展示（对国内 Java 开发者，SkyWalking 中文生态与插件丰富度极高）。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

本方案在 `monitoring` Profile 中重点夯实了 **Metrics + 基础 Logs**：
- **Metrics 全覆盖**：Prometheus 抓取 `ha-controller`（数据库高可用视角）、`haproxy`（连接入口指标）、7 个 `mysqld-exp-*`（每个 MySQL 实例复制与状态）、`redis-exporter`、`node-exporter`（宿主机指标）、以及预留的 `app:8080/actuator/prometheus`（Spring Boot Micrometer 业务指标——**后端 Spring Boot 项目引入 `spring-boot-starter-actuator` 和 `micrometer-registry-prometheus` 依赖即可对接**，本方案 `prometheus.yml` 的 `meinian-app` job 已经把抓取地址预留好了！）。
- **Logs 留存与排障入口**：全栈统一 json-file 50m×5 压缩轮转（防止磁盘撑爆），日常排障用 `docker compose logs --tail=200 -f ha-controller` 等命令实时跟踪；Grafana 11.2.0 可通过安装 Loki 插件或配置 Loki Datasource 将日志与指标关联（本方案 Grafana 暂未内置 Loki，作为扩展方向）。

### 3. 常见误区、故障陷阱与排障要点

- **“容器 Green（Up）就是健康”误区**：Docker 容器状态为 Up 只能说明主进程没退出。比如 Nginx 活着但后端 `app` 挂了，或者 MySQL 活着但 MGR 被踢出成了只读副本——监控必须深入到应用与协议语义层（如本方案的 `mnd_ha_primary_online` 和 `/actuator/health`）。

### 4. 知识扩展与进阶演进

- **SLI / SLO / Error Budget（服务水平指标 / 目标 / 错误预算）**：Google SRE 核心方法论。例如定义“体检预约下单 API 月度成功率 ≥ 99.9%”为 SLO（SLI 是成功请求占比），99.9% 意味着每月允许约 43 分钟的失败时间（错误预算 Error Budget）。当错误预算还没烧完时，允许团队快速迭代上线新功能；一旦 SLO 跌破消耗完预算，立刻冻结新功能发布全力稳稳定性——这是平衡“业务快速迭代”与“系统高可用”的科学管理机制。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Prometheus Pull 抓取模型、Exposition 文本格式与 Gauge/Counter 语义](#prometheus-pull-model)
- [Prometheus 告警触发生命周期、`for` 防毛刺与 Alertmanager 分组/抑制/路由](#alertmanager-routing)
- [Grafana Provisioning（配置即代码）、`__FILE` 双下划线变量与 RED/USE 大盘方法论](#grafana-provisioning)
- [资源限额、JVM 容器感知、日志轮转与 `$$` 转义安全基线](./01-docker-compose-engineering.md#container-limits-security)
- **反向延伸（其他知识域中被引用于此）**：
  - [路由签名幂等防抖与失败不更新状态的重试机制](./04-ha-controller-design.md#ha-signature-idempotent)

<a id="prometheus-pull-model"></a>

## Prometheus Pull 抓取模型、Exposition 文本格式与 Gauge/Counter 语义

- **难度层级**：`基础`　**标签**：`Prometheus`、`Pull模型`、`Gauge/Counter`、`文本协议`
- **本方案落地位置**：`deploy/tools/ha_controller.py:449-477, deploy/observability/prometheus/prometheus.yml`

**一句话定义**：Prometheus 主动按周期 HTTP 拉取各目标 /metrics 端点，文本格式暴露带 TYPE 声明的指标；Gauge 记录瞬时状态值，Counter 单调递增用于 increase()/rate() 计算速率。

### 1. 核心原理与机制详解

**1. Pull（拉取）vs Push（推送）模型**
Prometheus 采用 **拉模型（Pull）**：它自己有一个定时调度器（本方案 `global.scrape_interval: 15s`，每 15 秒抓一轮），主动向配置文件 `scrape_configs` 里列出的目标 URL（如 `http://ha-controller:9105/metrics`）发起 HTTP GET 请求，解析返回的指标文本存入本地时序数据库（TSDB）。
- 拉模型的巨大优势：
  a) **天然的健康探活**：Prometheus 每次去拉指标，顺便就验证了目标是否存活——自动生成内置指标 `up`（抓取成功 `up == 1`，抓取失败 `up == 0`）和 `scrape_duration_seconds`（抓取耗时）。所以 `MndTargetDown` 告警直接用 `up{job=~...} == 0` 就能发现目标失联，根本不用目标自己再汇报“我还活着”；
  b) **易调试**：运维直接在浏览器打开 `http://目标:9105/metrics` 就能看到原始指标文本，所见即所得；
  c) **集中控制负载**：抓取频率由 Prometheus 统一控制，不会因为 1000 个客户端突然同时向监控中心 Push 造成监控服务器被冲垮。
- Push 模型（Pushgateway）适用场景：短生命周期的批处理任务（如备份脚本 Cron Job 跑完几秒就退出了，Prometheus 根本来不及 Pull 到它）可以把指标 Push 到 Pushgateway 中转。

**2. Prometheus 文本暴露协议（Exposition Format）**
看本方案 `ha_controller.py:457-475` 手工拼接返回的响应：
```
# HELP mnd_ha_up HA controller process up.
# TYPE mnd_ha_up gauge
mnd_ha_up 1
mnd_ha_primary_online 1
mnd_ha_healthy_replicas 3
mnd_ha_primary_switches_total 1
mnd_ha_last_success_timestamp_seconds 1793320000
```
- 响应头 `Content-Type: text/plain; version=0.0.4; charset=utf-8` 是标准 Prom 格式标识。
- `# TYPE <metric_name> gauge|counter|histogram|summary` 声明指标类型：
  - **Gauge（仪表盘）**：可大可小的瞬时状态值。如当前健康副本数 `3`（下一刻可能变成 `2`）、当前主库是否在线 `1/0`、内存使用量。查询时直接看数值，或用 `avg_over_time(...[5m])` 求平均。
  - **Counter（计数器）**：**只增不减**（进程重启后归零重新开始）的累计值。如 `mnd_ha_primary_switches_total`（累计切主次数，从 0 涨到 1 就停在那，不可能自己减少）。Counter 原始值（例如累计切主了 2 次）本身不直观，必须用函数计算单位时间增量：
    - `rate(counter[5m])`：每秒平均增长多少（适合 QPS）；
    - `increase(counter[10m])`：过去 10 分钟总共增长了多少！本方案切主告警用的就是 `increase(mnd_ha_primary_switches_total[10m]) > 0`（过去 10 分钟切主次数增量 > 0 说明发生过切换）。Prometheus 的 `increase()`/`rate()` **能智能处理 Counter 因进程重启归零（Counter Reset）的情况**，不会算出负数暴跌。
- 时间戳指标技巧：`mnd_ha_last_success_timestamp_seconds` 记录的是**最近一次成功巡检的 Unix 秒时间戳**（用 Gauge 存时间戳），配合 PromQL `time() - 指标值`（`time()` 返回 Prometheus 当前服务器时间戳）就能算出“距今多少秒没成功巡检了”——这是自研监控探针防“自身假死”非常通用的模式。

**3. 存储保留与生命周期控制（防监控把磁盘吃满）**
`docker-compose.yml:874-876` 给 Prometheus 传了启动参数：
- `--storage.tsdb.retention.time=15d`：指标数据最多保留 15 天，超期自动删除块；
- `--storage.tsdb.retention.size=8GB`：TSDB 数据体积达到 8GB 上限时也提前清理最老数据（**双保险**，防某一天指标量突增在 15 天之内先把磁盘撑爆）；
- `--web.enable-lifecycle`：开启 HTTP 生命周期管理 API——改完配置文件后不用重启 Prometheus 容器，执行 `curl -X POST http://localhost:9090/-/reload` 即可热加载配置与告警规则（零中断重载）。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/observability/prometheus/prometheus.yml` 定义了 7 个 job：prometheus 自监控、ha-controller、haproxy、node、redis、mysqld（7 个 exporter 目标）、meinian-app（`/actuator/prometheus`）。
- `ha-controller` 自研指标 HTTP 服务用 Python 标准库 `ThreadingHTTPServer(("0.0.0.0", 9105), MetricsHandler)` 实现，并用 `METRICS_LOCK = threading.Lock()` 保证多线程并发写指标与 HTTP 线程读指标时数据线程安全（不会读到一半更新的不一致字典），不依赖第三方 Web 框架零额外资源占用。

### 3. 常见误区、故障陷阱与排障要点

- 手写 `/metrics` 响应时 **Gauge 指标没声明 TYPE 或 TYPE 写错为 counter**：Prometheus 抓取不会直接报错但后续按 Counter 算 rate 会产生奇怪结果，规范声明 `gauge` 最稳。
- 自研服务指标未带 `Content-Length` 或 Content-Type 非 text/plain：Prometheus 抓取校验可能报 `unexpected content type` 解析失败，本方案显式设置了 `Content-Type` 和 `Content-Length`（471-473 行）完全合规。

### 4. 知识扩展与进阶演进

- **OpenMetrics 与远程存储（Remote Write）**：Prometheus 官方推动的下一代指标标准叫 OpenMetrics（强制规范化 Counter 后缀 `_total` 与 `# EOF` 结束符）。当数据量超过单机 Prometheus 容量（一般单机可支撑百万级活跃序列），生产采用 `remote_write` 将数据远程写入 **VictoriaMetrics（推荐，性能极高兼容 PromQL）** 或 Thanos/Mimir 做长期海量存储与高可用查询。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Prometheus 告警触发生命周期、`for` 防毛刺与 Alertmanager 分组/抑制/路由](#alertmanager-routing)
- [Grafana Provisioning（配置即代码）、`__FILE` 双下划线变量与 RED/USE 大盘方法论](#grafana-provisioning)
- [mysqld-exporter 直连后端实例、监控账号限连与启动 flag 兼容避坑](#mysqld-exporter)
- [可观测性三大支柱（Metrics、Logs、Traces）与传统监控的区别](#observability-3pillars)
- **反向延伸（其他知识域中被引用于此）**：
  - [HAProxy 健康检查阈值、`inter/fall/rise` 防抖动与长连接超时参数](./08-gateway-haproxy-nginx.md#haproxy-health-balance)

<a id="mysqld-exporter"></a>

## mysqld-exporter 直连后端实例、监控账号限连与启动 flag 兼容避坑

- **难度层级**：`实战`　**标签**：`mysqld-exporter`、`监控隔离`、`密码不落盘`、`flag兼容`
- **本方案落地位置**：`docker-compose.yml:254-280, 997-1037, deploy/tools/mgr_bootstrap.py:299-301`

**一句话定义**：每个 MySQL 实例配一个独立 mysqld-exporter 直连其 3306，而不是连 ShardingSphere-Proxy——否则所有监控都看到的是代理层汇总而非各物理机复制状态；凭据写入 tmpfs 0600。

### 1. 核心原理与机制详解

**1. 为什么不能只监控 ShardingSphere-Proxy？**
本方案编排里部署了 **7 个独立的 `mysqld-exp-*` 容器**，每个通过环境变量 `TARGET_MYSQL: mysql-a-m` 指向一个真实的 MySQL 后端容器。
- 如果图省事把 exporter 的地址指向 HAProxy 或 ShardingSphere-Proxy，那么 exporter 执行的 `SHOW GLOBAL STATUS` 会被 Proxy 路由到某一个随机的后端库上——**你根本不知道监控到的是哪台 MySQL，更看不到 `performance_schema.replication_group_members` 每个成员真实的角色和复制线程状态**！
- 所以采集 MySQL 内核与复制指标**必须一对一实例直连后端**。Proxy 自己的池子与 SQL 指标由 Proxy 自己的监控端点（或 DistSQL 查询结果）负责，两类监控分工清晰。

**2. Exporter 自身权限与容器内凭据安全**
`docker-compose.yml:254-279` 的 `x-mysqld-exporter` 锚点写法很讲究：
```
entrypoint: ["/bin/sh", "-c"]
command:
  - |
    u="$${MYSQL_EXPORTER_USER:-mnd_exporter}"
    p="$$(cat /run/secrets/mysql_exporter_password)"
    printf '[client]\nuser=%s\npassword=%s\n' "$$u" "$$p" > /tmp/exporter.cnf
    chmod 600 /tmp/exporter.cnf
    exec /bin/mysqld_exporter --config.my-cnf=/tmp/exporter.cnf --mysqld.address="$${TARGET_MYSQL}:3306"
```
- 官方镜像 `prom/mysqld-exporter:v0.15.1` 默认 Entrypoint 就是 `/bin/mysqld_exporter`，通过 `--config.my-cnf` 指定一个标准 MySQL 客户端配置文件（`.my.cnf`）读取 `user` 和 `password`（避免把 `--password` 直接写在命令行参数里被 `ps` 或 `docker inspect` 看到！）。
- 但官方镜像**没有内置 `cat` 读取 secret 再自动写 cnf 的功能**，所以用 `/bin/sh -c` wrapper 在容器启动那一刻从 `/run/secrets` 读取密码，写进 **`/tmp`（tmpfs 内存盘）** 下的 `exporter.cnf` 并 `chmod 600`（权限收紧 600，非 root 不可读——虽然 exporter 镜像默认 root 或 nobody 跑，收紧权限总是好习惯），最后 `exec` 主二进制保证 PID 1 信号正常。
- **数据库端最小权限与限连保护**（`mgr_bootstrap.py:299-301` 建 `mnd_exporter` 账号）：
  - 权限只给 `PROCESS`（查看线程状态与 InnoDB 引擎状态变量）、`REPLICATION CLIENT`（执行 `SHOW REPLICA STATUS` 等复制状态查询）、`SELECT`（允许查 `performance_schema` 表采集详细指标）——**不给 `INSERT/UPDATE/DELETE` 权限**，监控账号泄露也无法篡改业务数据！
  - 关键细节 `WITH MAX_USER_CONNECTIONS 3`：限制这个监控账号**最多只能同时建立 3 个连接**！防止 exporter 配置不当（或 Prometheus 抓取间隔过短叠加采集超时）建立几百个并发连接把 MySQL 的连接数配额（`max_connections=300`）挤爆导致业务连接不上（经典“监控把数据库查挂了”事故）。

**3. 第三方 Exporter Flag 版本兼容风险（实战经验）**
不同版本的 `mysqld-exporter` 支持的 `--collect.*` 采集器开关 flag 经常变动！例如某些新参数名或官方改名后，老版本 `v0.15.1` 不认识会直接报 `unknown long flag` **启动即退出崩溃**。
因此本方案在 `x-mysqld-exporter` 中**只传最核心、全版本通用的两个 flag**：`--config.my-cnf` 和 `--mysqld.address`，不使用任何花里胡哨的 `--collect.perf_schema.xxx` 自定义 flag——v0.15.1 默认开启的核心采集器已包含 `global_status`、`global_variables`、`innodb_engine`、`replica_status` 等常用指标，稳定压倒一切（这也是交付前专门修正过的一个潜在启动雷点）。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- 7 个 exporter 实例：`mysqld-exp-a-m`、`b-m`、`quorum`、`a-s1`、`a-s2`、`b-s1`、`b-s2`（997-1037 行）均带 `profiles: ["monitoring"]`，只有开启 monitoring 时才拉起，日常纯跑数据高可用集群不占这些监控资源。
- 网络连通性：每个 exporter 挂载在 `data-net`（273 行），与 7 个 MySQL 同在数据网内可直接解析 `TARGET_MYSQL` 服务名；同时 exporter 自身位于 `prometheus.yml` 的 `mysqld` job 列表里（targets 写 `mysqld-exp-a-m:9104` 等）——注意这里 Prometheus 抓的是 **exporter 的 9104 端口**，不是 MySQL 的 3306 端口！是“Prometheus → Exporter(:9104) → MySQL(:3306)”的间接采集链路。

### 3. 常见误区、故障陷阱与排障要点

- `prometheus.yml` 里 `mysqld` job 的 target 写成 MySQL 的 `3306` 端口是最常见的配置错误——MySQL 3306 根本不会返回 Prometheus 文本格式，必须写 exporter 监听端口（默认 9104）。
- 从外部 `SHOW REPLICA STATUS` 拿指标时注意：如果某个异步副本尚未配置复制源，相关复制延迟指标 `mysql_slave_status_seconds_behind_master` 可能不存在（没有 label 实例的序列），告警 PromQL 若写 `== -1` 期望判异常会漏报（应当同时配 `up` 和 `mnd_ha_healthy_replicas` 这类控制面指标兜底）。

### 4. 知识扩展与进阶演进

- **MGR 专属指标采集**：mysqld-exporter v0.15.x 支持采集 `performance_schema.replication_group_members` 相关自定义指标（需配置文件或参数开启对应 collect），生产更通用的 MGR 深度监控会用 **Percona Monitoring and Management (PMM)** 或自定义查询采集器（`--collect.perf_schema` + custom queries `.cnf`）监控 `group_replication_transactions_in_queue`（认证队列积压数，判断 MGR 流控压力的核心指标）。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [depends_on 三种就绪条件与一次性初始化容器模式](./01-docker-compose-engineering.md#compose-depends-on)
- [Prometheus Pull 抓取模型、Exposition 文本格式与 Gauge/Counter 语义](#prometheus-pull-model)
- [Docker Secrets 挂载机制、`_FILE` 约定与官方 Entrypoint `file_env`](./01-docker-compose-engineering.md#docker-secrets)
- [纵深防御（Defense in Depth）：从网络、进程、账号到日志的多层安全体系](./10-security-compliance-business.md#security-defense-depth)
- **反向延伸（其他知识域中被引用于此）**：
  - [Profiles 按需启停与依赖隔离约束](./01-docker-compose-engineering.md#compose-profiles)
  - [depends_on 三种就绪条件与一次性初始化容器模式](./01-docker-compose-engineering.md#compose-depends-on)

<a id="node-exporter-cgroup"></a>

## node-exporter 宿主机挂载采集机制与磁盘告警漏报案例精读（真实排障）

- **难度层级**：`实战`　**标签**：`node-exporter`、`rootfs挂载`、`PromQL排障`、`代码精读发现`
- **本方案落地位置**：`docker-compose.yml:953-975, deploy/observability/prometheus/rules/meinian-alerts.yml:1170-1184`

**一句话定义**：容器内 node-exporter 通过挂载宿主机 /proc /sys / 并指定 --path.rootfs=/rootfs 采集宿主机指标，但这会让宿主机根分区在指标里的 mountpoint 变成 /rootfs，导致过滤 mountpoint='/' 的磁盘告警抓不到宿主根盘！

### 1. 核心原理与机制详解

**1. node-exporter 为什么需要挂载宿主机目录和 `pid: host`**
Prometheus 官方 `node-exporter` 采集的是“**机器（宿主机 Linux 内核）**”的指标（CPU 负载 load average、内存 free/total、文件系统磁盘用量、网络流量、文件句柄）。但如果直接在容器里裸跑 node-exporter，它默认读的是**容器自己命名空间里的** `/proc`、`/sys` 和根目录——读到的 `/` 只是 Docker 容器的 overlay 虚拟层文件系统大小，根本不是宿主机真实硬盘！

为了让它采集**真实宿主机**，必须做三件事（`docker-compose.yml:958-966`）：
```
pid: host                            # 共享宿主机 PID 命名空间（这样能看到宿主机所有进程及正确的进程上下文）
command:
  - --path.procfs=/host/proc         # 告诉 exporter 去 /host/proc 读 procfs（默认 /proc）
  - --path.sysfs=/host/sys           # 去 /host/sys 读 sysfs
  - --path.rootfs=/rootfs            # 遍历文件系统挂载表时以 /rootfs 为根前缀！
volumes:
  - /proc:/host/proc:ro              # 宿主机 /proc 只读挂载进来
  - /sys:/host/sys:ro                # 宿主机 /sys 只读挂载
  - /:/rootfs:ro                     # 宿主机整个根目录 '/' 只读挂载到容器的 /rootfs
```
注意 `/` 挂载到 `/rootfs` 后，宿主机各个磁盘的挂载点在容器里的视图就变成了 **`/rootfs`（宿主机根分区）、`/rootfs/boot`、`/rootfs/data`（若有独立数据盘）**——而不是 `/`（`/` 是容器自己的 overlayfs）！

**2. 代码精读真实发现：本方案磁盘告警规则在这里漏配了！（超级有教学价值的实战案例）**
现在我们来看本方案 `deploy/observability/prometheus/rules/meinian-alerts.yml` 第 1170-1171 行（以及 1178-1179 行）写的磁盘告警 PromQL：
```txt
expr: (1 - node_filesystem_avail_bytes{mountpoint="/",fstype!~"tmpfs|overlay"} / node_filesystem_size_bytes{mountpoint="/",fstype!~"tmpfs|overlay"}) > 0.8
```
发现问题了吗？
- 条件 1：`mountpoint="/"` —— 想要找根分区挂载点；
- 条件 2：`fstype!~"tmpfs|overlay"` —— 排除了 overlay 文件系统（容器根目录恰恰是 `overlay` 类型，所以如果只想抓 overlay 大小其实本来 `fstype!~overlay` 就把它排除了）。
- 由于我们上面分析过，宿主机真实根分区挂载进容器后的 `mountpoint` 标签值是 **`"/rootfs"`**，而不是 `"/"`！
- 结果：当宿主机 `/` 分区磁盘真的快写满时，这条规则因为匹配不到 `mountpoint="/" and fstype!="overlay"` 的序列，**PromQL 表达式计算结果为空向量（empty vector）→ 告警永远不触发**！但容器自己的 overlay 层挂载在宿主机根分区下，一旦宿主机磁盘 100% 满，MySQL 写 binlog 报错、容器日志写不进去，全站瘫痪，监控却一片绿色——这就是**“配置看起来都对，但灾难发生时监控哑火”的典型静默失效（Silent Failure）案例**！

**修正方法**：把告警表达式里的 mountpoint 标签过滤改为匹配宿主机真实挂载点，例如：
```txt
(1 - node_filesystem_avail_bytes{mountpoint="/rootfs"} / node_filesystem_size_bytes{mountpoint="/rootfs"}) > 0.8
```
或者兼容原生 Linux 部署与容器化 rootfs 写法（且过滤掉无关 bind 挂载小目录）：
```txt
(1 - node_filesystem_avail_bytes{mountpoint=~"/|/rootfs", fstype!~"tmpfs|overlay|squashfs"} / node_filesystem_size_bytes{mountpoint=~"/|/rootfs", fstype!~"tmpfs|overlay|squashfs"}) > 0.8
```
更进一步的预测型告警（比阈值告警更高级）：用 `predict_linear(node_filesystem_avail_bytes{mountpoint="/rootfs"}[6h], 4*3600) < 0` ——根据过去 6 小时的磁盘消耗线性回归趋势预测，提前告警“照这个速度 4 小时后磁盘将被写满”，给运维留出充足白天工作时间处理，而不是半夜 90% 才报警！（`predict_linear` 是 PromQL 内置线性预测函数，非常适合磁盘增长和证书过期时间预测）。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `node-exporter` 配置：`docker-compose.yml:953-975`；`prometheus.yml` 里 `node` job 指向 `node-exporter:9100`。
- 除磁盘外的宿主机核心指标补充建议（运维大盘常用 PromQL）：
  - CPU 使用率：`100 - (avg by (instance) (rate(node_cpu_seconds_total{mode="idle"}[5m])) * 100)`；
  - 内存使用率：`(1 - node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes) * 100`；
  - 系统负载：`node_load1` / `node_load5`（注意容器 CPU 核数 limit 与宿主机物理核数的关系——load 是排队进程数，如果宿主机有 64 核而 MySQL limit 2 核，load 要结合 cgroup 限流指标看）。

### 3. 常见误区、故障陷阱与排障要点

- **容器 cgroup 资源告警缺失**：node-exporter 看的是宿主机整体内存/CPU，而单个容器（如 Redis 768M limit）在宿主机内存还剩 50% 时就可能因为自身 cgroup 内存超限被 OOM Kill！node-exporter **看不到单个容器 cgroup 限额**——要监控容器粒度的内存超限和 OOM Kill 次数，需引入 **cAdvisor（`gcr.io/cadvisor/cadvisor`）** 抓取容器 cgroup 指标，或用 Docker Engine Metrics。

### 4. 知识扩展与进阶演进

- **安全注意点**：node-exporter 挂载宿主机根目录 `/` 虽然 `:ro` 只读，但能让访问 node-exporter 的人读到宿主机目录结构信息——所以 node-exporter 端口 9100 **绝不要直接映射公网**（本方案 node-exporter 连宿主机端口都没映射，只在 `data-net` 内网由 Prometheus 抓取，安全性很好）。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Prometheus Pull 抓取模型、Exposition 文本格式与 Gauge/Counter 语义](#prometheus-pull-model)
- [Prometheus 告警触发生命周期、`for` 防毛刺与 Alertmanager 分组/抑制/路由](#alertmanager-routing)
- [资源限额、JVM 容器感知、日志轮转与 `$$` 转义安全基线](./01-docker-compose-engineering.md#container-limits-security)
- [路由签名幂等防抖与失败不更新状态的重试机制](./04-ha-controller-design.md#ha-signature-idempotent)

<a id="alertmanager-routing"></a>

## Prometheus 告警触发生命周期、`for` 防毛刺与 Alertmanager 分组/抑制/路由

- **难度层级**：`进阶`　**标签**：`Alertmanager`、`告警收敛`、`for持续时间`、`Webhook`
- **本方案落地位置**：`deploy/observability/prometheus/rules/meinian-alerts.yml, docker-compose.yml:892-920`

**一句话定义**：Prometheus 表达式为真进入 Pending（待触发）状态，持续满 `for` 时长才进入 Firing 并发给 Alertmanager；Alertmanager 负责分组去重、抑制风暴和路由到 Webhook 通知。

### 1. 核心原理与机制详解

告警系统最大的敌人不是“漏报”，而是 **“告警轰炸（Alert Fatigue，告警疲劳）”**——运维半夜收到 200 条告警，前 190 条都是同一个根因引发的连锁反应，真正关键的根因告警被淹没在中间根本看不到。一套成熟告警链路分两段工作：

**第一段：Prometheus Server 侧（规则评估）**
Prometheus 每隔 `evaluation_interval`（本方案 15 秒）对所有告警规则 `expr` 执行一次计算。每条规则的状态机有三种：
1. **Inactive（正常）**：表达式结果为空或条件不成立。
2. **Pending（待触发）**：表达式条件**刚刚成立**！如果写了 `for: 1m`，规则不会立刻告警，而是进入 Pending 状态开始计时——**在接下来 1 分钟内每一次评估都必须持续成立**，若中途恢复为 False 则打回 Inactive（这就是 `for` 的防抖意义：网络闪断 5 秒不会吵醒运维）。
3. **Firing（触发中）**：Pending 计时满 `for` 时长后正式转为 Firing，Prometheus 把告警样本（包含 `labels` 和 `annotations`）通过 HTTP 推送给配置的 Alertmanager（`alerting.alertmanagers` 中配置的 `alertmanager:9093`）。

分析本方案几条规则的设计智慧（`meinian-alerts.yml`）：
- `MndMgrPrimaryUnavailable`：`expr: mnd_ha_primary_online == 0, for: 1m, severity: critical` —— MGR 选举通常 5–15 秒完成，若设 `for: 0s` 每次正常切主都会误报一次“主库不可用”惊动大家；持续 1 分钟无主可写才报严重故障，精准过滤短暂切换抖动！
- `MndMgrPrimarySwitched`：`expr: increase(mnd_ha_primary_switches_total[10m]) > 0, for: 0m, severity: warning` —— 切主一旦发生就立即报 warning 级提醒（不要求持续 1m，因为切主次数增量一旦发生后 10 分钟内窗口内一直都是 >0，会持续触发直到窗口滑过，Alertmanager 会合并重复发送）。
- `MndHaControllerStale`：`expr: time() - mnd_ha_last_success_timestamp_seconds > 45, for: 2m, severity: critical` —— 前面提过的“看门狗（Watchdog）告警”：监控者本身也可能死机或死循环卡死，控制器若 45 秒没完成一轮正常巡检（正常每 3 秒一次），说明高可用自动路由机制已经失效，升级严重告警。

**第二段：Alertmanager 侧（通知分发与收敛）**
Alertmanager 收到 Firing 告警后执行四大功能：
1. **分组（Grouping，`group_by`）**：例如按 `alertname` 或 `cluster` 把 10 分钟内同一组告警合并成**一条消息**发给运维（如把 7 个 MySQL 节点失联合并成一条“7 个数据库目标失联”的消息，而不是发 7 条微信轰炸）。
2. **抑制（Inhibition，`inhibit_rules`）**：规定“当严重告警 X 正在 Firing 时，自动屏蔽相关低级告警 Y”。最经典例子：当宿主机宕机触发 `NodeDown`（critical）时，自动抑制这台机器上所有 MySQL/Redis 容器上报的“数据库连接失败/采集目标失联”告警——**只发一条根因通知，屏蔽一堆衍生次生噪音**！
3. **静默（Silencing）**：计划内维护（如今晚 22:00 升级 MySQL 版本）提前在 Alertmanager UI 或 API 设置一个 2 小时的静默规则，维护期间匹配标签的告警收到也不发通知（维护完自动恢复，不用停监控系统）。
4. **路由与去重（Routing & Dedup）**：按标签 `severity` 路由（如 critical 发电话/短信/值班企微群，warning 只发邮件或普通群）；Alertmanager 内部有去重缓存，同一组告警在 `group_interval`（如 5 分钟）内不重复发相同通知。

本方案的模板与 Webhook 渲染：
- `alertmanager.yml.template` 里写了占位符 `__ALERT_WEBHOOK_URL__`，容器启动 entrypoint（`docker-compose.yml:899-904`）执行：
  `sed "s|__ALERT_WEBHOOK_URL__|${ALERT_WEBHOOK_URL}|g" ... > /tmp/alertmanager.yml` 渲染到 tmpfs 再 `exec alertmanager`——与 Proxy/Redis 的 secret 渲染模式完全一致！
- 环境变量 `ALERT_WEBHOOK_URL` 默认 `http://127.0.0.1:5001/webhook`（本地占位）。对接**企业微信 / 钉钉 / 飞书群机器人**时，这些机器人原生接收的消息 JSON 格式与 Alertmanager 默认 Webhook JSON **不完全相同**（企微机器人要求 `{"msgtype": "markdown", "markdown": {"content": "..."}}` 包装格式）——直接填群机器人 URL 虽然能 POST 过去，但机器人会返回 `errcode: 93000 invalid message format` 拒收！需要在中间加一个简单的 **Webhook 格式转换适配器**（或部署开源的 `prometheus-webhook-dingtalk`、`alertmanager-wechat` 适配器），把 Alertmanager POST 过来的告警数组转成企微/钉钉 Markdown 格式再 POST 给群机器人 URL。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `prometheus` 启动参数开了 `--web.enable-lifecycle`，修改告警规则后 `curl -X POST http://127.0.0.1:9090/-/reload` 立即生效无需重启容器（重启容器会丢失内存中 Pending 计时，虽然持久化 WAL 保护但不重启更优雅）。
- `alertmanager` 配置了持久化卷 `alertmanager-data:/alertmanager`（保存静默规则、通知发送状态 `nflog` 去重日志，重启后不会把已经发过且正在恢复的告警又重发一遍）。

### 3. 常见误区、故障陷阱与排障要点

- **告警恢复通知（Resolved）丢失或链接打不开**：企微群里收到告警后想点链接去 Grafana 看大盘，发现跳转地址是 `http://localhost:3000` 打不开——检查 Grafana 的 `GF_SERVER_ROOT_URL` 配置（当前本地方案默认 `http://localhost:3000` 适合本机浏览器点开，生产改为正式监控域名即可）。

### 4. 知识扩展与进阶演进

- **On-Call 值班轮训工具集成**：大型团队用 PagerDuty、Opsgenie 或开源 **GoAlert / HaloITSM** 替代单一微信群通知——支持电话叫醒、超时未确认自动升级给二线 Leader（Escalation Policy），确保 critical 告警真的有人处理而不只是躺在群里。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Prometheus Pull 抓取模型、Exposition 文本格式与 Gauge/Counter 语义](#prometheus-pull-model)
- [路由签名幂等防抖与失败不更新状态的重试机制](./04-ha-controller-design.md#ha-signature-idempotent)
- [node-exporter 宿主机挂载采集机制与磁盘告警漏报案例精读（真实排障）](#node-exporter-cgroup)
- [Grafana Provisioning（配置即代码）、`__FILE` 双下划线变量与 RED/USE 大盘方法论](#grafana-provisioning)
- **反向延伸（其他知识域中被引用于此）**：
  - [路由签名幂等防抖与失败不更新状态的重试机制](./04-ha-controller-design.md#ha-signature-idempotent)

<a id="grafana-provisioning"></a>

## Grafana Provisioning（配置即代码）、`__FILE` 双下划线变量与 RED/USE 大盘方法论

- **难度层级**：`基础`　**标签**：`Grafana`、`Provisioning`、`配置即代码`、`RED/USE`
- **本方案落地位置**：`docker-compose.yml:922-951, deploy/observability/grafana`

**一句话定义**：通过 provisioning 目录预置 Prometheus 数据源和 Dashboard JSON，Grafana 启动即自动加载看板无需手工点界面配置；`GF_SECURITY_ADMIN_PASSWORD__FILE` 读取 secret 防泄露。

### 1. 核心原理与机制详解

**1. Grafana Provisioning（配置供给/即代码）**
传统做法：部署 Grafana → 管理员登录网页 → 手动点 "Add data source" 填 Prometheus URL → 手动导入 Dashboard JSON。缺点：容器删掉重建（数据卷若没挂或重置）一切归零；换一台机器又要重配一遍；团队里每个人界面长得不一样，无法 Git 版本管理。
Grafana Provisioning 把这一切变成**纯配置文件自动加载**（本方案挂载两个目录到 `/etc/grafana/provisioning/` 和仪表盘目录）：
- **数据源自动配置**（`deploy/observability/grafana/provisioning/datasources/prometheus.yml`）：
  配置 `datasources` 列表，指定 `type: prometheus`、`url: http://prometheus:9090`、`access: proxy`（**proxy 模式**意味着由 Grafana 服务端去请求 Prometheus，浏览器不需要能直接访问 Prometheus 9090 端口；access=proxy 是生产标准模式，隐藏后端地址更安全）、`isDefault: true`。
- **仪表盘 JSON 自动加载**（`provisioning/dashboards/dashboards.yml` 与挂载的 `dashboards/meinian-ha.json`）：
  通过 provider 类型 `file` 指定文件夹路径 `path: /var/lib/grafana/dashboards`（注意容器里文件夹要挂载存在且可读）。Grafana 启动和周期性轮询（默认每 10 秒扫描一次文件 mtime）时自动把 JSON 文件加载成面板！修改宿主机上的 `meinian-ha.json` 后几秒即可在 Grafana 页面看到更新，无需重启 Grafana。
- 本方案 `meinian-ha.json` 配置了 5 个面板，直观展示数据库高可用核心状态：MGR 主库在线状态、主库切换次数趋势、健康读副本数量、DistSQL 错误与重挂次数等——围绕 HA Controller 的核心指标定制。

**2. Grafana 环境变量 `__FILE` 后缀机制**
`docker-compose.yml:931` 写了：
`GF_SECURITY_ADMIN_PASSWORD__FILE: /run/secrets/grafana_admin_password`
注意中间是 **双下划线 `__FILE`**！因为 Grafana 的环境变量前缀规范是 `GF_<SECTION>_<KEY>`，而内部键分隔约定是双下划线（比如 `GF_SERVER_ROOT_URL` 用下划线分段、嵌套键用双下划线）。Grafana 原生支持几乎所有 `GF_*` 配置项后加 **`__FILE`** 后缀指定从文件读取值（如管理员密码），不必把明文密码写进 `docker-compose.yml` 或 `.env`。
配合：
- `GF_SECURITY_ADMIN_USER: ${GRAFANA_ADMIN_USER:-admin}`
- `GF_USERS_ALLOW_SIGN_UP: "false"`（关闭公开注册！否则任何能访问 3000 端口的人都能自助注册账号进来翻监控信息）；
- `GF_ANALYTICS_REPORTING_ENABLED: "false"`（关闭向 Grafana Labs 发送匿名使用统计，内网无外网环境下也不会产生外联失败日志）。

**3. 服务监控指标方法论：RED 与 USE**
做 Grafana 业务大盘时不能乱堆图表，业界有两大经典黄金方法论指导你该放什么指标：
- **RED 方法（面向请求驱动的微服务 / 应用接口监控）**——针对 Spring Boot `app` 与 Nginx：
  - **R (Rate 速率)**：每秒处理请求数（QPS/TPS），如预约接口每秒请求量 `sum(rate(http_server_requests_seconds_count[1m]))`；
  - **E (Errors 错误率)**：每秒失败请求数或错误占比（HTTP 5xx、业务异常数）；
  - **D (Duration 延迟分布)**：请求耗时分布，重点看 **P50 / P95 / P99 百分位数**（如 P99 耗时 < 500ms），而不是平均延迟（平均延迟 50ms 可能掩盖了 1% 的用户卡了 10 秒，用 Histogram 直方图 `histogram_quantile(0.99, rate(..._bucket[5m]))` 计算 P99）。
  - 应用侧只需在 Spring Boot 引入 Micrometer Prometheus 依赖，`prometheus.yml` 已预留的 `app:8080/actuator/prometheus` 目标就能自动暴露这些 `http_server_requests_seconds_*` 指标供 RED 大盘直接使用！
- **USE 方法（面向硬件与基础资源利用率监控）**——针对服务器 CPU、内存、磁盘、网络与中间件实例：
  - **U (Utilization 利用率)**：资源忙碌时间的占比（如 CPU 使用率、磁盘 IO 繁忙度 `%util`）；
  - **S (Saturation 饱和度)**：资源过载排队的程度（如 CPU load、内存 swap 交换频率、MySQL 线程等待队列、连接池活跃连接占上限的比例）；
  - **E (Errors 错误数)**：硬件或系统层报错次数（如磁盘 I/O 错误数、OOM Kill 次数、MySQL 连接拒绝错误 `Aborted_connects`）。
把 RED 看板给业务开发/架构师看（管接口快慢与报错），把 USE 看板给 SRE/DBA 看（管机器和数据库资源瓶颈），团队沟通与故障定位效率翻倍。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `docker-compose.yml:922-951`：Grafana 容器挂载了 `provisioning` 目录和 `dashboards` 目录，Grafana 数据本身持久化在 `grafana-data` 卷，管理员密码从 secret `grafana_admin_password` 读取；默认映射 `127.0.0.1:3000:3000`（本机安全访问）。

### 3. 常见误区、故障陷阱与排障要点

- **Dashboard JSON 中的 UID 或数据源名称不匹配**：如果导出的 JSON 里写死了某个 datasource UID（比如 `"datasource": {"uid": "PBFA97CFB..."}`）而预配置的 datasource 没有指定相同的 `uid`，导入面板会提示找不到数据源！稳妥做法是在 `provisioning/datasources/prometheus.yml` 里显式指定 `uid: prometheus` 并在 Dashboard JSON 的 datasource 字段引用 `prometheus` 或 `${DS_PROMETHEUS}` 变量。若遇到面板空白，优先在 Grafana UI 里 Edit 面板的 Query 下拉框看是不是 datasource 选到了空项。

### 4. 知识扩展与进阶演进

- **Grafana Alerting 统一告警**：Grafana 8/10/11 也内置了 Unified Alerting（直接在 Grafana 面板图表上点 Alert 配置告警）。但对于云原生标准体系，**告警规则放在 Prometheus `rules/*.yml` 文件里由 Alertmanager 统一路由**（GitOps 管理、不依赖 UI 点击）比散落在 Grafana 数据库里的面板告警更工程化、更适合版本控制。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Prometheus Pull 抓取模型、Exposition 文本格式与 Gauge/Counter 语义](#prometheus-pull-model)
- [Docker Secrets 挂载机制、`_FILE` 约定与官方 Entrypoint `file_env`](./01-docker-compose-engineering.md#docker-secrets)
- [Prometheus 告警触发生命周期、`for` 防毛刺与 Alertmanager 分组/抑制/路由](#alertmanager-routing)
- [可观测性三大支柱（Metrics、Logs、Traces）与传统监控的区别](#observability-3pillars)

---

## 域间导航

- 上一域：[D8 · 接入层 HAProxy、Nginx 与 HTTPS/WebSocket](./08-gateway-haproxy-nginx.md)
- 下一域：[D10 · 纵深安全、容灾备份、多机演进与业务全链路](./10-security-compliance-business.md)
- 返回：[知识网总索引 README](/knowledge/)
