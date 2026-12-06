---
title: "集成RAG"
---

# RAG 是什么、有什么用
## 一句话定义
**RAG（Retrieval-Augmented Generation，检索增强生成）= 大模型 + 外部知识库**，让 AI 在回答问题前先去"查资料"，再结合资料生成答案。

**MCP 让 AI 能"操作"系统（查订单、下单、预约），RAG 让 AI 能"回答"知识（体检须知、医学术语），一个管做事，一个管答题。**

****

**通俗的比喻：**

+ 没有 RAG 的大模型 = **闭卷考试**（只能靠记忆）
+ 有 RAG 的大模型 = **开卷考试**（可以翻书查资料）

## RAG 是一种技术架构
MCP 是一种标准的通信协议，**RAG 是一种技术架构，不是协议**。

"架构"这个词听起来很玄，其实就是**"各个部件怎么组合、怎么协作"**的意思。

RAG 之所以叫"技术架构"，是因为它规定了**几个部件怎么配合**：

```text
---------------------离线阶段（服务器启动阶段）-------------------------------
1.搜索系统中提供的所有xxx.txt文件
2.将所有的xxx.txt文件进行切分，切分之后的每个子文档转换成向量（同样也需要使用Embedding模型），存储到向量数据库当中。

---------------------在线阶段（用户已经上场了）-----------------------------
用户提问：体检前一天需要注意什么？
   ↓
【部件1】Embedding 模型 → 把问题转成向量
   ↓
【部件2】向量数据库 → 检索相似内容
   ↓
【部件3】提示词模板 → 把检索结果和问题拼在一起
   ↓
【部件4】大模型 → 基于增强提示词生成回答
```

## 为什么需要 RAG
| **大模型的局限** | **RAG 如何解决** |
| --- | --- |
| 训练数据有截止日期，不知道最新信息 | 从实时知识库检索最新内容 |
| 不知道企业内部信息 | 接入企业私有文档 |
| 可能"编造"答案（幻觉） | 基于检索到的真实资料回答 |
| 微调成本高、周期长 | 只需更新知识库，无需重新训练 |


**幻觉 = 大模型一本正经地胡说八道——它不知道答案，但会"编"一个听起来很合理的答案给你。**

**RAG 的核心思想就是"先查资料，再回答问题"，用检索到的真实内容来增强大模型的生成，从而降低幻觉、提升准确性。**

## RAG 工作流程
| **步骤** | **名称** | **作用** |
| --- | --- | --- |
| ① | **检索（Retrieval）** | 从知识库找到相关内容 |
| ② | **增强（Augmented）** | 把检索结果和问题组合成增强提示词 |
| ③ | **生成（Generation）** | 大模型基于增强提示词生成回答 |


**RAG 的名字就是这三步的缩写：**

**R**etrieval（检索）+ **A**ugmented（增强）+ **G**eneration（生成）



**稍微展开一点**

**① 检索（Retrieval）**

```text
用户问题 → Embedding 模型 → 向量
                              ↓
                     向量数据库检索
                              ↓
                     找到 Top-K 相关文档
```

**关键**：不是关键词匹配，是**语义相似度**匹配。

**② 增强（Augmented）**

```text
把检索到的文档 + 用户问题组合成新的提示词：

"基于以下资料回答问题：
【资料1】体检前一天请清淡饮食...
【资料2】体检当天请空腹...
【问题】体检前一天要注意什么？"
```

**关键**：这一步是"增强"——给大模型补充了它不知道的知识。

**③ 生成（Generation）**

```text
增强提示词 → 大模型 → 基于资料生成回答
```

**关键**：大模型不再靠"记忆"回答，而是基于"资料"回答。



**完整流程图**

```text
用户提问
   │
   ▼
① 检索 ─── Embedding 模型 → 向量数据库 → 找到相关文档
   │
   ▼
② 增强 ─── 相关文档 + 用户问题 → 增强提示词
   │
   ▼
③ 生成 ─── 增强提示词 → 大模型 → 精准回答
   │
   ▼
用户看到答案
```

# RAG 架构中的 5 个核心部件
**RAG 的流程大致分为两个阶段：离线阶段、在线阶段**

**离线阶段**：系统启动时提前把文档切分、向量化、存入向量库，用户还没上场。

**在线阶段**：用户每次提问时实时把问题向量化、检索知识库、增强提示词、交给大模型生成回答。

## 五个核心部件如下
| **编号** | **部件** | **作用** | **属于哪一阶段** |
| --- | --- | --- | --- |
| **1** | **Embedding 模型** | 把文本转成向量 | 离线 + 在线都用 |
| **2** | **向量数据库** | 存储向量、检索相似内容 | 离线存 / 在线查 |
| **3** | **提示词模板** | 把检索结果和问题拼成增强提示词 | 在线 |
| **4** | **大模型** | 基于增强提示词生成回答 | 在线 |
| **5** | **文档加载器 + 切分器** | 把原始文档读进来、切成小块 | 离线 |


```text
【离线】索引阶段：
    文档加载 → 切分 → Embedding → 存入向量库
    （这一步必须先做完，否则无库可检）

【在线】用户提问时：

用户提问
   ↓
【1】Embedding 模型 → 把问题转成向量
   ↓
【2】向量数据库 → 检索相似内容
   ↓
【3】提示词模板 → 把检索结果和问题拼在一起
   ↓
【4】大模型 → 基于增强提示词生成回答
```

## **文档加载器 + 切分器**
### 为什么需要"文档加载器"
**原始文档格式五花八门，你的知识库可能是：**

| **格式** | **例子** |
| --- | --- |
| **TXT** | 纯文本 |
| **PDF** | 体检手册、报告模板 |
| **Word** | 内部文档 |
| **Excel** | 套餐价目表 |
| **HTML** | 网页内容 |
| **Markdown** | 技术文档 |


**计算机不能直接读 PDF、Word**——它们内部有复杂格式（字体、图片、表格、排版）。

**文档加载器做什么：把各种格式的文档，统一转成纯文本。**

```text
PDF 文件 → [文档加载器] → 纯文本 "体检当天请空腹..."
Word 文件 → [文档加载器] → 纯文本 "体检报告 5 天寄出..."
网页     → [文档加载器] → 纯文本 "公司地址在..."
```

**这一步解决了"格式不统一"的问题。**

### 为什么需要"切分器"
**问题 1：大模型有输入长度限制**

大模型一次能处理的文本有上限（token 数限制）。**但一篇 PDF 可能有几万字，直接塞进去会超限。**

| **模型** | **上下文窗口** |
| --- | --- |
| DeepSeek | 64K token |
| GPT-5 | 128K token |


****

**问题 2：向量库检索需要"小块"**

RAG 的核心是"检索最相似的文本"。**如果整篇文章存成一个向量，检索就失去了精度**：

```text
问题："体检前能吃饭吗？"

如果整个 5 万字文档是一个向量 → 检索出的还是整篇文档
                                    ↓
                              信息太多，大模型抓不住重点
```



**问题 3：切得太大 vs 切得太小（所以要有"合适的切分粒度"。）**

| **切分大小** | **问题** |
| --- | --- |
| **太大** | 检索到的内容包含太多无关信息，大模型被干扰 |
| **太小** | 语义不完整，检索到的句子缺上下文 |


## **Embedding 模型**
### Embedding 是什么
**Embedding 翻译为"嵌入【把文字"嵌"到向量空间里的动作】"，工程里更常说"向量化"——指把文字转成一串数字（向量）的过程。**

**Embedding = 把文本（或图片、音频等）变成一串数字，让计算机能计算它们之间的语义相似度。（空间上的点距离越近相似度越高）**

**因为计算机只懂数字，不懂语义；Embedding 就是把"语义"翻译成"数字"，让计算机能算、能比、能检索。**

| **文本** | **Embedding 后（简化示意）** |
| --- | --- |
| "体检当天请空腹" | `(0.21, 0.83, -0.15, ...)` |
| "体检当天不能吃东西" | `(0.23, 0.81, -0.12, ...)` |
| "体检报告 5 天寄出" | `(-0.51, 0.12, 0.78, ...)` |


**向量就是一组有序的数字，可以理解成多维空间里的一个"坐标点"或"带方向的箭头"。**

| **向量** | **维度** |
| --- | --- |
| `(1)` | 1 维 |
| `(1, 2)` | 2 维 |
| `(1, 2, 3)` | 3 维 |
| `(1, 2, 3, 4)` | 4 维 |
| `(0.21, 0.83, -0.15, ...)` | 512 维 |


### Embedding 模型
**Embedding 模型 = 专门把文字（或图片等）转成向量的 AI 模型。**

**它就是一个"翻译器"——输入是文本，输出是一串数字（向量）。**

```text
输入："体检当天请空腹"
   ↓
【Embedding 模型】
   ↓
输出：(0.21, 0.83, -0.15, ..., 0.42)   ← 512 个数字
```

