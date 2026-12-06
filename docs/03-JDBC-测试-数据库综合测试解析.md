---
title: "数据库综合测试解析"
---

## 第一部分：选择题答案及解析
### 1. 关于MySQL事务的ACID特性，以下描述错误的是：
**答案：D**  
**解析：** 持久性确保事务提交后，对数据库的修改是永久的，但并不是"立即永久保存到磁盘"。MySQL使用缓冲池和日志机制来保证持久性，数据可能先写入内存和redo log，然后异步刷盘。

### 2. 在MySQL中，关于索引的说法正确的是：
**答案：D**  
**解析：** 

+ A错误：主键索引要求唯一且非空，唯一索引允许空值
+ B错误：联合索引字段顺序影响查询性能，遵循最左前缀原则
+ C错误：不合理的索引可能降低性能（如小表全表扫描更快）
+ D正确：LIKE '%keyword'前导通配符无法使用索引

### 3. 关于数据库三范式，以下描述正确的是：
**答案：D**  
**解析：** 三范式的要求分别是：

+ 第一范式：字段原子性
+ 第二范式：非主键字段完全依赖于主键
+ 第三范式：消除传递依赖

### 4. 在JDBC中，PreparedStatement相比Statement的主要优势不包括：
**答案：D**  
**解析：** PreparedStatement的优势包括防止SQL注入、提高执行效率（预编译）、支持批量操作，但不会简化SQL语句编写。

### 5. 关于数据库连接池，以下说法错误的是：
**答案：D**  
**解析：** 连接池必须考虑并发问题，多个线程同时获取连接时需要保证线程安全。

### 6. 关于数据库连接池，以下哪个配置可能导致连接泄露？
**答案：D**  
**解析：** `testWhileIdle=false`可能导致无效连接不被检测，结合较长的`maxWait`时间，可能产生连接泄露。其他选项都有助于连接管理和泄露预防。

### 7. 关于InnoDB的行级锁，以下说法正确的是：
**答案：D**  
**解析：** 

+ A正确：InnoDB行锁基于索引实现
+ B正确：无索引时升级为表锁
+ C正确：间隙锁在REPEATABLE-READ级别下防止幻读

### 8. 关于MySQL的REPEATABLE-READ隔离级别，以下说法错误的是：
**答案：D**  
**解析：** REPEATABLE-READ不能完全解决幻读问题，在某些情况下（如范围更新）仍可能出现幻读。

### 9. 在JDBC编程中，关于ResultSet的处理，以下哪种做法是错误的：
**答案：D**  
**解析：** 在遍历ResultSet时使用同一个Statement执行新查询会导致前一个ResultSet被关闭，这是错误的做法。

### 10. 关于MySQL的MVCC机制，以下说法错误的是：
**答案：D**  
**解析：** MVCC减少了锁竞争，但不能完全避免所有锁竞争，写操作仍然需要加锁。

---

## 第二部分：SQL编程题答案
### 数据库表结构设计
```sql
-- 用户表
CREATE TABLE users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    reg_time DATETIME NOT NULL,
    last_login_time DATETIME
);

-- 商品表
CREATE TABLE products (
    product_id INT PRIMARY KEY AUTO_INCREMENT,
    product_name VARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    stock INT NOT NULL,
    shelf_time DATETIME NOT NULL
);

-- 订单表
CREATE TABLE orders (
    order_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    order_amount DECIMAL(10,2) NOT NULL,
    order_time DATETIME NOT NULL,
    order_status TINYINT NOT NULL, -- 0待付款，1已付款，2已发货等
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- 订单明细表
CREATE TABLE order_details (
    detail_id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(order_id),
    FOREIGN KEY (product_id) REFERENCES products(product_id)
);
```

### SQL查询题答案
**1. 查询2023年每个月的订单总金额**

```sql
SELECT 
    DATE_FORMAT(order_time, '%Y-%m') AS month,
    SUM(order_amount) AS total_amount
FROM orders
WHERE YEAR(order_time) = 2023
GROUP BY DATE_FORMAT(order_time, '%Y-%m')
ORDER BY month;
```

**2. 查询购买金额前5名的用户信息**

```sql
SELECT 
    u.username,
    SUM(o.order_amount) AS total_spent
FROM users u
JOIN orders o ON u.user_id = o.user_id
GROUP BY u.user_id, u.username
ORDER BY total_spent DESC
LIMIT 5;
```

**3. 查询从未下过单的用户列表**

```sql
SELECT u.user_id, u.username
FROM users u
LEFT JOIN orders o ON u.user_id = o.user_id
WHERE o.order_id IS NULL;
```

**4. 查询库存紧张且近30天没有销售记录的商品**

