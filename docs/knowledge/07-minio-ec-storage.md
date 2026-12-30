# D7 · MinIO 纠删码对象存储与报告安全

> 返回总索引：[美年大健康 Docker Compose 知识网总览](/knowledge/) ｜ 交互式知识网与结构图门户：直接用浏览器打开 <a href="/knowledge-portal/index.html" target="_blank" rel="noopener" class="vp-raw">`index.html`</a>（完全离线可用）
>
> **本域关键词**：纠删码、Reed-Solomon、Presigned URL、SigV4、IAM、供应链

## 本域导读

体检报告 PDF 与套餐图存储。深入 Reed-Solomon 纠删码（EC:2 读容忍 2 节点、写容忍 1 节点的数学推导）、纠删码集合扩容边界、私有桶与预签名 URL、SigV4 Host 签名坑（内外网 Endpoint 分离）、版本控制与 IAM ARN 规则、镜像供应链与 AGPLv3。

## 本域知识结构图（Mermaid Mindmap）

```mermaid
mindmap
  root((MinIO 纠删码对象存储与报告安全))
    为什么报告 PDF 用对象存储（S3 协议）而不是本地磁盘或数据库 BLOB
    纠删码（Erasure Coding）数学原理：EC：2 读容忍 2 节点、写容忍 1 节点的推导
    纠删码集合（Erasure Set）、存储池（Server Pools）与扩容边界
    私有桶（Private Bucket）与预签名 URL（Presigned URL）安全下载链路
    AWS SigV4 签名 `Host` 头陷阱：内外网双 Endpoint 配置（`MEINIAN_MINIO_ENDPOINT` vs `PUBLIC_ENDPOINT`）
    桶版本控制、软删除保护与 IAM Policy ARN 资源层级规则
    MinIO 镜像供应链风险、社区版 Console 变更与 `mc` 容器无 Shell 的多阶段构建解法
```

## 本域知识节点目录