****

**核心特点如下：**

| **特点** | **说明** |
| --- | --- |
| **语义相近 → 向量相近** | "体检当天请空腹" 和 "体检当天不能吃东西" 转出的向量很接近 |
| **固定维度** | 每个模型输出维度固定（如 512、768、1024） |
| **可以跨语言** | "苹果" 和 "apple" 向量也接近 |


**"苹果" 和 "apple" 向量接近，是因为 Embedding 模型在多语言语料上训练过，学到了这两个词指的是同一个概念，所以把它们映射到向量空间里相近的位置。****模型训练**** = 喂数据 + 让模型试错 + 根据错误调整参数，反复几百万次。**

****

**常见的 Embedding 模型如下：**

| **模型** | **出品方** | **特点** |
| --- | --- | --- |
| **text-embedding-v3** | 阿里百炼 | 中文效果好 |
| **embedding-3** | 智谱 | 国产 |
| **BGE-M3** | 智源 | 开源，可本地部署 |
| **text-embedding-3-small** | OpenAI | 效果好但需代理 |


**DeepSeek 确实不带 Embedding 模型，我们这里选择****阿里百炼大模型****。**



## **向量数据库**
**向量数据库的核心是"相似度检索"——在百万级向量里毫秒级找到最像的那几条，这是普通数据库做不到的。**

**常见向量数据库包括两种：专用型、扩展型**

| **数据库** | **类型** | **一句话说明** |
| --- | --- | --- |
| **Redis** | **扩展型** | Redis + RediSearch 扩展，内存级速度 |
| **pgvector** | **扩展型** | PostgreSQL 扩展，已有 PG 就用它，SQL 直接查 |
| **Elasticsearch** | **扩展型** | 搜索引擎 + 向量字段，天然支持混合检索 |
| **Milvus** | **专用型** | 国产开源，十亿级规模，功能最全 |
| **Qdrant** | **专用型** | Rust 编写，性能强，部署简单 |
| **Chroma** | **专用型** | 轻量嵌入式，适合开发/原型 |


## **提示词模板**
**提示词模板是"拼接器"——把检索到的资料和用户问题按固定格式拼成一段完整的提示词，让大模型知道"基于这些资料回答问题"。**

## **大模型**
**大模型在 RAG 里负责"最后一步"——把检索到的资料和用户问题一起读进去，生成最终的自然语言回答。**

**我们项目中选择使用 **`**deepseek**`**。**

# 项目中哪些功能需要 RAG
## 当前 AI 健康助手的能力边界
| **用户问** | **现在能回答吗** | **原因** |
| --- | --- | --- |
| "帮我查订单" | ✅ 能 | 通过 MCP 查数据库（动态数据） |
| "体检前要注意什么？" | ❌ 不能 | 这是**静态知识**，不在数据库 |
| "甲胎蛋白是查什么的？" | ❌ 不能 | 这是**医学术语** |
| "血糖偏高怎么调理？" | ❌ 不能 | 这是**专业知识** |
| "入职体检一般查哪些？" | ❌ 不能 | 这是**行业知识** |


## 结论
**MCP 解决"操作业务"，RAG 解决"回答问题"。两者互补。**

RAG 可以让 AI 助手回答：

+ 体检须知（空腹、注意事项）
+ 套餐项目解释（医学术语通俗化）
+ 报告解读（指标含义）
+ 健康建议（基于专业知识）

# 大健康项目集成 RAG
## 添加依赖
在 `pom.xml` 中添加：

```xml
&lt;!-- RAG 核心依赖 --&gt;
&lt;dependency&gt;
    &lt;groupId&gt;org.springframework.ai&lt;/groupId&gt;
    &lt;artifactId&gt;spring-ai-advisors-vector-store&lt;/artifactId&gt;
    &lt;version&gt;1.1.8&lt;/version&gt;
&lt;/dependency&gt;
&lt;!-- 文档解析（支持 PDF、Word、TXT） --&gt;
&lt;dependency&gt;
    &lt;groupId&gt;org.springframework.ai&lt;/groupId&gt;
    &lt;artifactId&gt;spring-ai-tika-document-reader&lt;/artifactId&gt;
    &lt;version&gt;1.1.8&lt;/version&gt;
&lt;/dependency&gt;
```

## 准备知识库文档
在项目根目录创建 `knowledge/` 文件夹（**和 src 同级目录**），放入知识文件：

```text
knowledge/
├── 体检须知.txt
├── 套餐说明.txt
├── 医学术语表.txt
├── 常见问题.txt
├── 报告解读指南.txt
├── 健康建议.txt
├── 营养指导.txt
└── 疾病预防.txt
```

### 文件 1：`knowledge/体检须知.txt`
```text
体检须知

【体检前一天】
1. 请保持清淡饮食，避免油腻、辛辣、高糖食物。
2. 禁止饮酒，禁止熬夜。
3. 晚上8点以后不再进食，可少量饮水。
4. 避免剧烈运动，保证充足睡眠。
5. 如需进行粪便隐血检查，请避免食用动物血制品、动物内脏、含铁药物。

【体检当天】
1. 请空腹前往，不要吃早餐，不要喝牛奶、豆浆、咖啡、茶。
2. 高血压患者可正常服用降压药，用少量温水送服。
3. 糖尿病患者请携带降糖药，抽血后按医嘱服用。
4. 请穿着宽松、方便穿脱的衣物，避免佩戴金属饰品。
5. 请携带身份证，以便核验身份。

【女性特别注意】
1. 月经期间不宜进行妇科检查、尿液检查、粪便检查。
2. 怀孕或备孕女性请提前告知医护人员，不安排X光、CT等放射检查。
3. 未婚女性默认不做妇科检查，如需检查请签署知情同意书。
4. 妇科检查前请排空膀胱，做子宫附件B超前请饮水至膀胱充盈。

【特殊检查注意事项】
1. 做膀胱、子宫、附件B超时请勿排尿，需饮水至膀胱充盈。
2. 做腹部B超、抽血、胃镜等项目需空腹。
3. 做放射线检查前请除去身上佩戴的金银、玉器等饰物。
4. 核磁共振检查禁止佩戴首饰、手表、手机、磁卡等金属物品。
5. 胃镜检查前需禁食8小时、禁水4小时。

【体检后】
1. 全部项目完成后请将体检单交到前台。
2. 请认真听取医生建议，必要时及时复查、随诊或进一步检查。
3. 请保存好体检报告，便于与下次体检结果对比。
4. 体检报告一般在5-7个工作日内出具，可到前台自取或申请邮寄。
```

### 文件 2：`knowledge/套餐说明.txt`
```text
体检套餐说明

【套餐分类】
1. 父母体检：针对中老年人群，重点筛查心脑血管、肿瘤、骨质疏松等。
2. 入职体检：针对入职需求，包含常规项目，出报告快。
3. 职场白领：针对久坐、压力大的上班族，侧重颈椎、腰椎、肝功能、血脂。
4. 个人高端：全方位深度体检，包含高端影像检查如核磁共振、CT。
5. 中青年体检：针对25-45岁人群，侧重基础项目与常见慢病筛查。

【常见套餐项目说明】

一、科室检查
1. 内科：心肺听诊、血压测量、腹部触诊。
2. 外科：甲状腺检查、淋巴结检查、脊柱四肢检查。
3. 眼科：视力检查、眼底检查、裂隙灯检查。
4. 耳鼻喉科：听力检查、鼻腔检查、咽喉检查。
5. 口腔科：牙齿检查、牙周检查、口腔黏膜检查。
6. 妇科：白带常规、宫颈涂片（TCT）、HPV检查。
7. 男科：前列腺检查、外生殖器检查。

二、实验室检查
1. 血常规：白细胞、红细胞、血红蛋白、血小板等。
2. 尿常规：尿蛋白、尿糖、尿潜血、尿白细胞等。
3. 便常规+隐血：消化道出血筛查。
4. 肝功能：谷丙转氨酶（ALT）、谷草转氨酶（AST）、总胆红素等。
5. 肾功能：尿素氮、肌酐、尿酸。
6. 血脂四项：总胆固醇、甘油三酯、高密度脂蛋白、低密度脂蛋白。
7. 血糖：空腹血糖、糖化血红蛋白。
8. 肿瘤标志物：甲胎蛋白（AFP）、癌胚抗原（CEA）、前列腺特异性抗原（PSA）等。
9. 甲状腺功能：T3、T4、TSH。

三、医技检查
1. 心电图：筛查心律失常、心肌缺血。
2. 腹部B超：肝、胆、胰、脾、肾。
3. 甲状腺B超：甲状腺结节、囊肿筛查。
4. 心脏彩超：心脏结构与功能评估。
5. 胸部X光：肺部疾病筛查。
6. 胸部CT：肺癌早期筛查。
7. 骨密度：骨质疏松筛查。
8. 动脉硬化检测：血管弹性评估。
9. 幽门螺杆菌检测：胃病筛查。

【套餐选择建议】
1. 20-30岁：基础套餐 + 血常规 + 肝肾功能。
2. 30-40岁：基础套餐 + 血脂血糖 + 甲状腺B超。
3. 40-50岁：全面套餐 + 肿瘤标志物 + 心脏彩超 + 骨密度。
4. 50岁以上：全面套餐 + 胸部CT + 颈动脉B超 + 胃肠镜（可选）。
5. 有家族病史者：建议增加对应专项筛查。
```

