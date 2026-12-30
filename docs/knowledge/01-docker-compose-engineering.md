# D1 · Docker Compose 编排与容器工程化

> 返回总索引：[美年大健康 Docker Compose 知识网总览](/knowledge/) ｜ 交互式知识网与结构图门户：直接用浏览器打开 <a href="/knowledge-portal/index.html" target="_blank" rel="noopener" class="vp-raw">`index.html`</a>（完全离线可用）
>
> **本域关键词**：编排、网络、存储卷、Secrets、生命周期、资源治理

## 本域导读

容器是整个美年方案的载体。本域讲透 YAML 合并语义、Profiles 与依赖就绪条件、三网段网络隔离、内嵌 DNS、Volume/tmpfs 边界、Docker Secrets 与 Spring configtree、Entrypoint/PID1 信号与降权、资源限额与安全基线。

## 本域知识结构图（Mermaid Mindmap）

```mermaid
mindmap
  root((Docker Compose 编排与容器工程化))
    YAML 锚点/合并键与 Compose 多段配置合并语义
    Profiles 按需启停与依赖隔离约束
    depends_on 三种就绪条件与一次性初始化容器模式
    Bridge 网络分段、`internal： true` 隔离与静态子网规划
    Docker 内嵌 DNS `127.0.0.11` 与数据库主机名解析链
    Named Volumes、Bind Mounts 与 tmpfs 内存盘的取舍
    Docker Secrets 挂载机制、`_FILE` 约定与官方 Entrypoint `file_env`
    Spring Boot 3 `configtree` 密钥注入与属性宽松绑定优先级
    Entrypoint、PID 1 信号处理、`exec` 与非 root 降权
    资源限额、JVM 容器感知、日志轮转与 `$$` 转义安全基线
```

## 本域知识节点目录

