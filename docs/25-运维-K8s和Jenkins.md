---
title: "K8s和Jenkins"
---

# K8s 概述
K8s 中文文档：[https://kubernetes.io/zh-cn/docs/concepts/overview/](https://kubernetes.io/zh-cn/docs/concepts/overview/)

## K8s 是什么
K8s 是一个开源的“容器编排平台”，用来**自动管理  "打包在 docker 容器"  **里的应用程序（**比如 Nginx 容器、Tomcat 容器，或者自己编写的 SpringBoot 项目打包成 Docker 镜像创建的容器**）。

**把你写好的程序（容器）扔给它，告诉它“我想跑多少个实例、需要多少资源（CPU 和内存）”，剩下的部署、扩缩容、故障重启、分配网络存储，K8s 都会自动完成。**从“零散部署”迈向“自动化运维”。

## K8s 的历史背景
![](/images/6e66331e64731bb9.png)

1. 最开始的传统部署，应用直接部署在物理机上，每个应用的资源分配边界不好控制。如果一个应用占 90%的 CPU，会导致其它应用根本跑不起来。
2. 虚拟化部署，等于在物理机上安装 VMWare，然后创建多个虚拟机，这样就能够精确控制资源的分配边界了。但太重量级，每次启停太麻烦。
3. 容器部署既可以达到虚拟化部署的效果，又更加轻量级。因此容器部署成为了主流。但手动进行容器部署仍然很麻烦。因此，在这种历史背景下，就诞生了 K8s，它的出现让容器部署更加自动化。

## 为什么要用 K8s
在没有 K8s 的年代，用容器（比如 Docker）部署应用时，常见的麻烦有：

1. **手动管理**
    - 没有编排系统时，容器该调度到哪台服务器、端口怎么分配，全靠人工规划，稍不注意就会端口冲突；服务器一旦宕机，也没有机制自动把容器迁移到健康节点，只能人工找一台好机器重新拉起。
2. **扩缩容很麻烦**
    - 双十一流量来了，需要手工去多台服务器上启动**更多容器实例**，流量下去**再手工关掉**。
3. **服务发现与网络很麻烦**
    - 容器 A 怎么找到容器 B？如果直接依赖 B 的 IP，B 重启后 IP 变了，所有写死这个 IP 的地方都得改配置。
    - Nacos 也可以做服务发现，和 K8s Service【服务发现】，不会混乱吗？**Nacos 与 Kubernetes Service 可以共存，但在同一次服务调用中，“找可用实例”的职责必须明确二选一，不能两者同时插手。**
    - **国内常见的实现方式：在 ****K8s 集群内****优先用 K8s Service 做服务发现，Nacos 仅保留配置中心角色；**
4. **资源利用率低**
    - 有的服务器 CPU 跑满，有的服务器空闲，但无法自动平衡。

K8s 把这些都自动化了。你只需要描述“最终状态”（例如：我要运行 3 个 Web 服务实例），K8s 自动化的努力达到你想要的。

## K8s 核心概念
| **概念** | **通俗理解** |
| --- | --- |
| **Pod** | Pod 是 K8s 里的最小调度单位，可以理解为一个“容器组”：一个 Pod 里可以跑多个容器，它们共享网络和存储。不过生产环境中绝大多数情况一个 Pod 只跑一个业务容器 |
| **Deployment** | 部署计划。声明要跑几个 Pod、用什么镜像、怎么更新。比如“我要 3 个 Nginx 实例，滚动更新不中断”。 |
| **Service** | 固定入口。Pod 重启、IP 变化都不影响，通过 Service 始终能访问到后面的 Pod。 |
| **Node** | 一台工作机器（物理机或虚拟机），Pod 都跑在 Node 上。K8s 集群由控制面和一组 Node 组成。 |


## K8s 集群
**K8s 集群 = 控制面（N 个 Master） + 一组工作节点（N 个 Worker Node）**

一个 K8s 集群由两部分组成：

| **组成部分** | **角色** | **数量** | **作用** |
| --- | --- | --- | --- |
| 控制面（Control Plane） | 管理者 | 通常 3 或 5 个副本（奇数，便于选主） | API 入口、调度决策、状态存储与监控 |
| 工作节点（Worker Node） | 干活的 | 若干个，可动态增减 | 真正运行 Pod 的机器 |


注：控制面通常部署在专用节点上（**专门用来跑控制面组件、不调度业务 Pod 的机器**），也可以由云厂商托管。

****

**类比理解：**

+ 控制面 = 公司的管理层（CEO、HR、财务）
+ 工作节点 = 一线员工（真正干活的人）
+ 集群 = 整个公司

## Node 当中运行着什么
Node 就是一台物理机或虚拟机，它上面运行着以下**系统组件**：

| **组件** | **作用** |
| --- | --- |
| **kubelet** | 负责和 K8s 控制平面通信，接收并执行指令，管理 Node 上的 Pod。 |
| **容器运行时**（如 containerd、Docker） | 真正负责拉取镜像、创建和运行容器。 |
| **kube-proxy**（可选） | 负责维护 Node 上的网络规则，实现 Service 的流量转发与负载均衡。 |


# K8s 组件
![](/images/bc0367629a4cfa99.png)

## K8s 中的组件
假设你想要在 K8s 里部署 3 个 Nginx 容器（Pod），我们按照这个请求的**生命周期和工作流程**，把这些组件串起来：

**第一站：在控制平面上提需求**

1. **API 服务器（api） —— “前台接待”**
    - **作用**：所有的操作（比如命令行敲个 `kubectl`）第一步都是发给它。它是整个集群的唯一入口，负责接收指令、验证身份，然后把任务记录下来。
2. **etcd —— “集群的大脑/账本”**
    - **作用**：API 服务器收到需求后，不会自己记在脑子里，而是把它存进 etcd。etcd 是一个高可用的键值数据库，集群里所有的数据（你提了什么要求、现在跑到什么状态了）都存在这。它要是挂了，集群就失忆了。
3. **控制器管理器（c-m） —— “监工”**
    - **作用**：它一直在后台盯着账本（etcd）。你刚才不是要求跑 3 个 Nginx 吗？它一看，现在只有 1 个？不行！它会立刻跑去告诉 API 服务器：“赶紧再加 2 个Pod！” 它的任务就是“发现不一致，并努力让它一致”。
4. **调度器（sched） —— “排班经理”**
    - **作用**：它也是盯着 API 服务器。发现有 2 个新来的 Pod 还没分配机器，它就负责挑机器。它会看一眼集群里哪台节点的 CPU、内存还够用，然后大手一挥，把分配结果告诉 API 服务器：“这两个新来的 Nginx，去那两台空闲的节点上吧！”
5. **云控制器管理器（c-c-m，可选） —— “外交采购”**
    - **作用**：负责对接外部云平台的专属组件。当你在 K8s 里申请公网 IP、负载均衡器或云硬盘等外部资源时，它负责与云厂商的 API 通信，自动完成资源采购与配置。该组件为可选，如果你使用的是纯本地物理机，则无需该组件；若部署在云上，它则充当 K8s 内部与云厂商之间的桥梁。

**第二站：在工作节点上开始干活**  
排班经理（调度器）安排好之后，指令会通过 API 服务器 下发给下面真正干活的节点：

6. **kubelet —— “节点的大管家/包工头”**
    - **作用**：每个工作节点上都有它。它盯着 API 服务器，一旦发现分给自己节点的任务，就开始干活，负责把容器拉起来，并在运行期间时刻监控，容器挂了它负责重启。
7. **kube-proxy —— “网络交警”**
    - **作用**：现在 3 个 Nginx 都在跑了，但如果你要访问它们，怎么访问？kube-proxy 负责在每个节点上维护网络规则（比如 iptables）。当你访问 K8s 里的 Service 时，kube-proxy 负责把你指到正确的 Nginx 容器里，并做负载均衡。
8. **容器运行时（Container Runtime：官方图没画出，但每个 Worker Node 中都有）**
    - **作用**：kubelet 只是个包工头，它不能亲自去搬砖。真正去下载镜像、运行 Docker/Containerd 容器的，是节点上的容器运行时。

**总结流程：**  
你提需求 -> API（接单） -> etcd（记账） -> 控制器（盯进度） -> 调度器（分配机器） -> 节点上的 kubelet（拉起容器） -> 节点上的 kube-proxy（搞定网络让你能访问）。

## K8s 工作流程
**以部署 1 个 Nginx 为例，K8s 的真实工作流程如下：**

1. **提交需求**：你通过命令行或控制台提交了“部署 1 个 Nginx”的指令(**编写 yaml 文件**)。**API Server** 收到后，核实身份，将该需求作为“期望状态”写入 **etcd**（集群数据库）。
2. **创建 Pod（控制器干活）**：**Controller Manager（控制器）** 一直在盯着 API Server。它发现“期望有 1 个 Nginx，但实际一个都没有”，于是立刻请求 API Server 创建 1 个对应的 Pod（此时这个 Pod 还没分配机器）。
3. **分配机器（调度器干活）**：**Scheduler（调度器）** 也盯着 API Server。它发现有新创建的、未分配节点的 Pod，于是根据各节点的资源使用情况（CPU、内存等）算出最优节点，并把这个分配结果告诉 API Server。
4. **启动容器（节点干活）**：目标节点上的 **kubelet** 盯着 API Server，发现有个 Pod 被分配到了自己这里。它立刻指挥底层的容器运行时（如 Docker 或 containerd）去拉取镜像、启动 Nginx 容器。**Pod 就是包裹着这个容器的“壳”，也是 K8s 的最小调度单位。**
5. **对外服务**：Nginx 跑起来后，如果你要访问它，需要创建一个 Service。此时，每个节点上的 **kube-proxy** 会负责维护网络转发规则，把访问 Service 的流量负载均衡地转发到刚才启动的那个 Nginx Pod 上。
6. **（可选）云资源对接**：如果你的集群在云上（如阿里云），并且你需要一个公网 IP 来访问这个 Nginx，**Cloud Controller Manager（云控制器）** 会负责调用云厂商的接口，自动为你购买并绑定一个负载均衡器。

**一句话总结：**  
所有组件都不互相直接“打电话”，而是统统围绕着 **API Server** 和 **etcd** 这个“公告板”——你提交需求，控制器负责让数量达标，调度器负责挑机器，节点上的 kubelet 和 kube-proxy 负责真正把容器跑起来并提供网络。

## K8s 核心概念说明
+ **Master（控制平面）**：集群的管理节点，负责整个集群的调度、控制与状态监控。
+ **Node（工作节点）**：真正跑业务的机器（物理机或虚拟机）。Pod 被分配到这里，由节点上的容器运行时（如 Docker/containerd）负责运行。
+ **Pod**：K8s 的**最小调度单元**。它是一个“容器组”，里面可以跑 1 个或多个共享网络和存储的容器。
+ **Controller（控制器）**：Pod 的管理者。负责维持期望状态，例如自动拉起挂掉的 Pod、扩缩容 Pod 的数量等。
+ **Service**：Pod 的统一访问入口。不管背后的 Pod 怎么重启、IP 怎么变，通过 Service 就能访问。它通常基于 **Label（标签）** 来匹配并代理一组 Pod。
+ **Label（标签）**：贴在资源（如 Pod）上的键值对，用于分类和筛选，是 K8s 中非常核心的匹配机制。
+ **Namespace（命名空间）**：用于在逻辑上隔离集群内的资源（如区分开发、测试环境）。注意：它**只隔离资源，不隔离网络**（不同命名空间下的 Pod 默认网络互通）。

# K8s 搭建
Kubernetes 集群一般有两种部署方案：**单控制平面（一主多从）** 和 **多控制平面（多主多从）**。

+ **一主多从（单 Master 节点）**：包含一台 Master 节点和多台 Node 节点。搭建简单、成本低，但存在单点故障风险（Master 宕机则集群不可用），适合用于测试、开发或学习环境。
+ **多主多从（多 Master 节点）**：包含多台 Master 节点和多台 Node 节点（通常 Master 为 3 或 5 个奇数节点）。搭建相对复杂，但能消除控制面的单点故障，具备**高可用性（HA）**，适合用于对稳定性要求高的生产环境。

## 虚拟机环境要求
+ **操作系统**：这里使用 CentOS Stream 10（或兼容的 Linux 发行版）。
+ **硬件配置**：每台机器至少 2 核 CPU、4GB 内存（内存不足会影响应用运行）。
+ **网络互通**：集群内所有机器网络必须互通。开发测试环境建议直接关闭防火墙；若需开启防火墙，则必须放行 K8s 依赖的相关端口（控制面：6443、2379-2380、10250、10257、10259；工作节点：10250、10256、30000-32767）。
+ **主机唯一性**：节点之间不能有重复的主机名（hostname）、MAC 地址或 product_uuid。
+ **禁用 Swap（必须）**：为保证 kubelet 正常工作，必须永久关闭交换分区。
    - **原因**：Swap 是将内存数据写到磁盘上的临时空间，读写速度远低于物理内存。K8s 严格控制 Pod 的内存使用，如果系统频繁使用 Swap，会导致性能和稳定性大幅下降。

## 服务器准备清单
| **节点名称** | **IP** | **所需组件** |
| --- | --- | --- |
| master | 192.168.48.200 | containerd, kubeadm, kubelet, kubectl |
| node1 | 192.168.48.201 | containerd, kubeadm, kubelet |
| node2 | 192.168.48.202 | containerd, kubeadm, kubelet |


## 准备三台 Linux
在 `vmware`中准备一台 Linux（这里使用 `centos stream 10`），然后在该系统中准备 `Docker`的基本环境（Docker 环境之前我们已经准备好了），然后进行虚拟机克隆操作，最终共三台 `Linux`操作系统。虚拟机克隆请参见（**Linux 讲义中最后部分**）：[https://www.yuque.com/dujubin/java/nurwunyse629kzwy](https://www.yuque.com/dujubin/java/nurwunyse629kzwy?singleDoc#)

**或者按照下面步骤进行操作：**

**第一阶段：**克隆前准备（在 master 上执行）

```bash
# 1. 清理 machine-id（保证克隆后每台机器的系统 ID 唯一）
rm -f /etc/machine-id
systemd-machine-id-setup

# 2. 清理 NetworkManager 克隆残留（关键步骤）
# 移除旧的 DHCP 租约和状态文件，这能防止新机器拿错 IP
rm -f /var/lib/NetworkManager/*.lease
rm -f /var/lib/NetworkManager/*.state

# 3. 关机（必须关机才能克隆）
poweroff
```

**第二阶段：VMware 界面操作（克隆）**

1. 在 VMware 中，右键点击已关机的 `master` 虚拟机 -> **管理 (Manage)** -> **克隆 (Clone)**。
2. 选择“虚拟机中的当前状态” -> 下一步。
3. 选择 **“创建链接克隆”** -> 下一步。
4. 命名：`node1`，选择保存位置 -> 下一步 -> 完成。
5. 重复上述操作，克隆出第二台，命名为 `node2`。

**第三阶段：启动并配置 node1 和 node2**

******重要：** 必须先启动 `master`，然后再启动 `node1` 和 `node2`。

**针对 **`node1`** 的配置：**  
启动 `node1`，登录 root 账号。

```bash
# 1. 设置主机名
hostnamectl set-hostname node1

# 2. 查看当前网络连接名称（CentOS Stream 10 通常叫 "ens33" 或 "Wired connection 1"）
nmcli connection show

# 3. 配置新 IP（假设上面的输出中连接名为 ens33，IP 设为 201）
# 注意：这里的网关 192.168.48.2 是 VMware NAT 模式的默认网关，如果你的网关不是这个，请自行修改
nmcli connection modify ens33 ipv4.method manual ipv4.addresses 192.168.48.201/24 ipv4.gateway 192.168.48.2 ipv4.dns 8.8.8.8

# 4. 重启网络连接生效
nmcli connection up ens33

# 5. 检查 IP 是否变成 192.168.48.201
ip a
```

**针对 **`node2`** 的配置：**  
启动 `node2`，登录 root 账号。

```bash
# 1. 设置主机名
hostnamectl set-hostname node2

# 2. 配置新 IP（IP 设为 202）
nmcli connection modify ens33 ipv4.method manual ipv4.addresses 192.168.48.202/24 ipv4.gateway 192.168.48.2 ipv4.dns 8.8.8.8

# 3. 重启网络生效
nmcli connection up ens33

# 4. 检查 IP
ip a
```

_(注：如果 _`nmcli connection modify`_ 报错找不到 ens33，请把命令里的 _`ens33`_ 替换为 _`nmcli connection show`_ 输出的第一列名称，比如 _`"Wired connection 1"`_)_

**第四阶段：配置 Hosts 互相解析（三台机器均需执行）**

为了后续集群通信顺畅，在 `master`、`node1`、`node2` 上都执行以下命令：

```bash
cat >> /etc/hosts <&lt;EOF
192.168.48.200 master
192.168.48.201 node1
192.168.48.202 node2
EOF
```

**测试：**在 `master` 终端输入 `ping node1` 和 `ping node2`，能通即可。你的基础环境已经完全就绪。

## 准备好容器运行时 `containerd`
在早期的 Kubernetes（1.24 版本之前）中，K8s 主要通过一个名为 `dockershim` 的内置组件来直接调用 Docker。

但后来官方发现，Docker 本身其实是个“套壳”，它底层真正负责拉取镜像、运行容器的核心引擎叫 `containerd`。为了减去不必要的中间层，**自 K8s 1.24 版本起，官方正式移除了对 Docker 的直接支持**，转而直接调用符合 CRI 标准的底层容器运行时。自此，`containerd` 成为了最主流、最推荐的容器运行时。

**换句话说：** 以前 K8s 强依赖 Docker 软件；现在 K8s 不再依赖 Docker，只要系统里有底层的容器运行时引擎 `containerd` 就行。在现代 K8s 架构中，容器运行时的职责就是负责拉取镜像、创建和运行容器。

**为什么我们电脑上会有 containerd？**  
因为我们安装的 Docker 版本较新（29.7.2），其底层自带并安装了 `containerd`。你可以通过以下命令查看它是否在运行以及它的版本：

```bash
# 查看运行状态
systemctl status containerd

# 查看安装位置和版本
containerd --version
```

**为什么没设置开机自启，它却在运行？**  
日志显示它处于 `disabled`（未设置自启）状态，但当前却在运行。这是因为你把 Docker 设置成了开机自启，Docker 启动时会顺带唤醒它底层的 `containerd`。

我们马上要搭建 K8s，K8s 需要直接和 `containerd` 对话。如果留着 Docker 一直自启，Docker 可能会产生干扰，导致 K8s 网络或配置冲突。因此，我们需要让 `containerd` 脱离 Docker 独立运行。

**请在 **`master`**、**`node1`**、**`node2`** 三个节点上都执行以下命令：**

```bash
# 1. 停止并禁用 Docker 自启（我们不再需要它）
systemctl stop docker
systemctl disable docker

# 2. 让 containerd 自己独立开机自启
systemctl enable containerd

# 3. 重启一下 containerd，让它脱离 Docker 独立运行
systemctl restart containerd
```

## 配置国内镜像加速
配置 containerd 的镜像加速，和以前配 Docker 不一样。我们用的是新版 containerd，推荐使用官方支持的 `hosts.toml` 方式来配置。  
**请在 master、node1、node2 三个节点上都执行以下步骤。**

**第一步：创建加速配置文件**  
我们需要为 Docker Hub 和 K8s 官方镜像仓库分别配置加速。这里用 DaoCloud 免费加速源作为示例：

```bash
# 1. 创建配置目录
mkdir -p /etc/containerd/certs.d/docker.io
mkdir -p /etc/containerd/certs.d/registry.k8s.io

# 2. 配置 Docker Hub 加速
cat > /etc/containerd/certs.d/docker.io/hosts.toml <&lt;EOF
server = "https://registry-1.docker.io"
[host."https://docker.m.daocloud.io"]
  capabilities = ["pull", "resolve"]
EOF

# 3. 配置 K8s 官方镜像仓库加速
cat > /etc/containerd/certs.d/registry.k8s.io/hosts.toml <&lt;EOF
server = "https://registry.k8s.io"
[host."https://k8s.m.daocloud.io"]
  capabilities = ["pull", "resolve"]
EOF
```

**第二步：****生成并修改 containerd 主配置**  
新版 K8s 强制要求 containerd 使用 `systemd` 作为 Cgroup 驱动，并需要指定镜像加速路径。我们直接生成一份标准配置并修改：

```bash
# 1. 生成默认配置文件（会覆盖旧配置）
containerd config default > /etc/containerd/config.toml

# 2. 将 Cgroup 驱动改为 systemd（必做！否则 K8s 无法启动）
sed -i 's/SystemdCgroup = false/SystemdCgroup = true/' /etc/containerd/config.toml

# 3. 修改 pause 镜像为阿里云地址
sed -i "s|sandbox = '.*'|sandbox = 'registry.aliyuncs.com/google_containers/pause:3.10'|" /etc/containerd/config.toml

# 4. 修改文件内已存在的空路径
sed -i "s|config_path = ''|config_path = '/etc/containerd/certs.d'|" /etc/containerd/config.toml
```

**第三步：安装 crictl 调试工具**  
系统默认没有 `crictl` 命令，我们需要从 GitHub 下载安装：

```bash
# 下载并安装 crictl (适用于 amd64 架构)
curl -L https://github.com/kubernetes-sigs/cri-tools/releases/download/v1.34.0/crictl-v1.34.0-linux-amd64.tar.gz -o crictl.tar.gz
tar -zxvf crictl.tar.gz -C /usr/local/bin/
rm -f crictl.tar.gz

# 创建 crictl 配置文件，指定 containerd 的 socket 路径
cat > /etc/crictl.yaml <&lt;EOF
runtime-endpoint: unix:///run/containerd/containerd.sock
image-endpoint: unix:///run/containerd/containerd.sock
timeout: 10
debug: false
EOF
```

**第四步：重启并验证**

```bash
# 重启 containerd 生效
systemctl restart containerd

# 1. 检查 CRI 插件是否成功启用（输出里包含 "cri ... ok" 即可）
ctr plugin ls | grep cri

# 2. 拉取一个测试镜像验证（看到 Image is up to date 或 Pull complete 就说明成功了）
crictl pull docker.io/library/busybox:latest
```

## 时间同步
_所有机器（master、node1、node2）执行以下操作_

Kubernetes 要求集群中的节点时间必须精确一致。CentOS Stream 10 默认使用 `chrony` 作为时间同步工具，我们需要确保其服务启动并设置为国内时区。

```shell
# 第一步：修改时区为亚洲/上海
timedatectl set-timezone Asia/Shanghai

# 第二步：启动 chrony 服务，并设置开机自启
systemctl enable --now chronyd

# 第三步：强制立即同步时间
chronyc makestep

# 第四步：验证时间同步状态（Leap status 显示为 Normal 即成功）
chronyc tracking
```

## 禁用 SELinux
_所有机器（master、node1、node2）均需执行以下操作_

SELinux（安全增强型 Linux）是系统的强制访问控制安全模块。在搭建 K8s 时，其严格的权限限制会拦截容器运行时、网络插件（CNI）的底层操作，导致集群初始化失败。为保证环境顺畅，我们需要将其永久关闭。

```shell
# 1. 先临时关闭（立即生效，无需重启）
setenforce 0

# 2. 再永久关闭（修改配置文件，重启后依然生效）
sed -i 's/^SELINUX=enforcing$/SELINUX=disabled/' /etc/selinux/config
```

## 禁用 Swap 交换分区
_所有机器（master、node1、node2）均需执行以下操作_

Swap（交换分区）是指当物理内存不足时，系统将磁盘空间虚拟成内存来使用。这会导致严重的性能下降（磁盘读写速度远低于内存）。为了保证 K8s 节点调度的准确性和运行性能，**Kubernetes 强制要求所有节点必须关闭 Swap**。

**操作步骤：**

```bash
# 1. 先临时关闭（立即生效，当前会话不再使用 Swap）
swapoff -a

# 2. 再永久关闭（注释掉 /etc/fstab 中的 swap 挂载项，防止重启后自动挂载）
sed -ri 's/.*swap.*/#&/' /etc/fstab

# 3. 验证是否关闭成功
free -m
```

**验证标准：**  
执行 `free -m` 后，查看 `Swap` 那一行，如果显示的数字全为 `0`，说明 Swap 已成功关闭。_(注意：由于修改了 _`/etc/fstab`_，重启系统后依然会保持关闭状态。)_

## 修改 Linux 内核参数
_所有机器（master、node1、node2）均需执行以下操作_

Kubernetes 的网络通信（特别是 CNI 网络插件）依赖底层的网桥过滤、流量转发和 Overlay 网络支持。我们需要加载相应的内核模块，并修改系统网络参数。

```shell
# 1. 加载必需的内核模块（br_netfilter 用于网桥过滤，overlay 用于容器网络）
cat <&lt;EOF | sudo tee /etc/modules-load.d/k8s.conf
overlay
br_netfilter
EOF

# 立即生效（加载模块）
sudo modprobe overlay
sudo modprobe br_netfilter

# 2. 配置网络参数（开启网桥的 iptables 过滤和 IPv4 转发）
cat <&lt;EOF | sudo tee /etc/sysctl.d/k8s.conf
net.bridge.bridge-nf-call-iptables  = 1
net.bridge.bridge-nf-call-ip6tables = 1
net.ipv4.ip_forward                 = 1
EOF

# 3. 使配置参数立即生效
sudo sysctl --system
```

## 提前导入准备好的镜像
课程中需要的镜像我已经提前准备好了，免得网络下载比较慢：

![](/images/9df9543b0ea68ea9.png)

```shell
# 导入镜像（主节点上）
ctr -n k8s.io images import /root/master-images.tar

# 导入镜像（node1和node2上）
ctr -n k8s.io images import /root/node-images.tar

# 查看镜像
crictl images
```

其他常用：

```shell
# 拉取镜像
crictl pull redis:7

# 导出镜像为tar包
ctr -n k8s.io images export master-images.tar \
  docker.io/library/busybox:latest \
  docker.io/library/eclipse-temurin:21-jdk-jammy \
  docker.io/library/nginx:1.25 \
  docker.io/library/nginx:latest \
  docker.io/library/redis:latest \
  ghcr.io/flannel-io/flannel-cni-plugin:v1.9.1-flannel3 \
  ghcr.io/flannel-io/flannel:v0.28.10 \
  registry.aliyuncs.com/google_containers/coredns:v1.11.3 \
  registry.aliyuncs.com/google_containers/etcd:3.5.15-0 \
  registry.aliyuncs.com/google_containers/kube-apiserver:v1.30.0 \
  registry.aliyuncs.com/google_containers/kube-controller-manager:v1.30.0 \
  registry.aliyuncs.com/google_containers/kube-proxy:v1.30.0 \
  registry.aliyuncs.com/google_containers/kube-scheduler:v1.30.0 \
  registry.aliyuncs.com/google_containers/pause:3.10 \
  registry.aliyuncs.com/google_containers/pause:3.9 \
  registry.k8s.io/pause:3.10.2
```

## 安装 kubelet、kubeadm、kubectl
各组件的作用：

+ **kubelet**：运行在集群的所有节点上，可以视为 K8s 的“节点代理”。负责启动和管理 Pod 及其中的容器，维护 Pod 生命周期，以及 Volume 和网络的管理。
+ **kubeadm**：K8s 的集群初始化工具，用于快速创建和配置一个 K8s 集群。
+ **kubectl**：K8s 的命令行工具，主要负责对集群进行管理。【**master 节点上安装， node1 和 node2 节点上无需安装**】

_所有机器（master、node1、node2）执行以下操作_

**第一步：配置 K8s 的 yum 源地址**  
由于 CentOS Stream 10 系统较新，旧版 K8s 源已停止维护。我们使用阿里云的新版镜像源，这里安装当前稳定且兼容性好的 **v1.30** 版本。

```bash
cat <&lt;EOF | sudo tee /etc/yum.repos.d/kubernetes.repo
[kubernetes]
name=Kubernetes
baseurl=https://mirrors.aliyun.com/kubernetes-new/core/stable/v1.30/rpm/
enabled=1
gpgcheck=1
gpgkey=https://mirrors.aliyun.com/kubernetes-new/core/stable/v1.30/rpm/repodata/repomd.xml.key
EOF
```

**第二步：master 节点执行：安装组件并设置开机自启**

```bash
# 安装三大组件（系统会自动处理依赖）
sudo dnf install -y kubelet kubeadm kubectl

# 设置 kubelet 开机自启
sudo systemctl enable kubelet
```

> ******重要提示：**  
安装完成后，此时 **不需要**（也**不能**）执行 `systemctl start kubelet`。因为集群还没初始化，kubelet 此时找不到配置文件，会反复报错重启，这是**完全正常的现象**。等我们后面在 master 节点执行 `kubeadm init` 之后，它才会真正运转起来。
>

**第三步：node1 和 node2 节点执行：安装组件并设置开机自启**

```shell
# 安装两个组件即可
sudo dnf install -y kubelet kubeadm

# 设置 kubelet 开机自启
sudo systemctl enable kubelet
```

**第四步：验证安装**

执行以下命令，如果能看到 K8s 的版本信息（例如 `v1.30.x`），即说明安装成功。

```bash
kubeadm version
```

## 初始化主节点（控制面）
为了保证初始化过程万无一失，避免中途因为网络拉取镜像超时导致卡死，我们先把需要的镜像和底层环境准备到位。

**第一步：提前拉取集群核心镜像**

```bash
sudo kubeadm config images pull \
  --image-repository=registry.aliyuncs.com/google_containers \
  --kubernetes-version=v1.30.0
```

_(注：如果这一步能看到所有镜像都显示 Pulled，说明你的网络和 containerd 配置完美。)_

**第二步：执行集群初始化**

```bash
sudo kubeadm init \
  --apiserver-advertise-address=192.168.48.200 \
  --image-repository=registry.aliyuncs.com/google_containers \
  --kubernetes-version=v1.30.0 \
  --service-cidr=10.96.0.0/12 \
  --pod-network-cidr=10.244.0.0/16
```

+ `**sudo kubeadm init**`：一键初始化集群的“大脑”（控制面），自动生成证书并拉起核心组件。
+ `**--apiserver-advertise-address=192.168.48.200**`：指定 Master 节点的真实 IP，让其他节点能找到它。
+ `**--image-repository=registry.aliyuncs.com/google_containers**`：指定阿里云镜像源，防止从国外拉取组件镜像时卡死。
+ `**--kubernetes-version=v1.30.0**`：锁定当前安装的 K8s 版本。
+ `**--service-cidr=10.96.0.0/12**`：分配 K8s 内部 Service（虚拟服务）的 IP 网段。
+ `**--pod-network-cidr=10.244.0.0/16**`：分配所有 Pod（容器）的内部通信网段，必须与后续安装的网络插件匹配。

_结果类似下图：_

![](/images/6f1ab51c1e311650.png)

翻译如下：

![](/images/7b3e5df0c2394d7e.png)



**第三步：配置 kubectl 管理权限**  
初始化成功后，为了能直接使用 `kubectl` 命令管理集群，请执行以下命令：

```bash
mkdir -p $HOME/.kube
sudo cp -i /etc/kubernetes/admin.conf $HOME/.kube/config
sudo chown $(id -u):$(id -g) $HOME/.kube/config
```

**第四步：验证 Master 节点状态**

```bash
kubectl get nodes
```

_(注：此时节点状态会显示为 _`NotReady`_，这是正常的，因为还没安装网络插件。)_

__

## 创建 node 节点
在 `master` 节点上，执行以下命令，把输出的一长串带 `kubeadm join` 的命令复制下来：

```shell
kubeadm token create --print-join-command
```

拿到“暗号”后，请在 `**node1**` 和 `**node2**` 上**分别**执行以下两步：

**第 1 步：执行加入集群的命令**

_把刚才在 master 上复制的那行命令，直接粘贴运行_

```shell
kubeadm join 192.168.48.200:6443 --token &lt;你的token&gt; \
        --discovery-token-ca-cert-hash sha256:&lt;你的hash&gt;
```

**第 2 步：回 master 验货**

在 `node1` 和 `node2` 都执行完之后，回到你的 `**master**` 节点，执行：

```shell
kubectl get nodes
```

**为什么状态还是 **`**NotReady**`**？**

![](/images/c5f0f13152b1fec9.png)  
这是因为你还没有在集群里安装**网络插件（CNI）**。节点之间网络不通，K8s 就不敢把业务（Pod）调度上去。



## 部署网络插件 (Flannel)
虽然所有节点已成功加入集群，但此时查看节点状态（`kubectl get nodes`），它们应该都是 `NotReady`。这是因为集群还缺少**网络插件（CNI）**，导致 Pod 之间无法互相通信。

由于国内网络环境无法直接拉取 `ghcr.io` 上的 Flannel 官方镜像，我们使用 DaoCloud 的代理源来完成安装。

**在 **`master`** 节点执行：**

```bash
# 1. 下载 Flannel 官方 YAML 文件
curl -O https://raw.githubusercontent.com/flannel-io/flannel/master/Documentation/kube-flannel.yml

# 2. 将镜像地址替换为国内代理源（m.daocloud.io）
sed -i 's#ghcr.io/#m.daocloud.io/ghcr.io/#g' kube-flannel.yml

# 3. 应用配置
kubectl apply -f kube-flannel.yml
```

_(注：如果之前安装过失败的 Flannel，需要先执行 _`kubectl delete -f kube-flannel.yml`_ 彻底清理，否则会报 _`spec.selector: Invalid value... field is immutable`_ 错误。)_

**验证网络插件是否生效：**

1. 稍等片刻，观察 `kube-flannel` 命名空间下的 Pod：

```bash
kubectl get pods -n kube-flannel
```

_(注：等待三个 _`kube-flannel-ds-xxxxx`_ 的 Pod 全部变为 _`Running`_ 状态。)_

2. 再次查看节点状态：

```bash
kubectl get nodes
```

******常见问题：master 节点一直是 NotReady**  
如果发现 node1 和 node2 已经 Ready，但 master 节点一直 NotReady。这是因为 K8s 默认不允许业务 Pod（包括网络插件）调度到 Master 节点。  
执行以下命令，去掉 master 节点的限制，它就会恢复 Ready：

```bash
kubectl taint nodes master node-role.kubernetes.io/control-plane:NoSchedule-
```

只要三个节点的 `STATUS` 都变成了 `Ready`，说明集群网络已彻底打通，K8s 集群搭建大功告成！

## **kubectl 的常用操作**
+ `kubectl get node`：查看集群里有哪些节点以及它们是否就绪。
+ `kubectl get pod -A`：列出所有命名空间下的 Pod 及基本状态。
+ `kubectl get pod -A -o wide`：在列表基础上多显示 Pod 所在节点、IP 等详细信息。
+ `kubectl apply -f 部署文件.yaml`：按 YAML 描述创建或更新 K8S 资源。
+ `kubectl version`：查看 kubectl 客户端和 K8S 服务端的版本信息。
+ `kubectl get ns`：查看 K8S 集群里有哪些命名空间（Namespace）。
+ `kubectl get pod -n default`：查看 `default` 命名空间下的 Pod 列表及状态



## 部署 K8s 可视化界面（Headlamp）
> Kubernetes Dashboard 项目已归档，官方推荐使用 **Headlamp** 作为替代。Headlamp 由 Kubernetes SIG UI 维护，支持多集群管理、插件扩展等特性。
>

**在 **`master`** 节点执行以下所有操作。**

**步骤 1：安装 Helm**

```bash
# 从华为云镜像下载 Helm v3.14.4
wget https://mirrors.huaweicloud.com/helm/v3.14.4/helm-v3.14.4-linux-amd64.tar.gz

# 解压
tar -zxvf helm-v3.14.4-linux-amd64.tar.gz

# 将 helm 二进制文件移动到系统 PATH
sudo mv linux-amd64/helm /usr/local/bin/

# 验证安装
helm version
```

**步骤 2：配置 ghcr.io 镜像加速**

Headlamp 的镜像位于 `ghcr.io`，国内无法直接拉取。需要在 containerd 层面配置 `ghcr.io` 的加速，否则 Headlamp 的 Pod 会卡在拉取镜像阶段。**在 **`master`**、**`node1`**、**`node2`** 三个节点上都执行以下步骤。**

```bash
# 1. 创建配置目录
mkdir -p /etc/containerd/certs.d/ghcr.io

# 2. 配置 ghcr.io 加速（使用 1ms.run 加速源）
cat > /etc/containerd/certs.d/ghcr.io/hosts.toml <&lt;EOF
server = "https://ghcr.io"

[host."https://ghcr.1ms.run"]
  capabilities = ["pull", "resolve"]
EOF

# 3. 重启 containerd 生效
systemctl restart containerd

# 4. 验证加速是否生效（注意：必须用 ctr 并加上 --hosts-dir，crictl 不读取此配置）
ctr images pull --hosts-dir "/etc/containerd/certs.d" ghcr.io/headlamp-k8s/headlamp:v0.46.0
```

看到 `Completed pull from OCI Registry` 即表示配置成功。

**步骤 3：通过 Helm 部署 Headlamp**

```bash
helm repo add headlamp https://kubernetes-sigs.github.io/headlamp/
helm repo update
helm install my-headlamp headlamp/headlamp --namespace kube-system
```

**步骤 4：获取登录 Token（令牌过期再执行这个命令生成新 Token）**

```bash
# token默认1小时有效。
kubectl create token my-headlamp --namespace kube-system

# 指定token 7天有效
kubectl create token my-headlamp --namespace kube-system --duration=168h
```

复制输出的 Token，登录时使用。

**步骤 5：访问 Headlamp**

推荐使用 port-forward 临时访问：

```bash
kubectl port-forward -n kube-system service/my-headlamp 8080:80 --address 0.0.0.0
```

浏览器访问 `http://<master节点IP>:8080`，粘贴 Token 登录。  
_(注：执行此命令后终端会挂起等待，这是正常现象。按 _`Ctrl + C`_ 可停止转发。)_

若需通过节点 IP 长期访问，将 Service 改为 NodePort：

```bash
kubectl -n kube-system edit svc my-headlamp
# 将 spec.type 从 ClusterIP 改为 NodePort
```

查看分配的端口：

```bash
kubectl get svc -n kube-system my-headlamp
```

通过 `http://<任意节点IP>:<NodePort>` 访问。

# K8s 核心实战
> Kubernetes 的本质是一个集群系统。用户可以在集群中部署各种服务，所谓部署服务，其实就是在集群中运行一个个容器，并将指定程序运行在容器中。
>
> Kubernetes 的最小调度单元是 **Pod**，而不是容器。所以容器必须放在 Pod 中运行。而 Kubernetes 通常不直接管理 Pod，而是通过 **Pod 控制器资源**（如 Deployment）来管理。
>
> Pod 能提供服务之后，就要考虑如何在集群外部访问它，Kubernetes 提供了 Service 资源来实现。**（Service 会给一组 Pod 提供一个固定的虚拟 IP 和端口，外部访问它，它自动把流量转发给背后的 Pod）。**
>
> 如果 Pod 中的数据需要持久化，Kubernetes 还提供了**存储资源**。这样就能把数据独立于 Pod 的生命周期之外存放到外部（比如云硬盘、NFS 等），即使 Pod 被删除或重启，数据也不会丢失。
>

****

**Kubernetes** 中一切皆资源，常用资源如下：

| **资源分类** | **资源完整写法** | **缩写** | **作用（详细说明）** |
| --- | --- | --- | --- |
| **集群级别资源** | nodes | no | 集群的物理机或虚拟机。Pod 最终都会被调度到某个 Node 上运行。 |
|  | namespaces | ns | 逻辑上的“虚拟集群”。用来隔离不同团队、项目或环境的资源，避免名字冲突。 |
| **命名空间级资源** | pods | pod | K8s 的最小调度单元。它是容器的“壳”，一个 Pod 里可以装一个或多个共享网络/存储的容器。 |
| **Pod 控制器资源** | deployments | deploy | **最常用的控制器**。管无状态应用，确保 Pod 数量符合预期，支持自愈、多副本、扩缩容和滚动更新。 |
|  | daemonsets | ds | 确保集群里的**每一个 Node** 上都运行且只运行一个 Pod（常用于部署日志收集或网络插件）。 |
|  | jobs / cronjobs | job/cj | **job** 用于跑一次性的批处理任务；**cronjob** 用于跑定时任务（类似 Linux 的 crontab）。 |
|  | statefulsets | sts | 管有状态应用（如 MySQL、Redis 集群）。能保证 Pod 的名字、网络标识和存储卷在重启后保持不变。 |
| **服务发现资源** | services | svc | 给 Pod 提供一个**固定不变的虚拟 IP 和端口**。Pod 重启 IP 变了没关系，Service 会自动把流量转发给新 Pod。 |
|  | ingress | ing | 集群的**统一网关/入口**。主要用来配置外部域名，把外网流量（如 HTTP/HTTPS）按域名或路径转发给内部的 Service。 |
| **存储资源** | persistentvolumes | pv | 持久化存储卷。代表一块真实的存储空间（如 NFS、云硬盘），由集群管理员提前创建好。 |
|  | persistentvolumeclaims | pvc | 存储卷的“申请单”。应用通过创建 PVC 来向 K8s 申请满足特定大小和读写权限的存储（K8s 会自动绑定匹配的 PV）。 |
| **配置资源** | configmaps | cm | 存储非机密的配置信息（如配置文件、环境变量）。把配置和容器镜像解耦，改配置不用重新打镜像。 |
|  | secrets |  | 存储机密信息（如密码、Token、证书）。数据在 etcd 中存储，比 ConfigMap 更安全。 |


****

**Kubernetes 中用于操作和管理各种资源的常用命令如下：**

| **分类** | **命令** | **作用** |
| --- | --- | --- |
| 基本命令 | create | 创建资源 |
|  | edit | 编辑资源 |
|  | get | 获取资源 |
|  | patch | 局部更新资源 |
|  | delete | 删除资源 |
|  | explain | 查看资源文档 |
| 运行和调试 | run | 在集群中运行指定镜像（创建裸 Pod） |
|  | expose | 将资源暴露为 Service |
|  | describe | 显示资源详细信息 |
|  | logs | 查看 Pod 中容器的日志 |
|  | exec | 在容器中执行命令 |
|  | cp | **在宿主机与 Pod 之间复制文件** |
|  | rollout | 管理资源的发布与回滚 |
|  | scale | 扩缩容 Pod 数量 |
| 高级命令 | apply | 通过 YAML 文件声明式配置资源 |


## 资源创建方式
K8s 中资源创建有两种方式：

+ **命令行**：`kubectl create xxx`（适合快速测试）
+ **配置文件**：`kubectl apply -f xxx.yaml`（生产推荐，便于版本管理和复用）

下面以 Namespace 和 Pod 为例演示这两种方式。

### 命令行方式
语法格式：

```shell
kubectl [command] [TYPE] [NAME] [flags]
```

+ `command`：操作，如 `create`、`get`、`describe`、`delete`
+ `TYPE`：资源类型，不区分大小写，支持单数、复数或缩写
+ `NAME`：资源名称，区分大小写；省略则显示所有资源
+ `flags`：可选参数，如 `-n` 指定命名空间

**常用命令示例：**

```shell
# 创建命名空间 dev
kubectl create ns dev

# 在 dev 命名空间下运行一个 Nginx Pod
kubectl run mynginx --image=nginx -n dev

# 查询 default 命名空间中的 Pod
kubectl get pod

# 查询所有命名空间中的 Pod
kubectl get pod -A

# 查询 dev 命名空间中的 Pod
kubectl get pod -n dev

# 删除 dev 命名空间中的指定 Pod
kubectl delete pod mynginx -n dev

# 删除命名空间 dev（会连同其中所有资源一起删除）
kubectl delete ns dev
```

### 配置文件方式
创建 `nginx.yaml`：

```yaml
# apiVersion 指定 K8s API 的版本，v1 代表核心资源（如 Pod、Namespace），固定写法。
apiVersion: v1
# kind 声明你要创建的资源类型，这里是一个命名空间 (Namespace)
kind: Namespace
# metadata 存放资源的元数据，比如名字
metadata:
  # 这个命名空间的名字就叫 dev
  name: dev
# --- 是 YAML 的分隔符，表示上面一个资源定义结束，下面是另一个新的资源
---
# 再次指定版本为 v1
apiVersion: v1
# 声明接下来的资源类型是一个 Pod（K8s 最小调度单元）
kind: Pod
# 这个 Pod 的元数据
metadata:
  # 给这个 Pod 起个名字叫 mynginx
  name: mynginx
  # 关键：指定把这个 Pod 放在刚才创建的 dev 命名空间里
  namespace: dev
# spec 是期望的状态（规格说明），用来描述 Pod 里面具体要跑什么
spec:
  # containers 定义 Pod 里面包含的容器列表
  containers:
  # 第一条横杠 "-" 代表列表里的第一个容器
  - name: nginx-containers  # 容器的名字叫 nginx-containers
    image: nginx            # 指定容器使用 nginx 镜像（默认拉取 latest 版本）
```

通过**应用配置**来**创建资源**：

```shell
kubectl apply -f nginx.yaml
```

删除配置中定义的资源：

```shell
kubectl delete -f nginx.yaml
```

## 获取资源 YAML 配置清单的方式
在实际工作中，我们经常需要获取 K8s 资源的 YAML 模板。有两种常用方式：

**方式一：查阅官方文档字典（查属性）**  
当你不确定某个资源有哪些字段可以配置时，使用 `explain` 命令：

```bash
# 查看命名空间（ns）支持的所有属性及解释
kubectl explain ns

# 查看 ns 下某个具体属性（如 metadata）的用法
kubectl explain ns.metadata
```

**方式二：通过预执行生成 YAML 模板（生成配置文件）**  
如果你不想手写 YAML，可以利用 `--dry-run=client` 参数。它只会在本地“模拟执行”，不会真正在集群中创建资源，然后配合 `-o yaml` 把配置打印出来，重定向保存为文件：

```bash
# 预生成一个名为 test-ns 的命名空间 YAML 配置，并保存到 test.yaml 文件中
kubectl create ns test-ns --dry-run=client -o yaml > test.yaml
```

_(注：生成后，你可以用 _`vim test.yaml`_ 打开它，按需修改里面的属性，然后再用 _`kubectl apply -f test.yaml`_ 正式创建。)_

## Namespace
Namespace（命名空间）用于**资源隔离**，可以区分不同用户、项目或环境（如开发、测试、生产）。创建 Pod 时可以指定将其放入某个 Namespace。

K8s 启动时会自动创建四个初始 Namespace：

```shell
[root@k8s-master ~]# kubectl get ns
NAME              STATUS   AGE
default           Active   18h   # 未指定命名空间的资源默认放在这里
kube-node-lease   Active   18h   # 节点心跳租约对象
kube-public       Active   18h   # 所有客户端可读的公共资源
kube-system       Active   18h   # K8s 系统组件所在命名空间
```

> **注意**：删除 Namespace 时，该 Namespace 下的所有资源都会被级联删除。
>

**命令方式：**

```shell
kubectl create ns hello
kubectl delete ns hello
```

**YAML 方式**（`ns-dev.yaml`）：

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: dev
```

```shell
kubectl apply -f ns-dev.yaml
kubectl delete -f ns-dev.yaml
```

## Pod
**Pod 是 K8s 中最小的可部署计算单元**，可以理解为容器的“壳”。一个 Pod 中可以包含一个或多个容器，这些容器共享网络和存储。

**在实际生产环境下，一个 Pod 内部一般只创建一个容器。**

### Pod 基本操作
```shell
# 创建 Pod
kubectl run mynginx --image=nginx

# 查看 Pod（-o wide 可查看 Pod IP 和所在节点）
kubectl get pod [-n 命名空间]
# 例如
kubectl get pod -n default

kubectl get pod -o wide [-n 命名空间]
# 例如
kubectl get pod -o wide -n default

# 查看 Pod 详细信息（排错必备）
kubectl describe pod Pod名字
# 例如
kubectl describe pod mynginx

# 查看 Pod 日志
kubectl logs Pod名字
# 例如
kubectl logs mynginx

# 删除 Pod
kubectl delete pod Pod名字
# 例如
kubectl delete pod mynginx
```

> 注意：`kubectl run` 创建的是**裸 Pod**，没有控制器管理，删除后不会自动重建。
>
> 集群内任意节点和 Pod 都可以通过 Pod IP 访问该 Pod，但此时**外部还无法访问**。
>

### 创建多容器 Pod
单容器 YAML 示例（`mynginx.yaml`）：

```yaml
# 指定 K8s API 版本，v1 表示核心资源（如 Pod、Namespace 等）
apiVersion: v1
# 声明资源类型，这里表示创建一个 Pod
kind: Pod
# metadata 描述该 Pod 的元数据信息
metadata:
  # 给这个 Pod 打上一个标签，键为 run，值为 mynginx（用于被其他资源如 Service 匹配）
  labels:
    run: mynginx
  # 指定这个 Pod 的名称为 mynginx（在同一个命名空间下必须唯一）
  name: mynginx
# spec 定义这个 Pod 内部的具体期望状态
spec:
  # containers 是一个列表，定义 Pod 内要运行的容器集合
  containers:
  # 这里开始定义第一个容器
  - image: nginx  # 指定容器使用的镜像名称，这里是官方的 nginx 镜像
    name: nginx    # 指定这个容器的名字叫 nginx
```

**应用资源的配置以及删除资源：**

```shell
kubectl apply -f mynginx.yaml
kubectl delete -f mynginx.yaml
```



多容器 YAML 示例（`myapp-nginx.yaml`）：

```yaml
# 指定 K8s API 版本，v1 表示核心资源
apiVersion: v1
# 声明资源类型为 Pod
kind: Pod
# 描述该 Pod 的元数据
metadata:
  # 给这个 Pod 打上标签，键为 run，值为 myapp（供 Service 等资源匹配使用）
  labels:
    run: myapp
  # 指定该 Pod 的名称叫 myapp
  name: myapp
# 定义 Pod 内部的具体期望状态
spec:
  # 声明 Pod 内的容器列表
  containers:
  # 定义第一个容器（Nginx）
  - image: nginx  # 该容器使用的镜像名称
    name: nginx    # 该容器的名称
  # 定义第二个容器（Redis）
  - image: redis:7  # 该容器使用的镜像名称及版本（指定为 7）
    name: redis      # 该容器的名称
```

> 多容器 Pod 的意义：两个容器共享同一个网络空间（同一个 Pod IP）。在 Nginx 容器中可以直接通过 `localhost:6379` 访问旁边的 Redis 容器，无需知道 IP 地址。
>

应用资源的配置：

```shell
kubectl apply -f myapp-nginx.yaml
```

查看多容器 Pod：

```shell
kubectl describe pod myapp
```

### Pod 内部的根容器
每个 Pod 内部都有一个**根容器（Pause 容器）**，它的作用有两个：

+ **维护 Pod 网络**：Pause 容器持有 Pod IP，Pod 内所有容器共享这个网络命名空间，因此可以通过 `localhost` 互相访问。
+ **判断 Pod 健康状态**：Pause 容器的状态代表整个 Pod 的基础健康状况。

测试 Pod 内部连通性：

```shell
kubectl get pod -o wide myapp
# 输出示例：
# NAME    READY   STATUS    RESTARTS   AGE   IP            NODE    NOMINATED NODE   READINESS GATES
# myapp   2/2     Running   0          21s   10.244.2.11   node2   &lt;none&gt;           &lt;none&gt;


# 访问 Pod IP 即可看到 Nginx 页面（说明 Pod 内 Nginx 容器正常工作）
curl 10.244.2.11
```

返回 Nginx 欢迎页 HTML，说明 Pod 内部容器正常运行。



**删除资源：**

```shell
kubectl delete -f myapp-nginx.yaml
```

### Pod 自我恢复演示
**裸 Pod 没有自愈能力**。如果 Pod 内的容器进程崩溃，K8s 会尝试重启该容器；但如果直接删除裸 Pod，它不会被重建。生产环境应使用 Deployment 管理 Pod。

**1. 演示容器崩溃自动重启（活着）**

```bash
# 创建测试 Pod，让它睡 5 秒后主动报错退出
# -- /bin/sh -c "sleep 5 && exit 1"
# -- 表示后面的内容不是给 kubectl 的参数，而是传给容器内部的启动命令。
# 意思就是：容器一启动，就跑一段 shell 脚本——先睡 5 秒，然后主动以错误状态（exit 1）退出

kubectl run test-crash --image=nginx -- /bin/sh -c "sleep 5 && exit 1"
```

**看控制台的重启次数就知道了：**

![](/images/3a3c5977abf46317.png)

**2. 演示删除裸 Pod（真死）**  
直接删除裸 Pod，没人管，它彻底消失：

```bash
kubectl delete pod test-crash
```

### Pod 资源配置
容器运行需要 CPU 和内存资源。如果不限制，某个容器可能耗尽节点资源，导致其他容器无法运行。通过 `resources` 配置：

+ `limits`：资源上限。容器使用超过此限制时会被终止并重启（OOM Kill）。
+ `requests`：资源保障（下限）。调度器根据此值判断节点是否有足够资源容纳该 Pod；资源不足的节点不会调度。

```yaml
# 指定 K8s API 版本，v1 表示核心资源
apiVersion: v1
# 声明资源类型为 Pod
kind: Pod
# 描述该 Pod 的元数据
metadata:
  # 指定这个 Pod 的名称叫 pod-test
  name: pod-test
# 定义 Pod 内部的具体期望状态
spec:
  # 声明 Pod 内的容器列表
  containers:
  # 定义第一个容器（Nginx）
  - name: nginx  # 该容器的名称
    image: nginx  # 该容器使用的镜像名称
    # resources 用于定义容器的资源配额（CPU 和内存）
    resources:
      # limits 定义资源的上限，超过此限制容器会被杀掉或重启（OOM Kill）
      limits:
        cpu: "1"        # 最多使用 1 个 CPU 核心
        memory: "1Gi"   # 最多使用 1GB 内存
      # requests 定义资源的下限（保障值），调度器根据这个值判断节点是否有足够资源容纳该 Pod
      requests:
        cpu: "0.5"      # 保证至少分配 0.5 个 CPU 核心
        memory: "100Mi" # 保证至少分配 100MB 内存
```

## Deployment
Deployment 是最常用的 **Pod 控制器资源**，代表一次部署。它管理一组 Pod，提供**多副本、自愈、故障转移、扩缩容和滚动更新**能力。生产环境应使用 Deployment 而非裸 Pod。

+ **多副本**：通过配置 `replicas` 数量，让 K8s 同时运行多个完全相同的 Pod 实例，分摊流量并提高可用性。
+ **自愈**：当管理的 Pod 意外挂掉或被误删时，Deployment 会自动创建一个新的 Pod 来补齐预期数量。
+ **故障转移**：当某台 Node 节点宕机时，上面的 Pod 会被自动调度到其他健康的节点上重新拉起。
+ **扩缩容**：通过一条命令（`scale`）或修改 YAML，随时动态增加或减少 Pod 的副本数量，以应对流量变化。
+ **滚动更新**：升级镜像版本时，Deployment 会先启动新版本的 Pod，等它健康后再杀掉旧版本的 Pod，以此类推，实现业务不中断的平滑升级。

### 常规操作
**你只管创建 Deployment，Pod 是由它自动“生”出来的。**

```shell
# 创建 Deployment（默认 1 个副本：1个副本就是指1个Pod）
kubectl create deployment myredis --image=redis:7

# 创建 3 个副本的 Deployment（3个副本说是3个Pod）
kubectl create deployment my-dep --image=nginx --replicas=3

# 查看 Deployment
kubectl get deployment
kubectl get deploy

# 删除 Deployment
kubectl delete deployment myredis
kubectl delete deployment my-dep
```

**YAML 方式**（`mynginxapp.yaml`）：

```yaml
# 指定 API 版本，apps/v1 是 Deployment 等控制器的专用版本
apiVersion: apps/v1
# 声明资源类型为 Deployment（Pod 控制器）
kind: Deployment
# metadata 描述该 Deployment 的元数据
metadata:
  # 给这个 Deployment 本身打上标签，键为 app，值为 mynginx
  labels:
    app: mynginx
  # 指定这个 Deployment 的名称叫 mynginxapp
  name: mynginxapp
# spec 定义该 Deployment 的具体期望状态
spec:
  # 指定期望运行的 Pod 副本数量为 1 个
  replicas: 1
  # selector 定义了 Deployment 如何找到并管理自己生出来的 Pod（必须与下面 template 里的标签匹配）
  selector:
    matchLabels:
      app: mynginx
  # template 是 Pod 的创建模板，Deployment 会照着这个模板无限“克隆”出 Pod
  template:
    # 这里定义 Pod 自身的元数据
    metadata:
      # 给这个模板生成的 Pod 打上标签，键为 app，值为 mynginx（必须和上面 selector 匹配）
      labels:
        app: mynginx
    # 这里开始定义 Pod 内部的期望状态（和之前学过的裸 Pod 配置一模一样）
    spec:
      # 声明 Pod 内的容器列表
      containers:
      # 定义容器，使用官方 nginx 镜像
      - image: nginx
        # 容器的名称为 nginx
        name: nginx
```

```shell
# 应用配置
kubectl apply -f mynginxapp.yaml

# 删除配置
kubectl delete -f mynginxapp.yaml
```

### 自愈
Deployment 管理的 Pod 被删除或容器崩溃后，Deployment 会自动重建/重启，使实际副本数恢复到期望值。

```shell
kubectl create deployment myredis1 --image=redis:7

kubectl get pod
# NAME                        READY   STATUS    RESTARTS   AGE
# myredis1-6c4d88d5c9-f2hwb   1/1     Running   0          3s

# 删除 Deployment 管理的 Pod：Deployment 会自动创建一个新的
kubectl delete pod myredis1-6c4d88d5c9-f2hwb
```

删除 Pod 控制器：

```shell
kubectl delete deployment myredis1
```

### 故障转移
****当某个 Node 节点突然宕机时，Deployment 会自动把该节点上的 Pod 迁移到其他健康节点上，保证业务不中断。

**第一步：准备现场**  
在 `master` 节点创建一个 3 副本的 Deployment，并查看 Pod 的分布：

```bash
# 创建 3 个副本
kubectl create deployment failover-test --image=nginx --replicas=3

# 查看 Pod 所在节点
kubectl get pods -o wide

# 开启实时监控（每秒刷新），保持窗口不关闭
# watch 是 Linux 系统自带的一个基础命令
# 按照你指定的时间间隔，周期性地重复执行后面的命令，并把最新结果实时刷新在屏幕上
watch -n 1 kubectl get pods -o wide
```

**第二步：模拟 node2 宕机**  
在 `node2` 节点终端执行，强制停掉核心服务（模拟物理机断电）：

```bash
systemctl stop kubelet
systemctl stop containerd
```

**第三步：观察故障转移**  
回到 `master` 节点盯着监控窗口：

1. 约 5 分 40 秒后，K8s 确认 node2 失联，原 node2 上的 Pod 状态变为 `Terminating`。
2. 几秒后，Deployment 会自动在 node1 上拉起**新的 Pod**（状态为 `Running`），补齐 3 个副本。

**第四步：恢复环境**  
演示结束后，在 `node2` 终端重新启动服务：

```bash
systemctl start containerd
systemctl start kubelet
```

**Deployment 的职责是“维持数量”，而不是“强制均衡”**。虽然 node2 恢复了，Pod 不会再飞回到 node2 上。

如果想回去，可以将 node1 上的两个 Pod 删除一个，此时自动调度的时候，会发现 node2 比较闲，会在 node2 上重建，保持住 3 个 Pod 稳定运行：

```shell
kubectl delete pod failover-test-6d5857fb7-z2279
```

**删除 Pod 控制器：**

```shell
kubectl delete deployment failover-test
```

### 扩缩容
```shell
# 创建3个副本
kubectl create deployment my-dep --image=nginx --replicas=3

# 查看Pod
kubectl get pods -o wide

# 将副本数从 3 扩到 5
kubectl scale deployment/my-dep --replicas=5

# 查看Pod
kubectl get pods -o wide

# 删除Pod控制器资源
kubectl delete deployment my-dep
```

### 滚动更新
滚动更新实现平滑升级：逐步用新 Pod 替换旧 Pod，服务不中断。

**注：这里的升级不一定是把镜像版本提升，降版本也叫做升级。**

```shell
# 创建3个副本
kubectl create deployment my-dep --image=nginx --replicas=3

# 将 nginx 镜像升级（示例：从当前版本升级到 1.25）
kubectl set image deployment/my-dep nginx=nginx:1.25

# 查看更新进度（需要等待几分钟）
kubectl rollout status deployment/my-dep
```

### 版本回退
```shell
# 查看历史版本
kubectl rollout history deployment/my-dep

# 查看指定版本的详情
kubectl rollout history deployment/my-dep --revision=2

# 回滚到上一个版本
kubectl rollout undo deployment/my-dep

# 回滚到指定版本
kubectl rollout undo deployment/my-dep --to-revision=2
```

**删除 Pod 控制器资源：**

```shell
kubectl delete deploy my-dep
```

## Service
### Service 资源的作用
**当前的痛点**： Pod 是由 Deployment 创建和管理的，一旦 Pod 挂掉重启，它的 IP 就会发生变化。如果其他程序直接写死 Pod 的 IP 去访问，只要 Pod 一重启，服务就断了。

**解决方案**：K8s 引入了 **Service（服务）**。  
Service 可以为一组提供**相同功能**的 Pod 提供一个**固定不变的统一入口（虚拟 IP 和端口）**。不管背后的 Pod 怎么生老病死、IP 怎么变，外部只要访问 Service 即可。同时，Service 还自带**负载均衡**功能，能把请求均匀分发给背后的多个 Pod。

### Service、Deployment、Pod 的关系
**Deployment** 是幕后的大管家，负责创建并确保 **Pod**（真正运行程序的容器）的数量和健康，但它无法提供固定的网络入口；

**Service** 则是前台接待员，通过标签（Label）将一组 **Pod** 聚合并提供一个永远不变的虚拟 IP 和负载均衡能力。用户或外部系统只需访问 **Service** 的固定地址，流量就会被稳定、均匀地分发到由 **Deployment** 管理的各个 **Pod** 上，从而实现服务的解耦、高可用和弹性扩展。

![](/images/35daeb2c31d193bd.png)

### 三种 Port 的区别
**核心概念：三种 Port 的区别（必懂）**  
在创建 Service 时，一定会接触这三个端口，千万不要搞混：

+ `targetPort`：**容器的端口**。也就是你的 Nginx 程序在 Pod 内部真正监听的端口（通常是 80）。
+ `port`：**Service 的端口**。集群内部其他程序通过 `ServiceIP:port` 访问时使用的端口（比如 8000）。
+ `nodePort`：**宿主机（Node）的端口**。当你想让集群外部的浏览器访问时，通过 `NodeIP:nodePort` 访问（默认范围 30000-32767）。

**流量走向**：`外部请求 -> NodeIP:nodePort -> ServiceIP:port -> PodIP:targetPort`

![](/images/7841ec831dce5eef.png)

### 准备工作：让负载均衡“看得见”
我们先把环境准备好。直接在 `master` 节点执行下面这条命令，一键创建 3 个副本的 `my-dep`：

```shell
kubectl create deployment my-dep --image=nginx --replicas=3
```



**修改一下 **`**my-dep**`** 这 3 个 Pod 的 Nginx 首页内容，进入到控制台修改：**

![](/images/69d7d26b0cbbfe5a.png)

****

**分别执行：**

```bash
# 第一个 Pod 执行： 
echo nginx1 > /usr/share/nginx/html/index.html

# 第二个 Pod 执行： 
echo nginx2 > /usr/share/nginx/html/index.html

# 第三个 Pod 执行： 
echo nginx3 > /usr/share/nginx/html/index.html
```



### 暴露 Service：ClusterIP（集群内部访问）
`**ClusterIP**`** **是 Service 默认的类型（你不指定时默认就是这个类型）。它分配的是一个只能在 K8s **集群内部**访问的虚拟 IP。外部网络无法直接访问。

**1. 命令创建**

```bash
# 将 my-dep 暴露为一个 Service。集群内部访问 8000 端口，转发到容器的 80 端口
kubectl expose deployment my-dep --port=8000 --target-port=80 --type=ClusterIP

# 查看 Service，找到新分配的 CLUSTER-IP
kubectl get svc
```

**2. 访问测试**

```bash
# 通过 Service 的 ClusterIP 访问（在 master 节点测试）
# 多次执行，你会看到 nginx1、nginx2、nginx3 轮流出现，这就是负载均衡！
curl 10.105.241.117:8000
```

### NodePort（集群外部访问）
****在 ClusterIP 的基础上，在每个 Node 节点上绑定一个物理端口（30000-32767）。这样，集群外部的用户就可以通过 `<任意节点IP>:<NodePort>` 访问到服务。

**1. 命令创建**

```bash
# 删除之前Service
kubectl delete service my-dep

# 暴露Service（采用NodePort类型）
kubectl expose deployment my-dep --port=8000 --target-port=80 --type=NodePort

# 查看 Service，注意 PORT(S) 列，比如 8000:32240/TCP
kubectl get svc
```

**2. 访问测试**  
打开你的电脑浏览器（不要用 curl 了），直接访问：[http://192.168.48.200:32240/](http://192.168.48.200:32240/)

IP 换成你的 master 或 node 节点的 IP，端口换成上面查到的 nodePort

**可以再 windows 的 dos 命令窗口上执行以下命令，看看有没有负载均衡效果：**

```shell
for /l %i in (1,1,100) do curl http://192.168.48.200:32240/
```

### YAML 方式创建 NodePort 类型的 Service
删除之前的服务：

```shell
kubectl delete service my-dep
```

创建 Pod 控制器资源时，会自动创建 Pod，每个 Pod 都会默认打标签，使用下面命令查看默认的标签名：可以看到默认的标签是 `app=my-dep`

```shell
kubectl get pods --show-labels
```

![](/images/5e646f3924e84df3.png)



在实际生产中，更推荐使用 YAML 文件进行声明式管理：`service.yaml`

```yaml
# 指定 K8s API 版本，v1 表示核心资源
apiVersion: v1
# 声明资源类型为 Service
kind: Service
# 描述该 Service 的元数据
metadata:
  # 指定 Service 的名称为 my-dep
  name: my-dep
  # 给这个 Service 自身打上标签，便于分类管理
  labels:
    app: my-dep
# 定义 Service 的具体期望状态（规格）
spec:
  # 指定 Service 暴露的类型为 NodePort，允许集群外部通过节点 IP 访问
  type: NodePort
  # 标签选择器：凡是带有 app=my-dep 标签的 Pod，都会成为该 Service 的后端
  selector:
    app: my-dep
  # 定义端口映射规则
  ports:
  # 这里开始定义第一个端口映射配置
  - port: 8000          # Service 在集群内部暴露的虚拟端口（供其他 Pod 或内部访问）
    targetPort: 80      # 后端 Pod 容器内部真正监听的端口（Nginx 默认是 80）
    nodePort: 32240     # 物理节点（宿主机）上映射的端口，供集群外部访问（范围 30000-32767）
```

应用配置：

```bash
kubectl apply -f service.yaml
```

删除服务：

```shell
kubectl delete -f service.yaml
```

删除 Pod 控制器资源：

```shell
kubectl delete deployment my-dep
```

## 一个 Service 下的 Pod 必须一模一样吗
从**底层机制**来说：**不是的。** Service 并不关心 Pod 里具体跑的是什么代码，它只认**“标签（Label）”**。只要 Pod 身上贴着 Service 指定的标签（比如 `app: my-dep`），Service 就会把流量分发给它。

但在**实际业务场景**中，情况分为两类：

**1. 常规情况：完全一致（多副本）**  
由同一个 Deployment 创建出来的多个 Pod，它们的镜像、配置、代码是完全一样的。Service 将请求均匀负载均衡给它们，用户毫无感知，这是最常见的用法。

**2. 特殊场景：混合部署（灰度/滚动更新）**  
利用 Service “只认标签”的特性，可以实现高级玩法：

+ **金丝雀发布（灰度发布）**：Service 背后原本有 9 个旧版本（v1）Pod，你偷偷加 1 个打了相同标签的新版本（v2）Pod。此时，Service 会自动把 10% 的流量分给 v2 进行测试，安全且平滑。
+ **滚动更新过渡期**：执行版本升级时，旧 Pod 还没被杀完，新 Pod 已经拉起。此时 Service 背后的 Pod 版本就是“新旧混合”的，但能保证业务不中断。

**总结：**   
Service 的职责是“按标签聚合流量”。为了系统稳定，我们通常只会把配置相同的 Pod 放在同一个 Service 下；但利用其标签匹配的特性，我们也可以玩出灰度发布等高级花样。

从业务逻辑上看，**同一个 Service 下挂载的 Pod，跑的一定是相同版本、相同配置的同一个应用程序**。Service 的唯一目的，就是让外部不用关心背后到底有几台机器在干活，只要请求发过来，任何一个活着的 Pod 都能提供完全一致的服务体验。

Service 下的 Pod 在业务上通常一样；而 **Deployment 下的 Pod，从底层机制上就被强制要求必须一样**（同模具复制出来的克隆人）。

## Ingress
### 什么是 Ingress
**Ingress 就是 K8s 集群的“统一大门”和“智能前台（网关）”。**

**它的核心作用是：解决“端口难记”的问题（统一入口），以及它可以实现基于域名或路径精准分流。**

在没有 Ingress 之前，如果你用 `NodePort` 暴露了 3 个服务，你要记三个端口，比如：

+ `192.168.48.200:31234` (订单服务)
+ `192.168.48.200:31567` (用户服务)
+ `192.168.48.200:31890` (商品服务)

用了 Ingress 之后，它只占用一个端口（比如 80 或 30080）。你只需要把域名解析到这一个端口上，然后告诉 Ingress 路由规则：

+ 访问 `http://192.168.48.200/order` -> 转给订单服务
+ 访问 `http://192.168.48.200/user` -> 转给用户服务

**Ingress 本质上是 Nginx，它懂 HTTP 协议。所以它可以根据域名（Host）或路径（Path）来进行流量的精准分发。同时，像配置 HTTPS 证书、限流、重定向等网关该干的事，它都能通过写 YAML 轻松搞定。通常情况下我们的微服务项目不需要再单独安装和维护 Nginx 了，直接使用 Ingress 即可替代并接管所有网关、反向代理和负载均衡工作。**

**总结：**

+ **Pod**：K8s 中最小的运行单元，是包裹着一个或多个容器的“壳”。
+ **Deployment**：Deployment 负责 Pod 高可用。
+ **Service**：**Service** 负责把 Pod 包裹起来，提供稳定的内部访问 IP。
+ **Ingress**：集群的“统一网关/前台”，通过域名或路径规则，把外部流量精准分发给内部的各个 Service。

### 安装 Ingress Controller
**注意**：Ingress 本身只是一套路由规则（就像 Nginx 中的路由规则一样，是 YAML 配置），它必须依赖一个实体“控制器”来执行这些规则，最常用的就是 `ingress-nginx`。

1. **Ingress（规则）**：它只是写在 YAML 里的静态配置（比如“把 `http://192.168.48.200/order` 转给订单服务”）。它自己没有任何处理网络流量的能力。
2. **Ingress Controller（执行者）**：也就是我们安装的 `ingress-nginx`。它本质上是一个跑在集群里的 Nginx 程序，它时刻盯着 K8s 里的 Ingress 规则，一旦发现规则更新，就会自动把规则翻译成 Nginx 的配置文件并重载，真正去处理外部的网络流量。

****

**准备 **`Ingress Controller` **配置文件**  
新建文件 `vi ingress-deploy.yaml`，粘贴以下**官方推荐**的适配新版本 K8s 的精简配置：

[https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.15.1/deploy/static/provider/baremetal/deploy.yaml](https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.15.1/deploy/static/provider/baremetal/deploy.yaml)

```yaml
apiVersion: v1
kind: Namespace
metadata:
  labels:
    app.kubernetes.io/instance: ingress-nginx
    app.kubernetes.io/name: ingress-nginx
  name: ingress-nginx
---
apiVersion: v1
automountServiceAccountToken: true
kind: ServiceAccount
metadata:
  labels:
    app.kubernetes.io/component: controller
    app.kubernetes.io/instance: ingress-nginx
    app.kubernetes.io/name: ingress-nginx
  name: ingress-nginx
  namespace: ingress-nginx
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: ingress-nginx
rules:
- apiGroups: [""]
  resources: [configmaps, endpoints, nodes, pods, secrets, namespaces]
  verbs: [list, watch]
- apiGroups: [""]
  resources: [nodes]
  verbs: [get]
- apiGroups: [""]
  resources: [services]
  verbs: [get, list, watch]
- apiGroups: [networking.k8s.io]
  resources: [ingresses]
  verbs: [get, list, watch]
- apiGroups: [networking.k8s.io]
  resources: [ingresses/status]
  verbs: [update]
- apiGroups: [networking.k8s.io]
  resources: [ingressclasses]
  verbs: [get, list, watch]
- apiGroups: [""]
  resources: [events]
  verbs: [create, patch]
- apiGroups: ["coordination.k8s.io"]
  resources: ["leases"]
  verbs: ["get", "list", "watch", "create", "update"]
- apiGroups: ["discovery.k8s.io"]
  resources: ["endpointslices"]
  verbs: ["get", "list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: ingress-nginx
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: ingress-nginx
subjects:
- kind: ServiceAccount
  name: ingress-nginx
  namespace: ingress-nginx
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: ingress-nginx
  namespace: ingress-nginx
rules:
- apiGroups: [""]
  resources: ["pods", "endpoints", "services", "secrets", "configmaps"]
  verbs: ["get", "list", "watch"]
- apiGroups: [""]
  resources: ["namespaces"]
  verbs: ["get"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: ingress-nginx
  namespace: ingress-nginx
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: ingress-nginx
subjects:
- kind: ServiceAccount
  name: ingress-nginx
  namespace: ingress-nginx
---
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app.kubernetes.io/component: controller
    app.kubernetes.io/instance: ingress-nginx
    app.kubernetes.io/name: ingress-nginx
  name: ingress-nginx-controller
  namespace: ingress-nginx
spec:
  selector:
    matchLabels:
      app.kubernetes.io/component: controller
      app.kubernetes.io/instance: ingress-nginx
      app.kubernetes.io/name: ingress-nginx
  template:
    metadata:
      labels:
        app.kubernetes.io/component: controller
        app.kubernetes.io/instance: ingress-nginx
        app.kubernetes.io/name: ingress-nginx
    spec:
      containers:
      - args:
        - /nginx-ingress-controller
        - --publish-service=$(POD_NAMESPACE)/ingress-nginx-controller
        - --election-id=ingress-controller-leader
        - --controller-class=k8s.io/ingress-nginx
        - --ingress-class=nginx
        - --configmap=$(POD_NAMESPACE)/ingress-nginx-controller
        env:
        - name: POD_NAME
          valueFrom:
            fieldRef:
              fieldPath: metadata.name
        - name: POD_NAMESPACE
          valueFrom:
            fieldRef:
              fieldPath: metadata.namespace
        image: registry.k8s.io/ingress-nginx/controller:v1.10.1
        imagePullPolicy: IfNotPresent
        name: controller
        ports:
        - containerPort: 80
          name: http
          protocol: TCP
        - containerPort: 443
          name: https
          protocol: TCP
        resources:
          requests:
            cpu: 100m
            memory: 90Mi
      serviceAccountName: ingress-nginx
---
apiVersion: v1
kind: Service
metadata:
  labels:
    app.kubernetes.io/component: controller
    app.kubernetes.io/instance: ingress-nginx
    app.kubernetes.io/name: ingress-nginx
  name: ingress-nginx-controller
  namespace: ingress-nginx
spec:
  ports:
  - appProtocol: http
    name: http
    port: 80
    protocol: TCP
    targetPort: http
  - appProtocol: https
    name: https
    port: 443
    protocol: TCP
    targetPort: https
  selector:
    app.kubernetes.io/component: controller
    app.kubernetes.io/instance: ingress-nginx
    app.kubernetes.io/name: ingress-nginx
  type: NodePort
---
apiVersion: networking.k8s.io/v1
kind: IngressClass
metadata:
  labels:
    app.kubernetes.io/component: controller
    app.kubernetes.io/instance: ingress-nginx
    app.kubernetes.io/name: ingress-nginx
  name: nginx
spec:
  controller: k8s.io/ingress-nginx
```

__

**执行安装并验证**

```bash
kubectl apply -f ingress-deploy.yaml

# 查看安装结果，确保 Pod 是 Running 状态，并记下 Service 的 NodePort 端口（例如 30971）
kubectl get pod,svc -n ingress-nginx
```

![](/images/72697bd4258429f0.png)

这个 `10.104.253.135` 是 K8s 分配给 `ingress-nginx-controller` 这个 Service 的 **ClusterIP（集群内部虚拟 IP），**它是集群内部的“调度中心”。集群里的其他 Pod 如果想找 Ingress 办事，直接用这个 IP 就行。我们在 windows 上不能 ping 这个 IP，不能用。我们用`**192.168.48.200:30971**`



### 准备测试的微服务 (Deployment + Service)
我们准备三个模拟的微服务（Order、User、Item），每个服务 2 个副本。

新建文件 `vi ingress-demo.yaml`：

```yaml
# 创建 dev 命名空间
apiVersion: v1                                    # 指定 K8s API 版本，v1 代表核心资源
kind: Namespace                                   # 声明资源类型为命名空间
metadata:                                         # 命名空间的元数据信息
  name: dev                                       # 指定命名空间的名称为 dev
---
# Order 服务
apiVersion: apps/v1                               # 指定 API 版本为 apps/v1，用于管理 Deployment 等资源
kind: Deployment                                  # 声明资源类型为 Deployment（Pod 控制器）
metadata:                                         # Deployment 的元数据信息
  name: order-deployment                          # 指定 Deployment 的名称为 order-deployment
  namespace: dev                                  # 指定部署在 dev 命名空间下
spec:                                             # 定义 Deployment 的期望状态
  replicas: 2                                     # 期望运行的 Pod 副本数量为 2 个
  selector:                                       # 选择器，用于指定管理哪些 Pod
    matchLabels:                                  # 使用标签匹配的方式
      app: order                                  # 匹配标签键为 app，值为 order 的 Pod
  template:                                       # Pod 的创建模板
    metadata:                                     # 模板的元数据（即生成出来的 Pod 的元数据）
      labels:                                     # 给生成的 Pod 打上标签
        app: order                                # 标签键为 app，值为 order，必须与上面的 selector 匹配
    spec:                                         # Pod 的具体期望状态
      containers:                                 # 定义 Pod 内部的容器列表
      - image: nginx                              # 使用官方的 nginx 镜像
        name: nginx                               # 给容器命名为 nginx
---
apiVersion: v1                                    # 指定 API 版本，v1 代表核心资源
kind: Service                                     # 声明资源类型为 Service，用于暴露网络服务
metadata:                                         # Service 的元数据信息
  name: order-service                             # 指定 Service 的名称为 order-service
  namespace: dev                                  # 指定在 dev 命名空间下
spec:                                             # 定义 Service 的期望状态
  selector:                                       # 标签选择器，用于匹配后端 Pod
    app: order                                    # 匹配带有 app: order 标签的 Pod
  type: ClusterIP                                 # 指定类型为 ClusterIP，仅限集群内部访问
  ports:                                          # 定义端口映射规则
  - port: 8201                                    # 定义 Service 在集群内部的访问端口为 8201
    targetPort: 80                                # 转发到容器内部 Nginx 实际监听的 80 端口
---
# User 服务
apiVersion: apps/v1
kind: Deployment
metadata:
  name: user-deployment
  namespace: dev
spec:
  replicas: 2
  selector:
    matchLabels:
      app: user
  template:
    metadata:
      labels:
        app: user
    spec:
      containers:
      - image: nginx
        name: nginx
---
apiVersion: v1
kind: Service
metadata:
  name: user-service
  namespace: dev
spec:
  selector:
    app: user
  type: ClusterIP
  ports:
  - port: 8202
    targetPort: 80
---
# Item 服务
apiVersion: apps/v1
kind: Deployment
metadata:
  name: item-deployment
  namespace: dev
spec:
  replicas: 2
  selector:
    matchLabels:
      app: item
  template:
    metadata:
      labels:
        app: item
    spec:
      containers:
      - image: nginx
        name: nginx
---
apiVersion: v1
kind: Service
metadata:
  name: item-service
  namespace: dev
spec:
  selector:
    app: item
  type: ClusterIP
  ports:
  - port: 8203
    targetPort: 80
```

执行创建：

```bash
kubectl apply -f ingress-demo.yaml
```

**修改首页内容（为了验证负载均衡）：**  
通过 `kubectl get pods -n dev` 找到对应的 Pod 名字，进入容器修改 Nginx 默认首页，以便区分：

```bash
# 根据 kubectl get pods -n dev 的执行结果修改以下命令
kubectl exec -it order-deployment-598dddd7f4-bzxjb -n dev -- sh -c "echo 'order1' > /usr/share/nginx/html/index.html"
kubectl exec -it order-deployment-598dddd7f4-gdbcg -n dev -- sh -c "echo 'order2' > /usr/share/nginx/html/index.html"

kubectl exec -it user-deployment-869b575f45-bdr76 -n dev -- sh -c "echo 'user1' > /usr/share/nginx/html/index.html"
kubectl exec -it user-deployment-869b575f45-jbb69 -n dev -- sh -c "echo 'user2' > /usr/share/nginx/html/index.html"

kubectl exec -it item-deployment-77c56cf56f-prpjp -n dev -- sh -c "echo 'item1' > /usr/share/nginx/html/index.html"
kubectl exec -it item-deployment-77c56cf56f-x7mfn -n dev -- sh -c "echo 'item2' > /usr/share/nginx/html/index.html"
```

### 配置 Ingress 路由规则
现在我们要配置规则，让访问 `http://192.168.48.200:port/order` 的请求转给 `order-service`，以此类推。

新建文件 `vi ingress-rule.yaml`：

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress  
metadata:
  name: ingress-path
  namespace: dev
  annotations:
    # 核心配置：把请求的 /order、/user 前缀重写为 /，否则转发给后端 Nginx 会报 404
    nginx.ingress.kubernetes.io/rewrite-target: /
spec:
  ingressClassName: nginx  # 指定使用我们刚才安装的 nginx 控制器
  rules:
  - http:
      paths:
      # 访问 /order 路径时，转给 order-service
      - path: /order
        pathType: Prefix
        backend:
          service:
            name: order-service
            port:
              number: 8201
      # 访问 /user 路径时，转给 user-service
      - path: /user
        pathType: Prefix
        backend:
          service:
            name: user-service
            port:
              number: 8202
      # 访问 /item 路径时，转给 item-service
      - path: /item
        pathType: Prefix
        backend:
          service:
            name: item-service 
            port:
              number: 8203
```

应用规则：

```bash
kubectl apply -f ingress-rule.yaml
```

### 测试
**浏览器访问必须带端口号**（之前查到的 `30971`）：

+ `http://192.168.48.200:30971/order`
+ `http://192.168.48.200:30971/user`
+ `http://192.168.48.200:30971/item`

### 配置 Ingress 路由规则 (域名方式)
现在我们要配置规则，通过不同的域名来访问不同的服务，例如让访问 `http://order.jkweilai.com` 的请求转给 `order-service`。

新建文件 `vi ingress-domain.yaml`：

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress  
metadata:
  name: ingress-domain
  namespace: dev
spec:
  ingressClassName: nginx  # 指定使用我们刚才安装的 nginx 控制器
  rules:
  # 规则1：匹配订单域名
  - host: "order.jkweilai.com"
    http:
      paths:
      - pathType: Prefix
        path: "/"
        backend:
          service:
            name: order-service
            port:
              number: 8201
              
  # 规则2：匹配用户域名
  - host: "user.jkweilai.com"
    http:
      paths:
      - pathType: Prefix
        path: "/"
        backend:
          service:
            name: user-service
            port:
              number: 8202
              
  # 规则3：匹配商品域名
  - host: "item.jkweilai.com"
    http:
      paths:
      - pathType: Prefix
        path: "/"
        backend:
          service:
            name: item-service 
            port:
              number: 8203
```

应用规则：

```bash
kubectl apply -f ingress-domain.yaml
```

### 测试 (修改 Windows Hosts 文件)
既然使用域名，就不再需要记那一长串的路径和端口了，但需要让电脑认识这些域名。

**第一步：获取 Ingress 对外暴露的端口**  
执行以下命令，找到 `ingress-nginx-controller` 的 `PORT(S)` 列，记下 `80:3xxxx/TCP` 中的 `3xxxx` 端口（例如 `30971`）：

```bash
kubectl get svc -n ingress-nginx
```

**第二步：修改 Windows 的 Hosts 文件**  
打开路径：`C:\Windows\System32\drivers\etc\hosts`，用记事本（管理员身份）打开，在文件最末尾添加以下内容（IP 换成你的 master 节点 IP）：

```latex
192.168.48.200 order.jkweilai.com
192.168.48.200 user.jkweilai.com
192.168.48.200 item.jkweilai.com
```

**第三步：刷新 DNS 缓存**  
按 `Win + R` 输入 `cmd` 打开命令提示符，执行：

```text
ipconfig /flushdns
```

**第四步：浏览器访问测试**  
在浏览器中输入（**千万别忘了加上刚才记下的那个 NodePort 端口号**）：

+ `http://order.jkweilai.com:30462` （会看到 order1、order2 交替出现）
+ `http://user.jkweilai.com:30462` （会看到 user1、user2 交替出现）
+ `http://item.jkweilai.com:30462` （会看到 item1、item2 交替出现）

看不到负载均衡效果，用下面这个 dos 命令：

```shell
for /l %i in (1,1,20) do curl http://order.jkweilai.com:30952
```

### 路径重写（Rewrite）
在实际前后端分离开发中，前端请求的路径通常带有统一前缀（如 `/api/order`），而后端微服务接口本身并不带 `/api`。为了不修改后端代码，我们可以利用 Ingress 的路径重写功能，在流量转发给后端前，把 `/api` 前缀“砍掉”。

新建 `ingress-rewrite-rule.yaml`：

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress  
metadata:
  namespace: dev
  name: ingress-rewrite
  annotations:
    # 核心配置：开启正则，并使用 /$2 将正则捕获的第二部分作为重写后的真实路径，第二部分就是 (.*)
    nginx.ingress.kubernetes.io/use-regex: "true"
    nginx.ingress.kubernetes.io/rewrite-target: /$2
spec:
  ingressClassName: nginx
  rules:
  # 规则1：订单服务
  - host: "order.jkweilai.com"
    http:
      paths:
      # 匹配 /api 及其后面的所有路径，(/|$)匹配斜杠或结尾，(.*)匹配后续具体路径
      - pathType: Prefix
        path: "/api(/|$)(.*)"
        backend:
          service:
            name: order-service
            port:
              number: 8201
              
  # 规则2：商品服务
  - host: "item.jkweilai.com"
    http:
      paths:
      - pathType: Prefix
        path: "/api(/|$)(.*)"
        backend:
          service:
            name: item-service
            port:
              number: 8203
              
  # 规则3：用户服务
  - host: "user.jkweilai.com"
    http:
      paths:
      - pathType: Prefix
        path: "/api(/|$)(.*)"
        backend:
          service:
            name: user-service
            port:
              number: 8202
```

应用规则：

```bash
kubectl apply -f ingress-rewrite-rule.yaml
```

**测试访问：**

**为了验证路径重写真正生效**，你需要先把之前那个宽松的 `ingress-domain` 规则删掉：

```shell
kubectl delete ingress ingress-domain -n dev
```

  
在浏览器或 CMD 中访问（注意必须带上 `/api` 前缀，且端口号替换为你实际的 NodePort）：  
`http://item.jkweilai.com:30952/api/index.html`  
_(此时 Ingress 收到请求后，会把 _`/api`_ 砍掉，实际发给后端 Pod 的请求是 _`/index.html`_，从而成功访问)_

### 流量控制（限流）
Ingress 作为集群的统一网关，可以通过简单的注解实现限流，防止后端服务被突发大流量冲垮（类似保护机制）。

新建 `ingress-rps.yaml`：

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  annotations:
    # 核心配置：限制每个客户端 IP 每秒最多只能发起 1 个请求 (RPS = Requests Per Second)
    nginx.ingress.kubernetes.io/limit-rps: "1"
  name: ingress-rps
  namespace: dev
spec:
  ingressClassName: nginx
  rules:
  - host: "index.jkweilai.com"
    http:
      paths:
      - pathType: Prefix
        path: "/"
        backend:
          service:
            name: item-service
            port:
              number: 8203
```

应用规则：

```bash
kubectl apply -f ingress-rps.yaml
```

**测试访问：**

1. 配置 Windows 的 `hosts` 文件，添加：`192.168.48.200 index.jkweilai.com`
2. 在浏览器中快速连续刷新：`http://index.jkweilai.com:30952/`
3. **现象**：因为限流了 1 次/秒，当你狂按 F5 或快速并发访问时，Ingress 会直接拦截多余的请求，返回 `503 Service Temporarily Unavailable`。等待一秒钟再刷新，就能正常返回页面。

## Storage（存储）
容器中的文件默认是临时存放在磁盘上的。如果容器崩溃、被删除或重启，容器内创建或修改的所有文件都会丢失。  
此外，当一个 Pod 内运行多个容器时，容器之间如何共享文件也是一个难题。

为了解决这些问题，Kubernetes 引入了 **Volume（存储卷）** 的抽象概念。K8s 自身不存储数据，它需要对接外部的存储系统。最常用的外部存储之一就是 **NFS（网络文件系统）**。

NFS 是独立于 K8s 之外的基础设施。我们需要先在宿主机（Linux）上搭建好 NFS 服务，让 K8s 的节点能够挂载它，然后再通过 K8s 的 YAML 配置，把 NFS 目录“借”给 Pod 使用。

### 宿主机安装并配置 NFS 服务
NFS（Network File System）允许计算机之间通过网络共享文件和目录，就像访问本地文件一样。

**1. 安装 NFS 工具（三台机器都要执行）**  
`master`、`node1`、`node2` 都需要安装**客户端工具**：

```bash
yum install -y nfs-utils
```

**2. 配置 NFS 服务端（仅在 master 节点执行）**  
我们将 `master` 节点作为 NFS 服务器，提供共享目录。

```bash
# 1. 创建要共享的目录
mkdir -p /nfs/data

# 2. 配置共享规则（允许所有网段读写，且不压缩 root 权限：允许客户端（Node 节点）上的 root 用户在访问共享目录时，依然保持 root 的最高权限
echo "/nfs/data/ *(insecure,rw,sync,no_root_squash)" > /etc/exports

# 3. 启动相关服务并设置开机自启
systemctl enable rpcbind --now
systemctl enable nfs-server --now

# 4. 使配置生效
exportfs -r
```

_(关于配置项说明：_`rw`_ 代表读写；_`sync`_ 代表数据同步写入磁盘；_`no_root_squash`_ 代表允许客户端以 root 身份操作共享目录，这在 K8s 挂载时很常用。)_

**3. 挂载 NFS 目录（在 node1 和 node2 节点执行）**  
工作节点需要挂载主节点的 NFS 目录，测试连通性。

```bash
# 1. 查看 master 节点上可用的 NFS 共享目录
showmount -e 192.168.48.200

# 2. 在本地创建挂载点
mkdir -p /nfs/data

# 3. 将远程的 NFS 目录挂载到本地
mount -t nfs 192.168.48.200:/nfs/data /nfs/data
```

**4. 验证 NFS 是否生效**  
在 `master` 节点往共享目录写一个测试文件：

```bash
echo "hello nfs server" > /nfs/data/test.txt
```

然后去 `node1` 或 `node2` 节点上查看：

```bash
cat /nfs/data/test.txt
```

如果能看到 `hello nfs server`，说明 NFS 网络共享存储已经配置成功，可以在 K8s 中使用了。



### 原生方式数据挂载（NFS Volume）
在 K8s 中，我们可以直接在 Pod 的 YAML 里声明 `nfs` 类型的 `volumes`，把远端的 NFS 目录直接挂载到容器内部。这种方式最直接，适合快速测试。

**1. 准备 NFS 共享目录（在 master 节点执行）**  
在之前配置好的 NFS 共享目录下，创建一个专门存放 Nginx 静态页面的子目录，并写入测试内容：

```bash
# 创建目录
mkdir -p /nfs/data/nginx-pv

# 写入测试内容
echo "Hello NFS Volume!" > /nfs/data/nginx-pv/index.html
```

**2. 编写 Deployment YAML**  
新建文件 `vi nginx-pv-demo.yaml`：

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: nginx-pv-demo
  name: nginx-pv-demo
spec:
  replicas: 2
  selector:
    matchLabels:
      app: nginx-pv-demo
  template:
    metadata:
      labels:
        app: nginx-pv-demo
    spec:
      containers:
      - image: nginx
        name: nginx
        # 1. 容器内的挂载点：将卷挂载到 Nginx 默认读取页面的目录
        volumeMounts:
        - name: html
          mountPath: /usr/share/nginx/html
      # 2. 定义卷：声明使用 NFS 作为存储源
      volumes:
        - name: html
          nfs:
            server: 192.168.48.200 # NFS 服务端 IP（你的 master 节点）
            path: /nfs/data/nginx-pv # NFS 共享的具体目录
```

**3. 应用配置并验证**

```bash
# 部署资源
kubectl apply -f nginx-pv-demo.yaml

# 查看 Pod IP 及状态
kubectl get pods -o wide
```

拿到 Pod 的 IP 后，直接访问：

```bash
curl 
```

**现象**：如果终端输出了 `Hello NFS Volume!`，说明挂载成功。

**4. 核心原理理解**  
在这个配置中，容器内的路径 `/usr/share/nginx/html` 被直接“桥接”到了 NFS 服务器的 `/nfs/data/nginx-pv`。你在这两个路径下做的任何修改都是实时同步的。

### PV & PVC
**现在**我们直接在 Pod 的 YAML 里写了 NFS 的 IP 和路径。这种“原生方式”在测试时很方便，但如果在生产环境有几百个 Pod，每个 YAML 都要写一遍 IP 和路径，一旦 NFS 地址变了，所有 YAML 都要改，而且无法限制每个 Pod 能用多少存储空间。

为了解决这个问题，K8s 抽象出了两个概念：

+ **PV（Persistent Volume，持久卷）**：由集群管理员提前创建好的一块真实存储空间（比如 NFS 的某个目录）。
+ **PVC（Persistent Volume Claim，持久卷申明）**：由开发人员（或应用）发起的一个“申请单”，比如“我需要 1GB 的读写空间”。
+ **关系**：Pod 绑定 PVC，PVC 去找符合条件的 PV 进行绑定。这样 Pod 就不需要关心底层存储到底是什么（是 NFS、云盘还是本地磁盘）。

****

**1. 创建 PV 池（管理员操作）**

首先在 NFS 服务器（master 节点）上准备三个不同大小的目录：

```bash
mkdir -p /nfs/data/01
mkdir -p /nfs/data/02
mkdir -p /nfs/data/03
```

新建 `vi volume-pv.yaml`，创建三个不同容量的 PV：

```yaml
# PV 1：10M
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv01-10m            # PV 的名称
spec:
  capacity:
    storage: 10M            # 这个 PV 的容量大小
  accessModes:
    - ReadWriteMany         # 访问模式：允许多个节点同时读写
  storageClassName: nfs     # 存储类名称，用于和 PVC 匹配
  nfs:                      # 底层存储源配置
    path: /nfs/data/01
    server: 192.168.48.200
---
# PV 2：1Gi
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv02-1gi
spec:
  capacity:
    storage: 1Gi
  accessModes:
    - ReadWriteMany
  storageClassName: nfs
  nfs:
    path: /nfs/data/02
    server: 192.168.48.200
---
# PV 3：3Gi
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv03-3gi
spec:
  capacity:
    storage: 3Gi
  accessModes:
    - ReadWriteMany
  storageClassName: nfs
  nfs:
    path: /nfs/data/03
    server: 192.168.48.200
```

部署 PV 并查看：

```bash
kubectl apply -f volume-pv.yaml
kubectl get pv
```

_(此时 PV 状态应该是 _`Available`_，表示已经准备好，等待被申请。)_



**2. 创建 PVC 并绑定 Pod（开发操作）**

新建 `vi pvc.yaml`，创建一个 200Mi 的申请单：

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: nginx-pvc           # PVC 的名称
spec:
  accessModes:
    - ReadWriteMany         # 访问模式必须与 PV 匹配
  resources:
    requests:
      storage: 200Mi        # 申请 200MB 空间
  storageClassName: nfs     # 指定去匹配 storageClassName 为 nfs 的 PV
```

部署 PVC：

```bash
kubectl apply -f pvc.yaml

# 查看，其实这个时候已经自动将PV 和 合适的 PVC 绑定了
kubectl get pv
```

**自动匹配规则**：PVC 申请 200Mi，K8s 会去已有的 PV 池里找。`10M` 不够大，`1Gi` 和 `3Gi` 都够。它会自动绑定 `1Gi` 的那个 PV（`pv02-1gi`），因为容量刚好是最接近的。



新建 `vi nginx-deploy-pvc.yaml`，让 Deployment 挂载这个 PVC：

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: nginx-deploy-pvc
  name: nginx-deploy-pvc
spec:
  replicas: 2
  selector:
    matchLabels:
      app: nginx-deploy-pvc
  template:
    metadata:
      labels:
        app: nginx-deploy-pvc
    spec:
      containers:
      - image: nginx
        name: nginx
        # 容器内的挂载点
        volumeMounts:
        - name: html
          mountPath: /usr/share/nginx/html
      # 定义卷：这里不再写 NFS 具体地址，而是引用上面创建的 PVC
      volumes:
        - name: html
          persistentVolumeClaim:
            claimName: nginx-pvc  # 指定使用名为 nginx-pvc 的申请单
```

应用部署：

```bash
kubectl apply -f nginx-deploy-pvc.yaml
```



**3. 验证结果**

如果在 `/nfs/data/02` 目录下写入 `index.html`，通过 `curl` 就能访问到内容，说明整个 PV/PVC 存储链路彻底打通。

```shell
echo hello >> /nfs/data/02/index.html
```

查看 Pod 状态并访问：

```bash
kubectl get pods -o wide
curl 
```



### ConfigMap
在实际开发中，应用的配置文件（如 `application.yml`、`redis.conf`）通常不能硬编码到镜像里。ConfigMap 就是 K8s 用来专门存放**非机密配置数据**的资源。它可以将配置和镜像解耦，修改配置时不需要重新打镜像。

**数据卷负责存“业务数据”（比如数据库文件），ConfigMap 负责存“配置文件”（比如 redis.conf），它俩都是挂载进容器的“卷”，只是装的东西不同。**



**1. 创建 ConfigMap**

创建 ConfigMap 有两种常用方式：

**方式一：命令行直接创建**

在 `master` 节点上，先执行下面这行命令建个文件：

```shell
echo "appendonly yes" > redis.conf
```

然后再执行：

```bash
kubectl create cm redis-conf --from-file=redis.conf
```

_(注：_`cm`_ 是 configmap 的简写，这个文件的内容会被存入 K8s 的 etcd 中。)_

**方式二：使用 YAML 文件创建**  
新建 `vi cm-redis.yaml`：

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: redis-conf
  namespace: default
data:
  # key: 默认是文件名，value: 配置文件的内容
  redis.conf: |
    appendonly yes
```

应用配置：

```bash
kubectl apply -f cm-redis.yaml
```



**2. 将 ConfigMap 挂载到 Pod 中**

创建 Pod，并引用刚才创建的 ConfigMap。新建 `vi cm-redis-pod.yaml`：

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: redis
spec:
  containers:
  - name: redis
    image: redis
    # 覆盖容器的启动命令，指定加载我们挂载的配置文件
    command:
      - redis-server
      - "/redis-master/redis.conf"
    ports:
    - containerPort: 6379
    volumeMounts:
    # 1. 数据目录挂载（临时目录，用于存放 Redis 运行产生的数据）
    - mountPath: /data
      name: data
    # 2. 配置文件挂载：把 config 卷挂载到容器的 /redis-master 目录
    - mountPath: /redis-master
      name: config
  volumes:
    # 定义 emptyDir 卷（Pod 生命周期内的临时存储）
    - name: data
      emptyDir: {}
    # 定义 configMap 卷：引用上面创建的 redis-conf
    - name: config
      configMap:
        name: redis-conf
        items:
        # 将 ConfigMap 中 key 为 redis.conf 的内容，生成为名为 redis.conf 的文件
        - key: redis.conf
          path: redis.conf
```

应用配置：

```bash
kubectl apply -f cm-redis-pod.yaml
```



**3. 验证配置是否生效**

进入 Redis 容器内部，使用 `redis-cli` 检查配置是否被成功加载：

```bash
kubectl exec -it redis -- redis-cli
```

在 Redis 交互界面中执行以下命令：

```latex
127.0.0.1:6379> CONFIG GET appendonly
1) "appendonly"
2) "yes"    <-- 看到这个 yes，说明挂载的 redis.conf 已经生效了

