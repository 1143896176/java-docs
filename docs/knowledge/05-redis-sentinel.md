# D5 · Redis 名额扣减、持久化与 Sentinel 哨兵

> 返回总索引：[美年大健康 Docker Compose 知识网总览](/knowledge/) ｜ 交互式知识网与结构图门户：直接用浏览器打开 <a href="/knowledge-portal/index.html" target="_blank" rel="noopener" class="vp-raw">`index.html`</a>（完全离线可用）
>
> **本域关键词**：Lua、名额防超卖、noeviction、AOF everysec、Sentinel、PSYNC

## 本域导读

对应 PRD R-01 体检名额防超卖。涵盖 Lua 原子扣减与 DB 补偿一致性、noeviction 保护库存 key、maxmemory 与 AOF 重写缓冲 2 倍内存法则、RDB/AOF 持久化、PSYNC 主从同步、Sentinel SDOWN/ODOWN 与故障转移全流程、重启拓扑自纠正。

## 本域知识结构图（Mermaid Mindmap）

```mermaid
mindmap
  root((Redis 名额扣减、持久化与 Sentinel 哨兵))
    Redis 单线程模型、Lua 脚本原子性与体检名额防超卖（R-01）
    Redis 名额与 MySQL 订单的最终一致性：异步落库、补偿回滚与降级切换
    `maxmemory-policy noeviction`：为什么库存 key 绝不能被 LRU 淘汰
    容器内存上限 = `maxmemory` × 2 的底层原因：AOF 重写缓冲、fork COW 与 jemalloc
    RDB 快照与 AOF 持久化：`appendfsync everysec` 与混合持久化机制
    Redis 主从复制：全量同步与 PSYNC 部分重同步、复制积压缓冲区
    Sentinel 哨兵监控：主观下线 SDOWN、客观下线 ODOWN 与 `quorum=2` 的真正含义
    Sentinel 故障转移全流程：Leader 选举、选新主算法与从库重指向
    Sentinel 配置文件持久化改写机制与客户端自动发现原理
    启动脚本拓扑自纠正：防旧主重启变“独立新主”或“自我复制”
```

## 本域知识节点目录

