# 美年大健康体检系统 · Docker Compose 知识网与结构图知识库

> 本知识库围绕企业级编排文件 `C:/work-space/meinian-product/docker-compose.yml`（1118 行）及 `deploy/` 目录下全部 37 个配置、镜像构建文件与自动化脚本（MySQL MGR 安全自举、HA 控制器 DistSQL 联动、Redis Sentinel、MongoDB 副本集、MinIO 纠删码、HAProxy、Nginx、Prometheus/Grafana 等）编写。
>
> 共覆盖 **10 大知识域、80 个核心知识节点、逾 300 条跨域知识关联边**。每个节点统一按「**一句话定义 → 核心原理 → 本方案具体落地位置 → 常见误区与排障 → 进阶知识扩展 → 跨域关联网络**」六个维度展开。

## 三种阅读与探索方式

| 方式 | 入口 | 适用场景 |
| --- | --- | --- |
| **交互式知识网与结构图门户（推荐先打开）** | 点击打开在线门户：<a href="/knowledge-portal/index.html" target="_blank" rel="noopener" class="vp-raw"><b>交互式知识网与 8 张结构图门户 ↗</b></a>（也可本地离线双击打开 `docs/public/knowledge-portal/index.html`） | 力导向可拖拽/缩放知识关系网（点击节点看详解并跳转关联节点）、8 张高清 SVG 架构与原理结构图、全文搜索、代码精读实战排障专题。纯原生 HTML/JS/SVG，不依赖任何 CDN，完全离线可用。 |
| **Markdown 文档集（当前文档体系）** | 本文件 + 下方 10 个分册 | 在 VS Code、IntelliJ IDEA、GitHub 或支持 Mermaid 的 Markdown 阅读器中阅读；含 Mermaid Mindmap/流程图与跨文件锚点跳转链接。 |
| **部署运维命令手册** | [`../../deploy/README.md`](/21-美年大健康项目-技术方案) | 真正执行部署、启动、故障演练、密钥轮换和检查多机生产拆分时查阅操作命令。 |

---

## 全局知识结构总图（知识网骨架）

下面这张总图展示了 10 大知识域之间如何围绕「美年体检业务全链路」相互支撑与连接（箭头方向代表主要依赖/支撑关系）：

```mermaid
flowchart TB
    BIZ["业务牵引层<br/>美年体检预约 / 名额防超卖 R-01 / 科室检查 / 报告 PDF / IM 解读<br/>支付回调幂等与状态机"] 
    D1["D1 Docker Compose 工程化<br/>编排合并 / Profiles / 网络隔离 / Secrets / Entrypoint / 资源限额"]
    D8["D8 接入层网关<br/>Nginx HTTPS/WebSocket/限流 + HAProxy L4"]
    D3["D3 ShardingSphere-Proxy 5.5<br/>读写分离 / 事务读主 / DistSQL / ZK Cluster 元数据"]
    D4["D4 高可用控制回路<br/>Reconcile / 三维探活 / 自动重挂 / 签名幂等 / CAP"]
    D2["D2 MySQL MGR 与 GTID<br/>Paxos Quorum / GTID 超集自举 / 一致性级别 / 副本只读"]
    D5["D5 Redis 与 Sentinel<br/>Lua 原子扣名额 / noeviction / AOF / SDOWN-ODOWN 切换"]
    D6["D6 MongoDB 副本集<br/>检查文档模型 / Raft 选举 / keyFile / authSource"]
    D7["D7 MinIO 对象存储<br/>EC 纠删码 / 私有桶预签名 / SigV4 Host / 版本控制"]
    D9["D9 可观测性与 SRE<br/>Prometheus Pull / Exporter / Alertmanager / Grafana"]
    D10["D10 纵深安全与容灾演进<br/>最小权限 / 密钥生命周期 / PITR 备份 / 多机 VIP"]
    BIZ --> D8
    BIZ --> D5
    BIZ --> D6
    BIZ --> D7
    BIZ --> D2
    D1 --> D8
    D1 --> D2
    D1 --> D5
    D1 --> D6
    D1 --> D7
    D1 --> D3
    D1 --> D9
    D8 --> BIZ
    D8 --> D3
    D3 --> D2
    D3 --> D4
    D4 --> D2
    D4 --> D3
    D4 --> D9
    D10 -.贯穿所有层.-> D1
    D9 -.监控与告警反馈.-> D4
```

## 10 大知识域分册目录与规模

