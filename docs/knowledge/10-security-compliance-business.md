# D10 · 纵深安全、容灾备份、多机演进与业务全链路

> 返回总索引：[美年大健康 Docker Compose 知识网总览](/knowledge/) ｜ 交互式知识网与结构图门户：直接用浏览器打开 <a href="/knowledge-portal/index.html" target="_blank" rel="noopener" class="vp-raw">`index.html`</a>（完全离线可用）
>
> **本域关键词**：纵深防御、密钥轮换、RPO/RTO、多机容灾、幂等状态机、MVCC

## 本域导读

把零散技术点串成医疗业务闭环。包括纵深防御与密钥全生命周期、脚本 SQL 标识符防注入、高可用≠备份与 RPO/RTO 容灾演练、K1 单机到多物理机/Keepalived VIP/K8s Operator 演进、美年体检全链路数据映射、InnoDB 索引 MVCC 锁与微信支付幂等状态机。

## 本域知识结构图（Mermaid Mindmap）

```mermaid
mindmap
  root((纵深安全、容灾备份、多机演进与业务全链路))
    纵深防御（Defense in Depth）：从网络、进程、账号到日志的多层安全体系
    密钥全生命周期管理：安全熵源生成、Git 隔离、热轮换与 Vault/KMS 演进
    运维脚本中的 SQL 注入防护：`sql_ident` 标识符转义 vs `sql_str` 字符串转义
    高可用 ≠ 备份：RPO/RTO 指标体系、PITR 时间点恢复与容灾演练
    从单机 28 容器（K1 风险）到多物理机生产集群：故障域、VIP 与 K8s 演进
    美年体检业务全链路数据映射：一笔预约如何串起 MySQL、Redis、Proxy、Mongo 与 MinIO
    支撑高并发预约的 MySQL 内功：B+Tree 索引、MVCC、间隙锁与事务隔离级别
    微信支付回调幂等、预约订单状态机与分布式幂等设计模式
```

## 本域知识节点目录

