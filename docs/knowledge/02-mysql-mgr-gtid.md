# D2 · MySQL MGR 组复制与 GTID 一致性

> 返回总索引：[美年大健康 Docker Compose 知识网总览](/knowledge/) ｜ 交互式知识网与结构图门户：直接用浏览器打开 <a href="/knowledge-portal/index.html" target="_blank" rel="noopener" class="vp-raw">`index.html`</a>（完全离线可用）
>
> **本域关键词**：MGR、Paxos、GTID、BEFORE_ON_PRIMARY_FAILOVER、Clone、InnoDB

## 本域导读

关系型交易数据（预约单、支付单、体检状态）的底座。围绕 MGR 多数派共识、GTID 集合与超集判定、五种事务一致性级别、分布式恢复与 keyring/SSL 公钥、SQL_LOG_BIN 账号预建、InnoDB 约束与双 1 持久化展开。

## 本域知识结构图（Mermaid Mindmap）

```mermaid
mindmap
  root((MySQL MGR 组复制与 GTID 一致性))
    MySQL 高可用演进：异步复制 → 半同步复制 → MGR 组复制
    MGR 共识协议 XCom（Paxos 变体）与法定人数 Quorum
    单主模式 vs 多主模式、写冲突认证与 `member_weight` 选主优先级
    GTID 原理、GTID 集合区间表示与为什么它能救命
    GTID 超集/子集/分叉判定算法与 MGR 安全自举防“数据回退”
    MGR 五种事务一致性级别与 K4（EVENTUAL 丢事务/脏读）修复
    分布式恢复两阶段、Clone 插件与 `caching_sha2_password` 公钥认证
    `SQL_LOG_BIN=0` 本地预建复制账号与为什么“在线建账号”会导致 GTID 分叉
    MGR 存储引擎硬约束、`loose-` 前缀、字符集与 InnoDB 双 1 持久化
    异步只读副本扩展架构：`skip_replica_start`、`read_only` 与 `super_read_only`
```

## 本域知识节点目录