| 编号 | 知识域 | 节点数 | 核心问题 | 分册链接 |
| --- | --- | --- | --- | --- |
| D1 | **Docker Compose 编排与容器工程化** | 10 | 容器如何按依赖就绪顺序启动？密码如何不落地？网络如何隔离？ | [01-docker-compose-engineering.md](./01-docker-compose-engineering.md) |
| D2 | **MySQL MGR 组复制与 GTID 一致性** | 10 | 主库挂了怎么保证不丢数据、不选旧数据自举、读写不串库？ | [02-mysql-mgr-gtid.md](./02-mysql-mgr-gtid.md) |
| D3 | **ShardingSphere-Proxy 5.5 与 ZooKeeper** | 9 | 读写分离规则怎么写（5.5 新语法）？切主后如何在线热改路由不重启？ | [03-shardingsphere-proxy.md](./03-shardingsphere-proxy.md) |
| D4 | **高可用控制回路、故障转移与 CAP 理论** | 8 | 怎么判断谁是主库、哪个副本真健康？怎么自动改路由又不引发抖动？ | [04-ha-controller-design.md](./04-ha-controller-design.md) |
| D5 | **Redis 名额扣减、持久化与 Sentinel 哨兵** | 10 | 秒杀名额如何做到不超卖？主库宕机后 Sentinel 怎么选新主？ | [05-redis-sentinel.md](./05-redis-sentinel.md) |
| D6 | **MongoDB 副本集与体检报告文档模型** | 6 | 科室检查结果怎么存？为什么用户认证总报 Authentication failed？ | [06-mongodb-replicaset.md](./06-mongodb-replicaset.md) |
| D7 | **MinIO 纠删码对象存储与报告安全** | 7 | PDF 存哪最安全？为什么下载报 SignatureDoesNotMatch？ | [07-minio-ec-storage.md](./07-minio-ec-storage.md) |
| D8 | **接入层 HAProxy、Nginx 与 HTTPS/WebSocket** | 6 | 后端 app 还没启动，Nginx 怎么不崩？WebSocket 为何总 60 秒断开？ | [08-gateway-haproxy-nginx.md](./08-gateway-haproxy-nginx.md) |
| D9 | **可观测性、Prometheus 告警与 SRE 方法论** | 6 | Exporter 该连谁？为什么磁盘满了告警却不响？看板怎么自动加载？ | [09-observability-sre.md](./09-observability-sre.md) |
| D10 | **纵深安全、容灾备份、多机演进与业务全链路** | 8 | 权限怎么最小化？换密码为什么不生效？单机坏了怎么跨机容灾？ | [10-security-compliance-business.md](./10-security-compliance-business.md) |
| **合计** | **10 个知识域** | **80** | 有向关联引用 314 条 / 无向知识网边 208 条 | — |

---

## 推荐学习路线（由浅入深四条路径）

