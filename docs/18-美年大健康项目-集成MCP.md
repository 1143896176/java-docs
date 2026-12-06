---
title: "集成MCP"
---

# MCP 概述
## MCP 是什么
**MCP（Model Context Protocol，模型上下文协议）** 是由 Anthropic（**Claude 大语言模型**的开发公司）于 2024 年底推出的一项开放标准协议。

**MCP 是定义在「AI 应用（****MCP 客户端****）」和「外部数据源/工具（****MCP 服务器****）」之间的标准化通信协议。让 AI 模型能统一调用外部世界的接口和数据。**

**我们可以让 SpringBoot 项目实现 MCP 协议（我们的项目就是一个实现了 MCP 协议的 MCP 服务器），这样 AI 应用就可以直接调用 SpringBoot 项目中所有的业务接口**，实现**自然语言驱动**的系统操作。



所谓的自然语言驱动的系统是：**你直接在 AI 应用（MCP 客户端）中描述一段话，它就能帮你把事儿办了，不用你手动去点按钮、填表单。**



假设你想给一个患者预约明天上午的体检：

**传统方式（手动操作）**

1. 打开体检管理系统
2. 点击"预约管理"菜单
3. 选择"新建预约"
4. 在下拉框里选患者、选医生
5. 选日期和时间
6. 点击"保存"按钮
7. 确认弹窗

**至少 7 步，耗时 1~2 分钟**



**自然语言驱动方式（有了 MCP）**

你直接在对话框里打字或说话：

"帮我把张三预约到李医生明天上午 10 点的体检"

AI 自动完成所有操作，**一句话搞定，耗时 3 秒**。

## MCP 客户端
**MCP客户端，简单说就是连接并使用MCP服务器能力的AI应用程序。** 它是你和 AI交互的入口，负责把你的指令转成MCP服务器能懂的操作

常见的MCP客户端可以分为以下几类，以下分类基本覆盖了主流的AI开发和使用场景：

| **类别** | **常见客户端** | **特点与适用场景** |
| --- | --- | --- |
| **桌面AI应用** | Claude Desktop（**桌面助手**）
Claude Code（**编程工具**） | Anthropic官方出品，配置简单，是最直接的入门选择。 |
| **IDE与代码编辑器** | **VS Code (及Copilot)**、**Cursor**、**Windsurf**、Cline、JetBrains AI Assistant | 将AI能力深度集成到开发环境，是开发者使用MCP最自然的场景。比如Cursor和VS Code Copilot都原生支持MCP。 |
| **AI Agent与框架** | Goose(**开源AI智能体**)
Continue(**开源AI代码助手插件**)
Genkit（**开源AI应用开发框架**） | 这些是更强大的AI智能体或开发框架，能基于MCP执行复杂的多步骤任务。 |
| **其他工具与平台** | LibreChat、Raycast、Postman、ChatGPT | 范围很广，包括通用的AI聊天界面、系统效率工具、甚至API调试工具，都在通过MCP扩展自身能力。 |


**这些客户端存在的意义，是让你可以通过自然语言对话，让AI直接操作各种工具和数据**

## MCP 服务器
**MCP服务器简单说，就是一个“翻译官”或“中间人”或“适配器”。**

**MCP 服务器的职责：**

| **职责** | **说明** |
| --- | --- |
| **暴露能力** | 把自己能做的事（比如查询数据库、发邮件、创建文件）用MCP标准格式“告诉”AI |
| **接收指令** | 接收AI发来的请求（比如“查一下今天的预约量”） |
| **执行业务** | 真正去干活（调用你的SpringBoot接口、查MySQL、操作文件等） |
| **返回结果** | 把执行结果翻译成AI能懂的格式返回给AI |




**说白了：**

![](/images/623d00ec272db24e.png)

+ AI说人话 → MCP服务器翻译成API调用 → 你的系统执行并返回数据 → MCP服务器翻译成自然语言 → AI回答用户



**MCP服务器 = 让AI能"动手干活"的适配器，把AI的指令变成真实操作，再把结果翻译给AI听。**

****

# MCP 协议
MCP（模型上下文协议）可以理解为**AI领域的"通用接口标准"**。它的诞生，主要是为了解决AI模型与外部工具、数据源集成时“各自为政”的混乱局面。

## 为什么需要MCP？
在MCP出现之前，每当你想让一个AI（如Claude）去调用一个新工具（比如Gitee或日历），都需要为这个组合单独写一套适配代码。这种方式的弊端非常明显：

+ **开发成本高**：每接入一个新工具，都要开发特定的插件，代码难以复用。
+ **切换模型麻烦**：为ChatGPT写的工具，Claude用不了，反之亦然，造成大量重复劳动。
+ **生态碎片化**：工具开发者需要为不同AI平台分别进行适配，维护负担很重。

MCP正是为解决这个痛点而生。它提供了一个标准化的“中间层”，**让模型和工具可以像用USB-C接口连接一样，实现“即插即用”**。

MCP（Model Context Protocol，模型上下文协议）是一个开放标准，旨在为AI应用与大语言模型（LLM）与外部数据源、工具和服务之间，建立统一、安全、高效的双向通信通道。你可以把它看作是AI领域的"通用接口"或"USB-C"标准。

## 核心理念
在没有统一协议前，每让一个**AI模型接入一个新工具**（如数据库、API），都需要编写特定的"适配代码"，形成了极高的"**N×M**"集成复杂度。MCP的核心思想是通过定义一套标准，**将集成复杂度从"乘数关系（N×M）"简化为"加数关系（N+M）"**。这意味着，开发者只需为工具开发一次MCP服务器，任何支持MCP的AI客户端都可以直接调用它，实现"即插即用"。

## 核心架构：三层模型
MCP采用经典的"客户端-服务器"架构，并创新地引入了"宿主"层，形成三层结构：

1. **MCP 宿主 (Host)**：AI应用本身，如你正在使用的AI IDE（如Cursor）、聊天应用等。它是用户交互的入口，负责管理多个MCP客户端。
2. **MCP 客户端 (Client)**：嵌入在宿主应用内部，与特定的MCP服务器保持一对一连接。它的核心工作是与服务器通信，并将服务器的能力"翻译"给AI模型，同时把AI的请求（如"调用xxx工具"）发送给服务器执行。
3. **MCP 服务器 (Server)**：能力的最终提供者。它是一个独立的轻量级程序，通过MCP协议向外暴露其功能。服务器可以运行在本地，也可以部署在云端。

## MCP 服务器的三大核心功能 (Primitives)
MCP服务器通过以下三种主要功能向客户端提供能力：

+ **工具 (Tools)**：**可执行的函数**，供AI模型调用以执行操作，如查询数据库、发送邮件、创建订单等。AI模型可以理解工具的描述和所需的参数，并自主决定何时调用它们。在VSCode中看到的13个工具就属于这一类。
+ **资源 (Resources)**：**只读的上下文数据**，供AI模型理解，如文件内容、数据库记录、网页信息等。资源就像AI的"参考文档"，为其提供回答问题的依据。
+ **提示词 (Prompts)**：**可复用的交互模板**，用于引导用户与AI进行特定任务的对话。

## 工作流程
一个典型的MCP交互流程如下：

1. **初始化与协商**：客户端与服务器建立连接后，会进行初始化协商，明确双方支持的协议版本和能力。
2. **工具发现**：客户端向服务器发送 `tools/list` 请求，服务器返回其提供的所有工具列表，包含名称、描述和参数定义（JSON Schema）。
3. **模型决策**：AI模型（Host）接收到用户问题，参考客户端提供的工具列表，决定是否需要调用某个工具。
4. **工具调用**：如果模型决定调用工具，客户端会向服务器发送 `tools/call` 请求，并传入模型生成的参数。
5. **结果返回**：服务器执行工具逻辑，将结果返回给客户端。
6. **注入上下文**：客户端将工具执行结果返回给AI模型，模型结合结果信息生成最终回答返回给用户。

## MCP的实际价值
对于你和团队来说，MCP意味着：

+ **一次开发，随处可用**：为SpringBoot系统开发一个MCP服务器，就能被Claude、VS Code Copilot等所有支持MCP的客户端调用。
+ **自然语言驱动系统**：用户可以直接用日常对话的方式，让AI去查询、操作你的业务系统，真正实现“**对话即操作**”。
+ **连接整个AI生态**：**我们的系统（通过实现 MCP 协议）可以像用USB接口连接电脑一样，轻松地连接到一个庞大、不断增长的软件生态中去。**

# 大健康项目集成 MCP
我们要完成的功能是：通过 vscode 中的 copilot 的 AI 对话直接调用后端系统的业务，比如查询套餐、创建预约等

## 第一步：添加 MCP 服务器依赖
在项目的 `pom.xml` 文件中，添加指定的 `spring-ai-starter-mcp-server-webmvc` 依赖。这个依赖会自动配置一个 MCP 服务器端点。

```xml
&lt;dependency&gt;
    &lt;groupId&gt;org.springframework.ai&lt;/groupId&gt;
    &lt;artifactId&gt;spring-ai-starter-mcp-server-webmvc&lt;/artifactId&gt;
    &lt;version&gt;1.1.8&lt;/version&gt;
    &lt;scope&gt;compile&lt;/scope&gt;
&lt;/dependency&gt;
```

## 第二步：**启用MCP（模型上下文协议）服务器功能**
**application.yml 配置示例:**

```yaml
spring:
  ai:
    mcp:
      server:
        enabled: true
        protocol: STATELESS
        name: mnd-health-hub-mcp
        version: 1.0.0
        streamable-http:
          mcp-endpoint: /mcp
```

这个配置是**为Spring Boot项目启用MCP（模型上下文协议）服务器功能**，让应用能够以无状态HTTP方式对外提供AI上下文服务。

各配置项作用：

+ `enabled: true` — 开启MCP服务器功能
+ `protocol: STATELESS` — 采用无状态模式（每次请求独立，不保存会话状态）
    - **STATELESS** (无状态)：服务器不保存任何会话状态，每个请求都是独立的。水平扩展最简单，非常契合云原生和微服务架构，适用于如查询类、计算类操作。
    - **STREAMABLE** (可流式/有状态)：服务器会维护会话状态，支持双向通信和流式响应，功能最完整，适用于需要实时通知、进度跟踪、或复杂交互的场景。
+ `name` / `version` — 服务器的标识名称和版本号
+ `streamable-http.mcp-endpoint: /mcp` — 指定客户端访问该服务的HTTP端点路径

## 第三步：暴露业务能力为 MCP 工具 (Tools)
这是最核心的一步。我们需要创建一个或多个 `@Service` 类，将现有的 `Service` 方法通过 `@Tool` 注解暴露出去。Spring AI 会自动扫描并注册这些方法为 MCP 工具。以下是提炼出的几个关键 MCP 工具：

### 套餐查询工具
```java
package com.mnd.healthhub.mcp.tools;

import com.mnd.healthhub.common.PageResult;
import com.mnd.healthhub.front.service.GoodsService;
import com.mnd.healthhub.mis.service.MedExamPackageService;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 体检套餐 MCP 工具
 * 提供套餐查询、分页列表、分类推荐等能力
 */
@Service
@RequiredArgsConstructor
public class PackageMcpTools {

    private final GoodsService goodsService;
    private final MedExamPackageService medExamPackageService;

    /**
     * 根据套餐ID查询套餐详情
     */
    @Tool(description = "根据套餐ID查询体检套餐的完整详细信息，包含体检项目、价格、图片等")
    public Map&lt;String, Object&gt; getPackageDetail(
            @ToolParam(description = "体检套餐的ID，比如 1、2、3", required = true) 
            Integer id) {
        return goodsService.getById(id);
    }

    /**
     * 分页查询在售套餐列表
     */
    @Tool(description = "分页查询所有上架的体检套餐列表，支持按关键词、套餐类型、性别、价格区间筛选")
    public Map&lt;String, Object&gt; listPackages(
            @ToolParam(description = "页码，从1开始", required = true) 
            Integer pageNo, 
            @ToolParam(description = "每页大小，建议10-20", required = true) 
            Integer pageSize, 
            @ToolParam(description = "搜索关键词，如'入职体检'，可选", required = false) 
            String keyword, 
            @ToolParam(description = "套餐类型：父母体检/入职体检/职场白领/个人高端/中青年体检，可选", required = false) 
            String packageType) {

        Map&lt;String, Object&gt; params = new HashMap<>();
        params.put("pageNo", pageNo);
        params.put("pageSize", pageSize);
        params.put("startIndex", (pageNo - 1) * pageSize);
        if (keyword != null && !keyword.isEmpty()) {
            params.put("keyword", keyword);
        }
        if (packageType != null && !packageType.isEmpty()) {
            params.put("packageType", packageType);
        }

        PageResult&lt;Map&lt;String, Object&gt;> pageResult = goodsService.queryPage(params);
        Map&lt;String, Object&gt; result = new HashMap<>();
        result.put("total", pageResult.getTotal());
        result.put("list", pageResult.getRecords());
        result.put("pageNo", pageNo);
        result.put("pageSize", pageSize);
        return result;
    }

    /**
     * 获取各分类销量TOP4套餐
     */
    @Tool(description = "获取每个分类下销量排名前4的热门体检套餐，用于首页推荐展示")
    public Map&lt;Integer, List&lt;Map&lt;String, Object&gt;>> getTop4Packages(
            @ToolParam(description = "分类ID数组，比如 [1, 2, 3] 分别对应活动专区、热卖套餐、新品推荐", required = true) 
            Integer[] categoryIds) {
        return goodsService.getTop4CategoryIds(categoryIds);
    }

    /**
     * 根据快照ID查询套餐快照
     */
    @Tool(description = "根据商品快照ID查询套餐在购买时的完整快照信息，包含所有体检项目明细")
    public Map&lt;String, Object&gt; getPackageSnapshot(
            @ToolParam(description = "商品快照ID，一般是24位十六进制字符串", required = true) 
            String snapshotId) {
        // 注意：这个方法需要customerId，传null表示不需要权限校验（供内部调用）
        return goodsService.getBySnapshotId(snapshotId, null);
    }
}
```