127.0.0.1:6379> exit
```

### Secret
****ConfigMap 只能存放明文配置。如果 Redis 的连接密码、数据库账号、API 密钥等敏感信息也放在 ConfigMap 里，任何有权限查看集群的人都能直接看到明文，非常不安全。

**Secret（机密）** 就是 K8s 专门用来解决这个问题的资源，它用于存储密码、Token、证书等敏感数据。

Secret 里的数据在存入 etcd 时，会进行 **Base64 编码**（注意：Base64 只是编码，不是加密，不能防黑客，但能防止别人一眼看到明文）。真正的安全还需要配合 RBAC 权限控制。



**1. 创建存储 Redis 密码的 Secret**

**方式一：命令行直接创建（最常用）**  
使用 `kubectl create secret generic` 命令，K8s 会自动帮你把明文进行 Base64 编码并存入 etcd。

```bash
# 创建一个名为 redis-secret 的 Secret，包含用户名和密码
# generic 表示通用的、自定义的 Secret
kubectl create secret generic redis-secret \
  --from-literal=redis-password=yz123456 \
  --from-literal=redis-username=admin
```

查看 Secret 详情（此时数据已变成 Base64 乱码）：

```bash
kubectl get secret redis-secret -o yaml
```

解码查看真实的明文（排错时常用）：

```bash
kubectl get secret redis-secret -o jsonpath='{.data.redis-username}' | base64 -d
```

**方式二：使用 YAML 文件创建**  
如果你想用 YAML 统一管理，需要手动把明文转成 Base64（在终端执行）：

```bash
echo -n 'admin' | base64      # 输出: YWRtaW4=
echo -n 'yz123456' | base64   # 输出: eXoxMjM0NTY=
```

_(注意：_`echo`_ 必须加 _`-n`_ 参数，否则会把换行符也编码进去，导致密码验证失败。)_

新建 `vi secret-redis.yaml`：

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: redis-secret
type: Opaque             # Opaque 代表用户自定义的通用密钥类型
data:
  # key: 变量名，value: 必须是对应的 Base64 编码后的值
  redis-username: YWRtaW4=
  redis-password: eXoxMjM0NTY=
```