### 路线一：容器与编排入门路径（适合先把 Compose 文件完全看懂）
1. [YAML 锚点与 Compose 合并语义](./01-docker-compose-engineering.md#compose-yaml-merge)
2. [./01-docker-compose-engineering.md#compose-profiles](./01-docker-compose-engineering.md#compose-profiles)（Profiles 与依赖约束）
3. [./01-docker-compose-engineering.md#compose-depends-on](./01-docker-compose-engineering.md#compose-depends-on)（健康检查与一次性初始化任务）
4. [./01-docker-compose-engineering.md#compose-networks](./01-docker-compose-engineering.md#compose-networks) + `#compose-dns-resolver`（三网段隔离与 127.0.0.11）
5. [./01-docker-compose-engineering.md#docker-secrets](./01-docker-compose-engineering.md#docker-secrets) + `#configtree-spring` + `#compose-volumes-tmpfs`（密钥与配置注入闭环）
6. [./01-docker-compose-engineering.md#container-entrypoint](./01-docker-compose-engineering.md#container-entrypoint) + `#container-limits-security`（生命周期、降权、JVM 限额与日志轮转）

### 路线二：数据库高可用与 K1–K4 攻坚路径（对应原方案核心痛点）
1. [./02-mysql-mgr-gtid.md#mysql-repl-evolution](./02-mysql-mgr-gtid.md#mysql-repl-evolution) → `#mysql-paxos-xcom` → `#mysql-single-primary`（理解 MGR 为何能自动选主）
2. [./02-mysql-mgr-gtid.md#mysql-gtid-principle](./02-mysql-mgr-gtid.md#mysql-gtid-principle) → `#mysql-gtid-superset` → `#mysql-sqllogbin-account`（GTID 超集安全自举防数据回退 + 本地建账号防污染）
3. [./02-mysql-mgr-gtid.md#mysql-consistency-level](./02-mysql-mgr-gtid.md#mysql-consistency-level)（K4：BEFORE_ON_PRIMARY_FAILOVER）与 `#mysql-distributed-recovery`
4. [./03-shardingsphere-proxy.md#ss-5-5-config-layout](./03-shardingsphere-proxy.md#ss-5-5-config-layout) → `#ss-rws-rule-55` → `#ss-cluster-mode-zk` → `#ss-distsql`（5.5 配置、Cluster 模式与 DistSQL）
5. [./04-ha-controller-design.md#ha-reconcile-loop](./04-ha-controller-design.md#ha-reconcile-loop) → `#ha-primary-discovery` → `#ha-replica-healthcheck` → `#ha-replica-repoint` → `#ha-signature-idempotent`（完整 HA 控制器逻辑链）
6. [./10-security-compliance-business.md#multi-host-production](./10-security-compliance-business.md#multi-host-production)（K1：多物理机拆分与 VIP）

### 路线三：中间件与存储横向拓展路径
- Redis：R-01 名额扣减（Lua / noeviction / 对账补偿）→ 持久化内存预算（AOF / fork COW）→ Sentinel 切换与重启自纠正（`05-redis-sentinel.md`）
- MongoDB：文档建模边界 → 副本集选举 → 幂等初始化 → keyFile 权限与 authSource（`06-mongodb-replicaset.md`）
- MinIO：EC:2 数学推导 → 私有桶预签名 → SigV4 Host 签名坑 → IAM 与镜像供应链（`07-minio-ec-storage.md`）
- 网关与监控：L4/L7 分工、Nginx resolver 动态 DNS、WebSocket 与漏桶限流（`08`）→ Prometheus 拉模型、Exporter 直连原则、rootfs 告警案例、Grafana Provisioning（`09`）

### 路线四：业务全链路架构串联（适合面试讲述与方案评审）
先看 [./10-security-compliance-business.md#meinian-data-architecture](./10-security-compliance-business.md#meinian-data-architecture)（美年体检全链路数据流），再用 [./10-security-compliance-business.md#wechat-idempotency-distributed](./10-security-compliance-business.md#wechat-idempotency-distributed)（幂等与状态机）和 [./04-ha-controller-design.md#cap-theorem-ha](./04-ha-controller-design.md#cap-theorem-ha)（CAP/PACELC）解释架构决策的取舍。

---

## 跨域知识连接矩阵（Top 跨域连接关系）

知识网不是 10 个孤岛，下面列出最紧密的跨域知识交叉点（在在线交互门户的知识网图中点击任一节点可查看全部关联）：

| 交叉连接 | 连接的两个知识域 | 交叉原因 |
| --- | --- | --- |
| `docker-secrets` ↔ `mongo-keyfile-auth` ↔ `security-secret-lifecycle` | Compose / MongoDB / 安全 | Docker Secret 0444 权限与 Mongo 0400 硬约束冲突，tmpfs 复制化解 |
| `mysql-consistency-level` ↔ `ss-transactional-read` ↔ `ha-primary-discovery` | MySQL / Proxy / HA | MGR `BEFORE_ON_PRIMARY_FAILOVER` 与 Proxy 事务读主共同保障写后读一致 |
| `ss-cluster-mode-zk` ↔ `ss-distsql` ↔ `ha-signature-idempotent` | Proxy / HA | 控制器用 DistSQL 经 ZK Watch 广播到双 Proxy，签名幂等防频繁重建连接池 |
| `compose-networks` ↔ `compose-dns-resolver` ↔ `nginx-dynamic-dns` | Compose / 网关 | Docker 127.0.0.11 内嵌 DNS 同时支撑容器互访与 Nginx 变量 upstream 动态解析 |
| `mysql-index-transaction` ↔ `redis-lua-quota` ↔ `wechat-idempotency-distributed` | MySQL / Redis / 业务安全 | Redis Lua 预扣 + DB 唯一索引 CAS 状态机 + 微信回调幂等构成防超卖闭环 |
| `cap-theorem-ha` ↔ `mysql-consistency-level` ↔ `mongo-write-concern-read` ↔ `minio-erasure-coding` | 高可用 / MySQL / Mongo / MinIO | Quorum 多数派在四大存储系统中如何决定 CP 下何时可写、何时只读 |
| `ha-signature-idempotent` ↔ `node-exporter-cgroup` ↔ `alertmanager-routing` | HA / 监控 | 自研指标暴露后，PromQL 标签路径匹配和失败告警规则本身也要防止静默失效 |

## 深读代码发现的实战排障专题

在精读这 1118 行编排与全部脚本时，我们还专门整理出 **7 个真实代码级细节与潜在风险点**（其中大部分已在对应节点中展开），汇总在 [`11-code-review-findings.md`](./11-code-review-findings.md) 及 HTML 门户的「深度排障专题」标签页中，方便对照复盘和做二次加固。