### 文件 3：`knowledge/医学术语表.txt`
```text
常见医学术语解释

【血液指标】
1. 白细胞（WBC）：正常参考值 4.0-10.0 ×10^9/L。升高可能提示感染、炎症；降低可能与病毒感染、血液病有关。
2. 红细胞（RBC）：男性 4.3-5.8 ×10^12/L，女性 3.8-5.1 ×10^12/L。降低提示贫血。
3. 血红蛋白（HGB）：男性 130-175 g/L，女性 115-150 g/L。降低提示贫血。
4. 血小板（PLT）：正常 125-350 ×10^9/L。降低可能提示出血风险；升高可能与血栓风险相关。
5. 谷丙转氨酶（ALT）：正常 0-40 U/L。升高提示肝细胞损伤。
6. 谷草转氨酶（AST）：正常 0-40 U/L。升高提示肝、心肌损伤。
7. 尿素氮（BUN）：正常 2.9-8.2 mmol/L。升高提示肾功能异常。
8. 肌酐（Cr）：男性 57-97 μmol/L，女性 41-73 μmol/L。升高提示肾功能异常。
9. 尿酸（UA）：男性 208-428 μmol/L，女性 155-357 μmol/L。升高提示痛风风险。
10. 总胆固醇（TC）：正常 &lt;5.2 mmol/L。升高提示心血管风险。
11. 甘油三酯（TG）：正常 &lt;1.7 mmol/L。升高提示高血脂。
12. 空腹血糖（GLU）：正常 3.9-6.1 mmol/L。升高提示糖尿病风险。

【肿瘤标志物】
1. 甲胎蛋白（AFP）：正常 &lt;7 ng/mL。升高提示肝癌、生殖细胞肿瘤风险。
2. 癌胚抗原（CEA）：正常 &lt;5 ng/mL。升高提示消化道肿瘤、肺癌风险。
3. 前列腺特异性抗原（PSA）：正常 &lt;4 ng/mL。升高提示前列腺疾病风险。
4. CA125：正常 &lt;35 U/mL。升高提示卵巢癌风险。
5. CA153：正常 &lt;25 U/mL。升高提示乳腺癌风险。
6. CA199：正常 &lt;37 U/mL。升高提示胰腺癌、消化道肿瘤风险。

【影像学检查】
1. B超：利用超声波成像，无辐射，适合肝、胆、胰、脾、肾、甲状腺、心脏等检查。
2. X光：利用X射线成像，有少量辐射，适合胸部、骨骼检查。
3. CT：计算机断层扫描，辐射较高，成像清晰，适合肺部、脑部、腹部详细检查。
4. 核磁共振（MRI）：利用磁场成像，无辐射，适合脑部、脊柱、关节检查。
5. 骨密度：通过双能X线吸收法测量骨密度，用于骨质疏松诊断。

【常见病症】
1. 高血压：收缩压≥140 mmHg 或舒张压≥90 mmHg。
2. 糖尿病：空腹血糖≥7.0 mmol/L 或餐后2小时血糖≥11.1 mmol/L。
3. 高血脂：总胆固醇、甘油三酯、低密度脂蛋白任一超标。
4. 脂肪肝：B超显示肝内脂肪沉积，常与肥胖、饮酒、高血脂有关。
5. 甲状腺结节：甲状腺内出现的异常组织，多数为良性。
6. 幽门螺杆菌：一种寄生于胃黏膜的细菌，与胃炎、胃溃疡、胃癌相关。
```

### 文件 4：`knowledge/常见问题.txt`
```text
常见问题解答

【预约相关】
Q1：预约需要提前多久？
A1：建议提前3-7天预约，热门套餐和周末建议提前10天。体检当天请按预约时间到院。

Q2：可以改期吗？
A2：可以，请提前1-2个工作日联系客服改期，改期不收取费用。

Q3：预约后可以取消吗？
A3：可以取消，但请提前1个工作日告知。已支付订单取消后按退款政策处理。

【支付相关】
Q4：支持哪些支付方式？
A4：支持微信支付、支付宝支付、银行卡支付。

Q5：支付后多久能收到确认信息？
A5：支付成功后系统会立即发送短信确认，同时可在"我的订单"中查看。

Q6：可以开发票吗？
A6：可以。支付完成后可在"我的订单"中申请电子发票，也可到前台开具纸质发票。

【体检相关】
Q7：体检报告多久能出？
A7：一般5-7个工作日，特殊检查（如病理）可能需要10个工作日。

Q8：体检报告可以邮寄吗？
A8：可以。体检完成后可在前台登记邮寄地址，或通过系统申请邮寄。

Q9：体检报告可以线上查看吗？
A9：可以。体检完成后5-7个工作日，登录系统即可在线查看电子版报告。

Q10：可以只做单项检查吗？
A10：可以。部分项目支持单项预约，详情请咨询客服。

【退款相关】
Q11：可以退款吗？
A11：未体检的订单可申请退款。已体检的订单不支持退款。
退款将扣除套餐实付金额的10%作为服务费，最高不超过100元。

Q12：退款多久到账？
A12：退款申请审核通过后，3-7个工作日原路退回到支付账户。

Q13：预约后还能退款吗？
A13：预约成功后不支持退款，请谨慎预约。

【健康相关】
Q14：体检结果异常怎么办？
A14：体检报告会标注异常项，建议根据医生建议复查或到专科就诊。

Q15：体检报告看不懂怎么办？
A15：可在工作时间致电本中心客服，安排专业医生解读报告。

【其他】
Q16：体检当天需要带什么？
A16：请携带本人身份证、预约短信、医保卡（如有）。

Q17：可以带家属吗？
A17：可以，但家属请在等候区等候，不进入检查室。

Q18：体检中心营业时间？
A18：周一至周五 08:00-10:30（到院时间），周六日 08:00-11:00。具体以预约短信为准。
```