```bash
kubectl apply -f secret-redis.yaml
```



**2. 在 Pod 中使用 Secret**

Secret 有两种主要的使用方式：**作为环境变量注入**，或者**作为文件挂载**。我们以启动一个需要密码的 Redis 为例。

**方式一：作为环境变量注入**  
这种方式常用于把密码传给应用。新建 `vi redis-secret-env-pod.yaml`：

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: redis-env-pod
spec:
  containers:
  - name: redis
    image: redis
    # 启动 Redis 并读取环境变量中的密码作为认证密码
    command: ["redis-server", "--requirepass", "$(REDIS_PASSWORD)"]
    env:
    # 从 Secret 中引用密码
    - name: REDIS_PASSWORD
      valueFrom:
        secretKeyRef:
          name: redis-secret    # 指定 Secret 名称
          key: redis-password   # 指定引用 Secret 中的哪个 key
```

```bash
kubectl apply -f redis-secret-env-pod.yaml
```



**测试验证步骤：**

```shell
[root@master ~]# kubectl exec -it redis-env-pod -- redis-cli
127.0.0.1:6379> get name
(error) NOAUTH Authentication required.
127.0.0.1:6379> auth yz123456
OK
```



**方式二：作为文件挂载到数据卷**  
这种方式常用于挂载证书、私钥文件。新建 `vi redis-secret-volume-pod.yaml`：

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: redis-volume-pod
spec:
  containers:
  - name: redis
    image: redis
    volumeMounts:
    # 把卷挂载到容器的 /etc/redis-secret 目录
    - name: secret-volume
      mountPath: /etc/redis-secret
      readOnly: true          # 证书/密码文件通常设置为只读
  volumes:
  - name: secret-volume
    secret:
      secretName: redis-secret # 引用刚才创建的 Secret
```

