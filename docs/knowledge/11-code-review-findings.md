# 附册 · 深度代码精读发现的 7 个实战细节与二次加固建议

> 本附册是本次编写知识网时，逐行通读 `docker-compose.yml`（1118 行）、`deploy/tools/*.py` 以及全部 Shell/配置模板后的**真实代码级发现**。它们不代表原架构方向有误——相反，整体架构已覆盖了 K1–K4、GTID 超集、Secrets 等核心设计——但这些细节属于“真正上生产跑起来之前，值得再拧紧的一颗螺丝”。前 4 个建议优先修正，后 3 个属于上线前核查与体验优化项。

---

## 1. 磁盘告警漏报风险：`node-exporter` 的 `/rootfs` 挂载点 vs `mountpoint="/"`

- **严重级别**：高（告警静默失效）
- **涉及文件**：`docker-compose.yml:958-966`、`deploy/observability/prometheus/rules/meinian-alerts.yml:1170-1184`

**代码事实**：
`node-exporter` 通过 `- /:/rootfs:ro` 把宿主机根目录挂到容器的 `/rootfs`，并指定 `--path.rootfs=/rootfs`。这导致宿主机根分区在指标里的 `mountpoint` 标签值是 **`"/rootfs"`**（文件系统类型为 `ext4`/`xfs`），而容器内 `mountpoint="/"` 对应的是 `overlay` 文件系统。

而当前告警规则写的是：
```txt
(1 - node_filesystem_avail_bytes{mountpoint="/",fstype!~"tmpfs|overlay"} / node_filesystem_size_bytes{mountpoint="/",fstype!~"tmpfs|overlay"}) > 0.8
```
由于 `fstype!~"overlay"` 排除了容器的 `/`，而 `mountpoint="/"` 又排除了宿主机的 `/rootfs`，**这条 PromQL 实际返回空向量，永远不可能触发**！宿主机根盘被日志或 MySQL binlog 写满时，磁盘告警不会响。

**修复建议**：把两处规则（80% warning 与 90% critical）的标签过滤统一改为：
```yaml
# MndDiskUsageHigh: expr 修改
expr: (1 - node_filesystem_avail_bytes{mountpoint="/rootfs", fstype!~"tmpfs|overlay|squashfs"} / node_filesystem_size_bytes{mountpoint="/rootfs", fstype!~"tmpfs|overlay|squashfs"}) > 0.8
# MndDiskUsageCritical 同理把 0.8 改为 0.9
```
另建议增加预测型告警：`predict_linear(node_filesystem_avail_bytes{mountpoint="/rootfs"}[6h], 4*3600) < 0`（预测 4 小时内写满提前预警）。

