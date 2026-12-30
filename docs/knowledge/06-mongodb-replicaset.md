# D6 · MongoDB 副本集与体检报告文档模型

> 返回总索引：[美年大健康 Docker Compose 知识网总览](/knowledge/) ｜ 交互式知识网与结构图门户：直接用浏览器打开 <a href="/knowledge-portal/index.html" target="_blank" rel="noopener" class="vp-raw">`index.html`</a>（完全离线可用）
>
> **本域关键词**：文档模型、Replica Set、Raft、keyFile、authSource、writeConcern

## 本域导读

承载半结构化科室检查结果文档。讲解文档建模边界、Raft 变体选举与 priority、rs.initiate 幂等初始化、keyFile 内部认证与 0400 权限死结的 tmpfs 解法、业务库用户与 authSource 映射、写关注 w:majority 与读偏好。

## 本域知识结构图（Mermaid Mindmap）

```mermaid
mindmap
  root((MongoDB 副本集与体检报告文档模型))
    体检科室检查结果为什么用 MongoDB 文档模型：MySQL 与 MongoDB 边界划分
    MongoDB 副本集 Raft 选举协议、`priority` 权重与多数派心跳
    `rs.initiate` 幂等初始化、`hello（）.isWritablePrimary` 与容器任务幂等性
    MongoDB keyFile 内部认证与 0400 权限死结：tmpfs 复制 `chown/chmod` 解法
    MongoDB 用户归属库（authSource）规则与 Spring Boot 认证配置避坑
    写关注（writeConcern）、读偏好（readPreference）与副本集数据回滚
```

## 本域知识节点目录