挂载后，Secret 里的每个 key 都会变成 `/etc/redis-secret/` 目录下的一个同名文件，文件内容就是明文（你可以进入容器用 `cat` 命令查看）。

**应用配置：**

```shell
kubectl apply -f redis-secret-volume-pod.yaml
```

**进入容器查看挂载的文件：**

```shell
kubectl exec -it redis-volume-pod -- ls -l /etc/redis-secret/
```

**查看文件里的明文内容：**

```shell
kubectl exec -it redis-volume-pod -- cat /etc/redis-secret/redis-password
```

# K8s 部署 SpringBoot 项目
## 第一阶段：IDEA 创建微服务项目
### 创建父工程
打开 IDEA，新建一个空 Maven 项目：

+ **Name**: `micro-k8s-demo`
+ **GroupId**: `com.jkweilai`
+ **JDK**: 选择 **21**

删除 `src` 目录，只保留 `pom.xml`，完整内容如下：

```xml
&lt;?xml version="1.0" encoding="UTF-8"?&gt;

    &lt;modelVersion&gt;4.0.0&lt;/modelVersion&gt;
    
        &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
        &lt;artifactId&gt;spring-boot-starter-parent&lt;/artifactId&gt;
        &lt;version&gt;3.3.2&lt;/version&gt;
        &lt;relativePath/&gt;
    
    &lt;groupId&gt;com.jkweilai&lt;/groupId&gt;
    &lt;artifactId&gt;micro-k8s-demo&lt;/artifactId&gt;
    &lt;version&gt;1.0.0&lt;/version&gt;
    pom
    &lt;modules&gt;
        &lt;module&gt;item-service&lt;/module&gt;
        &lt;module&gt;order-service&lt;/module&gt;
    &lt;/modules&gt;
    
        &lt;java.version&gt;21&lt;/java.version&gt;
        &lt;spring-cloud.version&gt;2023.0.3&lt;/spring-cloud.version&gt;
    
    &lt;dependencyManagement&gt;
        &lt;dependencies&gt;
            &lt;dependency&gt;
                &lt;groupId&gt;org.springframework.cloud&lt;/groupId&gt;
                &lt;artifactId&gt;spring-cloud-dependencies&lt;/artifactId&gt;
                &lt;version&gt;${spring-cloud.version}&lt;/version&gt;
                &lt;type&gt;pom&lt;/type&gt;
                &lt;scope&gt;import&lt;/scope&gt;
            &lt;/dependency&gt;
        &lt;/dependencies&gt;
    &lt;/dependencyManagement&gt;


```