- [`实战` · Redis 单线程模型、Lua 脚本原子性与体检名额防超卖（R-01）](#redis-lua-quota) —— 用 Lua 脚本把“查询剩余名额 → 判断 >0 → 扣减 DECR → 记录用户防重复预约”打包在 Redis 内一次原子执行，避免高并发下多条命令间的竞态条件。
- [`扩展` · Redis 名额与 MySQL 订单的最终一致性：异步落库、补偿回滚与降级切换](#redis-cache-consistency) —— Redis 扣名额成功但写 MySQL 订单失败时如何回补库存？主库宕机 Redis 丢了最后 1 秒 AOF 数据怎么办？用异步流水、补偿事务和定期对账收敛一致性。
- [`基础` · `maxmemory-policy noeviction`：为什么库存 key 绝不能被 LRU 淘汰](#redis-noeviction) —— Redis 满内存默认常用策略是 LRU 淘汰旧 key（适合缓存业务）；对名额计数器而言，被悄悄淘汰等于库存 key 丢失，轻则业务异常重则引发超卖，必须 noeviction 拒绝写入并报警。
- [`进阶` · 容器内存上限 = `maxmemory` × 2 的底层原因：AOF 重写缓冲、fork COW 与 jemalloc](#redis-memory-aof-buf) —— Redis 主进程执行 maxmemory 限制只算逻辑数据内存，不算 AOF 重写缓冲区与 fork 子进程写时复制（COW）内存页，因此容器 cgroup limit 必须留足 2 倍左右余量。
- [`基础` · RDB 快照与 AOF 持久化：`appendfsync everysec` 与混合持久化机制](#redis-persistence-rdb-aof) —— RDB 是紧凑二进制全量快照适合灾备恢复，AOF 记录写命令日志可精细控制刷盘频率；everysec 每秒刷盘最多丢 1 秒数据，7.x 默认混合持久化让恢复更快。
- [`进阶` · Redis 主从复制：全量同步与 PSYNC 部分重同步、复制积压缓冲区](#redis-replication-psync) —— 主从复制分首次全量同步（fork RDB 传输 + 缓冲区增量回放）与断线重连后的部分重同步（根据 repl_offset 从 backlog 补发缺失命令），backlog 太小会频繁触发全量同步风暴。
- [`进阶` · Sentinel 哨兵监控：主观下线 SDOWN、客观下线 ODOWN 与 `quorum=2` 的真正含义](#redis-sentinel-sdown-odown) —— 单个 Sentinel 认为主库无响应是主观下线（SDOWN）；超过 quorum 个 Sentinel 都报告主库不可达才达成客观下线（ODOWN），触发故障转移授权条件之一。
- [`进阶` · Sentinel 故障转移全流程：Leader 选举、选新主算法与从库重指向](#redis-sentinel-failover-flow) —— ODOWN 后 Sentinel 们先选出一位 Leader 操刀，再按 replica-priority、复制 offset、runid 顺序挑选最优从库升为新主，其余从库改挂新主，客户端自动发现。
- [`进阶` · Sentinel 配置文件持久化改写机制与客户端自动发现原理](#redis-sentinel-persist-client) —— Sentinel 会把自己生成的唯一 myid、最新纪元 epoch、当前主从拓扑自动写回它启动时读取的 .conf 配置文件，因此该文件必须位于可写持久卷而非只读挂载或 tmpfs。
- [`实战` · 启动脚本拓扑自纠正：防旧主重启变“独立新主”或“自我复制”](#redis-startup-topology-check) —— Redis 节点重启时不能假设自己一定是主库；启动脚本先轮询 3 个 Sentinel 查当前真实主库 IP，与自己的 hostname/IP 比对后再决定是否带 --replicaof 启动。

---

<a id="redis-lua-quota"></a>

## Redis 单线程模型、Lua 脚本原子性与体检名额防超卖（R-01）

- **难度层级**：`实战`　**标签**：`Lua脚本`、`原子扣减`、`防超卖`、`单线程模型`
- **本方案落地位置**：`deploy/redis/conf/redis.conf.template, docker-compose.yml:591-593`

**一句话定义**：用 Lua 脚本把“查询剩余名额 → 判断 >0 → 扣减 DECR → 记录用户防重复预约”打包在 Redis 内一次原子执行，避免高并发下多条命令间的竞态条件。

### 1. 核心原理与机制详解

**业务痛点（PRD R-01 名额超卖）**：
假设热门体检套餐只剩最后 1 个名额（Redis key `quota:pkg:1001` 值为 `"1"`），同一瞬间有 100 个用户并发点击“预约”：
- 如果应用层写成两步 Java 代码：
  ```java
  Integer remain = redis.get("quota:pkg:1001"); // 线程A、B都读到1
  if (remain > 0) { redis.decr("quota:pkg:1001"); createOrder(); } // 两个都通过判断，库存变-1，超卖！
  ```
  这是典型的 **Check-Then-Act（检查后执行）竞态条件（TOCTOU 竞态）**。即使给 `remain` 加 synchronized，在微服务多实例部署（多个 Spring Boot 容器）下，JVM 本地锁根本管不住跨进程并发！

**解法：Redis + Lua 原子执行**：
Redis 的核心命令执行模型是 **单线程事件循环（Reactor 模式）**——注意从 Redis 6.0 开始引入的多线程只负责**网络 IO 读写和协议解析（多线程读 socket、解析命令）**，真正的命令执行（计算、修改字典数据结构）**依然只有一个主线程串行执行**！而且 Redis 官方明确规定：**一个 Lua 脚本从开始到结束执行期间，不会被其他客户端的命令插入执行**（服务端把 Lua 脚本当作一个原子的黑盒事务执行，脚本内如果发生运行时错误，已经执行的修改也不会自动回滚——这一点务必牢记！Lua 的原子性体现在“不被打断/隔离性”，而不是关系数据库那种“出错自动回滚”的原子性！）。

典型名额扣减 Lua 脚本逻辑：
```lua
-- KEYS[1]: 剩余名额key, KEYS[2]: 已预约用户集合key, ARGV[1]: 用户ID
if redis.call('SISMEMBER', KEYS[2], ARGV[1]) == 1 then
    return -1  -- 已预约过，防重
end
local stock = tonumber(redis.call('GET', KEYS[1]) or '-1')
if stock <= 0 then
    return 0   -- 名额已售罄
end
redis.call('DECR', KEYS[1])
redis.call('SADD', KEYS[2], ARGV[1])
return 1       -- 扣减成功
```
整个脚本里查重（SISMEMBER）、读库存（GET）、判断、扣库存（DECR）、记用户（SADD）5 个动作不可再分。并发 1 万个请求进来，Redis 主线程也是一个一个排队串行执行脚本，库存绝不会变成负数，同一用户绝不会重复占位！

**为什么不能直接用 MySQL 行锁扣名额（对比认知）**：
当然可以用 `UPDATE package_quota SET stock = stock - 1 WHERE id=1001 AND stock > 0`（利用 InnoDB 行级排他锁保证不超卖，条件 `stock > 0` 防止扣成负数），但在热点套餐秒杀瞬间，**几千个事务串行等待同一行记录的排他锁（Row Lock Queue）** 会导致：
- InnoDB 行锁等待队列激增、死锁检测开销、连接池（如 HikariCP）线程全部 BLOCKED 在等锁上，拖垮整个数据库连接池；
- 大量事务持有锁等待，引发锁超时（`Lock wait timeout exceeded`）。
Redis 内存操作单机轻松支撑 **5–10 万 QPS**，Lua 脚本在内存里跑完只需几微秒，无磁盘锁竞争。这就是把“名额计数器前置到 Redis，MySQL 负责最终持久化与兜底”的根本原因。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `docker-compose.yml:592-593` 注释明确点题：“Redis 一主两从 + 3 Sentinel（名额扣减 Lua 原子操作依赖）……极端降级走 DB 行锁（PRD 4.2）”。
- `deploy/redis/conf/redis.conf.template` 中：
  - `maxmemory-policy noeviction`（保护名额计数器不被 LRU 淘汰）；
  - `appendonly yes` + `appendfsync everysec`（尽量保留扣减后的最新计数）；
  - `rename-command FLUSHALL ""` / `rename-command FLUSHDB ""`（防止误执行清库命令把名额 key 全部清空造成超卖事故）；
  - `requirepass` 与 `masterauth`（所有访问必须认证）。
- 后端 Spring Boot 接入（`app` 环境变量 `809-810` 行）：使用 Sentinel 模式连 Redis，当 Redis 主库故障切换时 Lettuce 客户端自动重连新主库继续执行 Lua。极端情况 Redis 整体不可用，业务降级到 `UPDATE ... WHERE stock > 0` 的 MySQL 原子扣减 + DB 唯一索引防重复预约（用户 ID + 排期 ID 建唯一索引 `uk_user_schedule`，即使超卖判断漏了数据库层也会拦住重复预约）。

### 3. 常见误区、故障陷阱与排障要点

- **Lua 脚本报错不回滚**：如果脚本第 4 行 `DECR` 扣了库存，第 5 行 `SADD` 因为 key 类型不对（比如该 key 之前存的是 string）抛 WRONGTYPE 错误，整个脚本中止，**已经扣掉的库存不会自动还回来**！所以 Lua 脚本里的 `KEYS` 和类型必须严格预先规范好，把可能出错的操作尽量放在修改操作之前做预检查。
- **不要在 Lua 脚本里执行慢操作（大循环/大 key 遍历）**：因为脚本执行期间 Redis 全局阻塞（连 ping 都不会响应），一个跑了 500ms 的 Lua 循环会让所有业务线程超时。必须保证 Lua 脚本在微秒/毫秒级完成。

### 4. 知识扩展与进阶演进

- **Redis 7 的 Functions 替代 Script Load**：Redis 7.0 引入 `FUNCTION LOAD` 持久化函数库（ECMAScript/Lua），比传统 EVALSHA 脚本缓存更清晰，支持库级别版本管理。Spring Data Redis 6.x+ 已支持。
- **防刷与限流前置**：除了库存原子扣减，入口 Nginx 的 `limit_req`（见网关域）负责按 IP 限速，Lua 脚本里的用户 `SADD` 负责单用户限购，形成“网关限流 → 分布式应用锁防重 → Redis Lua 库存扣减 → MySQL 唯一索引最终兜底”的四层防超卖漏斗。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [`maxmemory-policy noeviction`：为什么库存 key 绝不能被 LRU 淘汰](#redis-noeviction)
- [Redis 名额与 MySQL 订单的最终一致性：异步落库、补偿回滚与降级切换](#redis-cache-consistency)
- [支撑高并发预约的 MySQL 内功：B+Tree 索引、MVCC、间隙锁与事务隔离级别](./10-security-compliance-business.md#mysql-index-transaction)
- [Nginx 限流（漏桶 `limit_req`）、限连（`limit_conn`）与真实 IP 透传链](./08-gateway-haproxy-nginx.md#nginx-ratelimit-headers)
- **反向延伸（其他知识域中被引用于此）**：
  - [Nginx 限流（漏桶 `limit_req`）、限连（`limit_conn`）与真实 IP 透传链](./08-gateway-haproxy-nginx.md#nginx-ratelimit-headers)
  - [美年体检业务全链路数据映射：一笔预约如何串起 MySQL、Redis、Proxy、Mongo 与 MinIO](./10-security-compliance-business.md#meinian-data-architecture)
  - [支撑高并发预约的 MySQL 内功：B+Tree 索引、MVCC、间隙锁与事务隔离级别](./10-security-compliance-business.md#mysql-index-transaction)

<a id="redis-cache-consistency"></a>

## Redis 名额与 MySQL 订单的最终一致性：异步落库、补偿回滚与降级切换

- **难度层级**：`扩展`　**标签**：`最终一致性`、`补偿机制`、`对账`、`缓存一致性`
- **本方案落地位置**：`docker-compose.yml:809-810, deploy/redis/conf/redis.conf.template`

**一句话定义**：Redis 扣名额成功但写 MySQL 订单失败时如何回补库存？主库宕机 Redis 丢了最后 1 秒 AOF 数据怎么办？用异步流水、补偿事务和定期对账收敛一致性。

### 1. 核心原理与机制详解

把库存放 Redis 后，引入了一个新的经典分布式难题：**内存态（Redis）与持久态（MySQL）之间的一致性问题**。因为两个存储系统之间无法共用一个单机 ACID 事务（除非引入昂贵的分布式事务 XA，高并发下吞吐骤降，不建议）。

**不一致场景一：Redis 扣减成功，MySQL 写订单失败**（如数据库连接抖动、SQL 执行超时、或用户下单后超时未支付需要释放名额）：
- **同步补偿（Saga 补偿事务 / TCC 的 Cancel 阶段）**：在 Spring 业务方法里用 `try { redis Lua 扣减; mysql 插入订单; } catch (Exception e) { redis Lua 回补(INCR 库存 + SREM 用户); }`。注意：回补的 Lua 脚本必须做**幂等保护**（比如记录一个 `compensated:{orderToken}` 标志位，只有扣减成功的同一笔流水才能回补一次，防止网络超时导致重试时回补两次把库存越加越多！）。
- **超时未支付订单自动释放**：下单时把订单号和名额绑定写入 Redis ZSet（按支付截止时间戳排序的延时队列），用定时任务扫描到期的未支付订单，执行取消 SQL 与 Lua 回补库存。或生产用 RocketMQ 延迟消息触发关单回补。

**不一致场景二：Redis 主库宕机，Sentinel 切到新主，旧主最后几百毫秒写入的数据丢失**
- 根因：Redis 主从复制是**异步**的（即使开了 AOF `everysec`，AOF 也是写在**主库本机磁盘**上的，旧主宕机后它本机磁盘上的最后 1 秒 AOF 在新主提升时还没通过主从复制传过去，切换后新主的主库内存里就没有最后 1 秒的几笔扣减！）。
- **业务层终极对账（Reconciliation）**：因为 MySQL 订单表是真实的交易凭证，绝不允许库存与订单总数永久偏离。设计一个**定时对账任务**（如每 1 分钟运行一次）：
  `Redis 应有剩余库存 = 套餐总配额 - MySQL 中有效订单数（状态 IN ('PAID', 'BOOKED', 'PENDING_PAY')）`
  用 Lua 脚本原子修正 Redis 中的库存 key（或直接以 DB 值覆盖校准库存，并将差额记录告警日志供人工复核）。有了对账兜底，即便 Redis 发生故障切换短暂丢失几笔计数，系统也能在分钟内自动收敛回精确状态！

**降级链路切换（Failover 到 MySQL）**：
当应用检测到 Redis 哨兵连续超时或执行 Lua 报错时（用熔断器 Resilience4j CircuitBreaker 统计 50% 失败率后自动熔断），临时把扣减流量切到 MySQL 行锁路径（`UPDATE ... WHERE stock > N AND stock > 0`），保证业务不断；待 Redis 集群恢复健康、且通过 MySQL 订单数重新同步库存到 Redis 后，再关闭熔断器切回 Redis 快速通道。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- 部署侧支撑：
  - 3 个 Sentinel（quorum=2）尽可能快地完成主库切换（`down-after-milliseconds mymaster 3000` + `failover-timeout 15000`，一般 5–15 秒内完成切换）。
  - `app` 配置 `SPRING_DATA_REDIS_SENTINEL_MASTER: mymaster` 与 3 个 Sentinel 地址（`docker-compose.yml:809-810`），Lettuce 客户端自动感知新主。
  - `redis.conf.template` 中 `appendonly yes` 与 `appendfsync everysec` 尽量减少单机重启时的数据丢失窗口。
  - `rename-command FLUSHALL ""` 防止灾难性清空（清空了库存 key 若按“缺省即 0”处理会导致停售，若按“缺省即最大配额”初始化逻辑处理更危险——会直接放出一整批超额库存造成超卖！**应用设计原则：Redis 库存 key 不存在时，绝不能默认用最大库存重建**，而应先查 MySQL 有效订单数计算剩余库存再原子加载！）。

### 3. 常见误区、故障陷阱与排障要点

- **缓存重建时的击穿（Cache Stampede）**：Redis 刚重启库存 key 还没加载时，几千个并发请求同时穿透去查 MySQL 计算库存，直接打垮 DB。解决：加载库存用分布式锁或 `SET NX`（只有一个请求获准去 DB 算初始值并写回 Redis，其他请求短暂自旋重试或直接返回排队中）。

### 4. 知识扩展与进阶演进

- **消息队列异步削峰 + 最终落库**：超大规模秒杀（如双 11）更极致的做法是 Redis Lua 扣名额成功后发一条 MQ 消息（RocketMQ/Kafka）立即给用户返回“排队中/锁座成功”，后端消费 MQ 慢慢写入 MySQL 生成正式订单。用户感知零延迟，DB 写入被削峰填谷。中小型医院体检预约量级通常直接“Redis 同步扣 + MySQL 同步插单 + 失败补偿”即可，不必过度引入 MQ 复杂度。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Redis 单线程模型、Lua 脚本原子性与体检名额防超卖（R-01）](#redis-lua-quota)
- [RDB 快照与 AOF 持久化：`appendfsync everysec` 与混合持久化机制](#redis-persistence-rdb-aof)
- [微信支付回调幂等、预约订单状态机与分布式幂等设计模式](./10-security-compliance-business.md#wechat-idempotency-distributed)
- [支撑高并发预约的 MySQL 内功：B+Tree 索引、MVCC、间隙锁与事务隔离级别](./10-security-compliance-business.md#mysql-index-transaction)
- **反向延伸（其他知识域中被引用于此）**：
  - [支撑高并发预约的 MySQL 内功：B+Tree 索引、MVCC、间隙锁与事务隔离级别](./10-security-compliance-business.md#mysql-index-transaction)
  - [微信支付回调幂等、预约订单状态机与分布式幂等设计模式](./10-security-compliance-business.md#wechat-idempotency-distributed)

<a id="redis-noeviction"></a>

## `maxmemory-policy noeviction`：为什么库存 key 绝不能被 LRU 淘汰

- **难度层级**：`基础`　**标签**：`noeviction`、`内存淘汰`、`库存保护`
- **本方案落地位置**：`deploy/redis/conf/redis.conf.template, docker-compose.yml:85, 107-111`

**一句话定义**：Redis 满内存默认常用策略是 LRU 淘汰旧 key（适合缓存业务）；对名额计数器而言，被悄悄淘汰等于库存 key 丢失，轻则业务异常重则引发超卖，必须 noeviction 拒绝写入并报警。

### 1. 核心原理与机制详解

当 Redis 内存使用量达到 `maxmemory` 上限时，如果还有新的写命令进来需要分配内存，Redis 的行为由 `maxmemory-policy` 决定。官方提供 8 种典型策略（7.x 扩展后更多）：

| 策略 | 行为描述 | 适用场景 | 用于库存名额的风险 |
| --- | --- | --- | --- |
| `noeviction` | **不淘汰任何 key**，直接让所有可能增加内存的写命令报错返回 `OOM command not allowed...` | **计数器、库存、分布式锁、核心持久状态** | 写入失败显式报错，业务能感知并降级，绝不静默丢数据 |
| `allkeys-lru` | 从全部 key 中淘汰“最近最少使用（Least Recently Used）”的 key | 纯缓存场景（查 DB 可重建） | **灾难**：冷门套餐的库存 key 很久没人查，被悄悄删掉！后续访问缓存未命中，若应用误初始化成全量库存就会超卖 |
| `volatile-lru` | 只在设置了过期时间（TTL）的 key 中按 LRU 淘汰 | 部分有 TTL 的缓存 | 若库存 key 恰好设了 TTL 就会淘汰；没设 TTL 的 key 不淘汰但也可能依然写满 OOM |
| `allkeys-random` / `volatile-random` | 随机挑 key 淘汰 | 不常用，近似缓存淘汰 | 同样不可控 |
| `volatile-ttl` | 淘汰 TTL 剩余时间最短的 key | 即将过期会话清理 | 不可控 |
| `allkeys-lfu` / `volatile-lfu`（Redis 4.0+） | 按**访问频率**（Least Frequently Used）淘汰，比 LRU 更能识别“虽然刚被扫过但不常用”的数据 | 热点明显的缓存 | 计数器虽频繁更新不会被立刻淘汰，但在冷门时段仍有风险 |

**核心工程原则**：**“缓存（Cache）”与“数据存储/状态机（Store）”必须严格区分淘汰策略**。
- 套餐详情缓存、字典表缓存：丢了能从 MySQL 查出来重新加载，可以随便 LRU 淘汰。
- 库存剩余名额、防重 Set、分布式锁标记：这是系统的**状态事实本身**，丢了就是丢状态！所以必须 `noeviction`。

**`noeviction` 下写满了会发生什么？业务会挂吗？**
- 当内存真的打满时，新用户预约写 Lua 会收到 Redis 返回的 OOM 错误 → 触发应用层的**降级机制**：降级走 MySQL 行锁扣库存，同时触发 Redis 内存告警。
- 因此 `noeviction` 不是“不用管内存了”，而是**“用显式报错+监控告警换取绝不静默丢失状态”**。要求运维必须给足内存余量并配好 `used_memory / maxmemory` 使用率告警（如超过 75% 提前预警扩容）。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/redis/conf/redis.conf.template` 倒数第 6 行：
  `maxmemory __REDIS_MAXMEMORY__`
  `maxmemory-policy noeviction`
  注释原文：“PRD R-01 名额计数器绝不能被 LRU 淘汰！禁用逐出，并给足容器内存余量防 OOM。”
- `docker-compose.yml:85` 通过环境变量 `REDIS_MAXMEMORY: ${REDIS_MAXMEMORY:-384mb}` 注入到 `start-redis.sh` 的 `sed` 替换，把 `__REDIS_MAXMEMORY__` 替换为 `384mb`。
- 业务 Redis 数据量评估：预约库存计数器（几千个套餐 × 日期 key，仅几 MB）+ 防重 Set + 分布式锁，几十 MB 顶天了。384MB 对纯库存计数来说极其宽裕，只有乱往里面塞超大对象（如把几 MB 的体检报告 PDF 或几十万行查询结果 JSON 塞进 Redis）才会打满——**所以规范应用侧严禁在 Redis 里存大对象**。

### 3. 常见误区、故障陷阱与排障要点

- **把 Redis 同时当缓存和库存库用在一个实例里，配了 `allkeys-lru`**：一旦缓存数据暴涨，库存 key 被无声淘汰，故障排查极难（日志里没有任何报错，库存就这么“丢”了）。
- **只设 `maxmemory` 不设容器 `memory limit`（或反过来 limit 比 maxmemory 小很多）**：见下一节点——容器 cgroup OOM Kill 会直接杀掉 Redis 进程（比 OOM 报错拒绝写惨烈得多，进程都死了连降级读写都不受控）。

### 4. 知识扩展与进阶演进

- **近似 LRU 的采样算法**：Redis 的 LRU 不是严格维护双向链表的精确 LRU（精确 LRU 每次访问都要移动链表节点并占额外内存），而是每次随机采样 `maxmemory-samples`（默认 5）个 key 放入淘汰池比较空闲时间，Redis 7 默认近似精度已很高。`redis.conf` 可通过 `maxmemory-samples 10` 提高精度（增加少量 CPU 开销）。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [容器内存上限 = `maxmemory` × 2 的底层原因：AOF 重写缓冲、fork COW 与 jemalloc](#redis-memory-aof-buf)
- [Redis 单线程模型、Lua 脚本原子性与体检名额防超卖（R-01）](#redis-lua-quota)
- [Redis 名额与 MySQL 订单的最终一致性：异步落库、补偿回滚与降级切换](#redis-cache-consistency)
- [资源限额、JVM 容器感知、日志轮转与 `$$` 转义安全基线](./01-docker-compose-engineering.md#container-limits-security)

<a id="redis-memory-aof-buf"></a>

## 容器内存上限 = `maxmemory` × 2 的底层原因：AOF 重写缓冲、fork COW 与 jemalloc

- **难度层级**：`进阶`　**标签**：`AOF重写缓冲`、`fork COW`、`OOM Killer`、`内存碎片`
- **本方案落地位置**：`docker-compose.yml:85, 107-111, deploy/redis/conf/redis.conf.template`

**一句话定义**：Redis 主进程执行 maxmemory 限制只算逻辑数据内存，不算 AOF 重写缓冲区与 fork 子进程写时复制（COW）内存页，因此容器 cgroup limit 必须留足 2 倍左右余量。

### 1. 核心原理与机制详解

运维经常困惑：“我明明设了 `maxmemory 4gb`，为什么容器在 `memory: 4G` 限制下还是被 OOM Kill 了？”
答案在于 **Redis 的 `maxmemory` 限制的只是“数据集本身”的内存（`used_memory` 中的 dataset 部分）**，而 Redis 进程实际向操作系统申请的内存（RSS）还包含下面几块“隐形内存大户”：

**1. AOF 重写缓冲区（AOF Rewrite Buffer）**
Redis 后台做 AOF 重写（`BGREWRITEAOF`）时，为了不阻塞主线程，会 `fork` 出一个子进程：
- 子进程在内存里遍历当前数据集生成全新的紧凑 AOF 文件（写入临时文件再原子 rename）。
- 在子进程写新 AOF 文件的**这几秒到几十秒期间**，主进程还在不断接收新的写命令（比如用户还在下单扣库存）！
- 这些新命令既要写入**旧 AOF**（保证重写期间旧文件不丢最新状态），又要放进 **AOF 重写缓冲区（aof_rewrite_buffer）**——等子进程写完新 AOF 后，主进程把缓冲区里积累的命令**追加拼接到新 AOF 文件尾部**，保证新旧数据无缝衔接！
- 如果 Redis 平时负载高、重写耗时 30 秒且每秒 5000 个写命令，这个重写缓冲区可能膨胀几百 MB 甚至上 GB——**这部分内存不计入 maxmemory 淘汰计算**！（Redis 对 AOF buffer 有 `maxmemory` 超限保护或 `aof-rewrite` 相关限制，但内核 RSS 占用依然真实发生）。

**2. `fork()` 写时复制（Copy-On-Write, COW）内存放大**
`fork` 出子进程瞬间共享父进程物理内存页，但随着主进程继续处理写请求，被修改过的内存页（页大小 4KB）会被复制一份给主进程用（COW 机制）。Linux 下若 `Transparent Huge Pages`（透明大页 THP，页大小 2MB）开启，每次修改 4KB 会连带复制整页 **2MB**！这就是为什么 Redis 官方文档强烈建议关闭 Linux THP（`echo never > /sys/kernel/mm/transparent_hugepage/enabled`）的原因——THP 会让 COW 内存开销放大数百倍，极端情况下 fork 期间父进程内存翻倍触发 OOM！
（注：Docker 容器内无法修改宿主机 THP 设置，必须在宿主机层面通过 grub 或 systemd tmpfiles 关闭；在 Docker Desktop 虚拟机里可在其 Linux VM 中调整。）

**3. jemalloc 内存碎片（`mem_fragmentation_ratio`）**
Redis 编译默认使用 `jemalloc` 分配器代替 glibc malloc。当大量 key 频繁创建和删除（如库存临时锁、短 TTL 防重 token），释放的小块内存不连续无法归还操作系统，导致已分配 RSS 大于数据逻辑大小——`used_memory_rss / used_memory` 比值（碎片率）健康值通常在 1.0–1.5 之间，超过 2.0 说明碎片严重。

因此 `容器 memory limit >= maxmemory × 2` 是一个经典经验安全公式：
- `maxmemory`：384MB（数据集上限，超了触发 noeviction 拒绝写）；
- 容器 limit：768MB（剩下的 384MB 专门留给 AOF 重写缓冲、客户端输入/输出缓冲区 client buffer 和 fork COW 页开销），确保**宁可触发可恢复的 noeviction，也绝不触发致命的进程 OOM 被杀**。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- 对照查看 `docker-compose.yml:85` 与 `107-111`：
  - `REDIS_MAXMEMORY: ${REDIS_MAXMEMORY:-384mb}`
  - `deploy.resources.limits.memory: 768M`（正好是 384mb × 2，注释写得很清楚）。
- `redis.conf.template` 同时配置了 `auto-aof-rewrite-min-size 64mb`（AOF 文件不到 64MB 不做重写）和 `auto-aof-rewrite-percentage 100`（AOF 文件比上次重写后体积增长 100%，即翻倍时才触发下一次重写）——避免小实例频繁重写产生内存抖动。
- Sentinel 容器内存限制只有 128M（`docker-compose.yml:144`）：因为 Sentinel 不存业务 KV 数据，只占几 MB 状态内存，128M 绰绰有余。

### 3. 常见误区、故障陷阱与排障要点

- 把容器 limit 设成与 `maxmemory` 相等（如 maxmemory=384mb, limit=384M），平时运行好好的，某天后台触发一次 AOF rewrite 或备份 fork（RDB bgsave）瞬间 OOM 挂掉主库，引发 Sentinel 切换——**很多 Redis“定时性重启”事故的根因都是 AOF 重写触发内存超限**！
- Redis 内存超限 OOM 被杀后，由于本方案 `restart: unless-stopped` 会自动拉起，若开启了 `dir /data` 持久化它会重放 AOF 恢复数据（需要几秒钟到几十秒，恢复期间 Sentinel 可能判它下线进一步加剧集群动荡）。

### 4. 知识扩展与进阶演进

- **主动内存碎片整理（Active Defragmentation）**：Redis 4.0+ 提供 `activedefrag yes` 配置（jemalloc 在后台主动把碎片内存页拷贝合并腾出连续空间归还 OS），可缓解碎片率过高，但需消耗 CPU 且对 jemalloc 版本有要求。日常最实用的防碎片手段是避免频繁写入大量不同大小的临时字符串并设置合理 TTL。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [RDB 快照与 AOF 持久化：`appendfsync everysec` 与混合持久化机制](#redis-persistence-rdb-aof)
- [`maxmemory-policy noeviction`：为什么库存 key 绝不能被 LRU 淘汰](#redis-noeviction)
- [资源限额、JVM 容器感知、日志轮转与 `$$` 转义安全基线](./01-docker-compose-engineering.md#container-limits-security)
- [Named Volumes、Bind Mounts 与 tmpfs 内存盘的取舍](./01-docker-compose-engineering.md#compose-volumes-tmpfs)
- **反向延伸（其他知识域中被引用于此）**：
  - [Named Volumes、Bind Mounts 与 tmpfs 内存盘的取舍](./01-docker-compose-engineering.md#compose-volumes-tmpfs)
  - [资源限额、JVM 容器感知、日志轮转与 `$$` 转义安全基线](./01-docker-compose-engineering.md#container-limits-security)

<a id="redis-persistence-rdb-aof"></a>

## RDB 快照与 AOF 持久化：`appendfsync everysec` 与混合持久化机制

- **难度层级**：`基础`　**标签**：`RDB`、`AOF`、`everysec`、`混合持久化`
- **本方案落地位置**：`deploy/redis/conf/redis.conf.template`

**一句话定义**：RDB 是紧凑二进制全量快照适合灾备恢复，AOF 记录写命令日志可精细控制刷盘频率；everysec 每秒刷盘最多丢 1 秒数据，7.x 默认混合持久化让恢复更快。

### 1. 核心原理与机制详解

内存数据库的悖论：数据在内存里最快，但断电即失忆。Redis 提供两种互补的持久化机制：

**1. RDB（Redis Database，快照快照 Snapshotting）**
- 本质：在某一时间点把内存中整个数据集**压缩二进制序列化**成单个文件（`dump.rdb`）。
- 触发方式：`save 900 1` 等规则触发 `bgsave`（后台 fork 子进程写 RDB）、手动 `SAVE`（同步阻塞主线程，生产禁用！）或主从全量同步时自动生成。
- 优点：文件紧凑、体积小、**恢复速度极快**（直接把二进制数据加载回内存重建字典，无需逐条执行命令）；灾备拷贝到异地归档非常友好。
- 缺点：**数据丢失窗口大**——两次快照间隔（比如 5 分钟）内宕机，这 5 分钟内所有写操作全丢。对每分每秒都在扣库存的体检预约来说，只靠 RDB 会丢失几分钟订单对应的库存扣减记录。

**2. AOF（Append Only File，追加命令日志）**
- 本质：把所有**非只读且会修改内存的写命令**（如 `DECR`、`SADD`、`SET`）以 Redis 协议文本格式**追加**记录到 `appendonly.aof` 文件中。
- 关键参数 **`appendfsync`**（刷盘策略——数据从内核 Page Cache 真正落盘到物理磁盘的时间点）：
  - `always`：每执行一个写命令就 `fsync` 一次磁盘。最安全（宕机最多丢正在执行这一条命令），但性能最低（每次写都要等磁盘 IO 几毫秒，QPS 掉到几千）。一般无需追求。
  - **`everysec`**：**每秒一次 `fsync`**。由一个后台 bio 线程每秒把最近一秒积累在 AOF 缓冲区的数据刷入磁盘。性能与安全的最佳平衡——即便机器突然断电，**最多丢失最近 1 秒内的写操作**（而且这些丢失的数据在 Redis 和 MySQL 对账兜底体系内可以找回）。这也是本方案的选型。
  - `no`：完全不主动 `fsync`，由操作系统内核自己决定什么时候刷（Linux 默认约 30 秒），最快但可能丢几十秒数据，不推荐生产。
- AOF 重写（Rewrite）压缩：AOF 是追加式的，对同一个计数器连续 `DECR` 1000 次会记 1000 行，其实结果只相当于一次 `DECR 1000`。AOF 重写用后台子进程读取当前内存数据，生成**最少条命令的新 AOF 文件**替换旧文件，防止 AOF 无限膨胀拖慢重启恢复速度。

**3. 混合持久化（AOF Use RDB Preamble，Redis 4.0+ 引入，5.0/7.0 默认开启）**
- 传统 AOF 重启恢复是逐行执行文本命令，几十万行要跑几秒到几十秒。
- 开启混合持久化（配置项 `aof-use-rdb-preamble yes`，7.x 默认 yes）后，AOF 重写生成的新文件**前半段是 RDB 二进制快照头（快速全量恢复），后半段拼接重写期间新发生的增量 AOF 命令**。重启加载时 Redis 先像读 RDB 一样秒速载入底座数据，再把尾巴上的增量命令跑一遍即可，兼顾了 AOF 不丢数据和 RDB 快速恢复！

**加载优先级**：同时存在 AOF 和 RDB 文件时，只要 `appendonly yes` 开启，Redis 启动**优先加载 AOF 文件**（因为 AOF 数据通常比 RDB 更新更全）。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/redis/conf/redis.conf.template`：
  ```
  dir /data
  appendonly yes
  appendfsync everysec
  auto-aof-rewrite-percentage 100
  auto-aof-rewrite-min-size 64mb
  ```
- 数据落盘目录 `/data` 挂载了 Named Volume（`redis-1-data:/data` 等），确保容器删除重建后 `/data` 里的 AOF/RDB 文件还在，重启可直接恢复库存状态；配置文件渲染在 tmpfs `/tmp/redis.conf` 与数据文件分离。
- 注意 3 个 Redis 节点都有 `appendonly yes`（从库也开 AOF）：如果从库晋升为 Master（Sentinel 切换）后，它能依靠自己的 AOF 独立恢复持久化而不完全依赖新主。

### 3. 常见误区、故障陷阱与排障要点

- **不要依赖 AOF 单独解决主备切换丢数据**：前面在 `redis-cache-consistency` 已强调，AOF 是**本机磁盘持久化**，主库突然死机时最后 1 秒的 AOF 记录还没来得及通过主从复制发给从库，从库提升为新主时同样缺这 1 秒数据——**持久化（Persistence）防的是“单机断电重启失忆”，复制（Replication）防的是“单机彻底报废”，两者解决的是不同维度的问题，缺一不可**！
- 生产不要把 Redis 放在没有任何冗余的单块云盘且无备份策略环境里：AOF 文件本身也可能损坏（如机器掉电时磁盘写入半截命令），Redis 提供 `redis-check-aof --fix` 修复工具截断最后不完整的一行。

### 4. 知识扩展与进阶演进

- **AOF 文件目录结构（Redis 7 变化）**：Redis 7.0 引入 **Multi-Part AOF（多部分 AOF）**，不再只有一个大文件，而是把重写后的基底文件（base AOF）和正在写入的增量文件（incr AOF）以及清单文件（manifest）放在 `appenddirname`（默认 `appendonlydir`）文件夹下，便于原子替换和主从复制传输。运维在 `/data` 目录里看到的不再是孤零零的 `appendonly.aof`，而是一个 `appendonlydir/` 目录，做冷备份时要整个目录一起拷。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [容器内存上限 = `maxmemory` × 2 的底层原因：AOF 重写缓冲、fork COW 与 jemalloc](#redis-memory-aof-buf)
- [Redis 主从复制：全量同步与 PSYNC 部分重同步、复制积压缓冲区](#redis-replication-psync)
- [Redis 名额与 MySQL 订单的最终一致性：异步落库、补偿回滚与降级切换](#redis-cache-consistency)
- [Named Volumes、Bind Mounts 与 tmpfs 内存盘的取舍](./01-docker-compose-engineering.md#compose-volumes-tmpfs)

<a id="redis-replication-psync"></a>

## Redis 主从复制：全量同步与 PSYNC 部分重同步、复制积压缓冲区

- **难度层级**：`进阶`　**标签**：`PSYNC`、`复制积压缓冲区`、`全量同步`、`主从复制`
- **本方案落地位置**：`deploy/redis/conf/redis.conf.template, deploy/redis/scripts/start-redis.sh:698-714`

**一句话定义**：主从复制分首次全量同步（fork RDB 传输 + 缓冲区增量回放）与断线重连后的部分重同步（根据 repl_offset 从 backlog 补发缺失命令），backlog 太小会频繁触发全量同步风暴。

### 1. 核心原理与机制详解

Redis 一主两从（`redis-1` 主，`redis-2/3` 从）的数据同步分两个阶段：

**1. 连接建立与角色配置**：从节点配置 `replicaof <master_ip> 6379`（启动脚本在运行期通过 `--replicaof` 命令行参数传入，优先级高于配置文件），并向主库发送 `PSYNC` 命令。因为连主库需要密码认证，模板里同时配置了 `requirepass`（本机访问密码）和 `masterauth`（作为从库去连主库时用的密码）——两者密码相同，确保主从互认。

**2. 全量同步（Full Resynchronization）与 `PSYNC`**：
首次连接时，从库向主库发 `PSYNC <master_runid> <repl_offset>`。由于是第一次，它不知道主库 runid，发送 `PSYNC ? -1`。
- 主库收到后回复 `+FULLRESYNC <runid> <offset>`，然后执行 `bgsave` fork 子进程生成 RDB 快照；
- 在生成 RDB 和通过网络传输 RDB 给从库的过程中，主库新接收的写命令会缓存在**复制缓冲区（Replication Buffer）**里；
- 从库接收完 RDB 清空本地旧数据并载入，再向主库索取缓冲区的增量写命令回放，追平进度后进入持续增量复制状态（主库实时把后续写命令流式发给所有从库）。

**3. 部分重同步（Partial Resynchronization）与复制积压缓冲区（Replication Backlog）**
- 场景：从库因网络闪断 10 秒而断开了与主库的连接，随后又恢复了。这 10 秒里主库写了 5000 个命令，难道要重新拷贝几十 GB 的 RDB 全量同步一次吗？不用！
- 主库在内存里维护一个**定长环形队列缓冲区：`repl_backlog`（复制积压缓冲区，默认大小约 1MB）**。主库每执行一个写命令，除了发给从库，也把它按全局偏移量 `offset` 写进这个环形缓冲区。
- 从库每收到主库一个字节的命令流，就更新自己的 `repl_offset` 并定时向主库汇报 `REPLCONF ACK <offset>`（主库据此还能知道每个从库同步到了哪个位置）。
- 从库重连时发送 `PSYNC <上次主库runid> <自己当前的repl_offset>`。主库检查：
  a) runid 是否与自己一致（若主库重启过 runid 变了，只能全量同步！）；
  b) 从库请求的 offset 对应的命令**还在不在 `repl_backlog` 环形缓冲区里**（如果被更新的大量写命令覆盖挤出去了，返回 `+FULLRESYNC` 只能全量同步；如果还在，直接回复 `+CONTINUE`，只把 backlog 里 offset 之后的缺失命令补发给从库——几秒闪断瞬间恢复）！

**`repl_backlog_size` 调优**：默认 1MB 对于写流量不大的业务够用；但高并发秒杀写峰值高时，10 秒闪断产生的写流量若超过 1MB 就会触发昂贵的全量同步。生产可配置 `repl-backlog-size 64mb`（内存充足时）降低全量同步概率。另外 `repl-diskless-sync`（无盘复制：RDB 不落地磁盘直接通过 socket 流式发给从库，减少磁盘 IO）在磁盘慢的云主机上也值得了解。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `redis.conf.template` 配了 `requirepass __REDIS_PASSWORD__` 和 `masterauth __REDIS_PASSWORD__`，保证主库有密码时从库 `replicaof` 能认证通过。若漏配 `masterauth`，从库日志会刷 `Error 1054/NOAUTH: Authentication required` 且一直卡在连接主库失败状态！
- 从库重挂关系不在配置文件里写死 `--replicaof`，而是在启动脚本 `start-redis.sh` 里**先向 Sentinel 询问当前主库地址再动态传入**——因为运行期一旦发生 Sentinel 切换，主库已不是最初的 `redis-1`，若静态写死 `replicaof redis-1` 重启后又会指错（详见 `redis-startup-topology-check`）。

### 3. 常见误区、故障陷阱与排障要点

- **读写一致性误解**：从库默认只读（`replica-read-only yes`），但主从复制是异步的，在主库写入后立刻读从库仍可能读到旧值。Redis 提供 `WAIT numreplicas timeout` 命令（阻塞当前客户端直到本次写入被至少 N 个从库确认收到，类似 MySQL 半同步）——如果名额扣减要求极高的不丢数保障，可在关键扣减后调用 `WAIT 1 100`（最多等 100ms 让至少 1 个从库收到日志，显著降低主库宕机丢库存概率！），不过 `WAIT` 会降低并发吞吐，需权衡。

### 4. 知识扩展与进阶演进

- **Redis 6/7 复制流保序与 backlog 共享改进**：Redis 7.0 优化了从库连接断开重连时共享 backlog 引用计数，减少多副本同时重连造成的内存复制压力。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [启动脚本拓扑自纠正：防旧主重启变“独立新主”或“自我复制”](#redis-startup-topology-check)
- [RDB 快照与 AOF 持久化：`appendfsync everysec` 与混合持久化机制](#redis-persistence-rdb-aof)
- [Sentinel 故障转移全流程：Leader 选举、选新主算法与从库重指向](#redis-sentinel-failover-flow)

<a id="redis-sentinel-sdown-odown"></a>

## Sentinel 哨兵监控：主观下线 SDOWN、客观下线 ODOWN 与 `quorum=2` 的真正含义

- **难度层级**：`进阶`　**标签**：`Sentinel`、`SDOWN/ODOWN`、`quorum`、`防误判`
- **本方案落地位置**：`deploy/redis/conf/sentinel.conf.template, docker-compose.yml:134-139`

**一句话定义**：单个 Sentinel 认为主库无响应是主观下线（SDOWN）；超过 quorum 个 Sentinel 都报告主库不可达才达成客观下线（ODOWN），触发故障转移授权条件之一。

### 1. 核心原理与机制详解

Sentinel 是 Redis 官方的高可用守护进程（特殊模式的 Redis 服务器，用 `redis-sentinel` 启动）。它不负责存数据，只负责 **监控（Monitor）→ 通知（Notification）→ 自动故障转移（Automatic Failover）→ 配置提供（Configuration Provider）** 四件事。

**Sentinel 如何监控主库**：每个 Sentinel 每秒向主库发送 `PING`（或心跳探测），并向其他 Sentinel（通过主库的 Pub/Sub 发布订阅频道 `__sentinel__:hello` 互相发现对方！）交换自己观察到的主库状态。

**1. 主观下线（SDOWN, Subjectively Down）**
- 如果 Sentinel-A 向 `redis-1`（主库）连续发送心跳，超过 **`down-after-milliseconds mymaster 3000`**（本方案配置 3000 毫秒 = 3 秒）都没收到有效回复（或者收到 `-LOADING`、`-MASTERDOWN` 等错误，或连接超时），Sentinel-A 单方面认为主库“可能挂了”。
- 标记为 `SDOWN` **不会触发故障转移**——因为如果只是 Sentinel-A 自己的网络卡了（比如它和主库之间的网线断了，而主库和其他 2 个 Sentinel 通信完全正常），贸然切换就会导致主库没死却强行换主（脑裂隐患）。
- 对应配置：`sentinel down-after-milliseconds mymaster 3000`。这个值越小，故障发现越快，但对网络抖动越敏感。3000ms（3 秒）对局域网/云内网是灵敏且稳妥的折中。

**2. 客观下线（ODOWN, Objectively Down）**
- Sentinel-A 发现主库 SDOWN 后，会向其他 Sentinel 发送 `SENTINEL is-master-down-by-addr <ip> <port> <current_epoch> *` 询问它们怎么看。
- 如果**在指定时间窗口内，认为主库已下线的 Sentinel 数量（包括自己）达到了配置中的 `quorum` 值（本方案 `sentinel monitor mymaster redis-1 6379 2` 里的最后一个数字 `2`）**，主库状态就升级为 `ODOWN`（客观下线）。
- **注意区分 `quorum` 和“故障转移实际执行授权票数”的区别（很多人搞混）**：
  - `quorum` 参数（这里是 2）只是用来判定 **ODOWN**（即“有足够多的同伴同意主库挂了”）。
  - 而 **真正执行故障转移（选一个 Sentinel 出来当老大操刀切主）** 时，这个被选出的 Leader Sentinel 必须获得 **超过半数（majority，3 个 Sentinel 里即至少 2 个）的 Sentinel 投票授权**（这就是 Raft 风格的 Leader 选举授权）。
  - 在本方案 `3 个 Sentinel + quorum=2` 的组合下，两者数值恰好都是 2，所以只要 2 个 Sentinel 达成 ODOWN，其中 1 个发起选举基本就能拿到另外 2 票中的 1 票（2 票）成为 Leader 并执行故障转移。
- **推论**：如果因为网络分区或进程崩溃，导致 3 个 Sentinel 里只有 1 个活着，它自己能达到 SDOWN 但凑不够 `quorum=2`（也凑不够多数派 2 票），因此**绝不会触发故障转移**（拒绝盲切，保护 CP 性质）。同理，如果 Sentinel 只部署了 1 个，quorum 设 1，一旦这个 Sentinel 误判网络抖动，就会直接脑裂——所以生产 Sentinel 必须奇数至少 3 个，quorum 至少设为 `floor(N/2)+1` 或经典推荐 `floor(N/2)` 保证多数派。

**3. 网络隔离时的“旧主保护”（Sentinel 也会隔离旧主）**
Sentinel 把新主选出来后，会尝试把旧主降级为从库指向新主；如果旧主其实没死只是网络分区，当它网络恢复后收到 Sentinel 发送的 `REPLICAOF` 配置重写，会自动变成新主的从库，避免双主并行。同时可配置 `min-replicas-to-write 1`（主库至少连上 1 个从库才接受写，超过 `min-replicas-max-lag` 秒没心跳就拒绝写），让被隔离的旧主在失去从库后自动停写，进一步缩短脑裂双写窗口。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/redis/conf/sentinel.conf.template`：
  ```
  port 26379
  dir /data
  sentinel resolve-hostnames yes
  sentinel announce-hostnames yes
  sentinel monitor mymaster redis-1 6379 2
  sentinel auth-pass mymaster __REDIS_PASSWORD__
  sentinel down-after-milliseconds mymaster 3000
  sentinel failover-timeout mymaster 15000
  sentinel parallel-syncs mymaster 1
  ```
  - `sentinel monitor mymaster redis-1 6379 2`：组名固定为 `mymaster`（`app` 的 `SPRING_DATA_REDIS_SENTINEL_MASTER` 必须与此名字一致！叫别的名字应用启动报 `Cannot get master address for 'mymaster'`），初始监控目标 `redis-1:6379`，`quorum=2`。
  - `sentinel auth-pass mymaster`：告诉 Sentinel 去主库执行 `INFO` / `PING` 探测时用什么密码（Sentinel 连主库用的是 Redis 密码，连从库/其他 Sentinel 在 26379 没配 `requirepass` 时不用密码——本方案 Sentinel 26379 端口没开密码，只在 `data-net` 内网开放，故 Sentinel 自己的 healthcheck `redis-cli -p 26379 ping` 无需密码即可通过，见 `docker-compose.yml:135`）。
  - `ZOO` 或 Redis 容器日志：Sentinel 端口 26379 健康检查无密码与本方案配置一致，是自洽的。

### 3. 常见误区、故障陷阱与排障要点

- **把 Sentinel 的 26379 端口直接暴露到公网且没设密码**：黑客可以连接 Sentinel 执行 `SENTINEL remove` 或伪造主库下发恶意配置（历史上著名的 Redis 主从复制 RCE 攻击——利用未授权访问的主从同步加载恶意 so 模块！）。本方案 `data-net` 为 `internal: true` 且未给任何 Redis/Sentinel 映射宿主机端口，彻底隔绝公网。
- 配置中 `sentinel monitor` 的初始 IP/主机名写错且没有可达从库：Sentinel 无法从该节点自动发现 `INFO replication` 里的从库列表，故障转移范围会残缺。本方案初始写 `redis-1`（命名服务解析），保证初始拓扑可发现。

### 4. 知识扩展与进阶演进

- **`min-replicas-to-write` 的取舍**：加上 `min-replicas-to-write 1` 后，若 2 个从库同时重启维护，主库会拒绝写（宁可拒绝服务也不冒脑裂风险）。本方案当前默认 `min-replicas-to-write` 为 0（不限制），依赖应用侧 MySQL 对账兜底 Redis 数据丢失窗口，可用性更高。安全等级要求更高的金融级库存可开启设为 1。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Sentinel 故障转移全流程：Leader 选举、选新主算法与从库重指向](#redis-sentinel-failover-flow)
- [CAP 定理与 BASE 理论：在 MGR、Sentinel、MongoDB 副本集中的真实映射](./04-ha-controller-design.md#cap-theorem-ha)
- [启动脚本拓扑自纠正：防旧主重启变“独立新主”或“自我复制”](#redis-startup-topology-check)
- [Bridge 网络分段、`internal: true` 隔离与静态子网规划](./01-docker-compose-engineering.md#compose-networks)
- **反向延伸（其他知识域中被引用于此）**：
  - [CAP 定理与 BASE 理论：在 MGR、Sentinel、MongoDB 副本集中的真实映射](./04-ha-controller-design.md#cap-theorem-ha)

<a id="redis-sentinel-failover-flow"></a>

## Sentinel 故障转移全流程：Leader 选举、选新主算法与从库重指向

- **难度层级**：`进阶`　**标签**：`故障转移流程`、`Leader选举`、`replica-priority`、`parallel-syncs`
- **本方案落地位置**：`deploy/redis/conf/sentinel.conf.template, docker-compose.yml:809-810`

**一句话定义**：ODOWN 后 Sentinel 们先选出一位 Leader 操刀，再按 replica-priority、复制 offset、runid 顺序挑选最优从库升为新主，其余从库改挂新主，客户端自动发现。

### 1. 核心原理与机制详解

一旦主库被判定为 ODOWN（客观下线），故障转移（Failover）的完整剧本如下：

**第一步：选出执行故障转移的 Leader Sentinel（分布式协调权选举）**
- 达成 ODOWN 时，每个观察到 ODOWN 的 Sentinel 都可能想成为“操盘手”。它们通过 Raft 风格的投票机制竞争：
  - 每个 Sentinel 在当前纪元（`epoch`）内只会投出**一票**（先到先得原则，不支持过期纪元的投票）；
  - 收到请求的 Sentinel 投票给发起者，并在回复里带上自己投的 `leader_runid` 和 `epoch`；
  - 统计收到超过半数（N/2 + 1）选票的 Sentinel 成为 Leader。
- 为什么必须选 Leader 而不是所有 Sentinel 一起改？如果 3 个 Sentinel 同时各自挑一个不同的从库去升主，会造成集群混乱、多轮来回切换。**Leader 单点决策、其他 Sentinel 只负责投票和监督，是分布式选主避免混乱的核心思想。**

**第二步：Leader 挑选“最有资格的新主从库”**
Leader 遍历主库当前已知的从库列表（通过 `INFO` 命令周期性获取），按以下规则**逐级过滤和排序**：
1. **剔除不健康从库**：过滤掉当前标记为 SDOWN/ODOWN 的从库、或最近与主库断开连接超过 `down-after-milliseconds * 10`（这里是 3s × 10 = 30 秒）的从库（断开太久的从库数据太旧，不配当新主）。
2. **比较 `replica-priority`（旧名 `slave-priority`，默认 100）**：数字越小优先级越高！若某从库配了 `replica-priority 0` 表示“**永不当主**”（比如专门用来异地灾备的节点）。同优先级进入下一步。
3. **比较数据新旧：复制偏移量 `repl_offset`**：**复制偏移量（`slave_repl_offset`）越大的从库数据越新**（它从旧主收到的写命令最多），优先选 offset 最大的！这直接最小化了故障切换丢失的数据量。
4. **终极平局打破：Server RunID 字典序**：如果 priority 和 offset 都一样，选 `runid` 字典序最小的一个，保证所有算法确定性一致。

**第三步：执行切换动作**
1. 对选中的从库（比如 `redis-2`）发送 `REPLICAOF NO ONE`（停止当从库，晋升为新 Master，原数据保留）；
2. 等待它生效，并向其他剩余存活的从库（`redis-3`，以及之后恢复的旧主 `redis-1`）发送 `REPLICAOF <新主IP> 6379` 让它们改挂新主；
   - **`parallel-syncs mymaster 1`**（本方案设为 1）的含义：允许**同时**有多少个从库并行执行“断开旧主 → 同步新主”的重同步操作。设为 `1` 意味着**一个从库一个从库轮流切换同步**（串行迁移），避免所有从库同时断开重连新主导致新主瞬间承受多个全量同步 fork 压力、以及切主瞬间所有读从库同时不可用！`parallel-syncs 1` 是保护新主内存与 CPU 的温柔配置。
3. 更新自己维护的 `mymaster` 拓扑信息并写入磁盘配置文件，通过 Pub/Sub 通知所有订阅的客户端（Spring Lettuce Sentinel 模式会订阅 Sentinel 的频道）主库地址已变更。

**`failover-timeout mymaster 15000`（15 秒）的作用**：
它是故障转移整个流程的**超时上限与失败冷却时间**：如果一次故障转移开始后 15 秒内没能完成（例如新主始终无法提升或从库同步卡死），Leader 会中止本次尝试，在 2 倍 `failover-timeout`（30 秒）冷却期内不重复发起同组大规模故障转移（防止陷入无限切换死循环），直到超期后重试。注意：如果整个故障转移在超时内已经完成，epoch 已递增，再次故障转移需重新计票。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- 参数落地：`sentinel.conf.template` 中 `sentinel failover-timeout mymaster 15000`、`sentinel parallel-syncs mymaster 1`、`down-after-milliseconds 3000`。
- 客户端配合（`docker-compose.yml:809-810`）：
  `SPRING_DATA_REDIS_SENTINEL_MASTER: mymaster`
  `SPRING_DATA_REDIS_SENTINEL_NODES: sentinel-1:26379,sentinel-2:26379,sentinel-3:26379`
  Spring Data Redis（Lettuce 驱动）不会把 Redis 连接固定死在 `redis-1` 上，而是定期向 3 个 Sentinel 中的可用者查询 `SENTINEL get-master-addr-by-name mymaster`，拿到当前主库地址再建连。当 Sentinel 通知切换时，Lettuce 的 `RedisClient` 拓扑刷新线程池会自动断开旧主连接池、向新主发起新连接（若旧连接池还有 `read-only` 路由配置也会更新 replica 列表）。

### 3. 常见误区、故障陷阱与排障要点

- 应用使用 Jedis/Lettuce 单节点连接串（如 `SPRING_DATA_REDIS_HOST=redis-1`）却期望 Sentinel 切换后应用自动跟着换——**绝对不可能**！不告诉客户端 Sentinel 地址而只写死单个 Redis 节点地址，主库一切换应用就死连旧主。本方案正确使用了 `SPRING_DATA_REDIS_SENTINEL_*` 三参数族。
- 给不同 Redis 组复用同一个 `mymaster` 名字：如果同一套 Sentinel 监控多组业务 Redis，必须给每组起唯一的 master 名（如 `mymaster-quota`、`mymaster-cache`），本方案只有一套主从所以统一叫 `mymaster`。

### 4. 知识扩展与进阶演进

- **读写分离与读从库负载均衡在 Sentinel 模式下**：Lettuce 支持 `ReadFrom.REPLICA`（或 `MASTER_PREFERRED`），配置后可以让查询读 Redis 从库分流，但名额库存查询通常直接读主（或强一致逻辑放 Lua 脚本里默认在主节点执行——Redis 主从复制中，**带随机性/非确定性命令如 `TIME`、`RAND` 等在副本回放需要特殊处理**，在 Lua 里查当前库存扣减默认都在主节点执行保证一致）。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Sentinel 哨兵监控：主观下线 SDOWN、客观下线 ODOWN 与 `quorum=2` 的真正含义](#redis-sentinel-sdown-odown)
- [Sentinel 配置文件持久化改写机制与客户端自动发现原理](#redis-sentinel-persist-client)
- [启动脚本拓扑自纠正：防旧主重启变“独立新主”或“自我复制”](#redis-startup-topology-check)
- [Redis 主从复制：全量同步与 PSYNC 部分重同步、复制积压缓冲区](#redis-replication-psync)

<a id="redis-sentinel-persist-client"></a>

## Sentinel 配置文件持久化改写机制与客户端自动发现原理

- **难度层级**：`进阶`　**标签**：`Sentinel持久化`、`配置自写`、`Lettuce`、`Volume挂载`
- **本方案落地位置**：`deploy/redis/scripts/start-redis.sh:675-690, docker-compose.yml:627-646`

**一句话定义**：Sentinel 会把自己生成的唯一 myid、最新纪元 epoch、当前主从拓扑自动写回它启动时读取的 .conf 配置文件，因此该文件必须位于可写持久卷而非只读挂载或 tmpfs。

### 1. 核心原理与机制详解

这是一个只要踩过一次就会铭记终身的细节：**Redis Sentinel 在运行过程中，会定期把内部状态重写（rewrite）到启动时传入的那个 `.conf` 配置文件里！**

Sentinel 往配置文件里写了什么？
- `sentinel myid <40位十六进制唯一ID>`：每个 Sentinel 实例的身份身份证（选举投票时凭 myid 认票）。如果 Sentinel 重启后 `myid` 丢了变成新 ID，它在旧主/其他 Sentinel 眼里就成了另一个陌生实例，历史投票记录和已知 peer 列表重置；
- `sentinel config-epoch` 与 `sentinel leader-epoch`：故障转移的纪元计数器（保证新纪元的选举严格晚于旧纪元，避免旧 Leader 复辟发号施令）；
- `sentinel monitor mymaster <当前真实主库IP> 6379 2`：**注意它会把你配置文件里的初始主库地址改掉！** 初始模板写的是 `redis-1`，切主后它会重写成 `redis-2`；
- 自动发现的从库条目 `sentinel known-replica mymaster ...` 和同伴 Sentinel 条目 `sentinel known-sentinel mymaster ...`。

**由这条机制推导出三个铁律**：
1. **配置文件绝不能放只读 Bind Mount（`:ro`）**：如果直接把 `sentinel.conf` 以 `:ro` 挂载到 `/etc/redis/sentinel.conf` 并 `redis-sentinel /etc/redis/sentinel.conf`，Sentinel 启动后尝试回写配置会报 `Error rewriting config file` 错误日志（严重版本甚至拒绝完成故障转移状态持久化，重启后丢失切主记忆，以为主库还是老主）。
2. **配置文件绝不能只放在易失的 tmpfs `/tmp` 里**：重启容器后 tmpfs 清空，Sentinel 又变回初始模板里的 `mymaster redis-1`，会把集群拓扑带回混乱状态。
3. **标准解法（本方案使用）**：把模板放在只读位置（`/opt/redis/conf/sentinel.conf.template`），启动脚本把密码替换后复制到 **Named Volume `/data/sentinel.conf`** 并 `chown redis:redis` + `chmod 0600`，然后启动 `redis-sentinel /data/sentinel.conf`。这样 `/data` 是持久卷且归属 `redis` 用户可写，Sentinel 随便怎么重写状态都没问题！
   - *细节补充*：如果宿主机模板里 `sentinel.conf.template` 里的密码占位符改了（轮换密码），而 `/data/sentinel.conf` 已存在——`start-redis.sh` 每次启动都会重新用模板覆盖 `/data/sentinel.conf`（见第 684 行），所以重启时新密码生效，运行期间的状态则由 Sentinel 自己在内存里持续维护并写回，设计自洽。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `start-redis.sh:675-690` Sentinel 分支精读：
  ```sh
  mkdir -p /data
  sed -e "s|__REDIS_PASSWORD__|${PASS}|g" /opt/redis/conf/sentinel.conf.template > /tmp/sentinel.conf
  chown redis:redis /tmp/sentinel.conf
  chmod 0600 /tmp/sentinel.conf
  ...
  cp /tmp/sentinel.conf /data/sentinel.conf
  chown redis:redis /data/sentinel.conf
  chmod 0600 /data/sentinel.conf
  exec su-exec redis redis-sentinel /data/sentinel.conf
  ```
- 对应 Compose（`docker-compose.yml:627-646`）：`sentinel-1` 挂载了 `sentinel-1-data:/data`（持久化卷）和只读模板。唯一的小瑕疵是前面提到的子服务 volumes 里多写了一个 `/opt/redis/sentinel.conf.template`（不带 `/conf`）路径的挂载，属于冗余但无害（anchor 里的 `/opt/redis/conf/sentinel.conf.template` 依然挂载生效），正好用来理解 Compose volumes 合并语义。

### 3. 常见误区、故障陷阱与排障要点

- 有人图省事把 `sentinel.conf` 直接 bind mount 单文件到 `/data/sentinel.conf:ro`：不仅权限只读导致 Sentinel 无法写状态，而且 Sentinel 写配置内部实现是**“写临时文件再 rename 覆盖原文件”**——在 Linux 上，单文件 bind mount 的 inode 被锁定，rename 覆盖会报 `Device or resource busy (EBUSY)`！这也是 Redis/MySQL 配置文件以单文件 bind mount 时某些热修改命令（`CONFIG REWRITE`）会报错的共同原因！
  - 扩展知识：`CONFIG REWRITE` 在 Redis 单文件 bind mount 下报 `ERR Rewriting config file: Device or resource busy` 是生产面试和实操极高频的一个坑！原因就是原子替换文件用的 `rename()` 不能替换一个挂载点（mount point）文件。

### 4. 知识扩展与进阶演进

- **客户端服务发现的演进（从 Sentinel 到 Redis Cluster）**：当数据量大到单台 Redis 内存（几十 GB）放不下、或写 QPS 超过单机 10 万时，需要 **Redis Cluster（去中心化分片集群）**：16384 个哈希槽（Hash Slot）分片到不同主节点，客户端直接通过 `MOVED` / `ASK` 重定向错误码感知槽位迁移。体检名额库存数据量很小，追求强一致原子扣减用 **Sentinel 一主两从 + 按 key 前缀逻辑隔离** 远比 Cluster 简单可靠（Lua 脚本里访问多个 key 在 Cluster 模式下必须落在同一个哈希槽 slot，需用 `{quota:1001}` hashtag 强制同槽，而在单机/主从模式无此限制）。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [YAML 锚点/合并键与 Compose 多段配置合并语义](./01-docker-compose-engineering.md#compose-yaml-merge)
- [Named Volumes、Bind Mounts 与 tmpfs 内存盘的取舍](./01-docker-compose-engineering.md#compose-volumes-tmpfs)
- [Entrypoint、PID 1 信号处理、`exec` 与非 root 降权](./01-docker-compose-engineering.md#container-entrypoint)
- [Sentinel 故障转移全流程：Leader 选举、选新主算法与从库重指向](#redis-sentinel-failover-flow)
- **反向延伸（其他知识域中被引用于此）**：
  - [Spring Boot 3 `configtree` 密钥注入与属性宽松绑定优先级](./01-docker-compose-engineering.md#configtree-spring)

<a id="redis-startup-topology-check"></a>

## 启动脚本拓扑自纠正：防旧主重启变“独立新主”或“自我复制”

- **难度层级**：`实战`　**标签**：`拓扑自纠正`、`防自复制`、`Sentinel查询`、`非root启动`
- **本方案落地位置**：`deploy/redis/scripts/start-redis.sh:660-714`

**一句话定义**：Redis 节点重启时不能假设自己一定是主库；启动脚本先轮询 3 个 Sentinel 查当前真实主库 IP，与自己的 hostname/IP 比对后再决定是否带 --replicaof 启动。

### 1. 核心原理与机制详解

**没有自纠正机制时的灾难剧本**：
假设 `redis-1` 是最初的主库，集群跑得好好的。某天 `redis-1` 宕机，Sentinel 把 `redis-2` 提升为新主库，`redis-3` 跟着 `redis-2`。
过了一天，宿主机重启把 `redis-1` 容器也拉起来了：
- `redis-1` 的内存里（以及本地配置）**还以为自己是 master**，不带 `replicaof` 参数裸启动成了一个独立的主库！
- 此时内网里出现了 **两个 master**（旧主 `redis-1` 和当前真主 `redis-2`）——如果应用里还有长连接没断开连在旧主 `redis-1` 上，写进去的数据就永远丢失了（写入了一个未来会被 Sentinel 强制降级并全量清空数据覆盖的“孤岛 master”）！
- 即便没有客户端连它，Sentinel 要把它重新拉回集群也需要下一轮探测下发 `replicaof`，存在窗口期。

**反过来，另一个坑——“自我复制”（Self-Replication）**：
如果脚本写死 `redis-server ... --replicaof $MASTER_ADDR 6379`，而 Sentinel 汇报的当前 master 地址恰好是 `redis-1` 自己（它就是当前真主，正常重启回来还是主），那么它会启动一个 `replicaof 自己IP` 的实例！Redis 会尝试连接自己去同步自己，陷入无限全量同步 RDB 的循环错误，主库直接瘫痪！

**`start-redis.sh` 的标准防错算法（逐行精读）**：
1. 从环境变量取 `SELF_NAME="${REDIS_NODE_NAME:-}"`（如 `redis-1`）和 `SELF_IP="$(hostname -i ...)"`（取容器自己的真实 IP，如 `172.31.3.31`）。
   - **为什么两个都要取？** 因为配置里写了 `sentinel resolve-hostnames yes` 和 `sentinel announce-hostnames yes`，Sentinel 的 `get-master-addr-by-name` 返回的第一行 IP/主机名取决于它内部存储用的是主机名还是解析后的 IP！如果只跟 `SELF_NAME`（`redis-1`）比较，而 Sentinel 返回的是 `172.31.3.31`（字符串不相等！），脚本就会误以为 master 是别人，给自己加上 `--replicaof 172.31.3.31`——而这个 IP 正是**自己的 IP**，结果还是自我复制！所以必须同时与 `SELF_IP` 比对。
2. 最多重试 15 次（每次间隔 1 秒，总共最多等 15 秒）遍历 `sentinel-1`、`sentinel-2`、`sentinel-3` 三个 Sentinel，执行：
   `redis-cli -h $s -p 26379 --raw sentinel get-master-addr-by-name mymaster`
   注意 `--raw` 参数：让 redis-cli 直接输出纯字符串（如 `172.31.3.31`）而不带引号和转义符，`head -n 1` 取返回两行（IP、端口）的第一行 IP。任意一个 Sentinel 能给出非空结果就 `break` 停止查询——**不把所有鸡蛋放在单个 Sentinel 篮子里**（单个 Sentinel 可能恰好重启或网络不通）。
3. 判断分支：
   - 若 `MASTER_ADDR` 非空 **且** 不等于 `SELF_NAME` **且** 不等于 `SELF_IP`：说明当前另有其人是主库，则带上 `--replicaof "${MASTER_ADDR}" 6379` 以**从库身份**启动！
   - 若 `MASTER_ADDR` 为空（所有 Sentinel 都还没起来）或者 `MASTER_ADDR` 就是自己：**不带 `--replicaof` 以独立 master 候选者启动**，随后 Sentinel 启动完成后会根据集群真实状态把多余的旧主纠正为从库（Sentinel 有最终裁决权，即使启动瞬间状态未定，最终也会被 Sentinel 收敛到唯一主库拓扑）。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- 实现位置：`deploy/redis/scripts/start-redis.sh:698-714`。
- 权限降权细节：`run_as_redis` 函数（667-673 行）先 `chown -R redis:redis /data`（确保 AOF 持久化目录归 redis 用户所有，否则以 root 创建过的 AOF 文件在降权后写不进去！），并给 `/tmp/redis.conf` `chmod 0600` 保护明文密码（脚本 696 行在 `sed` 生成 `/tmp/redis.conf` 后立刻执行 `chmod 0600`），最后用 `exec su-exec redis redis-server ...` 以非特权用户运行主进程。

### 3. 常见误区、故障陷阱与排障要点

- **首次冷启动时序问题**：全新环境第一次 `docker compose up -d` 时，3 个 Sentinel 与 3 个 Redis 几乎同时启动。此时 Sentinel 还没选出/确认主库，或 Sentinel 配置了监控 `redis-1`，`redis-1` 启动时若查询 Sentinel 得到 `redis-1`（即它自己）则以 master 启动，而 `redis-2/3` 查到 `redis-1` 则以 `replicaof` 启动——完美匹配预期拓扑。
- 如果 3 个 Sentinel 全挂，只剩 3 个 Redis 重启，大家各自根据最后持久化的配置或 Sentinel 记忆重启后等待 Sentinel 恢复，属于正常降级容错，不会扩大事故。

### 4. 知识扩展与进阶演进

- **通用模式抽象**：这种“**节点启动前先询问外部协调者（Sentinel）当前 Leader 是谁，据此决定自己以何种角色启动**”的模式在分布式中间件中非常通用——Kafka Broker 注册到 KRaft controller、Elasticsearch 节点发现 master、MongoDB 副本集成员启动后的角色确定，都是这个思想的体现：**节点自身不做自我加冕（Self-Coronation），权威角色由外部共识赋予**。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Sentinel 哨兵监控：主观下线 SDOWN、客观下线 ODOWN 与 `quorum=2` 的真正含义](#redis-sentinel-sdown-odown)
- [Docker 内嵌 DNS `127.0.0.11` 与数据库主机名解析链](./01-docker-compose-engineering.md#compose-dns-resolver)
- [Entrypoint、PID 1 信号处理、`exec` 与非 root 降权](./01-docker-compose-engineering.md#container-entrypoint)
- [Redis 主从复制：全量同步与 PSYNC 部分重同步、复制积压缓冲区](#redis-replication-psync)

---

## 域间导航

- 上一域：[D4 · 高可用控制回路、故障转移与 CAP 理论](./04-ha-controller-design.md)
- 下一域：[D6 · MongoDB 副本集与体检报告文档模型](./06-mongodb-replicaset.md)
- 返回：[知识网总索引 README](/knowledge/)