### 文件 5：`knowledge/报告解读指南.txt`
```text
体检报告解读指南

【血常规异常解读】

一、白细胞（WBC）异常
1. 白细胞升高（>10.0×10^9/L）
   常见原因：细菌感染、炎症、应激反应、剧烈运动后。
   建议：结合症状判断，如有发热、咳嗽等感染症状，及时就医。

2. 白细胞降低（&lt;4.0×10^9/L）
   常见原因：病毒感染、药物影响、血液系统疾病。
   建议：复查血常规，必要时到血液科就诊。

二、红细胞（RBC）与血红蛋白（HGB）异常
1. 血红蛋白降低（男性&lt;130g/L，女性&lt;115g/L）
   提示：贫血。
   常见原因：缺铁性贫血、营养性贫血、慢性失血。
   建议：进一步查铁代谢、叶酸、维生素B12；调整饮食，多吃红肉、动物肝脏、深色蔬菜。

2. 血红蛋白升高（男性>175g/L，女性>150g/L）
   常见原因：脱水、真性红细胞增多症、高原居住。
   建议：复查，必要时到血液科就诊。

三、血小板（PLT）异常
1. 血小板降低（&lt;125×10^9/L）
   常见原因：病毒感染、药物影响、免疫性血小板减少。
   建议：复查，避免剧烈运动，必要时就医。

2. 血小板升高（>350×10^9/L）
   常见原因：感染、缺铁性贫血、骨髓增殖性疾病。
   建议：结合其他指标综合判断。

【肝功能异常解读】

1. 谷丙转氨酶（ALT）升高
   轻度（40-80 U/L）：可能与熬夜、饮酒、脂肪肝有关。
   中度（80-200 U/L）：提示肝细胞损伤，建议戒酒、复查。
   重度（>200 U/L）：需立即就医，排查肝炎、药物性肝损伤。

2. 谷草转氨酶（AST）升高
   常与ALT一起判断。AST/ALT比值 >1 提示肝损伤较重或酒精性肝病。

3. 总胆红素升高
   轻度升高：可能与疲劳、饮酒有关。
   明显升高：提示肝胆疾病，需进一步检查。

【肾功能异常解读】

1. 尿素氮（BUN）升高
   常见原因：脱水、高蛋白饮食、肾功能减退。
   建议：复查，必要时查肾小球滤过率。

2. 肌酐（Cr）升高
   提示肾功能下降，需排查肾炎、肾病综合征。
   建议：到肾内科就诊。

3. 尿酸（UA）升高
   提示高尿酸血症，长期可导致痛风、肾结石。
   建议：减少高嘌呤食物（动物内脏、海鲜、啤酒），多喝水。

【血脂异常解读】

1. 总胆固醇（TC）升高
   正常 &lt;5.2 mmol/L。升高提示动脉粥样硬化风险。
   建议：控制饮食，减少动物脂肪摄入，增加运动。

2. 甘油三酯（TG）升高
   正常 &lt;1.7 mmol/L。升高与饮食、饮酒、肥胖相关。
   建议：戒酒、控制主食、加强运动。

3. 低密度脂蛋白（LDL-C）升高
   正常 &lt;3.4 mmol/L。是"坏胆固醇"，与心血管疾病密切相关。
   建议：必要时在医生指导下服用他汀类药物。

4. 高密度脂蛋白（HDL-C）降低
   男性 &lt;1.0 mmol/L，女性 &lt;1.3 mmol/L 提示偏低。
   是"好胆固醇"，偏低提示心血管风险。

【血糖异常解读】

1. 空腹血糖升高
   6.1-7.0 mmol/L：空腹血糖受损（糖尿病前期）。
   ≥7.0 mmol/L：需复查，可能为糖尿病。
   建议：控制饮食、运动、必要时药物干预。

2. 糖化血红蛋白（HbA1c）升高
   正常 &lt;6.0%。反映近3个月平均血糖水平。
   ≥6.5% 提示糖尿病。

【肿瘤标志物异常解读】

重要提示：肿瘤标志物升高不等于患癌，需结合影像学和临床综合判断。

1. 甲胎蛋白（AFP）升高
   轻度升高可能与肝炎、肝硬化有关；明显升高需排查肝癌。

2. 癌胚抗原（CEA）升高
   可见于消化道肿瘤、肺癌，也可见于吸烟、炎症。

3. 前列腺特异性抗原（PSA）升高
   >4 ng/mL 需进一步检查，排查前列腺疾病。

4. CA125 升高
   可见于卵巢癌，也可见于子宫内膜异位症、盆腔炎。

【影像学异常解读】

1. 甲状腺结节
   多数为良性，需结合超声分级（TI-RADS）判断。
   3级以下一般观察，4级以上建议穿刺活检。

2. 脂肪肝
   轻度：调整饮食、运动即可。
   中重度：需排查肝功能异常，必要时就医。

3. 肺结节
   小于5mm：一般随访观察。
   5-10mm：3-6个月复查。
   大于10mm：建议进一步检查。

4. 乳腺结节
   结合BI-RADS分级判断，3级以下观察，4级以上建议穿刺。

【综合建议】
1. 单项指标轻度异常，不必过度紧张，可复查确认。
2. 多项指标同时异常，建议到相应专科就诊。
3. 肿瘤标志物升高需结合影像学，不要自行判断。
4. 报告解读仅供参考，具体请以医生意见为准。
```

### 文件 6：`knowledge/健康建议.txt`
```text
不同人群的健康建议

【20-30岁人群】
特点：身体机能处于巅峰，但生活习惯可能不规律。
重点：
1. 每年一次基础体检，重点关注血常规、肝肾功能。
2. 保持规律作息，避免长期熬夜。
3. 每周至少3次有氧运动，每次30分钟以上。
4. 注意用眼卫生，减少电子产品使用时间。
5. 女性建议21岁起定期做宫颈癌筛查（TCT）。
6. 男性注意生殖健康，避免久坐。

【30-40岁人群】
特点：工作压力大，久坐，饮食不规律。
重点：
1. 每年一次全面体检，增加血脂、血糖、甲状腺检查。
2. 关注颈椎、腰椎健康，每小时起身活动5分钟。
3. 控制体重，BMI保持在18.5-23.9。
4. 减少外卖，多吃蔬菜水果。
5. 女性建议每2-3年做一次乳腺B超。
6. 男性注意前列腺健康。

【40-50岁人群】
特点：慢病风险上升，代谢开始变慢。
重点：
1. 每年一次全面体检，增加肿瘤标志物、心脏彩超、颈动脉B超。
2. 关注血压、血脂、血糖，三高人群需定期复查。
3. 增加膳食纤维摄入，减少红肉。
4. 每周至少150分钟中等强度运动。
5. 女性进入围绝经期，注意骨密度检查。
6. 男性注意前列腺检查（PSA）。
7. 建议做一次胃肠镜筛查。

【50-60岁人群】
特点：慢病高发，肿瘤风险上升。
重点：
1. 每年一次全面体检，增加胸部CT、胃肠镜。
2. 关注心脑血管健康，定期做颈动脉B超、心脏彩超。
3. 控制盐摄入，每日不超过5克。
4. 保持适量运动，避免剧烈运动。
5. 女性绝经后注意骨质疏松筛查。
6. 男性注意前列腺癌筛查。
7. 建议接种流感疫苗、肺炎疫苗。

【60岁以上人群】
特点：身体机能下降，多种慢病共存。
重点：
1. 每年1-2次全面体检。
2. 关注心脑血管、肿瘤、骨质疏松、认知功能。
3. 饮食清淡易消化，保证蛋白质摄入。
4. 适量运动，如散步、太极。
5. 定期监测血压、血糖。
6. 注意防跌倒，家中做好防滑措施。
7. 保持社交活动，预防老年痴呆。

【女性专项建议】
1. 21岁起：宫颈癌筛查（TCT），每3年一次。
2. 30岁起：TCT+HPV联合筛查，每5年一次。
3. 40岁起：乳腺B超，每年一次；40岁以上可加做钼靶。
4. 45岁起：关注围绝经期症状，必要时查性激素。
5. 50岁起：骨密度检查，每2年一次。
6. 孕期、哺乳期注意营养补充。

【男性专项建议】
1. 40岁起：前列腺B超，每年一次。
2. 45岁起：PSA检查，每年一次。
3. 50岁起：胃肠镜筛查，每3-5年一次。
4. 注意戒烟限酒，减少肺癌、肝癌风险。

【特殊人群建议】

一、有家族病史者
1. 有肿瘤家族史：提前5-10年开始对应筛查。
2. 有心脑血管家族史：40岁起关注血脂、血压。
3. 有糖尿病家族史：35岁起每年查血糖、糖化血红蛋白。

二、三高人群
1. 高血压：每日监测血压，低盐饮食。
2. 高血糖：控制主食，定期查糖化血红蛋白。
3. 高血脂：减少动物脂肪，增加运动。

三、肥胖人群
1. BMI>28 建议减重。
2. 关注脂肪肝、糖尿病、高血压风险。
3. 增加有氧运动，控制热量摄入。

四、长期熬夜人群
1. 关注肝功能、免疫力。
2. 补充维生素B族、维生素C。
3. 尽量调整作息，保证7小时睡眠。
```