### 创建商品服务（item-service）
右键父工程 -> `New` -> `Module` -> Maven，Name 填 `item-service`。

`item-service/pom.xml` 完整内容：

```xml
&lt;?xml version="1.0" encoding="UTF-8"?&gt;

    
        &lt;artifactId&gt;micro-k8s-demo&lt;/artifactId&gt;
        &lt;groupId&gt;com.jkweilai&lt;/groupId&gt;
        &lt;version&gt;1.0.0&lt;/version&gt;
    
    &lt;modelVersion&gt;4.0.0&lt;/modelVersion&gt;
    &lt;artifactId&gt;item-service&lt;/artifactId&gt;
    &lt;dependencies&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
            &lt;artifactId&gt;spring-boot-starter-web&lt;/artifactId&gt;
        &lt;/dependency&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
            &lt;artifactId&gt;spring-boot-starter-test&lt;/artifactId&gt;
        &lt;/dependency&gt;
    &lt;/dependencies&gt;
    &lt;build&gt;
        
            
                &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
                &lt;artifactId&gt;spring-boot-maven-plugin&lt;/artifactId&gt;
            
        
    &lt;/build&gt;


```

创建启动类 `src/main/java/com/jkweilai/item/ItemApplication.java`：

```java
package com.jkweilai.item;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@SpringBootApplication
@RestController
public class ItemApplication {
    public static void main(String[] args) {
        SpringApplication.run(ItemApplication.class, args);
    }

    @GetMapping("/item")
    public String getItem() {
        // 获取 K8s 注入的 Pod 主机名，用于验证负载均衡
        String hostname = System.getenv("HOSTNAME");
        return "这是【商品服务】的响应, 运行在 Pod: " + hostname;
    }
}
```