```sql
SELECT p.product_id, p.product_name, p.stock
FROM products p
WHERE p.stock &lt; 10
AND NOT EXISTS (
    SELECT 1
    FROM order_details od
    JOIN orders o ON od.order_id = o.order_id
    WHERE od.product_id = p.product_id
    AND o.order_time >= NOW() - INTERVAL 30 DAY
);
```

**5. 使用事务完成购买操作（使用 JDBC 代码完成）**

```java
// JDBC 事务代码片段（假设已有 DataSource 或 Connection）
public void purchaseProduct(int userId, int productId, int quantity) throws SQLException {
    String updateStockSql = "UPDATE products SET stock = stock - ? WHERE product_id = ? AND stock >= ?";
    String insertOrderSql = "INSERT INTO orders (user_id, order_amount, order_time, order_status) VALUES (?, ?, NOW(), 0)";
    String insertDetailSql = "INSERT INTO order_details (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)";
    String selectPriceSql = "SELECT price FROM products WHERE product_id = ?";

    try (Connection conn = dataSource.getConnection()) {
        conn.setAutoCommit(false);
        try {
            // 1. 扣库存
            try (PreparedStatement pstmt = conn.prepareStatement(updateStockSql)) {
                pstmt.setInt(1, quantity);
                pstmt.setInt(2, productId);
                pstmt.setInt(3, quantity);
                int affected = pstmt.executeUpdate();
                if (affected == 0) {
                    throw new SQLException("库存不足");
                }
            }
            // 2. 查询单价
            BigDecimal unitPrice;
            try (PreparedStatement pstmt = conn.prepareStatement(selectPriceSql)) {
                pstmt.setInt(1, productId);
                ResultSet rs = pstmt.executeQuery();
                if (rs.next()) {
                    unitPrice = rs.getBigDecimal("price");
                } else {
                    throw new SQLException("商品不存在");
                }
            }
            // 3. 创建订单
            int orderId;
            try (PreparedStatement pstmt = conn.prepareStatement(insertOrderSql, Statement.RETURN_GENERATED_KEYS)) {
                pstmt.setInt(1, userId);
                BigDecimal orderAmount = unitPrice.multiply(BigDecimal.valueOf(quantity));
                pstmt.setBigDecimal(2, orderAmount);
                pstmt.executeUpdate();
                ResultSet generatedKeys = pstmt.getGeneratedKeys();
                if (generatedKeys.next()) {
                    orderId = generatedKeys.getInt(1);
                } else {
                    throw new SQLException("订单创建失败");
                }
            }
            // 4. 插入订单明细
            try (PreparedStatement pstmt = conn.prepareStatement(insertDetailSql)) {
                pstmt.setInt(1, orderId);
                pstmt.setInt(2, productId);
                pstmt.setInt(3, quantity);
                pstmt.setBigDecimal(4, unitPrice);
                pstmt.executeUpdate();
            }
            conn.commit();
        } catch (SQLException e) {
            conn.rollback();
            throw e;
        }
    }
}
```

---

## 第三部分：JDBC编程题答案
```java
public List&lt;Map&lt;String, Object&gt;> getUserOrders(int userId) {
    String sql = 
        "SELECT " +
        "   o.order_id, " +
        "   o.order_amount, " +
        "   o.order_time, " +
        "   o.order_status, " +
        "   p.product_name, " +
        "   od.quantity, " +
        "   od.unit_price " +
        "FROM orders o " +
        "JOIN order_details od ON o.order_id = od.order_id " +
        "JOIN products p ON od.product_id = p.product_id " +
        "WHERE o.user_id = ?";
    
    List&lt;Map&lt;String, Object&gt;> result = new ArrayList<>();
    
    // 假设 dataSource 是类成员变量，已配置
    try (Connection conn = dataSource.getConnection();
         PreparedStatement pstmt = conn.prepareStatement(sql)) {
        
        pstmt.setInt(1, userId);
        
        try (ResultSet rs = pstmt.executeQuery()) {
            while (rs.next()) {
                Map&lt;String, Object&gt; row = new HashMap<>();
                row.put("order_id", rs.getInt("order_id"));
                row.put("order_amount", rs.getBigDecimal("order_amount"));
                row.put("order_time", rs.getTimestamp("order_time"));
                row.put("order_status", rs.getInt("order_status"));
                row.put("product_name", rs.getString("product_name"));
                row.put("quantity", rs.getInt("quantity"));
                row.put("unit_price", rs.getBigDecimal("unit_price"));
                result.add(row);
            }
        }
    } catch (SQLException e) {
        e.printStackTrace(); // 实际应使用日志
        // 可抛出运行时异常或返回空集合，按需求
    }
    return result;
}
```