- [`基础` · 为什么报告 PDF 用对象存储（S3 协议）而不是本地磁盘或数据库 BLOB](#minio-why-s3) —— 本地磁盘容器重建或跨节点共享困难，数据库 BLOB 会让库体积膨胀拖慢备份；对象存储通过 HTTP S3 API 提供高吞吐、水平扩展、天然支持预签名 URL 直传直下的二进制存储。
- [`进阶` · 纠删码（Erasure Coding）数学原理：EC:2 读容忍 2 节点、写容忍 1 节点的推导](#minio-erasure-coding) —— 把对象切条带编码为 K 个数据块和 M 个校验块（EC:2），4 块中拿到任意 2 块即可还原完整对象：所以读只需 2 块（容忍 2 节点故障），写需法定多数 3 块成功（容忍 1 节点故障）。
- [`扩展` · 纠删码集合（Erasure Set）、存储池（Server Pools）与扩容边界](#minio-erasure-set-pools) —— MinIO 把多个驱动器划分为纠删码集合条带化存放，容量扩展通过追加完整新存储池（Server Pools）实现而不是往旧命令里随手加机器；官方建议单池 4 的倍数盘。
- [`实战` · 私有桶（Private Bucket）与预签名 URL（Presigned URL）安全下载链路](#minio-private-presigned) —— 桶设为私有拒绝匿名访问，后端应用校验用户身份后用临时签名生成短时有效 URL 给客户端直连下载，既不暴露密钥也不让大文件流经应用服务器。
- [`实战` · AWS SigV4 签名 `Host` 头陷阱：内外网双 Endpoint 配置（`MEINIAN_MINIO_ENDPOINT` vs `PUBLIC_ENDPOINT`）](#minio-sigv4-host-pitfall) —— 预签名 URL 的签名哈希覆盖了 Host 请求头，生成 URL 时用的域名必须和用户浏览器实际访问 MinIO 时的域名完全一致，否则 100% 报 SignatureDoesNotMatch。
- [`进阶` · 桶版本控制、软删除保护与 IAM Policy ARN 资源层级规则](#minio-versioning-iam) —— 报告桶开启版本控制防止误覆盖不可追溯；MinIO IAM Policy 中 ListBucket 针对桶 ARN 而 GetObject 针对桶/* 对象 ARN，写错斜杠层级会导致权限静默不生效。
- [`实战` · MinIO 镜像供应链风险、社区版 Console 变更与 `mc` 容器无 Shell 的多阶段构建解法](#minio-image-supply-chain) —— 2025 年后 MinIO 社区版精简 Web 控制台且 minio/minio 从 Docker Hub 下架；官方 mc 基于 ubi9-micro 无 /bin/sh 且 ENTRYPOINT 为 mc，需自建多阶段镜像把静态二进制拷入 alpine 执行初始化脚本。

---

<a id="minio-why-s3"></a>

## 为什么报告 PDF 用对象存储（S3 协议）而不是本地磁盘或数据库 BLOB

- **难度层级**：`基础`　**标签**：`对象存储`、`S3 API`、`非结构化数据`、`存储选型`
- **本方案落地位置**：`docker-compose.yml:699-759, 817-821`

**一句话定义**：本地磁盘容器重建或跨节点共享困难，数据库 BLOB 会让库体积膨胀拖慢备份；对象存储通过 HTTP S3 API 提供高吞吐、水平扩展、天然支持预签名 URL 直传直下的二进制存储。

### 1. 核心原理与机制详解

美年方案里有两大类非结构化文件：**体检报告 PDF**（几十个页面、图表、检验表格合成的二进制文件，通常 1–10MB，总量随年体检量线性增长到 TB 级）和 **套餐封面/宣传图片**（小图，几百 KB）。把这些文件放哪，是架构选型基本功：

**方案 A：存 MySQL BLOB 字段（MediumBlob / LongBlob）**
- 缺点显著：1) 每次备份 MySQL（mysqldump/XtraBackup）都要把几百 GB 的 PDF 文件一起打包，备份和恢复时间拉长几十倍；2) InnoDB 对超过 8KB（页大小一半左右）的 BLOB 字段做**行外存储（Off-page Storage）**，大对象读取增加额外页跳转开销，且事务 redo log 会记录 BLOB 变更导致日志暴涨；3) 客户端下载报告必须通过后端应用从 DB 读出来再流式写给浏览器，白白消耗应用服务器内存、Tomcat 线程和带宽。
- 所以 BLOB 只用于极小图标或必须与某条记录强原子绑定的小元数据，绝不用于大批量 PDF。

**方案 B：存宿主机本地磁盘（Nginx 直接挂目录返回文件）**
- 开发期最省事，但生产问题多：
  1) **多实例应用共享难**：`app` 若部署多个副本，文件存在 A 容器本地，请求被负载均衡到 B 容器下载时文件找不到（404）；挂载同一个 NFS 网络盘又引入单点与网络文件锁性能问题。
  2) **安全性难控**：直接暴露静态目录 URL（如 `https://xxx/reports/2026-12-29-张三-身份证.pdf`）极易被遍历猜测（URL 未授权访问，医疗隐私泄露红线！）；自己写鉴权下载接口又把所有下载流量压在应用服务器上。
  3) 磁盘坏了一块文件就全丢，需要自己写同步脚本做冗余。

**方案 C：S3 兼容对象存储（MinIO，本方案选择）**
- **接口标准化（S3 API）**：Amazon S3 协议已是对象存储的事实工业标准，Java 用 AWS SDK for Java v2 或 MinIO Java SDK、Python 用 boto3、命令行用 `mc`，与底层用 AWS 公有云还是自建 MinIO 无关（换云只需改 endpoint URL）。
- **扁平命名空间（Bucket + Object Key）**：没有传统目录树 inode 寻址开销（逻辑上有“文件夹”前缀概念），Bucket（桶）内放任意数量对象，天然水平扩展。
- **HTTP 原生访问 + 预签名 URL（Presigned URL）**：后端只生成一个带加密签名和过期时间的临时 HTTPS 链接发给前端/小程序，**浏览器直接去找 MinIO 下载 PDF**，大文件流量完全不经过 Spring Boot 应用服务器！这既保护了桶私有性（无签名链接打不开），又把下载带宽压力卸载到对象存储层。
- 对比 **Ceph RGW / 阿里云 OSS / 腾讯云 COS**：MinIO 轻量 Go 实现、容器化部署极快、API 100% 兼容 S3，适合企业私有化内网或混合云部署。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `docker-compose.yml:699-759`：部署 4 个 MinIO 节点（`minio-1` 到 `minio-4`），`minio-1` 对外映射 API 端口 `${MINIO_API_PORT:-9000}` 和 Web 控制台端口 `${MINIO_CONSOLE_PORT:-9001}`，其余 3 节点仅在 `data-net` 内网通过 9000 通信。
- 初始化桶（`minio-init.sh` 与 `.env`）：两个桶——`meinian-reports`（体检报告 PDF）和 `meinian-package-images`（套餐图片）。
- `app` 环境变量（`817-821` 行）同时传入内部与外部两个地址：
  - `MEINIAN_MINIO_ENDPOINT: http://minio-1:9000`（`app` 容器内部调用 MinIO 上传 PDF 用的内网地址）；
  - `MEINIAN_MINIO_PUBLIC_ENDPOINT: https://localhost:${MINIO_API_PORT:-9000}`（给浏览器返回预签名下载 URL 用的外部地址——为什么必须分两个？后面 `minio-sigv4-host-pitfall` 详细拆解）。

### 3. 常见误区、故障陷阱与排障要点

- **在应用里同时配 AWS S3 SDK 时 region 必填问题**：用 MinIO 自建对象存储时，S3 SDK v2 的 region 参数是必填的（通常填 `us-east-1`），否则 SDK 初始化抛异常（MinIO 服务端本身忽略 region，但客户端 SDK 校验非空）。另外需要开启 **Path-Style 访问（`forcePathStyle(true)`，URL 形如 `http://host:9000/bucket/key`）**，否则 Java SDK 默认用 Virtual-Host-Style（`bucket.host:9000`），在自建的 MinIO 上会去找一个不存在的域名 `meinian-reports.minio-1` 导致连接失败！这是一个非常经典的 MinIO SDK 踩坑点。

### 4. 知识扩展与进阶演进

- **生命周期管理（Lifecycle Rules）与归档**：医疗体检报告有法定保存年限（通常门诊/体检数据保存不少于 15 年甚至更久）。桶可配置生命周期规则，把 N 年以前的冷报告自动转换存储类别或迁移到磁带/低频归档对象存储，降低在线热存储成本。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [纠删码（Erasure Coding）数学原理：EC:2 读容忍 2 节点、写容忍 1 节点的推导](#minio-erasure-coding)
- [私有桶（Private Bucket）与预签名 URL（Presigned URL）安全下载链路](#minio-private-presigned)
- [AWS SigV4 签名 `Host` 头陷阱：内外网双 Endpoint 配置（`MEINIAN_MINIO_ENDPOINT` vs `PUBLIC_ENDPOINT`）](#minio-sigv4-host-pitfall)
- [体检科室检查结果为什么用 MongoDB 文档模型：MySQL 与 MongoDB 边界划分](./06-mongodb-replicaset.md#mongo-doc-model)
- **反向延伸（其他知识域中被引用于此）**：
  - [体检科室检查结果为什么用 MongoDB 文档模型：MySQL 与 MongoDB 边界划分](./06-mongodb-replicaset.md#mongo-doc-model)

<a id="minio-erasure-coding"></a>

## 纠删码（Erasure Coding）数学原理：EC:2 读容忍 2 节点、写容忍 1 节点的推导

- **难度层级**：`进阶`　**标签**：`纠删码`、`Reed-Solomon`、`EC:2`、`Bitrot`
- **本方案落地位置**：`docker-compose.yml:180-215, 700`

**一句话定义**：把对象切条带编码为 K 个数据块和 M 个校验块（EC:2），4 块中拿到任意 2 块即可还原完整对象：所以读只需 2 块（容忍 2 节点故障），写需法定多数 3 块成功（容忍 1 节点故障）。

### 1. 核心原理与机制详解

传统磁盘阵列 RAID（如 RAID 5/10）只能在**单台物理服务器内部的几块硬盘**之间做冗余，一旦整台服务器坏掉数据依然丢失。MinIO 分布式模式采用 **Reed-Solomon（里德-所罗门）纠删码（Erasure Coding，简称 EC）** 跨节点、跨硬盘做冗余保护。

**1. 什么是 Reed-Solomon 编码？**
把原始对象切成 N 等分条带（Stripe）——对于 4 个驱动器（drive）构成的纠删码集合（Erasure Set），每次把对象切分到这 4 个驱动器上：
- 假设编码参数为 **`K` 个数据块 + `M` 个校验块 = 总块数 N = 4**（本方案 `K=2, M=2`，即 **EC:2**）：
  - 对象被拆成 2 份原始数据块（D1、D2），再根据线性代数矩阵运算计算出 2 份校验块（P1 = D1+D2 组合，P2 = D1+αD2 组合，基于伽罗瓦域 GF(2^8) 多项式运算）；
  - 4 个块分别写到 4 个不同节点的 4 块盘上；
  - **任意 2 块丢失**（无论丢的是数据块 D1 还是校验块 P1）后，只剩 D2 和 P1（或任何剩下 2 个独立方程）——通过解 2 元线性方程组就能精确还原出 D1 和 D2，完整恢复原始数据！（10MB 的文件写盘后实际占 20MB 空间，**存储开销率只有 2 倍 / 50% 利用率**——对比三副本模式需要 3 倍空间（33% 利用率），纠删码省空间得多！）

**2. 为什么 4 节点默认 EC:2 时，注释说“写容忍 1 节点故障、读容忍 2 节点故障”？**
`docker-compose.yml:700` 注释精确地写了这一点，推导如下（N=4 驱动器）：
- **读法定人数（Read Quorum）= N/2 = 4/2 = 2 块**：
  因为只要有任意 **2 个块**就能用数学矩阵还原全部数据！所以读数据时，即使 4 个节点里有 **2 个节点彻底挂了**，只要剩下 2 个健康节点里的 2 个块能读出来，PDF 就能正常下载（读完全不受影响）！
  *那为什么读不干脆只要求 2 块、但写的时候也 2 块就行？因为写若允许只写 2 块成功，在只有一个块的新值已写、旧块还在另外两个节点时，会导致“新旧数据分裂脑裂”（下次读取可能读到旧版本的 2 块）——分布式存储必须遵守 Quorum 读写交集原则！*
- **写法定人数（Write Quorum）= N/2 + 1 = 3 块**：
  执行 `PutObject` 上传 PDF 时，MinIO 必须确保至少 **3 个驱动器**（3 个节点）成功写入了数据并持久化，才向客户端返回“上传成功”！
  所以：
  - 坏 **1 个节点**时：剩 3 个节点能写（达到 3 块写法定人数）→ **上传写入照常成功**（容忍 1 节点故障写）；
  - 坏 **2 个节点**时：只剩 2 个节点能写，达不到 3 块写法定人数 → **拒绝写入（PutObject 报错，保证一致性）**，但由于达到 2 块读法定人数，**已有的旧 PDF 依然能正常下载阅读**（可用性降级但存量数据可读，这就是 CP 系统在存储层的典型表现）！

**3. Bitrot 静默数据损坏保护（Silent Data Corruption）**
硬盘、内存条或网络传输偶发位翻转（0 变 1）不会触发硬件报错，但读出来的数据已悄悄损坏（Bitrot）。MinIO 在纠删码每个分片写入时计算 **HighwayHash-256 校验和**，读取时重新校验，一旦发现分片数据损坏自动用其他健康分片修复并重新计算校验和，保证医疗报告 PDF 字节级多年不变质。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `docker-compose.yml:192-201`：4 个 `minio-*` 节点共用同一条启动命令：
  `server http://minio-1/data http://minio-2/data http://minio-3/data http://minio-4/data --address ":9000" --console-address ":9001"`
  即告诉每个节点：这个集群由 4 个远端池位置组成，每个位置挂载 `/data` 目录。
- 每个节点挂载自己的 Named Volume（`minio-1-data:/data` 等），并设置 `cpus: "1.0", memory: 1G` 资源限制。MinIO 纠删码校验与 HighwayHash 计算吃 CPU 和内存缓冲区，1GB 内存对轻量报告存储足够（高并发大文件直传时建议内存调到 2–4GB）。

### 3. 常见误区、故障陷阱与排障要点

- 误以为 4 节点 EC:2 可以坏 2 台还能继续写入上传新报告：**不能！坏 2 台时只能读不能写**（写要求 3 块）。业务需要向用户解释或在上传失败时提示“稍后重试”。
- **不支持 SMB/NFS 共享文件夹作为 MinIO `/data` 后端**：MinIO 官方明确要求后端盘不能是网络挂载盘（NFS/SMB），因为分布式锁、原子目录 rename 和 bitrot 保护依赖底层本地文件系统语义（Linux 推荐 XFS 格式化磁盘），挂网络盘会导致不可预知的数据损坏。本方案 Named Volume 落在本地磁盘满足要求。
- **不能随意对运行中的桶降配或改节点数**：比如把命令里的 `http://minio-4/data` 删掉重启，会破坏纠删码 stripe 布局导致集群启动报错（扩容必须用 Server Pools 方式整池添加）。

### 4. 知识扩展与进阶演进

- **EC:4 与更大集群**：若扩展到 16 个驱动器，默认 EC 奇偶块会变为 EC:4（K=12, M=4，空间利用率提升到 75%，读容忍 4 节点故障，写容忍 3 节点故障）——集群规模越大，纠删码的空间利用率越高！可用环境变量 `MINIO_STORAGE_CLASS_STANDARD=EC:4` 显式指定奇偶块数量（但必须初始化集群时设定）。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [纠删码集合（Erasure Set）、存储池（Server Pools）与扩容边界](#minio-erasure-set-pools)
- [为什么报告 PDF 用对象存储（S3 协议）而不是本地磁盘或数据库 BLOB](#minio-why-s3)
- [CAP 定理与 BASE 理论：在 MGR、Sentinel、MongoDB 副本集中的真实映射](./04-ha-controller-design.md#cap-theorem-ha)
- [高可用 ≠ 备份：RPO/RTO 指标体系、PITR 时间点恢复与容灾演练](./10-security-compliance-business.md#disaster-recovery-backup)

<a id="minio-erasure-set-pools"></a>

## 纠删码集合（Erasure Set）、存储池（Server Pools）与扩容边界

- **难度层级**：`扩展`　**标签**：`Erasure Set`、`Server Pools`、`扩容`、`运维规范`
- **本方案落地位置**：`docker-compose.yml:192-197, 707-724`

**一句话定义**：MinIO 把多个驱动器划分为纠删码集合条带化存放，容量扩展通过追加完整新存储池（Server Pools）实现而不是往旧命令里随手加机器；官方建议单池 4 的倍数盘。

### 1. 核心原理与机制详解

深入理解 MinIO 物理布局有助于避免扩容量栽跟头：

**1. 驱动器分组与 Erasure Set（纠删码集合）**
MinIO 会把所有后端路径按照特定算法（`storage class` + 对称分布算法）划分为一个个大小固定的 **纠删码集合（Erasure Set，常见大小为 4、6、8、12、16 个驱动器）**。当写入一个对象时，只会选中其中一个 Erasure Set，把数据条带化切分成 N 个块写到该集合内的 N 个驱动器上——**单个对象不会跨越多个 Erasure Set 拆分**。
- 官方推荐驱动器数量是 **4 的倍数（4、8、16…）**：不仅容易凑整分配，还能让 Erasure Set 成员均匀分布在不同节点上，避免把同一个 Erasure Set 的多块驱动器恰好放在同一台物理服务器上（否则坏一台物理机就把同一集合的 4 块全端了，达不到冗余效果！）。
- 我们的 4 节点 × 各 1 块盘正好构成 **1 个 4 盘 Erasure Set**，天然满足“同一集合分散在 4 台独立服务器上”的拓扑隔离原则。

**2. 扩展容量必须加 Server Pool（存储池），不能原地扩列**
假设 4 节点集群跑了 2 年，磁盘快满了，想扩容到 8 节点。正确的做法是：
```
minio server http://minio{1...4}/data http://minio{5...8}/data
```
**启动参数用花括号展开并列两组完整地址（这叫两组 Server Pools）**，MinIO 会自动把新写入的对象根据哈希放置策略均衡分配到旧池和新池（偏向剩余空间多的池写入），而**旧对象不需要做数据迁移**依然在旧池里存得好好的！
- 对比反例：如果只改命令往后面多加 `http://minio-5/data`（变成 5 个驱动器非对称池），或者把 4 个改成 5 个组，会破坏原有 Erasure Set 对齐，导致集群启动失败或数据无法读取。

**3. 后端目录路径唯一性**：在 Server 命令里写的路径（如 `/data`）必须在每个对应节点上真实存在且挂载了独立存储卷；MinIO 启动时会在 `/data/.minio.sys` 下写入格式信息（`format.json`，记录该 Erasure Set 的 UUID、成员拓扑结构）——所以**不要随便删除 `.minio.sys` 隐藏目录或修改已挂载卷的 UUID**，它是识别后端存储身份的关键。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- 当前 4 节点写法（`192-197` 行）是标准的最小单池部署形态。若未来扩展为 2 台物理服务器（`docker-compose.yml` 拆成两份配置部署在两台机器上），应把 `minio-1..4` 拆散到不同物理 IP 主机名上，把启动命令的 4 个 URL 改成指向 4 台物理机的 IP/域名（如 `http://minio-1.example.com/data`），保证单台物理机宕机只损失一个块分片。

### 3. 常见误区、故障陷阱与排障要点

- 生产扩容只看总容量不看 Erasure Set 奇偶块比例：不同池一旦建起来，其内部的 EC 比例全局统一（一个集群内所有 pool 的默认奇偶块策略受集群级别参数约束），扩容新池时需保持规格兼容，避免性能瓶颈。
- 不要对 MinIO 后端 `/data` 目录直接做文件系统级 `rm -rf` 清理孤儿文件来“释放空间”——在纠删码布局里直接删目录会破坏对象元数据一致性，删对象必须通过 S3 API（`mc rm`）走正常事务与版本标记流程！

### 4. 知识扩展与进阶演进

- **S3 网关模式 vs 分布式模式**：MinIO 早期支持过作为其他云存储的缓存网关（Gateway），后期版本已全面转向专注 S3 原生分布式存储（纠删码 + 自愈），去掉第三方网关兼容复杂度。部署时认准原生 `server` 子命令即可。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [纠删码（Erasure Coding）数学原理：EC:2 读容忍 2 节点、写容忍 1 节点的推导](#minio-erasure-coding)
- [从单机 28 容器（K1 风险）到多物理机生产集群：故障域、VIP 与 K8s 演进](./10-security-compliance-business.md#multi-host-production)
- [高可用 ≠ 备份：RPO/RTO 指标体系、PITR 时间点恢复与容灾演练](./10-security-compliance-business.md#disaster-recovery-backup)
- **反向延伸（其他知识域中被引用于此）**：
  - [从单机 28 容器（K1 风险）到多物理机生产集群：故障域、VIP 与 K8s 演进](./10-security-compliance-business.md#multi-host-production)

<a id="minio-private-presigned"></a>

## 私有桶（Private Bucket）与预签名 URL（Presigned URL）安全下载链路

- **难度层级**：`实战`　**标签**：`私有桶`、`预签名URL`、`SigV4`、`医疗隐私保护`
- **本方案落地位置**：`deploy/minio/minio-init.sh:850-856, deploy/minio/policy-app-rw.json.template`

**一句话定义**：桶设为私有拒绝匿名访问，后端应用校验用户身份后用临时签名生成短时有效 URL 给客户端直连下载，既不暴露密钥也不让大文件流经应用服务器。

### 1. 核心原理与机制详解

医疗体检报告属于**敏感个人健康信息（PHI/PII）**，绝不能做成“只要知道链接就能随便看”的公开对象。如果桶设为 `download`（公开只读），一旦 PDF 链接在微信聊天里被转发一次，任何人都能无限期下载——这是严重的隐私泄露事故（PRD 4.3 明确要求私有桶保护）。

**但为什么不能每次都让客户端直接带 AccessKey 连 MinIO？**
因为 AccessKey / SecretKey 是长期有效的凭证，一旦发给浏览器或小程序前端，任何人抓包都能拿到永久密钥去读写整个桶。所以必须实现“**服务端掌控权限，客户端只拿一次性临时通行证**”的模式——这就是 **预签名 URL（Presigned URL）**：

**完整流程（以患者下载自己的体检报告 PDF 为例）**：
1. 患者登录后，前端向后端 Spring Boot 接口请求：“我要下载体检报告，预约单号 `AP2026...`”（携带 JWT Token / Session Cookie）。
2. Spring Boot 校验：
   - 该用户是否已登录且身份有效；
   - 该预约单是否属于当前登录用户本人（**对象级权限校验 BOLA / IDOR 防护**！光登录了不行，还得证明“这份报告是你的”，否则改一下请求参数 `reportId` 就能下载隔壁老王的体检报告——医疗系统高危漏洞第一名就是越权（IDOR））；
   - 报告是否已审核签发（未总检完成的草稿报告不开放下载）。
3. 校验通过后，后端使用 **MinIO 应用账号的 SecretKey** 在本地内存中用 **HMAC-SHA256** 算法（AWS Signature Version 4 签名算法）计算一个加密签名，构造出一个类似下面的 URL：
   ```
   https://minio-public.example.com/meinian-reports/2026/12/AP8801.pdf
     ?X-Amz-Algorithm=AWS4-HMAC-SHA256
     &X-Amz-Credential=mnd-app/20261230/us-east-1/s3/aws4_request
     &X-Amz-Date=20261230T101500Z
     &X-Amz-Expires=300
     &X-Amz-SignedHeaders=host
     &X-Amz-Signature=9f86d08...（64位十六进制签名）
   ```
4. Spring Boot 把这个 URL 以 JSON 形式返回给前端（有效期 `X-Amz-Expires=300` 即 **5 分钟**）。
5. 浏览器/小程序直接拿这个 URL 向 MinIO 发起 HTTP GET 请求下载 PDF。MinIO 收到请求后：
   - 用**同一个 SecretKey** 把请求方法（GET）、Host、过期时间、参数等按相同规则重新算一遍签名；
   - 对比计算出的签名与 URL 里的 `X-Amz-Signature` 是否一致、当前时间是否超过 `Expires` 有效期、桶内对象是否存在。
   - 全部一致 → 直接流式返回 PDF（带宽由 MinIO 承担，不占用 Spring Boot Tomcat 线程！）；签名错或过期 → 返回 `403 Forbidden`（`SignatureDoesNotMatch` 或 `AccessDenied`）。
   - **全过程后端 SecretKey 从未离开过服务端内存**！
6. 同理，如果前端需要直接上传大文件（比如体检照片/导入 PDF），后端可生成 **PUT 预签名 URL**，前端直接 PUT 到 MinIO，避免大文件在应用后端中转消耗带宽（本方案还配置了 `MINIO_BROWSER_REDIRECT_URL` 与 CORS 限制提示，预签名直连若跨域需在 MinIO 侧配置允许业务域名的 CORS 规则）。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/minio/minio-init.sh:850-856`：
  ```sh
  mc mb --ignore-existing "local/${REPORTS_BUCKET}"
  mc mb --ignore-existing "local/${IMAGES_BUCKET}"
  mc version enable "local/${REPORTS_BUCKET}" || true
  mc anonymous set none "local/${REPORTS_BUCKET}" || true
  mc anonymous set none "local/${IMAGES_BUCKET}" || true
  ```
  `mc anonymous set none` 就是把两个桶的匿名访问策略设为 `none`（完全私有）。默认 MinIO 新建桶本来就是私有，显式执行这一句是防御性加固（防止有人手动用 `mc anonymous set download` 改过权限）。
- `policy-app-rw.json.template` 授权应用账号 `mnd-app` 可以对这两个桶执行 `s3:GetObject` 和 `s3:PutObject`（只有具备 GetObject 权限的凭证签出来的预签名 URL 才有效！MinIO 校验预签名 URL 时还会检查签名凭证持有者的 IAM 权限是否允许执行该操作——如果应用账号连 `s3:GetObject` 权限都没有，即使签名数学上正确也会报 AccessDenied，这是双层安全保护）。

### 3. 常见误区、故障陷阱与排障要点

- 过期时间设得太长（如 24 小时）：预签名 URL 在有效期内等同于“持有链接即可看”，设 5–15 分钟足够正常下载使用，泄露风险窗口最小。
- **下载完不清理或预览器缓存泄露**：预签名 PDF 链接在浏览器预览打开后，URL 可能保留在浏览器历史记录里——设置 `Content-Disposition: attachment`（强制下载而非内联预览）或在生成预签名 URL 时通过 `response-content-disposition` 参数指定文件名为中文友好名（注意中文要 URL 编码）。

### 4. 知识扩展与进阶演进

- **服务端 STS 临时凭证（Security Token Service）**：除了单个文件的预签名 URL，MinIO 还兼容 AWS STS `AssumeRole` API——可向前端颁发一对 15 分钟过期的临时 AccessKey/SecretKey/SessionToken（附带严格的仅上传某目录前缀的 Policy），适合前端需要连续批量上传几十个体检资料附件的场景。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [AWS SigV4 签名 `Host` 头陷阱：内外网双 Endpoint 配置（`MEINIAN_MINIO_ENDPOINT` vs `PUBLIC_ENDPOINT`）](#minio-sigv4-host-pitfall)
- [桶版本控制、软删除保护与 IAM Policy ARN 资源层级规则](#minio-versioning-iam)
- [为什么报告 PDF 用对象存储（S3 协议）而不是本地磁盘或数据库 BLOB](#minio-why-s3)
- [纵深防御（Defense in Depth）：从网络、进程、账号到日志的多层安全体系](./10-security-compliance-business.md#security-defense-depth)
- **反向延伸（其他知识域中被引用于此）**：
  - [美年体检业务全链路数据映射：一笔预约如何串起 MySQL、Redis、Proxy、Mongo 与 MinIO](./10-security-compliance-business.md#meinian-data-architecture)

<a id="minio-sigv4-host-pitfall"></a>

## AWS SigV4 签名 `Host` 头陷阱：内外网双 Endpoint 配置（`MEINIAN_MINIO_ENDPOINT` vs `PUBLIC_ENDPOINT`）

- **难度层级**：`实战`　**标签**：`SigV4签名`、`SignatureDoesNotMatch`、`Host头`、`反向代理`
- **本方案落地位置**：`docker-compose.yml:189, 817-818`

**一句话定义**：预签名 URL 的签名哈希覆盖了 Host 请求头，生成 URL 时用的域名必须和用户浏览器实际访问 MinIO 时的域名完全一致，否则 100% 报 SignatureDoesNotMatch。

### 1. 核心原理与机制详解

这是自建 MinIO 上线后**几乎必踩的第一大坑**，现象非常诡异：“后端上传文件一切正常，但把返回的下载链接复制到浏览器一打开就报 XML 错误 `<Code>SignatureDoesNotMatch</Code>`！”

**根因：AWS Signature Version 4（SigV4）签名的计算范围**：
看上一节点生成的预签名 URL，其中有一个参数叫 `X-Amz-SignedHeaders=host`。
这意味着签名算法在计算 SHA-256 摘要时，把 HTTP 请求的 **`Host` 请求头（包含域名和端口号，如 `host: localhost:9000`）** 也算进了哈希输入里！
- **后端 `app` 容器生成预签名 URL 时**：它通过 HTTP 客户端去连 `MEINIAN_MINIO_ENDPOINT`（内网地址 `http://minio-1:9000`）。此时 SDK 构造签名的 Host 头自然是 `minio-1:9000`。如果直接把 SDK 生成的 URL 原封不动返回给浏览器——
  - 外部用户的浏览器根本解析不了 `minio-1`（这是 Docker 内部 DNS 名字！），DNS 解析失败连不上；
  - 于是开发把 URL 字符串里的 `http://minio-1:9000` **手动 replace 替换成** `https://localhost:9000` 再发给前端。
- **浏览器访问时**：浏览器向 `https://localhost:9000` 发起请求，HTTP 请求头里的 `Host` 自动变成 **`localhost:9000`**！
- **MinIO 服务端验签时**：MinIO 收到请求，拿请求实际的 `Host: localhost:9000` 去重算签名，而后端签名时用的 Host 是 `minio-1:9000`——**两次哈希输入不同 → 算出的签名不一致 → 返回 403 `SignatureDoesNotMatch`**！

**正确解法（两种工程手段配合，本方案两者都配了）**：
1. **双 Endpoint 分离（让 SDK 签名时就用外部地址算）**：
   代码里创建两个 S3/MinIO Client Bean：
   - 内部操作 Client（`minioClient`）：用内网地址 `MEINIAN_MINIO_ENDPOINT`（`http://minio-1:9000`）连接 MinIO 执行 `putObject`（上传）、`statObject`（检查存在）、删除等**服务端后台操作**——内网直连速度快，不绕公网。
   - 预签名专用 Client（`presignClient`）：`Endpoint` 配成 **`MEINIAN_MINIO_PUBLIC_ENDPOINT`**（外部浏览器真正能访问到的地址，如 `https://minio.your-domain.com` 或 `https://localhost:9000`）——让 SDK 在生成预签名 URL 时**直接用外部 Host 去算签名**！生成出来的 URL 天然就是外部可访问地址且签名 Host 与实际访问 Host 一字不差！
2. **Nginx 反向代理路径转发时的注意事项**：
   如果不想把 MinIO 的 9000 端口直接对外暴露，而是统一走 Nginx 443（如 `https://minio.your-domain.com` 或 `https://主域名/minio-api/`）：
   - 若用独立子域名 `minio.your-domain.com` 反代到 `http://minio-1:9000`（推荐，因为 Path-Style URL 路径就是 `/bucket/key` 不需要重写路径）：Nginx `proxy_pass` 必须设置 **`proxy_set_header Host $host;`**（保持外部请求的原始 Host 头原样传给 MinIO，而不是改成 `$proxy_host` 即 `minio-1:9000`）！一旦 Host 被改成后端地址，签名又对不上了！同时注意如果 MinIO 前面挂了 HAProxy/SLB 做 TLS 终止，需要让 MinIO 知道外部协议是 https（或设置 `MINIO_SERVER_URL` 参数）。
   - 若用子路径前缀（`location /minio-api/ { proxy_pass http://minio:9000/; }`）：由于预签名计算时路径包含 `/meinian-reports/...` 而 Nginx 剥掉了 `/minio-api` 前缀，路径不匹配同样会破坏签名。**最稳妥的架构就是独立子域名 + Path-Style + `proxy_set_header Host $host;`**，让 MinIO 看到的路径与 URL 路径 100% 一致。

补充 `MINIO_BROWSER_REDIRECT_URL`：在 `x-minio-common` 里配了这个变量（189 行），它告诉 MinIO 当你用浏览器访问它的管理控制台时跳转到哪个地址。注意这个值必须与控制台对外访问 URL 一致（当前默认写 `https://localhost:9001` 而 9001 控制台实际暴露协议是 http，本地浏览器手输 `http://127.0.0.1:9001` 如果发生重定向跳转需注意——运维直接访问 `http://127.0.0.1:9001` 登录最稳妥）。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `docker-compose.yml:817-818`：
  - `MEINIAN_MINIO_ENDPOINT: http://minio-1:9000`
  - `MEINIAN_MINIO_PUBLIC_ENDPOINT: https://localhost:${MINIO_API_PORT:-9000}`
  明确把内外地址分开配置，说明设计时已考虑到 SigV4 Host 签名问题。
- 生产部署 checklist（`deploy/README.md` 中也特别提醒了 MinIO 预签名 Host 一致性）：
  - 部署到正式域名时，把 `MEINIAN_MINIO_PUBLIC_ENDPOINT` 改为正式外部访问地址（如 `https://files.example.com`）；
  - 确保 MinIO 9000 API 端口对外可达（或 Nginx 独立 server_name 反代并透传 `Host` 和客户端真实 IP）；
  - 若改了外部域名记得重启 `app` 容器让配置生效。

### 3. 常见误区、故障陷阱与排障要点

- **临时用字符串 replace 域名**：`url.replace("http://minio-1:9000", "https://xxx")` 是最典型的错误捷径，必炸 SignatureDoesNotMatch。还有改完 scheme 从 `http` 变 `https`（反向代理 TLS 卸载）：如果生成预签名时协议是 `http` 而浏览器通过重定向跳到 `https` 访问，部分严格校验的网关也会出问题，所以 Public Endpoint 直接写对完整 `https://` 前缀。
- **MinIO 多节点负载均衡不共享签名问题**：MinIO 各节点共享同一套根密钥与后端池数据，签名在任何一台节点上验证都有效，因此 4 节点前面可以安全挂负载均衡。

### 4. 知识扩展与进阶演进

- **MinIO 证书域名 SAN 校验**：若外部客户端走 HTTPS 直连 MinIO 9000 端口而 MinIO 用的是自签证书，Java SDK 或浏览器会因不信任证书而失败（Java 报 `PKIX path building failed`）——要么给 MinIO 配置由受信 CA 签发的证书，要么 Nginx 做 TLS 卸载用正规证书对外提供 HTTPS。内网 Docker 里 `app` 访问 `http://minio-1:9000` 走纯 HTTP 不验证书，只有浏览器侧关心 HTTPS 证书。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [私有桶（Private Bucket）与预签名 URL（Presigned URL）安全下载链路](#minio-private-presigned)
- [TLS/HTTPS 配置、证书链、HTTP/2 新指令与 HTTP 强制跳转](./08-gateway-haproxy-nginx.md#nginx-https-hsts)
- [Nginx 限流（漏桶 `limit_req`）、限连（`limit_conn`）与真实 IP 透传链](./08-gateway-haproxy-nginx.md#nginx-ratelimit-headers)
- [为什么报告 PDF 用对象存储（S3 协议）而不是本地磁盘或数据库 BLOB](#minio-why-s3)
- **反向延伸（其他知识域中被引用于此）**：
  - [TLS/HTTPS 配置、证书链、HTTP/2 新指令与 HTTP 强制跳转](./08-gateway-haproxy-nginx.md#nginx-https-hsts)

<a id="minio-versioning-iam"></a>

## 桶版本控制、软删除保护与 IAM Policy ARN 资源层级规则

- **难度层级**：`进阶`　**标签**：`版本控制`、`IAM Policy`、`ARN格式`、`最小权限`
- **本方案落地位置**：`deploy/minio/policy-app-rw.json.template, deploy/minio/minio-init.sh:850-871`

**一句话定义**：报告桶开启版本控制防止误覆盖不可追溯；MinIO IAM Policy 中 ListBucket 针对桶 ARN 而 GetObject 针对桶/* 对象 ARN，写错斜杠层级会导致权限静默不生效。

### 1. 核心原理与机制详解

**1. 版本控制（Object Versioning）**
`mc version enable local/meinian-reports` 开启桶版本控制后：
- 同一个对象 Key（如 `reports/AP8801.pdf`）如果再次被 `PutObject` 上传覆盖，MinIO **不会直接销毁旧文件**，而是把旧版本保留为一个历史版本，生成一个新的 `versionId` 指向新版本。读取时不带 `versionId` 默认读最新版本，带上 `X-Amz-Version-Id` 可下载历史任意版本。
- 医疗报告的价值：如果一份体检报告因数据修正重新生成（比如科室医生更正了一个录入错误的指标后重新签发 PDF），开启版本控制可以保留旧版本审计追溯（满足医疗文书修改留痕合规要求）；如果应用代码出 Bug 误把 PDF 覆盖成空文件或误调用 `DeleteObject`（未永久删，只是打了一个删除标记 Delete Marker），管理员可以通过 `mc ls --versions` 找回上一版本恢复！
- **权限配合**：本方案 IAM Policy 里专门加了 `"s3:GetObjectVersion"`（见 `policy-app-rw.json.template` 第 16 行），就是为了允许应用账号在需要时读取特定版本对象。同时注意：没有授予 `s3:DeleteObject` 权限！**应用账号只能上传和下载，不能删除报告 PDF**——即使应用被入侵，攻击者拿着应用凭证也删不掉历史体检报告（防勒索/防破坏的极佳实践），清理旧版本只能由后台管理账号或生命周期规则执行。
- **成本提醒**：版本控制开启后旧版本会默默占用磁盘空间。若报告允许覆盖更新，建议配套配置非当前版本过期生命周期（`mc ilm rule add --noncurrent-expire-days 90` 自动清理 90 天前的历史版本），防止磁盘被旧版本悄悄吃满。

**2. IAM Policy JSON 结构与 `Resource` ARN 粒度陷阱**
`policy-app-rw.json.template` 把权限分成了两个 `Statement` 块，这不是啰嗦，而是 **AWS IAM 授权模型的硬性规定**：
- **Bucket 级操作（Bucket-level Actions）**：如 `s3:ListBucket`（列出桶里的对象）、`s3:ListBucketMultipartUploads`（列出正在进行的碎片上传任务）、`s3:GetBucketLocation`——它们作用的对象是**桶本身**！所以 `Resource` 必须写桶的 ARN：
  `"arn:aws:s3:::meinian-reports"`（**后面没有 `/*`**）。
- **Object 级操作（Object-level Actions）**：如 `s3:GetObject`（读文件内容）、`s3:PutObject`（写文件）、`s3:DeleteObject`（删文件）、`s3:AbortMultipartUpload`——它们作用在桶里的**一个个具体文件**上！所以 `Resource` 必须写桶下面的对象 ARN：
  `"arn:aws:s3:::meinian-reports/*"`（**末尾必须有 `/*`**，`*` 通配匹配任意对象 Key）。
- **常见报错场景**：如果你把 `s3:GetObject` 放到只有桶 ARN（不带 `/*`）的 Statement 里，运行时下载文件会报 `AccessDenied`，而 `mc policy create` 解析 JSON 语法时**不会报错**（JSON 语法完全合法），导致你查了半天以为策略生效了其实权限压根没授到文件上！另外如果需要细粒度限制只能访问某个患者目录，ARN 可以精确到前缀：`arn:aws:s3:::meinian-reports/patients/${aws:username}/*`（支持策略变量做用户级隔离）。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `deploy/minio/policy-app-rw.json.template` 严格按上述两类 ARN 拆成两个 Statement，Bucket 权限含 `ListBucket` 等，Object 权限含 `GetObject/GetObjectVersion/PutObject` 及分片上传相关动作，**特意不含 DeleteObject**，权限最小化且保护报告安全。
- `minio-init.sh:858-871` 把模板里的 `__REPORTS_BUCKET__` 替换后生成 `/tmp/policy.json`，执行幂等策略创建（`mc admin policy create` 失败则尝试 `mc admin policy update` 以支持后续策略升级覆盖——这里有个小版本兼容细节：不同 mc 版本 `policy create/update` 语法有演进，新版 `mc admin policy create` 已覆盖创建/更新语义，脚本双保险兜底），最后用 `mc admin policy attach local meinian-app-rw --user "${APP_USER}"` 把策略绑定到用户 `mnd-app` 上。

### 3. 常见误区、故障陷阱与排障要点

- 使用 MinIO Root 用户（`MINIO_ROOT_USER`）直连业务应用：Root 用户拥有整个 MinIO 所有桶的删除、策略修改、创建管理员用户等全权，一旦被泄露就是灾难。本方案业务应用只用 `minio_app_secret_key` 对应的普通 IAM 用户 `mnd-app`（Root 只在一次性 `minio-init` 初始化脚本里用，用完即退出）——权限隔离非常规范。
- 误删桶时若开启了版本控制：普通删对象只是放删除标记，但管理员执行 `mc rb --force` 会连同所有历史版本永久物理删除，运维手册应明确禁止随意执行 `mc rb --force`。

### 4. 知识扩展与进阶演进

- **对象锁定（Object Lock / WORM，Write Once Read Many）**：比版本控制更硬核的防篡改合规手段！开启 Object Lock 后配合保留策略（Compliance Mode 合规模式，如保留 15 年不可缩短不可删除），**连 Root 管理员账号也无法在保留期内删除或覆盖该报告**——满足证券、医疗档案级不可篡改审计法规（SEC Rule 17a-4 类标准）。若医疗报告有强防篡改要求可启用 Object Lock。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [私有桶（Private Bucket）与预签名 URL（Presigned URL）安全下载链路](#minio-private-presigned)
- [纵深防御（Defense in Depth）：从网络、进程、账号到日志的多层安全体系](./10-security-compliance-business.md#security-defense-depth)
- [高可用 ≠ 备份：RPO/RTO 指标体系、PITR 时间点恢复与容灾演练](./10-security-compliance-business.md#disaster-recovery-backup)
- [密钥全生命周期管理：安全熵源生成、Git 隔离、热轮换与 Vault/KMS 演进](./10-security-compliance-business.md#security-secret-lifecycle)
- **反向延伸（其他知识域中被引用于此）**：
  - [纵深防御（Defense in Depth）：从网络、进程、账号到日志的多层安全体系](./10-security-compliance-business.md#security-defense-depth)
  - [密钥全生命周期管理：安全熵源生成、Git 隔离、热轮换与 Vault/KMS 演进](./10-security-compliance-business.md#security-secret-lifecycle)
  - [高可用 ≠ 备份：RPO/RTO 指标体系、PITR 时间点恢复与容灾演练](./10-security-compliance-business.md#disaster-recovery-backup)

<a id="minio-image-supply-chain"></a>

## MinIO 镜像供应链风险、社区版 Console 变更与 `mc` 容器无 Shell 的多阶段构建解法

- **难度层级**：`实战`　**标签**：`镜像供应链`、`quay.io`、`ubi9-micro`、`多阶段构建`、`AGPLv3`
- **本方案落地位置**：`deploy/minio/Dockerfile, docker-compose.yml:181, 726-734`

**一句话定义**：2025 年后 MinIO 社区版精简 Web 控制台且 minio/minio 从 Docker Hub 下架；官方 mc 基于 ubi9-micro 无 /bin/sh 且 ENTRYPOINT 为 mc，需自建多阶段镜像把静态二进制拷入 alpine 执行初始化脚本。

### 1. 核心原理与机制详解

本方案在 MinIO 这块没有选择大家最熟悉的 `minio/minio:latest`，而是用了两个反直觉的定制做法，背后全是近一两年真实发生的开源供应链变化：

**1. 为什么固定使用 `quay.io/minio/minio:RELEASE.2025-04-22T22-12-26Z`？**
两个现实原因：
- **Web Console 大阉割**：MinIO 在 **2025 年 5 月（RELEASE.2025-05-24 起）** 对开源社区版 Web 管理控制台进行了大幅精简（Object Browser 查看等基础功能保留，但用户管理、策略管理、配置管理等大量管理功能入口被移除或仅保留企业版，官方意图推动付费 AIStor 订阅）。而 `RELEASE.2025-04-22T22-12-26Z` 是**还保留完整 Web 管理控制台的最后几个经典社区版本之一**。为了运维便利与教学完整性，锁定这个精确日期版本，坚决不用 `latest`（拉 latest 不仅可能丢功能，每次机器重启拉镜像还可能版本突变）。
- **Docker Hub 下架事件**：MinIO 调整了镜像分发策略，`minio/minio` 与 `minio/mc` 官方仓库后来**从 Docker Hub 下架（隐藏）**导致 `docker pull minio/minio:...` 大量报 pull access denied / manifest unknown，而 **Red Hat Quay 镜像站 `quay.io/minio/minio`** 依然保留了这些历史版本标签。因此 `.env` 和 compose 默认都指向 `quay.io`（对国内网络访问性也比直连 Docker Hub 更可控，若公司内部有 Harbor 私服可提前 mirror 到自己的 Harbor）。

**2. 为什么不能用官方 `minio/mc` 镜像直接跑 `sh minio-init.sh`？**
熟悉容器脚本的人常习惯写一个 `minio/mc` 容器执行 `entrypoint: ["/bin/sh", "/scripts/init.sh"]`，结果一跑就报错：
- 错误现象 1：`docker: Error response from daemon: failed to create task for container: exec: "/bin/sh": executable file not found in $PATH`。
  原因：官方 `minio/mc` 镜像为了极致精简和安全，基础镜像用的是 **`registry.access.redhat.com/ubi9-micro`**（Red Hat Universal Base Image 极简微版），**这个基础镜像里根本没有 `/bin/sh` 或 `/bin/bash`**（甚至没有 shell 内置工具）！
- 错误现象 2：就算想办法进去了，镜像默认 `ENTRYPOINT ["mc"]` 写死——如果你直接 `command: ["sh", "init.sh"]` 而不改 `entrypoint`，容器实际执行的是 `mc sh init.sh`，`mc` 客户端把它当成子命令报错 `mc: <ERROR> Invalid command usage`。

**多阶段构建解法（本方案 `deploy/minio/Dockerfile`）**：
既然官方镜像里有编译好的静态 `mc` 二进制文件（Go 语言编译的静态链接二进制，不依赖 glibc，拷到哪里都能跑！），我们只需要借它的二进制，套一个带 Shell 的壳：
```dockerfile
ARG MC_IMAGE
FROM ${MC_IMAGE} AS mc-bin          # 第一阶段：仅引用官方 mc 镜像，不运行它的 entrypoint
FROM alpine:3.20                    # 第二阶段：以带 /bin/sh 的 alpine 作为运行底座
COPY --from=mc-bin /usr/bin/mc /usr/local/bin/mc   # 只把 mc 可执行文件拷过来
COPY --from=mc-bin /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/ca-certificates.crt # 连 HTTPS 根证书也拷过来（内网 HTTPS 调用必需）
```
同时记得写 `ENTRYPOINT ["/bin/sh"]` 或让 Compose 覆盖 `entrypoint: ["/bin/sh", "/opt/minio/minio-init.sh"]`（本方案 compose 第 733 行覆盖了 entrypoint），这样脚本就能正常调用 `mc mb`、`mc version enable`、`mc admin user add` 等命令了！
（同样的思路还用于 ShardingSphere-Proxy：用 `alpine:3.20` 阶段下载校验过的 MySQL JDBC 驱动 jar，再拷入官方 Proxy 镜像的 `ext-lib`——见 `deploy/shardingsphere/Dockerfile`，这是企业级定制容器镜像的标准套路。）

**3. 软件许可证合规（AGPLv3）风险提醒**
MinIO 开源版自 2021 年起采用 **GNU Affero General Public License v3（AGPLv3）** 协议。AGPLv3 规定：如果你修改了 MinIO 源码并作为网络服务（SaaS）对外提供服务，修改后的源码也必须开源；即使只是内网企业自用（不分发二进制、不修改源码，只通过标准 S3 API 调用）一般不触发强制开源义务，但部分严格法务合规部门对 AGPL 组件有额外审批要求。企业商用若介意可采购 MinIO AIStor 商业许可或评估 Apache 2.0 协议的 SeaweedFS / Ceph RGW。

### 2. 在本方案（docker-compose.yml / deploy）中的具体落地

- `docker-compose.yml:181`：`image: ${MINIO_IMAGE:-quay.io/minio/minio:RELEASE.2025-04-22T22-12-26Z}`。
- `docker-compose.yml:726-734`：`minio-init` 使用自建镜像 `meinian/minio-init:1.0.0`（build context `./deploy/minio`，`args.MC_IMAGE` 默认 `quay.io/minio/mc:RELEASE.2025-07-21T05-28-08Z`——mc 客户端 2025 年 7 月版本与 2025-04 服务端 API 兼容），entrypoint 显式指定 `["/bin/sh", "/opt/minio/minio-init.sh"]`。
- `minio-init.sh` 环境隔离细节：显式设置 `export MC_CONFIG_DIR=/tmp/mc-config`（把 mc 的配置和证书信任文件放到 tmpfs 目录下，不把带密码的配置缓存写进容器层或持久卷），`mc alias set local http://minio-1:9000 "${ROOT_USER}" "${ROOT_PASS}"` 使用临时别名 `local` 操作。
- 健康检查用 `curl -fsS http://localhost:9000/minio/health/live`（205 行）而不是 `mc ready local`（因为官方 mc 镜像的 `local` 别名可能没预配置，curl 健康检查端点是零依赖原生 HTTP 探活）。

### 3. 常见误区、故障陷阱与排障要点

- 随便改 `MINIO_IMAGE` 为不带 tag 的镜像名拉 latest：供应链不可控，哪天拉上来接口行为或目录格式不兼容。
- 拷贝 `mc` 时漏拷 CA 证书：如果后续 `mc alias set` 用 `https://` 自签地址连接，报 `x509: certificate signed by unknown authority`（本方案内网用 `http://minio-1:9000` 所以没遇到证书问题，但若改成 HTTPS 需挂载 MinIO 的 CA 证书到 `MC_CONFIG_DIR/certs/CAs/`）。

### 4. 知识扩展与进阶演进

- **企业私服镜像代理（Harbor Pull-Through Cache）**：生产环境应提前把基础镜像（包括 `quay.io` 和 Docker Hub 镜像）同步到企业自己的 Harbor 仓库（Harbor 支持配置代理缓存代理项目拉取上游镜像），避免外网仓库封禁、下架、网络抽风导致线上重建容器拉不到镜像，同时实现镜像漏洞扫描准入控制。

### 5. 知识网关联（前置/后置/跨域延伸节点）

- [Proxy 后端连接池隔离、`initializationFailTimeout: -1` 与 `-f` 强制启动容错](./03-shardingsphere-proxy.md#ss-pool-failfast)
- [Entrypoint、PID 1 信号处理、`exec` 与非 root 降权](./01-docker-compose-engineering.md#container-entrypoint)
- [纵深防御（Defense in Depth）：从网络、进程、账号到日志的多层安全体系](./10-security-compliance-business.md#security-defense-depth)
- [高可用 ≠ 备份：RPO/RTO 指标体系、PITR 时间点恢复与容灾演练](./10-security-compliance-business.md#disaster-recovery-backup)

---

## 域间导航

- 上一域：[D6 · MongoDB 副本集与体检报告文档模型](./06-mongodb-replicaset.md)
- 下一域：[D8 · 接入层 HAProxy、Nginx 与 HTTPS/WebSocket](./08-gateway-haproxy-nginx.md)
- 返回：[知识网总索引 README](/knowledge/)
