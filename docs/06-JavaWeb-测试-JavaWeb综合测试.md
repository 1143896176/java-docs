---
title: "JavaWeb综合测试"
---

## 考试题目：商品库存管理系统
### 一、业务场景
设计一个**商品库存管理**系统，包含两个核心功能：

1. **商品列表页**：展示所有商品，显示库存信息和状态
2. **入库/出库操作**：对商品进行入库和出库操作，实时更新库存

---

### 二、核心功能需求
| 功能 | 描述 | 请求方式 |
| --- | --- | --- |
| **查询所有商品** | 页面加载后展示商品列表，显示：商品名、价格、库存量、状态（充足/不足/缺货） | GET |
| **商品入库** | 点击"入库"按钮，输入数量，增加库存 | POST |
| **商品出库** | 点击"出库"按钮，输入数量，减少库存 | POST |
| **查看操作记录** | 点击"查看记录"，异步查询该商品的入库/出库历史 | GET |


---

### 三、数据模型（两个实体类 Entity）
| 实体类 | 字段 | 说明 |
| --- | --- | --- |
| **Product** | id, name, price, stock, minStock | 商品信息（minStock为最低库存警戒线） |
| **StockLog** | id, productId, type, quantity, operateTime, operator | 库存操作日志（type：IN/OUT） |


---

### 四、VO / DTO / Entity 分层定义
| **层级** | **类名** | **用途** | **使用场景** |
| --- | --- | --- | --- |
| **Entity** | `Product`、`StockLog` | 与数据源一一对应 | DAO 层操作 |
| **DTO** | `StockOperationDTO` | 接收前端入库/出库请求 | 接收前端 JSON → 封装成 DTO 传给 Service |
| **VO** | `ProductWithStatusVO` | 商品展示视图（含：商品名、价格、库存量、状态文字） | Service → Servlet → Thymeleaf 渲染 |
| **VO** | `StockLogVO` | 库存操作记录视图（含：操作类型、数量、时间、操作人） | Service → Servlet → 返回 JSON 给前端 |


---

### 五、技术实现细节
#### 1. 商品列表页（Thymeleaf 渲染）
+ 访问路径：`/product/list`
+ 访问方式：GET
+ Servlet：`ProductListServlet`
    - 调用 Service 获取 `List`
    - 使用 Thymeleaf 渲染 `productList.html`
+ 状态规则：
    - 库存 > minStock：**充足 ****✅**
    - 0 < 库存 ≤ minStock：**不足 ****⚠️**
    - 库存 = 0：**缺货 ****❌**
+ 页面展示：
    - 表格：商品名、价格、库存量、状态
    - 操作列：**入库按钮**、**出库按钮**、**查看记录按钮**

#### 2. 商品入库功能（axios POST）
+ 请求路径：`/product/inbound`
+ 请求方式：POST
+ 请求体（JSON）：`{"productId": 1, "quantity": 10, "operator": "管理员"}`
+ Servlet：`InboundServlet`
    - 用 **StockOperationDTO** 接收 JSON
    - 调用 Service 执行入库
    - 业务逻辑：
        * 更新 Product 的 stock（stock + quantity）
        * 插入 StockLog 记录（type=IN）
+ 返回 JSON：`{"code":200, "message":"入库成功", "newStock": 50}`

#### 3. 商品出库功能（axios POST）
+ 请求路径：`/product/outbound`
+ 请求方式：POST
+ 请求体（JSON）：`{"productId": 1, "quantity": 3, "operator": "管理员"}`
+ Servlet：`OutboundServlet`
    - 用 **StockOperationDTO** 接收 JSON（复用）
    - 调用 Service 执行出库
    - 业务逻辑：
        * 校验库存是否充足（stock ≥ quantity）
        * 更新 Product 的 stock（stock - quantity）
        * 插入 StockLog 记录（type=OUT）
+ 返回 JSON：`{"code":200, "message":"出库成功", "newStock": 47}`

#### 4. 查看操作记录（axios GET）
+ 请求路径：`/product/logs`
+ 请求方式：GET
+ 请求参数：`productId=1`
+ Servlet：`StockLogServlet`
    - 调用 Service 获取 `List<StockLogVO>`
    - 返回 JSON 给前端