- [`基础` · 体检科室检查结果为什么用 MongoDB 文档模型：MySQL 与 MongoDB 边界划分](#mongo-doc-model) —— 科室检查项目与指标高度动态（血常规几十项、尿常规十几项、超声所见自由文本），用 MongoDB 嵌套 JSON 文档按次/按科室存结果，避免 MySQL 宽表 EAV 反模式。
- [`进阶` · MongoDB 副本集 Raft 选举协议、`priority` 权重与多数派心跳](#mongo-rs-election) —— 3 节点副本集通过心跳（默认每 2 秒）监测主节点存活，超过 electionTimeoutMillis（默认 10 秒）未响应则发起新任期选举，获得多数派（2 票）者成为主节点。
- [`实战` · `rs.initiate` 幂等初始化、`hello().isWritablePrimary` 与容器任务幂等性](#mongo-init-idempotent) —— 一次性初始化容器可能会因失败重启或人工重跑多次，脚本必须先探测集群是否已初始化、当前主节点是谁，已初始化则跳过 initiate 直接维护账号，绝不重复执行报错。
- [`实战` · MongoDB keyFile 内部认证与 0400 权限死结：tmpfs 复制 `chown/chmod` 解法](#mongo-keyfile-auth) —— MongoDB 强制检查 keyFile 权限必须 0400/0600 且不能被他人读取，否则拒绝启动；Docker secret 默认 0444 root:root，必须用 wrapper 复制到 tmpfs 改属主改权限再启动 mongod。
- [`实战` · MongoDB 用户归属库（authSource）规则与 Spring Boot 认证配置避坑](#mongo-user-authsource) —— MongoDB 用户创建在哪个数据库，就必须去哪个数据库认证（authSource）；本方案业务用户建在 mnd_health 库，Spring 必须同时配置 authentication-database=mnd_health，否则报 Authentication failed。
- [`进阶` · 写关注（writeConcern）、读偏好（readPreference）与副本集数据回滚](#mongo-write-concern-read) —— `w:1` 表示 Primary 落盘即成功，主库宕机可能回滚未同步到 Secondary 的数据；`w:majority` 要求多数派确认才返回成功保证强持久。读偏好控制读走主还是读走从。

---

<a id="mongo-doc-model"></a>

## 体检科室检查结果为什么用 MongoDB 文档模型：MySQL 与 MongoDB 边界划分

- **难度层级**：`基础`　**标签**：`文档模型`、`多模存储`、`Schema灵活`、`多模数据库`
- **本方案落地位置**：`docker-compose.yml:648-671, 811-816`

**一句话定义**：科室检查项目与指标高度动态（血常规几十项、尿常规十几项、超声所见自由文本），用 MongoDB 嵌套 JSON 文档按次/按科室存结果，避免 MySQL 宽表 EAV 反模式。

### 1. 核心原理与机制详解

一套美年体检数据模型如果只放 MySQL，会在“科室检查结果”这块遇到严重建模尴尬：
- 血常规科室有白细胞、红细胞、血小板等 30 个定量指标；尿常规有 15 项；内科有血压、心率、心肺听诊结论；彩超有肝脏、胆囊、脾脏多个部位影像描述 + 医生手写/模板总结 + 影像图片 URL 引用。
- **错误建模 1：一张超级大宽表 `exam_result`** 加 300 个可空列——每加一个体检项目就要 `ALTER TABLE` 加列，99% 的列对单次科室检查都是 NULL，稀疏表查询与索引维护困难。
- **错误建模 2：EAV 实体-属性-值表（Entity-Attribute-Value，`item_id, item_code, value` 一行存一个指标）**——一次血常规查出 30 个指标要拆成 30 行 insert，查询一个人一次完整科室报告要 `JOIN` 30 次或聚合 `GROUP BY` 拼接，ORM 映射和报表统计极其繁琐且慢。

**MongoDB 文档模型（Document Model）的优势**：
- 一次科室检查结果就是一份自包含的 JSON/BSON 文档，直接对应前端展示的页面结构：
  ```json
  {
    "appointmentId": "AP202612290001",
    "userId": "U88012",
    "deptCode": "BLOOD_ROUTINE",
    "examDate": "2026-12-30T08:30:00+08:00",
    "doctor": "张医生",
    "conclusion": "血脂偏高，建议低脂饮食",
    "items": [
      { "code": "WBC", "name": "白细胞计数", "value": 6.5, "unit": "10^9/L", "refRange": "3.5-9.5", "flag": "N" },
      { "code": "LDL", "name": "低密度脂蛋白", "value": 4.2, "unit": "mmol/L", "refRange": "0-3.4", "flag": "H" }
    ],
    "imageUrls": ["minio://meinian-reports/..."]
  }
  ```
  内嵌数组 `items` 把明细项一次存取（一次磁盘随机 IO 全拿出来，无需 JOIN），字段可加可减天然适应不同科室不同项目模板。
- BSON 类型丰富：支持原生 `Date`、`Decimal128`（医学高精度数值计算如检验结果换算）、嵌套对象、数组，不像纯 JSON 只有 float。
- **职责边界划分（多模持久化 Polyglot Persistence）**：
  - **MySQL（关系型事务库）**：存强一致、需要复杂事务与关联约束的“交易与流程状态”——用户账号、套餐字典、预约订单、名额库存、支付流水、退款、体检流程状态节点。靠 InnoDB ACID 事务保证资金安全与名额不超卖。
  - **MongoDB（文档库）**：存半结构化、读多写少、按预约单整体读写的“体检业务结果内容”——各科室检查结果文档、总检综述草稿、历史健康指标趋势。通过 `appointmentId`（加普通索引或唯一索引）逻辑关联到 MySQL 的预约单。
  - **MinIO（对象存储）**：存不可变的二进制大文件（最终签发的 PDF 正式体检报告、套餐宣传大图）——**绝对不要把 PDF 二进制塞进 MongoDB 文档**！因为 MongoDB 单文档默认最大限制是 **16MB**（BSON 文档超过 16MB 写入报 `object to insert too large`），且大文件存 Mongo 会撑爆 WiredTiger 缓存与 oplog， PDF 文件应该存 MinIO 返回对象 URL/key，Mongo/MySQL 只存引用路径。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `docker-compose.yml:648-697` 部署 3 节点 MongoDB `rs0` 副本集（存体检结果文档）；`mongo-init.sh` 在业务库 `mnd_health` 上建 `readWrite` 角色账号。
- `app` 环境变量（`docker-compose.yml:811-816`）：
  `SPRING_DATA_MONGODB_HOST: mongo-1`（驱动拿到 Seed 地址后会通过副本集拓扑发现自动找到所有节点和当前主库）、`PORT: 27017`、`DATABASE: mnd_health`、`REPLICA_SET_NAME: rs0` 等。生产注意 Mongo 只映射到内网 `data-net`（compose 中 mongo 容器没有 `ports:` 映射到宿主机，外部电脑连不上 Mongo，只有容器网络内的 `app` 能连）。

### 3. 常见误区、故障陷阱与排障要点

- **跨 MySQL 和 Mongo 的分布式一致性**：比如预约单支付成功后需要初始化一个空的 Mongo 体检档案。如果先更新 MySQL 成功、写 Mongo 失败，会缺档案。常用解法：以 MySQL 事务状态为准 + 本地消息表异步重试补建 Mongo 档案（读的时候若 Mongo 不存在则懒创建 `findAndModify(upsert=true)`）。不要指望跨 MySQL 和 Mongo 的 XA 分布式事务。
- MongoDB 默认不支持像 MySQL 那样随意的多集合跨文档复杂 JOIN（虽然有 `$lookup` 聚合操作符，但跨集合大量 `$lookup` 性能远不如直接在一个文档内嵌套数组反规范化）——文档建模哲学是“**按聚合边界（Aggregate Root）反规范化存储，一起读写的数据放一起**”。

### 4. 知识扩展与进阶演进

- **WiredTiger 存储引擎**：MongoDB 默认引擎，支持文档级锁（Document-Level Concurrency Control，并发写不同文档基本不互斥）、Snappy 压缩算法（检查指标名称等重复字符串压缩率可达 60–80%，大幅节省磁盘和内存 IO）、Journaling 预写日志保证崩溃恢复。
- **GridFS**：如果非要用 MongoDB 存大文件，官方方案是 GridFS（把大文件切成 255KB 的块存到 `fs.chunks` 集合，元数据存 `fs.files`），但本方案有 MinIO 专业对象存储，GridFS 完全不需要。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [美年体检业务全链路数据映射：一笔预约如何串起 MySQL、Redis、Proxy、Mongo 与 MinIO](./10-security-compliance-business.md#meinian-data-architecture)
- [MongoDB 副本集 Raft 选举协议、`priority` 权重与多数派心跳](#mongo-rs-election)
- [为什么报告 PDF 用对象存储（S3 协议）而不是本地磁盘或数据库 BLOB](./07-minio-ec-storage.md#minio-why-s3)
- [写关注（writeConcern）、读偏好（readPreference）与副本集数据回滚](#mongo-write-concern-read)
- **反向延伸（其他知识域中被引用于此）**：
  - [为什么报告 PDF 用对象存储（S3 协议）而不是本地磁盘或数据库 BLOB](./07-minio-ec-storage.md#minio-why-s3)
  - [美年体检业务全链路数据映射：一笔预约如何串起 MySQL、Redis、Proxy、Mongo 与 MinIO](./10-security-compliance-business.md#meinian-data-architecture)

<a id="mongo-rs-election"></a>

## MongoDB 副本集 Raft 选举协议、`priority` 权重与多数派心跳

- **难度层级**：`进阶`　**标签**：`Replica Set`、`Raft`、`选举`、`priority`
- **本方案落地位置**：`deploy/mongodb/scripts/mongo-init.sh:770-795, docker-compose.yml:809-816`

**一句话定义**：3 节点副本集通过心跳（默认每 2 秒）监测主节点存活，超过 electionTimeoutMillis（默认 10 秒）未响应则发起新任期选举，获得多数派（2 票）者成为主节点。

### 1. 核心原理与机制详解

MongoDB 副本集（Replica Set）本质是一个基于 **Raft 共识协议变体** 实现的高可用日志复制集群：

1. **角色与日志流**：一个 Primary（主节点，唯一接受写操作）+ 多个 Secondary（从节点）。所有写操作先在 Primary 执行并写入 **oplog（operations log，操作日志，一个固定大小的 capped collection 循环覆盖表，存于 `local` 数据库）**，Secondary 异步/同步地拉取 oplog 并幂等地应用（apply）到本地数据集合。注意这里的 oplog 作用相当于 MySQL 的 binlog（记录幂等操作，如把 `_id=x` 的文档字段设为某值，多次回放结果一致）。
2. **心跳机制**：成员之间默认每 **2 秒（`heartbeatIntervalMillis: 2000`）** 互发心跳包（`replSetHeartbeat`）。
3. **超时与选举触发**：如果某个 Secondary 连续 **10 秒（`electionTimeoutMillis: 10000` 默认）** 收不到 Primary 的心跳（主宕机或网络分区），它认为自己该站出来了：
   - 将自己的任期号 **`term` 加 1**（Raft 的单调递增逻辑时钟，用于辨别过期的旧领导者）；
   - 向其他所有成员发送拉票请求（`ReplSetRequestVotes`），附带自己的最新 oplog 时间戳（`lastAppliedOpTime` / `lastDurableOpTime`）。
4. **投票规则（关键细节）**：
   - 每张票必须获得**大多数（Majority）**成员同意：3 节点多数派 = **2 票**（自己投自己 1 票 + 至少另外 1 台投给它）。
   - **日志新旧保护**：其他成员在投票前会检查候选人发来的 oplog 最新时间戳是否**至少和自己一样新**——如果候选人数据比我还旧，**投反对票**！（这与 Redis Sentinel 选 offset 最大从库、MGR 选 GTID 超集的思想完全一致，都是为了**不把主位交给数据落后的节点造成数据回滚丢失**）。
   - 每个成员在一个 `term`（任期）内最多投一张赞成票（先到先得）。
5. **`priority` 权重的实际作用（本方案配置很讲究）**：
   - `mongo-1` 配 `priority: 2`，`mongo-2` 和 `mongo-3` 配 `priority: 1`。
   - `priority` **不会**改变投票资格或强行指定选举（所有成员仍有平等投票权），但它控制成员**发起选举的意愿延迟（Self-arbitration backoff）**：当集群当前 Primary 不是最高优先级节点时，高优先级成员（`mongo-1`）会倾向于主动发起选举尝试抢回主位（只要它数据够新）；正常切主选举中，低优先级成员也会礼让高优先级成员。因此正常情况下 `mongo-1` 会稳定担当 Primary，若 `mongo-1` 挂了，`mongo-2/3` 之一（priority 1）被选出，等 `mongo-1` 恢复后它会在一段时间后通过优先级调回机制重新夺回 Primary（注意：这会导致一次非必要的切主抖动，如果三个机房节点跨公网延迟大，权重差距不宜乱设，局域网内问题不大）。
6. **仲裁者（Arbiter）对比**：MongoDB 也支持一种“只投票不存数据”的 Arbiter 节点（省内存），但官方不推荐生产使用（Arbiter 无法成为 Primary，且若故障切换时没有完整数据节点胜出风险高）。本方案 3 个节点全部是完整数据副本集成员（存完整的 `mnd_health` 数据），抗灾能力最强。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `mongo-init.sh` 第 773-780 行 `rs.initiate` 初始化配置：
  ```javascript
  { _id: "rs0", members: [
      {_id: 0, host: "mongo-1:27017", priority: 2},
      {_id: 1, host: "mongo-2:27017", priority: 1},
      {_id: 2, host: "mongo-3:27017", priority: 1}
  ]}
  ```
- `app` 连接参数（`docker-compose.yml:811-816`）配了 `SPRING_DATA_MONGODB_REPLICA_SET_NAME: rs0`，Spring 驱动的 MongoClient 会自动识别 `rs0` 副本集拓扑：内部监控所有成员状态，自动向当前的 Primary（可能从 `mongo-1` 切到了 `mongo-2`）发送写请求——应用层完全不需要像 MySQL 那样外挂一个 `ha-controller` 去改 Mongo 的主库路由！
  - **对比思考（重要架构洞察）**：为什么 MySQL 需要自研 `ha-controller` 做写路由切换，而 MongoDB 不需要？因为 MongoDB 驱动原生内置了 Raft 拓扑发现与 Primary 自动切换功能（Driver 内嵌 ReplicaSet Monitor），而 MySQL 原生协议和 JDBC 驱动本身**没有内置 MGR 拓扑路由感知**（MySQL Router 或 ShardingSphere-Proxy + 控制器才补上这一环）。

### 3. 常见误区、故障陷阱与排障要点

- **初始化时写错 host 为 localhost/127.0.0.1**：如果 `rs.initiate` 里 `members` 写 `"localhost:27017"`，当应用从别的容器连接副本集时，驱动先连种子 `mongo-1`，副本集返回给驱动的成员列表却是 `[localhost:27017, ...]`，驱动就会尝试去连**它自己容器里的 localhost**，结果永远连不上或认为拓扑损坏。本方案统一使用 Docker 服务名 `mongo-1:27017` 保证所有成员容器和 `app` 容器解析一致。
- 偶数节点 2 台部署副本集：2 节点多数派是 2，坏 1 台无法选出主库，整个副本集只能读（或全部报错）不能写。3 节点是底线。

### 4. 知识扩展与进阶演进

- **事务与副本集写确认的关系**：MongoDB 4.0+ 支持多文档 ACID 事务（`session.startTransaction()`），默认要求副本集协议 `protocolVersion: 1`（PV1，即 Raft 协议）才能开启事务与 Change Streams（变更流，可用于监听 Mongo 数据变化同步缓存或 ES）。官方镜像初始化 rs 默认就是 PV1。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [写关注（writeConcern）、读偏好（readPreference）与副本集数据回滚](#mongo-write-concern-read)
- [CAP 定理与 BASE 理论：在 MGR、Sentinel、MongoDB 副本集中的真实映射](./04-ha-controller-design.md#cap-theorem-ha)
- [Docker 内嵌 DNS `127.0.0.11` 与数据库主机名解析链](./01-docker-compose-engineering.md#compose-dns-resolver)
- [单主模式 vs 多主模式、写冲突认证与 `member_weight` 选主优先级](./02-mysql-mgr-gtid.md#mysql-single-primary)
- **反向延伸（其他知识域中被引用于此）**：
  - [CAP 定理与 BASE 理论：在 MGR、Sentinel、MongoDB 副本集中的真实映射](./04-ha-controller-design.md#cap-theorem-ha)

<a id="mongo-init-idempotent"></a>

## `rs.initiate` 幂等初始化、`hello().isWritablePrimary` 与容器任务幂等性

- **难度层级**：`实战`　**标签**：`幂等脚本`、`rs.initiate`、`isWritablePrimary`、`重试循环`
- **本方案落地位置**：`deploy/mongodb/scripts/mongo-init.sh:756-820`

**一句话定义**：一次性初始化容器可能会因失败重启或人工重跑多次，脚本必须先探测集群是否已初始化、当前主节点是谁，已初始化则跳过 initiate 直接维护账号，绝不重复执行报错。

### 1. 核心原理与机制详解

**为什么幂等性（Idempotency）是初始化脚本的第一设计原则？**
在容器编排中，任何脚本都要假设“**它随时可能被执行第 1 次、第 2 次或第 N 次**”。触发原因包括：
- 脚本前 90% 成功（`rs.initiate` 已执行成功），但最后创建用户时网络抖了一下失败退出 → Docker 重启容器或管理员手动 `docker compose up` 重新拉起 `mongo-init` 重跑；
- 机器断电重启，所有容器重放；
- 管理员手动删除已完成容器强制重建。

如果 `mongo-init.sh` 上来就无脑执行 `rs.initiate(...)`，第二次运行时 MongoDB 会报错 `MongoServerError: already initialized`（错误码 `AlreadyInitialized: 23`），配合 `set -e`（遇到错误立即退出脚本）整个脚本退出码为 1 → `app` 依赖的 `service_completed_successfully` 条件失败 → **`app` 容器拒绝启动，整个后端服务起不来**！

**本方案 `mongo-init.sh` 的三段式幂等结构（可直接套用到所有初始化脚本设计的黄金模板）**：
1. **第一阶段：逐个节点等待可连接（健壮重试）**
   对 `mongo-1`、`mongo-2`、`mongo-3` 每个节点单独跑最多 60 次循环（每次 sleep 2 秒，总超时 120 秒）：用 root 账号连接并执行 `db.adminCommand({ping:1}).ok`。如果连不上就 sleep 重试；60 次都失败则打印明确错误信息并 `exit 1` 退出（不能无限期死等下去让编排卡死无反馈）。
   - 注意：此时尚未开启副本集认证初始化？不对，启动脚本 `start-mongo.sh` 已带了 `--auth --keyFile ...`，所以第一次 `mongosh` 连接就必须带 `-u ROOT_USER -p ROOT_PASS --authenticationDatabase admin` 才能通过认证执行 `ping`！因为官方 entrypoint 在第一次初始化时根据 `MONGO_INITDB_ROOT_USERNAME` 和 `MONGO_INITDB_ROOT_PASSWORD` 创建了 `admin` 库的 root 用户（密码从 secret 读取）。
2. **第二阶段：幂等判断初始化副本集**
   执行 `mongosh ... 'try { print(rs.status().ok) } catch (e) { print("NOT_INIT") }'`：
   - 若尚未初始化，`rs.status()` 会抛出异常，被 catch 捕获输出 `"NOT_INIT"`；输出里包含 `NOT_INIT`/`false`/`no replset config` 时才执行 `rs.initiate({...})`。
   - 若已经初始化，输出 `true`，走 `else` 分支打印 `"Replica set already initiated"` 跳过。
3. **第三阶段：轮询寻找当前可写主节点，再建用户**
   不能写死连 `mongo-1` 建用户！因为：
   - `rs.initiate` 是**异步选举**——刚发起 `initiate` 后集群还在投票选主，可能要等 1–10 秒才选出 Primary；
   - 重跑脚本时，如果之前主库已经切换到了 `mongo-2`，往 `mongo-1`（Secondary）写 `createUser` 会直接报 `NotWritablePrimary` 错误！
   所以脚本循环最多 60 次，遍历 3 个节点执行 `'print(db.hello().isWritablePrimary)'`，找到输出为 `true` 的那个节点存入变量 `PRIMARY`，然后连这个 Primary（并在连接串带 `replicaSet=rs0` 参数）执行用户创建/更新。
4. **建用户幂等更新**：
   先 `db.getUser(APP_USER)`，不存在则 `createUser`，已存在则 `changeUserPassword(APP_USER, APP_PASS)`——既避免重复创建报错，又能保证当管理员修改了 secret 文件里的密码后重跑脚本，数据库密码也能同步更新！
   - 安全的细节：把密码通过 `export APP_PASS` 环境变量传给 `mongosh` 的 `process.env.APP_PASS` 读取，而不是直接把密码字符串插值拼在 JS 代码文本里——避免密码含特殊字符时破坏 JS 语法甚至命令注入，也减少在 shell 命令行参数里暴露密码的时间。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/mongodb/scripts/mongo-init.sh` 全文 90 行就是上述三步的教科书实现（第 756-818 行）。
- `docker-compose.yml:672-698`：`mongo-init` 容器使用同一个 `${MONGODB_IMAGE:-mongo:7.0}` 镜像（自带 `mongosh` 客户端工具，无需额外安装客户端包），`restart: "no"`，`entrypoint: ["/bin/bash", "/opt/mongo/mongo-init.sh"]`（Debian 系 mongo 镜像有 `/bin/bash`）。它 `depends_on` 3 个 Mongo `service_healthy` 后才启动；下游 `app` 通过 `condition: service_completed_successfully` 等它成功退出（退出码 0）后才允许启动。

### 3. 常见误区、故障陷阱与排障要点

- 如果 Mongo 数据卷被删了一半（如只删了 `mongo-2` 的卷而 `mongo-1/3` 还在），`mongo-init` 检测到 `rs.status()` 已初始化会跳过 `rs.initiate`，而 `mongo-2` 会作为已有副本集成员自动同步数据——幂等脚本对此也天然友好，无需人工干预（只要不是 3 个卷全没导致法定人数丢失）。
- `set -euo pipefail` 配合管道命令 `grep` 的陷阱：脚本中把命令放进命令替换 `INIT_OUT="$(... || true)"` 并加了 `|| true`，防止 `mongosh` 报错触发 `set -e` 提前终止脚本——细节处理到位。

### 4. 知识扩展与进阶演进

- **K8s 中对应模式**：K8s 没有原生的“一次性 Service 初始化容器结束后让其他 Deployment 等它退出码为 0”的开箱即用控制器（Job 是独立对象），生产通常用 **Helm Hook（`helm.sh/hook: pre-install,post-upgrade`, `hook-delete-policy: before-hook-creation`）** 或 **Job + 外部同步工具（ArgoCD SyncWave）** 实现同样的幂等初始化语义。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [depends_on 三种就绪条件与一次性初始化容器模式](./01-docker-compose-engineering.md#compose-depends-on)
- [MongoDB 用户归属库（authSource）规则与 Spring Boot 认证配置避坑](#mongo-user-authsource)
- [YAML 锚点/合并键与 Compose 多段配置合并语义](./01-docker-compose-engineering.md#compose-yaml-merge)
- [运维脚本中的 SQL 注入防护：`sql_ident` 标识符转义 vs `sql_str` 字符串转义](./10-security-compliance-business.md#security-sql-injection-ident)
- **反向延伸（其他知识域中被引用于此）**：
  - [depends_on 三种就绪条件与一次性初始化容器模式](./01-docker-compose-engineering.md#compose-depends-on)
  - [运维脚本中的 SQL 注入防护：`sql_ident` 标识符转义 vs `sql_str` 字符串转义](./10-security-compliance-business.md#security-sql-injection-ident)

<a id="mongo-keyfile-auth"></a>

## MongoDB keyFile 内部认证与 0400 权限死结：tmpfs 复制 `chown/chmod` 解法

- **难度层级**：`实战`　**标签**：`keyFile`、`0400权限`、`SCRAM认证`、`Docker Secret`
- **本方案落地位置**：`deploy/mongodb/scripts/start-mongo.sh, docker-compose.yml:152-166`

**一句话定义**：MongoDB 强制检查 keyFile 权限必须 0400/0600 且不能被他人读取，否则拒绝启动；Docker secret 默认 0444 root:root，必须用 wrapper 复制到 tmpfs 改属主改权限再启动 mongod。

### 1. 核心原理与机制详解

**MongoDB 内部认证与外部客户端认证的关系**：
MongoDB 副本集开启 `--auth` 后，安全分两层：
1. **客户端到 MongoDB 的认证**：业务应用或管理员连接数据库，通过 `username + password` 使用 **SCRAM-SHA-256** 机制认证（密码以加盐哈希形式存于数据库系统集合 `system.users` 中，不明文存储）。Root 用户在 `admin` 库拥有最高权限。
2. **MongoDB 节点到节点的内部认证（集群成员认证 / Internal Membership Authentication）**：当 `mongo-2`（Secondary）向 `mongo-1`（Primary）拉取 oplog，或者成员之间互发心跳、请求投票时，它们怎么证明“我是集群合法成员，不是一个伪装成 MongoDB 的恶意服务器来偷数据的间谍”？
   - MongoDB 提供两种方式：X.509 证书认证（最强大可双向 TLS，但证书签发管理复杂）或 **keyFile（密钥文件，本质是一串 6–1024 字节、base64 编码的共享密钥字符串）**。
   - 原理：开启 `--keyFile` 时，MongoDB 会自动开启 `--auth`，并内部创建一个特殊的集群内部用户（内部使用 SCRAM 机制用 keyFile 内容作为密码在各节点间互相认证）。
   - 关键约束：**同一个副本集内所有节点的 keyFile 内容必须完全相同**（大家都是同一个共享秘密），否则成员互认证失败无法组成副本集！所以本方案只需生成 1 个 `mongo_keyfile` secret，3 个 Mongo 节点统一挂载同一个文件即可。

**为什么 Docker Secret 直接挂给 MongoDB 必然启动失败（核心死结）**：
MongoDB 官方安全规范规定：keyFile 文件**不能被其他用户或组用户读取**（权限只能包含 owner 的读权限，即 `0400` 或 `0600`），且**文件属主（owner）必须是运行 mongod 进程的用户（`mongodb`）**，否则 mongod 启动时直接退出，报错：
`ERROR: bad file: ... keyfile permissions must be 0400 or 0600` 或 `permissions on ... are too open`。

而前面在 `docker-secrets` 节点学过：Docker Compose（非 Swarm）把 secret 挂载到 `/run/secrets/mongo_keyfile` 时，底层实现是一个 **bind mount**，它的权限固定是 `0444`（任何用户可读）、属主 `root:root`。你可以尝试在 Compose 的 secret 配置里加 `uid: "999", gid: "999", mode: 0400`——在非 Swarm Compose 下这些字段**不会生效**（这是 Compose 官方文档明确注明的已知行为差异）！

**死结解法：Tmpfs 中转（Copy + Chown + Chmod + Exec）**
`start-mongo.sh` 用一个极简的 shell wrapper 把这件事办妥：
1. 容器内初始用户是 root（所以 wrapper 有权 `cp` 和 `chown`）。
2. 目标目录 `/run/mongo-key` 挂载为 **tmpfs 内存文件系统**（`docker-compose.yml:164-165`），保证复制出来的密钥副本**永远不会写到宿主机硬盘或容器 overlay 层**，容器一停内存即清零。
3. 把 `/run/secrets/mongo_keyfile` 拷贝到 `/run/mongo-key/keyfile`——`cp` 出来的是一个全新普通文件，归属于执行者 root，我们可以**任意修改它的权限和属主**（不像 bind mount 文件权限受宿主机 inode 锁死）！
4. `chown $(id -u mongodb):$(id -g mongodb)`（把属主和组改成 mongodb 的真实 uid/gid，避免硬编码不同镜像版本 uid 变化）+ `chmod 0400`（只有属主 mongodb 能读，权限检查 100% 通过）。
5. `exec /usr/local/bin/docker-entrypoint.sh mongod --replSet rs0 --keyFile ... --auth --bind_ip_all`——交还给 MongoDB 官方 entrypoint。官方 entrypoint 内部会处理剩余初始化逻辑并用 `gosu mongodb` 降权以 `mongodb` 用户启动 `mongod`。由于此时 keyfile 属主和权限都已经完全合规，`mongod` 以 mongodb 身份读取顺利启动！

**`--bind_ip_all` 参数**：默认 mongod 只监听 `127.0.0.1`（本机回环），加 `--bind_ip_all` 才会监听容器网卡 IP（`0.0.0.0`），让其他容器（`mongo-2/3` 和 `app`）能通过网络访问到它（安全边界由 `internal: true` 的 `data-net` 网络和强密码保证）。
**`--setParameter diagnosticDataCollectionEnabled=false`**：关闭 MongoDB 默认向官方发送匿名诊断遥测数据的后台任务，避免在 `internal: true` 无外网网络里反复连接外网超时刷错误日志。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/mongodb/scripts/start-mongo.sh` 全文（15 行）精准解决了 keyFile 问题。
- `docker-compose.yml:146-178`：
  - `secrets: [mongo_root_password, mongo_keyfile]` 同时挂载两个 secret；
  - `environment`：`MONGO_INITDB_ROOT_USERNAME: ${MONGO_ROOT_USER:-mnd_root}`、`MONGO_INITDB_ROOT_PASSWORD_FILE: /run/secrets/mongo_root_password`（官方 entrypoint 首次启动空数据目录时，会在 `admin` 库创建 `mnd_root` 用户，密码读文件）。
  - `tmpfs: [/run/mongo-key]`；
  - healthcheck（169 行）：`mongosh --quiet -u "${MONGO_INITDB_ROOT_USERNAME}" -p "$(cat /run/secrets/mongo_root_password)" --authenticationDatabase admin --eval "quit(...)"`——用 root 账号和正确的 `admin` 认证库探活。
- 密码生成脚本 `init-secrets.sh` 用 `openssl rand -base64 700 | tr -d '\r\n'` 生成约 936 字节纯 base64 字符（长度在 6–1024 字节合法范围内，且不含换行符或特殊 shell 字符）——注意 keyFile 官方要求是“6 到 1024 字节长的 base64 字符集内容”，若生成纯二进制或包含非 base64 字符会导致校验失败。

### 3. 常见误区、故障陷阱与排障要点

- **生产 Secret 轮换后忘记重启**：修改了 `secrets/mongo_keyfile` 文件后，运行中的容器不会自动同步（或 bind mount 文件句柄内容变了但 MongoDB 内存已加载的 keyFile 还是旧值）——必须滚动重启全部 Mongo 节点才能生效。这也是为什么 keyFile 密码轮换属于高敏操作，需在维护窗口执行。
- **误以为开了 keyFile 就不需要客户端用户名密码**：错误！keyFile 只管副本集**内部成员**互认，外部业务连接依然要用 `username/password` 认证（本方案业务用 `mnd_app` 独立用户，不给 root 账号，权限最小化）。

### 4. 知识扩展与进阶演进

- **X.509 双向 TLS 认证（企业金融级升级方向）**：对安全性要求极高的金融/大型医疗集团，副本集内部通信启用 `--tlsMode requireTLS --tlsCertificateKeyFile ...` 双向证书认证（甚至 TLS 证书本身就可以做成员认证而不只是 keyFile），这样链路上的 MongoDB 流量全程 TLS 加密防窃听——本方案内网 `--bind_ip_all` 未强制 TLS 以平衡复杂度，跨机房生产推荐开启。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Docker Secrets 挂载机制、`_FILE` 约定与官方 Entrypoint `file_env`](./01-docker-compose-engineering.md#docker-secrets)
- [Named Volumes、Bind Mounts 与 tmpfs 内存盘的取舍](./01-docker-compose-engineering.md#compose-volumes-tmpfs)
- [Entrypoint、PID 1 信号处理、`exec` 与非 root 降权](./01-docker-compose-engineering.md#container-entrypoint)
- [MongoDB 用户归属库（authSource）规则与 Spring Boot 认证配置避坑](#mongo-user-authsource)
- **反向延伸（其他知识域中被引用于此）**：
  - [Named Volumes、Bind Mounts 与 tmpfs 内存盘的取舍](./01-docker-compose-engineering.md#compose-volumes-tmpfs)
  - [Docker Secrets 挂载机制、`_FILE` 约定与官方 Entrypoint `file_env`](./01-docker-compose-engineering.md#docker-secrets)

<a id="mongo-user-authsource"></a>

## MongoDB 用户归属库（authSource）规则与 Spring Boot 认证配置避坑

- **难度层级**：`实战`　**标签**：`authSource`、`createUser作用域`、`authenticationDatabase`、`权限最小化`
- **本方案落地位置**：`docker-compose.yml:811-816, deploy/mongodb/scripts/mongo-init.sh:803-818`

**一句话定义**：MongoDB 用户创建在哪个数据库，就必须去哪个数据库认证（authSource）；本方案业务用户建在 mnd_health 库，Spring 必须同时配置 authentication-database=mnd_health，否则报 Authentication failed。

### 1. 核心原理与机制详解

这是 MongoDB 新手最容易栽跟头的地方（报错率 90% 以上）：`MongoServerError: Authentication failed`（错误码 18，错误码 18 和 MySQL 1045 一样是 Mongo 运维最常见报错）。

**MongoDB 用户的作用域模型（与 MySQL `'user'@'host'` 不同）**：
在 MongoDB 里执行 `use <db>` 然后 `db.createUser({user: "mnd_app", ...})`，这个用户是被创建在 **`<db>` 数据库的 `system.users` 集合**里，它的**认证库（Authentication Database）就是 `<db>`**！

认证过程如下：
1. 客户端连接 MongoDB 时，必须告诉服务器：“请去 **`authenticationDatabase`（也叫 `authSource`）** 这个库里查找用户 `mnd_app` 的凭证验证我的密码”。
2. 密码验证通过**之后**，服务器再检查你在那个库里拥有的角色（`roles`）能操作哪些资源：
   - 如果用户的角色是 `{role: "readWrite", db: "mnd_health"}`，那么他通过认证后**只对 `mnd_health` 库有读写权限**，去 `admin` 或其他库执行查询会报 `not authorized on <otherdb>`。
3. **默认认证库的默认规则陷阱**：
   - `mongosh` 命令行如果不写 `--authenticationDatabase`：若连接串里指定了路径数据库 `mongodb://host:27017/mnd_health`，默认用连接串里的那个库做认证；若连接串没写库名，默认用 `admin` 库做认证！
   - **Spring Boot 的 `spring.data.mongodb.username` + `database`**：Spring Data MongoDB 默认把 `spring.data.mongodb.authentication-database` 缺省值设为 **`admin`**（只要 `database` 和 `authentication-database` 不一致或不设后者，它默认去 `admin` 库验证用户）！

**经典事故推演**：
运维脚本在 `mnd_health` 库下执行了 `db.createUser({user:'mnd_app', roles:[{role:'readWrite', db:'mnd_health'}]})`；而开发在 Spring Boot 里只写了：
```yaml
spring:
  data:
    mongodb:
      database: mnd_health
      username: mnd_app
      password: xxx
```
Spring Boot 拿着 `username=mnd_app` 去 **`admin` 库**做认证 → `admin` 库里只有 `mnd_root` 没有 `mnd_app` → 启动后一查数据就报 `Authentication failed.` 错误码 18！开发百思不得其解：“我密码明明是对的，用户也建了呀？”——**因为认证库搞错了！**

**两种标准解法（任选其一，本方案采用解法一）**：
- **解法一（本方案采用）**：用户建在业务库 `mnd_health`（权限严格限定在业务库），客户端显式指定认证库也为 `mnd_health`（`spring.data.mongodb.authentication-database=mnd_health` 或 URI `?authSource=mnd_health`）。这是最符合安全最佳实践的做法（不同业务系统的用户物理隔离在各自库中，互不干扰，即使 A 业务用户泄露也绝不可能去认证访问 B 业务库）。
- **解法二**：用户统一建在 `admin` 库（`use admin; db.createUser({user:'mnd_app', roles:[{role:'readWrite', db:'mnd_health'}]})`），此时角色作用域依然在 `mnd_health`，但认证库是 `admin`（所有用户凭证集中存 `admin.system.users`，客户端不配 `authSource` 也能连上）。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/mongodb/scripts/mongo-init.sh:803-818`：连接串 `mongodb://${PRIMARY}:27017/${APP_DB}?replicaSet=rs0` 指定了 `${APP_DB}`（默认 `mnd_health`），并在该上下文执行 `db.createUser`（角色为 `[{ role: "readWrite", db: "mnd_health" }]`）——所以 `mnd_app` 确实建在 **`mnd_health` 库**里。
- `docker-compose.yml:813-815`：
  ```
  SPRING_DATA_MONGODB_DATABASE: ${MONGO_APP_DB:-mnd_health}
  SPRING_DATA_MONGODB_USERNAME: ${MONGO_APP_USER:-mnd_app}
  SPRING_DATA_MONGODB_AUTHENTICATION_DATABASE: ${MONGO_APP_DB:-mnd_health}
  ```
  第 815 行 `SPRING_DATA_MONGODB_AUTHENTICATION_DATABASE` 明确绑定为 `mnd_health`，与创建用户的库严格对齐——**避开了 Spring 默认去 admin 认证的坑**。密码则通过 `configtree` 的 secret 文件 `spring.data.mongodb.password` 注入（`830-831` 行）。
- 对比官方 root 账号：`mongo-init.sh` 登录时用的命令行参数是 `--authenticationDatabase admin`（因为 `mnd_root` 是官方 entrypoint 建在 `admin` 库的），两个账号的认证库各自匹配，绝不混淆。

### 3. 常见误区、故障陷阱与排障要点

- **Docker 环境变量密码含特殊字符导致 URI 解析失败**：如果你不用拆散的 `host/port/username/password` 属性而改配完整 `SPRING_DATA_MONGODB_URI: mongodb://user:p@ss:word@host/db`，密码里含 `@`、`:`、`#`、`%` 等字符时 URI 解析器会把密码里的 `@` 当成 host 分隔符导致连接地址错乱！本方案用**拆散的独立属性（username/password 分开传）+ configtree secret 文件注入**而非拼 URI，天然免疫特殊字符 URL 编码问题（Spring Data MongoDB 会自动处理非 URI 方式的凭证传递）。

### 4. 知识扩展与进阶演进

- **MongoDB 角色与权限体系**：`read`（只读某库所有非系统集合）、`readWrite`（读写）、`dbAdmin`（建索引/查看统计，不能读写业务数据）、`userAdmin`（管理本库用户）、`clusterAdmin`（集群管理），以及内置超级角色 `root`（建在 admin 库）。应用账号用 `readWrite` 最小权限，而 Spring Data MongoDB 若用到 `@Transactional` 副本集事务无需特殊权限，但用到自动建索引（`spring.data.mongodb.auto-index-creation: true`）时应用账号需要有 `createIndex` 权限（`readWrite` 内置包含 `createIndex`！所以没问题，但注意生产很多团队关闭 `auto-index-creation` 改由 DBA 手工在维护窗口建索引，避免线上高并发时段自动建索引锁表拖慢集群）。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Spring Boot 3 `configtree` 密钥注入与属性宽松绑定优先级](./01-docker-compose-engineering.md#configtree-spring)
- [MongoDB keyFile 内部认证与 0400 权限死结：tmpfs 复制 `chown/chmod` 解法](#mongo-keyfile-auth)
- [运维脚本中的 SQL 注入防护：`sql_ident` 标识符转义 vs `sql_str` 字符串转义](./10-security-compliance-business.md#security-sql-injection-ident)
- [YAML 锚点/合并键与 Compose 多段配置合并语义](./01-docker-compose-engineering.md#compose-yaml-merge)
- **反向延伸（其他知识域中被引用于此）**：
  - [Spring Boot 3 `configtree` 密钥注入与属性宽松绑定优先级](./01-docker-compose-engineering.md#configtree-spring)

<a id="mongo-write-concern-read"></a>

## 写关注（writeConcern）、读偏好（readPreference）与副本集数据回滚

- **难度层级**：`进阶`　**标签**：`writeConcern`、`w:majority`、`readPreference`、`oplog回滚`
- **本方案落地位置**：`docker-compose.yml:811-816`

**一句话定义**：`w:1` 表示 Primary 落盘即成功，主库宕机可能回滚未同步到 Secondary 的数据；`w:majority` 要求多数派确认才返回成功保证强持久。读偏好控制读走主还是读走从。

### 1. 核心原理与机制详解

MongoDB 提供比 MySQL 更细粒度的“**每一次写操作/每一个会话可单独指定一致性级别**”的能力：

**1. 写关注 `writeConcern`（决定写操作返回“成功”给客户端之前要满足多少持久化确认）**
- `w: 1`（很多驱动的默认值或历史默认）：Primary 把写操作应用到内存并写入本地 oplog（journal 可选）就返回成功，**不等任何 Secondary 同步**。
  - 风险：Primary 写完后 10 毫秒宕机，这 10 毫秒的数据还没传到 Secondary；`mongo-2` 被选举为新主时，手里没有这 10 毫秒的写记录。等旧 Primary 恢复重新加入集群时，它会发现自己的 oplog 与新主的 oplog **分叉了**——新主比它多了别的提交记录，而旧主多出的这几笔“已成功返回客户端”的写记录不在新主的链条上，MongoDB 会把旧主这几笔数据**回滚（Rollback）**回退到共同祖先状态（把回滚文档存到 `rollback` 目录供人工恢复）！**客户端明明收到了“写入成功”，数据却被悄悄回滚消失了**，这就是 RPO > 0 的 Root Cause。
- `w: "majority"`（金融与关键业务推荐值）：Primary 必须等**大多数投票成员**（3 节点即 2 个节点）都把这个写操作写入磁盘（或 journal）确认后，才向客户端返回成功！
  - 配合 Raft 选主规则（候选人 oplog 必须够新才能拿到多数派选票）：已经 `w:majority` 成功的事务**100% 不可能在切主时丢失或被回滚**（因为至少 2 台机器都有了，新主只能从拥有最新数据的节点中产生）——数学上实现了与 MySQL MGR 相当的 **RPO=0**！
  - 代价：写延迟从“本机内存/磁盘延迟（约 0.1–1ms）”变成“跨节点网络 RTT 延迟（约 1–3ms）”。对科室检查结果保存（医生点保存按钮一次几秒一个操作）来说，几毫秒延迟毫无感知，强烈推荐 `w:majority`！
- `j: true`（Journal）：要求写操作先写入 WiredTiger 持久化预写日志（journal 落盘）后再返回，防服务器掉电（OS 崩溃）丢内存未刷盘数据。`w:majority` 在 MongoDB 5.0+ 默认隐含持久化要求。生产稳妥写法：`{ w: "majority", j: true }` 或 Spring 配置 `spring.data.mongodb.write-concern: MAJORITY`（可选 `WRITE_CONCERN` 字符串值 `majority`）。

**2. 读关注 `readConcern` 与读偏好 `readPreference`**
- 读偏好 `readPreference` 控制客户端把读请求发给哪一类成员：
  - `primary`（默认）：只读主库——读到绝对最新已提交数据，一致性最强。
  - `primaryPreferred`：优先读主，主库不可达时读从库。
  - `secondary` / `secondaryPreferred`：读从库，实现读写分离分流（容忍一定复制延迟）。
  - `nearest`：根据网络往返延迟（Ping RTT）自动选最近的成员（跨机房只读场景用）。
- 读关注 `readConcern` 控制读能看到哪个阶段的数据：`local`（读本地最新，不管是否已提交到多数派）、`majority`（只读已被多数派确认持久化、绝不会被回滚的数据快照）。如果要严格做到“绝不读到将来会被回滚的脏数据”，应同时配 `readPreference: primary` + `readConcern: majority` 或 `w:majority` 写入。

**3. 异步复制延迟与 `maxStalenessSeconds`**
如果为了分流读而从 `secondary` 读数据，又怕从库落后太多读到太旧的结果，可以在驱动配置 `maxStalenessSeconds`（最大陈旧秒数，例如设为 60，驱动会自动避开落后 Primary 超过 60 秒的从库，只把查询发给延迟在 60 秒以内的健康从库）——这与我们在 MySQL 里给异步副本做“延迟 >30s 从读池剔除”的思路是异曲同工的，MongoDB 驱动原生内置了这个能力！

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- 当前 `app` 的 MongoDB 配置（`docker-compose.yml:811-816`）使用的是拆散标准属性，未显式覆盖 `spring.data.mongodb.write-concern` 与 `read-preference`，Spring Boot 默认值分别为：
  - writeConcern：MongoDB 4.0+ / 驱动默认服务器策略（MongoDB 5.0+ 服务端默认写关注已改为 **`w:majority`**！是的，自 MongoDB 5.0 版本起，MongoDB 官方把服务器默认的隐式写关注从 `w:1` 改成了 **`w:majority`**——这是一个很多人还停留在老教程里以为默认 `w:1` 的重大变化！本方案用 `mongo:7.0` 镜像，未显式指定时服务端默认就提供 `w:majority` 保护，安全性拉满）。
  - readPreference：默认 `primary`（所有读写都走主库，强一致优先，对科室结果写入与回读一致性体验极佳，3 节点副本集主库承担科室检查写入负载完全充裕）。
- 如果业务未来读压力大（如移动端患者查询历年体检报告高频并发），Spring Boot 可通过配置 `spring.data.mongodb.read-preference=secondaryPreferred` 把报告列表查询分流到从库，或引入缓存层。

### 3. 常见误区、故障陷阱与排障要点

- 以为 MongoDB 配了 3 节点副本集就一定不会丢数据：如果代码里 `MongoCollection.withWriteConcern(WriteConcern.W1)` 或驱动强制指定了 `w:1`（比如追求批量导入极快速度时），主库宕机依然会触发回滚丢数据。只有 `w:majority` 才是 RPO=0 的保证。
- 用 `w:majority` 后，在副本集只有 2 个节点可用（其中 1 台宕机，剩余 2 台中 1 台投票弃权/网络慢）时，`w:majority` 写请求会阻塞等待多数派确认直到 `wtimeout`（写关注超时，默认无限等待直到驱动 socketTimeout）——注意给业务驱动设置合理的 `wtimeout`（如 5000ms）和 `socketTimeout`，避免 Mongo 抖动时请求无限挂起拖死 Web 容器 Tomcat 线程池！

### 4. 知识扩展与进阶演进

- **Change Streams（变更流）**：MongoDB 基于 oplog 提供的实时数据监听 API（监听 `rs0` 集合的 insert/update/delete 事件流）。在医疗业务中可以用于：体检结果修改后实时推送 WebSocket 消息给医生工作台或患者端、将 Mongo 文档变更实时同步到 Elasticsearch 做全文检索。消费 Change Streams 时官方也建议 `fullDocument: 'updateLookup'` 获取变更后最新完整文档。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [MongoDB 副本集 Raft 选举协议、`priority` 权重与多数派心跳](#mongo-rs-election)
- [CAP 定理与 BASE 理论：在 MGR、Sentinel、MongoDB 副本集中的真实映射](./04-ha-controller-design.md#cap-theorem-ha)
- [体检科室检查结果为什么用 MongoDB 文档模型：MySQL 与 MongoDB 边界划分](#mongo-doc-model)
- [MGR 五种事务一致性级别与 K4（EVENTUAL 丢事务/脏读）修复](./02-mysql-mgr-gtid.md#mysql-consistency-level)

---

## 域间导航

- 上一域：[D5 · Redis 名额扣减、持久化与 Sentinel 哨兵](./05-redis-sentinel.md)
- 下一域：[D7 · MinIO 纠删码对象存储与报告安全](./07-minio-ec-storage.md)
- 返回：[知识网总索引 README](/knowledge/)
