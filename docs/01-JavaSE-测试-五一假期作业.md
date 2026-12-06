---
title: "五一假期作业"
---

# 题目1：学生成绩管理系统（核心：类与对象 + 数组 + 异常）
**难度：★★★☆☆**  
**目标**：封装、继承、异常处理、数组操作。

**需求**：  
设计一个简单的学生成绩管理系统，支持：

1. 定义 `Student` 类，属性：学号、姓名、Java成绩、Python成绩。
2. 定义 `StudentManager` 类，内部用 `Student[]` 数组存储学生（最多100人）。
3. 实现方法：
    - `addStudent(Student s)`：添加学生，若学号重复或数组已满，抛出自定义 `DuplicateIdException` 或 `ArrayFullException`。
    - `removeStudent(String id)`：根据学号删除学生（删除后数组前移）。
    - `getAvgByCourse(String courseName)`：返回某门课的平均分。
    - `getTopStudent()`：返回总分最高的学生。
4. 在 `main` 中测试所有功能，并捕获异常。

**提示**：删除后数组会有空位，可以将其后的元素前移，最后一位设为 `null`。

---

# 题目2：模拟银行账户系统（核心：封装 + 异常 + 常用类）
**难度：★★★☆☆**  
**目标**：封装、自定义异常、`BigDecimal`（常用类）、`String` 处理。

**需求**：  
模拟银行账户：

1. 账户属性：账号（`String`，不可变）、户主、余额（`BigDecimal`，避免浮点误差）。
2. 方法：
    - `deposit(BigDecimal amount)`：存款（金额必须 >0，否则抛 `IllegalArgumentException`）。
    - `withdraw(BigDecimal amount)`：取款（余额不足抛 `InsufficientFundsException`，且金额必须>0）。
3. 账号生成规则：`"ACC" + System.currentTimeMillis() + 随机4位数`（需用 `String` 和 `Math.random()`）。
4. 在 `main` 中模拟多次存取款，并打印交易记录（使用 `StringBuilder` 拼接日志）。

**提示**：`BigDecimal` 比较要用 `compareTo`，不要用 `equals`（因为精度不同）。

---

# 题目3：员工工资计算器（核心：抽象类/接口 + 数组 + 常用类）
**难度：★★★★☆**  
**目标**：面向接口编程、多态、`Arrays` 工具类、`Date` 处理（`java.util.Date`）。

**需求**：  
某公司有**正式员工**（月薪固定）和**小时工**（时薪 × 小时数）。

1. 定义抽象类 `Employee`，属性：姓名、入职日期（`Date`）。
2. 定义 `calculateSalary()` 抽象方法。
3. 实现两个子类，并重写方法。
4. 创建一个 `Employee[]` 数组，包含不同员工。
5. 编写方法 `sortBySalary(Employee[] emps)`：按工资降序排序（使用 `Arrays.sort` 和 `Comparator`，可先学一下`Comparator`用法，属于常用类范畴）。
6. 编写方法 `printEmployeeInfo(Employee e)`，按格式输出：`"姓名：张三，入职：2023-05-01，本月工资：8000.00"`（日期格式化可用 `SimpleDateFormat`，虽在`java.text`包，但属于常用类）。

**注意**：`Date` 和 `SimpleDateFormat` 在已学“常用类”范围内。

---

# 题目4：简易购票系统（核心：异常 + 数组 + 面向对象）
**难度：★★★☆☆**  
**目标**：二维数组模拟座位、状态模式思想、多重异常处理。

**需求**：  
电影院有 5 行 8 列座位（二维数组，`boolean[][] seats`，`true`表示已售）。

1. 写一个 `TicketSystem` 类，包含：
    - `displaySeats()`：显示座位图（`O` 表示空，`X` 表示已售）。
    - `bookSeat(int row, int col)`：订票，若座位不存在或已售，抛 `InvalidSeatException` 或 `SeatSoldException`。
