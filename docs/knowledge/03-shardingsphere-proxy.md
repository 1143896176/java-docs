# D3 · ShardingSphere-Proxy 5.5 与 ZooKeeper

> 返回总索引：[美年大健康 Docker Compose 知识网总览](/knowledge/) ｜ 交互式知识网与结构图门户：直接用浏览器打开 <a href="/knowledge-portal/index.html" target="_blank" rel="noopener" class="vp-raw">`index.html`</a>（完全离线可用）
>
> **本域关键词**：读写分离、逻辑库、存储单元、ZooKeeper、ZAB、DistSQL

## 本域导读

读写分离与数据库入口解耦层。详解 Proxy vs JDBC 架构取舍、5.5 配置结构变革、READWRITE_SPLITTING 新语法、事务内读主策略、ZooKeeper Cluster 模式元数据同步与 Watch 机制、DistSQL 热更新与 HikariCP 容错启动。

## 本域知识结构图（Mermaid Mindmap）

```mermaid
mindmap
  root((ShardingSphere-Proxy 5.5 与 ZooKeeper))
    逻辑库、存储单元（Storage Unit）与 ShardingSphere 规则模型
    ShardingSphere-Proxy 与 ShardingSphere-JDBC 架构选型对比
    ShardingSphere-Proxy 5.5 配置文件体系变革与 SnakeYAML 自定义标签
    5.5 `!READWRITE_SPLITTING` 新语法精解与常见报错排查
    `transactionalReadQueryStrategy： PRIMARY` 与主从延迟下的“写后读一致”
    Proxy Cluster 模式、ZooKeeper 元数据持久化与“改本地 YAML 重启回退”陷阱
    DistSQL 体系、`ALTER READWRITE_SPLITTING RULE` 语法与执行上下文
    Proxy 后端连接池隔离、`initializationFailTimeout： -1` 与 `-f` 强制启动容错
    ZooKeeper 集群仲裁（Ensemble）、ZAB 协议、端口与四字命令健康检查
```

## 本域知识节点目录