创建配置文件 `src/main/resources/application.yml`：

```yaml
server:
  port: 8081
```

### 创建订单服务（order-service）
右键父工程 -> `New` -> `Module` -> Maven，Name 填 `order-service`。

`order-service/pom.xml` 完整内容：

```xml
&lt;?xml version="1.0" encoding="UTF-8"?&gt;

    
        &lt;artifactId&gt;micro-k8s-demo&lt;/artifactId&gt;
        &lt;groupId&gt;com.jkweilai&lt;/groupId&gt;
        &lt;version&gt;1.0.0&lt;/version&gt;
    
    &lt;modelVersion&gt;4.0.0&lt;/modelVersion&gt;
    &lt;artifactId&gt;order-service&lt;/artifactId&gt;
    &lt;dependencies&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
            &lt;artifactId&gt;spring-boot-starter-web&lt;/artifactId&gt;
        &lt;/dependency&gt;
        &lt;!-- 引入 OpenFeign 用于调用商品服务 --&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;org.springframework.cloud&lt;/groupId&gt;
            &lt;artifactId&gt;spring-cloud-starter-openfeign&lt;/artifactId&gt;
        &lt;/dependency&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
            &lt;artifactId&gt;spring-boot-starter-test&lt;/artifactId&gt;
        &lt;/dependency&gt;
    &lt;/dependencies&gt;
    &lt;build&gt;
        
            
                &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
                &lt;artifactId&gt;spring-boot-maven-plugin&lt;/artifactId&gt;
            
        
    &lt;/build&gt;


```