2. 循环让用户输入行列号，直到输入 `-1` 退出。
3. 每次成功后显示“订票成功”，并更新座位图。
4. 订满后提示“无空座”，并退出。

**扩展挑战**：  
用 `StringBuilder` 或 `String.format` 美化打印座位网格。

---

# 题目5：快递柜模拟器（核心：常用类 + 数组 + 异常 + 逻辑）
**难度：★★★★☆**  
**目标**：`HashMap` 虽未学，但你可用两个数组模拟（一个存快递单号，一个存取件码）。锻炼数据结构设计能力。

**需求**：  
模拟小区快递柜（最多10个格口）。

1. 每存入一个快递，系统生成 6 位随机取件码（`int`，可用 `Random` 类）。
2. 存件：用户输入快递单号，分配一个空柜子，返回取件码。
3. 取件：用户输入取件码，验证成功则取出快递，柜子变空。
4. 需要用数组存储：`String[] waybillNos`（单号）、`String[] pickCodes`（取件码，存字符串形式）。
5. 实现方法：
    - `store(String waybillNo)`：返回取件码，若柜子满抛 `CabinetFullException`。
    - `pick(String pickCode)`：返回快递单号，若取件码错误抛 `InvalidCodeException`。
6. 提供 `printStatus()` 打印每个格子状态（空/单号+取件码）。

**注意**：生成不重复的6位码：可循环生成并检查是否已被占用。

---

# 题目6：简易计算器（核心：常用类 + 异常 + 字符串解析）
**难度：★★★☆☆**

**需求**：  
编写一个控制台计算器，支持 `+ - * /` 和 `sqrt`（平方根）、`^`（幂运算）。

1. 用户输入一个表达式，如 `"3 + 5 * 2"` 或 `"sqrt(16)"` 或 `"2^3"`。
2. 程序解析并计算结果（**不需要**实现完整语法树，简化版即可）：
    - 支持两个操作数的四则运算（如 `"10 / 3"`）
    - 支持 `sqrt(数字)` 格式
    - 支持 `数字^数字` 格式
3. 使用 `BigDecimal` 处理小数，避免精度丢失。
4. 自定义异常 `InvalidExpressionException`：当格式错误、除数为0、负数开平方时抛出。

**提示**：

+ 用 `String` 的 `indexOf`、`split`、`contains` 等方法解析。
+ 平方根可用 `Math.sqrt`，返回 `double` 再转 `BigDecimal`。

**示例运行**：

```text
请输入表达式：10 / 3
结果：3.3333333333

请输入表达式：sqrt(-4)
错误：不能对负数开平方
```

---

# 题目7：文本统计工具（核心：常用类 + 数组 + 异常）
**难度：★★★☆☆**

**需求**：  
编写一个程序，从控制台接收一段英文文本（多行，输入空行结束），然后统计：

1. **字符总数**（不含换行符）
2. **单词总数**（按空格/标点分隔）
3. **每个字母的出现频率**（忽略大小写，只统计 a-z）
4. **出现次数最多的单词**（如果有并列，全部输出）

**要求**：

+ 使用 `StringBuilder` 拼接多行输入。
+ 使用 `String` 的 `toLowerCase`、`replaceAll`、`split` 方法。
+ 使用 `int[26]` 数组统计字母频次。
+ 单词统计时，需要处理标点符号（如 `"hello,"` 应视为 `"hello"`）。

**示例输入**：

```text
Hello world! Hello Java.
Java is fun.
```

**预期输出**：

```text
字符总数：28
单词总数：6
字母频率：
a:2, e:1, f:1, h:2, i:1, j:2, l:4, n:1, o:4, r:2, s:1, u:1, v:1, w:1
出现最多的单词：Hello(2次), Java(2次)
```

**提示**：单词分割正则可以用 `"[^a-zA-Z]+"`。

---

# 题目 8：JSON 解析器（简化版）（核心：字符串 + 递归思想 + 异常）
**难度：★★★★★**（终极挑战）

