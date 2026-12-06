---
title: "Elasticsearch8"
---

# 初识 ES
## 什么是 Elasticsearch
**Elasticsearch 是 Elastic 公司开发一个搜索引擎软件/工具。**

**Elasticsearch 是一个开源的分布式搜索和分析引擎，主要用于存储、检索和分析大规模数据。**

**Elasticsearch是近实时的搜索与分析引擎，核心功能是能够快速、灵活地在大规模数据中定位和洞察信息。**

****

你可以把它理解为一个为数据打造的“超级搜索引擎”，它不仅像百度、谷歌一样能进行全文检索，还能胜任复杂的统计分析（如实时计算网站的访问量趋势、热门商品等），并且天生支持分布式部署，可以处理海量数据。

![](/images/19e9da9378f5ea86.png)



**为了帮助大家理解 Elasticsearch，我举个例子：**

**你可以把 Elasticsearch 想象成一个“超级图书管理员”。**

你的数据（比如网站文章、商品信息、系统日志）就是一堆**杂乱无章的书和文件**，堆在巨大的仓库里。

当你用传统方式（比如直接翻数据库）去这个仓库找一句“春天花会开”时，速度会很慢。

而这位 **Elasticsearch “图书管理员”** 厉害在：

1. **他会立刻为所有书建立一套“超强索引卡片”**。他不仅记下书名（比如《文章1》），还会把**每本书里的每一句话、每一个词**都记在卡片上，并注明位置。这样，当你问他“哪些书里有‘春天’和‘花’？”，他能**秒答**，并给你一个精准的书单。
2. **他还能一心多用**。如果仓库太大，他一个人忙不过来，他可以**复制出好几个自己（分布式）**，分工合作，一起处理你的问题，速度更快。
3. **他能理解你的模糊需求**。即使你问“有关跑步锻炼的内容”，他也能把含有“慢跑”、“马拉松”、“健身”的相关书籍找出来给你（相关性排序）。

所以，**Elasticsearch 的本质，就是帮你把杂乱的数据瞬间整理好，并让你能用各种方式（搜索、筛选、统计）闪电般地找到你想要的信息。**

## Elastic Stack 是什么
**Elastic Stack（曾用名 ****ELK**** Stack）是一套由 Elastic 公司开发的开源软件集合，专为**实时搜索、分析和可视化**任何类型的数据而设计**。

你可以把它理解为一套功能强大的“**数据流水线工厂**”：

以前叫做 ELK，ELK 是**Elasticsearch+Logstash+Kibana，后来引入了轻量级的Beats，因此这个组合被打破了。不再叫 ELK 了。现在叫做 Elastic Stack。**

| **组件** | **角色** | **核心工作** | **类比** |
| --- | --- | --- | --- |
| **Beats** | **采集工** | 轻量级数据采集器，直接安装在源头主机上采集数据 | 在流水线源头收集原材料。 |
| **Logstash** | **加工车间** | 重量级的数据采集、转换和传输的服务器端管道工具。（侧重数据转换和传输，通常接收 Beats 等来源的数据再处理后输出） | 对原材料进行清洗、加工和分类。 |
| **Elasticsearch** | **中央仓库与智能引擎** | 分布式搜索引擎和分析数据库。**存储**所有数据，并提供**极速搜索**和**复杂分析**能力。 | 存储所有成品，并配备一个能瞬间找到任何物品的智能机器人。 |
| **Kibana** | **可视化控制室** | 为 Elasticsearch 中的数据提供图形界面。用于**搜索数据、创建图表、构建交互式仪表盘**。 | 在控制室大屏上，用图表实时监控整个工厂的运行状态。 |


**下图描述了 Elastic Stack 技术栈之间的关系：**

![](/images/da008a614e16b75e.png)

## ES 发展史
**ES 起源于 Shay Banon 为妻子做食谱应用时创建的 Compass，2010 年基于 Lucene 正式诞生，后与 Logstash、Kibana、Beats 组成 Elastic Stack，逐步发展为集搜索、分析、可观测性和 AI 于一体的平台。**

+ **2004年**：Shay Banon 为妻子开发食谱应用，过程中创建了搜索项目 **Compass**，这是 ES 的前身。
+ **2009年**：他决定重写 Compass，开始开发 Elasticsearch，底层基于 **Apache Lucene** 构建。
+ **2010年**：首个公开版本 0.4.0 发布，定位为分布式搜索与分析引擎。
+ **2012年**：Elastic 公司成立，开始商业化。
+ **2013年**：与 Logstash、Kibana 组成 **ELK Stack**。
+ **2016年**：加入 Beats，统一版本号为 5.0，正式更名 **Elastic Stack**。
+ **2018年**：Elastic 在纽交所上市。
+ **2022年**：8.0 版本原生支持向量搜索和 NLP。
+ **2024年**：新增 AGPL 许可选项，回归开源；推出 LogsDB。
+ **2026年**：9.5 版本引入列式模式、多模态语义搜索等。

## RESTful 与 JSON
Elasticsearch完全采用RESTful风格的HTTP API进行所有操作，并使用JSON格式进行请求发送和响应返回。

最大的好处是**极度通用和简单**：任何能发HTTP请求的编程语言或工具（如浏览器、curl、Postman）都能轻松操作它，开发者一看就懂，一用就会，学习成本极低。

## ES 中的一条记录-文档
**Elasticsearch 中的一个文档（Document）就相当于 MySQL 表中的一条记录（Row）**。



**MySQL 与 Elasticsearch 的对比：**

| **概念** | **MySQL（关系型数据库）** | **Elasticsearch（有点像 NoSQL 数据库）** |
| --- | --- | --- |
| **数据存储单元** | 行（Row） | **文档（Document）** |
| **数据格式** | 平坦的，符合表结构 | **JSON对象**，结构灵活 |
| **集合** | 表（Table） | 索引库（Index）：存储众多 JSON 文档的集合 |
| **字段** | 列（Column） | 字段（Field）：JSON 中的一个字段 |
| **查询语言** | SQL | RESTful API + JSON DSL（ES 中的查询语句） |
| **主要目的** | 事务性，强一致性，结构化存储 | **快速全文搜索、分析和实时聚合** |




**关键的“同中之异”：**

虽然都是数据的“一条”，但Elasticsearch的文档有两大特色：

1. **它是灵活的JSON**：不像MySQL表的行必须严格符合预先定义的列，一个索引里的不同文档可以有不同的字段。例如，一个**“商品”索引库**里，有的文档有`折扣`字段，有的可以没有。
2. **它是为搜索而生的**：文档存入后，会**被倒排索引**化，这让它能进行毫秒级的全文检索和复杂分析，这是与MySQL存储“一条记录”最本质的区别。

## ES 中的两个重要类型-text/keyword
在Elasticsearch中，`**text**`** 和 **`**keyword**`** 是两种最重要、最核心的字符串字段类型**。

`**text**`**和 **`**keyword**`**类型的字段都可以创建倒排索引，**`**text**`**会分词，**`**keyword**`**不会分词。**



假设我们有一个**商品表/索引**，其对应关系如下：

| **MySQL 数据库** | **Elasticsearch 索引库** |
| --- | --- |
| **数据库名**：`shop_db` | （没有直接的“数据库”概念，可直接用索引名区分） |
| **表名**：`products` | **索引库的名字**：`products` |
| **表结构**：   • `id` INT   • `name` VARCHAR   • `price` DECIMAL   • `tags` VARCHAR | **映射 (Mapping)**：   • `id`: `integer`   • `name`: `text` 和 `keyword`   • `price`: `float`   • `tags`: `keyword` |
| **一条记录**：   `(1, '手机', 2999.00, '新品, 电子')` | **一个文档 (JSON)**：   `{`   `  "id": 1,`   `  "name": "手机",`   `  "price": 2999.00,`   `  "tags": ["新品", "电子"]`   `}` |




**索引、文档、映射分别是什么？**

+ **索引（Index）**：ES 中存储同类文档的逻辑容器，类似关系型数据库里的“表”。
+ **文档（Document）**：ES 中存储的一条条 JSON 数据，是索引里的基本数据单位，类似“一行记录”。
+ **映射（Mapping）**：定义索引中每个字段的数据类型和如何被索引/存储的规则，类似“表结构定义”。



数据库中的字段有数据类型，那么在 Elasticsearch 中的 JSON 文档的字段也有数据类型，其中 text 和 keyword 都代表字符串类型，但它们的区别如下：

+ `text`** 类型：用于“全文检索”**。字段内容会被分词。（当一个字段是需要参与全文检索的，那么这个字段数据类型要定义为 text 类型。）
+ `keyword`** 类型：用于“精确匹配”。**字段内容会被视为一个不可分割的整体。

****

**对比一下：**

| **特性** | `**text**`** 类型** | `**keyword**`** 类型** |
| --- | --- | --- |
| **核心用途** | **全文检索 (Full-text Search)** | **精确值匹配、排序、聚合** |
| **是否分词** | **是**。会将句子拆分成独立的单词（词元）。 | **否**。将整个字符串视为一个完整、不可分割的单位。 |
| **如何存储** | 分词后，会建立**倒排索引**，记录每个词出现在哪些文档中。 | 将原始字符串原样存储，用于构建高效的索引 来进行精确查找。 |
| **典型查询** | `match` 查询（搜索“**智能手机**”可以匹配到“喜欢我的**智能**新**手机**”）。 | `term` 查询（搜索品牌“**Apple**”只会匹配到值完全等于 `Apple` 的文档）。 |
| **是否可排序** | 通常不可以。 | **可以**，且效率高。 |
| **是否可聚合** | 通常不可以。 | **可以**，例如统计每个品牌出现了多少次。 |


****

**一个具体的例子**

假设有一个 `products` 索引，文档中有一个 `"name": "Apple iPhone 15 Pro"` 字段。

+ 如果定义为 `text` 类型，它会被分词为：`[apple, iphone, 15, pro]`。这时：
    - 搜索 `iphone` 或 `apple` 都能匹配到这个文档。
    - 但无法根据 `"Apple iPhone 15 Pro"` 这个完整的字符串进行精确排序或聚合。
+ 如果定义为 `keyword` 类型，它会作为一个整体 `"Apple iPhone 15 Pro"` 被存储。这时：
    - 只有完全搜索 `"Apple iPhone 15 Pro"` 才能匹配到这个文档。
    - 可以轻松地按全名进行精确排序或聚合（例如统计不同型号的数量）。

## ES 和 MySQL 组合使用是主流架构
**ES 和 MySQL 组合使用是主流架构**，通常 MySQL 作为“主数据库”负责事务和存储，ES 作为“搜索/分析引擎”负责高性能查询



**MySQL 和 ES 的职责边界很清晰：**

+ **MySQL 负责“存”**：作为**可信数据源**，所有业务数据（用户、订单、商品）都先写入 MySQL，利用其 ACID 事务保证数据的安全和一致性。
+ **ES 负责“搜”**：作为**检索加速层**，数据从 MySQL 同步到 ES 后，利用倒排索引提供 MySQL 不擅长的能力，比如**全文检索、多条件模糊匹配、实时聚合分析**，显著缓解 MySQL 的复杂查询压力。



**数据怎么从 MySQL 到 ES？**

核心是数据同步。生产环境主流方案是 **Canal 监听 MySQL 的 Binlog**（二进制日志），解析变更后通过消息队列异步推送到 ES，实现**实时、低侵入**的同步。其他方案还包括 Logstash 定时拉取（适合离线场景）或应用层双写（简单但耦合重）

**Canal 是阿里开源的 MySQL Binlog 增量订阅消费组件**



![](/images/54c40d973877e552.png)



## 正排索引与倒排索引
### 正排索引
假设我们有两个文档，它们最自然的存在形式其实就是 **“正排索引”** ：

| **文档ID (主键)** | **文档内容** |
| --- | --- |
| **1** | 我爱北京天安门 |
| **2** | 天安门上太阳升 |


**这就是正排索引**。它的逻辑是：**给定一个ID，我可以立即找到整条记录的内容**。

+ **操作**：`ID(1) -> 内容(“我爱北京天安门”)`
+ **优点**：通过ID查找**极快**（类似数组下标访问）。

****

**痛点：**如果想**搜索内容里包含“天安门”的文档**，只能做全表扫描——逐行检查文档1和文档2的内容是否包含“天安门”。这在海量数据下是不可行的。

**正排索引的本质：通过 id 找内容。**

### 倒排索引
假设有两个文档：

+ **文档1**：`{ "id": 1, "content": "我爱北京天安门" }`
+ **文档2**：`{ "id": 2, "content": "天安门上太阳升" }`

Elasticsearch 会先对内容**分词**（中文需要分词器），然后构建“倒排索引”：

```text
词条		文档ID
(term)
--------------
我    ->  [1]
爱    ->  [1]
北京  ->  [1]
天安门 -> [1, 2]  # 注意！这个词出现在两个文档中
上    ->  [2]
太阳  ->  [2]
升    ->  [2]
```

**当搜索“天安门”时**：Elasticsearch 不再扫描文档，而是**直接去倒排索引里查“天安门”**，瞬间得到结果 `[1, 2]`（文档1和文档2），并可以计算相关性后返回。这就是它“毫秒级搜索”的秘密。

**倒排索引的本质：在 ES 中通过****词条****找文档 ID。**

### 存储与查询的基本原理
**倒排索引与正排索引配合完成搜索的两次查询原理：**

![](/images/f58555daf1fa72d3.png)

**原理描述：**

1. **假设 ES 中索引库当中的某个文档的 name 字段类型是 text，并且 **`**index: true**`
2. **这样 name 字段中的内容就会分词，并且 name 字段会自动创建倒排索引**
3. **假设搜索时通过 name 字段进行搜索，用户输入的搜索词也会先进行分词，然后走 name 字段的倒排索引**
4. **这样就快速通过词条找到对应的文档 ID 了（这个过程就是倒排索引起作用）**
5. **找到文档 ID 之后，再回到 ES 的索引库，通过 ID 找到对应的整个文档（这个过程就是正排索引起作用）**