创建启动类 `src/main/java/com/jkweilai/order/OrderApplication.java`：

```java
package com.jkweilai.order;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@SpringBootApplication
@EnableFeignClients
@RestController
public class OrderApplication {
    public static void main(String[] args) {
        SpringApplication.run(OrderApplication.class, args);
    }

    @Autowired
    private ItemClient itemClient;

    @GetMapping("/order")
    public String createOrder() {
        String hostname = System.getenv("HOSTNAME");
        // 通过 Feign 调用商品服务
        String itemResult = itemClient.getItem();
        return "【订单服务】运行在 Pod: " + hostname + "。已创建订单，调用商品服务结果: [" + itemResult + "]";
    }
}
```

创建 Feign 接口 `src/main/java/com/jkweilai/order/ItemClient.java`：  
_(注意：这里的 url 直接使用了 K8s 的内部 DNS 域名格式：_`服务名.命名空间.svc.cluster.local:端口`_)_

```java
package com.jkweilai.order;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;

// 这个url这里硬编码了，可以将它写到application.yml中维护起来。
@FeignClient(name = "item-service", url = "http://item-service.dev.svc.cluster.local:8081")
public interface ItemClient {
    @GetMapping("/item")
    String getItem();
}
```

创建配置文件 `src/main/resources/application.yml`：

```yaml
server:
  port: 8082
```



## 第二阶段：开启 Docker 远程构建与镜像分发
我们将把 `master` 节点的 Docker 作为“镜像构建机”，通过 IDEA 的 Maven 插件，一键将代码打包并在服务器上构建成镜像，最后导入到 K8s 的 `containerd` 中使用。

### 开启 Docker 远程访问（在 master 节点执行）
```bash
# 我们之前把Docker停用了，现在再把它启动并设置为开机自启（K8s与Docker共存问题不大）
systemctl enable --now docker

# 1. 编辑 Docker 服务文件
vim /usr/lib/systemd/system/docker.service

# 2. 找到 ExecStart 这一行，修改为以下内容（加入 tcp 2375 端口）
# 修改后：
ExecStart=/usr/bin/dockerd -H tcp://0.0.0.0:2375 -H unix:///var/run/docker.sock

# 3. 重新加载配置并重启 Docker
systemctl daemon-reload 
systemctl restart docker
```

### 在项目中编写 Dockerfile 与 Maven 插件
回到 IDEA 的 `micro-k8s-demo` 项目中：

**① 编写 Dockerfile**  
在 `item-service` 和 `order-service` 的根目录下（与 `pom.xml` 同级），分别创建 `Dockerfile`：

`item-service/Dockerfile`：

```dockerfile
FROM eclipse-temurin:21-jdk-jammy
COPY target/item-service-1.0.0.jar /app.jar
EXPOSE 8081
ENTRYPOINT ["java", "-jar", "/app.jar"]
```

`order-service/Dockerfile`：

```dockerfile
FROM eclipse-temurin:21-jdk-jammy
COPY target/order-service-1.0.0.jar /app.jar
EXPOSE 8082
ENTRYPOINT ["java", "-jar", "/app.jar"]
```

**② 修改 pom.xml 引入构建插件**  
在 `item-service/pom.xml` 的 `<build>` 标签内加入 `docker-maven-plugin`：

```xml

    &lt;groupId&gt;com.spotify&lt;/groupId&gt;
    &lt;artifactId&gt;docker-maven-plugin&lt;/artifactId&gt;
    &lt;version&gt;1.2.2&lt;/version&gt;
    &lt;executions&gt;
        &lt;execution&gt;
            &lt;id&gt;build-image&lt;/id&gt;
            &lt;!-- Maven 打包后，自动执行 docker build 构建镜像 --&gt;
            package
            &lt;goals&gt;
                &lt;goal&gt;build&lt;/goal&gt;
            &lt;/goals&gt;
        &lt;/execution&gt;
    &lt;/executions&gt;
    &lt;configuration&gt;
        &lt;!-- 指定远程 Docker API 地址（你的 master 节点 IP） --&gt;
        &lt;dockerHost&gt;http://192.168.48.200:2375&lt;/dockerHost&gt;
        &lt;!-- 指定生成的镜像名称和版本 --&gt;
        &lt;imageName&gt;item-service&lt;/imageName&gt;
        &lt;imageTags&gt;
            &lt;imageTag&gt;v1.0&lt;/imageTag&gt;
        &lt;/imageTags&gt;
        &lt;!-- 指定 Dockerfile 的位置为当前项目根目录 --&gt;
        &lt;dockerDirectory&gt;${project.basedir}&lt;/dockerDirectory&gt;
    &lt;/configuration&gt;


```

在 `order-service/pom.xml` 的 `<build>` 标签内加入 `docker-maven-plugin`：

```xml

    &lt;groupId&gt;com.spotify&lt;/groupId&gt;
    &lt;artifactId&gt;docker-maven-plugin&lt;/artifactId&gt;
    &lt;version&gt;1.2.2&lt;/version&gt;
    &lt;executions&gt;
        &lt;execution&gt;
            &lt;id&gt;build-image&lt;/id&gt;
            &lt;!-- Maven 打包后，自动执行 docker build 构建镜像 --&gt;
            package
            &lt;goals&gt;
                &lt;goal&gt;build&lt;/goal&gt;
            &lt;/goals&gt;
        &lt;/execution&gt;
    &lt;/executions&gt;
    &lt;configuration&gt;
        &lt;!-- 指定远程 Docker API 地址（你的 master 节点 IP） --&gt;
        &lt;dockerHost&gt;http://192.168.48.200:2375&lt;/dockerHost&gt;
        &lt;!-- 指定生成的镜像名称和版本 --&gt;
        &lt;imageName&gt;order-service&lt;/imageName&gt;
        &lt;imageTags&gt;
            &lt;imageTag&gt;v1.0&lt;/imageTag&gt;
        &lt;/imageTags&gt;
        &lt;!-- 指定 Dockerfile 的位置为当前项目根目录 --&gt;
        &lt;dockerDirectory&gt;${project.basedir}&lt;/dockerDirectory&gt;
    &lt;/configuration&gt;


```

### 一键打包构建并分发镜像
1. 在 IDEA 右侧 Maven 面板，双击父工程的 `Lifecycle -> clean`。
2. 双击父工程的 `Lifecycle -> package`。  
**现象**：IDEA 控制台会显示 Maven 先编译打包生成 jar，随后自动通过 2375 端口把 jar 包传给 `master` 节点，由服务器上的 Docker 构建出镜像。
3. **在 master 节点导出镜像**：

```bash
docker save -o /root/item.tar item-service:v1.0
docker save -o /root/order.tar order-service:v1.0

# 分发给 node1 和 node2
scp /root/item.tar /root/order.tar root@node1:/root/
scp /root/item.tar /root/order.tar root@node2:/root/
```

4. **在三个节点上将镜像导入 containerd**（必须导入，否则 K8s 认不到）：  
**在 master、node1、node2 三个节点上分别执行：**

```bash
ctr -n k8s.io images import /root/item.tar
ctr -n k8s.io images import /root/order.tar

# 清理 tar 包
rm -f /root/item.tar /root/order.tar

# 验证镜像已存在
crictl images | grep -E "item-service|order-service"
```

## 第三阶段：K8s 部署 YAML（在 master 节点执行）
新建文件 `vi deploy-all.yaml`，全选复制以下内容并应用。  
_(注：由于我们已经通过 _`ctr`_ 将镜像导入到了各个节点本地，YAML 中设置 _`imagePullPolicy: IfNotPresent`_ 即可让 K8s 直接使用本地镜像)_

```yaml
# YAML 分隔符，表示一个资源定义的结束或开始
---
# 指定 K8s API 版本，v1 是核心资源版本
apiVersion: v1
# 声明资源类型为 Namespace（命名空间）
kind: Namespace
# 命名空间的元数据配置
metadata:
  # 命名空间名称为 dev，后续所有资源都放这里
  name: dev
# YAML 分隔符
---
# ================= 1. 商品服务 (Item) =================
# 指定 API 版本，apps/v1 是 Deployment 的专用版本
apiVersion: apps/v1
# 声明资源类型为 Deployment（Pod 控制器）
kind: Deployment
# Deployment 的元数据
metadata:
  # Deployment 名称
  name: item-deployment
  # 指定放在 dev 命名空间
  namespace: dev
# 定义 Deployment 的期望状态
spec:
  # 期望运行 2 个 Pod 副本
  replicas: 2
  # 选择器，决定该 Deployment 管理哪些 Pod
  selector:
    # 使用标签匹配
    matchLabels:
      # 匹配标签键值对 app=item
      app: item
  # Pod 的创建模板
  template:
    # Pod 自身的元数据
    metadata:
      # 给 Pod 打上标签
      labels:
        # 标签键值对 app=item，必须与上面的 selector 匹配
        app: item
    # Pod 内部的期望状态
    spec:
      # 容器列表
      containers:
      # 容器的名称
      - name: item
        # 使用本地构建的镜像 item-service:v1.0
        image: item-service:v1.0
        # 优先使用本地镜像，本地没有才去远程拉取
        imagePullPolicy: IfNotPresent
        # 容器暴露的端口
        ports:
        # 容器内部监听的端口为 8081
        - containerPort: 8081
# YAML 分隔符
---
# 指定 API 版本，v1 是核心资源版本
apiVersion: v1
# 声明资源类型为 Service（服务）
kind: Service
# Service 的元数据
metadata:
  # Service 名称，K8s 内部 DNS 会用这个名称
  name: item-service
  # 放在 dev 命名空间
  namespace: dev
# Service 的期望状态
spec:
  # 标签选择器，匹配后端 Pod
  selector:
    # 匹配带有 app=item 标签的 Pod
    app: item
  # 端口映射规则
  ports:
  # 定义一条端口规则
  - port: 8081
    # Service 在集群内部暴露的端口
    # 转发到容器内部实际监听的端口 8081
    targetPort: 8081
# YAML 分隔符
---
# ================= 2. 订单服务 (Order) =================
# 指定 API 版本
apiVersion: apps/v1
# 声明资源类型为 Deployment
kind: Deployment
# Deployment 的元数据
metadata:
  # Deployment 名称
  name: order-deployment
  # 放在 dev 命名空间
  namespace: dev
# 期望状态说明
spec:
  # 期望运行 2 个 Pod 副本
  replicas: 2
  # 选择器
  selector:
    # 标签匹配规则
    matchLabels:
      # 匹配 app=order 的 Pod
      app: order
  # Pod 创建模板
  template:
    # Pod 的元数据
    metadata:
      # 给 Pod 打标签
      labels:
        # 标签键值对 app=order
        app: order
    # Pod 内部期望状态
    spec:
      # 容器列表
      containers:
      # 容器名称
      - name: order
        # 使用本地构建的镜像 order-service:v1.0
        image: order-service:v1.0
        # 优先使用本地镜像，本地没有才去远程拉取
        imagePullPolicy: IfNotPresent
        # 容器暴露的端口
        ports:
        # 容器内部监听的端口为 8082
        - containerPort: 8082
# YAML 分隔符
---
# 指定 API 版本
apiVersion: v1
# 声明资源类型为 Service
kind: Service
# Service 元数据
metadata:
  # Service 名称
  name: order-service
  # 放在 dev 命名空间
  namespace: dev
# Service 期望状态
spec:
  # 标签选择器
  selector:
    # 匹配带有 app=order 标签的 Pod
    app: order
  # 端口映射规则
  ports:
  # 定义一条端口规则
  - port: 8082
    # Service 在集群内部暴露的端口
    # 转发到容器内部实际监听的端口 8082
    targetPort: 8082
# YAML 分隔符
---
# ================= 3. Ingress 统一网关 =================
# 指定 API 版本，networking.k8s.io/v1 是 Ingress 的专用版本
apiVersion: networking.k8s.io/v1
# 声明资源类型为 Ingress
kind: Ingress
# Ingress 的元数据
metadata:
  # Ingress 名称
  name: micro-ingress
  # 放在 dev 命名空间
  namespace: dev
# Ingress 的期望状态
spec:
  # 指定使用名为 nginx 的 IngressClass（对应已经安装的 ingress-nginx 控制器）
  ingressClassName: nginx
  # 路由规则列表
  rules:
  # 匹配域名 app.jkweilai.com
  - host: "app.jkweilai.com"
    # 该域名下的 HTTP 路由规则
    http:
      # 路径列表
      paths:
      # 路径规则一：匹配 /order 前缀
      - path: /order
        # 路径匹配类型为 Prefix（前缀匹配）
        pathType: Prefix
        # 后端目标配置
        backend:
          # 指向内部的 Service
          service:
            # Service 名称
            name: order-service
            # Service 端口配置
            port:
              # 端口号为 8082
              number: 8082
      # 路径规则二：匹配 /item 前缀
      - path: /item
        # 路径匹配类型为 Prefix（前缀匹配）
        pathType: Prefix
        # 后端目标配置
        backend:
          # 指向内部的 Service
          service:
            # Service 名称
            name: item-service
            # Service 端口配置
            port:
              # 端口号为 8081
              number: 8081
```

**应用配置：**

```bash
kubectl apply -f deploy-all.yaml

# 查看启动情况（等待全部变成 1/1 Running）
kubectl get pods -n dev -o wide
```

## 第四阶段：最终的验证
### 修改本地 Windows hosts
打开 `C:\Windows\System32\drivers\etc\hosts`（用管理员身份运行记事本），在末尾添加：

```latex
192.168.48.200 app.jkweilai.com
```

然后刷新 DNS：

```text
ipconfig /flushdns
```

### 获取 Ingress 的 NodePort 端口
```bash
kubectl get svc -n ingress-nginx
```

找到 `ingress-nginx-controller` 那一行，`PORT(S)` 列形如 `80:30971/TCP`，记下 `30971` 这个端口。

### 浏览器访问
```text
http://app.jkweilai.com:30462/order
http://app.jkweilai.com:30462/item
```

**预期现象**：多次刷新 `http://app.jkweilai.com:30971/order`，页面内容会在两个 Pod 之间轮换：

> 【订单服务】运行在 Pod: order-deployment-xxxxxx。已创建订单，调用商品服务结果: [这是【商品服务】的响应, 运行在 Pod: item-deployment-yyyyyy]
>

**这证明：**

1. 订单服务成功通过 K8s 内部 DNS（`item-service.dev.svc.cluster.local`）找到商品服务；
2. Ingress 成功把外部流量分发给两个微服务；
3. 两个服务的 2 副本负载均衡都生效（Pod 名字在变化）。

到这里，**微服务 + K8s 全链路打通**。



# Jenkins 持续集成与自动化发版实战
大家算一笔账：假设你们团队只有 **5 个人**，每人每天只提交 **1 次**代码，那每天就要发版 **5 次**。  
这就意味着，你们每天都要纯手工重复这 5 个步骤：打包、导出、传输、导入、重启。如果是 **20 人**的团队，一天就是 **20 次**。**浪费时间不说，只要手抖敲错一个字母，线上服务就可能直接崩溃。**  
所以，我们需要把这些繁琐的步骤写进代码里，交给 **Jenkins** 这个机器人去自动执行。只要我们一提交代码，剩下的全交给它，这就是 CI/CD 的意义。

接下来引入 **Jenkins**，把之前所有零散的手工步骤串成一条自动化流水线。我们将从零开始，把代码托管到 Gitee，在 CentOS 上直接安装 Jenkins，并最终实现：**只要代码一推送，Jenkins 自动完成打包、构建镜像、分发镜像并部署到 K8s**。