**需求**：  
实现一个简化版 JSON 解析器，只支持对象 `{}`、字符串、数字、布尔值、null，**不支持数组和嵌套对象**（但支持键值对多层嵌套，需要递归）。

1. **输入**（合法的简化 JSON 字符串）：

```json
{
  "name": "张三",
  "age": 25,
  "score": 95.5,
  "isStudent": true,
  "address": {
    "city": "北京",
    "zip": "100000"
  }
}
```

2. **输出**：解析成 Java 对象，并能按路径查询。
    - 定义 `JsonObject` 类：内部用两个平行数组存储键和值（`String[] keys`, `Object[] values`），因为不能用 `HashMap`。
    - 值类型可以是：`String`、`Integer`、`Double`、`Boolean`、`JsonObject`、`null`（用 `null` 表示）。
3. **核心方法**：
    - `static JsonObject parse(String json)`：解析 JSON 字符串（需要递归处理嵌套对象）
    - `Object get(String key)`：根据键获取值
    - `String toString()`：输出标准 JSON 格式（带缩进）
4. **解析步骤**（最复杂）：
    - 去掉空白字符（空格、换行、制表符）
    - 检查是否以 `'{'` 开头、以 `'}'` 结尾
    - 提取键值对：找到 `"key" : value`，value 可能是：
        * 字符串（以 `"` 开头和结尾）
        * 数字（包含 `.` 或 无）
        * `true`/`false`/`null`
        * 嵌套对象（以 `{` 开头，递归调用 `parse`）
    - 处理转义字符 `\"` 和 `\\`（可选）

**示例**：

```java
String json = "{\"name\":\"张三\",\"age\":25}";
JsonObject obj = JsonObject.parse(json);
System.out.println(obj.get("name")); // "张三"
System.out.println(obj.get("age"));  // 25
```

**注意**：不能使用任何第三方库，全靠自己解析字符串。这是对字符串处理和递归的终极考验。



**参考代码：**