- [`实战` · 纵深防御（Defense in Depth）：从网络、进程、账号到日志的多层安全体系](#security-defense-depth) —— 安全不能赌某一层固若金汤，而是假设任何一层都可能被突破，后续每一层仍能拦住攻击者或控制爆炸半径：网络分区 + 内网绑定 + 非 root 运行 + 最小权限账号 + 私有桶加密。
- [`进阶` · 密钥全生命周期管理：安全熵源生成、Git 隔离、热轮换与 Vault/KMS 演进](#security-secret-lifecycle) —— 密钥生命周期包含生成、分发、使用、轮换、吊销五个阶段。本方案用高熵随机生成、.gitignore 物理隔离和 Docker tmpfs 分发解决前三个阶段，热轮换与定期换密是进阶重点。
- [`实战` · 运维脚本中的 SQL 注入防护：`sql_ident` 标识符转义 vs `sql_str` 字符串转义](#security-sql-injection-ident) —— 在自研 Python 高可用脚本里拼接 SQL 时，普通占位符 `%s` 无法用于库名、列名、规则名等标识符（Identifier），必须用 sql_ident 转义反引号，值用 sql_str 转义单引号。
- [`实战` · 高可用 ≠ 备份：RPO/RTO 指标体系、PITR 时间点恢复与容灾演练](#disaster-recovery-backup) —— MGR、Sentinel、副本集只防硬件故障与自动切换，防不了误删表、勒索病毒或逻辑数据损坏（删错的数据会瞬间同步到所有副本）。必须有独立备份与定期恢复演练。
- [`实战` · 从单机 28 容器（K1 风险）到多物理机生产集群：故障域、VIP 与 K8s 演进](#multi-host-production) —— 单机 28 容器只是进程级冗余，宿主机断电全站归零。生产必须把 MGR、Proxy、ZK、Redis 分散到多台物理机并配置反亲和，入口用 Keepalived VIP 或云 SLB。
- [`实战` · 美年体检业务全链路数据映射：一笔预约如何串起 MySQL、Redis、Proxy、Mongo 与 MinIO](#meinian-data-architecture) —— 把前面 70 多个技术点放回业务主线：从查套餐、扣名额、微信支付、到店读身份证、科室检查存 Mongo，到总检 PDF 存 MinIO、WebSocket/IM 推送解读，看清每个组件为何存在。
- [`扩展` · 支撑高并发预约的 MySQL 内功：B+Tree 索引、MVCC、间隙锁与事务隔离级别](#mysql-index-transaction) —— 虽然本层主题是高可用部署，但应用能否顺畅跑在 MGR 上取决于底层索引与事务设计：聚簇索引、覆盖索引减少回表、MVCC 实现读写不互斥、唯一索引兜底防重。
- [`扩展` · 微信支付回调幂等、预约订单状态机与分布式幂等设计模式](#wechat-idempotency-distributed) —— 支付平台网络重试导致回调多次到达是常态而非异常。用数据库唯一键+状态机条件更新保证幂等，用本地消息表解决跨服务最终一致性，避免重复发券或重复扣库存。

---

<a id="security-defense-depth"></a>

## 纵深防御（Defense in Depth）：从网络、进程、账号到日志的多层安全体系

- **难度层级**：`实战`　**标签**：`纵深防御`、`最小权限`、`非root`、`安全基线`
- **本方案落地位置**：`docker-compose.yml:32-34, 520-521, 1039-1080, deploy/tools/mgr_bootstrap.py:293-301`

**一句话定义**：安全不能赌某一层固若金汤，而是假设任何一层都可能被突破，后续每一层仍能拦住攻击者或控制爆炸半径：网络分区 + 内网绑定 + 非 root 运行 + 最小权限账号 + 私有桶加密。

### 1. 核心原理与机制详解

**纵深防御（Defense in Depth）** 源自军事要塞层层设防的思想：不把安全寄托在单一防火墙或一个强密码上。在体检系统这种处理高敏感医疗数据的环境里，即使攻击者突破了第一层（例如拿到了 Nginx 某个未公开漏洞的 Webshell，或者通过一个 SQL 注入进入了后端代码），后面还有四道防线让他寸步难行。

把本方案的安全配置按五层堡垒梳理出来：

**第一层：网络边界收敛（暴露面最小化）**
- 三张自定义网段（`edge-net`/`app-net`/`data-net`）：`data-net` 标记 `internal: true` 无外网路由，外部公网连数据网段网关都摸不到。
- `ports` 端口映射默认全部绑定 `127.0.0.1`（`BIND_IP:-127.0.0.1`）：MySQL/Proxy 调试端口、MinIO 控制台、Prometheus、Grafana 映射到宿主机时只监听本机回环网卡——公网扫描器扫服务器公网 IP 的 3307/9000/9090/3000 全部端口关闭！只有 Nginx HTTPS 443 面向外部（未设 BIND_IP 时默认 0.0.0.0）。
- MySQL、MongoDB、Redis、ZooKeeper **完全不映射端口到宿主机**，只允许容器网络内部访问。运维远程要查数据库怎么办？用 `docker exec` 进容器查，或 SSH 隧道登录宿主机后连 `127.0.0.1`——绝不为图省事开公网 3306。

**第二层：容器运行权限隔离（防容器逃逸后提权）**
- `security_opt: [no-new-privileges:true]`：设置 Linux `PR_SET_NO_NEW_PRIVS` 位，禁止进程通过 setuid 二进制（如 `sudo`、`su`）或文件 capabilities 提升权限。即使黑客在容器里找到脏牛类提权脚本，也无法利用 setuid 提权。
- 非 root 运行主进程：Python 工具镜像 Dockerfile 直接 `USER 10001:10001`；Redis/Sentinel wrapper 用 `su-exec redis`；Mongo 交给官方 entrypoint 用 `gosu mongodb` 降权。
- 只读挂载宿主配置模板（`:ro`）+ tmpfs 渲染敏感配置：防止容器内进程篡改宿主机配置文件，明文配置写在易失内存盘里。
- （进阶可再加 `read_only: true` 根文件系统只读 + 只给必要目录 tmpfs 挂载，能彻底阻止黑客往容器里下载写木马可执行文件——但对 Java 临时编译、MySQL 临时表目录需要精确放开 tmpfs，本方案未强制全开以免影响稳定性，企业高敏环境可灰度开启。）

**第三层：应用与数据库账号最小权限（纵向分层凭证）**
本方案为**不同角色分配不同账号**，绝不共用一个 `root` 打天下：
| 组件 | 账号角色 | 拥有的权限 | 故意不给的权限 |
| --- | --- | --- | --- |
| MySQL | `mnd_app`（业务） | 仅业务库 `mnd-health.*` 的 CRUD/DDL/Trigger | `SUPER`（改全局参数）、`*.*` 跨库读写、`FILE`（读服务器文件） |
| MySQL | `repl`（复制） | 仅 `REPLICATION SLAVE`（拉取 binlog 和指定恢复通道） | 不能执行 DML 改业务表 |
| MySQL | `mnd_exporter`（监控） | 仅 `PROCESS`, `REPLICATION CLIENT`, `SELECT` 且 `MAX_USER_CONNECTIONS 3` | 任何写权限，且最多 3 个连接防监控打爆库 |
| Proxy | `proxy_admin` vs `mnd_app` | `proxy_admin` (`admin: true`) 管规则变更；业务用 `admin: false` 只能跑普通 SQL | 应用凭证泄露不能篡改路由规则 |
| MongoDB | `mnd_app`（业务） | 仅 `mnd_health` 库 `readWrite` | `admin` 库权限、其他业务库权限 |
| MinIO | `mnd-app`（业务） | 仅指定 2 个桶的读写与版本读取，无删除权限 | 没有 `DeleteObject`、没有 Root 管理权、无法建桶删桶 |

**第四层：敏感数据防泄露与审计友好**
- `global.yaml` `sql-show: false`：关闭 Proxy 打印所有明文 SQL 和参数到日志（一条 SQL 参数里可能有身份证号、手机号！）。
- 慢日志 `long_query_time = 1` 只记录超 1 秒的慢查询（控制体量且关注性能瓶颈），`log_error_verbosity = 2` 适中详细度。
- TLS 自签证书全站 HTTPS，Redis `rename-command FLUSHALL ""` 封死清空命令，Mongo 开启 `--auth` + `--keyFile`。

**第五层：供应链与密钥源头干净**
- `.gitignore` 忽略 `.env` 和 `secrets/`，只提交 `.env.example` 空模板；
- `init-secrets.sh` 用 `openssl rand` 密码学安全随机数生成密钥（而不是拿 `123456` 或项目名称做密码）。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- 典型组合参考：`docker-compose.yml:32-34` 的 `no-new-privileges` 在大部分核心服务显式引用或设置；`BIND_IP` 控制端口回环绑定；`mysql_bootstrap.py:293-298` 的业务账号细粒度 `GRANT`。
- 高可用控制器的密码使用：`ha-controller` 同时挂载了 `mysql_root_password`、`mysql_repl_password`、`proxy_admin_password` 三个 secret——因为它要用 root 去 MGR 改复制源（`CHANGE REPLICATION SOURCE TO` 需要 `REPLICATION_SLAVE_ADMIN` 权限，普通用户没权限，所以控制器用了 root），用 `proxy_admin` 发 DistSQL。这属于控制面高权限组件，因此它的容器限制在 `data-net` 和 `app-net` 内，没有对外端口暴露（仅 `/metrics` 在内网抓）。

### 3. 常见误区、故障陷阱与排障要点

- 控制面账号的进一步收敛：`ha-controller` 用 root 是为了方便执行 `CHANGE REPLICATION SOURCE`，但在严谨企业生产环境可专门建一个 `ha_admin` 账号只授予 `REPLICATION_SLAVE_ADMIN, SUPER`（仅用于管理复制通道）而非全权 root，进一步缩小高权限凭证暴露面。
- `APP` 里的微信商户号、AppID、腾讯云 IM SDKAppID（822-824 行）目前放的是占位符 `change-me`——上线前务必通过安全的配置管理替换真实值，微信支付 API v3 私钥（商户私钥 apiclient_key.pem）绝不能打进代码仓库，也应走 secret 文件挂载方式传入容器。

### 4. 知识扩展与进阶演进

- **运行时威胁检测（Runtime Security）**：生产级 K8s/容器安全会加 **Falco**（CNCF 开源运行时安全工具）——基于内核 eBPF/syscall 监控，一旦发现容器内进程尝试读取 `/etc/shadow`、执行 `nc` 反弹 shell、修改 `/run/secrets` 或异常打开公网连接，立即报警或阻断。纵深防御在主机层还需要主机 EDR 配合。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Docker Secrets 挂载机制、`_FILE` 约定与官方 Entrypoint `file_env`](./01-docker-compose-engineering.md#docker-secrets)
- [密钥全生命周期管理：安全熵源生成、Git 隔离、热轮换与 Vault/KMS 演进](#security-secret-lifecycle)
- [Bridge 网络分段、`internal: true` 隔离与静态子网规划](./01-docker-compose-engineering.md#compose-networks)
- [桶版本控制、软删除保护与 IAM Policy ARN 资源层级规则](./07-minio-ec-storage.md#minio-versioning-iam)
- **反向延伸（其他知识域中被引用于此）**：
  - [Bridge 网络分段、`internal: true` 隔离与静态子网规划](./01-docker-compose-engineering.md#compose-networks)
  - [Entrypoint、PID 1 信号处理、`exec` 与非 root 降权](./01-docker-compose-engineering.md#container-entrypoint)
  - [资源限额、JVM 容器感知、日志轮转与 `$$` 转义安全基线](./01-docker-compose-engineering.md#container-limits-security)
  - [私有桶（Private Bucket）与预签名 URL（Presigned URL）安全下载链路](./07-minio-ec-storage.md#minio-private-presigned)
  - [桶版本控制、软删除保护与 IAM Policy ARN 资源层级规则](./07-minio-ec-storage.md#minio-versioning-iam)
  - [MinIO 镜像供应链风险、社区版 Console 变更与 `mc` 容器无 Shell 的多阶段构建解法](./07-minio-ec-storage.md#minio-image-supply-chain)
  - [TLS/HTTPS 配置、证书链、HTTP/2 新指令与 HTTP 强制跳转](./08-gateway-haproxy-nginx.md#nginx-https-hsts)
  - [mysqld-exporter 直连后端实例、监控账号限连与启动 flag 兼容避坑](./09-observability-sre.md#mysqld-exporter)

<a id="security-secret-lifecycle"></a>

## 密钥全生命周期管理：安全熵源生成、Git 隔离、热轮换与 Vault/KMS 演进

- **难度层级**：`进阶`　**标签**：`密钥轮换`、`密码学熵`、`openssl`、`Vault/KMS`
- **本方案落地位置**：`deploy/scripts/init-secrets.sh, .gitignore, deploy/README.md`

**一句话定义**：密钥生命周期包含生成、分发、使用、轮换、吊销五个阶段。本方案用高熵随机生成、.gitignore 物理隔离和 Docker tmpfs 分发解决前三个阶段，热轮换与定期换密是进阶重点。

### 1. 核心原理与机制详解

**1. 密码生成阶段：要“密码学熵”而不是“看起来复杂”**
- 人工想的密码 `Mnd@2026!` 熵值极低（字典加日期组合，GPU 每秒可爆破数十亿次）。
- `deploy/scripts/init-secrets.sh` 用 `openssl rand -hex 24`：从操作系统内核 CSPRNG（密码学安全伪随机数生成器 `/dev/urandom`）取 24 字节（192 位）真随机字节，编码成 48 位十六进制字符串——搜索空间为 `16^48 = 2^192`，现有全世界超算算到宇宙毁灭也穷举不完。
- 脚本是**幂等生成**：先检查目标文件是否存在，已存在就不覆盖（防止重跑脚本把数据库正在用的旧密码文件改掉了，导致 MySQL 里存的密码 hash 和文件新密码对不上而全员连不上库！这点极其重要——初始化脚本可以重复执行但不会破坏现有凭证）。如需全新生成，得手动删掉 `secrets/` 下对应文件再跑。

**2. 分发与使用阶段**（前面已深讲）：宿主机 `./secrets/`（权限建议 `chmod 700 secrets`，`chmod 600 secrets/*`，Linux 服务器上确保只有 root 能读文件内容）→ Compose 挂载到容器 `/run/secrets`（tmpfs 文件系统）→ 容器内进程读文件后渲染到 tmpfs 配置 0600 或 Spring configtree 内存加载。全程密码不进镜像层、不进环境变量、不进 Git。

**3. 轮换阶段（Rotation）：最难的一环——怎么换密码不中断业务？**
不能简单粗暴地“改 secret 文件然后重启所有容器”——如果先改了 `secrets/mysql_root_password` 文件再去重启 MySQL，MySQL **root 密码存在数据目录 `/var/lib/mysql/mysql/user.MAD` 表数据里，重启不会因为你改了环境变量或 secret 文件就自动修改数据库里已有的密码**（`MYSQL_ROOT_PASSWORD` 只在首次初始化空 datadir 时生效一次！）！结果是重启后密码文件变成了新密码，数据库里还是旧密码，所有脚本拿新密码连旧库全部报 Access denied 1045！——这是无数新手运维换密踩的惊天大坑！

**正确的零停机密码轮换姿势（以 MySQL 业务账号 `mnd_app` 为例）**：
MySQL 8.0 原生支持 **双密码（Dual Passwords / `ALTER USER ... RETAIN CURRENT PASSWORD`）**！这是 8.0 专门为了解决“不中断业务平滑换密码”而设计的特性：
1. 生成新密码 `new_pass` 保存到临时文件；
2. 在 MGR 主库执行：
   `ALTER USER 'mnd_app'@'%' IDENTIFIED BY 'new_pass' RETAIN CURRENT PASSWORD;`
   —— 此时 `mnd_app` **同时拥有新旧两个密码**，用旧密码连接的已有池连接和新密码建立新连接都能认证通过！
3. 把新密码写入 `./secrets/mysql_app_password` 文件，然后滚动重建/重启 Proxy（或让 Proxy 重新加载存储单元配置刷新池密码）和应用 `app` 容器。此时应用用新密码新建连接；
4. 确认旧密码连接全部断开（查 `information_schema.processlist` 或监控连接池无旧连接）后，执行：
   `ALTER USER 'mnd_app'@'%' DISCARD OLD PASSWORD;` —— 废弃旧密码，完成平滑轮换！
（若不用双密码特性，折中做法是：先在库中执行 `ALTER USER` 改新密码 → 立即更新 secret 文件 → 立即 `docker compose up -d --force-recreate` 重启 `sharding-proxy` 和 `app`——会有几十秒连接闪断，只能在半夜维护窗口做。而 Redis 密码轮换需同步更新所有 `requirepass`/`masterauth`/`sentinel auth-pass` 并重启客户端，Mongo 改密码 `changeUserPassword` 是即时的且支持双凭证回退较短窗口。）

**4. 吊销与审计**：怀疑密钥泄露时立即轮换对应凭证并吊销旧凭证，审计 `secrets/` 文件访问记录。

**5. 企业级演进（从本地文件 Secret 到 Vault/KMS）**：
本地 `./secrets` 目录文件方案的局限：换密码需要人工脚本编排、权限审计靠 OS 文件权限、多台物理机之间同步 secret 文件要靠 `scp`（低效且易漏）。生产引入 **HashiCorp Vault / 云厂商 KMS（密钥管理服务）**：
- 动态短期凭证（Dynamic Secrets）：Vault 直接连 MySQL，按每个应用实例临时生成一个数据库账号（如 `v-token-app-...`），有效期只有 **15 分钟到 1 小时**，到期自动失效销毁！就算黑客偷到了一个数据库密码，半小时后它就作废了——这叫“让密码变得短命（Short-lived Credentials）”，把静态密码轮换难题彻底消灭在根上！
- Vault Agent 在容器里作为 sidecar 或 init 进程，自动从 Vault 拉取密码写入 tmpfs 文件并在快过期时自动重新拉取，配合 Spring Cloud Vault 或文件重载实现业务不重启自动换密。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/scripts/init-secrets.sh` 生成 12 个 secret 文件 + TLS 证书 + `.env`（若不存在才拷贝 `.env.example`）。
- `.gitignore`（85 字节左右）忽略 `secrets/` 和 `.env`，`.gitattributes` 保证脚本换行符为 LF。
- `deploy/README.md` 专门写有“密钥轮换”章节指导运维正确修改（强调改库内密码与改 secret 文件必须同步）。

### 3. 常见误区、故障陷阱与排障要点

- 以为改 `.env` 或 secret 文件然后 `docker compose restart` 就会改数据库密码（上面已详述，`restart` 和 `up` 重建都不会重置已初始化数据库密码！）。
- 把生产 `.env` 或 `secrets` 打包发微信/邮件给同事排查问题——秘钥一旦离开加密受控渠道即视为泄露，必须立即轮换。

### 4. 知识扩展与进阶演进

- **K8s External Secrets Operator + Sealed Secrets**：在纯 K8s 环境，普通 K8s Secret 默认是 base64 编码存在 etcd 里（base64 不是加密！etcd 未加密落盘时任何有读权限的人都能解出来），企业会用 **Sealed Secrets（非对称加密，只有集群私钥能解开，密文可以安全提交到 Git）** 或 **External Secrets Operator（对接云 KMS/Vault 动态拉取写入 K8s Secret）** 实现 GitOps 与安全的兼顾。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Docker Secrets 挂载机制、`_FILE` 约定与官方 Entrypoint `file_env`](./01-docker-compose-engineering.md#docker-secrets)
- [纵深防御（Defense in Depth）：从网络、进程、账号到日志的多层安全体系](#security-defense-depth)
- [桶版本控制、软删除保护与 IAM Policy ARN 资源层级规则](./07-minio-ec-storage.md#minio-versioning-iam)
- [Spring Boot 3 `configtree` 密钥注入与属性宽松绑定优先级](./01-docker-compose-engineering.md#configtree-spring)
- **反向延伸（其他知识域中被引用于此）**：
  - [Docker Secrets 挂载机制、`_FILE` 约定与官方 Entrypoint `file_env`](./01-docker-compose-engineering.md#docker-secrets)
  - [Spring Boot 3 `configtree` 密钥注入与属性宽松绑定优先级](./01-docker-compose-engineering.md#configtree-spring)
  - [桶版本控制、软删除保护与 IAM Policy ARN 资源层级规则](./07-minio-ec-storage.md#minio-versioning-iam)

<a id="security-sql-injection-ident"></a>

## 运维脚本中的 SQL 注入防护：`sql_ident` 标识符转义 vs `sql_str` 字符串转义

- **难度层级**：`实战`　**标签**：`SQL注入`、`标识符转义`、`sql_str`、`DCL拼接`
- **本方案落地位置**：`deploy/tools/mysql_common.py:17-23, deploy/tools/mgr_bootstrap.py:283-289`

**一句话定义**：在自研 Python 高可用脚本里拼接 SQL 时，普通占位符 `%s` 无法用于库名、列名、规则名等标识符（Identifier），必须用 sql_ident 转义反引号，值用 sql_str 转义单引号。

### 1. 核心原理与机制详解

大家学过 Web 开发都知道“防 SQL 注入用预编译占位符 `?` 或 `%s`，不要 f-string 拼 SQL”。但在运维自动化脚本和高可用中间件开发里，会遇到一个特殊困境：**预编译参数占位符（`?` 或 `%s`）在 MySQL 里只能替代“字面值（Value）”，不能替代“标识符（Identifier）”！**

什么是指标识符？——表名、数据库名、列名、索引名、用户名中的账号部分、SQL 关键字参数（如复制源主机 `SOURCE_HOST=...` 在有些实现里走的是特殊内部参数接口）。
为什么不能 `WHERE ? = ?` 或 `CREATE DATABASE IF NOT EXISTS ?`？
因为参数化查询在数据库服务端 Parse 阶段之后（绑定参数时）才填入值——服务端收到 SQL 模板时语法树必须先确定“表结构、字段位置、库名”才能编译执行计划，如果库名本身是个占位符，语法分析器根本无法编译！

于是自研脚本在拼装动态库名/规则名时不得不做字符串拼接，为了防止恶意构造的字符串（比如环境变量被污染、传入的库名里包含反引号字符（U+0060）闭合标识符，然后执行 `DROP DATABASE`）注入 SQL，本方案 `mysql_common.py` 写了两个专精工具函数（第 17-23 行）：

1. **`sql_ident(value)` —— 用于包裹标识符（库名/表名）**：
   ```python
   def sql_ident(value: str) -> str:
       return "`" + value.replace("`", "``") + "`"
   ```
   原理：MySQL 中用反引号（Backtick，字符编码 U+0060）把标识符包起来；如果要表示标识符内部本身包含一个反引号字符，官方转义规则是**把单个反引号写成连续两个反引号**（双写转义）！
   用反引号把整个库名包起来后，不管库名里有什么空格、横杠 `-`（比如本方案库名 **`mnd-health` 中间有个减号！** 如果不加反引号直接写 `CREATE DATABASE IF NOT EXISTS mnd-health`，MySQL 会把它解析成 `mnd` 减去 `health` 的算术表达式而报语法错误！），用反引号包裹后就是合法标识符！
   就算恶意传入“库名 + 反引号 + 分号 + `DROP DATABASE mysql` + 注释符”的攻击字符串，其中的反引号会被替换成连续两个反引号，依然被包在标识符内部当作普通字符，**无法闭合反引号逃逸到外部语句**，注入失败！

2. **`sql_str(value)` —— 用于包裹字符串字面量（密码、主机名、用户名）**：
   ```python
   def sql_str(value: str) -> str:
       return "'" + value.replace("\\", "\\\\").replace("'", "\\'") + "'"
   ```
   先转义反斜杠（`\` 替换为 `\\`），再把单引号替换为 `\'`，外面包上 `'...'`。**顺序必须是先转义反斜杠、再转义单引号**（即代码里先执行反斜杠 `.replace`，再执行单引号替换）。为什么不能反过来？如果先把单引号 `'` 变成 `\'`，然后再执行把 `\` 变成 `\\` 的替换，就会把刚补进去的那个转义反斜杠也翻倍成 `\\`——最终在 SQL 字符串里出现双反斜杠紧跟单引号的情况，反斜杠被双反斜杠自身消耗掉，后面的单引号不再被转义而直接闭合字符串，造成注入漏洞！这是安全编码面试与代码评审超高频考点。
   这样像 `SOURCE_HOST='...'`、`IDENTIFIED BY '...'` 中的密码字符串即使含有单引号或反斜杠也不会把 SQL 语句截断注入。

**为什么 `mysql.connector` 的 `%s` 不用于这些场景**：
`mysql.connector` 的 `%s` 参数绑定功能本质也是**客户端侧安全转义插值**（Python 驱动把参数转成带引号的 SQL 字面量再发给 MySQL），且行为随 `converter` 不同有细微差异；对于 `CHANGE REPLICATION SOURCE TO` 和 `ALTER USER ... IDENTIFIED BY ...` 这种非标准 SELECT 语法，MySQL 预编译协议（COM_STMT_PREPARE）**根本不支持预处理 DCL / 复制管理语句**（MySQL 预处理只支持部分 DML 和少量 DDL）——所以这里用显式 `sql_str` / `sql_ident` 转义是**唯一正确且标准**的做法，作者的安全意识非常到位。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `mysql_common.py:17-23` 定义，`mgr_bootstrap.py` 和 `ha_controller.py` 全部通过 import 使用：
  - 建库：`f"CREATE DATABASE IF NOT EXISTS {sql_ident(DB_NAME)} ..."`；
  - 建账号：`f"CREATE USER IF NOT EXISTS {sql_str(REPL_USER)}@'%' IDENTIFIED BY {sql_str(REPL_PASS)}"`；
  - 改复制源：`f"CHANGE REPLICATION SOURCE TO SOURCE_HOST={sql_str(primary_host)}, SOURCE_USER={sql_str(REPL_USER)}, SOURCE_PASSWORD={sql_str(REPL_PASS)} ..."`。
- 对比 DistSQL 拼装（`ha_controller.py:571-578`）：`read_dss` 和 `write_ds` 和 `RWS_RULE` 是直接拼进 `ALTER READWRITE_SPLITTING RULE` 的（没有包反引号）。由于这些值来自代码里固定的 `DS_MAP` 常量和环境变量配置（`PROXY_RWS_RULE` 受部署者控制而非用户输入），攻击面为零；但若未来规则名允许外部用户传入，同样应该校验白名单正则 `^[a-zA-Z0-9_]+$` 防止 DistSQL 注入。

### 3. 常见误区、故障陷阱与排障要点

- 用 Python `repr(password)` 来给 SQL 加引号：Python 的 `repr()` 在字符串包含单引号时会改用双引号包裹（如 `"abc'def"`），而 MySQL 在默认非 ANSI_QUOTES 模式下双引号虽然能表示字符串但语义不安全，且 Python 的 `\n` 转义形式与 MySQL 不完全等价——**绝不用 `repr()` 拼 SQL**。
- MySQL 全局参数 `sql_mode` 包含 `NO_BACKSLASH_ESCAPES` 时，`\'` 反斜杠转义单引号会失效（此时应使用两个连续单引号 `''` 来转义单引号）——更普适的 `sql_str` 写法是用 `.replace("'", "''")`（双写单引号），双写单引号在任何 SQL 标准模式下都有效且不依赖反斜杠。这是一个值得了解的进阶细节。

### 4. 知识扩展与进阶演进

- **应用层 MyBatis/JPA 防注入区别**：业务 SQL（`SELECT * FROM orders WHERE id = ?`）必须用预编译占位符（MyBatis `#{}`，切勿用 `${}` 拼外部传入的排序字段 `ORDER BY ${sortColumn}`——`ORDER BY` 后拼 `${}` 是 Java 项目最常见的 SQL 注入来源！如果非要动态排序字段，后端必须用白名单枚举校验列名）。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [纵深防御（Defense in Depth）：从网络、进程、账号到日志的多层安全体系](#security-defense-depth)
- [`rs.initiate` 幂等初始化、`hello().isWritablePrimary` 与容器任务幂等性](./06-mongodb-replicaset.md#mongo-init-idempotent)
- [DistSQL 体系、`ALTER READWRITE_SPLITTING RULE` 语法与执行上下文](./03-shardingsphere-proxy.md#ss-distsql)
- [`SQL_LOG_BIN=0` 本地预建复制账号与为什么“在线建账号”会导致 GTID 分叉](./02-mysql-mgr-gtid.md#mysql-sqllogbin-account)
- **反向延伸（其他知识域中被引用于此）**：
  - [`SQL_LOG_BIN=0` 本地预建复制账号与为什么“在线建账号”会导致 GTID 分叉](./02-mysql-mgr-gtid.md#mysql-sqllogbin-account)
  - [DistSQL 体系、`ALTER READWRITE_SPLITTING RULE` 语法与执行上下文](./03-shardingsphere-proxy.md#ss-distsql)
  - [`rs.initiate` 幂等初始化、`hello().isWritablePrimary` 与容器任务幂等性](./06-mongodb-replicaset.md#mongo-init-idempotent)
  - [MongoDB 用户归属库（authSource）规则与 Spring Boot 认证配置避坑](./06-mongodb-replicaset.md#mongo-user-authsource)

<a id="disaster-recovery-backup"></a>

## 高可用 ≠ 备份：RPO/RTO 指标体系、PITR 时间点恢复与容灾演练

- **难度层级**：`实战`　**标签**：`备份容灾`、`RPO/RTO`、`XtraBackup`、`PITR`、`3-2-1原则`
- **本方案落地位置**：`deploy/README.md, deploy/mysql/conf/base-mgr.cnf:28`

**一句话定义**：MGR、Sentinel、副本集只防硬件故障与自动切换，防不了误删表、勒索病毒或逻辑数据损坏（删错的数据会瞬间同步到所有副本）。必须有独立备份与定期恢复演练。

### 1. 核心原理与机制详解

这是无数团队付出惨痛学费才懂的真理：**“我数据库做了 3 节点高可用集群，所以数据绝对安全、不用备份了。”——错得离谱！**

假设今天凌晨 2 点，一个新手 DBA 或一个应用程序 Bug 执行了 `DROP TABLE appointment`（误删预约表）：
- MGR 集群如何在 1 秒内“高可用”地响应这次误删？Paxos 把这条 `DROP TABLE` 复制到另外 2 台 MGR 成员，3 台机器同步把表删掉！异步副本 `mysql-a-s1` 在 0.5 秒内也把表删掉！Mongo 和 Redis 不受影响但关联记录也找不回。
- 高可用集群不仅没保护你，反而**极其高效地把灾难瞬间同步到了所有冗余副本**！
- 同理，勒索病毒加密数据库文件、存储阵列硬件级损坏、机房火灾地震，3 节点同机房高可用全都没用。

所以必须区分两个概念：
- **高可用（HA, High Availability）**：解决“机器坏了服务不中断”（自动故障转移，对应用尽量无感）。
- **备份容灾（Backup & DR, Disaster Recovery）**：解决“数据被逻辑破坏、人为误删或场地毁灭后，能回到过去某个正确的时刻把数据救回来”。

**两个核心度量指标（衡量容灾能力的尺子）**：
- **RPO（Recovery Point Objective，恢复点目标）**：故障发生后，**最多允许丢失多长时间的数据**？例如 RPO=5 分钟，意味着 12:00 宕机，恢复到 11:55 的数据，中间 5 分钟新下的订单允许丢失（或通过其他渠道补录）。前面 MGR `BEFORE_ON_PRIMARY_FAILOVER` 努力把 HA 切换时的 RPO 做到接近 0，而异步备份策略的 RPO 取决于备份周期。
- **RTO（Recovery Time Objective，恢复时间目标）**：故障发生后，**业务最多中断多长时间必须恢复服务**？RTO=1 小时意味着从故障发生算起，最迟 1 小时内系统要重新对外服务。注意：RTO 不仅取决于数据恢复速度，还包括决策、拉镜像、导数据、校验、切流量的全流程时间！

**备份的 3-2-1 黄金法则**：至少保留 **3 份**数据副本（生产数据本身 + 备份 + 异地备份），存放在 **2 种不同介质/存储系统**上（如本地 SSD 阵列 + MinIO 对象存储/磁带库），其中至少 **1 份存放在异地（Off-site）**（不同城市/不同可用区，防火山爆发式机房灾难）。

**各组件的备份技术组合（本方案架构适配）**：
1. **MySQL 8.0 物理热备份（Percona XtraBackup 8.0）+ Binlog 归档做 PITR（时间点恢复）**：
   - **XtraBackup 物理备份**：直接拷贝 InnoDB 数据页（拷贝期间不锁业务表可继续读写，速度比逻辑导出快 10–50 倍），恢复时也是直接拷贝文件（物理恢复，几百 GB 数据十几分钟恢复完）。适合 GB–TB 级大库。
   - **逻辑备份（`mysqldump --single-transaction --source-data=2` 或 MySQL Shell `util.dumpInstance`）**：导出 SQL 文本，体积小易单表恢复，但导入速度极慢（几 GB 要导几小时）且不支持精确时间点。
   - **Binlog 归档 + PITR（Point-In-Time Recovery，时间点恢复）**：本方案 `binlog_expire_logs_seconds = 604800` 保留了 **7 天 binlog**。做 PITR 的原理是：先恢复昨晚 24:00 的完整物理全量备份（恢复基点 `gtid_executed`），然后用 `mysqlbinlog --stop-datetime="2026-12-30 13:59:59"`（或者精确到误删 SQL 之前的那个 GTID `--stop-gtid`）把昨晚到现在所有的 binlog 重新回放一遍！这样就能**把数据库精确恢复到误删表发生前 1 秒的状态**（连误删前刚刚提交的那笔订单都能救回来！）。注意生产 binlog 不仅要留在本地 7 天，还必须**实时备份归档到异地 MinIO**——防止宿主机磁盘损坏连同 binlog 一起没了。
2. **MongoDB 备份**：用 `mongodump --oplog`（导出逻辑数据的同时记录导出期间的 oplog 增量，恢复时用 `mongorestore --oplogReplay` 重放 oplog 实现一致性时间点恢复），或存储快照卷备份。同样定期传到 MinIO 另一个独立受保护的桶。
3. **Redis 备份**：库存数据严格说可以从 MySQL 订单+配额表对账重建（所以 Redis 本身不是唯一数据权威源），但仍建议定期 `BGSAVE` 备份 `/data` 下的 RDB 文件到 MinIO 以便快速恢复热点防重状态。严禁直接粗暴 `cp` 正在写入的 RDB 文件而不校验（用 `redis-check-rdb` 校验完整性）。
4. **MinIO 备份与容灾**：
   - 桶内版本控制防覆盖（已有），但防不了机房级灾难。使用 MinIO 自带的 **Bucket Replication（桶复制，支持跨集群同步 `mc replicate`）** 把 `meinian-reports` 实时异步复制到另一个机房/云上的 MinIO 集群（或公有云 OSS），报告 PDF 多一份异地保险。
   - 同时注意备份**配置与密钥**：`.env`、配置仓库（私有 Git）和加密后的密钥备份（离线 U 盘/保险箱或 Vault 快照）也要纳入备份——数据恢复了但密码忘了/证书私钥丢了，服务照样打不开！

**备份有效性验证铁律**：**“未经恢复演练验证过的备份，等同于没有备份。”** 生产要求每季度（至少每半年）做一次**真实的恢复演练（DR Drill）**：在隔离环境把最新备份拉下来真实还原出 MySQL、Mongo 和 MinIO 数据，跑几条 SQL 抽查数据完整性并记录实际耗时是否满足 RTO 目标。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/README.md` 的备份与合规章节已列出备份与恢复演练建议，明确警告 `docker compose down -v` 会删除全部 Named Volumes（数据清空，属于毁灭级操作——这个命令上的 `down -v` 就是亲手制造需要备份救援的场景！）。
- 可用 Compose 扩展一个 `backup` Profile 定期触发备份任务容器（如 XtraBackup 镜像 + `mc mirror` 上传至异桶），与业务解耦。

### 3. 常见误区、故障陷阱与排障要点

- 备份文件就放在宿主机 `/data/backup` 目录里不做异地拷贝：宿主机硬盘坏掉后，生产数据和备份一起灰飞烟灭。
- 全量备份文件无加密存放：体检数据属于敏感信息，备份包（tar.gz）本身可能被人下载拷走泄露。备份文件落地后应立即用 GPG 公钥加密或 KMS 信封加密再上传对象存储，密钥分开放置。

### 4. 知识扩展与进阶演进

- **云原生 CDP（持续数据保护）与快照备份**：云硬盘（阿里云 ESSD、AWS EBS）快照支持秒级创建盘级快照，但跨组件（MySQL + Mongo + MinIO）快照时间点不一致时恢复出来关联业务可能对不上（如订单在但科室报告缺失），所以应用层一致性备份 + 跨组件恢复 SOP 流程文档同样重要（恢复手册 Runbook 要提前写好，灾难发生时没人有心情现场查博客）。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [桶版本控制、软删除保护与 IAM Policy ARN 资源层级规则](./07-minio-ec-storage.md#minio-versioning-iam)
- [从单机 28 容器（K1 风险）到多物理机生产集群：故障域、VIP 与 K8s 演进](#multi-host-production)
- [MGR 五种事务一致性级别与 K4（EVENTUAL 丢事务/脏读）修复](./02-mysql-mgr-gtid.md#mysql-consistency-level)
- [密钥全生命周期管理：安全熵源生成、Git 隔离、热轮换与 Vault/KMS 演进](#security-secret-lifecycle)
- **反向延伸（其他知识域中被引用于此）**：
  - [纠删码（Erasure Coding）数学原理：EC:2 读容忍 2 节点、写容忍 1 节点的推导](./07-minio-ec-storage.md#minio-erasure-coding)
  - [纠删码集合（Erasure Set）、存储池（Server Pools）与扩容边界](./07-minio-ec-storage.md#minio-erasure-set-pools)
  - [桶版本控制、软删除保护与 IAM Policy ARN 资源层级规则](./07-minio-ec-storage.md#minio-versioning-iam)
  - [MinIO 镜像供应链风险、社区版 Console 变更与 `mc` 容器无 Shell 的多阶段构建解法](./07-minio-ec-storage.md#minio-image-supply-chain)

<a id="multi-host-production"></a>

## 从单机 28 容器（K1 风险）到多物理机生产集群：故障域、VIP 与 K8s 演进

- **难度层级**：`实战`　**标签**：`多机部署`、`K1风险`、`Keepalived VIP`、`反亲和性`
- **本方案落地位置**：`deploy/README.md, docker-compose.yml:1078-1080, deploy/mysql/nodes`

**一句话定义**：单机 28 容器只是进程级冗余，宿主机断电全站归零。生产必须把 MGR、Proxy、ZK、Redis 分散到多台物理机并配置反亲和，入口用 Keepalived VIP 或云 SLB。

### 1. 核心原理与机制详解

**PRD K1 风险回顾**：原方案（以及我们在单机上用 Docker Compose 实现的方案）把全部数据库、缓存、代理跑在 **1 台物理宿主机**上。哪怕你跑了 3 个 MySQL MGR 容器、3 个 ZK 容器、2 个 Proxy 容器，只要这一台物理机的**主板烧了、电源坏了、网线被拔了、宿主机系统蓝屏或运维手贱重启了 Docker Daemon 宿主机**，所有容器**同时集体死亡**！容器级冗余无法抵御宿主机级故障。

这就是**故障域（Failure Domain）**的概念：一组共享同一个底层物理故障源的组件集合。高可用设计的核心原则之一是：**同一个高可用集群的冗余副本必须分散在不同的故障域（不同物理机 → 不同机架 → 不同可用区机房）**。

**1. 多物理机生产拓扑改造清单（如果继续沿用 Docker Compose / Docker Swarm 路线）**
假设有 3 台高性能物理服务器（建议每台 16 核 64GB 内存起，内网万兆/高速内网互通）：
- **MySQL MGR 三节点跨机分布**：`mysql-a-m` 放机器 1（192.168.10.11），`mysql-b-m` 放机器 2（192.168.10.12），`mysql-quorum` 放机器 3（192.168.10.13）。
  - 配置文件修改点：`loose-group_replication_local_address` 与 `group_seeds`、`ip_allowlist` 改成三台机器的物理 IP（或能互通的 VPC 内网 IP）+ `:33061`，防火墙/安全组只允许三台 IP 互访 33061 和 3306。
  - `member_weight` 依然按 100/80/60 梯度配置。
  - **异步读副本放置**：4 个异步副本放在机器 4、5（更多机器横向扩展读），或者按“每台机器最多放 2 个副本”打散，严禁把 4 个读副本也塞回这 3 台机器里（否则那台机器同时挂掉写主+2 读副本）。
- **ZooKeeper 3 节点跨机**：`zk-1/2/3` 分别放机器 1/2/3，`ZOO_SERVERS` 写三台真实内网 IP/域名（机器间放行 2888、3888、2181）。注意 MGR 和 ZK 虽然 3 台机器组成两套独立集群，**不要在同一台机器宕机时触发两套集群同时 failover 风暴**（因为 MGR 与 ZK 都在 3 台上，任意坏一台，两边都还能正常形成多数派 2/3，互不影响——数学设计很和谐）。
- **Proxy + HAProxy 高可用入口（Keepalived VIP）**：
  如果 HAProxy 只跑在一台机器上，HAProxy 那台机器宕机后即使后端 Proxy 全是好的，入口也断了！
  解法：部署 **2 台独立的 HAProxy（或 Nginx stream）容器/服务（分布在机器 1 和机器 2 上）**，前面跑 **Keepalived** 使用 **VRRP 协议（虚拟路由器冗余协议）** 虚拟出一个浮动 VIP（Virtual IP，如 `192.168.10.100`）：
  - 平时 VIP 绑定在 Master 节点（机器 1）的网卡上，应用配置 `SPRING_DATASOURCE_URL` 连接写死的 `192.168.10.100:3307`；
  - Keepalived 之间互发 VRRP 心跳组播包检测对方死活，同时配置 `vrrp_script` 健康检查脚本监测本机 HAProxy 进程是否存活（HAProxy 死了立即触发切换，避免“机器活着但代理死了”的假活）；
  - 机器 1 宕机或 HAProxy 挂掉时，**在 1–3 秒内 VRRP 组播超时，备机（机器 2）自动接管 VIP**（ARP 广播刷新全网 MAC 地址缓存指向新机器），客户端重连 `192.168.10.100` 自动连到机器 2 的 HAProxy——对应用完全透明！
  - **云环境替代方案**：公有云上 VRRP 组播常被云平台网络禁用或限制（很多云 VPC 禁止非授权 ARP 宣告，Keepalived 在云主机上跑不通！）——云上直接用云厂商提供的 **SLB/CLB（负载均衡）** 绑定后端多台云主机的 3307 端口（或者云厂商专供的高可用虚拟 IP HAVIP 产品）更稳妥。
- **Nginx 入口跨机与 `app` 多实例**：
  Nginx 也部署 2 个实例分别在不同机器，前面挂公网云 SLB（或主备 Keepalived VIP）；`app` 服务部署 2–3 个实例跨机运行（`app` 本身无状态——Session 存 Redis、文件存 MinIO、数据存数据库，任意一台 `app` 宕机其余继续承接）。
  **无状态化（Statelessness）是多实例负载均衡的前提**：如果 Spring Boot 把用户 Session 存在单机内存 `HttpSession` 里（默认 Tomcat 内存），用户请求第一次落到 A 实例登录成功，第二次落到 B 实例就显示未登录！所以必须配置 Spring Session Data Redis 把会话存 Redis（天然契合本方案的 Redis Sentinel 集群，或网关配置一致性哈希 `ip_hash` 粘性会话兜底，推荐 Spring Session Redis 集中存储更彻底）。

**2. 进阶终局：迁移到 Kubernetes + Operator**
当机器超过 5–10 台、业务组件越来越多时，手工管理一堆跨机 Docker Compose 文件会变得非常痛苦（改 IP、改 hosts、手工同步配置、跨机 DNS 不通——Compose 内置 DNS 只在单机有效，跨机需要用外部域名/静态 `/etc/hosts` 或 Consul 服务发现）。
迁移到 **Kubernetes** 生态后：
- Pod 跨机自动调度与**反亲和性（Pod Anti-Affinity，topologyKey: kubernetes.io/hostname）**：声明 MySQL MGR 3 个 Pod 必须调度到不同宿主机节点上，K8s 调度器硬性保证绝不放同一台机器。
- 使用 **MySQL Operator**（如 Oracle 官方 MySQL Operator for Kubernetes 或 Percona Operator）替代自研 `mgr_bootstrap.py` 和 `ha_controller.py` 的大部分逻辑——Operator 内置了 MGR 状态监控、自动主库切换、Router 集成、自动恢复与定期备份到 S3（MinIO）的成熟工程实现！
- **StatefulSet + Headless Service + PVC**：为每个有状态节点提供稳定的网络标识（Pod 名重启不变，FQDN 不变）和持久化存储卷（云盘自动挂载重挂）。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/README.md` 专门有“多机生产拆分方案”章节，说明了 Keepalived VIP/云 SLB/K8s Operator 的演进路径与固定 IP/网络段修改注意点。
- 本方案 `docker-compose.yml` 中固定 IP（172.31.3.x）和 `group_seeds` 都放在明确易改的位置（注释提醒改网段需同步改 cnf 与 seeds），为迁移多机提供了清晰改造点。

### 3. 常见误区、故障陷阱与排障要点

- **跨物理机网络延迟影响 MGR 写性能**：MGR 每次写事务都要等多数派网络往返确认（Paxos RTT）。同机房内网万兆/千兆延迟通常 0.1–0.5ms 无感；但千万不要把 3 个 MGR 节点跨城市（北京、上海、深圳 RTT 30–50ms）部署——那会导致每笔订单事务提交都要等 30ms 以上，数据库吞吐直接掉到几百 TPS！跨地域灾备正确做法是“**主可用区内部 3 节点 MGR（同城低延迟） + 异地独立集群通过异步复制或 DTS 同步**”。

### 4. 知识扩展与进阶演进

- **Docker Swarm 模式对比**：Docker 官方原生的集群编排（Swarm Mode）支持把多份 Compose 文件用 `docker stack deploy` 部署到多台机器组成的 Swarm 集群（自带跨节点 Overlay 网络、Secret 加密分发和 `deploy.placement.constraints` 节点标签约束），适合不想上重型 K8s 的中小团队多机部署过渡，但社区生态和 Operator 丰富度远逊于 K8s。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [高可用 ≠ 备份：RPO/RTO 指标体系、PITR 时间点恢复与容灾演练](#disaster-recovery-backup)
- [CAP 定理与 BASE 理论：在 MGR、Sentinel、MongoDB 副本集中的真实映射](./04-ha-controller-design.md#cap-theorem-ha)
- [美年体检业务全链路数据映射：一笔预约如何串起 MySQL、Redis、Proxy、Mongo 与 MinIO](#meinian-data-architecture)
- [纠删码集合（Erasure Set）、存储池（Server Pools）与扩容边界](./07-minio-ec-storage.md#minio-erasure-set-pools)
- **反向延伸（其他知识域中被引用于此）**：
  - [纠删码集合（Erasure Set）、存储池（Server Pools）与扩容边界](./07-minio-ec-storage.md#minio-erasure-set-pools)

<a id="meinian-data-architecture"></a>

## 美年体检业务全链路数据映射：一笔预约如何串起 MySQL、Redis、Proxy、Mongo 与 MinIO

- **难度层级**：`实战`　**标签**：`业务架构`、`数据流转`、`存储选型落地`、`知识串联`
- **本方案落地位置**：`docker-compose.yml:797-856, docs/PRD.md, docs/TECH-DESIGN.md`

**一句话定义**：把前面 70 多个技术点放回业务主线：从查套餐、扣名额、微信支付、到店读身份证、科室检查存 Mongo，到总检 PDF 存 MinIO、WebSocket/IM 推送解读，看清每个组件为何存在。

### 1. 核心原理与机制详解

知识网学习的最高境界是“**知其所以然**”——每一个中间件都不是为了堆砌技术名词而存在，而是解决体检业务链条上某一个具体环节的痛点。下面跟随一位真实用户“李先生”的体检旅程，走通整套架构的数据流转：

**第 1 步：套餐浏览与预约下单（名额扣减战）**
- 李先生在小程序浏览“父母孝心尊享套餐”。套餐详情、图文介绍从哪来？静态宣传大图从 **MinIO**（私有/签名 URL 加载 `meinian-package-images` 桶）拉取；套餐规则、价格与可约排期表存 **MySQL**（经 Proxy → HAProxy → 读写分离走异步只读副本 `read_a1` 等读取，分流读压力）。
- 点击“立即预约某月 1 日”：
  1) Nginx `limit_req` 防刷拦截异常频繁请求；
  2) Spring Boot 执行 **Redis Lua 脚本** 原子预扣该日期名额（`DECR` 库存 + `SADD` 用户防重），扣减失败直接提示“已约满”，不碰 MySQL；
  3) Redis 扣成功，开启 MySQL 事务在 **MGR PRIMARY（当前写主）** 插入 `appointment` 预约单（状态 `PENDING_PAY` 待支付）和预扣流水，提交成功返回订单号。若 MySQL 插单失败则执行 Redis 补偿 Lua 回补名额（保证一致性）。

**第 2 步：微信支付与状态流转**
- 前端调起微信 JSAPI 支付，后端调微信支付下单接口（此时需要外网！所以 `app` 挂载在 `app-net` 网络可访问外网，而 `data-net` 内网纯内隔离）获取 `prepay_id` 返回给小程序。
- 微信支付成功后，微信服务器异步回调后端支付通知接口（`POST /api/pay/wechat/notify`）：
  - 后端验证回调签名（APIv3 平台证书公钥验签防伪造支付成功回调！）+ **幂等处理**（根据微信支付流水号唯一键或订单状态机判断是否已处理过，微信最多会重复回调通知多次，不能重复加名额或重复发短信）；
  - 事务内把 MySQL 预约单更新为 `BOOKED`（已预约成功），写支付流水表。这里 Proxy 的 `transactionalReadQueryStrategy: PRIMARY` 保证事务内查询走的是主库最新状态。
  - 若用户在 15 分钟内未支付，定时任务关单并回补 Redis 名额。

**第 3 步：到店签到、身份证读卡与分诊导诊**
- 体检当天李先生到美年门店前台，前台放身份证在读卡器上。读卡器本地服务通过 WebSocket（`/ws/reader` 经 Nginx `Upgrade` 转发到 Spring Boot）实时把身份证信息推给医生工作台页面（自动填表免手敲身份证号）。
- 医生/护士在系统里核对签到，预约单状态变更为 `CHECKED_IN`（已签到），生成各科室导检队列。

**第 4 步：各科室检查与结果记录（文档库主场）**
- 李先生依次去抽血（血常规）、心电图、彩超室。每个科室医生做完检查后，在自己的工作站填写结果（几十个动态指标 + 结论 + 影像关键描述）。
- 这些数据结构差异大、更新频次低（每个科室做一次保存一次）、读的时候按科室整块读取——写入 **MongoDB 副本集 `rs0`**（业务库 `mnd_health`），按 `{appointmentId, deptCode}` 存为 BSON 文档。副本集用 keyFile 内认证、`w:majority` 保证结果不丢，读写关注保证医生刚保存完刷新就能看到最新结果。
- MySQL 预约单里的“科室完成进度计数/流程节点状态”同步做轻量更新（如 `completed_dept_count` 加 1）用于流程状态跟踪。

**第 5 步：总检签发报告 PDF 与安全下载**
- 所有科室做完（MySQL 标记检查完毕），总检医生综合各科室结果（从 Mongo 查询汇总）给出总检结论。
- 后端使用 PDF 渲染引擎（如 iText / OpenPDF / Flying Saucer）生成带医生电子签章的图片和正式体检报告 **PDF 文件**，上传至 **MinIO** 私有桶 `meinian-reports`（开启版本控制，防止重签覆盖丢失历史）。
- 上传成功后，把 PDF 在 MinIO 中的 Object Key（如 `reports/2026/12/AP8801.pdf`）写回 MySQL 报告表或 Mongo 总检记录。
- 李先生在手机小程序上点击“查看体检报告”：
  - 请求到达后端，后端严格鉴权确认报告属于李先生本人；
  - 使用**外部 Public Endpoint** 生成一个 **5 分钟有效期的预签名下载 URL**（SigV4 签名）返回给小程序；
  - 小程序直接通过 HTTPS 从 MinIO 拉取 PDF 展示，不占 Spring Boot 带宽。

**第 6 步：报告解读与持续健康管理（IM 与监控）**
- 李先生对报告上的“低密度脂蛋白偏高”有疑问，点击“在线问医生”：
  - 应用集成 **腾讯云 IM（即时通信）** 提供稳定的消息收发（PRD 中 IM SDKAppID 配置），同时系统内部的实时状态提醒（如“您的报告已出具”弹窗推送）可通过 Spring Boot 自身的 **WebSocket `/ws/im`** 推送。
- 整个过程中 **Prometheus** 盯着 MGR 主库健康、副本延迟、Redis 状态，若发生主库切换 `ha-controller` 秒级通过 DistSQL 改 Proxy 规则并经 ZK 广播到两个 Proxy，患者端感觉只是某一次请求慢了几百毫秒（或重试一次即成功），全程服务不中断。

**全景串联总结（一句话记住每个组件的职责）**：
- **Nginx**：HTTPS 大门、限流门卫、WebSocket 接线员；
- **Spring Boot (app)**：业务大脑、权限守门员、事务协调者；
- **HAProxy + ShardingSphere-Proxy**：数据库读写分流器与连接池管家，屏蔽后端主库切换；
- **ha-controller + ZooKeeper**：高可用侦察兵与路由广播员（Monitor → DistSQL → ZK → Proxy）；
- **MySQL MGR**：交易与资金的铁账本（强一致、RPO=0、自动选主）；
- **异步只读副本**：读流量的泄洪渠（横向扩展、探活摘除、自动重挂）；
- **Redis + Sentinel**：名额防超卖的毫秒级闸门（Lua 原子扣减 + 哨兵守主）；
- **MongoDB**：科室检查报告的活页夹（灵活文档 + 副本集容灾）；
- **MinIO**：正式报告 PDF 的金库（纠删码冗余 + 私有签名下载）。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- 各组件的连接配置在 `app` 服务环境变量中全部汇聚（`docker-compose.yml:805-821`）——把这一段环境变量当作一张“应用与基础设施连接地图”来看，每个属性对应哪个存储中间件一目了然。
- 原型与 PRD 中对应功能点可交叉参照：`docs/PRD.md`（R-01 名额规则、K1–K4 风险）与 `docs/TECH-DESIGN.md`（部署拓扑与数据流设计）。

### 3. 常见误区、故障陷阱与排障要点

- 为了简单省事把所有数据（PDF 二进制、大 JSON 检查结果、订单）全塞进 MySQL 一张或几张表：短期开发快，用户量上来后数据库备份慢、慢查询多、主从延迟高，最后依然得拆成多模存储——本方案的多模边界正是企业级实践的体现。

### 4. 知识扩展与进阶演进

- **数仓与运营分析扩展**：运营部门想分析“全国各门店哪个月份体检人最多、哪种异常指标检出率最高”，这种 OLAP 分析查询**千万不能直接在生产交易 MySQL/Mongo 上跑大 GROUP BY 报表**（会拖垮生产）——生产上通过 CDC 工具（如 Flink CDC / Canal 订阅 MySQL binlog、Mongo Change Streams）把数据实时增量同步到分析型数仓（ClickHouse / Doris / StarRocks），让运营在大宽表列存数仓里秒级跑统计报表而不影响一线体检业务。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Redis 单线程模型、Lua 脚本原子性与体检名额防超卖（R-01）](./05-redis-sentinel.md#redis-lua-quota)
- [私有桶（Private Bucket）与预签名 URL（Presigned URL）安全下载链路](./07-minio-ec-storage.md#minio-private-presigned)
- [体检科室检查结果为什么用 MongoDB 文档模型：MySQL 与 MongoDB 边界划分](./06-mongodb-replicaset.md#mongo-doc-model)
- [微信支付回调幂等、预约订单状态机与分布式幂等设计模式](#wechat-idempotency-distributed)
- **反向延伸（其他知识域中被引用于此）**：
  - [体检科室检查结果为什么用 MongoDB 文档模型：MySQL 与 MongoDB 边界划分](./06-mongodb-replicaset.md#mongo-doc-model)
  - [WebSocket 反向代理：`Upgrade` 头、`map` 映射与长连接超时](./08-gateway-haproxy-nginx.md#nginx-websocket)

<a id="mysql-index-transaction"></a>

## 支撑高并发预约的 MySQL 内功：B+Tree 索引、MVCC、间隙锁与事务隔离级别

- **难度层级**：`扩展`　**标签**：`InnoDB`、`MVCC`、`Next-Key Lock`、`隔离级别`
- **本方案落地位置**：`deploy/mysql/conf/base-mgr.cnf:20-34`

**一句话定义**：虽然本层主题是高可用部署，但应用能否顺畅跑在 MGR 上取决于底层索引与事务设计：聚簇索引、覆盖索引减少回表、MVCC 实现读写不互斥、唯一索引兜底防重。

### 1. 核心原理与机制详解

部署架构再先进，如果 SQL 和表结构设计一塌糊涂，主从切换再快也救不了拖垮的库。补齐 4 个 InnoDB 核心内功：

**1. B+Tree 聚簇索引与二级索引回表**
- InnoDB 表数据本身按 **主键（Primary Key）组织成 B+Tree**（聚簇索引 Clustered Index）：叶子节点存的是完整的一行数据。主键值在树中严格递增（推荐自增 BIGINT 主键或雪花 ID 趋势递增），插入时顺序追加页尾，减少页分裂（Page Split）碎片。
- 非主键索引（普通二级索引，如 `idx_user_id(user_id)`）：叶子节点里**只存 `user_id` 和对应的主键 ID**（不存整行）。
  - 执行 `SELECT name, status FROM appointment WHERE user_id = 100`：先查二级索引找到对应主键 ID 集合，再拿主键 ID 去聚簇索引把 `name`、`status` 所在行捞出来——这第二次查询叫 **回表（Table Lookup）**！
  - **覆盖索引优化**：把索引建成联合索引 `(user_id, status)`，查询若只 `SELECT status`，索引里直接就有 `status` 不需要回表（Extra 显示 `Using index`），查询性能翻倍。
  - **为什么 MGR 表强烈建议显式主键**：没有显式主键时 InnoDB 会挑第一个非空唯一索引当聚簇索引，都没有就生成隐藏的 6 字节 `ROW_ID` 列做聚簇索引——且 MGR 的写集冲突检测依赖行唯一标识，显式主键能让写入与复制回放最高效。

**2. MVCC（多版本并发控制）与事务隔离级别**
InnoDB 默认隔离级别是 **REPEATABLE READ（RR，可重复读）**（MySQL 与 Oracle 默认 READ COMMITTED 不同，MGR 组复制也要求隔离级别不能是 `READ-COMMITTED` 吗？——注意一个细节：**MySQL MGR 组复制在官方文档中要求事务隔离级别不能导致不一致，实际上 MGR 支持默认 REPEATABLE READ，不支持 SERIALIZABLE 以外的极端组合，且官方明确建议 MGR 使用默认 `REPEATABLE READ`；在 READ COMMITTED 下 binlog 格式若为 ROW 也可运行，但 MGR 早期版本要求非 READ-COMMITTED 以免不可重复读问题**——因此保持本方案默认 RR 最稳妥，不要为了优化随便把全局隔离级别改 READ COMMITTED）。
- MVCC 核心三要素：**隐藏列 `DB_TRX_ID`（最近修改该行的事务 ID）**、**`DB_ROLL_PTR`（回滚指针，指向 undo log 历史版本链）** 与 **ReadView（读视图，包含当前活跃未提交事务 ID 列表 `m_ids`、最小活跃 ID `min_trx_id`、下一个将分配 ID `max_trx_id` 和创建者 ID `creator_trx_id`）**。
- 快照读（普通 `SELECT`）通过 ReadView 沿着 undo log 版本链往回找：**只读“在我开启事务/生成 ReadView 之前就已经提交了”的版本**，所以普通查询**不加任何行锁**，写事务改同一行也不阻塞读——这叫 **读写不互斥**！这就是异步只读副本查报表和主库写入很少互相阻塞的底层原因。
- 当前读（`SELECT ... FOR UPDATE`、`UPDATE`、`DELETE`）读取最新版本并加锁。
- **RR 下可重复读的魔力**：同一事务内两次普通 `SELECT` 复用同一个 ReadView，即使别的事务改了数据并提交，第二次查出来的还是第一次看到的值（可重复读），而本事务自己更新后的行可见。

**3. 行锁、间隙锁（Gap Lock）与 Next-Key Lock 防超卖**
- InnoDB 行锁锁的是索引记录（不是锁物理行号，所以**UPDATE 没走索引会锁全表**——SQL 慢或没走索引时高并发更新预约单会把全表锁死！）：
  比如 `UPDATE appointment SET status='X' WHERE phone='138...'` 若 `phone` 列**忘了建索引**，InnoDB 只能全表扫描，在 RR 级别下会把扫描到的每一行甚至间隙都加上锁（近似全表锁）！
- **Next-Key Lock = 记录锁（Record Lock）+ 间隙锁（Gap Lock）**：锁住一段左开右闭区间 `(prev, current]`，防止事务 A 查询区间后事务 B 往这个区间**插入新记录（幻读 Phantom Read）**。
- 但在“扣库存防超卖”场景，**最经典可靠的不是依赖间隙锁手写复杂逻辑，而是利用“条件原子更新 + 数据库唯一约束”兜底**：
  1) 原子扣减：`UPDATE package_quota SET remain = remain - 1 WHERE pkg_id = 1001 AND date = '2026-12-31' AND remain > 0`——InnoDB 会对这一行加排他锁（X Lock），在事务提交前其他事务的 UPDATE 排队等待；等第二个事务拿到锁时，`remain` 已经是减过的新值，若变成 0 则 `WHERE remain > 0` 不满足，影响行数 `affected_rows = 0`，Java 代码检查 `if (affectedRows == 0) throw new SoldOutException()` 回滚——**单行 SQL 自带原子性，绝不超卖**！
  2) 防同一用户重复预约：`ALTER TABLE appointment ADD UNIQUE KEY uk_user_pkg_date (user_id, pkg_id, appoint_date);`——**数据库唯一索引（Unique Key）是防重最坚不可摧的最后一道墙**，即使并发请求绕过了 Redis 防重和 Java 锁，同时插两条相同记录，第二条必然触发 `Duplicate entry for key 'uk_user_pkg_date'` 异常回滚，数据绝对不会重复！

**4. 事务大小与长事务在 MGR 中的危害**
- **避免大事务**：一次性 `INSERT` 10 万条历史数据、或一个事务里循环 5 分钟处理完几百个订单再提交——在 MGR 中写集和 binlog 打包发送受 `max_allowed_packet`（本方案 64M）限制，超大事务会导致网络包发送阻塞、认证超时（MGR 默认要求大事务不要过长）以及流控（Flow Control）触发让全组写入降速。
- **长事务（Long Transaction）**：Spring `@Transactional` 方法里如果写库后还调用了外部 HTTP 接口（如调微信支付或短信网关慢接口 5 秒才返回），这 5 秒内数据库事务**一直不提交**——占着行锁不释放、阻止 undo log 清理（表膨胀）、连接池连接长期被占用！铁律：**在事务方法内只做数据库读写，绝不把远程 RPC / HTTP 调用放在 `@Transactional` 事务内部！** 正确做法是先本地事务提交，再通过事务消息/异步线程或状态补偿调外部接口。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `base-mgr.cnf` 保持 InnoDB 默认 RR 隔离级别（未乱改 transaction-isolation），`innodb_buffer_pool_size` 默认 512M（通过命令行环境变量可调大），`max_allowed_packet = 64M`。
- `mgr_bootstrap.py:295-298` 授权 `mnd_app` 业务账号时包含了 `LOCK TABLES` 等权限但不含 `SUPER`，保证业务只能按常规事务与 SQL 规范执行；`slow_query_log = ON`、`long_query_time = 1` 把超过 1 秒的慢 SQL 记录到 `/var/lib/mysql/slow.log`，运维定期用 `mysqldumpslow` 或 pt-query-digest 分析慢日志加索引优化。

### 3. 常见误区、故障陷阱与排障要点

- 在 MyBatis 分页或查询代码里习惯性写 `SELECT * FROM appointment` 且 `WHERE` 条件写 `WHERE DATE(create_time) = '2026-12-30'`（对索引列用函数包起来）会导致**索引失效全表扫描**——应写成范围查询 `WHERE create_time >= '2026-12-30 00:00:00' AND create_time < '2026-12-31 00:00:00'`。

### 4. 知识扩展与进阶演进

- **Online DDL（`ALGORITHM=INPLACE, LOCK=NONE`）**：大表加字段时 MySQL 8.0 支持在线 DDL 不阻塞 DML，但在 MGR 组复制中对大表的加列若涉及表重建仍会在提交时短暂阻塞全组——生产大表变更推荐使用 `gh-ost`（GitHub 开源在线改表工具）或 `pt-online-schema-change`，并避开业务高峰期执行。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Redis 单线程模型、Lua 脚本原子性与体检名额防超卖（R-01）](./05-redis-sentinel.md#redis-lua-quota)
- [Redis 名额与 MySQL 订单的最终一致性：异步落库、补偿回滚与降级切换](./05-redis-sentinel.md#redis-cache-consistency)
- [`transactionalReadQueryStrategy: PRIMARY` 与主从延迟下的“写后读一致”](./03-shardingsphere-proxy.md#ss-transactional-read)
- [微信支付回调幂等、预约订单状态机与分布式幂等设计模式](#wechat-idempotency-distributed)
- **反向延伸（其他知识域中被引用于此）**：
  - [MGR 存储引擎硬约束、`loose-` 前缀、字符集与 InnoDB 双 1 持久化](./02-mysql-mgr-gtid.md#mysql-innodb-mgr-constraints)
  - [`transactionalReadQueryStrategy: PRIMARY` 与主从延迟下的“写后读一致”](./03-shardingsphere-proxy.md#ss-transactional-read)
  - [Redis 单线程模型、Lua 脚本原子性与体检名额防超卖（R-01）](./05-redis-sentinel.md#redis-lua-quota)
  - [Redis 名额与 MySQL 订单的最终一致性：异步落库、补偿回滚与降级切换](./05-redis-sentinel.md#redis-cache-consistency)

<a id="wechat-idempotency-distributed"></a>

## 微信支付回调幂等、预约订单状态机与分布式幂等设计模式

- **难度层级**：`扩展`　**标签**：`支付幂等`、`状态机`、`微信JSAPI`、`本地消息表`
- **本方案落地位置**：`docker-compose.yml:822-824, deploy/shardingsphere/conf/database-mnd.yaml`

**一句话定义**：支付平台网络重试导致回调多次到达是常态而非异常。用数据库唯一键+状态机条件更新保证幂等，用本地消息表解决跨服务最终一致性，避免重复发券或重复扣库存。

### 1. 核心原理与机制详解

体检预约系统的最后一道业务安全防线，藏在“状态流转与幂等”设计里。架构层把数据库保护得再好，如果业务代码处理微信重复回调写错逻辑，照样会给一个只付了 199 元的用户开出两张 199 元的体检名额！

**1. 为什么微信会重复回调？**
微信官方文档明确说明：商户后台收到支付结果通知后，必须在规定时间内返回 HTTP 200 且响应体为 `{"code": "SUCCESS", "message": "成功"}`。如果：
- 商户服务器处理时间太久超时未返回，或返回了非 200；
- 微信回调发到了你的服务器，但你的服务器恰好在处理成功后、返回响应前重启崩溃（结果没送出去）；
- 网络链路中间节点丢包；
微信都会认为“商户还没收到通知”，于是**按一定的时间间隔（如 15s/1m/10m/30m...）反复重新发送同一条支付成功通知**，最多重试若干次。这在分布式网络中被称为 **At-Least-Once Delivery（至少一次投递语义）**——只要网络不可靠，消息“至少送达一次”就必然伴随“可能送达多次”！所以消费端**必须设计成幂等（Idempotent）**：**同一笔业务请求执行 1 次和执行 N 次的效果完全相同**。

**2. 三重幂等防线设计（缺一不可）**
以微信支付回调为例，收到解密验签通过的回调报文后：
- **第一重：数据库唯一索引兜底**：
  建一张支付流水表 `payment_record`，其中 `transaction_id`（微信订单号）和 `out_trade_no`（商户订单号）建立 **UNIQUE 唯一索引**。每次回调先尝试 `INSERT INTO payment_record ...`（或者记录回调通知日志表 `pay_notify_log` 对通知唯一 ID 建唯一键）——如果重复插入触发 `DuplicateKeyException`，说明这笔回调以前处理过了，**直接捕获异常并返回微信 SUCCESS 告诉微信“我收到了别再发了”**，后续加库存逻辑根本不执行！
  为什么用唯一索引拦截而不只是先 `SELECT` 查一下有没有记录？因为两个重复的回调请求可能**同时到达两台不同的 `app` 容器**，两个线程同时 `SELECT` 都查不到记录然后都去执行入账！唯一索引把检查与插入合并成一条原子 SQL，并发下只有一条能插入成功，另一条直接报错回滚——**数据库唯一键才是真正的分布式互斥锁**（比 Redis 分布式锁更可靠，因为它和业务写入在同一事务里！）。
- **第二重：订单状态机（State Machine）驱动**：
  体检订单的生命周期是有严格方向性的，不能乱跳：
  ```
  创建订单 PENDING_PAY(待支付)
      ├──支付成功回调──> PAID / BOOKED(已支付/已预约)
      └──超时未支付────> CANCELLED_TIMEOUT(超时取消)
  BOOKED ──到店签到──> CHECKED_IN(已签到)
  CHECKED_IN ──全部科室完成──> COMPLETED(体检完成，出具报告)
  PENDING_PAY/BOOKED ──用户申请退款──> REFUNDING ──退款回调──> REFUNDED
  ```
  更新 SQL 使用 **带前置状态条件的 CAS（Compare-And-Swap）乐观锁式更新**：
  ```sql
  UPDATE appointment
  SET status = 'BOOKED', pay_time = NOW()
  WHERE order_no = 'MND20261230001' AND status = 'PENDING_PAY';
  ```
  如果当前订单已经是 `BOOKED` 状态，这条 SQL 的 `WHERE status = 'PENDING_PAY'` 匹配不到行，`affected_rows = 0`——业务代码看到影响行数为 0 就知道“这笔订单已经被处理成已预约了，是重复回调”，直接忽略后续逻辑并返回成功！
  - **对比反例**：如果写成 `SET status = 'BOOKED' WHERE order_no = ...` 不带 `AND status = 'PENDING_PAY'`，假如用户先申请了退款已进入 `REFUNDING` 状态，此时微信一笔延迟的支付回调姗姗来迟，不带状态条件的 UPDATE 就会把订单**从“退款中”硬生生改回“已预约”**——钱退了名额却占了，严重财务漏洞！状态机条件更新就是防止这种“过期消息覆盖新状态（ABA / 状态回退）”问题的核心武器。
- **第三重：并发锁粒度与事务边界**：
  回调处理逻辑包在一个简短的 `@Transactional` 方法里：先插流水唯一记录（拿唯一约束锁）→ 条件更新订单状态 → 触发后续站内信通知（放在事务提交后的 `TransactionSynchronization.afterCommit` 钩子里异步发，不在事务内调外部接口）。若后续业务失败抛异常，整个事务（含流水插入）一起回滚，下次微信重试时可以重新完整执行。

**3. 本地消息表模式（解决“扣名额/支付”跨组件的最终一致性）**
在 `redis-cache-consistency` 和 `mongo-doc-model` 里都提到过跨 MySQL 与其他存储的一致性。除了人工 try-catch 补偿，工业界经典标准解法是 **本地消息表（Transactional Outbox Pattern，事务发件箱模式）**：
- 在同一个本地 MySQL 事务里，既更新业务表（如订单改为已支付），又往一张 `local_message`（本地消息表）插入一条待发送消息记录（类型 `INIT_MONGO_EXAM_PROFILE`，状态 `PENDING`）——因为两条 SQL 在同一个 InnoDB 本地事务里，**要么一起成功，要么一起回滚，绝不会出现“业务改了但消息没记上”的不一致！**
- 事务提交后，后台有一个定时任务（或独立线程池）扫描 `local_message` 表中状态为 `PENDING` 的消息，调用目标服务（如往 MongoDB 创建档案文档、同步缓存名额），成功后把消息状态改为 `SENT`；失败则累加 `retry_count` 过一会再重试（幂等消费保证重试安全）。
- 优点：完全不依赖昂贵的分布式事务框架（Seata 等）就能实现高可靠的跨系统最终一致性，数据库不垮消息就永不丢！Kafka/RocketMQ 在生产中也常配合事务消息或 Outbox 模式落地。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- 支付与外部参数入口：`docker-compose.yml:822-824` 预置了 `WECHAT_PAY_MCH_ID`（商户号）、`WECHAT_PAY_APP_ID`、`TENCENT_IM_SDK_APP_ID` 环境变量（生产还需补充微信 APIv3 密钥和商户私钥证书 secret，且严格禁止放进 Git）。
- 状态查询读一致性：配合 Proxy `transactionalReadQueryStrategy: PRIMARY` 与事务内查询，避免支付回调刚更新完读从库拿到旧状态重复处理。

### 3. 常见误区、故障陷阱与排障要点

- 忽略回调报文的**签名校验**直接解析 `out_trade_no` 和金额更新订单：攻击者知道你的回调 URL 后，直接用 `curl` POST 一个伪造的“支付成功” JSON（金额填 0.01 或订单号填别人的）把待支付订单改成已支付！微信支付 APIv3 回调必须先验证 HTTP 头里的 `Wechatpay-Signature`（使用微信平台证书公钥验签）并解密 `resource.ciphertext`（用 APIv3 密钥 AES-256-GCM 解密），并且核对解密后的 `amount.total`（订单实付金额，单位为分）是否等于数据库里该订单的应付金额（**防金额篡改校验**——防止用户把 1999 元的套餐改成 1 分钱支付成功！）。

### 4. 知识扩展与进阶演进

- **退款幂等与逆向流程**：退款（调用微信退款 API）同样需要幂等——给每次退款生成唯一 `out_refund_no`（商户退款单号），退款回调或主动查询退款结果时也按状态机流转（`REFUNDING` → `REFUNDED`），退款成功后才在事务里把释放的名额通过 Lua 回补到 Redis（先改 DB 状态再异步回补缓存，并记录 Outbox 任务保证回补一定送达）。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Redis 名额与 MySQL 订单的最终一致性：异步落库、补偿回滚与降级切换](./05-redis-sentinel.md#redis-cache-consistency)
- [支撑高并发预约的 MySQL 内功：B+Tree 索引、MVCC、间隙锁与事务隔离级别](#mysql-index-transaction)
- [美年体检业务全链路数据映射：一笔预约如何串起 MySQL、Redis、Proxy、Mongo 与 MinIO](#meinian-data-architecture)
- [`transactionalReadQueryStrategy: PRIMARY` 与主从延迟下的“写后读一致”](./03-shardingsphere-proxy.md#ss-transactional-read)
- **反向延伸（其他知识域中被引用于此）**：
  - [Redis 名额与 MySQL 订单的最终一致性：异步落库、补偿回滚与降级切换](./05-redis-sentinel.md#redis-cache-consistency)

---

## 域间导航

- 上一域：[D9 · 可观测性、Prometheus 告警与 SRE 方法论](./09-observability-sre.md)
- 返回：[知识网总索引 README](/knowledge/)