### 预约管理工具
```java
package com.mnd.healthhub.mcp.tools;

import cn.hutool.core.util.IdUtil;
import cn.hutool.core.util.IdcardUtil;
import com.mnd.healthhub.common.PageResult;
import com.mnd.healthhub.db.entity.MedExamAppointmentEntity;
import com.mnd.healthhub.front.service.AppointmentService;
import com.mnd.healthhub.front.service.TradeOrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

/**
 * 体检预约 MCP 工具
 * 提供预约创建、查询、签到、完成体检等能力
 */
@Service
@RequiredArgsConstructor
public class AppointmentMcpTools {

    private final AppointmentService appointmentService;
    private final TradeOrderService tradeOrderService;
    private final com.mnd.healthhub.mis.service.AppointmentService misAppointmentService;

    /**
     * 创建体检预约
     */
    @Tool(description = "为已下单的客户创建体检预约，需要提供订单ID、预约日期、患者姓名、身份证号、手机号。预约日期必须在未来60天内。")
    public String createAppointment(
            @ToolParam(description = "客户ID（登录用户的ID）", required = true) 
            Integer customerId, 
            @ToolParam(description = "订单ID（支付完成的订单）", required = true) 
            Integer orderId, 
            @ToolParam(description = "预约日期，格式 yyyy-MM-dd，比如 2026-09-20", required = true) 
            String appointmentDate, 
            @ToolParam(description = "患者姓名，2-10个汉字", required = true) 
            String patientName, 
            @ToolParam(description = "患者身份证号，18位", required = true) 
            String idCardNo, 
            @ToolParam(description = "患者手机号，11位", required = true) 
            String phone, 
            @ToolParam(description = "详细地址", required = true) 
            String address, 
            @ToolParam(description = "公司名称，选填", required = false) 
            String company) {

        // 校验订单归属
        tradeOrderService.checkOrderOwnership(orderId, customerId);

        // 校验身份证
        if (!IdcardUtil.isValidCard18(idCardNo)) {
            return "身份证号无效";
        }

        // 提取生日和性别
        String birthDate = IdcardUtil.getBirthDate(idCardNo).toDateStr();
        String gender = IdcardUtil.getGenderByIdCard(idCardNo) == 1 ? "男" : "女";

        // 构建预约实体
        MedExamAppointmentEntity appointment = new MedExamAppointmentEntity();
        appointment.setOrderId(orderId);
        appointment.setAppointmentDate(appointmentDate);
        appointment.setPatientName(patientName);
        appointment.setIdCardNo(idCardNo);
        appointment.setPhone(phone);
        appointment.setAddress(address);
        appointment.setCompany(company);
        appointment.setAppointmentNo(IdUtil.simpleUUID().toUpperCase());
        appointment.setBirthDate(birthDate);
        appointment.setGender(gender);

        // 执行预约
        String result = appointmentService.save(appointment);
        return switch (result) {
            case "预约成功" -> "预约成功！预约编号：" + appointment.getAppointmentNo();
            case "当天预约已满，请选择其它日期" -> "当天预约已满，请选择其它日期";
            default -> "预约失败：" + result;
        };
    }

    /**
     * 分页查询预约列表
     */
    @Tool(description = "分页查询客户的体检预约记录列表，支持按状态和日期筛选")
    public Map&lt;String, Object&gt; listAppointments(
            @ToolParam(description = "客户ID", required = true) 
            Integer customerId, 
            @ToolParam(description = "页码，从1开始", required = true) 
            Integer pageNo, 
            @ToolParam(description = "每页大小", required = true) 
            Integer pageSize, 
            @ToolParam(description = "预约状态：1-未签到，2-已签到，3-已完成，选填", required = false) 
            String status) {

        Map&lt;String, Object&gt; params = new HashMap<>();
        params.put("customerId", customerId);
        params.put("pageNo", pageNo);
        params.put("pageSize", pageSize);
        params.put("startIndex", (pageNo - 1) * pageSize);
        if (status != null && !status.isEmpty()) {
            params.put("status", status);
        }

        PageResult&lt;Map&lt;String, Object&gt;> pageResult = appointmentService.queryPage(params);
        Map&lt;String, Object&gt; result = new HashMap<>();
        result.put("total", pageResult.getTotal());
        result.put("list", pageResult.getRecords());
        result.put("pageNo", pageNo);
        result.put("pageSize", pageSize);
        return result;
    }

    /**
     * 查询预约详情
     */
    @Tool(description = "根据预约编号查询预约的完整详细信息，包含体检人信息、预约状态等")
    public Map&lt;String, Object&gt; getAppointmentDetail(
            @ToolParam(description = "预约编号，如 F7ADC0D6C1AB4E18A5B7C72005E72AA5", required = true) 
            String appointmentNo) {
        return misAppointmentService.getByAppointmentNo(appointmentNo);
    }
}
```

### 订单与支付工具
```java
package com.mnd.healthhub.mcp.tools;

import com.mnd.healthhub.common.PageResult;
import com.mnd.healthhub.front.service.TradeOrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

/**
 * 订单与支付 MCP 工具
 * 提供订单创建、查询、退款等能力
 */
@Service
@RequiredArgsConstructor
public class OrderMcpTools {

    private final TradeOrderService tradeOrderService;

    /**
     * 创建支付订单
     */
    @Tool(description = "为指定客户创建支付订单，生成微信支付二维码。下单成功后会自动检查风控规则。")
    public Map&lt;String, Object&gt; createOrder(
            @ToolParam(description = "客户ID", required = true) 
            Integer customerId, 
            @ToolParam(description = "体检套餐商品ID", required = true) 
            Integer goodsId, 
            @ToolParam(description = "购买数量，至少1份", required = true) 
            Integer quantity) {

        Map&lt;String, Object&gt; result = tradeOrderService.createPayment(customerId, goodsId, quantity);
        if (result == null) {
            Map&lt;String, Object&gt; error = new HashMap<>();
            error.put("success", false);
            error.put("message", "订单创建失败：触发风控限制，该客户今日下单已达上限");
            return error;
        }
        result.put("success", true);
        result.put("message", "订单创建成功，请扫码支付");
        return result;
    }

    /**
     * 分页查询订单列表
     */
    @Tool(description = "分页查询客户的订单列表，支持按订单状态和关键词筛选")
    public Map&lt;String, Object&gt; listOrders(
            @ToolParam(description = "客户ID", required = true) 
            Integer customerId, 
            @ToolParam(description = "页码，从1开始", required = true) 
            Integer pageNo, 
            @ToolParam(description = "每页大小", required = true) 
            Integer pageSize, 
            @ToolParam(description = "订单状态：1-待支付，3-已完成，5-已预约，6-已完成体检，选填", required = false) 
            String orderStatus) {

        Map&lt;String, Object&gt; params = new HashMap<>();
        params.put("customerId", customerId);
        params.put("pageNo", pageNo);
        params.put("pageSize", pageSize);
        params.put("startIndex", (pageNo - 1) * pageSize);
        if (orderStatus != null && !orderStatus.isEmpty()) {
            params.put("orderStatus", orderStatus);
        }

        PageResult&lt;Map&lt;String, Object&gt;> pageResult = tradeOrderService.queryPage(params);
        Map&lt;String, Object&gt; result = new HashMap<>();
        result.put("total", pageResult.getTotal());
        result.put("list", pageResult.getRecords());
        result.put("pageNo", pageNo);
        result.put("pageSize", pageSize);
        return result;
    }

    /**
     * 查询订单支付状态
     */
    @Tool(description = "根据订单流水号查询支付结果，返回是否已支付")
    public Map&lt;String, Object&gt; getPaymentStatus(
            @ToolParam(description = "订单流水号，如 5F8E9A2B3C4D5E6F7G8H9I0J1K2L3M4N", required = true) 
            String outTradeNo) {
        boolean paid = tradeOrderService.getPaymentResult(outTradeNo);
        Map&lt;String, Object&gt; result = new HashMap<>();
        result.put("outTradeNo", outTradeNo);
        result.put("paid", paid);
        result.put("status", paid ? "已支付" : "未支付");
        return result;
    }

    /**
     * 申请退款
     */
    @Tool(description = "根据订单ID为客户申请退款，退款金额将原路返回")
    public String refundOrder(
            @ToolParam(description = "客户ID", required = true) 
            Integer customerId, 
            @ToolParam(description = "订单ID", required = true) 
            Integer orderId) {
        try {
            tradeOrderService.refund(customerId, orderId);
            return "退款申请已提交，请等待微信处理";
        } catch (Exception e) {
            return "退款申请失败：" + e.getMessage();
        }
    }
}
```

### 科室流量调控工具
```java
package com.mnd.healthhub.mcp.tools;

import cn.hutool.json.JSONObject;
import com.mnd.healthhub.app.service.FlowRegulationService;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 流量调控 MCP 工具
 * 提供科室推荐、排队信息查询等能力
 */
@Service
@RequiredArgsConstructor
public class FlowRegulationMcpTools {

    private final FlowRegulationService flowRegulationService;

    /**
     * 获取推荐科室列表（核心功能）
     */
    @Tool(description = "获取当前系统推荐的就诊科室列表，按流量调控策略（自动按权重/手动按优先级）排序，用于导诊分流")
    public List&lt;JSONObject&gt; getRecommendedDepartments() {
        return flowRegulationService.getRecommendations();
    }

    /**
     * 获取科室详情（可扩展）
     */
    @Tool(description = "根据科室名称查询科室的流量调控详情，包含当前排队人数、最大容量、权重等")
    public String getDepartmentDetail(
            @ToolParam(description = "科室名称，如'眼科'、'内科'", required = true) 
            String departmentName) {
        // 这里可以调用您已有的方法，如果暂时没有，可以返回占位信息
        // 实际项目中可以扩展 FlowRegulationService 添加按名称查询的方法
        List&lt;JSONObject&gt; list = flowRegulationService.getRecommendations();
        for (JSONObject item : list) {
            if (departmentName.equals(item.getStr("departmentName"))) {
                return item.toStringPretty();
            }
        }
        return "未找到科室: " + departmentName;
    }
}
```

## 第四步：将 MCP 工具注册到 Spring AI 框架中
编写以下配置类：

```java
package com.mnd.healthhub.mcp.config;

import com.mnd.healthhub.mcp.tools.AppointmentMcpTools;
import com.mnd.healthhub.mcp.tools.FlowRegulationMcpTools;
import com.mnd.healthhub.mcp.tools.OrderMcpTools;
import com.mnd.healthhub.mcp.tools.PackageMcpTools;
import org.springframework.ai.tool.ToolCallbackProvider;
import org.springframework.ai.tool.method.MethodToolCallbackProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class McpToolConfig {

    @Bean
    public ToolCallbackProvider mcpToolProvider(
            PackageMcpTools packageMcpTools, 
            AppointmentMcpTools appointmentMcpTools, 
            FlowRegulationMcpTools flowRegulationMcpTools, 
            OrderMcpTools orderMcpTools) {

        return MethodToolCallbackProvider.builder()
                .toolObjects(packageMcpTools, appointmentMcpTools, flowRegulationMcpTools, orderMcpTools)
                .build();
    }
}
```

这个配置类是**将项目中定义的四个MCP工具类统一注册到Spring AI框架中**，让它们能够被AI客户端通过MCP协议调用。

核心机制是通过`MethodToolCallbackProvider`扫描这些类中标注了`@Tool`注解的方法，自动生成工具回调（ToolCallback）并对外暴露，这样AI模型在执行相关任务时就能识别并调用这些工具来获取数据或执行业务操作。

## 第五步：使用 vscode 的GitHub Copilot 插件配置 MCP 客户端
### 关于vscode 的GitHub Copilot 插件
**GitHub Copilot 插件是 GitHub 公司开发的一款 AI 编程助手插件**，运行在 VSCode 等编辑器里，帮你写代码、查问题、完成任务。

**开发公司：**GitHub（已被 Microsoft 收购）。Copilot 是 GitHub 与 OpenAI 合作打造的。

**核心产品形态**：对于 VSCode 用户，它就是一个**官方插件**，直接作为 AI 能力的内置入口，支持聊天、代码补全等功能 

新版本的 vscode 自带该插件。

### 使用该插件配置 MCP 客户端连接 MCP 服务器
**第一步：**在 vscode 中， `ctrl + shift + p`，输入 `MCP: Add Server`

![](/images/e5459584d53c14f4.png)

**第二步：**点击连接到实现 MCP 协议的远程 HTTP 服务器

![](/images/e8b4aac4987b4b15.png)

**第三步：**输入服务器 URL