```java
package com.jkweilai.json;

import java.util.ArrayList;
import java.util.List;

public class JsonObject {
    // 用平行数组存储键值对
    private String[] keys;
    private Object[] values;

    // 私有构造器，通过parse创建
    private JsonObject(String[] keys, Object[] values) {
        this.keys = keys;
        this.values = values;
    }

    /**
     * 解析JSON字符串
     */
    public static JsonObject parse(String json) {
        if (json == null || json.trim().isEmpty()) {
            throw new IllegalArgumentException("JSON字符串不能为空");
        }

        // 1. 去除空白字符（保留字符串内的空格）
        json = removeWhitespace(json);

        // 2. 校验格式
        json = json.trim();
        if (!json.startsWith("{")) {
            throw new IllegalArgumentException("JSON必须以'{'开头");
        }
        if (!json.endsWith("}")) {
            throw new IllegalArgumentException("JSON必须以'}'结尾");
        }

        // 3. 去掉最外层的{}
        String content = json.substring(1, json.length() - 1).trim();

        // 4. 如果内容为空，返回空对象
        if (content.isEmpty()) {
            return new JsonObject(new String[0], new Object[0]);
        }

        // 5. 解析键值对
        List&lt;String&gt; keyList = new ArrayList<>();
        List&lt;Object&gt; valueList = new ArrayList<>();

        int i = 0;
        int len = content.length();

        while (i &lt; len) {
            // 跳过逗号
            if (content.charAt(i) == ',') {
                i++;
                continue;
            }

            // 跳过空格
            while (i &lt; len && Character.isWhitespace(content.charAt(i))) {
                i++;
            }

            // 解析key - 必须是"开头
            if (i >= len) break;
            if (content.charAt(i) != '"') {
                throw new IllegalArgumentException("第" + i + "个位置期望的是'\"'，但找到了'" + content.charAt(i) + "'");
            }

            // 找到key的结束位置
            int keyStart = i + 1;
            int keyEnd = findStringEnd(content, keyStart);
            if (keyEnd == -1) {
                throw new IllegalArgumentException("第" + keyStart + "个位置开始的字符串没有闭合的双引号");
            }
            String key = content.substring(keyStart, keyEnd);
            i = keyEnd + 1;

            // 跳过空格找冒号
            while (i &lt; len && Character.isWhitespace(content.charAt(i))) {
                i++;
            }
            if (i >= len || content.charAt(i) != ':') {
                throw new IllegalArgumentException("第" + i + "个位置期望的是':'，但找到了'" + (i &lt; len ? content.charAt(i) : "字符串结尾") + "'");
            }
            i++; // 跳过冒号

            // 解析value
            ParseResult result = parseValue(content, i);
            Object value = result.value;
            i = result.nextPos;

            keyList.add(key);
            valueList.add(value);
        }

        return new JsonObject(keyList.toArray(new String[0]), valueList.toArray(new Object[0]));
    }

    /**
     * 解析结果类
     */
    static class ParseResult {
        Object value;
        int nextPos;

        ParseResult(Object value, int nextPos) {
            this.value = value;
            this.nextPos = nextPos;
        }
    }

    /**
     * 解析value并返回新的位置
     */
    private static ParseResult parseValue(String str, int start) {
        int len = str.length();
        int i = start;

        // 跳过空格
        while (i &lt; len && Character.isWhitespace(str.charAt(i))) {
            i++;
        }

        if (i >= len) {
            throw new IllegalArgumentException("第" + i + "个位置期望一个值，但遇到了字符串结尾");
        }

        char c = str.charAt(i);

        // 1. 解析字符串
        if (c == '"') {
            int end = findStringEnd(str, i + 1);
            if (end == -1) {
                throw new IllegalArgumentException("第" + (i + 1) + "个位置开始的字符串没有闭合的双引号");
            }
            String s = str.substring(i + 1, end);
            // 处理转义字符
            s = s.replace("\\\"", "\"").replace("\\\\", "\\").replace("\\n", "\n").replace("\\r", "\r").replace("\\t", "\t");
            return new ParseResult(s, end + 1);
        }

        // 2. 解析数字
        if (c == '-' || (c >= '0' && c <= '9')) {
            int end = i;
            boolean hasDot = false;
            while (end &lt; len) {
                char ch = str.charAt(end);
                if (ch >= '0' && ch <= '9') {
                    end++;
                } else if (ch == '.' && !hasDot) {
                    hasDot = true;
                    end++;
                } else if (ch == '-' && end == i) {
                    end++;
                } else {
                    break;
                }
            }
            String numStr = str.substring(i, end);
            try {
                if (hasDot) {
                    return new ParseResult(Double.parseDouble(numStr), end);
                } else {
                    return new ParseResult(Integer.parseInt(numStr), end);
                }
            } catch (NumberFormatException e) {
                throw new IllegalArgumentException("第" + i + "个位置开始的数字格式错误: " + numStr);
            }
        }

        // 3. 解析true
        if (str.startsWith("true", i)) {
            return new ParseResult(true, i + 4);
        }

        // 4. 解析false
        if (str.startsWith("false", i)) {
            return new ParseResult(false, i + 5);
        }

        // 5. 解析null
        if (str.startsWith("null", i)) {
            return new ParseResult(null, i + 4);
        }

        // 6. 解析嵌套对象
        if (c == '{') {
            int end = findMatchingBrace(str, i);
            if (end == -1) {
                throw new IllegalArgumentException("第" + i + "个位置开始的'{'没有匹配的'}'");
            }
            String nestedJson = str.substring(i, end + 1);
            JsonObject nestedObj = parse(nestedJson);
            return new ParseResult(nestedObj, end + 1);
        }

        throw new IllegalArgumentException("第" + i + "个位置无法识别的字符: '" + c + "'，期望的是字符串、数字、布尔值、null或对象");
    }

    /**
     * 找到字符串结束位置（处理转义符）
     */
    private static int findStringEnd(String str, int start) {
        for (int i = start; i &lt; str.length(); i++) {
            char c = str.charAt(i);
            if (c == '"') {
                // 检查是否是转义引号（前面有奇数个反斜杠）
                int backslashCount = 0;
                int j = i - 1;
                while (j >= 0 && str.charAt(j) == '\\') {
                    backslashCount++;
                    j--;
                }
                if (backslashCount % 2 == 0) {
                    return i;
                }
            }
        }
        return -1;
    }

    /**
     * 找到匹配的大括号
     */
    private static int findMatchingBrace(String str, int start) {
        int depth = 1;
        boolean inString = false;

        for (int i = start + 1; i &lt; str.length(); i++) {
            char c = str.charAt(i);

            // 处理字符串内的括号
            if (c == '"') {
                // 检查是否是转义引号
                int backslashCount = 0;
                int j = i - 1;
                while (j >= 0 && str.charAt(j) == '\\') {
                    backslashCount++;
                    j--;
                }
                if (backslashCount % 2 == 0) {
                    inString = !inString;
                }
            }

            if (!inString) {
                if (c == '{') {
                    depth++;
                } else if (c == '}') {
                    depth--;
                    if (depth == 0) {
                        return i;
                    }
                }
            }
        }
        return -1;
    }

    /**
     * 去除空白字符（保留字符串内的空格）
     */
    private static String removeWhitespace(String str) {
        StringBuilder sb = new StringBuilder();
        boolean inString = false;

        for (int i = 0; i &lt; str.length(); i++) {
            char c = str.charAt(i);

            // 检测字符串开始或结束
            if (c == '"') {
                // 检查是否是转义引号
                int backslashCount = 0;
                int j = i - 1;
                while (j >= 0 && str.charAt(j) == '\\') {
                    backslashCount++;
                    j--;
                }
                if (backslashCount % 2 == 0) {
                    inString = !inString;
                }
                sb.append(c);
                continue;
            }

            // 字符串内的内容保留原样
            if (inString) {
                sb.append(c);
                continue;
            }

            // 字符串外的空白字符去掉
            if (!Character.isWhitespace(c)) {
                sb.append(c);
            }
        }

        return sb.toString();
    }

    /**
     * 根据键获取值
     */
    public Object get(String key) {
        if (key == null) return null;
        for (int i = 0; i &lt; keys.length; i++) {
            if (keys[i].equals(key)) {
                return values[i];
            }
        }
        return null;
    }

    /**
     * 获取字符串值
     */
    public String getString(String key) {
        Object val = get(key);
        return val instanceof String ? (String) val : null;
    }

    /**
     * 获取整数值
     */
    public Integer getInt(String key) {
        Object val = get(key);
        if (val instanceof Integer) return (Integer) val;
        if (val instanceof Double) return ((Double) val).intValue();
        return null;
    }

    /**
     * 获取双精度值
     */
    public Double getDouble(String key) {
        Object val = get(key);
        if (val instanceof Double) return (Double) val;
        if (val instanceof Integer) return ((Integer) val).doubleValue();
        return null;
    }

    /**
     * 获取布尔值
     */
    public Boolean getBoolean(String key) {
        Object val = get(key);
        return val instanceof Boolean ? (Boolean) val : null;
    }

    /**
     * 获取嵌套对象
     */
    public JsonObject getObject(String key) {
        Object val = get(key);
        return val instanceof JsonObject ? (JsonObject) val : null;
    }

    /**
     * 输出带缩进的JSON格式
     */
    @Override
    public String toString() {
        return toString(0);
    }

    private String toString(int indent) {
        StringBuilder sb = new StringBuilder();
        sb.append("{\n");

        for (int i = 0; i &lt; keys.length; i++) {
            // 添加缩进
            for (int j = 0; j &lt; indent + 2; j++) {
                sb.append(" ");
            }

            sb.append("\"").append(keys[i]).append("\": ");

            Object val = values[i];
            if (val instanceof JsonObject) {
                sb.append(((JsonObject) val).toString(indent + 2));
            } else if (val instanceof String) {
                sb.append("\"").append(escapeJson((String) val)).append("\"");
            } else if (val == null) {
                sb.append("null");
            } else {
                sb.append(val);
            }

            if (i &lt; keys.length - 1) {
                sb.append(",");
            }
            sb.append("\n");
        }

        // 结尾缩进
        for (int j = 0; j &lt; indent; j++) {
            sb.append(" ");
        }
        sb.append("}");
        return sb.toString();
    }

    /**
     * 转义JSON字符串中的特殊字符
     */
    private static String escapeJson(String s) {
        return s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n").replace("\r", "\\r").replace("\t", "\\t");
    }

    // ========== 测试代码 ==========
    public static void main(String[] args) {
        // 测试用例1：原始JSON
        String json1 = "{\n" + "  \"name\": \"张三\",\n" + "  \"age\": 25,\n" + "  \"score\": 95.5,\n" + "  \"isStudent\": true,\n" + "  \"address\": {\n" + "    \"city\": \"北京\",\n" + "    \"zip\": \"100000\"\n" + "  }\n" + "}";

        try {
            System.out.println("========== 测试1：解析完整JSON ==========");
            JsonObject obj1 = JsonObject.parse(json1);

            System.out.println("获取name: " + obj1.get("name"));
            System.out.println("获取age: " + obj1.get("age"));
            System.out.println("获取score: " + obj1.get("score"));
            System.out.println("获取isStudent: " + obj1.get("isStudent"));
            System.out.println("获取address: " + obj1.get("address"));

            JsonObject address = obj1.getObject("address");
            if (address != null) {
                System.out.println("address.city: " + address.get("city"));
                System.out.println("address.zip: " + address.get("zip"));
            }

            System.out.println("\n格式化输出:");
            System.out.println(obj1);

        } catch (Exception e) {
            System.err.println("错误: " + e.getMessage());
            e.printStackTrace();
        }

        // 测试用例2：简化JSON
        System.out.println("\n========== 测试2：解析简化JSON ==========");
        String json2 = "{\"name\":\"张三\",\"age\":25}";

        try {
            JsonObject obj2 = JsonObject.parse(json2);
            System.out.println("name: " + obj2.get("name"));
            System.out.println("age: " + obj2.get("age"));
            System.out.println(obj2);
        } catch (Exception e) {
            System.err.println("错误: " + e.getMessage());
        }

        // 测试用例3：空对象
        System.out.println("\n========== 测试3：解析空对象 ==========");
        String json3 = "{}";

        try {
            JsonObject obj3 = JsonObject.parse(json3);
            System.out.println("空对象: " + obj3);
        } catch (Exception e) {
            System.err.println("错误: " + e.getMessage());
        }

        // 测试用例4：复杂嵌套
        System.out.println("\n========== 测试4：复杂嵌套 ==========");
        String json4 = "{\"person\":{\"name\":\"李四\",\"age\":30,\"contact\":{\"phone\":\"123456\",\"email\":\"test@jkweilai.com\"}}}";

        try {
            JsonObject obj4 = JsonObject.parse(json4);
            JsonObject person = obj4.getObject("person");
            if (person != null) {
                System.out.println("person.name: " + person.get("name"));
                System.out.println("person.age: " + person.get("age"));
                JsonObject contact = person.getObject("contact");
                if (contact != null) {
                    System.out.println("contact.phone: " + contact.get("phone"));
                    System.out.println("contact.email: " + contact.get("email"));
                }
            }
            System.out.println("\n格式化输出:");
            System.out.println(obj4);
        } catch (Exception e) {
            System.err.println("错误: " + e.getMessage());
        }
    }
}
```