# 环境准备
## ES 的下载安装与启动
### ES 下载
**中文官网地址：**[https://www.elastic.co/cn/](https://www.elastic.co/cn/)

**中文官网下载页面：**[https://www.elastic.co/cn/downloads](https://www.elastic.co/cn/downloads)

![](/images/efbbfb0c7a212c58.png)

![](/images/271b70dde5008b7b.png)

![](/images/3fe3315dc170e12e.png)

![](/images/0455b990449cbaaf.png)

![](/images/50735ec5501338d3.png)

### ES 安装
解压就是安装，解压到一个没有中文的路径中：

![](/images/a704521cd190909d.png)

![](/images/e999cea2f9749b8a.png)



| **目录/文件** | **一句话核心功能简介** |
| --- | --- |
| `**bin/**` | 存放**可执行文件**，包括启动脚本（`elasticsearch`）、插件管理工具（`elasticsearch-plugin`）等。 |
| `**config/**` | 存放**配置文件**，最重要的 `elasticsearch.yml`（主配置）和 `jvm.options`（JVM参数）就在此。 |
| `**jdk/**` | 这是 **7.x版本的一个特点**：内嵌了OpenJDK，用于保证环境一致性，让你无需单独安装Java。 |
| `**lib/**` | 存放Elasticsearch运行所需的**所有Java类库（JAR文件）**。 |
| `**logs/**` | 存放**运行时日志文件**（如 `elasticsearch.log`），是排查问题的首要查看地点。 |
| `**modules/**` | 存放Elasticsearch的**核心功能模块**（如网络、索引、搜索模块），不允许用户修改。 |
| `**plugins/**` | 存放**用户安装的插件**（如IK分词器），每个插件都会有一个独立的子目录。 |


### 建议的 JVM 堆内存
Elasticsearch 是 Java 语言实现的，运行时会比较占用 JVM 的堆内存。**JVM 堆内存**：通过 `-Xms`【初始堆内存】 和 `-Xmx`【最大堆内存】设置，官方建议不超过物理内存的 50%，我们把 `-Xmx` 设成 **1g 或 2g** 就完全够用了。【如果不设置，它默认会占很高的内存】



**在 **`**elasticsearch-8.19.21\config\jvm.options**`** 文件里配置为：**

```text
-Xms1g
-Xmx1g
```

### Elasticsearch 支持的 JDK 版本
[https://www.elastic.co/support/matrix#matrix_jvm](https://www.elastic.co/support/matrix#matrix_jvm)

这个页面中明确说明了**哪些 Java 版本（JVM）能与哪个 Elasticsearch 版本搭配使用。**

![](/images/65d3924c95b34243.png)

可以看到 `Elasticsearch8.19.x`版本要求的 JDK 是 21

### 配置环境变量
Elasticsearch 从 **7.0 版本**开始内置 JDK，目录如下：

![](/images/2b81c1c118a274a3.png)

对于 `ES8.x`的版本来说，如果你没有配置 `ES_JAVA_HOME`环境变量，它将会使用自己内置的 JDK。

如果你不想让它使用内置的 JDK，可以自己手动配置 `ES_JAVA_HOME`环境变量，我们这里就不配置了。

### 关闭安全认证
ES 8.x **默认开启安全认证，为了便于快速上手，建议把安全认证先关闭。找到 **`**elasticsearch-8.19.21\config\elasticsearch.yml**`**，在文件末尾添加如下配置：**

```yaml
xpack.security.enabled: false
```

### 启动 ES
**双击 **`**bin**`**目录下的 **`**elasticsearch.bat**`**批处理文件，启动**

**启动之后，你会在控制台上看到两个端口：**`**9300**`**和 **`**9200**`

![](/images/1cbe3996a8b0baa6.png)



**9200端口是用于HTTP通信的REST API主端口，而9300端口是用于节点间内部通信的传输端口。**

+ **9200端口**：是**你（或你的应用程序）与ES“对话”的窗口**，你通过它发送搜索、写入数据的命令。
+ **9300端口**：是**ES集群内部各个节点“说悄悄话”的专用通道**，用于节点发现、数据复制和状态同步，通常不对外开放。



**打开浏览器访问：**[**http://localhost:9200/**](http://localhost:9200/)

![](/images/353c53ed2e6bf5e5.png)

看到以上页面表示启动成功了。

### 关闭 ES
在 dos 命令窗口中直接：`ctrl + c`

## Kibana 的下载安装与启动
### 为什么用 Kibana
用 Kibana 的 **Dev Tools（主要是 Console）**，是因为它提供了一个**带语法提示和自动补全的网页版 Elasticsearch 命令行**，不用装额外客户端、不用写代码，直接敲 DSL 就能查数据、看结果、调 API。当然，你使用 Postman/Apipost 等接口测试工具也是可以的。

### Kibana 的下载
[https://www.elastic.co/cn/downloads/kibana](https://www.elastic.co/cn/downloads/kibana)

![](/images/5d62b74ec2a2453c.png)

![](/images/6910268263c1bf88.png)

![](/images/5c048f5b709a70e8.png)

![](/images/6b94ff70fa4b053f.png)

### Kibana 的安装
解压就是安装，将其解压到没有中文的路径中：

![](/images/cb554b60818ded07.png)

### Kibana 的启动
双击 `kibana-8.19.21\bin\kibana.bat`即可启动。

![](/images/90d29c95002966ca.png)

Kibana 的 `encryptedSavedObjects`、`security`、`reporting` 三个加密密钥没在 `kibana.yml` 里显式配置，Kibana 只能每次启动随机生成临时密钥，**导致**依赖加密的一些功能（告警、Actions、Streams 等）被禁用并报错。

****

**配置加密密钥**（解决启动时的 500 错误）

用 Kibana 自带命令生成：

```shell
bin\kibana-encryption-keys generate
```

然后把输出的三行内容复制到 `config/kibana.yml` 末尾：

```text
xpack.security.encryptionKey: "生成的字符串"
xpack.encryptedSavedObjects.encryptionKey: "生成的字符串"
xpack.reporting.encryptionKey: "生成的字符串"
```

保存后**重启 Kibana**。重启后那些 `missing encryption key` 的 ERROR 就会消失，Streams、告警等功能才能正常使用。





在这个版本中 `Kibana`会自动尝试连接 ES：[http://localhost:9200/](http://localhost:9200/)

`Kibana`的启动端口是 `5601`。打开浏览器可以访问了：[http://localhost:5601/](http://localhost:5601/)

![](/images/3d88b872026163bd.png)

**Add integrations 是“按模板快速接入”，Explore on my own 是“跳过引导自己搭”。这里选择自己搭即可。**

![](/images/c36ad08f4e9d17d5.png)



### Kibana 中 Dev Tools 的使用
![](/images/8f77cdb8fb1a0c77.png)

在 Kibana DevTools 里，**不要带 **`**http://localhost:9200**`，直接写路径就行

## IK 分词器插件的安装
### 什么时候需要分词
当字段需要按词语进行全文检索（而非精确匹配）时，写入和查询两个阶段都需要分词。

**写入阶段：**当字段需要支持按词语全文检索时，在**索引阶段**需要分词。

**查询阶段：**当查询需要按词语匹配已分词的全文检索字段时，需要**对查询词**分词。

### ES 默认的分词器怎么样
ES 默认分词器（Standard Analyzer）对英文处理良好，但**不适合中文**，因为中文会被拆成单个汉字，丧失词语语义。



你想验证某个分词器的分词效果，请发送下面的 POST 请求：

+ 请求路径：`POST /_analyze`
+ 请求体当中需要传送的参数是：
    - `analyzer`：用来指定具体的分词器用哪一个，默认支持的是：standard、english、chinese
    - `text`：用来指定具体要参与分词的内容。

```json
POST /_analyze
{
    "analyzer": "standard",
    "text": "老杜带你学Java编程"
}

POST /_analyze
{
    "analyzer": "english",
    "text": "老杜带你学Java编程"
}

POST /_analyze
{
    "analyzer": "chinese",
    "text": "老杜带你学Java编程"
}
```

`POST /_analyze` 是 Elasticsearch 提供的一个 API 路径，用来测试文本会被分词器如何分词。下面的 JSON 是在请求体当中提交的。

![](/images/098113639837d5e0.png)



**我怎么知道 ES 为我们提供了哪些接口？以及请求时需要提交什么数据呢？可以参考官方 API 文档： **[**https://www.elastic.co/docs/api/**](https://www.elastic.co/docs/api/)

![](/images/f8c0002b8c6c0934.png)

![](/images/6f8e2604161a1d45.png)



如果不想翻文档，有更直接的办法：

![](/images/74d61a5d66e94dc1.png)



### IK 分词器插件的安装
IK 分词器的下载地址：[https://release.infinilabs.com/](https://release.infinilabs.com/)

![](/images/9b68e8f7d2aeffd1.png)

![](/images/bc922f4440f764da.png)



**下载之后找到 ES 的 plugins 目录，将压缩包解压到 plugins 目录中，如下：**

![](/images/696e0f62c6985872.png)

因为 IK 分词器版本没有提供和 `ES8.19.21`版本相同的插件，所以直接重启 ES 时会启动失败。解决办法是：找到 `elasticsearch-analysis-ik-8.19.20\plugin-descriptor.properties`文件，到文件末尾，将 `elasticsearch.version=8.19.20`修改为 `elasticsearch.version=8.19.21`。



**重启 ES 服务。**

### IK 分词器的使用
```json
POST /_analyze
{
    "analyzer": "ik_smart",
    "text": "南京市长江大桥欢迎您"
}
```

![](/images/093520fa33a470bf.png)

**IK 分词器提供了两种不同的粒度，可根据实际情况进行选择：**

+ 粗粒度分词模式：`ik_smart`
+ 细粒度分词模式：`ik_max_word`

### 词条拓展和停用词条
IK 分词器它是怎么知道哪些词应该分到一块，难道它有意识？不是的，底层是通过查字典的方式实现的。但是字典中会包含所有的词吗？肯定不是的。

```json
POST /_analyze
{
    "analyzer": "ik_smart",
    "text": "尊嘟假嘟啊，这波操作直接给我整不会了"
}
```

这个分词效果就比较差了。怎么实现更佳效果，比如 `尊嘟假嘟`分为一个词，`啊`语气词不要参与分词。

要拓展词典，找这个配置文件 `elasticsearch-analysis-ik-8.19.20\config\IKAnalyzer.cfg.xml`，配置文件内容如下：

![](/images/61ef19b6eff530e2.png)

`**ext_dict**`：**扩展词典**：在这里指定自定义词典文件，IK 会把这些词当成完整词，不拆开。比如加“尊嘟假嘟”“yyds”。

`**ext_stopwords**`：**扩展停用词词典**：在这里指定停用词文件，IK 会把这些词直接过滤掉，不出现在分词结果里。比如“的”“了”“啊”。



**具体操作如下：**

**新建词典文件**：在 `config` 目录下新建一个文件，比如 `my.dic`，一行一个词

```text
尊嘟假嘟
整不会了
```

**在配置中引用：**

```xml
&lt;entry key="ext_dict"&gt;my.dic&lt;/entry&gt;
```

**多个词典用分号隔开：**

```xml
&lt;entry key="ext_dict"&gt;my.dic;other.dic&lt;/entry&gt;
```

****

**新建 **`**stopword.dic**`**：**

```text
的
啊
呢
```

```xml
&lt;entry key="ext_stopwords"&gt;stopword.dic&lt;/entry&gt;
```

**然后重启 ES 服务，重新进行分词，看看拓展词典是否生效，拓展停用词词典是否生效。**

# 索引库的增删改查
## 创建索引库
调用以下接口完成索引库的创建（**等同于 MySQL 中建表**）

```json
PUT /products
{
  "mappings": {
    "properties": {

      "id": {
        "type": "long"
      },

      "title": {
        "type": "text",
        "analyzer": "ik_max_word"
      },

      "brand": {
        "type": "keyword"
      },

      "price": {
        "type": "double"
      },

      "stock": {
        "type": "integer"
      },

      "is_on_sale": {
        "type": "boolean"
      },

      "created_at": {
        "type": "date",
        "format": "yyyy-MM-dd HH:mm:ss"
      },

      "remark": {
        "type": "text",
        "index": false // 默认值true，true表示参与分词并创建倒排索引，false表示不进行分词，也不会创建倒排索引。
      },

      "author": {
        "type": "object",
        "properties": {
          "name": { "type": "keyword" },
          "age":  { "type": "integer" }
        }
      }

    }
  }
}
```

这个索引库中可以存储这样的文档：

![](/images/4e3ec0b058fe89b4.png)

## mapping
mapping 在**创建索引**时使用（等同于 MySQL 创建表时），**Mapping 反映的就是“表结构”,**它不仅定义字段类型，还定义字段**怎么被搜索**（分词、是否建索引、能否聚合）。

### 通过 type 定义字段数据类型
**mapping 里的 **`**type**`** 指定这个字段的数据类型，决定它怎么被存储、搜索和聚合。常见的简单类型包括：**

+ **字符串：**text、keyword
+ **数值：**long、integer、short、byte、double、float
+ **布尔：**boolean
+ **日期：**date
+ **对象：**object

**无数组类型。**

### 通过 index 定义是否创建倒排索引
mapping 里的 index 用来定义是否为当前字段创建倒排索引，默认为 true。

### 通过 analyzer 指定使用哪种分词器
mapping 中的 analyzer 用来指定使用哪种分词器。

### 通过 properties 定义该字段有哪些子字段
mapping 中的 properties 用来定义该字段有哪些子字段。

![](/images/a5c07ded7f382988.png)

![](/images/3095cd95219cc288.png)

## 查询索引库
`**GET /products**`** 是查询这个索引库本身的信息，不是查数据。**它返回的是索引的**元信息**，类似 MySQL 里查看表的状态。

```json
GET /products
```

## 删除索引库
`**DELETE /products**`** 是删除整个索引库（连同里面的所有文档一起删掉）。等同于 MySQL 中删除表。**

```json
DELETE /products
```

## 修改索引库
**Elasticsearch 的索引库创建后，只允许“添加新字段”，不允许“修改已有字段”或“删除字段”。因为 ES 的字段类型和分词方式直接决定了倒排索引的构建结构，一旦写入数据，索引就已按旧结构建好，改字段等于让已索引的数据全部失效。修改索引库时，RESTful 接口路径以 **`**_mapping**`**结尾：**

```json
PUT /products/_mapping
{
  "properties": {
    "tags": {
      "type": "keyword"
    }
  }
}
```

# 文档的增删改查
## 新增文档
**语法：**

```json
POST /索引名/_doc/文档ID
{
  字段: 值,
  ...
}
```

**不指定 ID（自动生成）：**

```json
POST /索引名/_doc
{
  字段: 值,
  ...
}
```

**示例：**

```json
POST /products/_doc/1
{
  "id": 1,
  "title": "苹果手机 iPhone 15 Pro",
  "brand": "Apple",
  "price": 8999.00,
  "stock": 100,
  "is_on_sale": true,
  "created_at": "2026-09-21 10:00:00",
  "remark": "这是一段备注",
  "author": {
    "name": "张三",
    "age": 30
  }
}
```

## 查询文档（根据 ID 查询单个文档）
**语法：**

```json
GET /索引名/_doc/文档ID
```

**示例：**

```json
GET /products/_doc/1
```

## 修改文档
修改文档包括全量修改和局部修改。

### 全量修改
如果指定的 ID 已存在，则将旧文档删除，插入新文档。如果指定的 ID 不存在，则直接插入新文档。

**语法：**

```json
PUT /索引名/_doc/文档ID
{
  完整字段
}
```

**示例：**

```json
PUT /products/_doc/1
{
  "id": 1,
  "title": "苹果手机 iPhone 15 Pro Max",
  "brand": "Apple",
  "price": 9999.00,
  "stock": 80,
  "is_on_sale": true,
  "created_at": "2026-09-21 10:00:00",
  "remark": "改过的备注",
  "author": {
    "name": "张三",
    "age": 31
  }
}
```

### 局部修改
**只修改指定的字段。语法：**`**doc**`** 是 **`**_update**`** 的固定字段名，里面装你要局部修改的字段。** 不写 `doc`，`_update` 不知道你要改什么。

```json
POST /索引名/_update/文档ID
{
  "doc": {
    要改的字段
  }
}
```

**示例：**

```json
POST /products/_update/1
{
  "doc": {
    "price": 6666.00,
    "stock": 6
  }
}
```

## 删除文档（根据 ID 删除单个文档）
**语法：**

```json
DELETE /索引名/_doc/文档ID
```

**示例：**

```json
DELETE /products/_doc/1
```

# RestClient 操作索引库
## 什么是 RestClient
RestClient 是 Elasticsearch 官方提供的 Java 底层 HTTP 客户端，负责把请求发到 ES 的 REST API 并返回原始响应。RestClient 特指 Java 生态中的那个 HTTP 客户端，但 Elasticsearch 官方也为其他语言提供了类似的客户端库。

官方文档地址：[https://www.elastic.co/guide/en/elasticsearch/client/java-api-client/8.19/index.html](https://www.elastic.co/guide/en/elasticsearch/client/java-api-client/8.19/index.html)

![](/images/7828ee593cf2079a.png)

## 准备测试数据
以链家房产为例，学习 RestClient API。执行以下 SQL 脚本：创建房产表，模拟 10 万条数据：

```sql
-- 1. 建库建表
CREATE DATABASE IF NOT EXISTS `es`
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_general_ci;
USE `es`;

DROP TABLE IF EXISTS `tb_house`;
CREATE TABLE `tb_house` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '房源id',
  `name` varchar(255) NOT NULL COMMENT '房源名称',
  `address` varchar(255) NOT NULL COMMENT '房源地址',
  `price` int(10) NOT NULL COMMENT '价格(万)',
  `score` int(2) NOT NULL COMMENT '评分(45=4.5分)',
  `brand` varchar(32) NOT NULL COMMENT '开发商品牌',
  `city` varchar(32) NOT NULL COMMENT '所在城市',
  `star_name` varchar(16) DEFAULT NULL COMMENT '房源等级',
  `business` varchar(255) DEFAULT NULL COMMENT '所在商圈',
  `latitude` varchar(32) NOT NULL COMMENT '纬度',
  `longitude` varchar(32) NOT NULL COMMENT '经度',
  `pic` varchar(255) DEFAULT NULL COMMENT '图片',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. 相似词根表（77 个词根，每根衍生 3 种相似名字）
DROP TEMPORARY TABLE IF EXISTS `tmp_root`;
CREATE TEMPORARY TABLE `tmp_root` (
  `r_id`    int,
  `r_root`  varchar(32),
  `r_brand` varchar(32),
  `r_city`  varchar(32),
  `r_lat`   varchar(32),
  `r_lon`   varchar(32),
  `r_biz`   varchar(32)
);
INSERT INTO `tmp_root` VALUES
(1,'阳光花园','万科','上海','31.2304','121.4737','陆家嘴'),
(2,'阳光城','保利','上海','31.1889','121.4365','徐汇'),
(3,'阳光里','碧桂园','上海','31.2045','121.5992','张江'),
(4,'阳光雅苑','绿地','上海','31.1121','121.3872','莘庄'),
(5,'阳光新都','中海','上海','31.2345','121.4756','人民广场'),
(6,'金色家园','融创','北京','39.9088','116.4628','国贸'),
(7,'金色领域','龙湖','北京','39.9836','116.3164','中关村'),
(8,'金色港湾','华润','北京','40.0012','116.4729','望京'),
(9,'金色阳光','金地','北京','39.8584','116.2867','丰台'),
(10,'金色时代','招商','北京','39.9152','116.3618','金融街'),
(11,'翡翠公馆','恒大','广州','23.1200','113.3230','珠江新城'),
(12,'翡翠国际','绿城','广州','23.1290','113.2640','北京路'),
(13,'翡翠湾','世茂','广州','23.0990','113.3190','滨江东'),
(14,'翡翠花园','富力','广州','23.1360','113.3220','体育中心'),
(15,'翡翠名邸','雅居乐','广州','22.9410','113.3640','番禺'),
(16,'香槟国际','远洋','深圳','22.5400','113.9540','科技园'),
(17,'香槟花园','金科','深圳','22.5360','114.0590','福田CBD'),
(18,'香槟公馆','正荣','深圳','22.5540','113.8830','宝安中心'),
(19,'香槟小镇','旭辉','深圳','22.7200','114.2460','龙岗'),
(20,'香槟雅苑','中南','深圳','22.6500','114.0330','龙华'),
(21,'中央公园','建发','杭州','30.2740','120.1300','文三路'),
(22,'中央公馆','中铁','杭州','30.2480','120.1680','解放路'),
(23,'中央广场','电建','杭州','30.2080','120.2100','滨江'),
(24,'中央首府','葛洲坝','杭州','30.3120','120.1420','拱墅'),
(25,'中央学府','首开','杭州','30.2800','119.9800','未来科技城'),
(26,'滨江壹号','北京城建','南京','32.0680','118.7700','鼓楼'),
(27,'滨江公馆','华发','南京','32.0360','118.7360','河西'),
(28,'滨江花园','越秀','南京','32.0560','118.7960','珠江路'),
(29,'滨江国际','星河','南京','32.0400','118.7800','新街口'),
(30,'滨江新苑','合生','南京','32.0600','118.6300','浦口'),
(31,'龙湖天街','龙光','成都','30.6570','104.0650','天府广场'),
(32,'龙湖天璞','时代','成都','30.6530','104.0810','春熙路'),
(33,'龙湖春江','佳兆业','成都','30.5460','104.0640','高新区'),
(34,'龙湖香醍','卓越','成都','30.6720','104.0710','骡马市'),
(35,'龙湖原著','中骏','成都','30.6680','104.1100','建设路'),
(36,'保利花园','宝能','武汉','30.5860','114.2730','武广'),
(37,'保利公馆','新力','武汉','30.5420','114.3340','中南'),
(38,'保利香槟','蓝光','武汉','30.5160','114.3860','光谷'),
(39,'保利天悦','东原','武汉','30.5540','114.2100','王家湾'),
(40,'保利中央','弘阳','武汉','30.5720','114.2500','硚口'),
(41,'万科城','朗诗','上海','31.3000','121.5150','五角场'),
(42,'万科翡翠','金茂','上海','31.2260','121.4450','静安寺'),
(43,'万科金域','大悦城','上海','31.2400','121.4300','长寿路'),
(44,'万科城市之光','中粮','北京','39.9420','116.4340','东直门'),
(45,'万科公园里','中铁建','北京','39.7950','116.5060','亦庄'),
(46,'绿城桂花园','北辰','广州','23.1870','113.2830','白云新城'),
(47,'绿城桃花源','复地','广州','23.0960','113.2360','芳村'),
(48,'绿城玫瑰园','协信','深圳','22.5480','114.1160','罗湖'),
(49,'绿城百合','华宇','深圳','22.6080','114.1210','布吉'),
(50,'绿城玉兰','东原','杭州','30.2930','120.0820','文一西路'),
(51,'碧桂园凤凰城','花样年','南京','31.9600','118.8400','江宁'),
(52,'碧桂园天玺湾','奥园','成都','30.4260','104.0730','天府新区'),
(53,'碧桂园十里银滩','海伦堡','武汉','30.6500','114.1600','金银湖'),
(54,'碧桂园珊瑚宫殿','敏捷','上海','31.1500','121.1100','青浦'),
(55,'碧桂园森林城市','美的','北京','39.9100','116.6600','通州'),
(56,'恒大御景','龙湖','广州','23.1780','113.4560','科学城'),
(57,'恒大绿洲','万科','深圳','22.6400','114.0400','民治'),
(58,'恒大名都','保利','杭州','30.2460','120.2200','钱江新城'),
(59,'恒大城','中海','南京','32.0200','118.7400','奥体'),
(60,'恒大华府','华润','成都','30.6500','104.0920','东大街'),
(61,'融创壹号院','融创','武汉','30.6300','114.1700','东西湖'),
(62,'融创城','碧桂园','上海','31.4050','121.4900','宝山'),
(63,'融创公馆','金地','北京','40.0800','116.3300','回龙观'),
(64,'融创玖玺台','招商','广州','22.9900','113.3300','汉溪长隆'),
(65,'融创文旅城','绿城','杭州','30.3900','120.0200','良渚'),
(66,'中海国际','世茂','深圳','22.6900','114.3500','坪山'),
(67,'中海熙岸','富力','南京','32.0700','118.6500','江北新区'),
(68,'中海城','雅居乐','成都','30.5100','104.0200','双流'),
(69,'中海御道','远洋','武汉','30.6400','114.3000','后湖'),
(70,'中海华山','金科','上海','31.3800','121.2400','嘉定'),
(71,'华润幸福里','正荣','北京','40.0800','116.5500','顺义'),
(72,'华润二十四城','旭辉','广州','23.2900','113.8200','增城'),
(73,'华润置地公馆','中南','深圳','22.7500','113.9300','光明'),
(74,'华润凯旋门','建发','杭州','30.1800','120.2600','萧山'),
(75,'华润悦府','中铁','南京','32.1000','118.9200','仙林'),
(76,'金地格林','电建','成都','30.6900','104.0400','茶店子'),
(77,'金地自在城','葛洲坝','武汉','30.5100','114.3600','雄楚大道');

-- 3. 生成 1~230 的序号
DROP TEMPORARY TABLE IF EXISTS `tmp_seq`;
CREATE TEMPORARY TABLE `tmp_seq` (`n` int);
INSERT INTO `tmp_seq` (`n`)
SELECT a.N + b.N * 10 + c.N * 100 + 1
FROM
  (SELECT 0 AS N UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4
   UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) a,
  (SELECT 0 AS N UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4
   UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) b,
  (SELECT 0 AS N UNION SELECT 1 UNION SELECT 2) c
WHERE a.N + b.N * 10 + c.N * 100 &lt; 230;

-- 4. 插入 230 条：每 3 条同一词根，后缀不同 => 组内相似、组间不重
INSERT INTO `tb_house`
  (`name`, `address`, `price`, `score`, `brand`, `city`, `star_name`, `business`, `latitude`, `longitude`, `pic`)
SELECT
  -- 词根 + 3 种后缀：园 / 城 / 苑
  CONCAT(
    r.r_root,
    ELT((s.n - 1) % 3 + 1, '花园', '新城', '雅苑')
  ) AS `name`,
  CONCAT(
    r.r_city,
    ELT((s.n - 1) % 3 + 1, '浦东新区', '徐汇区', '静安区'),
    ELT((s.n - 1) % 3 + 1, '航头路', '张江路', '建国路'),
    FLOOR((s.n - 1) / 3) + 1, '号'
  ) AS `address`,
  200 + (s.n * 7) % 1300 AS `price`,
  40 + (s.n % 11)        AS `score`,
  r.r_brand,
  r.r_city,
  CONCAT(s.n % 5 + 1, '星'),
  r.r_biz,
  r.r_lat,
  r.r_lon,
  CONCAT('/img/', s.n % 100 + 1, '.jpg')
FROM `tmp_seq` s
JOIN `tmp_root` r
  ON r.r_id = FLOOR((s.n - 1) / 3) + 1
WHERE s.n <= 230;

-- 5. 清理
DROP TEMPORARY TABLE IF EXISTS `tmp_seq`;
DROP TEMPORARY TABLE IF EXISTS `tmp_root`;

-- 6. 验证
SELECT COUNT(*) AS total, COUNT(DISTINCT name) AS uniq_name FROM `tb_house`;
```

## 表结构说明
![](/images/4ce3a587cd90363b.png)

## 初始化 SpringBoot 项目
**第一步：创建项目，设置 Java 版本 21、Maven、字符编码方式等。**

**第二步：引入依赖**

```xml
&lt;?xml version="1.0" encoding="UTF-8"?&gt;

    &lt;modelVersion&gt;4.0.0&lt;/modelVersion&gt;
    
        &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
        &lt;artifactId&gt;spring-boot-starter-parent&lt;/artifactId&gt;
        &lt;version&gt;3.5.0&lt;/version&gt;
        &lt;relativePath/&gt;
    
    &lt;groupId&gt;com.jkweilai&lt;/groupId&gt;
    &lt;artifactId&gt;house&lt;/artifactId&gt;
    &lt;version&gt;0.0.1-SNAPSHOT&lt;/version&gt;
    &lt;name&gt;house&lt;/name&gt;
    &lt;description&gt;house&lt;/description&gt;
    
        &lt;java.version&gt;21&lt;/java.version&gt;
    
    &lt;dependencies&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
            &lt;artifactId&gt;spring-boot-starter-web&lt;/artifactId&gt;
        &lt;/dependency&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;com.baomidou&lt;/groupId&gt;
            &lt;artifactId&gt;mybatis-plus-spring-boot3-starter&lt;/artifactId&gt;
            &lt;version&gt;3.5.11&lt;/version&gt;
        &lt;/dependency&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;com.mysql&lt;/groupId&gt;
            &lt;artifactId&gt;mysql-connector-j&lt;/artifactId&gt;
            &lt;scope&gt;runtime&lt;/scope&gt;
        &lt;/dependency&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;org.projectlombok&lt;/groupId&gt;
            &lt;artifactId&gt;lombok&lt;/artifactId&gt;
            &lt;optional&gt;true&lt;/optional&gt;
        &lt;/dependency&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
            &lt;artifactId&gt;spring-boot-starter-test&lt;/artifactId&gt;
            &lt;scope&gt;test&lt;/scope&gt;
        &lt;/dependency&gt;
    &lt;/dependencies&gt;

    &lt;build&gt;
        
            
                &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
                &lt;artifactId&gt;spring-boot-maven-plugin&lt;/artifactId&gt;
            
        
    &lt;/build&gt;



```

**第三步：编写配置文件**

```yaml
spring:
  application:
    name: house
  datasource:
    url: jdbc:mysql://localhost:3306/es
    username: root
    password: 123456
    driver-class-name: com.mysql.cj.jdbc.Driver
logging:
  level:
    com.jkweilai: debug
  pattern:
    dateformat: MM-dd HH:mm:ss:SSS
mybatis-plus:
  configuration:
    map-underscore-to-camel-case: true
  type-aliases-package: com.jkweilai.house.entity
server:
  port: 8089
```

**第四步：编写实体类**

```java
package com.jkweilai.house.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

@Data
@TableName("tb_house")
public class House {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String name;
    private String address;
    private Integer price;
    private Integer score;
    private String brand;
    private String city;
    private String starName;
    private String business;
    private String longitude;
    private String latitude;
    private String pic;
}

```

**第五步：编写 Mapper**

```java
package com.jkweilai.house.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.jkweilai.house.entity.House;

public interface HouseMapper extends BaseMapper&lt;House&gt; {
}

```

**第六步：入口添加 Mapper 扫描**

```java
@MapperScan("com.jkweilai.house.mapper")
```

**第七步：编写 Service 接口**

```java
package com.jkweilai.house.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.jkweilai.house.entity.House;

public interface HouseService extends IService&lt;House&gt; {
}

```

**第八步：编写 Service 实现**

```java
package com.jkweilai.house.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.jkweilai.house.entity.House;
import com.jkweilai.house.mapper.HouseMapper;
import com.jkweilai.house.service.HouseService;
import org.springframework.stereotype.Service;

@Service
public class HouseServiceImpl extends ServiceImpl&lt;HouseMapper, House&gt; implements HouseService {
}

```

## 编写 mapping 映射
定义 mapping 映射需要考虑的问题：

1. 字段名：用 mysql 表中的字段名即可。
2. 数据类型：把 mysql 表中字段的类型转换为 ES 的类型。
3. 是否参与搜索：和业务相关
4. 是否分词：和业务先关
5. 分词器用什么：`ik_smart`或者 `ik_max_word`



**根据表结构编写 mapping 映射，表结构如下：**

![](/images/aed90bbf5901424f.png)

1. `id`字段
    1. MySQL 的 `BIGINT`（Java `long`）在 ES 中对应 `**long**` 类型，若主键仅用于精确匹配、无范围查询需求，也可考虑映射为 `**keyword**` 以获得更快的检索速度。
    2. 该字段需要被搜索，应该创建索引，`"index": true`是默认的。不需要手动指定。
2. `name`字段
    1. 需要搜索，需要分词，因此指定类型为 `text`，指定分词器为 `ik_max_word`
    2. `"index": true`是默认的。不需要手动指定。
3. `address`字段
    1. 需要搜索，需要分词，因此指定类型为 `text`，指定分词器为 `ik_max_word`
    2. `"index": true`是默认的。不需要手动指定。
4. `price`字段
    1. 需要根据价格搜索/排序，类型 `integer`，数字不需要分词。
    2. `"index": true`是默认的。不需要手动指定。
5. `score`字段
    1. 需要根据评分搜索/排序，类型`integer`，数字不需要分词。
    2. `"index": true`是默认的。不需要手动指定。
6. `brand`字段
    1. 需要根据品牌进行搜索，类型 `keyword`，不需要分词。
    2. `"index": true`是默认的。不需要手动指定。
7. `city`字段
    1. 需要根据城市搜索，类型`keyword`，不需要分词。
    2. `"index": true`是默认的。不需要手动指定。
8. `star_name`字段
    1. 需要根据评级搜索，类型`keyword`，不需要分词。
    2. `"index": true`是默认的。不需要手动指定。
9. `business`字段
    1. 需要根据商圈搜索，类型`keyword`，不需要分词。
    2. `"index": true`是默认的。不需要手动指定。
10. `latitude`和 `longitude`字段
    1. ES 中支持两种地理坐标数据类型：
        1. `geo_point`：由维度和经度确定的一个点。
        2. `geo_shape`：由多个 `geo_point`组成的复杂几何图形。
    2. 我们这里选择 `geo_point`类型即可。
    3. 会根据坐标进行搜索，`"index": true`是默认的。不需要手动指定。
11. `pic`字段
    1. 不会根据图片 url 进行搜索，不需要分词，设置 `"index": false`



**编写创建索引库 **`**houses**`**的语句（主要是定义 mapping）：**

```json
PUT /houses
{
  "mappings": {
    "properties": {
      "id":{
        "type": "long"
      },
      "name": {
        "type": "text",
        "analyzer": "ik_max_word"
      },
      "address": {
        "type": "text",
        "analyzer": "ik_max_word"
      },
      "price": {
        "type": "integer"
      },
      "score": {
        "type": "integer"
      },
      "brand": {
        "type": "keyword"
      },
      "city": {
        "type": "keyword"
      },
      "starName": {
        "type": "keyword"
      },
      "business": {
        "type": "keyword"
      },
      "location": {
        "type": "geo_point"
      },
      "pic": {
        "type": "keyword",
        "index": false
      }
    }
  }
}
```

## 字段添加 `copy_to`属性
ES 官方文档明确指出，如果一个查询需要同时搜索多个字段，那么查询的字段越多，速度就越慢。`copy_to` 通过将多个字段的值在**索引时**合并到一个字段（如 `all`），这样查询时只需针对这**一个字段**进行搜索，从而避免了在多个字段上分别执行查询和打分，大幅提升搜索速度。这是非常典型的利用空间换时间的例子。



**建议添加 **`**copy_to: "all"**`** 的字段**

| **字段** | **类型** | **原因** |
| --- | --- | --- |
| `name` | `text` | 房源名称，用户最常搜的核心内容 |
| `address` | `text` | 地址，用户常按路名、区域搜 |
| `brand` | `keyword` | 开发商品牌，常见搜索词 |
| `business` | `keyword` | 商圈，常见搜索词 |
| `city` | `keyword` | 城市，常见搜索词 |


**不建议添加的字段**

| **字段** | **原因** |
| --- | --- |
| `id` | 主键，精确匹配，加进去会干扰全文搜索 |
| `price` | 数值，用于范围过滤，不是文本搜索 |
| `score` | 数值，用于范围过滤或排序 |
| `starName` | 评级，通常单独过滤 |
| `location` | 地理坐标，有专用的 geo 查询 |
| `pic` | 已设置 `index: false`，本身不参与搜索 |


**最终的 mapping 如下：**

```json
PUT /houses
{
  "mappings": {
    "properties": {
      "id": {
        "type": "keyword"
      },
      "name": {
        "type": "text",
        "analyzer": "ik_max_word",
        "copy_to": "all"
      },
      "address": {
        "type": "text",
        "analyzer": "ik_max_word",
        "copy_to": "all"
      },
      "price": {
        "type": "integer"
      },
      "score": {
        "type": "integer"
      },
      "brand": {
        "type": "keyword",
        "copy_to": "all"
      },
      "city": {
        "type": "keyword",
        "copy_to": "all"
      },
      "starName": {
        "type": "keyword"
      },
      "business": {
        "type": "keyword",
        "copy_to": "all"
      },
      "location": {
        "type": "geo_point"
      },
      "pic": {
        "type": "keyword",
        "index": false
      },
      "all": {
        "type": "text",
        "analyzer": "ik_max_word"
      }
    }
  }
}
```

## 初始化 RestClient
**第一步：引入依赖**

```xml
&lt;dependency&gt;
    &lt;groupId&gt;co.elastic.clients&lt;/groupId&gt;
    &lt;artifactId&gt;elasticsearch-java&lt;/artifactId&gt;
    &lt;!--最后可以删除--&gt;
    &lt;version&gt;8.19.21&lt;/version&gt;
&lt;/dependency&gt;
```

**第二步：覆盖默认的 ES 版本**

SpringBoot3.5.0 版本对应的 ES 版本是：

![](/images/5033e22b25de27fb.png)

我们使用的 ES 版本是 `8.19.21`，因此需要在当前项目的 pom 文件中指定该版本，将默认的版本覆盖掉。

![](/images/39e0bc51b2d07c88.png)

最后看一下版本是否一致：

![](/images/5aa219bf8445f9b4.png)



**第三步：编写代码构建 RestClient**

```java
package com.jkweilai.house;

import co.elastic.clients.elasticsearch.ElasticsearchClient;
import co.elastic.clients.json.jackson.JacksonJsonpMapper;
import co.elastic.clients.transport.ElasticsearchTransport;
import co.elastic.clients.transport.rest_client.RestClientTransport;
import org.apache.http.HttpHost;
import org.elasticsearch.client.RestClient;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.io.IOException;

public class HouseIndexTest {
    private ElasticsearchClient client;

    @Test
    void init() {
        System.out.println(client);
    }

    @BeforeEach
    void setUp() {
        // 1. 创建底层 HTTP 客户端，指定 ES 服务器地址和端口（localhost:9200，http 协议）
        RestClient restClient = RestClient.builder(new HttpHost("localhost", 9200, "http")).build();
        // 2. 创建传输层，包装 RestClient，并用 Jackson 负责 JSON 的序列化和反序列化
        ElasticsearchTransport transport = new RestClientTransport(restClient, new JacksonJsonpMapper());
        // 3. 创建高层 API 客户端，内部通过 transport 发送请求
        this.client = new ElasticsearchClient(transport);
    }

    @AfterEach
    void tearDown() throws IOException {
        if(client != null) {
            client.close();
        }
    }
}

```

## 创建索引库
编写以下代码创建索引库：

```java
@Test
void createHouseIndex() throws IOException {
    String json = """
            {
              "mappings": {
                "properties": {
                  "id": {
                    "type": "keyword"
                  },
                  "name": {
                    "type": "text",
                    "analyzer": "ik_max_word",
                    "copy_to": "all"
                  },
                  "address": {
                    "type": "text",
                    "analyzer": "ik_max_word",
                    "copy_to": "all"
                  },
                  "price": {
                    "type": "integer"
                  },
                  "score": {
                    "type": "integer"
                  },
                  "brand": {
                    "type": "keyword",
                    "copy_to": "all"
                  },
                  "city": {
                    "type": "keyword",
                    "copy_to": "all"
                  },
                  "starName": {
                    "type": "keyword"
                  },
                  "business": {
                    "type": "keyword",
                    "copy_to": "all"
                  },
                  "location": {
                    "type": "geo_point"
                  },
                  "pic": {
                    "type": "keyword",
                    "index": false
                  },
                  "all": {
                    "type": "text",
                    "analyzer": "ik_max_word"
                  }
                }
              }
            }
            """;
    // indices() 是 ElasticsearchClient 的索引管理命名空间入口，用于执行创建、删除、查询、判断索引是否存在等索引库级别的操作。
    // create() 是 indices() 命名空间下的方法，对应 Elasticsearch 的 Create Index API（PUT /索引名），用于创建一个新的索引库
    // c -> c.index("houses").withJson(new StringReader(json)) 这个 Lambda 整体，最终用来构建一个 CreateIndexRequest 对象。
    // 框架内部会自动创建一个 CreateIndexRequest.Builder（请求构建器对象），也就是 lambda 里的 c（然后进一步调用c的方法完成请求对象的构建）
    // withJson允许我们直接传入一个JSON字符串来定义索引的完整配置，不需要用Java DSL的链式方法一项一项去写。
    CreateIndexResponse response = this.client.indices()
            .create(c -> c.index("houses").withJson(new StringReader(json)));
    boolean acknowledged = response.acknowledged();
    System.out.println(acknowledged);
}
```

## 删除索引库
删除索引库代码如下：

```java
@Test
void deleteHouseIndex() throws IOException {
    this.client.indices().delete(d -> d.index("houses"));
}
```

## 判断索引库是否存在
判断索引库是否存在的代码如下：

```java
@Test
void existHouseIndex() throws IOException {
    BooleanResponse response = this.client.indices().exists(e -> e.index("houses"));
    System.out.println(response.value());
}
```

# RestClient 操作文档
## 新增文档
新增一个实体类，因为数据库的实体类中有维度和经度，在 ES 中需要保存为 `geo_point`：

```java
package com.jkweilai.house.entity;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class HouseDoc {
    private Long id;
    private String name;
    private String address;
    private Integer price;
    private Integer score;
    private String brand;
    private String city;
    private String starName;
    private String business;
    // "lat,lon"
    private String location; // 对应的是ES索引库中的 location字段，ES中该字段的类型是geo_point，但是java程序中是String。
    private String pic;

    public HouseDoc(House house) {
        this.id = house.getId();
        this.name = house.getName();
        this.address = house.getAddress();
        this.price = house.getPrice();
        this.score = house.getScore();
        this.brand = house.getBrand();
        this.city = house.getCity();
        this.starName = house.getStarName();
        this.business = house.getBusiness();
        // 注意顺序：纯字符串的（非数组形式的）经纬度，要求纬度在前，经度在后。
        this.location = house.getLatitude() + "," + house.getLongitude();
        this.pic = house.getPic();
    }
}
```

编写测试类，向 ES 中新增文档，实现思路是：根据 ID 从 mysql 中查询，将 House 转换成 HouseDoc，调用 RestCliet API 完成新增：

```java
package com.jkweilai.house;

import co.elastic.clients.elasticsearch.ElasticsearchClient;
import co.elastic.clients.json.jackson.JacksonJsonpMapper;
import co.elastic.clients.transport.ElasticsearchTransport;
import co.elastic.clients.transport.rest_client.RestClientTransport;
import com.jkweilai.house.entity.House;
import com.jkweilai.house.entity.HouseDoc;
import com.jkweilai.house.service.HouseService;
import org.apache.http.HttpHost;
import org.elasticsearch.client.RestClient;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.io.IOException;

@SpringBootTest
public class HouseDocumentTest {

    private ElasticsearchClient client;
    @Autowired
    private HouseService houseService;

    @Test
    void addDoc() throws IOException {
        // 根据id查询查询house信息
        House house = houseService.getById(1L);
        HouseDoc houseDoc = new HouseDoc(house);
        // 新增文档
        this.client.index(i -> i.index("houses").document(houseDoc).id(houseDoc.getId().toString()));
    }

    @BeforeEach
    void setUp() {
        // 1. 创建底层 HTTP 客户端，指定 ES 服务器地址和端口（localhost:9200，http 协议）
        RestClient restClient = RestClient.builder(new HttpHost("localhost", 9200, "http")).build();
        // 2. 创建传输层，包装 RestClient，并用 Jackson 负责 JSON 的序列化和反序列化
        ElasticsearchTransport transport = new RestClientTransport(restClient, new JacksonJsonpMapper());
        // 3. 创建高层 API 客户端，内部通过 transport 发送请求
        this.client = new ElasticsearchClient(transport);
    }

    @AfterEach
    void tearDown() throws IOException {
        if (client != null) {
            client.close();
        }
    }
}

```

**以上的执行效果是：如果文档存在就覆盖（全量更新），如果不存在就新增。**

## 查询文档
根据 ID 查询文档：

```java
@Test
void getDoc() throws IOException {
    GetResponse&lt;HouseDoc&gt; response = this.client
            .get(g -> g.index("houses").id("1"), HouseDoc.class);
    HouseDoc houseDoc = response.source();
    System.out.println(houseDoc);
}
```

## 更新文档
更新文档包括全量更新和局部更新，全量更新和新增没有区别。我们这里重点看局部更新：

```java
@Test
void updateDoc() throws IOException {
    Map&lt;String, Object&gt; map = Map.of("name", "春天花园", "price", 600);
    UpdateResponse&lt;HouseDoc&gt; response = this.client
            .update(u -> u.index("houses").doc(map).id("1"), HouseDoc.class);
    System.out.println(response.result());
}
```

## 删除文档
根据 ID 删除文档

```java
@Test
void deleteDoc() throws IOException {
    DeleteResponse response = this.client.delete(d -> d.index("houses").id("1"));
    System.out.println(response.result());
}
```

## 批量导入文档
批量导入文档时，调用 bulk 方法进行批处理，但打的包不要太大，以下程序演示了，一次导入 100 条：

```java
@Test
void bulkDoc() throws IOException {
    List&lt;House&gt; houseList = houseService.list();
    int batchSize = 100;

    for (int i = 0; i &lt; houseList.size(); i += batchSize) {
        List&lt;House&gt; batch = houseList.subList(i, Math.min(i + batchSize, houseList.size()));
        List&lt;BulkOperation&gt; bulkOperations = new ArrayList<>();

        for (House house : batch) {
            HouseDoc houseDoc = new HouseDoc(house);
            bulkOperations.add(BulkOperation.of(op -> op.index(idx -> idx
                    .index("houses")
                    .id(houseDoc.getId().toString())
                    .document(houseDoc)
            )));
        }

        BulkResponse response = client.bulk(request -> request.operations(bulkOperations));
        System.out.println("批次 " + (i / batchSize + 1) + "，耗时 " + response.took() + "ms，有错误：" + response.errors());
    }
}
```

**查询索引库中所有文档的 RESTful 接口：**

```json
GET /houses/_search
```

![](/images/298a8ac9fab4c1fa.png)

**查询总记录条数的 RESTful 接口：**

```json
GET /houses/_count
```

# DSL 查询文档
## DSL 概述
DSL（Domain Specific Language）是Elasticsearch中基于JSON的查询语言，用于灵活地构建各种搜索和聚合请求。

官方文档地址：[https://www.elastic.co/docs/reference/query-languages/querydsl](https://www.elastic.co/docs/reference/query-languages/querydsl)



**Elasticsearch Query DSL（查询语句）的分类**

| **查询分类** | **核心机制** | **适用字段类型** | **查询类型** |
| --- | --- | --- | --- |
| **查询所有** | 匹配所有文档 | **根本不需要提供字段** | `match_all` |
| **全文检索** | **分词**后去倒排索引匹配 | `text` | `match`、`multi_match` |
| **精确查询** | **不分词**，精确匹配词条 | `keyword`、数值、日期、布尔 | `term`、`terms`、`range`、`ids` |
| **地理查询** | 基于经纬度坐标计算 | `geo_point`、`geo_shape` | `geo_distance`、`geo_bounding_box` |
| **复合查询** | 组合其他查询，控制逻辑或算分 | 无特定限制 | `bool`、`function_score` |


## DSL 基础语法
**DSL 基础语法如下：**

```json
GET /索引库名称/_search
{
  "query": {
    "查询类型":{
      "查询条件":值
    }
  }
}
```

**例如：查询所有文档：默认只返回前 10 条**

```json
GET /houses/_search
{
  "query":{
    "match_all":{}
  }
}
```

**也可以使用 size 指定条数：**

```json
GET /houses/_search
{
  "query":{
    "match_all":{}
  },
  "size": 2
}
```

**对查询结果进行理解：**

```json
{
  "took": 0,                     // 【耗时】查询花费的时间，单位毫秒。
  "timed_out": false,            // 【超时】查询是否超时。false 表示没有超时。（默认情况本来就没有设置超时时间）
  "_shards": {                   // 【分片信息】本次查询涉及的分片情况。
    "total": 1,                  // 总分片数。houses 索引默认是 1 个主分片。
    "successful": 1,             // 成功执行查询的分片数。
    "skipped": 0,                // 跳过的分片数（通常为 0）。
    "failed": 0                  // 失败的分片数（通常为 0，如果大于 0 说明部分数据可能没查到）。
  },
  "hits": {                      // 【命中结果】核心数据区域。
    "total": {                   // 【总数】匹配到的文档总数。
      "value": 230,              // 实际匹配到的文档数量。
      "relation": "eq"           // 【关系】eq 表示精确值，230 就是真实总数（gte 则表示大于等于、被 1 万上限截断）。
    },
    "max_score": 1,              // 所有的查询结果中得分最高的那条文档的分值。
    "hits": [                    // 【命中的文档列表】
      {
        "_index": "houses",      // 【索引】该文档所属的索引库名称。
        "_id": "1",              // 【文档ID】该文档的唯一标识符。
        "_score": 1,             // 【得分】该文档的相关性评分（match_all 查询下所有文档都是 1）。
        "_source": {             // 【源数据】文档存储的原始 JSON 内容，也就是你插入进去的实际数据。
          "id": 1,                            // 【业务主键】来自 MySQL 的 id。
          "name": "阳光花园花园",              // 【房源名称】
          "address": "上海浦东新区航头路1号",   // 【房源地址】
          "price": 207,                       // 【价格】单位：万。
          "score": 41,                        // 【评分】41 表示 4.1 分。
          "brand": "万科",                    // 【开发商品牌】
          "city": "上海",                     // 【所在城市】
          "starName": "2星",                  // 【房源等级】
          "business": "陆家嘴",                // 【所在商圈】
          "location": "31.2304,121.4737",     // 【经纬度】geo_point 类型，格式"纬度,经度"。
          "pic": "/img/2.jpg"                 // 【图片路径】
        }
      },
      {
        "_index": "houses",
        "_id": "2",
        "_score": 1,
        "_source": {
          "id": 2,
          "name": "阳光花园新城",
          "address": "上海徐汇区张江路1号",
          "price": 214,
          "score": 42,
          "brand": "万科",
          "city": "上海",
          "starName": "3星",
          "business": "陆家嘴",
          "location": "31.2304,121.4737",
          "pic": "/img/3.jpg"
        }
      }
    ]
  }
}
```

## 全文检索查询
**全文检索查询：对查询词先分词、再去倒排索引里匹配。**

核心两点：

1. **会对查询内容分词**（把“万科翡翠”切成“万科”“翡翠”）。
2. **基于倒排索引匹配**，而不是精确比对整个字符串。

它的目的是：**找到“相关”的文档，而不是“完全相等”的文档。**

**注意：全文检索的分词能力，只有 **`**text**`** 字段才有。** **其他类型用 **`**match**`** 也不会报错，但都退化成精确匹配，不属于全文检索。**



**这就是典型的全文检索的典型应用：**

![](/images/41a20c669bf4bfd1.png)

### match 根据一个字段查询
**基础语法**

```json
GET /索引名/_search
{
  "query": {
    "match": {
      "字段名": "查询词"
    }
  }
}
```

+ `字段名`：要检索的字段，**通常是 **`text`** 类型**（会分词）。
+ `查询词`：会被分词器切分，再拿切好的词去倒排索引里匹配。



**案例：搜索包含“万科翡翠”的房源**

`houses` 索引里 `name` 是 `text` 类型，存的是“万科翡翠 3室1厅”这类值。

```json
GET /houses/_search
{
  "query": {
    "match": {
      "name": "万科翡翠"
    }
  }
}
```

**执行过程：**

1. `"万科翡翠"` 被分词器切成 `["万科", "翡翠"]`
2. 去倒排索引里找包含 `万科` **或** `翡翠` 的文档
3. 按**相关性** `_score` 从高到低返回

**返回结果：**

```json
{
  "took": 1,
  "timed_out": false,
  "_shards": {
    "total": 1,
    "successful": 1,
    "skipped": 0,
    "failed": 0
  },
  "hits": {
    "total": {
      "value": 30,
      "relation": "eq"
    },
    "max_score": 8.176832,
    "hits": [
      {
        "_index": "houses",
        "_id": "125",
        "_score": 8.176832,
        "_source": {
          "id": 125,
          "name": "万科翡翠新城",
          "address": "上海徐汇区张江路42号",
          "price": 1075,
          "score": 44,
          "brand": "金茂",
          "city": "上海",
          "starName": "1星",
          "business": "静安寺",
          "location": "31.2260,121.4450",
          "pic": "/img/26.jpg"
        }
      },
      {
        "_index": "houses",
        "_id": "121",
        "_score": 5.5728803,
        "_source": {
          "id": 121,
          "name": "万科城花园",
          "address": "上海浦东新区航头路41号",
          "price": 1047,
          "score": 40,
          "brand": "朗诗",
          "city": "上海",
          "starName": "2星",
          "business": "五角场",
          "location": "31.3000,121.5150",
          "pic": "/img/22.jpg"
        }
      }
    ]
  }
}
```



**要点：**

+ `match` 默认是 **OR** 关系：分词后命中任意一个词就算匹配。
+ 命中的词越多、越集中，`_score` 越高，排名越靠前。



**同时命中：**想改成“同时命中”，加 `operator: "and"`。如下

```json
GET /houses/_search
{
  "query": {
    "match": {
      "name": {
        "query":"万科翡翠",
        "operator": "and"
      }
    }
  }
}
```

### multi_match 根据多个字段查询
`multi_match`也是全文检索，因此 `text`类型的字段比较适合。例如：

```json
GET /houses/_search
{
  "query": {
    "multi_match": {
      "query": "上海阳光花园",
      "fields": ["name", "address"]
    }
  }
}
```

**执行原理：**把查询词 `"上海阳光花园"` 交给分词器切分，得到 `["上海", "阳光", "花园"]` 三个词条，然后 `multi_match` 把这三个词条分别拿到 `name` 和 `address` 两个 `text` 字段的倒排索引里去匹配，只要任意一个字段命中了任意一个词条，这条文档就算命中（默认 OR 逻辑），最后 ES 根据   **命中词条的数量和分布**    计算相关性得分 `_score`，并按照得分从高到低返回结果。





上面这种写法，ES 需要对 `name`、`address` **两个字段分别执行一次 match 查询**，每个字段都要分词、查倒排、算一次 `_score`，最后再把两个字段的分数合并取最高。字段越多，这个开销越大，我们之前用 `copy_to` 把 `name` 和 `address` 都复制到一个 `all` 字段，就可以直接查一个字段：

```json
GET /houses/_search
{
  "query": {
    "match": {
      "all": "上海阳光花园"
    }
  }
}
```

**这样效率更高**：只需要对一个字段分词、查一次倒排、算一次分，省去了多字段子查询和分数合并的开销。



## 精确查询
精确查询一般是查找 **keyword、数值、日期、boolean 等类型字段**，所以**不会对搜索条件分词**。

常见的有：

+ **term**：根据词条精确值查询
+ **range**：根据值的范围查询

比如房产网站首页的筛选栏：区域、户型、朝向、价格——这些都是典型的精确查询场景。点"浦东新区"就只出浦东新区，"三室"就只出三室，价格区间就是 range。

### 精确查询 - term
精确查询一般是根据 **id、数值、keyword 类型、或布尔字段**来查询。语法如下：

**term 查询：**

```json
GET /houses/_search
{
  "query": {
    "term": {
      "FIELD": {
        "value": "VALUE"
      }
    }
  }
}
```



**例如：**

```json
GET /houses/_search
{
    "query": {
        "term": {
          "city": {
            "value": "北京"
          }
        }
    }
}
```

### 精确查询 - range
**range 查询：**

```json
GET /houses/_search
{
    "query": {
        "range": {
          "FIELD": {
            "gte": 10,
            "lte": 20
          }
        }
    }
}
```



**例如：**

```json
GET /houses/_search
{
    "query": {
        "range": {
          "price": {
            "gte": 207,
            "lte": 250
          }
        }
    }
}
```



## 地理位置查询
### 地理查询应用场景
根据经纬度查询。常见的使用场景包括：

+ **贝壳找房**：搜索我附近的房源
+ **自如**：搜索我附近可租的房子
+ **安居客**：搜索我附近的小区

### 地理查询具体使用
地理查询的前提是：字段类型必须是 `geo_point`【**我们的 **`**location**`**字段采用的就是 **`**geo_point**`**类型**】

根据经纬度查询，[官方文档](https://www.elastic.co/guide/en/elasticsearch/reference/current/geo-queries.html)。例如：

+ **geo_bounding_box**：查询 geo_point 值落在某个矩形范围的所有文档【矩形范围，给左上、右下两个点】

```json
// 语法格式
GET /houses/_search
{
    "query": {
        "geo_bounding_box": {
          "FIELD": {
            "top_left": {
              "lat": 40.73,
              "lon": -74.1
            },
            "bottom_right": {
              "lat": 40.717,
              "lon": -73.99
            }
          }
        }
    }
}


// 具体示例
GET /houses/_search
{
  "query": {
    "geo_bounding_box": {
      "location": {
        "top_left": {
          "lat": 40.10,
          "lon": 116.25
        },
        "bottom_right": {
          "lat": 39.78,
          "lon": 116.70
        }
      }
    }
  }
}
```

+ **geo_distance**：查询到指定中心点小于某个距离值的所有文档【圆形范围，给中心点 + 半径】

```json
// 语法格式
GET /houses/_search
{
    "query": {
        "geo_distance": {
          "distance": "Xkm",
          "FIELD": {
            "lat": 40.73,
            "lon": -74.1
          }
        }
    }
}

// 具体使用，查询北京国贸附近15KM内的文档
GET /houses/_search
{
  "query": {
    "geo_distance": {
      "distance": "15km",
      "location": {
        "lat": 39.9088,
        "lon": 116.4628
      }
    }
  }
}

// 或者这样：字符串的写法是维度在前，经度在后。
GET /houses/_search
{
  "query": {
    "geo_distance": {
      "distance": "15km",
      "location": "39.9088,116.4628"
    }
  }
}

// 或者这样：数组的写法是经度在前，维度在后。
GET /houses/_search
{
  "query": {
    "geo_distance": {
      "distance": "15km",
      "location": [116.4628, 39.9088]
    }
  }
}
```

## 相关性算分
### 什么是相关性算分
当我们利用 match 查询时，文档结果会根据与搜索词条的关联度打分（`_score`），返回结果时按照分值降序排列。

例如，我们搜索 "上海阳光花园"，结果如下：

```json
[
  {
    "_score": 17.850193,
    "_source": {
      "name": "上海阳光花园真不错"
    }
  },
  {
    "_score": 12.259849,
    "_source": {
      "name": "浦东阳光花园真不错"
    }
  },
  {
    "_score": 11.91091,
    "_source": {
      "name": "徐汇阳光花园真不错"
    }
  }
]
```

+ "上海阳光花园"得分最高，因为它命中了 **上海 + 阳光 + 花园** 三个词条
+ "浦东阳光花园""徐汇阳光花园"只命中了 **阳光 + 花园** 两个词条，得分自然低

### 算分算法演进
**TF-IDF（ES 5.0 之前）**

```text
TF(词条频率) = 词条出现次数 / 文档中词条总数

IDF(逆文档频率) = Log(文档总数 / 包含词条的文档总数)

score = Σ TF(词条频率) * IDF(逆文档频率)
```

一个词在**这篇文档里出现越多**（TF 高）、在**所有文档里出现越少**（IDF 高），这篇文档得分就越高。

特点：**词频越高，得分越大，且线性增长**。也就是说，一个词在房源描述里出现 10 次，得分大概是出现 1 次的 10 倍——这会导致长描述堆词就能刷高分，不合理。



**BM25（ES 5.0 之后，默认）**

```text
Score(Q, d) = Σ IDF(qi) * ( f(qi) * (k1 + 1) ) / ( f(qi) + k1 * (1 - b + b * dl / avgdl) )
```

BM25 就是在 TF-IDF 基础上加了两个"刹车"——**词频涨到一定程度就饱和**（不再线性加分），**长文档要打折**（防止靠堆词刷分：用文档长度除以平均文档长度得到一个“**文档偏长系数**”，词频得分再除以这个系数，文档越长除得越狠、分数压得越低。）。

特点：**词频增加时得分也增大，但增长曲线会趋于水平**。也就是说，"阳光"出现 10 次和出现 20 次，得分差距不会翻倍，而是逐渐饱和，避免了堆词刷分。



**为什么 BM25 更好？**

因为 TF-IDF 的词频**无限线性增长**、且**完全不管文档长短**，容易被长文档堆词刷分；BM25 给词频加了**饱和上限**、给长文档加了**长度打折**，所以打分更合理、更抗刷分，排序更符合人的直觉。



## 复合查询
### 什么是复合查询
复合查询就是**把多个简单查询（match、term、range 等）用逻辑组合起来**，实现更复杂的搜索条件。

单个查询只能干一件事：要么全文搜，要么精确匹配，要么范围查。但真实需求往往是**多个条件叠加**，比如：

> "上海 15km 内、价格 300-600 万、品牌是万科、名字含阳光花园的房源"
>

这就需要把 geo_distance + range + term + match **组合**起来，这就是复合查询。

### 常见的复合查询
| **类型** | **作用** | **场景** |
| --- | --- | --- |
| **bool** | 用 must / should / must_not / filter 组合多个查询 | 区域 + 价格 + 品牌一起筛 |
| **function_score** | 在查询基础上**自定义算分**，控制排名 | 竞价排名、按评分加权 |


## function_score 查询
### 什么是 function_score
使用 `function_score` query，可以**修改文档的相关性算分（query score）**，根据新得到的算分排序。

默认的 `_score` 是 ES 按 BM25 算出来的，`function_score` 让你能**在这个分数基础上人为干预**——给某些文档加分、降权、替换分数，从而控制排名。

典型场景就是**竞价排名**：房产平台上，开发商花钱了，就让他的楼盘排到前面。

### function_score 三要素
`function_score` 的定义离不开三个要素：

| **要素** | **含义** | **在房产场景里** |
| --- | --- | --- |
| **过滤条件** | 哪些文档要加分 | 品牌是万科的房源 |
| **算分函数** | 如何计算 function score | 用 `weight` 给个固定值 |
| **加权方式** | function score 与 query score 如何运算 | 求和 / 相乘 / 替换 |


### 给"保利"这个品牌的房源排名靠前一些
`function_score` 需要的三要素：

1. **哪些文档需要算分加权？**品牌为**保利**的房源
2. **算分函数是什么？**`weight` 就行
3. **加权模式是什么？**求和



**实现：**

```json
GET /houses/_search
{
  "query": {
    "function_score": {
      "query": {
        "match": {
          "name": "阳光花园"
        }
      },
      "functions": [
        {
          "filter": {
            "term": {
              "brand": "保利"
            }
          },
          "weight": 2
        }
      ],
      "boost_mode": "sum"
    }
  }
}
```

+ **原始查询**：`query` 里的 `match`，先按相关性搜出"阳光花园"的房源并打分（query score）
+ **过滤条件**：`filter` 里的 `term`，只对"品牌=保利"的文档重新算分
+ **算分函数**：`weight: 2`，给这些文档的 function score 设为 2
+ **加权模式**：`boost_mode: sum`，把 function score 和 query score **相加**

****

### 常见的算分函数
| **函数** | **作用** | **房产例子** |
| --- | --- | --- |
| **weight** | 给一个常量值 | 竞价楼盘固定加分 |
| **field_value_factor** | 用文档中某个字段值作为分数 | 用 `score`（评分）加权，评分越高排越前 |
| **random_score** | 随机生成一个值 | 随机推荐房源 |
| **script_score** | 自定义计算公式 | 价格越低分越高、距离越近分越高 |


### 加权模式 boost_mode
定义 function score 与 query score 的运算方式：

| **模式** | **含义** |
| --- | --- |
| **multiply** | 两者相乘（默认） |
| **replace** | 用 function score 替换 query score |
| **sum** | 相加 |
| **avg** | 取平均 |
| **max** | 取最大 |
| **min** | 取最小 |


## bool 查询
### 什么是 bool 查询
布尔查询是一个或多个查询子句的组合。子查询的组合方式有：

+ **must**：必须匹配每个子查询，类似"与"【must 内部的所有子查询之间是 and 关系】
+ **should**：选择性匹配子查询，类似"或"【should 内部的所有子查询之间是 or 关系】
+ **must_not**：必须不匹配，**不参与算分**，类似"非"
+ **filter**：必须匹配，**不参与算分**

**注意：must_not、filter 不参与算分，所以更快，还能被缓存。写复杂搜索时，优先把****不做全文检索的条件****放 filter，既准确又高效。**

**参与算分**就是条件会计算相关性得分（_score）并影响结果排序；

**不参与算分**就是只做“是/否”过滤，不算相关性，因此更快、可缓存。

**为什么把不做全文检索的条件放 filter**：因为这类条件（如状态、价格）只需要精确过滤、不关心相关性（**根本不用算分**），放 filter 不参与算分，既快又能被缓存。

### 案例
搜索名字包含"上海阳光花园"，价格不高于 210 万，在坐标 `31.2345,121.4756` 周围 10km 范围内的房源。



把它翻译成 bool 查询：

1. **名字包含"上海阳光花园"** → 全文检索，用 `must` + `match`
2. **价格不高于 210 万** → 排除条件，用 `must_not` + `range`（`price > 210` 的不要）
3. **10km 范围内** → 精确过滤，用 `filter` + `geo_distance`



```json
GET /houses/_search
{
  "query": {
    "bool": {
      "must": [
        {
          "match": { "name": "上海阳光花园" }
        }
      ],
      "must_not": [
        {
          "range": { "price": { "gt": 210 } } // 也可以用lte放到filter当中。当然，放到must也行，但是会参与算分，没必要。
        }
      ],
      "filter": [
        {
          "geo_distance": {
            "distance": "10km",
            "location": { "lat": 31.2345, "lon": 121.4756 }
          }
        }
      ]
    }
  }
}
```



**注意：must、must_not、filter 之间的关系是 and 关系。**

****

**must**：`name` 里必须包含"上海阳光花园"分出来的词条，且**参与算分**，决定排序

**must_not**：`price > 210`的房源**直接排除**（等价于"价格 ≤ 210"），不参与算分

**filter**：必须落在 `31.2345,121.4756` 周边 10km 内，**只过滤、不算分**



# 搜索结果处理
## 什么是搜索结果处理
ES 搜出文档后，对结果做的**排序、分页、高亮**等加工，让返回的数据更好用。

| **处理方式** | **作用** | **场景** |
| --- | --- | --- |
| **排序 sort** | 按指定字段排序，而不是只按 `_score` | 按价格从低到高、按评分从高到低 |
| **分页 from/size** | 只取第几页、每页几条 | 第 2 页，每页 10 条房源 |
| **高亮 highlight** | 把命中的关键词标红 | 搜索"阳光花园"，结果里这几个字标红 |


## 排序
Elasticsearch 支持对搜索结果排序，默认是根据相关度算分（`_score`）来排序。

可以排序的字段类型有：**keyword 类型、数值类型、日期类型、地理坐标类型**等。

### 基本语法
```json
GET /houses/_search
{
  "query": {
    "match_all": {}
  },
  "sort": [
    {
      "FIELD": "desc"
    }
  ]
}
```

### 地理坐标排序
```json
GET /houses/_search
{
  "query": {
    "match_all": {}
  },
  "sort": [
    {
      "_geo_distance": {
        "location": "31.2345,121.4756",
        "order": "asc",
        "unit": "km"
      }
    }
  ]
}
```

+ `_geo_distance`：按到指定坐标的距离排序
+ `location`：geo_point 字段
+ `order`：`asc` 表示由近到远
+ `unit`：距离单位，`km`

### 案例 1：按评分降序、评分相同按价格升序
对房源数据按照**评分降序**排序，评分相同的按照**价格升序**排序。

评分是 `score` 字段，价格是 `price` 字段，按照顺序添加两个排序规则即可。

```json
GET /houses/_search
{
  "query": {
    "match_all": {}
  },
  "sort": [
    {
      "score": "desc"
    },
    {
      "price": "asc"
    }
  ]
}
```

**排序规则是数组，按顺序生效，先写的优先级高。**

### 案例 2：按到我的位置的距离升序
实现**对房源数据按照到你的位置坐标的距离升序**排序。

获取经纬度的方式：腾讯地图提供的：[https://lbs.qq.com/getPoint/](https://lbs.qq.com/getPoint/)

假设你在上海人民广场，坐标 `31.2345,121.4756`：

```json
GET /houses/_search
{
  "query": {
    "match_all": {}
  },
  "sort": [
    {
      "_geo_distance": {
        "location": "31.2345,121.4756",
        "order": "asc",
        "unit": "km"
      }
    }
  ]
}
```

结果里每条文档会多出一个 `sort` 字段，就是它到中心点的距离（km）：

```json
"sort": [ 0.5 ]   // 距离中心 0.5km
```

### 排序后 `_score` 失效
一旦指定了 `sort`，ES 就**不再按 **`_score`** 排序**，`_score` 通常也不再返回（或返回 null）。因此 `sort`的效率较高。

## 分页
### 浅分页
Elasticsearch 默认情况下**只返回 top10** 的数据。如果要查询更多数据，就需要修改分页参数了。

Elasticsearch 中通过修改 `from`、`size` 参数来控制要返回的分页结果：

```json
GET /houses/_search
{
  "query": {
    "match_all": {}
  },
  "from": 990,
  "size": 10,
  "sort": [
    { "price": "asc" }
  ]
}
```

+ `from`：从第几条开始（第几页 × 每页条数）
+ `size`：每页返回几条

比如 `from: 990, size: 10`，就是按价格升序排序后，取第 990~1000 条房源。

**当数据****没有****超过 **`**1w**`**条，建议使用这种方式：它的数据是实时的、支持随机翻页。**

### 深分页
ES 是分布式的（**数据是分散在多个分片上**），所以会面临**深度分页问题**。例如按 `price` 排序后，获取 `from = 990, size = 10` 的数据：

1. 首先在**每个数据分片**上都排序并查询前 1000 条文档。（这里**只能查询前 1000 条，因为前 1000 名可能全部集中在一个分片上**）
2. 然后将所有节点的结果**聚合**，在内存中**重新排序**选出前 1000 条文档。
3. 最后从这 1000 条中，选取从 990 开始的 10 条文档。

**如果搜索页数过深，或者结果集（from + size）越大，对内存和 CPU 的消耗也越高。因此 ES 设定结果集查询的上限是 10000。**

也就是说，`from + size` 超过 10000 就会直接报错。比如：

```json
GET /houses/_search
{
  "from": 10000,
  "size": 10,
  "sort": [{"price": "asc"}]
}
```

**报错了：**

![](/images/4caeb62c5b6d84a4.png)

### 深分页的解决方案
**第一种方案：search_after**

记录上一页最后一条记录的排序值（假设是 `price=300`），再取 10 条。底层是：**每个分片先过滤掉排序值 ≤ 300 的记录，再各取 10 条**。假设 5 个分片，共返回 50 条，协调节点在内存中**聚合排序**，取出前 10 条。这种方式只支持上一页、下一页，不支持跳转到第几页，数据是实时的，适合实现 APP 无限下拉。具体实现了解一下：

**查询第一页数据：**

```json
GET /houses/_search
{
  "query": { "match_all": {} },
  "size": 3,
  "sort": [
    { "price": "asc" },
    { "id": "asc" }
  ]
}
```

要翻下一页，取**最后一条**的 `sort` 值，也就是 `[209, "187"]`，放进下一次请求的 `search_after`：

```json
GET /houses/_search
{
  "query": { "match_all": {} },
  "size": 3,
  "sort": [
    { "price": "asc" },
    { "id": "asc" }
  ],
  "search_after": [209, "187"] // 209 对应 price，"187" 对应 id，顺序必须和 sort 里的字段顺序一致
}
```

  
 

**第二种方案：scroll**

**Elasticsearch 7.0.0 开始明确不推荐 Scroll 用于深分页。**

Scroll 首次查询时，ES 会把当时的数据状态**冻住**，拍一张“快照”。之后你怎么翻页，看到的都是这张快照里的数据——期间新增、修改、删除的文档，你一概看不到。**Scroll 只支持下一页，不支持上一页，不支持随机跳页。数据不实时。**

## 高亮
### 高亮实现原理
![](/images/1e736c6cc22237e0.png)

搜索引擎中搜索 `Elasticsearch`，搜索结果中会将 `Elasticsearch`进行高亮显示，通过查看元素的方式可以看到底层自动给它添加了 `em`标签，并且在页面中设置了 `em`的样式。从而达到高亮效果。这个效果前端程序员做不了，因为这是搜索的关键字，是动态的，因此添加 `em`的事儿只能交给后端了。

**实现原理是：在 ES 中编写 DSL 语句时，指定你要给哪个字段添加什么标签即可。**

### 高亮显示语法规则
高亮显示不适合 `match_all`，因为高亮显示的是搜索关键词，你没有提供就没法进行高亮。

```json
GET /houses/_search
{
  "query": {
    "match": {
      "FIELD": "TEXT"
    }
  },
  "highlight": {
    "fields": {          // 指定要高亮的字段【可以指定多个，标题可以高亮、内容也可以高亮...】
      "FIELD": {         // 要执行高亮的字段名
        "pre_tags": "&lt;em&gt;",   // 用来标记高亮字段的前置标签
        "post_tags": "&lt;/em&gt;"  // 用来标记高亮字段的后置标签
      }
    }
  }
}
```

### 案例：查询阳光花园并高亮显示
**DSL 语句如下：**

```json
GET /houses/_search
{
  "query": {
    "match": {
      "name": "阳光花园"
    }
  },
  "highlight": {
    "fields": {
      "name": {
        "pre_tags": "&lt;em&gt;",
        "post_tags": "&lt;/em&gt;"
      }
    }
  }
}
```

**查询结果如下：**

![](/images/1b796aff8690cbd6.png)

**注意：高亮显示功能中 ES 给高亮的单词默认添加的就是 **`**em**`**标签，如果你没有特殊要求，可以直接这样写：**

```json
GET /houses/_search
{
  "query": {
    "match": {
      "name": "阳光花园"
    }
  },
  "highlight": {
    "fields": {
      "name": {}
    }
  }
}
```

### 当搜索的字段和高亮字段不一致时
比如我们通过 `all`字段进行搜索，但是高亮显示 `name`时，会怎样？

```json
GET /houses/_search
{
  "query": {
    "match": {
      "all": "阳光花园"
    }
  },
  "highlight": {
    "fields": {
      "name": {
        "pre_tags": "&lt;em&gt;",
        "post_tags": "&lt;/em&gt;"
      }
    }
  }
}
```

**可以看到查询结果中并没有高亮。**这是因为高亮显示要求查询的字段和高亮的字段必须相同。

**如果要解除这个限制，可以这样写：**`**"require_field_match": "false"**`

```json
GET /houses/_search
{
  "query": {
    "match": {
      "all": "阳光花园"
    }
  },
  "highlight": {
    "fields": {
      "name": {
        "pre_tags": "&lt;em&gt;",
        "post_tags": "&lt;/em&gt;"
      }
    },
    "require_field_match": "false"
  }
}
```

## 搜索结果处理的总结
这是一个比较完整的对搜索结果处理的语句：包含了分页、排序、高亮显示。

```json
GET /houses/_search
{
  "query": {
    "match": {
      "name": "阳光花园"
    }
  },
  "from": 0,
  "size": 20,
  "sort": [
    {
      "price": "asc"
    },
    {
      "_geo_distance": {
        "location": "39.9087,116.3975",
        "order": "asc",
        "unit": "km"
      }
    }
  ],
  "highlight": {
    "fields": {
      "name": {
        "pre_tags": "&lt;em&gt;",
        "post_tags": "&lt;/em&gt;"
      }
    }
  }
}
```

# RestClient 查询文档
## match_all 为例快速入门
`match_all`的语句是这样的：

![](/images/6fb76f21cbfcb47f.png)

创建单元测试类`HouseSearchTest`，编写如下测试代码：

```java
@Test
void test01() throws Exception {
    // 查询
    SearchResponse&lt;HouseDoc&gt; response = client.search(s -> s.index("houses")
                                                      .query(q -> q.matchAll(m -> m)), 
                                                      HouseDoc.class);
    // 处理查询结果
    HitsMetadata&lt;HouseDoc&gt; hitsMetadata = response.hits();
    // 获取命中总条数
    System.out.println("命中总条数：" + hitsMetadata.total());
    // 获取命中的数据
    List&lt;Hit&lt;HouseDoc&gt;> hits = hitsMetadata.hits();
    hits.forEach(hit -> {
        HouseDoc houseDoc = hit.source();
        System.out.println(houseDoc);
    });
}
```



**分析代码，得出规律，按照规律写代码：**

**先看 JSON 版**

```json
GET /houses/_search
{
  "query": {
    "match_all": {}
  }
}
```

意思是：去 `houses` 索引里查所有文档。

结构是嵌套的：

+ 最外层 `{}` = 整个请求
+ `"query": {}` = 查询部分
+ `"match_all": {}` = 查询类型



**JSON 每层 **`**{}**`** 对应 Java 一个 Builder**

新版 Java 客户端用 Builder 模式。每层 `{}` 就是一个 Builder，Lambda 参数就是这个 Builder。

```java
SearchResponse&lt;HouseDoc&gt; response = client.search(
    s -> s.index("houses")           // s = 最外层 Builder
          .query(q -> q              // q = query 那层 Builder
              .matchAll(m -> m)),    // m = match_all 那层 Builder
    HouseDoc.class
);
```

对应关系：

| **JSON** | **Java** | **Builder** |
| --- | --- | --- |
| 最外层 `{}` | `s ->` | SearchRequest.Builder |
| `"query": {}` | `q ->` | Query.Builder |
| `"match_all": {}` | `m ->` | MatchAllQuery.Builder |




**空 **`**{}**`** 怎么办？**

`"match_all": {}` 里没东西要配，所以 Lambda 直接返回 Builder 本身：

```java
m -> m
```

如果 `{}` 里有内容，就在里面调方法：

```java
m -> m.field("name").query("阳光花园")
```



**最后那个 **`**HouseDoc.class**`** 是什么？**

告诉客户端：把返回的 `_source` 反序列化成 `HouseDoc` 对象。不关心就写 `Void.class`。



**返回查询结果后，获取结果有没有什么窍门？**

**JSON 有什么属性，就点什么方法，一层一层往下点。**



## match 查询
假设有这样的 DSL 语句：

```json
GET /houses/_search
{
  "query": {
    "match": {
      "name": "阳光花园"
    }
  }
}
```

对应的 RestClient API 如下：

```java
@Test
void test02() throws Exception {
    SearchResponse&lt;HouseDoc&gt; response = client.search(s -> s.index("houses")
                                                      .query(q -> q.match(m -> m.field("name").query("阳光花园"))), 
                                                      HouseDoc.class);
    // 处理查询结果
    HitsMetadata&lt;HouseDoc&gt; hitsMetadata = response.hits();
    // 获取命中总条数
    System.out.println("命中总条数：" + hitsMetadata.total());
    // 获取命中的数据
    List&lt;Hit&lt;HouseDoc&gt;> hits = hitsMetadata.hits();
    hits.forEach(hit -> {
        HouseDoc houseDoc = hit.source();
        System.out.println(houseDoc);
    });
}
```

**重点规律：JSON 里的 **`**"键": "值"**`**，在 Java 里就是 **`**.field("键").query/value("值")**`**。**

****

在 IDEA 中单元测试方法选中后使用 `ctrl + shift + F10`可以运行单元测试方法，和运行 main 方法是同一个快捷键。

## multi_match 查询
假设有这样的 DSL 语句：

```json
GET /houses/_search
{
  "query": {
    "multi_match": {
      "query": "中粮城市之光",
      "fields": ["brand","name"]
    }
  }
}
```

对应的 RestClient API 如下：

```java
@Test
void test03() throws Exception {
    SearchResponse&lt;HouseDoc&gt; response = client.search(s -> s.index("houses")
            .query(q -> q.multiMatch(m -> m.query("中粮城市之光").fields("brand", "name"))), 
            HouseDoc.class);
    // 处理查询结果
    HitsMetadata&lt;HouseDoc&gt; hitsMetadata = response.hits();
    // 获取命中总条数
    System.out.println("命中总条数：" + hitsMetadata.total());
    // 获取命中的数据
    List&lt;Hit&lt;HouseDoc&gt;> hits = hitsMetadata.hits();
    hits.forEach(hit -> {
        HouseDoc houseDoc = hit.source();
        System.out.println(houseDoc);
    });
}
```

## term 查询
假设有这样的 DSL 语句：

```json
GET /houses/_search
{
  "query": {
    "term": {
      "city": "杭州"
    }
  }
}
```

对应的 RestClient API 如下：

```java
@Test
void test04() throws Exception {
    SearchResponse&lt;HouseDoc&gt; response = client.search(s -> s.index("houses")
            .query(q -> q.term(t -> t.field("city").value("杭州"))),
            HouseDoc.class);
    // 处理查询结果
    HitsMetadata&lt;HouseDoc&gt; hitsMetadata = response.hits();
    // 获取命中总条数
    System.out.println("命中总条数：" + hitsMetadata.total());
    // 获取命中的数据
    List&lt;Hit&lt;HouseDoc&gt;> hits = hitsMetadata.hits();
    hits.forEach(hit -> {
        HouseDoc houseDoc = hit.source();
        System.out.println(houseDoc);
    });
}
```

## range 查询
假设有这样的 DSL 语句：

```json
GET /houses/_search
{
  "query": {
    "range": {
      "price": {
        "gte": 400,
        "lte": 410
      }
    }
  }
}
```

对应的 RestClient API 如下：

```java
@Test
void test05() throws Exception {
    SearchResponse&lt;HouseDoc&gt; response = client.search(s -> s.index("houses")
            .query(q -> q.range(r -> r.number(n -> n.field("price").gte(400.0).lte(410.0)))), 
            HouseDoc.class);
    // 处理查询结果
    HitsMetadata&lt;HouseDoc&gt; hitsMetadata = response.hits();
    // 获取命中总条数
    System.out.println("命中总条数：" + hitsMetadata.total());
    // 获取命中的数据
    List&lt;Hit&lt;HouseDoc&gt;> hits = hitsMetadata.hits();
    hits.forEach(hit -> {
        HouseDoc houseDoc = hit.source();
        System.out.println(houseDoc);
    });
}
```

**重点关注方法是 **`**number()**`**。**

## bool 查询
假设有这样的 DSL 语句：

```json
GET /houses/_search
{
  "query": {
    "bool": {
      "must": [
        {
          "term": {
            "city": "杭州"
          }
        }
      ],
      "filter": [
        {
          "range": {
            "price": {
              "lte": 300
            }
          }
        }
      ]
    }
  }
}
```

对应的 RestClient API 如下：

```java
@Test
void test06() throws Exception {
    SearchResponse&lt;HouseDoc&gt; response = client.search(s -> s.index("houses")
            .query(q -> q.bool(b -> b.must(q1 -> q1.term(t -> t.field("city").value("杭州")))
                    .filter(q1 -> q1.range(r -> r.number(n -> n.field("price").lte(300.0)))))),
            HouseDoc.class);
    // 处理查询结果
    HitsMetadata&lt;HouseDoc&gt; hitsMetadata = response.hits();
    // 获取命中总条数
    System.out.println("命中总条数：" + hitsMetadata.total());
    // 获取命中的数据
    List&lt;Hit&lt;HouseDoc&gt;> hits = hitsMetadata.hits();
    hits.forEach(hit -> {
        HouseDoc houseDoc = hit.source();
        System.out.println(houseDoc);
    });
}
```

## 分页与排序
假设有这样的 DSL 语句：

```json
GET /houses/_search
{
  "query": {
    "match_all": {}
  },
  "from": 0,
  "size": 5,
  "sort": [
    {
      "price": {
        "order": "asc"
      }
    }
  ]
}
```

对应的 RestClient API 如下：

```java
@Test
void test07() throws Exception {
    SearchResponse&lt;HouseDoc&gt; response = client.search(s -> s.index("houses")
            .query(q -> q.matchAll(m -> m))
            .from(0).size(5)
            .sort(o -> o.field(f -> f.field("price").order(SortOrder.Asc))), HouseDoc.class);
    // 处理查询结果
    HitsMetadata&lt;HouseDoc&gt; hitsMetadata = response.hits();
    // 获取命中总条数
    System.out.println("命中总条数：" + hitsMetadata.total());
    // 获取命中的数据
    List&lt;Hit&lt;HouseDoc&gt;> hits = hitsMetadata.hits();
    hits.forEach(hit -> {
        HouseDoc houseDoc = hit.source();
        System.out.println(houseDoc);
    });
}
```

注意：通过 `order()`方法的 `SortOrder.Asc`来指定升序或降序。

## 高亮
假设有这样的 DSL 语句：

```json
GET /houses/_search
{
  "query": {
    "match": {
      "all": "金色家园"
    }
  },
  "highlight": {
    "fields": {
      "name": {
        "require_field_match": "false"
      }
    }
  }
}
```

对应的 RestClient API 如下：

```java
@Test
void test08() throws Exception {
    SearchResponse&lt;HouseDoc&gt; response = client.search(s -> s.index("houses")
            .query(q -> q.match(m -> m.field("all").query("金色家园")))
            .highlight(h -> h.fields("name", hf -> hf.requireFieldMatch(false))), 
            HouseDoc.class);
    // 处理查询结果
    HitsMetadata&lt;HouseDoc&gt; hitsMetadata = response.hits();
    // 获取命中总条数
    System.out.println("命中总条数：" + hitsMetadata.total());
    // 获取命中的数据
    List&lt;Hit&lt;HouseDoc&gt;> hits = hitsMetadata.hits();

    hits.forEach(hit -> {
        HouseDoc houseDoc = hit.source();
        Map&lt;String, List&lt;String&gt;> highlight = hit.highlight();
        if(CollectionUtils.isNotEmpty(highlight)) {
            List&lt;String&gt; list = highlight.get("name");
            if(CollectionUtils.isNotEmpty(list)) {
                String name = list.getFirst();
                if(houseDoc != null) {
                    houseDoc.setName(name);
                }
            }
        }
        System.out.println(houseDoc);
    });
}
```

# 数据聚合(Aggregations)
## 什么是聚合
**聚合（aggregations）** 可以实现对文档数据的**统计、分析、运算**。

简单来说，聚合就是在一堆文档数据中，按照某些条件把它们分类、计算，最终得出我们想要的统计结果。比如：统计每个城市的房源数量、计算所有房源的平均价格、找出价格最高的房源等。



**聚合常见有三类(或叫做三步)**

****

**第一类：桶（Bucket）聚合**

**作用**：用来对文档做分组。

就像把一堆东西按照某种规则放进不同的“桶”里，每个桶里装的都是符合该规则的文档。

常见的有：

+ **TermAggregation**：按照文档字段值分组。
    - 例如：按照“城市”字段分组，把北京的房源放一个桶，上海的房源放一个桶。
+ **Date Histogram**：按照日期阶梯分组，例如一周为一组，或者一月为一组。
    - 例如：按照“发布时间”每月一组，统计每个月的房源上架数量。



**第二类：度量（Metric）聚合**

**作用**：用以计算一些值，比如：最大值、最小值、平均值等。

它不负责分组，而是负责在分组的基础上（或整体上）进行数值计算。

常见的有：

+ **Avg**：求平均值。
+ **Max**：求最大值。
+ **Min**：求最小值。
+ **Stats**：同时求 max、min、avg、sum 等（一次返回多个统计结果）。



**第三类：管道（Pipeline）聚合**

**作用**：以其它聚合的结果为基础再做聚合。

也就是说，它不是直接对原始文档做计算，而是把前面聚合算出来的结果，再拿来做二次聚合。

+ 例如：先按城市分组求出每个城市的平均房价（Bucket + Metric），然后再从这些平均房价中找出最高的那个（Pipeline）。



**参与聚合的字段类型必须是：**

+ **keyword**
+ **数值**
+ **日期**
+ **布尔**

> 注意：Text 类型字段通常不能直接参与聚合，因为会被分词，需要改用其它 keyword 子字段。
>

## DSL 实现 Bucket 聚合
### 基础 Bucket 聚合
Bucket 聚合用于对文档做分组。DSL 中 `aggs` 与 `query` 同级，`terms` 表示按字段值分组。**聚合三要素：聚合名称、聚合类型、聚合字段。**

**需求**：统计每个城市的房源数量，返回前 3 个。

```json
GET /houses/_search
{
  "size": 0,
  "aggs": {
    "cityAgg": {
      "terms": {
        "field": "city",
        "size": 3
      }
    }
  }
}
```

**代码解读**：

+ `"size": 0`：不返回原始文档，只返回聚合结果，提高查询效率。
+ `"aggs"`：表示这是一个聚合操作。
+ `"cityAgg"`：自定义的聚合名称，方便在结果中识别。
+ `"terms"`：**聚合类型为词条聚合，专门统计每个桶中文档的数量**（Bucket 聚合的一种）。
+ `"field": "brand"`：指定对 `brand` 字段进行聚合。
+ `"size": 3`：返回前 3 个聚合结果（即房源数量最多的 3 个城市）。

### 聚合结果排序
默认情况下，Bucket 聚合会统计每个桶内的文档数量，记为 `_count`，并**按照 **`_count`** 降序排序**。我们可以通过 `order` 修改排序方式。

**需求**：按照 `_count` 升序排列，返回前 3 个。

```json
GET /houses/_search
{
  "size": 0,
  "aggs": {
    "cityAgg": {
      "terms": {
        "field": "city",
        "order": {
          "_count": "asc"
        },
        "size": 3
      }
    }
  }
}
```

### 限定聚合范围
默认情况下，Bucket 聚合是对索引库的**所有文档**做聚合。我们可以通过添加 `query` 条件来限定参与聚合的文档范围。

**需求**：只对价格在 200 万以下的房源做品牌聚合，返回前 3 个。

```json
GET /houses/_search
{
  "query": {
    "range": {
      "price": {
        "lte": 300
      }
    }
  },
  "size": 0,
  "aggs": {
    "cityAgg": {
      "terms": {
        "field": "city",
        "order": {
          "_count": "asc"
        },
        "size": 3
      }
    }
  }
}
```

**代码解读**：

+ `"query"`：与 `aggs` 同级，用于限定参与聚合的文档范围。
+ `"range"`：范围查询，`"lte": 300` 表示价格小于等于 300 万。
+ 此时聚合只会对满足 `price <= 300` 的房源进行城市分组统计，返回前 3 个城市。



## DSL 实现 Metrics 聚合
### Metrics 聚合 - stats 统计
Metrics 聚合用于对数值字段进行计算。`stats` 是一种常用的度量聚合，可以一次性返回 **min（最小值）、max（最大值）、avg（平均值）、sum（总和）、count（数量）** 等统计结果。Metrics 聚合通常作为 Bucket 聚合的**子聚合**，对每个分组分别计算。



**需求**：统计每个品牌的房源评分的 min、max、avg 等值。

```json
GET /houses/_search
{
  "size": 0,
  "aggs": {
    "brandAgg": {
      "terms": {
        "field": "brand",
        "size": 3
      },
      "aggs": {
        "scoreAgg": {
          "stats": {
            "field": "score"
          }
        }
      }
    }
  }
}
```

**代码解读**：

+ `"brandAgg"`：外层 Bucket 聚合，按 `brand` 字段分组。
+ `"aggs"`（内层）：定义子聚合，写在 `terms` 同级，表示对每个分组分别计算。
+ `"scoreAgg"`：子聚合的名称。
+ `"stats"`：聚合类型，一次性返回 min、max、avg、sum、count。
+ `"field": "score"`：指定对 `score` 字段进行统计。

### Metrics 聚合 - 按度量结果排序
****Bucket 聚合默认按 `_count` 排序，但也可以通过 `order` 按照**子聚合的度量结果**排序。格式为 `"聚合名称.度量指标": "排序方式"`。

**需求**：按每个品牌的评分平均值降序排列，返回前 3 个品牌。

```json
GET /houses/_search
{
  "size": 0,
  "aggs": {
    "brandAgg": {
      "terms": {
        "field": "brand",
        "size": 3,
        "order": {
          "scoreAgg.avg": "desc"
        }
      },
      "aggs": {
        "scoreAgg": {
          "stats": {
            "field": "score"
          }
        }
      }
    }
  }
}
```

**代码解读**：

+ `"order": { "scoreAgg.avg": "desc" }`：按照子聚合 `scoreAgg` 的 `avg`（平均值）降序排列。
+ `scoreAgg` 是子聚合的名称，`avg` 是 `stats` 聚合返回的指标之一。
+ 注意：`order` 中引用的名称必须与子聚合名称一致。

### 核心知识点总结
Metrics 聚合的作用？

+ 对数值字段进行计算，如 min、max、avg、sum 等。

Metrics 聚合的位置？

+ 通常作为 Bucket 聚合的**子聚合**，对每个分组分别计算。

常用的 Metrics 聚合类型？

+ **stats**：一次性返回 min、max、avg、sum、count。
+ **avg**：只求平均值。
+ **max**：只求最大值。
+ **min**：只求最小值。

如何按度量结果排序？

+ 在 Bucket 聚合的 `order` 中写 `"子聚合名称.指标": "asc/desc"`。

## RestClient 实现聚合
假设现在有这样一个聚合操作：

```json
GET /houses/_search
{
  "size": 0,
  "aggs": {
    "cityAgg": {
      "terms": {
        "field": "city",
        "size": 3
      }
    }
  }
}
```

执行结果如下：

![](/images/4b5b16d6e601b982.png)

以上操作如果使用 RestClient API 代码如下：

```java
@Test
void test09() throws Exception {
    SearchResponse&lt;HouseDoc&gt; response = client.search(s -> s.index("houses")
            .size(0)
            .aggregations("cityAgg", a -> a.terms(t -> t.field("city").size(3))),
            HouseDoc.class);
    // 处理查询结果
    Map&lt;String, Aggregate&gt; aggregations = response.aggregations();
    Aggregate cityAgg = aggregations.get("cityAgg");
    StringTermsAggregate sterms = cityAgg.sterms();
    Buckets&lt;StringTermsBucket&gt; buckets = sterms.buckets();
    List&lt;StringTermsBucket&gt; array = buckets.array();
    array.forEach(bucket -> {
        System.out.println("key: " + bucket.key().stringValue());
        System.out.println("doc_count:" + bucket.docCount());
    });
}
```

## 并列多聚合
我们前面演示的是通过一个字段进行聚合，例如：通过 city 字段进行聚合。

```json
GET /houses/_search
{
  "size": 0,
  "aggs": {
    "cityAgg": {
      "terms": {
        "field": "city",
        "size": 3
      }
    }
  }
}
```

现在要通过：city、starName、brand 进行并列聚合，DSL 如下：

```json
GET /houses/_search
{
  "size": 0,
  "aggs": {
    "cityAgg": {
      "terms": {
        "field": "city",
        "size": 3
      }
    },
    "brandAgg": {
      "terms": {
        "field": "brand",
        "size": 3
      }
    },
    "starAgg": {
      "terms": {
        "field": "starName",
        "size": 3
      }
    }
  }
}
```



对应的 RestClient 代码如下：

```java
@Test
void test10() throws Exception {
    SearchResponse&lt;HouseDoc&gt; response = client.search(s -> s.index("houses")
                    .size(0)
                    .aggregations("cityAgg",  a -> a.terms(t -> t.field("city").size(3)))
                    .aggregations("brandAgg", a -> a.terms(t -> t.field("brand").size(3)))
                    .aggregations("starAgg",  a -> a.terms(t -> t.field("starName").size(3))),
            HouseDoc.class);

    // 处理查询结果
    Map&lt;String, Aggregate&gt; aggregations = response.aggregations();

    // ---- 1. 城市聚合 ----
    Aggregate cityAgg = aggregations.get("cityAgg");
    StringTermsAggregate cityTerms = cityAgg.sterms();
    List&lt;StringTermsBucket&gt; cityBuckets = cityTerms.buckets().array();
    System.out.println("=== 城市 ===");
    cityBuckets.forEach(bucket -> {
        System.out.println("key: " + bucket.key().stringValue());
        System.out.println("doc_count: " + bucket.docCount());
    });

    // ---- 2. 品牌聚合 ----
    Aggregate brandAgg = aggregations.get("brandAgg");
    StringTermsAggregate brandTerms = brandAgg.sterms();
    List&lt;StringTermsBucket&gt; brandBuckets = brandTerms.buckets().array();
    System.out.println("=== 品牌 ===");
    brandBuckets.forEach(bucket -> {
        System.out.println("key: " + bucket.key().stringValue());
        System.out.println("doc_count: " + bucket.docCount());
    });

    // ---- 3. 星级聚合 ----
    Aggregate starAgg = aggregations.get("starAgg");
    StringTermsAggregate starTerms = starAgg.sterms();
    List&lt;StringTermsBucket&gt; starBuckets = starTerms.buckets().array();
    System.out.println("=== 星级 ===");
    starBuckets.forEach(bucket -> {
        System.out.println("key: " + bucket.key().stringValue());
        System.out.println("doc_count: " + bucket.docCount());
    });
}
```

# ES 中的拼音分词器
拼音分词器的作用，就是把中文词条转换成对应的拼音（全拼和首字母），从而让 Elasticsearch 支持通过拼音来搜索中文内容。

## 拼音分词插件
ES 本身是不支持的，可借助 GitHub 上的 `elasticsearch-analysis-pinyin` 插件。

下载地址：[https://release.infinilabs.com/](https://release.infinilabs.com/)

没有合适的版本，下载这个版本：

![](/images/f2410e004822abf6.png)

解压后直接放到 `elasticsearch-8.19.21\plugins`目录下，找到这个文件：

![](/images/8989aa7a4f5feeb5.png)

**把这个文件中的版本号 **`**8.19.22**`**修改为 **`**8.19.21**`**。**



**重启 ES，然后测试：**

```json
POST /_analyze
{
  "analyzer": "pinyin",
  "text": "北京"
}
```

**分词结果如下：**

![](/images/5c42381850ed06a4.png)

## 拼音分词器存在的问题


**第一个问题：拼音分词器根本没有分词**

```json
POST /_analyze
{
  "analyzer": "pinyin",
  "text": "老杜带你学编程"
}
```

执行结果可以看到，实际上拼音分词器根本没有分词：

![](/images/ba1946b5d35c49b4.png)



**第二个问题：它把每一个汉字都生成一个拼音，意义不大吧**

![](/images/fe5c3673dc7b0f73.png)



**第三个问题：分词结果中只有拼音，没有汉字。大多数情况我们是使用汉字搜索的比较多，拼音搜索只是锦上添花**



**要解决以上三个问题，就需要自定义分词器了。要自定义分词器，首先你要搞明白一个分词器的组成原理。**

## ES 分词器的组成
**ES 的分词器（Analyzer）的组成包含三部分：**

+ **Character filters（字符过滤器）**：  
去除 HTML 标签、替换字符、删除特定字符等。（一个 Analyzer 可以包含零个或多个 Character filters）
+ **Tokenizer（分词器）**：  
将经过字符过滤器处理后的文本，按照一定的规则切割成词条（term）。例如：`keyword`（不分词，整个文本作为一个词）、`ik_smart`（中文智能分词）、`standard`（标准分词）等。（一个 Analyzer 必须且只能有一个 Tokenizer）
+ **Token filters（词条过滤器 / 分词过滤器）**：  
将 Tokenizer 输出的词条（term）做进一步处理。例如：大小写转换（lowercase）、同义词处理（synonym）、拼音处理、停用词过滤（stop）等。（一个 Analyzer 可以包含零个或多个 Token filters）

**他们的执行顺序是：Character filters -> Tokenizer -> Token filters**

![](/images/3aa78814c829036b.png)

**工作原理：**

1. 文本首先经过 character filter（字符过滤器）做初步处理，比如把**颜文字**直接替换成文字；
2. 接着交给 tokenizer（分词器 ik_smart），把整句话切成一个个独立的中文词语；
3. 最后这些词语汇总在一起，通过 token filter（词条过滤器 pinyin）再做一步加工，把中文转成拼音。

这样就得到了最终用来建立倒排索引的标准词条。

## 自定义分词器
自定义分词器只能在创建索引库时指定，也就是说自定义分词器只作用于某个索引库。语法格式如下：

```json
PUT /test
{
  "settings": {
    "analysis": {
      "analyzer": { // 自定义分词器
        "my_analyzer": { // 分词器名称
                                      // 不需要字符串过滤器可以不写
          "tokenizer": "ik_max_word", // 分词器
          "filter": "pinyin" // 对分词后的数据使用pinyin进行再过滤
        }
      }
    }
  }
}
```

这样做就**解决了第一个问题**，第一个问题是：拼音分词器根本没有分词。

**另外还存在两个问题**：一个是每个汉字都生成了一个拼音，另一个是没有保留汉字，要解决这两个问题，就需要对**拼音过滤器**进行重新定制。



官方文档中有说明，根据说明可以定制拼音过滤器：[https://github.com/infinilabs/analysis-pinyin](https://github.com/infinilabs/analysis-pinyin)

![](/images/bfeac02415ec6aad.png)



**定制如下：**

```json
PUT /test
{
  "settings": {
    "analysis": {
      "analyzer": {
        "my_analyzer": {
          "tokenizer": "ik_max_word",
          "filter": "my_py"
        }
      },
      "filter": {
        "my_py": {
          "type": "pinyin", //指定过滤器的类型为拼音插件（固定写法）
          "keep_full_pinyin": false, // 是否保留全拼（如：刘德华 -> liu, de, hua），false 表示不保留
          "keep_joined_full_pinyin": true, // 是否保留拼接在一起的全拼（如：刘德华 -> liudehua），true 表示保留
          "keep_original": true, // 是否保留原始中文词条（如：刘德华 -> 刘德华），true 表示保留
          "limit_first_letter_length": 16,// 限制首字母简拼的最大长度（防止生成过长的无用词条）
          "remove_duplicated_term": true,// 是否去除重复的词条（如：的的 -> de，true 表示去重）
          "none_chinese_pinyin_tokenize": false// 是否将非中文（如英文、数字）也按拼音规则切分，false 表示不切分，原样保留
        }
      }
    }
  }
}
```

## 使用自定义的分词器
在创建索引库时，在 `mapping`中使用自定义的分词器：

```json
PUT /test
{
  "settings": {
    "analysis": {
      "analyzer": {
        "my_analyzer": {
          "tokenizer": "ik_max_word",
          "filter": "my_py"
        }
      },
      "filter": {
        "my_py": {
          "type": "pinyin",
          "keep_full_pinyin": false,
          "keep_joined_full_pinyin": true,
          "keep_original": true,
          "limit_first_letter_length": 16,
          "remove_duplicated_term": true,
          "none_chinese_pinyin_tokenize": false
        }
      }
    }
  },
  "mappings": {
    "properties": {
      "name": {
        "type": "text",
        "analyzer": "my_analyzer"
      }
    }
  }
}
```



## 测试自定义的分词器
测试自定义的分词器，**第一种测试方式**：

```json
POST /test/_analyze
{
  "text": "老杜带你学编程",
  "analyzer": "my_analyzer"
}
```

**第二种测试方式：插入数据并搜索**

```json
POST /test/_doc/1
{
  "id": 1,
  "name": "期中考试"
}

POST /test/_doc/2
{
  "id": 2,
  "name": "其中有我"
}

GET /test/_search
{
  "query": {
    "match": {
      "name": "qizhong"
    }
  }
}
```

目前来看搜索结果还是正常的：

![](/images/bea935d8a51b1250.png)

## 搜索时不适合使用拼音分词器
拼音分词器适合在创建倒排索引时使用，在搜索时不适合。我们来测试一下：

```json
GET /test/_search
{
  "query": {
    "match": {
      "name": "期中考试快到了"
    }
  }
}
```

![](/images/459a560aa5497db2.png)



**什么原因导致的？**我们来看当时创建倒排索引的语句：

```json
POST /test/_doc/1
{
  "id": 1,
  "name": "期中考试"
}

POST /test/_doc/2
{
  "id": 2,
  "name": "其中有我"
}
```

在创建倒排索引时使用了**拼音分词器**，由于  **期中**  和  **其中**  拼音相同，最终在倒排索引中 `qizhong`这个拼音就对应了 `1`和 `2`两个文档。



**你在搜索时，例如：**

```json
GET /test/_search
{
  "query": {
    "match": {
      "name": "期中考试快到了"
    }
  }
}
```

它由于使用了拼音分词器，因此在进行分词时一定会分出来 `qizhong`这个拼音，这样去倒排索引中查询时，符合条件的文档是 `1`和 `2`，因此这两个文档就被查询出来了，导致了不精确。



**要解决这个问题也简单：只要设置创建倒排索引时使用拼音分词器，搜索时不使用：**

```json
#删除
DELETE /test

#重新创建
PUT /test
{
  "settings": {
    "analysis": {
      "analyzer": {
        "my_analyzer": {
          "tokenizer": "ik_max_word",
          "filter": "my_py"
        }
      },
      "filter": {
        "my_py": {
          "type": "pinyin",
          "keep_full_pinyin": false,
          "keep_joined_full_pinyin": true,
          "keep_original": true,
          "limit_first_letter_length": 16,
          "remove_duplicated_term": true,
          "none_chinese_pinyin_tokenize": false
        }
      }
    }
  },
  "mappings": {
    "properties": {
      "name": {
        "type": "text",
        "analyzer": "my_analyzer",
        "search_analyzer": "ik_smart"
      }
    }
  }
}

#再次搜索
GET /test/_search
{
  "query": {
    "match": {
      "name": "期中考试快到了"
    }
  }
}
```



**到这里为止，****我们只做到了一件事：就是让 Elasticsearch 能够把中文词条变成拼音词条，从而支持拼音搜索。**

# 自动补全
## 自动补全功能概述
**自动补全**是指用户输入前几个字符时，系统自动猜测并提示完整词句的功能。

**有什么用：**

+ **省打字**：输入几个字就能点选完整内容，提升效率
+ **引导用户**：提示相关热门词，帮用户快速定位想搜的内容
+ **减少错误**：纠正拼写、避免搜出无结果
+ **提升转化**：补全列表可当推荐位，引导流量到目标页面



![](/images/56e963c820cd5aac.png)

## DSL 实现自动补全查询
### 核心概念
Elasticsearch 提供了 `Completion Suggester`（完成建议器）查询来实现高效的自动补全功能。  
它的核心逻辑是：**匹配用户输入开头的词条，并快速返回结果。**

普通的 `match` 查询属于“完整词条匹配”的通用方案；而 `Completion Suggester` 是 ES 官方专门为自动补全设计的**专用方案**。

### 核心约束
为了获得极致的补全查询效率，ES 对参与补全的字段有严格的约束：

1. **字段类型必须是 **`completion`：  
不能是 `text`，也不能是 `keyword`。`completion` 是一种专门的数据类型。
2. **字段内容必须是多词条形成的数组**：  
不能直接存入一整句话，而是要把预期用户会搜索的多个词条作为一个数组存进去。

### 创建索引库（Mapping）
必须显式声明字段类型为 `completion`。

```json
#创建索引库
PUT /test
{
  "mappings": {
    "properties": {
      "title": {
        "type": "completion"
      }
    }
  }
}
```

### 写入示例数据
注意：`title` 字段的值是一个**数组**，包含了商品的多种可能搜索词。

```json
POST /test/_doc/1
{
  "title": ["华为手机", "Mate 60"]
}

POST /test/_doc/2
{
  "title": ["小米平板", "Pad 6"]
}

POST /test/_doc/3
{
  "title": ["联想电脑", "PadThink"]
}
```

### 自动补全查询语法
使用 `suggest` 进行查询，核心参数配置如下：

```json
# 自动补全查询
GET /test/_search
{
  "suggest": {
    "title_suggest": {          // 自定义的名称
      "text": "P",              // 用户输入的关键字
      "completion": {			// 指定自动补全的类型，一共有三种类型可选
        "field": "title",       // 指定参与补全查询的字段
        "skip_duplicates": true,// 跳过重复的文档
        "size": 10              // 获取前10条结果
      }
    }
  }
}
```

![](/images/bc38035ab40bd3ab.png)



# 拼音式自动补全功能
## 实现思路
1. 修改 `houses` 索引库结构，设置自定义拼音分词器
2. 索引库的 `name`、`address`、`all` 字段使用自定义分词器
3. 索引库添加一个新字段 `suggestion`，类型为 `completion` 类型，使用自定义的分词器
4. 给 `HouseDoc` 类添加 `suggestion` 字段，内容包含 `brand`、`business`，表示根据这两个字段进行自动补全。
5. 执行之前的测试程序，重新导入数据到 `houses`索引库

## 修改 houses 索引库结构
```json
DELETE /houses

PUT /houses
{
  "settings": {
    "analysis": {
      "analyzer": {
        "text_analyzer": { // 为text类型准备的自定义分词器
          "tokenizer": "ik_max_word",
          "filter": "my_py"
        },
        "completion_analyzer": { // 为 completion类型准备的自定义分词器
          "tokenizer": "keyword", // 不分词
          "filter": "my_py" // 只转拼音
        }
      },
      "filter": {
        "my_py": { // 定制拼音分词器
          "type": "pinyin",
          "keep_full_pinyin": false,
          "keep_joined_full_pinyin": true,
          "keep_original": true,
          "limit_first_letter_length": 16,
          "remove_duplicated_term": true,
          "none_chinese_pinyin_tokenize": false
        }
      }
    }
  },
  "mappings": {
    "properties": {
      "id": {
        "type": "keyword"
      },
      "name": {
        "type": "text",
        "analyzer": "text_analyzer",// 保存时用这个分词器
        "search_analyzer": "ik_smart", // 搜索时使用这个分词器
        "copy_to": "all"
      },
      "address": {
        "type": "text",
        "analyzer": "text_analyzer",// 保存时用这个分词器
        "search_analyzer": "ik_smart",// 搜索时使用这个分词器
        "copy_to": "all"
      },
      "price": {
        "type": "integer"
      },
      "score": {
        "type": "integer"
      },
      "brand": {
        "type": "keyword",
        "copy_to": "all"
      },
      "city": {
        "type": "keyword",
        "copy_to": "all"
      },
      "starName": {
        "type": "keyword"
      },
      "business": {
        "type": "keyword",
        "copy_to": "all"
      },
      "location": {
        "type": "geo_point"
      },
      "pic": {
        "type": "keyword",
        "index": false
      },
      "all": {
        "type": "text",
        "analyzer": "text_analyzer",// 保存时用这个分词器
        "search_analyzer": "ik_smart"// 搜索时使用这个分词器
      },
      "suggestion": { // 定义自动补全的字段
        "type": "completion",
        "analyzer": "completion_analyzer"
      }
    }
  }
}
```

## 修改 HouseDoc 实体类
`brand`和 `business`参与自动补全，当然，你可以再添加其他字段：

```java
package com.jkweilai.house.entity;

import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Arrays;
import java.util.List;

@Data
@NoArgsConstructor
public class HouseDoc {
    private Long id;
    private String name;
    private String address;
    private Integer price;
    private Integer score;
    private String brand;
    private String city;
    private String starName;
    private String business;
    private String location;
    private String pic;
    // 添加的属性
    private List&lt;String&gt; suggestion;

    public HouseDoc(House house) {
        this.id = house.getId();
        this.name = house.getName();
        this.address = house.getAddress();
        this.price = house.getPrice();
        this.score = house.getScore();
        this.brand = house.getBrand();
        this.city = house.getCity();
        this.starName = house.getStarName();
        this.business = house.getBusiness();
        this.location = house.getLatitude() + "," + house.getLongitude();
        this.pic = house.getPic();
        // 添加的代码
        this.suggestion = Arrays.asList(brand, business);
    }
}
```

## 重新导入数据并测试自动补全
执行测试程序：`HouseDocumentTest`的 `bulkDoc`方法，完成数据的导入。



**接下来测试基于拼音的自动补全是否好用：**

```json
GET /houses/_search
{
  "suggest": {
    "title_suggest": {
      "text": "ljz",
      "completion": {
        "field": "suggestion",
        "skip_duplicates": true,
        "size": 10
      }
    }
  }
}
```

**执行结果如下：**

![](/images/22ae005821a356c0.png)

## RestClient 实现自动补全
编写测试程序，代码如下：

```java
@Test
void test11() throws Exception {
    SearchResponse&lt;HouseDoc&gt; response = client.search(s -> s.index("houses")
            .suggest(suggest -> suggest.suggesters("title_suggest", fs -> fs.text("ljz")
                    .completion(cs -> cs.field("suggestion").skipDuplicates(true).size(10)))),
            HouseDoc.class);

    Map&lt;String, List&lt;Suggestion&lt;HouseDoc&gt;>> suggest = response.suggest();
    List&lt;Suggestion&lt;HouseDoc&gt;> titleSuggest = suggest.get("title_suggest");
    titleSuggest.forEach(suggestion -> {
        CompletionSuggest&lt;HouseDoc&gt; completion = suggestion.completion();
        List&lt;CompletionSuggestOption&lt;HouseDoc&gt;> options = completion.options();
        options.forEach(option -> {
            System.out.println(option.text());
        });
    });
```

# 数据同步
## 什么是数据同步
ES中的数据同步就是**将外部数据源（如MySQL）中的数据变更，通过某种机制（如MQ、Canal或业务代码双写）实时或定时地复制到ES中，以保证两者数据一致的过程。**

## 数据同步方案
### 第一种方案：服务之间调用的同步方案
用户在管理端**新增房屋**后，管理服务写入数据库并**调用房屋搜索服务对外提供的接口**，将数据同步写入 Elasticsearch，之后用户便可通过搜索服务提供的接口**查询**房屋信息。

**优点：**实现简单、实时性高；

**缺点：**业务耦合度高（需硬编码调用），缺乏失败重试机制时容易导致数据不一致。

![](/images/c54de4d4183fe3d9.png)

### 第二种方案：**基于消息队列的异步数据同步方案**
当用户发起新增房屋请求时，房屋管理服务（house-admin）首先将数据写入 MySQL 数据库，随后向消息队列（MQ）发送一条数据变更消息。房屋搜索服务（house-demo）作为消费者监听该队列，接收到消息后，将对应的房屋数据写入 Elasticsearch 索引库中，供后续搜索使用。

**优点：**服务解耦、异步削峰且可靠性高（消息可持久化重试）；

**缺点：**系统复杂度增加（需维护MQ），且存在一定的消息延迟，数据只能达到最终一致性。

![](/images/a747b0b8d23910ed.png)

### 第三种方案：**基于Canal的Binlog同步方案**
这是一种**基于数据库日志（Binlog）的增量同步方案**。

当房屋管理服务（house-admin）将数据写入 MySQL 时，Canal 伪装成 MySQL 的从库，实时监听并解析 MySQL 的 Binlog 变更日志；一旦捕获到新增或修改的数据，Canal 便将这些变更推送给房屋搜索服务（house-demo），由该服务将数据写入 Elasticsearch，从而实现 MySQL 与 ES 的自动数据同步。

**优点**：业务代码完全零侵入（彻底解耦）、实时性高且可靠性强；

**缺点**：架构复杂度最高（需额外维护Canal组件），且存在一定的同步延迟（最终一致性）。

![](/images/230984b63382acd6.png)

## 交换机 路由键 队列的设计
![](/images/948f34733c73bd26.png)

当 `house-admin` 执行增删改操作并成功写入 MySQL 后，会向自定义的 `house.exchange` 交换机发送消息，其中新增和修改携带 `house.save` 路由键，删除携带 `house.delete` 路由键；交换机根据预设的绑定规则，将 `house.save` 的消息精准路由到 `house.save.queue`，将 `house.delete` 的消息路由到 `house.delete.queue`；最后 `house-demo` 作为消费者分别监听这两个队列，按需执行 Elasticsearch 的索引覆盖或删除操作，从而实现数据库与搜索引擎的最终一致性，同时通过中间件达到了服务解耦和异步削峰的目的。

**在消费端声明队列、交换机、路由键。**

## 确认 RabbitMQ 已经安装
创建 docker 网络：

```shell
docker network create \
  --driver bridge \
  --subnet 172.16.0.0/16 \
  --gateway 172.16.0.1 \
  dajiankang
```

安装 RabbitMQ：

```shell
docker run -d --name mq \
  --net dajiankang --ip 172.16.0.13 \
  -p 5672:5672 \
  -p 15672:15672 \
  -e RABBITMQ_DEFAULT_USER=admin \
  -e RABBITMQ_DEFAULT_PASS=123456 \
  -e TZ=Asia/Shanghai \
  -m 450m \
  --restart unless-stopped \
  rabbitmq:3.13-management
```

## 实现 house-admin 服务（生产端）
创建 SpringBoot 项目：`house-admin`，版本采用 `3.5.0`

### `pom.xml`
```xml
&lt;?xml version="1.0" encoding="UTF-8"?&gt;

    &lt;modelVersion&gt;4.0.0&lt;/modelVersion&gt;
    
        &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
        &lt;artifactId&gt;spring-boot-starter-parent&lt;/artifactId&gt;
        &lt;version&gt;3.5.0&lt;/version&gt;
        &lt;relativePath/&gt;
    
    &lt;groupId&gt;com.example&lt;/groupId&gt;
    &lt;artifactId&gt;house-admin&lt;/artifactId&gt;
    &lt;version&gt;0.0.1-SNAPSHOT&lt;/version&gt;
    &lt;name&gt;house-admin&lt;/name&gt;
    &lt;description&gt;house-admin&lt;/description&gt;
    
        &lt;java.version&gt;21&lt;/java.version&gt;
    
    &lt;dependencies&gt;
        &lt;!-- Web --&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
            &lt;artifactId&gt;spring-boot-starter-web&lt;/artifactId&gt;
        &lt;/dependency&gt;
        &lt;!-- MyBatis-Plus --&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;com.baomidou&lt;/groupId&gt;
            &lt;artifactId&gt;mybatis-plus-spring-boot3-starter&lt;/artifactId&gt;
            &lt;version&gt;3.5.5&lt;/version&gt;
        &lt;/dependency&gt;
        &lt;!-- MySQL 驱动 --&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;com.mysql&lt;/groupId&gt;
            &lt;artifactId&gt;mysql-connector-j&lt;/artifactId&gt;
            &lt;scope&gt;runtime&lt;/scope&gt;
        &lt;/dependency&gt;
        &lt;!-- RabbitMQ --&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
            &lt;artifactId&gt;spring-boot-starter-amqp&lt;/artifactId&gt;
        &lt;/dependency&gt;
        &lt;!-- Lombok --&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;org.projectlombok&lt;/groupId&gt;
            &lt;artifactId&gt;lombok&lt;/artifactId&gt;
            &lt;optional&gt;true&lt;/optional&gt;
        &lt;/dependency&gt;
    &lt;/dependencies&gt;

    &lt;build&gt;
        
            
                &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
                &lt;artifactId&gt;spring-boot-maven-plugin&lt;/artifactId&gt;
            
        
    &lt;/build&gt;



```



### `src/main/resources/application.yml`
```yaml
server:
  port: 8081

spring:
  datasource:
    driver-class-name: com.mysql.cj.jdbc.Driver
    url: jdbc:mysql://localhost:3306/es?useUnicode=true&characterEncoding=utf-8&serverTimezone=Asia/Shanghai # 注意IP地址和数据库名
    username: root
    password: 123456   # 请替换为你的密码
  rabbitmq:
    host: localhost  # 注意IP地址
    port: 5672
    username: admin
    password: 123456   # 请替换为你的密码
    virtual-host: /

mybatis-plus:
  configuration:
    map-underscore-to-camel-case: true
  global-config:
    db-config:
      id-type: auto
```



### `src/main/java/com/example/houseadmin/HouseAdminApplication.java`
```java
package com.example.houseadmin;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@MapperScan("com.example.houseadmin.mapper")
public class HouseAdminApplication {
    public static void main(String[] args) {
        SpringApplication.run(HouseAdminApplication.class, args);
    }
}
```



### `src/main/java/com/example/houseadmin/constant/MqConstants.java`
```java
package com.example.houseadmin.constant;

public class MqConstants {

    /**
     * 交换机名称
     */
    public static final String HOUSE_EXCHANGE = "house.exchange";

    /**
     * 新增/修改 路由键
     */
    public static final String HOUSE_SAVE_ROUTING_KEY = "house.save";

    /**
     * 删除 路由键
     */
    public static final String HOUSE_DELETE_ROUTING_KEY = "house.delete";
}
```



### `src/main/java/com/example/houseadmin/entity/House.java`
```java
package com.example.houseadmin.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

@Data
@TableName("tb_house")
public class House {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String name;
    private String address;
    private Integer price;
    private Integer score;
    private String brand;
    private String city;
    private String starName;
    private String business;
    private String latitude;
    private String longitude;
    private String pic;
}
```



### `src/main/java/com/example/houseadmin/mapper/HouseMapper.java`
```java
package com.example.houseadmin.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.example.houseadmin.entity.House;

public interface HouseMapper extends BaseMapper&lt;House&gt; {
}
```



### `src/main/java/com/example/houseadmin/service/HouseService.java`
```java
package com.example.houseadmin.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.example.houseadmin.entity.House;

public interface HouseService extends IService&lt;House&gt; {

    boolean addHouse(House house);

    boolean updateHouse(House house);

    boolean deleteHouse(Long id);

    House getHouseById(Long id);
}
```



### `src/main/java/com/example/houseadmin/service/impl/HouseServiceImpl.java`
```java
package com.example.houseadmin.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.example.houseadmin.constant.MqConstants;
import com.example.houseadmin.entity.House;
import com.example.houseadmin.mapper.HouseMapper;
import com.example.houseadmin.service.HouseService;
import lombok.RequiredArgsConstructor;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Service
@RequiredArgsConstructor
public class HouseServiceImpl extends ServiceImpl&lt;HouseMapper, House&gt; implements HouseService {

    private final RabbitTemplate rabbitTemplate;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean addHouse(House house) {
        boolean saved = this.save(house);
        if (saved) {
            Long id = house.getId();
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    // 新增 -> house.save 路由键
                    rabbitTemplate.convertAndSend(
                            MqConstants.HOUSE_EXCHANGE,
                            MqConstants.HOUSE_SAVE_ROUTING_KEY,
                            id.toString()
                    );
                    System.out.println("【新增消息已发送】ID: " + id);
                }
            });
        }
        return saved;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateHouse(House house) {
        boolean updated = this.updateById(house);
        if (updated) {
            Long id = house.getId();
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    // 修改 -> house.save 路由键（与新增共用）
                    rabbitTemplate.convertAndSend(
                            MqConstants.HOUSE_EXCHANGE,
                            MqConstants.HOUSE_SAVE_ROUTING_KEY,
                            id.toString()
                    );
                    System.out.println("【修改消息已发送】ID: " + id);
                }
            });
        }
        return updated;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean deleteHouse(Long id) {
        boolean deleted = this.removeById(id);
        if (deleted) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    // 删除 -> house.delete 路由键
                    rabbitTemplate.convertAndSend(
                            MqConstants.HOUSE_EXCHANGE,
                            MqConstants.HOUSE_DELETE_ROUTING_KEY,
                            id.toString()
                    );
                    System.out.println("【删除消息已发送】ID: " + id);
                }
            });
        }
        return deleted;
    }

    @Override
    public House getHouseById(Long id) {
        return this.getById(id);
    }
}
```



### `src/main/java/com/example/houseadmin/controller/HouseController.java`
```java
package com.example.houseadmin.controller;

import com.example.houseadmin.entity.House;
import com.example.houseadmin.service.HouseService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/house")
@RequiredArgsConstructor
public class HouseController {

    private final HouseService houseService;

    /**
     * 1. 新增房屋  POST /house
     */
    @PostMapping
    public String addHouse(@RequestBody House house) {
        boolean success = houseService.addHouse(house);
        return success ? "新增成功" : "新增失败";
    }

    /**
     * 2. 修改房屋  PUT /house
     */
    @PutMapping
    public String updateHouse(@RequestBody House house) {
        boolean success = houseService.updateHouse(house);
        return success ? "修改成功" : "修改失败";
    }

    /**
     * 3. 删除房屋  DELETE /house/{id}
     */
    @DeleteMapping("/{id}")
    public String deleteHouse(@PathVariable Long id) {
        boolean success = houseService.deleteHouse(id);
        return success ? "删除成功" : "删除失败";
    }

    /**
     * 4. 查询房屋  GET /house/{id}
     */
    @GetMapping("/{id}")
    public House getHouseById(@PathVariable Long id) {
        return houseService.getHouseById(id);
    }
}
```



### 测试请求示例
**新增**

```text
POST http://localhost:8081/house
Content-Type: application/json

{
  "name": "测试阳光花园",
  "address": "上海市浦东新区测试路1号",
  "price": 500,
  "score": 45,
  "brand": "万科",
  "city": "上海",
  "starName": "5星",
  "business": "陆家嘴",
  "latitude": "31.2304",
  "longitude": "121.4737",
  "pic": "/img/1.jpg"
}
```

**修改**

```text
PUT http://localhost:8081/house
Content-Type: application/json

{
  "id": 1,
  "name": "测试阳光花园（改）",
  "address": "上海市浦东新区测试路2号",
  "price": 600,
  "score": 48,
  "brand": "万科",
  "city": "上海",
  "starName": "5星",
  "business": "陆家嘴",
  "latitude": "31.2304",
  "longitude": "121.4737",
  "pic": "/img/2.jpg"
}
```

**删除**

```text
DELETE http://localhost:8081/house/1
```

**查询**

```text
GET http://localhost:8081/house/1
```



## 实现 house-demo 服务（消费端）
### `pom.xml`
```xml
&lt;?xml version="1.0" encoding="UTF-8"?&gt;

    &lt;modelVersion&gt;4.0.0&lt;/modelVersion&gt;
    
        &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
        &lt;artifactId&gt;spring-boot-starter-parent&lt;/artifactId&gt;
        &lt;version&gt;3.5.0&lt;/version&gt;
        &lt;relativePath/&gt;
    
    &lt;groupId&gt;com.example&lt;/groupId&gt;
    &lt;artifactId&gt;house-demo&lt;/artifactId&gt;
    &lt;version&gt;0.0.1-SNAPSHOT&lt;/version&gt;
    &lt;name&gt;house-demo&lt;/name&gt;
    &lt;description&gt;house-demo&lt;/description&gt;
    
        &lt;java.version&gt;21&lt;/java.version&gt;
    
    &lt;dependencies&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
            &lt;artifactId&gt;spring-boot-starter-web&lt;/artifactId&gt;
        &lt;/dependency&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;com.baomidou&lt;/groupId&gt;
            &lt;artifactId&gt;mybatis-plus-spring-boot3-starter&lt;/artifactId&gt;
            &lt;version&gt;3.5.5&lt;/version&gt;
        &lt;/dependency&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;com.mysql&lt;/groupId&gt;
            &lt;artifactId&gt;mysql-connector-j&lt;/artifactId&gt;
            &lt;scope&gt;runtime&lt;/scope&gt;
        &lt;/dependency&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
            &lt;artifactId&gt;spring-boot-starter-amqp&lt;/artifactId&gt;
        &lt;/dependency&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
            &lt;artifactId&gt;spring-boot-starter-data-elasticsearch&lt;/artifactId&gt;
        &lt;/dependency&gt;
        &lt;dependency&gt;
            &lt;groupId&gt;org.projectlombok&lt;/groupId&gt;
            &lt;artifactId&gt;lombok&lt;/artifactId&gt;
            &lt;optional&gt;true&lt;/optional&gt;
        &lt;/dependency&gt;
    &lt;/dependencies&gt;

    &lt;build&gt;
        
            
                &lt;groupId&gt;org.springframework.boot&lt;/groupId&gt;
                &lt;artifactId&gt;spring-boot-maven-plugin&lt;/artifactId&gt;
            
        
    &lt;/build&gt;



```



### `src/main/resources/application.yml`
```yaml
server:
  port: 8082

spring:
  datasource:
    driver-class-name: com.mysql.cj.jdbc.Driver
    url: jdbc:mysql://localhost:3306/es?useUnicode=true&characterEncoding=utf-8&serverTimezone=Asia/Shanghai
    username: root
    password: 123456   # 请替换为你的 MySQL 密码
  rabbitmq:
    host: localhost # 注意IP地址
    port: 5672
    username: admin
    password: 123456
    virtual-host: /
    listener:
      simple:
        acknowledge-mode: manual      # 手动 ACK
        prefetch: 1                   # 每次拉取一条
  elasticsearch:
    uris: http://localhost:9200
    connection-timeout: 5s
    socket-timeout: 30s

mybatis-plus:
  configuration:
    map-underscore-to-camel-case: true
  global-config:
    db-config:
      id-type: auto
```



### `src/main/java/com/example/housedemo/HouseDemoApplication.java`
```java
package com.example.housedemo;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@MapperScan("com.example.housedemo.mapper")
public class HouseDemoApplication {

    public static void main(String[] args) {
        SpringApplication.run(HouseDemoApplication.class, args);
    }

}

```



### `src/main/java/com/example/housedemo/constant/MqConstants.java`
```java
package com.example.housedemo.constant;

public class MqConstants {

    /**
     * 交换机名称
     */
    public static final String HOUSE_EXCHANGE = "house.exchange";

    /**
     * 队列名称
     */
    public static final String HOUSE_SAVE_QUEUE = "house.save.queue";
    public static final String HOUSE_DELETE_QUEUE = "house.delete.queue";

    /**
     * 路由键
     */
    public static final String HOUSE_SAVE_ROUTING_KEY = "house.save";
    public static final String HOUSE_DELETE_ROUTING_KEY = "house.delete";
}
```



### `src/main/java/com/example/housedemo/config/RabbitMQConfig.java`
由消费端统一声明交换机、队列、绑定关系。两种绑定方式：

+ **第一种：**Bean 方式（我们这里选择这种方式）
+ **第二种：**注解方式

```java
package com.example.housedemo.config;

import com.example.housedemo.constant.MqConstants;
import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.Queue;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    /**
     * 声明 Direct 交换机
     */
    @Bean
    public DirectExchange houseExchange() {
        return new DirectExchange(MqConstants.HOUSE_EXCHANGE, true, false);
    }

    /**
     * 声明 save 队列
     */
    @Bean
    public Queue houseSaveQueue() {
        return new Queue(MqConstants.HOUSE_SAVE_QUEUE, true);
    }

    /**
     * 声明 delete 队列
     */
    @Bean
    public Queue houseDeleteQueue() {
        return new Queue(MqConstants.HOUSE_DELETE_QUEUE, true);
    }

    /**
     * 绑定 save 队列到交换机
     */
    @Bean
    public Binding houseSaveBinding() {
        return BindingBuilder.bind(houseSaveQueue())
                .to(houseExchange())
                .with(MqConstants.HOUSE_SAVE_ROUTING_KEY);
    }

    /**
     * 绑定 delete 队列到交换机
     */
    @Bean
    public Binding houseDeleteBinding() {
        return BindingBuilder.bind(houseDeleteQueue())
                .to(houseExchange())
                .with(MqConstants.HOUSE_DELETE_ROUTING_KEY);
    }
}
```



### `src/main/java/com/example/housedemo/entity/House.java`
对应 MySQL 表 `tb_house`，用于接收数据库查询结果。

```java
package com.example.housedemo.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

@Data
@TableName("tb_house")
public class House {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String name;
    private String address;
    private Integer price;
    private Integer score;
    private String brand;
    private String city;
    private String starName;
    private String business;
    private String latitude;
    private String longitude;
    private String pic;
}
```



### `src/main/java/com/example/housedemo/entity/HouseDoc.java`
对应 Elasticsearch 索引 `houses` 的文档结构。

```java
package com.example.housedemo.entity;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.elasticsearch.annotations.Document;

import java.util.List;

@Data
@Document(indexName = "houses")
public class HouseDoc {
    @Id
    private Long id;
    private String name;
    private String address;
    private Integer price;
    private Integer score;
    private String brand;
    private String city;
    private String starName;
    private String business;
    private String location;
    private String pic;
    private String all;
    private List&lt;String&gt; suggestion;
}
```



### `src/main/java/com/example/housedemo/mapper/HouseMapper.java`
```java
package com.example.housedemo.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.example.housedemo.entity.House;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface HouseMapper extends BaseMapper&lt;House&gt; {
}
```



### `src/main/java/com/example/housedemo/listener/HouseSyncListener.java`
核心消费者：监听两个队列，分别处理 ES 的 index 和 delete。

```java
package com.example.housedemo.listener;

import co.elastic.clients.elasticsearch.ElasticsearchClient;
import com.example.housedemo.constant.MqConstants;
import com.example.housedemo.entity.House;
import com.example.housedemo.entity.HouseDoc;
import com.example.housedemo.mapper.HouseMapper;
import com.rabbitmq.client.Channel;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.core.Message;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Arrays;

@Slf4j
@Component
@RequiredArgsConstructor
public class HouseSyncListener {

    private final HouseMapper houseMapper;
    private final ElasticsearchClient client;

    /**
     * 监听 save 队列：新增/修改 -> 查询 MySQL 全量数据 -> 覆盖写入 ES
     */
    @RabbitListener(queues = MqConstants.HOUSE_SAVE_QUEUE)
    public void handleSave(String houseIdStr, Message message, Channel channel) throws IOException {
        long deliveryTag = message.getMessageProperties().getDeliveryTag();
        try {
            Long houseId = Long.valueOf(houseIdStr);
            log.info("【消费-save】收到房屋ID: {}", houseId);

            House house = houseMapper.selectById(houseId);
            if (house == null) {
                log.warn("【消费-save】数据库中不存在该房屋, id={}", houseId);
                // 数据库都没有，ES 里也没必要存在，直接删除
                client.delete(d -> d.index("houses").id(houseId.toString()));
            } else {
                HouseDoc doc = convertToDoc(house);
                client.index(i -> i.index("houses")
                        .id(doc.getId().toString()).document(doc));
                log.info("【消费-save】已同步到 ES, id={}", houseId);
            }

            // 手动 ACK：成功消费
            channel.basicAck(deliveryTag, false);
        } catch (Exception e) {
            log.error("【消费-save】处理失败, message={}", houseIdStr, e);
            // 失败：拒绝且不重新入队（避免死循环），可配合死信队列
            channel.basicNack(deliveryTag, false, false);
        }
    }

    /**
     * 监听 delete 队列：删除 -> 从 ES 移除对应文档
     */
    @RabbitListener(queues = MqConstants.HOUSE_DELETE_QUEUE)
    public void handleDelete(String houseIdStr, Message message, Channel channel) throws IOException {
        long deliveryTag = message.getMessageProperties().getDeliveryTag();
        try {
            Long houseId = Long.valueOf(houseIdStr);
            log.info("【消费-delete】收到房屋ID: {}", houseId);

            client.delete(d -> d.index("houses").id(houseId.toString()));
            log.info("【消费-delete】已从 ES 删除, id={}", houseId);

            channel.basicAck(deliveryTag, false);
        } catch (Exception e) {
            log.error("【消费-delete】处理失败, message={}", houseIdStr, e);
            channel.basicNack(deliveryTag, false, false);
        }
    }

    /**
     * 数据库实体 -> ES 文档
     */
    private HouseDoc convertToDoc(House house) {
        HouseDoc doc = new HouseDoc();
        doc.setId(house.getId());
        doc.setName(house.getName());
        doc.setAddress(house.getAddress());
        doc.setPrice(house.getPrice());
        doc.setScore(house.getScore());
        doc.setBrand(house.getBrand());
        doc.setCity(house.getCity());
        doc.setStarName(house.getStarName());
        doc.setBusiness(house.getBusiness());
        doc.setLocation(house.getLatitude() + "," + house.getLongitude());
        doc.setPic(house.getPic());
        doc.setSuggestion(Arrays.asList(house.getBrand(), house.getBusiness()));
        return doc;
    }
}
```



### `src/main/java/com/example/housedemo/service/HouseSearchService.java`
```java
package com.example.housedemo.service;

import com.example.housedemo.entity.HouseDoc;

import java.util.List;

public interface HouseSearchService {

    /**
     * 根据关键字搜索房屋（匹配 name、brand、business）
     */
    List&lt;HouseDoc&gt; searchByKeyword(String keyword);
}
```



### `src/main/java/com/example/housedemo/service/impl/HouseSearchServiceImpl.java`
```java
package com.example.housedemo.service.impl;

import co.elastic.clients.elasticsearch.ElasticsearchClient;
import co.elastic.clients.elasticsearch.core.SearchResponse;
import co.elastic.clients.elasticsearch.core.search.Hit;
import com.example.housedemo.entity.HouseDoc;
import com.example.housedemo.service.HouseSearchService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class HouseSearchServiceImpl implements HouseSearchService {

    private final ElasticsearchClient client;

    @Override
    public List&lt;HouseDoc&gt; searchByKeyword(String keyword) {
        List&lt;HouseDoc&gt; result = new ArrayList<>();
        try {
            SearchResponse&lt;HouseDoc&gt; response = client.search(s -> s
                            .index("houses")
                            .query(q -> q
                                    .multiMatch(m -> m
                                            .query(keyword)
                                            .fields("name", "brand", "business")
                                    )
                            ),
                    HouseDoc.class
            );

            for (Hit&lt;HouseDoc&gt; hit : response.hits().hits()) {
                result.add(hit.source());
            }
        } catch (IOException e) {
            log.error("ES 搜索失败, keyword={}", keyword, e);
        }
        return result;
    }
}
```



### `src/main/java/com/example/housedemo/controller/HouseSearchController.java`
```java
package com.example.housedemo.controller;

import com.example.housedemo.entity.HouseDoc;
import com.example.housedemo.service.HouseSearchService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/search")
@RequiredArgsConstructor
public class HouseSearchController {

    private final HouseSearchService houseSearchService;

    /**
     * 关键字搜索房屋
     * GET /search?keyword=阳光
     */
    @GetMapping
    public List&lt;HouseDoc&gt; search(@RequestParam("keyword") String keyword) {
        return houseSearchService.searchByKeyword(keyword);
    }
}
```



### 测试流程
1. 启动 `house-demo`，登录 RabbitMQ 管理后台 `http://localhost:15672`，确认 `house.exchange`、`house.save.queue`、`house.delete.queue` 都已创建并绑定。
2. 启动 `house-admin`，调用 `POST /house` 新增一条数据。
3. 观察 `house-demo` 控制台日志，应打印 `【消费-save】已同步到 ES, id=xxx`。
4. 用 `GET http://localhost:8082/search?keyword=测试阳光` 验证 ES 搜索效果。
5. 调用 `DELETE /house/{id}`，观察日志打印 `【消费-delete】已从 ES 删除, id=xxx`。

# ES 集群
## ES 集群的结构
单机 Elasticsearch 在数据存储上面临两个根本性挑战：**海量数据存储**与**单点故障**。

+ **解决海量数据存储**：通过**分片（Shard）**机制，将索引从逻辑上切分为多个分片，并分布到不同节点上存储，实现水平扩展。
+ **解决单点故障**：通过**副本（Replica）**机制，将同一分片的数据备份到其他节点上。当主分片所在节点故障时，副本可自动晋升为主分片，保障服务可用性与数据安全。



![](/images/5bbc7d047aaa2f9b.png)

## 获取 docker 镜像
集群我们使用 docker 方式模拟，创建三个 docker 容器，先拉取镜像吧：

```shell
docker pull elasticsearch:8.19.21
```

## 修改 Linux 内核参数
**在 Linux 上把 **`**vm.max_map_count**`** 调大到 262144 并使其生效，满足 ES 启动的硬性要求。**

**因为 ES 底层用 mmap 大量读写索引文件，默认的 **`**vm.max_map_count=65530**`** 不够用，必须调大到 262144 才能正常启动。**

```bash
vi /etc/sysctl.conf
```

**添加下面的内容：**

```bash
vm.max_map_count=262144
```

**然后执行命令，让配置生效：**

```bash
sysctl -p
```

## 编写docker-compose.yml
就在主目录下新建文件 `docker-compose.yml`，提供以下配置。

**用 Docker 启动一个 3 节点的 Elasticsearch 8.19.21 集群**，三个节点在同一 Docker 网络里互相发现、组成集群，对外分别暴露 9200、9201、9202 端口。

```yaml
services:
  es01:
    image: elasticsearch:8.19.21          # ES 8.19.21 镜像
    container_name: es01
    environment:
      - node.name=es01                    # 节点名
      - cluster.name=es-docker-cluster    # 集群名（三节点一致）
      - discovery.seed_hosts=es02,es03    # 启动时发现的节点
      - cluster.initial_master_nodes=es01,es02,es03  # "首次启动时谁有资格当老大"的候选名单
      - "ES_JAVA_OPTS=-Xms256m -Xmx256m"  # JVM 堆 256m
      - xpack.security.enabled=false      # 关闭安全认证
      - xpack.security.http.ssl.enabled=false         # 关闭 HTTP SSL
      - xpack.security.transport.ssl.enabled=false    # 关闭节点间 SSL
    volumes:
      - data01:/usr/share/elasticsearch/data
    ports:
      - 9200:9200
    networks:
      - elastic

  es02:
    image: elasticsearch:8.19.21
    container_name: es02
    environment:
      - node.name=es02
      - cluster.name=es-docker-cluster
      - discovery.seed_hosts=es01,es03
      - cluster.initial_master_nodes=es01,es02,es03
      - "ES_JAVA_OPTS=-Xms256m -Xmx256m"
      - xpack.security.enabled=false
      - xpack.security.http.ssl.enabled=false
      - xpack.security.transport.ssl.enabled=false
    volumes:
      - data02:/usr/share/elasticsearch/data
    ports:
      - 9201:9200
    networks:
      - elastic
    depends_on:
      - es01                              # 等 es01 启动

  es03:
    image: elasticsearch:8.19.21
    container_name: es03
    environment:
      - node.name=es03
      - cluster.name=es-docker-cluster
      - discovery.seed_hosts=es01,es02
      - cluster.initial_master_nodes=es01,es02,es03
      - "ES_JAVA_OPTS=-Xms256m -Xmx256m"
      - xpack.security.enabled=false
      - xpack.security.http.ssl.enabled=false
      - xpack.security.transport.ssl.enabled=false
    volumes:
      - data03:/usr/share/elasticsearch/data
    ports:
      - 9202:9200
    networks:
      - elastic
    depends_on:
      - es01                              # 等 es01 启动

volumes:
  data01:
    driver: local        # 本地卷，持久化 es01 数据
  data02:
    driver: local        # 本地卷，持久化 es02 数据
  data03:
    driver: local        # 本地卷，持久化 es03 数据

networks:
  elastic:
    driver: bridge       # bridge 网络，三节点互通
```

`**depends_on**`** 能避免三个容器同时抢启动导致集群初始化混乱**

****

**执行容器编排：**

```shell
docker compose up -d
```

**也可以查看每个节点的日志：**

```shell
docker logs -f es01

docker logs -f es02

docker logs -f es03
```

到此，ES 集群就创建完毕了。

## ES 集群监控
Kibana 虽然可以监控 ES 集群，但新版本依赖 ES 的 X-Pack 功能，配置较为繁琐。

因此，推荐使用 Cerebro 来监控 ES 集群状态。

它轻量、开箱即用、不依赖 X-Pack，非常适合日常运维。官方地址：[https://github.com/lmenezes/cerebro](https://github.com/lmenezes/cerebro)



**下载 zip：**

![](/images/97f2aeee81e454dc.png)



**解压后，打开 bin 目录，找到 **`**cerebro.bat**`**文件，用文本编辑器打开它：**

Cerebro 0.9.4 能原生支持 JDK 8 和 JDK 11，当前我们的 JDK21 环境太高了。

找到 `set _JAVA_OPTS=!_JAVA_OPTS! !_JAVA_PARAMS!` 这一行，在它**下面**添加新的一行：

```shell
set _JAVA_OPTS=!_JAVA_OPTS! --add-opens java.base/java.lang=ALL-UNNAMED --add-opens java.base/java.util=ALL-UNNAMED --add-opens java.base/java.lang.reflect=ALL-UNNAMED --add-opens java.base/java.net=ALL-UNNAMED --add-exports java.base/sun.net.www.protocol.file=ALL-UNNAMED --add-exports java.base/sun.net.www.protocol.jar=ALL-UNNAMED
```

****

**双击：**

![](/images/ffca3b2619527a5b.png)

![](/images/579dc2601bcf3b16.png)



**打开浏览器访问：**[**http://localhost:9000/**](http://localhost:9000/)

![](/images/0a26004f9938441d.png)

![](/images/3eb22f2bcbd6162a.png)



## 指定分片数量和副本数量
在创建索引库的时候，指定分片数量和副本数量

**第一种方式：**

```json
PUT /products
{
  "settings": {
    "number_of_shards": 3, // 分片数量
    "number_of_replicas": 1 // 副本数量
  },
  "mappings": {
    "properties": {
      // mapping映射定义 ...
    }
  }
}
```

**第二种方式：使用 cerebro**

![](/images/03c78172d1f2fe2a.png)

![](/images/f99ccc852ca6721a.png)



![](/images/1b4e11a43a27655f.png)

## 集群中节点的角色
ES8.x 为集群的节点准备了 11 个角色，可以通过以下接口查看集群中各个节点拥有的角色：

```shell
curl -s "http://192.168.48.200:9200/_cat/nodes?v&h=name,ip,node.role,roles&full_id=true"
```

执行结果如下：

![](/images/d88009e253452016.png)

以上执行结果中 `cdfhilmrstw`就是 11 个角色的首字母，可以看到当前集群中每个 ES 节点都具备了**全量角色**，表示每个节点什么事儿都能做，全能的。



**这 11 个角色，每个角色的能力如下：**

| **角色** | **能力（这个角色能干啥）** |
| --- | --- |
| `master` | 管理集群元数据（索引、分片、节点上下线），有资格竞选主节点。 |
| `data` | 通用数据节点，负责存储数据、执行读写、搜索和聚合。 |
| `data_content` | 存储内容数据（文档、索引数据），适合普通业务数据。 |
| `data_hot` | 存储热数据（最近写入、频繁访问的数据），性能要求高。 |
| `data_warm` | 存储温数据（较少访问但仍在使用的数据），性能要求中等。 |
| `data_cold` | 存储冷数据（很少访问的历史数据），性能要求低但存储量大。 |
| `data_frozen` | 存储冻结数据（几乎不访问的数据），基于可搜索快照，成本最低。 |
| `ingest` | 执行写入前的预处理管道（Pipeline），对数据做转换、过滤、富化。 |
| `ml` | 运行机器学习任务（异常检测、预测等）。 |
| `transform` | 运行数据转换任务，把源索引聚合成新索引。 |
| `remote_cluster_client` | 作为跨集群搜索（CCS）或跨集群复制的客户端，能连接远程集群。 |


**为什么要分这么多角色？主要还是职责分离，让集群中不同的节点承担不同的职责。一个职责=不同的角色的组合。**

**我们当前集群中每个节点都具有全量角色，在实际生产环境下这是不可取的。**

****

大集群里，如果不分角色，所有节点都干所有事，会出问题：

+ master 节点如果还要存数据，数据读写压力一大，主节点选举变慢，集群管理卡顿
+ data 节点如果还兼顾请求转发，CPU 会被聚合计算吃掉，写入会变慢

## 集群中常见的职责划分方式
不同的角色组合在一起就是一个职责，常见的职责划分是以下四个：

| **职责** | **要干的事儿** |
| --- | --- |
| master 节点 | 只管集群管理，不存数据，轻装上阵（**无分片**） |
| data 节点 | 只管存数据、读写、搜索（**只有 data 节点才有分片**） |
| ingest 节点 | 只管写入前预处理（**一般预处理在 Java 代码中控制，因此很少用**） |
| coordinating 节点 | 只做请求转发和结果聚合，不存数据（**无分片**） |


**如何指定职责？在 **`**docker-compose.yml**`**中指定，****每个 ES 服务的 **`**environment**`** 里加上一行：**

```yaml
environment:
  - node.roles=master        # 这个节点只当 master
```

```yaml
environment:
  - node.roles=data,ingest   # 这个节点既存数据又做预处理
```

```yaml
environment:
  - node.roles=[]            # 这个节点是 coordinating，什么角色都不配
```

## 生产环境下的集群架构
![](/images/02e5c0c2a23f19ab.png)

**生产环境下的 Elasticsearch 集群架构**，按职责将节点分为三层：最上方是客户端请求入口，请求首先到达 **Coordinating 层**（协调节点），由它负责接收请求、转发和最终结果聚合，自身不存储任何分片；随后请求被转发到 **Data 层**（数据节点），所有分片的存储、读写和搜索都在这一层完成；最底部是 **Master 层**（主节点），它不存数据、不处理读写，只负责集群元数据管理、索引创建、分片分配和节点上下线，Data 层的节点会定期向 Master 上报心跳和状态。整个架构通过**职责分离**让各层各司其职，避免管理任务被数据读写拖慢，从而保证集群在大规模场景下依然稳定、高效、可扩展。

## 集群脑裂问题
![](/images/60d7b3aae5e70067.png)

脑裂是指：**集群因为网络分区（网络不通就会进行网络分区，把原本一个集群切成了几个互相联系不上的“孤岛”），分裂成两个或多个独立的"子集群"，每个子集群都选出了自己的 master 节点**，导致集群出现两个"主节点"，数据写入冲突、分片分配混乱。



**脑裂是怎么发生的？以 3 个 master 候选节点为例：**

1. 节点 A、B、C 组成集群，A 是 master。
2. 网络故障，A 和 B、C 之间断了，但 B 和 C 之间通。
3. **B、C 重新选主**，选出 B 当新 master。
4. **A 却以为自己还是 master**，继续接受写入。
5. 结果：**A 和 B 都认为自己是 master，集群脑裂**。



**ES8 是如何解决脑裂问题的？**

ES 8 是通过内置的 **Raft 共识算法**，并严格遵循**多数派（Quorum）自动投票机制**，从设计根源上彻底规避了脑裂问题，核心是三条：

1. **自动计算法定人数**：N 个候选主节点，需得票 `floor(N/2) + 1` 才能当选（3 节点需 2 票，5 节点需 3 票）。
2. **强制多数派**：只有凑够多数票的分区才能选出新主，少数派分区选不出来，自动作废。
3. **主节点自我降级**：当主节点发现自己联系不上足够多的候选节点时，主动放弃 master 身份，而不是继续硬撑。

**结果：任意时刻集群最多只有一个合法 master，从根源上杜绝脑裂。**

****

**我们把所有的可能情况捋一下：**

| **情况** | **参与投票的节点数** | **能否选出 master** |
| --- | --- | --- |
| 3 个节点都正常 | 3 | 能（票数足够） |
| 挂掉 1 个，剩 2 个 | 2 | 能（刚好够 2 票） |
| 挂掉 2 个，剩 1 个 | 1 | 不能（凑不够 2 票），集群停止工作，也等于避免了脑裂。 |
| 网络分区成 1 + 2 | 2 的那侧能，1 的那侧不能 | 只有 2 的那侧合法选出 master |


**3 节点集群，法定人数是 2；只要至少有 2 个节点能互相通信并投票，才能选出 master；只剩 1 个节点时，无法选主，集群停止服务，从而避免脑裂。**

****

**在生产环境下，候选主节点（master-eligible）的数量建议用奇数（3、5、7），data 节点、coordinating 节点数量不受奇数限制。偶数完全可以运行，也不会脑裂；只是容错能力和比它小 1 的奇数一样，白白多花一台机器，所以生产环境推荐用奇数（3、5、7）**

**容错能力 = 集群最多能挂掉几个候选主节点，还能正常选出 master、继续提供服务。**

**4 台和 3 台的容错能力一样，都是"最多挂 1 台"。**

## 集群下的新增流程
之前创建了一个 `laodu`的索引库，就在这个索引库中插入文档吧：**没有 mapping 也能插文档，ES 会自动推断字段类型（动态映射）**

****

**用 apipost 工具进行测试：**

[http://192.168.28.200:9200/laodu/_doc/1](http://192.168.28.200:9200/laodu/_doc/1)

```json
{
    "name":"这是第1个名字"
}
```



[http://192.168.28.200:9200/laodu/_doc/2](http://192.168.28.200:9200/laodu/_doc/2)

```json
{
    "name":"这是第2个名字"
}
```



[http://192.168.28.200:9200/laodu/_doc/3](http://192.168.28.200:9200/laodu/_doc/3)

```json
{
    "name":"这是第3个名字"
}
```



[http://192.168.28.200:9200/laodu/_search](http://192.168.28.200:9200/laodu/_search)

```json
{
    "explain": true, // 这个参数可以列出数据在哪个分片上。
    "query": {
        "match_all": {}
    }
}
```

通过测试可以看出，虽然都是在 `9200`端口上执行的操作，但是数据最终被均匀的插入到不同的分片上了。

****

**原理如下：**

新增文档时，为保证数据均衡，需将其分散到不同分片。那么，Coordinating Node（协调节点）如何决定文档该存入哪个分片？

Elasticsearch 通过哈希算法来计算：

```text
shard = hash(_routing) % number_of_shards
```

**说明：**

+ `_routing` 默认取文档的 ID。
+ 该算法与分片数量直接相关，因此索引库一旦创建，分片数量便无法修改。



**为什么不能修改分片数量？因为你除了存之外，还要查呢。**

**因为路由公式 **`**hash(_routing) % number_of_shards**`** 里的除数（分片数）一旦变了，所有文档算出来的分片位置都会变，之前存好的数据就找不到了。**

## 集群下的查询流程
在集群环境下，为什么我们从任何一个节点上都能查询到完整的数据？原理如下：



**根据 ID 查询（GET /index/_doc/id）的原理：**

1. **Coordinating Node 收到请求**，用公式 `shard = hash(id) % 分片数` 算出文档在哪个分片。
2. **直接路由到那个分片**（主分片或副本都可以）。
3. 该分片返回文档，**Coordinating Node 直接返回给客户端**。

**特点：只查一个分片，快。**



**match_all 查询（搜全部）的原理：**

1. **Coordinating Node 收到请求**，因为要搜全部，**向所有分片都发查询请求**。
2. 每个分片**各自查询本地数据**，返回自己的结果。
3. **Coordinating Node 汇总所有分片的结果**，做排序、分页，最终返回给客户端。

**特点：查所有分片，需要合并结果。**



## 集群下的故障转移
ES 集群有很强的故障转移功能。我们可以测试一下。当前是这样的：

![](/images/1426ef66297e2686.png)

**我们让 **`**es02**`**宕机：**`**docker compose stop es02**`**，你会看到：**

**虽然 es02 节点宕机了，数据丢失了，但是其他节点仍然保留着 es02 节点的副本数据，所以剩下的两个健康节点 es01 和 es03 仍然可以保持 6 个分片。**

![](/images/ba6f7ed5d505be5b.png)

**我们再让 **`**es02**`**启动：**`**docker compose start es02**`**，再看：**

**当 es02 恢复之后，会将 es01 和 es03 上的最新分片覆盖 es02 上的老分片。故障自动转移就是这样实现的。**

![](/images/5443238063cbc085.png)

****