- [`进阶` · YAML 锚点/合并键与 Compose 多段配置合并语义](#compose-yaml-merge) —— `&anchor`、`*alias`、`<<: *anchor` 实现模板复用，但 Compose 对 service 各字段的合并规则不同：environment 按 key、volumes 按 target、command 整体替换。
- [`基础` · Profiles 按需启停与依赖隔离约束](#compose-profiles) —— Profiles 将服务分组为默认必启与按需启用（如 app、monitoring），非 Profile 服务不能 depends_on 一个带 Profile 的服务，否则未启用 Profile 时编排报错。
- [`进阶` · depends_on 三种就绪条件与一次性初始化容器模式](#compose-depends-on) —— 启动顺序 ≠ 服务可用。用 service_healthy 等健康检查、用 service_completed_successfully 等待幂等初始化容器跑完，构建可靠的分布式启动 DAG。
- [`进阶` · Bridge 网络分段、`internal: true` 隔离与静态子网规划](#compose-networks) —— 划分 edge-net / app-net / data-net 三个自定义桥接网段，data-net 设为 internal 禁止直接访问外网，用网络拓扑实现最小可达性。
- [`进阶` · Docker 内嵌 DNS `127.0.0.11` 与数据库主机名解析链](#compose-dns-resolver) —— Docker 在用户自定义 bridge 上通过 127.0.0.11 提供容器名解析；应用连 Proxy 用域名，MySQL/MGR 通信用固定 IP 配合 skip_name_resolve 避免反向解析抖动。
- [`基础` · Named Volumes、Bind Mounts 与 tmpfs 内存盘的取舍](#compose-volumes-tmpfs) —— 持久业务数据用 Named Volumes，只读配置模板用 Bind Mounts，渲染后的含密配置与 keyFile 临时副本放 tmpfs（不落宿主机磁盘）。
- [`进阶` · Docker Secrets 挂载机制、`_FILE` 约定与官方 Entrypoint `file_env`](#docker-secrets) —— 顶层 secrets 将宿主机文件以只读文件形式挂到容器 `/run/secrets/<name>`（默认 0444 root 可读），官方镜像用 *_FILE 环境变量配合 file_env 读取。
- [`进阶` · Spring Boot 3 `configtree` 密钥注入与属性宽松绑定优先级](#configtree-spring) —— 通过 `SPRING_CONFIG_IMPORT=optional:configtree:/run/secrets/` 把 secret 文件内容直接映射成 Spring Environment 属性，配合 `target:` 改文件名实现标准属性名注入。
- [`基础` · Entrypoint、PID 1 信号处理、`exec` 与非 root 降权](#container-entrypoint) —— 用 exec 数组形式和 shell 内 `exec` 替换让真正的业务进程成为 PID 1，正确接收 docker stop 的 SIGTERM；wrapper 以 root 做初始化后降权运行服务。
- [`进阶` · 资源限额、JVM 容器感知、日志轮转与 `$$` 转义安全基线](#container-limits-security) —— `deploy.resources.limits` 在 Compose 下通过 cgroup 生效，JVM 通过 RAMPercentage 自适应；统一 50m×5 日志轮转防磁盘打满，`no-new-privileges` 防提权。

---

<a id="compose-yaml-merge"></a>

## YAML 锚点/合并键与 Compose 多段配置合并语义

- **难度层级**：`进阶`　**标签**：`YAML`、`Compose规范`、`代码精读`
- **本方案落地位置**：`docker-compose.yml:25-50, 631-646`

**一句话定义**：`&anchor`、`*alias`、`<<: *anchor` 实现模板复用，但 Compose 对 service 各字段的合并规则不同：environment 按 key、volumes 按 target、command 整体替换。

### 1. 核心原理与机制详解

Docker Compose 的配置由 **YAML 解析层** 与 **Compose 规范合并层** 两层组成，很多人混淆这两层：

1. **YAML 层**：`&default-logging` 定义锚点，`*default-logging` 在映射值位置整体引用同一个对象；而 `<<: *mysql-common` 是 YAML Merge Key（合并键），把一个映射的键值并到当前映射，当前映射同名键覆盖锚点。
2. **Compose 规范层**：一个服务写 `<<: *mysql-common` 之后再写自己的 `environment:`、`volumes:` 或 `command:` 时，YAML 合并键已经先把锚点的键放进来了，随后 Compose 对列表/映射执行自己的合并算法：
   - `environment` 是映射：按变量名合并，同名覆盖。因此各 MySQL 节点只需重写自己的 `TZ` 等少数键，也能保留 `MYSQL_ROOT_PASSWORD_FILE`。
   - `volumes` 是列表：按 **target（容器内挂载路径）** 去重合并，目标路径不同则两份都挂载，目标路径相同则后者覆盖前者。
   - `command` / `entrypoint`：属于命令列表，直接整体替换而非拼接。所以公共锚点把 `command: []` 清空，各服务自行传参，避免官方默认参数被意外继承。
3. 这种 `x-` 扩展字段（Compose 规范忽略顶层 `x-` 开头的键）+ 锚点的写法，是 1118 行编排文件保持高内聚、避免 7 份 MySQL 配置复制粘贴的关键。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `docker-compose.yml:25-35` 定义 `x-logging`、`x-security` 锚点；`x-mysql-common`（36-50 行）统一了 MySQL 镜像、`restart`、健康检查、日志和 `secrets`。
- `mysql-a-m`（328-342 行）使用 `<<: *mysql-common` 后覆盖 `command` 为 `--innodb-buffer-pool-size=...`，并声明自己的 `volumes` 挂载节点专属 `99-node.cnf`。
- **代码精读真实案例**：`x-sentinel-common`（121-129 行）把 `sentinel.conf.template` 挂载到 `/opt/redis/conf/sentinel.conf.template`，而 `sentinel-1`（631 行）又在 `volumes` 里写了目标路径 `/opt/redis/sentinel.conf.template`（少了 `/conf`）。由于 Compose 按 target 合并，最终容器里会同时挂载这两个路径；启动脚本 `deploy/redis/scripts/start-redis.sh` 读的是 `/opt/redis/conf/sentinel.conf.template`，恰好来自公共锚点，所以功能不受影响，只是多了一份冗余挂载。

### 3. 常见误区、故障陷阱与排障要点

1. **误以为子服务写 `environment` 会覆盖掉锚点里的全部环境变量**：实际上 `environment` 是合并的；但 **`command` 是整体覆盖**。
2. 把宿主机目录挂载到非空容器目录时，容器镜像内该目录原有文件会被遮盖（mount shadowing）。例如挂 `./secrets/certs` 到 `/etc/nginx/ssl` 后，镜像内原有的同名目录内容不可见。
3. Windows 下直接复制别人带 CRLF 的 `.sh` 脚本再 bind mount 进容器，会出现 `/bin/bash^M: bad interpreter`。

### 4. 知识扩展与进阶演进

- **多文件合并**：生产环境常用 `docker compose -f docker-compose.yml -f docker-compose.prod.yml config` 覆盖端口、镜像 tag 和资源限额，此时列表型字段（如 `ports`、`command`）与映射型字段的合并规则同样遵循 Compose Merge 规范（多文件合并中 `ports` 按 published+target 组合键合并）。
- **YAML 高级标签**：ShardingSphere 配置里的 `!READWRITE_SPLITTING`（见 `database-mnd.yaml`）是 SnakeYAML 自定义类型标签，普通 `yaml.safe_load` 会报 `ConstructorError`，静态校验时需先剥离标签或注册 multi_constructor（本方案构建验证时正是这样做的）。
- 对比 **Helm values 深合并** 与 **Kustomize 战略合并补丁（Strategic Merge Patch）**：K8s 生态在 `volumes`、`containers` 列表上定义了 `patchMergeKey`（如 `mountPath`、`name`），思想与 Compose 的 target 合并完全一致。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Profiles 按需启停与依赖隔离约束](#compose-profiles)
- [depends_on 三种就绪条件与一次性初始化容器模式](#compose-depends-on)
- [Entrypoint、PID 1 信号处理、`exec` 与非 root 降权](#container-entrypoint)
- [资源限额、JVM 容器感知、日志轮转与 `$$` 转义安全基线](#container-limits-security)
- **反向延伸（其他知识域中被引用于此）**：
  - [Sentinel 配置文件持久化改写机制与客户端自动发现原理](./05-redis-sentinel.md#redis-sentinel-persist-client)
  - [`rs.initiate` 幂等初始化、`hello().isWritablePrimary` 与容器任务幂等性](./06-mongodb-replicaset.md#mongo-init-idempotent)
  - [MongoDB 用户归属库（authSource）规则与 Spring Boot 认证配置避坑](./06-mongodb-replicaset.md#mongo-user-authsource)

<a id="compose-profiles"></a>

## Profiles 按需启停与依赖隔离约束

- **难度层级**：`基础`　**标签**：`Profiles`、`环境解耦`、`部署策略`
- **本方案落地位置**：`docker-compose.yml:254-256, 797-800, 861-864`

**一句话定义**：Profiles 将服务分组为默认必启与按需启用（如 app、monitoring），非 Profile 服务不能 depends_on 一个带 Profile 的服务，否则未启用 Profile 时编排报错。

### 1. 核心原理与机制详解

Compose Profiles 是一种 **服务分组过滤机制**：
- 未声明 `profiles` 的服务属于“默认集合”，只要执行 `docker compose up -d` 就会被创建。
- 声明了 `profiles: ["monitoring"]` 的服务，只有命令行显式传入 `--profile monitoring`（或环境变量 `COMPOSE_PROFILES=monitoring`）时才会纳入目标服务集。
- **硬约束**：Docker Compose 在 `config` 解析阶段就会构建服务依赖图（DAG）。如果服务 A 没有 Profile，却在 `depends_on` 里依赖了带 Profile 的服务 B，那么用户执行不带 `--profile` 的 `up` 时，B 不在启用集中，Compose 会直接报 `service "B" has profile(s) ... not enabled` 并拒绝启动。因此 **基础数据层和默认启动服务绝不能用非条件依赖绑死可选组件**。
- 隐含推论：`monitoring` 中的 `prometheus` 可以依赖无 Profile 的 `ha-controller`，反过来则绝对不行——监控挂了不能拖垮业务数据库。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `docker-compose.yml:256`：`x-mysqld-exporter` 锚点带 `profiles: ["monitoring"]`，7 个 `mysqld-exp-*` 继承该 Profile。
- `app`（798 行）带 `profiles: ["app"]`，依赖的 `mysql-bootstrap`、`haproxy-proxy`、`sentinel-1`、`mongo-init`、`minio-init` 全部是默认服务（无 Profile），符合约束。
- `prometheus`（861 行）虽属于 `monitoring` Profile，其 `depends_on` 里的 `alertmanager`、`ha-controller` 在 `--profile monitoring` 下均被启用，合法。
- 生产镜像 `app` 默认是占位名 `${APP_IMAGE:-meinian-server:1.0.0}`，正是因为它放在 Profile 里，日常启动中间件集群时不会因为拉不到后端镜像而失败。

### 3. 常见误区、故障陷阱与排障要点

- 误以为 `docker compose up -d` 会把所有容器都拉起来，结果忘记加 `--profile monitoring` 而以为 Grafana 坏了。
- 用 `profiles` 控制“初始化任务”时出错：一次性任务（如 `mysql-bootstrap`、`mongo-init`、`minio-init`）**不要放 Profile**，而是设 `restart: "no"` 并用 `depends_on.condition: service_completed_successfully` 控制下游，因为 Profile 未启用会导致主链路依赖缺失。

### 4. 知识扩展与进阶演进

- 在 Kubernetes 生态中对应的是 **Kustomize Overlay**（base 放基础中间件，overlay/monitoring 放监控组件）和 **Helm 的 `condition` / `tags`**（`helm install --set monitoring.enabled=true`）。
- 多机或多环境也可以用多个 Compose 文件叠加替代 Profile：`docker-compose.yml` + `docker-compose.monitoring.yml`，语义比 Profile 更显式。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [depends_on 三种就绪条件与一次性初始化容器模式](#compose-depends-on)
- [YAML 锚点/合并键与 Compose 多段配置合并语义](#compose-yaml-merge)
- [mysqld-exporter 直连后端实例、监控账号限连与启动 flag 兼容避坑](./09-observability-sre.md#mysqld-exporter)
- **反向延伸（其他知识域中被引用于此）**：
  - [Nginx 启动期 DNS 解析崩溃陷阱与 `resolver 127.0.0.11` + 变量 `proxy_pass` 解法](./08-gateway-haproxy-nginx.md#nginx-dynamic-dns)

<a id="compose-depends-on"></a>

## depends_on 三种就绪条件与一次性初始化容器模式

- **难度层级**：`进阶`　**标签**：`depends_on`、`healthcheck`、`幂等初始化`
- **本方案落地位置**：`docker-compose.yml:45-50, 442-471, 672-698`

**一句话定义**：启动顺序 ≠ 服务可用。用 service_healthy 等健康检查、用 service_completed_successfully 等待幂等初始化容器跑完，构建可靠的分布式启动 DAG。

### 1. 核心原理与机制详解

分布式系统的启动不是线性脚本，而是 **有向无环图（DAG）+ 状态机就绪门控**。Compose 的 `depends_on` 支持三种 `condition`：

1. `service_started`：只表示容器进程已 fork 启动（毫秒级），绝不保证 Java/MySQL 已监听端口或完成恢复。
2. `service_healthy`：Docker Engine 周期性执行容器的 `healthcheck`，返回码为 0 后状态变为 `healthy` 才放行下游。
3. `service_completed_successfully`：依赖一个 **运行结束且退出码为 0** 的容器。这类一次性任务容器必须设置 `restart: "no"`，否则 Engine 会不断重启它，下游永远等不到“完成态”。

其中 **健康检查参数** 决定了启动速度与误判率：`start_period`（宽限期，期内失败不计入 retries，但成功一次立即转 healthy）、`interval`（周期）、`timeout`（单次超时）、`retries`（连续失败次数才判 unhealthy）。另需注意 Compose `CMD-SHELL` 中 `$` 的二次解析——YAML/Compose 会把 `$$` 转义为容器 shell 中的单个 `$`。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `mysql-bootstrap`（442-470 行）：`restart: "no"`，`depends_on` 3 个 MGR 节点全部 `service_healthy`；而 MGR 的健康检查 `mysqladmin ping`（46 行）有 `start_period: 90s`、`retries: 30`，覆盖了 InnoDB 崩溃恢复耗时。
- `sharding-proxy-1/2`（488-489、507-508 行）依赖 `mysql-bootstrap` 的 `service_completed_successfully`，确保 Proxy 启动建连接池时 `mnd_app` 账号和业务库已建好，同时又配置了 `initializationFailTimeout: -1` 双保险。
- `mongo-init`（672-698 行）与 `minio-init`（725-759 行）同样模式，下游 `app` 通过 `service_completed_successfully` 等待它们完成桶创建和 Mongo 用户创建。
- 注意反例：`app` 对 `haproxy-proxy` 用的是 `service_started`（842-843 行），因为 TCP 连接失败可由应用自身的 HikariCP 重试与 `retry` 机制兜底，不必强等所有 Proxy 池子就绪。

### 3. 常见误区、故障陷阱与排障要点

- **healthcheck 写在模板里只看本机进程存活，不看角色**：MySQL MGR 节点 `mysqladmin ping` 通，不代表它在组内 `ONLINE` 或是可写 PRIMARY；`ha-controller` 必须另外查 `performance_schema`。
- **`$` 被 Compose 吃掉**：健康检查里写 `-p"$(cat /run/secrets/...)"` 会被 Compose 当作变量插值成空串！必须写成 `$$(cat ...)`。可用 `docker compose config` 检查最终渲染结果。
- 一次性容器失败后 `docker compose up -d` 报 `dependency failed to start`：此时不要盲目 `--force-recreate` 全栈，应先看该一次性容器日志（`docker compose logs mysql-bootstrap`）。

### 4. 知识扩展与进阶演进

- **应用在应用层自己做重试（Resilience4j / Spring Retry）vs 依赖编排层顺序控制**：生产最佳实践是“两者结合”。K8s 里没有 `depends_on`，对应机制是 `initContainers`（对应 `service_completed_successfully`）与 `readinessProbe`（对应 `service_healthy`，但只控制流量摘除不阻止 Pod 启动，因此容器内仍需客户端重连）。
- ZooKeeper 的 `ruok` 四字命令探活（`echo ruok | nc localhost 2181` 返回 `imok`）属于应用层语义探活，比单纯 TCP 端口探测准确得多。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Profiles 按需启停与依赖隔离约束](#compose-profiles)
- [Entrypoint、PID 1 信号处理、`exec` 与非 root 降权](#container-entrypoint)
- [mysqld-exporter 直连后端实例、监控账号限连与启动 flag 兼容避坑](./09-observability-sre.md#mysqld-exporter)
- [`rs.initiate` 幂等初始化、`hello().isWritablePrimary` 与容器任务幂等性](./06-mongodb-replicaset.md#mongo-init-idempotent)
- **反向延伸（其他知识域中被引用于此）**：
  - [ZooKeeper 集群仲裁（Ensemble）、ZAB 协议、端口与四字命令健康检查](./03-shardingsphere-proxy.md#zk-ensemble-quorum)
  - [`rs.initiate` 幂等初始化、`hello().isWritablePrimary` 与容器任务幂等性](./06-mongodb-replicaset.md#mongo-init-idempotent)
  - [HAProxy 健康检查阈值、`inter/fall/rise` 防抖动与长连接超时参数](./08-gateway-haproxy-nginx.md#haproxy-health-balance)
  - [mysqld-exporter 直连后端实例、监控账号限连与启动 flag 兼容避坑](./09-observability-sre.md#mysqld-exporter)

<a id="compose-networks"></a>

## Bridge 网络分段、`internal: true` 隔离与静态子网规划

- **难度层级**：`进阶`　**标签**：`网络隔离`、`Bridge`、`安全分区`
- **本方案落地位置**：`docker-compose.yml:1065-1080, 1073-1078, 776-778`

**一句话定义**：划分 edge-net / app-net / data-net 三个自定义桥接网段，data-net 设为 internal 禁止直接访问外网，用网络拓扑实现最小可达性。

### 1. 核心原理与机制详解

Docker 默认 `bridge` 网络（172.17.0.0/16）有两大缺点：**容器之间不能通过服务名 DNS 解析**（legacy bridge 限制），且所有容器都在同一二层广播域里互不隔离。自定义 bridge 网络由 Docker 内嵌 DNS 自动提供容器名/服务名解析。

进一步做 **网段分区（Network Segmentation）**：
- `edge-net`（172.31.1.0/24）：对接公网入口（Nginx、Prometheus 可选暴露）。
- `app-net`（172.31.2.0/24）：应用与代理互通网段，保留外网出口（NAT Masquerade），供 `app` 调用微信支付 JSAPI v3、腾讯云 IM/人脸核身接口。
- `data-net`（172.31.3.0/24）：设置 `internal: true`。Docker 不会给 internal 网络下发默认网关路由（或阻断外部转发），容器**无法直接发起公网请求**（无法连外部 API，也不易被失陷后外联 C2 服务器下载木马），但仍可与同网络其他容器通信、被双网卡容器访问。

双网卡（多网络归属）容器是跨区访问的“受控网关”：`sharding-proxy` 同时接 `app-net` 与 `data-net`（业务请求从 app-net 进来，Proxy 去 data-net 连 MySQL）；`ha-controller` 同时接两网（去 app-net 的 HAProxy 发 DistSQL，去 data-net 直连 MySQL 查 P_S 表）。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `networks` 顶层定义见 `docker-compose.yml:1065-1080`：`data-net` 标注 `internal: true`，注释明确提醒“改网段需同步修改 `deploy/mysql/nodes/*.cnf` 与 `group_seeds`”。
- 7 个 MySQL 容器在 `data-net` 上显式固定 IPv4（`.11`–`.17`，328-438 行），因为 `base-mgr.cnf` 中的 `loose-group_replication_local_address = "172.31.3.11:33061"` 与 `group_seeds` 使用的是固定 IP。
- `nginx`（776-778 行）只接 `edge-net` 和 `app-net`，**不在 `data-net`**：即使 Nginx 存在漏洞被拿下，攻击者也无法直接连 MySQL/Mongo/Redis 端口。
- `minio-1` 接 `data-net`，宿主机通过 `ports: ${BIND_IP}:${MINIO_API_PORT}:9000` 映射访问。

### 3. 常见误区、故障陷阱与排障要点

- **internal: true 不等于完全隔离**：挂在 internal 网络上的容器如果同时挂在普通 bridge 网络上，且应用层代理（如 Proxy）被滥用，流量仍可绕行。internal 网络也不阻止宿主机自身通过 docker0/网桥 IP 直连容器端口。
- 固定子网 `172.31.x.0/24` 如果与企业内网/VPN 路由段冲突，容器出公网时路由表匹配错误会导致外网接口调用超时。
- 在 Compose 里跨文件引用网络名时，Compose 会加项目名前缀（实际网络名是 `meinian_data-net`）。

### 4. 知识扩展与进阶演进

- **生产 K8s 对应物**：NetworkPolicy（默认 deny-all ingress/egress + 按 label 放行白名单）比 Docker 网络分网段粒度更细（可精确到端口级）。Cilium/Calico 等 CNI 支持 L3-L7 策略。
- **零信任架构（Zero Trust）**：不只靠网络位置信任，还要求服务间 mTLS（如 Istio Sidecar / Linkerd）——即使 data-net 内也要求 MySQL 客户端启用 SSL 证书验证。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Docker 内嵌 DNS `127.0.0.11` 与数据库主机名解析链](#compose-dns-resolver)
- [纵深防御（Defense in Depth）：从网络、进程、账号到日志的多层安全体系](./10-security-compliance-business.md#security-defense-depth)
- [L4 传输层代理（HAProxy TCP）与 L7 应用层代理（Nginx HTTP）的分工](./08-gateway-haproxy-nginx.md#l4-vs-l7-proxy)
- [Named Volumes、Bind Mounts 与 tmpfs 内存盘的取舍](#compose-volumes-tmpfs)
- **反向延伸（其他知识域中被引用于此）**：
  - [Sentinel 哨兵监控：主观下线 SDOWN、客观下线 ODOWN 与 `quorum=2` 的真正含义](./05-redis-sentinel.md#redis-sentinel-sdown-odown)
  - [L4 传输层代理（HAProxy TCP）与 L7 应用层代理（Nginx HTTP）的分工](./08-gateway-haproxy-nginx.md#l4-vs-l7-proxy)
  - [纵深防御（Defense in Depth）：从网络、进程、账号到日志的多层安全体系](./10-security-compliance-business.md#security-defense-depth)

<a id="compose-dns-resolver"></a>

## Docker 内嵌 DNS `127.0.0.11` 与数据库主机名解析链

- **难度层级**：`进阶`　**标签**：`DNS`、`服务发现`、`skip_name_resolve`
- **本方案落地位置**：`deploy/mysql/nodes/mysql-a-m.cnf, deploy/tools/ha_controller.py:550`

**一句话定义**：Docker 在用户自定义 bridge 上通过 127.0.0.11 提供容器名解析；应用连 Proxy 用域名，MySQL/MGR 通信用固定 IP 配合 skip_name_resolve 避免反向解析抖动。

### 1. 核心原理与机制详解

在自定义 bridge 网络中，每个容器 `/etc/resolv.conf` 的 `nameserver` 都是 `127.0.0.11`——这是 Docker 守护进程在容器网络命名空间内监听的 **内嵌 DNS 服务器（Embedded DNS）**：
1. 收到查询（如 `mysql-a-m`）时，先查 Docker 内部的网络服务端点注册表，命中则直接返回该容器在当前网络中的 IP（**服务发现**），并支持轮询（如果多个容器用网络别名 `--network-alias` 同名注册）。
2. 未命中时，转发给宿主机配置的公网上游 DNS（用于解析微信支付 `api.mch.weixin.qq.com` 等外部域名）。
3. 动态性：容器重启后 IP 变了，DNS 记录立即更新；但**客户端自身缓存的 DNS 记录**可能过期（Java 默认 JVM DNS TTL、Nginx 启动期一次性解析、连接池长连接绑定旧 IP）。

数据库侧还有两个配合点：
- MySQL 默认收到连接后会对客户端 IP 做反向 PTR 查询再正向校验（防 IP 伪造），在 DNS 慢或容器无 PTR 记录时会卡几秒；`skip_name_resolve = ON` 关闭此行为，账户授权统一写 `'mnd_app'@'%'` 或具体 IP，不再用主机名授权。
- MGR 组内通信如果 `group_seeds` 写容器名，成员间会对 IP 有分歧；本方案 `group_seeds` 和 `local_address` 直接写死 IP，而 `report_host` 写容器名——需要注意 MySQL 向其他成员汇报 `MEMBER_HOST` 时用的是 `report_host`。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `base-mgr.cnf`：`skip_name_resolve = ON`；`loose-group_replication_local_address = "172.31.3.11:33061"` 与 `ip_allowlist` 全用 IP（`nodes/mysql-a-m.cnf`）。
- `deploy/mysql/nodes/mysql-a-m.cnf`：`report_host = mysql-a-m`。`ha_controller.py` 第 493 行从 `replication_group_members` 读到 `MEMBER_HOST` 后，拿它去 `connect(cand, ...)`——这依赖 `mysql-a-m` 这个主机名在 `data-net` 内嵌 DNS 中可解析。
- `database-mnd.yaml` 7 个数据源全部用容器名（`jdbc:mysql://mysql-a-m:3306/...`），配合 HikariCP 连接池长连接；当 MySQL 容器重启换 IP 时，旧 TCP 连接已断开，连接池新建连接时重新做 DNS 查询获得新 IP。

### 3. 常见误区、故障陷阱与排障要点

- **容器名与 IP 混用的复制故障**：`ha_controller.py` 比较 `src != primary_host` 时（第 550 行），`src` 来自 `replication_connection_configuration.HOST`，而它是 `CHANGE REPLICATION SOURCE TO SOURCE_HOST=...` 原样保存的字符串。本方案两处都传容器名（`primary_host` 来自 `MEMBER_HOST`，由 `report_host` 指定为 `mysql-a-m`），所以字符串比较成立。如果一处用 IP 一处用主机名，会导致每次都误判“源不匹配”而无限重挂复制！
- Java 应用若设置 `networkaddress.cache.ttl=-1`（永久缓存 DNS），后端容器换 IP 后应用永远连旧地址。

### 4. 知识扩展与进阶演进

- **K8s Headless Service**：StatefulSet（如 MySQL Operator）使用 Headless Service（ClusterIP: None）返回所有 Pod IP 列表，Pod 自身通过 `pod-name.svc-name.ns.svc.cluster.local` 获得稳定 FQDN——即便 Pod 重建 IP 变了，FQDN 不变，解决了 MGR `local_address` 固定 IP 的维护痛点。
- **CoreDNS**：K8s 集群 DNS 核心，支持插件化 forward/rewrite，生产可开启 `autopath` 减少 DNS 查询延迟。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Bridge 网络分段、`internal: true` 隔离与静态子网规划](#compose-networks)
- [Nginx 启动期 DNS 解析崩溃陷阱与 `resolver 127.0.0.11` + 变量 `proxy_pass` 解法](./08-gateway-haproxy-nginx.md#nginx-dynamic-dns)
- [MGR 共识协议 XCom（Paxos 变体）与法定人数 Quorum](./02-mysql-mgr-gtid.md#mysql-paxos-xcom)
- [异步副本自动重指向（Repoint）与 `SOURCE_AUTO_POSITION=1` 原理](./04-ha-controller-design.md#ha-replica-repoint)
- **反向延伸（其他知识域中被引用于此）**：
  - [异步副本自动重指向（Repoint）与 `SOURCE_AUTO_POSITION=1` 原理](./04-ha-controller-design.md#ha-replica-repoint)
  - [启动脚本拓扑自纠正：防旧主重启变“独立新主”或“自我复制”](./05-redis-sentinel.md#redis-startup-topology-check)
  - [MongoDB 副本集 Raft 选举协议、`priority` 权重与多数派心跳](./06-mongodb-replicaset.md#mongo-rs-election)
  - [Nginx 启动期 DNS 解析崩溃陷阱与 `resolver 127.0.0.11` + 变量 `proxy_pass` 解法](./08-gateway-haproxy-nginx.md#nginx-dynamic-dns)

<a id="compose-volumes-tmpfs"></a>

## Named Volumes、Bind Mounts 与 tmpfs 内存盘的取舍

- **难度层级**：`基础`　**标签**：`数据持久化`、`Volume`、`tmpfs`
- **本方案落地位置**：`docker-compose.yml:88-99, 164-166, 270-272, deploy/redis/conf/redis.conf.template`

**一句话定义**：持久业务数据用 Named Volumes，只读配置模板用 Bind Mounts，渲染后的含密配置与 keyFile 临时副本放 tmpfs（不落宿主机磁盘）。

### 1. 核心原理与机制详解

三种挂载方式的本质差异：

1. **Named Volumes**（如 `mysql-a-m-data:/var/lib/mysql`）：由 Docker Engine 在宿主机 `/var/lib/docker/volumes/` 下统一管理生命周期，支持卷驱动（本地/ NFS / 云盘 CSI）。优势：与容器解耦、容器删了数据还在、跨平台一致性好、权限初始化友好（首次挂载空卷时 Docker 会把镜像内目标目录的属主/权限复制到卷上）。劣势：不直观知道具体宿主机路径（需 `docker volume inspect`）。
2. **Bind Mounts**（如 `./deploy/mysql/conf/base-mgr.cnf:...:ro`）：直接映射宿主机文件/目录。优势：改配置 `git pull` 后立即可见；劣势：依赖宿主机路径、文件权限由宿主机决定、镜像内原目录被遮盖。
3. **tmpfs 挂载**：在容器内挂载一块 **内存文件系统**（不落盘，容器销毁即消失）。适合两类场景：
   - 存放运行期由 secret 渲染出的明文密码配置文件（如 `/tmp/ss-conf/*.yaml`、`/tmp/redis.conf`、`/tmp/exporter.cnf`），避免密码写入容器可写层（overlayfs 层文件在宿主机 `/var/lib/docker/overlay2` 可找到）；
   - 存放权限要求苛刻的临时凭证（如 MongoDB keyFile 需要 `0400` + `mongodb` 属主，而 Docker Secret 默认 `0444 root:root` 改不了，在 tmpfs 里复制一份再改权限即可）。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- Named Volumes：7 个 MySQL `*-data`、3 个 Mongo `*-data` 与 `*-config`（`/data/configdb` 是 MongoDB WiredTiger 配置服务器/副本集本地状态库目录，需一并持久化）、3 个 Redis 数据卷、3 个 Sentinel 数据卷（存可写的 `sentinel.conf`）、4 个 MinIO `*-data`、40 个命名卷在文件末尾声明。
- Bind Mounts 全部 `:ro` 只读挂载配置与脚本（如 `./deploy/tools/...` 或 `./deploy/mysql/conf/...`），防止容器内进程篡改宿主机配置。
- tmpfs 落地：`x-proxy-common` 挂 `/tmp`（渲染 `ss-conf`）、`x-redis-common` 挂 `/tmp`（渲染 `redis.conf` 0600）、`x-mongo-common` 挂 `/run/mongo-key`（`start-mongo.sh` 在此放 `chown mongodb + chmod 0400` 后的 keyfile）、`x-mysqld-exporter` 挂 `/tmp`（生成 0600 的 `exporter.cnf`）。

### 3. 常见误区、故障陷阱与排障要点

1. **把数据库 `dir` 指向 tmpfs**：如果 Redis 配置忘了写 `dir /data`，默认 `dir ./` 在 entrypoint 工作目录下——若工作目录恰好在 tmpfs 挂载点内，AOF/RDB 重启即丢。本方案 `redis.conf.template` 明确写了 `dir /data`，配置文件虽在 `/tmp/redis.conf` 但数据写到 `/data` 卷。
2. **生产单机多容器不等于异地持久化**：Named Volume 仍躺在同一块宿主机硬盘上，宿主机磁盘损坏照样全丢（K1 风险）——所以数据库卷之上仍必须做物理备份。
3. Windows/macOS Docker Desktop 的 Bind Mount 走 virtiofs/gRPC-FUSE 共享文件系统，I/O 性能比 Linux 原生 Named Volume 差很多，千万不要把 MySQL datadir  bind mount 到 `C:\...`。

### 4. 知识扩展与进阶演进

- **SELinux**：在 RHEL/CentOS/Rocky 开启 SELinux 的宿主机上 bind mount 目录需加 `:Z` 或 `:z` 后缀（如 `./conf:/etc/app:ro,Z`），否则容器内进程读写报 `Permission denied` 且极易误判为 Linux 文件权限问题。
- **tmpfs 大小限制**：Linux tmpfs 默认大小是物理内存的一半，Docker 可指定 `--tmpfs /tmp:rw,noexec,nosuid,size=64m`。`noexec` 选项能禁止在 tmpfs 中执行二进制，进一步防入侵者下载恶意程序执行（注意 Java/某些脚本解释器若从 tmpfs 加载原生库会受影响）。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Docker Secrets 挂载机制、`_FILE` 约定与官方 Entrypoint `file_env`](#docker-secrets)
- [MongoDB keyFile 内部认证与 0400 权限死结：tmpfs 复制 `chown/chmod` 解法](./06-mongodb-replicaset.md#mongo-keyfile-auth)
- [容器内存上限 = `maxmemory` × 2 的底层原因：AOF 重写缓冲、fork COW 与 jemalloc](./05-redis-sentinel.md#redis-memory-aof-buf)
- [资源限额、JVM 容器感知、日志轮转与 `$$` 转义安全基线](#container-limits-security)
- **反向延伸（其他知识域中被引用于此）**：
  - [容器内存上限 = `maxmemory` × 2 的底层原因：AOF 重写缓冲、fork COW 与 jemalloc](./05-redis-sentinel.md#redis-memory-aof-buf)
  - [RDB 快照与 AOF 持久化：`appendfsync everysec` 与混合持久化机制](./05-redis-sentinel.md#redis-persistence-rdb-aof)
  - [Sentinel 配置文件持久化改写机制与客户端自动发现原理](./05-redis-sentinel.md#redis-sentinel-persist-client)
  - [MongoDB keyFile 内部认证与 0400 权限死结：tmpfs 复制 `chown/chmod` 解法](./06-mongodb-replicaset.md#mongo-keyfile-auth)

<a id="docker-secrets"></a>

## Docker Secrets 挂载机制、`_FILE` 约定与官方 Entrypoint `file_env`

- **难度层级**：`进阶`　**标签**：`Docker Secrets`、`密钥管理`、`官方镜像源码`
- **本方案落地位置**：`docker-compose.yml:42, 155, 931, 1039-1063, deploy/scripts/init-secrets.sh`

**一句话定义**：顶层 secrets 将宿主机文件以只读文件形式挂到容器 `/run/secrets/<name>`（默认 0444 root 可读），官方镜像用 *_FILE 环境变量配合 file_env 读取。

### 1. 核心原理与机制详解

在 **非 Swarm 的 Docker Compose** 模式下，`secrets:` 的实现非常朴素但有效：
- Compose 解析顶层 `secrets:` 中的 `file: ./secrets/xxx`，在 `up` 创建容器时把宿主机文件内容挂载为容器内的独立小文件，路径默认为 `/run/secrets/<secret_name>`（`/run` 本身是 tmpfs）。
- 默认权限为 `0444`（所有用户可读），属主 `root:root`。在非 Swarm Compose 下，`uid`/`gid`/`mode` 长语法字段会被接受但底层 bind-mount 实现上**权限/属主覆盖支持有限**（这也是 MongoDB keyFile 无法直接靠 Compose 改成 0400 的根因）。
- 为什么比 `environment: MYSQL_ROOT_PASSWORD=xxx` 安全得多？环境变量会通过 `docker inspect`、容器内 `/proc/1/environ`、崩溃日志 dump 和子进程继承永久暴露，而且常被人顺手写进 Git；挂载文件不会出现在 `docker inspect` 的 `Env` 数组里（不过能 `docker exec` 进容器的 root 仍能 cat，所以还要配合非 root 运行与最小权限）。

官方镜像的统一约定是 **`file_env` 函数**：`MYSQL_ROOT_PASSWORD_FILE`、`MONGO_INITDB_ROOT_PASSWORD_FILE`、`GF_SECURITY_ADMIN_PASSWORD__FILE`（Grafana 是双下划线 `__FILE`）。Docker 官方 entrypoint 源码里的 `file_env` 逻辑是：若 `VAR_FILE` 非空则 `var="$(cat "$fileVar")"`，同时 `unset "$fileVar"`，最后以普通用户重新 `exec gosu mysql` 运行——由于文件是 0444，mysql 非特权用户同样能 cat 到内容。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- 顶层声明 12 个 secrets（`docker-compose.yml:1039-1063`），全部指向 `./secrets/` 下的本地文件，由 `deploy/scripts/init-secrets.sh` 用 `openssl rand -hex 24` 随机生成（Mongo keyFile 用 `openssl rand -base64 700` 去除换行）。
- MySQL 使用 `MYSQL_ROOT_PASSWORD_FILE`（42 行），Mongo 使用 `MONGO_INITDB_ROOT_PASSWORD_FILE`（155 行），Grafana 使用 `GF_SECURITY_ADMIN_PASSWORD__FILE`（931 行）。
- 不支持 `_FILE` 的官方镜像/自建工具怎么办？统一在 entrypoint wrapper 里 `cat /run/secrets/xxx`：如 Redis `tr -d '\r\n' < /run/secrets/redis_password`、mysqld-exporter 渲染成 `/tmp/exporter.cnf`、ShardingSphere-Proxy 的 `proxy-entrypoint.sh` 用 `sed` 替换 `__MYSQL_APP_PASSWORD__` 占位符。
- 12 个 secret 中 4 个业务密码通过 `target:` 改名映射给 Spring Boot（见下一节点）。

### 3. 常见误区、故障陷阱与排障要点

- **密码文件末尾换行**：用 `echo "pass" > file` 生成的密码末尾带 `\n`，某些组件 `cat` 后不 trim 导致认证莫名失败。脚本里统一 `tr -d '\r\n'` 或 Python `.strip()`（见 `mysql_common.py:14`）防御。
- **提交真实 `secrets/` 到 Git**：本方案 `.gitignore` 已忽略 `secrets/` 和 `.env`，`secrets/README.md` 除外。一旦误提交并 push，改 `.gitignore` 不能清除历史，必须轮换密码并用 `git filter-repo` 清史。
- Swarm 与 Compose 区别：只有 Docker Swarm 模式下 secrets 才由 Raft 日志加密存储、通过 overlay 网络按需分发到节点 tmpfs；普通 Compose 就是宿主机文件 bind mount。

### 4. 知识扩展与进阶演进

- **企业级密钥管理演进**：HashiCorp Vault Agent Injector（sidecar 定时渲染短期租约密码到 tmpfs 并支持自动续租）、AWS Secrets Manager CSI Driver（`secrets-store.csi.k8s.io`）、外部密钥 Operator（External Secrets Operator 同步云 KMS 到 K8s Secret）。核心思想都是：**应用侧无感知文件读取 + 定期自动轮换 + 审计日志**。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Spring Boot 3 `configtree` 密钥注入与属性宽松绑定优先级](#configtree-spring)
- [密钥全生命周期管理：安全熵源生成、Git 隔离、热轮换与 Vault/KMS 演进](./10-security-compliance-business.md#security-secret-lifecycle)
- [MongoDB keyFile 内部认证与 0400 权限死结：tmpfs 复制 `chown/chmod` 解法](./06-mongodb-replicaset.md#mongo-keyfile-auth)
- [Named Volumes、Bind Mounts 与 tmpfs 内存盘的取舍](#compose-volumes-tmpfs)
- **反向延伸（其他知识域中被引用于此）**：
  - [ShardingSphere-Proxy 5.5 配置文件体系变革与 SnakeYAML 自定义标签](./03-shardingsphere-proxy.md#ss-5-5-config-layout)
  - [MongoDB keyFile 内部认证与 0400 权限死结：tmpfs 复制 `chown/chmod` 解法](./06-mongodb-replicaset.md#mongo-keyfile-auth)
  - [mysqld-exporter 直连后端实例、监控账号限连与启动 flag 兼容避坑](./09-observability-sre.md#mysqld-exporter)
  - [Grafana Provisioning（配置即代码）、`__FILE` 双下划线变量与 RED/USE 大盘方法论](./09-observability-sre.md#grafana-provisioning)
  - [纵深防御（Defense in Depth）：从网络、进程、账号到日志的多层安全体系](./10-security-compliance-business.md#security-defense-depth)
  - [密钥全生命周期管理：安全熵源生成、Git 隔离、热轮换与 Vault/KMS 演进](./10-security-compliance-business.md#security-secret-lifecycle)

<a id="configtree-spring"></a>

## Spring Boot 3 `configtree` 密钥注入与属性宽松绑定优先级

- **难度层级**：`进阶`　**标签**：`Spring Boot 3`、`configtree`、`配置优先级`
- **本方案落地位置**：`docker-compose.yml:806-833`

**一句话定义**：通过 `SPRING_CONFIG_IMPORT=optional:configtree:/run/secrets/` 把 secret 文件内容直接映射成 Spring Environment 属性，配合 `target:` 改文件名实现标准属性名注入。

### 1. 核心原理与机制详解

Spring Boot 的配置抽象是 `Environment`，由多个 `PropertySource` 按优先级顺序排列（命令行参数 > `SPRING_APPLICATION_JSON` > 操作系统环境变量 > Java 系统属性 > `application.yml` 外部配置 > 配置文件内的 `spring.config.import` 导入源 > `application.yml` 默认值）。

`configtree:` 是 Spring Boot 2.4+ 引入的 **ConfigData 导入器**：它把指定目录下的每个普通文件视为一个属性项——**文件名 = 属性名，文件内容（去掉首尾空白） = 属性值**。目录嵌套则拼接为路径前缀（如 `/run/secrets/spring/datasource/password` 会变成 `spring.datasource.password`）。

这里有个巧妙的工程映射：Docker Compose secret 在宿主机上的文件名是 `mysql_app_password`，挂载到 `/run/secrets/mysql_app_password` 并不是 Spring 认识的属性名。Compose 长语法支持：
```yaml
secrets:
  - source: mysql_app_password
    target: spring.datasource.password
```
这样容器里出现的文件就叫 `/run/secrets/spring.datasource.password`，`configtree:` 一读取，正好对应 `spring.datasource.password`！同理映射出 `spring.data.redis.password`、`spring.data.mongodb.password` 和自定义的 `meinian.minio.secret-key`（对应 `application.yml` 里的 `${meinian.minio.secret-key}`）。

同时非密码类配置用 Spring Boot 的 **Relaxed Binding（宽松绑定）环境变量规则**：把驼峰属性转大写、点号换下划线（`spring.datasource.url` → `SPRING_DATASOURCE_URL`）。环境变量优先级高于 `configtree:` 导入源，因此 `environment` 管非敏感地址，secret 管密码，分工清晰不冲突。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `docker-compose.yml:806`：`SPRING_CONFIG_IMPORT: "optional:configtree:/run/secrets/"`。`optional:` 前缀很重要：当本地开发没挂 secret 目录时不至于启动直接抛 `ConfigDataException`。
- `825-833`：4 组 `source` / `target` 映射，分别对应 MySQL 数据源、Redis、MongoDB 和 MinIO 密钥。
- `804-816`：`JAVA_TOOL_OPTIONS` 设置 JVM 内存比例，`SPRING_DATASOURCE_URL` 指向 `jdbc:mysql://haproxy-proxy:3307/...`，`SPRING_DATA_REDIS_SENTINEL_MASTER/NODES` 指向 Sentinel，`SPRING_DATA_MONGODB_AUTHENTICATION_DATABASE` 指向 `mnd_health`（保证 Mongo 用户在业务库认证通过）。

### 3. 常见误区、故障陷阱与排障要点

1. **误以为 `target` 可以改变容器内挂载目录位置**：`target: spring.datasource.password` 是相对于 `/run/secrets/` 的文件名，Compose 会自动拼成 `/run/secrets/spring.datasource.password`。
2. **YAML 中大小写混写属性名**：文件名必须是小写 kebab/camel 的 canonical form（如 `spring.datasource.password`），不要写成 `spring.datasource.PASSWORD`，否则 `configtree` 属性源可能匹配不上（宽松绑定对文件名大小写敏感度高于环境变量）。
3. Spring Boot 内部若同时存在 `spring.data.mongodb.uri` 和拆散的 `host/port/username` 属性，`uri` 优先级更高且会覆盖其他字段——本方案只配拆散字段，避免互斥冲突。

### 4. 知识扩展与进阶演进

- **Spring Cloud Kubernetes ConfigMap/Secret PropertySource**：K8s 环境下更原生的是 `spring.config.import=kubernetes:`，直接通过 API Server 读取并支持事件热刷新（`@RefreshScope`）。
- **其他语言的等价方案**：Go 常用 `viper` 或 `a8m/envsubst` 启动前渲染 env；Node.js 用 `dotenv` 或自己读 `/run/secrets`；Java 之外的语言读 Docker Secret 最通用的模式就是“读文件 + trim”。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Docker Secrets 挂载机制、`_FILE` 约定与官方 Entrypoint `file_env`](#docker-secrets)
- [MongoDB 用户归属库（authSource）规则与 Spring Boot 认证配置避坑](./06-mongodb-replicaset.md#mongo-user-authsource)
- [Sentinel 配置文件持久化改写机制与客户端自动发现原理](./05-redis-sentinel.md#redis-sentinel-persist-client)
- [密钥全生命周期管理：安全熵源生成、Git 隔离、热轮换与 Vault/KMS 演进](./10-security-compliance-business.md#security-secret-lifecycle)
- **反向延伸（其他知识域中被引用于此）**：
  - [MongoDB 用户归属库（authSource）规则与 Spring Boot 认证配置避坑](./06-mongodb-replicaset.md#mongo-user-authsource)
  - [密钥全生命周期管理：安全熵源生成、Git 隔离、热轮换与 Vault/KMS 演进](./10-security-compliance-business.md#security-secret-lifecycle)

<a id="container-entrypoint"></a>

## Entrypoint、PID 1 信号处理、`exec` 与非 root 降权

- **难度层级**：`基础`　**标签**：`Entrypoint`、`信号`、`su-exec/gosu`、`非root`
- **本方案落地位置**：`deploy/redis/scripts/start-redis.sh:1-15, deploy/shardingsphere/proxy-entrypoint.sh:100-103, deploy/tools/Dockerfile`

**一句话定义**：用 exec 数组形式和 shell 内 `exec` 替换让真正的业务进程成为 PID 1，正确接收 docker stop 的 SIGTERM；wrapper 以 root 做初始化后降权运行服务。

### 1. 核心原理与机制详解

Linux 容器的 PID 1 不是一个普通的进程——**内核不对 PID 1 执行默认信号终止处理**（如果进程没有显式注册 SIGTERM 信号处理器，`kill -TERM 1` 不会杀死它！）。所以：

1. **Shell 形式 vs exec 形式**：
   - 错误：`entrypoint: python /app/main.py`（Compose 会走 `/bin/sh -c`），PID 1 是 `sh`，`docker stop` 发 SIGTERM 给 `sh`，Python 进程收不到，10 秒后 Docker 直接 `SIGKILL` 强杀（MySQL 未正常关闭可能触发下次崩溃恢复，应用可能正在写文件被腰斩）。
   - 正确：`entrypoint: ["/bin/sh", "-c"]` + 末尾 `exec "$0" "$@"` 或 `exec /bin/mysqld_exporter ...`（见本方案 mysqld-exporter wrapper），`exec` 系统调用用新程序镜像替换当前 shell 进程，**保持 PID 不变**，业务进程直接成为 PID 1。
2. **Root 初始化 + 降权模式（Wrapper 模式）**：很多运维初始化（`chown -R mysql:mysql /data`、复制 keyFile 到 tmpfs 后 `chmod 0400`、生成配置文件）需要 root 权限，但长期运行的服务进程不应是 root。标准做法：
   - Docker 官方 MySQL entrypoint：root 启动 → 初始化数据目录 → `exec gosu mysql mysqld ...`。
   - 本方案 Redis `start-redis.sh`：`chown -R redis:redis /data` → `exec su-exec redis redis-server ...`（`su-exec` 是 Alpine 下极轻量的 C 实现 setuid 工具，替代 gosu，无额外依赖）。
   - Python HA 工具镜像：直接在 Dockerfile 里写 `USER 10001:10001`，容器启动就是非 root，连 wrapper 都省了（最安全，前提是挂载卷权限允许写）。
3. **`docker stop` 完整过程**：向 PID 1 发 `SIGTERM` → 等待 `stop_grace_period`（默认 10s）→ 仍未退出则发 `SIGKILL`。`ha_controller.py` 显式 `signal.signal(signal.SIGTERM, _stop)` 设置退出标志并优雅关闭 HTTP 服务。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `start-redis.sh:667-673`：`run_as_redis` 函数先 `chown /data`，判断 `$(id -u) = 0` 则用 `exec su-exec redis "$@"`，非 root 则直接 `exec "$@"`；Sentinel 分支（687 行）同样 `exec su-exec redis redis-sentinel /data/sentinel.conf`。
- `start-mongo.sh:725`：wrapper 复制完 keyFile 后执行 `exec /usr/local/bin/docker-entrypoint.sh mongod ...`——把控制权交回 MongoDB 官方 entrypoint（官方脚本内部会继续 `exec mongod` 并完成 `chown`），链式复用而非重写官方逻辑。
- `proxy-entrypoint.sh:902`：`exec /opt/shardingsphere-proxy/bin/start.sh ...`，官方 `start.sh` 中因环境变量 `IS_DOCKER` 非空而走 `exec $JAVA ...` 前台分支（`docker-compose.yml:226` 显式设置 `IS_DOCKER: "true"`）。
- `alertmanager`（899-904 行）与 `mysqld-exporter`（259-266 行）：生成 tmpfs 配置后 `exec` 主二进制。

### 3. 常见误区、故障陷阱与排障要点

- **Alpine `/bin/sh` 是 BusyBox ash，不是 bash**：挂载 `#!/usr/bin/env bash` 的脚本到 Alpine 镜像（如 Redis alpine、HAProxy alpine）会报 `not found`（若 bash 未安装）。本方案 `start-redis.sh` 第一行特意写 `#!/bin/sh` 并避免 bashism（如数组），而 `mongo-init.sh` 用 bash 的是 Debian 系 `mongo:7.0` 镜像。
- **僵尸进程问题**：PID 1 若是自己写的简单 Python/shell 程序而不回收子进程，僵尸进程会堆积。可加 Compose `init: true`（注入 `docker-init` tini 作为 PID 1 负责回收与转发信号）。

### 4. 知识扩展与进阶演进

- **K8s 中对应机制**：Pod 的 `securityContext: {runAsNonRoot: true, runAsUser: 10001, allowPrivilegeEscalation: false, capabilities: {drop: ["ALL"]}}`。其中 `allowPrivilegeEscalation: false` 就等价于本方案广泛使用的 `security_opt: [no-new-privileges:true]`（通过 Linux `PR_SET_NO_NEW_PRIVS` prctl 禁止 setuid 二进制提权）。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [YAML 锚点/合并键与 Compose 多段配置合并语义](#compose-yaml-merge)
- [资源限额、JVM 容器感知、日志轮转与 `$$` 转义安全基线](#container-limits-security)
- [MGR 存储引擎硬约束、`loose-` 前缀、字符集与 InnoDB 双 1 持久化](./02-mysql-mgr-gtid.md#mysql-innodb-mgr-constraints)
- [纵深防御（Defense in Depth）：从网络、进程、账号到日志的多层安全体系](./10-security-compliance-business.md#security-defense-depth)
- **反向延伸（其他知识域中被引用于此）**：
  - [Sentinel 配置文件持久化改写机制与客户端自动发现原理](./05-redis-sentinel.md#redis-sentinel-persist-client)
  - [启动脚本拓扑自纠正：防旧主重启变“独立新主”或“自我复制”](./05-redis-sentinel.md#redis-startup-topology-check)
  - [MongoDB keyFile 内部认证与 0400 权限死结：tmpfs 复制 `chown/chmod` 解法](./06-mongodb-replicaset.md#mongo-keyfile-auth)
  - [MinIO 镜像供应链风险、社区版 Console 变更与 `mc` 容器无 Shell 的多阶段构建解法](./07-minio-ec-storage.md#minio-image-supply-chain)

<a id="container-limits-security"></a>

## 资源限额、JVM 容器感知、日志轮转与 `$$` 转义安全基线

- **难度层级**：`进阶`　**标签**：`资源治理`、`cgroup`、`JVM`、`日志轮转`、`安全加固`
- **本方案落地位置**：`docker-compose.yml:25-34, 107-111, 228, 804, deploy/shardingsphere/conf/global.yaml`

**一句话定义**：`deploy.resources.limits` 在 Compose 下通过 cgroup 生效，JVM 通过 RAMPercentage 自适应；统一 50m×5 日志轮转防磁盘打满，`no-new-privileges` 防提权。

### 1. 核心原理与机制详解

**1. 资源限制的底层实现（cgroups）**：
Docker Compose 非 Swarm 模式下同样支持 `deploy.resources.limits`（这一点与很多人的印象相反：`deploy.replicas` 在非 Swarm 下不支持，但 `limits` 和 `reservations` 会被 Compose 翻译成 `docker run --cpus --memory` 传给 cgroup 控制器）。`cpus: "2.0"` 限制 CPU 配额（cpu.cfs_quota_us / cpu.max）；`memory: 2G` 限制内存上限（memory.limit_in_bytes / memory.max），一旦进程超过限制且回收无效，内核 OOM Killer 会直接杀掉容器内进程。

**2. JVM 容器内存感知（JDK 8u191+ / JDK 11+）**：
Java 进程如果 `-Xmx` 写死 4G，而容器限额只有 1.5G，JVM 在堆涨到 4G 之前就会先被 cgroup OOM 杀掉！现代 JDK 默认开启 `UseContainerSupport`，按容器内存百分比算堆：
- ShardingSphere-Proxy 官方脚本读取 `CGROUP_MEM_OPTS`，本方案设为 `-XX:InitialRAMPercentage=60.0 -XX:MaxRAMPercentage=60.0`——1536M 限额 × 60% ≈ 921M 堆上限，剩下 40%（约 600M）留给堆外内存（Netty Direct Buffer、Metaspace、线程栈、JIT 编译缓存）。
- `app` 服务通过 `JAVA_TOOL_OPTIONS: "-XX:InitialRAMPercentage=50.0 -XX:MaxRAMPercentage=70.0 ..."` 传入——`JAVA_TOOL_OPTIONS` 是 JVM 启动器自动读取的环境变量，**无需修改后端镜像的 Dockerfile ENTRYPOINT 也能生效**，非常适合运维注入调优参数。

**3. 日志与磁盘保护**：
Linux 默认 `json-file` 日志驱动把容器 stdout/stderr 写进 `/var/lib/docker/containers/<id>/<id>-json.log`，**默认无大小上限**——一旦应用死循环打印异常或开了 SQL 日志，几小时就能把宿主机磁盘写满导致全站 MySQL/Mongo 宕机。统一配置 `max-size: "50m"`、`max-file: "5"`、`compress: "true"`（压缩归档历史日志）把单容器日志限制在 250MB 左右。

**4. `$$` 转义与配置验证**：
Compose 在解析 YAML 时会做变量插值（`${VAR}`），想给容器内部 shell 留一个 `$` 必须写成 `$$`。注意 `docker compose config` 输出里依然显示 `$$`（这是供二次传给 compose 时还原的转义形式），不代表运行时错。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- 全栈几乎所有服务都配置了 `logging: *default-logging`（25-30 行）与 `security_opt: [no-new-privileges:true]`（32-34 行）。
- `global.yaml` 同步关闭 `sql-show: false`（注释说明：生产关闭 SQL 明文日志，防止体检敏感信息泄露及磁盘打满，需排查时用 DistSQL 在线开启）——这是“应用配置层 + 容器日志层”双重防打满。
- 典型内存预算：Redis `REDIS_MAXMEMORY=384mb` 对应容器 limit `768M`（2 倍关系防 AOF 缓冲 OOM）；ZK `512M`、Sentinel `128M`、HAProxy `256M`、MySQL 每节点 `2G`（buffer pool 命令行覆盖为 512M）。
- `.gitattributes` 配置 `*.sh text eol=lf`（以及 `.yml`/`.yaml`/`Dockerfile` 等），强制 Windows Git checkout 时保留 LF 换行，配合根目录 `.gitignore` 忽略 `secrets/` 与 `.env`。

### 3. 常见误区、故障陷阱与排障要点

- **堆内存 + 直接内存 + 线程栈超出 limit**：Proxy `proxy-frontend-executor-size: 32`、`kernel-executor-size: 32` 等 Netty/Java 线程默认栈大小约 1MB/线程，加上堆外缓冲区，预留 40% 堆外空间是必要的。
- **`ports` 绑定公网的风险**：`ports` 左边如果不写 `127.0.0.1`，默认绑 `0.0.0.0` 所有网卡，云服务器安全组一旦放行 3306/6379/27017，数据库直接暴露公网被勒索。本方案 `BIND_IP` 默认 `127.0.0.1`（仅 HTTPS 443 在未设 BIND_IP 时回退 `0.0.0.0`）。

### 4. 知识扩展与进阶演进

- **cgroup v2 与 PSI（Pressure Stall Information）**：现代 Linux 内核（5.2+）cgroup v2 提供 CPU/IO/Memory 压力停滞指标，Prometheus 可据此更早发现资源争抢而非等 OOM。
- **资源配额计算方法**：生产容量规划通常按“基线 RSS × 1.3 + 峰值突发缓冲”设定 limit，CPU limit 不宜对延迟敏感型数据库卡得过死（CPU 节流 `cpu.stat throttled` 会造成 P99 延迟突刺——有时给内存硬 limit、给 CPU 较高 limit 或只配 requests 更稳）。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [容器内存上限 = `maxmemory` × 2 的底层原因：AOF 重写缓冲、fork COW 与 jemalloc](./05-redis-sentinel.md#redis-memory-aof-buf)
- [纵深防御（Defense in Depth）：从网络、进程、账号到日志的多层安全体系](./10-security-compliance-business.md#security-defense-depth)
- [Proxy 后端连接池隔离、`initializationFailTimeout: -1` 与 `-f` 强制启动容错](./03-shardingsphere-proxy.md#ss-pool-failfast)
- [Nginx 限流（漏桶 `limit_req`）、限连（`limit_conn`）与真实 IP 透传链](./08-gateway-haproxy-nginx.md#nginx-ratelimit-headers)
- **反向延伸（其他知识域中被引用于此）**：
  - [MGR 存储引擎硬约束、`loose-` 前缀、字符集与 InnoDB 双 1 持久化](./02-mysql-mgr-gtid.md#mysql-innodb-mgr-constraints)
  - [`maxmemory-policy noeviction`：为什么库存 key 绝不能被 LRU 淘汰](./05-redis-sentinel.md#redis-noeviction)
  - [容器内存上限 = `maxmemory` × 2 的底层原因：AOF 重写缓冲、fork COW 与 jemalloc](./05-redis-sentinel.md#redis-memory-aof-buf)
  - [可观测性三大支柱（Metrics、Logs、Traces）与传统监控的区别](./09-observability-sre.md#observability-3pillars)
  - [node-exporter 宿主机挂载采集机制与磁盘告警漏报案例精读（真实排障）](./09-observability-sre.md#node-exporter-cgroup)

---

## 域间导航

- 下一域：[D2 · MySQL MGR 组复制与 GTID 一致性](./02-mysql-mgr-gtid.md)
- 返回：[知识网总索引 README](/knowledge/)
