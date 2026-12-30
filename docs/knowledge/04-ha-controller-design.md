# D4 · 高可用控制回路、故障转移与 CAP 理论

> 返回总索引：[美年大健康 Docker Compose 知识网总览](/knowledge/) ｜ 交互式知识网与结构图门户：直接用浏览器打开 <a href="/knowledge-portal/index.html" target="_blank" rel="noopener" class="vp-raw">`index.html`</a>（完全离线可用）
>
> **本域关键词**：Reconcile、探活、自动重挂、幂等防抖、优雅降级、CAP/脑裂

## 本域导读

原方案 K2/K3/K4 风险的工程化解法集中地。把 ha_controller.py 抽象为可复用的分布式控制理论：Observe-Diff-Act 闭环、真实主库与副本三维探活、GTID 自动定位重挂、签名幂等防抖、优雅降级、脑裂与抖动防护、CAP 定理。

## 本域知识结构图（Mermaid Mindmap）

```mermaid
mindmap
  root((高可用控制回路、故障转移与 CAP 理论))
    控制器模式（Reconcile Loop）：Observe → Diff → Act 自愈闭环
    真实写主库发现三重校验：组状态、角色与 `read_only=0`
    读副本三维探活：连通性、IO/SQL 线程状态与复制延迟判断
    异步副本自动重指向（Repoint）与 `SOURCE_AUTO_POSITION=1` 原理
    路由签名幂等防抖与失败不更新状态的重试机制
    读写分离优雅降级：无健康读副本时读流量切回主库
    脑裂（Split-Brain）、抖动（Flapping）、迟滞窗口与多实例控制器安全
    CAP 定理与 BASE 理论：在 MGR、Sentinel、MongoDB 副本集中的真实映射
```

## 本域知识节点目录

