window.KB_DATA = {
 "projectRoot": "C:/work-space/meinian-product",
 "domains": [
  {
   "id": "compose",
   "code": "D1",
   "title": "Docker Compose 编排与容器工程化",
   "color": "#2563eb",
   "file": "01-docker-compose-engineering.md",
   "intro": "容器是整个美年方案的载体。本域讲透 YAML 合并语义、Profiles 与依赖就绪条件、三网段网络隔离、内嵌 DNS、Volume/tmpfs 边界、Docker Secrets 与 Spring configtree、Entrypoint/PID1 信号与降权、资源限额与安全基线。",
   "keywords": "编排、网络、存储卷、Secrets、生命周期、资源治理"
  },
  {
   "id": "mysql",
   "code": "D2",
   "title": "MySQL MGR 组复制与 GTID 一致性",
   "color": "#d97706",
   "file": "02-mysql-mgr-gtid.md",
   "intro": "关系型交易数据（预约单、支付单、体检状态）的底座。围绕 MGR 多数派共识、GTID 集合与超集判定、五种事务一致性级别、分布式恢复与 keyring/SSL 公钥、SQL_LOG_BIN 账号预建、InnoDB 约束与双 1 持久化展开。",
   "keywords": "MGR、Paxos、GTID、BEFORE_ON_PRIMARY_FAILOVER、Clone、InnoDB"
  },
  {
   "id": "proxy",
   "code": "D3",
   "title": "ShardingSphere-Proxy 5.5 与 ZooKeeper",
   "color": "#7c3aed",
   "file": "03-shardingsphere-proxy.md",
   "intro": "读写分离与数据库入口解耦层。详解 Proxy vs JDBC 架构取舍、5.5 配置结构变革、READWRITE_SPLITTING 新语法、事务内读主策略、ZooKeeper Cluster 模式元数据同步与 Watch 机制、DistSQL 热更新与 HikariCP 容错启动。",
   "keywords": "读写分离、逻辑库、存储单元、ZooKeeper、ZAB、DistSQL"
  },
  {
   "id": "ha",
   "code": "D4",
   "title": "高可用控制回路、故障转移与 CAP 理论",
   "color": "#dc2626",
   "file": "04-ha-controller-design.md",
   "intro": "原方案 K2/K3/K4 风险的工程化解法集中地。把 ha_controller.py 抽象为可复用的分布式控制理论：Observe-Diff-Act 闭环、真实主库与副本三维探活、GTID 自动定位重挂、签名幂等防抖、优雅降级、脑裂与抖动防护、CAP 定理。",
   "keywords": "Reconcile、探活、自动重挂、幂等防抖、优雅降级、CAP/脑裂"
  },
  {
   "id": "redis",
   "code": "D5",
   "title": "Redis 名额扣减、持久化与 Sentinel 哨兵",
   "color": "#e11d48",
   "file": "05-redis-sentinel.md",
   "intro": "对应 PRD R-01 体检名额防超卖。涵盖 Lua 原子扣减与 DB 补偿一致性、noeviction 保护库存 key、maxmemory 与 AOF 重写缓冲 2 倍内存法则、RDB/AOF 持久化、PSYNC 主从同步、Sentinel SDOWN/ODOWN 与故障转移全流程、重启拓扑自纠正。",
   "keywords": "Lua、名额防超卖、noeviction、AOF everysec、Sentinel、PSYNC"
  },
  {
   "id": "mongo",
   "code": "D6",
   "title": "MongoDB 副本集与体检报告文档模型",
   "color": "#059669",
   "file": "06-mongodb-replicaset.md",
   "intro": "承载半结构化科室检查结果文档。讲解文档建模边界、Raft 变体选举与 priority、rs.initiate 幂等初始化、keyFile 内部认证与 0400 权限死结的 tmpfs 解法、业务库用户与 authSource 映射、写关注 w:majority 与读偏好。",
   "keywords": "文档模型、Replica Set、Raft、keyFile、authSource、writeConcern"
  },
  {
   "id": "minio",
   "code": "D7",
   "title": "MinIO 纠删码对象存储与报告安全",
   "color": "#0d9488",
   "file": "07-minio-ec-storage.md",
   "intro": "体检报告 PDF 与套餐图存储。深入 Reed-Solomon 纠删码（EC:2 读容忍 2 节点、写容忍 1 节点的数学推导）、纠删码集合扩容边界、私有桶与预签名 URL、SigV4 Host 签名坑（内外网 Endpoint 分离）、版本控制与 IAM ARN 规则、镜像供应链与 AGPLv3。",
   "keywords": "纠删码、Reed-Solomon、Presigned URL、SigV4、IAM、供应链"
  },
  {
   "id": "gateway",
   "code": "D8",
   "title": "接入层 HAProxy、Nginx 与 HTTPS/WebSocket",
   "color": "#0891b2",
   "file": "08-gateway-haproxy-nginx.md",
   "intro": "统一入口与流量治理。讲透 L4 TCP 与 L7 HTTP 代理分工、HAProxy 健康检查与超时参数、TLS 证书/HTTP2/强制跳转、Nginx 启动期 DNS 陷阱与 resolver+变量 upstream 解法、WebSocket 协议升级与超时、漏桶限流与安全响应头。",
   "keywords": "L4/L7、TLS/HTTP2、resolver 127.0.0.11、WebSocket、漏桶限流"
  },
  {
   "id": "monitoring",
   "code": "D9",
   "title": "可观测性、Prometheus 告警与 SRE 方法论",
   "color": "#f59e0b",
   "file": "09-observability-sre.md",
   "intro": "让高可用可验证、可追责。覆盖三大支柱、Prometheus Pull 模型与 Counter/Gauge、为什么 mysqld-exporter 必须绕过 Proxy 直连 7 实例、node-exporter rootfs 挂载路径导致的告警漏报精读案例、Alertmanager 收敛与看门狗告警、Grafana Provisioning 与 RED/USE。",
   "keywords": "Metrics/Logs/Traces、PromQL、Exporter、Alertmanager、RED/USE"
  },
  {
   "id": "security",
   "code": "D10",
   "title": "纵深安全、容灾备份、多机演进与业务全链路",
   "color": "#475569",
   "file": "10-security-compliance-business.md",
   "intro": "把零散技术点串成医疗业务闭环。包括纵深防御与密钥全生命周期、脚本 SQL 标识符防注入、高可用≠备份与 RPO/RTO 容灾演练、K1 单机到多物理机/Keepalived VIP/K8s Operator 演进、美年体检全链路数据映射、InnoDB 索引 MVCC 锁与微信支付幂等状态机。",
   "keywords": "纵深防御、密钥轮换、RPO/RTO、多机容灾、幂等状态机、MVCC"
  }
 ],
 "nodes": [
  {
   "id": "compose-yaml-merge",
   "domain": "compose",
   "title": "YAML 锚点/合并键与 Compose 多段配置合并语义",
   "level": "进阶",
   "tags": [
    "YAML",
    "Compose规范",
    "代码精读"
   ],
   "summary": "`&anchor`、`*alias`、`<<: *anchor` 实现模板复用，但 Compose 对 service 各字段的合并规则不同：environment 按 key、volumes 按 target、command 整体替换。",
   "principle": "Docker Compose 的配置由 **YAML 解析层** 与 **Compose 规范合并层** 两层组成，很多人混淆这两层：\n\n1. **YAML 层**：`&default-logging` 定义锚点，`*default-logging` 在映射值位置整体引用同一个对象；而 `<<: *mysql-common` 是 YAML Merge Key（合并键），把一个映射的键值并到当前映射，当前映射同名键覆盖锚点。\n2. **Compose 规范层**：一个服务写 `<<: *mysql-common` 之后再写自己的 `environment:`、`volumes:` 或 `command:` 时，YAML 合并键已经先把锚点的键放进来了，随后 Compose 对列表/映射执行自己的合并算法：\n   - `environment` 是映射：按变量名合并，同名覆盖。因此各 MySQL 节点只需重写自己的 `TZ` 等少数键，也能保留 `MYSQL_ROOT_PASSWORD_FILE`。\n   - `volumes` 是列表：按 **target（容器内挂载路径）** 去重合并，目标路径不同则两份都挂载，目标路径相同则后者覆盖前者。\n   - `command` / `entrypoint`：属于命令列表，直接整体替换而非拼接。所以公共锚点把 `command: []` 清空，各服务自行传参，避免官方默认参数被意外继承。\n3. 这种 `x-` 扩展字段（Compose 规范忽略顶层 `x-` 开头的键）+ 锚点的写法，是 1118 行编排文件保持高内聚、避免 7 份 MySQL 配置复制粘贴的关键。",
   "practice": "- `docker-compose.yml:25-35` 定义 `x-logging`、`x-security` 锚点；`x-mysql-common`（36-50 行）统一了 MySQL 镜像、`restart`、健康检查、日志和 `secrets`。\n- `mysql-a-m`（328-342 行）使用 `<<: *mysql-common` 后覆盖 `command` 为 `--innodb-buffer-pool-size=...`，并声明自己的 `volumes` 挂载节点专属 `99-node.cnf`。\n- **代码精读真实案例**：`x-sentinel-common`（121-129 行）把 `sentinel.conf.template` 挂载到 `/opt/redis/conf/sentinel.conf.template`，而 `sentinel-1`（631 行）又在 `volumes` 里写了目标路径 `/opt/redis/sentinel.conf.template`（少了 `/conf`）。由于 Compose 按 target 合并，最终容器里会同时挂载这两个路径；启动脚本 `deploy/redis/scripts/start-redis.sh` 读的是 `/opt/redis/conf/sentinel.conf.template`，恰好来自公共锚点，所以功能不受影响，只是多了一份冗余挂载。",
   "pitfalls": "1. **误以为子服务写 `environment` 会覆盖掉锚点里的全部环境变量**：实际上 `environment` 是合并的；但 **`command` 是整体覆盖**。\n2. 把宿主机目录挂载到非空容器目录时，容器镜像内该目录原有文件会被遮盖（mount shadowing）。例如挂 `./secrets/certs` 到 `/etc/nginx/ssl` 后，镜像内原有的同名目录内容不可见。\n3. Windows 下直接复制别人带 CRLF 的 `.sh` 脚本再 bind mount 进容器，会出现 `/bin/bash^M: bad interpreter`。",
   "extension": "- **多文件合并**：生产环境常用 `docker compose -f docker-compose.yml -f docker-compose.prod.yml config` 覆盖端口、镜像 tag 和资源限额，此时列表型字段（如 `ports`、`command`）与映射型字段的合并规则同样遵循 Compose Merge 规范（多文件合并中 `ports` 按 published+target 组合键合并）。\n- **YAML 高级标签**：ShardingSphere 配置里的 `!READWRITE_SPLITTING`（见 `database-mnd.yaml`）是 SnakeYAML 自定义类型标签，普通 `yaml.safe_load` 会报 `ConstructorError`，静态校验时需先剥离标签或注册 multi_constructor（本方案构建验证时正是这样做的）。\n- 对比 **Helm values 深合并** 与 **Kustomize 战略合并补丁（Strategic Merge Patch）**：K8s 生态在 `volumes`、`containers` 列表上定义了 `patchMergeKey`（如 `mountPath`、`name`），思想与 Compose 的 target 合并完全一致。",
   "source": "docker-compose.yml:25-50, 631-646",
   "refs": [
    "compose-profiles",
    "compose-depends-on",
    "container-entrypoint",
    "container-limits-security"
   ]
  },
  {
   "id": "compose-profiles",
   "domain": "compose",
   "title": "Profiles 按需启停与依赖隔离约束",
   "level": "基础",
   "tags": [
    "Profiles",
    "环境解耦",
    "部署策略"
   ],
   "summary": "Profiles 将服务分组为默认必启与按需启用（如 app、monitoring），非 Profile 服务不能 depends_on 一个带 Profile 的服务，否则未启用 Profile 时编排报错。",
   "principle": "Compose Profiles 是一种 **服务分组过滤机制**：\n- 未声明 `profiles` 的服务属于“默认集合”，只要执行 `docker compose up -d` 就会被创建。\n- 声明了 `profiles: [\"monitoring\"]` 的服务，只有命令行显式传入 `--profile monitoring`（或环境变量 `COMPOSE_PROFILES=monitoring`）时才会纳入目标服务集。\n- **硬约束**：Docker Compose 在 `config` 解析阶段就会构建服务依赖图（DAG）。如果服务 A 没有 Profile，却在 `depends_on` 里依赖了带 Profile 的服务 B，那么用户执行不带 `--profile` 的 `up` 时，B 不在启用集中，Compose 会直接报 `service \"B\" has profile(s) ... not enabled` 并拒绝启动。因此 **基础数据层和默认启动服务绝不能用非条件依赖绑死可选组件**。\n- 隐含推论：`monitoring` 中的 `prometheus` 可以依赖无 Profile 的 `ha-controller`，反过来则绝对不行——监控挂了不能拖垮业务数据库。",
   "practice": "- `docker-compose.yml:256`：`x-mysqld-exporter` 锚点带 `profiles: [\"monitoring\"]`，7 个 `mysqld-exp-*` 继承该 Profile。\n- `app`（798 行）带 `profiles: [\"app\"]`，依赖的 `mysql-bootstrap`、`haproxy-proxy`、`sentinel-1`、`mongo-init`、`minio-init` 全部是默认服务（无 Profile），符合约束。\n- `prometheus`（861 行）虽属于 `monitoring` Profile，其 `depends_on` 里的 `alertmanager`、`ha-controller` 在 `--profile monitoring` 下均被启用，合法。\n- 生产镜像 `app` 默认是占位名 `${APP_IMAGE:-meinian-server:1.0.0}`，正是因为它放在 Profile 里，日常启动中间件集群时不会因为拉不到后端镜像而失败。",
   "pitfalls": "- 误以为 `docker compose up -d` 会把所有容器都拉起来，结果忘记加 `--profile monitoring` 而以为 Grafana 坏了。\n- 用 `profiles` 控制“初始化任务”时出错：一次性任务（如 `mysql-bootstrap`、`mongo-init`、`minio-init`）**不要放 Profile**，而是设 `restart: \"no\"` 并用 `depends_on.condition: service_completed_successfully` 控制下游，因为 Profile 未启用会导致主链路依赖缺失。",
   "extension": "- 在 Kubernetes 生态中对应的是 **Kustomize Overlay**（base 放基础中间件，overlay/monitoring 放监控组件）和 **Helm 的 `condition` / `tags`**（`helm install --set monitoring.enabled=true`）。\n- 多机或多环境也可以用多个 Compose 文件叠加替代 Profile：`docker-compose.yml` + `docker-compose.monitoring.yml`，语义比 Profile 更显式。",
   "source": "docker-compose.yml:254-256, 797-800, 861-864",
   "refs": [
    "compose-depends-on",
    "compose-yaml-merge",
    "mysqld-exporter"
   ]
  },
  {
   "id": "compose-depends-on",
   "domain": "compose",
   "title": "depends_on 三种就绪条件与一次性初始化容器模式",
   "level": "进阶",
   "tags": [
    "depends_on",
    "healthcheck",
    "幂等初始化"
   ],
   "summary": "启动顺序 ≠ 服务可用。用 service_healthy 等健康检查、用 service_completed_successfully 等待幂等初始化容器跑完，构建可靠的分布式启动 DAG。",
   "principle": "分布式系统的启动不是线性脚本，而是 **有向无环图（DAG）+ 状态机就绪门控**。Compose 的 `depends_on` 支持三种 `condition`：\n\n1. `service_started`：只表示容器进程已 fork 启动（毫秒级），绝不保证 Java/MySQL 已监听端口或完成恢复。\n2. `service_healthy`：Docker Engine 周期性执行容器的 `healthcheck`，返回码为 0 后状态变为 `healthy` 才放行下游。\n3. `service_completed_successfully`：依赖一个 **运行结束且退出码为 0** 的容器。这类一次性任务容器必须设置 `restart: \"no\"`，否则 Engine 会不断重启它，下游永远等不到“完成态”。\n\n其中 **健康检查参数** 决定了启动速度与误判率：`start_period`（宽限期，期内失败不计入 retries，但成功一次立即转 healthy）、`interval`（周期）、`timeout`（单次超时）、`retries`（连续失败次数才判 unhealthy）。另需注意 Compose `CMD-SHELL` 中 `$` 的二次解析——YAML/Compose 会把 `$$` 转义为容器 shell 中的单个 `$`。",
   "practice": "- `mysql-bootstrap`（442-470 行）：`restart: \"no\"`，`depends_on` 3 个 MGR 节点全部 `service_healthy`；而 MGR 的健康检查 `mysqladmin ping`（46 行）有 `start_period: 90s`、`retries: 30`，覆盖了 InnoDB 崩溃恢复耗时。\n- `sharding-proxy-1/2`（488-489、507-508 行）依赖 `mysql-bootstrap` 的 `service_completed_successfully`，确保 Proxy 启动建连接池时 `mnd_app` 账号和业务库已建好，同时又配置了 `initializationFailTimeout: -1` 双保险。\n- `mongo-init`（672-698 行）与 `minio-init`（725-759 行）同样模式，下游 `app` 通过 `service_completed_successfully` 等待它们完成桶创建和 Mongo 用户创建。\n- 注意反例：`app` 对 `haproxy-proxy` 用的是 `service_started`（842-843 行），因为 TCP 连接失败可由应用自身的 HikariCP 重试与 `retry` 机制兜底，不必强等所有 Proxy 池子就绪。",
   "pitfalls": "- **healthcheck 写在模板里只看本机进程存活，不看角色**：MySQL MGR 节点 `mysqladmin ping` 通，不代表它在组内 `ONLINE` 或是可写 PRIMARY；`ha-controller` 必须另外查 `performance_schema`。\n- **`$` 被 Compose 吃掉**：健康检查里写 `-p\"$(cat /run/secrets/...)\"` 会被 Compose 当作变量插值成空串！必须写成 `$$(cat ...)`。可用 `docker compose config` 检查最终渲染结果。\n- 一次性容器失败后 `docker compose up -d` 报 `dependency failed to start`：此时不要盲目 `--force-recreate` 全栈，应先看该一次性容器日志（`docker compose logs mysql-bootstrap`）。",
   "extension": "- **应用在应用层自己做重试（Resilience4j / Spring Retry）vs 依赖编排层顺序控制**：生产最佳实践是“两者结合”。K8s 里没有 `depends_on`，对应机制是 `initContainers`（对应 `service_completed_successfully`）与 `readinessProbe`（对应 `service_healthy`，但只控制流量摘除不阻止 Pod 启动，因此容器内仍需客户端重连）。\n- ZooKeeper 的 `ruok` 四字命令探活（`echo ruok | nc localhost 2181` 返回 `imok`）属于应用层语义探活，比单纯 TCP 端口探测准确得多。",
   "source": "docker-compose.yml:45-50, 442-471, 672-698",
   "refs": [
    "compose-profiles",
    "container-entrypoint",
    "mysqld-exporter",
    "mongo-init-idempotent"
   ]
  },
  {
   "id": "compose-networks",
   "domain": "compose",
   "title": "Bridge 网络分段、`internal: true` 隔离与静态子网规划",
   "level": "进阶",
   "tags": [
    "网络隔离",
    "Bridge",
    "安全分区"
   ],
   "summary": "划分 edge-net / app-net / data-net 三个自定义桥接网段，data-net 设为 internal 禁止直接访问外网，用网络拓扑实现最小可达性。",
   "principle": "Docker 默认 `bridge` 网络（172.17.0.0/16）有两大缺点：**容器之间不能通过服务名 DNS 解析**（legacy bridge 限制），且所有容器都在同一二层广播域里互不隔离。自定义 bridge 网络由 Docker 内嵌 DNS 自动提供容器名/服务名解析。\n\n进一步做 **网段分区（Network Segmentation）**：\n- `edge-net`（172.31.1.0/24）：对接公网入口（Nginx、Prometheus 可选暴露）。\n- `app-net`（172.31.2.0/24）：应用与代理互通网段，保留外网出口（NAT Masquerade），供 `app` 调用微信支付 JSAPI v3、腾讯云 IM/人脸核身接口。\n- `data-net`（172.31.3.0/24）：设置 `internal: true`。Docker 不会给 internal 网络下发默认网关路由（或阻断外部转发），容器**无法直接发起公网请求**（无法连外部 API，也不易被失陷后外联 C2 服务器下载木马），但仍可与同网络其他容器通信、被双网卡容器访问。\n\n双网卡（多网络归属）容器是跨区访问的“受控网关”：`sharding-proxy` 同时接 `app-net` 与 `data-net`（业务请求从 app-net 进来，Proxy 去 data-net 连 MySQL）；`ha-controller` 同时接两网（去 app-net 的 HAProxy 发 DistSQL，去 data-net 直连 MySQL 查 P_S 表）。",
   "practice": "- `networks` 顶层定义见 `docker-compose.yml:1065-1080`：`data-net` 标注 `internal: true`，注释明确提醒“改网段需同步修改 `deploy/mysql/nodes/*.cnf` 与 `group_seeds`”。\n- 7 个 MySQL 容器在 `data-net` 上显式固定 IPv4（`.11`–`.17`，328-438 行），因为 `base-mgr.cnf` 中的 `loose-group_replication_local_address = \"172.31.3.11:33061\"` 与 `group_seeds` 使用的是固定 IP。\n- `nginx`（776-778 行）只接 `edge-net` 和 `app-net`，**不在 `data-net`**：即使 Nginx 存在漏洞被拿下，攻击者也无法直接连 MySQL/Mongo/Redis 端口。\n- `minio-1` 接 `data-net`，宿主机通过 `ports: ${BIND_IP}:${MINIO_API_PORT}:9000` 映射访问。",
   "pitfalls": "- **internal: true 不等于完全隔离**：挂在 internal 网络上的容器如果同时挂在普通 bridge 网络上，且应用层代理（如 Proxy）被滥用，流量仍可绕行。internal 网络也不阻止宿主机自身通过 docker0/网桥 IP 直连容器端口。\n- 固定子网 `172.31.x.0/24` 如果与企业内网/VPN 路由段冲突，容器出公网时路由表匹配错误会导致外网接口调用超时。\n- 在 Compose 里跨文件引用网络名时，Compose 会加项目名前缀（实际网络名是 `meinian_data-net`）。",
   "extension": "- **生产 K8s 对应物**：NetworkPolicy（默认 deny-all ingress/egress + 按 label 放行白名单）比 Docker 网络分网段粒度更细（可精确到端口级）。Cilium/Calico 等 CNI 支持 L3-L7 策略。\n- **零信任架构（Zero Trust）**：不只靠网络位置信任，还要求服务间 mTLS（如 Istio Sidecar / Linkerd）——即使 data-net 内也要求 MySQL 客户端启用 SSL 证书验证。",
   "source": "docker-compose.yml:1065-1080, 1073-1078, 776-778",
   "refs": [
    "compose-dns-resolver",
    "security-defense-depth",
    "l4-vs-l7-proxy",
    "compose-volumes-tmpfs"
   ]
  },
  {
   "id": "compose-dns-resolver",
   "domain": "compose",
   "title": "Docker 内嵌 DNS `127.0.0.11` 与数据库主机名解析链",
   "level": "进阶",
   "tags": [
    "DNS",
    "服务发现",
    "skip_name_resolve"
   ],
   "summary": "Docker 在用户自定义 bridge 上通过 127.0.0.11 提供容器名解析；应用连 Proxy 用域名，MySQL/MGR 通信用固定 IP 配合 skip_name_resolve 避免反向解析抖动。",
   "principle": "在自定义 bridge 网络中，每个容器 `/etc/resolv.conf` 的 `nameserver` 都是 `127.0.0.11`——这是 Docker 守护进程在容器网络命名空间内监听的 **内嵌 DNS 服务器（Embedded DNS）**：\n1. 收到查询（如 `mysql-a-m`）时，先查 Docker 内部的网络服务端点注册表，命中则直接返回该容器在当前网络中的 IP（**服务发现**），并支持轮询（如果多个容器用网络别名 `--network-alias` 同名注册）。\n2. 未命中时，转发给宿主机配置的公网上游 DNS（用于解析微信支付 `api.mch.weixin.qq.com` 等外部域名）。\n3. 动态性：容器重启后 IP 变了，DNS 记录立即更新；但**客户端自身缓存的 DNS 记录**可能过期（Java 默认 JVM DNS TTL、Nginx 启动期一次性解析、连接池长连接绑定旧 IP）。\n\n数据库侧还有两个配合点：\n- MySQL 默认收到连接后会对客户端 IP 做反向 PTR 查询再正向校验（防 IP 伪造），在 DNS 慢或容器无 PTR 记录时会卡几秒；`skip_name_resolve = ON` 关闭此行为，账户授权统一写 `'mnd_app'@'%'` 或具体 IP，不再用主机名授权。\n- MGR 组内通信如果 `group_seeds` 写容器名，成员间会对 IP 有分歧；本方案 `group_seeds` 和 `local_address` 直接写死 IP，而 `report_host` 写容器名——需要注意 MySQL 向其他成员汇报 `MEMBER_HOST` 时用的是 `report_host`。",
   "practice": "- `base-mgr.cnf`：`skip_name_resolve = ON`；`loose-group_replication_local_address = \"172.31.3.11:33061\"` 与 `ip_allowlist` 全用 IP（`nodes/mysql-a-m.cnf`）。\n- `deploy/mysql/nodes/mysql-a-m.cnf`：`report_host = mysql-a-m`。`ha_controller.py` 第 493 行从 `replication_group_members` 读到 `MEMBER_HOST` 后，拿它去 `connect(cand, ...)`——这依赖 `mysql-a-m` 这个主机名在 `data-net` 内嵌 DNS 中可解析。\n- `database-mnd.yaml` 7 个数据源全部用容器名（`jdbc:mysql://mysql-a-m:3306/...`），配合 HikariCP 连接池长连接；当 MySQL 容器重启换 IP 时，旧 TCP 连接已断开，连接池新建连接时重新做 DNS 查询获得新 IP。",
   "pitfalls": "- **容器名与 IP 混用的复制故障**：`ha_controller.py` 比较 `src != primary_host` 时（第 550 行），`src` 来自 `replication_connection_configuration.HOST`，而它是 `CHANGE REPLICATION SOURCE TO SOURCE_HOST=...` 原样保存的字符串。本方案两处都传容器名（`primary_host` 来自 `MEMBER_HOST`，由 `report_host` 指定为 `mysql-a-m`），所以字符串比较成立。如果一处用 IP 一处用主机名，会导致每次都误判“源不匹配”而无限重挂复制！\n- Java 应用若设置 `networkaddress.cache.ttl=-1`（永久缓存 DNS），后端容器换 IP 后应用永远连旧地址。",
   "extension": "- **K8s Headless Service**：StatefulSet（如 MySQL Operator）使用 Headless Service（ClusterIP: None）返回所有 Pod IP 列表，Pod 自身通过 `pod-name.svc-name.ns.svc.cluster.local` 获得稳定 FQDN——即便 Pod 重建 IP 变了，FQDN 不变，解决了 MGR `local_address` 固定 IP 的维护痛点。\n- **CoreDNS**：K8s 集群 DNS 核心，支持插件化 forward/rewrite，生产可开启 `autopath` 减少 DNS 查询延迟。",
   "source": "deploy/mysql/nodes/mysql-a-m.cnf, deploy/tools/ha_controller.py:550",
   "refs": [
    "compose-networks",
    "nginx-dynamic-dns",
    "mysql-paxos-xcom",
    "ha-replica-repoint"
   ]
  },
  {
   "id": "compose-volumes-tmpfs",
   "domain": "compose",
   "title": "Named Volumes、Bind Mounts 与 tmpfs 内存盘的取舍",
   "level": "基础",
   "tags": [
    "数据持久化",
    "Volume",
    "tmpfs"
   ],
   "summary": "持久业务数据用 Named Volumes，只读配置模板用 Bind Mounts，渲染后的含密配置与 keyFile 临时副本放 tmpfs（不落宿主机磁盘）。",
   "principle": "三种挂载方式的本质差异：\n\n1. **Named Volumes**（如 `mysql-a-m-data:/var/lib/mysql`）：由 Docker Engine 在宿主机 `/var/lib/docker/volumes/` 下统一管理生命周期，支持卷驱动（本地/ NFS / 云盘 CSI）。优势：与容器解耦、容器删了数据还在、跨平台一致性好、权限初始化友好（首次挂载空卷时 Docker 会把镜像内目标目录的属主/权限复制到卷上）。劣势：不直观知道具体宿主机路径（需 `docker volume inspect`）。\n2. **Bind Mounts**（如 `./deploy/mysql/conf/base-mgr.cnf:...:ro`）：直接映射宿主机文件/目录。优势：改配置 `git pull` 后立即可见；劣势：依赖宿主机路径、文件权限由宿主机决定、镜像内原目录被遮盖。\n3. **tmpfs 挂载**：在容器内挂载一块 **内存文件系统**（不落盘，容器销毁即消失）。适合两类场景：\n   - 存放运行期由 secret 渲染出的明文密码配置文件（如 `/tmp/ss-conf/*.yaml`、`/tmp/redis.conf`、`/tmp/exporter.cnf`），避免密码写入容器可写层（overlayfs 层文件在宿主机 `/var/lib/docker/overlay2` 可找到）；\n   - 存放权限要求苛刻的临时凭证（如 MongoDB keyFile 需要 `0400` + `mongodb` 属主，而 Docker Secret 默认 `0444 root:root` 改不了，在 tmpfs 里复制一份再改权限即可）。",
   "practice": "- Named Volumes：7 个 MySQL `*-data`、3 个 Mongo `*-data` 与 `*-config`（`/data/configdb` 是 MongoDB WiredTiger 配置服务器/副本集本地状态库目录，需一并持久化）、3 个 Redis 数据卷、3 个 Sentinel 数据卷（存可写的 `sentinel.conf`）、4 个 MinIO `*-data`、40 个命名卷在文件末尾声明。\n- Bind Mounts 全部 `:ro` 只读挂载配置与脚本（如 `./deploy/tools/...` 或 `./deploy/mysql/conf/...`），防止容器内进程篡改宿主机配置。\n- tmpfs 落地：`x-proxy-common` 挂 `/tmp`（渲染 `ss-conf`）、`x-redis-common` 挂 `/tmp`（渲染 `redis.conf` 0600）、`x-mongo-common` 挂 `/run/mongo-key`（`start-mongo.sh` 在此放 `chown mongodb + chmod 0400` 后的 keyfile）、`x-mysqld-exporter` 挂 `/tmp`（生成 0600 的 `exporter.cnf`）。",
   "pitfalls": "1. **把数据库 `dir` 指向 tmpfs**：如果 Redis 配置忘了写 `dir /data`，默认 `dir ./` 在 entrypoint 工作目录下——若工作目录恰好在 tmpfs 挂载点内，AOF/RDB 重启即丢。本方案 `redis.conf.template` 明确写了 `dir /data`，配置文件虽在 `/tmp/redis.conf` 但数据写到 `/data` 卷。\n2. **生产单机多容器不等于异地持久化**：Named Volume 仍躺在同一块宿主机硬盘上，宿主机磁盘损坏照样全丢（K1 风险）——所以数据库卷之上仍必须做物理备份。\n3. Windows/macOS Docker Desktop 的 Bind Mount 走 virtiofs/gRPC-FUSE 共享文件系统，I/O 性能比 Linux 原生 Named Volume 差很多，千万不要把 MySQL datadir  bind mount 到 `C:\\...`。",
   "extension": "- **SELinux**：在 RHEL/CentOS/Rocky 开启 SELinux 的宿主机上 bind mount 目录需加 `:Z` 或 `:z` 后缀（如 `./conf:/etc/app:ro,Z`），否则容器内进程读写报 `Permission denied` 且极易误判为 Linux 文件权限问题。\n- **tmpfs 大小限制**：Linux tmpfs 默认大小是物理内存的一半，Docker 可指定 `--tmpfs /tmp:rw,noexec,nosuid,size=64m`。`noexec` 选项能禁止在 tmpfs 中执行二进制，进一步防入侵者下载恶意程序执行（注意 Java/某些脚本解释器若从 tmpfs 加载原生库会受影响）。",
   "source": "docker-compose.yml:88-99, 164-166, 270-272, deploy/redis/conf/redis.conf.template",
   "refs": [
    "docker-secrets",
    "mongo-keyfile-auth",
    "redis-memory-aof-buf",
    "container-limits-security"
   ]
  },
  {
   "id": "docker-secrets",
   "domain": "compose",
   "title": "Docker Secrets 挂载机制、`_FILE` 约定与官方 Entrypoint `file_env`",
   "level": "进阶",
   "tags": [
    "Docker Secrets",
    "密钥管理",
    "官方镜像源码"
   ],
   "summary": "顶层 secrets 将宿主机文件以只读文件形式挂到容器 /run/secrets/<name>（默认 0444 root 可读），官方镜像用 *_FILE 环境变量配合 file_env 读取。",
   "principle": "在 **非 Swarm 的 Docker Compose** 模式下，`secrets:` 的实现非常朴素但有效：\n- Compose 解析顶层 `secrets:` 中的 `file: ./secrets/xxx`，在 `up` 创建容器时把宿主机文件内容挂载为容器内的独立小文件，路径默认为 `/run/secrets/<secret_name>`（`/run` 本身是 tmpfs）。\n- 默认权限为 `0444`（所有用户可读），属主 `root:root`。在非 Swarm Compose 下，`uid`/`gid`/`mode` 长语法字段会被接受但底层 bind-mount 实现上**权限/属主覆盖支持有限**（这也是 MongoDB keyFile 无法直接靠 Compose 改成 0400 的根因）。\n- 为什么比 `environment: MYSQL_ROOT_PASSWORD=xxx` 安全得多？环境变量会通过 `docker inspect`、容器内 `/proc/1/environ`、崩溃日志 dump 和子进程继承永久暴露，而且常被人顺手写进 Git；挂载文件不会出现在 `docker inspect` 的 `Env` 数组里（不过能 `docker exec` 进容器的 root 仍能 cat，所以还要配合非 root 运行与最小权限）。\n\n官方镜像的统一约定是 **`file_env` 函数**：`MYSQL_ROOT_PASSWORD_FILE`、`MONGO_INITDB_ROOT_PASSWORD_FILE`、`GF_SECURITY_ADMIN_PASSWORD__FILE`（Grafana 是双下划线 `__FILE`）。Docker 官方 entrypoint 源码里的 `file_env` 逻辑是：若 `VAR_FILE` 非空则 `var=\"$(cat \"$fileVar\")\"`，同时 `unset \"$fileVar\"`，最后以普通用户重新 `exec gosu mysql` 运行——由于文件是 0444，mysql 非特权用户同样能 cat 到内容。",
   "practice": "- 顶层声明 12 个 secrets（`docker-compose.yml:1039-1063`），全部指向 `./secrets/` 下的本地文件，由 `deploy/scripts/init-secrets.sh` 用 `openssl rand -hex 24` 随机生成（Mongo keyFile 用 `openssl rand -base64 700` 去除换行）。\n- MySQL 使用 `MYSQL_ROOT_PASSWORD_FILE`（42 行），Mongo 使用 `MONGO_INITDB_ROOT_PASSWORD_FILE`（155 行），Grafana 使用 `GF_SECURITY_ADMIN_PASSWORD__FILE`（931 行）。\n- 不支持 `_FILE` 的官方镜像/自建工具怎么办？统一在 entrypoint wrapper 里 `cat /run/secrets/xxx`：如 Redis `tr -d '\\r\\n' < /run/secrets/redis_password`、mysqld-exporter 渲染成 `/tmp/exporter.cnf`、ShardingSphere-Proxy 的 `proxy-entrypoint.sh` 用 `sed` 替换 `__MYSQL_APP_PASSWORD__` 占位符。\n- 12 个 secret 中 4 个业务密码通过 `target:` 改名映射给 Spring Boot（见下一节点）。",
   "pitfalls": "- **密码文件末尾换行**：用 `echo \"pass\" > file` 生成的密码末尾带 `\\n`，某些组件 `cat` 后不 trim 导致认证莫名失败。脚本里统一 `tr -d '\\r\\n'` 或 Python `.strip()`（见 `mysql_common.py:14`）防御。\n- **提交真实 `secrets/` 到 Git**：本方案 `.gitignore` 已忽略 `secrets/` 和 `.env`，`secrets/README.md` 除外。一旦误提交并 push，改 `.gitignore` 不能清除历史，必须轮换密码并用 `git filter-repo` 清史。\n- Swarm 与 Compose 区别：只有 Docker Swarm 模式下 secrets 才由 Raft 日志加密存储、通过 overlay 网络按需分发到节点 tmpfs；普通 Compose 就是宿主机文件 bind mount。",
   "extension": "- **企业级密钥管理演进**：HashiCorp Vault Agent Injector（sidecar 定时渲染短期租约密码到 tmpfs 并支持自动续租）、AWS Secrets Manager CSI Driver（`secrets-store.csi.k8s.io`）、外部密钥 Operator（External Secrets Operator 同步云 KMS 到 K8s Secret）。核心思想都是：**应用侧无感知文件读取 + 定期自动轮换 + 审计日志**。",
   "source": "docker-compose.yml:42, 155, 931, 1039-1063, deploy/scripts/init-secrets.sh",
   "refs": [
    "configtree-spring",
    "security-secret-lifecycle",
    "mongo-keyfile-auth",
    "compose-volumes-tmpfs"
   ]
  },
  {
   "id": "configtree-spring",
   "domain": "compose",
   "title": "Spring Boot 3 `configtree` 密钥注入与属性宽松绑定优先级",
   "level": "进阶",
   "tags": [
    "Spring Boot 3",
    "configtree",
    "配置优先级"
   ],
   "summary": "通过 `SPRING_CONFIG_IMPORT=optional:configtree:/run/secrets/` 把 secret 文件内容直接映射成 Spring Environment 属性，配合 `target:` 改文件名实现标准属性名注入。",
   "principle": "Spring Boot 的配置抽象是 `Environment`，由多个 `PropertySource` 按优先级顺序排列（命令行参数 > `SPRING_APPLICATION_JSON` > 操作系统环境变量 > Java 系统属性 > `application.yml` 外部配置 > 配置文件内的 `spring.config.import` 导入源 > `application.yml` 默认值）。\n\n`configtree:` 是 Spring Boot 2.4+ 引入的 **ConfigData 导入器**：它把指定目录下的每个普通文件视为一个属性项——**文件名 = 属性名，文件内容（去掉首尾空白） = 属性值**。目录嵌套则拼接为路径前缀（如 `/run/secrets/spring/datasource/password` 会变成 `spring.datasource.password`）。\n\n这里有个巧妙的工程映射：Docker Compose secret 在宿主机上的文件名是 `mysql_app_password`，挂载到 `/run/secrets/mysql_app_password` 并不是 Spring 认识的属性名。Compose 长语法支持：\n```yaml\nsecrets:\n  - source: mysql_app_password\n    target: spring.datasource.password\n```\n这样容器里出现的文件就叫 `/run/secrets/spring.datasource.password`，`configtree:` 一读取，正好对应 `spring.datasource.password`！同理映射出 `spring.data.redis.password`、`spring.data.mongodb.password` 和自定义的 `meinian.minio.secret-key`（对应 `application.yml` 里的 `${meinian.minio.secret-key}`）。\n\n同时非密码类配置用 Spring Boot 的 **Relaxed Binding（宽松绑定）环境变量规则**：把驼峰属性转大写、点号换下划线（`spring.datasource.url` → `SPRING_DATASOURCE_URL`）。环境变量优先级高于 `configtree:` 导入源，因此 `environment` 管非敏感地址，secret 管密码，分工清晰不冲突。",
   "practice": "- `docker-compose.yml:806`：`SPRING_CONFIG_IMPORT: \"optional:configtree:/run/secrets/\"`。`optional:` 前缀很重要：当本地开发没挂 secret 目录时不至于启动直接抛 `ConfigDataException`。\n- `825-833`：4 组 `source` / `target` 映射，分别对应 MySQL 数据源、Redis、MongoDB 和 MinIO 密钥。\n- `804-816`：`JAVA_TOOL_OPTIONS` 设置 JVM 内存比例，`SPRING_DATASOURCE_URL` 指向 `jdbc:mysql://haproxy-proxy:3307/...`，`SPRING_DATA_REDIS_SENTINEL_MASTER/NODES` 指向 Sentinel，`SPRING_DATA_MONGODB_AUTHENTICATION_DATABASE` 指向 `mnd_health`（保证 Mongo 用户在业务库认证通过）。",
   "pitfalls": "1. **误以为 `target` 可以改变容器内挂载目录位置**：`target: spring.datasource.password` 是相对于 `/run/secrets/` 的文件名，Compose 会自动拼成 `/run/secrets/spring.datasource.password`。\n2. **YAML 中大小写混写属性名**：文件名必须是小写 kebab/camel 的 canonical form（如 `spring.datasource.password`），不要写成 `spring.datasource.PASSWORD`，否则 `configtree` 属性源可能匹配不上（宽松绑定对文件名大小写敏感度高于环境变量）。\n3. Spring Boot 内部若同时存在 `spring.data.mongodb.uri` 和拆散的 `host/port/username` 属性，`uri` 优先级更高且会覆盖其他字段——本方案只配拆散字段，避免互斥冲突。",
   "extension": "- **Spring Cloud Kubernetes ConfigMap/Secret PropertySource**：K8s 环境下更原生的是 `spring.config.import=kubernetes:`，直接通过 API Server 读取并支持事件热刷新（`@RefreshScope`）。\n- **其他语言的等价方案**：Go 常用 `viper` 或 `a8m/envsubst` 启动前渲染 env；Node.js 用 `dotenv` 或自己读 `/run/secrets`；Java 之外的语言读 Docker Secret 最通用的模式就是“读文件 + trim”。",
   "source": "docker-compose.yml:806-833",
   "refs": [
    "docker-secrets",
    "mongo-user-authsource",
    "redis-sentinel-persist-client",
    "security-secret-lifecycle"
   ]
  },
  {
   "id": "container-entrypoint",
   "domain": "compose",
   "title": "Entrypoint、PID 1 信号处理、`exec` 与非 root 降权",
   "level": "基础",
   "tags": [
    "Entrypoint",
    "信号",
    "su-exec/gosu",
    "非root"
   ],
   "summary": "用 exec 数组形式和 shell 内 `exec` 替换让真正的业务进程成为 PID 1，正确接收 docker stop 的 SIGTERM；wrapper 以 root 做初始化后降权运行服务。",
   "principle": "Linux 容器的 PID 1 不是一个普通的进程——**内核不对 PID 1 执行默认信号终止处理**（如果进程没有显式注册 SIGTERM 信号处理器，`kill -TERM 1` 不会杀死它！）。所以：\n\n1. **Shell 形式 vs exec 形式**：\n   - 错误：`entrypoint: python /app/main.py`（Compose 会走 `/bin/sh -c`），PID 1 是 `sh`，`docker stop` 发 SIGTERM 给 `sh`，Python 进程收不到，10 秒后 Docker 直接 `SIGKILL` 强杀（MySQL 未正常关闭可能触发下次崩溃恢复，应用可能正在写文件被腰斩）。\n   - 正确：`entrypoint: [\"/bin/sh\", \"-c\"]` + 末尾 `exec \"$0\" \"$@\"` 或 `exec /bin/mysqld_exporter ...`（见本方案 mysqld-exporter wrapper），`exec` 系统调用用新程序镜像替换当前 shell 进程，**保持 PID 不变**，业务进程直接成为 PID 1。\n2. **Root 初始化 + 降权模式（Wrapper 模式）**：很多运维初始化（`chown -R mysql:mysql /data`、复制 keyFile 到 tmpfs 后 `chmod 0400`、生成配置文件）需要 root 权限，但长期运行的服务进程不应是 root。标准做法：\n   - Docker 官方 MySQL entrypoint：root 启动 → 初始化数据目录 → `exec gosu mysql mysqld ...`。\n   - 本方案 Redis `start-redis.sh`：`chown -R redis:redis /data` → `exec su-exec redis redis-server ...`（`su-exec` 是 Alpine 下极轻量的 C 实现 setuid 工具，替代 gosu，无额外依赖）。\n   - Python HA 工具镜像：直接在 Dockerfile 里写 `USER 10001:10001`，容器启动就是非 root，连 wrapper 都省了（最安全，前提是挂载卷权限允许写）。\n3. **`docker stop` 完整过程**：向 PID 1 发 `SIGTERM` → 等待 `stop_grace_period`（默认 10s）→ 仍未退出则发 `SIGKILL`。`ha_controller.py` 显式 `signal.signal(signal.SIGTERM, _stop)` 设置退出标志并优雅关闭 HTTP 服务。",
   "practice": "- `start-redis.sh:667-673`：`run_as_redis` 函数先 `chown /data`，判断 `$(id -u) = 0` 则用 `exec su-exec redis \"$@\"`，非 root 则直接 `exec \"$@\"`；Sentinel 分支（687 行）同样 `exec su-exec redis redis-sentinel /data/sentinel.conf`。\n- `start-mongo.sh:725`：wrapper 复制完 keyFile 后执行 `exec /usr/local/bin/docker-entrypoint.sh mongod ...`——把控制权交回 MongoDB 官方 entrypoint（官方脚本内部会继续 `exec mongod` 并完成 `chown`），链式复用而非重写官方逻辑。\n- `proxy-entrypoint.sh:902`：`exec /opt/shardingsphere-proxy/bin/start.sh ...`，官方 `start.sh` 中因环境变量 `IS_DOCKER` 非空而走 `exec $JAVA ...` 前台分支（`docker-compose.yml:226` 显式设置 `IS_DOCKER: \"true\"`）。\n- `alertmanager`（899-904 行）与 `mysqld-exporter`（259-266 行）：生成 tmpfs 配置后 `exec` 主二进制。",
   "pitfalls": "- **Alpine `/bin/sh` 是 BusyBox ash，不是 bash**：挂载 `#!/usr/bin/env bash` 的脚本到 Alpine 镜像（如 Redis alpine、HAProxy alpine）会报 `not found`（若 bash 未安装）。本方案 `start-redis.sh` 第一行特意写 `#!/bin/sh` 并避免 bashism（如数组），而 `mongo-init.sh` 用 bash 的是 Debian 系 `mongo:7.0` 镜像。\n- **僵尸进程问题**：PID 1 若是自己写的简单 Python/shell 程序而不回收子进程，僵尸进程会堆积。可加 Compose `init: true`（注入 `docker-init` tini 作为 PID 1 负责回收与转发信号）。",
   "extension": "- **K8s 中对应机制**：Pod 的 `securityContext: {runAsNonRoot: true, runAsUser: 10001, allowPrivilegeEscalation: false, capabilities: {drop: [\"ALL\"]}}`。其中 `allowPrivilegeEscalation: false` 就等价于本方案广泛使用的 `security_opt: [no-new-privileges:true]`（通过 Linux `PR_SET_NO_NEW_PRIVS` prctl 禁止 setuid 二进制提权）。",
   "source": "deploy/redis/scripts/start-redis.sh:1-15, deploy/shardingsphere/proxy-entrypoint.sh:100-103, deploy/tools/Dockerfile",
   "refs": [
    "compose-yaml-merge",
    "container-limits-security",
    "mysql-innodb-mgr-constraints",
    "security-defense-depth"
   ]
  },
  {
   "id": "container-limits-security",
   "domain": "compose",
   "title": "资源限额、JVM 容器感知、日志轮转与 `$$` 转义安全基线",
   "level": "进阶",
   "tags": [
    "资源治理",
    "cgroup",
    "JVM",
    "日志轮转",
    "安全加固"
   ],
   "summary": "`deploy.resources.limits` 在 Compose 下通过 cgroup 生效，JVM 通过 RAMPercentage 自适应；统一 50m×5 日志轮转防磁盘打满，`no-new-privileges` 防提权。",
   "principle": "**1. 资源限制的底层实现（cgroups）**：\nDocker Compose 非 Swarm 模式下同样支持 `deploy.resources.limits`（这一点与很多人的印象相反：`deploy.replicas` 在非 Swarm 下不支持，但 `limits` 和 `reservations` 会被 Compose 翻译成 `docker run --cpus --memory` 传给 cgroup 控制器）。`cpus: \"2.0\"` 限制 CPU 配额（cpu.cfs_quota_us / cpu.max）；`memory: 2G` 限制内存上限（memory.limit_in_bytes / memory.max），一旦进程超过限制且回收无效，内核 OOM Killer 会直接杀掉容器内进程。\n\n**2. JVM 容器内存感知（JDK 8u191+ / JDK 11+）**：\nJava 进程如果 `-Xmx` 写死 4G，而容器限额只有 1.5G，JVM 在堆涨到 4G 之前就会先被 cgroup OOM 杀掉！现代 JDK 默认开启 `UseContainerSupport`，按容器内存百分比算堆：\n- ShardingSphere-Proxy 官方脚本读取 `CGROUP_MEM_OPTS`，本方案设为 `-XX:InitialRAMPercentage=60.0 -XX:MaxRAMPercentage=60.0`——1536M 限额 × 60% ≈ 921M 堆上限，剩下 40%（约 600M）留给堆外内存（Netty Direct Buffer、Metaspace、线程栈、JIT 编译缓存）。\n- `app` 服务通过 `JAVA_TOOL_OPTIONS: \"-XX:InitialRAMPercentage=50.0 -XX:MaxRAMPercentage=70.0 ...\"` 传入——`JAVA_TOOL_OPTIONS` 是 JVM 启动器自动读取的环境变量，**无需修改后端镜像的 Dockerfile ENTRYPOINT 也能生效**，非常适合运维注入调优参数。\n\n**3. 日志与磁盘保护**：\nLinux 默认 `json-file` 日志驱动把容器 stdout/stderr 写进 `/var/lib/docker/containers/<id>/<id>-json.log`，**默认无大小上限**——一旦应用死循环打印异常或开了 SQL 日志，几小时就能把宿主机磁盘写满导致全站 MySQL/Mongo 宕机。统一配置 `max-size: \"50m\"`、`max-file: \"5\"`、`compress: \"true\"`（压缩归档历史日志）把单容器日志限制在 250MB 左右。\n\n**4. `$$` 转义与配置验证**：\nCompose 在解析 YAML 时会做变量插值（`${VAR}`），想给容器内部 shell 留一个 `$` 必须写成 `$$`。注意 `docker compose config` 输出里依然显示 `$$`（这是供二次传给 compose 时还原的转义形式），不代表运行时错。",
   "practice": "- 全栈几乎所有服务都配置了 `logging: *default-logging`（25-30 行）与 `security_opt: [no-new-privileges:true]`（32-34 行）。\n- `global.yaml` 同步关闭 `sql-show: false`（注释说明：生产关闭 SQL 明文日志，防止体检敏感信息泄露及磁盘打满，需排查时用 DistSQL 在线开启）——这是“应用配置层 + 容器日志层”双重防打满。\n- 典型内存预算：Redis `REDIS_MAXMEMORY=384mb` 对应容器 limit `768M`（2 倍关系防 AOF 缓冲 OOM）；ZK `512M`、Sentinel `128M`、HAProxy `256M`、MySQL 每节点 `2G`（buffer pool 命令行覆盖为 512M）。\n- `.gitattributes` 配置 `*.sh text eol=lf`（以及 `.yml`/`.yaml`/`Dockerfile` 等），强制 Windows Git checkout 时保留 LF 换行，配合根目录 `.gitignore` 忽略 `secrets/` 与 `.env`。",
   "pitfalls": "- **堆内存 + 直接内存 + 线程栈超出 limit**：Proxy `proxy-frontend-executor-size: 32`、`kernel-executor-size: 32` 等 Netty/Java 线程默认栈大小约 1MB/线程，加上堆外缓冲区，预留 40% 堆外空间是必要的。\n- **`ports` 绑定公网的风险**：`ports` 左边如果不写 `127.0.0.1`，默认绑 `0.0.0.0` 所有网卡，云服务器安全组一旦放行 3306/6379/27017，数据库直接暴露公网被勒索。本方案 `BIND_IP` 默认 `127.0.0.1`（仅 HTTPS 443 在未设 BIND_IP 时回退 `0.0.0.0`）。",
   "extension": "- **cgroup v2 与 PSI（Pressure Stall Information）**：现代 Linux 内核（5.2+）cgroup v2 提供 CPU/IO/Memory 压力停滞指标，Prometheus 可据此更早发现资源争抢而非等 OOM。\n- **资源配额计算方法**：生产容量规划通常按“基线 RSS × 1.3 + 峰值突发缓冲”设定 limit，CPU limit 不宜对延迟敏感型数据库卡得过死（CPU 节流 `cpu.stat throttled` 会造成 P99 延迟突刺——有时给内存硬 limit、给 CPU 较高 limit 或只配 requests 更稳）。",
   "source": "docker-compose.yml:25-34, 107-111, 228, 804, deploy/shardingsphere/conf/global.yaml",
   "refs": [
    "redis-memory-aof-buf",
    "security-defense-depth",
    "ss-pool-failfast",
    "nginx-ratelimit-headers"
   ]
  },
  {
   "id": "mysql-repl-evolution",
   "domain": "mysql",
   "title": "MySQL 高可用演进：异步复制 → 半同步复制 → MGR 组复制",
   "level": "基础",
   "tags": [
    "主从复制",
    "半同步",
    "MGR",
    "演进史"
   ],
   "summary": "异步复制简单但有丢数据风险（RPO>0）；半同步解决提交前确认但主库故障仍需外部工具切主；MGR 用 Paxos 多数派共识把复制、认证与自动选主内聚到 MySQL 内核。",
   "principle": "1. **传统异步主从复制（Async Replication）**：主库事务提交并写 binlog 后立即返回成功给客户端，不等待任何从库确认。Dump 线程异步把 binlog 推给从库 IO 线程写入 relay log，SQL 线程回放。优点是主库性能几乎无损；致命缺点是主库宕机且未同步事务丢失（RPO > 0），且需要外部组件（MHA、Orchestrator、Keepalived+脚本）判断主库死活并执行 `CHANGE MASTER`——原课程 9 容器方案（PRD K1–K3 背景）正是停在这一代架构。\n2. **半同步复制（Semi-Sync Replication，插件 `rpl_semi_sync_master`）**：主库事务在提交阶段把 binlog 写到存储引擎后、向客户端返回 ACK 前，阻塞等待至少 `rpl_semi_sync_master_wait_for_slave_count` 个从库确认已收到 relay log。解决了“提交后立刻宕机丢事务”的问题，但注意：\n   - 等待超时（`rpl_semi_sync_master_timeout`）后自动退化为异步复制，不会一直卡死；\n   - 它**不解决自动选主**（从库 relay log 可能还没回放完），仍需 Orchestrator/Keepalived 等外部工具；\n   - 半同步认证发生在 binlog 写盘、InnoDB commit 之前（AFTER_SYNC 模式）而非存储引擎提交后。\n3. **MGR（MySQL Group Replication，组复制，5.7.17 引入、8.0 成熟）**：把复制协议升级为基于 **Paxos（MySQL 自研 XCom 实现）的组通信**——事务在本地执行后不立即提交，而是打包写入集（write-set）广播给全组，多数派成员收到并完成 **冲突认证（Certification）** 后才允许提交。组内成员内置故障检测与自动选主，主库宕机由多数派在线成员自动推举新主。",
   "practice": "本方案采用 **“3 节点 MGR（强一致写） + 4 个传统异步只读副本（横向读扩展）”** 的混合架构：\n- `mysql-a-m`（172.31.3.11）、`mysql-b-m`（.12）、`mysql-quorum`（.13）跑 MGR 单主模式（`base-mgr.cnf`），替代原课程的“主+从+独立仲裁容器（mysql_arbitrator）”。注释明确说明：这里 `mysql-quorum` 是一个**拥有完整 InnoDB 数据的真实成员**（低 `member_weight=60`），而不是只投票不存数据的空仲裁节点，因此容灾时它本身就能被提升为新主继续承载写入。\n- 4 个异步副本 `mysql-a-s1/s2`、`mysql-b-s1/s2`（.14–.17）不加入 Paxos 组，异步复制当前 MGR PRIMARY 的 binlog，供读流量分流。",
   "pitfalls": "- 认为“半同步复制 + 双主互备”就能高枕无忧：双主互备若不限制写入口，两边同时自增主键冲突（`auto_increment_increment` 处理不当）、DDL 不兼容或网络分区双写会导致数据撕裂（脑裂），事后只能人工对账合并。\n- 认为 MGR 天然 0 延迟：`BEFORE_ON_PRIMARY_FAILOVER` 只保证切主后新主不丢已认证事务，日常事务提交仍需跨网络 Paxos 往返（RTT），延迟高于纯异步本地提交。",
   "extension": "- **同赛道其他方案对比**：Galera Cluster（MariaDB / Percona XtraDB Cluster，多主同步复制、 certification 冲突检测鼻祖）、InnoDB Cluster（MGR + MySQL Shell + MySQL Router 官方全家桶）、Vitess（YouTube 开源分片中间层，底层异步复制 + etcd 选主）、TiDB（Go 实现 Raft + 分布式 KV，彻底抛弃单机 MySQL 架构）。",
   "source": "docker-compose.yml:324-376, deploy/mysql/conf/base-mgr.cnf",
   "refs": [
    "mysql-paxos-xcom",
    "mysql-single-primary",
    "mysql-consistency-level",
    "mysql-async-replica-readonly"
   ]
  },
  {
   "id": "mysql-paxos-xcom",
   "domain": "mysql",
   "title": "MGR 共识协议 XCom（Paxos 变体）与法定人数 Quorum",
   "level": "进阶",
   "tags": [
    "Paxos",
    "XCom",
    "Quorum",
    "33061"
   ],
   "summary": "MGR 用基于 Paxos 的 XCom 在组通信层（33061 端口）对事务达成一致，3 节点允许坏 1 个，2 节点或单节点无法形成多数派拒绝写入。",
   "principle": "**Quorum（法定人数）公式**：`Q = floor(N / 2) + 1`。N=3 时 Q=2；N=5 时 Q=3。任何写决策必须获得至少 Q 个成员同意。两个不同的多数派集合必然有交集（`Q + Q > N`），因此系统不会同时出现两个“合法多数派”各自选出不同的主库——这就是多数派共识防止网络分区脑裂的数学根基。\n\nMySQL MGR 底层使用 **XCom**（eXtended Communication，一种 Paxos 的高性能广播优化实现）：\n1. 事务在 PRIMARY 本地执行到提交前，生成事务的 **写入集（Write Set：修改行的主键/唯一键哈希集合）** 与 binlog 事件包。\n2. 通过 XCom 向全组广播（组通信监听端口 **33061**，与客户端 SQL 端口 3306 完全独立）。\n3. 全组成员在本地进行 **冲突认证（Certification）**：检查该事务修改的行在本节点是否已经存在更新的 GTID 版本（基于 `transaction_write_set` 与已提交事务的 write-set 做冲突比较）。\n4. 大多数成员同意且通过认证后，事务进入各成员回放/提交流程；PRIMARY 收到多数派 ACK 后向客户端返回成功。\n\n**组退出与离线保护参数**：\n- `group_replication_exit_state_action = READ_ONLY`：当节点因失去多数派联系或被踢出而离开组时，自动把自己设为 `read_only`（8.0 默认 `OFFLINE_MODE` 或 `READ_ONLY` 可配）。设成 `READ_ONLY` 而非放任可写至关重要——否则网络分区里落单的小组成员还在收应用写入，就会分裂出一份不可调和的数据。\n- `group_replication_member_expel_timeout = 60`：成员失联后先怀疑（suspect），60 秒宽限期内不立即踢出，超时才从成员列表驱逐（避免短暂网络抖动导致成员频繁进出）。",
   "practice": "- `base-mgr.cnf`：`loose-group_replication_group_seeds = \"172.31.3.11:33061,172.31.3.12:33061,172.31.3.13:33061\"`，`ip_allowlist = \"172.31.3.11,172.31.3.12,172.31.3.13\"`（IP 白名单只允许组内三台通信，8.0.22+ 替代废弃的 `ip_whitelist`），`group_replication_local_address` 写在各节点 `99-node.cnf` 用 `IP:33061`。\n- `group_replication_flow_control_mode = QUOTA`（流控模式）：当从成员认证队列堆积超过阈值（`flow_control_certifier_threshold = 25000` 个事务）时，通知写节点放慢事务产生速度，防止从库被写爆后复制延迟无限拉大。\n- `ha-controller` 的 `find_primary()` 逻辑要求 `MEMBER_STATE == \"ONLINE\"` 且 `MEMBER_ROLE == \"PRIMARY\"` 且实测 `read_only=0` 才认定为可写主库——正好与 `exit_state_action=READ_ONLY` 配合，即使网络抖动节点还没被彻底驱逐，一旦失去写资格（`read_only=1`）也不会被路由写流量。",
   "pitfalls": "- 容器内 MGR 只暴露/连通 3306 忘了 33061：所有节点 SQL 都能连上，但组通信不通，成员永远处于 `OFFLINE`/`RECOVERING` 然后超时 `ERROR`。在自定义 bridge 内 33061 默认同网络互通，跨物理机时必须开放防火墙 TCP 33061（或自定义 `local_address` 端口）。\n- 试图给 MGR 部署 2 个数据节点“省一台服务器”：2 节点挂 1 个就只剩 1 票，达不到 Quorum=2，整个组拒绝写入，可用性反而比单机还差！这就是高可用集群几乎总是奇数台的根本原因。",
   "extension": "- **Raft vs Paxos**：Raft 强调可理解性（先强 Leader 选举再日志复制，日志连续性约束强），etcd、Consul、TiKV、MongoDB 副本集都用 Raft 或其变体；XCom 基于 Multi-Paxos 并针对广播做了优化，允许任意成员接收写请求转发给主（单主模式下非主成员收到写会自动 forward 或直接拒绝，取决于参数配置）。",
   "source": "deploy/mysql/conf/base-mgr.cnf:32-48, deploy/tools/ha_controller.py:493-500",
   "refs": [
    "mysql-single-primary",
    "mysql-repl-evolution",
    "zk-ensemble-quorum",
    "cap-theorem-ha"
   ]
  },
  {
   "id": "mysql-single-primary",
   "domain": "mysql",
   "title": "单主模式 vs 多主模式、写冲突认证与 `member_weight` 选主优先级",
   "level": "进阶",
   "tags": [
    "single-primary",
    "member_weight",
    "冲突认证",
    "自动选主"
   ],
   "summary": "单主模式只在一个节点开放写避免写冲突，切主时按 member_weight 高者优先（同权重再比 server_uuid 字典序）；多主模式需处理跨节点写同一行的冲突回滚。",
   "principle": "**单主模式（Single-Primary Mode）**：\n`group_replication_single_primary_mode = ON` 且 `enforce_update_everywhere_checks = OFF`。只有组内当前 PRIMARY 可写（其余成员自动置 `super_read_only=ON`）。应用/Proxy 只需知道“当前谁是主”，无并发写冲突烦恼，适合绝大多数 OLTP 业务（如体检预约下单）。当主库宕机被判定故障后，剩余 ONLINE 成员按规则自动选新主并放开 `read_only`。\n\n**自动选主（Failover Election）优先级顺序**（MySQL 8.0）：\n1. `MEMBER_ROLE = PRIMARY` 的唯一候选人由存活成员内部推举，比较顺序通常是：\n   - 先看 `group_replication_member_weight`（取值 0–100，默认 50）**权重高者优先**；\n   - 权重相同时比较 `server_uuid`（默认按字典序小者优先，8.0.14+ 行为；部分版本早期是 OS 排序或字典序，运维上不要依赖默认值，显式设权重）。\n2. 新主选出后，旧主可能还有已认证但尚未在新主回放完的事务，新主**必须先把这些 backlog 应用完才开放写**（取决于一致性级别设置）——这就是 K4 问题的关键。\n\n**多主模式（Multi-Primary Mode）**：所有成员 `read_only=0` 都可写，事务在组内做 write-set 冲突认证；如果节点 A 和节点 B 同时改同一行，认证冲突时**只有一个事务提交成功，另一个事务被回滚（Rollback）**，应用会收到死锁/冲突类错误需要重试。适合地理分散多活写入，但对应用幂等与重试要求高。",
   "practice": "本方案 3 个 MGR 节点的权重显式拉开梯度（见 `deploy/mysql/nodes/*.cnf`）：\n- `mysql-a-m.cnf`：`member_weight = 100`（首选主库）\n- `mysql-b-m.cnf`：`member_weight = 80`（第二候选）\n- `mysql-quorum.cnf`：`member_weight = 60`（兜底候选，注释里说明由原 `mysql_arbitrator` 升级而来，数据完整但权重最低）\n\n同时 `base-mgr.cnf` 配置 `loose-group_replication_single_primary_mode = ON`、`loose-group_replication_enforce_update_everywhere_checks = OFF`、`loose-group_replication_consistency = BEFORE_ON_PRIMARY_FAILOVER`。",
   "pitfalls": "- **旧主恢复后“自动抢回主位”误解**：`member_weight` 只在选举发生时起作用。如果旧主 `mysql-a-m` 宕机后新主切到 `mysql-b-m`，之后 `mysql-a-m` 重启重新加回组，它默认**以 SECONDARY 角色加入**，不会立刻抢占回主库（避免主库来回震荡）；只有等下一次 `mysql-b-m` 故障或手动 `SELECT group_replication_set_as_primary('...')` 才按权重切换。\n- `ha_controller.py` 进程内记录 `LAST_PRIMARY` 并在变化时 `inc_metric(\"mnd_ha_primary_switches_total\")` 触发 Prometheus 切主告警——这就是为了感知非预期切主。",
   "extension": "- **手动切换主库（计划内运维）**：使用 UDF 函数 `SELECT group_replication_set_as_primary('member_uuid')`（可在目标成员上执行 `SELECT group_replication_switch_to_single_primary_mode()` 等）。UDF 执行是阻塞式的，直到所有事务切换完成。\n- **无权重选主优化（8.0.27+）**：官方引入了基于节点最近执行事务吞吐量的更智能选主策略补充权重机制，减少把主库切给一个刚加入且 binlog 回放积压严重的节点。",
   "source": "deploy/mysql/nodes/mysql-a-m.cnf, deploy/mysql/conf/base-mgr.cnf:36-37",
   "refs": [
    "mysql-consistency-level",
    "mysql-paxos-xcom",
    "ha-primary-discovery"
   ]
  },
  {
   "id": "mysql-gtid-principle",
   "domain": "mysql",
   "title": "GTID 原理、GTID 集合区间表示与为什么它能救命",
   "level": "基础",
   "tags": [
    "GTID",
    "binlog",
    "主从定位"
   ],
   "summary": "GTID = source_uuid:transaction_id，是全局唯一的事务身份证；`gtid_executed` 记录服务器执行过的全部事务集合，用区间压缩表示，切换复制源无需找 binlog 文件位置。",
   "principle": "传统基于 **binlog 文件名 + 偏移量（如 `mysql-bin.000017, pos 491234`）** 的复制定位有一个致命缺陷：每个 MySQL 实例的 binlog 文件编号和字节位置是各自独立的。当主库从 A 切到 B 时，C 不能简单地拿“在 A 的 binlog.000017 位置 491234”去 B 上找——B 的文件编号可能只到 `.000009`，强行接上轻则漏事务，重则重复执行导致主键冲突。\n\n**GTID（Global Transaction Identifier，全局事务标识符）** 解决了这个拓扑无关问题：\n- 格式：`GTID = 3E11FA47-71CA-11E1-9E33-C80AA9429562:23`（执行该事务的 server_uuid + 该服务器单调递增的事务序号）。\n- MySQL 服务器维护几个关键 GTID 集合变量：\n  - `@@global.gtid_executed`：**本服务器已执行提交**的所有事务集合（存于 binlog 或 `mysql.gtid_executed` 表中，重启不丢）。\n  - `@@global.gtid_purged`：已从 binlog 中被 purge 清理掉的事务集合。\n  - `Retrieved_Gtid_Set`（副本视角）：IO 线程从源端下载到 relay log 的 GTID 集合。\n- **字符串编码格式**：`uuid:1-10:12-20,uuid2:1-5:8`——冒号分隔，第一个冒号前是 UUID，后续每段是闭区间 `start-end` 或单值 `n`，多个 UUID 块用逗号分隔。\n- 开启 GTID 需同时设置 `gtid_mode = ON` 与 `enforce_gtid_consistency = ON`（禁止 `CREATE TABLE ... SELECT` 非事务性 DDL、`CREATE TEMPORARY TABLE` 在事务内等非幂等语句，保证事务严格可回放）。\n- 切换复制源时只需 `SOURCE_AUTO_POSITION=1`：副本把“我已经执行过的 GTID 集合”发给新源，新源从自己的 binlog 中挑出副本**还没执行过的差集**发送过来。天然幂等、自动跳过重复事务！",
   "practice": "- `base-mgr.cnf` 与 `base-replica.cnf` 都开启 `gtid_mode = ON`、`enforce_gtid_consistency = ON`、`binlog_format = ROW`（行级复制，MGR 强制要求 ROW 格式，因为写集认证基于行数据哈希）、`log_bin = mysql-bin`、`log_replica_updates = ON`。\n- `binlog_expire_logs_seconds = 604800`（保留 7 天 binlog）：binlog 过期清理后，对应事务记录转入 `gtid_purged`；若副本落后超过 7 天，源端 binlog 已被清理无法增量补数据，副本会报错（`1236` 主库 binlog 丢失错误），必须重做副本（MGR 用 Clone 插件自动全量克隆）。\n- `mgr_bootstrap.py` 第 230 行读取 `SELECT @@global.gtid_executed AS g` 用于自举前数据新旧比较；`point_replica`（315-320 行）使用 `SOURCE_AUTO_POSITION=1` 挂载异步副本。",
   "pitfalls": "- **GTID 为空 ≠ 无数据**：`gtid_executed` 只统计**开启 GTID 后记录到 binlog 的事务**。如果一个实例用 `mysql` 客户端导入了备份但导入会话关闭了 `sql_log_bin`，或数据文件直接拷贝（物理拷贝不会把 GTID 写进当前实例的 `gtid_executed` 除非额外设置 `gtid_purged`），会出现“磁盘上有数据但 gtid_executed 为空”的情况——这是误操作的经典事故源。\n- **`enforce_gtid_consistency=ON` 影响开发建表**：常见报错 `ERROR 1786 (HY000): Statement violates GTID consistency: CREATE TABLE ... SELECT`。",
   "extension": "- **匿名事务（Anonymous Transactions）**：`gtid_mode=OFF_PERMISSIVE` 或 `OFF_ON` 允许无 GTID 的事务混入，但 `AUTO_POSITION=1` 要求源端不能有未排序的匿名事务区间，否则报 `ER_AUTO_POSITION_REQUIRES_GTID_MODE_ON`。因此所有节点统一 `gtid_mode=ON` 是前提。\n- **GTID 与物理备份**：使用 Percona XtraBackup 恢复物理备份后，启动时 `gtid_executed` 会从备份元数据恢复的 `mysql.gtid_executed` 表自动恢复，不用手工设置，但要确认没有遗漏。",
   "source": "deploy/mysql/conf/base-mgr.cnf:24-31, deploy/tools/mgr_bootstrap.py:228-238",
   "refs": [
    "mysql-gtid-superset",
    "mysql-sqllogbin-account",
    "ha-replica-repoint",
    "mysql-distributed-recovery"
   ]
  },
  {
   "id": "mysql-gtid-superset",
   "domain": "mysql",
   "title": "GTID 超集/子集/分叉判定算法与 MGR 安全自举防“数据回退”",
   "level": "实战",
   "tags": [
    "GTID超集",
    "安全自举",
    "防数据回退",
    "算法"
   ],
   "summary": "集群全离线重启时绝不能让固定的 mysql-a-m 先 bootstrap：若它是数据较少的旧主，会自成一个新组导致其余有更新数据的节点拒绝加入或覆盖，必须只让 GTID 超集节点自举，分叉时拒绝盲启。",
   "principle": "这是原课程高可用部署最危险的一个坑（也是生产事故重灾区）：\n\n**事故场景还原**：`mysql-a-m` 原来是主库，写入了事务 T1–T10。它宕机后，`mysql-b-m` 被选为新主，又写入了事务 T11–T20（其中 T11–T15 是 `a-m` 宕机前还没同步到它的，T16–T20 是 `a-m` 恢复前新产生的）。此时整个集群断电重启（或者三节点组都退出后手动重启组）。\n- 如果脚本写死“永远先在 `mysql-a-m` 上执行 `START GROUP_REPLICATION` + `bootstrap_group=ON`”，`mysql-a-m` 就自成一个新组，它的组视图只有 T1–T10。接着 `mysql-b-m` 带着 T11–T20 尝试加入：MGR 发现组间 GTID 历史不兼容（`mysql-b-m` 拥有 `mysql-a-m` 从未见过的 `b-m-uuid:11-20`），`mysql-b-m` 无法直接通过增量恢复加入（若发生分叉还会触发 `super_read_only` 卡死、复制冲突甚至被迫重搭），结果应用连上的是只有旧数据的 `mysql-a-m`——**新写入的体检订单、支付状态“凭空消失”（静默回退）**！\n\n**数学判据**：比较两个 GTID 集合 A 与 B：\n- 若 `B ⊆ A` 且 `A ⊇ C`（候选者 A 是**所有存活节点 GTID 集合的超集**），则 A 包含了集群全部已知已提交事务，以 A 自举再让其他节点按 GTID 补齐，**零数据丢失**。\n- 若没有任何一个节点同时是其余所有节点的超集（例如 A 有 `uuid1:1-15` 而 B 有 `uuid2:1-15`，A 和 B 各缺对方 uuid 的区间——这就叫 **GTID 分叉 Divergence**），**必须立即停止自动化流程并报警（Fail-Closed），交由 DBA 人工核对哪条分支的事务真实有效、做数据合并补偿**，绝不能为了“自动恢复”而丢交易数据。\n\n**纯 Python 区间覆盖算法**（`mysql_common.py`）：\n1. `parse_gtid_set`：按逗号拆 UUID 块 → 按冒号拆区间 → 把单个数字 `n` 转成 `(n, n)` → 排序后合并相邻/重叠区间（`s <= last_end + 1` 则合并）。\n2. `_interval_covered((pos, end), haystacks)`：在有序且不重叠的候选区间列表中查找当前 `[pos, end]` 是否被完整覆盖。用一个游标 `pos` 从左向右推进，每找到一个 `s <= pos` 的区间就把 `pos` 推进到 `e + 1`；若游标超过 `end` 返回 True，若剩余区间左端点 `s > pos` 说明出现空洞返回 False。\n3. `gtid_superset(candidate, other)`：只要 `other` 的任一 UUID 的任一区间未被 `candidate` 覆盖，返回 False。",
   "practice": "- `deploy/tools/mysql_common.py:70-121` 实现了 `parse_gtid_set`、`_interval_covered`、`gtid_superset` 三个纯函数（不依赖 MySQL 驱动也能独立单元测试——本次交付前用 8 组测试用例验证了空集、单点、连续合并、跨 UUID 超集、分叉等边界，全部通过）。\n- `deploy/tools/mgr_bootstrap.py:213-268` `bootstrap_group_if_needed()`：\n  1. 先查是否已有任何节点处于 `ONLINE` 或 `RECOVERING`（避免把运行中的组当成离线组重新 bootstrap，造成双组冲突）。\n  2. 组全离线时读取 3 个 `MGR_HOSTS` 的 `@@global.gtid_executed`，计算 `safe_candidates = [h for h in MGR_HOSTS if all(gtid_superset(gtids[h], gtids[o]) for o in MGR_HOSTS)]`。\n  3. 若列表为空直接 `raise RuntimeError(\"GTID sets diverged ... refusing to bootstrap\")`，容器以非零码退出，下游 `service_completed_successfully` 不会放行 Proxy 启动——宁可启动失败也不服务错误数据！\n  4. 有安全候选者时，在 `seed` 上 `SET GLOBAL group_replication_bootstrap_group = ON`，在 `try...finally` 里 `START GROUP_REPLICATION` 后**立即恢复 `bootstrap_group = OFF`**（防止该节点以后重启时又意外自举），再依次对剩余节点 `START GROUP_REPLICATION`。\n- 同时所有节点 `base-mgr.cnf` 配置 `group_replication_bootstrap_group = OFF` 和 `group_replication_start_on_boot = OFF`，保证 mysqld 进程重启绝不擅自自举组。",
   "pitfalls": "- 判断“谁是主”用 `server_id` 大小或启动先后是不靠谱的，GTID 集合超集才是数据视角的真理。\n- `bootstrap_group` 不是一次性自动复位的参数，如果不在 `finally` 中关掉，后续普通重启也可能误触发“创建新组”。本方案在代码里用 `try { START } finally { bootstrap_group = OFF }` 兜底。",
   "extension": "- **运维手动恢复决策树（Group Recovery SOP）**：官方建议组全部退出后，先找“拥有最新 GTID 集合”的成员；若出现分叉（split-brain 产生过双写），用 `mysqlbinlog` 对比分叉区间的事务内容，把缺失分支中的增量 binlog 用 GTID 跳过脚本或手工重放到主分支后再自举。\n- **对比 Raft Leader 选举的日志新旧检查**：Raft 在投票时比较 `(last_log_term, last_log_index)` 二元组（终止任期大者胜，同任期索引大者胜），拒绝把票投给日志落后的候选人。MGR 自举选 GTID 超集节点与 Raft 的日志新旧检查是异曲同工的“宁缺毋滥”安全约束。",
   "source": "deploy/tools/mysql_common.py:70-121, deploy/tools/mgr_bootstrap.py:213-268",
   "refs": [
    "mysql-gtid-principle",
    "mysql-sqllogbin-account",
    "mysql-paxos-xcom",
    "ha-fencing-flapping"
   ]
  },
  {
   "id": "mysql-consistency-level",
   "domain": "mysql",
   "title": "MGR 五种事务一致性级别与 K4（EVENTUAL 丢事务/脏读）修复",
   "level": "进阶",
   "tags": [
    "一致性级别",
    "BEFORE_ON_PRIMARY_FAILOVER",
    "K4",
    "RPO"
   ],
   "summary": "MGR 默认 EVENTUAL 在切主后新主可能还没回放完已认证事务就开放写，导致旧数据覆盖/读取旧值；BEFORE_ON_PRIMARY_FAILOVER 保证切主先追平再服务。",
   "principle": "参数 `group_replication_consistency` 决定成员何时把远程已认证事务应用到本地存储引擎，有 5 个等级：\n\n1. **EVENTUAL**（默认）：事务提交后不保证立即在其他成员回放可见。切主（PRIMARY FAILOVER）时，如果新 PRIMARY 的 relay/认证队列里还有未应用完的已认证事务，新主**直接开放写**——后写入的事务可能基于旧状态执行（例如名额原本已扣减到 5，旧主已提交扣到 3 但新主还没回放，新主又卖出 2 份变 4 份，**超卖/数据覆盖**！），这就是 PRD K4 风险。\n2. **BEFORE_ON_PRIMARY_FAILOVER**（本方案选择）：平时仍是 EVENTUAL（不增加日常每笔写的事务延迟！），**仅在发生主库切换时**，新主在允许第一个客户端读写之前，先阻塞把队列中所有已认证旧事务应用完毕。这是“性能与切主安全”的黄金平衡点。\n3. **BEFORE**：任何事务在本地执行/读取前，先确保本地回放完所有排在前面的已认证远程事务（写后读一致性最强，日常读请求可能为追赶队列而延迟）。\n4. **AFTER**：事务在提交前必须等本事务已被全组应用完毕（保证本事务立即对组内所有成员读可见，但写延迟最高）。\n5. **BEFORE_AND_AFTER**：读写前后都强一致，延迟与开销最大。\n\n另外参数 `group_replication_consistency` 可以用 `SESSION` 级别单独设置（如某次对一致性要求极高的对账任务临时 `SET SESSION group_replication_consistency = 'BEFORE'`）。",
   "practice": "- `base-mgr.cnf:43`：`loose-group_replication_consistency = BEFORE_ON_PRIMARY_FAILOVER`，注释明确写“PRD K4：显式指定切主时新主先应用完旧主已认证事务，避免 EVENTUAL 下丢事务(RPO>0)”。\n- 配合 ShardingSphere-Proxy `database-mnd.yaml` 中的 `transactionalReadQueryStrategy: PRIMARY`：切主保护 + 事务内强制读主，双重杜绝“刚扣完名额/付完款读出来还是旧值”。\n- 双 1 持久化配合：`innodb_flush_log_at_trx_commit = 1`（每次事务提交 InnoDB redo log 刷盘）与 `sync_binlog = 1`（每次 binlog 刷盘）。这两者保证操作系统断电时单节点已提交事务不丢，否则即使 MGR 协议层不出错，新主本地 MySQL 崩溃重启也会回滚未刷盘事务。",
   "pitfalls": "- **混淆 RPO=0 的两个层面**：MGR 组内未提交事务在多数派认证阶段已经持久化到多数派成员的 **Paxos/XCom 日志（consensus 消息缓存）** 或 relay log，而不是主库本地 binlog。所以即使主库还没写本地 binlog 就断电，其余多数派成员仍能通过分布式恢复把这条已认证事务补进组里——但前提是客户端收到“提交成功”后，事务确实已达成多数派认证（MGR 满足这一点，这正是它比异步半同步更强的地方）。\n- 以为设了 `BEFORE_ON_PRIMARY_FAILOVER` 就可以完全不关心复制延迟：日常异步只读副本（`mysql-a-s1` 等）不受此参数保护，仍要靠 `ha-controller` 的 `MAX_REPLICA_LAG_SECONDS` 探活兜底。",
   "extension": "- **同步复制 vs 同步提交的语义差异**：Galera 使用虚拟同步（virtually synchronous）——复制与认证同步完成，但 InnoDB 落盘提交在各节点并行异步执行，因此 Galera 官方也强调跨节点读一致性需 `wsrep_sync_wait` 参数，理念与 MGR 的 BEFORE 级别一致。\n- 在应用中给“支付回调写库后立即查订单状态”的场景，除了 `PRIMARY` 路由策略，也可以用 ShardingSphere 的 Hint（`/* SHARDINGSPHERE_HINT: ... */` 或 `HintManager`）强制某条读走主库。",
   "source": "deploy/mysql/conf/base-mgr.cnf:43, deploy/shardingsphere/conf/database-mnd.yaml",
   "refs": [
    "mysql-paxos-xcom",
    "ss-transactional-read",
    "mysql-innodb-mgr-constraints",
    "cap-theorem-ha"
   ]
  },
  {
   "id": "mysql-distributed-recovery",
   "domain": "mysql",
   "title": "分布式恢复两阶段、Clone 插件与 `caching_sha2_password` 公钥认证",
   "level": "进阶",
   "tags": [
    "Clone插件",
    "分布式恢复",
    "replication_recovery",
    "caching_sha2_password"
   ],
   "summary": "新成员加入 MGR 先走分布式恢复：差集较小走增量 binlog 补发，差集过大走 Clone 插件物理全量克隆；认证默认用 caching_sha2_password，非 SSL 下需要 RSA 公钥交换。",
   "principle": "当一个成员执行 `START GROUP_REPLICATION` 加入组时，其角色进入 `RECOVERING`，经历 **分布式恢复（Distributed Recovery）** 两个阶段：\n\n**阶段一：选择捐赠者（Donor）并建立 `group_replication_recovery` 复制通道**\n- 新成员从组里挑一个在线捐赠者连接。这个专用复制通道名叫 `group_replication_recovery`（普通主从复制通道名是空字符串 `''`），必须提前配置好账号密码：`CHANGE REPLICATION SOURCE TO SOURCE_USER=..., SOURCE_PASSWORD=... FOR CHANNEL 'group_replication_recovery'`。\n\n**阶段二：状态传输（State Transfer）二选一**\n1. **增量恢复（Incremental Recovery）**：新成员与捐赠者比较 GTID。若新成员缺的 GTID 差集都能在捐赠者的 binlog 里找到，就通过 `group_replication_recovery` 通道拉取 binlog 增量回放，快且轻量。\n2. **全量克隆（Clone Plugin）**：若新成员是全新空库、GTID 缺口太大，或者捐赠者 binlog 已被 purge 找不到起点，MGR 自动触发 **Clone 插件**（8.0.17+ 原生集成）：\n   - 新成员先通过网络接收捐赠者 InnoDB 表空间物理页数据（**物理文件拷贝，速度极快**，通常几百 MB/s）；\n   - 克隆完成后新成员自动重启 mysqld，再进入第二阶段：把克隆时刻到当前最新组状态之间的新事务通过 `group_replication_recovery` 通道增量追平，最后转为 `ONLINE`。\n\n**认证加密细节（MySQL 8.0 默认认证插件 `caching_sha2_password`）**：\n- 它比旧的 `mysql_native_password`（8.0 中默认禁用）安全：快速通道用 SHA256 缓存，首次或密码变更需走完整认证（RSA 加密或 TLS 保护密码）。\n- **非 SSL 连接**时，客户端必须把密码用服务器公钥加密传输，或者请求服务器发送 RSA 公钥——JDBC 参数 `allowPublicKeyRetrieval=true` 与 SQL 参数 `GET_SOURCE_PUBLIC_KEY=1` 就是允许自动获取 RSA 公钥（否则报 `Public Key Retrieval is not allowed`）。生产开启 SSL 后可关闭该参数更安全。",
   "practice": "- `mgr_bootstrap.py:202-208` `setup_local_recovery_user_and_channel` 在 `SQL_LOG_BIN=0` 下创建 `repl` 账号后，配置通道：\n  `CHANGE REPLICATION SOURCE TO SOURCE_USER='repl', SOURCE_PASSWORD=..., SOURCE_AUTO_POSITION=1, GET_SOURCE_PUBLIC_KEY=1 FOR CHANNEL 'group_replication_recovery'`。\n- `point_replica`（普通异步副本）同样在 URL 中配 `GET_SOURCE_PUBLIC_KEY=1`；Proxy `database-mnd.yaml` 与 `app` 的 JDBC URL 都带 `allowPublicKeyRetrieval=true`（同时设置 `useSSL=false` 内网简化 TLS 配置，所以必须加该参数否则认证失败）。\n- 节点 `member_expel_timeout = 60` 决定了成员短暂离线多久内重新 `START GROUP_REPLICATION` 走轻量恢复而不用被当作全新节点踢出。",
   "pitfalls": "- **克隆时磁盘剩余空间不足导致 Clone 卡死或失败**：Clone 物理拷贝要求接收方有完整数据目录容量，且克隆会覆盖目标实例整个业务数据（不可逆），只能用于组内成员恢复，不能拿有本地独立数据的实例随便连组。\n- **忘给 `group_replication_recovery` 通道配账号**：节点重启后 `START GROUP_REPLICATION` 报 `Cannot start group replication... recovery channel` 或认证失败（1045 Access denied），永远停在 `RECOVERING`/`OFFLINE`。\n- Clone 网络带宽占用：全量克隆期间几十 GB 流量会打满网卡，跨机生产建议配置 Clone 限速或单独克隆网段。",
   "extension": "- **手动调用 Clone**：可在目标库执行 `INSTALL PLUGIN clone SONAME 'mysql_clone.so'; SET GLOBAL clone_valid_donor_list='...'; CLONE INSTANCE FROM ...` 做数据迁移或搭建异步只读副本。也可以直接用 Clone 初始化 4 个异步只读副本，比 `mysqldump` 逻辑导入快一个数量级。",
   "source": "deploy/tools/mgr_bootstrap.py:202-208, deploy/shardingsphere/conf/database-mnd.yaml",
   "refs": [
    "mysql-sqllogbin-account",
    "mysql-gtid-principle",
    "ha-replica-repoint"
   ]
  },
  {
   "id": "mysql-sqllogbin-account",
   "domain": "mysql",
   "title": "`SQL_LOG_BIN=0` 本地预建复制账号与为什么“在线建账号”会导致 GTID 分叉",
   "level": "实战",
   "tags": [
    "SQL_LOG_BIN",
    "GTID污染",
    "DCL权限",
    "恢复账号"
   ],
   "summary": "在组离线/未对齐时直接 CREATE USER 若写入 binlog，会给每台机器本地 GTID 集合加入独有的 uuid:N，造成三台机器 GTID 互不为超集或恢复冲突；必须 SET SESSION SQL_LOG_BIN=0 本地建号。",
   "principle": "这是 MySQL 高可用里极其反直觉、又极其致命的一个知识点：\n\n**现象推理**：MySQL 的 `CREATE USER` / `GRANT` 属于 DCL（数据控制语言），它是**会被写入 binlog 的**！\n- 假设现在 MGR 组还没启动（组离线），运维人员为了配置复制账号，登录三台机器分别执行 `CREATE USER 'repl'@'%' IDENTIFIED BY 'xxx'`。\n- 如果每台机器本地开启了 `log_bin` 和 `gtid_mode=ON`，那么三次 `CREATE USER` 在**三台机器上各自产生了一个不同 UUID（或不同时间序号）的 GTID 事务**！\n- 结果是：\n  - `mysql-a-m` 的 `gtid_executed` 多了一条 `A-uuid:105`；\n  - `mysql-b-m` 的 `gtid_executed` 多了一条 `B-uuid:105`；\n  - `mysql-quorum` 的 `gtid_executed` 多了一条 `C-uuid:105`。\n- 此时三台机器的 GTID 集合**互不为超集（分叉）**！接下来你选谁自举都会让另外两台带“本地独有 GTID”的节点无法通过 GTID 增量对齐加入（报 `GTID sets are not compatible` 或进入需要 Clone 的全量恢复），轻则强制全量克隆，重则直接卡死在恢复阶段。\n\n**解法：`SET SESSION SQL_LOG_BIN = 0`**：\n- 只对**当前连接会话**关闭 binlog 记录（不影响服务器其他连接的复制与 binlog 写入！），这样 `CREATE USER` 只修改本机 `mysql.user` 系统表（InnoDB 持久化），**不产生新的 GTID**，三台机器各做一遍结果完全等价，GTID 集合保持纯净一致。\n- 注意两个前提：\n  1. 执行者需有 `SUPER`（或 `SET_USER_ID`）权限（root 有）；\n  2. 这些本地操作发生时 MGR 组必须处于离线状态（本方案只在 `len(online) < len(MGR_HOSTS)` 即组未全员在线时执行；若 3 节点全员在线则跳过本地操作，改由主库统一写入 binlog 下发给全组）。",
   "practice": "- `mgr_bootstrap.py:193-209` `setup_local_recovery_user_and_channel(host)`：先 `SET SESSION SQL_LOG_BIN = 0`，再做 `CREATE USER IF NOT EXISTS` + `ALTER USER`（确保密码与 secret 一致）+ `GRANT REPLICATION SLAVE`，随后立即 `SET SESSION SQL_LOG_BIN = 1` 恢复，再配 `group_replication_recovery` 通道。`finally: conn.close()` 确保异常时连接关闭（会话级 `SQL_LOG_BIN` 随连接关闭自动失效，不会污染全局）。\n- `mgr_bootstrap.py:334-339`：只有当 `len(online) < len(MGR_HOSTS)` 时才循环调该函数，全员在线时打印日志跳过。\n- 组上线找到 PRIMARY 后，`provision_schema_and_users(primary)`（280-305 行）在 PRIMARY 上**正常开启 binlog** 创建 `repl` 账号、`mnd_app` 业务账号和 `mnd_exporter` 监控账号——这次写入 binlog 会经 Paxos 同步到所有 MGR 成员（保证三份系统表一致），并通过异步复制下发给 4 个异步只读副本（这样副本上的 `repl` 账号也能用于将来切换复制源！）。",
   "pitfalls": "- **业务 DDL 也踩同样的坑**：组离线时有人图省事在 3 台机器上分别手工执行了同一条 `ALTER TABLE` 且没关 `SQL_LOG_BIN`，同样产生 3 个独立 GTID！MGR 有个极端参数 `group_replication_allow_local_gtid_on_startup`（不建议乱开）专门处理这类历史遗留本地 GTID 不一致问题。\n- **权限不足报错**：`mnd_app` 权限列表（295-297 行）只给了指定业务库 `db.*` 的增删改查与 DDL，**没给 `SUPER` 或全局 `*.*` 写权限**——防止应用账号误执行 `SET GLOBAL` 或操作 `mysql.user` 表。",
   "extension": "- **官方 InnoDB Cluster（MySQL Shell `cluster.createCluster`）内部正是这么做的**：MySQL Shell 自动配置实例时，也会关闭 `sql_log_bin` 创建恢复用户与沙箱元数据，再重启检查一致性。理解了 `SQL_LOG_BIN=0` 就看懂了官方工具的内部日志。\n- **DCL 的复制原子性注意**：8.0 中 `CREATE USER` 是原子 DDL（InnoDB 数据字典事务），而 `GRANT` 某些多表授权语句在老版本非原子；8.0.42 下原子 DDL 保证 MGR 回放不会出现半条权限语句。",
   "source": "deploy/tools/mgr_bootstrap.py:193-209, 280-305, 334-339",
   "refs": [
    "mysql-gtid-principle",
    "mysql-gtid-superset",
    "security-sql-injection-ident",
    "mysql-distributed-recovery"
   ]
  },
  {
   "id": "mysql-innodb-mgr-constraints",
   "domain": "mysql",
   "title": "MGR 存储引擎硬约束、`loose-` 前缀、字符集与 InnoDB 双 1 持久化",
   "level": "基础",
   "tags": [
    "InnoDB",
    "MEMORY引擎",
    "loose-",
    "双1持久化"
   ],
   "summary": "MGR 强制要求 InnoDB + 主键（或等效非空唯一键）+ ROW 格式，用 `disabled_storage_engines` 禁掉 MEMORY/MyISAM；插件参数加 `loose-` 防止未加载时启动失败。",
   "principle": "**1. 为什么 MGR 强制 InnoDB？**\nMGR 的核心是写集冲突认证（Write-set Certification）：服务器必须精确知道每个事务修改了哪些行，并且事务必须支持回滚（认证冲突或分布式恢复失败时直接 `ROLLBACK`）。MyISAM 不支持事务无法回滚；MEMORY 引擎数据在内存中，不支持 MGR 要求的持久化与一致性保证（遇到 MEMORY 表组内复制会报错，甚至直接拒绝事务）。所以 MySQL 官方要求 MGR 开启 `enforce_gtid_consistency=ON` 的同时禁掉非 InnoDB 引擎。本方案还额外在 `disabled_storage_engines` 里禁掉了 MyISAM、BLACKHOLE、FEDERATED、ARCHIVE、MEMORY，从根上阻止业务误建非 InnoDB 表。\n\n**2. `loose-` 前缀的救命作用**：\n配置文件中写 `loose-group_replication_xxx` 表示：“如果这个选项不认识（比如 group_replication 插件还没加载成功），**忽略它继续启动**，而不是报错退出 mysqld”。由于本方案用 `plugin_load_add = 'group_replication.so'` 加载插件，配置文件解析阶段如果选项拼写错误或插件加载顺序靠后，加 `loose-` 能避免整个 mysqld 进程启动崩溃。生产排查注意：加了 `loose-` 后若参数拼错会被静默忽略，务必用 `SHOW VARIABLES LIKE 'group_replication%'` 核实参数真的生效了！\n\n**3. 版本演进与废弃参数（8.0.42 适配细节）**：\n- `group_replication_ip_allowlist` 取代已废弃的 `ip_whitelist`。\n- `transaction_write_set_extraction` 在 8.0.26 起废弃，默认使用 `XXHASH64` 写集哈希算法，所以配置里不再显式写它（写死旧值新版本只会在 error log 刷 deprecation 警告，极端未来版本会被移除导致启动失败）。\n- `log_replica_updates` 是 8.0.26 引入的新名（旧名 `log_slave_updates` 已废弃）：MGR 节点和异步副本都必须开启，保证从主库复制来的 binlog 也会记录到本机 binlog——这对接力复制（Replica 再往下挂 Replica 或作为灾备源）至关重要。\n\n**4. 双 1 持久化与字符集**：\n`innodb_flush_log_at_trx_commit = 1` + `sync_binlog = 1`（经典“双 1”）：事务提交时 redo log 刷盘 + binlog 刷盘，保证宕机不丢已提交事务（代价是每次提交至少 2 次 fsync，SSD 下约 0.5–2ms，业务可接受）。若改成 0/0 或 2/2，吞吐量可提升数倍但断电可能丢最近 1 秒事务——医疗预约与支付订单**不值得冒这个险**。\n`lower_case_table_names = 1` 忽略表名大小写，**必须在首次初始化 datadir 之前设定，初始化后不可更改**，否则 mysqld 拒绝启动；`utf8mb4` + `utf8mb4_0900_ai_ci` 支持完整 emoji 与生僻字（姓名生僻字在医疗实名场景极常见）且排序规则与 MySQL 8.0 默认一致。",
   "practice": "- `deploy/mysql/conf/base-mgr.cnf:1007`：`disabled_storage_engines = \"MyISAM,BLACKHOLE,FEDERATED,ARCHIVE,MEMORY\"`；`plugin_load_add = 'group_replication.so'` 后所有组参数带 `loose-` 前缀。\n- `deploy/mysql/nodes/*.cnf` 每个节点单独定义唯一 `server_id`（11,12,13,21,22,23,24）和 `report_host`。为什么 `server_id` 不放公共文件？因为 MGR 组内若两台 `server_id` 相同，会导致内部事务处理/冲突检测混乱，且异步复制中 `server_id` 相同的主从会形成循环复制或拒绝启动。\n- `max_allowed_packet = 64M`（报告 JSON 或批量插入较大，默认 4M/64M 需匹配 Proxy 侧）、`max_connections = 300`（Proxy 单存储单元池 `maxPoolSize` 写池 30、读池 20，多 Proxy 多池总和远低于 300）。",
   "pitfalls": "- 表没有主键也能加进 MGR？8.0 早期允许无主键表但告警，8.0.32+ 有参数 `sql_require_primary_key`；MGR 中无主键表在写集冲突检测时退化为全行哈希（性能骤降，且高并发下误冲突率极高）——**所有 MGR 表都必须显式设计 InnoDB 主键**。\n- 命令行 `--innodb-buffer-pool-size=512M` 与 cnf 同时存在时，**命令行优先级高于配置文件**（mysqld 参数读取顺序：最后出现的参数覆盖先出现的，命令行参数排在配置文件之后生效）。",
   "extension": "- **监控 `wait_timeout` 与连接池 `maxLifetime` 配合**：`base-mgr.cnf` 设 `wait_timeout=600`（10 分钟无活动断开），HikariCP 的 `maxLifetimeMilliseconds: 480000`（8 分钟）小于 10 分钟，保证连接池先于服务端主动淘汰旧连接，避免拿到已被服务端关闭的“死连接”报错（经典 Communications link failure）。",
   "source": "deploy/mysql/conf/base-mgr.cnf:1-51, deploy/shardingsphere/conf/database-mnd.yaml",
   "refs": [
    "container-limits-security",
    "ss-pool-failfast",
    "mysql-consistency-level",
    "mysql-index-transaction"
   ]
  },
  {
   "id": "mysql-async-replica-readonly",
   "domain": "mysql",
   "title": "异步只读副本扩展架构：`skip_replica_start`、`read_only` 与 `super_read_only`",
   "level": "进阶",
   "tags": [
    "异步只读副本",
    "read_only",
    "GTID自动定位",
    "读扩展"
   ],
   "summary": "读请求通过 4 个不加入 MGR 组的异步副本横向扩展；`read_only` 只约束普通用户而 root（SUPER）仍可写，故 ha-controller 重挂复制前需 STOP REPLICA 并配合 GTID 定位。",
   "principle": "为什么不把 7 个 MySQL 全部塞进 MGR 组里？\n- MGR 每个事务都要经过 Paxos 组通信认证与同步：组成员越多，通信广播开销与最慢成员拖累越明显。官方建议 MGR 组内成员在 **3–9 个**之间，大规模读扩展的标准做法是 **“3 节点 MGR 负责高可用写 + N 个异步只读副本负责读扩展”**。\n- 异步副本用常规 binlog Dump 协议从 MGR PRIMARY 拉取日志，性能开销对主库极小（只要网络与 IO 跟得上）。\n\n只读保护的两个关键参数区别（极容易混淆）：\n- `read_only = ON`：只允许拥有 `SUPER` 权限的用户执行写操作！普通用户 `mnd_app`（无 SUPER 权限）执行 `INSERT/UPDATE` 会报 `ERROR 1290: The MySQL server is running with the --read-only option`。但 **root 拥有 `SUPER` 权限，在 `read_only=1` 的副本上依然能写入数据！**\n- `super_read_only = ON`：连拥有 SUPER 权限的用户（包括 root）也禁止写（复制 SQL 线程内部回放除外）。一旦开启 `super_read_only`，副作用是一堆运维操作（如 `SET GLOBAL`、部分管理命令）也受限。\n- 本方案异步副本配置 `read_only = ON` 而 `super_read_only = OFF`：目的是允许管理脚本用 root 执行 `STOP REPLICA`、`CHANGE REPLICATION SOURCE TO ...`（部分管理语句不受 `read_only` 限制，但保持 SUPER 可写更方便运维排查），业务账号 `mnd_app` 反正只能在读库上执行 SELECT（且连接池由 Proxy 控制）。安全性依赖**账号权限收敛**：`mnd_app` 本身只有业务库权限，不在 Proxy 上给读节点配写路由即可。\n\n`skip_replica_start = ON`：mysqld 重启后**不自动启动复制线程**（不自动连旧源），而是等 `ha-controller` 检查确认该连谁之后再 `START REPLICA`。这样避免了副本重启后还傻乎乎地连着一个已经下线的旧主库空转报错。",
   "practice": "- `deploy/mysql/conf/base-replica.cnf`：`skip_replica_start = ON`、`read_only = ON`、`super_read_only = OFF`、`log_replica_updates = ON`、`relay_log_recovery`（默认配合 GTID 开启）。\n- `ha_controller.py` 用 root 连接每个读副本做 `inspect_replica`：因为 `read_only=1` 不影响 root 查询 `performance_schema` 和执行 `STOP/START REPLICA`，所以检查与重指向操作完全顺畅。\n- 注意 `ha_controller.py` 查主库时明确查了 `SELECT @@global.read_only AS ro`（497 行）：因为 MGR 自己会在非主节点上动态开关 `read_only`/`super_read_only`，如果主库异常被置为 `read_only=1`（比如失去多数派触发 `exit_state_action`），`ha-controller` 能立刻识别它不再可写。",
   "pitfalls": "- 指望 `read_only=1` 能拦住 root 误写：在异步副本上用 root 手滑执行 `DELETE FROM ...` 会写入成功！随后在下次重挂或主库 binlog 过来时主键冲突导致 **SQL 线程停止（`Last_SQL_Error`）**，复制中断。生产上严谨做法是 `super_read_only=1` + 重挂脚本临时 `SET GLOBAL super_read_only=OFF` 再执行管理命令。\n- `Seconds_Behind_Source` 在复制 SQL 线程停止时返回 `NULL`——很多监控脚本把 `NULL` 当作 0（无延迟）结果把坏节点放进读池！`ha_controller.py:557` 明确判断 `if lag is None or int(lag) > MAX_LAG_SECONDS`，把 `None` 视为不健康。",
   "extension": "- **多线程并行复制（MTS）**：MySQL 8.0 默认 `replica_parallel_workers = 4`（或需显式配置）+ `replica_parallel_type = LOGICAL_CLOCK`，基于组提交（Group Commit）序号并行回放事务，能显著缩小高并发写入下的只读副本延迟。若 `Seconds_Behind_Source` 频繁超阈值，排查方向是并行回放参数与主库大事务。",
   "source": "deploy/mysql/conf/base-replica.cnf, deploy/tools/ha_controller.py:556-558",
   "refs": [
    "ha-replica-healthcheck",
    "ha-replica-repoint",
    "mysql-repl-evolution",
    "ha-read-degradation"
   ]
  },
  {
   "id": "ss-logic-db-storage-unit",
   "domain": "proxy",
   "title": "逻辑库、存储单元（Storage Unit）与 ShardingSphere 规则模型",
   "level": "基础",
   "tags": [
    "逻辑库",
    "存储单元",
    "数据分片抽象"
   ],
   "summary": "应用连接的是 Proxy 暴露的逻辑库 `mnd-health`，Proxy 把逻辑 SQL 路由到一个或多个真实数据库（存储单元 mgr_a、read_a1 等），应用无需关心后端物理拓扑。",
   "principle": "ShardingSphere 的核心抽象是 **数据库虚拟化（Database Virtualization）**，用三层概念把“应用看到的库”与“物理部署的库”解耦：\n\n1. **逻辑库（Database / `databaseName`）**：对应用而言，它以为自己在连一个普通的 MySQL 库（如 `mnd-health`），用普通 MySQL JDBC 驱动连接 Proxy 的 3307 端口即可。Proxy 自己实现了一套 MySQL 服务端协议（握手包、Auth Packet、COM_QUERY、ResultSet 编码）。\n2. **存储单元（Storage Unit，真实数据源）**：5.2+ 版本对原 `dataSource` 概念的规范化命名，指 Proxy 背后实际连接的某个 MySQL 实例连接池（如 `mgr_a` 指向 `jdbc:mysql://mysql-a-m:3306/...`，`read_a1` 指向 `mysql-a-s1`）。每个存储单元对应后端连接池中的一组真实物理连接。\n3. **规则（Rules）**：决定一条 SQL 应该发往哪些存储单元、以什么顺序执行的策略集合。常见规则类型：\n   - **读写分离规则（`!READWRITE_SPLITTING`）**：按 SQL 类型路由——`SELECT` 走读源列表（负载均衡挑一个），`INSERT/UPDATE/DELETE/DDL` 走写源。\n   - **数据分片规则（`!SHARDING`）**：按分片键（如体检套餐订单按 `order_id % 4`）把数据分散到多个库表，一条 SQL 若跨多个分片会被改写为多条物理 SQL 并发执行再归并结果（Merge）。\n   - **单表规则（`!SINGLE`）**、**广播表规则**、**影子库规则**（压测隔离）。\n\n在纯读写分离场景下，逻辑库里的表在 7 个物理库中**结构完全相同**，只是读写被分流到了不同物理实例。",
   "practice": "- `deploy/shardingsphere/conf/database-mnd.yaml`：`databaseName: __MND_DB_NAME__`（启动时替换为 `mnd-health`）。\n- `dataSources` 下定义了 7 个存储单元：`mgr_a`（mysql-a-m）、`mgr_b`（mysql-b-m）、`mgr_c`（mysql-quorum）3 个 MGR 成员，以及 `read_a1/a2/b1/b2` 4 个异步只读副本。\n- 注意 `mgr_a` 初始写池绑定的是 `mysql-a-m` 容器——这看起来像是“把写库写死成 `mysql-a-m`”，**但只是冷启动初始值**！文件顶部注释写明：“初始规则只是冷启动兜底；运行时由 ha-controller 通过 DistSQL 在线改写并经 ZK 同步到所有 Proxy。”真正修 PRD K2 的关键就在这里：当主库切到 `mysql-b-m`，`ha-controller` 会把规则的 `writeDataSourceName` 动态改为 `mgr_b`，而不是去改 `mgr_a` 的 URL。",
   "pitfalls": "- 误以为 Proxy 会自动感知 MGR 内部谁是主库并改写 `dataSources.mgr_a.url`：ShardingSphere 内核**不会自己去查 `performance_schema` 做 MGR 主备识别**（那是 MySQL Router / InnoDB Cluster 的能力，ShardingSphere 依赖外部规则或自定义负载均衡策略）。所以必须外挂 `ha-controller` 联动！\n- 应用 JDBC URL 里若写了具体的表名后缀（如 `mnd-health_0`）而不是逻辑库名 `mnd-health`，Proxy 找不到逻辑库会报 `Unknown database 'mnd-health_0'`。",
   "extension": "- **MySQL Router vs ShardingSphere-Proxy**：MySQL Router 是官方轻量级透明代理，原生集成 InnoDB Cluster 元数据缓存，能自己感知 MGR 主备（Read/Write Port 6446、Read-Only Port 6447 自动切换），但**没有读写分离规则链、分库分表、SQL 审计与 DistSQL 治理能力**。\n- **MySQL InnoDB Cluster 集成 ShardingSphere**：ShardingSphere 官方文档专门有“与 MySQL InnoDB Cluster 集成”章节——Proxy 支持配置 `primaryReplicaQuery` 或通过外部发现对接，体现社区对 MGR 路由的通用解法是“元数据发现服务（MCP / 自研控制器）+ DistSQL”。",
   "source": "deploy/shardingsphere/conf/database-mnd.yaml:6-90",
   "refs": [
    "ss-rws-rule-55",
    "ha-reconcile-loop",
    "ss-proxy-vs-jdbc",
    "mysql-single-primary"
   ]
  },
  {
   "id": "ss-proxy-vs-jdbc",
   "domain": "proxy",
   "title": "ShardingSphere-Proxy 与 ShardingSphere-JDBC 架构选型对比",
   "level": "基础",
   "tags": [
    "架构选型",
    "Proxy模式",
    "JDBC模式",
    "服务治理"
   ],
   "summary": "Proxy 独立部署对语言透明、集中治理路由规则，但多一跳网络与连接池两层管理；JDBC 嵌入应用进程无额外网络跳转，但仅限 Java 且规则升级需改应用配置。",
   "principle": "ShardingSphere 提供两种部署形态（社区简称 ShardingSphere-JDBC 与 ShardingSphere-Proxy，也可混合使用）：\n\n**1. ShardingSphere-JDBC（Client 端模式 / 轻量级 Java 框架）**\n- 定位：以 `jar` 包形式嵌入应用进程，伪装成普通 JDBC 驱动（如 `org.apache.shardingsphere.driver.ShardingSphereDriver`），在应用本地完成 SQL 解析、路由改写、执行与归并。\n- 优点：无任何额外网络转发跳转（直连后端 MySQL），延迟最低；无需维护 Proxy 集群的容量与可用性；后端连接池数量就是应用实例数 × 每池连接数。\n- 缺点：**只支持 Java 语言**（JDBC 规范绑定 JVM）；每个应用实例都直接连后端所有 MySQL 分片/读写库，若后端是复杂 MGR 切主，改路由得改应用配置中心并触发每个实例刷新；权限管控分散。\n\n**2. ShardingSphere-Proxy（独立代理服务模式）**\n- 定位：用 Java（基于 Netty 实现 MySQL 前端协议）写一个独立数据库代理进程，客户端（任何语言）像连普通 MySQL 一样连它。\n- 优点：\n  - **语言无关**：Python、Go、PHP、Node 都能直接用；\n  - **连接收敛（Connection Concentration）**：几百个应用实例（或大量短连接客户端）连接 Proxy，Proxy 内部每个存储单元只维护固定大小（如 `maxPoolSize: 20/30`）的 MySQL 连接池，保护后端 MySQL `max_connections` 不被打爆；\n  - **集中治理**：一条 DistSQL 改规则，所有 Proxy 实例立刻同步生效，无需重启或滚动发布应用；\n  - 支持 MySQL 与 PostgreSQL/openGauss 多协议前端（`proxy-frontend-database-protocol-type`）。\n- 缺点：多一跳 TCP 转发（增加约 0.3–2ms 延迟与 Netty 序列化 CPU 开销）；Proxy 自身变成需要高可用保障的关键基础设施（所以本方案部署 2 个 Proxy 实例 + HAProxy 负载均衡）。",
   "practice": "本方案选择 **Proxy 双实例（`sharding-proxy-1`、`sharding-proxy-2`）+ HAProxy 统一入口 + Spring Boot JDBC 普通 `mysql-connector-j`** 的原因：\n- 业务要求切主后写路由**无需重启后端 Spring Boot 应用即可在线切换**（若用 JDBC 嵌入模式改主库 URL 池映射，所有业务线程持有的旧 HikariDataSource 连接引用需要原子替换或重启，极易踩坑）；Proxy 模式下 Spring Boot 永远只连 `jdbc:mysql://haproxy-proxy:3307/mnd-health`，完全无感！\n- 便于 DBA 用普通 mysql 客户端连上 `proxy_admin` 账号执行 DistSQL 排障（`SHOW READWRITE_SPLITTING RULES`）。\n- 全局参数 `global.yaml` 中 `proxy-frontend-max-connections: 4096`（前端允许 4096 个客户端连接）而后端每个存储单元池仅 20–30 连接，正是连接收敛参数的直接体现。",
   "pitfalls": "- **两层超时叠加放大**：客户端 → HAProxy → Proxy（Netty）→ 后端 MySQL，每一层都有 connect/read/idle timeout。若 Proxy 前端 idle timeout 设得比 HAProxy 的 `timeout server 3600s` 短，或 HAProxy 先超时断开而 Proxy 不知道，会积累半开连接。本方案 `proxy-frontend-connection-idle-timeout: 1800`（秒），HAProxy client/server timeout 设为 3600s，HAProxy 长于 Proxy，保证由更懂 MySQL 会话状态的 Proxy 先主动关闭。\n- Proxy 单实例承担全站连接时，若后端未做反代而直连某个 Proxy 容器 IP，单容器重启就断全站——必须前面套 HAProxy。",
   "extension": "- **同类产品全景**：MyCat2（老牌国产分库分表代理）、ProxySQL（C++ 实现的高性能 MySQL 代理，内置 Hostgroup 读写分离与 ping 监控自动剔除后端，但不懂 MGR Paxos 细节，需配合外部脚本更新 hostgroup）、Vitess（复杂分片方案）、MaxScale（MariaDB 官方代理，原生深度支持 MGR Monitor 自动改路由——如果只用读写分离，MaxScale 或 ProxySQL 也是强候选）。",
   "source": "deploy/shardingsphere/conf/global.yaml, deploy/haproxy/haproxy.cfg",
   "refs": [
    "ss-logic-db-storage-unit",
    "l4-vs-l7-proxy",
    "ss-pool-failfast",
    "haproxy-health-balance"
   ]
  },
  {
   "id": "ss-5-5-config-layout",
   "domain": "proxy",
   "title": "ShardingSphere-Proxy 5.5 配置文件体系变革与 SnakeYAML 自定义标签",
   "level": "进阶",
   "tags": [
    "5.5.2",
    "global.yaml",
    "SnakeYAML",
    "配置兼容"
   ],
   "summary": "5.5.x 废弃了旧版 server.yaml / config-*.yaml 文件名，改用 global.yaml 和 database-<逻辑库名>.yaml；读写分离 YAML 根标签用 !READWRITE_SPLITTING 而非嵌套 rules 写法。",
   "principle": "ShardingSphere-Proxy 在 **5.5.0（2024 年发布）做了一次颠覆性的配置结构重构**，大量网上流传的 5.3/5.4 教程直接照抄会启动失败：\n\n| 维度 | 5.4 及更早版本 | 5.5.x（本方案 5.5.2） |\n| --- | --- | --- |\n| 服务端全局配置文件 | `conf/server.yaml` | `conf/global.yaml` |\n| 数据库/规则配置文件 | `conf/config-xxx.yaml` | `conf/database-<databaseName>.yaml` |\n| 读写分离规则顶层结构 | `rules: - !READWRITE_SPLITTING` 下可混写旧字段 | `rules: - !READWRITE_SPLITTING` 下用 `dataSourceGroups` + `loadBalancers` |\n| 读写分离负载均衡引用 | `loadBalanceStrategy` 或内嵌 strategy | `loadBalancerName` 引用同级 `loadBalancers` 中定义的算法名 |\n\n**SnakeYAML 自定义标签（Tag）机制原理**：\n`!READWRITE_SPLITTING` 并不是数据库语法，而是 **SnakeYAML 的本地类型标签（Local Tag）**。ShardingSphere 启动时用自定义的 `YamlRuleConfigurationSwapper` 与 `ConstructYamlConfiguration`（继承 `Constructor`）扩展 SnakeYAML：\n- SnakeYAML 读到 `rules:` 列表里以 `- !READWRITE_SPLITTING` 开头的块时，看到这个 tag 字符串，通过反射查找在 `ShardingSphereYamlConstructor` 中注册的构造器（`ReadWriteSplittingRuleConfigurationYaml` 类），把缩进的子映射转成对应的 Java POJO 对象。\n- 这就是为什么你直接用 Python `yaml.safe_load` 解析这个文件会报 `could not determine a constructor for the tag '!READWRITE_SPLITTING'`——因为通用解析器不知道这个标签对应什么 Java/Python 类。\n\n**全局配置文件 `global.yaml` 三大块**：\n1. `mode`：`type: Cluster` + `repository: {type: ZooKeeper, props: ...}`。`props` 里是 Curator/ZooKeeper 客户端参数（如 `server-lists`、`namespace`、`retryIntervalMilliseconds`——注意这里属性名是 **camelCase**，而下方 `props` 顶层属性表用 **kebab-case**，这是官方不同模块转换器的差异，抄错大小写会不生效！）。\n2. `authority`：Proxy 登录用户白名单（`user: name@%`、`password`、`admin: true/false`——`admin: true` 才允许执行 `ALTER` 类 DistSQL！）与 `privilege` 权限模型。\n3. `props`：全局运行参数（kebab-case），如 `sql-show`、`proxy-frontend-executor-size`、`kernel-executor-size`。",
   "practice": "- `docker-compose.yml:479-480` 把宿主机模板挂载到 `/opt/ss-templates/`（只读），再由 `proxy-entrypoint.sh` 复制到 tmpfs `/tmp/ss-conf/` 并重命名为 `global.yaml` 和 `database-mnd.yaml` 两个官方识别文件名（`database-` 后面的文件名不影响内部库名识别，官方按文件内容 `databaseName` 字段注册逻辑库，但命名规范以 `database-` 开头）。\n- `proxy-entrypoint.sh` 调用 `start.sh -a 0.0.0.0 -p 3307 -c \"${CONF_DIR}\" -f`：`-c` 指定配置目录（默认 `/opt/shardingsphere-proxy/conf`），因为放 tmpfs 里避免明文密码留在容器镜像层，所以必须显式用 `-c` 指向 `/tmp/ss-conf`。\n- `global.yaml` 中 `authority.users` 配了两个账号：`proxy_admin`（`admin: true`，用于 `ha-controller` 连入执行 DistSQL）和 `mnd_app`（`admin: false`，给后端业务连接）。",
   "pitfalls": "- 从老教程复制 `server.yaml` 放进 5.5.2 的 `conf/` 目录，启动时 Proxy 报 `FileNotFoundException: global.yaml` 或读取默认空配置。\n- `authority.users` 里的 `user: mnd_app@%` 中 `@%` 是必需的（表示允许任意来源主机连接这个账号），漏写 `@%` 或写成 `'mnd_app'@'%'` 带引号导致格式解析异常。\n- 在 `global.yaml` 里把业务库密码也写成明文并提交到 Git——本方案所有密码字段全是 `__XXX_PASSWORD__` 占位符，运行期从 Docker secret 注入替换。",
   "extension": "- **5.5 存储单元与规则解耦的演进方向**：ShardingSphere 正在推进把 `dataSources` 的池配置与规则彻底分离成 `storageUnits` 元数据模型（在 DistSQL 里体现为 `REGISTER STORAGE UNIT` / `ALTER STORAGE UNIT`），通过 `SHOW STORAGE UNITS FROM <db>` 查看。未来可以只注册存储单元连接信息、再独立调整路由规则而不必重写池参数。",
   "source": "deploy/shardingsphere/conf/global.yaml, deploy/shardingsphere/proxy-entrypoint.sh",
   "refs": [
    "ss-rws-rule-55",
    "ss-cluster-mode-zk",
    "ss-distsql",
    "docker-secrets"
   ]
  },
  {
   "id": "ss-rws-rule-55",
   "domain": "proxy",
   "title": "5.5 `!READWRITE_SPLITTING` 新语法精解与常见报错排查",
   "level": "实战",
   "tags": [
    "dataSourceGroups",
    "loadBalancers",
    "读写分离YAML"
   ],
   "summary": "5.5 读写分离由 dataSourceGroups（writeDataSourceName + readDataSourceNames）与同级 loadBalancers 组成，旧的 dataSources 列表或 WEIGHTED_ROUND_ROBIN 枚举值会导致解析报错。",
   "principle": "本方案 `database-mnd.yaml` 中的规则块是 5.5.2 官方模板的标准写法：\n\n```yaml\nrules:\n  - !READWRITE_SPLITTING\n    dataSourceGroups:\n      mnd_group:\n        writeDataSourceName: mgr_a\n        readDataSourceNames:\n          - read_a1\n          - read_a2\n          - read_b1\n          - read_b2\n        transactionalReadQueryStrategy: PRIMARY\n        loadBalancerName: round_robin\n    loadBalancers:\n      round_robin:\n        type: ROUND_ROBIN\n```\n\n逐字段拆解与原理：\n1. `dataSourceGroups` 是一个 Map，key 就是 **读写分离规则名**（本方案叫 `mnd_group`，对应 `PROXY_RWS_GROUP` 环境变量）。一个逻辑库可以定义多个规则组，但单库单组最清晰（多组需要配合库表前缀绑定）。\n2. `writeDataSourceName`：必须是字符串（单个存储单元名）。**注意这里只能填一个存储单元名**，当写主从 `mysql-a-m` 切到 `mysql-b-m` 时，`ha-controller` 改的就是这个值（`mgr_a` → `mgr_b`）。\n3. `readDataSourceNames`：字符串数组（1 到 N 个读存储单元名）。当后端某个读副本宕机或延迟高时，`ha-controller` 把它从该列表里**摘掉**（而不是关闭整个存储单元连接池，池还保留着，恢复后加回来）。\n4. `loadBalancerName: round_robin` 与同级 `loadBalancers`：负载均衡器采用 **“定义与引用分离”** 的命名引用模式——下方 `loadBalancers` 字典的 key（`round_robin`）是自定义名字，`type: ROUND_ROBIN` 才是枚举算法类型。支持的类型枚举是 `ROUND_ROBIN`（轮询）、`RANDOM`（随机）、`WEIGHT`（按权重轮询/随机，需另配 `props.weight`）。\n5. `transactionalReadQueryStrategy`：取值 `PRIMARY`、`PRIMARY_FOR_SINGLE`、`NOT_ALLOWED`。`PRIMARY` 表示只要当前连接处于未提交事务中（执行了 `BEGIN` 或 `SET autocommit=0` 且未 commit/rollback），该事务内的所有 `SELECT` 都路由到写源（PRIMARY），保证事务内一致性。\n\n**为什么 DistSQL 与 YAML 结构一一对应**：\n`ALTER READWRITE_SPLITTING RULE mnd_group (WRITE_STORAGE_UNIT=mgr_a, READ_STORAGE_UNITS(read_a1,read_a2), TYPE(NAME=\"ROUND_ROBIN\"))` 正是上面这棵 YAML 树的文本投影——DistSQL 解析器（基于 ANTLR4 语法文件 `ReadwriteSplittingRAL.g4`）把 SQL 语句解析成 AST 后，在内存里构造出同一个 `ReadwriteSplittingRuleConfiguration` 对象，再序列化成 YAML 写入 ZooKeeper。",
   "practice": "- `deploy/shardingsphere/conf/database-mnd.yaml` 严格按 `dataSourceGroups` + `loadBalancers` 同级嵌套编写，负载均衡 `type: ROUND_ROBIN`。\n- `ha_controller.py:570-577` 动态拼装 DistSQL 时显式带 `TYPE(NAME=\"ROUND_ROBIN\")`：因为 ALTER 语句会**整体替换该规则配置对象**（不是部分 patch），如果不写 `TYPE(...)` 或 `transactionalReadQueryStrategy`，需要注意部分字段可能被重置为默认值！（本方案初始 YAML 配了 `transactionalReadQueryStrategy: PRIMARY`，执行 `ALTER READWRITE_SPLITTING RULE` 后实测校验中建议用 `SHOW READWRITE_SPLITTING RULES` 确认该属性仍保留，这是升级运维时的一个核查点——下文 pitfall 详述。）",
   "pitfalls": "1. **旧字段误用**：5.4 教程写 `dataSources: - name: ...` 或 `staticStrategy` / `roundRobin` 嵌套块，在 5.5 会报 `Cannot find yaml configuration swapper` 或 `NullPointerException`。\n2. **ALTER 部分覆盖风险**：`ALTER READWRITE_SPLITTING RULE` 语义是“替换这条规则”。如果 SQL 里不带 `transactionalReadQueryStrategy`，不同小版本对未提供字段的回填策略可能把 `transactionalReadQueryStrategy` 恢复成默认 `NOT_ALLOWED` 或保留——**高可用脚本上线前必须在目标版本实测执行一次 `SHOW READWRITE_SPLITTING RULES` 验证**（这是本方案静态交付尚未实机跑容器的一个关键验证项）。\n3. `readDataSourceNames` 不能为空数组 `[]`：语法解析会失败，所以 `ha-controller` 在无健康副本时传 `[write_ds]`（主库）而不是空列表——这既是降级策略，也巧妙避开了空列表语法报错！\n4. 枚举值乱写：把 `ROUND_ROBIN` 写成 `WEIGHTED_ROUND_ROBIN`（ShardingSphere 里没有这个枚举，只有 `ROUND_ROBIN` 和 `WEIGHT`）会直接抛 `Enum value not found`。",
   "extension": "- **读写分离的自动延迟规避增强**：ShardingSphere 内核有 `primary_for_single`（单语句读主）与事务读主策略，但对于非事务的普通 HTTP 请求（Spring MVC 默认 `@Transactional` 不包裹 GET 请求，`autocommit=true`），`transactionalReadQueryStrategy: PRIMARY` **不会生效**——普通 `SELECT` 还是走从库。因此真正防脏读依赖两点：副本延迟探活（延迟 > 30s 摘除）和强一致接口在应用层加 `@Transactional` 或使用 Hint 强制走主。",
   "source": "deploy/shardingsphere/conf/database-mnd.yaml:90-105, deploy/tools/ha_controller.py:568-580",
   "refs": [
    "ss-transactional-read",
    "ss-distsql",
    "ha-read-degradation",
    "mysql-consistency-level"
   ]
  },
  {
   "id": "ss-transactional-read",
   "domain": "proxy",
   "title": "`transactionalReadQueryStrategy: PRIMARY` 与主从延迟下的“写后读一致”",
   "level": "进阶",
   "tags": [
    "写后读一致性",
    "主从延迟",
    "事务内读主",
    "体验问题"
   ],
   "summary": "普通主从延迟下用户刚付款/改预约立刻刷新页面却看到旧状态；开启事务内读主策略让所有未提交事务内的 SELECT 强制走主库，避免事务内脏读。",
   "principle": "**主从延迟导致的经典“鬼故事”**：\n1. 用户在体检预约页点击“取消预约”，后端开启 Spring `@Transactional`，执行 `UPDATE appointment SET status='CANCELLED' WHERE id=123`，写库在 MGR PRIMARY 成功，事务提交返回 200 OK。\n2. 前端立刻发起 `GET /appointment/123` 查询最新状态。如果这条 `SELECT` 是独立的新事务（autocommit=true，Spring 非 `@Transactional` 的查询方法默认不开启长事务），Proxy 把它路由到某个异步副本 `mysql-a-s1`。\n3. 该副本此时落后主库 0.8 秒，查出来状态还是 `'BOOKED'`——用户看到“取消失败”或余额没变，于是重复点击！\n\n`transactionalReadQueryStrategy` 策略控制 **同一个数据库会话/事务内的读请求** 走哪里：\n- `NOT_ALLOWED`（默认）：事务内也不保证走主，普通 SELECT 照常走读库。\n- `PRIMARY`：只要连接绑定的当前事务开启了（如 Spring `@Transactional` 触发的 `setAutoCommit(false)`），后续所有 SELECT 全部路由到写库（写源）。这能保证**事务内部**不会出现“先 UPDATE 自己某字段，再 SELECT 回来发现是旧值”的 ACID 一致性破坏。\n- `PRIMARY_FOR_SINGLE`：更宽松，仅针对单条查询语句特殊处理。\n\n但注意它的边界（前面已提及）：**它管不到事务提交之后的新查询**。跨事务的“写后读一致（Read-Your-Writes Consistency）”在业界有三种成熟解法：\n1. **业务层 Hint 强制主库**：对支付状态查询、订单详情首屏接口显式指定读主库（ShardingSphere-JDBC 提供 `HintManager.getInstance().setWriteRouteOnly()`；Proxy 模式下可用 DistSQL Hint 或在应用侧加一个专门的 `DataSource` 直连写入口，或利用 Proxy 的 Hint 路由）。\n2. **缓存兜底（Cache-Aside + 延迟双删/延迟消息）**：刚写的数据在 Redis 缓存短 TTL（如 5 秒），读请求优先读缓存拿到最新状态，等从库追平后缓存再过期回源读从库。\n3. **GTID 等待（`WAIT_FOR_EXECUTED_GTID_SET`）**：从库执行 `SELECT WAIT_FOR_EXECUTED_GTID_SET('主库刚提交的GTID', timeout)` 阻塞等待回放完指定 GTID 再查询——一致性最精确，但增加一次往返开销。",
   "practice": "- `database-mnd.yaml` 配置 `transactionalReadQueryStrategy: PRIMARY`，注释说明“事务内读强制走主库（PRIMARY），规避读写延迟导致‘刚写后读不到’”。\n- 体检名额扣减核心链路（PRD R-01）：Redis Lua 先扣名额（强一致内存操作），再落库。支付回调、状态流转接口务必在事务内操作或查询主库。\n- MGR 侧 `BEFORE_ON_PRIMARY_FAILOVER`（`base-mgr.cnf`）保证切主后写库本身的数据是完整的，Proxy 侧 `transactionalReadQueryStrategy: PRIMARY` 保证连接会话内读一致——**中间件规则 + 数据库一致性参数是互相配合的两道防线**。",
   "pitfalls": "- 开发以为配了 `PRIMARY` 策略全站读都从主库走，结果压测发现读从库依然返回旧数据——查了半天发现查询接口没加 `@Transactional`（Spring 声明式事务只包住标注了的方法）。务必理解策略字面意思：“**事务性**查询策略”。",
   "extension": "- **ShardingSphere Hint 在 Proxy 中的使用**：Proxy 支持通过 SQL Hint（特殊注释语法或 `/* SHARDINGSPHERE_HINT: WRITE_ROUTE_ONLY */` 类似机制，具体语法随版本演进，以 `5.5.2 docs/user-manual/shardingsphere-proxy/usage/hint` 为准）强制单次查询路由主库，避免为几个核心接口额外建数据源。",
   "source": "deploy/shardingsphere/conf/database-mnd.yaml:98-100, deploy/mysql/conf/base-mgr.cnf:43",
   "refs": [
    "ss-rws-rule-55",
    "mysql-consistency-level",
    "mysql-index-transaction",
    "ha-read-degradation"
   ]
  },
  {
   "id": "ss-cluster-mode-zk",
   "domain": "proxy",
   "title": "Proxy Cluster 模式、ZooKeeper 元数据持久化与“改本地 YAML 重启回退”陷阱",
   "level": "进阶",
   "tags": [
    "Cluster模式",
    "ZooKeeper Watch",
    "配置优先级"
   ],
   "summary": "Cluster 模式下 Proxy 把规则元数据写入 ZooKeeper 持久节点并通过 Watch 实时感知其他实例变更；当 ZK 已有数据时，重启时以 ZK 为准而非本地 YAML，直接改本地文件重启会被“回滚”。",
   "principle": "**Standalone 模式 vs Cluster 模式**：\n- **Standalone 模式**（单机内存模式，适合本地开发）：规则存在 Proxy 进程内存里，改了只在当前实例生效，重启丢失；多个 Proxy 实例之间规则互不同步。如果 `ha-controller` 改 Proxy-1，Proxy-2 还是旧规则，HAProxy 把写请求轮流发给 Proxy-2 就写到了旧主上！\n- **Cluster 模式**：所有 Proxy 实例连同一个 ZooKeeper（集群 Ensemble），元数据存放在 ZooKeeper 的一个命名空间下（本方案 `namespace: mnd-shardingproxy`）。在 ZK 的树形目录结构中，大致层级为：\n  `/mnd-shardingproxy/<version>/metadata/<databaseName>/rules/readwrite_splitting/<ruleName>`（具体路径深度随 5.5 内部 `MetadataNode` 常量类定义，**属于私有实现细节，不要手工拼路径改 ZK！**）\n\n**ZooKeeper 数据监听（Watch）与持久节点机制**：\n1. **znode 类型**：ZK 节点分为持久节点（Persistent，客户端断开也不会消失）、临时节点（Ephemeral，创建它的客户端会话 Session 过期后自动被 ZK 删除——ZK 常用来表示服务在线状态，注意 ShardingSphere 的**规则元数据**是持久节点，重启 Proxy 不丢规则）、顺序节点（Sequential，用于分布式锁排队）。\n2. **Watch 机制**：Proxy 启动时对所有规则节点调用 `getData(..., watcher)` 注册监听器。当 `ha-controller` 通过任一 Proxy 执行 `ALTER READWRITE_SPLITTING RULE`，该 Proxy 更新自己内存规则，并把新规则序列化成 YAML 字符串 `setData` 写入 ZK；ZK 服务端原子提交（ZAB 共识写）后向所有订阅了该路径的其他 Proxy 发送 `NodeDataChanged` 事件，其他 Proxy 的事件回调线程收到通知后**反序列化新 YAML 并热替换内存中的路由引擎（Rule Configuration Manager）**——全程毫秒级、无需重启进程！\n\n**配置优先级铁律（“回退”陷阱根源）**：\n当 Cluster 模式下 Proxy 启动时，如果 ZK 命名空间里**已经存在**逻辑库的元数据，ShardingSphere 认为 ZK 才是单一事实来源（Single Source of Truth），**会用 ZK 中的规则覆盖本地 `database-mnd.yaml`**（或者仅在初始化时发现 ZK 无该规则才把本地 YAML 导入 ZK）。\n\n**重要运维推论**：`ha-controller` 把 `writeDataSourceName` 改成 `mgr_b` 后，宿主机上 `deploy/shardingsphere/conf/database-mnd.yaml` 模板里**仍然是旧的 `writeDataSourceName: mgr_a`**。因为重启时以 ZK 为准，这不会造成生产回滚；**但如果某天 ZK 数据目录被清空重建**（比如执行 `docker compose down -v` 误删了 `zk-*-data` 卷！），Proxy 重启就会重新加载本地模板里的初始兜底规则（`mgr_a`）——若此时主库实际是 `mysql-b-m`，写流量就会先错误打到 `mgr_a`（只读或不可写）上，直到 `ha-controller` 下一轮（3 秒内）纠正！这就是为什么初始模板合理，以及绝不能让 ZK 与数据库持久卷一起随便清空的原因。",
   "practice": "- `global.yaml`：`mode: {type: Cluster, repository: {type: ZooKeeper, props: {namespace: mnd-shardingproxy, server-lists: \"zk-1:2181,zk-2:2181,zk-3:2181\", ...}}}`。\n- `docker-compose.yml:481-489`：每个 Proxy `depends_on` 3 个 ZK 节点全部 `service_healthy`，保证启动时 ZK 法定人数可用（3 节点至少 2 个在线）。\n- `global.yaml` 中 `props` 配了 `retryIntervalMilliseconds: 500, maxRetries: 5, timeToLiveSeconds: 60`（Curator 连接重试间隔、最大重试次数、会话超时时间）。\n- 模板文件注释特意写：“初始规则只是冷启动兜底；运行时由 ha-controller 通过 DistSQL 在线改写并经 ZK 同步到所有 Proxy。”\n- 在 `ha_controller.py` 中刻意**不直接操作 ZK API 改 znode**，而是连 `haproxy-proxy:3307` 用 MySQL 协议执行 DistSQL——避免直接写 ZK 内部私有路径、避免序列化格式不兼容、避免漏发事件通知。",
   "pitfalls": "- **运维手工排障误区**：发现 Proxy 路由不对，直接 SSH 到服务器改 `./deploy/shardingsphere/conf/database-mnd.yaml` 然后 `docker compose restart sharding-proxy-1`——重启后发现“改了没生效”或瞬间被 `ha-controller` 的下一轮巡检覆盖回去！正确姿势是用 DistSQL 改，或者先理解 `ha-controller` 才是动态路由的唯一驱动者（想持久化初始默认值，改模板同时要改 `DS_MAP` 映射逻辑）。\n- ZK 三节点全部挂载独立持久卷 `zk-1-data`/`zk-1-datalog`（事务日志 dataLogDir 与快照 dataDir 分离有助于磁盘 IO 性能，见 294-297 行），`ZOO_AUTOPURGE_SNAPRETAINCOUNT=5` 与 `PURGEINTERVAL=24` 防止 ZK 快照文件堆积撑爆磁盘。",
   "extension": "- **Curator 与 Watch 重连（Cache）机制**：原生 ZK Watch 是一次性的（触发一次后必须重新注册），而 Curator Framework（ShardingSphere 底层客户端）的 `PathChildrenCache` / `NodeCache` 实现了持久缓存监听，断线重连后自动重新拉取全量数据重建本地缓存——这保证了 Proxy 在 ZK 短暂重启后仍能自动恢复同步。\n- **分布式配置中心类比**：Nacos、Apollo、Consul KV 与 ZooKeeper 在此扮演的角色完全相同（AP 型 Nacos 更偏推送通知，ZK 强一致 CP 型）。ShardingSphere 也支持 `repository.type` 配成其他实现（如 etcd/Consul 插件）。",
   "source": "deploy/shardingsphere/conf/global.yaml:1-17, deploy/tools/ha_controller.py:568-580",
   "refs": [
    "zk-ensemble-quorum",
    "ss-distsql",
    "ha-reconcile-loop",
    "ss-5-5-config-layout"
   ]
  },
  {
   "id": "ss-distsql",
   "domain": "proxy",
   "title": "DistSQL 体系、`ALTER READWRITE_SPLITTING RULE` 语法与执行上下文",
   "level": "实战",
   "tags": [
    "DistSQL",
    "ALTER规则",
    "ANTLR4",
    "管理账号"
   ],
   "summary": "DistSQL 是 ShardingSphere 专用的 SQL 方言（RAL/RQL/RDL），用于在线查看和修改规则；执行 ALTER 时必须使用 admin 账号并在连接中指定逻辑库名，否则报“无库上下文”错误。",
   "principle": "**DistSQL（Distributed SQL）** 是 ShardingSphere 设计的操作接口语言，让 DBA 和自动化工具像写 SQL 一样管理分布式中间件。它分为三大类：\n- **RQL（Resource & Rule Query Language，查询语言）**：`SHOW READWRITE_SPLITTING RULES`、`SHOW STORAGE UNITS`、`SHOW RULES USED TABLE ...`。用于查询当前生效的规则与存储单元连接池状态。\n- **RAL（Resource & Rule Alter Language，变更语言）**：`ALTER READWRITE_SPLITTING RULE ...`、`CREATE SHARDING TABLE RULE ...`、`SET READWRITE_SPLITTING RULE ...`（设置 Hint 强制读主）。**`ha-controller` 使用的就是 RAL 中的 ALTER**。\n- **RDL（Resource Definition Language，资源定义语言）**：`REGISTER STORAGE UNIT ...`、`ADD ...`、`DROP STORAGE UNIT ...`——管理底层数据源连接定义。\n\n**执行上下文（Schema Context）的关键坑**：\nShardingSphere-Proxy 同时可以托管多个逻辑库。当客户端执行 `ALTER READWRITE_SPLITTING RULE ...` 时，Proxy 需要知道你要改**哪个逻辑库**下的规则组（因为每个逻辑库下都可能有个叫 `mnd_group` 的规则）：\n- 方式一（推荐）：在 JDBC 连接 URL 中直接带上数据库名 `jdbc:mysql://haproxy-proxy:3307/mnd-health`（对应 `mysql.connector.connect(..., database=DB_NAME)`）——MySQL 协议握手阶段就会发送 `COM_INIT_DB` 选择默认 Schema。\n- 方式二：先连上 Proxy（不指定库），再执行 `USE mnd-health;`，然后再执行 ALTER。\n如果直接连到服务器但没 `USE` 任何库就执行 ALTER，Proxy 会抛 `No database selected` 或 `Database doesn't exist` 异常。\n\n**权限控制**：在 `global.yaml` 的 `authority.users` 中，`admin: true` 的账号才能执行变更类 DistSQL（如 `proxy_admin`），`admin: false` 的账号（如业务账号 `mnd_app`）只能执行普通业务 SQL，不能篡改规则。权限模型 `privilege: {type: ALL_PERMITTED}` 是粗粒度开关（`ALL_PERMITTED` 不做细粒度表级 SQL 权限校验，权限校验交给后端 MySQL 自身的 `GRANT` 完成——因为 Proxy 转发 SQL 到后端 MySQL 时用的是配置在 `database-mnd.yaml` 里的存储单元账号 `mnd_app`）。\n\n**底层解析**：ShardingSphere 用 **ANTLR4** 定义 DistSQL 文法（`.g4` 文件），生成词法/语法分析器，将文本 SQL 解析成 Visitor 访问的解析树，由 SQLVisitor 生成 Statement 对象（如 `AlterReadwriteSplittingRuleStatement`），交给对应的 `RuleDefinitionHandler` 处理并更新 ZK 与本地内存。",
   "practice": "- `deploy/tools/ha_controller.py:564-580`：\n  ```python\n  def proxy_cursor_conn():\n      return connect(PROXY_HOST, PROXY_ADMIN_USER, PROXY_ADMIN_PASS, port=PROXY_PORT, database=DB_NAME, timeout=5)\n  ```\n  注意四个细节：\n  1. 连接的是 `PROXY_HOST`（环境变量设为 `haproxy-proxy`），走 HAProxy 任意打到两个健康的 Proxy 之一都没关系——因为执行一次 DistSQL 会写 ZK 同步给所有 Proxy，**无需分别给 Proxy-1 和 Proxy-2 都发一遍**（重复发送同一条 ALTER 甚至会因规则已存在或重复重建池带来额外抖动，发一次由 ZK 广播是最佳路径）。\n  2. 使用 `PROXY_ADMIN_USER` / `proxy_admin_password`（`admin: true` 账号）。\n  3. 显式传了 `database=DB_NAME`（即 `mnd-health`）确保逻辑库上下文正确。\n  4. 生成的 SQL：\n     `ALTER READWRITE_SPLITTING RULE mnd_group (WRITE_STORAGE_UNIT=mgr_a, READ_STORAGE_UNITS(read_a1,read_a2), TYPE(NAME=\"ROUND_ROBIN\"))`\n     注意 RWS 规则名本身叫 `mnd_group`，而存储单元叫 `mgr_a`/`read_a1`，两者是不同命名空间，不要混淆。",
   "pitfalls": "- **用业务账号执行 ALTER 报权限拒绝**：`ha-controller` 若错配成 `MYSQL_APP_USER`（admin:false）连接 Proxy，会报权限不足或 DistSQL 不支持。\n- **Proxy 对 MySQL 驱动兼容性**：`mysql-connector-python` 默认握手时可能会发一些客户端状态查询（如 `SET NAMES` 或查询 `@@session.sql_mode` 等）。Proxy 对常用驱动命令做了兼容模拟，所以本方案 `mysql_common.py` 的 `connect()` 统一传了 `collation=\"utf8mb4_0900_ai_ci\"`，避免 Python 驱动默认去协商老 collation id（如 255/45 映射差异）导致 Proxy 报不支持的 collation。",
   "extension": "- **DistSQL 在线开启 SQL 日志排障**：不重启 Proxy，执行 `ALTER PROXY SQL_LOG RULE ...` 或直接 `SET VARIABLE sql_show = true`（ShardingSphere 5.x 支持 `SET VARIABLE sql_show = true` 动态设置全局 `props`，具体以对应版本 DistSQL RAL 列表为准）——这就是 `global.yaml` 注释里说的“需排查时可用 DistSQL 在线开启 SQL 日志”的原理。",
   "source": "deploy/tools/ha_controller.py:564-580, deploy/shardingsphere/conf/global.yaml:19-30",
   "refs": [
    "ss-cluster-mode-zk",
    "ss-rws-rule-55",
    "security-sql-injection-ident",
    "ss-5-5-config-layout"
   ]
  },
  {
   "id": "ss-pool-failfast",
   "domain": "proxy",
   "title": "Proxy 后端连接池隔离、`initializationFailTimeout: -1` 与 `-f` 强制启动容错",
   "level": "实战",
   "tags": [
    "HikariCP",
    "initializationFailTimeout",
    "-f参数",
    "容错启动"
   ],
   "summary": "默认 HikariCP 在启动时若连不上数据库会 fail-fast 抛异常，导致某个从库短暂宕机时整个 Proxy 无法启动；`initializationFailTimeout: -1` + `start.sh -f` 让 Proxy 带病启动、延迟建池。",
   "principle": "**HikariCP 的快速失败（Fail-Fast）默认行为**：\nHikariCP 默认 `initializationFailTimeout = 1`（毫秒，正值>0 都表示“第一次尝试建池时如果连不上，立即抛出异常失败”）。这意味着 Spring Boot 或 Proxy 启动初始化连接池时，只要配了 7 个存储单元，其中 `read_b2`（某个异步从库）正处于重启维护连不上，整个 HikariPool 构造器就会抛异常退出 → Proxy 进程启动失败 → HAProxy 把两台 Proxy 全部摘除 → **一个无关紧要的从库维护拖死了全站写流量**！\n\n**两层容错防线**：\n1. **`initializationFailTimeout: -1`（存储单元池属性）**：负数值在 HikariCP 中表示**彻底关闭 fail-fast**——池子在初始化时一个可用连接都建不起来也**不会抛异常**，照常完成构造返回，把连接创建延后到首次业务借用或后台异步预热。配合 `connectionTimeoutMilliseconds: 3000`（3 秒内拿不到连接立即报错，默认 30 秒太长容易拖垮线程池！）和 JDBC URL 上的 `connectTimeout=3000&socketTimeout=30000`，实现快速失败与优雅降级。\n2. **ShardingSphere-Proxy 启动脚本 `-f` 参数**（`start.sh` 中的 getopts `-f`）：`-f` 代表 **force**（强制启动）。ShardingSphere 启动加载 `database-*.yaml` 校验 `dataSources` 时，会检查数据源连通性，遇到不可达的数据源默认会记录启动异常甚至拒绝启动；`-f` 告诉 Proxy“**忽略配置中的异常数据源强制启动**”（官方帮助注释：`ignore exception when config data sources`），让不可达的存储单元暂时不初始化连接池，等其他健康存储单元先对外提供服务。\n\n**各存储单元连接池相互隔离**：Proxy 为每个存储单元单独维护一个 HikariCP DataSource 实例。因此 `read_a1` 挂了只影响 `read_a1` 这个池子（`ha-controller` 3 秒内就把它从读列表移除），而写池 `mgr_a` 和另一个读池 `read_a2` 完全不受影响。同时要注意 `maxPoolSize` 汇总：\n- 2 个 Proxy 实例 × 每个写存储单元池 `maxPoolSize: 30` = 最坏情况单台 MySQL 承受最多 60 个 Proxy 连接（外加 `app`、HA 工具连接）；\n- 读池每个 `maxPoolSize: 20`，2 实例共 40 连接/读节点；MySQL `max_connections = 300` 绰绰有余。\n\n**`maxLifetimeMilliseconds: 480000`（8 分钟）**：前面提过必须小于 MySQL `wait_timeout = 600` 秒（10 分钟），避免 MySQL 服务端先断开 TCP 而连接池还拿着“僵尸连接”派发查询导致随机报错。",
   "practice": "- `deploy/shardingsphere/conf/database-mnd.yaml`：全部 7 个 `dataSources` 块统一配置 `connectionTimeoutMilliseconds: 3000, idleTimeoutMilliseconds: 300000, maxLifetimeMilliseconds: 480000, initializationFailTimeout: -1`。\n- `deploy/shardingsphere/proxy-entrypoint.sh` 最后执行：\n  `exec /opt/shardingsphere-proxy/bin/start.sh -a 0.0.0.0 -p 3307 -c \"${CONF_DIR}\" -f`\n  脚本注释明确解释：“`-f` 强制启动：个别异步只读副本暂时离线时不至于拖死 Proxy 启动”。\n- `docker-compose.yml:226-228`：`IS_DOCKER: \"true\"` 与 `CGROUP_MEM_OPTS` 一起确保 Proxy 在前台运行并感知 1536M 内存限制。\n- Proxy 的健康检查（`docker-compose.yml:243`）：`bash -c '</dev/tcp/127.0.0.1/3307'`（`start_period: 60s` 给 JVM 预热留足 1 分钟）——只要 3307 端口可 accept 连接，HAProxy 就会开始转发。这也是为何 HAProxy 只做 TCP 探活就够了的基础配合。",
   "pitfalls": "- **`-f` 也会掩盖真正的配置写错**：如果 URL 写错库名（如 `mnd_health` 下划线写成了实际库名 `mnd-health` 不一致，或密码写错），加上 `-f` 后 Proxy **照样能启动成功**（只是 `mysql-bootstrap` 没跑完时业务查询会报连接失败）！所以 Proxy 启动后必须用 `SHOW STORAGE UNITS` 或实际执行一次 `SELECT 1` 验证每个池子健康，不能只看 `Up (healthy)`。\n- 把 `socketTimeout=30000` 设得太短（如 1000ms），遇到报表统计类大查询跑到 1.2 秒就触发 `SocketTimeoutException` 中断查询。30 秒对普通交易查询合理，对长报表应单独配置慢查询数据源或增大超时。",
   "extension": "- **HikariCP 线程模型**：一个 HikariPool 只有一个 `HouseKeeper` 定时线程负责补充连接和淘汰过期空闲连接，而连接借用由 `FastList` + 无锁队列（ConcurrentBag）完成，所以极轻量。但在 `initializationFailTimeout=-1` 下池子为空时首次并发突发 200 个请求来借连接，会同时触发几十个线程各自去 `Driver.connect` 建物理连接，瞬间冲击刚重启的 MySQL——因此 `connectionTimeoutMilliseconds: 3000` 兜底防线程无限堆积是关键。",
   "source": "deploy/shardingsphere/proxy-entrypoint.sh, deploy/shardingsphere/conf/database-mnd.yaml",
   "refs": [
    "mysql-innodb-mgr-constraints",
    "ss-proxy-vs-jdbc",
    "ss-rws-rule-55",
    "ha-read-degradation"
   ]
  },
  {
   "id": "zk-ensemble-quorum",
   "domain": "proxy",
   "title": "ZooKeeper 集群仲裁（Ensemble）、ZAB 协议、端口与四字命令健康检查",
   "level": "进阶",
   "tags": [
    "ZooKeeper",
    "ZAB",
    "奇数节点",
    "ruok"
   ],
   "summary": "3 个 ZooKeeper 节点组成 Ensemble，用 ZAB 原子广播协议保证元数据强一致，2181 提供客户端服务、2888 节点间复制、3888 选举投票；ruok 命令用于健康探活。",
   "principle": "ZooKeeper 是 ShardingSphere-Proxy Cluster 模式的“大脑存储”（分布式协调服务），它的设计同样遵循多数派法定人数（Quorum）原理：\n\n**1. 为什么部署 3 个节点而不是 2 个或 4 个？**\n- 若部署 2 个节点，Quorum = 2：其中任意 1 台宕机，剩余 1 台达不到多数派，整个 ZK 集群**停止写服务**（ShardingSphere 的 DistSQL 规则更新会失败，虽然 Proxy 已加载的内存规则仍可继续读写——这就是所谓的“元数据集群挂了不影响存量数据面”，但路由动态调整失效）。2 台 ZK 的可用性比 1 台还差（两台全好的概率 p² 小于 p）。\n- 若部署 4 个节点，Quorum = 3：允许坏 1 个，坏 2 个就瘫——**容错能力与 3 节点一模一样（都只能容忍 1 台故障）**，却多花了 1 台的机器成本、还增加了每次共识写需要通信确认的开销。\n- **3 台（Quorum=2）是兼顾成本与容错的最优起点**：容忍任意 1 台故障（1 主 1 备），再上一个台阶是 5 台（容忍坏 2 台）。\n- 注意：ZooKeeper 主角色叫 **Leader**，其他叫 **Follower / Observer**（Observer 只接收数据同步不参与投票，用于跨地域扩大读而不稀释投票 quorum）。\n\n**2. 三个端口的职责（`ZOO_SERVERS` 字符串 `\"server.1=zk-1:2888:3888;2181\"`）**：\n- **2181**：客户端连接端口（Proxy 连接 `zk-1:2181` 读写节点）。\n- **2888**：Follower 与 Leader 之间的 **数据同步与事务广播端口**（ quorum peer communication）。\n- **3888**：集群无 Leader 时的 **Leader 选举投票端口**（fast leader election）。\n格式中分号 `;2181` 是官方镜像对 peer 配置的扩展写法（分隔选举/跟随端口与 clientPort 的声明）。\n\n**3. ZAB 协议（Zookeeper Atomic Broadcast，原子广播）**：\n- 与 Paxos 类似但为 ZK 定制的崩溃恢复 + 原子广播协议，保证全局事务 ID `zxid`（64 位整数：高 32 位是 epoch 纪元号，每次选出新 Leader 递增；低 32 位是单调递增事务计数器）严格有序。\n- 写请求先由 Follower 转给 Leader，Leader 生成提案（Proposal）广播给 Follower 写入事务日志（落盘后返回 ACK），收到多数派 ACK 后发送 Commit 提交。这保证了读最新数据的一致性与规则修改不会丢失。\n\n**4. 四字命令（4LW）与健康检查白名单**：\nZooKeeper 原生支持通过向 2181 端口发送 4 字符 ASCII 命令做监控管理（`ruok` → 返回 `imok`；`srvr` → 服务摘要；`mntr` → 监控指标）。出于安全考虑，3.5+ 默认大部分四字命令被禁用，必须用 `ZOO_4LW_COMMANDS_WHITELIST` 显式开启白名单。`ruok` 返回 `imok` 比单纯 `nc -z 2181` 更能证明 ZK 服务端逻辑线程已正常工作（不只是端口 socket 打开）。",
   "practice": "- `x-zookeeper-common`（`docker-compose.yml:52-75`）：\n  - `ZOO_SERVERS: \"server.1=zk-1:2888:3888;2181 server.2=zk-2:2888:3888;2181 server.3=zk-3:2888:3888;2181\"`，各节点 `ZOO_MY_ID` 分别为 `\"1\"`, `\"2\"`, `\"3\"`（对应 `/data/myid` 文件）。\n  - `ZOO_4LW_COMMANDS_WHITELIST: \"ruok,srvr,mntr\"`。\n  - 健康检查（66 行）：`timeout 3 bash -c 'exec 3<>/dev/tcp/127.0.0.1/2181; echo ruok >&3; read -r reply <&3; [ \"$$reply\" = imok ]'` ——用 bash 内置 `/dev/tcp` 伪设备收发 TCP 数据，无需容器里安装 `nc` 或 Python，兼容性极佳（官方 `zookeeper:3.8.4` 基于 Debian 含 bash）。注意里面的 `$$reply` 是防 Compose 吃掉 `$reply` 的转义。\n  - 数据卷分离：`zk-X-data:/data` 和 `zk-X-datalog:/datalog`（ZooKeeper 官方 entrypoint 会自动识别环境变量 `ZOO_DATA_DIR` / 默认把快照写 `/data`、事务日志写 `/datalog`——`zookeeper:3.8.4` 官方镜像默认 `dataDir=/data`, `dataLogDir=/datalog`）。\n  - 内存限额 512M（JVM 默认堆配置适配 512M 小规格），避免 ZK 争抢数据库内存。",
   "pitfalls": "- **时序：MGR/Proxy 都依赖 ZK 但角色不同**：ZK 只存 Proxy 路由规则元数据，**绝不存业务数据**！ZK 丢了可以重建，MySQL MGR 数据丢了是灾难。\n- ZK 容器重启频繁导致 Proxy 会话超时（`timeToLiveSeconds: 60`）：如果 ZK 网络隔离超过 60 秒，客户端 Session 过期，Proxy 的临时节点（如在线节点状态）被删除，Curator 重连后需要重建临时状态节点。生产保证 ZK 三台尽量不在同一台物理机同刻重启。",
   "extension": "- **ZooKeeper 数据安全**：生产环境 ZK 应开启 SASL/Digest 认证或 ACL 权限控制（只允许特定用户修改 `/mnd-shardingproxy` 路径），本方案在内网 `data-net` 中通过 IP 隔离降低风险，跨机生产建议加 `ZOO_ENABLE_AUTH` 或 ShardingSphere 配置 ZK 用户名密码属性。\n- **监控集成**：四字命令 `mntr` 可配合 `zk-exporter` 或 Telegraf 接入 Prometheus，监控 `avg_latency`、`outstanding_requests`（堆积请求数，过高说明 ZK 处理不过来）。",
   "source": "docker-compose.yml:52-75, 285-323, deploy/shardingsphere/conf/global.yaml:7-15",
   "refs": [
    "ss-cluster-mode-zk",
    "mysql-paxos-xcom",
    "compose-depends-on",
    "cap-theorem-ha"
   ]
  },
  {
   "id": "ha-reconcile-loop",
   "domain": "ha",
   "title": "控制器模式（Reconcile Loop）：Observe → Diff → Act 自愈闭环",
   "level": "实战",
   "tags": [
    "Reconcile",
    "控制回路",
    "声明式自愈",
    "架构模式"
   ],
   "summary": "高可用不应是“出故障时人工跑个脚本”，而是一个常驻循环控制器：采集真实拓扑状态（Observe）、对比目标状态与当前下发状态差异（Diff）、仅在变化时执行动作（Act）。",
   "principle": "**声明式控制回路（Reconciliation Loop）** 是 Kubernetes 架构的灵魂（ReplicaSet Controller、Deployment Controller、Operator 全都是这个模式）。它与传统“事件触发型脚本”（如 MHA 的 `master_ip_failover` 钩子脚本）有本质区别：\n\n| 对比维度 | 传统事件钩子脚本（Event-driven Hook） | 常驻 Reconcile 控制器（本方案） |\n| --- | --- | --- |\n| 触发条件 | 依赖监控进程自己发现故障事件（若监控脚本在故障前漏看或自己挂了，永久错过切换时机） | **每 3 秒无条件全量扫描当前真实状态**——即使中途重启或漏掉故障瞬间，下一轮也会收敛到正确状态 |\n| 状态记忆依赖 | 依赖上一次脚本记录的中间状态，状态文件丢了容易重复执行或错判 | 每次以集群**当前事实（P_S 表状态）**为准，只记录“上次下发给 Proxy 的路由签名”用于减少无效调用 |\n| 幂等性要求 | 脆弱：重跑一次可能重复执行切主 | 天然幂等：循环 N 次结果与循环 1 次相同 |\n| 副作用控制 | 无差别执行（频繁切主） | 有变化（Diff != 0）才 Act，无变化只更新指标 |\n\n本方案的 `reconcile_once()` 循环完美对应四步：\n1. **Observe（观测）**：\n   - `find_primary()` 找出当前 ONLINE 且 `read_only=0` 的真实写主库。\n   - 遍历 4 个只读副本调 `inspect_replica(host, primary_host)` 检查连通性、复制源是否等于当前主、IO/SQL 线程是否 ON、延迟是否低于 30s。\n2. **Diff / Compute Desired（计算期望状态）**：\n   - 期望写路由 = `DS_MAP[primary_host]`（如 `mgr_b`）。\n   - 期望读路由 = 所有健康读副本 `ds_name` 列表（若为空则降级为 `[write_ds]`）。\n   - 组装成元组签名 `signature = (write_ds, tuple(read_targets))`，与 `LAST_SIGNATURE` 比较。\n3. **Act（执行）**：仅当 `signature != LAST_SIGNATURE` 时，连 Proxy 执行一次 DistSQL `ALTER READWRITE_SPLITTING RULE`，成功后更新 `LAST_SIGNATURE`（若失败只递增错误指标，不更新签名，下一轮自动重试！）。\n4. **Metrics（观测控制器自身）**：更新 `mnd_ha_primary_online`、`mnd_ha_healthy_replicas`、`mnd_ha_last_success_timestamp_seconds` 暴露给 Prometheus。",
   "practice": "- `deploy/tools/ha_controller.py:585-628` 是核心 `reconcile_once()` 函数。\n- `docker-compose.yml:561`：`HA_CHECK_INTERVAL: ${HA_CHECK_INTERVAL:-3}` 定义 3 秒巡检一次；主循环第 649-650 行用 `elapsed = time.time() - started` 补偿单次巡检耗时（`STOP_EVENT.wait(max(0.5, CHECK_INTERVAL - elapsed))`），防止巡检本身花 2 秒导致周期变成 5 秒——这是定时任务调度的常见细节优化。\n- 信号处理（640 行）：注册 `SIGTERM` 设置 `STOP_EVENT`，让循环在休息期间也能立即醒来退出（而不是等满 3 秒 sleep 导致 Docker stop 超时），体现对容器生命周期的细致处理。\n- 代码中 `LAST_PRIMARY` 和 `LAST_SIGNATURE` 都是**进程内存变量**：`ha-controller` 重启后 `LAST_SIGNATURE` 为 `None`，第一轮必定会向 Proxy 下发一次 DistSQL 做校准——这恰恰是自愈合规的表现，即使之前有人手工改乱了 Proxy 规则，重启控制器也能自动拉回正确状态。",
   "pitfalls": "- **不要把这个循环写成“每次都 ALTER 一遍”**：每次 ALTER 都可能触发 Proxy 重建路由引用甚至连接池调整，若 3 秒无脑 ALTER 一次，正常查询会被连接池重建拖累并打满 ZK 写日志（ZooKeeper 每次 `setData` 都会产生一次磁盘事务日志刷盘 txnlog！）。因此 `LAST_SIGNATURE` 去重**必须保留**。\n- 控制器自身也是单点？单控制器挂了只是**失去了自动摘除故障读库/切主同步 Proxy 的能力**，Proxy 现有规则仍然照常工作！这就是为什么必须有 `MndHaControllerStale` 告警（`time() - mnd_ha_last_success_timestamp_seconds > 45`）监控控制器假死，并且生产高阶可跑 2 个控制器副本（见 `ha-fencing-flapping`）。",
   "extension": "- **Kubernetes Operator 思想映射**：如果把 `ha-controller` 迁移到 K8s，它的状态观测对应 `Informer + WorkQueue`，签名比对对应 `controller-runtime` 的 `reconcile()` 幂等返回。核心格言：“**Level-driven（基于当前水平状态）优于 Edge-triggered（基于瞬时边沿事件）**”。",
   "source": "deploy/tools/ha_controller.py:585-651",
   "refs": [
    "ha-primary-discovery",
    "ha-replica-healthcheck",
    "ha-signature-idempotent",
    "ss-distsql"
   ]
  },
  {
   "id": "ha-primary-discovery",
   "domain": "ha",
   "title": "真实写主库发现三重校验：组状态、角色与 `read_only=0`",
   "level": "实战",
   "tags": [
    "主库发现",
    "P_S表",
    "防脑裂",
    "read_only"
   ],
   "summary": "不能只看容器是否 Up，也不能只查一张表；必须确认 performance_schema 中 ONLINE 且 PRIMARY，并真实连到该节点验证 @@global.read_only=0。",
   "principle": "在 MGR 架构里，“当前谁是主库”这个看似简单的问题，在不同视角下答案可能不一样：\n- **运维视角**：容器在跑、3306 端口能 telnet 通 ≠ 它是可写主库。普通 SECONDARY 节点 3306 也是通的！\n- **单节点视角**：一个因为网络分区落单在少数派里的旧 PRIMARY，它**本地内存里可能还以为自己是 PRIMARY**，但它的 `exit_state_action = READ_ONLY` 会在它意识到自己失去多数派时把 `read_only` 打开——或者它在被踢出后仍残留角色标识。\n\n`ha_controller.py` 的 `find_primary()` 做了三层递进校验：\n1. **绕过不可达节点**：遍历 `MGR_HOSTS` 列表，用 `timeout=3` 短超时连接，某节点连接抛异常直接 `continue` 试下一个节点（避免死磕一台挂掉的机器把整个循环卡住 60 秒）。\n2. **查组内视图（Membership View）**：执行 `SELECT MEMBER_HOST, MEMBER_STATE, MEMBER_ROLE FROM performance_schema.replication_group_members`（注意 MySQL 8.0 性能架构表名全小写，且 MGR 插件未加载时查询会报错被 except 捕获）。筛选 `MEMBER_STATE == \"ONLINE\"` 且 `MEMBER_ROLE == \"PRIMARY\"` 的行。\n   - 为什么要过滤 `ONLINE`？因为成员还可能是 `RECOVERING`（正在恢复数据，未开放服务）或 `OFFLINE` 或 `ERROR`。只有 `ONLINE` 才是组法定视图承认的正式成员。\n   - 为什么要查 `MEMBER_ROLE == \"PRIMARY\"`？单主模式下虽然只有一个 PRIMARY，但用代码显式校验比依赖假设健壮。\n3. **实连候选主库验证可写标志**：拿到 `MEMBER_HOST` 后，**重新打开一条到该候选者本机的连接**（而不是继续用刚才那台汇报信息的机器的连接！），执行 `SELECT @@global.read_only AS ro`，确认返回 `0` 才认定它是真正可写的写主库。\n   - **为什么不能只信第一台机器汇报的表？** 在 MGR 故障切换瞬间，组内各成员的应用视图更新可能有毫秒级先后差。直接连候选主库确认它本地 `read_only=0`，是“眼见为实”的最终确认。\n4. 若所有 MGR 节点都查不到符合三项条件的主库，返回 `None`，`reconcile_once()` 记录 `mnd_ha_primary_online = 0` 并提前返回——**故意保持 Proxy 现有规则不动**（因为全网已无已知可写主库，乱改规则把写流量切到只读节点只会全部报错）。",
   "practice": "- 实现位置：`deploy/tools/ha_controller.py:483-505`。\n- 对应的告警规则：`deploy/observability/prometheus/rules/meinian-alerts.yml` 中：\n  `alert: MndMgrPrimaryUnavailable`，`expr: mnd_ha_primary_online == 0`，`for: 1m`（持续 1 分钟无可用写主才告警，过滤瞬间选举抖动）。\n- 初始初始化脚本 `mgr_bootstrap.py:173-190` 的 `find_online_primary()` 使用了几乎相同的三重逻辑（ONLINE + PRIMARY + `read_only=0`），保证自举后配置 schema 的账号也是建在真正可写的主库上。",
   "pitfalls": "- **用 `super_read_only` 还是 `read_only` 判断？** MGR 插件在单主模式下切主时会同时操作 `super_read_only`（在写主上关掉 `super_read_only` 和 `read_only`）。查 `@@global.read_only` 能反映普通用户能否写；如果某些特殊场景只开了 `super_read_only` 而 `read_only` 因手动覆盖为 0，最严谨是同时查 `super_read_only`。本方案 `base-mgr.cnf` 未关闭 MGR 对只读参数的托管，默认联动是可靠的。\n- **连 Proxy 管理端口查写库 vs 直连后端查 P_S**：`ha-controller` 直连 3 个 MGR 节点的 3306 查 `performance_schema`，**不通过 ShardingSphere-Proxy**！因为 Proxy 本身处于故障或规则已错乱时，走 Proxy 查出来的结果是被 Proxy 路由处理过的假结果。高可用控制器必须直连物理/后端真实节点（Control Plane 与 Data Plane 分离原则）。",
   "extension": "- **对比 MySQL Shell `cluster.status()`**：官方工具封装了更复杂的成员状态判断（如 `ONLINE` 但 `transactions committed` 差异过大告警），并识别 `UNREACHABLE`、`MISSING` 等扩展状态。自建控制器不需要照搬全部状态，抓住“`ONLINE` + `PRIMARY` + `read_only=0`”这三个本质条件就能覆盖绝大多数故障。",
   "source": "deploy/tools/ha_controller.py:483-505, deploy/observability/prometheus/rules/meinian-alerts.yml",
   "refs": [
    "ha-reconcile-loop",
    "mysql-paxos-xcom",
    "mysql-single-primary",
    "mysql-innodb-mgr-constraints"
   ]
  },
  {
   "id": "ha-replica-healthcheck",
   "domain": "ha",
   "title": "读副本三维探活：连通性、IO/SQL 线程状态与复制延迟判断",
   "level": "实战",
   "tags": [
    "读副本探活",
    "P_S关联查询",
    "Seconds_Behind_Source",
    "K3修复"
   ],
   "summary": "PRD K3 指出原方案只排除旧主不检查副本死活；本方案对每个读副本做真实 SQL 连接 + 复制双线程状态 + 复制延迟（含 NULL 防御）三维检查，通过才放进 READ_STORAGE_UNITS。",
   "principle": "一个异步只读副本“能被选中承接读请求”的充要条件是什么？必须同时满足三层：\n\n1. **数据服务层可用**：能建立 MySQL 连接并执行 `SELECT 1` 成功。排除进程挂了、OOM 被杀、网络不可达的情况。注意 `SELECT 1` 只能证明 MySQL 活着，**完全证明不了它在同步主库数据**——一个已经 3 天没有复制数据的老死副本照样能执行 `SELECT 1`！这就是原课程 K3 只 ping 端口或只排除某台机器严重不足的根源。\n2. **复制链路层健康**：查询 `performance_schema` 三张表的 JOIN：\n   - `replication_connection_configuration`（配置表，字段 `HOST` 表示当前配置的源地址）——验证 `source_host` 是否等于当前主库 `primary_host`（防止挂在已下线的旧主上！）。\n   - `replication_connection_status`（IO 线程状态，`SERVICE_STATE`）——IO 线程负责从主库拉取 binlog 写到本地 relay log。`io_state` 必须为 `'ON'`（若是 `'OFF'` 或 `'CONNECTING'` 说明拉日志中断，例如网络断了、账号密码改了、主库 binlog 被清理）。\n   - `replication_applier_status`（SQL 回放线程状态，`SERVICE_STATE`）——SQL 线程负责读取本地 relay log 把事务应用到 InnoDB 表。`sql_state` 必须为 `'ON'`（若是 `'OFF'` 最常见原因是**主键冲突、数据类型不兼容或表结构不一致导致 SQL 线程报错停止**！此时 IO 线程可能还在正常拉日志，单看 IO 线程会严重误判）。\n   - 注意 SQL 过滤条件 `WHERE cc.CHANNEL_NAME = ''`：普通异步复制的默认通道名是空字符串，与 MGR 内部通道（`group_replication_applier` 等）区分开。\n3. **数据新鲜度层达标**：`SHOW REPLICA STATUS`（8.0.22+ 新语法，替代已废弃的 `SHOW SLAVE STATUS`）中的 `Seconds_Behind_Source`：\n   - 含义：副本当前正在回放的事件时间戳 与 副本本地当前时间 的差值（近似“落后多少秒”）。\n   - 返回值 `NULL` 的特殊含义：**当 SQL 线程未启动、或 IO 线程未启动时，返回 `NULL`**；正常 0 秒延迟才返回整数 `0`。\n   - 数值局限：它衡量的是“回放进度延迟”，不是“网络传输延迟”——如果一个副本 10 分钟没收到新 binlog 事件（恰好主库这 10 分钟没有写入，夜间低峰期很常见），即使它已经把收到的事件全部回放完了，`Seconds_Behind_Source` 也会显示 `600` 秒（因为当前时间减去了 10 分钟前那个事件的时间戳）！这会导致低峰期副本被误判高延迟。更先进的方案是检查 `Retrieved_Gtid_Set` 与 `Executed_Gtid_Set` 的差集大小（用 `GTID_SUBTRACT` 比较）配合心跳表。本方案在阈值 30 秒内对业务高峰是实用且安全的。\n\n**执行策略顺序**：\n在 `inspect_replica` 中，如果发现复制没配置（`not rows or not status`）或源不对/线程停了（`src != primary_host or io != 'ON' or sql != 'ON'`），代码**顺手调用 `repoint_replica()` 立即修复**并返回 `(False, ...)`——注意本轮依然返回 False 不放入读池，因为重挂后需要重新追数据，等下一轮（3 秒后）确认 IO/SQL ON 且延迟达标再自动加回读池。这叫“先治病、确认康复后再出院”。",
   "practice": "- `deploy/tools/ha_controller.py:527-561` `inspect_replica` 函数完整实现上述三层探活与自动重挂触发。\n- `docker-compose.yml:562`：`MAX_REPLICA_LAG_SECONDS: ${MAX_REPLICA_LAG_SECONDS:-30}`，延迟阈值 30 秒（体检后台查询对 30 秒内延迟有容忍度，同时避免大报表跑慢时误剔除）。超阈值或 `lag is None` 时返回 `(False, \"lag=...\")` 暂时从读列表排除，但**不做重挂**（因为源和线程都正常，只是回放慢，重挂反而打断它恢复延迟！）。这个“源错才重挂、延迟高只剔除”的区分非常专业。\n- 指标暴露：`mnd_ha_healthy_replicas` 记录当前健康读副本数量；告警 `MndFewHealthyReadReplicas`（`mnd_ha_healthy_replicas < 2` 持续 5 分钟 warning）提醒容量退化。",
   "pitfalls": "- **频繁在边界抖动（Flapping）**：若某副本延迟在 29s 和 31s 之间来回跳，每 3 秒就会导致 `read_targets` 列表变化 → 触发 DistSQL → Proxy 路由列表不停变。当前代码用 `HA_CHECK_INTERVAL=3` 缓解，更精细的做法是引入“延迟超过 30s 连续 2 次才剔除、低于 20s 连续 2 次才加回”的迟滞窗口（Hysteresis），可作为后续增强（已在扩展知识里说明）。\n- 用 root 探活成本：`SELECT 1` 加上 3 张表查询开销极小（亚毫秒级），每 3 秒对 4 个副本各查一次对 MySQL 完全无压力。",
   "extension": "- **半同步复制对只读延迟的改善**：如果给 4 个异步副本开启半同步复制（`rpl_semi_sync_source_enabled`），主库提交前要求至少 1 个从库确认收到日志，副本数据新鲜度会更稳定，但主库提交延迟增加且网络抖动时容易触发超时退化。因此常见金融级做法是只对 1 台就近强一致副本开半同步，其余保持异步。\n- **延迟秒数的替代指标**：Orchestrator（GitHub 开源的 MySQL 拓扑管理与可视化工具，经典的高可用解决方案）也是同时结合 `Slave_SQL_Running`、GTID 差集和延迟探测做拓扑健康度评分。",
   "source": "deploy/tools/ha_controller.py:527-561, deploy/observability/prometheus/rules/meinian-alerts.yml",
   "refs": [
    "ha-replica-repoint",
    "mysql-async-replica-readonly",
    "ha-read-degradation",
    "ha-fencing-flapping"
   ]
  },
  {
   "id": "ha-replica-repoint",
   "domain": "ha",
   "title": "异步副本自动重指向（Repoint）与 `SOURCE_AUTO_POSITION=1` 原理",
   "level": "实战",
   "tags": [
    "CHANGE REPLICATION SOURCE",
    "自动重挂",
    "GTID定位",
    "切主联动"
   ],
   "summary": "MGR 切主后旧主可能不再写新 binlog，挂在旧主下的异步副本会停止同步；控制器自动 STOP REPLICA → CHANGE REPLICATION SOURCE 到新主 → START REPLICA，依靠 GTID 自动补齐差集。",
   "principle": "**为什么 MGR 切主后，挂在旧主下面的异步从库会“傻住”？**\n这是 MySQL 异步复制与 MGR 混合架构的经典拓扑陷阱（原课程也有此隐患）：\n- MGR 组内成员之间通过 **XCom 组通信（33061）+ Paxos** 同步数据，每个节点只记录**写入自己 binlog 的事务**（前提是开了 `log_replica_updates`，把通过 MGR 回放的事务也写进本地 binlog）。\n- 旧主 `mysql-a-m` 宕机前 binlog 里写到了位置 X；新主 `mysql-b-m` 被选出后，把旧主 relay/认证队列里的事务以及之后的新事务写进 `mysql-b-m` 自己的 binlog。\n- 异步副本 `mysql-a-s1` 原本配置 `SOURCE_HOST=mysql-a-m`。旧主宕机后：\n  - 如果只是网络闪断而旧主没死，旧主不再产生新事务，副本 IO 线程虽然连得上旧主，却永远收不到 `mysql-b-m` 产生的新事务——副本数据逐渐陈旧（Stale）！\n  - 如果旧主死了，副本报 IO 连接失败，停止拉日志。\n因此必须有一个外部“拓扑搬运工”在切主后把所有异步副本的源头改到新 PRIMARY。\n\n**`SOURCE_AUTO_POSITION=1` 为什么能安全换源而不搞乱数据？**\n在 `CHANGE REPLICATION SOURCE TO` 时，如果不指定 `SOURCE_LOG_FILE/POS`，传统主从会报错或要求手工指定新主文件位置；而开启 `SOURCE_AUTO_POSITION=1` 后：\n1. 副本连接新主握手时，会发送自己的 `Executed_Gtid_Set`（我已执行完的全部 GTID 集合）。\n2. 新主 `mysql-b-m` 查看自己 binlog 里的所有 GTID，把**不在副本 Executed_Gtid_Set 里的那些 GTID 事务**全部发给副本（自动排除副本已经执行过的事务，绝不会重复插入主键冲突！）。\n3. 因为整个 MGR 集群共享一致的 GTID 历史（所有主库写的事务 GTID 相同，旧主收到的 T1–T10 和新主自己写的 T11–T20 混在一起，GTID 区间是连续有序的），副本在旧主上执行到 T12、切到新主从 T13 开始拉取，历史线无缝衔接！\n\n**SQL 8.0.22+ 术语更名映射（写 SQL 时不要混用新旧）**：\n- `CHANGE MASTER TO MASTER_HOST=...` → `CHANGE REPLICATION SOURCE TO SOURCE_HOST=...`（`SOURCE_HOST`、`SOURCE_PORT`、`SOURCE_USER`、`SOURCE_PASSWORD`、`SOURCE_AUTO_POSITION`、`GET_SOURCE_PUBLIC_KEY`）。\n- `START SLAVE` → `START REPLICA`；`STOP SLAVE` → `STOP REPLICA`；`SHOW SLAVE STATUS` → `SHOW REPLICA STATUS`。\n- MySQL 8.0.42 新版本语句执行正常，同时为了平滑兼容官方保留了旧语句别名（旧语句会有弃用警告日志）。本方案统一使用 `REPLICA` / `SOURCE` 新命名。\n\n**`STOP REPLICA` 为什么必须先执行？**\nMySQL 规定不能在复制线程正在运行时执行 `CHANGE REPLICATION SOURCE TO`（会报 `ERROR 3081: This operation cannot be performed with a running replication thread`）。所以 `repoint_replica()` 必须先 `try: run_sql(conn, \"STOP REPLICA\")`（若本来就没启动，异常被 except 忽略），再执行 `CHANGE REPLICATION SOURCE TO`，最后 `START REPLICA`。",
   "practice": "- `deploy/tools/ha_controller.py:508-524` `repoint_replica(host, primary_host)`：用 root 连副本，依次执行 `STOP REPLICA`（异常容忍）→ `CHANGE REPLICATION SOURCE TO SOURCE_HOST='<primary>', SOURCE_PORT=3306, SOURCE_USER='<repl>', SOURCE_PASSWORD='<from secret>', SOURCE_AUTO_POSITION=1, GET_SOURCE_PUBLIC_KEY=1` → `START REPLICA`。\n- 同样的 `point_replica(host, primary)` 也出现在首次初始化脚本 `deploy/tools/mgr_bootstrap.py:308-325` 中，一次性初始化 4 个只读副本跟随当前选出的 MGR PRIMARY（即使 `mysql-bootstrap` 跑的时候某台副本还没准备好而失败，日志也会提示 `ha-controller will retry`，运行期控制器每 3 秒发现副本 `not rows or not status` 会自动补上重挂）。\n- `mnd_ha_replica_repoint_total` Counter 指标记录累计重挂次数，方便在 Grafana 观察拓扑变动频率。",
   "pitfalls": "- **源与主库 `report_host` 字符串必须一致**（前面 DNS 节点已强调）：`inspect_replica` 判断 `src != primary_host` 用的是字符串比较，不是 IP 比较。本方案因为 `mysql-a-m.cnf` 里配了 `report_host = mysql-a-m`，`find_primary` 返回 `mysql-a-m`，重挂写入 `SOURCE_HOST` 的也是 `mysql-a-m`，形成闭环。\n- **重挂前副本有未回放的 relay log 未应用**：直接 `STOP REPLICA` 会同时停 IO 和 SQL 线程，本地 relay log 未回放完的部分依然在磁盘上。切到新源后由于 `SOURCE_AUTO_POSITION=1` 从 GTID 差集重新请求，**新拉的 binlog 可能与本地残留 relay log 重叠或顺序交错**吗？——不会！只要 `GTID_MODE=ON` 且 `relay_log_recovery` 配置得当，GTID 自动定位以**执行引擎的实际执行记录**为准，重复事务会被跳过。但为了更干净，严谨运维可以在重挂前确保 `STOP REPLICA SQL_THREAD` 等 SQL 线程追平 relay log 再换源（本方案用 3 秒频率最终一致性收敛，依赖 GTID 去重兜底，实测业务规模下非常高效）。",
   "extension": "- **多源复制（Multi-Source Replication）替代方案**：MySQL 支持在一个副本上配多个 `FOR CHANNEL 'channel_a'` 通道同时从多个源拉数据，但不适合读写分离副本——两个源都写同一批表会立即冲突。所以单源重指向才是正解。\n- **MySQL InnoDB Cluster + Router 为什么没这个烦恼**：MySQL Router 的 Read-Only 端口（6447）内部维护的是 MGR 组内 SECONDARY 节点列表而不是外部异步从库，当 MGR 切主时旧主变 SECONDARY 依然还在组内可同步，Router 只需调整端口映射角色即可。而外挂异步副本的成本就需要我们控制器承担重挂。",
   "source": "deploy/tools/ha_controller.py:508-524, deploy/tools/mgr_bootstrap.py:308-325",
   "refs": [
    "ha-replica-healthcheck",
    "mysql-gtid-principle",
    "compose-dns-resolver",
    "mysql-distributed-recovery"
   ]
  },
  {
   "id": "ha-signature-idempotent",
   "domain": "ha",
   "title": "路由签名幂等防抖与失败不更新状态的重试机制",
   "level": "进阶",
   "tags": [
    "幂等性",
    "防抖",
    "LAST_SIGNATURE",
    "重试"
   ],
   "summary": "用 `(write_ds, tuple(read_targets))` 元组作为已下发路由状态的签名，只有签名变化才调 DistSQL；调用失败时不更新签名，下一轮自动重试，天然实现指数前自愈重试。",
   "principle": "在自动控制系统中，“**副作用动作（Side Effect）**”和“**内部状态记录（State Commit）**”必须严格遵循事务性顺序：**先执行外部动作成功，再更新本地已办记录**。\n\n反例（错误写法）：\n```python\nLAST_SIGNATURE = signature      # 先记账（以为自己干完了）\napply_readwrite_rule(...)        # 再执行（结果网络超时失败了！）\n```\n后果：Proxy 根本没改过来，但控制器以为改过了，下一轮 `signature == LAST_SIGNATURE` 不再触发下发——**控制器陷入“自认为正常但实际路由还是错的”永久死锁状态**！\n\n本方案的正确写法（`ha_controller.py:619-626`）：\n```python\nsignature = (write_ds, tuple(read_targets))\nif signature != LAST_SIGNATURE:\n    try:\n        apply_readwrite_rule(write_ds, read_targets)  # 1. 先执行外部调用\n        LAST_SIGNATURE = signature                     # 2. 成功后才记账！\n    except Exception as exc:\n        inc_metric(\"mnd_ha_dist_sql_errors_total\")      # 3. 失败：递增告警指标，不更新 LAST_SIGNATURE\n        log.error(...)\n```\n由于 `LAST_SIGNATURE` 保持旧值（仍是旧的签名或 `None`），3 秒后的下一轮循环依然会满足 `signature != LAST_SIGNATURE` 再次尝试下发，直到成功为止。这叫 **“基于状态差异的重试（State-based Retry）”**，比用定时器盲目重试一个失败的请求健壮得多（因为它重试的是**最新的目标状态**，而不是重发 30 秒前已经过时的目标状态！举个例子：第一次想把写库改成 `mgr_b` 失败了，3 秒内主库又切回 `mgr_a`，下一轮直接下发目标 `mgr_a` 而无需补发过期指令）。\n\n**幂等性的另一面**：`ALTER READWRITE_SPLITTING RULE mnd_group (...)` 本身是**声明式替换语义**（设成什么样），而不是“把读列表 append 一个节点”的累加语义。因此即便控制器多实例并发执行、或同一条命令因为网络超时重发了两次，最终结果都是一致的（Last Writer Wins，且目标值基于真实拓扑计算）。这在分布式系统里称为 **幂等写 / 可交换状态收敛**。",
   "practice": "- 代码位置：`deploy/tools/ha_controller.py:619-626`。\n- `tuple(read_targets)` 保证了元组可哈希/可比较（Python list 不可作为元组比较稳定性问题——list 也可比但转 tuple 语义更明确为不可变快照）。\n- 当连续执行失败时，`mnd_ha_dist_sql_errors_total` 计数增加；同时如果 Proxy 一直不可达，`mnd_ha_last_success_timestamp_seconds` **不会更新**（第 628 行只在最后执行 `set_metric`——注意细看代码！第 628 行在 `if signature != LAST_SIGNATURE` 块外面，只有 `reconcile_once()` 没抛未捕获异常走到末尾才更新）。\n\n**代码精读细节深挖**：看第 619-628 行执行路径：\n- 若 `apply_readwrite_rule` 抛异常：被内部 `try...except` 捕获，只打日志和 `inc_metric`，**不会向外抛**，因此第 627-628 行 `set_metric(\"mnd_ha_healthy_replicas\", ...)` 和 `set_metric(\"mnd_ha_last_success_timestamp_seconds\", ...)` **仍然会执行**！\n  - 这意味着：如果 Proxy 挂了导致 DistSQL 一直失败，但 MySQL 探活正常，`mnd_ha_last_success_timestamp_seconds` 依然每秒更新，`MndHaControllerStale`（控制器停滞告警）不会触发（这符合该告警“巡检停滞”的本意——巡检循环本身没卡死）；\n  - 但代码里缺少一个 **`mnd_ha_dist_sql_last_error_timestamp` 或连续 DistSQL 失败告警规则**！`meinian-alerts.yml` 里目前没有针对 `increase(mnd_ha_dist_sql_errors_total[5m]) > 0` 的告警配置。这是一个**真实的监控盲区**：万一 DistSQL 持续失败（比如 `proxy_admin` 密码错了或两个 Proxy 元数据不同步），Proxy 路由一直不更新，运维却收不到告警！在“深度排障与扩展专题”里我们会专门把这一发现作为案例详细讲解并给出补全告警的 PromQL。",
   "practice_note": "",
   "pitfalls": "- 误以为 `LAST_SIGNATURE` 有记忆功能去“对比后端 MySQL 的真实配置”：不，后端 MySQL 不知道 Proxy 的路由签名，`LAST_SIGNATURE` 只是控制器“上次成功告诉 Proxy 的值”。如果有人在控制器运行期间手工用 DistSQL 把 Proxy 规则改成别的值（绕过了控制器），因为后端拓扑的 `signature` 没变，控制器**不会**自动纠正这个人工修改（直到控制器重启或拓扑变化）！这就是纯内存状态控制的经典局限——更彻底的做法是定期（比如每 5 分钟）执行一次 `SHOW READWRITE_SPLITTING RULES` 读取 Proxy 真实规则做比对（Anti-drift / Drift Detection）。",
   "extension": "- **漂移检测（Configuration Drift Detection）**：生产级控制面（如 Terraform 的 `terraform plan` 定期自动跑、ArgoCD 的 selfHeal 机制）会同时做两件事：既对比内存缓存减少查询开销，又定期回读外部系统实际状态（Observed State）强制对齐。ArgoCD 的 `syncPolicy.automated.selfHeal: true` 就是这个理念在 GitOps 中的体现。",
   "source": "deploy/tools/ha_controller.py:619-628",
   "refs": [
    "ha-reconcile-loop",
    "ss-distsql",
    "observability-3pillars",
    "alertmanager-routing"
   ]
  },
  {
   "id": "ha-read-degradation",
   "domain": "ha",
   "title": "读写分离优雅降级：无健康读副本时读流量切回主库",
   "level": "实战",
   "tags": [
    "优雅降级",
    "可用性",
    "读池兜底",
    "雪崩防护"
   ],
   "summary": "当所有异步读副本都宕机或延迟超标时，系统不能让查询全部失败，而是把读存储单元临时切回当前写主库，用主库 CPU 余量换取读服务连续性。",
   "principle": "**优雅降级（Graceful Degradation）** 定义：当系统的非核心依赖（如分担负载的读从库）发生故障时，主动牺牲部分非关键性能或特性，保住核心功能继续可用，而不是直接崩溃或全线报错。\n\n在读写分离场景中，4 个异步读副本可能同时不可用（例如：同一台宿主机交换机故障导致 4 台副本所在网段失联，或者一场大促批量导入让 4 个副本同时延迟超过 30 秒被控制器全部剔除）。\n\n此时有两种策略可选：\n- **硬失败策略（Fail-Stop）**：报“无可用读节点”错误，所有 `SELECT` 直接失败。适用于金融强一致风控校验（宁可不查也不读脏数据），但对体检预约查询、套餐展示、科室报告列表查询来说，**短暂读一下主库完全可接受，让用户直接看到系统报错体验极差**。\n- **降级到主库策略（Fallback to Primary，本方案采用）**：`if not healthy_reads: read_targets = [write_ds]`。把读流量全部引导到当前健康可写的 MGR PRIMARY 上，业务查询照常执行，用户无感知！\n\n**为什么 `read_targets` 传 `[write_ds]` 而不是空列表**（技术与语法双重原因）：\n1. DistSQL 语法解析器要求 `READ_STORAGE_UNITS(...)` 括号里至少有一个合法标识符（空括号 `()` 在 ANTLR 文法中直接语法错误，会导致 `apply_readwrite_rule` 抛异常，反而触发不了任何降级，Proxy 还拿着已经全坏掉的 4 个旧读节点继续分发查询！）。\n2. 业务语义上，把 `READ_STORAGE_UNITS` 设为当前主库 `mgr_a`/`mgr_b`，Proxy 就把所有非事务 SELECT 路由到主库池子执行，绕开坏掉的读池。",
   "practice": "- `deploy/tools/ha_controller.py:612-617`：\n  ```python\n  if not healthy_reads:\n      log.warning(\"No healthy read replicas available; temporarily routing reads to PRIMARY %s\", write_ds)\n      read_targets = [write_ds]\n  else:\n      read_targets = healthy_reads\n  ```\n- 恢复自动化：当至少一个异步副本修复（IO/SQL ON 且延迟 < 30s）时，下一轮巡检 `healthy_reads` 非空，签名 `(write_ds, (healthy...))` 再次变化，自动发 DistSQL 把读流量切回读副本池，无需人工介入（Auto-Recovery）。\n- 观测与容量联动：\n  - 降级发生时 `mnd_ha_healthy_replicas` 为 `0`（注意指标统计的是真实健康副本数，不会因为降级到主库而显示 1，非常诚实！）；\n  - 告警 `MndFewHealthyReadReplicas`（健康副本 < 2 持续 5 分钟）会提前预警读冗余能力削弱，运维可在彻底归零前介入；\n  - 主库资源限额为 `cpus: \"2.0\", memory: 2G`，平时写流量用不满 2 核，降级期间临时承担全部读，但需警惕报表类大查询压垮主库 CPU。",
   "pitfalls": "- **降级反噬主库导致“全站雪崩”**：如果读流量里有未加索引的大范围慢查询（比如运营后台导出全年体检记录），平时在 4 个从库上慢慢跑无所谓；一旦降级全打到主库上，InnoDB 行锁/读锁争用和磁盘 IO 飙升会拖慢主库的 INSERT/UPDATE（预约下单、支付回调），导致**连写服务也挂掉**！\n  - **防护扩展**：生产应对降级场景配合连接池隔离与熔断限流——给管理后台/报表接口单独配置一个限流的只读连接池或慢查询超时（如 `max_execution_time=5000` 毫秒，MySQL 5.7.8+ 支持优化器 Hint `/*+ MAX_EXECUTION_TIME(5000) */` 强制终止超时的 SELECT，避免拖死主库！）。这是一个超实用的 MySQL 知识扩展。",
   "extension": "- **多机房/跨 AZ 容灾降级层级**：L1 读从库故障 → 切读主库；L2 主库负载过高 → 对非关键读接口（如历史体检报告推荐、资讯列表）返回本地缓存（Redis 兜底或 Caffeine 本地缓存）或降级静态页；L3 主库整体故障 → 限制非核心写入（排队），优先保障核心扣名额链路。体现分级降级矩阵思想。",
   "source": "deploy/tools/ha_controller.py:612-617",
   "refs": [
    "ha-replica-healthcheck",
    "ha-fencing-flapping",
    "cap-theorem-ha",
    "mysql-async-replica-readonly"
   ]
  },
  {
   "id": "ha-fencing-flapping",
   "domain": "ha",
   "title": "脑裂（Split-Brain）、抖动（Flapping）、迟滞窗口与多实例控制器安全",
   "level": "扩展",
   "tags": [
    "脑裂防护",
    "Fencing",
    "迟滞窗口",
    "分布式锁"
   ],
   "summary": "网络分区时防止双主同时写靠 Quorum 与 Fencing；防止路由在临界点反复横跳靠冷却期与迟滞窗口；运行多个 HA 控制器副本需要保证并发操作幂等或加 Leader 选举。",
   "principle": "**1. 脑裂（Split-Brain）与 Fencing（隔离 fencing  fencing 栅栏隔离）**\n脑裂指网络发生分区（如交换机故障把机房切成左右两半），左边 2 个节点认为右边死了，右边 1 个节点认为自己还能服务，结果两边各自选出一个 PRIMARY 同时接收写请求，造成数据永久分叉。\n- **第一道防线（数据层 Quorum）**：MGR 用多数派投票保证左边（2/3 票）能选新主继续写，右边（1/3 票）达不到多数派，组通信层自动停止事务认证。配合 `exit_state_action = READ_ONLY` 把落单旧主设为只读。所以 MGR 层面**天然抗双主脑裂**（与基于简单心跳超时的传统主从架构截然不同——传统主从若两边互相探测不到就都可能升主，需要 Keepalived 的 nopreempt + 脚本检查多数派或 STONITH 强制断电对端机器）。\n- **第二道防线（应用代理层防误连旧主）**：万一旧主变成 `READ_ONLY` 前还有几秒窗口，或者运维误把写连接指到只读节点，业务会收到 `read-only` 错误而失败，不会污染数据。`ha-controller` 找主库要求 `read_only=0` 也是同样的 fencing 检查。\n\n**2. 抖动（Flapping）与迟滞（Hysteresis）/ 冷却（Cooldown）**\n在阈值边缘震荡是分布式监控的常见顽疾（例如延迟刚好在 30 秒阈值上下波动）：\n- **迟滞窗口**：借鉴温控器原理——空调设定 26°C，不会是高于 26.01 制冷、低于 26.00 制热地每秒启停压缩机，而是 **升到 27°C 启动制冷，降到 25°C 停止制冷**。套用到副本探活：延迟 **> 45s 剔除**，**< 20s 才加回**（进出用不同阈值）。\n- **最小驻留时间（Min Hold Time / Cooldown）**：一个节点被加入读池后，至少保持 30 秒不被摘除（除非完全连不上）；同样触发动作后设置 10–15 秒冷却窗口。Prometheus 告警的 `for: 1m` 也是冷却思想的体现（持续 1 分钟都异常才触发告警，避免瞬时毛刺）。\n\n**3. 多实例部署 HA 控制器时的并发安全**\n当前编排中 `ha-controller` 只有 1 个容器。如果为了增加控制器自身冗余，把 `ha-controller` 扩成 2 个实例同时跑（`docker compose up --scale ha-controller=2`），会发生什么？\n- 两个控制器算出的目标拓扑几乎总是相同的（基于同一个 MySQL P_S 视图），所以它们并发执行 `ALTER READWRITE_SPLITTING RULE` 的结果是一样的（**幂等可收敛**），不会把规则改乱；\n- 但有两个小副作用：a) 网络往返期间某瞬间视图不一致，A 发 `mgr_a` 而 B 晚 0.1 秒发旧缓存 `mgr_b`（短暂后 A 下一轮 3 秒内再纠正）；b) 两者都会把 `mnd_ha_primary_switches_total` 各自计数一倍，Prometheus `sum()` 后指标翻倍失真。\n- 严谨的多实例控制器做法：用 Redis `SET lock_key uuid NX PX 10000`（带自动过期与看门狗续期的分布式锁）或 ZooKeeper 临时顺序节点实现 **Leader Election（领导选举）**，只有 Leader 实例负责发 DistSQL 和更新业务指标，其余实例热备待命。",
   "practice": "- 当前 MGR 防脑裂组合：`base-mgr.cnf` 的 `group_replication_exit_state_action = READ_ONLY` + 3 节点 Paxos Quorum + `ha_controller.py` 的 `read_only=0` 实连校验。\n- MGR 参数中还有两道防网络抖动的缓冲阀：`group_replication_member_expel_timeout = 60`（失联 60 秒才踢出，防止瞬断重连）与 `flow_control` 流控。\n- 运维层防呆：告警 `MndMgrPrimarySwitched`（`increase(mnd_ha_primary_switches_total[10m]) > 0`）一旦 10 分钟内发生切主立即发通知——如果是脑裂前兆或主库反复震荡，运维第一时间介入，而不是悄无声息。",
   "pitfalls": "- 以为 `SET lock_key NX` 分布式锁绝对安全：如果 Leader 拿到锁后发生 Full GC 暂停了 15 秒，锁已过期，另一个控制器拿到新锁开始干活，老 Leader GC 醒来后仍然以为自己有锁继续发请求（**脑裂式并发写**）。这就是为什么只依赖简单分布式锁不够，而 **DistSQL 本身是幂等声明式覆盖**拯救了我们的场景——即便锁失效两人同时写，写的也是同一个正确目标值，不会损坏数据。这就是“幂等设计优于单纯依赖分布式锁”的经典工程哲学（Martin Kleppmann《DDIA》中“fencing token 栅栏令牌”讨论的核心案例）。",
   "extension": "- **Fencing Token（栅栏令牌）进阶**：真正防“旧 Leader 醒来写坏数据”的标准解法是单调递增令牌（如 ZK 的 `zxid` 或 etcd revision）：每次 Leader 切换生成更大的序号 token，被写入方（这里是 Proxy）拒绝携带更小 token 的写请求。Sharded KV 和分布式文件系统（HDFS Lease）均采用此机制保证强一致单写者。",
   "source": "deploy/mysql/conf/base-mgr.cnf, deploy/tools/ha_controller.py:585-628",
   "refs": [
    "mysql-paxos-xcom",
    "ha-signature-idempotent",
    "cap-theorem-ha",
    "ha-replica-healthcheck"
   ]
  },
  {
   "id": "cap-theorem-ha",
   "domain": "ha",
   "title": "CAP 定理与 BASE 理论：在 MGR、Sentinel、MongoDB 副本集中的真实映射",
   "level": "扩展",
   "tags": [
    "CAP定理",
    "BASE",
    "网络分区",
    "CP与AP"
   ],
   "summary": "CAP 中的 P（分区容忍）在分布式网络中不可回避，真正抉择是分区发生时选 C（一致性，拒绝少数派写入）还是 A（可用性，允许各分区独立写入后合并）。",
   "principle": "Eric Brewer 提出的 CAP 定理常被误读为“三个指标只能三选二，随便挑两个”。准确理解是：\n- **C（Consistency，线性一致性/强一致性）**：在任意时刻，所有客户端读到的都是最近一次成功写入的值（或先后的合法顺序），不存在“刚从 A 写完，从 B 读到旧值”。\n- **A（Availability，可用性）**：每个发送到**非故障节点**的请求都能在有限时间内得到非错误响应（不要求读到最新值，但必须响应）。\n- **P（Partition Tolerance，分区容错性）**：网络发生丢包或链路断裂，把节点分成互不通信的若干组时，系统仍能继续运行。\n\n**核心推论**：现实中跨机房、跨容器网络丢包不可避免（P 必须保留），所以真正的选择题只在**网络分区发生的那一刻**摆在你面前：\n- 选 **CP**：少数派分区（比如 3 节点里落单的 1 台）即使收不到多数派消息，也不能擅自处理写请求（否则两边各写各的破坏一致性），因此少数派节点**拒绝服务（牺牲 A）**来保证数据不冲突。\n- 选 **AP**：各分区独立继续接收写请求（保证可用性 A），等网络恢复后再通过冲突解决算法（如 CRDT 无冲突复制数据类型、时间戳最后写入者胜 LWW）合并数据——但合并可能覆盖掉用户已经看到成功的操作，产生业务矛盾（例如两张剩余名额为 1 的票在两边分区各卖出去 1 张，合并后卖出 2 张，超卖了！）。\n\n**把本方案的四大存储组件放进 CAP 坐标系**：\n| 组件 | 模式选择 | 网络分区时的行为（牺牲 A 保 C 的实证） |\n| --- | --- | --- |\n| **MySQL MGR** | **CP** | 3 节点若 1 台在少数派网络，它无法获得 2 票 Paxos 认证，写入阻塞直至超时，且 `exit_state_action=READ_ONLY` 把它变只读；多数派 2 台正常选主写 |\n| **Redis Sentinel** | **偏 CP（最终一致性，但尽力保 C）** | 注意：Redis 主从复制本身是**异步**的！Sentinel 只在旧主失联时提升一个新主，它**不保证旧主已执行的写 100% 同步到新主**（存在异步丢数据窗口），但它用 `min-replicas-to-write` 和 quorum 尽量减少双主同时接写的时间（旧主隔离期间若配置 `min-replicas-to-write 1` 会自动停止写） |\n| **MongoDB 副本集** | **CP** | 3 节点选举需多数派（2 票）才能产生可写 Primary；落单节点自动降级为 Secondary 不可写。若写操作指定 `writeConcern: w:majority`，则已确认写成功的数据不会因切主回滚丢失（若 `w:1` 未开 majority 确认，仍可能发生 Rollback 回滚） |\n| **ZooKeeper** | **CP** | 遵循 ZAB 多数派提交，少于 2 个节点存活时拒绝一切写事务（保证元数据强一致），已同步的读在 Follower 上仍可提供 |\n| **ShardingSphere-Proxy（数据面路由）** | **对读降级体现局部 A** | `ha-controller` 在无健康读副本时把读切到主库，是在一致性允许范围内（读的是主库最新数据，不丢 C）提升系统整体 A 的典范——**它不违背 CAP，因为它没有牺牲一致性去换可用性** |\n\n**BASE 理论（Basically Available, Soft state, Eventually consistent，基本可用、软状态、最终一致性）**：\n作为对 AP 系统的工程补充，BASE 允许数据存在中间不一致状态，但最终会收敛一致。本方案中 **Redis 名额预扣 → MySQL 异步落库对账**、**异步只读副本读延迟** 就是典型的 BASE/最终一致性应用场景——在强一致不可兼得的高并发路径（秒杀扣名额）用软状态换取吞吐，再通过补偿与对账收敛到正确状态。",
   "practice": "- 体检预约名额防超卖（PRD R-01）体现了对 CAP 的清醒认知：名额是**稀缺不可超卖的强一致资源**（绝不能 AP 允许两边超卖后再合并），因此名额权威状态最终必须落在 CP 存储（Redis Lua 单线程原子扣减 + MySQL InnoDB 行锁兜底），而对时延不敏感的“科室检查结果查看”“历史体检列表分页”放在异步读副本上做 BASE 最终一致。\n- 组内 `mysql-consistency-level` 设 `BEFORE_ON_PRIMARY_FAILOVER` 进一步加固了 MGR 在 CP 模式下的 C（切主后依然强一致）。",
   "pitfalls": "- 把 CAP 理解成“Mysql 就是 CA、Mongo 就是 CP、Cassandra 就是 AP”贴在架构图上完事：CAP 只有在 **P 发生时**才有讨论意义，平时网络正常时大家都可以既 C 又 A。脱离网络分区谈 CAP 是没有工程指导意义的。",
   "extension": "- **PACELC 模型（CAP 的扩展升级版）**：由 Daniel Abadi 提出，形式化为 `if P (分区发生) then (A vs C) else (L (Latency 延迟) vs C (一致性))`——它指出即便网络没有分区（正常运行时），分布式系统也时刻在做**延迟与一致性**的权衡（例如 MGR 用 Paxos 跨网络确认换来了强一致但增加了提交延迟 RTT；MySQL 异步复制延迟低但弱一致）。PACELC 比 CAP 更贴近日常性能调优决策。",
   "source": "deploy/mysql/conf/base-mgr.cnf, deploy/redis/conf/sentinel.conf.template",
   "refs": [
    "mysql-consistency-level",
    "redis-sentinel-sdown-odown",
    "mongo-rs-election",
    "ha-read-degradation"
   ]
  },
  {
   "id": "redis-lua-quota",
   "domain": "redis",
   "title": "Redis 单线程模型、Lua 脚本原子性与体检名额防超卖（R-01）",
   "level": "实战",
   "tags": [
    "Lua脚本",
    "原子扣减",
    "防超卖",
    "单线程模型"
   ],
   "summary": "用 Lua 脚本把“查询剩余名额 → 判断 >0 → 扣减 DECR → 记录用户防重复预约”打包在 Redis 内一次原子执行，避免高并发下多条命令间的竞态条件。",
   "principle": "**业务痛点（PRD R-01 名额超卖）**：\n假设热门体检套餐只剩最后 1 个名额（Redis key `quota:pkg:1001` 值为 `\"1\"`），同一瞬间有 100 个用户并发点击“预约”：\n- 如果应用层写成两步 Java 代码：\n  ```java\n  Integer remain = redis.get(\"quota:pkg:1001\"); // 线程A、B都读到1\n  if (remain > 0) { redis.decr(\"quota:pkg:1001\"); createOrder(); } // 两个都通过判断，库存变-1，超卖！\n  ```\n  这是典型的 **Check-Then-Act（检查后执行）竞态条件（TOCTOU 竞态）**。即使给 `remain` 加 synchronized，在微服务多实例部署（多个 Spring Boot 容器）下，JVM 本地锁根本管不住跨进程并发！\n\n**解法：Redis + Lua 原子执行**：\nRedis 的核心命令执行模型是 **单线程事件循环（Reactor 模式）**——注意从 Redis 6.0 开始引入的多线程只负责**网络 IO 读写和协议解析（多线程读 socket、解析命令）**，真正的命令执行（计算、修改字典数据结构）**依然只有一个主线程串行执行**！而且 Redis 官方明确规定：**一个 Lua 脚本从开始到结束执行期间，不会被其他客户端的命令插入执行**（服务端把 Lua 脚本当作一个原子的黑盒事务执行，脚本内如果发生运行时错误，已经执行的修改也不会自动回滚——这一点务必牢记！Lua 的原子性体现在“不被打断/隔离性”，而不是关系数据库那种“出错自动回滚”的原子性！）。\n\n典型名额扣减 Lua 脚本逻辑：\n```lua\n-- KEYS[1]: 剩余名额key, KEYS[2]: 已预约用户集合key, ARGV[1]: 用户ID\nif redis.call('SISMEMBER', KEYS[2], ARGV[1]) == 1 then\n    return -1  -- 已预约过，防重\nend\nlocal stock = tonumber(redis.call('GET', KEYS[1]) or '-1')\nif stock <= 0 then\n    return 0   -- 名额已售罄\nend\nredis.call('DECR', KEYS[1])\nredis.call('SADD', KEYS[2], ARGV[1])\nreturn 1       -- 扣减成功\n```\n整个脚本里查重（SISMEMBER）、读库存（GET）、判断、扣库存（DECR）、记用户（SADD）5 个动作不可再分。并发 1 万个请求进来，Redis 主线程也是一个一个排队串行执行脚本，库存绝不会变成负数，同一用户绝不会重复占位！\n\n**为什么不能直接用 MySQL 行锁扣名额（对比认知）**：\n当然可以用 `UPDATE package_quota SET stock = stock - 1 WHERE id=1001 AND stock > 0`（利用 InnoDB 行级排他锁保证不超卖，条件 `stock > 0` 防止扣成负数），但在热点套餐秒杀瞬间，**几千个事务串行等待同一行记录的排他锁（Row Lock Queue）** 会导致：\n- InnoDB 行锁等待队列激增、死锁检测开销、连接池（如 HikariCP）线程全部 BLOCKED 在等锁上，拖垮整个数据库连接池；\n- 大量事务持有锁等待，引发锁超时（`Lock wait timeout exceeded`）。\nRedis 内存操作单机轻松支撑 **5–10 万 QPS**，Lua 脚本在内存里跑完只需几微秒，无磁盘锁竞争。这就是把“名额计数器前置到 Redis，MySQL 负责最终持久化与兜底”的根本原因。",
   "practice": "- `docker-compose.yml:592-593` 注释明确点题：“Redis 一主两从 + 3 Sentinel（名额扣减 Lua 原子操作依赖）……极端降级走 DB 行锁（PRD 4.2）”。\n- `deploy/redis/conf/redis.conf.template` 中：\n  - `maxmemory-policy noeviction`（保护名额计数器不被 LRU 淘汰）；\n  - `appendonly yes` + `appendfsync everysec`（尽量保留扣减后的最新计数）；\n  - `rename-command FLUSHALL \"\"` / `rename-command FLUSHDB \"\"`（防止误执行清库命令把名额 key 全部清空造成超卖事故）；\n  - `requirepass` 与 `masterauth`（所有访问必须认证）。\n- 后端 Spring Boot 接入（`app` 环境变量 `809-810` 行）：使用 Sentinel 模式连 Redis，当 Redis 主库故障切换时 Lettuce 客户端自动重连新主库继续执行 Lua。极端情况 Redis 整体不可用，业务降级到 `UPDATE ... WHERE stock > 0` 的 MySQL 原子扣减 + DB 唯一索引防重复预约（用户 ID + 排期 ID 建唯一索引 `uk_user_schedule`，即使超卖判断漏了数据库层也会拦住重复预约）。",
   "pitfalls": "- **Lua 脚本报错不回滚**：如果脚本第 4 行 `DECR` 扣了库存，第 5 行 `SADD` 因为 key 类型不对（比如该 key 之前存的是 string）抛 WRONGTYPE 错误，整个脚本中止，**已经扣掉的库存不会自动还回来**！所以 Lua 脚本里的 `KEYS` 和类型必须严格预先规范好，把可能出错的操作尽量放在修改操作之前做预检查。\n- **不要在 Lua 脚本里执行慢操作（大循环/大 key 遍历）**：因为脚本执行期间 Redis 全局阻塞（连 ping 都不会响应），一个跑了 500ms 的 Lua 循环会让所有业务线程超时。必须保证 Lua 脚本在微秒/毫秒级完成。",
   "extension": "- **Redis 7 的 Functions 替代 Script Load**：Redis 7.0 引入 `FUNCTION LOAD` 持久化函数库（ECMAScript/Lua），比传统 EVALSHA 脚本缓存更清晰，支持库级别版本管理。Spring Data Redis 6.x+ 已支持。\n- **防刷与限流前置**：除了库存原子扣减，入口 Nginx 的 `limit_req`（见网关域）负责按 IP 限速，Lua 脚本里的用户 `SADD` 负责单用户限购，形成“网关限流 → 分布式应用锁防重 → Redis Lua 库存扣减 → MySQL 唯一索引最终兜底”的四层防超卖漏斗。",
   "source": "deploy/redis/conf/redis.conf.template, docker-compose.yml:591-593",
   "refs": [
    "redis-noeviction",
    "redis-cache-consistency",
    "mysql-index-transaction",
    "nginx-ratelimit-headers"
   ]
  },
  {
   "id": "redis-cache-consistency",
   "domain": "redis",
   "title": "Redis 名额与 MySQL 订单的最终一致性：异步落库、补偿回滚与降级切换",
   "level": "扩展",
   "tags": [
    "最终一致性",
    "补偿机制",
    "对账",
    "缓存一致性"
   ],
   "summary": "Redis 扣名额成功但写 MySQL 订单失败时如何回补库存？主库宕机 Redis 丢了最后 1 秒 AOF 数据怎么办？用异步流水、补偿事务和定期对账收敛一致性。",
   "principle": "把库存放 Redis 后，引入了一个新的经典分布式难题：**内存态（Redis）与持久态（MySQL）之间的一致性问题**。因为两个存储系统之间无法共用一个单机 ACID 事务（除非引入昂贵的分布式事务 XA，高并发下吞吐骤降，不建议）。\n\n**不一致场景一：Redis 扣减成功，MySQL 写订单失败**（如数据库连接抖动、SQL 执行超时、或用户下单后超时未支付需要释放名额）：\n- **同步补偿（Saga 补偿事务 / TCC 的 Cancel 阶段）**：在 Spring 业务方法里用 `try { redis Lua 扣减; mysql 插入订单; } catch (Exception e) { redis Lua 回补(INCR 库存 + SREM 用户); }`。注意：回补的 Lua 脚本必须做**幂等保护**（比如记录一个 `compensated:{orderToken}` 标志位，只有扣减成功的同一笔流水才能回补一次，防止网络超时导致重试时回补两次把库存越加越多！）。\n- **超时未支付订单自动释放**：下单时把订单号和名额绑定写入 Redis ZSet（按支付截止时间戳排序的延时队列），用定时任务扫描到期的未支付订单，执行取消 SQL 与 Lua 回补库存。或生产用 RocketMQ 延迟消息触发关单回补。\n\n**不一致场景二：Redis 主库宕机，Sentinel 切到新主，旧主最后几百毫秒写入的数据丢失**\n- 根因：Redis 主从复制是**异步**的（即使开了 AOF `everysec`，AOF 也是写在**主库本机磁盘**上的，旧主宕机后它本机磁盘上的最后 1 秒 AOF 在新主提升时还没通过主从复制传过去，切换后新主的主库内存里就没有最后 1 秒的几笔扣减！）。\n- **业务层终极对账（Reconciliation）**：因为 MySQL 订单表是真实的交易凭证，绝不允许库存与订单总数永久偏离。设计一个**定时对账任务**（如每 1 分钟运行一次）：\n  `Redis 应有剩余库存 = 套餐总配额 - MySQL 中有效订单数（状态 IN ('PAID', 'BOOKED', 'PENDING_PAY')）`\n  用 Lua 脚本原子修正 Redis 中的库存 key（或直接以 DB 值覆盖校准库存，并将差额记录告警日志供人工复核）。有了对账兜底，即便 Redis 发生故障切换短暂丢失几笔计数，系统也能在分钟内自动收敛回精确状态！\n\n**降级链路切换（Failover 到 MySQL）**：\n当应用检测到 Redis 哨兵连续超时或执行 Lua 报错时（用熔断器 Resilience4j CircuitBreaker 统计 50% 失败率后自动熔断），临时把扣减流量切到 MySQL 行锁路径（`UPDATE ... WHERE stock > N AND stock > 0`），保证业务不断；待 Redis 集群恢复健康、且通过 MySQL 订单数重新同步库存到 Redis 后，再关闭熔断器切回 Redis 快速通道。",
   "practice": "- 部署侧支撑：\n  - 3 个 Sentinel（quorum=2）尽可能快地完成主库切换（`down-after-milliseconds mymaster 3000` + `failover-timeout 15000`，一般 5–15 秒内完成切换）。\n  - `app` 配置 `SPRING_DATA_REDIS_SENTINEL_MASTER: mymaster` 与 3 个 Sentinel 地址（`docker-compose.yml:809-810`），Lettuce 客户端自动感知新主。\n  - `redis.conf.template` 中 `appendonly yes` 与 `appendfsync everysec` 尽量减少单机重启时的数据丢失窗口。\n  - `rename-command FLUSHALL \"\"` 防止灾难性清空（清空了库存 key 若按“缺省即 0”处理会导致停售，若按“缺省即最大配额”初始化逻辑处理更危险——会直接放出一整批超额库存造成超卖！**应用设计原则：Redis 库存 key 不存在时，绝不能默认用最大库存重建**，而应先查 MySQL 有效订单数计算剩余库存再原子加载！）。",
   "pitfalls": "- **缓存重建时的击穿（Cache Stampede）**：Redis 刚重启库存 key 还没加载时，几千个并发请求同时穿透去查 MySQL 计算库存，直接打垮 DB。解决：加载库存用分布式锁或 `SET NX`（只有一个请求获准去 DB 算初始值并写回 Redis，其他请求短暂自旋重试或直接返回排队中）。",
   "extension": "- **消息队列异步削峰 + 最终落库**：超大规模秒杀（如双 11）更极致的做法是 Redis Lua 扣名额成功后发一条 MQ 消息（RocketMQ/Kafka）立即给用户返回“排队中/锁座成功”，后端消费 MQ 慢慢写入 MySQL 生成正式订单。用户感知零延迟，DB 写入被削峰填谷。中小型医院体检预约量级通常直接“Redis 同步扣 + MySQL 同步插单 + 失败补偿”即可，不必过度引入 MQ 复杂度。",
   "source": "docker-compose.yml:809-810, deploy/redis/conf/redis.conf.template",
   "refs": [
    "redis-lua-quota",
    "redis-persistence-rdb-aof",
    "wechat-idempotency-distributed",
    "mysql-index-transaction"
   ]
  },
  {
   "id": "redis-noeviction",
   "domain": "redis",
   "title": "`maxmemory-policy noeviction`：为什么库存 key 绝不能被 LRU 淘汰",
   "level": "基础",
   "tags": [
    "noeviction",
    "内存淘汰",
    "库存保护"
   ],
   "summary": "Redis 满内存默认常用策略是 LRU 淘汰旧 key（适合缓存业务）；对名额计数器而言，被悄悄淘汰等于库存 key 丢失，轻则业务异常重则引发超卖，必须 noeviction 拒绝写入并报警。",
   "principle": "当 Redis 内存使用量达到 `maxmemory` 上限时，如果还有新的写命令进来需要分配内存，Redis 的行为由 `maxmemory-policy` 决定。官方提供 8 种典型策略（7.x 扩展后更多）：\n\n| 策略 | 行为描述 | 适用场景 | 用于库存名额的风险 |\n| --- | --- | --- | --- |\n| `noeviction` | **不淘汰任何 key**，直接让所有可能增加内存的写命令报错返回 `OOM command not allowed...` | **计数器、库存、分布式锁、核心持久状态** | 写入失败显式报错，业务能感知并降级，绝不静默丢数据 |\n| `allkeys-lru` | 从全部 key 中淘汰“最近最少使用（Least Recently Used）”的 key | 纯缓存场景（查 DB 可重建） | **灾难**：冷门套餐的库存 key 很久没人查，被悄悄删掉！后续访问缓存未命中，若应用误初始化成全量库存就会超卖 |\n| `volatile-lru` | 只在设置了过期时间（TTL）的 key 中按 LRU 淘汰 | 部分有 TTL 的缓存 | 若库存 key 恰好设了 TTL 就会淘汰；没设 TTL 的 key 不淘汰但也可能依然写满 OOM |\n| `allkeys-random` / `volatile-random` | 随机挑 key 淘汰 | 不常用，近似缓存淘汰 | 同样不可控 |\n| `volatile-ttl` | 淘汰 TTL 剩余时间最短的 key | 即将过期会话清理 | 不可控 |\n| `allkeys-lfu` / `volatile-lfu`（Redis 4.0+） | 按**访问频率**（Least Frequently Used）淘汰，比 LRU 更能识别“虽然刚被扫过但不常用”的数据 | 热点明显的缓存 | 计数器虽频繁更新不会被立刻淘汰，但在冷门时段仍有风险 |\n\n**核心工程原则**：**“缓存（Cache）”与“数据存储/状态机（Store）”必须严格区分淘汰策略**。\n- 套餐详情缓存、字典表缓存：丢了能从 MySQL 查出来重新加载，可以随便 LRU 淘汰。\n- 库存剩余名额、防重 Set、分布式锁标记：这是系统的**状态事实本身**，丢了就是丢状态！所以必须 `noeviction`。\n\n**`noeviction` 下写满了会发生什么？业务会挂吗？**\n- 当内存真的打满时，新用户预约写 Lua 会收到 Redis 返回的 OOM 错误 → 触发应用层的**降级机制**：降级走 MySQL 行锁扣库存，同时触发 Redis 内存告警。\n- 因此 `noeviction` 不是“不用管内存了”，而是**“用显式报错+监控告警换取绝不静默丢失状态”**。要求运维必须给足内存余量并配好 `used_memory / maxmemory` 使用率告警（如超过 75% 提前预警扩容）。",
   "practice": "- `deploy/redis/conf/redis.conf.template` 倒数第 6 行：\n  `maxmemory __REDIS_MAXMEMORY__`\n  `maxmemory-policy noeviction`\n  注释原文：“PRD R-01 名额计数器绝不能被 LRU 淘汰！禁用逐出，并给足容器内存余量防 OOM。”\n- `docker-compose.yml:85` 通过环境变量 `REDIS_MAXMEMORY: ${REDIS_MAXMEMORY:-384mb}` 注入到 `start-redis.sh` 的 `sed` 替换，把 `__REDIS_MAXMEMORY__` 替换为 `384mb`。\n- 业务 Redis 数据量评估：预约库存计数器（几千个套餐 × 日期 key，仅几 MB）+ 防重 Set + 分布式锁，几十 MB 顶天了。384MB 对纯库存计数来说极其宽裕，只有乱往里面塞超大对象（如把几 MB 的体检报告 PDF 或几十万行查询结果 JSON 塞进 Redis）才会打满——**所以规范应用侧严禁在 Redis 里存大对象**。",
   "pitfalls": "- **把 Redis 同时当缓存和库存库用在一个实例里，配了 `allkeys-lru`**：一旦缓存数据暴涨，库存 key 被无声淘汰，故障排查极难（日志里没有任何报错，库存就这么“丢”了）。\n- **只设 `maxmemory` 不设容器 `memory limit`（或反过来 limit 比 maxmemory 小很多）**：见下一节点——容器 cgroup OOM Kill 会直接杀掉 Redis 进程（比 OOM 报错拒绝写惨烈得多，进程都死了连降级读写都不受控）。",
   "extension": "- **近似 LRU 的采样算法**：Redis 的 LRU 不是严格维护双向链表的精确 LRU（精确 LRU 每次访问都要移动链表节点并占额外内存），而是每次随机采样 `maxmemory-samples`（默认 5）个 key 放入淘汰池比较空闲时间，Redis 7 默认近似精度已很高。`redis.conf` 可通过 `maxmemory-samples 10` 提高精度（增加少量 CPU 开销）。",
   "source": "deploy/redis/conf/redis.conf.template, docker-compose.yml:85, 107-111",
   "refs": [
    "redis-memory-aof-buf",
    "redis-lua-quota",
    "redis-cache-consistency",
    "container-limits-security"
   ]
  },
  {
   "id": "redis-memory-aof-buf",
   "domain": "redis",
   "title": "容器内存上限 = `maxmemory` × 2 的底层原因：AOF 重写缓冲、fork COW 与 jemalloc",
   "level": "进阶",
   "tags": [
    "AOF重写缓冲",
    "fork COW",
    "OOM Killer",
    "内存碎片"
   ],
   "summary": "Redis 主进程执行 maxmemory 限制只算逻辑数据内存，不算 AOF 重写缓冲区与 fork 子进程写时复制（COW）内存页，因此容器 cgroup limit 必须留足 2 倍左右余量。",
   "principle": "运维经常困惑：“我明明设了 `maxmemory 4gb`，为什么容器在 `memory: 4G` 限制下还是被 OOM Kill 了？”\n答案在于 **Redis 的 `maxmemory` 限制的只是“数据集本身”的内存（`used_memory` 中的 dataset 部分）**，而 Redis 进程实际向操作系统申请的内存（RSS）还包含下面几块“隐形内存大户”：\n\n**1. AOF 重写缓冲区（AOF Rewrite Buffer）**\nRedis 后台做 AOF 重写（`BGREWRITEAOF`）时，为了不阻塞主线程，会 `fork` 出一个子进程：\n- 子进程在内存里遍历当前数据集生成全新的紧凑 AOF 文件（写入临时文件再原子 rename）。\n- 在子进程写新 AOF 文件的**这几秒到几十秒期间**，主进程还在不断接收新的写命令（比如用户还在下单扣库存）！\n- 这些新命令既要写入**旧 AOF**（保证重写期间旧文件不丢最新状态），又要放进 **AOF 重写缓冲区（aof_rewrite_buffer）**——等子进程写完新 AOF 后，主进程把缓冲区里积累的命令**追加拼接到新 AOF 文件尾部**，保证新旧数据无缝衔接！\n- 如果 Redis 平时负载高、重写耗时 30 秒且每秒 5000 个写命令，这个重写缓冲区可能膨胀几百 MB 甚至上 GB——**这部分内存不计入 maxmemory 淘汰计算**！（Redis 对 AOF buffer 有 `maxmemory` 超限保护或 `aof-rewrite` 相关限制，但内核 RSS 占用依然真实发生）。\n\n**2. `fork()` 写时复制（Copy-On-Write, COW）内存放大**\n`fork` 出子进程瞬间共享父进程物理内存页，但随着主进程继续处理写请求，被修改过的内存页（页大小 4KB）会被复制一份给主进程用（COW 机制）。Linux 下若 `Transparent Huge Pages`（透明大页 THP，页大小 2MB）开启，每次修改 4KB 会连带复制整页 **2MB**！这就是为什么 Redis 官方文档强烈建议关闭 Linux THP（`echo never > /sys/kernel/mm/transparent_hugepage/enabled`）的原因——THP 会让 COW 内存开销放大数百倍，极端情况下 fork 期间父进程内存翻倍触发 OOM！\n（注：Docker 容器内无法修改宿主机 THP 设置，必须在宿主机层面通过 grub 或 systemd tmpfiles 关闭；在 Docker Desktop 虚拟机里可在其 Linux VM 中调整。）\n\n**3. jemalloc 内存碎片（`mem_fragmentation_ratio`）**\nRedis 编译默认使用 `jemalloc` 分配器代替 glibc malloc。当大量 key 频繁创建和删除（如库存临时锁、短 TTL 防重 token），释放的小块内存不连续无法归还操作系统，导致已分配 RSS 大于数据逻辑大小——`used_memory_rss / used_memory` 比值（碎片率）健康值通常在 1.0–1.5 之间，超过 2.0 说明碎片严重。\n\n因此 `容器 memory limit >= maxmemory × 2` 是一个经典经验安全公式：\n- `maxmemory`：384MB（数据集上限，超了触发 noeviction 拒绝写）；\n- 容器 limit：768MB（剩下的 384MB 专门留给 AOF 重写缓冲、客户端输入/输出缓冲区 client buffer 和 fork COW 页开销），确保**宁可触发可恢复的 noeviction，也绝不触发致命的进程 OOM 被杀**。",
   "practice": "- 对照查看 `docker-compose.yml:85` 与 `107-111`：\n  - `REDIS_MAXMEMORY: ${REDIS_MAXMEMORY:-384mb}`\n  - `deploy.resources.limits.memory: 768M`（正好是 384mb × 2，注释写得很清楚）。\n- `redis.conf.template` 同时配置了 `auto-aof-rewrite-min-size 64mb`（AOF 文件不到 64MB 不做重写）和 `auto-aof-rewrite-percentage 100`（AOF 文件比上次重写后体积增长 100%，即翻倍时才触发下一次重写）——避免小实例频繁重写产生内存抖动。\n- Sentinel 容器内存限制只有 128M（`docker-compose.yml:144`）：因为 Sentinel 不存业务 KV 数据，只占几 MB 状态内存，128M 绰绰有余。",
   "pitfalls": "- 把容器 limit 设成与 `maxmemory` 相等（如 maxmemory=384mb, limit=384M），平时运行好好的，某天后台触发一次 AOF rewrite 或备份 fork（RDB bgsave）瞬间 OOM 挂掉主库，引发 Sentinel 切换——**很多 Redis“定时性重启”事故的根因都是 AOF 重写触发内存超限**！\n- Redis 内存超限 OOM 被杀后，由于本方案 `restart: unless-stopped` 会自动拉起，若开启了 `dir /data` 持久化它会重放 AOF 恢复数据（需要几秒钟到几十秒，恢复期间 Sentinel 可能判它下线进一步加剧集群动荡）。",
   "extension": "- **主动内存碎片整理（Active Defragmentation）**：Redis 4.0+ 提供 `activedefrag yes` 配置（jemalloc 在后台主动把碎片内存页拷贝合并腾出连续空间归还 OS），可缓解碎片率过高，但需消耗 CPU 且对 jemalloc 版本有要求。日常最实用的防碎片手段是避免频繁写入大量不同大小的临时字符串并设置合理 TTL。",
   "source": "docker-compose.yml:85, 107-111, deploy/redis/conf/redis.conf.template",
   "refs": [
    "redis-persistence-rdb-aof",
    "redis-noeviction",
    "container-limits-security",
    "compose-volumes-tmpfs"
   ]
  },
  {
   "id": "redis-persistence-rdb-aof",
   "domain": "redis",
   "title": "RDB 快照与 AOF 持久化：`appendfsync everysec` 与混合持久化机制",
   "level": "基础",
   "tags": [
    "RDB",
    "AOF",
    "everysec",
    "混合持久化"
   ],
   "summary": "RDB 是紧凑二进制全量快照适合灾备恢复，AOF 记录写命令日志可精细控制刷盘频率；everysec 每秒刷盘最多丢 1 秒数据，7.x 默认混合持久化让恢复更快。",
   "principle": "内存数据库的悖论：数据在内存里最快，但断电即失忆。Redis 提供两种互补的持久化机制：\n\n**1. RDB（Redis Database，快照快照 Snapshotting）**\n- 本质：在某一时间点把内存中整个数据集**压缩二进制序列化**成单个文件（`dump.rdb`）。\n- 触发方式：`save 900 1` 等规则触发 `bgsave`（后台 fork 子进程写 RDB）、手动 `SAVE`（同步阻塞主线程，生产禁用！）或主从全量同步时自动生成。\n- 优点：文件紧凑、体积小、**恢复速度极快**（直接把二进制数据加载回内存重建字典，无需逐条执行命令）；灾备拷贝到异地归档非常友好。\n- 缺点：**数据丢失窗口大**——两次快照间隔（比如 5 分钟）内宕机，这 5 分钟内所有写操作全丢。对每分每秒都在扣库存的体检预约来说，只靠 RDB 会丢失几分钟订单对应的库存扣减记录。\n\n**2. AOF（Append Only File，追加命令日志）**\n- 本质：把所有**非只读且会修改内存的写命令**（如 `DECR`、`SADD`、`SET`）以 Redis 协议文本格式**追加**记录到 `appendonly.aof` 文件中。\n- 关键参数 **`appendfsync`**（刷盘策略——数据从内核 Page Cache 真正落盘到物理磁盘的时间点）：\n  - `always`：每执行一个写命令就 `fsync` 一次磁盘。最安全（宕机最多丢正在执行这一条命令），但性能最低（每次写都要等磁盘 IO 几毫秒，QPS 掉到几千）。一般无需追求。\n  - **`everysec`**：**每秒一次 `fsync`**。由一个后台 bio 线程每秒把最近一秒积累在 AOF 缓冲区的数据刷入磁盘。性能与安全的最佳平衡——即便机器突然断电，**最多丢失最近 1 秒内的写操作**（而且这些丢失的数据在 Redis 和 MySQL 对账兜底体系内可以找回）。这也是本方案的选型。\n  - `no`：完全不主动 `fsync`，由操作系统内核自己决定什么时候刷（Linux 默认约 30 秒），最快但可能丢几十秒数据，不推荐生产。\n- AOF 重写（Rewrite）压缩：AOF 是追加式的，对同一个计数器连续 `DECR` 1000 次会记 1000 行，其实结果只相当于一次 `DECR 1000`。AOF 重写用后台子进程读取当前内存数据，生成**最少条命令的新 AOF 文件**替换旧文件，防止 AOF 无限膨胀拖慢重启恢复速度。\n\n**3. 混合持久化（AOF Use RDB Preamble，Redis 4.0+ 引入，5.0/7.0 默认开启）**\n- 传统 AOF 重启恢复是逐行执行文本命令，几十万行要跑几秒到几十秒。\n- 开启混合持久化（配置项 `aof-use-rdb-preamble yes`，7.x 默认 yes）后，AOF 重写生成的新文件**前半段是 RDB 二进制快照头（快速全量恢复），后半段拼接重写期间新发生的增量 AOF 命令**。重启加载时 Redis 先像读 RDB 一样秒速载入底座数据，再把尾巴上的增量命令跑一遍即可，兼顾了 AOF 不丢数据和 RDB 快速恢复！\n\n**加载优先级**：同时存在 AOF 和 RDB 文件时，只要 `appendonly yes` 开启，Redis 启动**优先加载 AOF 文件**（因为 AOF 数据通常比 RDB 更新更全）。",
   "practice": "- `deploy/redis/conf/redis.conf.template`：\n  ```\n  dir /data\n  appendonly yes\n  appendfsync everysec\n  auto-aof-rewrite-percentage 100\n  auto-aof-rewrite-min-size 64mb\n  ```\n- 数据落盘目录 `/data` 挂载了 Named Volume（`redis-1-data:/data` 等），确保容器删除重建后 `/data` 里的 AOF/RDB 文件还在，重启可直接恢复库存状态；配置文件渲染在 tmpfs `/tmp/redis.conf` 与数据文件分离。\n- 注意 3 个 Redis 节点都有 `appendonly yes`（从库也开 AOF）：如果从库晋升为 Master（Sentinel 切换）后，它能依靠自己的 AOF 独立恢复持久化而不完全依赖新主。",
   "pitfalls": "- **不要依赖 AOF 单独解决主备切换丢数据**：前面在 `redis-cache-consistency` 已强调，AOF 是**本机磁盘持久化**，主库突然死机时最后 1 秒的 AOF 记录还没来得及通过主从复制发给从库，从库提升为新主时同样缺这 1 秒数据——**持久化（Persistence）防的是“单机断电重启失忆”，复制（Replication）防的是“单机彻底报废”，两者解决的是不同维度的问题，缺一不可**！\n- 生产不要把 Redis 放在没有任何冗余的单块云盘且无备份策略环境里：AOF 文件本身也可能损坏（如机器掉电时磁盘写入半截命令），Redis 提供 `redis-check-aof --fix` 修复工具截断最后不完整的一行。",
   "extension": "- **AOF 文件目录结构（Redis 7 变化）**：Redis 7.0 引入 **Multi-Part AOF（多部分 AOF）**，不再只有一个大文件，而是把重写后的基底文件（base AOF）和正在写入的增量文件（incr AOF）以及清单文件（manifest）放在 `appenddirname`（默认 `appendonlydir`）文件夹下，便于原子替换和主从复制传输。运维在 `/data` 目录里看到的不再是孤零零的 `appendonly.aof`，而是一个 `appendonlydir/` 目录，做冷备份时要整个目录一起拷。",
   "source": "deploy/redis/conf/redis.conf.template",
   "refs": [
    "redis-memory-aof-buf",
    "redis-replication-psync",
    "redis-cache-consistency",
    "compose-volumes-tmpfs"
   ]
  },
  {
   "id": "redis-replication-psync",
   "domain": "redis",
   "title": "Redis 主从复制：全量同步与 PSYNC 部分重同步、复制积压缓冲区",
   "level": "进阶",
   "tags": [
    "PSYNC",
    "复制积压缓冲区",
    "全量同步",
    "主从复制"
   ],
   "summary": "主从复制分首次全量同步（fork RDB 传输 + 缓冲区增量回放）与断线重连后的部分重同步（根据 repl_offset 从 backlog 补发缺失命令），backlog 太小会频繁触发全量同步风暴。",
   "principle": "Redis 一主两从（`redis-1` 主，`redis-2/3` 从）的数据同步分两个阶段：\n\n**1. 连接建立与角色配置**：从节点配置 `replicaof <master_ip> 6379`（启动脚本在运行期通过 `--replicaof` 命令行参数传入，优先级高于配置文件），并向主库发送 `PSYNC` 命令。因为连主库需要密码认证，模板里同时配置了 `requirepass`（本机访问密码）和 `masterauth`（作为从库去连主库时用的密码）——两者密码相同，确保主从互认。\n\n**2. 全量同步（Full Resynchronization）与 `PSYNC`**：\n首次连接时，从库向主库发 `PSYNC <master_runid> <repl_offset>`。由于是第一次，它不知道主库 runid，发送 `PSYNC ? -1`。\n- 主库收到后回复 `+FULLRESYNC <runid> <offset>`，然后执行 `bgsave` fork 子进程生成 RDB 快照；\n- 在生成 RDB 和通过网络传输 RDB 给从库的过程中，主库新接收的写命令会缓存在**复制缓冲区（Replication Buffer）**里；\n- 从库接收完 RDB 清空本地旧数据并载入，再向主库索取缓冲区的增量写命令回放，追平进度后进入持续增量复制状态（主库实时把后续写命令流式发给所有从库）。\n\n**3. 部分重同步（Partial Resynchronization）与复制积压缓冲区（Replication Backlog）**\n- 场景：从库因网络闪断 10 秒而断开了与主库的连接，随后又恢复了。这 10 秒里主库写了 5000 个命令，难道要重新拷贝几十 GB 的 RDB 全量同步一次吗？不用！\n- 主库在内存里维护一个**定长环形队列缓冲区：`repl_backlog`（复制积压缓冲区，默认大小约 1MB）**。主库每执行一个写命令，除了发给从库，也把它按全局偏移量 `offset` 写进这个环形缓冲区。\n- 从库每收到主库一个字节的命令流，就更新自己的 `repl_offset` 并定时向主库汇报 `REPLCONF ACK <offset>`（主库据此还能知道每个从库同步到了哪个位置）。\n- 从库重连时发送 `PSYNC <上次主库runid> <自己当前的repl_offset>`。主库检查：\n  a) runid 是否与自己一致（若主库重启过 runid 变了，只能全量同步！）；\n  b) 从库请求的 offset 对应的命令**还在不在 `repl_backlog` 环形缓冲区里**（如果被更新的大量写命令覆盖挤出去了，返回 `+FULLRESYNC` 只能全量同步；如果还在，直接回复 `+CONTINUE`，只把 backlog 里 offset 之后的缺失命令补发给从库——几秒闪断瞬间恢复）！\n\n**`repl_backlog_size` 调优**：默认 1MB 对于写流量不大的业务够用；但高并发秒杀写峰值高时，10 秒闪断产生的写流量若超过 1MB 就会触发昂贵的全量同步。生产可配置 `repl-backlog-size 64mb`（内存充足时）降低全量同步概率。另外 `repl-diskless-sync`（无盘复制：RDB 不落地磁盘直接通过 socket 流式发给从库，减少磁盘 IO）在磁盘慢的云主机上也值得了解。",
   "practice": "- `redis.conf.template` 配了 `requirepass __REDIS_PASSWORD__` 和 `masterauth __REDIS_PASSWORD__`，保证主库有密码时从库 `replicaof` 能认证通过。若漏配 `masterauth`，从库日志会刷 `Error 1054/NOAUTH: Authentication required` 且一直卡在连接主库失败状态！\n- 从库重挂关系不在配置文件里写死 `--replicaof`，而是在启动脚本 `start-redis.sh` 里**先向 Sentinel 询问当前主库地址再动态传入**——因为运行期一旦发生 Sentinel 切换，主库已不是最初的 `redis-1`，若静态写死 `replicaof redis-1` 重启后又会指错（详见 `redis-startup-topology-check`）。",
   "pitfalls": "- **读写一致性误解**：从库默认只读（`replica-read-only yes`），但主从复制是异步的，在主库写入后立刻读从库仍可能读到旧值。Redis 提供 `WAIT numreplicas timeout` 命令（阻塞当前客户端直到本次写入被至少 N 个从库确认收到，类似 MySQL 半同步）——如果名额扣减要求极高的不丢数保障，可在关键扣减后调用 `WAIT 1 100`（最多等 100ms 让至少 1 个从库收到日志，显著降低主库宕机丢库存概率！），不过 `WAIT` 会降低并发吞吐，需权衡。",
   "extension": "- **Redis 6/7 复制流保序与 backlog 共享改进**：Redis 7.0 优化了从库连接断开重连时共享 backlog 引用计数，减少多副本同时重连造成的内存复制压力。",
   "source": "deploy/redis/conf/redis.conf.template, deploy/redis/scripts/start-redis.sh:698-714",
   "refs": [
    "redis-startup-topology-check",
    "redis-persistence-rdb-aof",
    "redis-sentinel-failover-flow"
   ]
  },
  {
   "id": "redis-sentinel-sdown-odown",
   "domain": "redis",
   "title": "Sentinel 哨兵监控：主观下线 SDOWN、客观下线 ODOWN 与 `quorum=2` 的真正含义",
   "level": "进阶",
   "tags": [
    "Sentinel",
    "SDOWN/ODOWN",
    "quorum",
    "防误判"
   ],
   "summary": "单个 Sentinel 认为主库无响应是主观下线（SDOWN）；超过 quorum 个 Sentinel 都报告主库不可达才达成客观下线（ODOWN），触发故障转移授权条件之一。",
   "principle": "Sentinel 是 Redis 官方的高可用守护进程（特殊模式的 Redis 服务器，用 `redis-sentinel` 启动）。它不负责存数据，只负责 **监控（Monitor）→ 通知（Notification）→ 自动故障转移（Automatic Failover）→ 配置提供（Configuration Provider）** 四件事。\n\n**Sentinel 如何监控主库**：每个 Sentinel 每秒向主库发送 `PING`（或心跳探测），并向其他 Sentinel（通过主库的 Pub/Sub 发布订阅频道 `__sentinel__:hello` 互相发现对方！）交换自己观察到的主库状态。\n\n**1. 主观下线（SDOWN, Subjectively Down）**\n- 如果 Sentinel-A 向 `redis-1`（主库）连续发送心跳，超过 **`down-after-milliseconds mymaster 3000`**（本方案配置 3000 毫秒 = 3 秒）都没收到有效回复（或者收到 `-LOADING`、`-MASTERDOWN` 等错误，或连接超时），Sentinel-A 单方面认为主库“可能挂了”。\n- 标记为 `SDOWN` **不会触发故障转移**——因为如果只是 Sentinel-A 自己的网络卡了（比如它和主库之间的网线断了，而主库和其他 2 个 Sentinel 通信完全正常），贸然切换就会导致主库没死却强行换主（脑裂隐患）。\n- 对应配置：`sentinel down-after-milliseconds mymaster 3000`。这个值越小，故障发现越快，但对网络抖动越敏感。3000ms（3 秒）对局域网/云内网是灵敏且稳妥的折中。\n\n**2. 客观下线（ODOWN, Objectively Down）**\n- Sentinel-A 发现主库 SDOWN 后，会向其他 Sentinel 发送 `SENTINEL is-master-down-by-addr <ip> <port> <current_epoch> *` 询问它们怎么看。\n- 如果**在指定时间窗口内，认为主库已下线的 Sentinel 数量（包括自己）达到了配置中的 `quorum` 值（本方案 `sentinel monitor mymaster redis-1 6379 2` 里的最后一个数字 `2`）**，主库状态就升级为 `ODOWN`（客观下线）。\n- **注意区分 `quorum` 和“故障转移实际执行授权票数”的区别（很多人搞混）**：\n  - `quorum` 参数（这里是 2）只是用来判定 **ODOWN**（即“有足够多的同伴同意主库挂了”）。\n  - 而 **真正执行故障转移（选一个 Sentinel 出来当老大操刀切主）** 时，这个被选出的 Leader Sentinel 必须获得 **超过半数（majority，3 个 Sentinel 里即至少 2 个）的 Sentinel 投票授权**（这就是 Raft 风格的 Leader 选举授权）。\n  - 在本方案 `3 个 Sentinel + quorum=2` 的组合下，两者数值恰好都是 2，所以只要 2 个 Sentinel 达成 ODOWN，其中 1 个发起选举基本就能拿到另外 2 票中的 1 票（2 票）成为 Leader 并执行故障转移。\n- **推论**：如果因为网络分区或进程崩溃，导致 3 个 Sentinel 里只有 1 个活着，它自己能达到 SDOWN 但凑不够 `quorum=2`（也凑不够多数派 2 票），因此**绝不会触发故障转移**（拒绝盲切，保护 CP 性质）。同理，如果 Sentinel 只部署了 1 个，quorum 设 1，一旦这个 Sentinel 误判网络抖动，就会直接脑裂——所以生产 Sentinel 必须奇数至少 3 个，quorum 至少设为 `floor(N/2)+1` 或经典推荐 `floor(N/2)` 保证多数派。\n\n**3. 网络隔离时的“旧主保护”（Sentinel 也会隔离旧主）**\nSentinel 把新主选出来后，会尝试把旧主降级为从库指向新主；如果旧主其实没死只是网络分区，当它网络恢复后收到 Sentinel 发送的 `REPLICAOF` 配置重写，会自动变成新主的从库，避免双主并行。同时可配置 `min-replicas-to-write 1`（主库至少连上 1 个从库才接受写，超过 `min-replicas-max-lag` 秒没心跳就拒绝写），让被隔离的旧主在失去从库后自动停写，进一步缩短脑裂双写窗口。",
   "practice": "- `deploy/redis/conf/sentinel.conf.template`：\n  ```\n  port 26379\n  dir /data\n  sentinel resolve-hostnames yes\n  sentinel announce-hostnames yes\n  sentinel monitor mymaster redis-1 6379 2\n  sentinel auth-pass mymaster __REDIS_PASSWORD__\n  sentinel down-after-milliseconds mymaster 3000\n  sentinel failover-timeout mymaster 15000\n  sentinel parallel-syncs mymaster 1\n  ```\n  - `sentinel monitor mymaster redis-1 6379 2`：组名固定为 `mymaster`（`app` 的 `SPRING_DATA_REDIS_SENTINEL_MASTER` 必须与此名字一致！叫别的名字应用启动报 `Cannot get master address for 'mymaster'`），初始监控目标 `redis-1:6379`，`quorum=2`。\n  - `sentinel auth-pass mymaster`：告诉 Sentinel 去主库执行 `INFO` / `PING` 探测时用什么密码（Sentinel 连主库用的是 Redis 密码，连从库/其他 Sentinel 在 26379 没配 `requirepass` 时不用密码——本方案 Sentinel 26379 端口没开密码，只在 `data-net` 内网开放，故 Sentinel 自己的 healthcheck `redis-cli -p 26379 ping` 无需密码即可通过，见 `docker-compose.yml:135`）。\n  - `ZOO` 或 Redis 容器日志：Sentinel 端口 26379 健康检查无密码与本方案配置一致，是自洽的。",
   "pitfalls": "- **把 Sentinel 的 26379 端口直接暴露到公网且没设密码**：黑客可以连接 Sentinel 执行 `SENTINEL remove` 或伪造主库下发恶意配置（历史上著名的 Redis 主从复制 RCE 攻击——利用未授权访问的主从同步加载恶意 so 模块！）。本方案 `data-net` 为 `internal: true` 且未给任何 Redis/Sentinel 映射宿主机端口，彻底隔绝公网。\n- 配置中 `sentinel monitor` 的初始 IP/主机名写错且没有可达从库：Sentinel 无法从该节点自动发现 `INFO replication` 里的从库列表，故障转移范围会残缺。本方案初始写 `redis-1`（命名服务解析），保证初始拓扑可发现。",
   "extension": "- **`min-replicas-to-write` 的取舍**：加上 `min-replicas-to-write 1` 后，若 2 个从库同时重启维护，主库会拒绝写（宁可拒绝服务也不冒脑裂风险）。本方案当前默认 `min-replicas-to-write` 为 0（不限制），依赖应用侧 MySQL 对账兜底 Redis 数据丢失窗口，可用性更高。安全等级要求更高的金融级库存可开启设为 1。",
   "source": "deploy/redis/conf/sentinel.conf.template, docker-compose.yml:134-139",
   "refs": [
    "redis-sentinel-failover-flow",
    "cap-theorem-ha",
    "redis-startup-topology-check",
    "compose-networks"
   ]
  },
  {
   "id": "redis-sentinel-failover-flow",
   "domain": "redis",
   "title": "Sentinel 故障转移全流程：Leader 选举、选新主算法与从库重指向",
   "level": "进阶",
   "tags": [
    "故障转移流程",
    "Leader选举",
    "replica-priority",
    "parallel-syncs"
   ],
   "summary": "ODOWN 后 Sentinel 们先选出一位 Leader 操刀，再按 replica-priority、复制 offset、runid 顺序挑选最优从库升为新主，其余从库改挂新主，客户端自动发现。",
   "principle": "一旦主库被判定为 ODOWN（客观下线），故障转移（Failover）的完整剧本如下：\n\n**第一步：选出执行故障转移的 Leader Sentinel（分布式协调权选举）**\n- 达成 ODOWN 时，每个观察到 ODOWN 的 Sentinel 都可能想成为“操盘手”。它们通过 Raft 风格的投票机制竞争：\n  - 每个 Sentinel 在当前纪元（`epoch`）内只会投出**一票**（先到先得原则，不支持过期纪元的投票）；\n  - 收到请求的 Sentinel 投票给发起者，并在回复里带上自己投的 `leader_runid` 和 `epoch`；\n  - 统计收到超过半数（N/2 + 1）选票的 Sentinel 成为 Leader。\n- 为什么必须选 Leader 而不是所有 Sentinel 一起改？如果 3 个 Sentinel 同时各自挑一个不同的从库去升主，会造成集群混乱、多轮来回切换。**Leader 单点决策、其他 Sentinel 只负责投票和监督，是分布式选主避免混乱的核心思想。**\n\n**第二步：Leader 挑选“最有资格的新主从库”**\nLeader 遍历主库当前已知的从库列表（通过 `INFO` 命令周期性获取），按以下规则**逐级过滤和排序**：\n1. **剔除不健康从库**：过滤掉当前标记为 SDOWN/ODOWN 的从库、或最近与主库断开连接超过 `down-after-milliseconds * 10`（这里是 3s × 10 = 30 秒）的从库（断开太久的从库数据太旧，不配当新主）。\n2. **比较 `replica-priority`（旧名 `slave-priority`，默认 100）**：数字越小优先级越高！若某从库配了 `replica-priority 0` 表示“**永不当主**”（比如专门用来异地灾备的节点）。同优先级进入下一步。\n3. **比较数据新旧：复制偏移量 `repl_offset`**：**复制偏移量（`slave_repl_offset`）越大的从库数据越新**（它从旧主收到的写命令最多），优先选 offset 最大的！这直接最小化了故障切换丢失的数据量。\n4. **终极平局打破：Server RunID 字典序**：如果 priority 和 offset 都一样，选 `runid` 字典序最小的一个，保证所有算法确定性一致。\n\n**第三步：执行切换动作**\n1. 对选中的从库（比如 `redis-2`）发送 `REPLICAOF NO ONE`（停止当从库，晋升为新 Master，原数据保留）；\n2. 等待它生效，并向其他剩余存活的从库（`redis-3`，以及之后恢复的旧主 `redis-1`）发送 `REPLICAOF <新主IP> 6379` 让它们改挂新主；\n   - **`parallel-syncs mymaster 1`**（本方案设为 1）的含义：允许**同时**有多少个从库并行执行“断开旧主 → 同步新主”的重同步操作。设为 `1` 意味着**一个从库一个从库轮流切换同步**（串行迁移），避免所有从库同时断开重连新主导致新主瞬间承受多个全量同步 fork 压力、以及切主瞬间所有读从库同时不可用！`parallel-syncs 1` 是保护新主内存与 CPU 的温柔配置。\n3. 更新自己维护的 `mymaster` 拓扑信息并写入磁盘配置文件，通过 Pub/Sub 通知所有订阅的客户端（Spring Lettuce Sentinel 模式会订阅 Sentinel 的频道）主库地址已变更。\n\n**`failover-timeout mymaster 15000`（15 秒）的作用**：\n它是故障转移整个流程的**超时上限与失败冷却时间**：如果一次故障转移开始后 15 秒内没能完成（例如新主始终无法提升或从库同步卡死），Leader 会中止本次尝试，在 2 倍 `failover-timeout`（30 秒）冷却期内不重复发起同组大规模故障转移（防止陷入无限切换死循环），直到超期后重试。注意：如果整个故障转移在超时内已经完成，epoch 已递增，再次故障转移需重新计票。",
   "practice": "- 参数落地：`sentinel.conf.template` 中 `sentinel failover-timeout mymaster 15000`、`sentinel parallel-syncs mymaster 1`、`down-after-milliseconds 3000`。\n- 客户端配合（`docker-compose.yml:809-810`）：\n  `SPRING_DATA_REDIS_SENTINEL_MASTER: mymaster`\n  `SPRING_DATA_REDIS_SENTINEL_NODES: sentinel-1:26379,sentinel-2:26379,sentinel-3:26379`\n  Spring Data Redis（Lettuce 驱动）不会把 Redis 连接固定死在 `redis-1` 上，而是定期向 3 个 Sentinel 中的可用者查询 `SENTINEL get-master-addr-by-name mymaster`，拿到当前主库地址再建连。当 Sentinel 通知切换时，Lettuce 的 `RedisClient` 拓扑刷新线程池会自动断开旧主连接池、向新主发起新连接（若旧连接池还有 `read-only` 路由配置也会更新 replica 列表）。",
   "pitfalls": "- 应用使用 Jedis/Lettuce 单节点连接串（如 `SPRING_DATA_REDIS_HOST=redis-1`）却期望 Sentinel 切换后应用自动跟着换——**绝对不可能**！不告诉客户端 Sentinel 地址而只写死单个 Redis 节点地址，主库一切换应用就死连旧主。本方案正确使用了 `SPRING_DATA_REDIS_SENTINEL_*` 三参数族。\n- 给不同 Redis 组复用同一个 `mymaster` 名字：如果同一套 Sentinel 监控多组业务 Redis，必须给每组起唯一的 master 名（如 `mymaster-quota`、`mymaster-cache`），本方案只有一套主从所以统一叫 `mymaster`。",
   "extension": "- **读写分离与读从库负载均衡在 Sentinel 模式下**：Lettuce 支持 `ReadFrom.REPLICA`（或 `MASTER_PREFERRED`），配置后可以让查询读 Redis 从库分流，但名额库存查询通常直接读主（或强一致逻辑放 Lua 脚本里默认在主节点执行——Redis 主从复制中，**带随机性/非确定性命令如 `TIME`、`RAND` 等在副本回放需要特殊处理**，在 Lua 里查当前库存扣减默认都在主节点执行保证一致）。",
   "source": "deploy/redis/conf/sentinel.conf.template, docker-compose.yml:809-810",
   "refs": [
    "redis-sentinel-sdown-odown",
    "redis-sentinel-persist-client",
    "redis-startup-topology-check",
    "redis-replication-psync"
   ]
  },
  {
   "id": "redis-sentinel-persist-client",
   "domain": "redis",
   "title": "Sentinel 配置文件持久化改写机制与客户端自动发现原理",
   "level": "进阶",
   "tags": [
    "Sentinel持久化",
    "配置自写",
    "Lettuce",
    "Volume挂载"
   ],
   "summary": "Sentinel 会把自己生成的唯一 myid、最新纪元 epoch、当前主从拓扑自动写回它启动时读取的 .conf 配置文件，因此该文件必须位于可写持久卷而非只读挂载或 tmpfs。",
   "principle": "这是一个只要踩过一次就会铭记终身的细节：**Redis Sentinel 在运行过程中，会定期把内部状态重写（rewrite）到启动时传入的那个 `.conf` 配置文件里！**\n\nSentinel 往配置文件里写了什么？\n- `sentinel myid <40位十六进制唯一ID>`：每个 Sentinel 实例的身份身份证（选举投票时凭 myid 认票）。如果 Sentinel 重启后 `myid` 丢了变成新 ID，它在旧主/其他 Sentinel 眼里就成了另一个陌生实例，历史投票记录和已知 peer 列表重置；\n- `sentinel config-epoch` 与 `sentinel leader-epoch`：故障转移的纪元计数器（保证新纪元的选举严格晚于旧纪元，避免旧 Leader 复辟发号施令）；\n- `sentinel monitor mymaster <当前真实主库IP> 6379 2`：**注意它会把你配置文件里的初始主库地址改掉！** 初始模板写的是 `redis-1`，切主后它会重写成 `redis-2`；\n- 自动发现的从库条目 `sentinel known-replica mymaster ...` 和同伴 Sentinel 条目 `sentinel known-sentinel mymaster ...`。\n\n**由这条机制推导出三个铁律**：\n1. **配置文件绝不能放只读 Bind Mount（`:ro`）**：如果直接把 `sentinel.conf` 以 `:ro` 挂载到 `/etc/redis/sentinel.conf` 并 `redis-sentinel /etc/redis/sentinel.conf`，Sentinel 启动后尝试回写配置会报 `Error rewriting config file` 错误日志（严重版本甚至拒绝完成故障转移状态持久化，重启后丢失切主记忆，以为主库还是老主）。\n2. **配置文件绝不能只放在易失的 tmpfs `/tmp` 里**：重启容器后 tmpfs 清空，Sentinel 又变回初始模板里的 `mymaster redis-1`，会把集群拓扑带回混乱状态。\n3. **标准解法（本方案使用）**：把模板放在只读位置（`/opt/redis/conf/sentinel.conf.template`），启动脚本把密码替换后复制到 **Named Volume `/data/sentinel.conf`** 并 `chown redis:redis` + `chmod 0600`，然后启动 `redis-sentinel /data/sentinel.conf`。这样 `/data` 是持久卷且归属 `redis` 用户可写，Sentinel 随便怎么重写状态都没问题！\n   - *细节补充*：如果宿主机模板里 `sentinel.conf.template` 里的密码占位符改了（轮换密码），而 `/data/sentinel.conf` 已存在——`start-redis.sh` 每次启动都会重新用模板覆盖 `/data/sentinel.conf`（见第 684 行），所以重启时新密码生效，运行期间的状态则由 Sentinel 自己在内存里持续维护并写回，设计自洽。",
   "practice": "- `start-redis.sh:675-690` Sentinel 分支精读：\n  ```sh\n  mkdir -p /data\n  sed -e \"s|__REDIS_PASSWORD__|${PASS}|g\" /opt/redis/conf/sentinel.conf.template > /tmp/sentinel.conf\n  chown redis:redis /tmp/sentinel.conf\n  chmod 0600 /tmp/sentinel.conf\n  ...\n  cp /tmp/sentinel.conf /data/sentinel.conf\n  chown redis:redis /data/sentinel.conf\n  chmod 0600 /data/sentinel.conf\n  exec su-exec redis redis-sentinel /data/sentinel.conf\n  ```\n- 对应 Compose（`docker-compose.yml:627-646`）：`sentinel-1` 挂载了 `sentinel-1-data:/data`（持久化卷）和只读模板。唯一的小瑕疵是前面提到的子服务 volumes 里多写了一个 `/opt/redis/sentinel.conf.template`（不带 `/conf`）路径的挂载，属于冗余但无害（anchor 里的 `/opt/redis/conf/sentinel.conf.template` 依然挂载生效），正好用来理解 Compose volumes 合并语义。",
   "pitfalls": "- 有人图省事把 `sentinel.conf` 直接 bind mount 单文件到 `/data/sentinel.conf:ro`：不仅权限只读导致 Sentinel 无法写状态，而且 Sentinel 写配置内部实现是**“写临时文件再 rename 覆盖原文件”**——在 Linux 上，单文件 bind mount 的 inode 被锁定，rename 覆盖会报 `Device or resource busy (EBUSY)`！这也是 Redis/MySQL 配置文件以单文件 bind mount 时某些热修改命令（`CONFIG REWRITE`）会报错的共同原因！\n  - 扩展知识：`CONFIG REWRITE` 在 Redis 单文件 bind mount 下报 `ERR Rewriting config file: Device or resource busy` 是生产面试和实操极高频的一个坑！原因就是原子替换文件用的 `rename()` 不能替换一个挂载点（mount point）文件。",
   "extension": "- **客户端服务发现的演进（从 Sentinel 到 Redis Cluster）**：当数据量大到单台 Redis 内存（几十 GB）放不下、或写 QPS 超过单机 10 万时，需要 **Redis Cluster（去中心化分片集群）**：16384 个哈希槽（Hash Slot）分片到不同主节点，客户端直接通过 `MOVED` / `ASK` 重定向错误码感知槽位迁移。体检名额库存数据量很小，追求强一致原子扣减用 **Sentinel 一主两从 + 按 key 前缀逻辑隔离** 远比 Cluster 简单可靠（Lua 脚本里访问多个 key 在 Cluster 模式下必须落在同一个哈希槽 slot，需用 `{quota:1001}` hashtag 强制同槽，而在单机/主从模式无此限制）。",
   "source": "deploy/redis/scripts/start-redis.sh:675-690, docker-compose.yml:627-646",
   "refs": [
    "compose-yaml-merge",
    "compose-volumes-tmpfs",
    "container-entrypoint",
    "redis-sentinel-failover-flow"
   ]
  },
  {
   "id": "redis-startup-topology-check",
   "domain": "redis",
   "title": "启动脚本拓扑自纠正：防旧主重启变“独立新主”或“自我复制”",
   "level": "实战",
   "tags": [
    "拓扑自纠正",
    "防自复制",
    "Sentinel查询",
    "非root启动"
   ],
   "summary": "Redis 节点重启时不能假设自己一定是主库；启动脚本先轮询 3 个 Sentinel 查当前真实主库 IP，与自己的 hostname/IP 比对后再决定是否带 --replicaof 启动。",
   "principle": "**没有自纠正机制时的灾难剧本**：\n假设 `redis-1` 是最初的主库，集群跑得好好的。某天 `redis-1` 宕机，Sentinel 把 `redis-2` 提升为新主库，`redis-3` 跟着 `redis-2`。\n过了一天，宿主机重启把 `redis-1` 容器也拉起来了：\n- `redis-1` 的内存里（以及本地配置）**还以为自己是 master**，不带 `replicaof` 参数裸启动成了一个独立的主库！\n- 此时内网里出现了 **两个 master**（旧主 `redis-1` 和当前真主 `redis-2`）——如果应用里还有长连接没断开连在旧主 `redis-1` 上，写进去的数据就永远丢失了（写入了一个未来会被 Sentinel 强制降级并全量清空数据覆盖的“孤岛 master”）！\n- 即便没有客户端连它，Sentinel 要把它重新拉回集群也需要下一轮探测下发 `replicaof`，存在窗口期。\n\n**反过来，另一个坑——“自我复制”（Self-Replication）**：\n如果脚本写死 `redis-server ... --replicaof $MASTER_ADDR 6379`，而 Sentinel 汇报的当前 master 地址恰好是 `redis-1` 自己（它就是当前真主，正常重启回来还是主），那么它会启动一个 `replicaof 自己IP` 的实例！Redis 会尝试连接自己去同步自己，陷入无限全量同步 RDB 的循环错误，主库直接瘫痪！\n\n**`start-redis.sh` 的标准防错算法（逐行精读）**：\n1. 从环境变量取 `SELF_NAME=\"${REDIS_NODE_NAME:-}\"`（如 `redis-1`）和 `SELF_IP=\"$(hostname -i ...)\"`（取容器自己的真实 IP，如 `172.31.3.31`）。\n   - **为什么两个都要取？** 因为配置里写了 `sentinel resolve-hostnames yes` 和 `sentinel announce-hostnames yes`，Sentinel 的 `get-master-addr-by-name` 返回的第一行 IP/主机名取决于它内部存储用的是主机名还是解析后的 IP！如果只跟 `SELF_NAME`（`redis-1`）比较，而 Sentinel 返回的是 `172.31.3.31`（字符串不相等！），脚本就会误以为 master 是别人，给自己加上 `--replicaof 172.31.3.31`——而这个 IP 正是**自己的 IP**，结果还是自我复制！所以必须同时与 `SELF_IP` 比对。\n2. 最多重试 15 次（每次间隔 1 秒，总共最多等 15 秒）遍历 `sentinel-1`、`sentinel-2`、`sentinel-3` 三个 Sentinel，执行：\n   `redis-cli -h $s -p 26379 --raw sentinel get-master-addr-by-name mymaster`\n   注意 `--raw` 参数：让 redis-cli 直接输出纯字符串（如 `172.31.3.31`）而不带引号和转义符，`head -n 1` 取返回两行（IP、端口）的第一行 IP。任意一个 Sentinel 能给出非空结果就 `break` 停止查询——**不把所有鸡蛋放在单个 Sentinel 篮子里**（单个 Sentinel 可能恰好重启或网络不通）。\n3. 判断分支：\n   - 若 `MASTER_ADDR` 非空 **且** 不等于 `SELF_NAME` **且** 不等于 `SELF_IP`：说明当前另有其人是主库，则带上 `--replicaof \"${MASTER_ADDR}\" 6379` 以**从库身份**启动！\n   - 若 `MASTER_ADDR` 为空（所有 Sentinel 都还没起来）或者 `MASTER_ADDR` 就是自己：**不带 `--replicaof` 以独立 master 候选者启动**，随后 Sentinel 启动完成后会根据集群真实状态把多余的旧主纠正为从库（Sentinel 有最终裁决权，即使启动瞬间状态未定，最终也会被 Sentinel 收敛到唯一主库拓扑）。",
   "practice": "- 实现位置：`deploy/redis/scripts/start-redis.sh:698-714`。\n- 权限降权细节：`run_as_redis` 函数（667-673 行）先 `chown -R redis:redis /data`（确保 AOF 持久化目录归 redis 用户所有，否则以 root 创建过的 AOF 文件在降权后写不进去！），并给 `/tmp/redis.conf` `chmod 0600` 保护明文密码（脚本 696 行在 `sed` 生成 `/tmp/redis.conf` 后立刻执行 `chmod 0600`），最后用 `exec su-exec redis redis-server ...` 以非特权用户运行主进程。",
   "pitfalls": "- **首次冷启动时序问题**：全新环境第一次 `docker compose up -d` 时，3 个 Sentinel 与 3 个 Redis 几乎同时启动。此时 Sentinel 还没选出/确认主库，或 Sentinel 配置了监控 `redis-1`，`redis-1` 启动时若查询 Sentinel 得到 `redis-1`（即它自己）则以 master 启动，而 `redis-2/3` 查到 `redis-1` 则以 `replicaof` 启动——完美匹配预期拓扑。\n- 如果 3 个 Sentinel 全挂，只剩 3 个 Redis 重启，大家各自根据最后持久化的配置或 Sentinel 记忆重启后等待 Sentinel 恢复，属于正常降级容错，不会扩大事故。",
   "extension": "- **通用模式抽象**：这种“**节点启动前先询问外部协调者（Sentinel）当前 Leader 是谁，据此决定自己以何种角色启动**”的模式在分布式中间件中非常通用——Kafka Broker 注册到 KRaft controller、Elasticsearch 节点发现 master、MongoDB 副本集成员启动后的角色确定，都是这个思想的体现：**节点自身不做自我加冕（Self-Coronation），权威角色由外部共识赋予**。",
   "source": "deploy/redis/scripts/start-redis.sh:660-714",
   "refs": [
    "redis-sentinel-sdown-odown",
    "compose-dns-resolver",
    "container-entrypoint",
    "redis-replication-psync"
   ]
  },
  {
   "id": "mongo-doc-model",
   "domain": "mongo",
   "title": "体检科室检查结果为什么用 MongoDB 文档模型：MySQL 与 MongoDB 边界划分",
   "level": "基础",
   "tags": [
    "文档模型",
    "多模存储",
    "Schema灵活",
    "多模数据库"
   ],
   "summary": "科室检查项目与指标高度动态（血常规几十项、尿常规十几项、超声所见自由文本），用 MongoDB 嵌套 JSON 文档按次/按科室存结果，避免 MySQL 宽表 EAV 反模式。",
   "principle": "一套美年体检数据模型如果只放 MySQL，会在“科室检查结果”这块遇到严重建模尴尬：\n- 血常规科室有白细胞、红细胞、血小板等 30 个定量指标；尿常规有 15 项；内科有血压、心率、心肺听诊结论；彩超有肝脏、胆囊、脾脏多个部位影像描述 + 医生手写/模板总结 + 影像图片 URL 引用。\n- **错误建模 1：一张超级大宽表 `exam_result`** 加 300 个可空列——每加一个体检项目就要 `ALTER TABLE` 加列，99% 的列对单次科室检查都是 NULL，稀疏表查询与索引维护困难。\n- **错误建模 2：EAV 实体-属性-值表（Entity-Attribute-Value，`item_id, item_code, value` 一行存一个指标）**——一次血常规查出 30 个指标要拆成 30 行 insert，查询一个人一次完整科室报告要 `JOIN` 30 次或聚合 `GROUP BY` 拼接，ORM 映射和报表统计极其繁琐且慢。\n\n**MongoDB 文档模型（Document Model）的优势**：\n- 一次科室检查结果就是一份自包含的 JSON/BSON 文档，直接对应前端展示的页面结构：\n  ```json\n  {\n    \"appointmentId\": \"AP202612290001\",\n    \"userId\": \"U88012\",\n    \"deptCode\": \"BLOOD_ROUTINE\",\n    \"examDate\": \"2026-12-30T08:30:00+08:00\",\n    \"doctor\": \"张医生\",\n    \"conclusion\": \"血脂偏高，建议低脂饮食\",\n    \"items\": [\n      { \"code\": \"WBC\", \"name\": \"白细胞计数\", \"value\": 6.5, \"unit\": \"10^9/L\", \"refRange\": \"3.5-9.5\", \"flag\": \"N\" },\n      { \"code\": \"LDL\", \"name\": \"低密度脂蛋白\", \"value\": 4.2, \"unit\": \"mmol/L\", \"refRange\": \"0-3.4\", \"flag\": \"H\" }\n    ],\n    \"imageUrls\": [\"minio://meinian-reports/...\"]\n  }\n  ```\n  内嵌数组 `items` 把明细项一次存取（一次磁盘随机 IO 全拿出来，无需 JOIN），字段可加可减天然适应不同科室不同项目模板。\n- BSON 类型丰富：支持原生 `Date`、`Decimal128`（医学高精度数值计算如检验结果换算）、嵌套对象、数组，不像纯 JSON 只有 float。\n- **职责边界划分（多模持久化 Polyglot Persistence）**：\n  - **MySQL（关系型事务库）**：存强一致、需要复杂事务与关联约束的“交易与流程状态”——用户账号、套餐字典、预约订单、名额库存、支付流水、退款、体检流程状态节点。靠 InnoDB ACID 事务保证资金安全与名额不超卖。\n  - **MongoDB（文档库）**：存半结构化、读多写少、按预约单整体读写的“体检业务结果内容”——各科室检查结果文档、总检综述草稿、历史健康指标趋势。通过 `appointmentId`（加普通索引或唯一索引）逻辑关联到 MySQL 的预约单。\n  - **MinIO（对象存储）**：存不可变的二进制大文件（最终签发的 PDF 正式体检报告、套餐宣传大图）——**绝对不要把 PDF 二进制塞进 MongoDB 文档**！因为 MongoDB 单文档默认最大限制是 **16MB**（BSON 文档超过 16MB 写入报 `object to insert too large`），且大文件存 Mongo 会撑爆 WiredTiger 缓存与 oplog， PDF 文件应该存 MinIO 返回对象 URL/key，Mongo/MySQL 只存引用路径。",
   "practice": "- `docker-compose.yml:648-697` 部署 3 节点 MongoDB `rs0` 副本集（存体检结果文档）；`mongo-init.sh` 在业务库 `mnd_health` 上建 `readWrite` 角色账号。\n- `app` 环境变量（`docker-compose.yml:811-816`）：\n  `SPRING_DATA_MONGODB_HOST: mongo-1`（驱动拿到 Seed 地址后会通过副本集拓扑发现自动找到所有节点和当前主库）、`PORT: 27017`、`DATABASE: mnd_health`、`REPLICA_SET_NAME: rs0` 等。生产注意 Mongo 只映射到内网 `data-net`（compose 中 mongo 容器没有 `ports:` 映射到宿主机，外部电脑连不上 Mongo，只有容器网络内的 `app` 能连）。",
   "pitfalls": "- **跨 MySQL 和 Mongo 的分布式一致性**：比如预约单支付成功后需要初始化一个空的 Mongo 体检档案。如果先更新 MySQL 成功、写 Mongo 失败，会缺档案。常用解法：以 MySQL 事务状态为准 + 本地消息表异步重试补建 Mongo 档案（读的时候若 Mongo 不存在则懒创建 `findAndModify(upsert=true)`）。不要指望跨 MySQL 和 Mongo 的 XA 分布式事务。\n- MongoDB 默认不支持像 MySQL 那样随意的多集合跨文档复杂 JOIN（虽然有 `$lookup` 聚合操作符，但跨集合大量 `$lookup` 性能远不如直接在一个文档内嵌套数组反规范化）——文档建模哲学是“**按聚合边界（Aggregate Root）反规范化存储，一起读写的数据放一起**”。",
   "extension": "- **WiredTiger 存储引擎**：MongoDB 默认引擎，支持文档级锁（Document-Level Concurrency Control，并发写不同文档基本不互斥）、Snappy 压缩算法（检查指标名称等重复字符串压缩率可达 60–80%，大幅节省磁盘和内存 IO）、Journaling 预写日志保证崩溃恢复。\n- **GridFS**：如果非要用 MongoDB 存大文件，官方方案是 GridFS（把大文件切成 255KB 的块存到 `fs.chunks` 集合，元数据存 `fs.files`），但本方案有 MinIO 专业对象存储，GridFS 完全不需要。",
   "source": "docker-compose.yml:648-671, 811-816",
   "refs": [
    "meinian-data-architecture",
    "mongo-rs-election",
    "minio-why-s3",
    "mongo-write-concern-read"
   ]
  },
  {
   "id": "mongo-rs-election",
   "domain": "mongo",
   "title": "MongoDB 副本集 Raft 选举协议、`priority` 权重与多数派心跳",
   "level": "进阶",
   "tags": [
    "Replica Set",
    "Raft",
    "选举",
    "priority"
   ],
   "summary": "3 节点副本集通过心跳（默认每 2 秒）监测主节点存活，超过 electionTimeoutMillis（默认 10 秒）未响应则发起新任期选举，获得多数派（2 票）者成为主节点。",
   "principle": "MongoDB 副本集（Replica Set）本质是一个基于 **Raft 共识协议变体** 实现的高可用日志复制集群：\n\n1. **角色与日志流**：一个 Primary（主节点，唯一接受写操作）+ 多个 Secondary（从节点）。所有写操作先在 Primary 执行并写入 **oplog（operations log，操作日志，一个固定大小的 capped collection 循环覆盖表，存于 `local` 数据库）**，Secondary 异步/同步地拉取 oplog 并幂等地应用（apply）到本地数据集合。注意这里的 oplog 作用相当于 MySQL 的 binlog（记录幂等操作，如把 `_id=x` 的文档字段设为某值，多次回放结果一致）。\n2. **心跳机制**：成员之间默认每 **2 秒（`heartbeatIntervalMillis: 2000`）** 互发心跳包（`replSetHeartbeat`）。\n3. **超时与选举触发**：如果某个 Secondary 连续 **10 秒（`electionTimeoutMillis: 10000` 默认）** 收不到 Primary 的心跳（主宕机或网络分区），它认为自己该站出来了：\n   - 将自己的任期号 **`term` 加 1**（Raft 的单调递增逻辑时钟，用于辨别过期的旧领导者）；\n   - 向其他所有成员发送拉票请求（`ReplSetRequestVotes`），附带自己的最新 oplog 时间戳（`lastAppliedOpTime` / `lastDurableOpTime`）。\n4. **投票规则（关键细节）**：\n   - 每张票必须获得**大多数（Majority）**成员同意：3 节点多数派 = **2 票**（自己投自己 1 票 + 至少另外 1 台投给它）。\n   - **日志新旧保护**：其他成员在投票前会检查候选人发来的 oplog 最新时间戳是否**至少和自己一样新**——如果候选人数据比我还旧，**投反对票**！（这与 Redis Sentinel 选 offset 最大从库、MGR 选 GTID 超集的思想完全一致，都是为了**不把主位交给数据落后的节点造成数据回滚丢失**）。\n   - 每个成员在一个 `term`（任期）内最多投一张赞成票（先到先得）。\n5. **`priority` 权重的实际作用（本方案配置很讲究）**：\n   - `mongo-1` 配 `priority: 2`，`mongo-2` 和 `mongo-3` 配 `priority: 1`。\n   - `priority` **不会**改变投票资格或强行指定选举（所有成员仍有平等投票权），但它控制成员**发起选举的意愿延迟（Self-arbitration backoff）**：当集群当前 Primary 不是最高优先级节点时，高优先级成员（`mongo-1`）会倾向于主动发起选举尝试抢回主位（只要它数据够新）；正常切主选举中，低优先级成员也会礼让高优先级成员。因此正常情况下 `mongo-1` 会稳定担当 Primary，若 `mongo-1` 挂了，`mongo-2/3` 之一（priority 1）被选出，等 `mongo-1` 恢复后它会在一段时间后通过优先级调回机制重新夺回 Primary（注意：这会导致一次非必要的切主抖动，如果三个机房节点跨公网延迟大，权重差距不宜乱设，局域网内问题不大）。\n6. **仲裁者（Arbiter）对比**：MongoDB 也支持一种“只投票不存数据”的 Arbiter 节点（省内存），但官方不推荐生产使用（Arbiter 无法成为 Primary，且若故障切换时没有完整数据节点胜出风险高）。本方案 3 个节点全部是完整数据副本集成员（存完整的 `mnd_health` 数据），抗灾能力最强。",
   "practice": "- `mongo-init.sh` 第 773-780 行 `rs.initiate` 初始化配置：\n  ```javascript\n  { _id: \"rs0\", members: [\n      {_id: 0, host: \"mongo-1:27017\", priority: 2},\n      {_id: 1, host: \"mongo-2:27017\", priority: 1},\n      {_id: 2, host: \"mongo-3:27017\", priority: 1}\n  ]}\n  ```\n- `app` 连接参数（`docker-compose.yml:811-816`）配了 `SPRING_DATA_MONGODB_REPLICA_SET_NAME: rs0`，Spring 驱动的 MongoClient 会自动识别 `rs0` 副本集拓扑：内部监控所有成员状态，自动向当前的 Primary（可能从 `mongo-1` 切到了 `mongo-2`）发送写请求——应用层完全不需要像 MySQL 那样外挂一个 `ha-controller` 去改 Mongo 的主库路由！\n  - **对比思考（重要架构洞察）**：为什么 MySQL 需要自研 `ha-controller` 做写路由切换，而 MongoDB 不需要？因为 MongoDB 驱动原生内置了 Raft 拓扑发现与 Primary 自动切换功能（Driver 内嵌 ReplicaSet Monitor），而 MySQL 原生协议和 JDBC 驱动本身**没有内置 MGR 拓扑路由感知**（MySQL Router 或 ShardingSphere-Proxy + 控制器才补上这一环）。",
   "pitfalls": "- **初始化时写错 host 为 localhost/127.0.0.1**：如果 `rs.initiate` 里 `members` 写 `\"localhost:27017\"`，当应用从别的容器连接副本集时，驱动先连种子 `mongo-1`，副本集返回给驱动的成员列表却是 `[localhost:27017, ...]`，驱动就会尝试去连**它自己容器里的 localhost**，结果永远连不上或认为拓扑损坏。本方案统一使用 Docker 服务名 `mongo-1:27017` 保证所有成员容器和 `app` 容器解析一致。\n- 偶数节点 2 台部署副本集：2 节点多数派是 2，坏 1 台无法选出主库，整个副本集只能读（或全部报错）不能写。3 节点是底线。",
   "extension": "- **事务与副本集写确认的关系**：MongoDB 4.0+ 支持多文档 ACID 事务（`session.startTransaction()`），默认要求副本集协议 `protocolVersion: 1`（PV1，即 Raft 协议）才能开启事务与 Change Streams（变更流，可用于监听 Mongo 数据变化同步缓存或 ES）。官方镜像初始化 rs 默认就是 PV1。",
   "source": "deploy/mongodb/scripts/mongo-init.sh:770-795, docker-compose.yml:809-816",
   "refs": [
    "mongo-write-concern-read",
    "cap-theorem-ha",
    "compose-dns-resolver",
    "mysql-single-primary"
   ]
  },
  {
   "id": "mongo-init-idempotent",
   "domain": "mongo",
   "title": "`rs.initiate` 幂等初始化、`hello().isWritablePrimary` 与容器任务幂等性",
   "level": "实战",
   "tags": [
    "幂等脚本",
    "rs.initiate",
    "isWritablePrimary",
    "重试循环"
   ],
   "summary": "一次性初始化容器可能会因失败重启或人工重跑多次，脚本必须先探测集群是否已初始化、当前主节点是谁，已初始化则跳过 initiate 直接维护账号，绝不重复执行报错。",
   "principle": "**为什么幂等性（Idempotency）是初始化脚本的第一设计原则？**\n在容器编排中，任何脚本都要假设“**它随时可能被执行第 1 次、第 2 次或第 N 次**”。触发原因包括：\n- 脚本前 90% 成功（`rs.initiate` 已执行成功），但最后创建用户时网络抖了一下失败退出 → Docker 重启容器或管理员手动 `docker compose up` 重新拉起 `mongo-init` 重跑；\n- 机器断电重启，所有容器重放；\n- 管理员手动删除已完成容器强制重建。\n\n如果 `mongo-init.sh` 上来就无脑执行 `rs.initiate(...)`，第二次运行时 MongoDB 会报错 `MongoServerError: already initialized`（错误码 `AlreadyInitialized: 23`），配合 `set -e`（遇到错误立即退出脚本）整个脚本退出码为 1 → `app` 依赖的 `service_completed_successfully` 条件失败 → **`app` 容器拒绝启动，整个后端服务起不来**！\n\n**本方案 `mongo-init.sh` 的三段式幂等结构（可直接套用到所有初始化脚本设计的黄金模板）**：\n1. **第一阶段：逐个节点等待可连接（健壮重试）**\n   对 `mongo-1`、`mongo-2`、`mongo-3` 每个节点单独跑最多 60 次循环（每次 sleep 2 秒，总超时 120 秒）：用 root 账号连接并执行 `db.adminCommand({ping:1}).ok`。如果连不上就 sleep 重试；60 次都失败则打印明确错误信息并 `exit 1` 退出（不能无限期死等下去让编排卡死无反馈）。\n   - 注意：此时尚未开启副本集认证初始化？不对，启动脚本 `start-mongo.sh` 已带了 `--auth --keyFile ...`，所以第一次 `mongosh` 连接就必须带 `-u ROOT_USER -p ROOT_PASS --authenticationDatabase admin` 才能通过认证执行 `ping`！因为官方 entrypoint 在第一次初始化时根据 `MONGO_INITDB_ROOT_USERNAME` 和 `MONGO_INITDB_ROOT_PASSWORD` 创建了 `admin` 库的 root 用户（密码从 secret 读取）。\n2. **第二阶段：幂等判断初始化副本集**\n   执行 `mongosh ... 'try { print(rs.status().ok) } catch (e) { print(\"NOT_INIT\") }'`：\n   - 若尚未初始化，`rs.status()` 会抛出异常，被 catch 捕获输出 `\"NOT_INIT\"`；输出里包含 `NOT_INIT`/`false`/`no replset config` 时才执行 `rs.initiate({...})`。\n   - 若已经初始化，输出 `true`，走 `else` 分支打印 `\"Replica set already initiated\"` 跳过。\n3. **第三阶段：轮询寻找当前可写主节点，再建用户**\n   不能写死连 `mongo-1` 建用户！因为：\n   - `rs.initiate` 是**异步选举**——刚发起 `initiate` 后集群还在投票选主，可能要等 1–10 秒才选出 Primary；\n   - 重跑脚本时，如果之前主库已经切换到了 `mongo-2`，往 `mongo-1`（Secondary）写 `createUser` 会直接报 `NotWritablePrimary` 错误！\n   所以脚本循环最多 60 次，遍历 3 个节点执行 `'print(db.hello().isWritablePrimary)'`，找到输出为 `true` 的那个节点存入变量 `PRIMARY`，然后连这个 Primary（并在连接串带 `replicaSet=rs0` 参数）执行用户创建/更新。\n4. **建用户幂等更新**：\n   先 `db.getUser(APP_USER)`，不存在则 `createUser`，已存在则 `changeUserPassword(APP_USER, APP_PASS)`——既避免重复创建报错，又能保证当管理员修改了 secret 文件里的密码后重跑脚本，数据库密码也能同步更新！\n   - 安全的细节：把密码通过 `export APP_PASS` 环境变量传给 `mongosh` 的 `process.env.APP_PASS` 读取，而不是直接把密码字符串插值拼在 JS 代码文本里——避免密码含特殊字符时破坏 JS 语法甚至命令注入，也减少在 shell 命令行参数里暴露密码的时间。",
   "practice": "- `deploy/mongodb/scripts/mongo-init.sh` 全文 90 行就是上述三步的教科书实现（第 756-818 行）。\n- `docker-compose.yml:672-698`：`mongo-init` 容器使用同一个 `${MONGODB_IMAGE:-mongo:7.0}` 镜像（自带 `mongosh` 客户端工具，无需额外安装客户端包），`restart: \"no\"`，`entrypoint: [\"/bin/bash\", \"/opt/mongo/mongo-init.sh\"]`（Debian 系 mongo 镜像有 `/bin/bash`）。它 `depends_on` 3 个 Mongo `service_healthy` 后才启动；下游 `app` 通过 `condition: service_completed_successfully` 等它成功退出（退出码 0）后才允许启动。",
   "pitfalls": "- 如果 Mongo 数据卷被删了一半（如只删了 `mongo-2` 的卷而 `mongo-1/3` 还在），`mongo-init` 检测到 `rs.status()` 已初始化会跳过 `rs.initiate`，而 `mongo-2` 会作为已有副本集成员自动同步数据——幂等脚本对此也天然友好，无需人工干预（只要不是 3 个卷全没导致法定人数丢失）。\n- `set -euo pipefail` 配合管道命令 `grep` 的陷阱：脚本中把命令放进命令替换 `INIT_OUT=\"$(... || true)\"` 并加了 `|| true`，防止 `mongosh` 报错触发 `set -e` 提前终止脚本——细节处理到位。",
   "extension": "- **K8s 中对应模式**：K8s 没有原生的“一次性 Service 初始化容器结束后让其他 Deployment 等它退出码为 0”的开箱即用控制器（Job 是独立对象），生产通常用 **Helm Hook（`helm.sh/hook: pre-install,post-upgrade`, `hook-delete-policy: before-hook-creation`）** 或 **Job + 外部同步工具（ArgoCD SyncWave）** 实现同样的幂等初始化语义。",
   "source": "deploy/mongodb/scripts/mongo-init.sh:756-820",
   "refs": [
    "compose-depends-on",
    "mongo-user-authsource",
    "compose-yaml-merge",
    "security-sql-injection-ident"
   ]
  },
  {
   "id": "mongo-keyfile-auth",
   "domain": "mongo",
   "title": "MongoDB keyFile 内部认证与 0400 权限死结：tmpfs 复制 `chown/chmod` 解法",
   "level": "实战",
   "tags": [
    "keyFile",
    "0400权限",
    "SCRAM认证",
    "Docker Secret"
   ],
   "summary": "MongoDB 强制检查 keyFile 权限必须 0400/0600 且不能被他人读取，否则拒绝启动；Docker secret 默认 0444 root:root，必须用 wrapper 复制到 tmpfs 改属主改权限再启动 mongod。",
   "principle": "**MongoDB 内部认证与外部客户端认证的关系**：\nMongoDB 副本集开启 `--auth` 后，安全分两层：\n1. **客户端到 MongoDB 的认证**：业务应用或管理员连接数据库，通过 `username + password` 使用 **SCRAM-SHA-256** 机制认证（密码以加盐哈希形式存于数据库系统集合 `system.users` 中，不明文存储）。Root 用户在 `admin` 库拥有最高权限。\n2. **MongoDB 节点到节点的内部认证（集群成员认证 / Internal Membership Authentication）**：当 `mongo-2`（Secondary）向 `mongo-1`（Primary）拉取 oplog，或者成员之间互发心跳、请求投票时，它们怎么证明“我是集群合法成员，不是一个伪装成 MongoDB 的恶意服务器来偷数据的间谍”？\n   - MongoDB 提供两种方式：X.509 证书认证（最强大可双向 TLS，但证书签发管理复杂）或 **keyFile（密钥文件，本质是一串 6–1024 字节、base64 编码的共享密钥字符串）**。\n   - 原理：开启 `--keyFile` 时，MongoDB 会自动开启 `--auth`，并内部创建一个特殊的集群内部用户（内部使用 SCRAM 机制用 keyFile 内容作为密码在各节点间互相认证）。\n   - 关键约束：**同一个副本集内所有节点的 keyFile 内容必须完全相同**（大家都是同一个共享秘密），否则成员互认证失败无法组成副本集！所以本方案只需生成 1 个 `mongo_keyfile` secret，3 个 Mongo 节点统一挂载同一个文件即可。\n\n**为什么 Docker Secret 直接挂给 MongoDB 必然启动失败（核心死结）**：\nMongoDB 官方安全规范规定：keyFile 文件**不能被其他用户或组用户读取**（权限只能包含 owner 的读权限，即 `0400` 或 `0600`），且**文件属主（owner）必须是运行 mongod 进程的用户（`mongodb`）**，否则 mongod 启动时直接退出，报错：\n`ERROR: bad file: ... keyfile permissions must be 0400 or 0600` 或 `permissions on ... are too open`。\n\n而前面在 `docker-secrets` 节点学过：Docker Compose（非 Swarm）把 secret 挂载到 `/run/secrets/mongo_keyfile` 时，底层实现是一个 **bind mount**，它的权限固定是 `0444`（任何用户可读）、属主 `root:root`。你可以尝试在 Compose 的 secret 配置里加 `uid: \"999\", gid: \"999\", mode: 0400`——在非 Swarm Compose 下这些字段**不会生效**（这是 Compose 官方文档明确注明的已知行为差异）！\n\n**死结解法：Tmpfs 中转（Copy + Chown + Chmod + Exec）**\n`start-mongo.sh` 用一个极简的 shell wrapper 把这件事办妥：\n1. 容器内初始用户是 root（所以 wrapper 有权 `cp` 和 `chown`）。\n2. 目标目录 `/run/mongo-key` 挂载为 **tmpfs 内存文件系统**（`docker-compose.yml:164-165`），保证复制出来的密钥副本**永远不会写到宿主机硬盘或容器 overlay 层**，容器一停内存即清零。\n3. 把 `/run/secrets/mongo_keyfile` 拷贝到 `/run/mongo-key/keyfile`——`cp` 出来的是一个全新普通文件，归属于执行者 root，我们可以**任意修改它的权限和属主**（不像 bind mount 文件权限受宿主机 inode 锁死）！\n4. `chown $(id -u mongodb):$(id -g mongodb)`（把属主和组改成 mongodb 的真实 uid/gid，避免硬编码不同镜像版本 uid 变化）+ `chmod 0400`（只有属主 mongodb 能读，权限检查 100% 通过）。\n5. `exec /usr/local/bin/docker-entrypoint.sh mongod --replSet rs0 --keyFile ... --auth --bind_ip_all`——交还给 MongoDB 官方 entrypoint。官方 entrypoint 内部会处理剩余初始化逻辑并用 `gosu mongodb` 降权以 `mongodb` 用户启动 `mongod`。由于此时 keyfile 属主和权限都已经完全合规，`mongod` 以 mongodb 身份读取顺利启动！\n\n**`--bind_ip_all` 参数**：默认 mongod 只监听 `127.0.0.1`（本机回环），加 `--bind_ip_all` 才会监听容器网卡 IP（`0.0.0.0`），让其他容器（`mongo-2/3` 和 `app`）能通过网络访问到它（安全边界由 `internal: true` 的 `data-net` 网络和强密码保证）。\n**`--setParameter diagnosticDataCollectionEnabled=false`**：关闭 MongoDB 默认向官方发送匿名诊断遥测数据的后台任务，避免在 `internal: true` 无外网网络里反复连接外网超时刷错误日志。",
   "practice": "- `deploy/mongodb/scripts/start-mongo.sh` 全文（15 行）精准解决了 keyFile 问题。\n- `docker-compose.yml:146-178`：\n  - `secrets: [mongo_root_password, mongo_keyfile]` 同时挂载两个 secret；\n  - `environment`：`MONGO_INITDB_ROOT_USERNAME: ${MONGO_ROOT_USER:-mnd_root}`、`MONGO_INITDB_ROOT_PASSWORD_FILE: /run/secrets/mongo_root_password`（官方 entrypoint 首次启动空数据目录时，会在 `admin` 库创建 `mnd_root` 用户，密码读文件）。\n  - `tmpfs: [/run/mongo-key]`；\n  - healthcheck（169 行）：`mongosh --quiet -u \"${MONGO_INITDB_ROOT_USERNAME}\" -p \"$(cat /run/secrets/mongo_root_password)\" --authenticationDatabase admin --eval \"quit(...)\"`——用 root 账号和正确的 `admin` 认证库探活。\n- 密码生成脚本 `init-secrets.sh` 用 `openssl rand -base64 700 | tr -d '\\r\\n'` 生成约 936 字节纯 base64 字符（长度在 6–1024 字节合法范围内，且不含换行符或特殊 shell 字符）——注意 keyFile 官方要求是“6 到 1024 字节长的 base64 字符集内容”，若生成纯二进制或包含非 base64 字符会导致校验失败。",
   "pitfalls": "- **生产 Secret 轮换后忘记重启**：修改了 `secrets/mongo_keyfile` 文件后，运行中的容器不会自动同步（或 bind mount 文件句柄内容变了但 MongoDB 内存已加载的 keyFile 还是旧值）——必须滚动重启全部 Mongo 节点才能生效。这也是为什么 keyFile 密码轮换属于高敏操作，需在维护窗口执行。\n- **误以为开了 keyFile 就不需要客户端用户名密码**：错误！keyFile 只管副本集**内部成员**互认，外部业务连接依然要用 `username/password` 认证（本方案业务用 `mnd_app` 独立用户，不给 root 账号，权限最小化）。",
   "extension": "- **X.509 双向 TLS 认证（企业金融级升级方向）**：对安全性要求极高的金融/大型医疗集团，副本集内部通信启用 `--tlsMode requireTLS --tlsCertificateKeyFile ...` 双向证书认证（甚至 TLS 证书本身就可以做成员认证而不只是 keyFile），这样链路上的 MongoDB 流量全程 TLS 加密防窃听——本方案内网 `--bind_ip_all` 未强制 TLS 以平衡复杂度，跨机房生产推荐开启。",
   "source": "deploy/mongodb/scripts/start-mongo.sh, docker-compose.yml:152-166",
   "refs": [
    "docker-secrets",
    "compose-volumes-tmpfs",
    "container-entrypoint",
    "mongo-user-authsource"
   ]
  },
  {
   "id": "mongo-user-authsource",
   "domain": "mongo",
   "title": "MongoDB 用户归属库（authSource）规则与 Spring Boot 认证配置避坑",
   "level": "实战",
   "tags": [
    "authSource",
    "createUser作用域",
    "authenticationDatabase",
    "权限最小化"
   ],
   "summary": "MongoDB 用户创建在哪个数据库，就必须去哪个数据库认证（authSource）；本方案业务用户建在 mnd_health 库，Spring 必须同时配置 authentication-database=mnd_health，否则报 Authentication failed。",
   "principle": "这是 MongoDB 新手最容易栽跟头的地方（报错率 90% 以上）：`MongoServerError: Authentication failed`（错误码 18，错误码 18 和 MySQL 1045 一样是 Mongo 运维最常见报错）。\n\n**MongoDB 用户的作用域模型（与 MySQL `'user'@'host'` 不同）**：\n在 MongoDB 里执行 `use <db>` 然后 `db.createUser({user: \"mnd_app\", ...})`，这个用户是被创建在 **`<db>` 数据库的 `system.users` 集合**里，它的**认证库（Authentication Database）就是 `<db>`**！\n\n认证过程如下：\n1. 客户端连接 MongoDB 时，必须告诉服务器：“请去 **`authenticationDatabase`（也叫 `authSource`）** 这个库里查找用户 `mnd_app` 的凭证验证我的密码”。\n2. 密码验证通过**之后**，服务器再检查你在那个库里拥有的角色（`roles`）能操作哪些资源：\n   - 如果用户的角色是 `{role: \"readWrite\", db: \"mnd_health\"}`，那么他通过认证后**只对 `mnd_health` 库有读写权限**，去 `admin` 或其他库执行查询会报 `not authorized on <otherdb>`。\n3. **默认认证库的默认规则陷阱**：\n   - `mongosh` 命令行如果不写 `--authenticationDatabase`：若连接串里指定了路径数据库 `mongodb://host:27017/mnd_health`，默认用连接串里的那个库做认证；若连接串没写库名，默认用 `admin` 库做认证！\n   - **Spring Boot 的 `spring.data.mongodb.username` + `database`**：Spring Data MongoDB 默认把 `spring.data.mongodb.authentication-database` 缺省值设为 **`admin`**（只要 `database` 和 `authentication-database` 不一致或不设后者，它默认去 `admin` 库验证用户）！\n\n**经典事故推演**：\n运维脚本在 `mnd_health` 库下执行了 `db.createUser({user:'mnd_app', roles:[{role:'readWrite', db:'mnd_health'}]})`；而开发在 Spring Boot 里只写了：\n```yaml\nspring:\n  data:\n    mongodb:\n      database: mnd_health\n      username: mnd_app\n      password: xxx\n```\nSpring Boot 拿着 `username=mnd_app` 去 **`admin` 库**做认证 → `admin` 库里只有 `mnd_root` 没有 `mnd_app` → 启动后一查数据就报 `Authentication failed.` 错误码 18！开发百思不得其解：“我密码明明是对的，用户也建了呀？”——**因为认证库搞错了！**\n\n**两种标准解法（任选其一，本方案采用解法一）**：\n- **解法一（本方案采用）**：用户建在业务库 `mnd_health`（权限严格限定在业务库），客户端显式指定认证库也为 `mnd_health`（`spring.data.mongodb.authentication-database=mnd_health` 或 URI `?authSource=mnd_health`）。这是最符合安全最佳实践的做法（不同业务系统的用户物理隔离在各自库中，互不干扰，即使 A 业务用户泄露也绝不可能去认证访问 B 业务库）。\n- **解法二**：用户统一建在 `admin` 库（`use admin; db.createUser({user:'mnd_app', roles:[{role:'readWrite', db:'mnd_health'}]})`），此时角色作用域依然在 `mnd_health`，但认证库是 `admin`（所有用户凭证集中存 `admin.system.users`，客户端不配 `authSource` 也能连上）。",
   "practice": "- `deploy/mongodb/scripts/mongo-init.sh:803-818`：连接串 `mongodb://${PRIMARY}:27017/${APP_DB}?replicaSet=rs0` 指定了 `${APP_DB}`（默认 `mnd_health`），并在该上下文执行 `db.createUser`（角色为 `[{ role: \"readWrite\", db: \"mnd_health\" }]`）——所以 `mnd_app` 确实建在 **`mnd_health` 库**里。\n- `docker-compose.yml:813-815`：\n  ```\n  SPRING_DATA_MONGODB_DATABASE: ${MONGO_APP_DB:-mnd_health}\n  SPRING_DATA_MONGODB_USERNAME: ${MONGO_APP_USER:-mnd_app}\n  SPRING_DATA_MONGODB_AUTHENTICATION_DATABASE: ${MONGO_APP_DB:-mnd_health}\n  ```\n  第 815 行 `SPRING_DATA_MONGODB_AUTHENTICATION_DATABASE` 明确绑定为 `mnd_health`，与创建用户的库严格对齐——**避开了 Spring 默认去 admin 认证的坑**。密码则通过 `configtree` 的 secret 文件 `spring.data.mongodb.password` 注入（`830-831` 行）。\n- 对比官方 root 账号：`mongo-init.sh` 登录时用的命令行参数是 `--authenticationDatabase admin`（因为 `mnd_root` 是官方 entrypoint 建在 `admin` 库的），两个账号的认证库各自匹配，绝不混淆。",
   "pitfalls": "- **Docker 环境变量密码含特殊字符导致 URI 解析失败**：如果你不用拆散的 `host/port/username/password` 属性而改配完整 `SPRING_DATA_MONGODB_URI: mongodb://user:p@ss:word@host/db`，密码里含 `@`、`:`、`#`、`%` 等字符时 URI 解析器会把密码里的 `@` 当成 host 分隔符导致连接地址错乱！本方案用**拆散的独立属性（username/password 分开传）+ configtree secret 文件注入**而非拼 URI，天然免疫特殊字符 URL 编码问题（Spring Data MongoDB 会自动处理非 URI 方式的凭证传递）。",
   "extension": "- **MongoDB 角色与权限体系**：`read`（只读某库所有非系统集合）、`readWrite`（读写）、`dbAdmin`（建索引/查看统计，不能读写业务数据）、`userAdmin`（管理本库用户）、`clusterAdmin`（集群管理），以及内置超级角色 `root`（建在 admin 库）。应用账号用 `readWrite` 最小权限，而 Spring Data MongoDB 若用到 `@Transactional` 副本集事务无需特殊权限，但用到自动建索引（`spring.data.mongodb.auto-index-creation: true`）时应用账号需要有 `createIndex` 权限（`readWrite` 内置包含 `createIndex`！所以没问题，但注意生产很多团队关闭 `auto-index-creation` 改由 DBA 手工在维护窗口建索引，避免线上高并发时段自动建索引锁表拖慢集群）。",
   "source": "docker-compose.yml:811-816, deploy/mongodb/scripts/mongo-init.sh:803-818",
   "refs": [
    "configtree-spring",
    "mongo-keyfile-auth",
    "security-sql-injection-ident",
    "compose-yaml-merge"
   ]
  },
  {
   "id": "mongo-write-concern-read",
   "domain": "mongo",
   "title": "写关注（writeConcern）、读偏好（readPreference）与副本集数据回滚",
   "level": "进阶",
   "tags": [
    "writeConcern",
    "w:majority",
    "readPreference",
    "oplog回滚"
   ],
   "summary": "`w:1` 表示 Primary 落盘即成功，主库宕机可能回滚未同步到 Secondary 的数据；`w:majority` 要求多数派确认才返回成功保证强持久。读偏好控制读走主还是读走从。",
   "principle": "MongoDB 提供比 MySQL 更细粒度的“**每一次写操作/每一个会话可单独指定一致性级别**”的能力：\n\n**1. 写关注 `writeConcern`（决定写操作返回“成功”给客户端之前要满足多少持久化确认）**\n- `w: 1`（很多驱动的默认值或历史默认）：Primary 把写操作应用到内存并写入本地 oplog（journal 可选）就返回成功，**不等任何 Secondary 同步**。\n  - 风险：Primary 写完后 10 毫秒宕机，这 10 毫秒的数据还没传到 Secondary；`mongo-2` 被选举为新主时，手里没有这 10 毫秒的写记录。等旧 Primary 恢复重新加入集群时，它会发现自己的 oplog 与新主的 oplog **分叉了**——新主比它多了别的提交记录，而旧主多出的这几笔“已成功返回客户端”的写记录不在新主的链条上，MongoDB 会把旧主这几笔数据**回滚（Rollback）**回退到共同祖先状态（把回滚文档存到 `rollback` 目录供人工恢复）！**客户端明明收到了“写入成功”，数据却被悄悄回滚消失了**，这就是 RPO > 0 的 Root Cause。\n- `w: \"majority\"`（金融与关键业务推荐值）：Primary 必须等**大多数投票成员**（3 节点即 2 个节点）都把这个写操作写入磁盘（或 journal）确认后，才向客户端返回成功！\n  - 配合 Raft 选主规则（候选人 oplog 必须够新才能拿到多数派选票）：已经 `w:majority` 成功的事务**100% 不可能在切主时丢失或被回滚**（因为至少 2 台机器都有了，新主只能从拥有最新数据的节点中产生）——数学上实现了与 MySQL MGR 相当的 **RPO=0**！\n  - 代价：写延迟从“本机内存/磁盘延迟（约 0.1–1ms）”变成“跨节点网络 RTT 延迟（约 1–3ms）”。对科室检查结果保存（医生点保存按钮一次几秒一个操作）来说，几毫秒延迟毫无感知，强烈推荐 `w:majority`！\n- `j: true`（Journal）：要求写操作先写入 WiredTiger 持久化预写日志（journal 落盘）后再返回，防服务器掉电（OS 崩溃）丢内存未刷盘数据。`w:majority` 在 MongoDB 5.0+ 默认隐含持久化要求。生产稳妥写法：`{ w: \"majority\", j: true }` 或 Spring 配置 `spring.data.mongodb.write-concern: MAJORITY`（可选 `WRITE_CONCERN` 字符串值 `majority`）。\n\n**2. 读关注 `readConcern` 与读偏好 `readPreference`**\n- 读偏好 `readPreference` 控制客户端把读请求发给哪一类成员：\n  - `primary`（默认）：只读主库——读到绝对最新已提交数据，一致性最强。\n  - `primaryPreferred`：优先读主，主库不可达时读从库。\n  - `secondary` / `secondaryPreferred`：读从库，实现读写分离分流（容忍一定复制延迟）。\n  - `nearest`：根据网络往返延迟（Ping RTT）自动选最近的成员（跨机房只读场景用）。\n- 读关注 `readConcern` 控制读能看到哪个阶段的数据：`local`（读本地最新，不管是否已提交到多数派）、`majority`（只读已被多数派确认持久化、绝不会被回滚的数据快照）。如果要严格做到“绝不读到将来会被回滚的脏数据”，应同时配 `readPreference: primary` + `readConcern: majority` 或 `w:majority` 写入。\n\n**3. 异步复制延迟与 `maxStalenessSeconds`**\n如果为了分流读而从 `secondary` 读数据，又怕从库落后太多读到太旧的结果，可以在驱动配置 `maxStalenessSeconds`（最大陈旧秒数，例如设为 60，驱动会自动避开落后 Primary 超过 60 秒的从库，只把查询发给延迟在 60 秒以内的健康从库）——这与我们在 MySQL 里给异步副本做“延迟 >30s 从读池剔除”的思路是异曲同工的，MongoDB 驱动原生内置了这个能力！",
   "practice": "- 当前 `app` 的 MongoDB 配置（`docker-compose.yml:811-816`）使用的是拆散标准属性，未显式覆盖 `spring.data.mongodb.write-concern` 与 `read-preference`，Spring Boot 默认值分别为：\n  - writeConcern：MongoDB 4.0+ / 驱动默认服务器策略（MongoDB 5.0+ 服务端默认写关注已改为 **`w:majority`**！是的，自 MongoDB 5.0 版本起，MongoDB 官方把服务器默认的隐式写关注从 `w:1` 改成了 **`w:majority`**——这是一个很多人还停留在老教程里以为默认 `w:1` 的重大变化！本方案用 `mongo:7.0` 镜像，未显式指定时服务端默认就提供 `w:majority` 保护，安全性拉满）。\n  - readPreference：默认 `primary`（所有读写都走主库，强一致优先，对科室结果写入与回读一致性体验极佳，3 节点副本集主库承担科室检查写入负载完全充裕）。\n- 如果业务未来读压力大（如移动端患者查询历年体检报告高频并发），Spring Boot 可通过配置 `spring.data.mongodb.read-preference=secondaryPreferred` 把报告列表查询分流到从库，或引入缓存层。",
   "pitfalls": "- 以为 MongoDB 配了 3 节点副本集就一定不会丢数据：如果代码里 `MongoCollection.withWriteConcern(WriteConcern.W1)` 或驱动强制指定了 `w:1`（比如追求批量导入极快速度时），主库宕机依然会触发回滚丢数据。只有 `w:majority` 才是 RPO=0 的保证。\n- 用 `w:majority` 后，在副本集只有 2 个节点可用（其中 1 台宕机，剩余 2 台中 1 台投票弃权/网络慢）时，`w:majority` 写请求会阻塞等待多数派确认直到 `wtimeout`（写关注超时，默认无限等待直到驱动 socketTimeout）——注意给业务驱动设置合理的 `wtimeout`（如 5000ms）和 `socketTimeout`，避免 Mongo 抖动时请求无限挂起拖死 Web 容器 Tomcat 线程池！",
   "extension": "- **Change Streams（变更流）**：MongoDB 基于 oplog 提供的实时数据监听 API（监听 `rs0` 集合的 insert/update/delete 事件流）。在医疗业务中可以用于：体检结果修改后实时推送 WebSocket 消息给医生工作台或患者端、将 Mongo 文档变更实时同步到 Elasticsearch 做全文检索。消费 Change Streams 时官方也建议 `fullDocument: 'updateLookup'` 获取变更后最新完整文档。",
   "source": "docker-compose.yml:811-816",
   "refs": [
    "mongo-rs-election",
    "cap-theorem-ha",
    "mongo-doc-model",
    "mysql-consistency-level"
   ]
  },
  {
   "id": "minio-why-s3",
   "domain": "minio",
   "title": "为什么报告 PDF 用对象存储（S3 协议）而不是本地磁盘或数据库 BLOB",
   "level": "基础",
   "tags": [
    "对象存储",
    "S3 API",
    "非结构化数据",
    "存储选型"
   ],
   "summary": "本地磁盘容器重建或跨节点共享困难，数据库 BLOB 会让库体积膨胀拖慢备份；对象存储通过 HTTP S3 API 提供高吞吐、水平扩展、天然支持预签名 URL 直传直下的二进制存储。",
   "principle": "美年方案里有两大类非结构化文件：**体检报告 PDF**（几十个页面、图表、检验表格合成的二进制文件，通常 1–10MB，总量随年体检量线性增长到 TB 级）和 **套餐封面/宣传图片**（小图，几百 KB）。把这些文件放哪，是架构选型基本功：\n\n**方案 A：存 MySQL BLOB 字段（MediumBlob / LongBlob）**\n- 缺点显著：1) 每次备份 MySQL（mysqldump/XtraBackup）都要把几百 GB 的 PDF 文件一起打包，备份和恢复时间拉长几十倍；2) InnoDB 对超过 8KB（页大小一半左右）的 BLOB 字段做**行外存储（Off-page Storage）**，大对象读取增加额外页跳转开销，且事务 redo log 会记录 BLOB 变更导致日志暴涨；3) 客户端下载报告必须通过后端应用从 DB 读出来再流式写给浏览器，白白消耗应用服务器内存、Tomcat 线程和带宽。\n- 所以 BLOB 只用于极小图标或必须与某条记录强原子绑定的小元数据，绝不用于大批量 PDF。\n\n**方案 B：存宿主机本地磁盘（Nginx 直接挂目录返回文件）**\n- 开发期最省事，但生产问题多：\n  1) **多实例应用共享难**：`app` 若部署多个副本，文件存在 A 容器本地，请求被负载均衡到 B 容器下载时文件找不到（404）；挂载同一个 NFS 网络盘又引入单点与网络文件锁性能问题。\n  2) **安全性难控**：直接暴露静态目录 URL（如 `https://xxx/reports/2026-12-29-张三-身份证.pdf`）极易被遍历猜测（URL 未授权访问，医疗隐私泄露红线！）；自己写鉴权下载接口又把所有下载流量压在应用服务器上。\n  3) 磁盘坏了一块文件就全丢，需要自己写同步脚本做冗余。\n\n**方案 C：S3 兼容对象存储（MinIO，本方案选择）**\n- **接口标准化（S3 API）**：Amazon S3 协议已是对象存储的事实工业标准，Java 用 AWS SDK for Java v2 或 MinIO Java SDK、Python 用 boto3、命令行用 `mc`，与底层用 AWS 公有云还是自建 MinIO 无关（换云只需改 endpoint URL）。\n- **扁平命名空间（Bucket + Object Key）**：没有传统目录树 inode 寻址开销（逻辑上有“文件夹”前缀概念），Bucket（桶）内放任意数量对象，天然水平扩展。\n- **HTTP 原生访问 + 预签名 URL（Presigned URL）**：后端只生成一个带加密签名和过期时间的临时 HTTPS 链接发给前端/小程序，**浏览器直接去找 MinIO 下载 PDF**，大文件流量完全不经过 Spring Boot 应用服务器！这既保护了桶私有性（无签名链接打不开），又把下载带宽压力卸载到对象存储层。\n- 对比 **Ceph RGW / 阿里云 OSS / 腾讯云 COS**：MinIO 轻量 Go 实现、容器化部署极快、API 100% 兼容 S3，适合企业私有化内网或混合云部署。",
   "practice": "- `docker-compose.yml:699-759`：部署 4 个 MinIO 节点（`minio-1` 到 `minio-4`），`minio-1` 对外映射 API 端口 `${MINIO_API_PORT:-9000}` 和 Web 控制台端口 `${MINIO_CONSOLE_PORT:-9001}`，其余 3 节点仅在 `data-net` 内网通过 9000 通信。\n- 初始化桶（`minio-init.sh` 与 `.env`）：两个桶——`meinian-reports`（体检报告 PDF）和 `meinian-package-images`（套餐图片）。\n- `app` 环境变量（`817-821` 行）同时传入内部与外部两个地址：\n  - `MEINIAN_MINIO_ENDPOINT: http://minio-1:9000`（`app` 容器内部调用 MinIO 上传 PDF 用的内网地址）；\n  - `MEINIAN_MINIO_PUBLIC_ENDPOINT: https://localhost:${MINIO_API_PORT:-9000}`（给浏览器返回预签名下载 URL 用的外部地址——为什么必须分两个？后面 `minio-sigv4-host-pitfall` 详细拆解）。",
   "pitfalls": "- **在应用里同时配 AWS S3 SDK 时 region 必填问题**：用 MinIO 自建对象存储时，S3 SDK v2 的 region 参数是必填的（通常填 `us-east-1`），否则 SDK 初始化抛异常（MinIO 服务端本身忽略 region，但客户端 SDK 校验非空）。另外需要开启 **Path-Style 访问（`forcePathStyle(true)`，URL 形如 `http://host:9000/bucket/key`）**，否则 Java SDK 默认用 Virtual-Host-Style（`bucket.host:9000`），在自建的 MinIO 上会去找一个不存在的域名 `meinian-reports.minio-1` 导致连接失败！这是一个非常经典的 MinIO SDK 踩坑点。",
   "extension": "- **生命周期管理（Lifecycle Rules）与归档**：医疗体检报告有法定保存年限（通常门诊/体检数据保存不少于 15 年甚至更久）。桶可配置生命周期规则，把 N 年以前的冷报告自动转换存储类别或迁移到磁带/低频归档对象存储，降低在线热存储成本。",
   "source": "docker-compose.yml:699-759, 817-821",
   "refs": [
    "minio-erasure-coding",
    "minio-private-presigned",
    "minio-sigv4-host-pitfall",
    "mongo-doc-model"
   ]
  },
  {
   "id": "minio-erasure-coding",
   "domain": "minio",
   "title": "纠删码（Erasure Coding）数学原理：EC:2 读容忍 2 节点、写容忍 1 节点的推导",
   "level": "进阶",
   "tags": [
    "纠删码",
    "Reed-Solomon",
    "EC:2",
    "Bitrot"
   ],
   "summary": "把对象切条带编码为 K 个数据块和 M 个校验块（EC:2），4 块中拿到任意 2 块即可还原完整对象：所以读只需 2 块（容忍 2 节点故障），写需法定多数 3 块成功（容忍 1 节点故障）。",
   "principle": "传统磁盘阵列 RAID（如 RAID 5/10）只能在**单台物理服务器内部的几块硬盘**之间做冗余，一旦整台服务器坏掉数据依然丢失。MinIO 分布式模式采用 **Reed-Solomon（里德-所罗门）纠删码（Erasure Coding，简称 EC）** 跨节点、跨硬盘做冗余保护。\n\n**1. 什么是 Reed-Solomon 编码？**\n把原始对象切成 N 等分条带（Stripe）——对于 4 个驱动器（drive）构成的纠删码集合（Erasure Set），每次把对象切分到这 4 个驱动器上：\n- 假设编码参数为 **`K` 个数据块 + `M` 个校验块 = 总块数 N = 4**（本方案 `K=2, M=2`，即 **EC:2**）：\n  - 对象被拆成 2 份原始数据块（D1、D2），再根据线性代数矩阵运算计算出 2 份校验块（P1 = D1+D2 组合，P2 = D1+αD2 组合，基于伽罗瓦域 GF(2^8) 多项式运算）；\n  - 4 个块分别写到 4 个不同节点的 4 块盘上；\n  - **任意 2 块丢失**（无论丢的是数据块 D1 还是校验块 P1）后，只剩 D2 和 P1（或任何剩下 2 个独立方程）——通过解 2 元线性方程组就能精确还原出 D1 和 D2，完整恢复原始数据！（10MB 的文件写盘后实际占 20MB 空间，**存储开销率只有 2 倍 / 50% 利用率**——对比三副本模式需要 3 倍空间（33% 利用率），纠删码省空间得多！）\n\n**2. 为什么 4 节点默认 EC:2 时，注释说“写容忍 1 节点故障、读容忍 2 节点故障”？**\n`docker-compose.yml:700` 注释精确地写了这一点，推导如下（N=4 驱动器）：\n- **读法定人数（Read Quorum）= N/2 = 4/2 = 2 块**：\n  因为只要有任意 **2 个块**就能用数学矩阵还原全部数据！所以读数据时，即使 4 个节点里有 **2 个节点彻底挂了**，只要剩下 2 个健康节点里的 2 个块能读出来，PDF 就能正常下载（读完全不受影响）！\n  *那为什么读不干脆只要求 2 块、但写的时候也 2 块就行？因为写若允许只写 2 块成功，在只有一个块的新值已写、旧块还在另外两个节点时，会导致“新旧数据分裂脑裂”（下次读取可能读到旧版本的 2 块）——分布式存储必须遵守 Quorum 读写交集原则！*\n- **写法定人数（Write Quorum）= N/2 + 1 = 3 块**：\n  执行 `PutObject` 上传 PDF 时，MinIO 必须确保至少 **3 个驱动器**（3 个节点）成功写入了数据并持久化，才向客户端返回“上传成功”！\n  所以：\n  - 坏 **1 个节点**时：剩 3 个节点能写（达到 3 块写法定人数）→ **上传写入照常成功**（容忍 1 节点故障写）；\n  - 坏 **2 个节点**时：只剩 2 个节点能写，达不到 3 块写法定人数 → **拒绝写入（PutObject 报错，保证一致性）**，但由于达到 2 块读法定人数，**已有的旧 PDF 依然能正常下载阅读**（可用性降级但存量数据可读，这就是 CP 系统在存储层的典型表现）！\n\n**3. Bitrot 静默数据损坏保护（Silent Data Corruption）**\n硬盘、内存条或网络传输偶发位翻转（0 变 1）不会触发硬件报错，但读出来的数据已悄悄损坏（Bitrot）。MinIO 在纠删码每个分片写入时计算 **HighwayHash-256 校验和**，读取时重新校验，一旦发现分片数据损坏自动用其他健康分片修复并重新计算校验和，保证医疗报告 PDF 字节级多年不变质。",
   "practice": "- `docker-compose.yml:192-201`：4 个 `minio-*` 节点共用同一条启动命令：\n  `server http://minio-1/data http://minio-2/data http://minio-3/data http://minio-4/data --address \":9000\" --console-address \":9001\"`\n  即告诉每个节点：这个集群由 4 个远端池位置组成，每个位置挂载 `/data` 目录。\n- 每个节点挂载自己的 Named Volume（`minio-1-data:/data` 等），并设置 `cpus: \"1.0\", memory: 1G` 资源限制。MinIO 纠删码校验与 HighwayHash 计算吃 CPU 和内存缓冲区，1GB 内存对轻量报告存储足够（高并发大文件直传时建议内存调到 2–4GB）。",
   "pitfalls": "- 误以为 4 节点 EC:2 可以坏 2 台还能继续写入上传新报告：**不能！坏 2 台时只能读不能写**（写要求 3 块）。业务需要向用户解释或在上传失败时提示“稍后重试”。\n- **不支持 SMB/NFS 共享文件夹作为 MinIO `/data` 后端**：MinIO 官方明确要求后端盘不能是网络挂载盘（NFS/SMB），因为分布式锁、原子目录 rename 和 bitrot 保护依赖底层本地文件系统语义（Linux 推荐 XFS 格式化磁盘），挂网络盘会导致不可预知的数据损坏。本方案 Named Volume 落在本地磁盘满足要求。\n- **不能随意对运行中的桶降配或改节点数**：比如把命令里的 `http://minio-4/data` 删掉重启，会破坏纠删码 stripe 布局导致集群启动报错（扩容必须用 Server Pools 方式整池添加）。",
   "extension": "- **EC:4 与更大集群**：若扩展到 16 个驱动器，默认 EC 奇偶块会变为 EC:4（K=12, M=4，空间利用率提升到 75%，读容忍 4 节点故障，写容忍 3 节点故障）——集群规模越大，纠删码的空间利用率越高！可用环境变量 `MINIO_STORAGE_CLASS_STANDARD=EC:4` 显式指定奇偶块数量（但必须初始化集群时设定）。",
   "source": "docker-compose.yml:180-215, 700",
   "refs": [
    "minio-erasure-set-pools",
    "minio-why-s3",
    "cap-theorem-ha",
    "disaster-recovery-backup"
   ]
  },
  {
   "id": "minio-erasure-set-pools",
   "domain": "minio",
   "title": "纠删码集合（Erasure Set）、存储池（Server Pools）与扩容边界",
   "level": "扩展",
   "tags": [
    "Erasure Set",
    "Server Pools",
    "扩容",
    "运维规范"
   ],
   "summary": "MinIO 把多个驱动器划分为纠删码集合条带化存放，容量扩展通过追加完整新存储池（Server Pools）实现而不是往旧命令里随手加机器；官方建议单池 4 的倍数盘。",
   "principle": "深入理解 MinIO 物理布局有助于避免扩容量栽跟头：\n\n**1. 驱动器分组与 Erasure Set（纠删码集合）**\nMinIO 会把所有后端路径按照特定算法（`storage class` + 对称分布算法）划分为一个个大小固定的 **纠删码集合（Erasure Set，常见大小为 4、6、8、12、16 个驱动器）**。当写入一个对象时，只会选中其中一个 Erasure Set，把数据条带化切分成 N 个块写到该集合内的 N 个驱动器上——**单个对象不会跨越多个 Erasure Set 拆分**。\n- 官方推荐驱动器数量是 **4 的倍数（4、8、16…）**：不仅容易凑整分配，还能让 Erasure Set 成员均匀分布在不同节点上，避免把同一个 Erasure Set 的多块驱动器恰好放在同一台物理服务器上（否则坏一台物理机就把同一集合的 4 块全端了，达不到冗余效果！）。\n- 我们的 4 节点 × 各 1 块盘正好构成 **1 个 4 盘 Erasure Set**，天然满足“同一集合分散在 4 台独立服务器上”的拓扑隔离原则。\n\n**2. 扩展容量必须加 Server Pool（存储池），不能原地扩列**\n假设 4 节点集群跑了 2 年，磁盘快满了，想扩容到 8 节点。正确的做法是：\n```\nminio server http://minio{1...4}/data http://minio{5...8}/data\n```\n**启动参数用花括号展开并列两组完整地址（这叫两组 Server Pools）**，MinIO 会自动把新写入的对象根据哈希放置策略均衡分配到旧池和新池（偏向剩余空间多的池写入），而**旧对象不需要做数据迁移**依然在旧池里存得好好的！\n- 对比反例：如果只改命令往后面多加 `http://minio-5/data`（变成 5 个驱动器非对称池），或者把 4 个改成 5 个组，会破坏原有 Erasure Set 对齐，导致集群启动失败或数据无法读取。\n\n**3. 后端目录路径唯一性**：在 Server 命令里写的路径（如 `/data`）必须在每个对应节点上真实存在且挂载了独立存储卷；MinIO 启动时会在 `/data/.minio.sys` 下写入格式信息（`format.json`，记录该 Erasure Set 的 UUID、成员拓扑结构）——所以**不要随便删除 `.minio.sys` 隐藏目录或修改已挂载卷的 UUID**，它是识别后端存储身份的关键。",
   "practice": "- 当前 4 节点写法（`192-197` 行）是标准的最小单池部署形态。若未来扩展为 2 台物理服务器（`docker-compose.yml` 拆成两份配置部署在两台机器上），应把 `minio-1..4` 拆散到不同物理 IP 主机名上，把启动命令的 4 个 URL 改成指向 4 台物理机的 IP/域名（如 `http://minio-1.example.com/data`），保证单台物理机宕机只损失一个块分片。",
   "pitfalls": "- 生产扩容只看总容量不看 Erasure Set 奇偶块比例：不同池一旦建起来，其内部的 EC 比例全局统一（一个集群内所有 pool 的默认奇偶块策略受集群级别参数约束），扩容新池时需保持规格兼容，避免性能瓶颈。\n- 不要对 MinIO 后端 `/data` 目录直接做文件系统级 `rm -rf` 清理孤儿文件来“释放空间”——在纠删码布局里直接删目录会破坏对象元数据一致性，删对象必须通过 S3 API（`mc rm`）走正常事务与版本标记流程！",
   "extension": "- **S3 网关模式 vs 分布式模式**：MinIO 早期支持过作为其他云存储的缓存网关（Gateway），后期版本已全面转向专注 S3 原生分布式存储（纠删码 + 自愈），去掉第三方网关兼容复杂度。部署时认准原生 `server` 子命令即可。",
   "source": "docker-compose.yml:192-197, 707-724",
   "refs": [
    "minio-erasure-coding",
    "multi-host-production",
    "disaster-recovery-backup"
   ]
  },
  {
   "id": "minio-private-presigned",
   "domain": "minio",
   "title": "私有桶（Private Bucket）与预签名 URL（Presigned URL）安全下载链路",
   "level": "实战",
   "tags": [
    "私有桶",
    "预签名URL",
    "SigV4",
    "医疗隐私保护"
   ],
   "summary": "桶设为私有拒绝匿名访问，后端应用校验用户身份后用临时签名生成短时有效 URL 给客户端直连下载，既不暴露密钥也不让大文件流经应用服务器。",
   "principle": "医疗体检报告属于**敏感个人健康信息（PHI/PII）**，绝不能做成“只要知道链接就能随便看”的公开对象。如果桶设为 `download`（公开只读），一旦 PDF 链接在微信聊天里被转发一次，任何人都能无限期下载——这是严重的隐私泄露事故（PRD 4.3 明确要求私有桶保护）。\n\n**但为什么不能每次都让客户端直接带 AccessKey 连 MinIO？**\n因为 AccessKey / SecretKey 是长期有效的凭证，一旦发给浏览器或小程序前端，任何人抓包都能拿到永久密钥去读写整个桶。所以必须实现“**服务端掌控权限，客户端只拿一次性临时通行证**”的模式——这就是 **预签名 URL（Presigned URL）**：\n\n**完整流程（以患者下载自己的体检报告 PDF 为例）**：\n1. 患者登录后，前端向后端 Spring Boot 接口请求：“我要下载体检报告，预约单号 `AP2026...`”（携带 JWT Token / Session Cookie）。\n2. Spring Boot 校验：\n   - 该用户是否已登录且身份有效；\n   - 该预约单是否属于当前登录用户本人（**对象级权限校验 BOLA / IDOR 防护**！光登录了不行，还得证明“这份报告是你的”，否则改一下请求参数 `reportId` 就能下载隔壁老王的体检报告——医疗系统高危漏洞第一名就是越权（IDOR））；\n   - 报告是否已审核签发（未总检完成的草稿报告不开放下载）。\n3. 校验通过后，后端使用 **MinIO 应用账号的 SecretKey** 在本地内存中用 **HMAC-SHA256** 算法（AWS Signature Version 4 签名算法）计算一个加密签名，构造出一个类似下面的 URL：\n   ```\n   https://minio-public.example.com/meinian-reports/2026/12/AP8801.pdf\n     ?X-Amz-Algorithm=AWS4-HMAC-SHA256\n     &X-Amz-Credential=mnd-app/20261230/us-east-1/s3/aws4_request\n     &X-Amz-Date=20261230T101500Z\n     &X-Amz-Expires=300\n     &X-Amz-SignedHeaders=host\n     &X-Amz-Signature=9f86d08...（64位十六进制签名）\n   ```\n4. Spring Boot 把这个 URL 以 JSON 形式返回给前端（有效期 `X-Amz-Expires=300` 即 **5 分钟**）。\n5. 浏览器/小程序直接拿这个 URL 向 MinIO 发起 HTTP GET 请求下载 PDF。MinIO 收到请求后：\n   - 用**同一个 SecretKey** 把请求方法（GET）、Host、过期时间、参数等按相同规则重新算一遍签名；\n   - 对比计算出的签名与 URL 里的 `X-Amz-Signature` 是否一致、当前时间是否超过 `Expires` 有效期、桶内对象是否存在。\n   - 全部一致 → 直接流式返回 PDF（带宽由 MinIO 承担，不占用 Spring Boot Tomcat 线程！）；签名错或过期 → 返回 `403 Forbidden`（`SignatureDoesNotMatch` 或 `AccessDenied`）。\n   - **全过程后端 SecretKey 从未离开过服务端内存**！\n6. 同理，如果前端需要直接上传大文件（比如体检照片/导入 PDF），后端可生成 **PUT 预签名 URL**，前端直接 PUT 到 MinIO，避免大文件在应用后端中转消耗带宽（本方案还配置了 `MINIO_BROWSER_REDIRECT_URL` 与 CORS 限制提示，预签名直连若跨域需在 MinIO 侧配置允许业务域名的 CORS 规则）。",
   "practice": "- `deploy/minio/minio-init.sh:850-856`：\n  ```sh\n  mc mb --ignore-existing \"local/${REPORTS_BUCKET}\"\n  mc mb --ignore-existing \"local/${IMAGES_BUCKET}\"\n  mc version enable \"local/${REPORTS_BUCKET}\" || true\n  mc anonymous set none \"local/${REPORTS_BUCKET}\" || true\n  mc anonymous set none \"local/${IMAGES_BUCKET}\" || true\n  ```\n  `mc anonymous set none` 就是把两个桶的匿名访问策略设为 `none`（完全私有）。默认 MinIO 新建桶本来就是私有，显式执行这一句是防御性加固（防止有人手动用 `mc anonymous set download` 改过权限）。\n- `policy-app-rw.json.template` 授权应用账号 `mnd-app` 可以对这两个桶执行 `s3:GetObject` 和 `s3:PutObject`（只有具备 GetObject 权限的凭证签出来的预签名 URL 才有效！MinIO 校验预签名 URL 时还会检查签名凭证持有者的 IAM 权限是否允许执行该操作——如果应用账号连 `s3:GetObject` 权限都没有，即使签名数学上正确也会报 AccessDenied，这是双层安全保护）。",
   "pitfalls": "- 过期时间设得太长（如 24 小时）：预签名 URL 在有效期内等同于“持有链接即可看”，设 5–15 分钟足够正常下载使用，泄露风险窗口最小。\n- **下载完不清理或预览器缓存泄露**：预签名 PDF 链接在浏览器预览打开后，URL 可能保留在浏览器历史记录里——设置 `Content-Disposition: attachment`（强制下载而非内联预览）或在生成预签名 URL 时通过 `response-content-disposition` 参数指定文件名为中文友好名（注意中文要 URL 编码）。",
   "extension": "- **服务端 STS 临时凭证（Security Token Service）**：除了单个文件的预签名 URL，MinIO 还兼容 AWS STS `AssumeRole` API——可向前端颁发一对 15 分钟过期的临时 AccessKey/SecretKey/SessionToken（附带严格的仅上传某目录前缀的 Policy），适合前端需要连续批量上传几十个体检资料附件的场景。",
   "source": "deploy/minio/minio-init.sh:850-856, deploy/minio/policy-app-rw.json.template",
   "refs": [
    "minio-sigv4-host-pitfall",
    "minio-versioning-iam",
    "minio-why-s3",
    "security-defense-depth"
   ]
  },
  {
   "id": "minio-sigv4-host-pitfall",
   "domain": "minio",
   "title": "AWS SigV4 签名 `Host` 头陷阱：内外网双 Endpoint 配置（`MEINIAN_MINIO_ENDPOINT` vs `PUBLIC_ENDPOINT`）",
   "level": "实战",
   "tags": [
    "SigV4签名",
    "SignatureDoesNotMatch",
    "Host头",
    "反向代理"
   ],
   "summary": "预签名 URL 的签名哈希覆盖了 Host 请求头，生成 URL 时用的域名必须和用户浏览器实际访问 MinIO 时的域名完全一致，否则 100% 报 SignatureDoesNotMatch。",
   "principle": "这是自建 MinIO 上线后**几乎必踩的第一大坑**，现象非常诡异：“后端上传文件一切正常，但把返回的下载链接复制到浏览器一打开就报 XML 错误 `<Code>SignatureDoesNotMatch</Code>`！”\n\n**根因：AWS Signature Version 4（SigV4）签名的计算范围**：\n看上一节点生成的预签名 URL，其中有一个参数叫 `X-Amz-SignedHeaders=host`。\n这意味着签名算法在计算 SHA-256 摘要时，把 HTTP 请求的 **`Host` 请求头（包含域名和端口号，如 `host: localhost:9000`）** 也算进了哈希输入里！\n- **后端 `app` 容器生成预签名 URL 时**：它通过 HTTP 客户端去连 `MEINIAN_MINIO_ENDPOINT`（内网地址 `http://minio-1:9000`）。此时 SDK 构造签名的 Host 头自然是 `minio-1:9000`。如果直接把 SDK 生成的 URL 原封不动返回给浏览器——\n  - 外部用户的浏览器根本解析不了 `minio-1`（这是 Docker 内部 DNS 名字！），DNS 解析失败连不上；\n  - 于是开发把 URL 字符串里的 `http://minio-1:9000` **手动 replace 替换成** `https://localhost:9000` 再发给前端。\n- **浏览器访问时**：浏览器向 `https://localhost:9000` 发起请求，HTTP 请求头里的 `Host` 自动变成 **`localhost:9000`**！\n- **MinIO 服务端验签时**：MinIO 收到请求，拿请求实际的 `Host: localhost:9000` 去重算签名，而后端签名时用的 Host 是 `minio-1:9000`——**两次哈希输入不同 → 算出的签名不一致 → 返回 403 `SignatureDoesNotMatch`**！\n\n**正确解法（两种工程手段配合，本方案两者都配了）**：\n1. **双 Endpoint 分离（让 SDK 签名时就用外部地址算）**：\n   代码里创建两个 S3/MinIO Client Bean：\n   - 内部操作 Client（`minioClient`）：用内网地址 `MEINIAN_MINIO_ENDPOINT`（`http://minio-1:9000`）连接 MinIO 执行 `putObject`（上传）、`statObject`（检查存在）、删除等**服务端后台操作**——内网直连速度快，不绕公网。\n   - 预签名专用 Client（`presignClient`）：`Endpoint` 配成 **`MEINIAN_MINIO_PUBLIC_ENDPOINT`**（外部浏览器真正能访问到的地址，如 `https://minio.your-domain.com` 或 `https://localhost:9000`）——让 SDK 在生成预签名 URL 时**直接用外部 Host 去算签名**！生成出来的 URL 天然就是外部可访问地址且签名 Host 与实际访问 Host 一字不差！\n2. **Nginx 反向代理路径转发时的注意事项**：\n   如果不想把 MinIO 的 9000 端口直接对外暴露，而是统一走 Nginx 443（如 `https://minio.your-domain.com` 或 `https://主域名/minio-api/`）：\n   - 若用独立子域名 `minio.your-domain.com` 反代到 `http://minio-1:9000`（推荐，因为 Path-Style URL 路径就是 `/bucket/key` 不需要重写路径）：Nginx `proxy_pass` 必须设置 **`proxy_set_header Host $host;`**（保持外部请求的原始 Host 头原样传给 MinIO，而不是改成 `$proxy_host` 即 `minio-1:9000`）！一旦 Host 被改成后端地址，签名又对不上了！同时注意如果 MinIO 前面挂了 HAProxy/SLB 做 TLS 终止，需要让 MinIO 知道外部协议是 https（或设置 `MINIO_SERVER_URL` 参数）。\n   - 若用子路径前缀（`location /minio-api/ { proxy_pass http://minio:9000/; }`）：由于预签名计算时路径包含 `/meinian-reports/...` 而 Nginx 剥掉了 `/minio-api` 前缀，路径不匹配同样会破坏签名。**最稳妥的架构就是独立子域名 + Path-Style + `proxy_set_header Host $host;`**，让 MinIO 看到的路径与 URL 路径 100% 一致。\n\n补充 `MINIO_BROWSER_REDIRECT_URL`：在 `x-minio-common` 里配了这个变量（189 行），它告诉 MinIO 当你用浏览器访问它的管理控制台时跳转到哪个地址。注意这个值必须与控制台对外访问 URL 一致（当前默认写 `https://localhost:9001` 而 9001 控制台实际暴露协议是 http，本地浏览器手输 `http://127.0.0.1:9001` 如果发生重定向跳转需注意——运维直接访问 `http://127.0.0.1:9001` 登录最稳妥）。",
   "practice": "- `docker-compose.yml:817-818`：\n  - `MEINIAN_MINIO_ENDPOINT: http://minio-1:9000`\n  - `MEINIAN_MINIO_PUBLIC_ENDPOINT: https://localhost:${MINIO_API_PORT:-9000}`\n  明确把内外地址分开配置，说明设计时已考虑到 SigV4 Host 签名问题。\n- 生产部署 checklist（`deploy/README.md` 中也特别提醒了 MinIO 预签名 Host 一致性）：\n  - 部署到正式域名时，把 `MEINIAN_MINIO_PUBLIC_ENDPOINT` 改为正式外部访问地址（如 `https://files.example.com`）；\n  - 确保 MinIO 9000 API 端口对外可达（或 Nginx 独立 server_name 反代并透传 `Host` 和客户端真实 IP）；\n  - 若改了外部域名记得重启 `app` 容器让配置生效。",
   "pitfalls": "- **临时用字符串 replace 域名**：`url.replace(\"http://minio-1:9000\", \"https://xxx\")` 是最典型的错误捷径，必炸 SignatureDoesNotMatch。还有改完 scheme 从 `http` 变 `https`（反向代理 TLS 卸载）：如果生成预签名时协议是 `http` 而浏览器通过重定向跳到 `https` 访问，部分严格校验的网关也会出问题，所以 Public Endpoint 直接写对完整 `https://` 前缀。\n- **MinIO 多节点负载均衡不共享签名问题**：MinIO 各节点共享同一套根密钥与后端池数据，签名在任何一台节点上验证都有效，因此 4 节点前面可以安全挂负载均衡。",
   "extension": "- **MinIO 证书域名 SAN 校验**：若外部客户端走 HTTPS 直连 MinIO 9000 端口而 MinIO 用的是自签证书，Java SDK 或浏览器会因不信任证书而失败（Java 报 `PKIX path building failed`）——要么给 MinIO 配置由受信 CA 签发的证书，要么 Nginx 做 TLS 卸载用正规证书对外提供 HTTPS。内网 Docker 里 `app` 访问 `http://minio-1:9000` 走纯 HTTP 不验证书，只有浏览器侧关心 HTTPS 证书。",
   "source": "docker-compose.yml:189, 817-818",
   "refs": [
    "minio-private-presigned",
    "nginx-https-hsts",
    "nginx-ratelimit-headers",
    "minio-why-s3"
   ]
  },
  {
   "id": "minio-versioning-iam",
   "domain": "minio",
   "title": "桶版本控制、软删除保护与 IAM Policy ARN 资源层级规则",
   "level": "进阶",
   "tags": [
    "版本控制",
    "IAM Policy",
    "ARN格式",
    "最小权限"
   ],
   "summary": "报告桶开启版本控制防止误覆盖不可追溯；MinIO IAM Policy 中 ListBucket 针对桶 ARN 而 GetObject 针对桶/* 对象 ARN，写错斜杠层级会导致权限静默不生效。",
   "principle": "**1. 版本控制（Object Versioning）**\n`mc version enable local/meinian-reports` 开启桶版本控制后：\n- 同一个对象 Key（如 `reports/AP8801.pdf`）如果再次被 `PutObject` 上传覆盖，MinIO **不会直接销毁旧文件**，而是把旧版本保留为一个历史版本，生成一个新的 `versionId` 指向新版本。读取时不带 `versionId` 默认读最新版本，带上 `X-Amz-Version-Id` 可下载历史任意版本。\n- 医疗报告的价值：如果一份体检报告因数据修正重新生成（比如科室医生更正了一个录入错误的指标后重新签发 PDF），开启版本控制可以保留旧版本审计追溯（满足医疗文书修改留痕合规要求）；如果应用代码出 Bug 误把 PDF 覆盖成空文件或误调用 `DeleteObject`（未永久删，只是打了一个删除标记 Delete Marker），管理员可以通过 `mc ls --versions` 找回上一版本恢复！\n- **权限配合**：本方案 IAM Policy 里专门加了 `\"s3:GetObjectVersion\"`（见 `policy-app-rw.json.template` 第 16 行），就是为了允许应用账号在需要时读取特定版本对象。同时注意：没有授予 `s3:DeleteObject` 权限！**应用账号只能上传和下载，不能删除报告 PDF**——即使应用被入侵，攻击者拿着应用凭证也删不掉历史体检报告（防勒索/防破坏的极佳实践），清理旧版本只能由后台管理账号或生命周期规则执行。\n- **成本提醒**：版本控制开启后旧版本会默默占用磁盘空间。若报告允许覆盖更新，建议配套配置非当前版本过期生命周期（`mc ilm rule add --noncurrent-expire-days 90` 自动清理 90 天前的历史版本），防止磁盘被旧版本悄悄吃满。\n\n**2. IAM Policy JSON 结构与 `Resource` ARN 粒度陷阱**\n`policy-app-rw.json.template` 把权限分成了两个 `Statement` 块，这不是啰嗦，而是 **AWS IAM 授权模型的硬性规定**：\n- **Bucket 级操作（Bucket-level Actions）**：如 `s3:ListBucket`（列出桶里的对象）、`s3:ListBucketMultipartUploads`（列出正在进行的碎片上传任务）、`s3:GetBucketLocation`——它们作用的对象是**桶本身**！所以 `Resource` 必须写桶的 ARN：\n  `\"arn:aws:s3:::meinian-reports\"`（**后面没有 `/*`**）。\n- **Object 级操作（Object-level Actions）**：如 `s3:GetObject`（读文件内容）、`s3:PutObject`（写文件）、`s3:DeleteObject`（删文件）、`s3:AbortMultipartUpload`——它们作用在桶里的**一个个具体文件**上！所以 `Resource` 必须写桶下面的对象 ARN：\n  `\"arn:aws:s3:::meinian-reports/*\"`（**末尾必须有 `/*`**，`*` 通配匹配任意对象 Key）。\n- **常见报错场景**：如果你把 `s3:GetObject` 放到只有桶 ARN（不带 `/*`）的 Statement 里，运行时下载文件会报 `AccessDenied`，而 `mc policy create` 解析 JSON 语法时**不会报错**（JSON 语法完全合法），导致你查了半天以为策略生效了其实权限压根没授到文件上！另外如果需要细粒度限制只能访问某个患者目录，ARN 可以精确到前缀：`arn:aws:s3:::meinian-reports/patients/${aws:username}/*`（支持策略变量做用户级隔离）。",
   "practice": "- `deploy/minio/policy-app-rw.json.template` 严格按上述两类 ARN 拆成两个 Statement，Bucket 权限含 `ListBucket` 等，Object 权限含 `GetObject/GetObjectVersion/PutObject` 及分片上传相关动作，**特意不含 DeleteObject**，权限最小化且保护报告安全。\n- `minio-init.sh:858-871` 把模板里的 `__REPORTS_BUCKET__` 替换后生成 `/tmp/policy.json`，执行幂等策略创建（`mc admin policy create` 失败则尝试 `mc admin policy update` 以支持后续策略升级覆盖——这里有个小版本兼容细节：不同 mc 版本 `policy create/update` 语法有演进，新版 `mc admin policy create` 已覆盖创建/更新语义，脚本双保险兜底），最后用 `mc admin policy attach local meinian-app-rw --user \"${APP_USER}\"` 把策略绑定到用户 `mnd-app` 上。",
   "pitfalls": "- 使用 MinIO Root 用户（`MINIO_ROOT_USER`）直连业务应用：Root 用户拥有整个 MinIO 所有桶的删除、策略修改、创建管理员用户等全权，一旦被泄露就是灾难。本方案业务应用只用 `minio_app_secret_key` 对应的普通 IAM 用户 `mnd-app`（Root 只在一次性 `minio-init` 初始化脚本里用，用完即退出）——权限隔离非常规范。\n- 误删桶时若开启了版本控制：普通删对象只是放删除标记，但管理员执行 `mc rb --force` 会连同所有历史版本永久物理删除，运维手册应明确禁止随意执行 `mc rb --force`。",
   "extension": "- **对象锁定（Object Lock / WORM，Write Once Read Many）**：比版本控制更硬核的防篡改合规手段！开启 Object Lock 后配合保留策略（Compliance Mode 合规模式，如保留 15 年不可缩短不可删除），**连 Root 管理员账号也无法在保留期内删除或覆盖该报告**——满足证券、医疗档案级不可篡改审计法规（SEC Rule 17a-4 类标准）。若医疗报告有强防篡改要求可启用 Object Lock。",
   "source": "deploy/minio/policy-app-rw.json.template, deploy/minio/minio-init.sh:850-871",
   "refs": [
    "minio-private-presigned",
    "security-defense-depth",
    "disaster-recovery-backup",
    "security-secret-lifecycle"
   ]
  },
  {
   "id": "minio-image-supply-chain",
   "domain": "minio",
   "title": "MinIO 镜像供应链风险、社区版 Console 变更与 `mc` 容器无 Shell 的多阶段构建解法",
   "level": "实战",
   "tags": [
    "镜像供应链",
    "quay.io",
    "ubi9-micro",
    "多阶段构建",
    "AGPLv3"
   ],
   "summary": "2025 年后 MinIO 社区版精简 Web 控制台且 minio/minio 从 Docker Hub 下架；官方 mc 基于 ubi9-micro 无 /bin/sh 且 ENTRYPOINT 为 mc，需自建多阶段镜像把静态二进制拷入 alpine 执行初始化脚本。",
   "principle": "本方案在 MinIO 这块没有选择大家最熟悉的 `minio/minio:latest`，而是用了两个反直觉的定制做法，背后全是近一两年真实发生的开源供应链变化：\n\n**1. 为什么固定使用 `quay.io/minio/minio:RELEASE.2025-04-22T22-12-26Z`？**\n两个现实原因：\n- **Web Console 大阉割**：MinIO 在 **2025 年 5 月（RELEASE.2025-05-24 起）** 对开源社区版 Web 管理控制台进行了大幅精简（Object Browser 查看等基础功能保留，但用户管理、策略管理、配置管理等大量管理功能入口被移除或仅保留企业版，官方意图推动付费 AIStor 订阅）。而 `RELEASE.2025-04-22T22-12-26Z` 是**还保留完整 Web 管理控制台的最后几个经典社区版本之一**。为了运维便利与教学完整性，锁定这个精确日期版本，坚决不用 `latest`（拉 latest 不仅可能丢功能，每次机器重启拉镜像还可能版本突变）。\n- **Docker Hub 下架事件**：MinIO 调整了镜像分发策略，`minio/minio` 与 `minio/mc` 官方仓库后来**从 Docker Hub 下架（隐藏）**导致 `docker pull minio/minio:...` 大量报 pull access denied / manifest unknown，而 **Red Hat Quay 镜像站 `quay.io/minio/minio`** 依然保留了这些历史版本标签。因此 `.env` 和 compose 默认都指向 `quay.io`（对国内网络访问性也比直连 Docker Hub 更可控，若公司内部有 Harbor 私服可提前 mirror 到自己的 Harbor）。\n\n**2. 为什么不能用官方 `minio/mc` 镜像直接跑 `sh minio-init.sh`？**\n熟悉容器脚本的人常习惯写一个 `minio/mc` 容器执行 `entrypoint: [\"/bin/sh\", \"/scripts/init.sh\"]`，结果一跑就报错：\n- 错误现象 1：`docker: Error response from daemon: failed to create task for container: exec: \"/bin/sh\": executable file not found in $PATH`。\n  原因：官方 `minio/mc` 镜像为了极致精简和安全，基础镜像用的是 **`registry.access.redhat.com/ubi9-micro`**（Red Hat Universal Base Image 极简微版），**这个基础镜像里根本没有 `/bin/sh` 或 `/bin/bash`**（甚至没有 shell 内置工具）！\n- 错误现象 2：就算想办法进去了，镜像默认 `ENTRYPOINT [\"mc\"]` 写死——如果你直接 `command: [\"sh\", \"init.sh\"]` 而不改 `entrypoint`，容器实际执行的是 `mc sh init.sh`，`mc` 客户端把它当成子命令报错 `mc: <ERROR> Invalid command usage`。\n\n**多阶段构建解法（本方案 `deploy/minio/Dockerfile`）**：\n既然官方镜像里有编译好的静态 `mc` 二进制文件（Go 语言编译的静态链接二进制，不依赖 glibc，拷到哪里都能跑！），我们只需要借它的二进制，套一个带 Shell 的壳：\n```dockerfile\nARG MC_IMAGE\nFROM ${MC_IMAGE} AS mc-bin          # 第一阶段：仅引用官方 mc 镜像，不运行它的 entrypoint\nFROM alpine:3.20                    # 第二阶段：以带 /bin/sh 的 alpine 作为运行底座\nCOPY --from=mc-bin /usr/bin/mc /usr/local/bin/mc   # 只把 mc 可执行文件拷过来\nCOPY --from=mc-bin /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/ca-certificates.crt # 连 HTTPS 根证书也拷过来（内网 HTTPS 调用必需）\n```\n同时记得写 `ENTRYPOINT [\"/bin/sh\"]` 或让 Compose 覆盖 `entrypoint: [\"/bin/sh\", \"/opt/minio/minio-init.sh\"]`（本方案 compose 第 733 行覆盖了 entrypoint），这样脚本就能正常调用 `mc mb`、`mc version enable`、`mc admin user add` 等命令了！\n（同样的思路还用于 ShardingSphere-Proxy：用 `alpine:3.20` 阶段下载校验过的 MySQL JDBC 驱动 jar，再拷入官方 Proxy 镜像的 `ext-lib`——见 `deploy/shardingsphere/Dockerfile`，这是企业级定制容器镜像的标准套路。）\n\n**3. 软件许可证合规（AGPLv3）风险提醒**\nMinIO 开源版自 2021 年起采用 **GNU Affero General Public License v3（AGPLv3）** 协议。AGPLv3 规定：如果你修改了 MinIO 源码并作为网络服务（SaaS）对外提供服务，修改后的源码也必须开源；即使只是内网企业自用（不分发二进制、不修改源码，只通过标准 S3 API 调用）一般不触发强制开源义务，但部分严格法务合规部门对 AGPL 组件有额外审批要求。企业商用若介意可采购 MinIO AIStor 商业许可或评估 Apache 2.0 协议的 SeaweedFS / Ceph RGW。",
   "practice": "- `docker-compose.yml:181`：`image: ${MINIO_IMAGE:-quay.io/minio/minio:RELEASE.2025-04-22T22-12-26Z}`。\n- `docker-compose.yml:726-734`：`minio-init` 使用自建镜像 `meinian/minio-init:1.0.0`（build context `./deploy/minio`，`args.MC_IMAGE` 默认 `quay.io/minio/mc:RELEASE.2025-07-21T05-28-08Z`——mc 客户端 2025 年 7 月版本与 2025-04 服务端 API 兼容），entrypoint 显式指定 `[\"/bin/sh\", \"/opt/minio/minio-init.sh\"]`。\n- `minio-init.sh` 环境隔离细节：显式设置 `export MC_CONFIG_DIR=/tmp/mc-config`（把 mc 的配置和证书信任文件放到 tmpfs 目录下，不把带密码的配置缓存写进容器层或持久卷），`mc alias set local http://minio-1:9000 \"${ROOT_USER}\" \"${ROOT_PASS}\"` 使用临时别名 `local` 操作。\n- 健康检查用 `curl -fsS http://localhost:9000/minio/health/live`（205 行）而不是 `mc ready local`（因为官方 mc 镜像的 `local` 别名可能没预配置，curl 健康检查端点是零依赖原生 HTTP 探活）。",
   "pitfalls": "- 随便改 `MINIO_IMAGE` 为不带 tag 的镜像名拉 latest：供应链不可控，哪天拉上来接口行为或目录格式不兼容。\n- 拷贝 `mc` 时漏拷 CA 证书：如果后续 `mc alias set` 用 `https://` 自签地址连接，报 `x509: certificate signed by unknown authority`（本方案内网用 `http://minio-1:9000` 所以没遇到证书问题，但若改成 HTTPS 需挂载 MinIO 的 CA 证书到 `MC_CONFIG_DIR/certs/CAs/`）。",
   "extension": "- **企业私服镜像代理（Harbor Pull-Through Cache）**：生产环境应提前把基础镜像（包括 `quay.io` 和 Docker Hub 镜像）同步到企业自己的 Harbor 仓库（Harbor 支持配置代理缓存代理项目拉取上游镜像），避免外网仓库封禁、下架、网络抽风导致线上重建容器拉不到镜像，同时实现镜像漏洞扫描准入控制。",
   "source": "deploy/minio/Dockerfile, docker-compose.yml:181, 726-734",
   "refs": [
    "ss-pool-failfast",
    "container-entrypoint",
    "security-defense-depth",
    "disaster-recovery-backup"
   ]
  },
  {
   "id": "l4-vs-l7-proxy",
   "domain": "gateway",
   "title": "L4 传输层代理（HAProxy TCP）与 L7 应用层代理（Nginx HTTP）的分工",
   "level": "基础",
   "tags": [
    "四层负载均衡",
    "七层负载均衡",
    "MySQL协议",
    "HTTP"
   ],
   "summary": "MySQL 客户端与 Proxy 之间跑的是私有 TCP 二进制协议，HAProxy 在 L4 转发 TCP 流即可做负载均衡；HTTP/HTTPS 请求需要看 URL 路径、Header、限流，必须由 L7 的 Nginx 处理。",
   "principle": "按 OSI 网络模型划分代理层级：\n- **L4 负载均衡（Transport Layer / 传输层）**：代理只关心 TCP/UDP 连接的 **IP 地址和端口号**。当客户端发起 TCP SYN 握手后，负载均衡器与后端某台服务器也建立一条 TCP 连接，然后把两组字节流（双向数据包）透明地转发搬运（类似一根电话接线总机）。它**看不懂也看不懂不关心里面传的是什么业务内容**。\n  - 优点：性能极高（无业务协议解析开销、直接在内核/零拷贝层面搬字节流）、延迟极低、对长连接（如 MySQL 持续几十分钟的连接）天然友好、不侵入 SSL 加密流量（透传加密数据包）。\n  - 缺点：不能根据请求内容做路由（例如不能按 URL 把 `/api` 分给服务 A、`/img` 分给服务 B）、不能做 HTTP Cookie 会话保持。\n- **L7 负载均衡（Application Layer / 应用层）**：代理自己**终止（Terminate）客户端的 TCP 连接和 HTTP 协议栈**，读懂 HTTP 报文里的方法（GET/POST）、URL、Header（Cookie、Authorization）、Body 内容，然后再**以客户端的身份重新向后端发起一条新的 TCP/HTTP 连接**把请求转发过去。\n  - 优点：可以按域名（`server_name`）和路径（`location /api/`、`location /ws/`）精细分流、做 SSL 证书卸载（HTTPS 解密后再内网 HTTP 转发）、HTTP 限流、添加安全响应头、gzip 压缩、静态文件缓存、重写 URL 等丰富功能。\n  - 缺点：需要完整处理应用层协议与状态机，CPU/内存开销比纯 L4 略高，且处理的是客户端连接断开后的新建后端连接。\n\n**为什么数据库代理层选 HAProxy L4，对外 Web 入口选 Nginx L7？**\n- Spring Boot 的 HikariCP 连接池与 ShardingSphere-Proxy 之间说的是 **MySQL 客户端/服务端协议**——握手握手包、认证包、COM_QUERY 包全是自定义二进制帧，根本不是 HTTP！Nginx 普通的 `http {}` 模块处理不了 MySQL 协议（要用 Nginx 的 `stream {}` 模块，而 `nginx:alpine` 默认是否带 stream 模块存在版本差异，没必要冒险）。HAProxy 在 `mode tcp` 下把 3307 端口的连接按轮询分发给 `sharding-proxy-1:3307` 和 `sharding-proxy-2:3307` 即可。\n- 外部患者 H5 页面、微信小程序 API 请求、医生 Web 管理端全都是 HTTPS 请求，需要 `/ws/` WebSocket 升级、SSL 证书配置、限流和路由——交给专业 HTTP 服务器 Nginx 处理最合适。\n\n**为什么架构里同时有两个负载均衡器而不合并？**\n流量链路是：\n`公网用户浏览器 ──HTTPS──> Nginx(:443, L7) ──HTTP──> Spring Boot app(:8080)`\n`Spring Boot app(HikariCP) ──MySQL TCP──> HAProxy(:3307, L4) ──TCP──> ShardingSphere-Proxy-1/2(:3307) ──> MySQL`\n入口域名 IP 收敛、证书统一、HTTP 安全归 **Nginx**；数据库连接入口双 Proxy 实例高可用归 **HAProxy**（这样任何一个 `sharding-proxy` 容器重启升级，HikariCP 连接的 `haproxy-proxy:3307` 入口不变，已断开的连接会自动重连到另一台存活的 Proxy 上，业务无感）。生产多机环境还能在 HAProxy 前面再加一层 Keepalived VIP 实现 HAProxy 本身不宕机。",
   "practice": "- `deploy/haproxy/haproxy.cfg`：`defaults` 块设 `mode tcp`，前端 `fe_ssproxy` 绑 `*:3307`，后端 `be_ssproxy` 轮询 `sharding-proxy-1` 和 `sharding-proxy-2`（注意 HAProxy 同时开放了一个 HTTP 端口 8404 用于 Prometheus 指标采集和健康状态返回——说明 HAProxy 本身支持 TCP 与 HTTP 混合模式，按 frontend 分别指定 `mode` 即可）。\n- `docker-compose.yml:521`：HAProxy 把 3307 映射到宿主机 `${BIND_IP:-127.0.0.1}:${PROXY_PORT:-3320}`（默认本机 3320，方便开发者在宿主机用 Navicat/DBeaver 连接 Proxy 执行 SQL 调试，而不暴露到公网）。\n- `deploy/nginx/conf.d/meinian.conf`：监听 80（301 跳 HTTPS）和 443 SSL（`location /` 反代 `app:8080`），完全不碰数据库端口。",
   "pitfalls": "- **用 Nginx HTTP upstream 去反代 MySQL 3306**：新手有时尝试写 `proxy_pass http://mysql:3306`，Nginx 会向 MySQL 发 `GET / HTTP/1.1`，MySQL 收到乱码握手包直接断开并在 error log 记录 `Aborted connection`——协议不匹配，L7 不能转非 HTTP 的二进制私有协议（除非是 Nginx `stream` 块）。",
   "extension": "- **云厂商 SLB（负载均衡）产品映射**：阿里云/腾讯云的 SLB（CLB）实例购买后让你选“TCP 监听”或“HTTPS 监听”——选 TCP 监听就是 L4（后端直接看到客户端真实源 IP，无需 X-Forwarded-For），选 HTTPS 监听就是 L7（SSL 在 SLB 卸载，后端收到 HTTP 需靠 `X-Forwarded-For` 获取真实 IP）。本方案 Nginx 里配置的 `X-Real-IP` 和 `X-Forwarded-For` 正是在为后端还原真实客户端 IP 做准备。",
   "source": "deploy/haproxy/haproxy.cfg, deploy/nginx/conf.d/meinian.conf",
   "refs": [
    "ss-proxy-vs-jdbc",
    "haproxy-health-balance",
    "nginx-https-hsts",
    "compose-networks"
   ]
  },
  {
   "id": "haproxy-health-balance",
   "domain": "gateway",
   "title": "HAProxy 健康检查阈值、`inter/fall/rise` 防抖动与长连接超时参数",
   "level": "进阶",
   "tags": [
    "HAProxy",
    "健康检查",
    "防抖动",
    "timeout"
   ],
   "summary": "`inter 3s fall 2 rise 2` 表示每 3 秒探测一次、连续失败 2 次摘除、连续成功 2 次恢复，防止一次网络毛刺导致后端来回上下线；TCP 探测存在“端口通但服务卡死”的盲区。",
   "principle": "读 `deploy/haproxy/haproxy.cfg` 里的核心配置块：\n\n```cfg\nbackend be_ssproxy\n    balance roundrobin\n    option tcp-check\n    default-server inter 3s fall 2 rise 2 on-marked-down check-inter 2s\n    server proxy1 sharding-proxy-1:3307 check weight 1\n    server proxy2 sharding-proxy-2:3307 check weight 1\n```\n\n**1. 均衡与重试机制**：\n- `balance roundrobin`：轮询把新建 TCP 连接依次分配给 proxy1 和 proxy2（连接级均衡，**不是请求级**——一旦某条 MySQL 长连接建立到了 proxy1，这条连接后续所有的 SQL 查询都固定发往 proxy1，直到这条 TCP 连接断开！这一点与 HTTP 短连接负载均衡很不一样：HTTP 每条请求都可能换后端，而 MySQL 事务连接在连接存续期间绑定同一个后端 Proxy）。\n  - *推论*：因为 `app` 的 HikariCP 池可能只建立了 10 条长连接，轮询分配后理论上 5 条连 proxy1、5 条连 proxy2。如果 proxy1 重启，这 5 条连接全部断开报错，HikariCP 会立刻补建 5 条新连接，HAProxy 把它们轮询到健康的 proxy2——**故障恢复只取决于 HikariCP 重建连接的速度（毫秒到秒级），不需要重启 `app`**。\n- `retries 3` 与 `option redispatch`（在 defaults 里）：当一次 TCP 连接尝试连接某台后端服务器失败（在连接尚未发出的 TCP SYN 阶段失败）时，HAProxy 会重试 3 次，并通过 `redispatch` **把请求重新分发（换一台后端服务器）**，而不是死磕坏掉那台。这能消除用户偶发碰到一台重启中 Proxy 导致连接拒绝的 502/连接错误。\n\n**2. 健康检查三参数 `inter / fall / rise`（防抖动核心）**：\n- `inter 3s`：正常状态下每 3 秒对后端 3307 端口发起一次 TCP 健康检查。\n- `fall 2`：连续 **2 次**检查失败才判定该服务器 DOWN（需 3~6 秒）——偶发一次丢包不会立刻把后端摘掉，避免路由池抖动。\n- `rise 2`：后端恢复后必须连续 **2 次**检查成功才重新标记为 UP 并接收流量——避免后端刚启动一半（JVM 还没完全初始化好）就被放回流量池打挂。\n- `on-marked-down check-inter 2s`：当服务器被标记为 DOWN 后，探测间隔缩短为 2 秒（快速感知故障恢复）。\n- 若应用想要更可靠的调度，还可加 `on-marked-up` 平滑加权（慢启动），防止冷启动连接池还没预热完成就瞬间涌入全量流量。\n\n**3. TCP 探活的局限性（与本方案 Proxy 探活相互印证）**：\n`option tcp-check` 默认只建立 TCP 连接（三次握手成功即算健康，随后 HAProxy 关闭检查连接）。\n- 如果 `sharding-proxy` 进程还活着、Netty 监听 socket 还在接受连接，但 Proxy 内部路由规则错乱或后端存储单元全部连不上——TCP 探测照样显示 UP，HAProxy 依然把数据库连接分发给它。\n- 高阶做法：HAProxy 支持 `option mysql-check user <用户>`——发送真正的 MySQL 握手/认证查询包检查 Proxy 是否真能完成数据库协议握手，语义级探活更准。本方案 `docker-compose.yml:243` 里 Proxy 自己的 Docker healthcheck 也是 `</dev/tcp/127.0.0.1/3307`（TCP 端口级），互补控制 Plane 的健康由 `ha-controller` 保障。\n\n**4. 超时参数与连接池匹配**：\n- `timeout connect 3s`：连后端 3 秒超时（内网正常 <1ms，3 秒已很宽容）。\n- `timeout queue 15s`：后端连接数打满时在队列中最多排队等待 15 秒。\n- `timeout client 3600s` / `timeout server 3600s`：**1 小时**无数据传输后关闭空闲连接——对数据库长连接非常关键！如果设为默认常见的 60 秒，HikariCP 空闲连接只要 1 分钟不用就被 HAProxy 悄悄掐断，下次业务来借连接就会拿到断掉的 socket 报错。本方案设 3600 秒远大于应用连接池的回收时间，且大于 Proxy 的 `proxy-frontend-connection-idle-timeout: 1800`（30 分钟），保证由 Proxy 主动先关连接，HAProxy 不做“半路杀手”。\n\n**5. 内建 Prometheus 指标暴露（零额外 Exporter）**：\nHAProxy 自带了 Prometheus Exporter 功能（`haproxy.cfg` 底部的 `fe_metrics` 前端）：\n```\nacl is_metrics path /metrics\nhttp-request use-service prometheus-exporter if is_metrics\nhttp-request return status 200 content-type text/plain string \"ok\n\" if { path /healthz }\n```\n访问 `http://haproxy-proxy:8404/metrics` 直接返回标准 Prometheus 格式指标（后端 UP/DOWN 状态、当前活跃连接数 `actconn`、连接队列、每秒新建会话速率等），无需再部署一个独立的 `haproxy_exporter` 容器，省钱省力又少维护一个组件！",
   "practice": "- `deploy/haproxy/haproxy.cfg` 全文配置简洁严谨；`stats socket /tmp/haproxy-admin.sock mode 660 level admin` 还暴露了 Unix 域套接字管理接口，运维可通过 `echo \"show servers state be_ssproxy\" | socat stdio /tmp/haproxy-admin.sock` 实时查看后端状态（高级运维技巧，不依赖端口暴露）。",
   "pitfalls": "- **TCP 探活导致大量半开连接**：频繁每 3 秒建立 TCP 再立刻关闭，后端 Proxy 日志里可能出现大量的连接打开即关闭记录（若开 debug 日志）。HAProxy 会用 option httpchk 或 keepalive 复用检查减少开销，生产对 MySQL 协议一般接受每 3 秒一次短 TCP 检查（对系统负载微乎其微）。\n- 健康检查 `inter` 过长（如默认 5s 且 fall 3）会导致故障发现延迟 15 秒以上，期间约一半新连接都连到挂掉的 Proxy 失败——本方案把 inter 缩到 3s、fall 设为 2，把最坏摘除时间压缩到约 5 秒左右。",
   "extension": "- **ProxySQL 对比**：如果只需要 Proxy 高可用负载均衡，ProxySQL 还内置了针对 MySQL 的精细 query rule 与镜像流量回放（traffic mirroring，把生产真实 SQL 影子流量发给新版本数据库做压测验证），HAProxy 胜在极致稳定、通用 TCP 负载与极低资源占用。",
   "source": "deploy/haproxy/haproxy.cfg",
   "refs": [
    "l4-vs-l7-proxy",
    "ss-pool-failfast",
    "prometheus-pull-model",
    "compose-depends-on"
   ]
  },
  {
   "id": "nginx-https-hsts",
   "domain": "gateway",
   "title": "TLS/HTTPS 配置、证书链、HTTP/2 新指令与 HTTP 强制跳转",
   "level": "基础",
   "tags": [
    "HTTPS",
    "TLS1.3",
    "http2 on",
    "自签证书"
   ],
   "summary": "80 端口保留健康检查外全部 301 跳转 HTTPS；443 使用 `http2 on`（Nginx 1.25.1+ 推荐新指令）、TLSv1.2/1.3 协议、安全响应头与会话缓存。",
   "principle": "**1. 为什么医疗系统必须全站 HTTPS（PRD 4.3）**\n体检报告包含姓名、年龄、身份证号、既往病史、化验异常指标——属于《个人信息保护法》和《数据安全法》定义的敏感个人信息。明文 HTTP 在 Wi-Fi 或链路上任何节点都能被直接抓包阅读甚至篡改，全站强制 TLS 加密是底线。TLS 同时提供：**机密性（对称加密数据）+ 完整性（MAC/AEAD 防篡改）+ 身份认证（X.509 证书证明你连的是真服务器而不是钓鱼中间人）**。\n\n**2. TLS 证书与握手要点（简化版）**\n- 对称加密（AES-256-GCM 等）速度快但双方要先有同一个密钥；非对称加密（RSA / ECDSA 公钥私钥）慢但方便交换密钥。TLS 握手用非对称加密安全地协商出一个随机会话对称密钥，之后大量数据传输全用高速对称加密。\n- **证书（`tls.crt`）与私钥（`tls.key`）配对**：证书是 CA（证书颁发机构）用 CA 私钥对“你的公钥 + 域名 + 有效期”签名的数字文件。浏览器内置了全球根 CA 列表，收到服务器证书后验证签名是否可信、域名是否匹配、是否过期。\n- 本方案开发环境用 `deploy/scripts/init-secrets.sh` 里的 `openssl req -x509 -newkey rsa:2048 ... -addext subjectAltName=...` 生成**自签名证书（Self-Signed Certificate）**：没有受信任 CA 签名，所以浏览器会提示“您的连接不是私密连接 / NET::ERR_CERT_AUTHORITY_INVALID”，测试时手动点击“继续前往”即可；生产环境只需把 `./secrets/certs/` 下的 `tls.crt` 和 `tls.key` 换成云厂商免费申请的 Let’s Encrypt / TrustAsia 正式证书（`tls.crt` 需包含服务器证书 + 中间证书完整链），**无需改 Nginx 配置，重启 Nginx 容器生效**（注意如果私钥文件名变了，目录里保持叫 `tls.key` 最省事）。\n- `tls.key` 权限保护：本方案挂载整个 `./secrets/certs:/etc/nginx/ssl:ro` 只读进容器，私钥不会被写入镜像或打印到日志。\n\n**3. 协议与加密套件配置精读**：\n```\nlisten 443 ssl;\nhttp2 on;\nssl_protocols TLSv1.2 TLSv1.3;\nssl_ciphers HIGH:!aNULL:!MD5;\nssl_prefer_server_ciphers off;\nssl_session_cache shared:SSL:10m;\nssl_session_timeout 10m;\n```\n- **`http2 on;`（Nginx 1.25.1+ 新语法）**：在 Nginx 1.25.1 之前，开启 HTTP/2 的写法是 `listen 443 ssl http2;`——但这种写法从 Nginx **1.25.1 起被官方废弃（deprecated）**，会在 error log 刷 `the \"listen ... http2\" directive is deprecated, use the \"http2\" directive instead` 警告。本方案镜像用 `nginx:1.27-alpine`（新版本），正确使用了独立的 `http2 on;` 指令！\n  - HTTP/2 优势：多路复用（在一个 TCP 连接上并发跑多个 HTTP 请求流而不互相阻塞队头，页面首屏体检套餐列表 + 图片并行加载快得多）、二进制分帧、头部压缩（HPACK）、支持 Server Push（现代用 Preload 替代）。\n- `ssl_protocols TLSv1.2 TLSv1.3;`：禁用老旧不安全的 SSLv2、SSLv3、TLSv1.0、TLSv1.1（TLS 1.0/1.1 已于 2021 年被各大浏览器和 RFC 8996 正式废弃）。TLS 1.3 握手只需 1-RTT（比 TLS 1.2 的 2-RTT 更快建立连接）且加密算法前向安全性更强。\n- `ssl_ciphers HIGH:!aNULL:!MD5;`：只允许高强度加密套件，显式排除无认证的 `aNULL` 和已知碰撞风险的 MD5 套件。`ssl_prefer_server_ciphers off` 在 TLS 1.3 下服务器端不再强制指定优先顺序（现代客户端均支持强套件，交由客户端偏好选择性能最佳的 AES-GCM 或 ChaCha20-Poly1305 移动端更省电）。\n- `ssl_session_cache shared:SSL:10m`：多个 Nginx worker 进程共享 10MB 的 SSL 会话缓存，开启会话复用减少重复 TLS 握手开销。\n- HTTP 80 端口的处理很讲究：不是把所有请求一刀切全跳 HTTPS，而是专门留了 `location = /healthz { return 200 \"ok\\n\"; }`（精确匹配 `/healthz`）供 Docker 容器内 healthcheck `wget -q -O /dev/null http://127.0.0.1/healthz` 走本机 HTTP 探活（避免自签证书导致 `wget` 报证书不信任而探活失败！），其余 `location /` 一律 `return 301 https://$host$request_uri;` 永久重定向到 HTTPS。",
   "practice": "- `deploy/nginx/conf.d/meinian.conf`（1-33 行）与 `deploy/nginx/nginx.conf`（`server_tokens off;` 隐藏 Nginx 具体版本号减少攻击者针对性匹配漏洞库）。\n- 安全响应头：\n  - `X-Content-Type-Options nosniff`：禁止浏览器擅自把 MIME 类型为纯文本的文件猜测当 HTML 执行（防 MIME Sniffing XSS）；\n  - `X-Frame-Options SAMEORIGIN`：防点击劫持（Clickjacking，防止恶意网站把你的体检登录页嵌在透明 iframe 里诱导用户点击）；\n  - `Referrer-Policy strict-origin-when-cross-origin`：跨域跳转时 Referer 只带源域名不带完整 URL 路径（防 URL 参数里的敏感 token/身份证号泄露给第三方统计站）。\n  - 进阶可补 `Strict-Transport-Security: max-age=31536000`（HSTS，强制浏览器后续访问不再尝试 HTTP）和 `Content-Security-Policy`（更严格防 XSS，但需按前端资源实际域名精细调试，配太死会导致小程序或内联脚本报错）。",
   "pitfalls": "- **改自签证书 SAN 列表**：用浏览器或小程序开发工具测试 IP 地址（如 `https://192.168.1.100`）时，即使点忽略证书警告，微信小程序在真机调试或非忽略模式下会校验证书 SAN（Subject Alternative Name）是否包含该 IP。本方案 `init-secrets.sh` 生成证书时带了 `subjectAltName=DNS:localhost,IP:127.0.0.1`（若服务器局域网 IP 变更需要重新生成证书加对应 SAN），测试阶段微信开发者工具勾选“不校验合法域名”最方便。",
   "extension": "- **证书自动化续期（ACME 协议）**：生产 HTTPS 公网服务推荐用 Caddy 或 Nginx + `acme.sh` / Certbot 自动申请并续期 Let's Encrypt 证书（90 天有效期，自动化脚本每 60 天自动续签并 reload Nginx），避免证书过期半夜被用户投诉打不开。",
   "source": "deploy/nginx/conf.d/meinian.conf:1-37, deploy/scripts/init-secrets.sh",
   "refs": [
    "nginx-ratelimit-headers",
    "nginx-dynamic-dns",
    "minio-sigv4-host-pitfall",
    "security-defense-depth"
   ]
  },
  {
   "id": "nginx-dynamic-dns",
   "domain": "gateway",
   "title": "Nginx 启动期 DNS 解析崩溃陷阱与 `resolver 127.0.0.11` + 变量 `proxy_pass` 解法",
   "level": "实战",
   "tags": [
    "Nginx",
    "resolver",
    "proxy_pass变量",
    "容器DNS"
   ],
   "summary": "Nginx 若在 upstream 块写死域名会在启动时一次性解析，解析失败直接启动失败；用 set 变量拼接 proxy_pass 并配置 resolver，可强制运行期动态解析，后端未启动也能先拉起网关。",
   "principle": "这是 Docker 环境下 Nginx 反向代理最让人崩溃的一个经典现象：\n- 现象：你写好 `proxy_pass http://app:8080;`，执行 `docker compose up -d` 启动 Nginx，结果 Nginx 容器**疯狂重启（Restarting）**，`docker logs nginx` 看到一行致命错误：\n  `nginx: [emerg] host not found in upstream \"app\" in /etc/nginx/conf.d/default.conf:xx`\n- 原因：**Nginx 在启动读取配置阶段（配置解析器阶段）就会解析 `upstream` 指令和字面量 `proxy_pass` 中域名的 IP 地址**。如果此刻 `app` 容器还没启动（本方案 `app` 在 `app` Profile 里，日常部署时**根本就没启动 `app`**！），Docker 内嵌 DNS（127.0.0.11）查不到 `app` 这个名字，Nginx 配置检查器认为域名非法/不可解析，直接抛出 `[emerg]` 严重错误**拒绝启动退出**！\n  - 这就导致一个荒谬的结果：**后端应用还没好，负责返回健康检查页和静态维护页的网关 Nginx 反而先罢工了**；或者运维想先启动网关看静态页面都做不到。\n  - 即使 `app` 已经存在所以 Nginx 勉强启动了，之后 `app` 容器重建 IP 地址从 `172.31.2.5` 变成了 `172.31.2.9`，如果 `proxy_pass` 写的是字面量 `http://app:8080`（没有动态变量），Nginx 会**永远把请求发给内存里缓存的旧 IP `172.31.2.5`**，导致 `502 Bad Gateway`（直到重启 Nginx 才恢复）！\n\n**根因原理与解法**：\nNginx 区分两种 `proxy_pass` 解析模式：\n1. **字面量（域名直接写在 proxy_pass 或 upstream 块里）**：配置加载（`nginx -t` / 启动）时同步解析并固化到 upstream 地址列表中。\n2. **含变量的 `proxy_pass`**：当 `proxy_pass` 的字符串里包含任何 **Nginx 变量（如 `$app_upstream`）** 时，Nginx 意识到目标地址是运行期动态的，无法在启动时静态确定，于是**改为在每次请求处理时（运行期）通过 `resolver` 指定的 DNS 服务器去解析变量里的域名**，并遵循 `resolver` 的 `valid` 缓存有效期！\n\n所以解法分两步缺一不可：\n1. 定义 DNS 解析器：\n   `resolver 127.0.0.11 ipv6=off valid=5s;`\n   - `127.0.0.11` 就是容器内嵌 DNS 的固定地址（前面网络域讲过）；\n   - `ipv6=off`：关掉 IPv6 AAAA 记录查询（很多纯 IPv4 容器网络没有配 IPv6 路由，如果同时查 AAAA 记录超时或失败，会导致解析变慢或偶发报错，关掉后只查 A 记录更稳更快）；\n   - `valid=5s`：DNS 解析结果**只缓存 5 秒**（默认会遵循 DNS 记录 TTL，Docker 内嵌 DNS 的 TTL 通常是 600 秒 = 10 分钟！如果不用 `valid` 覆盖 TTL，后端 `app` 容器重启换 IP 后，Nginx 还会拿着旧 IP 缓存 10 分钟！`valid=5s` 把故障切换感知时间压缩到 5 秒内，是关键细节！）。\n2. 用 `set` 把后端地址赋给变量，再用于 `proxy_pass`：\n   ```\n   set $app_upstream app:8080;\n   proxy_pass http://$app_upstream$request_uri;\n   ```\n   - 拼接 `$request_uri` 的原因：`proxy_pass` 一旦写成了带变量的形式且**末尾带有 URI 部分（或完整变量形式）**，Nginx 在拼接转发给后端的请求路径时有特殊规则。显式写 `$request_uri`（原始未经解码修改的请求路径，如 `/api/package/list?page=1`）能保证浏览器请求什么路径+查询参数，原封不动地转发给后端 Spring Boot，不会出现路径丢失或参数被吞掉的问题！\n\n**用本方案验证规则**：\n日常启动默认 profile（不带 `--profile app`），后端 `app` 容器根本不存在。如果没有 `resolver` + 变量 upstream 这套写法，`docker compose up -d` 里的 `nginx` 会因为解析不到 `app` 而启动失败，`depends_on` 或日常网关自检全部报错。而本方案 Nginx 在只有中间件启动时**依然 `healthy` 健康运行**（`http://127.0.0.1/healthz` 返回 200），访问其他路径暂时返回 502（提示后端未上线），等后续启用 `--profile app` 后端容器一起，`5` 秒内 Nginx 解析到 `app` 的 IP 自动恢复转发，全程不需要碰 Nginx 一下——这就是这套写法强大的工程价值。",
   "practice": "- `deploy/nginx/conf.d/meinian.conf:39-42`：\n  `resolver 127.0.0.11 ipv6=off valid=5s;`\n- 第 45-46 行与 60-61 行：\n  `set $app_upstream app:8080;` / `proxy_pass http://$app_upstream$request_uri;` 和 `set $ws_upstream app:8080;` / `proxy_pass http://$ws_upstream$request_uri;`\n- `docker-compose.yml:780`：Nginx healthcheck 用 `wget -q -O /dev/null http://127.0.0.1/healthz || exit 1`（80 端口精确匹配 `/healthz` 返回 200，不依赖后端 `app` 是否在线——所以即使后端没启动，Nginx 自身也是 `healthy`，不会阻塞或报 unhealthy）。",
   "pitfalls": "- **如果用 `upstream` 块（如 `upstream backend { server app:8080 resolve; }`）**：开源版 Nginx 的 `upstream` 不支持 `resolve` 参数（`resolve` 是 **Nginx Plus 商业版**独有功能！开源版在 upstream server 后加 `resolve` 会报错 `invalid parameter \"resolve\"`）。开源版在 Docker 里做动态 DNS 唯一标准姿势就是 `resolver` + 变量 `proxy_pass`。\n- **变量 `proxy_pass` 时丢失请求 Body 或 Content-Type**：通常是因为没有加 `proxy_set_header` 或写错了 `proxy_pass` 路径拼接。本方案显式配了 `proxy_http_version 1.1`、`proxy_set_header Connection \"\"`（启用后端 HTTP 1.1 keepalive 长连接复用，比默认 1.0 每次请求新建连接性能高得多）、`Host $host`、`X-Real-IP`、`X-Forwarded-For`、`X-Forwarded-Proto`，保持了完整的代理头链。",
   "extension": "- **`$request_uri` vs `$uri` 的区别（进阶必懂）**：\n  - `$request_uri`：原始完整请求 URI（包含 GET 参数如 `/api/list?a=1&b=%20` 原样未解码字符串）；\n  - `$uri`：经过 Nginx 内部 URL 解码、合并连续斜杠、`location` rewrite 规则处理之后的规范化路径（**不包含 query string `?` 后面的参数！**）。\n  如果你在 `location /` 里写 `proxy_pass http://$up$uri;`，你会发现**传给后端的 GET 参数全部消失了**（因为漏拼了 `$args`）！所以本方案统一用 `$request_uri` 或直接拼 `$uri?$args` 更安全，这也是容器 Nginx 最常见的“参数莫名丢失”事故根因。",
   "source": "deploy/nginx/conf.d/meinian.conf:38-56, docker-compose.yml:779-784",
   "refs": [
    "compose-dns-resolver",
    "compose-profiles",
    "nginx-https-hsts",
    "nginx-ratelimit-headers"
   ]
  },
  {
   "id": "nginx-websocket",
   "domain": "gateway",
   "title": "WebSocket 反向代理：`Upgrade` 头、`map` 映射与长连接超时",
   "level": "进阶",
   "tags": [
    "WebSocket",
    "Upgrade",
    "Connection Upgrade",
    "读卡器/IM"
   ],
   "summary": "WebSocket 通过 HTTP 101 协议升级建立全双工长连接，Nginx 需转发 Upgrade 与 Connection 头并调大空闲超时；`map` 确保普通 HTTP 请求不携带错误的 Upgrade 头。",
   "principle": "美年 TECH-DESIGN 中明确包含两个 WebSocket 场景（对应 `meinian.conf` 注释）：\n1. **`/ws/reader` 身份证读卡器通道**：体检中心前台部署身份证读卡器硬件，读卡器采集身份证信息通过长连接实时推送给体检登记 Web 页面（或者本地读卡器桥接服务推送刷卡事件给浏览器）；\n2. **`/ws/im` 医患/报告解读 IM 通道**：体检用户、医生或健康管理师在报告解读界面实时收发消息（结合腾讯云 IM 后端长连接推送）。\n\n**HTTP 协议如何升级成 WebSocket（101 Switching Protocols）**：\nWebSocket 并不是另起炉灶的新底层协议，它复用 TCP 端口（80/443，WSS 就是 TLS 加密的 WebSocket），它的握手起步于一个标准的 HTTP GET 请求，但带有特殊请求头：\n```\nGET /ws/im HTTP/1.1\nHost: example.com\nUpgrade: websocket\nConnection: Upgrade\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\nSec-WebSocket-Version: 13\n```\n服务端（Spring Boot WebSocket 端点）收到后返回：\n```\nHTTP/1.1 101 Switching Protocols\nUpgrade: websocket\nConnection: Upgrade\nSec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=\n```\n之后这条 TCP 连接就**不再是 HTTP 一问一答模式**，而变成全双工双向数据帧自由互推通道（服务端不用等用户先发请求就能主动推消息）。\n\n**Nginx 反向代理 WebSocket 的三个核心坑与解法**：\n1. **默认剥离或忽略 `Upgrade` 与 `Connection` 头**：Nginx 默认转发 HTTP 1.0 请求且不透传逐跳头（Hop-by-hop Headers，RFC 2616 规定 `Connection` 等属于逐跳头，默认代理不转发）——如果不显式指定 `proxy_http_version 1.1` 和转发 `Upgrade`/`Connection` 头，后端 Spring Boot 根本收不到升级请求，握手失败返回普通 HTTP 200 或 400！\n2. **`Connection` 头不能瞎写死成 `\"upgrade\"`，否则普通 HTTP 请求会出错**：\n   - 如果图省事在普通 `location /` 里写死 `proxy_set_header Connection \"upgrade\";`，那么所有普通 HTTP 请求都带上 `Connection: upgrade` 头，后端 Tomcat 会一脸懵（客户端想升级成 websocket 但没给合法 `Upgrade: websocket` 头或语义错乱），可能导致连接异常关闭或 HTTP 长连接复用失效！\n   - 正确做法是用 `map` 模块按请求里的 `$http_upgrade` 动态计算 `$connection_upgrade`：\n     ```\n     map $http_upgrade $connection_upgrade {\n         default upgrade;   # 只要客户端带了 Upgrade 头（如 websocket），Connection 就设为 upgrade\n         '' close;          # 若客户端没带 Upgrade 头（空字符串），Connection 设为 close\n     }\n     ```\n     然后在 `location /ws/` 里写 `proxy_set_header Connection $connection_upgrade;`——有升级头就升级，没有就是普通短连接，两个场景完美兼容。（注：本方案普通 `location /` 里写了 `proxy_set_header Connection \"\";` 清空 Connection 头以最大化后端 HTTP/1.1 Keep-Alive 复用，只有 `/ws/` 走 `map` 映射，分工极其干净！）\n3. **空闲超时（Idle Timeout）导致 WebSocket 隔一会儿就莫名断开**：\n   普通 HTTP 请求处理时间几秒就结束，但 WebSocket 连接可能 10 分钟没有人说话（比如体检前台 10 分钟没人刷身份证）。如果 Nginx 的 `proxy_read_timeout` 保持默认 **60 秒**，只要 60 秒内后端没有给 Nginx 发任何字节，**Nginx 就认为后端“读超时”主动切断 TCP 连接**——用户每 1 分钟掉线一次！\n   本方案在 `location /ws/` 设置 `proxy_read_timeout 3600s; proxy_send_timeout 3600s;`（1 小时）大幅放宽限制，同时后端应用配合 WebSocket 心跳包（Ping/Pong 帧或应用层心跳 JSON，每 30 秒发一次）保持链路活跃、及时发现死连接。需要注意 Nginx 对 WebSocket 的 Ping/Pong 控制帧是支持透传的。",
   "practice": "- `deploy/nginx/nginx.conf`：`map $http_upgrade $connection_upgrade { default upgrade; '' close; }`；`worker_connections 4096; worker_processes auto;`（单 worker 支持 4096 个并发连接，WebSocket 长连接极占文件描述符数量，`worker_rlimit_nofile 65535;` 同时调大了 worker 进程能打开的文件句柄上限——**Linux 下 WebSocket 长连接服务器经常因为文件描述符默认 1024 太小导致几千人同时在线就报 `too many open files` 拒绝连接**，把 `ulimit` 或 nginx `worker_rlimit_nofile` 调大是必备功课！）。\n- `deploy/nginx/conf.d/meinian.conf:58-70`：`location /ws/` 单独匹配 `/ws/` 前缀，开启 `proxy_http_version 1.1`、透传 `Upgrade` 与映射的 `Connection`、传 `Host` 和真实 IP，超时 3600s。",
   "pitfalls": "- **HTTPS 页面里写死 `ws://` 导致混合内容拦截**：如果页面通过 `https://` 打开，前端 JS 必须写 `wss://域名/ws/im`（不能写 `ws://` 明文连接，浏览器会报 Mixed Content 错误直接拦截！）。后端 Spring Boot 收到的请求协议经过 Nginx 转发是 http，因此 Spring Boot 如果根据 `X-Forwarded-Proto` 判断原请求是否为安全协议，需要配置 `SERVER_FORWARD_HEADERS_STRATEGY: framework`（Spring Boot 属性，告诉 Spring 信任并解析 `X-Forwarded-Proto` 等转发头）——本方案 `app` 没显式配这个，若后端生成重定向链接或 WebSocket 地址时自动按请求 scheme 生成 `http` 而非 `https`，生产建议加上 `SERVER_FORWARD_HEADERS_STRATEGY: framework` 确保转发头生效。",
   "extension": "- **Nginx 1.27 连接池优化**：当大量 WebSocket 或 Keep-Alive 连接上游时，可加 `upstream {}` 配合 `keepalive 32`（不过本方案用变量 upstream 没法配传统 upstream 块——变量 proxy_pass 每次请求动态解析后也可在 variables 层面处理，或者多实例应用场景用 Nginx Plus 或 Envoy）。",
   "source": "deploy/nginx/conf.d/meinian.conf:58-70, deploy/nginx/nginx.conf",
   "refs": [
    "nginx-ratelimit-headers",
    "nginx-dynamic-dns",
    "meinian-data-architecture"
   ]
  },
  {
   "id": "nginx-ratelimit-headers",
   "domain": "gateway",
   "title": "Nginx 限流（漏桶 `limit_req`）、限连（`limit_conn`）与真实 IP 透传链",
   "level": "进阶",
   "tags": [
    "漏桶算法",
    "limit_req",
    "防刷接口",
    "限流"
   ],
   "summary": "`limit_req_zone` 用漏桶算法以 rate=30r/s 平滑处理请求并允许 burst=60 突发队列，保护套餐/下单接口不被脚本刷爆；`limit_conn` 限制单 IP 并发连接数。",
   "principle": "体检预约平台开售后，可能面临恶意黄牛脚本抢购、爬虫疯狂爬取套餐价格、或者用户浏览器脚本死循环疯狂刷新接口。名额本身有 Redis Lua 原子扣减保底不超卖，但**应用服务器 CPU 和数据库连接不能被垃圾请求白白耗尽**——所以要在网关层先做流量削峰与限流（PRD 防护体系一环）。\n\n**1. 漏桶算法（Leaky Bucket）在 Nginx `limit_req` 中的实现**\nNginx 的 `limit_req` 模块官方称其算法为漏桶（Leaky Bucket），但行为非常像令牌桶的变体（支持匀速放行 + 突发排队）。看本方案配置：\n```\n# nginx.conf (http 块)\nlimit_req_zone $binary_remote_addr zone=mnd_api:10m rate=30r/s;\n\n# meinian.conf (location /)\nlimit_req zone=mnd_api burst=60 nodelay;\n```\n逐项拆解：\n- **`$binary_remote_addr`**：按客户端二进制格式的 IP 地址作为限流统计 Key（用二进制比 `$remote_addr` 字符串省内存，IPv4 只需 4 字节，IPv6 只需 16 字节——前提是 Nginx 看到的 `$remote_addr` 是真实客户端 IP 而不是上游 SLB 的 IP，下面第 4 点讲）。\n- **`zone=mnd_api:10m`**：在共享内存中开辟一块名为 `mnd_api`、大小 10MB 的存储区，所有 Nginx worker 进程共享这块内存共同计数（如果是单机多 worker，每个 worker 各自记一份会导致限流翻倍失效，共享内存 `zone` 保证多进程精确共享同一套计数器）。10MB 大约能存几十万个 IP 的限流状态，非常充裕。\n- **`rate=30r/s`**：平均漏出速率 = 每秒最多处理 30 个请求（即每 **33 毫秒**放行 1 个请求的平均速度）。\n- **`burst=60`**：**突发桶容量**（允许最多积攒 60 个来不及按速率处理的请求排队）。\n  - 举例：瞬间 1 秒内涌来 90 个请求（来自同一个 IP）——\n  - 没有 `burst` 时，超过 30 个的另外 60 个请求直接返回 **503 Service Temporarily Unavailable** 拒绝；\n  - 有 `burst=60` 时，前 30 个照常处理，多出来的 60 个请求**不是立即拒绝，而是放进队列延迟处理**（等后续每个 33ms 空位再慢慢放行），超过 90 个的第 91 个才返回 503。\n- **`nodelay`**（延迟拒绝/免延迟突发）：如果只用 `burst=60` 不加 `nodelay`，第 31 个请求要被 Nginx 延迟到 33ms 后才处理、第 60 个请求要排队等 1 秒才处理——用户会觉得“按钮点了转圈 2 秒才出结果”，体验很差！加上 `nodelay` 后：**在 `burst` 桶容量（60 个）范围内的突发请求立刻全部放行处理（不延迟排队），只是超出部分迅速按 30r/s 速率恢复配额**；一旦突发量超过 60+30 直接快速失败返回 503。这兼顾了正常用户短时间连点 3–5 下的顺滑体验，又能把恶意狂刷挡在门外！\n  - 另外可设置 `limit_req_status 429;`（放在 server/http 块）——把默认拒绝状态码从 `503` 改为语义更准确的 **`429 Too Many Requests`**（HTTP 429 是业界标准的限流响应码，前端可以据此专门提示“操作太频繁，请稍后再试”，而不是误报“服务器故障 503”！这是低成本提升体验的细节优化）。\n\n**2. 并发连接限制 `limit_conn`**\n```\n# nginx.conf\nlimit_conn_zone $binary_remote_addr zone=mnd_conn:10m;\n# meinian.conf\nlimit_conn mnd_conn 100;\n```\n`limit_conn mnd_conn 100` 限制**同一个客户端 IP 最多同时保持 100 个连接到本服务器**（注意限连是按整个 server 块计数，不是按单个 location 计数），防止单个客户端通过耗尽连接池（Slowloris 慢速 HTTP 攻击——发半个请求头一直不发完占着连接不放）拖垮 Nginx。100 个并发连接对正常用户（一个页面加载几十个资源）绰绰有余，且对 WebSocket 也能起到基础防单 IP 海量连接占用作用。\n\n**3. 其他配套保护参数**：\n- `client_max_body_size 20m;`：限制请求体最大 20MB，超过直接返回 `413 Request Entity Too Large`——防止有人往接口上传 2GB 的垃圾文件撑爆 Tomcat 内存。20MB 上限对普通 JSON 接口足够（PDF 文件走预签名直传 MinIO 不经过 Nginx 这条限制），若未来有个别报告上传走应用接口要按需单独 location 放大。\n- `client_header_timeout 15s; client_body_timeout 30s;`：限制客户端发送请求头/请求体的最大超时时间，防慢速攻击（Slowloris/Slow POST）占用 worker 连接。\n- `X-Real-IP` 与 `X-Forwarded-For`：\n  - `proxy_set_header X-Real-IP $remote_addr;`：把 Nginx 直接看到的对端 IP 传给后端；\n  - `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;`：把历史已有的 XFF 链条加上当前对端 IP 拼接传递（如果未来 Nginx 前面还有云 SLB，需要用 `set_real_ip_from <SLB网段>; real_ip_header X-Forwarded-For;` 让 Nginx 先还原真实用户 IP 再参与限流和透传，否则 Nginx 会把所有限流都记在 SLB 一个 IP 头上导致误伤全站所有用户——**SLB 后接 Nginx 忘配 `set_real_ip_from` 导致限流失效或全局限流的经典事故**）。",
   "practice": "- `deploy/nginx/nginx.conf:57-58, 62-65` 和 `deploy/nginx/conf.d/meinian.conf:42-44, 51-52` 完整落地。\n- Nginx 容器健康检查端口 80 的 `/healthz` 不在 443 `limit_req` 作用域内（`location = /healthz` 独立直接返回 200），所以健康检查探活永远不会因为限流误报 unhealthy。",
   "pitfalls": "- **限流按 IP 误伤公司/家庭 NAT 出口下的大量用户**：企业体检机构网点的医护电脑往往整个科室共用同一个公网出口 NAT IP，如果全站一刀切 30r/s + 60 突发，一个科室 20 个医生同时刷工作台可能触发 429！生产建议：\n  - 针对 `/api/package/*`（套餐公开列表浏览）和 `/api/order/*`（下单扣名额）分别设置不同的 `limit_req` zone 策略（下单接口严限如 5r/s，浏览列表宽限如 100r/s），比全站一个参数更精细合理。",
   "extension": "- **全局限流 vs 应用层分布式限流**：Nginx `limit_req` 是**单机本地**限流（多个 Nginx 实例时每个实例各自限 30r/s，总速率是 N×30）。如果需要全集群统一精确限流（比如整个平台每分钟只允许 1000 笔下单），可在应用网关层用 Redis + Lua 实现分布式令牌桶（Google Guava RateLimiter 单机 / Redisson RRateLimiter 分布式）。本方案用 Nginx 兜底防单机暴破配合 Redis Lua 保库存已非常扎实。",
   "source": "deploy/nginx/nginx.conf, deploy/nginx/conf.d/meinian.conf",
   "refs": [
    "redis-lua-quota",
    "nginx-https-hsts",
    "nginx-websocket",
    "nginx-dynamic-dns"
   ]
  },
  {
   "id": "observability-3pillars",
   "domain": "monitoring",
   "title": "可观测性三大支柱（Metrics、Logs、Traces）与传统监控的区别",
   "level": "基础",
   "tags": [
    "可观测性",
    "Metrics/Logs/Traces",
    "SLI/SLO",
    "OpenTelemetry"
   ],
   "summary": "监控回答“系统有没有坏”（已知问题告警），可观测性通过指标、日志、链路追踪三支柱帮助你回答“为什么坏了、哪里慢了”（定位未知问题）。",
   "principle": "传统运维监控（Monitoring）往往是被动的阈值报警：“CPU 超过 80% 报警”“主机 Ping 不通报警”。但现代分布式微服务系统（Nginx → Spring Boot → Proxy → MGR/Redis/Mongo/MinIO，外加微信支付与腾讯云 IM 外部调用）故障原因千变万化，不会提前把所有故障模式都写好阈值。Google SRE 提出了 **可观测性（Observability）**：通过外部输出数据推断系统内部运行状态的能力，依赖三根支柱：\n\n1. **Metrics（指标）——聚合数值时间序列，回答“整体趋势与异常幅度”**\n   - 特点：高度聚合、占用存储极小、查询极快、适合看大盘与做报警。例如：QPS（每秒请求数）、P99 延迟、MGR 健康读副本数 `mnd_ha_healthy_replicas`、磁盘使用率。\n   - 局限：只告诉你“某个指标不对”，不会告诉你“具体哪个订单、哪条 SQL 慢”（除非标签维度足够细，但标签值若用用户 ID 会造成基数爆炸 Cardinality Explosion 拖垮时序库——**严禁把用户 ID、手机号、订单号作为 Prometheus 指标 label**！）。\n\n2. **Logs（日志）——离散事件的结构化/半结构化文本记录，回答“具体发生了什么错误细节”**\n   - 特点：包含完整上下文（堆栈 Traceback、SQL 报错详情、订单号参数）。例如 Nginx access log、Spring Boot 异常栈、`ha-controller` 的 `MGR PRIMARY switched: mysql-a-m -> mysql-b-m` 切换日志。\n   - 局限：量太大！如果全量 debug 日志直接打满磁盘（本方案 json-file 50m×5 轮转与 `sql-show: false` 就是为了约束日志洪峰）。生产常用 **ELK（Elasticsearch + Logstash + Kibana）** 或更轻省资源的 **Loki + Grafana**（日志按标签索引而不全文索引内容，存对象存储成本极低）集中采集检索。\n\n3. **Traces（分布式链路追踪）——把一次请求穿过十几个服务/组件的完整调用路径串联起来，回答“一次慢请求慢在哪一跳”**\n   - 原理：请求入口生成一个全局唯一的 `TraceID`，每经过一个服务/内部模块生成一个 `Span`（记录父 SpanId、起止时间、服务名、操作名），通过 W3C Trace Context 标准请求头（`traceparent`）传递给下游服务（包括跨 HTTP、跨 gRPC、甚至通过 MDC 日志把 TraceId 打印进日志里）。\n   - 典型价值：用户投诉“我点预约支付按钮等了 5 秒”，查看链路追踪火焰图发现：总耗时 5000ms 中，Nginx 耗时 2ms，Spring Boot Controller 耗时 15ms，其中调用微信支付 JSAPI 下单接口竟然耗时 **4950ms**——立刻定位到瓶颈在外部微信接口或出口网络，而不是瞎猜自家 MySQL 慢了！\n   - 实现方案：Java Spring Boot 3 官方推荐 **Micrometer Tracing + OpenTelemetry Agent（javaagent 无侵入探针）**，导出到 **Jaeger / Zipkin / SkyWalking** 可视化展示（对国内 Java 开发者，SkyWalking 中文生态与插件丰富度极高）。",
   "practice": "本方案在 `monitoring` Profile 中重点夯实了 **Metrics + 基础 Logs**：\n- **Metrics 全覆盖**：Prometheus 抓取 `ha-controller`（数据库高可用视角）、`haproxy`（连接入口指标）、7 个 `mysqld-exp-*`（每个 MySQL 实例复制与状态）、`redis-exporter`、`node-exporter`（宿主机指标）、以及预留的 `app:8080/actuator/prometheus`（Spring Boot Micrometer 业务指标——**后端 Spring Boot 项目引入 `spring-boot-starter-actuator` 和 `micrometer-registry-prometheus` 依赖即可对接**，本方案 `prometheus.yml` 的 `meinian-app` job 已经把抓取地址预留好了！）。\n- **Logs 留存与排障入口**：全栈统一 json-file 50m×5 压缩轮转（防止磁盘撑爆），日常排障用 `docker compose logs --tail=200 -f ha-controller` 等命令实时跟踪；Grafana 11.2.0 可通过安装 Loki 插件或配置 Loki Datasource 将日志与指标关联（本方案 Grafana 暂未内置 Loki，作为扩展方向）。",
   "pitfalls": "- **“容器 Green（Up）就是健康”误区**：Docker 容器状态为 Up 只能说明主进程没退出。比如 Nginx 活着但后端 `app` 挂了，或者 MySQL 活着但 MGR 被踢出成了只读副本——监控必须深入到应用与协议语义层（如本方案的 `mnd_ha_primary_online` 和 `/actuator/health`）。",
   "extension": "- **SLI / SLO / Error Budget（服务水平指标 / 目标 / 错误预算）**：Google SRE 核心方法论。例如定义“体检预约下单 API 月度成功率 ≥ 99.9%”为 SLO（SLI 是成功请求占比），99.9% 意味着每月允许约 43 分钟的失败时间（错误预算 Error Budget）。当错误预算还没烧完时，允许团队快速迭代上线新功能；一旦 SLO 跌破消耗完预算，立刻冻结新功能发布全力稳稳定性——这是平衡“业务快速迭代”与“系统高可用”的科学管理机制。",
   "source": "deploy/observability/prometheus/prometheus.yml, docker-compose.yml:25-30, 859-890",
   "refs": [
    "prometheus-pull-model",
    "alertmanager-routing",
    "grafana-provisioning",
    "container-limits-security"
   ]
  },
  {
   "id": "prometheus-pull-model",
   "domain": "monitoring",
   "title": "Prometheus Pull 抓取模型、Exposition 文本格式与 Gauge/Counter 语义",
   "level": "基础",
   "tags": [
    "Prometheus",
    "Pull模型",
    "Gauge/Counter",
    "文本协议"
   ],
   "summary": "Prometheus 主动按周期 HTTP 拉取各目标 /metrics 端点，文本格式暴露带 TYPE 声明的指标；Gauge 记录瞬时状态值，Counter 单调递增用于 increase()/rate() 计算速率。",
   "principle": "**1. Pull（拉取）vs Push（推送）模型**\nPrometheus 采用 **拉模型（Pull）**：它自己有一个定时调度器（本方案 `global.scrape_interval: 15s`，每 15 秒抓一轮），主动向配置文件 `scrape_configs` 里列出的目标 URL（如 `http://ha-controller:9105/metrics`）发起 HTTP GET 请求，解析返回的指标文本存入本地时序数据库（TSDB）。\n- 拉模型的巨大优势：\n  a) **天然的健康探活**：Prometheus 每次去拉指标，顺便就验证了目标是否存活——自动生成内置指标 `up`（抓取成功 `up == 1`，抓取失败 `up == 0`）和 `scrape_duration_seconds`（抓取耗时）。所以 `MndTargetDown` 告警直接用 `up{job=~...} == 0` 就能发现目标失联，根本不用目标自己再汇报“我还活着”；\n  b) **易调试**：运维直接在浏览器打开 `http://目标:9105/metrics` 就能看到原始指标文本，所见即所得；\n  c) **集中控制负载**：抓取频率由 Prometheus 统一控制，不会因为 1000 个客户端突然同时向监控中心 Push 造成监控服务器被冲垮。\n- Push 模型（Pushgateway）适用场景：短生命周期的批处理任务（如备份脚本 Cron Job 跑完几秒就退出了，Prometheus 根本来不及 Pull 到它）可以把指标 Push 到 Pushgateway 中转。\n\n**2. Prometheus 文本暴露协议（Exposition Format）**\n看本方案 `ha_controller.py:457-475` 手工拼接返回的响应：\n```\n# HELP mnd_ha_up HA controller process up.\n# TYPE mnd_ha_up gauge\nmnd_ha_up 1\nmnd_ha_primary_online 1\nmnd_ha_healthy_replicas 3\nmnd_ha_primary_switches_total 1\nmnd_ha_last_success_timestamp_seconds 1793320000\n```\n- 响应头 `Content-Type: text/plain; version=0.0.4; charset=utf-8` 是标准 Prom 格式标识。\n- `# TYPE <metric_name> gauge|counter|histogram|summary` 声明指标类型：\n  - **Gauge（仪表盘）**：可大可小的瞬时状态值。如当前健康副本数 `3`（下一刻可能变成 `2`）、当前主库是否在线 `1/0`、内存使用量。查询时直接看数值，或用 `avg_over_time(...[5m])` 求平均。\n  - **Counter（计数器）**：**只增不减**（进程重启后归零重新开始）的累计值。如 `mnd_ha_primary_switches_total`（累计切主次数，从 0 涨到 1 就停在那，不可能自己减少）。Counter 原始值（例如累计切主了 2 次）本身不直观，必须用函数计算单位时间增量：\n    - `rate(counter[5m])`：每秒平均增长多少（适合 QPS）；\n    - `increase(counter[10m])`：过去 10 分钟总共增长了多少！本方案切主告警用的就是 `increase(mnd_ha_primary_switches_total[10m]) > 0`（过去 10 分钟切主次数增量 > 0 说明发生过切换）。Prometheus 的 `increase()`/`rate()` **能智能处理 Counter 因进程重启归零（Counter Reset）的情况**，不会算出负数暴跌。\n- 时间戳指标技巧：`mnd_ha_last_success_timestamp_seconds` 记录的是**最近一次成功巡检的 Unix 秒时间戳**（用 Gauge 存时间戳），配合 PromQL `time() - 指标值`（`time()` 返回 Prometheus 当前服务器时间戳）就能算出“距今多少秒没成功巡检了”——这是自研监控探针防“自身假死”非常通用的模式。\n\n**3. 存储保留与生命周期控制（防监控把磁盘吃满）**\n`docker-compose.yml:874-876` 给 Prometheus 传了启动参数：\n- `--storage.tsdb.retention.time=15d`：指标数据最多保留 15 天，超期自动删除块；\n- `--storage.tsdb.retention.size=8GB`：TSDB 数据体积达到 8GB 上限时也提前清理最老数据（**双保险**，防某一天指标量突增在 15 天之内先把磁盘撑爆）；\n- `--web.enable-lifecycle`：开启 HTTP 生命周期管理 API——改完配置文件后不用重启 Prometheus 容器，执行 `curl -X POST http://localhost:9090/-/reload` 即可热加载配置与告警规则（零中断重载）。",
   "practice": "- `deploy/observability/prometheus/prometheus.yml` 定义了 7 个 job：prometheus 自监控、ha-controller、haproxy、node、redis、mysqld（7 个 exporter 目标）、meinian-app（`/actuator/prometheus`）。\n- `ha-controller` 自研指标 HTTP 服务用 Python 标准库 `ThreadingHTTPServer((\"0.0.0.0\", 9105), MetricsHandler)` 实现，并用 `METRICS_LOCK = threading.Lock()` 保证多线程并发写指标与 HTTP 线程读指标时数据线程安全（不会读到一半更新的不一致字典），不依赖第三方 Web 框架零额外资源占用。",
   "pitfalls": "- 手写 `/metrics` 响应时 **Gauge 指标没声明 TYPE 或 TYPE 写错为 counter**：Prometheus 抓取不会直接报错但后续按 Counter 算 rate 会产生奇怪结果，规范声明 `gauge` 最稳。\n- 自研服务指标未带 `Content-Length` 或 Content-Type 非 text/plain：Prometheus 抓取校验可能报 `unexpected content type` 解析失败，本方案显式设置了 `Content-Type` 和 `Content-Length`（471-473 行）完全合规。",
   "extension": "- **OpenMetrics 与远程存储（Remote Write）**：Prometheus 官方推动的下一代指标标准叫 OpenMetrics（强制规范化 Counter 后缀 `_total` 与 `# EOF` 结束符）。当数据量超过单机 Prometheus 容量（一般单机可支撑百万级活跃序列），生产采用 `remote_write` 将数据远程写入 **VictoriaMetrics（推荐，性能极高兼容 PromQL）** 或 Thanos/Mimir 做长期海量存储与高可用查询。",
   "source": "deploy/tools/ha_controller.py:449-477, deploy/observability/prometheus/prometheus.yml",
   "refs": [
    "alertmanager-routing",
    "grafana-provisioning",
    "mysqld-exporter",
    "observability-3pillars"
   ]
  },
  {
   "id": "mysqld-exporter",
   "domain": "monitoring",
   "title": "mysqld-exporter 直连后端实例、监控账号限连与启动 flag 兼容避坑",
   "level": "实战",
   "tags": [
    "mysqld-exporter",
    "监控隔离",
    "密码不落盘",
    "flag兼容"
   ],
   "summary": "每个 MySQL 实例配一个独立 mysqld-exporter 直连其 3306，而不是连 ShardingSphere-Proxy——否则所有监控都看到的是代理层汇总而非各物理机复制状态；凭据写入 tmpfs 0600。",
   "principle": "**1. 为什么不能只监控 ShardingSphere-Proxy？**\n本方案编排里部署了 **7 个独立的 `mysqld-exp-*` 容器**，每个通过环境变量 `TARGET_MYSQL: mysql-a-m` 指向一个真实的 MySQL 后端容器。\n- 如果图省事把 exporter 的地址指向 HAProxy 或 ShardingSphere-Proxy，那么 exporter 执行的 `SHOW GLOBAL STATUS` 会被 Proxy 路由到某一个随机的后端库上——**你根本不知道监控到的是哪台 MySQL，更看不到 `performance_schema.replication_group_members` 每个成员真实的角色和复制线程状态**！\n- 所以采集 MySQL 内核与复制指标**必须一对一实例直连后端**。Proxy 自己的池子与 SQL 指标由 Proxy 自己的监控端点（或 DistSQL 查询结果）负责，两类监控分工清晰。\n\n**2. Exporter 自身权限与容器内凭据安全**\n`docker-compose.yml:254-279` 的 `x-mysqld-exporter` 锚点写法很讲究：\n```\nentrypoint: [\"/bin/sh\", \"-c\"]\ncommand:\n  - |\n    u=\"$${MYSQL_EXPORTER_USER:-mnd_exporter}\"\n    p=\"$$(cat /run/secrets/mysql_exporter_password)\"\n    printf '[client]\\nuser=%s\\npassword=%s\\n' \"$$u\" \"$$p\" > /tmp/exporter.cnf\n    chmod 600 /tmp/exporter.cnf\n    exec /bin/mysqld_exporter --config.my-cnf=/tmp/exporter.cnf --mysqld.address=\"$${TARGET_MYSQL}:3306\"\n```\n- 官方镜像 `prom/mysqld-exporter:v0.15.1` 默认 Entrypoint 就是 `/bin/mysqld_exporter`，通过 `--config.my-cnf` 指定一个标准 MySQL 客户端配置文件（`.my.cnf`）读取 `user` 和 `password`（避免把 `--password` 直接写在命令行参数里被 `ps` 或 `docker inspect` 看到！）。\n- 但官方镜像**没有内置 `cat` 读取 secret 再自动写 cnf 的功能**，所以用 `/bin/sh -c` wrapper 在容器启动那一刻从 `/run/secrets` 读取密码，写进 **`/tmp`（tmpfs 内存盘）** 下的 `exporter.cnf` 并 `chmod 600`（权限收紧 600，非 root 不可读——虽然 exporter 镜像默认 root 或 nobody 跑，收紧权限总是好习惯），最后 `exec` 主二进制保证 PID 1 信号正常。\n- **数据库端最小权限与限连保护**（`mgr_bootstrap.py:299-301` 建 `mnd_exporter` 账号）：\n  - 权限只给 `PROCESS`（查看线程状态与 InnoDB 引擎状态变量）、`REPLICATION CLIENT`（执行 `SHOW REPLICA STATUS` 等复制状态查询）、`SELECT`（允许查 `performance_schema` 表采集详细指标）——**不给 `INSERT/UPDATE/DELETE` 权限**，监控账号泄露也无法篡改业务数据！\n  - 关键细节 `WITH MAX_USER_CONNECTIONS 3`：限制这个监控账号**最多只能同时建立 3 个连接**！防止 exporter 配置不当（或 Prometheus 抓取间隔过短叠加采集超时）建立几百个并发连接把 MySQL 的连接数配额（`max_connections=300`）挤爆导致业务连接不上（经典“监控把数据库查挂了”事故）。\n\n**3. 第三方 Exporter Flag 版本兼容风险（实战经验）**\n不同版本的 `mysqld-exporter` 支持的 `--collect.*` 采集器开关 flag 经常变动！例如某些新参数名或官方改名后，老版本 `v0.15.1` 不认识会直接报 `unknown long flag` **启动即退出崩溃**。\n因此本方案在 `x-mysqld-exporter` 中**只传最核心、全版本通用的两个 flag**：`--config.my-cnf` 和 `--mysqld.address`，不使用任何花里胡哨的 `--collect.perf_schema.xxx` 自定义 flag——v0.15.1 默认开启的核心采集器已包含 `global_status`、`global_variables`、`innodb_engine`、`replica_status` 等常用指标，稳定压倒一切（这也是交付前专门修正过的一个潜在启动雷点）。",
   "practice": "- 7 个 exporter 实例：`mysqld-exp-a-m`、`b-m`、`quorum`、`a-s1`、`a-s2`、`b-s1`、`b-s2`（997-1037 行）均带 `profiles: [\"monitoring\"]`，只有开启 monitoring 时才拉起，日常纯跑数据高可用集群不占这些监控资源。\n- 网络连通性：每个 exporter 挂载在 `data-net`（273 行），与 7 个 MySQL 同在数据网内可直接解析 `TARGET_MYSQL` 服务名；同时 exporter 自身位于 `prometheus.yml` 的 `mysqld` job 列表里（targets 写 `mysqld-exp-a-m:9104` 等）——注意这里 Prometheus 抓的是 **exporter 的 9104 端口**，不是 MySQL 的 3306 端口！是“Prometheus → Exporter(:9104) → MySQL(:3306)”的间接采集链路。",
   "pitfalls": "- `prometheus.yml` 里 `mysqld` job 的 target 写成 MySQL 的 `3306` 端口是最常见的配置错误——MySQL 3306 根本不会返回 Prometheus 文本格式，必须写 exporter 监听端口（默认 9104）。\n- 从外部 `SHOW REPLICA STATUS` 拿指标时注意：如果某个异步副本尚未配置复制源，相关复制延迟指标 `mysql_slave_status_seconds_behind_master` 可能不存在（没有 label 实例的序列），告警 PromQL 若写 `== -1` 期望判异常会漏报（应当同时配 `up` 和 `mnd_ha_healthy_replicas` 这类控制面指标兜底）。",
   "extension": "- **MGR 专属指标采集**：mysqld-exporter v0.15.x 支持采集 `performance_schema.replication_group_members` 相关自定义指标（需配置文件或参数开启对应 collect），生产更通用的 MGR 深度监控会用 **Percona Monitoring and Management (PMM)** 或自定义查询采集器（`--collect.perf_schema` + custom queries `.cnf`）监控 `group_replication_transactions_in_queue`（认证队列积压数，判断 MGR 流控压力的核心指标）。",
   "source": "docker-compose.yml:254-280, 997-1037, deploy/tools/mgr_bootstrap.py:299-301",
   "refs": [
    "compose-depends-on",
    "prometheus-pull-model",
    "docker-secrets",
    "security-defense-depth"
   ]
  },
  {
   "id": "node-exporter-cgroup",
   "domain": "monitoring",
   "title": "node-exporter 宿主机挂载采集机制与磁盘告警漏报案例精读（真实排障）",
   "level": "实战",
   "tags": [
    "node-exporter",
    "rootfs挂载",
    "PromQL排障",
    "代码精读发现"
   ],
   "summary": "容器内 node-exporter 通过挂载宿主机 /proc /sys / 并指定 --path.rootfs=/rootfs 采集宿主机指标，但这会让宿主机根分区在指标里的 mountpoint 变成 /rootfs，导致过滤 mountpoint='/' 的磁盘告警抓不到宿主根盘！",
   "principle": "**1. node-exporter 为什么需要挂载宿主机目录和 `pid: host`**\nPrometheus 官方 `node-exporter` 采集的是“**机器（宿主机 Linux 内核）**”的指标（CPU 负载 load average、内存 free/total、文件系统磁盘用量、网络流量、文件句柄）。但如果直接在容器里裸跑 node-exporter，它默认读的是**容器自己命名空间里的** `/proc`、`/sys` 和根目录——读到的 `/` 只是 Docker 容器的 overlay 虚拟层文件系统大小，根本不是宿主机真实硬盘！\n\n为了让它采集**真实宿主机**，必须做三件事（`docker-compose.yml:958-966`）：\n```\npid: host                            # 共享宿主机 PID 命名空间（这样能看到宿主机所有进程及正确的进程上下文）\ncommand:\n  - --path.procfs=/host/proc         # 告诉 exporter 去 /host/proc 读 procfs（默认 /proc）\n  - --path.sysfs=/host/sys           # 去 /host/sys 读 sysfs\n  - --path.rootfs=/rootfs            # 遍历文件系统挂载表时以 /rootfs 为根前缀！\nvolumes:\n  - /proc:/host/proc:ro              # 宿主机 /proc 只读挂载进来\n  - /sys:/host/sys:ro                # 宿主机 /sys 只读挂载\n  - /:/rootfs:ro                     # 宿主机整个根目录 '/' 只读挂载到容器的 /rootfs\n```\n注意 `/` 挂载到 `/rootfs` 后，宿主机各个磁盘的挂载点在容器里的视图就变成了 **`/rootfs`（宿主机根分区）、`/rootfs/boot`、`/rootfs/data`（若有独立数据盘）**——而不是 `/`（`/` 是容器自己的 overlayfs）！\n\n**2. 代码精读真实发现：本方案磁盘告警规则在这里漏配了！（超级有教学价值的实战案例）**\n现在我们来看本方案 `deploy/observability/prometheus/rules/meinian-alerts.yml` 第 1170-1171 行（以及 1178-1179 行）写的磁盘告警 PromQL：\n```promql\nexpr: (1 - node_filesystem_avail_bytes{mountpoint=\"/\",fstype!~\"tmpfs|overlay\"} / node_filesystem_size_bytes{mountpoint=\"/\",fstype!~\"tmpfs|overlay\"}) > 0.8\n```\n发现问题了吗？\n- 条件 1：`mountpoint=\"/\"` —— 想要找根分区挂载点；\n- 条件 2：`fstype!~\"tmpfs|overlay\"` —— 排除了 overlay 文件系统（容器根目录恰恰是 `overlay` 类型，所以如果只想抓 overlay 大小其实本来 `fstype!~overlay` 就把它排除了）。\n- 由于我们上面分析过，宿主机真实根分区挂载进容器后的 `mountpoint` 标签值是 **`\"/rootfs\"`**，而不是 `\"/\"`！\n- 结果：当宿主机 `/` 分区磁盘真的快写满时，这条规则因为匹配不到 `mountpoint=\"/\" and fstype!=\"overlay\"` 的序列，**PromQL 表达式计算结果为空向量（empty vector）→ 告警永远不触发**！但容器自己的 overlay 层挂载在宿主机根分区下，一旦宿主机磁盘 100% 满，MySQL 写 binlog 报错、容器日志写不进去，全站瘫痪，监控却一片绿色——这就是**“配置看起来都对，但灾难发生时监控哑火”的典型静默失效（Silent Failure）案例**！\n\n**修正方法**：把告警表达式里的 mountpoint 标签过滤改为匹配宿主机真实挂载点，例如：\n```promql\n(1 - node_filesystem_avail_bytes{mountpoint=\"/rootfs\"} / node_filesystem_size_bytes{mountpoint=\"/rootfs\"}) > 0.8\n```\n或者兼容原生 Linux 部署与容器化 rootfs 写法（且过滤掉无关 bind 挂载小目录）：\n```promql\n(1 - node_filesystem_avail_bytes{mountpoint=~\"/|/rootfs\", fstype!~\"tmpfs|overlay|squashfs\"} / node_filesystem_size_bytes{mountpoint=~\"/|/rootfs\", fstype!~\"tmpfs|overlay|squashfs\"}) > 0.8\n```\n更进一步的预测型告警（比阈值告警更高级）：用 `predict_linear(node_filesystem_avail_bytes{mountpoint=\"/rootfs\"}[6h], 4*3600) < 0` ——根据过去 6 小时的磁盘消耗线性回归趋势预测，提前告警“照这个速度 4 小时后磁盘将被写满”，给运维留出充足白天工作时间处理，而不是半夜 90% 才报警！（`predict_linear` 是 PromQL 内置线性预测函数，非常适合磁盘增长和证书过期时间预测）。",
   "practice": "- `node-exporter` 配置：`docker-compose.yml:953-975`；`prometheus.yml` 里 `node` job 指向 `node-exporter:9100`。\n- 除磁盘外的宿主机核心指标补充建议（运维大盘常用 PromQL）：\n  - CPU 使用率：`100 - (avg by (instance) (rate(node_cpu_seconds_total{mode=\"idle\"}[5m])) * 100)`；\n  - 内存使用率：`(1 - node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes) * 100`；\n  - 系统负载：`node_load1` / `node_load5`（注意容器 CPU 核数 limit 与宿主机物理核数的关系——load 是排队进程数，如果宿主机有 64 核而 MySQL limit 2 核，load 要结合 cgroup 限流指标看）。",
   "pitfalls": "- **容器 cgroup 资源告警缺失**：node-exporter 看的是宿主机整体内存/CPU，而单个容器（如 Redis 768M limit）在宿主机内存还剩 50% 时就可能因为自身 cgroup 内存超限被 OOM Kill！node-exporter **看不到单个容器 cgroup 限额**——要监控容器粒度的内存超限和 OOM Kill 次数，需引入 **cAdvisor（`gcr.io/cadvisor/cadvisor`）** 抓取容器 cgroup 指标，或用 Docker Engine Metrics。",
   "extension": "- **安全注意点**：node-exporter 挂载宿主机根目录 `/` 虽然 `:ro` 只读，但能让访问 node-exporter 的人读到宿主机目录结构信息——所以 node-exporter 端口 9100 **绝不要直接映射公网**（本方案 node-exporter 连宿主机端口都没映射，只在 `data-net` 内网由 Prometheus 抓取，安全性很好）。",
   "source": "docker-compose.yml:953-975, deploy/observability/prometheus/rules/meinian-alerts.yml:1170-1184",
   "refs": [
    "prometheus-pull-model",
    "alertmanager-routing",
    "container-limits-security",
    "ha-signature-idempotent"
   ]
  },
  {
   "id": "alertmanager-routing",
   "domain": "monitoring",
   "title": "Prometheus 告警触发生命周期、`for` 防毛刺与 Alertmanager 分组/抑制/路由",
   "level": "进阶",
   "tags": [
    "Alertmanager",
    "告警收敛",
    "for持续时间",
    "Webhook"
   ],
   "summary": "Prometheus 表达式为真进入 Pending（待触发）状态，持续满 `for` 时长才进入 Firing 并发给 Alertmanager；Alertmanager 负责分组去重、抑制风暴和路由到 Webhook 通知。",
   "principle": "告警系统最大的敌人不是“漏报”，而是 **“告警轰炸（Alert Fatigue，告警疲劳）”**——运维半夜收到 200 条告警，前 190 条都是同一个根因引发的连锁反应，真正关键的根因告警被淹没在中间根本看不到。一套成熟告警链路分两段工作：\n\n**第一段：Prometheus Server 侧（规则评估）**\nPrometheus 每隔 `evaluation_interval`（本方案 15 秒）对所有告警规则 `expr` 执行一次计算。每条规则的状态机有三种：\n1. **Inactive（正常）**：表达式结果为空或条件不成立。\n2. **Pending（待触发）**：表达式条件**刚刚成立**！如果写了 `for: 1m`，规则不会立刻告警，而是进入 Pending 状态开始计时——**在接下来 1 分钟内每一次评估都必须持续成立**，若中途恢复为 False 则打回 Inactive（这就是 `for` 的防抖意义：网络闪断 5 秒不会吵醒运维）。\n3. **Firing（触发中）**：Pending 计时满 `for` 时长后正式转为 Firing，Prometheus 把告警样本（包含 `labels` 和 `annotations`）通过 HTTP 推送给配置的 Alertmanager（`alerting.alertmanagers` 中配置的 `alertmanager:9093`）。\n\n分析本方案几条规则的设计智慧（`meinian-alerts.yml`）：\n- `MndMgrPrimaryUnavailable`：`expr: mnd_ha_primary_online == 0, for: 1m, severity: critical` —— MGR 选举通常 5–15 秒完成，若设 `for: 0s` 每次正常切主都会误报一次“主库不可用”惊动大家；持续 1 分钟无主可写才报严重故障，精准过滤短暂切换抖动！\n- `MndMgrPrimarySwitched`：`expr: increase(mnd_ha_primary_switches_total[10m]) > 0, for: 0m, severity: warning` —— 切主一旦发生就立即报 warning 级提醒（不要求持续 1m，因为切主次数增量一旦发生后 10 分钟内窗口内一直都是 >0，会持续触发直到窗口滑过，Alertmanager 会合并重复发送）。\n- `MndHaControllerStale`：`expr: time() - mnd_ha_last_success_timestamp_seconds > 45, for: 2m, severity: critical` —— 前面提过的“看门狗（Watchdog）告警”：监控者本身也可能死机或死循环卡死，控制器若 45 秒没完成一轮正常巡检（正常每 3 秒一次），说明高可用自动路由机制已经失效，升级严重告警。\n\n**第二段：Alertmanager 侧（通知分发与收敛）**\nAlertmanager 收到 Firing 告警后执行四大功能：\n1. **分组（Grouping，`group_by`）**：例如按 `alertname` 或 `cluster` 把 10 分钟内同一组告警合并成**一条消息**发给运维（如把 7 个 MySQL 节点失联合并成一条“7 个数据库目标失联”的消息，而不是发 7 条微信轰炸）。\n2. **抑制（Inhibition，`inhibit_rules`）**：规定“当严重告警 X 正在 Firing 时，自动屏蔽相关低级告警 Y”。最经典例子：当宿主机宕机触发 `NodeDown`（critical）时，自动抑制这台机器上所有 MySQL/Redis 容器上报的“数据库连接失败/采集目标失联”告警——**只发一条根因通知，屏蔽一堆衍生次生噪音**！\n3. **静默（Silencing）**：计划内维护（如今晚 22:00 升级 MySQL 版本）提前在 Alertmanager UI 或 API 设置一个 2 小时的静默规则，维护期间匹配标签的告警收到也不发通知（维护完自动恢复，不用停监控系统）。\n4. **路由与去重（Routing & Dedup）**：按标签 `severity` 路由（如 critical 发电话/短信/值班企微群，warning 只发邮件或普通群）；Alertmanager 内部有去重缓存，同一组告警在 `group_interval`（如 5 分钟）内不重复发相同通知。\n\n本方案的模板与 Webhook 渲染：\n- `alertmanager.yml.template` 里写了占位符 `__ALERT_WEBHOOK_URL__`，容器启动 entrypoint（`docker-compose.yml:899-904`）执行：\n  `sed \"s|__ALERT_WEBHOOK_URL__|${ALERT_WEBHOOK_URL}|g\" ... > /tmp/alertmanager.yml` 渲染到 tmpfs 再 `exec alertmanager`——与 Proxy/Redis 的 secret 渲染模式完全一致！\n- 环境变量 `ALERT_WEBHOOK_URL` 默认 `http://127.0.0.1:5001/webhook`（本地占位）。对接**企业微信 / 钉钉 / 飞书群机器人**时，这些机器人原生接收的消息 JSON 格式与 Alertmanager 默认 Webhook JSON **不完全相同**（企微机器人要求 `{\"msgtype\": \"markdown\", \"markdown\": {\"content\": \"...\"}}` 包装格式）——直接填群机器人 URL 虽然能 POST 过去，但机器人会返回 `errcode: 93000 invalid message format` 拒收！需要在中间加一个简单的 **Webhook 格式转换适配器**（或部署开源的 `prometheus-webhook-dingtalk`、`alertmanager-wechat` 适配器），把 Alertmanager POST 过来的告警数组转成企微/钉钉 Markdown 格式再 POST 给群机器人 URL。",
   "practice": "- `prometheus` 启动参数开了 `--web.enable-lifecycle`，修改告警规则后 `curl -X POST http://127.0.0.1:9090/-/reload` 立即生效无需重启容器（重启容器会丢失内存中 Pending 计时，虽然持久化 WAL 保护但不重启更优雅）。\n- `alertmanager` 配置了持久化卷 `alertmanager-data:/alertmanager`（保存静默规则、通知发送状态 `nflog` 去重日志，重启后不会把已经发过且正在恢复的告警又重发一遍）。",
   "pitfalls": "- **告警恢复通知（Resolved）丢失或链接打不开**：企微群里收到告警后想点链接去 Grafana 看大盘，发现跳转地址是 `http://localhost:3000` 打不开——检查 Grafana 的 `GF_SERVER_ROOT_URL` 配置（当前本地方案默认 `http://localhost:3000` 适合本机浏览器点开，生产改为正式监控域名即可）。",
   "extension": "- **On-Call 值班轮训工具集成**：大型团队用 PagerDuty、Opsgenie 或开源 **GoAlert / HaloITSM** 替代单一微信群通知——支持电话叫醒、超时未确认自动升级给二线 Leader（Escalation Policy），确保 critical 告警真的有人处理而不只是躺在群里。",
   "source": "deploy/observability/prometheus/rules/meinian-alerts.yml, docker-compose.yml:892-920",
   "refs": [
    "prometheus-pull-model",
    "ha-signature-idempotent",
    "node-exporter-cgroup",
    "grafana-provisioning"
   ]
  },
  {
   "id": "grafana-provisioning",
   "domain": "monitoring",
   "title": "Grafana Provisioning（配置即代码）、`__FILE` 双下划线变量与 RED/USE 大盘方法论",
   "level": "基础",
   "tags": [
    "Grafana",
    "Provisioning",
    "配置即代码",
    "RED/USE"
   ],
   "summary": "通过 provisioning 目录预置 Prometheus 数据源和 Dashboard JSON，Grafana 启动即自动加载看板无需手工点界面配置；`GF_SECURITY_ADMIN_PASSWORD__FILE` 读取 secret 防泄露。",
   "principle": "**1. Grafana Provisioning（配置供给/即代码）**\n传统做法：部署 Grafana → 管理员登录网页 → 手动点 \"Add data source\" 填 Prometheus URL → 手动导入 Dashboard JSON。缺点：容器删掉重建（数据卷若没挂或重置）一切归零；换一台机器又要重配一遍；团队里每个人界面长得不一样，无法 Git 版本管理。\nGrafana Provisioning 把这一切变成**纯配置文件自动加载**（本方案挂载两个目录到 `/etc/grafana/provisioning/` 和仪表盘目录）：\n- **数据源自动配置**（`deploy/observability/grafana/provisioning/datasources/prometheus.yml`）：\n  配置 `datasources` 列表，指定 `type: prometheus`、`url: http://prometheus:9090`、`access: proxy`（**proxy 模式**意味着由 Grafana 服务端去请求 Prometheus，浏览器不需要能直接访问 Prometheus 9090 端口；access=proxy 是生产标准模式，隐藏后端地址更安全）、`isDefault: true`。\n- **仪表盘 JSON 自动加载**（`provisioning/dashboards/dashboards.yml` 与挂载的 `dashboards/meinian-ha.json`）：\n  通过 provider 类型 `file` 指定文件夹路径 `path: /var/lib/grafana/dashboards`（注意容器里文件夹要挂载存在且可读）。Grafana 启动和周期性轮询（默认每 10 秒扫描一次文件 mtime）时自动把 JSON 文件加载成面板！修改宿主机上的 `meinian-ha.json` 后几秒即可在 Grafana 页面看到更新，无需重启 Grafana。\n- 本方案 `meinian-ha.json` 配置了 5 个面板，直观展示数据库高可用核心状态：MGR 主库在线状态、主库切换次数趋势、健康读副本数量、DistSQL 错误与重挂次数等——围绕 HA Controller 的核心指标定制。\n\n**2. Grafana 环境变量 `__FILE` 后缀机制**\n`docker-compose.yml:931` 写了：\n`GF_SECURITY_ADMIN_PASSWORD__FILE: /run/secrets/grafana_admin_password`\n注意中间是 **双下划线 `__FILE`**！因为 Grafana 的环境变量前缀规范是 `GF_<SECTION>_<KEY>`，而内部键分隔约定是双下划线（比如 `GF_SERVER_ROOT_URL` 用下划线分段、嵌套键用双下划线）。Grafana 原生支持几乎所有 `GF_*` 配置项后加 **`__FILE`** 后缀指定从文件读取值（如管理员密码），不必把明文密码写进 `docker-compose.yml` 或 `.env`。\n配合：\n- `GF_SECURITY_ADMIN_USER: ${GRAFANA_ADMIN_USER:-admin}`\n- `GF_USERS_ALLOW_SIGN_UP: \"false\"`（关闭公开注册！否则任何能访问 3000 端口的人都能自助注册账号进来翻监控信息）；\n- `GF_ANALYTICS_REPORTING_ENABLED: \"false\"`（关闭向 Grafana Labs 发送匿名使用统计，内网无外网环境下也不会产生外联失败日志）。\n\n**3. 服务监控指标方法论：RED 与 USE**\n做 Grafana 业务大盘时不能乱堆图表，业界有两大经典黄金方法论指导你该放什么指标：\n- **RED 方法（面向请求驱动的微服务 / 应用接口监控）**——针对 Spring Boot `app` 与 Nginx：\n  - **R (Rate 速率)**：每秒处理请求数（QPS/TPS），如预约接口每秒请求量 `sum(rate(http_server_requests_seconds_count[1m]))`；\n  - **E (Errors 错误率)**：每秒失败请求数或错误占比（HTTP 5xx、业务异常数）；\n  - **D (Duration 延迟分布)**：请求耗时分布，重点看 **P50 / P95 / P99 百分位数**（如 P99 耗时 < 500ms），而不是平均延迟（平均延迟 50ms 可能掩盖了 1% 的用户卡了 10 秒，用 Histogram 直方图 `histogram_quantile(0.99, rate(..._bucket[5m]))` 计算 P99）。\n  - 应用侧只需在 Spring Boot 引入 Micrometer Prometheus 依赖，`prometheus.yml` 已预留的 `app:8080/actuator/prometheus` 目标就能自动暴露这些 `http_server_requests_seconds_*` 指标供 RED 大盘直接使用！\n- **USE 方法（面向硬件与基础资源利用率监控）**——针对服务器 CPU、内存、磁盘、网络与中间件实例：\n  - **U (Utilization 利用率)**：资源忙碌时间的占比（如 CPU 使用率、磁盘 IO 繁忙度 `%util`）；\n  - **S (Saturation 饱和度)**：资源过载排队的程度（如 CPU load、内存 swap 交换频率、MySQL 线程等待队列、连接池活跃连接占上限的比例）；\n  - **E (Errors 错误数)**：硬件或系统层报错次数（如磁盘 I/O 错误数、OOM Kill 次数、MySQL 连接拒绝错误 `Aborted_connects`）。\n把 RED 看板给业务开发/架构师看（管接口快慢与报错），把 USE 看板给 SRE/DBA 看（管机器和数据库资源瓶颈），团队沟通与故障定位效率翻倍。",
   "practice": "- `docker-compose.yml:922-951`：Grafana 容器挂载了 `provisioning` 目录和 `dashboards` 目录，Grafana 数据本身持久化在 `grafana-data` 卷，管理员密码从 secret `grafana_admin_password` 读取；默认映射 `127.0.0.1:3000:3000`（本机安全访问）。",
   "pitfalls": "- **Dashboard JSON 中的 UID 或数据源名称不匹配**：如果导出的 JSON 里写死了某个 datasource UID（比如 `\"datasource\": {\"uid\": \"PBFA97CFB...\"}`）而预配置的 datasource 没有指定相同的 `uid`，导入面板会提示找不到数据源！稳妥做法是在 `provisioning/datasources/prometheus.yml` 里显式指定 `uid: prometheus` 并在 Dashboard JSON 的 datasource 字段引用 `prometheus` 或 `${DS_PROMETHEUS}` 变量。若遇到面板空白，优先在 Grafana UI 里 Edit 面板的 Query 下拉框看是不是 datasource 选到了空项。",
   "extension": "- **Grafana Alerting 统一告警**：Grafana 8/10/11 也内置了 Unified Alerting（直接在 Grafana 面板图表上点 Alert 配置告警）。但对于云原生标准体系，**告警规则放在 Prometheus `rules/*.yml` 文件里由 Alertmanager 统一路由**（GitOps 管理、不依赖 UI 点击）比散落在 Grafana 数据库里的面板告警更工程化、更适合版本控制。",
   "source": "docker-compose.yml:922-951, deploy/observability/grafana",
   "refs": [
    "prometheus-pull-model",
    "docker-secrets",
    "alertmanager-routing",
    "observability-3pillars"
   ]
  },
  {
   "id": "security-defense-depth",
   "domain": "security",
   "title": "纵深防御（Defense in Depth）：从网络、进程、账号到日志的多层安全体系",
   "level": "实战",
   "tags": [
    "纵深防御",
    "最小权限",
    "非root",
    "安全基线"
   ],
   "summary": "安全不能赌某一层固若金汤，而是假设任何一层都可能被突破，后续每一层仍能拦住攻击者或控制爆炸半径：网络分区 + 内网绑定 + 非 root 运行 + 最小权限账号 + 私有桶加密。",
   "principle": "**纵深防御（Defense in Depth）** 源自军事要塞层层设防的思想：不把安全寄托在单一防火墙或一个强密码上。在体检系统这种处理高敏感医疗数据的环境里，即使攻击者突破了第一层（例如拿到了 Nginx 某个未公开漏洞的 Webshell，或者通过一个 SQL 注入进入了后端代码），后面还有四道防线让他寸步难行。\n\n把本方案的安全配置按五层堡垒梳理出来：\n\n**第一层：网络边界收敛（暴露面最小化）**\n- 三张自定义网段（`edge-net`/`app-net`/`data-net`）：`data-net` 标记 `internal: true` 无外网路由，外部公网连数据网段网关都摸不到。\n- `ports` 端口映射默认全部绑定 `127.0.0.1`（`BIND_IP:-127.0.0.1`）：MySQL/Proxy 调试端口、MinIO 控制台、Prometheus、Grafana 映射到宿主机时只监听本机回环网卡——公网扫描器扫服务器公网 IP 的 3307/9000/9090/3000 全部端口关闭！只有 Nginx HTTPS 443 面向外部（未设 BIND_IP 时默认 0.0.0.0）。\n- MySQL、MongoDB、Redis、ZooKeeper **完全不映射端口到宿主机**，只允许容器网络内部访问。运维远程要查数据库怎么办？用 `docker exec` 进容器查，或 SSH 隧道登录宿主机后连 `127.0.0.1`——绝不为图省事开公网 3306。\n\n**第二层：容器运行权限隔离（防容器逃逸后提权）**\n- `security_opt: [no-new-privileges:true]`：设置 Linux `PR_SET_NO_NEW_PRIVS` 位，禁止进程通过 setuid 二进制（如 `sudo`、`su`）或文件 capabilities 提升权限。即使黑客在容器里找到脏牛类提权脚本，也无法利用 setuid 提权。\n- 非 root 运行主进程：Python 工具镜像 Dockerfile 直接 `USER 10001:10001`；Redis/Sentinel wrapper 用 `su-exec redis`；Mongo 交给官方 entrypoint 用 `gosu mongodb` 降权。\n- 只读挂载宿主配置模板（`:ro`）+ tmpfs 渲染敏感配置：防止容器内进程篡改宿主机配置文件，明文配置写在易失内存盘里。\n- （进阶可再加 `read_only: true` 根文件系统只读 + 只给必要目录 tmpfs 挂载，能彻底阻止黑客往容器里下载写木马可执行文件——但对 Java 临时编译、MySQL 临时表目录需要精确放开 tmpfs，本方案未强制全开以免影响稳定性，企业高敏环境可灰度开启。）\n\n**第三层：应用与数据库账号最小权限（纵向分层凭证）**\n本方案为**不同角色分配不同账号**，绝不共用一个 `root` 打天下：\n| 组件 | 账号角色 | 拥有的权限 | 故意不给的权限 |\n| --- | --- | --- | --- |\n| MySQL | `mnd_app`（业务） | 仅业务库 `mnd-health.*` 的 CRUD/DDL/Trigger | `SUPER`（改全局参数）、`*.*` 跨库读写、`FILE`（读服务器文件） |\n| MySQL | `repl`（复制） | 仅 `REPLICATION SLAVE`（拉取 binlog 和指定恢复通道） | 不能执行 DML 改业务表 |\n| MySQL | `mnd_exporter`（监控） | 仅 `PROCESS`, `REPLICATION CLIENT`, `SELECT` 且 `MAX_USER_CONNECTIONS 3` | 任何写权限，且最多 3 个连接防监控打爆库 |\n| Proxy | `proxy_admin` vs `mnd_app` | `proxy_admin` (`admin: true`) 管规则变更；业务用 `admin: false` 只能跑普通 SQL | 应用凭证泄露不能篡改路由规则 |\n| MongoDB | `mnd_app`（业务） | 仅 `mnd_health` 库 `readWrite` | `admin` 库权限、其他业务库权限 |\n| MinIO | `mnd-app`（业务） | 仅指定 2 个桶的读写与版本读取，无删除权限 | 没有 `DeleteObject`、没有 Root 管理权、无法建桶删桶 |\n\n**第四层：敏感数据防泄露与审计友好**\n- `global.yaml` `sql-show: false`：关闭 Proxy 打印所有明文 SQL 和参数到日志（一条 SQL 参数里可能有身份证号、手机号！）。\n- 慢日志 `long_query_time = 1` 只记录超 1 秒的慢查询（控制体量且关注性能瓶颈），`log_error_verbosity = 2` 适中详细度。\n- TLS 自签证书全站 HTTPS，Redis `rename-command FLUSHALL \"\"` 封死清空命令，Mongo 开启 `--auth` + `--keyFile`。\n\n**第五层：供应链与密钥源头干净**\n- `.gitignore` 忽略 `.env` 和 `secrets/`，只提交 `.env.example` 空模板；\n- `init-secrets.sh` 用 `openssl rand` 密码学安全随机数生成密钥（而不是拿 `123456` 或项目名称做密码）。",
   "practice": "- 典型组合参考：`docker-compose.yml:32-34` 的 `no-new-privileges` 在大部分核心服务显式引用或设置；`BIND_IP` 控制端口回环绑定；`mysql_bootstrap.py:293-298` 的业务账号细粒度 `GRANT`。\n- 高可用控制器的密码使用：`ha-controller` 同时挂载了 `mysql_root_password`、`mysql_repl_password`、`proxy_admin_password` 三个 secret——因为它要用 root 去 MGR 改复制源（`CHANGE REPLICATION SOURCE TO` 需要 `REPLICATION_SLAVE_ADMIN` 权限，普通用户没权限，所以控制器用了 root），用 `proxy_admin` 发 DistSQL。这属于控制面高权限组件，因此它的容器限制在 `data-net` 和 `app-net` 内，没有对外端口暴露（仅 `/metrics` 在内网抓）。",
   "pitfalls": "- 控制面账号的进一步收敛：`ha-controller` 用 root 是为了方便执行 `CHANGE REPLICATION SOURCE`，但在严谨企业生产环境可专门建一个 `ha_admin` 账号只授予 `REPLICATION_SLAVE_ADMIN, SUPER`（仅用于管理复制通道）而非全权 root，进一步缩小高权限凭证暴露面。\n- `APP` 里的微信商户号、AppID、腾讯云 IM SDKAppID（822-824 行）目前放的是占位符 `change-me`——上线前务必通过安全的配置管理替换真实值，微信支付 API v3 私钥（商户私钥 apiclient_key.pem）绝不能打进代码仓库，也应走 secret 文件挂载方式传入容器。",
   "extension": "- **运行时威胁检测（Runtime Security）**：生产级 K8s/容器安全会加 **Falco**（CNCF 开源运行时安全工具）——基于内核 eBPF/syscall 监控，一旦发现容器内进程尝试读取 `/etc/shadow`、执行 `nc` 反弹 shell、修改 `/run/secrets` 或异常打开公网连接，立即报警或阻断。纵深防御在主机层还需要主机 EDR 配合。",
   "source": "docker-compose.yml:32-34, 520-521, 1039-1080, deploy/tools/mgr_bootstrap.py:293-301",
   "refs": [
    "docker-secrets",
    "security-secret-lifecycle",
    "compose-networks",
    "minio-versioning-iam"
   ]
  },
  {
   "id": "security-secret-lifecycle",
   "domain": "security",
   "title": "密钥全生命周期管理：安全熵源生成、Git 隔离、热轮换与 Vault/KMS 演进",
   "level": "进阶",
   "tags": [
    "密钥轮换",
    "密码学熵",
    "openssl",
    "Vault/KMS"
   ],
   "summary": "密钥生命周期包含生成、分发、使用、轮换、吊销五个阶段。本方案用高熵随机生成、.gitignore 物理隔离和 Docker tmpfs 分发解决前三个阶段，热轮换与定期换密是进阶重点。",
   "principle": "**1. 密码生成阶段：要“密码学熵”而不是“看起来复杂”**\n- 人工想的密码 `Mnd@2026!` 熵值极低（字典加日期组合，GPU 每秒可爆破数十亿次）。\n- `deploy/scripts/init-secrets.sh` 用 `openssl rand -hex 24`：从操作系统内核 CSPRNG（密码学安全伪随机数生成器 `/dev/urandom`）取 24 字节（192 位）真随机字节，编码成 48 位十六进制字符串——搜索空间为 `16^48 = 2^192`，现有全世界超算算到宇宙毁灭也穷举不完。\n- 脚本是**幂等生成**：先检查目标文件是否存在，已存在就不覆盖（防止重跑脚本把数据库正在用的旧密码文件改掉了，导致 MySQL 里存的密码 hash 和文件新密码对不上而全员连不上库！这点极其重要——初始化脚本可以重复执行但不会破坏现有凭证）。如需全新生成，得手动删掉 `secrets/` 下对应文件再跑。\n\n**2. 分发与使用阶段**（前面已深讲）：宿主机 `./secrets/`（权限建议 `chmod 700 secrets`，`chmod 600 secrets/*`，Linux 服务器上确保只有 root 能读文件内容）→ Compose 挂载到容器 `/run/secrets`（tmpfs 文件系统）→ 容器内进程读文件后渲染到 tmpfs 配置 0600 或 Spring configtree 内存加载。全程密码不进镜像层、不进环境变量、不进 Git。\n\n**3. 轮换阶段（Rotation）：最难的一环——怎么换密码不中断业务？**\n不能简单粗暴地“改 secret 文件然后重启所有容器”——如果先改了 `secrets/mysql_root_password` 文件再去重启 MySQL，MySQL **root 密码存在数据目录 `/var/lib/mysql/mysql/user.MAD` 表数据里，重启不会因为你改了环境变量或 secret 文件就自动修改数据库里已有的密码**（`MYSQL_ROOT_PASSWORD` 只在首次初始化空 datadir 时生效一次！）！结果是重启后密码文件变成了新密码，数据库里还是旧密码，所有脚本拿新密码连旧库全部报 Access denied 1045！——这是无数新手运维换密踩的惊天大坑！\n\n**正确的零停机密码轮换姿势（以 MySQL 业务账号 `mnd_app` 为例）**：\nMySQL 8.0 原生支持 **双密码（Dual Passwords / `ALTER USER ... RETAIN CURRENT PASSWORD`）**！这是 8.0 专门为了解决“不中断业务平滑换密码”而设计的特性：\n1. 生成新密码 `new_pass` 保存到临时文件；\n2. 在 MGR 主库执行：\n   `ALTER USER 'mnd_app'@'%' IDENTIFIED BY 'new_pass' RETAIN CURRENT PASSWORD;`\n   —— 此时 `mnd_app` **同时拥有新旧两个密码**，用旧密码连接的已有池连接和新密码建立新连接都能认证通过！\n3. 把新密码写入 `./secrets/mysql_app_password` 文件，然后滚动重建/重启 Proxy（或让 Proxy 重新加载存储单元配置刷新池密码）和应用 `app` 容器。此时应用用新密码新建连接；\n4. 确认旧密码连接全部断开（查 `information_schema.processlist` 或监控连接池无旧连接）后，执行：\n   `ALTER USER 'mnd_app'@'%' DISCARD OLD PASSWORD;` —— 废弃旧密码，完成平滑轮换！\n（若不用双密码特性，折中做法是：先在库中执行 `ALTER USER` 改新密码 → 立即更新 secret 文件 → 立即 `docker compose up -d --force-recreate` 重启 `sharding-proxy` 和 `app`——会有几十秒连接闪断，只能在半夜维护窗口做。而 Redis 密码轮换需同步更新所有 `requirepass`/`masterauth`/`sentinel auth-pass` 并重启客户端，Mongo 改密码 `changeUserPassword` 是即时的且支持双凭证回退较短窗口。）\n\n**4. 吊销与审计**：怀疑密钥泄露时立即轮换对应凭证并吊销旧凭证，审计 `secrets/` 文件访问记录。\n\n**5. 企业级演进（从本地文件 Secret 到 Vault/KMS）**：\n本地 `./secrets` 目录文件方案的局限：换密码需要人工脚本编排、权限审计靠 OS 文件权限、多台物理机之间同步 secret 文件要靠 `scp`（低效且易漏）。生产引入 **HashiCorp Vault / 云厂商 KMS（密钥管理服务）**：\n- 动态短期凭证（Dynamic Secrets）：Vault 直接连 MySQL，按每个应用实例临时生成一个数据库账号（如 `v-token-app-...`），有效期只有 **15 分钟到 1 小时**，到期自动失效销毁！就算黑客偷到了一个数据库密码，半小时后它就作废了——这叫“让密码变得短命（Short-lived Credentials）”，把静态密码轮换难题彻底消灭在根上！\n- Vault Agent 在容器里作为 sidecar 或 init 进程，自动从 Vault 拉取密码写入 tmpfs 文件并在快过期时自动重新拉取，配合 Spring Cloud Vault 或文件重载实现业务不重启自动换密。",
   "practice": "- `deploy/scripts/init-secrets.sh` 生成 12 个 secret 文件 + TLS 证书 + `.env`（若不存在才拷贝 `.env.example`）。\n- `.gitignore`（85 字节左右）忽略 `secrets/` 和 `.env`，`.gitattributes` 保证脚本换行符为 LF。\n- `deploy/README.md` 专门写有“密钥轮换”章节指导运维正确修改（强调改库内密码与改 secret 文件必须同步）。",
   "pitfalls": "- 以为改 `.env` 或 secret 文件然后 `docker compose restart` 就会改数据库密码（上面已详述，`restart` 和 `up` 重建都不会重置已初始化数据库密码！）。\n- 把生产 `.env` 或 `secrets` 打包发微信/邮件给同事排查问题——秘钥一旦离开加密受控渠道即视为泄露，必须立即轮换。",
   "extension": "- **K8s External Secrets Operator + Sealed Secrets**：在纯 K8s 环境，普通 K8s Secret 默认是 base64 编码存在 etcd 里（base64 不是加密！etcd 未加密落盘时任何有读权限的人都能解出来），企业会用 **Sealed Secrets（非对称加密，只有集群私钥能解开，密文可以安全提交到 Git）** 或 **External Secrets Operator（对接云 KMS/Vault 动态拉取写入 K8s Secret）** 实现 GitOps 与安全的兼顾。",
   "source": "deploy/scripts/init-secrets.sh, .gitignore, deploy/README.md",
   "refs": [
    "docker-secrets",
    "security-defense-depth",
    "minio-versioning-iam",
    "configtree-spring"
   ]
  },
  {
   "id": "security-sql-injection-ident",
   "domain": "security",
   "title": "运维脚本中的 SQL 注入防护：`sql_ident` 标识符转义 vs `sql_str` 字符串转义",
   "level": "实战",
   "tags": [
    "SQL注入",
    "标识符转义",
    "sql_str",
    "DCL拼接"
   ],
   "summary": "在自研 Python 高可用脚本里拼接 SQL 时，普通占位符 `%s` 无法用于库名、列名、规则名等标识符（Identifier），必须用 sql_ident 转义反引号，值用 sql_str 转义单引号。",
   "principle": "大家学过 Web 开发都知道“防 SQL 注入用预编译占位符 `?` 或 `%s`，不要 f-string 拼 SQL”。但在运维自动化脚本和高可用中间件开发里，会遇到一个特殊困境：**预编译参数占位符（`?` 或 `%s`）在 MySQL 里只能替代“字面值（Value）”，不能替代“标识符（Identifier）”！**\n\n什么是指标识符？——表名、数据库名、列名、索引名、用户名中的账号部分、SQL 关键字参数（如复制源主机 `SOURCE_HOST=...` 在有些实现里走的是特殊内部参数接口）。\n为什么不能 `WHERE ? = ?` 或 `CREATE DATABASE IF NOT EXISTS ?`？\n因为参数化查询在数据库服务端 Parse 阶段之后（绑定参数时）才填入值——服务端收到 SQL 模板时语法树必须先确定“表结构、字段位置、库名”才能编译执行计划，如果库名本身是个占位符，语法分析器根本无法编译！\n\n于是自研脚本在拼装动态库名/规则名时不得不做字符串拼接，为了防止恶意构造的字符串（比如环境变量被污染、传入的库名里包含反引号字符（U+0060）闭合标识符，然后执行 `DROP DATABASE`）注入 SQL，本方案 `mysql_common.py` 写了两个专精工具函数（第 17-23 行）：\n\n1. **`sql_ident(value)` —— 用于包裹标识符（库名/表名）**：\n   ```python\n   def sql_ident(value: str) -> str:\n       return \"`\" + value.replace(\"`\", \"``\") + \"`\"\n   ```\n   原理：MySQL 中用反引号（Backtick，字符编码 U+0060）把标识符包起来；如果要表示标识符内部本身包含一个反引号字符，官方转义规则是**把单个反引号写成连续两个反引号**（双写转义）！\n   用反引号把整个库名包起来后，不管库名里有什么空格、横杠 `-`（比如本方案库名 **`mnd-health` 中间有个减号！** 如果不加反引号直接写 `CREATE DATABASE IF NOT EXISTS mnd-health`，MySQL 会把它解析成 `mnd` 减去 `health` 的算术表达式而报语法错误！），用反引号包裹后就是合法标识符！\n   就算恶意传入“库名 + 反引号 + 分号 + `DROP DATABASE mysql` + 注释符”的攻击字符串，其中的反引号会被替换成连续两个反引号，依然被包在标识符内部当作普通字符，**无法闭合反引号逃逸到外部语句**，注入失败！\n\n2. **`sql_str(value)` —— 用于包裹字符串字面量（密码、主机名、用户名）**：\n   ```python\n   def sql_str(value: str) -> str:\n       return \"'\" + value.replace(\"\\\\\", \"\\\\\\\\\").replace(\"'\", \"\\\\'\") + \"'\"\n   ```\n   先转义反斜杠（`\\` 替换为 `\\\\`），再把单引号替换为 `\\'`，外面包上 `'...'`。**顺序必须是先转义反斜杠、再转义单引号**（即代码里先执行反斜杠 `.replace`，再执行单引号替换）。为什么不能反过来？如果先把单引号 `'` 变成 `\\'`，然后再执行把 `\\` 变成 `\\\\` 的替换，就会把刚补进去的那个转义反斜杠也翻倍成 `\\\\`——最终在 SQL 字符串里出现双反斜杠紧跟单引号的情况，反斜杠被双反斜杠自身消耗掉，后面的单引号不再被转义而直接闭合字符串，造成注入漏洞！这是安全编码面试与代码评审超高频考点。\n   这样像 `SOURCE_HOST='...'`、`IDENTIFIED BY '...'` 中的密码字符串即使含有单引号或反斜杠也不会把 SQL 语句截断注入。\n\n**为什么 `mysql.connector` 的 `%s` 不用于这些场景**：\n`mysql.connector` 的 `%s` 参数绑定功能本质也是**客户端侧安全转义插值**（Python 驱动把参数转成带引号的 SQL 字面量再发给 MySQL），且行为随 `converter` 不同有细微差异；对于 `CHANGE REPLICATION SOURCE TO` 和 `ALTER USER ... IDENTIFIED BY ...` 这种非标准 SELECT 语法，MySQL 预编译协议（COM_STMT_PREPARE）**根本不支持预处理 DCL / 复制管理语句**（MySQL 预处理只支持部分 DML 和少量 DDL）——所以这里用显式 `sql_str` / `sql_ident` 转义是**唯一正确且标准**的做法，作者的安全意识非常到位。",
   "practice": "- `mysql_common.py:17-23` 定义，`mgr_bootstrap.py` 和 `ha_controller.py` 全部通过 import 使用：\n  - 建库：`f\"CREATE DATABASE IF NOT EXISTS {sql_ident(DB_NAME)} ...\"`；\n  - 建账号：`f\"CREATE USER IF NOT EXISTS {sql_str(REPL_USER)}@'%' IDENTIFIED BY {sql_str(REPL_PASS)}\"`；\n  - 改复制源：`f\"CHANGE REPLICATION SOURCE TO SOURCE_HOST={sql_str(primary_host)}, SOURCE_USER={sql_str(REPL_USER)}, SOURCE_PASSWORD={sql_str(REPL_PASS)} ...\"`。\n- 对比 DistSQL 拼装（`ha_controller.py:571-578`）：`read_dss` 和 `write_ds` 和 `RWS_RULE` 是直接拼进 `ALTER READWRITE_SPLITTING RULE` 的（没有包反引号）。由于这些值来自代码里固定的 `DS_MAP` 常量和环境变量配置（`PROXY_RWS_RULE` 受部署者控制而非用户输入），攻击面为零；但若未来规则名允许外部用户传入，同样应该校验白名单正则 `^[a-zA-Z0-9_]+$` 防止 DistSQL 注入。",
   "pitfalls": "- 用 Python `repr(password)` 来给 SQL 加引号：Python 的 `repr()` 在字符串包含单引号时会改用双引号包裹（如 `\"abc'def\"`），而 MySQL 在默认非 ANSI_QUOTES 模式下双引号虽然能表示字符串但语义不安全，且 Python 的 `\\n` 转义形式与 MySQL 不完全等价——**绝不用 `repr()` 拼 SQL**。\n- MySQL 全局参数 `sql_mode` 包含 `NO_BACKSLASH_ESCAPES` 时，`\\'` 反斜杠转义单引号会失效（此时应使用两个连续单引号 `''` 来转义单引号）——更普适的 `sql_str` 写法是用 `.replace(\"'\", \"''\")`（双写单引号），双写单引号在任何 SQL 标准模式下都有效且不依赖反斜杠。这是一个值得了解的进阶细节。",
   "extension": "- **应用层 MyBatis/JPA 防注入区别**：业务 SQL（`SELECT * FROM orders WHERE id = ?`）必须用预编译占位符（MyBatis `#{}`，切勿用 `${}` 拼外部传入的排序字段 `ORDER BY ${sortColumn}`——`ORDER BY` 后拼 `${}` 是 Java 项目最常见的 SQL 注入来源！如果非要动态排序字段，后端必须用白名单枚举校验列名）。",
   "source": "deploy/tools/mysql_common.py:17-23, deploy/tools/mgr_bootstrap.py:283-289",
   "refs": [
    "security-defense-depth",
    "mongo-init-idempotent",
    "ss-distsql",
    "mysql-sqllogbin-account"
   ]
  },
  {
   "id": "disaster-recovery-backup",
   "domain": "security",
   "title": "高可用 ≠ 备份：RPO/RTO 指标体系、PITR 时间点恢复与容灾演练",
   "level": "实战",
   "tags": [
    "备份容灾",
    "RPO/RTO",
    "XtraBackup",
    "PITR",
    "3-2-1原则"
   ],
   "summary": "MGR、Sentinel、副本集只防硬件故障与自动切换，防不了误删表、勒索病毒或逻辑数据损坏（删错的数据会瞬间同步到所有副本）。必须有独立备份与定期恢复演练。",
   "principle": "这是无数团队付出惨痛学费才懂的真理：**“我数据库做了 3 节点高可用集群，所以数据绝对安全、不用备份了。”——错得离谱！**\n\n假设今天凌晨 2 点，一个新手 DBA 或一个应用程序 Bug 执行了 `DROP TABLE appointment`（误删预约表）：\n- MGR 集群如何在 1 秒内“高可用”地响应这次误删？Paxos 把这条 `DROP TABLE` 复制到另外 2 台 MGR 成员，3 台机器同步把表删掉！异步副本 `mysql-a-s1` 在 0.5 秒内也把表删掉！Mongo 和 Redis 不受影响但关联记录也找不回。\n- 高可用集群不仅没保护你，反而**极其高效地把灾难瞬间同步到了所有冗余副本**！\n- 同理，勒索病毒加密数据库文件、存储阵列硬件级损坏、机房火灾地震，3 节点同机房高可用全都没用。\n\n所以必须区分两个概念：\n- **高可用（HA, High Availability）**：解决“机器坏了服务不中断”（自动故障转移，对应用尽量无感）。\n- **备份容灾（Backup & DR, Disaster Recovery）**：解决“数据被逻辑破坏、人为误删或场地毁灭后，能回到过去某个正确的时刻把数据救回来”。\n\n**两个核心度量指标（衡量容灾能力的尺子）**：\n- **RPO（Recovery Point Objective，恢复点目标）**：故障发生后，**最多允许丢失多长时间的数据**？例如 RPO=5 分钟，意味着 12:00 宕机，恢复到 11:55 的数据，中间 5 分钟新下的订单允许丢失（或通过其他渠道补录）。前面 MGR `BEFORE_ON_PRIMARY_FAILOVER` 努力把 HA 切换时的 RPO 做到接近 0，而异步备份策略的 RPO 取决于备份周期。\n- **RTO（Recovery Time Objective，恢复时间目标）**：故障发生后，**业务最多中断多长时间必须恢复服务**？RTO=1 小时意味着从故障发生算起，最迟 1 小时内系统要重新对外服务。注意：RTO 不仅取决于数据恢复速度，还包括决策、拉镜像、导数据、校验、切流量的全流程时间！\n\n**备份的 3-2-1 黄金法则**：至少保留 **3 份**数据副本（生产数据本身 + 备份 + 异地备份），存放在 **2 种不同介质/存储系统**上（如本地 SSD 阵列 + MinIO 对象存储/磁带库），其中至少 **1 份存放在异地（Off-site）**（不同城市/不同可用区，防火山爆发式机房灾难）。\n\n**各组件的备份技术组合（本方案架构适配）**：\n1. **MySQL 8.0 物理热备份（Percona XtraBackup 8.0）+ Binlog 归档做 PITR（时间点恢复）**：\n   - **XtraBackup 物理备份**：直接拷贝 InnoDB 数据页（拷贝期间不锁业务表可继续读写，速度比逻辑导出快 10–50 倍），恢复时也是直接拷贝文件（物理恢复，几百 GB 数据十几分钟恢复完）。适合 GB–TB 级大库。\n   - **逻辑备份（`mysqldump --single-transaction --source-data=2` 或 MySQL Shell `util.dumpInstance`）**：导出 SQL 文本，体积小易单表恢复，但导入速度极慢（几 GB 要导几小时）且不支持精确时间点。\n   - **Binlog 归档 + PITR（Point-In-Time Recovery，时间点恢复）**：本方案 `binlog_expire_logs_seconds = 604800` 保留了 **7 天 binlog**。做 PITR 的原理是：先恢复昨晚 24:00 的完整物理全量备份（恢复基点 `gtid_executed`），然后用 `mysqlbinlog --stop-datetime=\"2026-12-30 13:59:59\"`（或者精确到误删 SQL 之前的那个 GTID `--stop-gtid`）把昨晚到现在所有的 binlog 重新回放一遍！这样就能**把数据库精确恢复到误删表发生前 1 秒的状态**（连误删前刚刚提交的那笔订单都能救回来！）。注意生产 binlog 不仅要留在本地 7 天，还必须**实时备份归档到异地 MinIO**——防止宿主机磁盘损坏连同 binlog 一起没了。\n2. **MongoDB 备份**：用 `mongodump --oplog`（导出逻辑数据的同时记录导出期间的 oplog 增量，恢复时用 `mongorestore --oplogReplay` 重放 oplog 实现一致性时间点恢复），或存储快照卷备份。同样定期传到 MinIO 另一个独立受保护的桶。\n3. **Redis 备份**：库存数据严格说可以从 MySQL 订单+配额表对账重建（所以 Redis 本身不是唯一数据权威源），但仍建议定期 `BGSAVE` 备份 `/data` 下的 RDB 文件到 MinIO 以便快速恢复热点防重状态。严禁直接粗暴 `cp` 正在写入的 RDB 文件而不校验（用 `redis-check-rdb` 校验完整性）。\n4. **MinIO 备份与容灾**：\n   - 桶内版本控制防覆盖（已有），但防不了机房级灾难。使用 MinIO 自带的 **Bucket Replication（桶复制，支持跨集群同步 `mc replicate`）** 把 `meinian-reports` 实时异步复制到另一个机房/云上的 MinIO 集群（或公有云 OSS），报告 PDF 多一份异地保险。\n   - 同时注意备份**配置与密钥**：`.env`、配置仓库（私有 Git）和加密后的密钥备份（离线 U 盘/保险箱或 Vault 快照）也要纳入备份——数据恢复了但密码忘了/证书私钥丢了，服务照样打不开！\n\n**备份有效性验证铁律**：**“未经恢复演练验证过的备份，等同于没有备份。”** 生产要求每季度（至少每半年）做一次**真实的恢复演练（DR Drill）**：在隔离环境把最新备份拉下来真实还原出 MySQL、Mongo 和 MinIO 数据，跑几条 SQL 抽查数据完整性并记录实际耗时是否满足 RTO 目标。",
   "practice": "- `deploy/README.md` 的备份与合规章节已列出备份与恢复演练建议，明确警告 `docker compose down -v` 会删除全部 Named Volumes（数据清空，属于毁灭级操作——这个命令上的 `down -v` 就是亲手制造需要备份救援的场景！）。\n- 可用 Compose 扩展一个 `backup` Profile 定期触发备份任务容器（如 XtraBackup 镜像 + `mc mirror` 上传至异桶），与业务解耦。",
   "pitfalls": "- 备份文件就放在宿主机 `/data/backup` 目录里不做异地拷贝：宿主机硬盘坏掉后，生产数据和备份一起灰飞烟灭。\n- 全量备份文件无加密存放：体检数据属于敏感信息，备份包（tar.gz）本身可能被人下载拷走泄露。备份文件落地后应立即用 GPG 公钥加密或 KMS 信封加密再上传对象存储，密钥分开放置。",
   "extension": "- **云原生 CDP（持续数据保护）与快照备份**：云硬盘（阿里云 ESSD、AWS EBS）快照支持秒级创建盘级快照，但跨组件（MySQL + Mongo + MinIO）快照时间点不一致时恢复出来关联业务可能对不上（如订单在但科室报告缺失），所以应用层一致性备份 + 跨组件恢复 SOP 流程文档同样重要（恢复手册 Runbook 要提前写好，灾难发生时没人有心情现场查博客）。",
   "source": "deploy/README.md, deploy/mysql/conf/base-mgr.cnf:28",
   "refs": [
    "minio-versioning-iam",
    "multi-host-production",
    "mysql-consistency-level",
    "security-secret-lifecycle"
   ]
  },
  {
   "id": "multi-host-production",
   "domain": "security",
   "title": "从单机 28 容器（K1 风险）到多物理机生产集群：故障域、VIP 与 K8s 演进",
   "level": "实战",
   "tags": [
    "多机部署",
    "K1风险",
    "Keepalived VIP",
    "反亲和性"
   ],
   "summary": "单机 28 容器只是进程级冗余，宿主机断电全站归零。生产必须把 MGR、Proxy、ZK、Redis 分散到多台物理机并配置反亲和，入口用 Keepalived VIP 或云 SLB。",
   "principle": "**PRD K1 风险回顾**：原方案（以及我们在单机上用 Docker Compose 实现的方案）把全部数据库、缓存、代理跑在 **1 台物理宿主机**上。哪怕你跑了 3 个 MySQL MGR 容器、3 个 ZK 容器、2 个 Proxy 容器，只要这一台物理机的**主板烧了、电源坏了、网线被拔了、宿主机系统蓝屏或运维手贱重启了 Docker Daemon 宿主机**，所有容器**同时集体死亡**！容器级冗余无法抵御宿主机级故障。\n\n这就是**故障域（Failure Domain）**的概念：一组共享同一个底层物理故障源的组件集合。高可用设计的核心原则之一是：**同一个高可用集群的冗余副本必须分散在不同的故障域（不同物理机 → 不同机架 → 不同可用区机房）**。\n\n**1. 多物理机生产拓扑改造清单（如果继续沿用 Docker Compose / Docker Swarm 路线）**\n假设有 3 台高性能物理服务器（建议每台 16 核 64GB 内存起，内网万兆/高速内网互通）：\n- **MySQL MGR 三节点跨机分布**：`mysql-a-m` 放机器 1（192.168.10.11），`mysql-b-m` 放机器 2（192.168.10.12），`mysql-quorum` 放机器 3（192.168.10.13）。\n  - 配置文件修改点：`loose-group_replication_local_address` 与 `group_seeds`、`ip_allowlist` 改成三台机器的物理 IP（或能互通的 VPC 内网 IP）+ `:33061`，防火墙/安全组只允许三台 IP 互访 33061 和 3306。\n  - `member_weight` 依然按 100/80/60 梯度配置。\n  - **异步读副本放置**：4 个异步副本放在机器 4、5（更多机器横向扩展读），或者按“每台机器最多放 2 个副本”打散，严禁把 4 个读副本也塞回这 3 台机器里（否则那台机器同时挂掉写主+2 读副本）。\n- **ZooKeeper 3 节点跨机**：`zk-1/2/3` 分别放机器 1/2/3，`ZOO_SERVERS` 写三台真实内网 IP/域名（机器间放行 2888、3888、2181）。注意 MGR 和 ZK 虽然 3 台机器组成两套独立集群，**不要在同一台机器宕机时触发两套集群同时 failover 风暴**（因为 MGR 与 ZK 都在 3 台上，任意坏一台，两边都还能正常形成多数派 2/3，互不影响——数学设计很和谐）。\n- **Proxy + HAProxy 高可用入口（Keepalived VIP）**：\n  如果 HAProxy 只跑在一台机器上，HAProxy 那台机器宕机后即使后端 Proxy 全是好的，入口也断了！\n  解法：部署 **2 台独立的 HAProxy（或 Nginx stream）容器/服务（分布在机器 1 和机器 2 上）**，前面跑 **Keepalived** 使用 **VRRP 协议（虚拟路由器冗余协议）** 虚拟出一个浮动 VIP（Virtual IP，如 `192.168.10.100`）：\n  - 平时 VIP 绑定在 Master 节点（机器 1）的网卡上，应用配置 `SPRING_DATASOURCE_URL` 连接写死的 `192.168.10.100:3307`；\n  - Keepalived 之间互发 VRRP 心跳组播包检测对方死活，同时配置 `vrrp_script` 健康检查脚本监测本机 HAProxy 进程是否存活（HAProxy 死了立即触发切换，避免“机器活着但代理死了”的假活）；\n  - 机器 1 宕机或 HAProxy 挂掉时，**在 1–3 秒内 VRRP 组播超时，备机（机器 2）自动接管 VIP**（ARP 广播刷新全网 MAC 地址缓存指向新机器），客户端重连 `192.168.10.100` 自动连到机器 2 的 HAProxy——对应用完全透明！\n  - **云环境替代方案**：公有云上 VRRP 组播常被云平台网络禁用或限制（很多云 VPC 禁止非授权 ARP 宣告，Keepalived 在云主机上跑不通！）——云上直接用云厂商提供的 **SLB/CLB（负载均衡）** 绑定后端多台云主机的 3307 端口（或者云厂商专供的高可用虚拟 IP HAVIP 产品）更稳妥。\n- **Nginx 入口跨机与 `app` 多实例**：\n  Nginx 也部署 2 个实例分别在不同机器，前面挂公网云 SLB（或主备 Keepalived VIP）；`app` 服务部署 2–3 个实例跨机运行（`app` 本身无状态——Session 存 Redis、文件存 MinIO、数据存数据库，任意一台 `app` 宕机其余继续承接）。\n  **无状态化（Statelessness）是多实例负载均衡的前提**：如果 Spring Boot 把用户 Session 存在单机内存 `HttpSession` 里（默认 Tomcat 内存），用户请求第一次落到 A 实例登录成功，第二次落到 B 实例就显示未登录！所以必须配置 Spring Session Data Redis 把会话存 Redis（天然契合本方案的 Redis Sentinel 集群，或网关配置一致性哈希 `ip_hash` 粘性会话兜底，推荐 Spring Session Redis 集中存储更彻底）。\n\n**2. 进阶终局：迁移到 Kubernetes + Operator**\n当机器超过 5–10 台、业务组件越来越多时，手工管理一堆跨机 Docker Compose 文件会变得非常痛苦（改 IP、改 hosts、手工同步配置、跨机 DNS 不通——Compose 内置 DNS 只在单机有效，跨机需要用外部域名/静态 `/etc/hosts` 或 Consul 服务发现）。\n迁移到 **Kubernetes** 生态后：\n- Pod 跨机自动调度与**反亲和性（Pod Anti-Affinity，topologyKey: kubernetes.io/hostname）**：声明 MySQL MGR 3 个 Pod 必须调度到不同宿主机节点上，K8s 调度器硬性保证绝不放同一台机器。\n- 使用 **MySQL Operator**（如 Oracle 官方 MySQL Operator for Kubernetes 或 Percona Operator）替代自研 `mgr_bootstrap.py` 和 `ha_controller.py` 的大部分逻辑——Operator 内置了 MGR 状态监控、自动主库切换、Router 集成、自动恢复与定期备份到 S3（MinIO）的成熟工程实现！\n- **StatefulSet + Headless Service + PVC**：为每个有状态节点提供稳定的网络标识（Pod 名重启不变，FQDN 不变）和持久化存储卷（云盘自动挂载重挂）。",
   "practice": "- `deploy/README.md` 专门有“多机生产拆分方案”章节，说明了 Keepalived VIP/云 SLB/K8s Operator 的演进路径与固定 IP/网络段修改注意点。\n- 本方案 `docker-compose.yml` 中固定 IP（172.31.3.x）和 `group_seeds` 都放在明确易改的位置（注释提醒改网段需同步改 cnf 与 seeds），为迁移多机提供了清晰改造点。",
   "pitfalls": "- **跨物理机网络延迟影响 MGR 写性能**：MGR 每次写事务都要等多数派网络往返确认（Paxos RTT）。同机房内网万兆/千兆延迟通常 0.1–0.5ms 无感；但千万不要把 3 个 MGR 节点跨城市（北京、上海、深圳 RTT 30–50ms）部署——那会导致每笔订单事务提交都要等 30ms 以上，数据库吞吐直接掉到几百 TPS！跨地域灾备正确做法是“**主可用区内部 3 节点 MGR（同城低延迟） + 异地独立集群通过异步复制或 DTS 同步**”。",
   "extension": "- **Docker Swarm 模式对比**：Docker 官方原生的集群编排（Swarm Mode）支持把多份 Compose 文件用 `docker stack deploy` 部署到多台机器组成的 Swarm 集群（自带跨节点 Overlay 网络、Secret 加密分发和 `deploy.placement.constraints` 节点标签约束），适合不想上重型 K8s 的中小团队多机部署过渡，但社区生态和 Operator 丰富度远逊于 K8s。",
   "source": "deploy/README.md, docker-compose.yml:1078-1080, deploy/mysql/nodes",
   "refs": [
    "disaster-recovery-backup",
    "cap-theorem-ha",
    "meinian-data-architecture",
    "minio-erasure-set-pools"
   ]
  },
  {
   "id": "meinian-data-architecture",
   "domain": "security",
   "title": "美年体检业务全链路数据映射：一笔预约如何串起 MySQL、Redis、Proxy、Mongo 与 MinIO",
   "level": "实战",
   "tags": [
    "业务架构",
    "数据流转",
    "存储选型落地",
    "知识串联"
   ],
   "summary": "把前面 70 多个技术点放回业务主线：从查套餐、扣名额、微信支付、到店读身份证、科室检查存 Mongo，到总检 PDF 存 MinIO、WebSocket/IM 推送解读，看清每个组件为何存在。",
   "principle": "知识网学习的最高境界是“**知其所以然**”——每一个中间件都不是为了堆砌技术名词而存在，而是解决体检业务链条上某一个具体环节的痛点。下面跟随一位真实用户“李先生”的体检旅程，走通整套架构的数据流转：\n\n**第 1 步：套餐浏览与预约下单（名额扣减战）**\n- 李先生在小程序浏览“父母孝心尊享套餐”。套餐详情、图文介绍从哪来？静态宣传大图从 **MinIO**（私有/签名 URL 加载 `meinian-package-images` 桶）拉取；套餐规则、价格与可约排期表存 **MySQL**（经 Proxy → HAProxy → 读写分离走异步只读副本 `read_a1` 等读取，分流读压力）。\n- 点击“立即预约某月 1 日”：\n  1) Nginx `limit_req` 防刷拦截异常频繁请求；\n  2) Spring Boot 执行 **Redis Lua 脚本** 原子预扣该日期名额（`DECR` 库存 + `SADD` 用户防重），扣减失败直接提示“已约满”，不碰 MySQL；\n  3) Redis 扣成功，开启 MySQL 事务在 **MGR PRIMARY（当前写主）** 插入 `appointment` 预约单（状态 `PENDING_PAY` 待支付）和预扣流水，提交成功返回订单号。若 MySQL 插单失败则执行 Redis 补偿 Lua 回补名额（保证一致性）。\n\n**第 2 步：微信支付与状态流转**\n- 前端调起微信 JSAPI 支付，后端调微信支付下单接口（此时需要外网！所以 `app` 挂载在 `app-net` 网络可访问外网，而 `data-net` 内网纯内隔离）获取 `prepay_id` 返回给小程序。\n- 微信支付成功后，微信服务器异步回调后端支付通知接口（`POST /api/pay/wechat/notify`）：\n  - 后端验证回调签名（APIv3 平台证书公钥验签防伪造支付成功回调！）+ **幂等处理**（根据微信支付流水号唯一键或订单状态机判断是否已处理过，微信最多会重复回调通知多次，不能重复加名额或重复发短信）；\n  - 事务内把 MySQL 预约单更新为 `BOOKED`（已预约成功），写支付流水表。这里 Proxy 的 `transactionalReadQueryStrategy: PRIMARY` 保证事务内查询走的是主库最新状态。\n  - 若用户在 15 分钟内未支付，定时任务关单并回补 Redis 名额。\n\n**第 3 步：到店签到、身份证读卡与分诊导诊**\n- 体检当天李先生到美年门店前台，前台放身份证在读卡器上。读卡器本地服务通过 WebSocket（`/ws/reader` 经 Nginx `Upgrade` 转发到 Spring Boot）实时把身份证信息推给医生工作台页面（自动填表免手敲身份证号）。\n- 医生/护士在系统里核对签到，预约单状态变更为 `CHECKED_IN`（已签到），生成各科室导检队列。\n\n**第 4 步：各科室检查与结果记录（文档库主场）**\n- 李先生依次去抽血（血常规）、心电图、彩超室。每个科室医生做完检查后，在自己的工作站填写结果（几十个动态指标 + 结论 + 影像关键描述）。\n- 这些数据结构差异大、更新频次低（每个科室做一次保存一次）、读的时候按科室整块读取——写入 **MongoDB 副本集 `rs0`**（业务库 `mnd_health`），按 `{appointmentId, deptCode}` 存为 BSON 文档。副本集用 keyFile 内认证、`w:majority` 保证结果不丢，读写关注保证医生刚保存完刷新就能看到最新结果。\n- MySQL 预约单里的“科室完成进度计数/流程节点状态”同步做轻量更新（如 `completed_dept_count` 加 1）用于流程状态跟踪。\n\n**第 5 步：总检签发报告 PDF 与安全下载**\n- 所有科室做完（MySQL 标记检查完毕），总检医生综合各科室结果（从 Mongo 查询汇总）给出总检结论。\n- 后端使用 PDF 渲染引擎（如 iText / OpenPDF / Flying Saucer）生成带医生电子签章的图片和正式体检报告 **PDF 文件**，上传至 **MinIO** 私有桶 `meinian-reports`（开启版本控制，防止重签覆盖丢失历史）。\n- 上传成功后，把 PDF 在 MinIO 中的 Object Key（如 `reports/2026/12/AP8801.pdf`）写回 MySQL 报告表或 Mongo 总检记录。\n- 李先生在手机小程序上点击“查看体检报告”：\n  - 请求到达后端，后端严格鉴权确认报告属于李先生本人；\n  - 使用**外部 Public Endpoint** 生成一个 **5 分钟有效期的预签名下载 URL**（SigV4 签名）返回给小程序；\n  - 小程序直接通过 HTTPS 从 MinIO 拉取 PDF 展示，不占 Spring Boot 带宽。\n\n**第 6 步：报告解读与持续健康管理（IM 与监控）**\n- 李先生对报告上的“低密度脂蛋白偏高”有疑问，点击“在线问医生”：\n  - 应用集成 **腾讯云 IM（即时通信）** 提供稳定的消息收发（PRD 中 IM SDKAppID 配置），同时系统内部的实时状态提醒（如“您的报告已出具”弹窗推送）可通过 Spring Boot 自身的 **WebSocket `/ws/im`** 推送。\n- 整个过程中 **Prometheus** 盯着 MGR 主库健康、副本延迟、Redis 状态，若发生主库切换 `ha-controller` 秒级通过 DistSQL 改 Proxy 规则并经 ZK 广播到两个 Proxy，患者端感觉只是某一次请求慢了几百毫秒（或重试一次即成功），全程服务不中断。\n\n**全景串联总结（一句话记住每个组件的职责）**：\n- **Nginx**：HTTPS 大门、限流门卫、WebSocket 接线员；\n- **Spring Boot (app)**：业务大脑、权限守门员、事务协调者；\n- **HAProxy + ShardingSphere-Proxy**：数据库读写分流器与连接池管家，屏蔽后端主库切换；\n- **ha-controller + ZooKeeper**：高可用侦察兵与路由广播员（Monitor → DistSQL → ZK → Proxy）；\n- **MySQL MGR**：交易与资金的铁账本（强一致、RPO=0、自动选主）；\n- **异步只读副本**：读流量的泄洪渠（横向扩展、探活摘除、自动重挂）；\n- **Redis + Sentinel**：名额防超卖的毫秒级闸门（Lua 原子扣减 + 哨兵守主）；\n- **MongoDB**：科室检查报告的活页夹（灵活文档 + 副本集容灾）；\n- **MinIO**：正式报告 PDF 的金库（纠删码冗余 + 私有签名下载）。",
   "practice": "- 各组件的连接配置在 `app` 服务环境变量中全部汇聚（`docker-compose.yml:805-821`）——把这一段环境变量当作一张“应用与基础设施连接地图”来看，每个属性对应哪个存储中间件一目了然。\n- 原型与 PRD 中对应功能点可交叉参照：`docs/PRD.md`（R-01 名额规则、K1–K4 风险）与 `docs/TECH-DESIGN.md`（部署拓扑与数据流设计）。",
   "pitfalls": "- 为了简单省事把所有数据（PDF 二进制、大 JSON 检查结果、订单）全塞进 MySQL 一张或几张表：短期开发快，用户量上来后数据库备份慢、慢查询多、主从延迟高，最后依然得拆成多模存储——本方案的多模边界正是企业级实践的体现。",
   "extension": "- **数仓与运营分析扩展**：运营部门想分析“全国各门店哪个月份体检人最多、哪种异常指标检出率最高”，这种 OLAP 分析查询**千万不能直接在生产交易 MySQL/Mongo 上跑大 GROUP BY 报表**（会拖垮生产）——生产上通过 CDC 工具（如 Flink CDC / Canal 订阅 MySQL binlog、Mongo Change Streams）把数据实时增量同步到分析型数仓（ClickHouse / Doris / StarRocks），让运营在大宽表列存数仓里秒级跑统计报表而不影响一线体检业务。",
   "source": "docker-compose.yml:797-856, docs/PRD.md, docs/TECH-DESIGN.md",
   "refs": [
    "redis-lua-quota",
    "minio-private-presigned",
    "mongo-doc-model",
    "wechat-idempotency-distributed"
   ]
  },
  {
   "id": "mysql-index-transaction",
   "domain": "security",
   "title": "支撑高并发预约的 MySQL 内功：B+Tree 索引、MVCC、间隙锁与事务隔离级别",
   "level": "扩展",
   "tags": [
    "InnoDB",
    "MVCC",
    "Next-Key Lock",
    "隔离级别"
   ],
   "summary": "虽然本层主题是高可用部署，但应用能否顺畅跑在 MGR 上取决于底层索引与事务设计：聚簇索引、覆盖索引减少回表、MVCC 实现读写不互斥、唯一索引兜底防重。",
   "principle": "部署架构再先进，如果 SQL 和表结构设计一塌糊涂，主从切换再快也救不了拖垮的库。补齐 4 个 InnoDB 核心内功：\n\n**1. B+Tree 聚簇索引与二级索引回表**\n- InnoDB 表数据本身按 **主键（Primary Key）组织成 B+Tree**（聚簇索引 Clustered Index）：叶子节点存的是完整的一行数据。主键值在树中严格递增（推荐自增 BIGINT 主键或雪花 ID 趋势递增），插入时顺序追加页尾，减少页分裂（Page Split）碎片。\n- 非主键索引（普通二级索引，如 `idx_user_id(user_id)`）：叶子节点里**只存 `user_id` 和对应的主键 ID**（不存整行）。\n  - 执行 `SELECT name, status FROM appointment WHERE user_id = 100`：先查二级索引找到对应主键 ID 集合，再拿主键 ID 去聚簇索引把 `name`、`status` 所在行捞出来——这第二次查询叫 **回表（Table Lookup）**！\n  - **覆盖索引优化**：把索引建成联合索引 `(user_id, status)`，查询若只 `SELECT status`，索引里直接就有 `status` 不需要回表（Extra 显示 `Using index`），查询性能翻倍。\n  - **为什么 MGR 表强烈建议显式主键**：没有显式主键时 InnoDB 会挑第一个非空唯一索引当聚簇索引，都没有就生成隐藏的 6 字节 `ROW_ID` 列做聚簇索引——且 MGR 的写集冲突检测依赖行唯一标识，显式主键能让写入与复制回放最高效。\n\n**2. MVCC（多版本并发控制）与事务隔离级别**\nInnoDB 默认隔离级别是 **REPEATABLE READ（RR，可重复读）**（MySQL 与 Oracle 默认 READ COMMITTED 不同，MGR 组复制也要求隔离级别不能是 `READ-COMMITTED` 吗？——注意一个细节：**MySQL MGR 组复制在官方文档中要求事务隔离级别不能导致不一致，实际上 MGR 支持默认 REPEATABLE READ，不支持 SERIALIZABLE 以外的极端组合，且官方明确建议 MGR 使用默认 `REPEATABLE READ`；在 READ COMMITTED 下 binlog 格式若为 ROW 也可运行，但 MGR 早期版本要求非 READ-COMMITTED 以免不可重复读问题**——因此保持本方案默认 RR 最稳妥，不要为了优化随便把全局隔离级别改 READ COMMITTED）。\n- MVCC 核心三要素：**隐藏列 `DB_TRX_ID`（最近修改该行的事务 ID）**、**`DB_ROLL_PTR`（回滚指针，指向 undo log 历史版本链）** 与 **ReadView（读视图，包含当前活跃未提交事务 ID 列表 `m_ids`、最小活跃 ID `min_trx_id`、下一个将分配 ID `max_trx_id` 和创建者 ID `creator_trx_id`）**。\n- 快照读（普通 `SELECT`）通过 ReadView 沿着 undo log 版本链往回找：**只读“在我开启事务/生成 ReadView 之前就已经提交了”的版本**，所以普通查询**不加任何行锁**，写事务改同一行也不阻塞读——这叫 **读写不互斥**！这就是异步只读副本查报表和主库写入很少互相阻塞的底层原因。\n- 当前读（`SELECT ... FOR UPDATE`、`UPDATE`、`DELETE`）读取最新版本并加锁。\n- **RR 下可重复读的魔力**：同一事务内两次普通 `SELECT` 复用同一个 ReadView，即使别的事务改了数据并提交，第二次查出来的还是第一次看到的值（可重复读），而本事务自己更新后的行可见。\n\n**3. 行锁、间隙锁（Gap Lock）与 Next-Key Lock 防超卖**\n- InnoDB 行锁锁的是索引记录（不是锁物理行号，所以**UPDATE 没走索引会锁全表**——SQL 慢或没走索引时高并发更新预约单会把全表锁死！）：\n  比如 `UPDATE appointment SET status='X' WHERE phone='138...'` 若 `phone` 列**忘了建索引**，InnoDB 只能全表扫描，在 RR 级别下会把扫描到的每一行甚至间隙都加上锁（近似全表锁）！\n- **Next-Key Lock = 记录锁（Record Lock）+ 间隙锁（Gap Lock）**：锁住一段左开右闭区间 `(prev, current]`，防止事务 A 查询区间后事务 B 往这个区间**插入新记录（幻读 Phantom Read）**。\n- 但在“扣库存防超卖”场景，**最经典可靠的不是依赖间隙锁手写复杂逻辑，而是利用“条件原子更新 + 数据库唯一约束”兜底**：\n  1) 原子扣减：`UPDATE package_quota SET remain = remain - 1 WHERE pkg_id = 1001 AND date = '2026-12-31' AND remain > 0`——InnoDB 会对这一行加排他锁（X Lock），在事务提交前其他事务的 UPDATE 排队等待；等第二个事务拿到锁时，`remain` 已经是减过的新值，若变成 0 则 `WHERE remain > 0` 不满足，影响行数 `affected_rows = 0`，Java 代码检查 `if (affectedRows == 0) throw new SoldOutException()` 回滚——**单行 SQL 自带原子性，绝不超卖**！\n  2) 防同一用户重复预约：`ALTER TABLE appointment ADD UNIQUE KEY uk_user_pkg_date (user_id, pkg_id, appoint_date);`——**数据库唯一索引（Unique Key）是防重最坚不可摧的最后一道墙**，即使并发请求绕过了 Redis 防重和 Java 锁，同时插两条相同记录，第二条必然触发 `Duplicate entry for key 'uk_user_pkg_date'` 异常回滚，数据绝对不会重复！\n\n**4. 事务大小与长事务在 MGR 中的危害**\n- **避免大事务**：一次性 `INSERT` 10 万条历史数据、或一个事务里循环 5 分钟处理完几百个订单再提交——在 MGR 中写集和 binlog 打包发送受 `max_allowed_packet`（本方案 64M）限制，超大事务会导致网络包发送阻塞、认证超时（MGR 默认要求大事务不要过长）以及流控（Flow Control）触发让全组写入降速。\n- **长事务（Long Transaction）**：Spring `@Transactional` 方法里如果写库后还调用了外部 HTTP 接口（如调微信支付或短信网关慢接口 5 秒才返回），这 5 秒内数据库事务**一直不提交**——占着行锁不释放、阻止 undo log 清理（表膨胀）、连接池连接长期被占用！铁律：**在事务方法内只做数据库读写，绝不把远程 RPC / HTTP 调用放在 `@Transactional` 事务内部！** 正确做法是先本地事务提交，再通过事务消息/异步线程或状态补偿调外部接口。",
   "practice": "- `base-mgr.cnf` 保持 InnoDB 默认 RR 隔离级别（未乱改 transaction-isolation），`innodb_buffer_pool_size` 默认 512M（通过命令行环境变量可调大），`max_allowed_packet = 64M`。\n- `mgr_bootstrap.py:295-298` 授权 `mnd_app` 业务账号时包含了 `LOCK TABLES` 等权限但不含 `SUPER`，保证业务只能按常规事务与 SQL 规范执行；`slow_query_log = ON`、`long_query_time = 1` 把超过 1 秒的慢 SQL 记录到 `/var/lib/mysql/slow.log`，运维定期用 `mysqldumpslow` 或 pt-query-digest 分析慢日志加索引优化。",
   "pitfalls": "- 在 MyBatis 分页或查询代码里习惯性写 `SELECT * FROM appointment` 且 `WHERE` 条件写 `WHERE DATE(create_time) = '2026-12-30'`（对索引列用函数包起来）会导致**索引失效全表扫描**——应写成范围查询 `WHERE create_time >= '2026-12-30 00:00:00' AND create_time < '2026-12-31 00:00:00'`。",
   "extension": "- **Online DDL（`ALGORITHM=INPLACE, LOCK=NONE`）**：大表加字段时 MySQL 8.0 支持在线 DDL 不阻塞 DML，但在 MGR 组复制中对大表的加列若涉及表重建仍会在提交时短暂阻塞全组——生产大表变更推荐使用 `gh-ost`（GitHub 开源在线改表工具）或 `pt-online-schema-change`，并避开业务高峰期执行。",
   "source": "deploy/mysql/conf/base-mgr.cnf:20-34",
   "refs": [
    "redis-lua-quota",
    "redis-cache-consistency",
    "ss-transactional-read",
    "wechat-idempotency-distributed"
   ]
  },
  {
   "id": "wechat-idempotency-distributed",
   "domain": "security",
   "title": "微信支付回调幂等、预约订单状态机与分布式幂等设计模式",
   "level": "扩展",
   "tags": [
    "支付幂等",
    "状态机",
    "微信JSAPI",
    "本地消息表"
   ],
   "summary": "支付平台网络重试导致回调多次到达是常态而非异常。用数据库唯一键+状态机条件更新保证幂等，用本地消息表解决跨服务最终一致性，避免重复发券或重复扣库存。",
   "principle": "体检预约系统的最后一道业务安全防线，藏在“状态流转与幂等”设计里。架构层把数据库保护得再好，如果业务代码处理微信重复回调写错逻辑，照样会给一个只付了 199 元的用户开出两张 199 元的体检名额！\n\n**1. 为什么微信会重复回调？**\n微信官方文档明确说明：商户后台收到支付结果通知后，必须在规定时间内返回 HTTP 200 且响应体为 `{\"code\": \"SUCCESS\", \"message\": \"成功\"}`。如果：\n- 商户服务器处理时间太久超时未返回，或返回了非 200；\n- 微信回调发到了你的服务器，但你的服务器恰好在处理成功后、返回响应前重启崩溃（结果没送出去）；\n- 网络链路中间节点丢包；\n微信都会认为“商户还没收到通知”，于是**按一定的时间间隔（如 15s/1m/10m/30m...）反复重新发送同一条支付成功通知**，最多重试若干次。这在分布式网络中被称为 **At-Least-Once Delivery（至少一次投递语义）**——只要网络不可靠，消息“至少送达一次”就必然伴随“可能送达多次”！所以消费端**必须设计成幂等（Idempotent）**：**同一笔业务请求执行 1 次和执行 N 次的效果完全相同**。\n\n**2. 三重幂等防线设计（缺一不可）**\n以微信支付回调为例，收到解密验签通过的回调报文后：\n- **第一重：数据库唯一索引兜底**：\n  建一张支付流水表 `payment_record`，其中 `transaction_id`（微信订单号）和 `out_trade_no`（商户订单号）建立 **UNIQUE 唯一索引**。每次回调先尝试 `INSERT INTO payment_record ...`（或者记录回调通知日志表 `pay_notify_log` 对通知唯一 ID 建唯一键）——如果重复插入触发 `DuplicateKeyException`，说明这笔回调以前处理过了，**直接捕获异常并返回微信 SUCCESS 告诉微信“我收到了别再发了”**，后续加库存逻辑根本不执行！\n  为什么用唯一索引拦截而不只是先 `SELECT` 查一下有没有记录？因为两个重复的回调请求可能**同时到达两台不同的 `app` 容器**，两个线程同时 `SELECT` 都查不到记录然后都去执行入账！唯一索引把检查与插入合并成一条原子 SQL，并发下只有一条能插入成功，另一条直接报错回滚——**数据库唯一键才是真正的分布式互斥锁**（比 Redis 分布式锁更可靠，因为它和业务写入在同一事务里！）。\n- **第二重：订单状态机（State Machine）驱动**：\n  体检订单的生命周期是有严格方向性的，不能乱跳：\n  ```\n  创建订单 PENDING_PAY(待支付)\n      ├──支付成功回调──> PAID / BOOKED(已支付/已预约)\n      └──超时未支付────> CANCELLED_TIMEOUT(超时取消)\n  BOOKED ──到店签到──> CHECKED_IN(已签到)\n  CHECKED_IN ──全部科室完成──> COMPLETED(体检完成，出具报告)\n  PENDING_PAY/BOOKED ──用户申请退款──> REFUNDING ──退款回调──> REFUNDED\n  ```\n  更新 SQL 使用 **带前置状态条件的 CAS（Compare-And-Swap）乐观锁式更新**：\n  ```sql\n  UPDATE appointment\n  SET status = 'BOOKED', pay_time = NOW()\n  WHERE order_no = 'MND20261230001' AND status = 'PENDING_PAY';\n  ```\n  如果当前订单已经是 `BOOKED` 状态，这条 SQL 的 `WHERE status = 'PENDING_PAY'` 匹配不到行，`affected_rows = 0`——业务代码看到影响行数为 0 就知道“这笔订单已经被处理成已预约了，是重复回调”，直接忽略后续逻辑并返回成功！\n  - **对比反例**：如果写成 `SET status = 'BOOKED' WHERE order_no = ...` 不带 `AND status = 'PENDING_PAY'`，假如用户先申请了退款已进入 `REFUNDING` 状态，此时微信一笔延迟的支付回调姗姗来迟，不带状态条件的 UPDATE 就会把订单**从“退款中”硬生生改回“已预约”**——钱退了名额却占了，严重财务漏洞！状态机条件更新就是防止这种“过期消息覆盖新状态（ABA / 状态回退）”问题的核心武器。\n- **第三重：并发锁粒度与事务边界**：\n  回调处理逻辑包在一个简短的 `@Transactional` 方法里：先插流水唯一记录（拿唯一约束锁）→ 条件更新订单状态 → 触发后续站内信通知（放在事务提交后的 `TransactionSynchronization.afterCommit` 钩子里异步发，不在事务内调外部接口）。若后续业务失败抛异常，整个事务（含流水插入）一起回滚，下次微信重试时可以重新完整执行。\n\n**3. 本地消息表模式（解决“扣名额/支付”跨组件的最终一致性）**\n在 `redis-cache-consistency` 和 `mongo-doc-model` 里都提到过跨 MySQL 与其他存储的一致性。除了人工 try-catch 补偿，工业界经典标准解法是 **本地消息表（Transactional Outbox Pattern，事务发件箱模式）**：\n- 在同一个本地 MySQL 事务里，既更新业务表（如订单改为已支付），又往一张 `local_message`（本地消息表）插入一条待发送消息记录（类型 `INIT_MONGO_EXAM_PROFILE`，状态 `PENDING`）——因为两条 SQL 在同一个 InnoDB 本地事务里，**要么一起成功，要么一起回滚，绝不会出现“业务改了但消息没记上”的不一致！**\n- 事务提交后，后台有一个定时任务（或独立线程池）扫描 `local_message` 表中状态为 `PENDING` 的消息，调用目标服务（如往 MongoDB 创建档案文档、同步缓存名额），成功后把消息状态改为 `SENT`；失败则累加 `retry_count` 过一会再重试（幂等消费保证重试安全）。\n- 优点：完全不依赖昂贵的分布式事务框架（Seata 等）就能实现高可靠的跨系统最终一致性，数据库不垮消息就永不丢！Kafka/RocketMQ 在生产中也常配合事务消息或 Outbox 模式落地。",
   "practice": "- 支付与外部参数入口：`docker-compose.yml:822-824` 预置了 `WECHAT_PAY_MCH_ID`（商户号）、`WECHAT_PAY_APP_ID`、`TENCENT_IM_SDK_APP_ID` 环境变量（生产还需补充微信 APIv3 密钥和商户私钥证书 secret，且严格禁止放进 Git）。\n- 状态查询读一致性：配合 Proxy `transactionalReadQueryStrategy: PRIMARY` 与事务内查询，避免支付回调刚更新完读从库拿到旧状态重复处理。",
   "pitfalls": "- 忽略回调报文的**签名校验**直接解析 `out_trade_no` 和金额更新订单：攻击者知道你的回调 URL 后，直接用 `curl` POST 一个伪造的“支付成功” JSON（金额填 0.01 或订单号填别人的）把待支付订单改成已支付！微信支付 APIv3 回调必须先验证 HTTP 头里的 `Wechatpay-Signature`（使用微信平台证书公钥验签）并解密 `resource.ciphertext`（用 APIv3 密钥 AES-256-GCM 解密），并且核对解密后的 `amount.total`（订单实付金额，单位为分）是否等于数据库里该订单的应付金额（**防金额篡改校验**——防止用户把 1999 元的套餐改成 1 分钱支付成功！）。",
   "extension": "- **退款幂等与逆向流程**：退款（调用微信退款 API）同样需要幂等——给每次退款生成唯一 `out_refund_no`（商户退款单号），退款回调或主动查询退款结果时也按状态机流转（`REFUNDING` → `REFUNDED`），退款成功后才在事务里把释放的名额通过 Lua 回补到 Redis（先改 DB 状态再异步回补缓存，并记录 Outbox 任务保证回补一定送达）。",
   "source": "docker-compose.yml:822-824, deploy/shardingsphere/conf/database-mnd.yaml",
   "refs": [
    "redis-cache-consistency",
    "mysql-index-transaction",
    "meinian-data-architecture",
    "ss-transactional-read"
   ]
  }
 ],
 "edges": [
  [
   "alertmanager-routing",
   "grafana-provisioning"
  ],
  [
   "alertmanager-routing",
   "ha-signature-idempotent"
  ],
  [
   "alertmanager-routing",
   "node-exporter-cgroup"
  ],
  [
   "alertmanager-routing",
   "observability-3pillars"
  ],
  [
   "alertmanager-routing",
   "prometheus-pull-model"
  ],
  [
   "cap-theorem-ha",
   "ha-fencing-flapping"
  ],
  [
   "cap-theorem-ha",
   "ha-read-degradation"
  ],
  [
   "cap-theorem-ha",
   "minio-erasure-coding"
  ],
  [
   "cap-theorem-ha",
   "mongo-rs-election"
  ],
  [
   "cap-theorem-ha",
   "mongo-write-concern-read"
  ],
  [
   "cap-theorem-ha",
   "multi-host-production"
  ],
  [
   "cap-theorem-ha",
   "mysql-consistency-level"
  ],
  [
   "cap-theorem-ha",
   "mysql-paxos-xcom"
  ],
  [
   "cap-theorem-ha",
   "redis-sentinel-sdown-odown"
  ],
  [
   "cap-theorem-ha",
   "zk-ensemble-quorum"
  ],
  [
   "compose-depends-on",
   "compose-profiles"
  ],
  [
   "compose-depends-on",
   "compose-yaml-merge"
  ],
  [
   "compose-depends-on",
   "container-entrypoint"
  ],
  [
   "compose-depends-on",
   "haproxy-health-balance"
  ],
  [
   "compose-depends-on",
   "mongo-init-idempotent"
  ],
  [
   "compose-depends-on",
   "mysqld-exporter"
  ],
  [
   "compose-depends-on",
   "zk-ensemble-quorum"
  ],
  [
   "compose-dns-resolver",
   "compose-networks"
  ],
  [
   "compose-dns-resolver",
   "ha-replica-repoint"
  ],
  [
   "compose-dns-resolver",
   "mongo-rs-election"
  ],
  [
   "compose-dns-resolver",
   "mysql-paxos-xcom"
  ],
  [
   "compose-dns-resolver",
   "nginx-dynamic-dns"
  ],
  [
   "compose-dns-resolver",
   "redis-startup-topology-check"
  ],
  [
   "compose-networks",
   "compose-volumes-tmpfs"
  ],
  [
   "compose-networks",
   "l4-vs-l7-proxy"
  ],
  [
   "compose-networks",
   "redis-sentinel-sdown-odown"
  ],
  [
   "compose-networks",
   "security-defense-depth"
  ],
  [
   "compose-profiles",
   "compose-yaml-merge"
  ],
  [
   "compose-profiles",
   "mysqld-exporter"
  ],
  [
   "compose-profiles",
   "nginx-dynamic-dns"
  ],
  [
   "compose-volumes-tmpfs",
   "container-limits-security"
  ],
  [
   "compose-volumes-tmpfs",
   "docker-secrets"
  ],
  [
   "compose-volumes-tmpfs",
   "mongo-keyfile-auth"
  ],
  [
   "compose-volumes-tmpfs",
   "redis-memory-aof-buf"
  ],
  [
   "compose-volumes-tmpfs",
   "redis-persistence-rdb-aof"
  ],
  [
   "compose-volumes-tmpfs",
   "redis-sentinel-persist-client"
  ],
  [
   "compose-yaml-merge",
   "container-entrypoint"
  ],
  [
   "compose-yaml-merge",
   "container-limits-security"
  ],
  [
   "compose-yaml-merge",
   "mongo-init-idempotent"
  ],
  [
   "compose-yaml-merge",
   "mongo-user-authsource"
  ],
  [
   "compose-yaml-merge",
   "redis-sentinel-persist-client"
  ],
  [
   "configtree-spring",
   "docker-secrets"
  ],
  [
   "configtree-spring",
   "mongo-user-authsource"
  ],
  [
   "configtree-spring",
   "redis-sentinel-persist-client"
  ],
  [
   "configtree-spring",
   "security-secret-lifecycle"
  ],
  [
   "container-entrypoint",
   "container-limits-security"
  ],
  [
   "container-entrypoint",
   "minio-image-supply-chain"
  ],
  [
   "container-entrypoint",
   "mongo-keyfile-auth"
  ],
  [
   "container-entrypoint",
   "mysql-innodb-mgr-constraints"
  ],
  [
   "container-entrypoint",
   "redis-sentinel-persist-client"
  ],
  [
   "container-entrypoint",
   "redis-startup-topology-check"
  ],
  [
   "container-entrypoint",
   "security-defense-depth"
  ],
  [
   "container-limits-security",
   "mysql-innodb-mgr-constraints"
  ],
  [
   "container-limits-security",
   "nginx-ratelimit-headers"
  ],
  [
   "container-limits-security",
   "node-exporter-cgroup"
  ],
  [
   "container-limits-security",
   "observability-3pillars"
  ],
  [
   "container-limits-security",
   "redis-memory-aof-buf"
  ],
  [
   "container-limits-security",
   "redis-noeviction"
  ],
  [
   "container-limits-security",
   "security-defense-depth"
  ],
  [
   "container-limits-security",
   "ss-pool-failfast"
  ],
  [
   "disaster-recovery-backup",
   "minio-erasure-coding"
  ],
  [
   "disaster-recovery-backup",
   "minio-erasure-set-pools"
  ],
  [
   "disaster-recovery-backup",
   "minio-image-supply-chain"
  ],
  [
   "disaster-recovery-backup",
   "minio-versioning-iam"
  ],
  [
   "disaster-recovery-backup",
   "multi-host-production"
  ],
  [
   "disaster-recovery-backup",
   "mysql-consistency-level"
  ],
  [
   "disaster-recovery-backup",
   "security-secret-lifecycle"
  ],
  [
   "docker-secrets",
   "grafana-provisioning"
  ],
  [
   "docker-secrets",
   "mongo-keyfile-auth"
  ],
  [
   "docker-secrets",
   "mysqld-exporter"
  ],
  [
   "docker-secrets",
   "security-defense-depth"
  ],
  [
   "docker-secrets",
   "security-secret-lifecycle"
  ],
  [
   "docker-secrets",
   "ss-5-5-config-layout"
  ],
  [
   "grafana-provisioning",
   "observability-3pillars"
  ],
  [
   "grafana-provisioning",
   "prometheus-pull-model"
  ],
  [
   "ha-fencing-flapping",
   "ha-read-degradation"
  ],
  [
   "ha-fencing-flapping",
   "ha-replica-healthcheck"
  ],
  [
   "ha-fencing-flapping",
   "ha-signature-idempotent"
  ],
  [
   "ha-fencing-flapping",
   "mysql-gtid-superset"
  ],
  [
   "ha-fencing-flapping",
   "mysql-paxos-xcom"
  ],
  [
   "ha-primary-discovery",
   "ha-reconcile-loop"
  ],
  [
   "ha-primary-discovery",
   "mysql-innodb-mgr-constraints"
  ],
  [
   "ha-primary-discovery",
   "mysql-paxos-xcom"
  ],
  [
   "ha-primary-discovery",
   "mysql-single-primary"
  ],
  [
   "ha-read-degradation",
   "ha-replica-healthcheck"
  ],
  [
   "ha-read-degradation",
   "mysql-async-replica-readonly"
  ],
  [
   "ha-read-degradation",
   "ss-pool-failfast"
  ],
  [
   "ha-read-degradation",
   "ss-rws-rule-55"
  ],
  [
   "ha-read-degradation",
   "ss-transactional-read"
  ],
  [
   "ha-reconcile-loop",
   "ha-replica-healthcheck"
  ],
  [
   "ha-reconcile-loop",
   "ha-signature-idempotent"
  ],
  [
   "ha-reconcile-loop",
   "ss-cluster-mode-zk"
  ],
  [
   "ha-reconcile-loop",
   "ss-distsql"
  ],
  [
   "ha-reconcile-loop",
   "ss-logic-db-storage-unit"
  ],
  [
   "ha-replica-healthcheck",
   "ha-replica-repoint"
  ],
  [
   "ha-replica-healthcheck",
   "mysql-async-replica-readonly"
  ],
  [
   "ha-replica-repoint",
   "mysql-async-replica-readonly"
  ],
  [
   "ha-replica-repoint",
   "mysql-distributed-recovery"
  ],
  [
   "ha-replica-repoint",
   "mysql-gtid-principle"
  ],
  [
   "ha-signature-idempotent",
   "node-exporter-cgroup"
  ],
  [
   "ha-signature-idempotent",
   "observability-3pillars"
  ],
  [
   "ha-signature-idempotent",
   "ss-distsql"
  ],
  [
   "haproxy-health-balance",
   "l4-vs-l7-proxy"
  ],
  [
   "haproxy-health-balance",
   "prometheus-pull-model"
  ],
  [
   "haproxy-health-balance",
   "ss-pool-failfast"
  ],
  [
   "haproxy-health-balance",
   "ss-proxy-vs-jdbc"
  ],
  [
   "l4-vs-l7-proxy",
   "nginx-https-hsts"
  ],
  [
   "l4-vs-l7-proxy",
   "ss-proxy-vs-jdbc"
  ],
  [
   "meinian-data-architecture",
   "minio-private-presigned"
  ],
  [
   "meinian-data-architecture",
   "mongo-doc-model"
  ],
  [
   "meinian-data-architecture",
   "multi-host-production"
  ],
  [
   "meinian-data-architecture",
   "nginx-websocket"
  ],
  [
   "meinian-data-architecture",
   "redis-lua-quota"
  ],
  [
   "meinian-data-architecture",
   "wechat-idempotency-distributed"
  ],
  [
   "minio-erasure-coding",
   "minio-erasure-set-pools"
  ],
  [
   "minio-erasure-coding",
   "minio-why-s3"
  ],
  [
   "minio-erasure-set-pools",
   "multi-host-production"
  ],
  [
   "minio-image-supply-chain",
   "security-defense-depth"
  ],
  [
   "minio-image-supply-chain",
   "ss-pool-failfast"
  ],
  [
   "minio-private-presigned",
   "minio-sigv4-host-pitfall"
  ],
  [
   "minio-private-presigned",
   "minio-versioning-iam"
  ],
  [
   "minio-private-presigned",
   "minio-why-s3"
  ],
  [
   "minio-private-presigned",
   "security-defense-depth"
  ],
  [
   "minio-sigv4-host-pitfall",
   "minio-why-s3"
  ],
  [
   "minio-sigv4-host-pitfall",
   "nginx-https-hsts"
  ],
  [
   "minio-sigv4-host-pitfall",
   "nginx-ratelimit-headers"
  ],
  [
   "minio-versioning-iam",
   "security-defense-depth"
  ],
  [
   "minio-versioning-iam",
   "security-secret-lifecycle"
  ],
  [
   "minio-why-s3",
   "mongo-doc-model"
  ],
  [
   "mongo-doc-model",
   "mongo-rs-election"
  ],
  [
   "mongo-doc-model",
   "mongo-write-concern-read"
  ],
  [
   "mongo-init-idempotent",
   "mongo-user-authsource"
  ],
  [
   "mongo-init-idempotent",
   "security-sql-injection-ident"
  ],
  [
   "mongo-keyfile-auth",
   "mongo-user-authsource"
  ],
  [
   "mongo-rs-election",
   "mongo-write-concern-read"
  ],
  [
   "mongo-rs-election",
   "mysql-single-primary"
  ],
  [
   "mongo-user-authsource",
   "security-sql-injection-ident"
  ],
  [
   "mongo-write-concern-read",
   "mysql-consistency-level"
  ],
  [
   "mysql-async-replica-readonly",
   "mysql-repl-evolution"
  ],
  [
   "mysql-consistency-level",
   "mysql-innodb-mgr-constraints"
  ],
  [
   "mysql-consistency-level",
   "mysql-paxos-xcom"
  ],
  [
   "mysql-consistency-level",
   "mysql-repl-evolution"
  ],
  [
   "mysql-consistency-level",
   "mysql-single-primary"
  ],
  [
   "mysql-consistency-level",
   "ss-rws-rule-55"
  ],
  [
   "mysql-consistency-level",
   "ss-transactional-read"
  ],
  [
   "mysql-distributed-recovery",
   "mysql-gtid-principle"
  ],
  [
   "mysql-distributed-recovery",
   "mysql-sqllogbin-account"
  ],
  [
   "mysql-gtid-principle",
   "mysql-gtid-superset"
  ],
  [
   "mysql-gtid-principle",
   "mysql-sqllogbin-account"
  ],
  [
   "mysql-gtid-superset",
   "mysql-paxos-xcom"
  ],
  [
   "mysql-gtid-superset",
   "mysql-sqllogbin-account"
  ],
  [
   "mysql-index-transaction",
   "mysql-innodb-mgr-constraints"
  ],
  [
   "mysql-index-transaction",
   "redis-cache-consistency"
  ],
  [
   "mysql-index-transaction",
   "redis-lua-quota"
  ],
  [
   "mysql-index-transaction",
   "ss-transactional-read"
  ],
  [
   "mysql-index-transaction",
   "wechat-idempotency-distributed"
  ],
  [
   "mysql-innodb-mgr-constraints",
   "ss-pool-failfast"
  ],
  [
   "mysql-paxos-xcom",
   "mysql-repl-evolution"
  ],
  [
   "mysql-paxos-xcom",
   "mysql-single-primary"
  ],
  [
   "mysql-paxos-xcom",
   "zk-ensemble-quorum"
  ],
  [
   "mysql-repl-evolution",
   "mysql-single-primary"
  ],
  [
   "mysql-single-primary",
   "ss-logic-db-storage-unit"
  ],
  [
   "mysql-sqllogbin-account",
   "security-sql-injection-ident"
  ],
  [
   "mysqld-exporter",
   "prometheus-pull-model"
  ],
  [
   "mysqld-exporter",
   "security-defense-depth"
  ],
  [
   "nginx-dynamic-dns",
   "nginx-https-hsts"
  ],
  [
   "nginx-dynamic-dns",
   "nginx-ratelimit-headers"
  ],
  [
   "nginx-dynamic-dns",
   "nginx-websocket"
  ],
  [
   "nginx-https-hsts",
   "nginx-ratelimit-headers"
  ],
  [
   "nginx-https-hsts",
   "security-defense-depth"
  ],
  [
   "nginx-ratelimit-headers",
   "nginx-websocket"
  ],
  [
   "nginx-ratelimit-headers",
   "redis-lua-quota"
  ],
  [
   "node-exporter-cgroup",
   "prometheus-pull-model"
  ],
  [
   "observability-3pillars",
   "prometheus-pull-model"
  ],
  [
   "redis-cache-consistency",
   "redis-lua-quota"
  ],
  [
   "redis-cache-consistency",
   "redis-noeviction"
  ],
  [
   "redis-cache-consistency",
   "redis-persistence-rdb-aof"
  ],
  [
   "redis-cache-consistency",
   "wechat-idempotency-distributed"
  ],
  [
   "redis-lua-quota",
   "redis-noeviction"
  ],
  [
   "redis-memory-aof-buf",
   "redis-noeviction"
  ],
  [
   "redis-memory-aof-buf",
   "redis-persistence-rdb-aof"
  ],
  [
   "redis-persistence-rdb-aof",
   "redis-replication-psync"
  ],
  [
   "redis-replication-psync",
   "redis-sentinel-failover-flow"
  ],
  [
   "redis-replication-psync",
   "redis-startup-topology-check"
  ],
  [
   "redis-sentinel-failover-flow",
   "redis-sentinel-persist-client"
  ],
  [
   "redis-sentinel-failover-flow",
   "redis-sentinel-sdown-odown"
  ],
  [
   "redis-sentinel-failover-flow",
   "redis-startup-topology-check"
  ],
  [
   "redis-sentinel-sdown-odown",
   "redis-startup-topology-check"
  ],
  [
   "security-defense-depth",
   "security-secret-lifecycle"
  ],
  [
   "security-defense-depth",
   "security-sql-injection-ident"
  ],
  [
   "security-sql-injection-ident",
   "ss-distsql"
  ],
  [
   "ss-5-5-config-layout",
   "ss-cluster-mode-zk"
  ],
  [
   "ss-5-5-config-layout",
   "ss-distsql"
  ],
  [
   "ss-5-5-config-layout",
   "ss-rws-rule-55"
  ],
  [
   "ss-cluster-mode-zk",
   "ss-distsql"
  ],
  [
   "ss-cluster-mode-zk",
   "zk-ensemble-quorum"
  ],
  [
   "ss-distsql",
   "ss-rws-rule-55"
  ],
  [
   "ss-logic-db-storage-unit",
   "ss-proxy-vs-jdbc"
  ],
  [
   "ss-logic-db-storage-unit",
   "ss-rws-rule-55"
  ],
  [
   "ss-pool-failfast",
   "ss-proxy-vs-jdbc"
  ],
  [
   "ss-pool-failfast",
   "ss-rws-rule-55"
  ],
  [
   "ss-rws-rule-55",
   "ss-transactional-read"
  ],
  [
   "ss-transactional-read",
   "wechat-idempotency-distributed"
  ]
 ],
 "reverseRefs": {
  "compose-profiles": [
   "compose-yaml-merge",
   "compose-depends-on",
   "nginx-dynamic-dns"
  ],
  "compose-depends-on": [
   "compose-yaml-merge",
   "compose-profiles",
   "zk-ensemble-quorum",
   "mongo-init-idempotent",
   "haproxy-health-balance",
   "mysqld-exporter"
  ],
  "container-entrypoint": [
   "compose-yaml-merge",
   "compose-depends-on",
   "redis-sentinel-persist-client",
   "redis-startup-topology-check",
   "mongo-keyfile-auth",
   "minio-image-supply-chain"
  ],
  "container-limits-security": [
   "compose-yaml-merge",
   "compose-volumes-tmpfs",
   "container-entrypoint",
   "mysql-innodb-mgr-constraints",
   "redis-noeviction",
   "redis-memory-aof-buf",
   "observability-3pillars",
   "node-exporter-cgroup"
  ],
  "compose-yaml-merge": [
   "compose-profiles",
   "container-entrypoint",
   "redis-sentinel-persist-client",
   "mongo-init-idempotent",
   "mongo-user-authsource"
  ],
  "mysqld-exporter": [
   "compose-profiles",
   "compose-depends-on",
   "prometheus-pull-model"
  ],
  "mongo-init-idempotent": [
   "compose-depends-on",
   "security-sql-injection-ident"
  ],
  "compose-dns-resolver": [
   "compose-networks",
   "ha-replica-repoint",
   "redis-startup-topology-check",
   "mongo-rs-election",
   "nginx-dynamic-dns"
  ],
  "security-defense-depth": [
   "compose-networks",
   "container-entrypoint",
   "container-limits-security",
   "minio-private-presigned",
   "minio-versioning-iam",
   "minio-image-supply-chain",
   "nginx-https-hsts",
   "mysqld-exporter",
   "security-secret-lifecycle",
   "security-sql-injection-ident"
  ],
  "l4-vs-l7-proxy": [
   "compose-networks",
   "ss-proxy-vs-jdbc",
   "haproxy-health-balance"
  ],
  "compose-volumes-tmpfs": [
   "compose-networks",
   "docker-secrets",
   "redis-memory-aof-buf",
   "redis-persistence-rdb-aof",
   "redis-sentinel-persist-client",
   "mongo-keyfile-auth"
  ],
  "compose-networks": [
   "compose-dns-resolver",
   "redis-sentinel-sdown-odown",
   "l4-vs-l7-proxy",
   "security-defense-depth"
  ],
  "nginx-dynamic-dns": [
   "compose-dns-resolver",
   "nginx-https-hsts",
   "nginx-websocket",
   "nginx-ratelimit-headers"
  ],
  "mysql-paxos-xcom": [
   "compose-dns-resolver",
   "mysql-repl-evolution",
   "mysql-single-primary",
   "mysql-gtid-superset",
   "mysql-consistency-level",
   "zk-ensemble-quorum",
   "ha-primary-discovery",
   "ha-fencing-flapping"
  ],
  "ha-replica-repoint": [
   "compose-dns-resolver",
   "mysql-gtid-principle",
   "mysql-distributed-recovery",
   "mysql-async-replica-readonly",
   "ha-replica-healthcheck"
  ],
  "docker-secrets": [
   "compose-volumes-tmpfs",
   "configtree-spring",
   "ss-5-5-config-layout",
   "mongo-keyfile-auth",
   "mysqld-exporter",
   "grafana-provisioning",
   "security-defense-depth",
   "security-secret-lifecycle"
  ],
  "mongo-keyfile-auth": [
   "compose-volumes-tmpfs",
   "docker-secrets",
   "mongo-user-authsource"
  ],
  "redis-memory-aof-buf": [
   "compose-volumes-tmpfs",
   "container-limits-security",
   "redis-noeviction",
   "redis-persistence-rdb-aof"
  ],
  "configtree-spring": [
   "docker-secrets",
   "mongo-user-authsource",
   "security-secret-lifecycle"
  ],
  "security-secret-lifecycle": [
   "docker-secrets",
   "configtree-spring",
   "minio-versioning-iam",
   "security-defense-depth",
   "disaster-recovery-backup"
  ],
  "mongo-user-authsource": [
   "configtree-spring",
   "mongo-init-idempotent",
   "mongo-keyfile-auth"
  ],
  "redis-sentinel-persist-client": [
   "configtree-spring",
   "redis-sentinel-failover-flow"
  ],
  "mysql-innodb-mgr-constraints": [
   "container-entrypoint",
   "mysql-consistency-level",
   "ss-pool-failfast",
   "ha-primary-discovery"
  ],
  "ss-pool-failfast": [
   "container-limits-security",
   "mysql-innodb-mgr-constraints",
   "ss-proxy-vs-jdbc",
   "minio-image-supply-chain",
   "haproxy-health-balance"
  ],
  "nginx-ratelimit-headers": [
   "container-limits-security",
   "redis-lua-quota",
   "minio-sigv4-host-pitfall",
   "nginx-https-hsts",
   "nginx-dynamic-dns",
   "nginx-websocket"
  ],
  "mysql-single-primary": [
   "mysql-repl-evolution",
   "mysql-paxos-xcom",
   "ss-logic-db-storage-unit",
   "ha-primary-discovery",
   "mongo-rs-election"
  ],
  "mysql-consistency-level": [
   "mysql-repl-evolution",
   "mysql-single-primary",
   "mysql-innodb-mgr-constraints",
   "ss-rws-rule-55",
   "ss-transactional-read",
   "cap-theorem-ha",
   "mongo-write-concern-read",
   "disaster-recovery-backup"
  ],
  "mysql-async-replica-readonly": [
   "mysql-repl-evolution",
   "ha-replica-healthcheck",
   "ha-read-degradation"
  ],
  "mysql-repl-evolution": [
   "mysql-paxos-xcom",
   "mysql-async-replica-readonly"
  ],
  "zk-ensemble-quorum": [
   "mysql-paxos-xcom",
   "ss-cluster-mode-zk"
  ],
  "cap-theorem-ha": [
   "mysql-paxos-xcom",
   "mysql-consistency-level",
   "zk-ensemble-quorum",
   "ha-read-degradation",
   "ha-fencing-flapping",
   "redis-sentinel-sdown-odown",
   "mongo-rs-election",
   "mongo-write-concern-read",
   "minio-erasure-coding",
   "multi-host-production"
  ],
  "ha-primary-discovery": [
   "mysql-single-primary",
   "ha-reconcile-loop"
  ],
  "mysql-gtid-superset": [
   "mysql-gtid-principle",
   "mysql-sqllogbin-account"
  ],
  "mysql-sqllogbin-account": [
   "mysql-gtid-principle",
   "mysql-gtid-superset",
   "mysql-distributed-recovery",
   "security-sql-injection-ident"
  ],
  "mysql-distributed-recovery": [
   "mysql-gtid-principle",
   "mysql-sqllogbin-account",
   "ha-replica-repoint"
  ],
  "mysql-gtid-principle": [
   "mysql-gtid-superset",
   "mysql-distributed-recovery",
   "mysql-sqllogbin-account",
   "ha-replica-repoint"
  ],
  "ha-fencing-flapping": [
   "mysql-gtid-superset",
   "ha-replica-healthcheck",
   "ha-read-degradation"
  ],
  "ss-transactional-read": [
   "mysql-consistency-level",
   "ss-rws-rule-55",
   "mysql-index-transaction",
   "wechat-idempotency-distributed"
  ],
  "security-sql-injection-ident": [
   "mysql-sqllogbin-account",
   "ss-distsql",
   "mongo-init-idempotent",
   "mongo-user-authsource"
  ],
  "mysql-index-transaction": [
   "mysql-innodb-mgr-constraints",
   "ss-transactional-read",
   "redis-lua-quota",
   "redis-cache-consistency",
   "wechat-idempotency-distributed"
  ],
  "ha-replica-healthcheck": [
   "mysql-async-replica-readonly",
   "ha-reconcile-loop",
   "ha-replica-repoint",
   "ha-read-degradation",
   "ha-fencing-flapping"
  ],
  "ha-read-degradation": [
   "mysql-async-replica-readonly",
   "ss-rws-rule-55",
   "ss-transactional-read",
   "ss-pool-failfast",
   "ha-replica-healthcheck",
   "cap-theorem-ha"
  ],
  "ss-rws-rule-55": [
   "ss-logic-db-storage-unit",
   "ss-5-5-config-layout",
   "ss-transactional-read",
   "ss-distsql",
   "ss-pool-failfast"
  ],
  "ha-reconcile-loop": [
   "ss-logic-db-storage-unit",
   "ss-cluster-mode-zk",
   "ha-primary-discovery",
   "ha-signature-idempotent"
  ],
  "ss-proxy-vs-jdbc": [
   "ss-logic-db-storage-unit",
   "ss-pool-failfast",
   "l4-vs-l7-proxy"
  ],
  "ss-logic-db-storage-unit": [
   "ss-proxy-vs-jdbc"
  ],
  "haproxy-health-balance": [
   "ss-proxy-vs-jdbc",
   "l4-vs-l7-proxy"
  ],
  "ss-cluster-mode-zk": [
   "ss-5-5-config-layout",
   "ss-distsql",
   "zk-ensemble-quorum"
  ],
  "ss-distsql": [
   "ss-5-5-config-layout",
   "ss-rws-rule-55",
   "ss-cluster-mode-zk",
   "ha-reconcile-loop",
   "ha-signature-idempotent",
   "security-sql-injection-ident"
  ],
  "ss-5-5-config-layout": [
   "ss-cluster-mode-zk",
   "ss-distsql"
  ],
  "ha-signature-idempotent": [
   "ha-reconcile-loop",
   "ha-fencing-flapping",
   "node-exporter-cgroup",
   "alertmanager-routing"
  ],
  "observability-3pillars": [
   "ha-signature-idempotent",
   "prometheus-pull-model",
   "grafana-provisioning"
  ],
  "alertmanager-routing": [
   "ha-signature-idempotent",
   "observability-3pillars",
   "prometheus-pull-model",
   "node-exporter-cgroup",
   "grafana-provisioning"
  ],
  "redis-sentinel-sdown-odown": [
   "cap-theorem-ha",
   "redis-sentinel-failover-flow",
   "redis-startup-topology-check"
  ],
  "mongo-rs-election": [
   "cap-theorem-ha",
   "mongo-doc-model",
   "mongo-write-concern-read"
  ],
  "redis-noeviction": [
   "redis-lua-quota",
   "redis-memory-aof-buf"
  ],
  "redis-cache-consistency": [
   "redis-lua-quota",
   "redis-noeviction",
   "redis-persistence-rdb-aof",
   "mysql-index-transaction",
   "wechat-idempotency-distributed"
  ],
  "redis-lua-quota": [
   "redis-cache-consistency",
   "redis-noeviction",
   "nginx-ratelimit-headers",
   "meinian-data-architecture",
   "mysql-index-transaction"
  ],
  "redis-persistence-rdb-aof": [
   "redis-cache-consistency",
   "redis-memory-aof-buf",
   "redis-replication-psync"
  ],
  "wechat-idempotency-distributed": [
   "redis-cache-consistency",
   "meinian-data-architecture",
   "mysql-index-transaction"
  ],
  "redis-replication-psync": [
   "redis-persistence-rdb-aof",
   "redis-sentinel-failover-flow",
   "redis-startup-topology-check"
  ],
  "redis-startup-topology-check": [
   "redis-replication-psync",
   "redis-sentinel-sdown-odown",
   "redis-sentinel-failover-flow"
  ],
  "redis-sentinel-failover-flow": [
   "redis-replication-psync",
   "redis-sentinel-sdown-odown",
   "redis-sentinel-persist-client"
  ],
  "meinian-data-architecture": [
   "mongo-doc-model",
   "nginx-websocket",
   "multi-host-production",
   "wechat-idempotency-distributed"
  ],
  "minio-why-s3": [
   "mongo-doc-model",
   "minio-erasure-coding",
   "minio-private-presigned",
   "minio-sigv4-host-pitfall"
  ],
  "mongo-write-concern-read": [
   "mongo-doc-model",
   "mongo-rs-election"
  ],
  "mongo-doc-model": [
   "mongo-write-concern-read",
   "minio-why-s3",
   "meinian-data-architecture"
  ],
  "minio-erasure-coding": [
   "minio-why-s3",
   "minio-erasure-set-pools"
  ],
  "minio-private-presigned": [
   "minio-why-s3",
   "minio-sigv4-host-pitfall",
   "minio-versioning-iam",
   "meinian-data-architecture"
  ],
  "minio-sigv4-host-pitfall": [
   "minio-why-s3",
   "minio-private-presigned",
   "nginx-https-hsts"
  ],
  "minio-erasure-set-pools": [
   "minio-erasure-coding",
   "multi-host-production"
  ],
  "disaster-recovery-backup": [
   "minio-erasure-coding",
   "minio-erasure-set-pools",
   "minio-versioning-iam",
   "minio-image-supply-chain",
   "multi-host-production"
  ],
  "multi-host-production": [
   "minio-erasure-set-pools",
   "disaster-recovery-backup"
  ],
  "minio-versioning-iam": [
   "minio-private-presigned",
   "security-defense-depth",
   "security-secret-lifecycle",
   "disaster-recovery-backup"
  ],
  "nginx-https-hsts": [
   "minio-sigv4-host-pitfall",
   "l4-vs-l7-proxy",
   "nginx-dynamic-dns",
   "nginx-ratelimit-headers"
  ],
  "prometheus-pull-model": [
   "haproxy-health-balance",
   "observability-3pillars",
   "mysqld-exporter",
   "node-exporter-cgroup",
   "alertmanager-routing",
   "grafana-provisioning"
  ],
  "nginx-websocket": [
   "nginx-ratelimit-headers"
  ],
  "grafana-provisioning": [
   "observability-3pillars",
   "prometheus-pull-model",
   "alertmanager-routing"
  ],
  "node-exporter-cgroup": [
   "alertmanager-routing"
  ]
 }
};