+ 前端弹窗展示：操作类型（入库/出库）、数量、时间、操作人

---

### 六、模拟数据（初始化）
```java
// 初始化3个商品
Product 1: 苹果 iPhone 15, 价格: 5999.00, 库存: 20, 最低库存: 5
Product 2: 华为 Mate 60,  价格: 4999.00, 库存: 3,  最低库存: 5  ← 不足状态
Product 3: 小米 14 Pro,   价格: 3999.00, 库存: 0,  最低库存: 3  ← 缺货状态

// 初始化几条操作记录
Product 1: 2026-06-25 入库 50台 管理员A
Product 2: 2026-06-26 出库 2台  管理员B
```

---

### 七、项目结构
```text
项目根目录/
├── src/
│   ├── com/inventory/
│   │   ├── entity/
│   │   │   ├── Product.java
│   │   │   └── StockLog.java
│   │   ├── dto/
│   │   │   └── StockOperationDTO.java
│   │   ├── vo/
│   │   │   ├── ProductWithStatusVO.java
│   │   │   └── StockLogVO.java
│   │   ├── dao/
│   │   │   ├── ProductDao.java
│   │   │   ├── StockLogDao.java
│   │   │   └── impl/
│   │   │       ├── ProductDaoImpl.java
│   │   │       └── StockLogDaoImpl.java
│   │   ├── service/
│   │   │   ├── ProductService.java
│   │   │   └── impl/
│   │   │       └── ProductServiceImpl.java
│   │   ├── web/
│   │   │   ├── ProductListServlet.java      (列表展示)
│   │   │   ├── InboundServlet.java          (入库)
│   │   │   ├── OutboundServlet.java         (出库)
│   │   │   └── StockLogServlet.java         (查看记录)
│   │   └── util/
│   │       ├── ThymeleafUtil.java
│   │       └── JsonUtil.java
│   └── webapp/
│       ├── WEB-INF/
│       │   └── templates/
│       │       └── productList.html
│       └── web.xml
```

---

### 八、评分标准（100分）
| 考核点 | 分值 | 说明 |
| --- | --- | --- |
| **三层架构完整** | 15分 | DAO/Service/Servlet 分层明确，职责清晰 |
| **Entity/DTO/VO 正确使用** | 20分 | 各层使用正确的对象，不混用 |
| **Thymeleaf 渲染列表** | 10分 | 能正确展示 ProductWithStatusVO 数据，状态显示正确 |
| **Servlet 接收 JSON → DTO** | 10分 | 使用 Jackson 将请求体转为 StockOperationDTO |
| **Service 做数据转换** | 10分 | Service 层完成 Entity ↔ VO/DTO 转换 |
| **Service 返回 VO → JSON** | 10分 | Servlet 将 VO 转 JSON 返回给前端 |
| **axios 发送 POST/GET** | 15分 | 入库/出库用 POST，查记录用 GET，正确处理回调 |
| **业务逻辑正确** | 10分 | 入库加库存、出库减库存、库存不足校验、记录日志 |