- [`基础` · 逻辑库、存储单元（Storage Unit）与 ShardingSphere 规则模型](#ss-logic-db-storage-unit) —— 应用连接的是 Proxy 暴露的逻辑库 `mnd-health`，Proxy 把逻辑 SQL 路由到一个或多个真实数据库（存储单元 mgr_a、read_a1 等），应用无需关心后端物理拓扑。
- [`基础` · ShardingSphere-Proxy 与 ShardingSphere-JDBC 架构选型对比](#ss-proxy-vs-jdbc) —— Proxy 独立部署对语言透明、集中治理路由规则，但多一跳网络与连接池两层管理；JDBC 嵌入应用进程无额外网络跳转，但仅限 Java 且规则升级需改应用配置。
- [`进阶` · ShardingSphere-Proxy 5.5 配置文件体系变革与 SnakeYAML 自定义标签](#ss-5-5-config-layout) —— 5.5.x 废弃了旧版 server.yaml / config-*.yaml 文件名，改用 global.yaml 和 database-<逻辑库名>.yaml；读写分离 YAML 根标签用 !READWRITE_SPLITTING 而非嵌套 rules 写法。
- [`实战` · 5.5 `!READWRITE_SPLITTING` 新语法精解与常见报错排查](#ss-rws-rule-55) —— 5.5 读写分离由 dataSourceGroups（writeDataSourceName + readDataSourceNames）与同级 loadBalancers 组成，旧的 dataSources 列表或 WEIGHTED_ROUND_ROBIN 枚举值会导致解析报错。
- [`进阶` · `transactionalReadQueryStrategy: PRIMARY` 与主从延迟下的“写后读一致”](#ss-transactional-read) —— 普通主从延迟下用户刚付款/改预约立刻刷新页面却看到旧状态；开启事务内读主策略让所有未提交事务内的 SELECT 强制走主库，避免事务内脏读。
- [`进阶` · Proxy Cluster 模式、ZooKeeper 元数据持久化与“改本地 YAML 重启回退”陷阱](#ss-cluster-mode-zk) —— Cluster 模式下 Proxy 把规则元数据写入 ZooKeeper 持久节点并通过 Watch 实时感知其他实例变更；当 ZK 已有数据时，重启时以 ZK 为准而非本地 YAML，直接改本地文件重启会被“回滚”。
- [`实战` · DistSQL 体系、`ALTER READWRITE_SPLITTING RULE` 语法与执行上下文](#ss-distsql) —— DistSQL 是 ShardingSphere 专用的 SQL 方言（RAL/RQL/RDL），用于在线查看和修改规则；执行 ALTER 时必须使用 admin 账号并在连接中指定逻辑库名，否则报“无库上下文”错误。
- [`实战` · Proxy 后端连接池隔离、`initializationFailTimeout: -1` 与 `-f` 强制启动容错](#ss-pool-failfast) —— 默认 HikariCP 在启动时若连不上数据库会 fail-fast 抛异常，导致某个从库短暂宕机时整个 Proxy 无法启动；`initializationFailTimeout: -1` + `start.sh -f` 让 Proxy 带病启动、延迟建池。
- [`进阶` · ZooKeeper 集群仲裁（Ensemble）、ZAB 协议、端口与四字命令健康检查](#zk-ensemble-quorum) —— 3 个 ZooKeeper 节点组成 Ensemble，用 ZAB 原子广播协议保证元数据强一致，2181 提供客户端服务、2888 节点间复制、3888 选举投票；ruok 命令用于健康探活。

---

<a id="ss-logic-db-storage-unit"></a>

## 逻辑库、存储单元（Storage Unit）与 ShardingSphere 规则模型

- **难度层级**：`基础`　**标签**：`逻辑库`、`存储单元`、`数据分片抽象`
- **本方案落地位置**：`deploy/shardingsphere/conf/database-mnd.yaml:6-90`

**一句话定义**：应用连接的是 Proxy 暴露的逻辑库 `mnd-health`，Proxy 把逻辑 SQL 路由到一个或多个真实数据库（存储单元 mgr_a、read_a1 等），应用无需关心后端物理拓扑。

### 1. 核心原理与机制详解

ShardingSphere 的核心抽象是 **数据库虚拟化（Database Virtualization）**，用三层概念把“应用看到的库”与“物理部署的库”解耦：

1. **逻辑库（Database / `databaseName`）**：对应用而言，它以为自己在连一个普通的 MySQL 库（如 `mnd-health`），用普通 MySQL JDBC 驱动连接 Proxy 的 3307 端口即可。Proxy 自己实现了一套 MySQL 服务端协议（握手包、Auth Packet、COM_QUERY、ResultSet 编码）。
2. **存储单元（Storage Unit，真实数据源）**：5.2+ 版本对原 `dataSource` 概念的规范化命名，指 Proxy 背后实际连接的某个 MySQL 实例连接池（如 `mgr_a` 指向 `jdbc:mysql://mysql-a-m:3306/...`，`read_a1` 指向 `mysql-a-s1`）。每个存储单元对应后端连接池中的一组真实物理连接。
3. **规则（Rules）**：决定一条 SQL 应该发往哪些存储单元、以什么顺序执行的策略集合。常见规则类型：
   - **读写分离规则（`!READWRITE_SPLITTING`）**：按 SQL 类型路由——`SELECT` 走读源列表（负载均衡挑一个），`INSERT/UPDATE/DELETE/DDL` 走写源。
   - **数据分片规则（`!SHARDING`）**：按分片键（如体检套餐订单按 `order_id % 4`）把数据分散到多个库表，一条 SQL 若跨多个分片会被改写为多条物理 SQL 并发执行再归并结果（Merge）。
   - **单表规则（`!SINGLE`）**、**广播表规则**、**影子库规则**（压测隔离）。

在纯读写分离场景下，逻辑库里的表在 7 个物理库中**结构完全相同**，只是读写被分流到了不同物理实例。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/shardingsphere/conf/database-mnd.yaml`：`databaseName: __MND_DB_NAME__`（启动时替换为 `mnd-health`）。
- `dataSources` 下定义了 7 个存储单元：`mgr_a`（mysql-a-m）、`mgr_b`（mysql-b-m）、`mgr_c`（mysql-quorum）3 个 MGR 成员，以及 `read_a1/a2/b1/b2` 4 个异步只读副本。
- 注意 `mgr_a` 初始写池绑定的是 `mysql-a-m` 容器——这看起来像是“把写库写死成 `mysql-a-m`”，**但只是冷启动初始值**！文件顶部注释写明：“初始规则只是冷启动兜底；运行时由 ha-controller 通过 DistSQL 在线改写并经 ZK 同步到所有 Proxy。”真正修 PRD K2 的关键就在这里：当主库切到 `mysql-b-m`，`ha-controller` 会把规则的 `writeDataSourceName` 动态改为 `mgr_b`，而不是去改 `mgr_a` 的 URL。

### 3. 常见误区、故障陷阱与排障要点

- 误以为 Proxy 会自动感知 MGR 内部谁是主库并改写 `dataSources.mgr_a.url`：ShardingSphere 内核**不会自己去查 `performance_schema` 做 MGR 主备识别**（那是 MySQL Router / InnoDB Cluster 的能力，ShardingSphere 依赖外部规则或自定义负载均衡策略）。所以必须外挂 `ha-controller` 联动！
- 应用 JDBC URL 里若写了具体的表名后缀（如 `mnd-health_0`）而不是逻辑库名 `mnd-health`，Proxy 找不到逻辑库会报 `Unknown database 'mnd-health_0'`。

### 4. 知识扩展与进阶演进

- **MySQL Router vs ShardingSphere-Proxy**：MySQL Router 是官方轻量级透明代理，原生集成 InnoDB Cluster 元数据缓存，能自己感知 MGR 主备（Read/Write Port 6446、Read-Only Port 6447 自动切换），但**没有读写分离规则链、分库分表、SQL 审计与 DistSQL 治理能力**。
- **MySQL InnoDB Cluster 集成 ShardingSphere**：ShardingSphere 官方文档专门有“与 MySQL InnoDB Cluster 集成”章节——Proxy 支持配置 `primaryReplicaQuery` 或通过外部发现对接，体现社区对 MGR 路由的通用解法是“元数据发现服务（MCP / 自研控制器）+ DistSQL”。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [5.5 `!READWRITE_SPLITTING` 新语法精解与常见报错排查](#ss-rws-rule-55)
- [控制器模式（Reconcile Loop）：Observe → Diff → Act 自愈闭环](./04-ha-controller-design.md#ha-reconcile-loop)
- [ShardingSphere-Proxy 与 ShardingSphere-JDBC 架构选型对比](#ss-proxy-vs-jdbc)
- [单主模式 vs 多主模式、写冲突认证与 `member_weight` 选主优先级](./02-mysql-mgr-gtid.md#mysql-single-primary)

<a id="ss-proxy-vs-jdbc"></a>

## ShardingSphere-Proxy 与 ShardingSphere-JDBC 架构选型对比

- **难度层级**：`基础`　**标签**：`架构选型`、`Proxy模式`、`JDBC模式`、`服务治理`
- **本方案落地位置**：`deploy/shardingsphere/conf/global.yaml, deploy/haproxy/haproxy.cfg`

**一句话定义**：Proxy 独立部署对语言透明、集中治理路由规则，但多一跳网络与连接池两层管理；JDBC 嵌入应用进程无额外网络跳转，但仅限 Java 且规则升级需改应用配置。

### 1. 核心原理与机制详解

ShardingSphere 提供两种部署形态（社区简称 ShardingSphere-JDBC 与 ShardingSphere-Proxy，也可混合使用）：

**1. ShardingSphere-JDBC（Client 端模式 / 轻量级 Java 框架）**
- 定位：以 `jar` 包形式嵌入应用进程，伪装成普通 JDBC 驱动（如 `org.apache.shardingsphere.driver.ShardingSphereDriver`），在应用本地完成 SQL 解析、路由改写、执行与归并。
- 优点：无任何额外网络转发跳转（直连后端 MySQL），延迟最低；无需维护 Proxy 集群的容量与可用性；后端连接池数量就是应用实例数 × 每池连接数。
- 缺点：**只支持 Java 语言**（JDBC 规范绑定 JVM）；每个应用实例都直接连后端所有 MySQL 分片/读写库，若后端是复杂 MGR 切主，改路由得改应用配置中心并触发每个实例刷新；权限管控分散。

**2. ShardingSphere-Proxy（独立代理服务模式）**
- 定位：用 Java（基于 Netty 实现 MySQL 前端协议）写一个独立数据库代理进程，客户端（任何语言）像连普通 MySQL 一样连它。
- 优点：
  - **语言无关**：Python、Go、PHP、Node 都能直接用；
  - **连接收敛（Connection Concentration）**：几百个应用实例（或大量短连接客户端）连接 Proxy，Proxy 内部每个存储单元只维护固定大小（如 `maxPoolSize: 20/30`）的 MySQL 连接池，保护后端 MySQL `max_connections` 不被打爆；
  - **集中治理**：一条 DistSQL 改规则，所有 Proxy 实例立刻同步生效，无需重启或滚动发布应用；
  - 支持 MySQL 与 PostgreSQL/openGauss 多协议前端（`proxy-frontend-database-protocol-type`）。
- 缺点：多一跳 TCP 转发（增加约 0.3–2ms 延迟与 Netty 序列化 CPU 开销）；Proxy 自身变成需要高可用保障的关键基础设施（所以本方案部署 2 个 Proxy 实例 + HAProxy 负载均衡）。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

本方案选择 **Proxy 双实例（`sharding-proxy-1`、`sharding-proxy-2`）+ HAProxy 统一入口 + Spring Boot JDBC 普通 `mysql-connector-j`** 的原因：
- 业务要求切主后写路由**无需重启后端 Spring Boot 应用即可在线切换**（若用 JDBC 嵌入模式改主库 URL 池映射，所有业务线程持有的旧 HikariDataSource 连接引用需要原子替换或重启，极易踩坑）；Proxy 模式下 Spring Boot 永远只连 `jdbc:mysql://haproxy-proxy:3307/mnd-health`，完全无感！
- 便于 DBA 用普通 mysql 客户端连上 `proxy_admin` 账号执行 DistSQL 排障（`SHOW READWRITE_SPLITTING RULES`）。
- 全局参数 `global.yaml` 中 `proxy-frontend-max-connections: 4096`（前端允许 4096 个客户端连接）而后端每个存储单元池仅 20–30 连接，正是连接收敛参数的直接体现。

### 3. 常见误区、故障陷阱与排障要点

- **两层超时叠加放大**：客户端 → HAProxy → Proxy（Netty）→ 后端 MySQL，每一层都有 connect/read/idle timeout。若 Proxy 前端 idle timeout 设得比 HAProxy 的 `timeout server 3600s` 短，或 HAProxy 先超时断开而 Proxy 不知道，会积累半开连接。本方案 `proxy-frontend-connection-idle-timeout: 1800`（秒），HAProxy client/server timeout 设为 3600s，HAProxy 长于 Proxy，保证由更懂 MySQL 会话状态的 Proxy 先主动关闭。
- Proxy 单实例承担全站连接时，若后端未做反代而直连某个 Proxy 容器 IP，单容器重启就断全站——必须前面套 HAProxy。

### 4. 知识扩展与进阶演进

- **同类产品全景**：MyCat2（老牌国产分库分表代理）、ProxySQL（C++ 实现的高性能 MySQL 代理，内置 Hostgroup 读写分离与 ping 监控自动剔除后端，但不懂 MGR Paxos 细节，需配合外部脚本更新 hostgroup）、Vitess（复杂分片方案）、MaxScale（MariaDB 官方代理，原生深度支持 MGR Monitor 自动改路由——如果只用读写分离，MaxScale 或 ProxySQL 也是强候选）。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [逻辑库、存储单元（Storage Unit）与 ShardingSphere 规则模型](#ss-logic-db-storage-unit)
- [L4 传输层代理（HAProxy TCP）与 L7 应用层代理（Nginx HTTP）的分工](./08-gateway-haproxy-nginx.md#l4-vs-l7-proxy)
- [Proxy 后端连接池隔离、`initializationFailTimeout: -1` 与 `-f` 强制启动容错](#ss-pool-failfast)
- [HAProxy 健康检查阈值、`inter/fall/rise` 防抖动与长连接超时参数](./08-gateway-haproxy-nginx.md#haproxy-health-balance)
- **反向延伸（其他知识域中被引用于此）**：
  - [L4 传输层代理（HAProxy TCP）与 L7 应用层代理（Nginx HTTP）的分工](./08-gateway-haproxy-nginx.md#l4-vs-l7-proxy)

<a id="ss-5-5-config-layout"></a>

## ShardingSphere-Proxy 5.5 配置文件体系变革与 SnakeYAML 自定义标签

- **难度层级**：`进阶`　**标签**：`5.5.2`、`global.yaml`、`SnakeYAML`、`配置兼容`
- **本方案落地位置**：`deploy/shardingsphere/conf/global.yaml, deploy/shardingsphere/proxy-entrypoint.sh`

**一句话定义**：5.5.x 废弃了旧版 server.yaml / config-*.yaml 文件名，改用 global.yaml 和 database-<逻辑库名>.yaml；读写分离 YAML 根标签用 !READWRITE_SPLITTING 而非嵌套 rules 写法。

### 1. 核心原理与机制详解

ShardingSphere-Proxy 在 **5.5.0（2024 年发布）做了一次颠覆性的配置结构重构**，大量网上流传的 5.3/5.4 教程直接照抄会启动失败：

| 维度 | 5.4 及更早版本 | 5.5.x（本方案 5.5.2） |
| --- | --- | --- |
| 服务端全局配置文件 | `conf/server.yaml` | `conf/global.yaml` |
| 数据库/规则配置文件 | `conf/config-xxx.yaml` | `conf/database-<databaseName>.yaml` |
| 读写分离规则顶层结构 | `rules: - !READWRITE_SPLITTING` 下可混写旧字段 | `rules: - !READWRITE_SPLITTING` 下用 `dataSourceGroups` + `loadBalancers` |
| 读写分离负载均衡引用 | `loadBalanceStrategy` 或内嵌 strategy | `loadBalancerName` 引用同级 `loadBalancers` 中定义的算法名 |

**SnakeYAML 自定义标签（Tag）机制原理**：
`!READWRITE_SPLITTING` 并不是数据库语法，而是 **SnakeYAML 的本地类型标签（Local Tag）**。ShardingSphere 启动时用自定义的 `YamlRuleConfigurationSwapper` 与 `ConstructYamlConfiguration`（继承 `Constructor`）扩展 SnakeYAML：
- SnakeYAML 读到 `rules:` 列表里以 `- !READWRITE_SPLITTING` 开头的块时，看到这个 tag 字符串，通过反射查找在 `ShardingSphereYamlConstructor` 中注册的构造器（`ReadWriteSplittingRuleConfigurationYaml` 类），把缩进的子映射转成对应的 Java POJO 对象。
- 这就是为什么你直接用 Python `yaml.safe_load` 解析这个文件会报 `could not determine a constructor for the tag '!READWRITE_SPLITTING'`——因为通用解析器不知道这个标签对应什么 Java/Python 类。

**全局配置文件 `global.yaml` 三大块**：
1. `mode`：`type: Cluster` + `repository: {type: ZooKeeper, props: ...}`。`props` 里是 Curator/ZooKeeper 客户端参数（如 `server-lists`、`namespace`、`retryIntervalMilliseconds`——注意这里属性名是 **camelCase**，而下方 `props` 顶层属性表用 **kebab-case**，这是官方不同模块转换器的差异，抄错大小写会不生效！）。
2. `authority`：Proxy 登录用户白名单（`user: name@%`、`password`、`admin: true/false`——`admin: true` 才允许执行 `ALTER` 类 DistSQL！）与 `privilege` 权限模型。
3. `props`：全局运行参数（kebab-case），如 `sql-show`、`proxy-frontend-executor-size`、`kernel-executor-size`。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `docker-compose.yml:479-480` 把宿主机模板挂载到 `/opt/ss-templates/`（只读），再由 `proxy-entrypoint.sh` 复制到 tmpfs `/tmp/ss-conf/` 并重命名为 `global.yaml` 和 `database-mnd.yaml` 两个官方识别文件名（`database-` 后面的文件名不影响内部库名识别，官方按文件内容 `databaseName` 字段注册逻辑库，但命名规范以 `database-` 开头）。
- `proxy-entrypoint.sh` 调用 `start.sh -a 0.0.0.0 -p 3307 -c "${CONF_DIR}" -f`：`-c` 指定配置目录（默认 `/opt/shardingsphere-proxy/conf`），因为放 tmpfs 里避免明文密码留在容器镜像层，所以必须显式用 `-c` 指向 `/tmp/ss-conf`。
- `global.yaml` 中 `authority.users` 配了两个账号：`proxy_admin`（`admin: true`，用于 `ha-controller` 连入执行 DistSQL）和 `mnd_app`（`admin: false`，给后端业务连接）。

### 3. 常见误区、故障陷阱与排障要点

- 从老教程复制 `server.yaml` 放进 5.5.2 的 `conf/` 目录，启动时 Proxy 报 `FileNotFoundException: global.yaml` 或读取默认空配置。
- `authority.users` 里的 `user: mnd_app@%` 中 `@%` 是必需的（表示允许任意来源主机连接这个账号），漏写 `@%` 或写成 `'mnd_app'@'%'` 带引号导致格式解析异常。
- 在 `global.yaml` 里把业务库密码也写成明文并提交到 Git——本方案所有密码字段全是 `__XXX_PASSWORD__` 占位符，运行期从 Docker secret 注入替换。

### 4. 知识扩展与进阶演进

- **5.5 存储单元与规则解耦的演进方向**：ShardingSphere 正在推进把 `dataSources` 的池配置与规则彻底分离成 `storageUnits` 元数据模型（在 DistSQL 里体现为 `REGISTER STORAGE UNIT` / `ALTER STORAGE UNIT`），通过 `SHOW STORAGE UNITS FROM <db>` 查看。未来可以只注册存储单元连接信息、再独立调整路由规则而不必重写池参数。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [5.5 `!READWRITE_SPLITTING` 新语法精解与常见报错排查](#ss-rws-rule-55)
- [Proxy Cluster 模式、ZooKeeper 元数据持久化与“改本地 YAML 重启回退”陷阱](#ss-cluster-mode-zk)
- [DistSQL 体系、`ALTER READWRITE_SPLITTING RULE` 语法与执行上下文](#ss-distsql)
- [Docker Secrets 挂载机制、`_FILE` 约定与官方 Entrypoint `file_env`](./01-docker-compose-engineering.md#docker-secrets)

<a id="ss-rws-rule-55"></a>

## 5.5 `!READWRITE_SPLITTING` 新语法精解与常见报错排查

- **难度层级**：`实战`　**标签**：`dataSourceGroups`、`loadBalancers`、`读写分离YAML`
- **本方案落地位置**：`deploy/shardingsphere/conf/database-mnd.yaml:90-105, deploy/tools/ha_controller.py:568-580`

**一句话定义**：5.5 读写分离由 dataSourceGroups（writeDataSourceName + readDataSourceNames）与同级 loadBalancers 组成，旧的 dataSources 列表或 WEIGHTED_ROUND_ROBIN 枚举值会导致解析报错。

### 1. 核心原理与机制详解

本方案 `database-mnd.yaml` 中的规则块是 5.5.2 官方模板的标准写法：

```yaml
rules:
  - !READWRITE_SPLITTING
    dataSourceGroups:
      mnd_group:
        writeDataSourceName: mgr_a
        readDataSourceNames:
          - read_a1
          - read_a2
          - read_b1
          - read_b2
        transactionalReadQueryStrategy: PRIMARY
        loadBalancerName: round_robin
    loadBalancers:
      round_robin:
        type: ROUND_ROBIN
```

逐字段拆解与原理：
1. `dataSourceGroups` 是一个 Map，key 就是 **读写分离规则名**（本方案叫 `mnd_group`，对应 `PROXY_RWS_GROUP` 环境变量）。一个逻辑库可以定义多个规则组，但单库单组最清晰（多组需要配合库表前缀绑定）。
2. `writeDataSourceName`：必须是字符串（单个存储单元名）。**注意这里只能填一个存储单元名**，当写主从 `mysql-a-m` 切到 `mysql-b-m` 时，`ha-controller` 改的就是这个值（`mgr_a` → `mgr_b`）。
3. `readDataSourceNames`：字符串数组（1 到 N 个读存储单元名）。当后端某个读副本宕机或延迟高时，`ha-controller` 把它从该列表里**摘掉**（而不是关闭整个存储单元连接池，池还保留着，恢复后加回来）。
4. `loadBalancerName: round_robin` 与同级 `loadBalancers`：负载均衡器采用 **“定义与引用分离”** 的命名引用模式——下方 `loadBalancers` 字典的 key（`round_robin`）是自定义名字，`type: ROUND_ROBIN` 才是枚举算法类型。支持的类型枚举是 `ROUND_ROBIN`（轮询）、`RANDOM`（随机）、`WEIGHT`（按权重轮询/随机，需另配 `props.weight`）。
5. `transactionalReadQueryStrategy`：取值 `PRIMARY`、`PRIMARY_FOR_SINGLE`、`NOT_ALLOWED`。`PRIMARY` 表示只要当前连接处于未提交事务中（执行了 `BEGIN` 或 `SET autocommit=0` 且未 commit/rollback），该事务内的所有 `SELECT` 都路由到写源（PRIMARY），保证事务内一致性。

**为什么 DistSQL 与 YAML 结构一一对应**：
`ALTER READWRITE_SPLITTING RULE mnd_group (WRITE_STORAGE_UNIT=mgr_a, READ_STORAGE_UNITS(read_a1,read_a2), TYPE(NAME="ROUND_ROBIN"))` 正是上面这棵 YAML 树的文本投影——DistSQL 解析器（基于 ANTLR4 语法文件 `ReadwriteSplittingRAL.g4`）把 SQL 语句解析成 AST 后，在内存里构造出同一个 `ReadwriteSplittingRuleConfiguration` 对象，再序列化成 YAML 写入 ZooKeeper。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/shardingsphere/conf/database-mnd.yaml` 严格按 `dataSourceGroups` + `loadBalancers` 同级嵌套编写，负载均衡 `type: ROUND_ROBIN`。
- `ha_controller.py:570-577` 动态拼装 DistSQL 时显式带 `TYPE(NAME="ROUND_ROBIN")`：因为 ALTER 语句会**整体替换该规则配置对象**（不是部分 patch），如果不写 `TYPE(...)` 或 `transactionalReadQueryStrategy`，需要注意部分字段可能被重置为默认值！（本方案初始 YAML 配了 `transactionalReadQueryStrategy: PRIMARY`，执行 `ALTER READWRITE_SPLITTING RULE` 后实测校验中建议用 `SHOW READWRITE_SPLITTING RULES` 确认该属性仍保留，这是升级运维时的一个核查点——下文 pitfall 详述。）

### 3. 常见误区、故障陷阱与排障要点

1. **旧字段误用**：5.4 教程写 `dataSources: - name: ...` 或 `staticStrategy` / `roundRobin` 嵌套块，在 5.5 会报 `Cannot find yaml configuration swapper` 或 `NullPointerException`。
2. **ALTER 部分覆盖风险**：`ALTER READWRITE_SPLITTING RULE` 语义是“替换这条规则”。如果 SQL 里不带 `transactionalReadQueryStrategy`，不同小版本对未提供字段的回填策略可能把 `transactionalReadQueryStrategy` 恢复成默认 `NOT_ALLOWED` 或保留——**高可用脚本上线前必须在目标版本实测执行一次 `SHOW READWRITE_SPLITTING RULES` 验证**（这是本方案静态交付尚未实机跑容器的一个关键验证项）。
3. `readDataSourceNames` 不能为空数组 `[]`：语法解析会失败，所以 `ha-controller` 在无健康副本时传 `[write_ds]`（主库）而不是空列表——这既是降级策略，也巧妙避开了空列表语法报错！
4. 枚举值乱写：把 `ROUND_ROBIN` 写成 `WEIGHTED_ROUND_ROBIN`（ShardingSphere 里没有这个枚举，只有 `ROUND_ROBIN` 和 `WEIGHT`）会直接抛 `Enum value not found`。

### 4. 知识扩展与进阶演进

- **读写分离的自动延迟规避增强**：ShardingSphere 内核有 `primary_for_single`（单语句读主）与事务读主策略，但对于非事务的普通 HTTP 请求（Spring MVC 默认 `@Transactional` 不包裹 GET 请求，`autocommit=true`），`transactionalReadQueryStrategy: PRIMARY` **不会生效**——普通 `SELECT` 还是走从库。因此真正防脏读依赖两点：副本延迟探活（延迟 > 30s 摘除）和强一致接口在应用层加 `@Transactional` 或使用 Hint 强制走主。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [`transactionalReadQueryStrategy: PRIMARY` 与主从延迟下的“写后读一致”](#ss-transactional-read)
- [DistSQL 体系、`ALTER READWRITE_SPLITTING RULE` 语法与执行上下文](#ss-distsql)
- [读写分离优雅降级：无健康读副本时读流量切回主库](./04-ha-controller-design.md#ha-read-degradation)
- [MGR 五种事务一致性级别与 K4（EVENTUAL 丢事务/脏读）修复](./02-mysql-mgr-gtid.md#mysql-consistency-level)

<a id="ss-transactional-read"></a>

## `transactionalReadQueryStrategy: PRIMARY` 与主从延迟下的“写后读一致”

- **难度层级**：`进阶`　**标签**：`写后读一致性`、`主从延迟`、`事务内读主`、`体验问题`
- **本方案落地位置**：`deploy/shardingsphere/conf/database-mnd.yaml:98-100, deploy/mysql/conf/base-mgr.cnf:43`

**一句话定义**：普通主从延迟下用户刚付款/改预约立刻刷新页面却看到旧状态；开启事务内读主策略让所有未提交事务内的 SELECT 强制走主库，避免事务内脏读。

### 1. 核心原理与机制详解

**主从延迟导致的经典“鬼故事”**：
1. 用户在体检预约页点击“取消预约”，后端开启 Spring `@Transactional`，执行 `UPDATE appointment SET status='CANCELLED' WHERE id=123`，写库在 MGR PRIMARY 成功，事务提交返回 200 OK。
2. 前端立刻发起 `GET /appointment/123` 查询最新状态。如果这条 `SELECT` 是独立的新事务（autocommit=true，Spring 非 `@Transactional` 的查询方法默认不开启长事务），Proxy 把它路由到某个异步副本 `mysql-a-s1`。
3. 该副本此时落后主库 0.8 秒，查出来状态还是 `'BOOKED'`——用户看到“取消失败”或余额没变，于是重复点击！

`transactionalReadQueryStrategy` 策略控制 **同一个数据库会话/事务内的读请求** 走哪里：
- `NOT_ALLOWED`（默认）：事务内也不保证走主，普通 SELECT 照常走读库。
- `PRIMARY`：只要连接绑定的当前事务开启了（如 Spring `@Transactional` 触发的 `setAutoCommit(false)`），后续所有 SELECT 全部路由到写库（写源）。这能保证**事务内部**不会出现“先 UPDATE 自己某字段，再 SELECT 回来发现是旧值”的 ACID 一致性破坏。
- `PRIMARY_FOR_SINGLE`：更宽松，仅针对单条查询语句特殊处理。

但注意它的边界（前面已提及）：**它管不到事务提交之后的新查询**。跨事务的“写后读一致（Read-Your-Writes Consistency）”在业界有三种成熟解法：
1. **业务层 Hint 强制主库**：对支付状态查询、订单详情首屏接口显式指定读主库（ShardingSphere-JDBC 提供 `HintManager.getInstance().setWriteRouteOnly()`；Proxy 模式下可用 DistSQL Hint 或在应用侧加一个专门的 `DataSource` 直连写入口，或利用 Proxy 的 Hint 路由）。
2. **缓存兜底（Cache-Aside + 延迟双删/延迟消息）**：刚写的数据在 Redis 缓存短 TTL（如 5 秒），读请求优先读缓存拿到最新状态，等从库追平后缓存再过期回源读从库。
3. **GTID 等待（`WAIT_FOR_EXECUTED_GTID_SET`）**：从库执行 `SELECT WAIT_FOR_EXECUTED_GTID_SET('主库刚提交的GTID', timeout)` 阻塞等待回放完指定 GTID 再查询——一致性最精确，但增加一次往返开销。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `database-mnd.yaml` 配置 `transactionalReadQueryStrategy: PRIMARY`，注释说明“事务内读强制走主库（PRIMARY），规避读写延迟导致‘刚写后读不到’”。
- 体检名额扣减核心链路（PRD R-01）：Redis Lua 先扣名额（强一致内存操作），再落库。支付回调、状态流转接口务必在事务内操作或查询主库。
- MGR 侧 `BEFORE_ON_PRIMARY_FAILOVER`（`base-mgr.cnf`）保证切主后写库本身的数据是完整的，Proxy 侧 `transactionalReadQueryStrategy: PRIMARY` 保证连接会话内读一致——**中间件规则 + 数据库一致性参数是互相配合的两道防线**。

### 3. 常见误区、故障陷阱与排障要点

- 开发以为配了 `PRIMARY` 策略全站读都从主库走，结果压测发现读从库依然返回旧数据——查了半天发现查询接口没加 `@Transactional`（Spring 声明式事务只包住标注了的方法）。务必理解策略字面意思：“**事务性**查询策略”。

### 4. 知识扩展与进阶演进

- **ShardingSphere Hint 在 Proxy 中的使用**：Proxy 支持通过 SQL Hint（特殊注释语法或 `/* SHARDINGSPHERE_HINT: WRITE_ROUTE_ONLY */` 类似机制，具体语法随版本演进，以 `5.5.2 docs/user-manual/shardingsphere-proxy/usage/hint` 为准）强制单次查询路由主库，避免为几个核心接口额外建数据源。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [5.5 `!READWRITE_SPLITTING` 新语法精解与常见报错排查](#ss-rws-rule-55)
- [MGR 五种事务一致性级别与 K4（EVENTUAL 丢事务/脏读）修复](./02-mysql-mgr-gtid.md#mysql-consistency-level)
- [支撑高并发预约的 MySQL 内功：B+Tree 索引、MVCC、间隙锁与事务隔离级别](./10-security-compliance-business.md#mysql-index-transaction)
- [读写分离优雅降级：无健康读副本时读流量切回主库](./04-ha-controller-design.md#ha-read-degradation)
- **反向延伸（其他知识域中被引用于此）**：
  - [MGR 五种事务一致性级别与 K4（EVENTUAL 丢事务/脏读）修复](./02-mysql-mgr-gtid.md#mysql-consistency-level)
  - [支撑高并发预约的 MySQL 内功：B+Tree 索引、MVCC、间隙锁与事务隔离级别](./10-security-compliance-business.md#mysql-index-transaction)
  - [微信支付回调幂等、预约订单状态机与分布式幂等设计模式](./10-security-compliance-business.md#wechat-idempotency-distributed)

<a id="ss-cluster-mode-zk"></a>

## Proxy Cluster 模式、ZooKeeper 元数据持久化与“改本地 YAML 重启回退”陷阱

- **难度层级**：`进阶`　**标签**：`Cluster模式`、`ZooKeeper Watch`、`配置优先级`
- **本方案落地位置**：`deploy/shardingsphere/conf/global.yaml:1-17, deploy/tools/ha_controller.py:568-580`

**一句话定义**：Cluster 模式下 Proxy 把规则元数据写入 ZooKeeper 持久节点并通过 Watch 实时感知其他实例变更；当 ZK 已有数据时，重启时以 ZK 为准而非本地 YAML，直接改本地文件重启会被“回滚”。

### 1. 核心原理与机制详解

**Standalone 模式 vs Cluster 模式**：
- **Standalone 模式**（单机内存模式，适合本地开发）：规则存在 Proxy 进程内存里，改了只在当前实例生效，重启丢失；多个 Proxy 实例之间规则互不同步。如果 `ha-controller` 改 Proxy-1，Proxy-2 还是旧规则，HAProxy 把写请求轮流发给 Proxy-2 就写到了旧主上！
- **Cluster 模式**：所有 Proxy 实例连同一个 ZooKeeper（集群 Ensemble），元数据存放在 ZooKeeper 的一个命名空间下（本方案 `namespace: mnd-shardingproxy`）。在 ZK 的树形目录结构中，大致层级为：
  `/mnd-shardingproxy/<version>/metadata/<databaseName>/rules/readwrite_splitting/<ruleName>`（具体路径深度随 5.5 内部 `MetadataNode` 常量类定义，**属于私有实现细节，不要手工拼路径改 ZK！**）

**ZooKeeper 数据监听（Watch）与持久节点机制**：
1. **znode 类型**：ZK 节点分为持久节点（Persistent，客户端断开也不会消失）、临时节点（Ephemeral，创建它的客户端会话 Session 过期后自动被 ZK 删除——ZK 常用来表示服务在线状态，注意 ShardingSphere 的**规则元数据**是持久节点，重启 Proxy 不丢规则）、顺序节点（Sequential，用于分布式锁排队）。
2. **Watch 机制**：Proxy 启动时对所有规则节点调用 `getData(..., watcher)` 注册监听器。当 `ha-controller` 通过任一 Proxy 执行 `ALTER READWRITE_SPLITTING RULE`，该 Proxy 更新自己内存规则，并把新规则序列化成 YAML 字符串 `setData` 写入 ZK；ZK 服务端原子提交（ZAB 共识写）后向所有订阅了该路径的其他 Proxy 发送 `NodeDataChanged` 事件，其他 Proxy 的事件回调线程收到通知后**反序列化新 YAML 并热替换内存中的路由引擎（Rule Configuration Manager）**——全程毫秒级、无需重启进程！

**配置优先级铁律（“回退”陷阱根源）**：
当 Cluster 模式下 Proxy 启动时，如果 ZK 命名空间里**已经存在**逻辑库的元数据，ShardingSphere 认为 ZK 才是单一事实来源（Single Source of Truth），**会用 ZK 中的规则覆盖本地 `database-mnd.yaml`**（或者仅在初始化时发现 ZK 无该规则才把本地 YAML 导入 ZK）。

**重要运维推论**：`ha-controller` 把 `writeDataSourceName` 改成 `mgr_b` 后，宿主机上 `deploy/shardingsphere/conf/database-mnd.yaml` 模板里**仍然是旧的 `writeDataSourceName: mgr_a`**。因为重启时以 ZK 为准，这不会造成生产回滚；**但如果某天 ZK 数据目录被清空重建**（比如执行 `docker compose down -v` 误删了 `zk-*-data` 卷！），Proxy 重启就会重新加载本地模板里的初始兜底规则（`mgr_a`）——若此时主库实际是 `mysql-b-m`，写流量就会先错误打到 `mgr_a`（只读或不可写）上，直到 `ha-controller` 下一轮（3 秒内）纠正！这就是为什么初始模板合理，以及绝不能让 ZK 与数据库持久卷一起随便清空的原因。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `global.yaml`：`mode: {type: Cluster, repository: {type: ZooKeeper, props: {namespace: mnd-shardingproxy, server-lists: "zk-1:2181,zk-2:2181,zk-3:2181", ...}}}`。
- `docker-compose.yml:481-489`：每个 Proxy `depends_on` 3 个 ZK 节点全部 `service_healthy`，保证启动时 ZK 法定人数可用（3 节点至少 2 个在线）。
- `global.yaml` 中 `props` 配了 `retryIntervalMilliseconds: 500, maxRetries: 5, timeToLiveSeconds: 60`（Curator 连接重试间隔、最大重试次数、会话超时时间）。
- 模板文件注释特意写：“初始规则只是冷启动兜底；运行时由 ha-controller 通过 DistSQL 在线改写并经 ZK 同步到所有 Proxy。”
- 在 `ha_controller.py` 中刻意**不直接操作 ZK API 改 znode**，而是连 `haproxy-proxy:3307` 用 MySQL 协议执行 DistSQL——避免直接写 ZK 内部私有路径、避免序列化格式不兼容、避免漏发事件通知。

### 3. 常见误区、故障陷阱与排障要点

- **运维手工排障误区**：发现 Proxy 路由不对，直接 SSH 到服务器改 `./deploy/shardingsphere/conf/database-mnd.yaml` 然后 `docker compose restart sharding-proxy-1`——重启后发现“改了没生效”或瞬间被 `ha-controller` 的下一轮巡检覆盖回去！正确姿势是用 DistSQL 改，或者先理解 `ha-controller` 才是动态路由的唯一驱动者（想持久化初始默认值，改模板同时要改 `DS_MAP` 映射逻辑）。
- ZK 三节点全部挂载独立持久卷 `zk-1-data`/`zk-1-datalog`（事务日志 dataLogDir 与快照 dataDir 分离有助于磁盘 IO 性能，见 294-297 行），`ZOO_AUTOPURGE_SNAPRETAINCOUNT=5` 与 `PURGEINTERVAL=24` 防止 ZK 快照文件堆积撑爆磁盘。

### 4. 知识扩展与进阶演进

- **Curator 与 Watch 重连（Cache）机制**：原生 ZK Watch 是一次性的（触发一次后必须重新注册），而 Curator Framework（ShardingSphere 底层客户端）的 `PathChildrenCache` / `NodeCache` 实现了持久缓存监听，断线重连后自动重新拉取全量数据重建本地缓存——这保证了 Proxy 在 ZK 短暂重启后仍能自动恢复同步。
- **分布式配置中心类比**：Nacos、Apollo、Consul KV 与 ZooKeeper 在此扮演的角色完全相同（AP 型 Nacos 更偏推送通知，ZK 强一致 CP 型）。ShardingSphere 也支持 `repository.type` 配成其他实现（如 etcd/Consul 插件）。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [ZooKeeper 集群仲裁（Ensemble）、ZAB 协议、端口与四字命令健康检查](#zk-ensemble-quorum)
- [DistSQL 体系、`ALTER READWRITE_SPLITTING RULE` 语法与执行上下文](#ss-distsql)
- [控制器模式（Reconcile Loop）：Observe → Diff → Act 自愈闭环](./04-ha-controller-design.md#ha-reconcile-loop)
- [ShardingSphere-Proxy 5.5 配置文件体系变革与 SnakeYAML 自定义标签](#ss-5-5-config-layout)

<a id="ss-distsql"></a>

## DistSQL 体系、`ALTER READWRITE_SPLITTING RULE` 语法与执行上下文

- **难度层级**：`实战`　**标签**：`DistSQL`、`ALTER规则`、`ANTLR4`、`管理账号`
- **本方案落地位置**：`deploy/tools/ha_controller.py:564-580, deploy/shardingsphere/conf/global.yaml:19-30`

**一句话定义**：DistSQL 是 ShardingSphere 专用的 SQL 方言（RAL/RQL/RDL），用于在线查看和修改规则；执行 ALTER 时必须使用 admin 账号并在连接中指定逻辑库名，否则报“无库上下文”错误。

### 1. 核心原理与机制详解

**DistSQL（Distributed SQL）** 是 ShardingSphere 设计的操作接口语言，让 DBA 和自动化工具像写 SQL 一样管理分布式中间件。它分为三大类：
- **RQL（Resource & Rule Query Language，查询语言）**：`SHOW READWRITE_SPLITTING RULES`、`SHOW STORAGE UNITS`、`SHOW RULES USED TABLE ...`。用于查询当前生效的规则与存储单元连接池状态。
- **RAL（Resource & Rule Alter Language，变更语言）**：`ALTER READWRITE_SPLITTING RULE ...`、`CREATE SHARDING TABLE RULE ...`、`SET READWRITE_SPLITTING RULE ...`（设置 Hint 强制读主）。**`ha-controller` 使用的就是 RAL 中的 ALTER**。
- **RDL（Resource Definition Language，资源定义语言）**：`REGISTER STORAGE UNIT ...`、`ADD ...`、`DROP STORAGE UNIT ...`——管理底层数据源连接定义。

**执行上下文（Schema Context）的关键坑**：
ShardingSphere-Proxy 同时可以托管多个逻辑库。当客户端执行 `ALTER READWRITE_SPLITTING RULE ...` 时，Proxy 需要知道你要改**哪个逻辑库**下的规则组（因为每个逻辑库下都可能有个叫 `mnd_group` 的规则）：
- 方式一（推荐）：在 JDBC 连接 URL 中直接带上数据库名 `jdbc:mysql://haproxy-proxy:3307/mnd-health`（对应 `mysql.connector.connect(..., database=DB_NAME)`）——MySQL 协议握手阶段就会发送 `COM_INIT_DB` 选择默认 Schema。
- 方式二：先连上 Proxy（不指定库），再执行 `USE mnd-health;`，然后再执行 ALTER。
如果直接连到服务器但没 `USE` 任何库就执行 ALTER，Proxy 会抛 `No database selected` 或 `Database doesn't exist` 异常。

**权限控制**：在 `global.yaml` 的 `authority.users` 中，`admin: true` 的账号才能执行变更类 DistSQL（如 `proxy_admin`），`admin: false` 的账号（如业务账号 `mnd_app`）只能执行普通业务 SQL，不能篡改规则。权限模型 `privilege: {type: ALL_PERMITTED}` 是粗粒度开关（`ALL_PERMITTED` 不做细粒度表级 SQL 权限校验，权限校验交给后端 MySQL 自身的 `GRANT` 完成——因为 Proxy 转发 SQL 到后端 MySQL 时用的是配置在 `database-mnd.yaml` 里的存储单元账号 `mnd_app`）。

**底层解析**：ShardingSphere 用 **ANTLR4** 定义 DistSQL 文法（`.g4` 文件），生成词法/语法分析器，将文本 SQL 解析成 Visitor 访问的解析树，由 SQLVisitor 生成 Statement 对象（如 `AlterReadwriteSplittingRuleStatement`），交给对应的 `RuleDefinitionHandler` 处理并更新 ZK 与本地内存。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/tools/ha_controller.py:564-580`：
  ```python
  def proxy_cursor_conn():
      return connect(PROXY_HOST, PROXY_ADMIN_USER, PROXY_ADMIN_PASS, port=PROXY_PORT, database=DB_NAME, timeout=5)
  ```
  注意四个细节：
  1. 连接的是 `PROXY_HOST`（环境变量设为 `haproxy-proxy`），走 HAProxy 任意打到两个健康的 Proxy 之一都没关系——因为执行一次 DistSQL 会写 ZK 同步给所有 Proxy，**无需分别给 Proxy-1 和 Proxy-2 都发一遍**（重复发送同一条 ALTER 甚至会因规则已存在或重复重建池带来额外抖动，发一次由 ZK 广播是最佳路径）。
  2. 使用 `PROXY_ADMIN_USER` / `proxy_admin_password`（`admin: true` 账号）。
  3. 显式传了 `database=DB_NAME`（即 `mnd-health`）确保逻辑库上下文正确。
  4. 生成的 SQL：
     `ALTER READWRITE_SPLITTING RULE mnd_group (WRITE_STORAGE_UNIT=mgr_a, READ_STORAGE_UNITS(read_a1,read_a2), TYPE(NAME="ROUND_ROBIN"))`
     注意 RWS 规则名本身叫 `mnd_group`，而存储单元叫 `mgr_a`/`read_a1`，两者是不同命名空间，不要混淆。

### 3. 常见误区、故障陷阱与排障要点

- **用业务账号执行 ALTER 报权限拒绝**：`ha-controller` 若错配成 `MYSQL_APP_USER`（admin:false）连接 Proxy，会报权限不足或 DistSQL 不支持。
- **Proxy 对 MySQL 驱动兼容性**：`mysql-connector-python` 默认握手时可能会发一些客户端状态查询（如 `SET NAMES` 或查询 `@@session.sql_mode` 等）。Proxy 对常用驱动命令做了兼容模拟，所以本方案 `mysql_common.py` 的 `connect()` 统一传了 `collation="utf8mb4_0900_ai_ci"`，避免 Python 驱动默认去协商老 collation id（如 255/45 映射差异）导致 Proxy 报不支持的 collation。

### 4. 知识扩展与进阶演进

- **DistSQL 在线开启 SQL 日志排障**：不重启 Proxy，执行 `ALTER PROXY SQL_LOG RULE ...` 或直接 `SET VARIABLE sql_show = true`（ShardingSphere 5.x 支持 `SET VARIABLE sql_show = true` 动态设置全局 `props`，具体以对应版本 DistSQL RAL 列表为准）——这就是 `global.yaml` 注释里说的“需排查时可用 DistSQL 在线开启 SQL 日志”的原理。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Proxy Cluster 模式、ZooKeeper 元数据持久化与“改本地 YAML 重启回退”陷阱](#ss-cluster-mode-zk)
- [5.5 `!READWRITE_SPLITTING` 新语法精解与常见报错排查](#ss-rws-rule-55)
- [运维脚本中的 SQL 注入防护：`sql_ident` 标识符转义 vs `sql_str` 字符串转义](./10-security-compliance-business.md#security-sql-injection-ident)
- [ShardingSphere-Proxy 5.5 配置文件体系变革与 SnakeYAML 自定义标签](#ss-5-5-config-layout)
- **反向延伸（其他知识域中被引用于此）**：
  - [控制器模式（Reconcile Loop）：Observe → Diff → Act 自愈闭环](./04-ha-controller-design.md#ha-reconcile-loop)
  - [路由签名幂等防抖与失败不更新状态的重试机制](./04-ha-controller-design.md#ha-signature-idempotent)
  - [运维脚本中的 SQL 注入防护：`sql_ident` 标识符转义 vs `sql_str` 字符串转义](./10-security-compliance-business.md#security-sql-injection-ident)

<a id="ss-pool-failfast"></a>

## Proxy 后端连接池隔离、`initializationFailTimeout: -1` 与 `-f` 强制启动容错

- **难度层级**：`实战`　**标签**：`HikariCP`、`initializationFailTimeout`、`-f参数`、`容错启动`
- **本方案落地位置**：`deploy/shardingsphere/proxy-entrypoint.sh, deploy/shardingsphere/conf/database-mnd.yaml`

**一句话定义**：默认 HikariCP 在启动时若连不上数据库会 fail-fast 抛异常，导致某个从库短暂宕机时整个 Proxy 无法启动；`initializationFailTimeout: -1` + `start.sh -f` 让 Proxy 带病启动、延迟建池。

### 1. 核心原理与机制详解

**HikariCP 的快速失败（Fail-Fast）默认行为**：
HikariCP 默认 `initializationFailTimeout = 1`（毫秒，正值>0 都表示“第一次尝试建池时如果连不上，立即抛出异常失败”）。这意味着 Spring Boot 或 Proxy 启动初始化连接池时，只要配了 7 个存储单元，其中 `read_b2`（某个异步从库）正处于重启维护连不上，整个 HikariPool 构造器就会抛异常退出 → Proxy 进程启动失败 → HAProxy 把两台 Proxy 全部摘除 → **一个无关紧要的从库维护拖死了全站写流量**！

**两层容错防线**：
1. **`initializationFailTimeout: -1`（存储单元池属性）**：负数值在 HikariCP 中表示**彻底关闭 fail-fast**——池子在初始化时一个可用连接都建不起来也**不会抛异常**，照常完成构造返回，把连接创建延后到首次业务借用或后台异步预热。配合 `connectionTimeoutMilliseconds: 3000`（3 秒内拿不到连接立即报错，默认 30 秒太长容易拖垮线程池！）和 JDBC URL 上的 `connectTimeout=3000&socketTimeout=30000`，实现快速失败与优雅降级。
2. **ShardingSphere-Proxy 启动脚本 `-f` 参数**（`start.sh` 中的 getopts `-f`）：`-f` 代表 **force**（强制启动）。ShardingSphere 启动加载 `database-*.yaml` 校验 `dataSources` 时，会检查数据源连通性，遇到不可达的数据源默认会记录启动异常甚至拒绝启动；`-f` 告诉 Proxy“**忽略配置中的异常数据源强制启动**”（官方帮助注释：`ignore exception when config data sources`），让不可达的存储单元暂时不初始化连接池，等其他健康存储单元先对外提供服务。

**各存储单元连接池相互隔离**：Proxy 为每个存储单元单独维护一个 HikariCP DataSource 实例。因此 `read_a1` 挂了只影响 `read_a1` 这个池子（`ha-controller` 3 秒内就把它从读列表移除），而写池 `mgr_a` 和另一个读池 `read_a2` 完全不受影响。同时要注意 `maxPoolSize` 汇总：
- 2 个 Proxy 实例 × 每个写存储单元池 `maxPoolSize: 30` = 最坏情况单台 MySQL 承受最多 60 个 Proxy 连接（外加 `app`、HA 工具连接）；
- 读池每个 `maxPoolSize: 20`，2 实例共 40 连接/读节点；MySQL `max_connections = 300` 绰绰有余。

**`maxLifetimeMilliseconds: 480000`（8 分钟）**：前面提过必须小于 MySQL `wait_timeout = 600` 秒（10 分钟），避免 MySQL 服务端先断开 TCP 而连接池还拿着“僵尸连接”派发查询导致随机报错。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/shardingsphere/conf/database-mnd.yaml`：全部 7 个 `dataSources` 块统一配置 `connectionTimeoutMilliseconds: 3000, idleTimeoutMilliseconds: 300000, maxLifetimeMilliseconds: 480000, initializationFailTimeout: -1`。
- `deploy/shardingsphere/proxy-entrypoint.sh` 最后执行：
  `exec /opt/shardingsphere-proxy/bin/start.sh -a 0.0.0.0 -p 3307 -c "${CONF_DIR}" -f`
  脚本注释明确解释：“`-f` 强制启动：个别异步只读副本暂时离线时不至于拖死 Proxy 启动”。
- `docker-compose.yml:226-228`：`IS_DOCKER: "true"` 与 `CGROUP_MEM_OPTS` 一起确保 Proxy 在前台运行并感知 1536M 内存限制。
- Proxy 的健康检查（`docker-compose.yml:243`）：`bash -c '</dev/tcp/127.0.0.1/3307'`（`start_period: 60s` 给 JVM 预热留足 1 分钟）——只要 3307 端口可 accept 连接，HAProxy 就会开始转发。这也是为何 HAProxy 只做 TCP 探活就够了的基础配合。

### 3. 常见误区、故障陷阱与排障要点

- **`-f` 也会掩盖真正的配置写错**：如果 URL 写错库名（如 `mnd_health` 下划线写成了实际库名 `mnd-health` 不一致，或密码写错），加上 `-f` 后 Proxy **照样能启动成功**（只是 `mysql-bootstrap` 没跑完时业务查询会报连接失败）！所以 Proxy 启动后必须用 `SHOW STORAGE UNITS` 或实际执行一次 `SELECT 1` 验证每个池子健康，不能只看 `Up (healthy)`。
- 把 `socketTimeout=30000` 设得太短（如 1000ms），遇到报表统计类大查询跑到 1.2 秒就触发 `SocketTimeoutException` 中断查询。30 秒对普通交易查询合理，对长报表应单独配置慢查询数据源或增大超时。

### 4. 知识扩展与进阶演进

- **HikariCP 线程模型**：一个 HikariPool 只有一个 `HouseKeeper` 定时线程负责补充连接和淘汰过期空闲连接，而连接借用由 `FastList` + 无锁队列（ConcurrentBag）完成，所以极轻量。但在 `initializationFailTimeout=-1` 下池子为空时首次并发突发 200 个请求来借连接，会同时触发几十个线程各自去 `Driver.connect` 建物理连接，瞬间冲击刚重启的 MySQL——因此 `connectionTimeoutMilliseconds: 3000` 兜底防线程无限堆积是关键。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [MGR 存储引擎硬约束、`loose-` 前缀、字符集与 InnoDB 双 1 持久化](./02-mysql-mgr-gtid.md#mysql-innodb-mgr-constraints)
- [ShardingSphere-Proxy 与 ShardingSphere-JDBC 架构选型对比](#ss-proxy-vs-jdbc)
- [5.5 `!READWRITE_SPLITTING` 新语法精解与常见报错排查](#ss-rws-rule-55)
- [读写分离优雅降级：无健康读副本时读流量切回主库](./04-ha-controller-design.md#ha-read-degradation)
- **反向延伸（其他知识域中被引用于此）**：
  - [资源限额、JVM 容器感知、日志轮转与 `$$` 转义安全基线](./01-docker-compose-engineering.md#container-limits-security)
  - [MGR 存储引擎硬约束、`loose-` 前缀、字符集与 InnoDB 双 1 持久化](./02-mysql-mgr-gtid.md#mysql-innodb-mgr-constraints)
  - [MinIO 镜像供应链风险、社区版 Console 变更与 `mc` 容器无 Shell 的多阶段构建解法](./07-minio-ec-storage.md#minio-image-supply-chain)
  - [HAProxy 健康检查阈值、`inter/fall/rise` 防抖动与长连接超时参数](./08-gateway-haproxy-nginx.md#haproxy-health-balance)

<a id="zk-ensemble-quorum"></a>

## ZooKeeper 集群仲裁（Ensemble）、ZAB 协议、端口与四字命令健康检查

- **难度层级**：`进阶`　**标签**：`ZooKeeper`、`ZAB`、`奇数节点`、`ruok`
- **本方案落地位置**：`docker-compose.yml:52-75, 285-323, deploy/shardingsphere/conf/global.yaml:7-15`

**一句话定义**：3 个 ZooKeeper 节点组成 Ensemble，用 ZAB 原子广播协议保证元数据强一致，2181 提供客户端服务、2888 节点间复制、3888 选举投票；ruok 命令用于健康探活。

### 1. 核心原理与机制详解

ZooKeeper 是 ShardingSphere-Proxy Cluster 模式的“大脑存储”（分布式协调服务），它的设计同样遵循多数派法定人数（Quorum）原理：

**1. 为什么部署 3 个节点而不是 2 个或 4 个？**
- 若部署 2 个节点，Quorum = 2：其中任意 1 台宕机，剩余 1 台达不到多数派，整个 ZK 集群**停止写服务**（ShardingSphere 的 DistSQL 规则更新会失败，虽然 Proxy 已加载的内存规则仍可继续读写——这就是所谓的“元数据集群挂了不影响存量数据面”，但路由动态调整失效）。2 台 ZK 的可用性比 1 台还差（两台全好的概率 p² 小于 p）。
- 若部署 4 个节点，Quorum = 3：允许坏 1 个，坏 2 个就瘫——**容错能力与 3 节点一模一样（都只能容忍 1 台故障）**，却多花了 1 台的机器成本、还增加了每次共识写需要通信确认的开销。
- **3 台（Quorum=2）是兼顾成本与容错的最优起点**：容忍任意 1 台故障（1 主 1 备），再上一个台阶是 5 台（容忍坏 2 台）。
- 注意：ZooKeeper 主角色叫 **Leader**，其他叫 **Follower / Observer**（Observer 只接收数据同步不参与投票，用于跨地域扩大读而不稀释投票 quorum）。

**2. 三个端口的职责（`ZOO_SERVERS` 字符串 `"server.1=zk-1:2888:3888;2181"`）**：
- **2181**：客户端连接端口（Proxy 连接 `zk-1:2181` 读写节点）。
- **2888**：Follower 与 Leader 之间的 **数据同步与事务广播端口**（ quorum peer communication）。
- **3888**：集群无 Leader 时的 **Leader 选举投票端口**（fast leader election）。
格式中分号 `;2181` 是官方镜像对 peer 配置的扩展写法（分隔选举/跟随端口与 clientPort 的声明）。

**3. ZAB 协议（Zookeeper Atomic Broadcast，原子广播）**：
- 与 Paxos 类似但为 ZK 定制的崩溃恢复 + 原子广播协议，保证全局事务 ID `zxid`（64 位整数：高 32 位是 epoch 纪元号，每次选出新 Leader 递增；低 32 位是单调递增事务计数器）严格有序。
- 写请求先由 Follower 转给 Leader，Leader 生成提案（Proposal）广播给 Follower 写入事务日志（落盘后返回 ACK），收到多数派 ACK 后发送 Commit 提交。这保证了读最新数据的一致性与规则修改不会丢失。

**4. 四字命令（4LW）与健康检查白名单**：
ZooKeeper 原生支持通过向 2181 端口发送 4 字符 ASCII 命令做监控管理（`ruok` → 返回 `imok`；`srvr` → 服务摘要；`mntr` → 监控指标）。出于安全考虑，3.5+ 默认大部分四字命令被禁用，必须用 `ZOO_4LW_COMMANDS_WHITELIST` 显式开启白名单。`ruok` 返回 `imok` 比单纯 `nc -z 2181` 更能证明 ZK 服务端逻辑线程已正常工作（不只是端口 socket 打开）。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `x-zookeeper-common`（`docker-compose.yml:52-75`）：
  - `ZOO_SERVERS: "server.1=zk-1:2888:3888;2181 server.2=zk-2:2888:3888;2181 server.3=zk-3:2888:3888;2181"`，各节点 `ZOO_MY_ID` 分别为 `"1"`, `"2"`, `"3"`（对应 `/data/myid` 文件）。
  - `ZOO_4LW_COMMANDS_WHITELIST: "ruok,srvr,mntr"`。
  - 健康检查（66 行）：`timeout 3 bash -c 'exec 3<>/dev/tcp/127.0.0.1/2181; echo ruok >&3; read -r reply <&3; [ "$$reply" = imok ]'` ——用 bash 内置 `/dev/tcp` 伪设备收发 TCP 数据，无需容器里安装 `nc` 或 Python，兼容性极佳（官方 `zookeeper:3.8.4` 基于 Debian 含 bash）。注意里面的 `$$reply` 是防 Compose 吃掉 `$reply` 的转义。
  - 数据卷分离：`zk-X-data:/data` 和 `zk-X-datalog:/datalog`（ZooKeeper 官方 entrypoint 会自动识别环境变量 `ZOO_DATA_DIR` / 默认把快照写 `/data`、事务日志写 `/datalog`——`zookeeper:3.8.4` 官方镜像默认 `dataDir=/data`, `dataLogDir=/datalog`）。
  - 内存限额 512M（JVM 默认堆配置适配 512M 小规格），避免 ZK 争抢数据库内存。

### 3. 常见误区、故障陷阱与排障要点

- **时序：MGR/Proxy 都依赖 ZK 但角色不同**：ZK 只存 Proxy 路由规则元数据，**绝不存业务数据**！ZK 丢了可以重建，MySQL MGR 数据丢了是灾难。
- ZK 容器重启频繁导致 Proxy 会话超时（`timeToLiveSeconds: 60`）：如果 ZK 网络隔离超过 60 秒，客户端 Session 过期，Proxy 的临时节点（如在线节点状态）被删除，Curator 重连后需要重建临时状态节点。生产保证 ZK 三台尽量不在同一台物理机同刻重启。

### 4. 知识扩展与进阶演进

- **ZooKeeper 数据安全**：生产环境 ZK 应开启 SASL/Digest 认证或 ACL 权限控制（只允许特定用户修改 `/mnd-shardingproxy` 路径），本方案在内网 `data-net` 中通过 IP 隔离降低风险，跨机生产建议加 `ZOO_ENABLE_AUTH` 或 ShardingSphere 配置 ZK 用户名密码属性。
- **监控集成**：四字命令 `mntr` 可配合 `zk-exporter` 或 Telegraf 接入 Prometheus，监控 `avg_latency`、`outstanding_requests`（堆积请求数，过高说明 ZK 处理不过来）。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Proxy Cluster 模式、ZooKeeper 元数据持久化与“改本地 YAML 重启回退”陷阱](#ss-cluster-mode-zk)
- [MGR 共识协议 XCom（Paxos 变体）与法定人数 Quorum](./02-mysql-mgr-gtid.md#mysql-paxos-xcom)
- [depends_on 三种就绪条件与一次性初始化容器模式](./01-docker-compose-engineering.md#compose-depends-on)
- [CAP 定理与 BASE 理论：在 MGR、Sentinel、MongoDB 副本集中的真实映射](./04-ha-controller-design.md#cap-theorem-ha)
- **反向延伸（其他知识域中被引用于此）**：
  - [MGR 共识协议 XCom（Paxos 变体）与法定人数 Quorum](./02-mysql-mgr-gtid.md#mysql-paxos-xcom)

---

## 域间导航

- 上一域：[D2 · MySQL MGR 组复制与 GTID 一致性](./02-mysql-mgr-gtid.md)
- 下一域：[D4 · 高可用控制回路、故障转移与 CAP 理论](./04-ha-controller-design.md)
- 返回：[知识网总索引 README](/knowledge/)