- [`基础` · MySQL 高可用演进：异步复制 → 半同步复制 → MGR 组复制](#mysql-repl-evolution) —— 异步复制简单但有丢数据风险（RPO>0）；半同步解决提交前确认但主库故障仍需外部工具切主；MGR 用 Paxos 多数派共识把复制、认证与自动选主内聚到 MySQL 内核。
- [`进阶` · MGR 共识协议 XCom（Paxos 变体）与法定人数 Quorum](#mysql-paxos-xcom) —— MGR 用基于 Paxos 的 XCom 在组通信层（33061 端口）对事务达成一致，3 节点允许坏 1 个，2 节点或单节点无法形成多数派拒绝写入。
- [`进阶` · 单主模式 vs 多主模式、写冲突认证与 `member_weight` 选主优先级](#mysql-single-primary) —— 单主模式只在一个节点开放写避免写冲突，切主时按 member_weight 高者优先（同权重再比 server_uuid 字典序）；多主模式需处理跨节点写同一行的冲突回滚。
- [`基础` · GTID 原理、GTID 集合区间表示与为什么它能救命](#mysql-gtid-principle) —— GTID = source_uuid:transaction_id，是全局唯一的事务身份证；`gtid_executed` 记录服务器执行过的全部事务集合，用区间压缩表示，切换复制源无需找 binlog 文件位置。
- [`实战` · GTID 超集/子集/分叉判定算法与 MGR 安全自举防“数据回退”](#mysql-gtid-superset) —— 集群全离线重启时绝不能让固定的 mysql-a-m 先 bootstrap：若它是数据较少的旧主，会自成一个新组导致其余有更新数据的节点拒绝加入或覆盖，必须只让 GTID 超集节点自举，分叉时拒绝盲启。
- [`进阶` · MGR 五种事务一致性级别与 K4（EVENTUAL 丢事务/脏读）修复](#mysql-consistency-level) —— MGR 默认 EVENTUAL 在切主后新主可能还没回放完已认证事务就开放写，导致旧数据覆盖/读取旧值；BEFORE_ON_PRIMARY_FAILOVER 保证切主先追平再服务。
- [`进阶` · 分布式恢复两阶段、Clone 插件与 `caching_sha2_password` 公钥认证](#mysql-distributed-recovery) —— 新成员加入 MGR 先走分布式恢复：差集较小走增量 binlog 补发，差集过大走 Clone 插件物理全量克隆；认证默认用 caching_sha2_password，非 SSL 下需要 RSA 公钥交换。
- [`实战` · `SQL_LOG_BIN=0` 本地预建复制账号与为什么“在线建账号”会导致 GTID 分叉](#mysql-sqllogbin-account) —— 在组离线/未对齐时直接 CREATE USER 若写入 binlog，会给每台机器本地 GTID 集合加入独有的 uuid:N，造成三台机器 GTID 互不为超集或恢复冲突；必须 SET SESSION SQL_LOG_BIN=0 本地建号。
- [`基础` · MGR 存储引擎硬约束、`loose-` 前缀、字符集与 InnoDB 双 1 持久化](#mysql-innodb-mgr-constraints) —— MGR 强制要求 InnoDB + 主键（或等效非空唯一键）+ ROW 格式，用 `disabled_storage_engines` 禁掉 MEMORY/MyISAM；插件参数加 `loose-` 防止未加载时启动失败。
- [`进阶` · 异步只读副本扩展架构：`skip_replica_start`、`read_only` 与 `super_read_only`](#mysql-async-replica-readonly) —— 读请求通过 4 个不加入 MGR 组的异步副本横向扩展；`read_only` 只约束普通用户而 root（SUPER）仍可写，故 ha-controller 重挂复制前需 STOP REPLICA 并配合 GTID 定位。

---

<a id="mysql-repl-evolution"></a>

## MySQL 高可用演进：异步复制 → 半同步复制 → MGR 组复制

- **难度层级**：`基础`　**标签**：`主从复制`、`半同步`、`MGR`、`演进史`
- **本方案落地位置**：`docker-compose.yml:324-376, deploy/mysql/conf/base-mgr.cnf`

**一句话定义**：异步复制简单但有丢数据风险（RPO>0）；半同步解决提交前确认但主库故障仍需外部工具切主；MGR 用 Paxos 多数派共识把复制、认证与自动选主内聚到 MySQL 内核。

### 1. 核心原理与机制详解

1. **传统异步主从复制（Async Replication）**：主库事务提交并写 binlog 后立即返回成功给客户端，不等待任何从库确认。Dump 线程异步把 binlog 推给从库 IO 线程写入 relay log，SQL 线程回放。优点是主库性能几乎无损；致命缺点是主库宕机且未同步事务丢失（RPO > 0），且需要外部组件（MHA、Orchestrator、Keepalived+脚本）判断主库死活并执行 `CHANGE MASTER`——原课程 9 容器方案（PRD K1–K3 背景）正是停在这一代架构。
2. **半同步复制（Semi-Sync Replication，插件 `rpl_semi_sync_master`）**：主库事务在提交阶段把 binlog 写到存储引擎后、向客户端返回 ACK 前，阻塞等待至少 `rpl_semi_sync_master_wait_for_slave_count` 个从库确认已收到 relay log。解决了“提交后立刻宕机丢事务”的问题，但注意：
   - 等待超时（`rpl_semi_sync_master_timeout`）后自动退化为异步复制，不会一直卡死；
   - 它**不解决自动选主**（从库 relay log 可能还没回放完），仍需 Orchestrator/Keepalived 等外部工具；
   - 半同步认证发生在 binlog 写盘、InnoDB commit 之前（AFTER_SYNC 模式）而非存储引擎提交后。
3. **MGR（MySQL Group Replication，组复制，5.7.17 引入、8.0 成熟）**：把复制协议升级为基于 **Paxos（MySQL 自研 XCom 实现）的组通信**——事务在本地执行后不立即提交，而是打包写入集（write-set）广播给全组，多数派成员收到并完成 **冲突认证（Certification）** 后才允许提交。组内成员内置故障检测与自动选主，主库宕机由多数派在线成员自动推举新主。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

本方案采用 **“3 节点 MGR（强一致写） + 4 个传统异步只读副本（横向读扩展）”** 的混合架构：
- `mysql-a-m`（172.31.3.11）、`mysql-b-m`（.12）、`mysql-quorum`（.13）跑 MGR 单主模式（`base-mgr.cnf`），替代原课程的“主+从+独立仲裁容器（mysql_arbitrator）”。注释明确说明：这里 `mysql-quorum` 是一个**拥有完整 InnoDB 数据的真实成员**（低 `member_weight=60`），而不是只投票不存数据的空仲裁节点，因此容灾时它本身就能被提升为新主继续承载写入。
- 4 个异步副本 `mysql-a-s1/s2`、`mysql-b-s1/s2`（.14–.17）不加入 Paxos 组，异步复制当前 MGR PRIMARY 的 binlog，供读流量分流。

### 3. 常见误区、故障陷阱与排障要点

- 认为“半同步复制 + 双主互备”就能高枕无忧：双主互备若不限制写入口，两边同时自增主键冲突（`auto_increment_increment` 处理不当）、DDL 不兼容或网络分区双写会导致数据撕裂（脑裂），事后只能人工对账合并。
- 认为 MGR 天然 0 延迟：`BEFORE_ON_PRIMARY_FAILOVER` 只保证切主后新主不丢已认证事务，日常事务提交仍需跨网络 Paxos 往返（RTT），延迟高于纯异步本地提交。

### 4. 知识扩展与进阶演进

- **同赛道其他方案对比**：Galera Cluster（MariaDB / Percona XtraDB Cluster，多主同步复制、 certification 冲突检测鼻祖）、InnoDB Cluster（MGR + MySQL Shell + MySQL Router 官方全家桶）、Vitess（YouTube 开源分片中间层，底层异步复制 + etcd 选主）、TiDB（Go 实现 Raft + 分布式 KV，彻底抛弃单机 MySQL 架构）。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [MGR 共识协议 XCom（Paxos 变体）与法定人数 Quorum](#mysql-paxos-xcom)
- [单主模式 vs 多主模式、写冲突认证与 `member_weight` 选主优先级](#mysql-single-primary)
- [MGR 五种事务一致性级别与 K4（EVENTUAL 丢事务/脏读）修复](#mysql-consistency-level)
- [异步只读副本扩展架构：`skip_replica_start`、`read_only` 与 `super_read_only`](#mysql-async-replica-readonly)

<a id="mysql-paxos-xcom"></a>

## MGR 共识协议 XCom（Paxos 变体）与法定人数 Quorum

- **难度层级**：`进阶`　**标签**：`Paxos`、`XCom`、`Quorum`、`33061`
- **本方案落地位置**：`deploy/mysql/conf/base-mgr.cnf:32-48, deploy/tools/ha_controller.py:493-500`

**一句话定义**：MGR 用基于 Paxos 的 XCom 在组通信层（33061 端口）对事务达成一致，3 节点允许坏 1 个，2 节点或单节点无法形成多数派拒绝写入。

### 1. 核心原理与机制详解

**Quorum（法定人数）公式**：`Q = floor(N / 2) + 1`。N=3 时 Q=2；N=5 时 Q=3。任何写决策必须获得至少 Q 个成员同意。两个不同的多数派集合必然有交集（`Q + Q > N`），因此系统不会同时出现两个“合法多数派”各自选出不同的主库——这就是多数派共识防止网络分区脑裂的数学根基。

MySQL MGR 底层使用 **XCom**（eXtended Communication，一种 Paxos 的高性能广播优化实现）：
1. 事务在 PRIMARY 本地执行到提交前，生成事务的 **写入集（Write Set：修改行的主键/唯一键哈希集合）** 与 binlog 事件包。
2. 通过 XCom 向全组广播（组通信监听端口 **33061**，与客户端 SQL 端口 3306 完全独立）。
3. 全组成员在本地进行 **冲突认证（Certification）**：检查该事务修改的行在本节点是否已经存在更新的 GTID 版本（基于 `transaction_write_set` 与已提交事务的 write-set 做冲突比较）。
4. 大多数成员同意且通过认证后，事务进入各成员回放/提交流程；PRIMARY 收到多数派 ACK 后向客户端返回成功。

**组退出与离线保护参数**：
- `group_replication_exit_state_action = READ_ONLY`：当节点因失去多数派联系或被踢出而离开组时，自动把自己设为 `read_only`（8.0 默认 `OFFLINE_MODE` 或 `READ_ONLY` 可配）。设成 `READ_ONLY` 而非放任可写至关重要——否则网络分区里落单的小组成员还在收应用写入，就会分裂出一份不可调和的数据。
- `group_replication_member_expel_timeout = 60`：成员失联后先怀疑（suspect），60 秒宽限期内不立即踢出，超时才从成员列表驱逐（避免短暂网络抖动导致成员频繁进出）。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `base-mgr.cnf`：`loose-group_replication_group_seeds = "172.31.3.11:33061,172.31.3.12:33061,172.31.3.13:33061"`，`ip_allowlist = "172.31.3.11,172.31.3.12,172.31.3.13"`（IP 白名单只允许组内三台通信，8.0.22+ 替代废弃的 `ip_whitelist`），`group_replication_local_address` 写在各节点 `99-node.cnf` 用 `IP:33061`。
- `group_replication_flow_control_mode = QUOTA`（流控模式）：当从成员认证队列堆积超过阈值（`flow_control_certifier_threshold = 25000` 个事务）时，通知写节点放慢事务产生速度，防止从库被写爆后复制延迟无限拉大。
- `ha-controller` 的 `find_primary()` 逻辑要求 `MEMBER_STATE == "ONLINE"` 且 `MEMBER_ROLE == "PRIMARY"` 且实测 `read_only=0` 才认定为可写主库——正好与 `exit_state_action=READ_ONLY` 配合，即使网络抖动节点还没被彻底驱逐，一旦失去写资格（`read_only=1`）也不会被路由写流量。

### 3. 常见误区、故障陷阱与排障要点

- 容器内 MGR 只暴露/连通 3306 忘了 33061：所有节点 SQL 都能连上，但组通信不通，成员永远处于 `OFFLINE`/`RECOVERING` 然后超时 `ERROR`。在自定义 bridge 内 33061 默认同网络互通，跨物理机时必须开放防火墙 TCP 33061（或自定义 `local_address` 端口）。
- 试图给 MGR 部署 2 个数据节点“省一台服务器”：2 节点挂 1 个就只剩 1 票，达不到 Quorum=2，整个组拒绝写入，可用性反而比单机还差！这就是高可用集群几乎总是奇数台的根本原因。

### 4. 知识扩展与进阶演进

- **Raft vs Paxos**：Raft 强调可理解性（先强 Leader 选举再日志复制，日志连续性约束强），etcd、Consul、TiKV、MongoDB 副本集都用 Raft 或其变体；XCom 基于 Multi-Paxos 并针对广播做了优化，允许任意成员接收写请求转发给主（单主模式下非主成员收到写会自动 forward 或直接拒绝，取决于参数配置）。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [单主模式 vs 多主模式、写冲突认证与 `member_weight` 选主优先级](#mysql-single-primary)
- [MySQL 高可用演进：异步复制 → 半同步复制 → MGR 组复制](#mysql-repl-evolution)
- [ZooKeeper 集群仲裁（Ensemble）、ZAB 协议、端口与四字命令健康检查](./03-shardingsphere-proxy.md#zk-ensemble-quorum)
- [CAP 定理与 BASE 理论：在 MGR、Sentinel、MongoDB 副本集中的真实映射](./04-ha-controller-design.md#cap-theorem-ha)
- **反向延伸（其他知识域中被引用于此）**：
  - [Docker 内嵌 DNS `127.0.0.11` 与数据库主机名解析链](./01-docker-compose-engineering.md#compose-dns-resolver)
  - [ZooKeeper 集群仲裁（Ensemble）、ZAB 协议、端口与四字命令健康检查](./03-shardingsphere-proxy.md#zk-ensemble-quorum)
  - [真实写主库发现三重校验：组状态、角色与 `read_only=0`](./04-ha-controller-design.md#ha-primary-discovery)
  - [脑裂（Split-Brain）、抖动（Flapping）、迟滞窗口与多实例控制器安全](./04-ha-controller-design.md#ha-fencing-flapping)

<a id="mysql-single-primary"></a>

## 单主模式 vs 多主模式、写冲突认证与 `member_weight` 选主优先级

- **难度层级**：`进阶`　**标签**：`single-primary`、`member_weight`、`冲突认证`、`自动选主`
- **本方案落地位置**：`deploy/mysql/nodes/mysql-a-m.cnf, deploy/mysql/conf/base-mgr.cnf:36-37`

**一句话定义**：单主模式只在一个节点开放写避免写冲突，切主时按 member_weight 高者优先（同权重再比 server_uuid 字典序）；多主模式需处理跨节点写同一行的冲突回滚。

### 1. 核心原理与机制详解

**单主模式（Single-Primary Mode）**：
`group_replication_single_primary_mode = ON` 且 `enforce_update_everywhere_checks = OFF`。只有组内当前 PRIMARY 可写（其余成员自动置 `super_read_only=ON`）。应用/Proxy 只需知道“当前谁是主”，无并发写冲突烦恼，适合绝大多数 OLTP 业务（如体检预约下单）。当主库宕机被判定故障后，剩余 ONLINE 成员按规则自动选新主并放开 `read_only`。

**自动选主（Failover Election）优先级顺序**（MySQL 8.0）：
1. `MEMBER_ROLE = PRIMARY` 的唯一候选人由存活成员内部推举，比较顺序通常是：
   - 先看 `group_replication_member_weight`（取值 0–100，默认 50）**权重高者优先**；
   - 权重相同时比较 `server_uuid`（默认按字典序小者优先，8.0.14+ 行为；部分版本早期是 OS 排序或字典序，运维上不要依赖默认值，显式设权重）。
2. 新主选出后，旧主可能还有已认证但尚未在新主回放完的事务，新主**必须先把这些 backlog 应用完才开放写**（取决于一致性级别设置）——这就是 K4 问题的关键。

**多主模式（Multi-Primary Mode）**：所有成员 `read_only=0` 都可写，事务在组内做 write-set 冲突认证；如果节点 A 和节点 B 同时改同一行，认证冲突时**只有一个事务提交成功，另一个事务被回滚（Rollback）**，应用会收到死锁/冲突类错误需要重试。适合地理分散多活写入，但对应用幂等与重试要求高。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

本方案 3 个 MGR 节点的权重显式拉开梯度（见 `deploy/mysql/nodes/*.cnf`）：
- `mysql-a-m.cnf`：`member_weight = 100`（首选主库）
- `mysql-b-m.cnf`：`member_weight = 80`（第二候选）
- `mysql-quorum.cnf`：`member_weight = 60`（兜底候选，注释里说明由原 `mysql_arbitrator` 升级而来，数据完整但权重最低）

同时 `base-mgr.cnf` 配置 `loose-group_replication_single_primary_mode = ON`、`loose-group_replication_enforce_update_everywhere_checks = OFF`、`loose-group_replication_consistency = BEFORE_ON_PRIMARY_FAILOVER`。

### 3. 常见误区、故障陷阱与排障要点

- **旧主恢复后“自动抢回主位”误解**：`member_weight` 只在选举发生时起作用。如果旧主 `mysql-a-m` 宕机后新主切到 `mysql-b-m`，之后 `mysql-a-m` 重启重新加回组，它默认**以 SECONDARY 角色加入**，不会立刻抢占回主库（避免主库来回震荡）；只有等下一次 `mysql-b-m` 故障或手动 `SELECT group_replication_set_as_primary('...')` 才按权重切换。
- `ha_controller.py` 进程内记录 `LAST_PRIMARY` 并在变化时 `inc_metric("mnd_ha_primary_switches_total")` 触发 Prometheus 切主告警——这就是为了感知非预期切主。

### 4. 知识扩展与进阶演进

- **手动切换主库（计划内运维）**：使用 UDF 函数 `SELECT group_replication_set_as_primary('member_uuid')`（可在目标成员上执行 `SELECT group_replication_switch_to_single_primary_mode()` 等）。UDF 执行是阻塞式的，直到所有事务切换完成。
- **无权重选主优化（8.0.27+）**：官方引入了基于节点最近执行事务吞吐量的更智能选主策略补充权重机制，减少把主库切给一个刚加入且 binlog 回放积压严重的节点。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [MGR 五种事务一致性级别与 K4（EVENTUAL 丢事务/脏读）修复](#mysql-consistency-level)
- [MGR 共识协议 XCom（Paxos 变体）与法定人数 Quorum](#mysql-paxos-xcom)
- [真实写主库发现三重校验：组状态、角色与 `read_only=0`](./04-ha-controller-design.md#ha-primary-discovery)
- **反向延伸（其他知识域中被引用于此）**：
  - [逻辑库、存储单元（Storage Unit）与 ShardingSphere 规则模型](./03-shardingsphere-proxy.md#ss-logic-db-storage-unit)
  - [真实写主库发现三重校验：组状态、角色与 `read_only=0`](./04-ha-controller-design.md#ha-primary-discovery)
  - [MongoDB 副本集 Raft 选举协议、`priority` 权重与多数派心跳](./06-mongodb-replicaset.md#mongo-rs-election)

<a id="mysql-gtid-principle"></a>

## GTID 原理、GTID 集合区间表示与为什么它能救命

- **难度层级**：`基础`　**标签**：`GTID`、`binlog`、`主从定位`
- **本方案落地位置**：`deploy/mysql/conf/base-mgr.cnf:24-31, deploy/tools/mgr_bootstrap.py:228-238`

**一句话定义**：GTID = source_uuid:transaction_id，是全局唯一的事务身份证；`gtid_executed` 记录服务器执行过的全部事务集合，用区间压缩表示，切换复制源无需找 binlog 文件位置。

### 1. 核心原理与机制详解

传统基于 **binlog 文件名 + 偏移量（如 `mysql-bin.000017, pos 491234`）** 的复制定位有一个致命缺陷：每个 MySQL 实例的 binlog 文件编号和字节位置是各自独立的。当主库从 A 切到 B 时，C 不能简单地拿“在 A 的 binlog.000017 位置 491234”去 B 上找——B 的文件编号可能只到 `.000009`，强行接上轻则漏事务，重则重复执行导致主键冲突。

**GTID（Global Transaction Identifier，全局事务标识符）** 解决了这个拓扑无关问题：
- 格式：`GTID = 3E11FA47-71CA-11E1-9E33-C80AA9429562:23`（执行该事务的 server_uuid + 该服务器单调递增的事务序号）。
- MySQL 服务器维护几个关键 GTID 集合变量：
  - `@@global.gtid_executed`：**本服务器已执行提交**的所有事务集合（存于 binlog 或 `mysql.gtid_executed` 表中，重启不丢）。
  - `@@global.gtid_purged`：已从 binlog 中被 purge 清理掉的事务集合。
  - `Retrieved_Gtid_Set`（副本视角）：IO 线程从源端下载到 relay log 的 GTID 集合。
- **字符串编码格式**：`uuid:1-10:12-20,uuid2:1-5:8`——冒号分隔，第一个冒号前是 UUID，后续每段是闭区间 `start-end` 或单值 `n`，多个 UUID 块用逗号分隔。
- 开启 GTID 需同时设置 `gtid_mode = ON` 与 `enforce_gtid_consistency = ON`（禁止 `CREATE TABLE ... SELECT` 非事务性 DDL、`CREATE TEMPORARY TABLE` 在事务内等非幂等语句，保证事务严格可回放）。
- 切换复制源时只需 `SOURCE_AUTO_POSITION=1`：副本把“我已经执行过的 GTID 集合”发给新源，新源从自己的 binlog 中挑出副本**还没执行过的差集**发送过来。天然幂等、自动跳过重复事务！

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `base-mgr.cnf` 与 `base-replica.cnf` 都开启 `gtid_mode = ON`、`enforce_gtid_consistency = ON`、`binlog_format = ROW`（行级复制，MGR 强制要求 ROW 格式，因为写集认证基于行数据哈希）、`log_bin = mysql-bin`、`log_replica_updates = ON`。
- `binlog_expire_logs_seconds = 604800`（保留 7 天 binlog）：binlog 过期清理后，对应事务记录转入 `gtid_purged`；若副本落后超过 7 天，源端 binlog 已被清理无法增量补数据，副本会报错（`1236` 主库 binlog 丢失错误），必须重做副本（MGR 用 Clone 插件自动全量克隆）。
- `mgr_bootstrap.py` 第 230 行读取 `SELECT @@global.gtid_executed AS g` 用于自举前数据新旧比较；`point_replica`（315-320 行）使用 `SOURCE_AUTO_POSITION=1` 挂载异步副本。

### 3. 常见误区、故障陷阱与排障要点

- **GTID 为空 ≠ 无数据**：`gtid_executed` 只统计**开启 GTID 后记录到 binlog 的事务**。如果一个实例用 `mysql` 客户端导入了备份但导入会话关闭了 `sql_log_bin`，或数据文件直接拷贝（物理拷贝不会把 GTID 写进当前实例的 `gtid_executed` 除非额外设置 `gtid_purged`），会出现“磁盘上有数据但 gtid_executed 为空”的情况——这是误操作的经典事故源。
- **`enforce_gtid_consistency=ON` 影响开发建表**：常见报错 `ERROR 1786 (HY000): Statement violates GTID consistency: CREATE TABLE ... SELECT`。

### 4. 知识扩展与进阶演进

- **匿名事务（Anonymous Transactions）**：`gtid_mode=OFF_PERMISSIVE` 或 `OFF_ON` 允许无 GTID 的事务混入，但 `AUTO_POSITION=1` 要求源端不能有未排序的匿名事务区间，否则报 `ER_AUTO_POSITION_REQUIRES_GTID_MODE_ON`。因此所有节点统一 `gtid_mode=ON` 是前提。
- **GTID 与物理备份**：使用 Percona XtraBackup 恢复物理备份后，启动时 `gtid_executed` 会从备份元数据恢复的 `mysql.gtid_executed` 表自动恢复，不用手工设置，但要确认没有遗漏。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [GTID 超集/子集/分叉判定算法与 MGR 安全自举防“数据回退”](#mysql-gtid-superset)
- [`SQL_LOG_BIN=0` 本地预建复制账号与为什么“在线建账号”会导致 GTID 分叉](#mysql-sqllogbin-account)
- [异步副本自动重指向（Repoint）与 `SOURCE_AUTO_POSITION=1` 原理](./04-ha-controller-design.md#ha-replica-repoint)
- [分布式恢复两阶段、Clone 插件与 `caching_sha2_password` 公钥认证](#mysql-distributed-recovery)
- **反向延伸（其他知识域中被引用于此）**：
  - [异步副本自动重指向（Repoint）与 `SOURCE_AUTO_POSITION=1` 原理](./04-ha-controller-design.md#ha-replica-repoint)

<a id="mysql-gtid-superset"></a>

## GTID 超集/子集/分叉判定算法与 MGR 安全自举防“数据回退”

- **难度层级**：`实战`　**标签**：`GTID超集`、`安全自举`、`防数据回退`、`算法`
- **本方案落地位置**：`deploy/tools/mysql_common.py:70-121, deploy/tools/mgr_bootstrap.py:213-268`

**一句话定义**：集群全离线重启时绝不能让固定的 mysql-a-m 先 bootstrap：若它是数据较少的旧主，会自成一个新组导致其余有更新数据的节点拒绝加入或覆盖，必须只让 GTID 超集节点自举，分叉时拒绝盲启。

### 1. 核心原理与机制详解

这是原课程高可用部署最危险的一个坑（也是生产事故重灾区）：

**事故场景还原**：`mysql-a-m` 原来是主库，写入了事务 T1–T10。它宕机后，`mysql-b-m` 被选为新主，又写入了事务 T11–T20（其中 T11–T15 是 `a-m` 宕机前还没同步到它的，T16–T20 是 `a-m` 恢复前新产生的）。此时整个集群断电重启（或者三节点组都退出后手动重启组）。
- 如果脚本写死“永远先在 `mysql-a-m` 上执行 `START GROUP_REPLICATION` + `bootstrap_group=ON`”，`mysql-a-m` 就自成一个新组，它的组视图只有 T1–T10。接着 `mysql-b-m` 带着 T11–T20 尝试加入：MGR 发现组间 GTID 历史不兼容（`mysql-b-m` 拥有 `mysql-a-m` 从未见过的 `b-m-uuid:11-20`），`mysql-b-m` 无法直接通过增量恢复加入（若发生分叉还会触发 `super_read_only` 卡死、复制冲突甚至被迫重搭），结果应用连上的是只有旧数据的 `mysql-a-m`——**新写入的体检订单、支付状态“凭空消失”（静默回退）**！

**数学判据**：比较两个 GTID 集合 A 与 B：
- 若 `B ⊆ A` 且 `A ⊇ C`（候选者 A 是**所有存活节点 GTID 集合的超集**），则 A 包含了集群全部已知已提交事务，以 A 自举再让其他节点按 GTID 补齐，**零数据丢失**。
- 若没有任何一个节点同时是其余所有节点的超集（例如 A 有 `uuid1:1-15` 而 B 有 `uuid2:1-15`，A 和 B 各缺对方 uuid 的区间——这就叫 **GTID 分叉 Divergence**），**必须立即停止自动化流程并报警（Fail-Closed），交由 DBA 人工核对哪条分支的事务真实有效、做数据合并补偿**，绝不能为了“自动恢复”而丢交易数据。

**纯 Python 区间覆盖算法**（`mysql_common.py`）：
1. `parse_gtid_set`：按逗号拆 UUID 块 → 按冒号拆区间 → 把单个数字 `n` 转成 `(n, n)` → 排序后合并相邻/重叠区间（`s <= last_end + 1` 则合并）。
2. `_interval_covered((pos, end), haystacks)`：在有序且不重叠的候选区间列表中查找当前 `[pos, end]` 是否被完整覆盖。用一个游标 `pos` 从左向右推进，每找到一个 `s <= pos` 的区间就把 `pos` 推进到 `e + 1`；若游标超过 `end` 返回 True，若剩余区间左端点 `s > pos` 说明出现空洞返回 False。
3. `gtid_superset(candidate, other)`：只要 `other` 的任一 UUID 的任一区间未被 `candidate` 覆盖，返回 False。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/tools/mysql_common.py:70-121` 实现了 `parse_gtid_set`、`_interval_covered`、`gtid_superset` 三个纯函数（不依赖 MySQL 驱动也能独立单元测试——本次交付前用 8 组测试用例验证了空集、单点、连续合并、跨 UUID 超集、分叉等边界，全部通过）。
- `deploy/tools/mgr_bootstrap.py:213-268` `bootstrap_group_if_needed()`：
  1. 先查是否已有任何节点处于 `ONLINE` 或 `RECOVERING`（避免把运行中的组当成离线组重新 bootstrap，造成双组冲突）。
  2. 组全离线时读取 3 个 `MGR_HOSTS` 的 `@@global.gtid_executed`，计算 `safe_candidates = [h for h in MGR_HOSTS if all(gtid_superset(gtids[h], gtids[o]) for o in MGR_HOSTS)]`。
  3. 若列表为空直接 `raise RuntimeError("GTID sets diverged ... refusing to bootstrap")`，容器以非零码退出，下游 `service_completed_successfully` 不会放行 Proxy 启动——宁可启动失败也不服务错误数据！
  4. 有安全候选者时，在 `seed` 上 `SET GLOBAL group_replication_bootstrap_group = ON`，在 `try...finally` 里 `START GROUP_REPLICATION` 后**立即恢复 `bootstrap_group = OFF`**（防止该节点以后重启时又意外自举），再依次对剩余节点 `START GROUP_REPLICATION`。
- 同时所有节点 `base-mgr.cnf` 配置 `group_replication_bootstrap_group = OFF` 和 `group_replication_start_on_boot = OFF`，保证 mysqld 进程重启绝不擅自自举组。

### 3. 常见误区、故障陷阱与排障要点

- 判断“谁是主”用 `server_id` 大小或启动先后是不靠谱的，GTID 集合超集才是数据视角的真理。
- `bootstrap_group` 不是一次性自动复位的参数，如果不在 `finally` 中关掉，后续普通重启也可能误触发“创建新组”。本方案在代码里用 `try { START } finally { bootstrap_group = OFF }` 兜底。

### 4. 知识扩展与进阶演进

- **运维手动恢复决策树（Group Recovery SOP）**：官方建议组全部退出后，先找“拥有最新 GTID 集合”的成员；若出现分叉（split-brain 产生过双写），用 `mysqlbinlog` 对比分叉区间的事务内容，把缺失分支中的增量 binlog 用 GTID 跳过脚本或手工重放到主分支后再自举。
- **对比 Raft Leader 选举的日志新旧检查**：Raft 在投票时比较 `(last_log_term, last_log_index)` 二元组（终止任期大者胜，同任期索引大者胜），拒绝把票投给日志落后的候选人。MGR 自举选 GTID 超集节点与 Raft 的日志新旧检查是异曲同工的“宁缺毋滥”安全约束。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [GTID 原理、GTID 集合区间表示与为什么它能救命](#mysql-gtid-principle)
- [`SQL_LOG_BIN=0` 本地预建复制账号与为什么“在线建账号”会导致 GTID 分叉](#mysql-sqllogbin-account)
- [MGR 共识协议 XCom（Paxos 变体）与法定人数 Quorum](#mysql-paxos-xcom)
- [脑裂（Split-Brain）、抖动（Flapping）、迟滞窗口与多实例控制器安全](./04-ha-controller-design.md#ha-fencing-flapping)

<a id="mysql-consistency-level"></a>

## MGR 五种事务一致性级别与 K4（EVENTUAL 丢事务/脏读）修复

- **难度层级**：`进阶`　**标签**：`一致性级别`、`BEFORE_ON_PRIMARY_FAILOVER`、`K4`、`RPO`
- **本方案落地位置**：`deploy/mysql/conf/base-mgr.cnf:43, deploy/shardingsphere/conf/database-mnd.yaml`

**一句话定义**：MGR 默认 EVENTUAL 在切主后新主可能还没回放完已认证事务就开放写，导致旧数据覆盖/读取旧值；BEFORE_ON_PRIMARY_FAILOVER 保证切主先追平再服务。

### 1. 核心原理与机制详解

参数 `group_replication_consistency` 决定成员何时把远程已认证事务应用到本地存储引擎，有 5 个等级：

1. **EVENTUAL**（默认）：事务提交后不保证立即在其他成员回放可见。切主（PRIMARY FAILOVER）时，如果新 PRIMARY 的 relay/认证队列里还有未应用完的已认证事务，新主**直接开放写**——后写入的事务可能基于旧状态执行（例如名额原本已扣减到 5，旧主已提交扣到 3 但新主还没回放，新主又卖出 2 份变 4 份，**超卖/数据覆盖**！），这就是 PRD K4 风险。
2. **BEFORE_ON_PRIMARY_FAILOVER**（本方案选择）：平时仍是 EVENTUAL（不增加日常每笔写的事务延迟！），**仅在发生主库切换时**，新主在允许第一个客户端读写之前，先阻塞把队列中所有已认证旧事务应用完毕。这是“性能与切主安全”的黄金平衡点。
3. **BEFORE**：任何事务在本地执行/读取前，先确保本地回放完所有排在前面的已认证远程事务（写后读一致性最强，日常读请求可能为追赶队列而延迟）。
4. **AFTER**：事务在提交前必须等本事务已被全组应用完毕（保证本事务立即对组内所有成员读可见，但写延迟最高）。
5. **BEFORE_AND_AFTER**：读写前后都强一致，延迟与开销最大。

另外参数 `group_replication_consistency` 可以用 `SESSION` 级别单独设置（如某次对一致性要求极高的对账任务临时 `SET SESSION group_replication_consistency = 'BEFORE'`）。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `base-mgr.cnf:43`：`loose-group_replication_consistency = BEFORE_ON_PRIMARY_FAILOVER`，注释明确写“PRD K4：显式指定切主时新主先应用完旧主已认证事务，避免 EVENTUAL 下丢事务(RPO>0)”。
- 配合 ShardingSphere-Proxy `database-mnd.yaml` 中的 `transactionalReadQueryStrategy: PRIMARY`：切主保护 + 事务内强制读主，双重杜绝“刚扣完名额/付完款读出来还是旧值”。
- 双 1 持久化配合：`innodb_flush_log_at_trx_commit = 1`（每次事务提交 InnoDB redo log 刷盘）与 `sync_binlog = 1`（每次 binlog 刷盘）。这两者保证操作系统断电时单节点已提交事务不丢，否则即使 MGR 协议层不出错，新主本地 MySQL 崩溃重启也会回滚未刷盘事务。

### 3. 常见误区、故障陷阱与排障要点

- **混淆 RPO=0 的两个层面**：MGR 组内未提交事务在多数派认证阶段已经持久化到多数派成员的 **Paxos/XCom 日志（consensus 消息缓存）** 或 relay log，而不是主库本地 binlog。所以即使主库还没写本地 binlog 就断电，其余多数派成员仍能通过分布式恢复把这条已认证事务补进组里——但前提是客户端收到“提交成功”后，事务确实已达成多数派认证（MGR 满足这一点，这正是它比异步半同步更强的地方）。
- 以为设了 `BEFORE_ON_PRIMARY_FAILOVER` 就可以完全不关心复制延迟：日常异步只读副本（`mysql-a-s1` 等）不受此参数保护，仍要靠 `ha-controller` 的 `MAX_REPLICA_LAG_SECONDS` 探活兜底。

### 4. 知识扩展与进阶演进

- **同步复制 vs 同步提交的语义差异**：Galera 使用虚拟同步（virtually synchronous）——复制与认证同步完成，但 InnoDB 落盘提交在各节点并行异步执行，因此 Galera 官方也强调跨节点读一致性需 `wsrep_sync_wait` 参数，理念与 MGR 的 BEFORE 级别一致。
- 在应用中给“支付回调写库后立即查订单状态”的场景，除了 `PRIMARY` 路由策略，也可以用 ShardingSphere 的 Hint（`/* SHARDINGSPHERE_HINT: ... */` 或 `HintManager`）强制某条读走主库。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [MGR 共识协议 XCom（Paxos 变体）与法定人数 Quorum](#mysql-paxos-xcom)
- [`transactionalReadQueryStrategy: PRIMARY` 与主从延迟下的“写后读一致”](./03-shardingsphere-proxy.md#ss-transactional-read)
- [MGR 存储引擎硬约束、`loose-` 前缀、字符集与 InnoDB 双 1 持久化](#mysql-innodb-mgr-constraints)
- [CAP 定理与 BASE 理论：在 MGR、Sentinel、MongoDB 副本集中的真实映射](./04-ha-controller-design.md#cap-theorem-ha)
- **反向延伸（其他知识域中被引用于此）**：
  - [5.5 `!READWRITE_SPLITTING` 新语法精解与常见报错排查](./03-shardingsphere-proxy.md#ss-rws-rule-55)
  - [`transactionalReadQueryStrategy: PRIMARY` 与主从延迟下的“写后读一致”](./03-shardingsphere-proxy.md#ss-transactional-read)
  - [CAP 定理与 BASE 理论：在 MGR、Sentinel、MongoDB 副本集中的真实映射](./04-ha-controller-design.md#cap-theorem-ha)
  - [写关注（writeConcern）、读偏好（readPreference）与副本集数据回滚](./06-mongodb-replicaset.md#mongo-write-concern-read)
  - [高可用 ≠ 备份：RPO/RTO 指标体系、PITR 时间点恢复与容灾演练](./10-security-compliance-business.md#disaster-recovery-backup)

<a id="mysql-distributed-recovery"></a>

## 分布式恢复两阶段、Clone 插件与 `caching_sha2_password` 公钥认证

- **难度层级**：`进阶`　**标签**：`Clone插件`、`分布式恢复`、`replication_recovery`、`caching_sha2_password`
- **本方案落地位置**：`deploy/tools/mgr_bootstrap.py:202-208, deploy/shardingsphere/conf/database-mnd.yaml`

**一句话定义**：新成员加入 MGR 先走分布式恢复：差集较小走增量 binlog 补发，差集过大走 Clone 插件物理全量克隆；认证默认用 caching_sha2_password，非 SSL 下需要 RSA 公钥交换。

### 1. 核心原理与机制详解

当一个成员执行 `START GROUP_REPLICATION` 加入组时，其角色进入 `RECOVERING`，经历 **分布式恢复（Distributed Recovery）** 两个阶段：

**阶段一：选择捐赠者（Donor）并建立 `group_replication_recovery` 复制通道**
- 新成员从组里挑一个在线捐赠者连接。这个专用复制通道名叫 `group_replication_recovery`（普通主从复制通道名是空字符串 `''`），必须提前配置好账号密码：`CHANGE REPLICATION SOURCE TO SOURCE_USER=..., SOURCE_PASSWORD=... FOR CHANNEL 'group_replication_recovery'`。

**阶段二：状态传输（State Transfer）二选一**
1. **增量恢复（Incremental Recovery）**：新成员与捐赠者比较 GTID。若新成员缺的 GTID 差集都能在捐赠者的 binlog 里找到，就通过 `group_replication_recovery` 通道拉取 binlog 增量回放，快且轻量。
2. **全量克隆（Clone Plugin）**：若新成员是全新空库、GTID 缺口太大，或者捐赠者 binlog 已被 purge 找不到起点，MGR 自动触发 **Clone 插件**（8.0.17+ 原生集成）：
   - 新成员先通过网络接收捐赠者 InnoDB 表空间物理页数据（**物理文件拷贝，速度极快**，通常几百 MB/s）；
   - 克隆完成后新成员自动重启 mysqld，再进入第二阶段：把克隆时刻到当前最新组状态之间的新事务通过 `group_replication_recovery` 通道增量追平，最后转为 `ONLINE`。

**认证加密细节（MySQL 8.0 默认认证插件 `caching_sha2_password`）**：
- 它比旧的 `mysql_native_password`（8.0 中默认禁用）安全：快速通道用 SHA256 缓存，首次或密码变更需走完整认证（RSA 加密或 TLS 保护密码）。
- **非 SSL 连接**时，客户端必须把密码用服务器公钥加密传输，或者请求服务器发送 RSA 公钥——JDBC 参数 `allowPublicKeyRetrieval=true` 与 SQL 参数 `GET_SOURCE_PUBLIC_KEY=1` 就是允许自动获取 RSA 公钥（否则报 `Public Key Retrieval is not allowed`）。生产开启 SSL 后可关闭该参数更安全。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `mgr_bootstrap.py:202-208` `setup_local_recovery_user_and_channel` 在 `SQL_LOG_BIN=0` 下创建 `repl` 账号后，配置通道：
  `CHANGE REPLICATION SOURCE TO SOURCE_USER='repl', SOURCE_PASSWORD=..., SOURCE_AUTO_POSITION=1, GET_SOURCE_PUBLIC_KEY=1 FOR CHANNEL 'group_replication_recovery'`。
- `point_replica`（普通异步副本）同样在 URL 中配 `GET_SOURCE_PUBLIC_KEY=1`；Proxy `database-mnd.yaml` 与 `app` 的 JDBC URL 都带 `allowPublicKeyRetrieval=true`（同时设置 `useSSL=false` 内网简化 TLS 配置，所以必须加该参数否则认证失败）。
- 节点 `member_expel_timeout = 60` 决定了成员短暂离线多久内重新 `START GROUP_REPLICATION` 走轻量恢复而不用被当作全新节点踢出。

### 3. 常见误区、故障陷阱与排障要点

- **克隆时磁盘剩余空间不足导致 Clone 卡死或失败**：Clone 物理拷贝要求接收方有完整数据目录容量，且克隆会覆盖目标实例整个业务数据（不可逆），只能用于组内成员恢复，不能拿有本地独立数据的实例随便连组。
- **忘给 `group_replication_recovery` 通道配账号**：节点重启后 `START GROUP_REPLICATION` 报 `Cannot start group replication... recovery channel` 或认证失败（1045 Access denied），永远停在 `RECOVERING`/`OFFLINE`。
- Clone 网络带宽占用：全量克隆期间几十 GB 流量会打满网卡，跨机生产建议配置 Clone 限速或单独克隆网段。

### 4. 知识扩展与进阶演进

- **手动调用 Clone**：可在目标库执行 `INSTALL PLUGIN clone SONAME 'mysql_clone.so'; SET GLOBAL clone_valid_donor_list='...'; CLONE INSTANCE FROM ...` 做数据迁移或搭建异步只读副本。也可以直接用 Clone 初始化 4 个异步只读副本，比 `mysqldump` 逻辑导入快一个数量级。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [`SQL_LOG_BIN=0` 本地预建复制账号与为什么“在线建账号”会导致 GTID 分叉](#mysql-sqllogbin-account)
- [GTID 原理、GTID 集合区间表示与为什么它能救命](#mysql-gtid-principle)
- [异步副本自动重指向（Repoint）与 `SOURCE_AUTO_POSITION=1` 原理](./04-ha-controller-design.md#ha-replica-repoint)
- **反向延伸（其他知识域中被引用于此）**：
  - [异步副本自动重指向（Repoint）与 `SOURCE_AUTO_POSITION=1` 原理](./04-ha-controller-design.md#ha-replica-repoint)

<a id="mysql-sqllogbin-account"></a>

## `SQL_LOG_BIN=0` 本地预建复制账号与为什么“在线建账号”会导致 GTID 分叉

- **难度层级**：`实战`　**标签**：`SQL_LOG_BIN`、`GTID污染`、`DCL权限`、`恢复账号`
- **本方案落地位置**：`deploy/tools/mgr_bootstrap.py:193-209, 280-305, 334-339`

**一句话定义**：在组离线/未对齐时直接 CREATE USER 若写入 binlog，会给每台机器本地 GTID 集合加入独有的 uuid:N，造成三台机器 GTID 互不为超集或恢复冲突；必须 SET SESSION SQL_LOG_BIN=0 本地建号。

### 1. 核心原理与机制详解

这是 MySQL 高可用里极其反直觉、又极其致命的一个知识点：

**现象推理**：MySQL 的 `CREATE USER` / `GRANT` 属于 DCL（数据控制语言），它是**会被写入 binlog 的**！
- 假设现在 MGR 组还没启动（组离线），运维人员为了配置复制账号，登录三台机器分别执行 `CREATE USER 'repl'@'%' IDENTIFIED BY 'xxx'`。
- 如果每台机器本地开启了 `log_bin` 和 `gtid_mode=ON`，那么三次 `CREATE USER` 在**三台机器上各自产生了一个不同 UUID（或不同时间序号）的 GTID 事务**！
- 结果是：
  - `mysql-a-m` 的 `gtid_executed` 多了一条 `A-uuid:105`；
  - `mysql-b-m` 的 `gtid_executed` 多了一条 `B-uuid:105`；
  - `mysql-quorum` 的 `gtid_executed` 多了一条 `C-uuid:105`。
- 此时三台机器的 GTID 集合**互不为超集（分叉）**！接下来你选谁自举都会让另外两台带“本地独有 GTID”的节点无法通过 GTID 增量对齐加入（报 `GTID sets are not compatible` 或进入需要 Clone 的全量恢复），轻则强制全量克隆，重则直接卡死在恢复阶段。

**解法：`SET SESSION SQL_LOG_BIN = 0`**：
- 只对**当前连接会话**关闭 binlog 记录（不影响服务器其他连接的复制与 binlog 写入！），这样 `CREATE USER` 只修改本机 `mysql.user` 系统表（InnoDB 持久化），**不产生新的 GTID**，三台机器各做一遍结果完全等价，GTID 集合保持纯净一致。
- 注意两个前提：
  1. 执行者需有 `SUPER`（或 `SET_USER_ID`）权限（root 有）；
  2. 这些本地操作发生时 MGR 组必须处于离线状态（本方案只在 `len(online) < len(MGR_HOSTS)` 即组未全员在线时执行；若 3 节点全员在线则跳过本地操作，改由主库统一写入 binlog 下发给全组）。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `mgr_bootstrap.py:193-209` `setup_local_recovery_user_and_channel(host)`：先 `SET SESSION SQL_LOG_BIN = 0`，再做 `CREATE USER IF NOT EXISTS` + `ALTER USER`（确保密码与 secret 一致）+ `GRANT REPLICATION SLAVE`，随后立即 `SET SESSION SQL_LOG_BIN = 1` 恢复，再配 `group_replication_recovery` 通道。`finally: conn.close()` 确保异常时连接关闭（会话级 `SQL_LOG_BIN` 随连接关闭自动失效，不会污染全局）。
- `mgr_bootstrap.py:334-339`：只有当 `len(online) < len(MGR_HOSTS)` 时才循环调该函数，全员在线时打印日志跳过。
- 组上线找到 PRIMARY 后，`provision_schema_and_users(primary)`（280-305 行）在 PRIMARY 上**正常开启 binlog** 创建 `repl` 账号、`mnd_app` 业务账号和 `mnd_exporter` 监控账号——这次写入 binlog 会经 Paxos 同步到所有 MGR 成员（保证三份系统表一致），并通过异步复制下发给 4 个异步只读副本（这样副本上的 `repl` 账号也能用于将来切换复制源！）。

### 3. 常见误区、故障陷阱与排障要点

- **业务 DDL 也踩同样的坑**：组离线时有人图省事在 3 台机器上分别手工执行了同一条 `ALTER TABLE` 且没关 `SQL_LOG_BIN`，同样产生 3 个独立 GTID！MGR 有个极端参数 `group_replication_allow_local_gtid_on_startup`（不建议乱开）专门处理这类历史遗留本地 GTID 不一致问题。
- **权限不足报错**：`mnd_app` 权限列表（295-297 行）只给了指定业务库 `db.*` 的增删改查与 DDL，**没给 `SUPER` 或全局 `*.*` 写权限**——防止应用账号误执行 `SET GLOBAL` 或操作 `mysql.user` 表。

### 4. 知识扩展与进阶演进

- **官方 InnoDB Cluster（MySQL Shell `cluster.createCluster`）内部正是这么做的**：MySQL Shell 自动配置实例时，也会关闭 `sql_log_bin` 创建恢复用户与沙箱元数据，再重启检查一致性。理解了 `SQL_LOG_BIN=0` 就看懂了官方工具的内部日志。
- **DCL 的复制原子性注意**：8.0 中 `CREATE USER` 是原子 DDL（InnoDB 数据字典事务），而 `GRANT` 某些多表授权语句在老版本非原子；8.0.42 下原子 DDL 保证 MGR 回放不会出现半条权限语句。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [GTID 原理、GTID 集合区间表示与为什么它能救命](#mysql-gtid-principle)
- [GTID 超集/子集/分叉判定算法与 MGR 安全自举防“数据回退”](#mysql-gtid-superset)
- [运维脚本中的 SQL 注入防护：`sql_ident` 标识符转义 vs `sql_str` 字符串转义](./10-security-compliance-business.md#security-sql-injection-ident)
- [分布式恢复两阶段、Clone 插件与 `caching_sha2_password` 公钥认证](#mysql-distributed-recovery)
- **反向延伸（其他知识域中被引用于此）**：
  - [运维脚本中的 SQL 注入防护：`sql_ident` 标识符转义 vs `sql_str` 字符串转义](./10-security-compliance-business.md#security-sql-injection-ident)

<a id="mysql-innodb-mgr-constraints"></a>

## MGR 存储引擎硬约束、`loose-` 前缀、字符集与 InnoDB 双 1 持久化

- **难度层级**：`基础`　**标签**：`InnoDB`、`MEMORY引擎`、`loose-`、`双1持久化`
- **本方案落地位置**：`deploy/mysql/conf/base-mgr.cnf:1-51, deploy/shardingsphere/conf/database-mnd.yaml`

**一句话定义**：MGR 强制要求 InnoDB + 主键（或等效非空唯一键）+ ROW 格式，用 `disabled_storage_engines` 禁掉 MEMORY/MyISAM；插件参数加 `loose-` 防止未加载时启动失败。

### 1. 核心原理与机制详解

**1. 为什么 MGR 强制 InnoDB？**
MGR 的核心是写集冲突认证（Write-set Certification）：服务器必须精确知道每个事务修改了哪些行，并且事务必须支持回滚（认证冲突或分布式恢复失败时直接 `ROLLBACK`）。MyISAM 不支持事务无法回滚；MEMORY 引擎数据在内存中，不支持 MGR 要求的持久化与一致性保证（遇到 MEMORY 表组内复制会报错，甚至直接拒绝事务）。所以 MySQL 官方要求 MGR 开启 `enforce_gtid_consistency=ON` 的同时禁掉非 InnoDB 引擎。本方案还额外在 `disabled_storage_engines` 里禁掉了 MyISAM、BLACKHOLE、FEDERATED、ARCHIVE、MEMORY，从根上阻止业务误建非 InnoDB 表。

**2. `loose-` 前缀的救命作用**：
配置文件中写 `loose-group_replication_xxx` 表示：“如果这个选项不认识（比如 group_replication 插件还没加载成功），**忽略它继续启动**，而不是报错退出 mysqld”。由于本方案用 `plugin_load_add = 'group_replication.so'` 加载插件，配置文件解析阶段如果选项拼写错误或插件加载顺序靠后，加 `loose-` 能避免整个 mysqld 进程启动崩溃。生产排查注意：加了 `loose-` 后若参数拼错会被静默忽略，务必用 `SHOW VARIABLES LIKE 'group_replication%'` 核实参数真的生效了！

**3. 版本演进与废弃参数（8.0.42 适配细节）**：
- `group_replication_ip_allowlist` 取代已废弃的 `ip_whitelist`。
- `transaction_write_set_extraction` 在 8.0.26 起废弃，默认使用 `XXHASH64` 写集哈希算法，所以配置里不再显式写它（写死旧值新版本只会在 error log 刷 deprecation 警告，极端未来版本会被移除导致启动失败）。
- `log_replica_updates` 是 8.0.26 引入的新名（旧名 `log_slave_updates` 已废弃）：MGR 节点和异步副本都必须开启，保证从主库复制来的 binlog 也会记录到本机 binlog——这对接力复制（Replica 再往下挂 Replica 或作为灾备源）至关重要。

**4. 双 1 持久化与字符集**：
`innodb_flush_log_at_trx_commit = 1` + `sync_binlog = 1`（经典“双 1”）：事务提交时 redo log 刷盘 + binlog 刷盘，保证宕机不丢已提交事务（代价是每次提交至少 2 次 fsync，SSD 下约 0.5–2ms，业务可接受）。若改成 0/0 或 2/2，吞吐量可提升数倍但断电可能丢最近 1 秒事务——医疗预约与支付订单**不值得冒这个险**。
`lower_case_table_names = 1` 忽略表名大小写，**必须在首次初始化 datadir 之前设定，初始化后不可更改**，否则 mysqld 拒绝启动；`utf8mb4` + `utf8mb4_0900_ai_ci` 支持完整 emoji 与生僻字（姓名生僻字在医疗实名场景极常见）且排序规则与 MySQL 8.0 默认一致。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/mysql/conf/base-mgr.cnf:1007`：`disabled_storage_engines = "MyISAM,BLACKHOLE,FEDERATED,ARCHIVE,MEMORY"`；`plugin_load_add = 'group_replication.so'` 后所有组参数带 `loose-` 前缀。
- `deploy/mysql/nodes/*.cnf` 每个节点单独定义唯一 `server_id`（11,12,13,21,22,23,24）和 `report_host`。为什么 `server_id` 不放公共文件？因为 MGR 组内若两台 `server_id` 相同，会导致内部事务处理/冲突检测混乱，且异步复制中 `server_id` 相同的主从会形成循环复制或拒绝启动。
- `max_allowed_packet = 64M`（报告 JSON 或批量插入较大，默认 4M/64M 需匹配 Proxy 侧）、`max_connections = 300`（Proxy 单存储单元池 `maxPoolSize` 写池 30、读池 20，多 Proxy 多池总和远低于 300）。

### 3. 常见误区、故障陷阱与排障要点

- 表没有主键也能加进 MGR？8.0 早期允许无主键表但告警，8.0.32+ 有参数 `sql_require_primary_key`；MGR 中无主键表在写集冲突检测时退化为全行哈希（性能骤降，且高并发下误冲突率极高）——**所有 MGR 表都必须显式设计 InnoDB 主键**。
- 命令行 `--innodb-buffer-pool-size=512M` 与 cnf 同时存在时，**命令行优先级高于配置文件**（mysqld 参数读取顺序：最后出现的参数覆盖先出现的，命令行参数排在配置文件之后生效）。

### 4. 知识扩展与进阶演进

- **监控 `wait_timeout` 与连接池 `maxLifetime` 配合**：`base-mgr.cnf` 设 `wait_timeout=600`（10 分钟无活动断开），HikariCP 的 `maxLifetimeMilliseconds: 480000`（8 分钟）小于 10 分钟，保证连接池先于服务端主动淘汰旧连接，避免拿到已被服务端关闭的“死连接”报错（经典 Communications link failure）。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [资源限额、JVM 容器感知、日志轮转与 `$$` 转义安全基线](./01-docker-compose-engineering.md#container-limits-security)
- [Proxy 后端连接池隔离、`initializationFailTimeout: -1` 与 `-f` 强制启动容错](./03-shardingsphere-proxy.md#ss-pool-failfast)
- [MGR 五种事务一致性级别与 K4（EVENTUAL 丢事务/脏读）修复](#mysql-consistency-level)
- [支撑高并发预约的 MySQL 内功：B+Tree 索引、MVCC、间隙锁与事务隔离级别](./10-security-compliance-business.md#mysql-index-transaction)
- **反向延伸（其他知识域中被引用于此）**：
  - [Entrypoint、PID 1 信号处理、`exec` 与非 root 降权](./01-docker-compose-engineering.md#container-entrypoint)
  - [Proxy 后端连接池隔离、`initializationFailTimeout: -1` 与 `-f` 强制启动容错](./03-shardingsphere-proxy.md#ss-pool-failfast)
  - [真实写主库发现三重校验：组状态、角色与 `read_only=0`](./04-ha-controller-design.md#ha-primary-discovery)

<a id="mysql-async-replica-readonly"></a>

## 异步只读副本扩展架构：`skip_replica_start`、`read_only` 与 `super_read_only`

- **难度层级**：`进阶`　**标签**：`异步只读副本`、`read_only`、`GTID自动定位`、`读扩展`
- **本方案落地位置**：`deploy/mysql/conf/base-replica.cnf, deploy/tools/ha_controller.py:556-558`

**一句话定义**：读请求通过 4 个不加入 MGR 组的异步副本横向扩展；`read_only` 只约束普通用户而 root（SUPER）仍可写，故 ha-controller 重挂复制前需 STOP REPLICA 并配合 GTID 定位。

### 1. 核心原理与机制详解

为什么不把 7 个 MySQL 全部塞进 MGR 组里？
- MGR 每个事务都要经过 Paxos 组通信认证与同步：组成员越多，通信广播开销与最慢成员拖累越明显。官方建议 MGR 组内成员在 **3–9 个**之间，大规模读扩展的标准做法是 **“3 节点 MGR 负责高可用写 + N 个异步只读副本负责读扩展”**。
- 异步副本用常规 binlog Dump 协议从 MGR PRIMARY 拉取日志，性能开销对主库极小（只要网络与 IO 跟得上）。

只读保护的两个关键参数区别（极容易混淆）：
- `read_only = ON`：只允许拥有 `SUPER` 权限的用户执行写操作！普通用户 `mnd_app`（无 SUPER 权限）执行 `INSERT/UPDATE` 会报 `ERROR 1290: The MySQL server is running with the --read-only option`。但 **root 拥有 `SUPER` 权限，在 `read_only=1` 的副本上依然能写入数据！**
- `super_read_only = ON`：连拥有 SUPER 权限的用户（包括 root）也禁止写（复制 SQL 线程内部回放除外）。一旦开启 `super_read_only`，副作用是一堆运维操作（如 `SET GLOBAL`、部分管理命令）也受限。
- 本方案异步副本配置 `read_only = ON` 而 `super_read_only = OFF`：目的是允许管理脚本用 root 执行 `STOP REPLICA`、`CHANGE REPLICATION SOURCE TO ...`（部分管理语句不受 `read_only` 限制，但保持 SUPER 可写更方便运维排查），业务账号 `mnd_app` 反正只能在读库上执行 SELECT（且连接池由 Proxy 控制）。安全性依赖**账号权限收敛**：`mnd_app` 本身只有业务库权限，不在 Proxy 上给读节点配写路由即可。

`skip_replica_start = ON`：mysqld 重启后**不自动启动复制线程**（不自动连旧源），而是等 `ha-controller` 检查确认该连谁之后再 `START REPLICA`。这样避免了副本重启后还傻乎乎地连着一个已经下线的旧主库空转报错。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/mysql/conf/base-replica.cnf`：`skip_replica_start = ON`、`read_only = ON`、`super_read_only = OFF`、`log_replica_updates = ON`、`relay_log_recovery`（默认配合 GTID 开启）。
- `ha_controller.py` 用 root 连接每个读副本做 `inspect_replica`：因为 `read_only=1` 不影响 root 查询 `performance_schema` 和执行 `STOP/START REPLICA`，所以检查与重指向操作完全顺畅。
- 注意 `ha_controller.py` 查主库时明确查了 `SELECT @@global.read_only AS ro`（497 行）：因为 MGR 自己会在非主节点上动态开关 `read_only`/`super_read_only`，如果主库异常被置为 `read_only=1`（比如失去多数派触发 `exit_state_action`），`ha-controller` 能立刻识别它不再可写。

### 3. 常见误区、故障陷阱与排障要点

- 指望 `read_only=1` 能拦住 root 误写：在异步副本上用 root 手滑执行 `DELETE FROM ...` 会写入成功！随后在下次重挂或主库 binlog 过来时主键冲突导致 **SQL 线程停止（`Last_SQL_Error`）**，复制中断。生产上严谨做法是 `super_read_only=1` + 重挂脚本临时 `SET GLOBAL super_read_only=OFF` 再执行管理命令。
- `Seconds_Behind_Source` 在复制 SQL 线程停止时返回 `NULL`——很多监控脚本把 `NULL` 当作 0（无延迟）结果把坏节点放进读池！`ha_controller.py:557` 明确判断 `if lag is None or int(lag) > MAX_LAG_SECONDS`，把 `None` 视为不健康。

### 4. 知识扩展与进阶演进

- **多线程并行复制（MTS）**：MySQL 8.0 默认 `replica_parallel_workers = 4`（或需显式配置）+ `replica_parallel_type = LOGICAL_CLOCK`，基于组提交（Group Commit）序号并行回放事务，能显著缩小高并发写入下的只读副本延迟。若 `Seconds_Behind_Source` 频繁超阈值，排查方向是并行回放参数与主库大事务。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [读副本三维探活：连通性、IO/SQL 线程状态与复制延迟判断](./04-ha-controller-design.md#ha-replica-healthcheck)
- [异步副本自动重指向（Repoint）与 `SOURCE_AUTO_POSITION=1` 原理](./04-ha-controller-design.md#ha-replica-repoint)
- [MySQL 高可用演进：异步复制 → 半同步复制 → MGR 组复制](#mysql-repl-evolution)
- [读写分离优雅降级：无健康读副本时读流量切回主库](./04-ha-controller-design.md#ha-read-degradation)
- **反向延伸（其他知识域中被引用于此）**：
  - [读副本三维探活：连通性、IO/SQL 线程状态与复制延迟判断](./04-ha-controller-design.md#ha-replica-healthcheck)
  - [读写分离优雅降级：无健康读副本时读流量切回主库](./04-ha-controller-design.md#ha-read-degradation)

---

## 域间导航

- 上一域：[D1 · Docker Compose 编排与容器工程化](./01-docker-compose-engineering.md)
- 下一域：[D3 · ShardingSphere-Proxy 5.5 与 ZooKeeper](./03-shardingsphere-proxy.md)
- 返回：[知识网总索引 README](/knowledge/)