### 文件 7：`knowledge/营养指导.txt`
```text
饮食营养知识

【均衡饮食原则】
1. 食物多样：每天摄入12种以上食物，每周25种以上。
2. 谷类为主：每天摄入谷薯类250-400克，其中全谷物和杂豆50-150克。
3. 多吃蔬果：每天蔬菜300-500克，水果200-350克。
4. 适量蛋白：每天鱼禽肉蛋120-200克。
5. 少盐少油：每天盐不超过5克，油25-30克。
6. 控糖限酒：每天添加糖不超过25克，酒精不超过15克。

【各类营养素来源】

一、蛋白质
1. 优质来源：鸡蛋、牛奶、鱼、虾、瘦肉、豆制品。
2. 每日推荐：成年男性65克，女性55克。
3. 缺乏表现：免疫力下降、肌肉减少、伤口愈合慢。

二、碳水化合物
1. 优质来源：全谷物、杂豆、薯类。
2. 避免：精制糖、含糖饮料。
3. 每日推荐：占总热量的50-65%。

三、脂肪
1. 优质来源：橄榄油、深海鱼、坚果、牛油果。
2. 饱和脂肪：动物油脂、黄油，应少于总热量的10%。
3. 反式脂肪：油炸食品、烘焙食品，应尽量避免。

四、维生素
1. 维生素A：胡萝卜、南瓜、动物肝脏。缺乏导致夜盲症。
2. 维生素B族：全谷物、瘦肉、豆类。缺乏导致疲劳、口腔溃疡。
3. 维生素C：新鲜蔬果。缺乏导致免疫力下降。
4. 维生素D：阳光照射、深海鱼、蛋黄。缺乏导致骨质疏松。
5. 维生素E：坚果、植物油。抗氧化。

五、矿物质
1. 钙：牛奶、豆制品、深绿色蔬菜。缺乏导致骨质疏松。
2. 铁：红肉、动物肝脏、菠菜。缺乏导致贫血。
3. 锌：海鲜、瘦肉、坚果。缺乏导致免疫力下降。
4. 硒：海鲜、蘑菇、坚果。抗氧化。

【常见疾病饮食指导】

一、高血压
1. 控制盐摄入，每日不超过5克。
2. 多吃富含钾的食物：香蕉、土豆、菠菜。
3. 减少动物脂肪，多吃蔬菜水果。
4. 戒烟限酒。

二、糖尿病
1. 控制总热量，定时定量。
2. 选择低GI食物：全谷物、豆类、绿叶蔬菜。
3. 少吃精制糖、含糖饮料。
4. 增加膳食纤维。

三、高血脂
1. 减少动物脂肪、内脏、蛋黄。
2. 增加深海鱼、坚果、橄榄油。
3. 多吃膳食纤维：燕麦、豆类、蔬菜。
4. 戒烟限酒。

四、脂肪肝
1. 控制总热量，减轻体重。
2. 减少精制糖、含糖饮料。
3. 增加蛋白质摄入。
4. 戒酒。

五、贫血
1. 多吃红肉、动物肝脏、动物血。
2. 搭配维生素C促进铁吸收。
3. 避免浓茶、咖啡影响铁吸收。

六、骨质疏松
1. 增加钙摄入：牛奶、豆制品、小鱼小虾。
2. 补充维生素D：晒太阳、深海鱼。
3. 适量运动。

【不同年龄段饮食建议】

一、青少年
1. 保证充足蛋白质和钙，促进生长发育。
2. 多吃蔬菜水果，补充维生素。
3. 早餐要吃好，避免不吃早餐。

二、上班族
1. 规律三餐，避免暴饮暴食。
2. 减少外卖，自带午餐。
3. 多吃蔬菜水果，减少油腻。
4. 控制咖啡、奶茶摄入。

三、中老年
1. 饮食清淡，少盐少油。
2. 保证优质蛋白，防止肌肉流失。
3. 增加钙和维生素D。
4. 多吃膳食纤维，预防便秘。

四、孕妇
1. 增加叶酸、铁、钙、DHA摄入。
2. 少食多餐，避免高糖高脂。
3. 戒烟戒酒。

【饮食误区】

1. 误区：多吃水果无害。
   真相：水果含糖高，每日200-350克即可。

2. 误区：吃素更健康。
   真相：长期素食可能导致蛋白质、铁、B12缺乏。

3. 误区：喝汤最有营养。
   真相：汤中营养有限，肉才是主要营养来源。

4. 误区：吃鸡蛋升胆固醇。
   真相：每天1-2个鸡蛋对大多数人是安全的。

5. 误区：不吃晚餐能减肥。
   真相：长期不吃晚餐可能导致代谢紊乱。
```

### 文件 8：`knowledge/疾病预防.txt`
```text
常见疾病预防知识

【心脑血管疾病】

一、高血压预防
1. 控制盐摄入，每日不超过5克。
2. 保持健康体重，BMI 18.5-23.9。
3. 规律运动，每周150分钟中等强度。
4. 戒烟限酒，保持心态平和。
5. 40岁以上每年测血压。

二、冠心病预防
1. 控制血脂、血压、血糖。
2. 戒烟，避免二手烟。
3. 多吃深海鱼、坚果、蔬菜水果。
4. 规律运动，避免剧烈运动。
5. 有胸痛、胸闷症状及时就医。

三、脑卒中预防
1. 控制血压是首要任务。
2. 房颤患者需抗凝治疗。
3. 戒烟限酒，控制体重。
4. 出现口角歪斜、肢体无力、言语不清立即就医。

【代谢性疾病】

一、糖尿病预防
1. 控制体重，避免肥胖。
2. 减少精制糖、含糖饮料。
3. 多吃全谷物、蔬菜。
4. 每周150分钟运动。
5. 40岁以上每年查血糖。

二、高血脂预防
1. 减少动物脂肪、内脏。
2. 增加深海鱼、坚果、橄榄油。
3. 戒烟限酒。
4. 规律运动。
5. 40岁以上每年查血脂。

三、痛风预防
1. 减少高嘌呤食物：动物内脏、海鲜、啤酒。
2. 多喝水，每日2000ml以上。
3. 控制体重，避免肥胖。
4. 限制果糖饮料。

【肿瘤预防】

一、肺癌预防
1. 戒烟是首要任务。
2. 避免二手烟、厨房油烟。
3. 高危人群每年做低剂量CT。
4. 多吃蔬菜水果。

二、肝癌预防
1. 接种乙肝疫苗。
2. 乙肝、丙肝患者定期复查。
3. 戒酒，避免脂肪肝。
4. 避免食用霉变食物。

三、胃癌预防
1. 根除幽门螺杆菌。
2. 减少腌制、烟熏食物。
3. 多吃新鲜蔬果。
4. 40岁以上做胃镜筛查。

四、结直肠癌预防
1. 增加膳食纤维。
2. 减少红肉、加工肉。
3. 50岁以上做肠镜筛查。
4. 有家族史者提前筛查。

五、乳腺癌预防
1. 每月自检。
2. 40岁以上每年做乳腺B超。
3. 高危人群加做钼靶。
4. 保持健康体重，减少饮酒。

六、宫颈癌预防
1. 接种HPV疫苗。
2. 21岁起定期做TCT筛查。
3. 30岁起TCT+HPV联合筛查。
4. 注意性卫生。

七、前列腺癌预防
1. 50岁以上每年查PSA。
2. 有家族史者45岁起筛查。
3. 多吃番茄、豆制品。
4. 减少高脂饮食。

【呼吸系统疾病】

一、慢阻肺预防
1. 戒烟。
2. 避免粉尘、有害气体。
3. 接种流感疫苗、肺炎疫苗。
4. 注意保暖，预防感冒。

二、哮喘预防
1. 避免过敏原：花粉、尘螨、宠物毛。
2. 保持室内清洁。
3. 随身携带急救药物。
4. 定期复查。

【消化系统疾病】

一、胃病预防
1. 规律饮食，避免暴饮暴食。
2. 减少辛辣、油腻食物。
3. 根除幽门螺杆菌。
4. 戒烟限酒。

二、脂肪肝预防
1. 控制体重。
2. 减少精制糖、含糖饮料。
3. 规律运动。
4. 戒酒。

【骨骼与关节疾病】

一、骨质疏松预防
1. 增加钙摄入：牛奶、豆制品。
2. 补充维生素D：晒太阳。
3. 适量运动：负重运动、抗阻训练。
4. 50岁以上查骨密度。

二、颈椎病预防
1. 避免长时间低头。
2. 每小时起身活动。
3. 保持正确坐姿。
4. 选择合适枕头。

三、腰椎病预防
1. 避免久坐。
2. 加强核心肌群锻炼。
3. 搬重物时用腿发力，不用腰。
4. 保持健康体重。

【精神心理疾病】

一、抑郁症预防
1. 保持社交活动。
2. 规律作息、运动。
3. 学会减压。
4. 出现持续情绪低落及时就医。

二、焦虑症预防
1. 学会放松技巧：深呼吸、冥想。
2. 减少咖啡因摄入。
3. 规律运动。
4. 必要时寻求心理咨询。

【传染病预防】

一、流感预防
1. 每年接种流感疫苗。
2. 勤洗手，戴口罩。
3. 少去人群密集场所。
4. 保持室内通风。

二、乙肝预防
1. 接种乙肝疫苗。
2. 避免共用剃须刀、牙刷。
3. 注意性卫生。
4. 定期体检。

三、结核病预防
1. 接种卡介苗。
2. 保持室内通风。
3. 增强免疫力。
4. 出现咳嗽2周以上及时就医。

【综合健康建议】
1. 每年一次体检，早发现早治疗。
2. 保持健康体重，BMI 18.5-23.9。
3. 每周150分钟中等强度运动。
4. 戒烟限酒。
5. 保持良好心态。
6. 保证7-8小时睡眠。
7. 均衡饮食，多吃蔬果。
8. 定期监测血压、血糖、血脂。
```

## 新增配置类 `RagConfig.java`
```java
package com.mnd.healthhub.rag.config;

import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.ai.vectorstore.SimpleVectorStore;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * RAG 向量库配置
 * 使用 Spring AI 内置的 SimpleVectorStore（内存版）：
 * - 数据存在 JVM 内存中，服务重启后丢失
 * - 启动时通过 KnowledgeBaseService 重新加载知识库
 */
@Configuration
public class RagConfig {

    /**
     * 内存向量库
     */
    @Bean
    public VectorStore vectorStore(EmbeddingModel embeddingModel) {
        return SimpleVectorStore.builder(embeddingModel).build();
    }
}
```