> 对应知识节点：[node-exporter 宿主机挂载采集机制与磁盘告警漏报案例](./09-observability-sre.md#node-exporter-cgroup)

---

## 2. DistSQL 连续失败缺乏专门告警（`mnd_ha_dist_sql_errors_total` 未被告警规则使用）

- **严重级别**：中高（路由更新失败可能无人感知）
- **涉及文件**：`deploy/tools/ha_controller.py:619-628`、`deploy/observability/prometheus/rules/meinian-alerts.yml`

**代码事实**：
`reconcile_once()` 中，如果 `apply_readwrite_rule(...)` 执行 DistSQL 失败，代码捕获异常后只做两件事：
1. `inc_metric("mnd_ha_dist_sql_errors_total")`（指标值加 1）；
2. `log.error(...)`。
因为异常在内部被吞掉，函数继续往下走到第 628 行，**依然更新 `mnd_ha_last_success_timestamp_seconds` 为当前时间**！
而现有告警 `MndHaControllerStale` 只监控 `time() - mnd_ha_last_success_timestamp_seconds > 45`——所以即便 DistSQL 已经连续失败了 1 小时，控制器巡检时间戳依然每秒刷新，**Staleness 告警不会触发**。同时 `meinian-alerts.yml` 里没有任何规则引用 `mnd_ha_dist_sql_errors_total`。

**修复建议**：在 `meinian-alerts.yml` 的 `meinian-ha` 组中补充一条规则（不用改 Python 代码即可生效）：
```yaml
      - alert: MndDistSqlApplyFailing
        expr: increase(mnd_ha_dist_sql_errors_total[5m]) >= 2
        for: 0m
        labels:
          severity: critical
        annotations:
          summary: "ShardingSphere Proxy 路由规则下发持续失败"
          description: "过去 5 分钟内 DistSQL ALTER READWRITE_SPLITTING 失败超过 2 次，Proxy 写主/读列表可能未随 MGR 切换更新！"
```
修改后在 `monitoring` 启用时执行 `curl -X POST http://127.0.0.1:9090/-/reload` 热加载规则即可。

> 对应知识节点：[路由签名幂等防抖与失败重试机制](./04-ha-controller-design.md#ha-signature-idempotent)

---

## 3. `sentinel-1/2/3` 模板文件被重复挂载到两个不同目标路径

- **严重级别**：低（冗余挂载，不影响运行，但易造成配置误改误解）
- **涉及文件**：`docker-compose.yml:121-129, 627-646`

**代码事实**：
公共锚点 `x-sentinel-common` 里已经声明了：
`./deploy/redis/conf/sentinel.conf.template:/opt/redis/conf/sentinel.conf.template:ro`
而子服务 `sentinel-1`、`sentinel-2`、`sentinel-3` 在覆盖 `volumes` 时写成：
`./deploy/redis/conf/sentinel.conf.template:/opt/redis/sentinel.conf.template:ro`（目标路径少了 `/conf`）。
因为 Compose 对 `volumes` 按 **target 目标路径** 合并，目标路径不同会**同时保留两份挂载**。启动脚本 `start-redis.sh` 实际读取的是 `/opt/redis/conf/sentinel.conf.template`（来自锚点的正确路径），所以功能正常，但容器里多了一份无用的挂载点。

**修复建议**：将 `sentinel-1/2/3` 里的这行挂载直接删掉（公共锚点里已经有了），或者统一目标路径为 `/opt/redis/conf/sentinel.conf.template`。删完执行 `docker compose config -q` 验证。

> 对应知识节点：[YAML 锚点与 Compose 多段配置合并语义](./01-docker-compose-engineering.md#compose-yaml-merge)、[Sentinel 配置文件持久化机制](./05-redis-sentinel.md#redis-sentinel-persist-client)

---

## 4. `redis-exporter` 固定采集 `redis-1`（故障切换后监控视角偏移）

- **严重级别**：中（主从切换后指标语义混淆）
- **涉及文件**：`docker-compose.yml:977-995`

**代码事实**：
`redis-exporter` 配置了 `REDIS_ADDR: redis://redis-1:6379`，指向固定容器 `redis-1`。如果 `redis-1` 宕机、Sentinel 把 `redis-2` 选为新主：
- 若 `redis-1` 重启回来变成从库，`redis-exporter` 采集的是 `redis-1` 这个**从库**的数据（`redis_instance_info{role="slave"}`），原有的主库指标标签角色变了，基于单实例的告警（如主库 QPS、内存）会发生语义偏移；
- 同时 `redis-exporter` **看不到 Sentinel 自身的视角**（如 `mymaster` 当前主地址、哨兵客观下线状态），Prometheus 也没有部署专门的 `redis-sentinel-exporter`。

**改进方向**（可选增强，不必立刻改）：
- 短期：通过 Grafana 面板按 `role` 标签聚合或查看全部 3 个 Redis 节点（把 `redis-exporter` 改为多目标 exporter 模式，或用 3 个 exporter 分别对应 `redis-1/2/3`），监控面板同时展示 3 个节点的 `connected_slaves` 与 `role`；
- 进阶：补充采集 Sentinel 指标（通过 Sentinel `INFO sentinel` 查看 `masters` 状态与 `num-other-sentinels`，判断 Sentinel 集群自身是否健康）。

> 对应知识节点：[Redis Sentinel 故障转移全流程](./05-redis-sentinel.md#redis-sentinel-failover-flow)、[mysqld-exporter 直连原则](./09-observability-sre.md#mysqld-exporter)

---

## 5. MinIO 外部访问地址协议（HTTPS vs HTTP）与本地直连一致性核查

- **严重级别**：中（影响本机预签名 URL 直接下载测试）
- **涉及文件**：`docker-compose.yml:189, 818, 521`（MinIO ports 映射 `9000:9000`）

**代码事实**：
`minio-1` 容器启动的 API 端口 9000 **默认是 HTTP**（未挂载证书给 MinIO），映射到宿主机 `127.0.0.1:9000` 后本机访问地址是 `http://127.0.0.1:9000`。
而 `app` 配置中：
- `MEINIAN_MINIO_PUBLIC_ENDPOINT: https://localhost:${MINIO_API_PORT:-9000}`（写的是 **https**）
- `MINIO_BROWSER_REDIRECT_URL: https://localhost:${MINIO_CONSOLE_PORT:-9001}`（9001 控制台也是 **http**）

因此本地未上 HTTPS 反代时，若直接把生成的 `https://localhost:9000/...` 预签名 URL 贴进浏览器访问，会因 MinIO 9000 端口说 HTTP 而握手失败（`ERR_SSL_PROTOCOL_ERROR`）。

**改进方向**：
- 纯本地测试时把 `MEINIAN_MINIO_PUBLIC_ENDPOINT` 改为 `http://127.0.0.1:${MINIO_API_PORT:-9000}`（生产域名用 `https://minio.你的域名.com`，并在 Nginx 加一个 `server_name minio...` 的 server 块 `proxy_pass http://minio-1:9000` 且 `proxy_set_header Host $host;`）。
- `MINIO_BROWSER_REDIRECT_URL` 在本地对应改为 `http://localhost:9001`（或浏览器直接输入 `http://127.0.0.1:9001` 登录控制台）。

> 对应知识节点：[SigV4 Host 签名陷阱与双 Endpoint](./07-minio-ec-storage.md#minio-sigv4-host-pitfall)

---

## 6. DistSQL `ALTER` 语句对 `transactionalReadQueryStrategy` 字段的保留性需真机核验

- **严重级别**：中（上线前核查项）
- **涉及文件**：`deploy/tools/ha_controller.py:568-578`、`deploy/shardingsphere/conf/database-mnd.yaml`

**代码事实**：
YAML 中配置了 `transactionalReadQueryStrategy: PRIMARY`，而 `ha_controller.py` 生成的 SQL 为：
`ALTER READWRITE_SPLITTING RULE mnd_group (WRITE_STORAGE_UNIT=..., READ_STORAGE_UNITS(...), TYPE(NAME="ROUND_ROBIN"))`
没有显式带上 `transactionalReadQueryStrategy`。ShardingSphere 的 ALTER 规则语义是“用传入参数构造规则配置并替换原有规则”，不同版本对未指定可选字段是“保留旧值”还是“回填默认值”存在演进差异。

**上线前核查步骤**：
在真实 5.5.2 环境启动后，连上 Proxy 执行一次控制器自动切换后的查询验证：
```sql
USE `mnd-health`;
SHOW READWRITE_SPLITTING RULES;
```
检查输出中的 `transactionalReadQueryStrategy` 列是否仍为 `PRIMARY`（或预期值）。若发现被重置为默认值，可在 `ha_controller.py` 的 `apply_readwrite_rule` SQL 语句中按 5.5.2 DistSQL 文法显式补充该子句（具体子句名以 `SHOW READWRITE_SPLITTING RULES` 和 5.5.2 RAL 文法为准）。

> 对应知识节点：[5.5 READWRITE_SPLITTING 新语法与避坑](./03-shardingsphere-proxy.md#ss-rws-rule-55)、[事务内读主策略](./03-shardingsphere-proxy.md#ss-transactional-read)

---

## 7. Spring Boot 反代转发头策略 `SERVER_FORWARD_HEADERS_STRATEGY`

- **严重级别**：低（影响后端生成跳转/绝对 URL 时的协议前缀）
- **涉及文件**：`docker-compose.yml:802-825`、`deploy/nginx/conf.d/meinian.conf`

**代码事实**：
Nginx 已在反代时传了 `X-Forwarded-Proto $scheme`、`X-Forwarded-For` 和 `Host`，但 `app` 环境变量中未设置 `SERVER_FORWARD_HEADERS_STRATEGY`。若 Nginx 443 对外 HTTPS、对内 HTTP 转发给 Tomcat，未开启该策略时 Spring Boot 默认可能忽略 `X-Forwarded-Proto`——当后端接口返回 302 重定向地址、密码重置链接或 WebSocket 绝对地址时，有可能拼出 `http://` 而不是 `https://`。

**修复建议**：在 `app.environment` 中加一行：
```yaml
SERVER_FORWARD_HEADERS_STRATEGY: framework
```
让 Spring Boot 通过 ForwardedHeaderFilter 自动把 `X-Forwarded-Proto` 还原进 `request.getScheme()`。

> 对应知识节点：[Nginx HTTPS 与转发头](./08-gateway-haproxy-nginx.md#nginx-https-hsts)、[WebSocket 反向代理](./08-gateway-haproxy-nginx.md#nginx-websocket)

---

> 返回 [知识网总索引 README](/knowledge/) ｜ 交互式知识网门户：`index.html`