- [`实战` · 控制器模式（Reconcile Loop）：Observe → Diff → Act 自愈闭环](#ha-reconcile-loop) —— 高可用不应是“出故障时人工跑个脚本”，而是一个常驻循环控制器：采集真实拓扑状态（Observe）、对比目标状态与当前下发状态差异（Diff）、仅在变化时执行动作（Act）。
- [`实战` · 真实写主库发现三重校验：组状态、角色与 `read_only=0`](#ha-primary-discovery) —— 不能只看容器是否 Up，也不能只查一张表；必须确认 performance_schema 中 ONLINE 且 PRIMARY，并真实连到该节点验证 @@global.read_only=0。
- [`实战` · 读副本三维探活：连通性、IO/SQL 线程状态与复制延迟判断](#ha-replica-healthcheck) —— PRD K3 指出原方案只排除旧主不检查副本死活；本方案对每个读副本做真实 SQL 连接 + 复制双线程状态 + 复制延迟（含 NULL 防御）三维检查，通过才放进 READ_STORAGE_UNITS。
- [`实战` · 异步副本自动重指向（Repoint）与 `SOURCE_AUTO_POSITION=1` 原理](#ha-replica-repoint) —— MGR 切主后旧主可能不再写新 binlog，挂在旧主下的异步副本会停止同步；控制器自动 STOP REPLICA → CHANGE REPLICATION SOURCE 到新主 → START REPLICA，依靠 GTID 自动补齐差集。
- [`进阶` · 路由签名幂等防抖与失败不更新状态的重试机制](#ha-signature-idempotent) —— 用 `(write_ds, tuple(read_targets))` 元组作为已下发路由状态的签名，只有签名变化才调 DistSQL；调用失败时不更新签名，下一轮自动重试，天然实现指数前自愈重试。
- [`实战` · 读写分离优雅降级：无健康读副本时读流量切回主库](#ha-read-degradation) —— 当所有异步读副本都宕机或延迟超标时，系统不能让查询全部失败，而是把读存储单元临时切回当前写主库，用主库 CPU 余量换取读服务连续性。
- [`扩展` · 脑裂（Split-Brain）、抖动（Flapping）、迟滞窗口与多实例控制器安全](#ha-fencing-flapping) —— 网络分区时防止双主同时写靠 Quorum 与 Fencing；防止路由在临界点反复横跳靠冷却期与迟滞窗口；运行多个 HA 控制器副本需要保证并发操作幂等或加 Leader 选举。
- [`扩展` · CAP 定理与 BASE 理论：在 MGR、Sentinel、MongoDB 副本集中的真实映射](#cap-theorem-ha) —— CAP 中的 P（分区容忍）在分布式网络中不可回避，真正抉择是分区发生时选 C（一致性，拒绝少数派写入）还是 A（可用性，允许各分区独立写入后合并）。

---

<a id="ha-reconcile-loop"></a>

## 控制器模式（Reconcile Loop）：Observe → Diff → Act 自愈闭环

- **难度层级**：`实战`　**标签**：`Reconcile`、`控制回路`、`声明式自愈`、`架构模式`
- **本方案落地位置**：`deploy/tools/ha_controller.py:585-651`

**一句话定义**：高可用不应是“出故障时人工跑个脚本”，而是一个常驻循环控制器：采集真实拓扑状态（Observe）、对比目标状态与当前下发状态差异（Diff）、仅在变化时执行动作（Act）。

### 1. 核心原理与机制详解

**声明式控制回路（Reconciliation Loop）** 是 Kubernetes 架构的灵魂（ReplicaSet Controller、Deployment Controller、Operator 全都是这个模式）。它与传统“事件触发型脚本”（如 MHA 的 `master_ip_failover` 钩子脚本）有本质区别：

| 对比维度 | 传统事件钩子脚本（Event-driven Hook） | 常驻 Reconcile 控制器（本方案） |
| --- | --- | --- |
| 触发条件 | 依赖监控进程自己发现故障事件（若监控脚本在故障前漏看或自己挂了，永久错过切换时机） | **每 3 秒无条件全量扫描当前真实状态**——即使中途重启或漏掉故障瞬间，下一轮也会收敛到正确状态 |
| 状态记忆依赖 | 依赖上一次脚本记录的中间状态，状态文件丢了容易重复执行或错判 | 每次以集群**当前事实（P_S 表状态）**为准，只记录“上次下发给 Proxy 的路由签名”用于减少无效调用 |
| 幂等性要求 | 脆弱：重跑一次可能重复执行切主 | 天然幂等：循环 N 次结果与循环 1 次相同 |
| 副作用控制 | 无差别执行（频繁切主） | 有变化（Diff != 0）才 Act，无变化只更新指标 |

本方案的 `reconcile_once()` 循环完美对应四步：
1. **Observe（观测）**：
   - `find_primary()` 找出当前 ONLINE 且 `read_only=0` 的真实写主库。
   - 遍历 4 个只读副本调 `inspect_replica(host, primary_host)` 检查连通性、复制源是否等于当前主、IO/SQL 线程是否 ON、延迟是否低于 30s。
2. **Diff / Compute Desired（计算期望状态）**：
   - 期望写路由 = `DS_MAP[primary_host]`（如 `mgr_b`）。
   - 期望读路由 = 所有健康读副本 `ds_name` 列表（若为空则降级为 `[write_ds]`）。
   - 组装成元组签名 `signature = (write_ds, tuple(read_targets))`，与 `LAST_SIGNATURE` 比较。
3. **Act（执行）**：仅当 `signature != LAST_SIGNATURE` 时，连 Proxy 执行一次 DistSQL `ALTER READWRITE_SPLITTING RULE`，成功后更新 `LAST_SIGNATURE`（若失败只递增错误指标，不更新签名，下一轮自动重试！）。
4. **Metrics（观测控制器自身）**：更新 `mnd_ha_primary_online`、`mnd_ha_healthy_replicas`、`mnd_ha_last_success_timestamp_seconds` 暴露给 Prometheus。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/tools/ha_controller.py:585-628` 是核心 `reconcile_once()` 函数。
- `docker-compose.yml:561`：`HA_CHECK_INTERVAL: ${HA_CHECK_INTERVAL:-3}` 定义 3 秒巡检一次；主循环第 649-650 行用 `elapsed = time.time() - started` 补偿单次巡检耗时（`STOP_EVENT.wait(max(0.5, CHECK_INTERVAL - elapsed))`），防止巡检本身花 2 秒导致周期变成 5 秒——这是定时任务调度的常见细节优化。
- 信号处理（640 行）：注册 `SIGTERM` 设置 `STOP_EVENT`，让循环在休息期间也能立即醒来退出（而不是等满 3 秒 sleep 导致 Docker stop 超时），体现对容器生命周期的细致处理。
- 代码中 `LAST_PRIMARY` 和 `LAST_SIGNATURE` 都是**进程内存变量**：`ha-controller` 重启后 `LAST_SIGNATURE` 为 `None`，第一轮必定会向 Proxy 下发一次 DistSQL 做校准——这恰恰是自愈合规的表现，即使之前有人手工改乱了 Proxy 规则，重启控制器也能自动拉回正确状态。

### 3. 常见误区、故障陷阱与排障要点

- **不要把这个循环写成“每次都 ALTER 一遍”**：每次 ALTER 都可能触发 Proxy 重建路由引用甚至连接池调整，若 3 秒无脑 ALTER 一次，正常查询会被连接池重建拖累并打满 ZK 写日志（ZooKeeper 每次 `setData` 都会产生一次磁盘事务日志刷盘 txnlog！）。因此 `LAST_SIGNATURE` 去重**必须保留**。
- 控制器自身也是单点？单控制器挂了只是**失去了自动摘除故障读库/切主同步 Proxy 的能力**，Proxy 现有规则仍然照常工作！这就是为什么必须有 `MndHaControllerStale` 告警（`time() - mnd_ha_last_success_timestamp_seconds > 45`）监控控制器假死，并且生产高阶可跑 2 个控制器副本（见 `ha-fencing-flapping`）。

### 4. 知识扩展与进阶演进

- **Kubernetes Operator 思想映射**：如果把 `ha-controller` 迁移到 K8s，它的状态观测对应 `Informer + WorkQueue`，签名比对对应 `controller-runtime` 的 `reconcile()` 幂等返回。核心格言：“**Level-driven（基于当前水平状态）优于 Edge-triggered（基于瞬时边沿事件）**”。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [真实写主库发现三重校验：组状态、角色与 `read_only=0`](#ha-primary-discovery)
- [读副本三维探活：连通性、IO/SQL 线程状态与复制延迟判断](#ha-replica-healthcheck)
- [路由签名幂等防抖与失败不更新状态的重试机制](#ha-signature-idempotent)
- [DistSQL 体系、`ALTER READWRITE_SPLITTING RULE` 语法与执行上下文](./03-shardingsphere-proxy.md#ss-distsql)
- **反向延伸（其他知识域中被引用于此）**：
  - [逻辑库、存储单元（Storage Unit）与 ShardingSphere 规则模型](./03-shardingsphere-proxy.md#ss-logic-db-storage-unit)
  - [Proxy Cluster 模式、ZooKeeper 元数据持久化与“改本地 YAML 重启回退”陷阱](./03-shardingsphere-proxy.md#ss-cluster-mode-zk)

<a id="ha-primary-discovery"></a>

## 真实写主库发现三重校验：组状态、角色与 `read_only=0`

- **难度层级**：`实战`　**标签**：`主库发现`、`P_S表`、`防脑裂`、`read_only`
- **本方案落地位置**：`deploy/tools/ha_controller.py:483-505, deploy/observability/prometheus/rules/meinian-alerts.yml`

**一句话定义**：不能只看容器是否 Up，也不能只查一张表；必须确认 performance_schema 中 ONLINE 且 PRIMARY，并真实连到该节点验证 @@global.read_only=0。

### 1. 核心原理与机制详解

在 MGR 架构里，“当前谁是主库”这个看似简单的问题，在不同视角下答案可能不一样：
- **运维视角**：容器在跑、3306 端口能 telnet 通 ≠ 它是可写主库。普通 SECONDARY 节点 3306 也是通的！
- **单节点视角**：一个因为网络分区落单在少数派里的旧 PRIMARY，它**本地内存里可能还以为自己是 PRIMARY**，但它的 `exit_state_action = READ_ONLY` 会在它意识到自己失去多数派时把 `read_only` 打开——或者它在被踢出后仍残留角色标识。

`ha_controller.py` 的 `find_primary()` 做了三层递进校验：
1. **绕过不可达节点**：遍历 `MGR_HOSTS` 列表，用 `timeout=3` 短超时连接，某节点连接抛异常直接 `continue` 试下一个节点（避免死磕一台挂掉的机器把整个循环卡住 60 秒）。
2. **查组内视图（Membership View）**：执行 `SELECT MEMBER_HOST, MEMBER_STATE, MEMBER_ROLE FROM performance_schema.replication_group_members`（注意 MySQL 8.0 性能架构表名全小写，且 MGR 插件未加载时查询会报错被 except 捕获）。筛选 `MEMBER_STATE == "ONLINE"` 且 `MEMBER_ROLE == "PRIMARY"` 的行。
   - 为什么要过滤 `ONLINE`？因为成员还可能是 `RECOVERING`（正在恢复数据，未开放服务）或 `OFFLINE` 或 `ERROR`。只有 `ONLINE` 才是组法定视图承认的正式成员。
   - 为什么要查 `MEMBER_ROLE == "PRIMARY"`？单主模式下虽然只有一个 PRIMARY，但用代码显式校验比依赖假设健壮。
3. **实连候选主库验证可写标志**：拿到 `MEMBER_HOST` 后，**重新打开一条到该候选者本机的连接**（而不是继续用刚才那台汇报信息的机器的连接！），执行 `SELECT @@global.read_only AS ro`，确认返回 `0` 才认定它是真正可写的写主库。
   - **为什么不能只信第一台机器汇报的表？** 在 MGR 故障切换瞬间，组内各成员的应用视图更新可能有毫秒级先后差。直接连候选主库确认它本地 `read_only=0`，是“眼见为实”的最终确认。
4. 若所有 MGR 节点都查不到符合三项条件的主库，返回 `None`，`reconcile_once()` 记录 `mnd_ha_primary_online = 0` 并提前返回——**故意保持 Proxy 现有规则不动**（因为全网已无已知可写主库，乱改规则把写流量切到只读节点只会全部报错）。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- 实现位置：`deploy/tools/ha_controller.py:483-505`。
- 对应的告警规则：`deploy/observability/prometheus/rules/meinian-alerts.yml` 中：
  `alert: MndMgrPrimaryUnavailable`，`expr: mnd_ha_primary_online == 0`，`for: 1m`（持续 1 分钟无可用写主才告警，过滤瞬间选举抖动）。
- 初始初始化脚本 `mgr_bootstrap.py:173-190` 的 `find_online_primary()` 使用了几乎相同的三重逻辑（ONLINE + PRIMARY + `read_only=0`），保证自举后配置 schema 的账号也是建在真正可写的主库上。

### 3. 常见误区、故障陷阱与排障要点

- **用 `super_read_only` 还是 `read_only` 判断？** MGR 插件在单主模式下切主时会同时操作 `super_read_only`（在写主上关掉 `super_read_only` 和 `read_only`）。查 `@@global.read_only` 能反映普通用户能否写；如果某些特殊场景只开了 `super_read_only` 而 `read_only` 因手动覆盖为 0，最严谨是同时查 `super_read_only`。本方案 `base-mgr.cnf` 未关闭 MGR 对只读参数的托管，默认联动是可靠的。
- **连 Proxy 管理端口查写库 vs 直连后端查 P_S**：`ha-controller` 直连 3 个 MGR 节点的 3306 查 `performance_schema`，**不通过 ShardingSphere-Proxy**！因为 Proxy 本身处于故障或规则已错乱时，走 Proxy 查出来的结果是被 Proxy 路由处理过的假结果。高可用控制器必须直连物理/后端真实节点（Control Plane 与 Data Plane 分离原则）。

### 4. 知识扩展与进阶演进

- **对比 MySQL Shell `cluster.status()`**：官方工具封装了更复杂的成员状态判断（如 `ONLINE` 但 `transactions committed` 差异过大告警），并识别 `UNREACHABLE`、`MISSING` 等扩展状态。自建控制器不需要照搬全部状态，抓住“`ONLINE` + `PRIMARY` + `read_only=0`”这三个本质条件就能覆盖绝大多数故障。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [控制器模式（Reconcile Loop）：Observe → Diff → Act 自愈闭环](#ha-reconcile-loop)
- [MGR 共识协议 XCom（Paxos 变体）与法定人数 Quorum](./02-mysql-mgr-gtid.md#mysql-paxos-xcom)
- [单主模式 vs 多主模式、写冲突认证与 `member_weight` 选主优先级](./02-mysql-mgr-gtid.md#mysql-single-primary)
- [MGR 存储引擎硬约束、`loose-` 前缀、字符集与 InnoDB 双 1 持久化](./02-mysql-mgr-gtid.md#mysql-innodb-mgr-constraints)
- **反向延伸（其他知识域中被引用于此）**：
  - [单主模式 vs 多主模式、写冲突认证与 `member_weight` 选主优先级](./02-mysql-mgr-gtid.md#mysql-single-primary)

<a id="ha-replica-healthcheck"></a>

## 读副本三维探活：连通性、IO/SQL 线程状态与复制延迟判断

- **难度层级**：`实战`　**标签**：`读副本探活`、`P_S关联查询`、`Seconds_Behind_Source`、`K3修复`
- **本方案落地位置**：`deploy/tools/ha_controller.py:527-561, deploy/observability/prometheus/rules/meinian-alerts.yml`

**一句话定义**：PRD K3 指出原方案只排除旧主不检查副本死活；本方案对每个读副本做真实 SQL 连接 + 复制双线程状态 + 复制延迟（含 NULL 防御）三维检查，通过才放进 READ_STORAGE_UNITS。

### 1. 核心原理与机制详解

一个异步只读副本“能被选中承接读请求”的充要条件是什么？必须同时满足三层：

1. **数据服务层可用**：能建立 MySQL 连接并执行 `SELECT 1` 成功。排除进程挂了、OOM 被杀、网络不可达的情况。注意 `SELECT 1` 只能证明 MySQL 活着，**完全证明不了它在同步主库数据**——一个已经 3 天没有复制数据的老死副本照样能执行 `SELECT 1`！这就是原课程 K3 只 ping 端口或只排除某台机器严重不足的根源。
2. **复制链路层健康**：查询 `performance_schema` 三张表的 JOIN：
   - `replication_connection_configuration`（配置表，字段 `HOST` 表示当前配置的源地址）——验证 `source_host` 是否等于当前主库 `primary_host`（防止挂在已下线的旧主上！）。
   - `replication_connection_status`（IO 线程状态，`SERVICE_STATE`）——IO 线程负责从主库拉取 binlog 写到本地 relay log。`io_state` 必须为 `'ON'`（若是 `'OFF'` 或 `'CONNECTING'` 说明拉日志中断，例如网络断了、账号密码改了、主库 binlog 被清理）。
   - `replication_applier_status`（SQL 回放线程状态，`SERVICE_STATE`）——SQL 线程负责读取本地 relay log 把事务应用到 InnoDB 表。`sql_state` 必须为 `'ON'`（若是 `'OFF'` 最常见原因是**主键冲突、数据类型不兼容或表结构不一致导致 SQL 线程报错停止**！此时 IO 线程可能还在正常拉日志，单看 IO 线程会严重误判）。
   - 注意 SQL 过滤条件 `WHERE cc.CHANNEL_NAME = ''`：普通异步复制的默认通道名是空字符串，与 MGR 内部通道（`group_replication_applier` 等）区分开。
3. **数据新鲜度层达标**：`SHOW REPLICA STATUS`（8.0.22+ 新语法，替代已废弃的 `SHOW SLAVE STATUS`）中的 `Seconds_Behind_Source`：
   - 含义：副本当前正在回放的事件时间戳 与 副本本地当前时间 的差值（近似“落后多少秒”）。
   - 返回值 `NULL` 的特殊含义：**当 SQL 线程未启动、或 IO 线程未启动时，返回 `NULL`**；正常 0 秒延迟才返回整数 `0`。
   - 数值局限：它衡量的是“回放进度延迟”，不是“网络传输延迟”——如果一个副本 10 分钟没收到新 binlog 事件（恰好主库这 10 分钟没有写入，夜间低峰期很常见），即使它已经把收到的事件全部回放完了，`Seconds_Behind_Source` 也会显示 `600` 秒（因为当前时间减去了 10 分钟前那个事件的时间戳）！这会导致低峰期副本被误判高延迟。更先进的方案是检查 `Retrieved_Gtid_Set` 与 `Executed_Gtid_Set` 的差集大小（用 `GTID_SUBTRACT` 比较）配合心跳表。本方案在阈值 30 秒内对业务高峰是实用且安全的。

**执行策略顺序**：
在 `inspect_replica` 中，如果发现复制没配置（`not rows or not status`）或源不对/线程停了（`src != primary_host or io != 'ON' or sql != 'ON'`），代码**顺手调用 `repoint_replica()` 立即修复**并返回 `(False, ...)`——注意本轮依然返回 False 不放入读池，因为重挂后需要重新追数据，等下一轮（3 秒后）确认 IO/SQL ON 且延迟达标再自动加回读池。这叫“先治病、确认康复后再出院”。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/tools/ha_controller.py:527-561` `inspect_replica` 函数完整实现上述三层探活与自动重挂触发。
- `docker-compose.yml:562`：`MAX_REPLICA_LAG_SECONDS: ${MAX_REPLICA_LAG_SECONDS:-30}`，延迟阈值 30 秒（体检后台查询对 30 秒内延迟有容忍度，同时避免大报表跑慢时误剔除）。超阈值或 `lag is None` 时返回 `(False, "lag=...")` 暂时从读列表排除，但**不做重挂**（因为源和线程都正常，只是回放慢，重挂反而打断它恢复延迟！）。这个“源错才重挂、延迟高只剔除”的区分非常专业。
- 指标暴露：`mnd_ha_healthy_replicas` 记录当前健康读副本数量；告警 `MndFewHealthyReadReplicas`（`mnd_ha_healthy_replicas < 2` 持续 5 分钟 warning）提醒容量退化。

### 3. 常见误区、故障陷阱与排障要点

- **频繁在边界抖动（Flapping）**：若某副本延迟在 29s 和 31s 之间来回跳，每 3 秒就会导致 `read_targets` 列表变化 → 触发 DistSQL → Proxy 路由列表不停变。当前代码用 `HA_CHECK_INTERVAL=3` 缓解，更精细的做法是引入“延迟超过 30s 连续 2 次才剔除、低于 20s 连续 2 次才加回”的迟滞窗口（Hysteresis），可作为后续增强（已在扩展知识里说明）。
- 用 root 探活成本：`SELECT 1` 加上 3 张表查询开销极小（亚毫秒级），每 3 秒对 4 个副本各查一次对 MySQL 完全无压力。

### 4. 知识扩展与进阶演进

- **半同步复制对只读延迟的改善**：如果给 4 个异步副本开启半同步复制（`rpl_semi_sync_source_enabled`），主库提交前要求至少 1 个从库确认收到日志，副本数据新鲜度会更稳定，但主库提交延迟增加且网络抖动时容易触发超时退化。因此常见金融级做法是只对 1 台就近强一致副本开半同步，其余保持异步。
- **延迟秒数的替代指标**：Orchestrator（GitHub 开源的 MySQL 拓扑管理与可视化工具，经典的高可用解决方案）也是同时结合 `Slave_SQL_Running`、GTID 差集和延迟探测做拓扑健康度评分。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [异步副本自动重指向（Repoint）与 `SOURCE_AUTO_POSITION=1` 原理](#ha-replica-repoint)
- [异步只读副本扩展架构：`skip_replica_start`、`read_only` 与 `super_read_only`](./02-mysql-mgr-gtid.md#mysql-async-replica-readonly)
- [读写分离优雅降级：无健康读副本时读流量切回主库](#ha-read-degradation)
- [脑裂（Split-Brain）、抖动（Flapping）、迟滞窗口与多实例控制器安全](#ha-fencing-flapping)
- **反向延伸（其他知识域中被引用于此）**：
  - [异步只读副本扩展架构：`skip_replica_start`、`read_only` 与 `super_read_only`](./02-mysql-mgr-gtid.md#mysql-async-replica-readonly)

<a id="ha-replica-repoint"></a>

## 异步副本自动重指向（Repoint）与 `SOURCE_AUTO_POSITION=1` 原理

- **难度层级**：`实战`　**标签**：`CHANGE REPLICATION SOURCE`、`自动重挂`、`GTID定位`、`切主联动`
- **本方案落地位置**：`deploy/tools/ha_controller.py:508-524, deploy/tools/mgr_bootstrap.py:308-325`

**一句话定义**：MGR 切主后旧主可能不再写新 binlog，挂在旧主下的异步副本会停止同步；控制器自动 STOP REPLICA → CHANGE REPLICATION SOURCE 到新主 → START REPLICA，依靠 GTID 自动补齐差集。

### 1. 核心原理与机制详解

**为什么 MGR 切主后，挂在旧主下面的异步从库会“傻住”？**
这是 MySQL 异步复制与 MGR 混合架构的经典拓扑陷阱（原课程也有此隐患）：
- MGR 组内成员之间通过 **XCom 组通信（33061）+ Paxos** 同步数据，每个节点只记录**写入自己 binlog 的事务**（前提是开了 `log_replica_updates`，把通过 MGR 回放的事务也写进本地 binlog）。
- 旧主 `mysql-a-m` 宕机前 binlog 里写到了位置 X；新主 `mysql-b-m` 被选出后，把旧主 relay/认证队列里的事务以及之后的新事务写进 `mysql-b-m` 自己的 binlog。
- 异步副本 `mysql-a-s1` 原本配置 `SOURCE_HOST=mysql-a-m`。旧主宕机后：
  - 如果只是网络闪断而旧主没死，旧主不再产生新事务，副本 IO 线程虽然连得上旧主，却永远收不到 `mysql-b-m` 产生的新事务——副本数据逐渐陈旧（Stale）！
  - 如果旧主死了，副本报 IO 连接失败，停止拉日志。
因此必须有一个外部“拓扑搬运工”在切主后把所有异步副本的源头改到新 PRIMARY。

**`SOURCE_AUTO_POSITION=1` 为什么能安全换源而不搞乱数据？**
在 `CHANGE REPLICATION SOURCE TO` 时，如果不指定 `SOURCE_LOG_FILE/POS`，传统主从会报错或要求手工指定新主文件位置；而开启 `SOURCE_AUTO_POSITION=1` 后：
1. 副本连接新主握手时，会发送自己的 `Executed_Gtid_Set`（我已执行完的全部 GTID 集合）。
2. 新主 `mysql-b-m` 查看自己 binlog 里的所有 GTID，把**不在副本 Executed_Gtid_Set 里的那些 GTID 事务**全部发给副本（自动排除副本已经执行过的事务，绝不会重复插入主键冲突！）。
3. 因为整个 MGR 集群共享一致的 GTID 历史（所有主库写的事务 GTID 相同，旧主收到的 T1–T10 和新主自己写的 T11–T20 混在一起，GTID 区间是连续有序的），副本在旧主上执行到 T12、切到新主从 T13 开始拉取，历史线无缝衔接！

**SQL 8.0.22+ 术语更名映射（写 SQL 时不要混用新旧）**：
- `CHANGE MASTER TO MASTER_HOST=...` → `CHANGE REPLICATION SOURCE TO SOURCE_HOST=...`（`SOURCE_HOST`、`SOURCE_PORT`、`SOURCE_USER`、`SOURCE_PASSWORD`、`SOURCE_AUTO_POSITION`、`GET_SOURCE_PUBLIC_KEY`）。
- `START SLAVE` → `START REPLICA`；`STOP SLAVE` → `STOP REPLICA`；`SHOW SLAVE STATUS` → `SHOW REPLICA STATUS`。
- MySQL 8.0.42 新版本语句执行正常，同时为了平滑兼容官方保留了旧语句别名（旧语句会有弃用警告日志）。本方案统一使用 `REPLICA` / `SOURCE` 新命名。

**`STOP REPLICA` 为什么必须先执行？**
MySQL 规定不能在复制线程正在运行时执行 `CHANGE REPLICATION SOURCE TO`（会报 `ERROR 3081: This operation cannot be performed with a running replication thread`）。所以 `repoint_replica()` 必须先 `try: run_sql(conn, "STOP REPLICA")`（若本来就没启动，异常被 except 忽略），再执行 `CHANGE REPLICATION SOURCE TO`，最后 `START REPLICA`。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/tools/ha_controller.py:508-524` `repoint_replica(host, primary_host)`：用 root 连副本，依次执行 `STOP REPLICA`（异常容忍）→ `CHANGE REPLICATION SOURCE TO SOURCE_HOST='<primary>', SOURCE_PORT=3306, SOURCE_USER='<repl>', SOURCE_PASSWORD='<from secret>', SOURCE_AUTO_POSITION=1, GET_SOURCE_PUBLIC_KEY=1` → `START REPLICA`。
- 同样的 `point_replica(host, primary)` 也出现在首次初始化脚本 `deploy/tools/mgr_bootstrap.py:308-325` 中，一次性初始化 4 个只读副本跟随当前选出的 MGR PRIMARY（即使 `mysql-bootstrap` 跑的时候某台副本还没准备好而失败，日志也会提示 `ha-controller will retry`，运行期控制器每 3 秒发现副本 `not rows or not status` 会自动补上重挂）。
- `mnd_ha_replica_repoint_total` Counter 指标记录累计重挂次数，方便在 Grafana 观察拓扑变动频率。

### 3. 常见误区、故障陷阱与排障要点

- **源与主库 `report_host` 字符串必须一致**（前面 DNS 节点已强调）：`inspect_replica` 判断 `src != primary_host` 用的是字符串比较，不是 IP 比较。本方案因为 `mysql-a-m.cnf` 里配了 `report_host = mysql-a-m`，`find_primary` 返回 `mysql-a-m`，重挂写入 `SOURCE_HOST` 的也是 `mysql-a-m`，形成闭环。
- **重挂前副本有未回放的 relay log 未应用**：直接 `STOP REPLICA` 会同时停 IO 和 SQL 线程，本地 relay log 未回放完的部分依然在磁盘上。切到新源后由于 `SOURCE_AUTO_POSITION=1` 从 GTID 差集重新请求，**新拉的 binlog 可能与本地残留 relay log 重叠或顺序交错**吗？——不会！只要 `GTID_MODE=ON` 且 `relay_log_recovery` 配置得当，GTID 自动定位以**执行引擎的实际执行记录**为准，重复事务会被跳过。但为了更干净，严谨运维可以在重挂前确保 `STOP REPLICA SQL_THREAD` 等 SQL 线程追平 relay log 再换源（本方案用 3 秒频率最终一致性收敛，依赖 GTID 去重兜底，实测业务规模下非常高效）。

### 4. 知识扩展与进阶演进

- **多源复制（Multi-Source Replication）替代方案**：MySQL 支持在一个副本上配多个 `FOR CHANNEL 'channel_a'` 通道同时从多个源拉数据，但不适合读写分离副本——两个源都写同一批表会立即冲突。所以单源重指向才是正解。
- **MySQL InnoDB Cluster + Router 为什么没这个烦恼**：MySQL Router 的 Read-Only 端口（6447）内部维护的是 MGR 组内 SECONDARY 节点列表而不是外部异步从库，当 MGR 切主时旧主变 SECONDARY 依然还在组内可同步，Router 只需调整端口映射角色即可。而外挂异步副本的成本就需要我们控制器承担重挂。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [读副本三维探活：连通性、IO/SQL 线程状态与复制延迟判断](#ha-replica-healthcheck)
- [GTID 原理、GTID 集合区间表示与为什么它能救命](./02-mysql-mgr-gtid.md#mysql-gtid-principle)
- [Docker 内嵌 DNS `127.0.0.11` 与数据库主机名解析链](./01-docker-compose-engineering.md#compose-dns-resolver)
- [分布式恢复两阶段、Clone 插件与 `caching_sha2_password` 公钥认证](./02-mysql-mgr-gtid.md#mysql-distributed-recovery)
- **反向延伸（其他知识域中被引用于此）**：
  - [Docker 内嵌 DNS `127.0.0.11` 与数据库主机名解析链](./01-docker-compose-engineering.md#compose-dns-resolver)
  - [GTID 原理、GTID 集合区间表示与为什么它能救命](./02-mysql-mgr-gtid.md#mysql-gtid-principle)
  - [分布式恢复两阶段、Clone 插件与 `caching_sha2_password` 公钥认证](./02-mysql-mgr-gtid.md#mysql-distributed-recovery)
  - [异步只读副本扩展架构：`skip_replica_start`、`read_only` 与 `super_read_only`](./02-mysql-mgr-gtid.md#mysql-async-replica-readonly)

<a id="ha-signature-idempotent"></a>

## 路由签名幂等防抖与失败不更新状态的重试机制

- **难度层级**：`进阶`　**标签**：`幂等性`、`防抖`、`LAST_SIGNATURE`、`重试`
- **本方案落地位置**：`deploy/tools/ha_controller.py:619-628`

**一句话定义**：用 `(write_ds, tuple(read_targets))` 元组作为已下发路由状态的签名，只有签名变化才调 DistSQL；调用失败时不更新签名，下一轮自动重试，天然实现指数前自愈重试。

### 1. 核心原理与机制详解

在自动控制系统中，“**副作用动作（Side Effect）**”和“**内部状态记录（State Commit）**”必须严格遵循事务性顺序：**先执行外部动作成功，再更新本地已办记录**。

反例（错误写法）：
```python
LAST_SIGNATURE = signature      # 先记账（以为自己干完了）
apply_readwrite_rule(...)        # 再执行（结果网络超时失败了！）
```
后果：Proxy 根本没改过来，但控制器以为改过了，下一轮 `signature == LAST_SIGNATURE` 不再触发下发——**控制器陷入“自认为正常但实际路由还是错的”永久死锁状态**！

本方案的正确写法（`ha_controller.py:619-626`）：
```python
signature = (write_ds, tuple(read_targets))
if signature != LAST_SIGNATURE:
    try:
        apply_readwrite_rule(write_ds, read_targets)  # 1. 先执行外部调用
        LAST_SIGNATURE = signature                     # 2. 成功后才记账！
    except Exception as exc:
        inc_metric("mnd_ha_dist_sql_errors_total")      # 3. 失败：递增告警指标，不更新 LAST_SIGNATURE
        log.error(...)
```
由于 `LAST_SIGNATURE` 保持旧值（仍是旧的签名或 `None`），3 秒后的下一轮循环依然会满足 `signature != LAST_SIGNATURE` 再次尝试下发，直到成功为止。这叫 **“基于状态差异的重试（State-based Retry）”**，比用定时器盲目重试一个失败的请求健壮得多（因为它重试的是**最新的目标状态**，而不是重发 30 秒前已经过时的目标状态！举个例子：第一次想把写库改成 `mgr_b` 失败了，3 秒内主库又切回 `mgr_a`，下一轮直接下发目标 `mgr_a` 而无需补发过期指令）。

**幂等性的另一面**：`ALTER READWRITE_SPLITTING RULE mnd_group (...)` 本身是**声明式替换语义**（设成什么样），而不是“把读列表 append 一个节点”的累加语义。因此即便控制器多实例并发执行、或同一条命令因为网络超时重发了两次，最终结果都是一致的（Last Writer Wins，且目标值基于真实拓扑计算）。这在分布式系统里称为 **幂等写 / 可交换状态收敛**。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- 代码位置：`deploy/tools/ha_controller.py:619-626`。
- `tuple(read_targets)` 保证了元组可哈希/可比较（Python list 不可作为元组比较稳定性问题——list 也可比但转 tuple 语义更明确为不可变快照）。
- 当连续执行失败时，`mnd_ha_dist_sql_errors_total` 计数增加；同时如果 Proxy 一直不可达，`mnd_ha_last_success_timestamp_seconds` **不会更新**（第 628 行只在最后执行 `set_metric`——注意细看代码！第 628 行在 `if signature != LAST_SIGNATURE` 块外面，只有 `reconcile_once()` 没抛未捕获异常走到末尾才更新）。

**代码精读细节深挖**：看第 619-628 行执行路径：
- 若 `apply_readwrite_rule` 抛异常：被内部 `try...except` 捕获，只打日志和 `inc_metric`，**不会向外抛**，因此第 627-628 行 `set_metric("mnd_ha_healthy_replicas", ...)` 和 `set_metric("mnd_ha_last_success_timestamp_seconds", ...)` **仍然会执行**！
  - 这意味着：如果 Proxy 挂了导致 DistSQL 一直失败，但 MySQL 探活正常，`mnd_ha_last_success_timestamp_seconds` 依然每秒更新，`MndHaControllerStale`（控制器停滞告警）不会触发（这符合该告警“巡检停滞”的本意——巡检循环本身没卡死）；
  - 但代码里缺少一个 **`mnd_ha_dist_sql_last_error_timestamp` 或连续 DistSQL 失败告警规则**！`meinian-alerts.yml` 里目前没有针对 `increase(mnd_ha_dist_sql_errors_total[5m]) > 0` 的告警配置。这是一个**真实的监控盲区**：万一 DistSQL 持续失败（比如 `proxy_admin` 密码错了或两个 Proxy 元数据不同步），Proxy 路由一直不更新，运维却收不到告警！在“深度排障与扩展专题”里我们会专门把这一发现作为案例详细讲解并给出补全告警的 PromQL。

### 3. 常见误区、故障陷阱与排障要点

- 误以为 `LAST_SIGNATURE` 有记忆功能去“对比后端 MySQL 的真实配置”：不，后端 MySQL 不知道 Proxy 的路由签名，`LAST_SIGNATURE` 只是控制器“上次成功告诉 Proxy 的值”。如果有人在控制器运行期间手工用 DistSQL 把 Proxy 规则改成别的值（绕过了控制器），因为后端拓扑的 `signature` 没变，控制器**不会**自动纠正这个人工修改（直到控制器重启或拓扑变化）！这就是纯内存状态控制的经典局限——更彻底的做法是定期（比如每 5 分钟）执行一次 `SHOW READWRITE_SPLITTING RULES` 读取 Proxy 真实规则做比对（Anti-drift / Drift Detection）。

### 4. 知识扩展与进阶演进

- **漂移检测（Configuration Drift Detection）**：生产级控制面（如 Terraform 的 `terraform plan` 定期自动跑、ArgoCD 的 selfHeal 机制）会同时做两件事：既对比内存缓存减少查询开销，又定期回读外部系统实际状态（Observed State）强制对齐。ArgoCD 的 `syncPolicy.automated.selfHeal: true` 就是这个理念在 GitOps 中的体现。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [控制器模式（Reconcile Loop）：Observe → Diff → Act 自愈闭环](#ha-reconcile-loop)
- [DistSQL 体系、`ALTER READWRITE_SPLITTING RULE` 语法与执行上下文](./03-shardingsphere-proxy.md#ss-distsql)
- [可观测性三大支柱（Metrics、Logs、Traces）与传统监控的区别](./09-observability-sre.md#observability-3pillars)
- [Prometheus 告警触发生命周期、`for` 防毛刺与 Alertmanager 分组/抑制/路由](./09-observability-sre.md#alertmanager-routing)
- **反向延伸（其他知识域中被引用于此）**：
  - [node-exporter 宿主机挂载采集机制与磁盘告警漏报案例精读（真实排障）](./09-observability-sre.md#node-exporter-cgroup)
  - [Prometheus 告警触发生命周期、`for` 防毛刺与 Alertmanager 分组/抑制/路由](./09-observability-sre.md#alertmanager-routing)

<a id="ha-read-degradation"></a>

## 读写分离优雅降级：无健康读副本时读流量切回主库

- **难度层级**：`实战`　**标签**：`优雅降级`、`可用性`、`读池兜底`、`雪崩防护`
- **本方案落地位置**：`deploy/tools/ha_controller.py:612-617`

**一句话定义**：当所有异步读副本都宕机或延迟超标时，系统不能让查询全部失败，而是把读存储单元临时切回当前写主库，用主库 CPU 余量换取读服务连续性。

### 1. 核心原理与机制详解

**优雅降级（Graceful Degradation）** 定义：当系统的非核心依赖（如分担负载的读从库）发生故障时，主动牺牲部分非关键性能或特性，保住核心功能继续可用，而不是直接崩溃或全线报错。

在读写分离场景中，4 个异步读副本可能同时不可用（例如：同一台宿主机交换机故障导致 4 台副本所在网段失联，或者一场大促批量导入让 4 个副本同时延迟超过 30 秒被控制器全部剔除）。

此时有两种策略可选：
- **硬失败策略（Fail-Stop）**：报“无可用读节点”错误，所有 `SELECT` 直接失败。适用于金融强一致风控校验（宁可不查也不读脏数据），但对体检预约查询、套餐展示、科室报告列表查询来说，**短暂读一下主库完全可接受，让用户直接看到系统报错体验极差**。
- **降级到主库策略（Fallback to Primary，本方案采用）**：`if not healthy_reads: read_targets = [write_ds]`。把读流量全部引导到当前健康可写的 MGR PRIMARY 上，业务查询照常执行，用户无感知！

**为什么 `read_targets` 传 `[write_ds]` 而不是空列表**（技术与语法双重原因）：
1. DistSQL 语法解析器要求 `READ_STORAGE_UNITS(...)` 括号里至少有一个合法标识符（空括号 `()` 在 ANTLR 文法中直接语法错误，会导致 `apply_readwrite_rule` 抛异常，反而触发不了任何降级，Proxy 还拿着已经全坏掉的 4 个旧读节点继续分发查询！）。
2. 业务语义上，把 `READ_STORAGE_UNITS` 设为当前主库 `mgr_a`/`mgr_b`，Proxy 就把所有非事务 SELECT 路由到主库池子执行，绕开坏掉的读池。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/tools/ha_controller.py:612-617`：
  ```python
  if not healthy_reads:
      log.warning("No healthy read replicas available; temporarily routing reads to PRIMARY %s", write_ds)
      read_targets = [write_ds]
  else:
      read_targets = healthy_reads
  ```
- 恢复自动化：当至少一个异步副本修复（IO/SQL ON 且延迟 < 30s）时，下一轮巡检 `healthy_reads` 非空，签名 `(write_ds, (healthy...))` 再次变化，自动发 DistSQL 把读流量切回读副本池，无需人工介入（Auto-Recovery）。
- 观测与容量联动：
  - 降级发生时 `mnd_ha_healthy_replicas` 为 `0`（注意指标统计的是真实健康副本数，不会因为降级到主库而显示 1，非常诚实！）；
  - 告警 `MndFewHealthyReadReplicas`（健康副本 < 2 持续 5 分钟）会提前预警读冗余能力削弱，运维可在彻底归零前介入；
  - 主库资源限额为 `cpus: "2.0", memory: 2G`，平时写流量用不满 2 核，降级期间临时承担全部读，但需警惕报表类大查询压垮主库 CPU。

### 3. 常见误区、故障陷阱与排障要点

- **降级反噬主库导致“全站雪崩”**：如果读流量里有未加索引的大范围慢查询（比如运营后台导出全年体检记录），平时在 4 个从库上慢慢跑无所谓；一旦降级全打到主库上，InnoDB 行锁/读锁争用和磁盘 IO 飙升会拖慢主库的 INSERT/UPDATE（预约下单、支付回调），导致**连写服务也挂掉**！
  - **防护扩展**：生产应对降级场景配合连接池隔离与熔断限流——给管理后台/报表接口单独配置一个限流的只读连接池或慢查询超时（如 `max_execution_time=5000` 毫秒，MySQL 5.7.8+ 支持优化器 Hint `/*+ MAX_EXECUTION_TIME(5000) */` 强制终止超时的 SELECT，避免拖死主库！）。这是一个超实用的 MySQL 知识扩展。

### 4. 知识扩展与进阶演进

- **多机房/跨 AZ 容灾降级层级**：L1 读从库故障 → 切读主库；L2 主库负载过高 → 对非关键读接口（如历史体检报告推荐、资讯列表）返回本地缓存（Redis 兜底或 Caffeine 本地缓存）或降级静态页；L3 主库整体故障 → 限制非核心写入（排队），优先保障核心扣名额链路。体现分级降级矩阵思想。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [读副本三维探活：连通性、IO/SQL 线程状态与复制延迟判断](#ha-replica-healthcheck)
- [脑裂（Split-Brain）、抖动（Flapping）、迟滞窗口与多实例控制器安全](#ha-fencing-flapping)
- [CAP 定理与 BASE 理论：在 MGR、Sentinel、MongoDB 副本集中的真实映射](#cap-theorem-ha)
- [异步只读副本扩展架构：`skip_replica_start`、`read_only` 与 `super_read_only`](./02-mysql-mgr-gtid.md#mysql-async-replica-readonly)
- **反向延伸（其他知识域中被引用于此）**：
  - [异步只读副本扩展架构：`skip_replica_start`、`read_only` 与 `super_read_only`](./02-mysql-mgr-gtid.md#mysql-async-replica-readonly)
  - [5.5 `!READWRITE_SPLITTING` 新语法精解与常见报错排查](./03-shardingsphere-proxy.md#ss-rws-rule-55)
  - [`transactionalReadQueryStrategy: PRIMARY` 与主从延迟下的“写后读一致”](./03-shardingsphere-proxy.md#ss-transactional-read)
  - [Proxy 后端连接池隔离、`initializationFailTimeout: -1` 与 `-f` 强制启动容错](./03-shardingsphere-proxy.md#ss-pool-failfast)

<a id="ha-fencing-flapping"></a>

## 脑裂（Split-Brain）、抖动（Flapping）、迟滞窗口与多实例控制器安全

- **难度层级**：`扩展`　**标签**：`脑裂防护`、`Fencing`、`迟滞窗口`、`分布式锁`
- **本方案落地位置**：`deploy/mysql/conf/base-mgr.cnf, deploy/tools/ha_controller.py:585-628`

**一句话定义**：网络分区时防止双主同时写靠 Quorum 与 Fencing；防止路由在临界点反复横跳靠冷却期与迟滞窗口；运行多个 HA 控制器副本需要保证并发操作幂等或加 Leader 选举。

### 1. 核心原理与机制详解

**1. 脑裂（Split-Brain）与 Fencing（隔离 fencing  fencing 栅栏隔离）**
脑裂指网络发生分区（如交换机故障把机房切成左右两半），左边 2 个节点认为右边死了，右边 1 个节点认为自己还能服务，结果两边各自选出一个 PRIMARY 同时接收写请求，造成数据永久分叉。
- **第一道防线（数据层 Quorum）**：MGR 用多数派投票保证左边（2/3 票）能选新主继续写，右边（1/3 票）达不到多数派，组通信层自动停止事务认证。配合 `exit_state_action = READ_ONLY` 把落单旧主设为只读。所以 MGR 层面**天然抗双主脑裂**（与基于简单心跳超时的传统主从架构截然不同——传统主从若两边互相探测不到就都可能升主，需要 Keepalived 的 nopreempt + 脚本检查多数派或 STONITH 强制断电对端机器）。
- **第二道防线（应用代理层防误连旧主）**：万一旧主变成 `READ_ONLY` 前还有几秒窗口，或者运维误把写连接指到只读节点，业务会收到 `read-only` 错误而失败，不会污染数据。`ha-controller` 找主库要求 `read_only=0` 也是同样的 fencing 检查。

**2. 抖动（Flapping）与迟滞（Hysteresis）/ 冷却（Cooldown）**
在阈值边缘震荡是分布式监控的常见顽疾（例如延迟刚好在 30 秒阈值上下波动）：
- **迟滞窗口**：借鉴温控器原理——空调设定 26°C，不会是高于 26.01 制冷、低于 26.00 制热地每秒启停压缩机，而是 **升到 27°C 启动制冷，降到 25°C 停止制冷**。套用到副本探活：延迟 **> 45s 剔除**，**< 20s 才加回**（进出用不同阈值）。
- **最小驻留时间（Min Hold Time / Cooldown）**：一个节点被加入读池后，至少保持 30 秒不被摘除（除非完全连不上）；同样触发动作后设置 10–15 秒冷却窗口。Prometheus 告警的 `for: 1m` 也是冷却思想的体现（持续 1 分钟都异常才触发告警，避免瞬时毛刺）。

**3. 多实例部署 HA 控制器时的并发安全**
当前编排中 `ha-controller` 只有 1 个容器。如果为了增加控制器自身冗余，把 `ha-controller` 扩成 2 个实例同时跑（`docker compose up --scale ha-controller=2`），会发生什么？
- 两个控制器算出的目标拓扑几乎总是相同的（基于同一个 MySQL P_S 视图），所以它们并发执行 `ALTER READWRITE_SPLITTING RULE` 的结果是一样的（**幂等可收敛**），不会把规则改乱；
- 但有两个小副作用：a) 网络往返期间某瞬间视图不一致，A 发 `mgr_a` 而 B 晚 0.1 秒发旧缓存 `mgr_b`（短暂后 A 下一轮 3 秒内再纠正）；b) 两者都会把 `mnd_ha_primary_switches_total` 各自计数一倍，Prometheus `sum()` 后指标翻倍失真。
- 严谨的多实例控制器做法：用 Redis `SET lock_key uuid NX PX 10000`（带自动过期与看门狗续期的分布式锁）或 ZooKeeper 临时顺序节点实现 **Leader Election（领导选举）**，只有 Leader 实例负责发 DistSQL 和更新业务指标，其余实例热备待命。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- 当前 MGR 防脑裂组合：`base-mgr.cnf` 的 `group_replication_exit_state_action = READ_ONLY` + 3 节点 Paxos Quorum + `ha_controller.py` 的 `read_only=0` 实连校验。
- MGR 参数中还有两道防网络抖动的缓冲阀：`group_replication_member_expel_timeout = 60`（失联 60 秒才踢出，防止瞬断重连）与 `flow_control` 流控。
- 运维层防呆：告警 `MndMgrPrimarySwitched`（`increase(mnd_ha_primary_switches_total[10m]) > 0`）一旦 10 分钟内发生切主立即发通知——如果是脑裂前兆或主库反复震荡，运维第一时间介入，而不是悄无声息。

### 3. 常见误区、故障陷阱与排障要点

- 以为 `SET lock_key NX` 分布式锁绝对安全：如果 Leader 拿到锁后发生 Full GC 暂停了 15 秒，锁已过期，另一个控制器拿到新锁开始干活，老 Leader GC 醒来后仍然以为自己有锁继续发请求（**脑裂式并发写**）。这就是为什么只依赖简单分布式锁不够，而 **DistSQL 本身是幂等声明式覆盖**拯救了我们的场景——即便锁失效两人同时写，写的也是同一个正确目标值，不会损坏数据。这就是“幂等设计优于单纯依赖分布式锁”的经典工程哲学（Martin Kleppmann《DDIA》中“fencing token 栅栏令牌”讨论的核心案例）。

### 4. 知识扩展与进阶演进

- **Fencing Token（栅栏令牌）进阶**：真正防“旧 Leader 醒来写坏数据”的标准解法是单调递增令牌（如 ZK 的 `zxid` 或 etcd revision）：每次 Leader 切换生成更大的序号 token，被写入方（这里是 Proxy）拒绝携带更小 token 的写请求。Sharded KV 和分布式文件系统（HDFS Lease）均采用此机制保证强一致单写者。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [MGR 共识协议 XCom（Paxos 变体）与法定人数 Quorum](./02-mysql-mgr-gtid.md#mysql-paxos-xcom)
- [路由签名幂等防抖与失败不更新状态的重试机制](#ha-signature-idempotent)
- [CAP 定理与 BASE 理论：在 MGR、Sentinel、MongoDB 副本集中的真实映射](#cap-theorem-ha)
- [读副本三维探活：连通性、IO/SQL 线程状态与复制延迟判断](#ha-replica-healthcheck)
- **反向延伸（其他知识域中被引用于此）**：
  - [GTID 超集/子集/分叉判定算法与 MGR 安全自举防“数据回退”](./02-mysql-mgr-gtid.md#mysql-gtid-superset)

<a id="cap-theorem-ha"></a>

## CAP 定理与 BASE 理论：在 MGR、Sentinel、MongoDB 副本集中的真实映射

- **难度层级**：`扩展`　**标签**：`CAP定理`、`BASE`、`网络分区`、`CP与AP`
- **本方案落地位置**：`deploy/mysql/conf/base-mgr.cnf, deploy/redis/conf/sentinel.conf.template`

**一句话定义**：CAP 中的 P（分区容忍）在分布式网络中不可回避，真正抉择是分区发生时选 C（一致性，拒绝少数派写入）还是 A（可用性，允许各分区独立写入后合并）。

### 1. 核心原理与机制详解

Eric Brewer 提出的 CAP 定理常被误读为“三个指标只能三选二，随便挑两个”。准确理解是：
- **C（Consistency，线性一致性/强一致性）**：在任意时刻，所有客户端读到的都是最近一次成功写入的值（或先后的合法顺序），不存在“刚从 A 写完，从 B 读到旧值”。
- **A（Availability，可用性）**：每个发送到**非故障节点**的请求都能在有限时间内得到非错误响应（不要求读到最新值，但必须响应）。
- **P（Partition Tolerance，分区容错性）**：网络发生丢包或链路断裂，把节点分成互不通信的若干组时，系统仍能继续运行。

**核心推论**：现实中跨机房、跨容器网络丢包不可避免（P 必须保留），所以真正的选择题只在**网络分区发生的那一刻**摆在你面前：
- 选 **CP**：少数派分区（比如 3 节点里落单的 1 台）即使收不到多数派消息，也不能擅自处理写请求（否则两边各写各的破坏一致性），因此少数派节点**拒绝服务（牺牲 A）**来保证数据不冲突。
- 选 **AP**：各分区独立继续接收写请求（保证可用性 A），等网络恢复后再通过冲突解决算法（如 CRDT 无冲突复制数据类型、时间戳最后写入者胜 LWW）合并数据——但合并可能覆盖掉用户已经看到成功的操作，产生业务矛盾（例如两张剩余名额为 1 的票在两边分区各卖出去 1 张，合并后卖出 2 张，超卖了！）。

**把本方案的四大存储组件放进 CAP 坐标系**：
| 组件 | 模式选择 | 网络分区时的行为（牺牲 A 保 C 的实证） |
| --- | --- | --- |
| **MySQL MGR** | **CP** | 3 节点若 1 台在少数派网络，它无法获得 2 票 Paxos 认证，写入阻塞直至超时，且 `exit_state_action=READ_ONLY` 把它变只读；多数派 2 台正常选主写 |
| **Redis Sentinel** | **偏 CP（最终一致性，但尽力保 C）** | 注意：Redis 主从复制本身是**异步**的！Sentinel 只在旧主失联时提升一个新主，它**不保证旧主已执行的写 100% 同步到新主**（存在异步丢数据窗口），但它用 `min-replicas-to-write` 和 quorum 尽量减少双主同时接写的时间（旧主隔离期间若配置 `min-replicas-to-write 1` 会自动停止写） |
| **MongoDB 副本集** | **CP** | 3 节点选举需多数派（2 票）才能产生可写 Primary；落单节点自动降级为 Secondary 不可写。若写操作指定 `writeConcern: w:majority`，则已确认写成功的数据不会因切主回滚丢失（若 `w:1` 未开 majority 确认，仍可能发生 Rollback 回滚） |
| **ZooKeeper** | **CP** | 遵循 ZAB 多数派提交，少于 2 个节点存活时拒绝一切写事务（保证元数据强一致），已同步的读在 Follower 上仍可提供 |
| **ShardingSphere-Proxy（数据面路由）** | **对读降级体现局部 A** | `ha-controller` 在无健康读副本时把读切到主库，是在一致性允许范围内（读的是主库最新数据，不丢 C）提升系统整体 A 的典范——**它不违背 CAP，因为它没有牺牲一致性去换可用性** |

**BASE 理论（Basically Available, Soft state, Eventually consistent，基本可用、软状态、最终一致性）**：
作为对 AP 系统的工程补充，BASE 允许数据存在中间不一致状态，但最终会收敛一致。本方案中 **Redis 名额预扣 → MySQL 异步落库对账**、**异步只读副本读延迟** 就是典型的 BASE/最终一致性应用场景——在强一致不可兼得的高并发路径（秒杀扣名额）用软状态换取吞吐，再通过补偿与对账收敛到正确状态。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- 体检预约名额防超卖（PRD R-01）体现了对 CAP 的清醒认知：名额是**稀缺不可超卖的强一致资源**（绝不能 AP 允许两边超卖后再合并），因此名额权威状态最终必须落在 CP 存储（Redis Lua 单线程原子扣减 + MySQL InnoDB 行锁兜底），而对时延不敏感的“科室检查结果查看”“历史体检列表分页”放在异步读副本上做 BASE 最终一致。
- 组内 `mysql-consistency-level` 设 `BEFORE_ON_PRIMARY_FAILOVER` 进一步加固了 MGR 在 CP 模式下的 C（切主后依然强一致）。

### 3. 常见误区、故障陷阱与排障要点

- 把 CAP 理解成“Mysql 就是 CA、Mongo 就是 CP、Cassandra 就是 AP”贴在架构图上完事：CAP 只有在 **P 发生时**才有讨论意义，平时网络正常时大家都可以既 C 又 A。脱离网络分区谈 CAP 是没有工程指导意义的。

### 4. 知识扩展与进阶演进

- **PACELC 模型（CAP 的扩展升级版）**：由 Daniel Abadi 提出，形式化为 `if P (分区发生) then (A vs C) else (L (Latency 延迟) vs C (一致性))`——它指出即便网络没有分区（正常运行时），分布式系统也时刻在做**延迟与一致性**的权衡（例如 MGR 用 Paxos 跨网络确认换来了强一致但增加了提交延迟 RTT；MySQL 异步复制延迟低但弱一致）。PACELC 比 CAP 更贴近日常性能调优决策。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [MGR 五种事务一致性级别与 K4（EVENTUAL 丢事务/脏读）修复](./02-mysql-mgr-gtid.md#mysql-consistency-level)
- [Sentinel 哨兵监控：主观下线 SDOWN、客观下线 ODOWN 与 `quorum=2` 的真正含义](./05-redis-sentinel.md#redis-sentinel-sdown-odown)
- [MongoDB 副本集 Raft 选举协议、`priority` 权重与多数派心跳](./06-mongodb-replicaset.md#mongo-rs-election)
- [读写分离优雅降级：无健康读副本时读流量切回主库](#ha-read-degradation)
- **反向延伸（其他知识域中被引用于此）**：
  - [MGR 共识协议 XCom（Paxos 变体）与法定人数 Quorum](./02-mysql-mgr-gtid.md#mysql-paxos-xcom)
  - [MGR 五种事务一致性级别与 K4（EVENTUAL 丢事务/脏读）修复](./02-mysql-mgr-gtid.md#mysql-consistency-level)
  - [ZooKeeper 集群仲裁（Ensemble）、ZAB 协议、端口与四字命令健康检查](./03-shardingsphere-proxy.md#zk-ensemble-quorum)
  - [Sentinel 哨兵监控：主观下线 SDOWN、客观下线 ODOWN 与 `quorum=2` 的真正含义](./05-redis-sentinel.md#redis-sentinel-sdown-odown)
  - [MongoDB 副本集 Raft 选举协议、`priority` 权重与多数派心跳](./06-mongodb-replicaset.md#mongo-rs-election)
  - [写关注（writeConcern）、读偏好（readPreference）与副本集数据回滚](./06-mongodb-replicaset.md#mongo-write-concern-read)
  - [纠删码（Erasure Coding）数学原理：EC:2 读容忍 2 节点、写容忍 1 节点的推导](./07-minio-ec-storage.md#minio-erasure-coding)
  - [从单机 28 容器（K1 风险）到多物理机生产集群：故障域、VIP 与 K8s 演进](./10-security-compliance-business.md#multi-host-production)

---

## 域间导航

- 上一域：[D3 · ShardingSphere-Proxy 5.5 与 ZooKeeper](./03-shardingsphere-proxy.md)
- 下一域：[D5 · Redis 名额扣减、持久化与 Sentinel 哨兵](./05-redis-sentinel.md)
- 返回：[知识网总索引 README](/knowledge/)