### 九、静态页面
```html
&lt;!DOCTYPE html>
&lt;html xmlns:th="http://www.thymeleaf.org"&gt;
&lt;head&gt;
    &lt;meta charset="UTF-8"&gt;
    &lt;meta name="viewport" content="width=device-width, initial-scale=1.0"&gt;
    &lt;title&gt;商品库存管理系统&lt;/title&gt;
    &lt;!-- 引入 axios --&gt;
    &lt;script src="https://cdn.jsdelivr.net/npm/axios/dist/axios.min.js"&gt;&lt;/script&gt;
    &lt;style&gt;
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Microsoft YaHei', Arial, sans-serif;
            background: #f0f2f5;
            padding: 20px;
        }

        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 8px;
            box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
            padding: 30px;
        }

        /* 头部 */
        .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 25px;
            border-bottom: 2px solid #1890ff;
            padding-bottom: 15px;
        }

        .header h1 {
            color: #1890ff;
            font-size: 28px;
        }

        .header-time {
            color: #999;
            font-size: 14px;
        }

        /* 统计信息 */
        .stats {
            display: flex;
            gap: 20px;
            margin-bottom: 25px;
            flex-wrap: wrap;
        }

        .stat-item {
            background: #f6f8fa;
            padding: 12px 25px;
            border-radius: 6px;
            border-left: 4px solid #1890ff;
        }

        .stat-item .label {
            color: #666;
            font-size: 14px;
        }

        .stat-item .value {
            color: #333;
            font-size: 20px;
            font-weight: bold;
            margin-left: 8px;
        }

        .stat-item .value.green {
            color: #52c41a;
        }
        .stat-item .value.orange {
            color: #faad14;
        }
        .stat-item .value.red {
            color: #ff4d4f;
        }

        /* 表格 */
        .table-wrapper {
            overflow-x: auto;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            font-size: 14px;
        }

        table thead {
            background: #fafafa;
        }

        table th {
            padding: 14px 12px;
            text-align: left;
            font-weight: 600;
            color: #333;
            border-bottom: 2px solid #e8e8e8;
        }

        table td {
            padding: 14px 12px;
            border-bottom: 1px solid #e8e8e8;
            vertical-align: middle;
        }

        table tbody tr:hover {
            background: #f6f8fa;
        }

        /* 状态标签 */
        .status-badge {
            display: inline-block;
            padding: 3px 12px;
            border-radius: 12px;
            font-size: 12px;
            font-weight: 500;
        }

        .status-badge.sufficient {
            background: #f6ffed;
            color: #52c41a;
            border: 1px solid #b7eb8f;
        }

        .status-badge.insufficient {
            background: #fff7e6;
            color: #fa8c16;
            border: 1px solid #ffd591;
        }

        .status-badge.out-of-stock {
            background: #fff1f0;
            color: #ff4d4f;
            border: 1px solid #ffa39e;
        }

        /* 按钮 */
        .btn {
            padding: 5px 16px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 13px;
            transition: all 0.3s;
            margin: 0 3px;
        }

        .btn-primary {
            background: #1890ff;
            color: white;
        }
        .btn-primary:hover {
            background: #40a9ff;
        }

        .btn-success {
            background: #52c41a;
            color: white;
        }
        .btn-success:hover {
            background: #73d13d;
        }

        .btn-warning {
            background: #faad14;
            color: white;
        }
        .btn-warning:hover {
            background: #ffc53d;
        }

        .btn-danger {
            background: #ff4d4f;
            color: white;
        }
        .btn-danger:hover {
            background: #ff7875;
        }

        .btn-info {
            background: #13c2c2;
            color: white;
        }
        .btn-info:hover {
            background: #36cfc9;
        }

        .btn-sm {
            padding: 4px 12px;
            font-size: 12px;
        }

        .btn:disabled {
            opacity: 0.5;
            cursor: not-allowed;
        }

        .btn-group {
            display: flex;
            gap: 5px;
            flex-wrap: wrap;
        }

        /* 弹窗（Modal） */
        .modal-overlay {
            display: none;
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            z-index: 1000;
            justify-content: center;
            align-items: center;
        }

        .modal-overlay.active {
            display: flex;
        }

        .modal {
            background: white;
            border-radius: 8px;
            padding: 30px;
            max-width: 500px;
            width: 90%;
            max-height: 80vh;
            overflow-y: auto;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
            animation: slideDown 0.3s ease;
        }

        @keyframes slideDown {
            from {
                transform: translateY(-50px);
                opacity: 0;
            }
            to {
                transform: translateY(0);
                opacity: 1;
            }
        }

        .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
            border-bottom: 1px solid #e8e8e8;
            padding-bottom: 12px;
        }

        .modal-header h2 {
            font-size: 20px;
            color: #333;
        }

        .modal-close {
            background: none;
            border: none;
            font-size: 24px;
            cursor: pointer;
            color: #999;
            padding: 0 8px;
        }
        .modal-close:hover {
            color: #333;
        }

        .modal-body {
            margin-bottom: 20px;
        }

        .modal-body .info-row {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            border-bottom: 1px dashed #f0f0f0;
        }

        .modal-body .info-row .label {
            color: #666;
        }

        .modal-body .info-row .value {
            color: #333;
            font-weight: 500;
        }

        .modal-footer {
            display: flex;
            justify-content: flex-end;
            gap: 10px;
            border-top: 1px solid #e8e8e8;
            padding-top: 15px;
        }

        /* 表单 */
        .form-group {
            margin-bottom: 16px;
        }

        .form-group label {
            display: block;
            margin-bottom: 5px;
            color: #333;
            font-weight: 500;
        }

        .form-group input,
        .form-group select {
            width: 100%;
            padding: 8px 12px;
            border: 1px solid #d9d9d9;
            border-radius: 4px;
            font-size: 14px;
            transition: border-color 0.3s;
        }

        .form-group input:focus,
        .form-group select:focus {
            outline: none;
            border-color: #1890ff;
            box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
        }

        .form-hint {
            font-size: 12px;
            color: #999;
            margin-top: 4px;
        }

        /* 操作记录表格 */
        .log-table {
            width: 100%;
            font-size: 13px;
        }

        .log-table th {
            background: #fafafa;
            padding: 10px 8px;
            text-align: left;
            border-bottom: 1px solid #e8e8e8;
        }

        .log-table td {
            padding: 10px 8px;
            border-bottom: 1px solid #f0f0f0;
        }

        .log-type-in {
            color: #52c41a;
            font-weight: 500;
        }
        .log-type-out {
            color: #ff4d4f;
            font-weight: 500;
        }

        .empty-tip {
            text-align: center;
            color: #999;
            padding: 30px 0;
        }

        /* Toast 提示 */
        .toast {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 24px;
            border-radius: 6px;
            color: white;
            font-size: 14px;
            z-index: 2000;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            animation: slideRight 0.4s ease;
            max-width: 400px;
        }

        .toast-success {
            background: #52c41a;
        }
        .toast-error {
            background: #ff4d4f;
        }
        .toast-info {
            background: #1890ff;
        }

        @keyframes slideRight {
            from {
                transform: translateX(100px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }

        .toast.hide {
            animation: slideOut 0.4s ease forwards;
        }

        @keyframes slideOut {
            to {
                transform: translateX(100px);
                opacity: 0;
            }
        }

        /* 响应式 */
        @media (max-width: 768px) {
            .container {
                padding: 15px;
            }
            .header {
                flex-direction: column;
                align-items: flex-start;
                gap: 10px;
            }
            .stats {
                flex-direction: column;
            }
            .btn-group {
                flex-direction: column;
            }
            .btn {
                width: 100%;
                margin: 2px 0;
            }
            .modal {
                padding: 20px;
            }
        }
    &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;

    
        &lt;!-- 头部 --&gt;
        
            &lt;h1&gt;📦 商品库存管理系统&lt;/h1&gt;
            
        

        &lt;!-- 统计信息 --&gt;
        
            
                商品总数
                0
            
            
                库存充足
                0
            
            
                库存不足
                0
            
            
                缺货
                0
            
        

        &lt;!-- 表格 --&gt;
        
            &lt;table&gt;
                &lt;thead&gt;
                    &lt;tr&gt;
                        &lt;th&gt;ID&lt;/th&gt;
                        &lt;th&gt;商品名称&lt;/th&gt;
                        &lt;th&gt;价格 (元)&lt;/th&gt;
                        &lt;th&gt;库存量&lt;/th&gt;
                        &lt;th&gt;最低库存&lt;/th&gt;
                        &lt;th&gt;状态&lt;/th&gt;
                        &lt;th style="min-width: 240px;"&gt;操作&lt;/th&gt;
                    &lt;/tr&gt;
                &lt;/thead&gt;
                &lt;tbody id="productTableBody"&gt;
                    &lt;!-- 数据由 Thymeleaf 渲染或 JavaScript 动态生成 --&gt;
                &lt;/tbody&gt;
            &lt;/table&gt;
        
    

    &lt;!-- ========== 弹窗1: 入库/出库 ========== --&gt;
    
        
            
                &lt;h2 id="stockModalTitle"&gt;商品入库&lt;/h2&gt;
                &lt;button class="modal-close" onclick="closeModal('stockModal')"&gt;&times;&lt;/button&gt;
            
            
                
                    &lt;label&gt;商品名称&lt;/label&gt;
                    &lt;input type="text" id="stockProductName" readonly style="background:#f5f5f5;"&gt;
                
                
                    &lt;label&gt;当前库存&lt;/label&gt;
                    &lt;input type="text" id="stockCurrentStock" readonly style="background:#f5f5f5;"&gt;
                
                
                    &lt;label for="stockQuantity"&gt;操作数量&lt;/label&gt;
                    &lt;input type="number" id="stockQuantity" placeholder="请输入数量" min="1"&gt;
                    请输入正整数
                
                
                    &lt;label for="stockOperator"&gt;操作人&lt;/label&gt;
                    &lt;input type="text" id="stockOperator" placeholder="请输入操作人姓名" value="管理员"&gt;
                
                &lt;input type="hidden" id="stockProductId"&gt;
                &lt;input type="hidden" id="stockType"&gt; &lt;!-- IN 或 OUT --&gt;
            
            
                &lt;button class="btn" onclick="closeModal('stockModal')"&gt;取消&lt;/button&gt;
                &lt;button class="btn btn-primary" id="stockSubmitBtn" onclick="submitStock()"&gt;确认&lt;/button&gt;
            
        
    

    &lt;!-- ========== 弹窗2: 查看操作记录 ========== --&gt;
    
        
            
                &lt;h2 id="logModalTitle"&gt;操作记录&lt;/h2&gt;
                &lt;button class="modal-close" onclick="closeModal('logModal')"&gt;&times;&lt;/button&gt;
            
            
                
                    商品：&lt;strong id="logProductName"&gt;-&lt;/strong&gt;
                
                
                    &lt;!-- 动态渲染 --&gt;
                
            
            
                &lt;button class="btn" onclick="closeModal('logModal')"&gt;关闭&lt;/button&gt;
            
        
    

    &lt;!-- ========== Toast 提示 ========== --&gt;
    

    &lt;script&gt;
        // ========== 全局变量 ==========
        // 模拟数据（实际项目中由后端返回）
        let productData = [];

        // ========== 工具函数 ==========
        // 显示 Toast 提示
        function showToast(message, type = 'success') {
            const container = document.getElementById('toastContainer');
            const toast = document.createElement('div');
            toast.className = `toast toast-${type}`;
            toast.textContent = message;
            container.appendChild(toast);

            setTimeout(() => {
                toast.classList.add('hide');
                setTimeout(() => {
                    toast.remove();
                }, 400);
            }, 3000);
        }

        // 打开弹窗
        function openModal(modalId) {
            document.getElementById(modalId).classList.add('active');
        }

        // 关闭弹窗
        function closeModal(modalId) {
            document.getElementById(modalId).classList.remove('active');
        }

        // 点击遮罩关闭弹窗
        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', function(e) {
                if (e.target === this) {
                    this.classList.remove('active');
                }
            });
        });

        // 获取当前时间
        function updateTime() {
            const now = new Date();
            document.getElementById('currentTime').textContent =
                now.toLocaleString('zh-CN', { hour12: false });
        }
        updateTime();
        setInterval(updateTime, 1000);

        // ========== 获取状态标签 HTML ==========
        function getStatusBadge(stock, minStock) {
            if (stock <= 0) {
                return '❌ 缺货';
            } else if (stock <= minStock) {
                return '⚠️ 不足';
            } else {
                return '✅ 充足';
            }
        }

        // ========== 渲染表格 ==========
        function renderTable(data) {
            const tbody = document.getElementById('productTableBody');
            if (!data || data.length === 0) {
                tbody.innerHTML = `&lt;tr&gt;&lt;td colspan="7" style="text-align:center;color:#999;padding:40px 0;"&gt;暂无商品数据&lt;/td&gt;&lt;/tr&gt;`;
                return;
            }

            let html = '';
            data.forEach(p => {
                const statusHtml = getStatusBadge(p.stock, p.minStock);
                html += `
                    &lt;tr&gt;
                        &lt;td&gt;${p.id}&lt;/td&gt;
                        &lt;td&gt;&lt;strong&gt;${p.name}&lt;/strong&gt;&lt;/td&gt;
                        &lt;td&gt;¥${p.price.toFixed(2)}&lt;/td&gt;
                        &lt;td&gt;${p.stock}&lt;/td&gt;
                        &lt;td&gt;${p.minStock}&lt;/td&gt;
                        &lt;td&gt;${statusHtml}&lt;/td&gt;
                        &lt;td&gt;
                            
                                &lt;button class="btn btn-success btn-sm" onclick="openStockModal(${p.id}, 'IN')"&gt;入库&lt;/button&gt;
                                &lt;button class="btn btn-warning btn-sm" onclick="openStockModal(${p.id}, 'OUT')" ${p.stock <= 0 ? 'disabled' : ''}>出库&lt;/button&gt;
                                &lt;button class="btn btn-info btn-sm" onclick="viewLogs(${p.id})"&gt;查看记录&lt;/button&gt;
                            
                        &lt;/td&gt;
                    &lt;/tr&gt;
                `;
            });
            tbody.innerHTML = html;

            // 更新统计
            updateStats(data);
        }

        // ========== 更新统计 ==========
        function updateStats(data) {
            const total = data.length;
            let sufficient = 0,
                insufficient = 0,
                outOfStock = 0;

            data.forEach(p => {
                if (p.stock <= 0) outOfStock++;
                else if (p.stock <= p.minStock) insufficient++;
                else sufficient++;
            });

            document.getElementById('totalCount').textContent = total;
            document.getElementById('sufficientCount').textContent = sufficient;
            document.getElementById('insufficientCount').textContent = insufficient;
            document.getElementById('outOfStockCount').textContent = outOfStock;
        }

        // ========== 打开入库/出库弹窗 ==========
        function openStockModal(productId, type) {
            const product = productData.find(p => p.id === productId);
            if (!product) {
                showToast('商品不存在', 'error');
                return;
            }

            const modal = document.getElementById('stockModal');
            document.getElementById('stockProductId').value = productId;
            document.getElementById('stockType').value = type;
            document.getElementById('stockProductName').value = product.name;
            document.getElementById('stockCurrentStock').value = product.stock;
            document.getElementById('stockQuantity').value = '';
            document.getElementById('stockOperator').value = '管理员';

            const title = type === 'IN' ? '📥 商品入库' : '📤 商品出库';
            document.getElementById('stockModalTitle').textContent = title;
            document.getElementById('stockHint').textContent =
                type === 'IN' ? '请输入入库数量（正整数）' : '请输入出库数量（不能超过当前库存）';

            openModal('stockModal');
        }

        // ========== 提交入库/出库 ==========
        function submitStock() {
            const productId = parseInt(document.getElementById('stockProductId').value);
            const type = document.getElementById('stockType').value;
            const quantity = parseInt(document.getElementById('stockQuantity').value);
            const operator = document.getElementById('stockOperator').value.trim() || '管理员';

            // 校验
            if (!quantity || quantity <= 0) {
                showToast('请输入有效的正整数', 'error');
                return;
            }

            const product = productData.find(p => p.id === productId);
            if (!product) {
                showToast('商品不存在', 'error');
                return;
            }

            if (type === 'OUT' && quantity > product.stock) {
                showToast(`库存不足！当前库存仅 ${product.stock} 台`, 'error');
                return;
            }

            // ========== 模拟 AJAX 请求 ==========
            // 实际项目中这里用 axios 发送请求
            // axios.post('/product/inbound', { productId, quantity, operator })
            //      .then(response => { ... })

            // 模拟延迟
            const btn = document.getElementById('stockSubmitBtn');
            btn.disabled = true;
            btn.textContent = '处理中...';

            setTimeout(() => {
                // 更新本地数据
                if (type === 'IN') {
                    product.stock += quantity;
                    showToast(`✅ 入库成功！${product.name} 增加 ${quantity} 台，当前库存 ${product.stock} 台`, 'success');
                } else {
                    product.stock -= quantity;
                    showToast(`✅ 出库成功！${product.name} 出库 ${quantity} 台，当前库存 ${product.stock} 台`, 'success');
                }

                // 重新渲染表格
                renderTable(productData);

                // 关闭弹窗
                closeModal('stockModal');

                // 恢复按钮
                btn.disabled = false;
                btn.textContent = '确认';

                // 模拟记录日志（实际项目中由后端记录）
                console.log(`[${type === 'IN' ? '入库' : '出库'}] 商品:${product.name}, 数量:${quantity}, 操作人:${operator}`);
            }, 800);
        }

        // ========== 查看操作记录 ==========
        function viewLogs(productId) {
            const product = productData.find(p => p.id === productId);
            if (!product) {
                showToast('商品不存在', 'error');
                return;
            }

            document.getElementById('logProductName').textContent = product.name;
            document.getElementById('logModalTitle').textContent = `📋 ${product.name} - 操作记录`;

            // ========== 模拟 AJAX 请求 ==========
            // 实际项目中用 axios.get('/product/logs?productId=' + productId)

            // 模拟数据
            const mockLogs = [
                { type: 'IN', quantity: 50, operator: '张经理', time: '2026-06-25 10:30:00' },
                { type: 'OUT', quantity: 5, operator: '李主管', time: '2026-06-26 14:20:00' },
                { type: 'OUT', quantity: 3, operator: '王店员', time: '2026-06-27 09:15:00' },
                { type: 'IN', quantity: 20, operator: '张经理', time: '2026-06-27 16:45:00' },
            ];

            // 添加一条当前操作的模拟记录（如果是刚操作的，会由后端返回）
            // 这里为了演示，直接使用模拟数据

            const content = document.getElementById('logContent');

            if (mockLogs.length === 0) {
                content.innerHTML = '暂无操作记录';
            } else {
                let html = `
                    &lt;table class="log-table"&gt;
                        &lt;thead&gt;
                            &lt;tr&gt;
                                &lt;th&gt;操作类型&lt;/th&gt;
                                &lt;th&gt;数量&lt;/th&gt;
                                &lt;th&gt;操作人&lt;/th&gt;
                                &lt;th&gt;操作时间&lt;/th&gt;
                            &lt;/tr&gt;
                        &lt;/thead&gt;
                        &lt;tbody&gt;
                `;
                mockLogs.forEach(log => {
                    const typeLabel = log.type === 'IN' ? '📥 入库' : '📤 出库';
                    const typeClass = log.type === 'IN' ? 'log-type-in' : 'log-type-out';
                    html += `
                        &lt;tr&gt;
                            &lt;td&gt;${typeLabel}&lt;/td&gt;
                            &lt;td&gt;${log.quantity}&lt;/td&gt;
                            &lt;td&gt;${log.operator}&lt;/td&gt;
                            &lt;td&gt;${log.time}&lt;/td&gt;
                        &lt;/tr&gt;
                    `;
                });
                html += '&lt;/tbody&gt;&lt;/table&gt;';
                content.innerHTML = html;
            }

            openModal('logModal');
        }

        // ========== 初始化数据 ==========
        function initData() {
            // 模拟从后端获取的数据（实际由 Thymeleaf 渲染）
            productData = [
                { id: 1, name: '苹果 iPhone 15', price: 5999.00, stock: 20, minStock: 5 },
                { id: 2, name: '华为 Mate 60', price: 4999.00, stock: 3, minStock: 5 },
                { id: 3, name: '小米 14 Pro', price: 3999.00, stock: 0, minStock: 3 },
                { id: 4, name: 'OPPO Find X7', price: 4299.00, stock: 8, minStock: 4 },
                { id: 5, name: 'vivo X100 Pro', price: 4599.00, stock: 2, minStock: 4 },
            ];

            renderTable(productData);
        }

        // ========== 页面加载完成后执行 ==========
        document.addEventListener('DOMContentLoaded', function() {
            initData();

            // 回车键触发出入库提交
            document.getElementById('stockQuantity').addEventListener('keyup', function(e) {
                if (e.key === 'Enter') {
                    submitStock();
                }
            });
        });

        // ========== 暴露全局函数给 HTML 调用 ==========
        window.openStockModal = openStockModal;
        window.submitStock = submitStock;
        window.viewLogs = viewLogs;
        window.closeModal = closeModal;
    &lt;/script&gt;

&lt;/body&gt;
&lt;/html&gt;
```