## 配置 Embedding 模型
我们这里选择使用**阿里百炼**模型：[https://bailian.console.aliyun.com/](https://bailian.console.aliyun.com/)

![](/images/1dab9bf6343b983e.png)



![](/images/1e5ee040b7e2c8be.png)





**获取 **`**api-key**`**进行如下配置：**

```yaml
spring:
  ai:
    openai:
      embedding:
        api-key: sk-1b74711b2e2e49f9b6f20b7abad8d5ce
        base-url: https://dashscope.aliyuncs.com/compatible-mode
        options:
          model: text-embedding-v3
```

`base-url:`百炼的 OpenAI 兼容接口地址

`model: text-embedding-v3` 指定用哪个 Embedding 模型

## 新增知识库初始化服务 `KnowledgeBaseService.java`
**以下代码的 API 帮助文档地址如下：**

| **类名** | **作用** | **官方 API 文档地址** |
| --- | --- | --- |
| `**TikaDocumentReader**` | 读取 PDF/Word/TXT 等文档 | [https://docs.spring.io/spring-ai/docs/1.1.8/api/org/springframework/ai/reader/tika/TikaDocumentReader.html](https://docs.spring.io/spring-ai/docs/1.1.8/api/org/springframework/ai/reader/tika/TikaDocumentReader.html) |
| `**TokenTextSplitter**` | 把长文档切成小块 (chunk) | [https://docs.spring.io/spring-ai/docs/1.1.8/api/org/springframework/ai/transformer/splitter/TokenTextSplitter.html](https://docs.spring.io/spring-ai/docs/1.1.8/api/org/springframework/ai/transformer/splitter/TokenTextSplitter.html) |
| `**VectorStore**` | 向量库操作接口（增删查） | [https://docs.spring.io/spring-ai/docs/1.1.8/api/org/springframework/ai/vectorstore/VectorStore.html](https://docs.spring.io/spring-ai/docs/1.1.8/api/org/springframework/ai/vectorstore/VectorStore.html)
  |




除了纯 API 文档（Javadoc），Spring AI 还有一份**参考手册**，里面有更详细的配置说明和代码示例：

**ETL Pipeline（文档处理管道）手册**：[https://docs.spring.io/spring-ai/reference/1.1-SNAPSHOT/api/etl-pipeline.html](https://docs.spring.io/spring-ai/reference/1.1-SNAPSHOT/api/etl-pipeline.html)

这个页面专门讲 **DocumentReader → TextSplitter → VectorStore** 这一整套流程，和`KnowledgeBaseService` 里做的事情完全对应。



```java
package com.mnd.healthhub.rag.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.document.Document;
import org.springframework.ai.reader.tika.TikaDocumentReader;
import org.springframework.ai.transformer.splitter.TokenTextSplitter;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.core.io.FileSystemResource;
import org.springframework.stereotype.Service;

import java.io.File;
import java.util.ArrayList;
import java.util.List;

/**
 * 知识库服务
 * 
 * 负责加载文档、切分、向量化，存入向量库
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class KnowledgeBaseService {

    /**
     * 向量库
     * 
     * 由 RagConfig 中配置的 RedisVectorStore 提供。
     * 负责把文本块的向量存进 Redis，以及后续的相似度检索。
     */
    private final VectorStore vectorStore;

    /**
     * 加载知识库文档
     *
     * @param directoryPath 文档目录路径
     * @return 加载的文档块数量
     */
    public int loadDocuments(String directoryPath) {
        File directory = new File(directoryPath);
        // 目录不存在或不是目录，直接返回，避免后续 NPE
        if (!directory.exists() || !directory.isDirectory()) {
            log.warn("知识库目录不存在: {}", directoryPath);
            return 0;
        }

        // 只加载这几类文档，其他格式（如图片、exe）跳过
        File[] files = directory.listFiles((dir, name) ->
                name.endsWith(".txt") || name.endsWith(".pdf") ||
                        name.endsWith(".docx") || name.endsWith(".md"));

        if (files == null || files.length == 0) {
            log.warn("知识库目录为空: {}", directoryPath);
            return 0;
        }

        // chunk是：把长文档切分后得到的文本小块
        List&lt;Document&gt; allChunks = new ArrayList<>();

        /**
         * 文档切分器（Builder 模式）
         * 
         * 作用：把长文档切成合适大小的小块，每块单独向量化。
         * 
         * 参数说明：
         * - withChunkSize(500)          ：每个块约 500 token
         * - withMinChunkSizeChars(100)  ：块最小字符数 100，太短的块会被合并
         * - withMinChunkLengthToEmbed(5)：最小嵌入长度 5，低于此长度的块不向量化
         * - withMaxNumChunks(1000)      ：最多切 1000 个块，防止失控
         * - withKeepSeparator(true)     ：保留分隔符，避免断句问题
         */
        TokenTextSplitter splitter = TokenTextSplitter.builder()
                .withChunkSize(500)
                .withMinChunkSizeChars(100)
                .withMinChunkLengthToEmbed(5)
                .withMaxNumChunks(1000)
                .withKeepSeparator(true)
                .build();

        for (File file : files) {
            try {
                log.info("加载知识文件: {}", file.getName());

                // TikaDocumentReader：能读 PDF、Word、TXT 等多种格式，
                // 统一转成纯文本，输出 List&lt;Document&gt;
                TikaDocumentReader reader = new TikaDocumentReader(new FileSystemResource(file));
                List&lt;Document&gt; documents = reader.get();

                // 把长文档切分成小块
                List&lt;Document&gt; chunks = splitter.apply(documents);

                // 给每个块打上"来源"标记，便于后续溯源
                for (Document chunk : chunks) {
                    chunk.getMetadata().put("source", file.getName());
                }
                allChunks.addAll(chunks);

                log.info("文件 {} 切分为 {} 个块", file.getName(), chunks.size());
            } catch (Exception e) {
                // 单个文件失败不影响其他文件，只记日志
                log.error("加载文件失败: {}", file.getName(), e);
            }
        }

        if (!allChunks.isEmpty()) {
            // 关键一步：把所有文本块的向量存入向量库
            // 底层会自动调用 Embedding 模型，把文本转成向量再存
            vectorStore.add(allChunks);
            log.info("知识库加载完成，共 {} 个文档块", allChunks.size());
        }

        return allChunks.size();
    }

    /**
     * 添加单个文档到知识库
     */
    public void addDocument(String content, String source) {
        // 手动创建一个 Document 对象
        Document doc = new Document(content);
        // 打上来源标记
        doc.getMetadata().put("source", source);
        // 向量化并存入向量库
        vectorStore.add(List.of(doc));
        log.info("添加文档到知识库: {}", source);
    }
}
```

**在启动时加载知识库**，修改 `MndHealthHubApplication.java`：

```java
@Resource
private KnowledgeBaseService knowledgeBaseService;

@PostConstruct
public void init() {
    asyncInitWork.initWork();
    // 加载 RAG 知识库
    knowledgeBaseService.loadDocuments("./knowledge");
}
```

## 修改 `AiAssistantServiceImpl.java`
**核心改动**：在 `buildChatClient` 中加上 `QuestionAnswerAdvisor`（**回答问题增强器**）。

```java
package com.mnd.healthhub.front.service.impl;

import com.mnd.healthhub.exception.HisException;
import com.mnd.healthhub.front.service.AiAssistantService;
import com.mnd.healthhub.mcp.config.McpToolContextHolder;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.MessageChatMemoryAdvisor;
import org.springframework.ai.chat.client.advisor.vectorstore.QuestionAnswerAdvisor;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.chat.memory.MessageWindowChatMemory;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.tool.ToolCallbackProvider;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * AI 助手服务实现
 * 
 * 核心职责：
 * 1. 接收用户消息，调用 DeepSeek 大模型生成回复。
 * 2. 大模型可自主调用 MCP 工具（如查订单、下单、预约等）。
 * 3. 维护多轮对话上下文（同一 conversationId 记住历史消息）。
 * 4. 把当前用户的 Token 传递给 MCP 工具，供其解析用户身份。
 */
@Slf4j
@Service
public class AiAssistantServiceImpl implements AiAssistantService {

    /**
     * 系统提示词
     * 
     * 用于给大模型设定角色、职责和工作约束。
     * 提示词质量直接决定 AI 回复的专业度，可按业务持续优化。
     */
    private static final String SYSTEM_PROMPT = """
            你是美年大健康体检中心的 AI 健康助手。
            
            你的职责：
            1. 帮助用户查询体检套餐、订单、预约、体检报告等信息。
            2. 帮助用户完成下单、预约、退款等操作。
            3. 当用户询问体检相关问题时，给出专业、友好的建议。
            
            工作要求：
            1. 回答要简洁、专业、友好，使用中文。
            2. 如果需要调用工具获取数据，先调用工具，再根据结果回答。
            3. 如果用户未登录，涉及个人数据的操作要提示用户先登录。
            4. 不要编造数据，一切以工具返回结果为准。
            5. 涉及金额、日期等关键信息时，务必准确。
            6. 结合之前的对话上下文理解用户的连续追问。
            """;

    /**
     * 会话活跃时间记录：conversationId → 最后活跃时间戳
     * 
     * 用于清理长时间不活跃的会话，避免内存无限增长。
     */
    private final ConcurrentHashMap&lt;String, Long&gt; sessionActivity = new ConcurrentHashMap<>();

    /**
     * 会话过期时间：30 分钟
     * 超过这个时间没有新消息的会话会被清理。
     */
    private static final long SESSION_TTL_MS = 30 * 60 * 1000L;

    /**
     * 大模型实例（DeepSeek）
     * 
     * 由 Spring AI 自动配置注入，配置来源：application.yml 的 spring.ai.openai.*
     */
    private final ChatModel chatModel;

    /**
     * 对话记忆
     * 
     * 使用 MessageWindowChatMemory，保留最近 20 条消息。
     * 超出上限时，较早的消息会被自动移除，但系统消息始终保留。
     * 
     * 注意：当前是内存实现，服务重启后会丢失历史；后续可换成 Redis/JDBC 持久化。
     */
    private final ChatMemory chatMemory;

    /**
     * MCP 工具回调提供者
     * 
     * 绑定项目中的 13 个 MCP 工具（套餐/订单/预约/流量调控），
     * 供大模型在对话中自动选择调用。
     * 
     * 注意：这里使用 @Qualifier 显式指定 mcpToolProvider，
     * 避免 Spring AI 自动收集所有 ToolCallbackProvider 导致工具重名冲突。
     */
    private final ToolCallbackProvider aiAssistantToolCallbackProvider;

    // ⭐
    private final VectorStore vectorStore;

    public AiAssistantServiceImpl(
            ChatModel chatModel,
            @Qualifier("mcpToolProvider") ToolCallbackProvider aiAssistantToolCallbackProvider,
            VectorStore vectorStore) {
        this.chatModel = chatModel;
        this.chatMemory = MessageWindowChatMemory.builder()
                .maxMessages(20)
                .build();
        this.aiAssistantToolCallbackProvider = aiAssistantToolCallbackProvider;
        // ⭐
        this.vectorStore = vectorStore;
    }

    @Override
    public String chat(String message, String token, String conversationId) {

        // ============ 1. 参数校验 ============
        // 消息内容不能为空（防御性校验，Controller 层也有 @NotBlank）
        if (!StringUtils.hasText(message)) {
            throw new HisException("消息内容不能为空", 400);
        }

        // ============ 2. 会话ID处理 ============
        // 首次对话前端不传 conversationId，后端生成一个并返回给前端，
        // 后续前端每次传同一个 conversationId，即可保持上下文连续。
        if (!StringUtils.hasText(conversationId)) {
            conversationId = "conv_" + UUID.randomUUID().toString().replace("-", "");
        }
        String finalConversationId = conversationId;

        // ============ 3. 会话管理 ============
        // 先清理过期会话，再更新当前会话的活跃时间
        cleanupExpiredSessions();
        sessionActivity.put(finalConversationId, System.currentTimeMillis());

        // ============ 4. Token 存入上下文 ============
        // 关键点：MCP 工具调用时不经过 Controller 和 Sa-Token 拦截器，
        // 无法自动获取当前用户身份。这里手动把 Token 存入 ThreadLocal，
        // 让 MCP 工具能通过 McpAuthUtil 解析出真实用户。
        McpToolContextHolder.setToken(token);

        try {
            // ============ 5. 构建 ChatClient ============
            // ChatClient 无状态，每次对话时构建（开销极小）。
            // 真正的状态由 ChatMemory 维护。
            ChatClient client = buildChatClient(chatMemory);

            log.info("AI 对话开始：conversationId={}, messageLength={}",
                    finalConversationId, message.length());

            // ============ 6. 调用大模型 ============
            // 大模型内部可能自主调用 MCP 工具（如 listOrders、createOrder 等），
            // 调用时会读取 ThreadLocal 中的 Token 完成身份校验。
            // advisors 中的 conversationId 用于关联对话记忆，实现多轮上下文。
            String reply = client.prompt()
                    .user(message)
                    .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, finalConversationId))
                    .call()
                    .content();

            log.info("AI 对话完成：conversationId={}, replyLength={}",
                    finalConversationId, reply == null ? 0 : reply.length());
            return reply;

        } catch (Exception e) {
            // ============ 7. 异常兜底 ============
            // 大模型超时、Token 失效、工具调用失败等都会走到这里
            log.error("AI 对话失败：conversationId={}", finalConversationId, e);
            throw new HisException("AI 助手暂时无法回答，请稍后再试：" + e.getMessage(), 500);

        } finally {
            // ============ 8. 清理上下文 ============
            // 关键点：必须清理 ThreadLocal，否则线程池复用时会造成
            // 下一个请求读到上一个用户的 Token，导致身份串号。
            McpToolContextHolder.clear();
        }
    }

    /**
     * 构建 ChatClient
     * 
     * 每次对话时构建一个新的 ChatClient，绑定：
     * 1. 系统提示词（角色设定）
     * 2. MCP 工具（13 个业务工具）
     * 3. 对话记忆（MessageChatMemoryAdvisor）
     * 
     * 为什么不缓存 ChatClient？
     * ChatClient 本身是无状态的，每次构建开销极小。
     * 真正的状态（对话历史）由 ChatMemory 维护，
     * 缓存 ChatClient 反而容易造成会话记忆串号。
     */
    private ChatClient buildChatClient(ChatMemory memory) {
        // ⭐ RAG Advisor：自动检索知识库并增强提示词
        QuestionAnswerAdvisor ragAdvisor = QuestionAnswerAdvisor.builder(vectorStore)
                .searchRequest(SearchRequest.builder()
                        .topK(3)
                        .similarityThreshold(0.5)
                        .build())
                .build();
        return ChatClient.builder(chatModel)
                // 绑定系统提示词
                .defaultSystem(SYSTEM_PROMPT)
                // 绑定 MCP 工具（大模型可自主调用）
                .defaultToolCallbacks(aiAssistantToolCallbackProvider)
                // 绑定对话记忆（保持多轮上下文）// ⭐ 加入 RAG
                .defaultAdvisors(MessageChatMemoryAdvisor.builder(memory).build(), ragAdvisor)
                .build();
    }

    /**
     * 清理过期会话
     * 
     * 每次对话前调用一次，移除超过 30 分钟未活跃的会话记录。
     * 这是一个简单的时间窗口清理策略，避免 sessionActivity 无限增长。
     */
    private void cleanupExpiredSessions() {
        long now = System.currentTimeMillis();
        sessionActivity.entrySet().removeIf(entry -> {
            boolean expired = now - entry.getValue() > SESSION_TTL_MS;
            return expired;
        });
    }
}
```

## 新增知识库管理接口 `KnowledgeController.java`
**它是给管理员用的"知识库维护接口"——不用重启服务，就能重新加载知识库或动态添加新知识。**

```java
package com.mnd.healthhub.rag.controller;

import cn.dev33.satoken.annotation.SaCheckPermission;
import cn.dev33.satoken.annotation.SaMode;
import com.mnd.healthhub.common.R;
import com.mnd.healthhub.rag.service.KnowledgeBaseService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/mis/knowledge")
@RequiredArgsConstructor
@Tag(name = "知识库管理")
public class KnowledgeController {

    private final KnowledgeBaseService knowledgeBaseService;

    @PostMapping("/reload")
    @SaCheckPermission(value = {"ROOT", "KNOWLEDGE:UPDATE"}, mode = SaMode.OR)
    @Operation(summary = "重新加载知识库")
    public R reload() {
        int count = knowledgeBaseService.loadDocuments("./knowledge");
        return R.ok("知识库加载完成").put("chunks", count);
    }

    @PostMapping("/add")
    @SaCheckPermission(value = {"ROOT", "KNOWLEDGE:UPDATE"}, mode = SaMode.OR)
    @Operation(summary = "添加知识文档")
    public R add(@RequestBody Map&lt;String, String&gt; body) {
        String content = body.get("content");
        String source = body.get("source");
        knowledgeBaseService.addDocument(content, source);
        return R.ok("添加成功");
    }
}
```

## 集成后的完整架构
```text
用户提问
   │
   ▼
┌─────────────────────────────────────────────────┐
│              AI 助手（DeepSeek）                  │
├─────────────────────────────────────────────────┤
│  ① RAG Advisor：检索知识库                       │
│     └→ 体检须知、医学术语、常见问题              │
│  ② MCP Tools：调用业务接口                       │
│     └→ 查订单、下单、预约、退款                  │
│  ③ ChatMemory：多轮对话上下文                    │
│     └→ 记住之前的对话内容                        │
└─────────────────────────────────────────────────┘
   │
   ▼
精准、专业的回答
```

**重点注意事项：以上我们实现 RAG 时，并没有额外安装“向量数据库”，我们使用的是 Spring AI 框架提供的内存版向量数据库。大家可以课下自动扩展。**

## 测试验证
1. 重启后端，确认知识库加载成功
2. 打开 AI 助手，输入"体检前要注意什么？"
3. AI 应该能从知识库检索到答案
4. 输入"帮我查订单"，验证 MCP 工具仍然正常

# 简历中的描述
**聊天时使用：**

我给 AI 助手集成了 RAG 知识增强——把体检须知、医学术语、报告解读等 8 类知识文档向量化，让 AI 回答专业问题时先检索知识库再回答，大幅降低幻觉。这样 AI 助手就同时具备了两个能力：MCP 查业务数据，RAG 答专业知识。



**如果面试官追问，按照这个顺序说：**

1. 为什么需要 RAG → 大模型不知道体检专业知识，会编造（幻觉）
2. RAG 是什么 → 开卷考试：先查资料再回答
3. 核心流程 → 离线索引（文档→切分→向量化→存储）+ 在线检索（问题→检索→增强→生成）
4. 我做了什么 → 8 类知识文档、TikaDocumentReader 解析、TokenTextSplitter 切分、百炼 Embedding、QuestionAnswerAdvisor 集成
5. 最终价值 → MCP + RAG 双通道，一个管做事，一个管答题



**简历中的描述：**

基于 Spring AI 集成 RAG（检索增强生成）架构，将体检须知、医学术语、报告解读、健康建议等 8 类静态知识文档向量化存储，通过 `QuestionAnswerAdvisor` 实现语义检索增强，让 AI 助手在回答专业知识前先"查资料"，有效降低大模型幻觉。采用 `TikaDocumentReader` + `TokenTextSplitter` 构建 ETL 管道，支持 PDF/Word/TXT 多格式文档解析与智能切分；Embedding 模型选用阿里百炼 `text-embedding-v3`，检索参数（topK、相似度阈值）可动态调优。最终实现 AI 助手同时具备**动态业务查询（MCP）和静态知识问答（RAG）双通道能力**。

# RAG 常见面试题
## Q1：什么是 RAG？为什么要用它？
**RAG = Retrieval-Augmented Generation，检索增强生成。**

核心思想是：让大模型在回答问题前，先去外部知识库"查资料"，再基于查到的资料生成回答。

**为什么需要它**：大模型有三个硬伤——训练数据有截止日期、不知道企业私有信息、可能编造答案（幻觉）。RAG 通过"先检索、再生成"的方式，让大模型基于真实资料回答，大幅降低幻觉。

**通俗比喻**：没有 RAG 的大模型是闭卷考试，只能靠记忆；有 RAG 的大模型是开卷考试，可以翻书查资料。

## Q2：RAG 的完整工作流程是什么？
分两个阶段：

**离线索引阶段**（系统启动时）：

```text
文档 → 加载 → 切分 → Embedding → 存入向量库
```

**在线检索阶段**（用户提问时）：

```text
用户提问 → Embedding → 向量库检索 → 拼增强提示词 → 大模型生成
```

三步核心：检索（Retrieval）+ 增强（Augmented）+ 生成（Generation），这就是 RAG 名字的来源。

## Q3：RAG 和微调（Fine-tuning）有什么区别？
| 维度 | RAG | 微调 |
| --- | --- | --- |
| **成本** | 低 | 高 |
| **更新** | 改知识库即可 | 需重新训练 |
| **实时性** | 强 | 弱 |
| **幻觉** | 大幅降低 | 不一定 |
| **适合场景** | 知识问答、企业文档 | 风格定制、特定任务 |


**企业落地首选 RAG**——便宜、灵活、见效快。

## Q4：Embedding 是什么？为什么需要它？
**Embedding 就是把文本变成一串数字（向量）的过程。**

计算机只懂数字，不懂语义。Embedding 把"语义"翻译成"数字坐标"，让语义相近的文本在向量空间里距离也相近。

举例：

```text
"体检当天请空腹"     → (0.21, 0.83, -0.15, ...)
"体检当天不能吃东西" → (0.23, 0.81, -0.12, ...)  ← 很近
"体检报告5天寄出"    → (-0.51, 0.12, 0.78, ...)  ← 很远
```

**没有 Embedding，RAG 就只能按关键词匹配，不能按语义检索。**

## Q5：为什么文档要切分成 chunk？切多大合适？
**必须切分，三个原因**：

1. **大模型有输入长度限制**——一篇 5 万字 PDF 塞不进
2. **检索精度**——整篇存一个向量，检索到的还是整篇，信息太杂
3. **切太大 vs 切太小**——太大包含无关信息，太小语义不完整

**你项目用的参数**：

+ chunk 大小：500 token
+ 重叠：100 token（避免断句问题）
+ 最小字符数：100
+ 最多切 1000 块

**重叠的意义**：相邻块有重叠，保证句子不被切断。

## Q6：向量数据库的作用是什么？为什么不用 MySQL？
**向量数据库专门存储向量，支持"相似度检索"**——在百万级向量里毫秒级找到最像的几条。

| 对比 | MySQL | 向量数据库 |
| --- | --- | --- |
| 查询方式 | `WHERE id=1` 精确匹配 | "找最相似的" |
| 索引 | B+ 树 | HNSW / IVF |
| 擅长 | 精确查询 | 相似度检索 |


**两者互补，不是替代关系。**

## Q7：常见的向量数据库有哪些？
**扩展型**（已有数据库 + 向量扩展）：

+ Redis（RediSearch 扩展）
+ pgvector（PostgreSQL 扩展）
+ Elasticsearch（向量字段）

**专用型**：

+ Milvus（国产开源，十亿级）
+ Qdrant（Rust 编写，性能强）
+ Chroma（轻量嵌入式）

**你项目的情况**：尝试过 Redis Stack，最后因为 RediSearch 模块依赖问题，改用 Spring AI 内置的 `SimpleVectorStore`（内存版），启动时重新加载知识库。

## Q8：什么是提示词模板？在 RAG 里起什么作用？
**提示词模板是"拼接器"**——把检索到的资料和用户问题按固定格式拼成一段完整的提示词。

Spring AI 的 `QuestionAnswerAdvisor` 默认模板类似：

```text
基于以下资料回答问题：
【资料】{检索到的内容}
【问题】{用户问题}
```

**作用**：让大模型明确"基于这些资料回答"，而不是靠记忆瞎编。

## Q9：你项目里的 RAG 是怎么实现的？
**技术栈**：Spring AI 1.1.8 + 阿里百炼 Embedding + RediSearch

**核心组件**：

+ `TikaDocumentReader`：解析 PDF/Word/TXT 多格式文档
+ `TokenTextSplitter`：智能切分（500 token/块，100 重叠）
+ `text-embedding-v3`：阿里百炼的 Embedding 模型
+ `QuestionAnswerAdvisor`：RAG 增强顾问

**知识库**：8 类文档（体检须知、套餐说明、医学术语表、常见问题、报告解读指南、健康建议、营养指导、疾病预防）

**流程**：启动时自动加载 → 切分 → 向量化 → 存内存；用户提问时 → 检索 Top-3 → 增强提示词 → 大模型生成。

## Q11：RAG 和 MCP 有什么区别？
| 维度 | RAG | MCP |
| --- | --- | --- |
| **本质** | 技术架构 | 通信协议 |
| **解决** | 回答知识问题 | 操作外部系统 |
| **数据** | 静态知识（文档） | 动态数据（业务接口） |
| **比喻** | 开卷考试 | USB-C 接口 |


**两者互补**：MCP 管做事（查订单、下单、预约），RAG 管答题（体检须知、医学术语）。你项目的 AI 助手同时具备这两个能力。

## Q12：RAG 的检索参数怎么调？
**两个关键参数**：

| 参数 | 作用 | 你项目的值 |
| --- | --- | --- |
| **topK** | 返回最相关的几条 | 3 |
| **similarityThreshold** | 相似度阈值，低于此值不返回 | 0.5 |


**调优思路**：

+ topK 太小 → 可能漏掉相关信息
+ topK 太大 → 引入无关内容，干扰大模型
+ 阈值太高 → 检索不到内容
+ 阈值太低 → 引入噪声

**建议**：先用默认值跑通，再根据实际问答效果逐步调优。

## Q13：RAG 的幻觉问题解决了吗？
**大幅降低，但不能完全消除。**

RAG 让大模型基于真实资料回答，但如果：

+ 检索没找到相关内容
+ 检索到的内容本身有误
+ 大模型没有正确理解检索内容

仍然可能出错。

**所以 RAG 不是万能的**，还需要配合：

+ 优质的知识库
+ 合理的检索参数
+ 明确的系统提示词

## Q14：如何评估 RAG 的效果？
**三个维度**：

| 维度 | 指标 |
| --- | --- |
| **检索质量** | Recall@K（前 K 条是否包含正确答案） |
| **回答质量** | 准确率、相关性、流畅度 |
| **幻觉率** | 编造内容的比例 |


**简单做法**：准备 20-30 个测试问题，人工评估 AI 回答是否正确。