## Jenkins 与 CI/CD 是什么
**Jenkins 是什么：**[**https://www.jenkins.io/**](https://www.jenkins.io/)  
Jenkins 是一款开源的、可扩展的 **持续集成与持续交付（CI/CD）软件**。它的核心作用是充当一个“自动化管家”。你告诉它“当代码发生变化时，帮我依次执行编译、打包、构建镜像、部署”等一系列命令，它就会在后台一丝不苟地替你完成。



![](/images/601a9188173066be.svg)



**CI/CD 是什么**

+ **CI（Continuous Integration，持续集成）**：开发人员频繁地把代码推送到远程仓库。每次推送，系统都会自动触发编译和测试。目的是尽早发现代码冲突和 Bug，避免在开发后期引发大问题。
+ **CD（Continuous Delivery/Deployment，持续交付/部署）**：在 CI 的基础上，把测试通过的代码自动发布到测试环境或生产环境。在我们的实战中，只要代码一提交，就会全自动部署到 K8s 集群，全程无需人工干预。

## 为什么选择原生安装 Jenkins？
在我们这套基于 K8s 集群（底层是 containerd）的架构中，自动化发版需要做这些事：打包 Java、执行 Docker 命令构建镜像、执行 ctr 命令导入镜像、执行 scp 和 ssh 分发镜像、执行 kubectl 部署。

**如果 Jenkins 装在 Docker 里**：容器内是一个独立的微型系统，它默认没有 `docker`、`kubectl`、`ctr`、`ssh` 这些工具。你需要把宿主机的各种工具、目录、密钥疯狂地挂载（`-v`）进容器，稍有不慎就会报“找不到文件”或“权限拒绝”。

**如果 Jenkins 直接原生安装在 CentOS（master 节点）上**：Jenkins 直接使用宿主机的 Shell 环境。宿主机的 `docker`、`kubectl`、`ctr`、`ssh` 直接可用，**零挂载、零配置、不踩坑**。

## 环境准备：在 master 节点安装 JDK 21、Maven 和 Git
**为什么在 master 上安装 JDK？** 因为 Jenkins 本身需要 JVM 才能运行，同时 Maven 打包 SpringBoot 项目时也需要调用这个 JDK 21 来完成代码编译。

**为什么在 master 上安装 Maven？**因为 Jenkins 需要调用 Maven 来执行 mvn package 命令，把 SpringBoot 项目的源代码编译并打包成最终的 jar 包。

**为什么在 master 上安装 Git？**因为 Jenkins 在执行流水线时，需要亲自从 Gitee 拉取最新代码，底层必须依赖服务器上的 Git 软件。

### 安装 JDK 21 (Temurin)
```bash
# 创建系统级 Java 目录
mkdir -p /usr/lib/jvm

# 进入临时目录下载 JDK 21（Temurin 版本，适配 SpringBoot 3）
cd /tmp
wget https://github.com/adoptium/temurin21-binaries/releases/download/jdk-21.0.5%2B11/OpenJDK21U-jdk_x64_linux_hotspot_21.0.5_11.tar.gz

# 解压
tar -xzf OpenJDK21U-jdk_x64_linux_hotspot_21.0.5_11.tar.gz -C /usr/lib/jvm/

# 重命名目录，方便后续配置
mv /usr/lib/jvm/jdk-21.0.5+11 /usr/lib/jvm/temurin-21

# 配置环境变量
cat <<'EOF' > /etc/profile.d/jdk.sh
export JAVA_HOME=/usr/lib/jvm/temurin-21
export PATH=$JAVA_HOME/bin:$PATH
EOF

# 立即生效
source /etc/profile

# 验证（输出 openjdk version "21.0.5"）
java -version
```

### 安装 Maven (最新稳定版 3.9.16)
```bash
# 1. 下载 Maven 3.9.16
cd /tmp
wget https://dlcdn.apache.org/maven/maven-3/3.9.16/binaries/apache-maven-3.9.16-bin.tar.gz

# 2. 解压到 /usr/local
tar -xzf apache-maven-3.9.16-bin.tar.gz -C /usr/local/

# 3. 重命名目录，方便后续配置（讲义里用的是 /usr/local/maven）
mv /usr/local/apache-maven-3.9.16 /usr/local/maven

# 4. 配置环境变量（和之前一样）
cat <<'EOF' > /etc/profile.d/maven.sh
export MAVEN_HOME=/usr/local/maven
export PATH=$MAVEN_HOME/bin:$PATH
EOF

# 5. 生效并验证
source /etc/profile
mvn -v
```

### 配置 Maven 阿里云镜像加速
```bash
# 直接覆盖 Maven 的 settings.xml，配置阿里云镜像加速依赖下载
cat <<'EOF' > /usr/local/maven/conf/settings.xml
&lt;?xml version="1.0" encoding="UTF-8"?&gt;
&lt;settings xmlns="http://maven.apache.org/SETTINGS/1.2.0"
          xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
          xsi:schemaLocation="http://maven.apache.org/SETTINGS/1.2.0 https://maven.apache.org/xsd/settings-1.2.0.xsd">
  &lt;mirrors&gt;
    &lt;mirror&gt;
      &lt;id&gt;aliyunmaven&lt;/id&gt;
      &lt;mirrorOf&gt;*&lt;/mirrorOf&gt;
      &lt;name&gt;阿里云公共仓库&lt;/name&gt;
      &lt;url&gt;https://maven.aliyun.com/repository/public&lt;/url&gt;
    &lt;/mirror&gt;
  &lt;/mirrors&gt;
&lt;/settings&gt;
EOF
```

### 安装 Git
**在 master 节点上安装 Git：**

```shell
dnf install -y git
```

## 安装与初始化 Jenkins
### 使用 yum 源安装 Jenkins
```bash
# 添加 Jenkins 官方 yum 仓库
wget -O /etc/yum.repos.d/jenkins.repo https://pkg.jenkins.io/redhat-stable/jenkins.repo

# 导入 GPG 密钥
rpm --import https://pkg.jenkins.io/rpm-stable/jenkins.io-2026.key

# 安装 Jenkins
dnf install -y jenkins

# 启动并设置开机自启
systemctl enable --now jenkins
```

### 解决 Jenkins 默认找不到 JDK 的问题，并赋予 Root 权限
由于 Jenkins 默认使用 `jenkins` 用户运行，可能找不到我们刚才配置的 Java。需要显式指定路径，并顺便给 root 权限（方便后续直接执行 docker、ssh、kubectl、ctr 等需要高权限的命令）。

```bash
# 覆盖 Jenkins 服务配置
mkdir -p /etc/systemd/system/jenkins.service.d/
cat <<'EOF' > /etc/systemd/system/jenkins.service.d/override.conf
[Service]
User=root
Environment="JAVA_HOME=/usr/lib/jvm/temurin-21"
EOF

# 重新加载并重启
systemctl daemon-reload
systemctl restart jenkins

# 检查状态（出现 active (running) 说明启动成功）
systemctl status jenkins
```

### 解锁 Jenkins 并安装推荐插件
```bash
# 获取初始管理员密码
cat /var/lib/jenkins/secrets/initialAdminPassword
```

1. 浏览器访问 `http://192.168.48.200:8080`。
2. 粘贴上面获取的密码。
3. 选择“**安装推荐的插件**”（耐心等待插件下载安装完成，如果部分失败，不影响后续操作）。
4. 设置管理员账号密码，完成初始化。

### 安装 Gitee 插件
在 Jenkins 首页点击 **Manage Jenkins（右上角齿轮）** -> **Plugins** -> **Available plugins**，搜索 **Gitee**，勾选并点击安装。安装完成后重启 Jenkins：`systemctl restart jenkins`

## 配置 Jenkins 全局工具与凭据
### 配置全局工具（告诉 Jenkins 工具在哪）
进入 **Manage Jenkins** -> **Tools（全局工具配置）**：

1. **JDK 配置**：
    - 点击 Add JDK
    - **Name** 填 `JDK21`
    - 取消勾选 “Install automatically”
    - **JAVA_HOME** 填 `/usr/lib/jvm/temurin-21`
2. **Maven 配置**：
    - 点击 Add Maven
    - **Name** 填 `Maven`
    - 取消勾选 “Install automatically”
    - **MAVEN_HOME** 填 `/usr/local/maven`
3. **Git 配置**：
    - 找到 **Git installations** 区域
    - **Name** 保持默认的 `Default`（或者填 `Git`）
    - **Path to Git executable** 填 `git`（或者填绝对路径 `/usr/bin/git`）
    - 取消勾选 “Install automatically”（不要让它自动下载）
4. 点击页面底部的 Save 保存。

### 配置 Gitee 凭据（让 Jenkins 能拉取私有代码）
进入 **Manage Jenkins** -> **Credentials** -> **System** -> **Global credentials** -> **Add Credentials**：

+ **Kind**：Username with password
+ **Username**：你的 Gitee 账号
+ **Password**：你的 Gitee 密码
+ **ID**：`gitee-credentials` （必须严格填写这个 ID：在编写自动化流水线（Jenkinsfile）时，有一段专门用来拉取代码的指令使用了它）
+ 点击 Create。

## 在 Gitee 创建仓库并推送项目
### Gitee 网页端创建空仓库
1. 登录 [Gitee](https://gitee.com/)，点击右上角的 `+` 号，选择“**新建仓库**”。
2. 填写仓库信息：
    - **仓库名称**：`micro-k8s-demo`
    - **仓库介绍**：留空
    - **是否开源**：选择“**私有**”
    - **初始化仓库**：**千万不要勾选任何选项**（不要勾选 README、.gitignore、开源许可证等，保持完全空白）。
3. 点击底部“**创建**”按钮。
4. 页面跳转后，复制仓库的 **HTTPS 地址**（形如 `[https://gitee.com/du-jubin/micro-k8s-demo.git](https://gitee.com/du-jubin/micro-k8s-demo.git)`），后面推送代码要用。

### 在 master 节点配置 SSH 免密（供 Jenkins 使用）
因为后续 Jenkins 流水线需要免密登录 node1 和 node2 来分发镜像，所以我们需要在 master 节点提前配好免密。  
在 master 终端执行：

```bash
# 生成密钥（一路回车）
ssh-keygen -t rsa -b 2048 -N "" -f /root/.ssh/id_rsa

# 分发公钥（期间需要输入 node1 和 node2 的 root 密码）
ssh-copy-id root@node1
ssh-copy-id root@node2

# 测试免密登录（不需要密码直接返回主机名即成功）
ssh root@node1 "hostname"
ssh root@node2 "hostname"
```

### 在 IDEA 中编写 Jenkinsfile
在 `micro-k8s-demo` 的**项目根目录**下，新建一个名为 `Jenkinsfile`（无后缀）的文件。将以下完整内容粘贴进去，**仅需修改 **`GIT_URL`** 为你的仓库地址**，另外，新建文件后建议 IDEA 中安装插件：

![](/images/243130e3d7f804da.png)

```groovy
pipeline {
    agent any

    tools {
        jdk 'JDK21'
        maven 'Maven'
    }

    environment {
        // 构建版本号跟随 Jenkins 的构建次数，保证每次发版版本唯一
        IMAGE_VERSION = "v1.0.${BUILD_NUMBER}"
        // 【注意】请将这里替换为你自己真实的 Gitee 仓库地址
        GIT_URL = "https://gitee.com/du-jubin/micro-k8s-demo.git"
    }

    stages {
        stage('拉取代码') {
            steps {
                // 使用 gitee-credentials 凭据拉取最新代码
                git credentialsId: 'gitee-credentials', url: "${GIT_URL}", branch: 'master'
            }
        }

        stage('编译打包') {
            steps {
                // 执行 Maven 编译打包，跳过测试
                sh 'mvn clean package -DskipTests'
            }
        }

        stage('构建 Docker 镜像') {
            steps {
                // 利用宿主机 Docker 构建两个微服务的镜像
                sh """
                    docker build -t item-service:${IMAGE_VERSION} -f item-service/Dockerfile item-service/
                    docker build -t order-service:${IMAGE_VERSION} -f order-service/Dockerfile order-service/
                """
            }
        }

        stage('分发镜像并导入 Containerd') {
            steps {
                sh """
                    # 1. 从 Docker 导出镜像为 tar 包
                    docker save -o /tmp/item.tar item-service:${IMAGE_VERSION}
                    docker save -o /tmp/order.tar order-service:${IMAGE_VERSION}
                    
                    # 2. 在 master 节点的 containerd 中导入
                    ctr -n k8s.io images import /tmp/item.tar
                    ctr -n k8s.io images import /tmp/order.tar
                    
                    # 3. 将 tar 包分发给 node1 和 node2
                    scp /tmp/item.tar root@node1:/tmp/
                    scp /tmp/order.tar root@node1:/tmp/
                    scp /tmp/item.tar root@node2:/tmp/
                    scp /tmp/order.tar root@node2:/tmp/
                    
                    # 4. 远程在 node1 和 node2 导入 containerd 并清理
                    ssh root@node1 'ctr -n k8s.io images import /tmp/item.tar && ctr -n k8s.io images import /tmp/order.tar && rm -f /tmp/item.tar /tmp/order.tar'
                    ssh root@node2 'ctr -n k8s.io images import /tmp/item.tar && ctr -n k8s.io images import /tmp/order.tar && rm -f /tmp/item.tar /tmp/order.tar'
                    
                    # 5. 清理 master 本地临时包
                    rm -f /tmp/item.tar /tmp/order.tar
                """
            }
        }

        stage('更新 K8s 部署') {
            steps {
                // 动态替换 deploy-all.yaml 中的镜像版本号，然后应用
                sh """
                    sed -i 's|item-service:.*|item-service:${IMAGE_VERSION}|g' deploy-all.yaml
                    sed -i 's|order-service:.*|order-service:${IMAGE_VERSION}|g' deploy-all.yaml
                    kubectl apply -f deploy-all.yaml
                """
            }
        }
    }

    post {
        success { echo '√ 发版成功，微服务已更新至新版本！' }
        failure { echo '× 发版失败，请查看控制台错误日志。' }
    }
}
```

### 将代码推送到 Gitee
**确保 **`**Jenkinsfile**`** 和之前写好的 **`**deploy-all.yaml**`** 都在项目根目录。**

**为什么 **`**deploy-all.yaml**`**也要放到项目根路径下？**

因为Jenkins流水线在执行最后一步部署时，运行 `kubectl apply -f deploy-all.yaml` 命令是在项目根目录下寻找该文件的，放这里是为了让流水线能直接抓取并应用配置。



打开 IDEA 底部的终端（Terminal），依次执行：

```bash
# 1. 初始化本地仓库
git init

# 2. 将所有文件添加到暂存区
git add .

# 3. 提交
git commit -m "feat: add Jenkinsfile and deploy yaml"

# 4. 关联远程仓库（替换为你在 6.1 复制的 HTTPS 地址）
git remote add origin https://gitee.com/du-jubin/micro-k8s-demo.git

# 5. 推送到 master 分支（如果是第一次推送，会弹窗要求输入 Gitee 的账号密码）
git push -u origin master
```

推送成功后，刷新 Gitee 网页，你可以看到项目代码、`Jenkinsfile` 和 `deploy-all.yaml` 都已经在仓库里了。

## 在 Jenkins 中创建流水线任务并验证
### 创建任务并指定 Jenkinsfile
1. Jenkins 首页 -> **New Item**。
2. 输入名称 `micro-k8s-deploy` -> 选择 **Pipeline** -> 点击 OK。
3. 在配置页面的 **Pipeline** 部分：
    - **Definition** 选择 **Pipeline script from SCM**
    - **SCM** 选择 **Git**
    - **Repository URL** 填写你的 Gitee 仓库地址
    - **Credentials** 选择刚才创建的 `gitee-credentials`
    - **Branch Specifier** 填写 `*/master`
    - **Script Path** 保持默认的 `Jenkinsfile`
4. 点击 **Save**。

### 手动触发一次构建验证
点击左侧的 **Build Now**，下方会出现一个构建进度条。点击进度条查看 **Console Output**。  
如果一路绿灯，看到 `发版成功`，说明你已经成功跑通了整条流水线！

## 配置 Gitee Webhook 实现全自动发版
现在我们需要实现：**只要你一提交代码，Jenkins 就自动开始跑流水线。**

### 开启 Jenkins 的触发开关
1. 进入任务 `micro-k8s-deploy` 的配置页面。
2. 找到 **Build Triggers**，勾选 **Build when a change is pushed to Gitee. Gitee webhook URL**。
3. 复制下方生成的 URL（形如 [http://192.168.48.200:8080/gitee-project/micro-k8s-deploy](http://192.168.48.200:8080/gitee-project/micro-k8s-deploy)）。
4. 先给 centos 中的`192.168.48.200:8080`做端口转发。
5. 再给 windows 电脑开通内网穿透，穿透后的地址类似于：[https://s3.v100.vip:6324/gitee-project/micro-k8s-deploy](https://s3.v100.vip:6324/gitee-project/micro-k8s-deploy)
6. 但最终这个地址你需要加上 Jenkins 的用户名和密码：[https://admin:123456@s3.v100.vip:6324/gitee-project/micro-k8s-deploy](https://admin:123456@s3.v100.vip:6324/gitee-project/micro-k8s-deploy)

### 在 Gitee 配置 WebHook
1. 登录 Gitee 仓库 -> 点击 **管理** -> 左侧 **WebHooks** -> **添加 WebHook**。
2. **URL** 粘贴刚才复制的链接。
3. **密码** 留空。
4. 勾选 **Push** 事件。
5. 点击 **添加**。

### 最终测试
在 IDEA 中随便修改一行代码（比如商品服务或订单服务，改改返回的文字），然后执行：

```bash
git add .
git commit -m "test: auto deploy"
git push
```

此时，**不需要你去 Jenkins 点任何按钮**。去 Jenkins 页面，你会看到 `micro-k8s-deploy` 正在自动运行，并且很快会看到 K8s 集群中的 Pod 被自动重启（滚动更新）。你只需刷新浏览器，就能看到最新代码生效的结果。



**至此，从代码推送到生产部署的完整 CI/CD 自动化闭环已彻底打通。** 这就是企业级真实开发的开发、运维全流程。