[http://localhost:8080/api/mcp](http://localhost:8080/api/mcp)

![](/images/298c86e3aa993d20.png)

**第四步：**输入服务器 ID，随意，我们写成项目名吧：`mnd-heal-hub`

![](/images/a35360e27aaf0e2e.png)

**第五步：**选择全局生效还是只在当前工作区生效，随意

![](/images/8c7469ea2a82a77d.png)

**第六步：**如果 MCP 服务器是出于启动状态的，在 vscode 中应该显示下面的配置

![](/images/c9b371c4a6142cc5.png)

在 vscode 当前工作区的根目录下会生成 `.vscode/mcp.json`文件，`.vscode/mcp.json` 是 VSCode 工作区级别的**MCP 服务器配置文件**，告诉 VSCode 去哪里连接 MCP 服务器以及如何连接。

## 第六步：在 MCP 客户端使用自然语言驱动系统
**MCP客户端是用自然语言对话的，但自然语言并不是“随便说都行”，而是有隐形的限制和边界**。

那自然语言自由在哪里？用户端可以**用最随意、最口语化**的方式提问。

下面针对我们 MCP 服务器对外暴露的工具给出了一些自然语言，大家可以尝试使用这些自然语言来测试功能是否可用。



在 vscode 中 `ctrl + shift + i`**打开 Copilot 侧边栏**，进入聊天界面：

![](/images/0667860702e0a4cb.png)



**比如输入：帮我查一下套餐ID为5的详情**

![](/images/fe8d61530f58f057.png)

### PackageMcpTools（套餐工具）
| **工具方法** | **用户问法** |
| --- | --- |
| `getPackageDetail(id)` | • “帮我查一下套餐ID为5的详情”   • “体检套餐3包含哪些项目？”   • “我想看看入职体检套餐的具体内容” |
| `listPackages(pageNo, pageSize, keyword, packageType)` | • “给我列出所有在售的体检套餐”   • “推荐一些父母体检套餐”   • “搜索关键词‘入职’的套餐”   • “中青年体检套餐有哪些？每页显示10条” |
| `getTop4Packages(categoryIds)` | • “首页推荐的热门套餐有哪些？”   • “每个分类下销量最好的4个套餐给我看看”   • “活动专区有哪些爆款套餐？” |
| `getPackageSnapshot(snapshotId)` | • “帮我查一下快照ID为 abc123... 的套餐快照信息”   • “我要看购买时的套餐明细快照” |


### AppointmentMcpTools（预约工具）
| **工具方法** | **典型用户问法** |
| --- | --- |
| `createAppointment(customerId, orderId, appointmentDate, patientName, idCardNo, phone, address, company)` | • “我要预约体检，订单号是10086，预约9月20号”   • “帮我把张三的体检约在2026-10-01”   • “身份证号110101199001011234，手机13800138000，预约后天”   • “为公司员工李四创建体检预约” |
| `listAppointments(customerId, pageNo, pageSize, status)` | • “查看我的所有预约记录”   • “我有哪些未签到的预约？”   • “帮我分页查询我的预约列表，每页5条”   • “查一下我已完成的体检预约” |
| `getAppointmentDetail(appointmentNo)` | • “预约号F7ADC0D6...的详细信息是什么？”   • “查一下这个预约编号的状态”   • “帮我看看预约ABC123的体检人信息” |


### FlowRegulationMcpTools（流量调控/导诊工具）
| 工具方法 | 典型用户问法 |
| --- | --- |
| `getRecommendedDepartments()` | • “今天哪个科室人少？推荐我去哪个科室？”   • “给我推荐几个就诊科室”   • “当前排队最少的科室有哪些？”   • “导诊分流，帮我推荐科室” |
| `getDepartmentDetail(departmentName)` | • “眼科现在的排队情况怎么样？”   • “内科当前有多少人在排队？”   • “查一下放射科的最大容量和权重” |


### OrderMcpTools（订单/支付工具）
| 工具方法 | 典型用户问法 |
| --- | --- |
| `createOrder(customerId, goodsId, quantity)` | • “我要购买套餐ID为10的商品，买2份”   • “下单购买入职体检套餐”   • “帮我生成支付订单” |
| `listOrders(customerId, pageNo, pageSize, orderStatus)` | • “查看我的所有订单”   • “我有哪些待支付的订单？”   • “查一下我已完成体检的订单列表”   • “分页查看我的订单，每页10条” |
| `getPaymentStatus(outTradeNo)` | • “订单流水号5F8E9A...支付成功了吗？”   • “查一下这笔订单的支付状态”   • “我付款了，帮我确认一下是否到账” |
| `refundOrder(customerId, orderId)` | • “我要退款，订单号是123”   • “帮我申请订单456的退款”   • “取消订单并退款” |


### 使用说明
1. **参数自动提取**：AI会从用户对话中提取工具所需的参数（如ID、日期、姓名等），如果缺失会反问用户补充。
2. **customerId 处理**：实际场景中，`customerId` 通常从登录态获取，用户不需要手动提供；但在样例中为了演示，你可以显式给出。
3. **组合调用**：一个复杂问题可能触发多个工具，例如“我想买个体检套餐然后预约”会先后调用 `listPackages` → `createOrder` → `createAppointment`。

# MCP 的安全边界缺失问题
## MCP 会走 Controller 吗
显然不会，可以看到对外暴露的 MCP 都是直接注入的 service，绕过了 Controller，也就是说 satoken 对 MCP 无用，没有任何权限控制。

也就是说，目前使用 MCP 客户端时，可以通过模拟参数来操作任何一个用户的数据，没有任何权限的控制，也没有登录的验证。非常危险。

## 正确的 MCP 安全架构
![](/images/a7288f2177b5be94.png)

## 我们当前的状态
**任何 MCP Client（Cursor、Claude Desktop、自定义脚本）都可以：**

1. 连接到你的 MCP Server
2. 列出所有 13 个工具 
3. 调用任何工具，传入任意参数 
4. 伪造 customerId，冒充任何用户 
5. 查看所有订单、预约、套餐信息
6. 创建、修改、退款任意订单

**系统对任何 MCP Client 完全透明！**

## 改造代码堵住身份伪造漏洞
### 添加 MCP 工具鉴权类
```java
package com.mnd.healthhub.mcp.config;

import cn.dev33.satoken.exception.NotLoginException;
import com.mnd.healthhub.config.satoken.StpCustomerUtil;
import com.mnd.healthhub.exception.HisException;

/**
 * MCP 工具鉴权工具类
 * 
 * MCP 工具方法不经过 Sa-Token 拦截器，需手动从 Token 解析用户身份。
 * 所有需要登录的 MCP 工具方法都必须调用本类方法获取真实用户ID，
 * 禁止信任外部传入的 customerId，防止身份伪造。
 * 
 * 适用范围：业务端客户（StpCustomerUtil，type=customer）
 */
public final class McpAuthUtil {

    private McpAuthUtil() {
    }

    /**
     * 从 Token 解析业务端客户ID
     *
     * @param token 登录令牌（由 /front/customer/login 接口颁发）
     * @return 客户ID
     * @throws HisException 未登录或 Token 无效时抛出
     */
    public static int requireCustomerId(String token) {
        if (token == null || token.trim().isEmpty()) {
            throw new HisException("请先登录：缺少用户Token", 401);
        }
        try {
            Object loginId = StpCustomerUtil.getLoginIdByToken(token);
            if (loginId == null) {
                throw new HisException("请先登录：Token 无效或已过期", 401);
            }
            return Integer.parseInt(loginId.toString());
        } catch (NotLoginException e) {
            throw new HisException("请先登录：Token 无效或已过期", 401);
        } catch (NumberFormatException e) {
            throw new HisException("Token 解析失败：用户ID格式异常", 401);
        }
    }
}
```

**特别注意：以上添加的鉴权工具类，仅仅是给业务端暴露了 MCP 工具。如果是给 MIS 端暴露 MCP 工具，以上代码还需要再添加代码。**



### 改造AppointmentMcpTools
```java
package com.mnd.healthhub.mcp.tools;

import cn.hutool.core.util.IdUtil;
import cn.hutool.core.util.IdcardUtil;
import com.mnd.healthhub.common.PageResult;
import com.mnd.healthhub.db.entity.MedExamAppointmentEntity;
import com.mnd.healthhub.exception.HisException;
import com.mnd.healthhub.front.service.AppointmentService;
import com.mnd.healthhub.front.service.TradeOrderService;
import com.mnd.healthhub.mcp.config.McpAuthUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

/**
 * 体检预约 MCP 工具
 * 提供预约创建、查询等能力
 */
@Service
@RequiredArgsConstructor
public class AppointmentMcpTools {

    private final AppointmentService appointmentService;
    private final TradeOrderService tradeOrderService;
    private final com.mnd.healthhub.mis.service.AppointmentService misAppointmentService;

    /**
     * 创建体检预约（需要登录）
     */
    @Tool(description = "为已下单的客户创建体检预约。需要登录，客户ID从Token中解析，无需手动传入。预约日期必须在未来60天内。")
    public String createAppointment(
        @ToolParam(description = "用户登录Token，从 /front/customer/login 接口获取", required = true) String token, 
        @ToolParam(description = "订单ID（支付完成的订单）", required = true) Integer orderId, 
        @ToolParam(description = "预约日期，格式 yyyy-MM-dd，比如 2026-09-20", required = true) String appointmentDate, 
        @ToolParam(description = "患者姓名，2-10个汉字", required = true) String patientName, 
        @ToolParam(description = "患者身份证号，18位", required = true) String idCardNo, 
        @ToolParam(description = "患者手机号，11位", required = true) String phone, 
        @ToolParam(description = "详细地址", required = true) String address, 
        @ToolParam(description = "公司名称，选填", required = false) String company) {

        int customerId = McpAuthUtil.requireCustomerId(token);

        // 校验订单归属
        tradeOrderService.checkOrderOwnership(orderId, customerId);

        // 校验身份证
        if (!IdcardUtil.isValidCard18(idCardNo)) {
            return "身份证号无效";
        }

        // 提取生日和性别
        String birthDate = IdcardUtil.getBirthDate(idCardNo).toDateStr();
        String gender = IdcardUtil.getGenderByIdCard(idCardNo) == 1 ? "男" : "女";

        // 构建预约实体
        MedExamAppointmentEntity appointment = new MedExamAppointmentEntity();
        appointment.setOrderId(orderId);
        appointment.setAppointmentDate(appointmentDate);
        appointment.setPatientName(patientName);
        appointment.setIdCardNo(idCardNo);
        appointment.setPhone(phone);
        appointment.setAddress(address);
        appointment.setCompany(company);
        appointment.setAppointmentNo(IdUtil.simpleUUID().toUpperCase());
        appointment.setBirthDate(birthDate);
        appointment.setGender(gender);

        String result = appointmentService.save(appointment);
        return switch (result) {
            case "预约成功" -> "预约成功！预约编号：" + appointment.getAppointmentNo();
            case "当天预约已满，请选择其它日期" -> "当天预约已满，请选择其它日期";
            default -> "预约失败：" + result;
        };
    }

    /**
     * 分页查询预约列表（需要登录，只查当前用户的）
     */
    @Tool(description = "分页查询当前登录客户的体检预约记录列表，支持按状态筛选。需要登录，客户ID从Token中解析。")
    public Map&lt;String, Object&gt; listAppointments(
        @ToolParam(description = "用户登录Token，从 /front/customer/login 接口获取", required = true) String token, 
        @ToolParam(description = "页码，从1开始", required = true) Integer pageNo, 
        @ToolParam(description = "每页大小", required = true) Integer pageSize, 
        @ToolParam(description = "预约状态：1-未签到，2-已签到，3-已完成，选填", required = false) String status) {

        int customerId = McpAuthUtil.requireCustomerId(token);

        Map&lt;String, Object&gt; params = new HashMap<>();
        params.put("customerId", customerId);
        params.put("pageNo", pageNo);
        params.put("pageSize", pageSize);
        params.put("startIndex", (pageNo - 1) * pageSize);
        if (status != null && !status.isEmpty()) {
            params.put("status", status);
        }

        PageResult&lt;Map&lt;String, Object&gt;> pageResult = appointmentService.queryPage(params);
        Map&lt;String, Object&gt; result = new HashMap<>();
        result.put("total", pageResult.getTotal());
        result.put("list", pageResult.getRecords());
        result.put("pageNo", pageNo);
        result.put("pageSize", pageSize);
        return result;
    }

    /**
     * 查询预约详情（需要登录，通过订单归属校验）
     */
    @Tool(description = "根据预约编号查询预约的完整详细信息，包含体检人信息、预约状态等。需要登录，只允许查询当前用户自己的预约。")
    public Map&lt;String, Object&gt; getAppointmentDetail(
        @ToolParam(description = "用户登录Token，从 /front/customer/login 接口获取", required = true) String token, 
        @ToolParam(description = "预约编号，如 F7ADC0D6C1AB4E18A5B7C72005E72AA5", required = true) String appointmentNo) {

        int customerId = McpAuthUtil.requireCustomerId(token);

        // 查询预约详情
        Map&lt;String, Object&gt; detail = misAppointmentService.getByAppointmentNo(appointmentNo);

        // 通过 orderId 校验预约归属
        Object orderIdObj = detail.get("orderId");
        if (orderIdObj == null) {
            throw new HisException("预约数据异常：缺少订单信息", 500);
        }
        Integer orderId = orderIdObj instanceof Integer ? (Integer) orderIdObj : Integer.parseInt(orderIdObj.toString());
        tradeOrderService.checkOrderOwnership(orderId, customerId);

        return detail;
    }
}
```

### 改造FlowRegulationMcpTools
```java
package com.mnd.healthhub.mcp.tools;

import cn.hutool.json.JSONObject;
import com.mnd.healthhub.app.service.FlowRegulationService;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 流量调控 MCP 工具
 * 提供科室推荐、排队信息查询等能力（公开数据，无需登录）
 */
@Service
@RequiredArgsConstructor
public class FlowRegulationMcpTools {

    private final FlowRegulationService flowRegulationService;

    /**
     * 获取推荐科室列表（公开接口，无需登录）
     */
    @Tool(description = "获取当前系统推荐的就诊科室列表，按流量调控策略（自动按权重/手动按优先级）排序，用于导诊分流。此接口为公开数据，无需登录。")
    public List&lt;JSONObject&gt; getRecommendedDepartments() {
        return flowRegulationService.getRecommendations();
    }

    /**
     * 获取科室详情（公开接口，无需登录）
     */
    @Tool(description = "根据科室名称查询科室的流量调控详情，包含当前排队人数、最大容量、权重等。此接口为公开数据，无需登录。")
    public String getDepartmentDetail(
        @ToolParam(description = "科室名称，如'眼科'、'内科'", required = true) String departmentName) {
        List&lt;JSONObject&gt; list = flowRegulationService.getRecommendations();
        for (JSONObject item : list) {
            if (departmentName.equals(item.getStr("departmentName"))) {
                return item.toStringPretty();
            }
        }
        return "未找到科室: " + departmentName;
    }
}
```

### 改造OrderMcpTools
```java
package com.mnd.healthhub.mcp.tools;

import com.mnd.healthhub.common.PageResult;
import com.mnd.healthhub.db.mapper.TradeOrderMapper;
import com.mnd.healthhub.exception.HisException;
import com.mnd.healthhub.front.service.TradeOrderService;
import com.mnd.healthhub.mcp.config.McpAuthUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

/**
 * 订单与支付 MCP 工具
 * 提供订单创建、查询、退款等能力
 */
@Service
@RequiredArgsConstructor
public class OrderMcpTools {

    private final TradeOrderService tradeOrderService;
    private final TradeOrderMapper tradeOrderMapper;

    /**
     * 创建支付订单（需要登录）
     */
    @Tool(description = "为当前登录客户创建支付订单，生成微信支付二维码。下单成功后会自动检查风控规则。需要登录，客户ID从Token中解析。")
    public Map&lt;String, Object&gt; createOrder(
        @ToolParam(description = "用户登录Token，从 /front/customer/login 接口获取", required = true) String token, 
        @ToolParam(description = "体检套餐商品ID", required = true) Integer goodsId, 
        @ToolParam(description = "购买数量，至少1份", required = true) Integer quantity) {

        int customerId = McpAuthUtil.requireCustomerId(token);

        Map&lt;String, Object&gt; result = tradeOrderService.createPayment(customerId, goodsId, quantity);
        if (result == null) {
            Map&lt;String, Object&gt; error = new HashMap<>();
            error.put("success", false);
            error.put("message", "订单创建失败：触发风控限制，该客户今日下单已达上限");
            return error;
        }
        result.put("success", true);
        result.put("message", "订单创建成功，请扫码支付");
        return result;
    }

    /**
     * 分页查询订单列表（需要登录，只查当前用户的）
     */
    @Tool(description = "分页查询当前登录客户的订单列表，支持按订单状态和关键词筛选。需要登录，客户ID从Token中解析。")
    public Map&lt;String, Object&gt; listOrders(
        @ToolParam(description = "用户登录Token，从 /front/customer/login 接口获取", required = true) String token, 
        @ToolParam(description = "页码，从1开始", required = true) Integer pageNo, 
        @ToolParam(description = "每页大小", required = true) Integer pageSize, 
        @ToolParam(description = "订单状态：1-待支付，3-已完成，5-已预约，6-已完成体检，选填", required = false) String orderStatus) {

        int customerId = McpAuthUtil.requireCustomerId(token);

        Map&lt;String, Object&gt; params = new HashMap<>();
        params.put("customerId", customerId);
        params.put("pageNo", pageNo);
        params.put("pageSize", pageSize);
        params.put("startIndex", (pageNo - 1) * pageSize);
        if (orderStatus != null && !orderStatus.isEmpty()) {
            params.put("orderStatus", orderStatus);
        }

        PageResult&lt;Map&lt;String, Object&gt;> pageResult = tradeOrderService.queryPage(params);
        Map&lt;String, Object&gt; result = new HashMap<>();
        result.put("total", pageResult.getTotal());
        result.put("list", pageResult.getRecords());
        result.put("pageNo", pageNo);
        result.put("pageSize", pageSize);
        return result;
    }

    /**
     * 查询订单支付状态（需要登录，严格校验订单归属）
     */
    @Tool(description = "根据订单流水号查询支付结果，返回是否已支付。需要登录，且只允许查询当前用户自己的订单。")
    public Map&lt;String, Object&gt; getPaymentStatus(
        @ToolParam(description = "用户登录Token，从 /front/customer/login 接口获取", required = true) String token, 
        @ToolParam(description = "订单流水号，如 5F8E9A2B3C4D5E6F7G8H9I0J1K2L3M4N", required = true) String outTradeNo) {

        int customerId = McpAuthUtil.requireCustomerId(token);

        // 严格校验订单归属
        Integer ownerId = tradeOrderMapper.findCustomerIdByOutTradeNo(outTradeNo);
        if (ownerId == null) {
            throw new HisException("订单不存在", 404);
        }
        if (!ownerId.equals(customerId)) {
            throw new HisException("无权查看该订单", 403);
        }

        boolean paid = tradeOrderService.getPaymentResult(outTradeNo);

        Map&lt;String, Object&gt; result = new HashMap<>();
        result.put("outTradeNo", outTradeNo);
        result.put("paid", paid);
        result.put("status", paid ? "已支付" : "未支付");
        return result;
    }

    /**
     * 申请退款（需要登录，校验订单归属）
     */
    @Tool(description = "根据订单ID为当前登录客户申请退款，退款金额将原路返回。需要登录，且只允许退当前用户自己的订单。")
    public String refundOrder(
        @ToolParam(description = "用户登录Token，从 /front/customer/login 接口获取", required = true) String token, 
        @ToolParam(description = "订单ID", required = true) Integer orderId) {

        int customerId = McpAuthUtil.requireCustomerId(token);

        try {
            tradeOrderService.refund(customerId, orderId);
            return "退款申请已提交，请等待微信处理";
        } catch (Exception e) {
            return "退款申请失败：" + e.getMessage();
        }
    }
}
```

### 改造PackageMcpTools
```java
package com.mnd.healthhub.mcp.tools;

import com.mnd.healthhub.common.PageResult;
import com.mnd.healthhub.front.service.GoodsService;
import com.mnd.healthhub.mcp.config.McpAuthUtil;
import com.mnd.healthhub.mis.service.MedExamPackageService;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 体检套餐 MCP 工具
 * 提供套餐查询、分页列表、分类推荐等能力
 */
@Service
@RequiredArgsConstructor
public class PackageMcpTools {

    private final GoodsService goodsService;
    private final MedExamPackageService medExamPackageService;

    /**
     * 根据套餐ID查询套餐详情（公开接口，无需登录）
     */
    @Tool(description = "根据套餐ID查询体检套餐的完整详细信息，包含体检项目、价格、图片等。此接口为公开数据，无需登录。")
    public Map&lt;String, Object&gt; getPackageDetail(
        @ToolParam(description = "体检套餐的ID，比如 1、2、3", required = true) Integer id) {
        return goodsService.getById(id);
    }

    /**
     * 分页查询在售套餐列表（公开接口，无需登录）
     */
    @Tool(description = "分页查询所有上架的体检套餐列表，支持按关键词、套餐类型筛选。此接口为公开数据，无需登录。")
    public Map&lt;String, Object&gt; listPackages(
        @ToolParam(description = "页码，从1开始", required = true) Integer pageNo, 
        @ToolParam(description = "每页大小，建议10-20", required = true) Integer pageSize, 
        @ToolParam(description = "搜索关键词，如'入职体检'，可选", required = false) String keyword, 
        @ToolParam(description = "套餐类型：父母体检/入职体检/职场白领/个人高端/中青年体检，可选", required = false) String packageType) {

        Map&lt;String, Object&gt; params = new HashMap<>();
        params.put("pageNo", pageNo);
        params.put("pageSize", pageSize);
        params.put("startIndex", (pageNo - 1) * pageSize);
        if (keyword != null && !keyword.isEmpty()) {
            params.put("keyword", keyword);
        }
        if (packageType != null && !packageType.isEmpty()) {
            params.put("packageType", packageType);
        }

        PageResult&lt;Map&lt;String, Object&gt;> pageResult = goodsService.queryPage(params);
        Map&lt;String, Object&gt; result = new HashMap<>();
        result.put("total", pageResult.getTotal());
        result.put("list", pageResult.getRecords());
        result.put("pageNo", pageNo);
        result.put("pageSize", pageSize);
        return result;
    }

    /**
     * 获取各分类销量TOP4套餐（公开接口，无需登录）
     */
    @Tool(description = "获取每个分类下销量排名前4的热门体检套餐，用于首页推荐展示。此接口为公开数据，无需登录。")
    public Map&lt;Integer, List&lt;Map&lt;String, Object&gt;>> getTop4Packages(
        @ToolParam(description = "分类ID数组，比如 [1, 2, 3] 分别对应活动专区、热卖套餐、新品推荐", required = true) 
        Integer[] categoryIds) {
        return goodsService.getTop4CategoryIds(categoryIds);
    }

    /**
     * 根据快照ID查询套餐快照（需要登录，校验归属权）
     */
    @Tool(description = "根据商品快照ID查询套餐在购买时的完整快照信息，包含所有体检项目明细。需要登录，且只允许查询当前用户自己拥有的快照。")
    public Map&lt;String, Object&gt; getPackageSnapshot(
        @ToolParam(description = "用户登录Token，从 /front/customer/login 接口获取", required = true) String token, 
        @ToolParam(description = "商品快照ID，一般是24位十六进制字符串", required = true) String snapshotId) {

        int customerId = McpAuthUtil.requireCustomerId(token);
        return goodsService.getBySnapshotId(snapshotId, customerId);
    }
}
```

## 测试改造后的 MCP
**第一步：**业务端用户登录获取 token，登录的 MCP 工具并没有暴露，因此需要自己在浏览器上手动登录，获取 token。

**第二步**：在 vscode 的 copilot 上使用自然语言进行交互，例如：

+ 帮我查一下我的订单，token 是 xxxx
+ 帮我查一下销量最高的套餐
+ 这个销量最高的套餐帮我创建一个订单，购买数量 1
+ 请返回支付的二维码（**自己拿手机进行支付**）
+ 刚才这个订单帮我取消并退款
+ 请帮我重新创建销量最高的套餐的订单，购买数量还是 1 个
+ 请帮我预约后天的体检

# 大健康业务端引入 MCP
大模型接入的 `deepseek`。

## 后端配置
```yaml
spring:
  ai:
    # ============ 新增：DeepSeek 配置 ============
    openai:
      api-key: sk-dc31de5e798a4b72b507d61022fd3447
      base-url: https://api.deepseek.com
      chat:
        options:
          model: deepseek-chat
          temperature: 0.7
          max-tokens: 2048
```

**注意：**用了 `spring.ai.openai` 而不是 `spring.ai.deepseek`，因为 DeepSeek 完全兼容 OpenAI 协议，Spring AI 官方推荐这么做。

**另外：**去申请 `deepseek`的 `api-key`。



**解释配置：**

+ `openai:`：配置 OpenAI 兼容客户端。
+ `api-key: sk-dc31de5e798a4b72b507d61022fd3447`：不建议写到配置文件中，建议从环境变量中读取。
+ `base-url: https://api.deepseek.com`：指定 DeepSeek 的 API 基础地址。
+ `chat:`：配置聊天相关参数。
+ `options:`：配置聊天请求的默认选项。
+ `model: deepseek-chat`：指定使用的模型为 `deepseek-chat`。
+ `temperature: 0.7`：控制回答随机性。**值越低越稳定、越准确；值越高越随机、越有创意**
+ `max-tokens: 2048`：设置单次回复最多生成 2048 个 token。



**什么是 token？**token 是大模型处理文本的最小单位，**不等于字，也不等于词**。

+ 英文：1 个 token 约等于 0.75 个单词
+ 中文：1 个 token 约等于 0.5 ~ 1 个汉字
+ 数字、符号也各算 token

**max-tokens: **2048 意味着AI 一次回答最多生成 约 2000 字左右的中文

## 后端依赖
```xml
&lt;dependency&gt;
    &lt;groupId&gt;org.springframework.ai&lt;/groupId&gt;
    &lt;artifactId&gt;spring-ai-starter-model-openai&lt;/artifactId&gt;
    &lt;version&gt;1.1.8&lt;/version&gt;
&lt;/dependency&gt;
```

这是 **Spring AI 的 OpenAI 模型启动器依赖**，用于在 Spring Boot 项目中快速接入 OpenAI 及其兼容 API。

**作用**：为 OpenAI Chat 客户端提供 Spring Boot 自动配置。引入后，Spring Boot 会自动装配 `OpenAiChatModel` 等 Bean，只需在 `application.yml` 里配置 `spring.ai.openai.*` 相关属性即可使用，无需手动写配置类。

**支持的模型**：不仅支持 OpenAI 官方 API，也支持所有兼容 OpenAI 协议的模型服务（如 DeepSeek）

## 新增`McpToolContextHolder`
**MCP 工具调用不走 Controller，也就绕过了 Sa-Token 拦截器，拿不到当前登录用户的 Token，所以需要 **`**McpToolContextHolder**`** 提前把 Token 存到当前线程，让 MCP 工具在深层调用时能随手取出来解析用户身份。**

```java
package com.mnd.healthhub.mcp.config;


public final class McpToolContextHolder {

    private static final ThreadLocal&lt;String&gt; TOKEN_HOLDER = new ThreadLocal<>();

    private McpToolContextHolder() {
    }

    public static void setToken(String token) {
        TOKEN_HOLDER.set(token);
    }

    public static String getToken() {
        return TOKEN_HOLDER.get();
    }

    public static void clear() {
        TOKEN_HOLDER.remove();
    }
}
```

## 改造`McpAuthUtil`
**MCP 工具的"身份校验入口"：从当前线程的 Token 里解析出真实客户 ID，替代我们之前从参数接收 **`**customerId**`**，防止 MCP 调用时用户身份被伪造。**

```java
package com.mnd.healthhub.mcp.config;

import cn.dev33.satoken.exception.NotLoginException;
import com.mnd.healthhub.config.satoken.StpCustomerUtil;
import com.mnd.healthhub.exception.HisException;

/**
 * MCP 鉴权工具类
 * MCP 工具的"身份校验入口"：从当前线程的 Token 里解析出真实客户 ID
 * 替代我们之前从参数接收 customerId，防止 MCP 调用时用户身份被伪造。
 */
public final class McpAuthUtil {

    private McpAuthUtil() {
    }

    /**
     * 从当前上下文解析业务端客户ID
     *
     * @return 客户ID
     * @throws HisException 未登录或 Token 无效时抛出
     */
    public static int requireCustomerId() {
        String token = McpToolContextHolder.getToken();
        if (token == null || token.trim().isEmpty()) {
            throw new HisException("请先登录：当前请求缺少用户Token", 401);
        }
        try {
            Object loginId = StpCustomerUtil.getLoginIdByToken(token);
            if (loginId == null) {
                throw new HisException("请先登录：Token 无效或已过期", 401);
            }
            return Integer.parseInt(loginId.toString());
        } catch (NotLoginException e) {
            throw new HisException("请先登录：Token 无效或已过期", 401);
        } catch (NumberFormatException e) {
            throw new HisException("Token 解析失败：客户ID格式异常", 401);
        }
    }

    /**
     * 从指定 Token 解析业务端客户ID（保留兼容性）
     *
     * @param token 登录令牌
     * @return 客户ID
     */
    public static int requireCustomerId(String token) {
        if (token == null || token.trim().isEmpty()) {
            throw new HisException("请先登录：缺少用户Token", 401);
        }
        try {
            Object loginId = StpCustomerUtil.getLoginIdByToken(token);
            if (loginId == null) {
                throw new HisException("请先登录：Token 无效或已过期", 401);
            }
            return Integer.parseInt(loginId.toString());
        } catch (NotLoginException e) {
            throw new HisException("请先登录：Token 无效或已过期", 401);
        } catch (NumberFormatException e) {
            throw new HisException("Token 解析失败：客户ID格式异常", 401);
        }
    }
}
```

## 改造`PackageMcpTools`
```java
package com.mnd.healthhub.mcp.tools;

import com.mnd.healthhub.common.PageResult;
import com.mnd.healthhub.front.service.GoodsService;
import com.mnd.healthhub.mcp.config.McpAuthUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 体检套餐 MCP 工具
 * 
 * 说明：所有需要登录的工具通过 McpAuthUtil 从当前对话上下文中解析客户ID，
 * 不再从方法参数接收 customerId 或 token，避免暴露给大模型导致泄露或伪造。
 */
@Service
@RequiredArgsConstructor
public class PackageMcpTools {

    private final GoodsService goodsService;

    /**
     * 根据套餐ID查询套餐详情（公开接口，无需登录）
     */
    @Tool(description = "根据套餐ID查询体检套餐的完整详细信息，包含体检项目、价格、图片等。此接口为公开数据，无需登录。")
    public Map&lt;String, Object&gt; getPackageDetail(
            @ToolParam(description = "体检套餐的ID，比如 1、2、3", required = true)
            Integer id) {
        return goodsService.getById(id);
    }

    /**
     * 分页查询在售套餐列表（公开接口，无需登录）
     */
    @Tool(description = "分页查询所有上架的体检套餐列表，支持按关键词、套餐类型筛选。此接口为公开数据，无需登录。")
    public Map&lt;String, Object&gt; listPackages(
            @ToolParam(description = "页码，从1开始", required = true)
            Integer pageNo,
            @ToolParam(description = "每页大小，建议10-20", required = true)
            Integer pageSize,
            @ToolParam(description = "搜索关键词，如'入职体检'，可选", required = false)
            String keyword,
            @ToolParam(description = "套餐类型：父母体检/入职体检/职场白领/个人高端/中青年体检，可选", required = false)
            String packageType) {

        Map&lt;String, Object&gt; params = new HashMap<>();
        params.put("pageNo", pageNo);
        params.put("pageSize", pageSize);
        params.put("startIndex", (pageNo - 1) * pageSize);
        if (keyword != null && !keyword.isEmpty()) {
            params.put("keyword", keyword);
        }
        if (packageType != null && !packageType.isEmpty()) {
            params.put("packageType", packageType);
        }

        PageResult&lt;Map&lt;String, Object&gt;> pageResult = goodsService.queryPage(params);
        Map&lt;String, Object&gt; result = new HashMap<>();
        result.put("total", pageResult.getTotal());
        result.put("list", pageResult.getRecords());
        result.put("pageNo", pageNo);
        result.put("pageSize", pageSize);
        return result;
    }

    /**
     * 获取各分类销量TOP4套餐（公开接口，无需登录）
     */
    @Tool(description = "获取每个分类下销量排名前4的热门体检套餐，用于首页推荐展示。此接口为公开数据，无需登录。")
    public Map&lt;Integer, List&lt;Map&lt;String, Object&gt;>> getTop4Packages(
            @ToolParam(description = "分类ID数组，比如 [1, 2, 3] 分别对应活动专区、热卖套餐、新品推荐", required = true)
            Integer[] categoryIds) {
        return goodsService.getTop4CategoryIds(categoryIds);
    }

    /**
     * 根据快照ID查询套餐快照（需要登录，校验归属权）
     */
    @Tool(description = "根据商品快照ID查询套餐在购买时的完整快照信息，包含所有体检项目明细。需要登录，且只允许查询当前用户自己拥有的快照。")
    public Map&lt;String, Object&gt; getPackageSnapshot(
            @ToolParam(description = "商品快照ID，一般是24位十六进制字符串", required = true)
            String snapshotId) {
        int customerId = McpAuthUtil.requireCustomerId();
        return goodsService.getBySnapshotId(snapshotId, customerId);
    }
}
```

## 改造AppointmentMcpTools
```java
package com.mnd.healthhub.mcp.tools;

import cn.hutool.core.util.IdUtil;
import cn.hutool.core.util.IdcardUtil;
import com.mnd.healthhub.common.PageResult;
import com.mnd.healthhub.db.entity.MedExamAppointmentEntity;
import com.mnd.healthhub.exception.HisException;
import com.mnd.healthhub.front.service.AppointmentService;
import com.mnd.healthhub.front.service.TradeOrderService;
import com.mnd.healthhub.mcp.config.McpAuthUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

/**
 * 体检预约 MCP 工具
 * 
 * 所有需要登录的工具通过 McpAuthUtil 从当前对话上下文中解析客户ID。
 */
@Service
@RequiredArgsConstructor
public class AppointmentMcpTools {

    private final AppointmentService appointmentService;
    private final TradeOrderService tradeOrderService;
    private final com.mnd.healthhub.mis.service.AppointmentService misAppointmentService;

    /**
     * 创建体检预约（需要登录）
     */
    @Tool(description = "为已下单的客户创建体检预约。需要登录，客户ID从当前登录状态自动解析。预约日期必须在未来60天内。")
    public String createAppointment(
            @ToolParam(description = "订单ID（支付完成的订单）", required = true)
            Integer orderId,
            @ToolParam(description = "预约日期，格式 yyyy-MM-dd，比如 2026-09-20", required = true)
            String appointmentDate,
            @ToolParam(description = "患者姓名，2-10个汉字", required = true)
            String patientName,
            @ToolParam(description = "患者身份证号，18位", required = true)
            String idCardNo,
            @ToolParam(description = "患者手机号，11位", required = true)
            String phone,
            @ToolParam(description = "详细地址", required = true)
            String address,
            @ToolParam(description = "公司名称，选填", required = false)
            String company) {

        int customerId = McpAuthUtil.requireCustomerId();

        // 校验订单归属
        tradeOrderService.checkOrderOwnership(orderId, customerId);

        // 校验身份证
        if (!IdcardUtil.isValidCard18(idCardNo)) {
            return "身份证号无效";
        }

        // 提取生日和性别
        String birthDate = IdcardUtil.getBirthDate(idCardNo).toDateStr();
        String gender = IdcardUtil.getGenderByIdCard(idCardNo) == 1 ? "男" : "女";

        // 构建预约实体
        MedExamAppointmentEntity appointment = new MedExamAppointmentEntity();
        appointment.setOrderId(orderId);
        appointment.setAppointmentDate(appointmentDate);
        appointment.setPatientName(patientName);
        appointment.setIdCardNo(idCardNo);
        appointment.setPhone(phone);
        appointment.setAddress(address);
        appointment.setCompany(company);
        appointment.setAppointmentNo(IdUtil.simpleUUID().toUpperCase());
        appointment.setBirthDate(birthDate);
        appointment.setGender(gender);

        String result = appointmentService.save(appointment);
        return switch (result) {
            case "预约成功" -> "预约成功！预约编号：" + appointment.getAppointmentNo();
            case "当天预约已满，请选择其它日期" -> "当天预约已满，请选择其它日期";
            default -> "预约失败：" + result;
        };
    }

    /**
     * 分页查询预约列表（需要登录，只查当前用户的）
     */
    @Tool(description = "分页查询当前登录客户的体检预约记录列表，支持按状态筛选。需要登录，客户ID从当前登录状态自动解析。")
    public Map&lt;String, Object&gt; listAppointments(
            @ToolParam(description = "页码，从1开始", required = true)
            Integer pageNo,
            @ToolParam(description = "每页大小", required = true)
            Integer pageSize,
            @ToolParam(description = "预约状态：1-未签到，2-已签到，3-已完成，选填", required = false)
            String status) {

        int customerId = McpAuthUtil.requireCustomerId();

        Map&lt;String, Object&gt; params = new HashMap<>();
        params.put("customerId", customerId);
        params.put("pageNo", pageNo);
        params.put("pageSize", pageSize);
        params.put("startIndex", (pageNo - 1) * pageSize);
        if (status != null && !status.isEmpty()) {
            params.put("status", status);
        }

        PageResult&lt;Map&lt;String, Object&gt;> pageResult = appointmentService.queryPage(params);
        Map&lt;String, Object&gt; result = new HashMap<>();
        result.put("total", pageResult.getTotal());
        result.put("list", pageResult.getRecords());
        result.put("pageNo", pageNo);
        result.put("pageSize", pageSize);
        return result;
    }

    /**
     * 查询预约详情（需要登录，通过订单归属校验）
     */
    @Tool(description = "根据预约编号查询预约的完整详细信息，包含体检人信息、预约状态等。需要登录，只允许查询当前用户自己的预约。")
    public Map&lt;String, Object&gt; getAppointmentDetail(
            @ToolParam(description = "预约编号，如 F7ADC0D6C1AB4E18A5B7C72005E72AA5", required = true)
            String appointmentNo) {

        int customerId = McpAuthUtil.requireCustomerId();

        // 查询预约详情
        Map&lt;String, Object&gt; detail = misAppointmentService.getByAppointmentNo(appointmentNo);

        // 通过 orderId 校验预约归属
        Object orderIdObj = detail.get("orderId");
        if (orderIdObj == null) {
            throw new HisException("预约数据异常：缺少订单信息", 500);
        }
        Integer orderId = orderIdObj instanceof Integer
                ? (Integer) orderIdObj
                : Integer.parseInt(orderIdObj.toString());
        tradeOrderService.checkOrderOwnership(orderId, customerId);

        return detail;
    }
}
```

## 改造`OrderMcpTools`
```java
package com.mnd.healthhub.mcp.tools;

import com.mnd.healthhub.common.PageResult;
import com.mnd.healthhub.db.mapper.TradeOrderMapper;
import com.mnd.healthhub.exception.HisException;
import com.mnd.healthhub.front.service.TradeOrderService;
import com.mnd.healthhub.mcp.config.McpAuthUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

/**
 * 订单与支付 MCP 工具
 * 
 * 所有需要登录的工具通过 McpAuthUtil 从当前对话上下文中解析客户ID。
 */
@Service
@RequiredArgsConstructor
public class OrderMcpTools {

    private final TradeOrderService tradeOrderService;
    private final TradeOrderMapper tradeOrderMapper;

    /**
     * 创建支付订单（需要登录）
     */
    @Tool(description = "为当前登录客户创建支付订单，生成微信支付二维码。下单成功后会自动检查风控规则。需要登录，客户ID从当前登录状态自动解析。")
    public Map&lt;String, Object&gt; createOrder(
            @ToolParam(description = "体检套餐商品ID", required = true)
            Integer goodsId,
            @ToolParam(description = "购买数量，至少1份", required = true)
            Integer quantity) {

        int customerId = McpAuthUtil.requireCustomerId();

        Map&lt;String, Object&gt; result = tradeOrderService.createPayment(customerId, goodsId, quantity);
        if (result == null) {
            Map&lt;String, Object&gt; error = new HashMap<>();
            error.put("success", false);
            error.put("message", "订单创建失败：触发风控限制，该客户今日下单已达上限");
            return error;
        }
        result.put("success", true);
        result.put("message", "订单创建成功，请扫码支付");
        return result;
    }

    /**
     * 分页查询订单列表（需要登录，只查当前用户的）
     */
    @Tool(description = "分页查询当前登录客户的订单列表，支持按订单状态和关键词筛选。需要登录，客户ID从当前登录状态自动解析。")
    public Map&lt;String, Object&gt; listOrders(
            @ToolParam(description = "页码，从1开始", required = true)
            Integer pageNo,
            @ToolParam(description = "每页大小", required = true)
            Integer pageSize,
            @ToolParam(description = "订单状态：1-待支付，3-已完成，5-已预约，6-已完成体检，选填", required = false)
            String orderStatus) {

        int customerId = McpAuthUtil.requireCustomerId();

        Map&lt;String, Object&gt; params = new HashMap<>();
        params.put("customerId", customerId);
        params.put("pageNo", pageNo);
        params.put("pageSize", pageSize);
        params.put("startIndex", (pageNo - 1) * pageSize);
        if (orderStatus != null && !orderStatus.isEmpty()) {
            params.put("orderStatus", orderStatus);
        }

        PageResult&lt;Map&lt;String, Object&gt;> pageResult = tradeOrderService.queryPage(params);
        Map&lt;String, Object&gt; result = new HashMap<>();
        result.put("total", pageResult.getTotal());
        result.put("list", pageResult.getRecords());
        result.put("pageNo", pageNo);
        result.put("pageSize", pageSize);
        return result;
    }

    /**
     * 查询订单支付状态（需要登录，严格校验订单归属）
     */
    @Tool(description = "根据订单流水号查询支付结果，返回是否已支付。需要登录，且只允许查询当前用户自己的订单。")
    public Map&lt;String, Object&gt; getPaymentStatus(
            @ToolParam(description = "订单流水号，如 5F8E9A2B3C4D5E6F7G8H9I0J1K2L3M4N", required = true)
            String outTradeNo) {

        int customerId = McpAuthUtil.requireCustomerId();

        // 严格校验订单归属
        Integer ownerId = tradeOrderMapper.findCustomerIdByOutTradeNo(outTradeNo);
        if (ownerId == null) {
            throw new HisException("订单不存在", 404);
        }
        if (!ownerId.equals(customerId)) {
            throw new HisException("无权查看该订单", 403);
        }

        boolean paid = tradeOrderService.getPaymentResult(outTradeNo);

        Map&lt;String, Object&gt; result = new HashMap<>();
        result.put("outTradeNo", outTradeNo);
        result.put("paid", paid);
        result.put("status", paid ? "已支付" : "未支付");
        return result;
    }

    /**
     * 申请退款（需要登录，校验订单归属）
     */
    @Tool(description = "根据订单ID为当前登录客户申请退款，退款金额将原路返回。需要登录，且只允许退当前用户自己的订单。")
    public String refundOrder(
            @ToolParam(description = "订单ID", required = true)
            Integer orderId) {

        int customerId = McpAuthUtil.requireCustomerId();

        try {
            tradeOrderService.refund(customerId, orderId);
            return "退款申请已提交，请等待微信处理";
        } catch (Exception e) {
            return "退款申请失败：" + e.getMessage();
        }
    }
}
```

## 改造FlowRegulationMcpTools
```java
package com.mnd.healthhub.mcp.tools;

import cn.hutool.json.JSONObject;
import com.mnd.healthhub.app.service.FlowRegulationService;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 流量调控 MCP 工具
 * 提供科室推荐、排队信息查询等能力（公开数据，无需登录）
 */
@Service
@RequiredArgsConstructor
public class FlowRegulationMcpTools {

    private final FlowRegulationService flowRegulationService;

    /**
     * 获取推荐科室列表（公开接口，无需登录）
     */
    @Tool(description = "获取当前系统推荐的就诊科室列表，按流量调控策略（自动按权重/手动按优先级）排序，用于导诊分流。此接口为公开数据，无需登录。")
    public List&lt;JSONObject&gt; getRecommendedDepartments() {
        return flowRegulationService.getRecommendations();
    }

    /**
     * 获取科室详情（公开接口，无需登录）
     */
    @Tool(description = "根据科室名称查询科室的流量调控详情，包含当前排队人数、最大容量、权重等。此接口为公开数据，无需登录。")
    public String getDepartmentDetail(
            @ToolParam(description = "科室名称，如'眼科'、'内科'", required = true)
            String departmentName) {
        List&lt;JSONObject&gt; list = flowRegulationService.getRecommendations();
        for (JSONObject item : list) {
            if (departmentName.equals(item.getStr("departmentName"))) {
                return item.toStringPretty();
            }
        }
        return "未找到科室: " + departmentName;
    }
}
```

## 新增AiChatForm
**AI 对话接口的请求参数封装：接收用户的消息内容和会话 ID**

```java
package com.mnd.healthhub.mcp.controller.form;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
@Schema(description = "AI 助手对话请求参数")
public class AiChatForm {

    @Schema(description = "用户输入的消息", requiredMode = Schema.RequiredMode.REQUIRED,
            example = "帮我查一下我的订单")
    @NotBlank(message = "消息内容不能为空")
    @Size(max = 2000, message = "消息内容不能超过2000字")
    private String message;

    @Schema(description = "会话ID（可选）。首次对话可传空，后续传同一会话ID可保持上下文",
            requiredMode = Schema.RequiredMode.NOT_REQUIRED, example = "conv_abc123")
    private String conversationId;
}
```

## 新增AiAssistantService
**AI 助手服务的接口定义：约定"用户发消息，AI 回复"这个能力，由实现类负责内部调用 DeepSeek 大模型和 MCP 工具。**

```java
package com.mnd.healthhub.mcp.service;

/**
 * AI 助手服务接口
 */
public interface AiAssistantService {

    /**
     * 与 AI 助手对话
     *
     * @param message        用户消息
     * @param token          当前用户登录 Token（用于 MCP 工具鉴权）
     * @param conversationId 会话ID（可为空）
     * @return AI 回复内容
     */
    String chat(String message, String token, String conversationId);
}
```

## 新增`AiAssistantServiceImpl`
**这个类是 AI 助手服务的实现类，负责接收用户消息、调用 DeepSeek 模型生成回复、让模型自主调用 MCP 工具，并通过 ThreadLocal 把用户 Token 传递给工具，同时维护多轮对话记忆（**多轮对话记忆，就是让 AI 记住**同一个会话里之前聊过什么）。**

****

**以下代码的 API 文档在这里：**

| **类名** | **作用** | **官方 API 文档地址** |
| --- | --- | --- |
| `**ChatClient**` | 对话客户端，负责发送请求给大模型 | [https://docs.spring.io/spring-ai/docs/1.1.8/api/org/springframework/ai/chat/client/ChatClient.html](https://docs.spring.io/spring-ai/docs/1.1.8/api/org/springframework/ai/chat/client/ChatClient.html) |
| `**MessageChatMemoryAdvisor**` | 对话记忆增强器，自动把历史消息拼进请求 | [https://docs.spring.io/spring-ai/docs/1.1.8/api/org/springframework/ai/chat/client/advisor/MessageChatMemoryAdvisor.html](https://docs.spring.io/spring-ai/docs/1.1.8/api/org/springframework/ai/chat/client/advisor/MessageChatMemoryAdvisor.html) |
| `**MessageWindowChatMemory**` | 记忆实现类，保留最近 N 条消息 | [https://docs.spring.io/spring-ai/docs/1.1.8/api/org/springframework/ai/chat/memory/MessageWindowChatMemory.html](https://docs.spring.io/spring-ai/docs/1.1.8/api/org/springframework/ai/chat/memory/MessageWindowChatMemory.html) |
| `**ToolCallbackProvider**` | 工具回调提供者，负责提供可被大模型调用的工具 | [https://docs.spring.io/spring-ai/docs/1.1.8/api/org/springframework/ai/tool/ToolCallbackProvider.html](https://docs.spring.io/spring-ai/docs/1.1.8/api/org/springframework/ai/tool/ToolCallbackProvider.html)
  |




除了纯 API 文档，Spring AI 还有一份**参考手册**，里面有更详细的配置说明和代码示例。代码里涉及的两个核心功能，官方手册地址是：

+ **Chat Memory（对话记忆）**：[https://docs.spring.io/spring-ai/reference/1.0/api/chat-memory.html](https://docs.spring.io/spring-ai/reference/1.0/api/chat-memory.html)
+ **Chat Client（对话客户端）**：[https://docs.spring.io/spring-ai/reference/1.0/api/chatclient.html](https://docs.spring.io/spring-ai/reference/1.0/api/chatclient.html)（Spring AI Alibaba 中文版可参考 [http://java2ai.com/en/integration/chatclient/](http://java2ai.com/en/integration/chatclient/)）

```java
package com.mnd.healthhub.front.service.impl;

import com.mnd.healthhub.exception.HisException;
import com.mnd.healthhub.front.service.AiAssistantService;
import com.mnd.healthhub.mcp.config.McpToolContextHolder;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.MessageChatMemoryAdvisor;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.chat.memory.MessageWindowChatMemory;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.tool.ToolCallbackProvider;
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

    public AiAssistantServiceImpl(
            ChatModel chatModel,
            ToolCallbackProvider aiAssistantToolCallbackProvider) {
        this.chatModel = chatModel;
        this.chatMemory = MessageWindowChatMemory.builder()
                .maxMessages(20)
                .build();
        this.aiAssistantToolCallbackProvider = aiAssistantToolCallbackProvider;
    }

    @Override
    public String chat(String message, String token, String conversationId) {

        // ============ 1. 参数校验 ============
        // 消息内容不能为空（防御性校验，Controller 层也有 @NotBlank）
        if (!StringUtils.hasText(message)) {
            throw new HisException("消息内容不能为空", 400);
        }

        // ============ 2. 会话管理 ============
        // 先清理过期会话，再更新当前会话的活跃时间
        cleanupExpiredSessions();
        sessionActivity.put(finalConversationId, System.currentTimeMillis());

        // ============ 3. Token 存入上下文 ============
        // 关键点：MCP 工具调用时不经过 Controller 和 Sa-Token 拦截器，
        // 无法自动获取当前用户身份。这里手动把 Token 存入 ThreadLocal，
        // 让 MCP 工具能通过 McpAuthUtil 解析出真实用户。
        McpToolContextHolder.setToken(token);

        try {
            // ============ 4. 构建 ChatClient ============
            // ChatClient 无状态，每次对话时构建（开销极小）。
            // 真正的状态由 ChatMemory 维护。
            ChatClient client = buildChatClient(chatMemory);

            log.info("AI 对话开始：conversationId={}, messageLength={}",
                    finalConversationId, message.length());

            // ============ 5. 调用大模型 ============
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
            // ============ 6. 异常兜底 ============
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
        return ChatClient.builder(chatModel)
                // 绑定系统提示词
                .defaultSystem(SYSTEM_PROMPT)
                // 绑定 MCP 工具（大模型可自主调用）
                .defaultToolCallbacks(aiAssistantToolCallbackProvider)
                // 绑定对话记忆（保持多轮上下文）
                .defaultAdvisors(MessageChatMemoryAdvisor.builder(memory).build())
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
            if (expired) {
                // 同时清掉 chatMemory 里对应的会话
                chatMemory.clear(entry.getKey());
            }
            return expired;
        });
    }
}
```

## 新增AiAssistantController
```java
package com.mnd.healthhub.mcp.controller;

import cn.dev33.satoken.annotation.SaCheckLogin;
import com.mnd.healthhub.common.R;
import com.mnd.healthhub.config.satoken.StpCustomerUtil;
import com.mnd.healthhub.front.controller.form.AiChatForm;
import com.mnd.healthhub.front.service.AiAssistantService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

/**
 * AI 助手接口
 */
@RestController
@RequestMapping("/front/ai")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "业务端-AI 助手", description = "AI 助手对话接口")
public class AiAssistantController {

    private final AiAssistantService aiAssistantService;

    @PostMapping("/chat")
    @SaCheckLogin(type = StpCustomerUtil.TYPE)
    @Operation(summary = "AI 对话", description = "用户输入消息，AI 自动调用 MCP 工具完成操作并回复")
    public R chat(@RequestBody @Valid AiChatForm form) {
        // 从 Token 中获取当前客户的登录 Token（用于 MCP 工具鉴权）
        String token = StpCustomerUtil.getTokenValue();

        // 如果前端没传 conversationId，就生成一个新的
        String conversationId = form.getConversationId();
        if (!StringUtils.hasText(conversationId)) {
            conversationId = "conv_" + UUID.randomUUID().toString().replace("-", "");
        }

        // 调用 Service
        String reply = aiAssistantService.chat(form.getMessage(), token, conversationId);

        // 返回实际使用的 conversationId（不是 form 里的）
        Map&lt;String, Object&gt; result = new HashMap<>();
        result.put("reply", reply);
        result.put("conversationId", conversationId);
        return R.ok().put("result", result);
    }
}
```

## 前端新增`src/api/ai.ts`
```typescript
import axios from "axios";

/**
 * 与 AI 助手对话
 *
 * @param message 用户输入的消息
 * @param conversationId 会话ID（可选，首次传空）
 * @returns AI 回复内容 + 会话ID
 */
export interface AiChatResponse {
  reply: string;
  conversationId: string | null;
}

export async function chatWithAi(
  message: string,
  conversationId?: string | null,
): Promise&lt;AiChatResponse&gt; {
  const token = localStorage.getItem("token");
  const response = await axios.post(
    "/api/front/ai/chat",
    {
      message,
      conversationId: conversationId || null,
    },
    {
      headers: {
        satoken: token,
      },
    },
  );
  if (response.data.code !== 200) {
    throw new Error(response.data.msg || "AI 助手请求失败");
  }
  return response.data.data.result as AiChatResponse;
}

```

## 前端新增`src/components/AiAssistant.vue`
```vue
&lt;template&gt;
  &lt;!-- 右下角悬浮球 --&gt;
  
    &lt;el-icon v-if="!visible" :size="26"&gt;
      &lt;ChatDotRound /&gt;
    &lt;/el-icon&gt;
    &lt;el-icon v-else :size="26"&gt;
      &lt;Close /&gt;
    &lt;/el-icon&gt;
    
  

  &lt;!-- 对话窗口 --&gt;
  &lt;transition name="ai-slide"&gt;
    
      &lt;!-- 头部 --&gt;
      
        
          &lt;el-icon :size="22"&gt;&lt;Service /&gt;&lt;/el-icon&gt;
        
        
          AI 健康助手
          为您解答体检、订单、预约等问题
        
        &lt;el-icon class="ai-header__close" :size="20" @click="toggleVisible"&gt;
          &lt;Close /&gt;
        &lt;/el-icon&gt;
      

      &lt;!-- 消息列表 --&gt;
      
        &lt;!-- 欢迎语 --&gt;
        
          
            &lt;el-icon :size="42"&gt;&lt;Service /&gt;&lt;/el-icon&gt;
          
          你好，我是 AI 健康助手
          我可以帮你：
          &lt;ul class="ai-welcome__list"&gt;
            &lt;li&gt;查询体检套餐、订单、预约信息&lt;/li&gt;
            &lt;li&gt;下单购买体检套餐&lt;/li&gt;
            &lt;li&gt;创建体检预约、申请退款&lt;/li&gt;
            &lt;li&gt;解答体检相关问题&lt;/li&gt;
          &lt;/ul&gt;
        

        &lt;!-- 消息气泡 --&gt;
        
          
            &lt;el-icon :size="18"&gt;&lt;Service /&gt;&lt;/el-icon&gt;
          
          
            
              
            
            
          
          
            &lt;el-icon :size="18"&gt;&lt;User /&gt;&lt;/el-icon&gt;
          
        
      

      &lt;!-- 输入框 --&gt;
      
        &lt;textarea
          v-model="input"
          class="ai-input__textarea"
          placeholder="输入您的问题，Enter 发送，Shift+Enter 换行"
          rows="2"
          maxlength="2000"
          @keydown.enter.exact.prevent="send"
          @keydown.enter.shift.exact.stop
        >&lt;/textarea&gt;
        &lt;el-button
          type="primary"
          size="default"
          :loading="sending"
          :disabled="!input.trim() || sending"
          class="ai-input__send"
          @click="send"
        >
          发送
        &lt;/el-button&gt;
      

      &lt;!-- 底部提示 --&gt;
      
        AI 助手可能出错，请核实重要信息
        
          开启新会话
        
      
    
  &lt;/transition&gt;
&lt;/template&gt;

&lt;script setup lang="ts"&gt;
import { ref, nextTick, onMounted, onUnmounted } from "vue";
import { ElMessage } from "element-plus";
import { ChatDotRound, Close, Service, User } from "@element-plus/icons-vue";
import { chatWithAi } from "@/api/ai";

import MarkdownIt from "markdown-it";

// 创建 Markdown 渲染器（html: false 防止 XSS）
const md = new MarkdownIt({
  html: false, // 禁止 HTML 标签，防止 XSS
  linkify: true, // 自动识别链接
  breaks: true, // 单个换行转为 

  typographer: true, // 优化排版
});

/** 面板是否可见 */
const visible = ref(false);

/** 对话消息列表 */
interface Message {
  role: "user" | "ai";
  content: string;
  loading?: boolean;
}
const messages = ref&lt;Message[]&gt;([]);

/** 输入内容 */
const input = ref("");

/** 是否正在发送 */
const sending = ref(false);

/** 会话ID */
const conversationId = ref&lt;string | null&gt;(null);

/** 消息列表 DOM 引用 */
const messageListRef = ref&lt;HTMLElement | null&gt;(null);

/** 切换面板可见性 */
const toggleVisible = () => {
  visible.value = !visible.value;
  if (visible.value) {
    // 打开时滚动到底部
    scrollToBottom();
  }
};

/** 滚动到底部 */
const scrollToBottom = async () => {
  await nextTick();
  if (messageListRef.value) {
    messageListRef.value.scrollTop = messageListRef.value.scrollHeight;
  }
};

/** 检查登录状态 */
const checkLogin = (): boolean => {
  const token = localStorage.getItem("token");
  if (!token) {
    ElMessage.warning("请先登录后再使用 AI 助手");
    return false;
  }
  return true;
};

/** 发送消息 */
const send = async () => {
  const text = input.value.trim();
  if (!text || sending.value) return;

  if (!checkLogin()) return;

  // 1. 添加用户消息
  messages.value.push({ role: "user", content: text });
  input.value = "";
  await scrollToBottom();

  // 2. 添加 AI 占位消息（加载中）
  const aiMsgIndex = messages.value.length;
  messages.value.push({ role: "ai", content: "", loading: true });
  sending.value = true;
  await scrollToBottom();

  try {
    // 3. 调用 AI 接口
    const res = await chatWithAi(text, conversationId.value);

    // 4. 更新会话ID
    if (res.conversationId) {
      conversationId.value = res.conversationId;
    }

    // 5. 更新 AI 回复
    messages.value[aiMsgIndex] = {
      role: "ai",
      content: res.reply || "抱歉，我没有得到有效的回复。",
      loading: false,
    };
  } catch (e: any) {
    // 6. 错误处理
    messages.value[aiMsgIndex] = {
      role: "ai",
      content:
        e?.response?.data?.msg ||
        e?.message ||
        "抱歉，AI 助手暂时无法回答，请稍后再试。",
      loading: false,
    };
  } finally {
    sending.value = false;
    await scrollToBottom();
  }
};

/** 开启新会话 */
const startNewChat = () => {
  messages.value = [];
  conversationId.value = null;
  ElMessage.success("已开启新会话");
};

const renderContent = (content: string): string => {
  if (!content) return "";
  return md.render(content);
};

/** 快捷键：Ctrl+K 或 Cmd+K 打开/关闭 */
const handleKeyDown = (e: KeyboardEvent) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "k") {
    e.preventDefault();
    toggleVisible();
  }
};

onMounted(() => {
  document.addEventListener("keydown", handleKeyDown);
});

onUnmounted(() => {
  document.removeEventListener("keydown", handleKeyDown);
});
&lt;/script&gt;

&lt;style lang="less" scoped&gt;
/* ============ 悬浮球 ============ */
.ai-float-btn {
  position: fixed;
  right: 32px;
  bottom: 32px;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #e40065 0%, #ff5b8d 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(228, 0, 101, 0.35);
  z-index: 9999;
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  user-select: none;

  &:hover {
    transform: scale(1.08);
    box-shadow: 0 12px 32px rgba(228, 0, 101, 0.5);
  }

  &:active {
    transform: scale(0.95);
  }

  &--active {
    background: #909399;
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);

    &:hover {
      background: #73767a;
    }
  }
}

.ai-float-badge {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #ffd900;
  animation: ai-pulse 2s infinite;
}

@keyframes ai-pulse {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.6;
    transform: scale(1.3);
  }
}

/* ============ 面板 ============ */
.ai-panel {
  position: fixed;
  right: 32px;
  bottom: 104px;
  width: 680px;
  height: 780px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 12px 48px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  z-index: 9998;
}

/* ============ 头部 ============ */
.ai-header {
  display: flex;
  align-items: center;
  padding: 16px 18px;
  background: linear-gradient(135deg, #e40065 0%, #ff5b8d 100%);
  color: #fff;
  flex-shrink: 0;

  &__avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.25);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  &__info {
    flex: 1;
    margin-left: 12px;
    min-width: 0;
  }

  &__title {
    font-size: 15px;
    font-weight: 600;
    line-height: 1.4;
  }

  &__sub {
    font-size: 12px;
    opacity: 0.85;
    line-height: 1.4;
    margin-top: 2px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__close {
    cursor: pointer;
    opacity: 0.8;
    transition: opacity 0.2s;

    &:hover {
      opacity: 1;
    }
  }
}

/* ============ 消息区 ============ */
.ai-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  background: #f7f8fa;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(0, 0, 0, 0.15);
    border-radius: 3px;
  }
}

/* 欢迎语 */
.ai-welcome {
  text-align: center;
  padding: 24px 12px;
  color: #555;

  &__icon {
    width: 68px;
    height: 68px;
    margin: 0 auto 16px;
    border-radius: 50%;
    background: linear-gradient(135deg, #ffe5f0 0%, #fff0f5 100%);
    color: #e40065;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
    margin-bottom: 8px;
  }

  &__desc {
    font-size: 13px;
    color: #999;
    margin-bottom: 8px;
  }

  &__list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: inline-block;
    text-align: left;

    li {
      font-size: 13px;
      color: #666;
      line-height: 1.9;

      &::before {
        content: "·";
        color: #e40065;
        font-weight: bold;
        margin-right: 6px;
      }
    }
  }
}

/* 消息气泡 */
.ai-message {
  display: flex;
  align-items: flex-start;
  margin-bottom: 14px;

  &__avatar {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  &__bubble {
    max-width: 92%;
    padding: 10px 14px;
    border-radius: 12px;
    font-size: 14px;
    line-height: 1.6;
    word-break: break-word;
  }

  &__content {
    :deep(strong) {
      color: #e40065;
      font-weight: 600;
    }
  }

  /* AI 消息 */
  &--ai {
    .ai-message__avatar {
      background: linear-gradient(135deg, #ffe5f0 0%, #fff0f5 100%);
      color: #e40065;
      margin-right: 8px;
    }

    .ai-message__bubble {
      background: #fff;
      color: #333;
      border-top-left-radius: 4px;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
    }
  }

  /* 用户消息 */
  &--user {
    flex-direction: row-reverse;

    .ai-message__avatar {
      background: linear-gradient(135deg, #e40065 0%, #ff5b8d 100%);
      color: #fff;
      margin-left: 8px;
    }

    .ai-message__bubble {
      background: linear-gradient(135deg, #e40065 0%, #ff5b8d 100%);
      color: #fff;
      border-top-right-radius: 4px;
    }
  }
}

/* 加载动画 */
.ai-message__loading {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 0;

  span {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #e40065;
    animation: ai-loading 1.4s infinite ease-in-out;

    &:nth-child(1) {
      animation-delay: -0.32s;
    }
    &:nth-child(2) {
      animation-delay: -0.16s;
    }
    &:nth-child(3) {
      animation-delay: 0s;
    }
  }
}

@keyframes ai-loading {
  0%,
  80%,
  100% {
    transform: scale(0.6);
    opacity: 0.5;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}

/* ============ 输入区 ============ */
.ai-input {
  display: flex;
  align-items: flex-end;
  padding: 12px 14px;
  background: #fff;
  border-top: 1px solid #f0f0f0;
  flex-shrink: 0;
  gap: 8px;

  &__textarea {
    flex: 1;
    border: 1px solid #e5e5e5;
    border-radius: 8px;
    padding: 8px 12px;
    font-size: 14px;
    font-family: inherit;
    line-height: 1.5;
    resize: none;
    outline: none;
    transition: border-color 0.2s;

    &:focus {
      border-color: #e40065;
    }

    &::placeholder {
      color: #bbb;
    }
  }

  &__send {
    height: 40px;
    flex-shrink: 0;
  }
}

/* ============ 底部 ============ */
.ai-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 14px 10px;
  font-size: 11px;
  color: #bbb;
  background: #fff;
  flex-shrink: 0;

  &__new {
    color: #e40065;
    cursor: pointer;
    transition: opacity 0.2s;

    &:hover {
      opacity: 0.7;
    }
  }
}

/* ============ 动画 ============ */
.ai-slide-enter-active,
.ai-slide-leave-active {
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.ai-slide-enter-from,
.ai-slide-leave-to {
  opacity: 0;
  transform: translateY(20px) scale(0.95);
}

/* ============ 响应式 ============ */
@media screen and (max-width: 500px) {
  .ai-panel {
    right: 12px;
    left: 12px;
    bottom: 92px;
    width: auto;
    height: 70vh;
  }

  .ai-float-btn {
    right: 20px;
    bottom: 20px;
  }
}

/* ============ Markdown 内容样式 ============ */
.ai-message__content {
  /* 表格 */
  :deep(table) {
    width: 100%;
    border-collapse: collapse;
    margin: 8px 0;
    font-size: 13px;
    background: #fff;
    border-radius: 6px;
    overflow: hidden;

    th,
    td {
      border: 1px solid #ebeef5;
      padding: 6px 10px;
      text-align: left;
      word-break: break-word;
    }

    th {
      background: #f5f7fa;
      font-weight: 600;
      color: #333;
    }

    tr:nth-child(even) td {
      background: #fafbfc;
    }
  }

  /* 有序/无序列表 */
  :deep(ul),
  :deep(ol) {
    margin: 6px 0;
    padding-left: 20px;
  }

  :deep(li) {
    margin: 4px 0;
    line-height: 1.6;
  }

  /* 标题 */
  :deep(h1),
  :deep(h2),
  :deep(h3),
  :deep(h4) {
    margin: 10px 0 6px;
    font-weight: 600;
    line-height: 1.4;
  }

  :deep(h1) {
    font-size: 17px;
  }
  :deep(h2) {
    font-size: 16px;
  }
  :deep(h3) {
    font-size: 15px;
  }
  :deep(h4) {
    font-size: 14px;
  }

  /* 段落 */
  :deep(p) {
    margin: 6px 0;
    line-height: 1.7;
  }

  /* 加粗 */
  :deep(strong) {
    font-weight: 600;
    color: #e40065;
  }

  /* 行内代码 */
  :deep(code) {
    background: #f5f7fa;
    color: #e40065;
    padding: 2px 6px;
    border-radius: 3px;
    font-size: 12px;
    font-family: "Consolas", "Monaco", monospace;
  }

  /* 代码块 */
  :deep(pre) {
    background: #2d2d2d;
    color: #f8f8f2;
    padding: 10px 12px;
    border-radius: 6px;
    overflow-x: auto;
    margin: 8px 0;
    font-size: 12px;

    code {
      background: transparent;
      color: inherit;
      padding: 0;
    }
  }

  /* 引用 */
  :deep(blockquote) {
    border-left: 3px solid #e40065;
    padding: 4px 12px;
    margin: 8px 0;
    background: #fff7fb;
    color: #666;
    border-radius: 0 6px 6px 0;
  }

  /* 链接 */
  :deep(a) {
    color: #409eff;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }

  /* 分割线 */
  :deep(hr) {
    border: none;
    border-top: 1px solid #ebeef5;
    margin: 10px 0;
  }

  /* 用户消息里的内容（白字） */
  .ai-message--user & {
    :deep(strong),
    :deep(code) {
      color: #fff;
      background: rgba(255, 255, 255, 0.2);
    }

    :deep(table th) {
      background: rgba(255, 255, 255, 0.15);
      color: #fff;
    }

    :deep(table td) {
      border-color: rgba(255, 255, 255, 0.2);
      color: #fff;
    }
  }
}
&lt;/style&gt;

```

## 修改`src/views/front/main.vue`
在 `template` 的**最外层结束标签之前**加入 `<font style="color:rgb(15, 17, 21);background-color:rgb(235, 238, 242);"><AiAssistant /></font>`，并在 `script` 中引入。

修改 1：

```vue
  &lt;!-- AI 助手悬浮球 --&gt;
  &lt;AiAssistant /&gt;
```

修改 2：

```typescript
import AiAssistant from "@/components/AiAssistant.vue";
```

## 前端项目安装外部依赖支持 md 语法
```shell
npm install markdown-it
npm install -D @types/markdown-it
```



## 最终效果如下
![](/images/f7a0befab7f038e6.png)

**在气泡对话框中，使用自然语言，完成系统功能的使用。**

# MCP 高频面试题
## 什么是 MCP？为什么需要它？
MCP（Model Context Protocol）是 Anthropic 于 2024 年底推出的开放协议，用于标准化 AI 应用与外部工具、数据源的连接方式。

**核心价值**：解决 N×M 集成问题。在没有统一协议前，每让一个 AI 模型接入一个新工具，都需要编写特定的适配代码。MCP 将集成复杂度从"乘数关系"简化为"加数关系"——开发者只需为工具开发一次 MCP Server，任何支持 MCP 的 AI 客户端都可以直接调用它。

**通俗类比**：MCP 就像 AI 领域的"USB-C 接口（Type C 接口）"，实现即插即用。

## MCP 的核心架构是什么？
三种角色：

+ **Host（宿主）**：用户实际使用的应用，如 Claude Desktop、VS Code
+ **Client（客户端）**：位于宿主内部，与特定 Server 保持一对一连接
+ **Server（服务器）**：暴露工具、资源和提示，可以本地运行或远程部署

## MCP Server 能暴露哪些能力？
三种核心原语：

| **原语** | **控制方** | **说明** |
| --- | --- | --- |
| **Tools（工具）** | 模型控制 | 可执行函数，LLM 自主决定何时调用 |
| **Resources（资源）** | 应用控制 | 只读上下文数据，宿主或用户决定何时加载 |
| **Prompts（提示）** | 用户控制 | 可复用的交互模板 |


## MCP 使用哪些传输方式？
**stdio**：用于本地子进程服务器，延迟低、部署简单。

**Streamable HTTP**：用于远程服务器，支持跨网络、认证、负载均衡。

## MCP 和 REST API 有什么区别？
核心差异在于**设计目标**：

REST API 是为开发者从代码中调用而编写的；MCP 则是为 LLM 在运行时**动态发现并调用**而构建的。

具体差异：客户端可以向 MCP Server 请求 `tools/list` 并获得可用能力的结构化描述，而典型的 REST API 默认不提供这种**能力发现机制**。

## MCP 调用会经过 Spring MVC 拦截器吗？
**不会**。这是您在项目中实际踩过的坑。

MCP Server 的端点由 Spring AI 独立注册，不走 Spring MVC 的 DispatcherServlet 和拦截器链。因此：

+ `@SaCheckLogin` 等注解**不生效**
+ Sa-Token 无法自动校验用户身份
+ 如果不做额外处理，`customerId` 可被参数伪造

## 如何解决 MCP 的安全边界缺失问题？
结合我们的实现，分三层：

1. **ThreadLocal 传递 Token**：用 `McpToolContextHolder` 在对话时将 Token 存入当前线程
2. **Token 解析真实用户**：用 `McpAuthUtil` 调用 `StpCustomerUtil.getLoginIdByToken()` 从 Redis 解析用户身份
3. **资源归属校验**：对订单、预约等资源做归属校验，防止越权访问

**关键注意**：`chat()` 方法 `finally` 中必须调用 `clear()`，防止线程池复用导致 Token 串号。

## MCP 和 A2A 协议有什么区别？
两者是**互补关系**：

+ **MCP**：Agent ↔ 工具/数据源（垂直集成）
+ **A2A（Agent-to-Agent）**：Agent ↔ Agent（水平协作）

生产级系统通常二者结合使用：MCP 让 Agent 能使用工具，A2A 让 Agent 能互相协作。

# 简历中如何体现
**MCP + AI Agent 模块（AI 应用开发 / Agent 开发）**

负责体检系统的 AI Agent 模块设计与实现：基于 Spring AI + MCP（Model Context Protocol）协议 + DeepSeek 大模型，将 13 个业务接口通过 `@Tool` 注解标准化暴露为 MCP 工具，构建对话式工具型 Agent，实现"自然语言驱动业务系统"——用户对话即可完成查套餐、下单、预约、退款全流程。开发中主动定位 MCP 调用绕过 Web 拦截器导致鉴权失效、用户身份可被伪造的安全边界缺失问题，自研基于 ThreadLocal 上下文的 Token 传递与资源归属校验方案，彻底堵住越权漏洞。同时解决了多轮会话记忆隔离，模块已稳定上线。

# 理解一些概念
## 当前的项目属于 AI 应用开发吗？
**属于，而且是比较典型的 AI 应用开发（AI Application Development）。**

### 为什么属于
AI 应用开发的核心定义是：**基于大模型能力，构建解决实际业务问题的软件系统。**

项目完全符合：

| **AI 应用开发特征** | **我们的项目** |
| --- | --- |
| **使用大模型** | ✅ DeepSeek |
| **Prompt 工程** | ✅ 系统提示词设计 |
| **工具调用（Function Calling）** | ✅ 通过 MCP 让 AI 调用 13 个业务工具 |
| **上下文管理** | ✅ ChatMemory 多轮对话 |
| **AI 与传统系统的集成** | ✅ AI 助手 + 体检业务系统 |
| **解决实际业务问题** | ✅ 用户对话即可查订单、下单、预约 |


### 属于 AI 应用开发的哪个细分方向
AI 应用开发大致分这几个方向，我们覆盖了其中几个：

| **细分方向** | **是否涉及** | **说明** |
| --- | --- | --- |
| **Prompt 工程** | ✅ | 系统提示词设计 |
| **RAG（检索增强）** | ✅ | 规划中 |
| **Agent 开发** | ✅ | 工具型 Agent |
| **MCP / Function Calling** | ✅ | 核心亮点 |
| **AI 与业务系统集成** | ✅ | 这是我们的核心竞争力 |
| **模型微调（Fine-tuning）** | ❌ | 没做，也不需要 |
| **模型训练** | ❌ | 没做，也不需要 |


**我们做的是"应用层"的 AI 开发，不是"模型层"的 AI 研发。这正是绝大多数企业真正需要的岗位。**

### AI 应用开发 vs AI 算法/研究
很多人一听到"AI 开发"就以为是训练模型。其实行业里有清晰分工：

| **角色** | **职责** | **典型工作** |
| --- | --- | --- |
| **AI 算法工程师** | 训练/微调模型 | PyTorch、Transformer、论文复现 |
| **AI 应用工程师** | 用大模型解决业务问题 | Prompt、RAG、Agent、MCP、集成 |
| **AI 平台工程师** | 搭建 AI 基础设施 | 模型部署、推理优化、GPU 调度 |


**我们的项目属于第二类——AI 应用工程师，这也是目前市场需求量最大的方向。**

### 市场现状
| **岗位** | **需求量** | **薪资水平** |
| --- | --- | --- |
| **AI 算法工程师** | 少（要求博士/硕士 + 顶会论文） | 高 |
| **AI 应用工程师** | 多（本科/硕士即可） | 中高 |
| **AI 平台工程师** | 中（要求分布式系统经验） | 高 |


**2024-2026 年，"AI 应用开发"是增长最快的方向之一**，因为所有企业都在想办法把大模型用起来，但真正落地的关键不在模型本身，而在**如何把模型接入业务系统**。

### 我们项目的竞争优势
**很多做 AI 应用的人只会调 API、写 Prompt。而我们有：**

| **一般 AI 应用开发者** | **我们的优势** |
| --- | --- |
| 只会写 Prompt | 会设计完整 Agent 架构 |
| 只会调 OpenAI API | 会集成 MCP 协议 |
| 不懂后端安全 | 发现并修复了 MCP 安全边界缺失 |
| 不懂业务系统 | 深入理解了体检业务全流程 |
| 不懂工程 | 会解决版本兼容、线程隔离、会话管理 |


**我们是"懂后端 + 懂 AI + 懂业务"的复合型人才，这在市场上非常稀缺。**

### 面试时的定位
**如果面试官问"你做的是 AI 开发吗"：**

"是的，我做的是 **AI 应用开发**，不是模型训练。具体来说，我把 DeepSeek 大模型通过 MCP 协议接入了我们的体检业务系统，做了个 AI 助手，用户用自然语言就能查订单、下单、预约。过程中主要解决的是大模型和业务系统之间的集成问题——比如 MCP 绕过鉴权、会话上下文管理等。

这类工作的核心不是训练模型，而是**让模型在真实业务系统里可靠地干活**。"



**我们做的是标准的 AI 应用开发，而且是"企业级 AI 应用开发"——把大模型真正接进业务系统并落地。这比只会调 API 的"Prompt 工程师"含金量高得多，也是目前市场最需要的方向。**

## 什么是 Agent 智能体
**Agent（智能体）= 能自主感知环境、做出决策、采取行动去完成目标的 AI 系统。**

### 通俗类比
| **类型** | **类比** |
| --- | --- |
| **普通 AI** | 像一本百科全书——你问它答，不会主动做事 |
| **Agent** | 像一个助理——你说"帮我订明天去北京的机票"，它会自己查航班、比价、下单、通知你 |


**普通 AI 只会"说"，Agent 会"做"。**

### Agent 的四大核心能力
| **能力** | **说明** | **我们项目的体现** |
| --- | --- | --- |
| **感知（Perception）** | 理解用户输入、环境状态 | 接收用户自然语言 |
| **决策（Decision）** | 判断该做什么、用什么工具 | DeepSeek 选择调用哪个 MCP 工具 |
| **行动（Action）** | 真正执行操作，改变外部世界 | 通过 MCP 下单、预约、退款 |
| **记忆（Memory）** | 记住历史，保持连贯 | ChatMemory 维护多轮对话 |


### 一个例子看懂
**用户说**："我下周要体检，帮我预约。"

**普通 AI 的反应**：

> "好的，您可以打开体检系统预约。"（只是给建议，不会真做）
>

**Agent 的反应**：

```text
1. 感知：用户想预约体检
2. 决策：需要先查有没有未预约的订单
3. 行动：调用 listOrders 工具 → 发现订单 5 待预约
4. 决策：还需要预约日期
5. 追问：请问您想约哪天？
6. 用户：下周三
7. 行动：调用 createAppointment 工具
8. 反馈：预约成功，编号 xxx
```

**这就是 Agent——不只是回答，而是真的把事办了。**

### Agent 和普通 AI 应用的区别
| **维度** | **普通 AI 应用** | **Agent** |
| --- | --- | --- |
| **输出** | 文字/答案 | 文字 + **真实操作** |
| **交互** | 一问一答 | 多轮规划、自主执行 |
| **工具** | 一般不调工具 | **核心能力是调用工具** |
| **自主性** | 被动响应 | 主动决策 |


### 我们的项目是轻量级工具型 Agent
```text
用户："帮我查一下未支付的订单"
   ↓
【感知】接收自然语言
   ↓
【决策】DeepSeek 判断：要调 listOrders 工具
   ↓
【行动】MCP 工具执行 → 查数据库
   ↓
【记忆】记住这次对话（订单号 11）
   ↓
【反馈】AI 生成自然语言回答
   ↓
用户："我现在要重新支付"
   ↓
【记忆】AI 记得刚才说的订单 11 → 直接处理
```

### 轻量级 Agent 和重量级 Agent 的区别
**轻量级 = 单一职责、单轮决策、工具调用为主；**

**重量级 = 多步规划、自主循环、任务拆解为主。**

| **维度** | **轻量级 Agent（您的）** | **重量级 Agent（AutoGPT/Manus）** |
| --- | --- | --- |
| **决策方式** | 单轮：理解 → 选工具 → 执行 | 多轮：规划 → 执行 → 反思 → 调整 |
| **任务拆解** | 不拆解，一步到位 | 会把复杂任务拆成子任务 |
| **自主循环** | 单次调用，需用户驱动 | ReAct 循环，自主迭代 |
| **工具数量** | 十几个，聚焦一个域 | 几十到上百，跨域 |
| **记忆复杂度** | 对话历史 | 长期记忆 + 工作记忆 + 向量记忆 |
| **执行深度** | 单步操作（查、下单） | 多步流程（如"做个市场调研"） |
| **成本** | 可预估（每次几毛钱） | 不可控（可能几块到几十块） |
| **响应时间** | 秒级 | 分钟到小时 |
| **可控性** | 高 | 低（容易跑偏） |
| **适用场景** | 企业业务系统 | 通用任务、探索型任务 |


**为什么企业更偏爱轻量级 Agent？**

**重量级 Agent 看起来很酷，但企业落地大多选择轻量级——因为业务系统要的是"稳定可靠"，不是"炫技"。**

| **原因** | **说明** |
| --- | --- |
| **可控** | 单步决策，不会跑偏 |
| **可靠** | 行为可预测，好测试 |
| **安全** | 权限清晰，不会乱调工具 |
| **便宜** | token 消耗可预估 |
| **快** | 响应时间秒级 |
| **易维护** | 出问题好定位 |


### AI 应用开发和 Agent 开发的关系
**AI 应用开发是大类，Agent 开发是它的一个子集——Agent 开发属于 AI 应用开发，但 AI 应用开发不只有 Agent 开发。**

**关系图如下：**

![](/images/3bbf86d3789aca31.png)

**我们****的项目属于"AI 应用开发 → Agent 方向"，即"用大模型做了一个会自己干活的智能体"。**

## 当下常见的大语言模型有哪些
常见的 LLM 主要分为**闭源**和**开源**两大阵营，你可以简单理解成“只能用 API 调用”和“可以自己下载部署”的区别

### 海外主流模型
+ **OpenAI (GPT系列)**：行业标杆，综合能力最均衡。代表：GPT-5.5、GPT-4o。
+ **Anthropic (Claude系列)**：以编程、长文本处理和安全性著称。代表：Claude 4.6 Opus（支持超长上下文）。
+ **Google (Gemini系列)**：原生多模态，上下文窗口极大。代表：Gemini 3.0/2.5 Pro。
+ **Meta (LLaMA系列)**：开源模型中的标杆，生态极丰富。代表：LLaMA 4。
+ **xAI (Grok系列)**：主打推理和长上下文。代表：Grok 4.6。

### 国内主流模型
+ **DeepSeek (深度求索)**：高性价比，开源且推理能力极强。**我们项目正在使用**，代表：DeepSeek-V4 / R1。
+ **阿里 (通义千问 Qwen)**：中文开源第一梯队，多语言和结构化输出能力突出。代表：Qwen 3.0/3.8。
+ **月之暗面 (Kimi)**：以超长上下文处理见长。代表：Kimi K2.6/K3。
+ **智谱 AI (GLM系列)**：国产开源的重要力量。代表：GLM-5.2/5.3。
+ **字节跳动 (豆包 Doubao)**：主打高性价比和生态整合。代表：Doubao-Seed-2.1。
+ **其他**：百度的文心一言 (ERNIE)、腾讯的混元 (Hy3) 等也是重要力量。



## 什么是**Vibe Coding**
**Vibe Coding（氛围编程）= 用自然语言告诉 AI 你想要什么，AI 自动写代码，你只管看效果、提修改意见。**

### 名字的由来
这个词是 **Andrej Karpathy**（OpenAI 联合创始人）在 2025 年提出的。他说自己完全沉浸在“氛围”里写代码——**不看 AI 生成的代码，只凭感觉验收结果，不满意就继续提要求**。

### 和传统编程的区别
| **维度** | **传统编程** | **Vibe Coding** |
| --- | --- | --- |
| **核心动作** | 逐行敲代码 | 用自然语言描述需求 |
| **关注点** | 怎么实现（技术细节） | 要什么效果（业务结果） |
| **人的角色** | 实现者 | 需求提出者 + 结果审核者 |
| **AI 的角色** | 辅助工具 | 代码生成器 |


### 典型工作流
```text
你说：“帮我做个网页大转盘，随机推荐午餐”
AI 生成 → 你看效果
你说：“背景换成暖黄色，按钮大一点”
AI 修改 → 你再看
你说：“连续三次抽到一样的，弹一句‘你就是想吃它’”
AI 继续改 → 直到满意
```

**全程你几乎没写一行代码，只是在“提需求—看结果—继续提需求”的循环里**。

### 常用工具
Cursor、Claude Code、Codex、Gemini、腾讯 CodeBuddy、字节 Trae、蚂蚁灵光。

这些工具都是 Agent 智能体（**编程智能体**）

## Agent 开发与用 Agent 开发的区别
**Agent 开发是“造一个 Agent”（我们的大健康项目）**

**用 Agent 开发是“拿 Agent 当工具去造别的软件”（用 Cursor 写代码）。**
