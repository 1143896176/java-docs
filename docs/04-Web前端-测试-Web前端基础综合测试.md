---
title: "Web前端基础综合测试"
---

**考试时长：** 120分钟  
**满分：** 100分  
**考核目标：** 综合考察学生的JavaScript编码能力、逻辑思维以及对核心机制（异步、闭包、原型、DOM操作、数据处理）的理解深度。  
**要求：** 所有代码必须手写，确保语法正确、逻辑清晰、可运行。

---

## 题目一：闭包与私有变量（20 分）
**题目描述：**

实现一个 `createStack` 函数，该函数返回一个栈（Stack）对象，栈具有以下特性：

+ 栈内部的**数据存储必须是私有的**，外部无法直接访问和修改。
+ 提供四个方法：
    - `push(item)`：将一个元素压入栈顶
    - `pop()`：弹出栈顶元素并返回，如果栈为空则返回 `null`
    - `peek()`：查看栈顶元素（不弹出），如果栈为空则返回 `null`
    - `size()`：返回栈中元素的数量

**要求：**

+ 必须使用**闭包**实现私有变量。
+ 不能使用 ES6 的 `#` 私有字段语法。

**代码模板：**

```javascript
function createStack() {
    // 你的代码写在这里
}

// 测试代码
const stack = createStack();
stack.push(1);
stack.push(2);
console.log(stack.peek());  // 输出 2
console.log(stack.pop());   // 输出 2
console.log(stack.pop());   // 输出 1
console.log(stack.pop());   // 输出 null
console.log(stack.size());  // 输出 0

// 以下代码应该无法直接访问私有数据
console.log(stack._data);   // 应该是 undefined
```

---

## 题目二：原型链与继承（25 分）
**题目描述：**

不使用 `class` 关键字（使用构造函数和原型链），实现以下继承关系：

1. 定义一个 `Shape` 构造函数，它有一个属性 `color` 和一个方法 `getArea()`（默认返回 0）。
2. 定义一个 `Rectangle` 构造函数，继承自 `Shape`，它接受 `width` 和 `height` 参数，并实现 `getArea()` 方法（返回面积）。
3. 定义一个 `Circle` 构造函数，继承自 `Shape`，它接受 `radius` 参数，并实现 `getArea()` 方法（返回面积，π 取 3.14）。
4. 所有通过构造函数创建的对象，都应该能正确识别自己的“类型”（通过 `instanceof` 测试）。

**要求：**

+ **禁止使用 **`class`** / **`extends`** / **`super`** 关键字**，必须手写原型链继承。
+ 必须正确修复 `constructor` 指向。

**代码模板：**

```javascript
function Shape(color) {
    this.color = color;
}
Shape.prototype.getArea = function() {
    return 0;
};

// 你的代码写在这里：定义 Rectangle 和 Circle

// 测试代码
const rect = new Rectangle('red', 10, 5);
console.log(rect.color);          // 'red'
console.log(rect.getArea());      // 50
console.log(rect instanceof Rectangle); // true
console.log(rect instanceof Shape);     // true

const circle = new Circle('blue', 3);
console.log(circle.getArea());    // 28.26
```

---

## 题目三：数据转换与函数式编程（25 分）
**题目描述：**

给定一个对象数组 `users`，每个对象包含 `name`、`age`、`hobbies`（字符串数组）等字段。请实现一个 `transformUsers` 函数，完成以下数据转换：

**输入数据示例：**

```javascript
const users = [
    { name: '张三', age: 25, hobbies: ['读书', '跑步'] },
    { name: '李四', age: 17, hobbies: ['游戏', '篮球'] },
    { name: '王五', age: 30, hobbies: ['读书', '游泳', '跑步'] },
    { name: '赵六', age: 22, hobbies: ['音乐', '读书'] }
];
```

**要求实现的功能：**

1. 筛选出**年龄大于等于 18 岁**的用户。
2. 将这些用户的 `hobbies` 数组合并成一个**新的数组**（包含所有兴趣，不去重）。
3. 统计这个新数组中**每个兴趣出现的次数**，返回一个对象，键为兴趣名称，值为出现次数。
4. 将最终结果**按次数从高到低排序**，返回一个形如 `[{ hobby: '读书', count: 3 }, ...]` 的数组。

**要求：**

+ **必须使用** `filter`、`reduce`、`map` 等函数式编程方法，不允许使用传统的 `for` 循环。
+ 可以链式调用。

**代码模板：**

```javascript
function transformUsers(users) {
    // 你的代码写在这里
}

// 预期输出（顺序可能因排序算法略有不同，但读书应该排第一）
// [
//   { hobby: '读书', count: 3 },
//   { hobby: '跑步', count: 2 },
//   { hobby: '游戏', count: 1 },
//   ...
// ]
console.log(transformUsers(users));
```

---

## 题目四：DOM 实战 - 待办事项应用（30 分）
**题目描述：**

实现一个简单的待办事项（Todo List）应用，HTML 结构已提供。你需要完成所有的 JavaScript 逻辑。

**HTML 结构：**

```html
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
    &lt;meta charset="UTF-8"&gt;
    &lt;title&gt;待办事项&lt;/title&gt;
    &lt;style&gt;
        .done { text-decoration: line-through; color: gray; }
    &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
    
        &lt;h1&gt;待办事项&lt;/h1&gt;
        &lt;input type="text" id="taskInput" placeholder="输入新任务"&gt;
        &lt;button id="addBtn"&gt;添加&lt;/button&gt;
        
        &lt;h3&gt;进行中&lt;/h3&gt;
        &lt;ul id="pendingList"&gt;&lt;/ul&gt;
        
        &lt;h3&gt;已完成&lt;/h3&gt;
        &lt;ul id="completedList"&gt;&lt;/ul&gt;
    
&lt;/body&gt;
&lt;/html&gt;

```

**功能要求：**

1. **添加任务**（4分）
    - 用户在输入框中输入内容，点击“添加”按钮，创建一个新的待办任务。
    - 任务内容不能为空（如果为空，弹窗提示“请输入任务内容”）。
    - 新任务默认添加到“进行中”列表的**最上方**。
    - 添加后清空输入框。
2. **完成任务**（4分）
    - 每个“进行中”的任务旁边有一个“完成”按钮。
    - 点击“完成”按钮，该任务从“进行中”列表移动到“已完成”列表的**最上方**。
    - 移动后，任务文字显示删除线效果（使用 CSS 类 `.done`）。
3. **删除任务**（4分）
    - 每个任务（无论在哪个列表）旁边都有一个“删除”按钮。
    - 点击“删除”按钮，该任务从当前列表中移除。
4. **数据持久化**（5分）
    - 使用 `localStorage` 保存所有任务数据。
    - 页面刷新后，数据应该被正确恢复，显示在正确的列表中（“进行中”和“已完成”分别恢复）。
    - 任务ID可以使用 `Date.now()` 生成。
5. **代码质量**（3分）
    - 使用事件委托处理动态元素的点击事件。
    - 代码结构清晰，函数职责单一。

**任务数据结构建议：**

```javascript
// 每个任务是一个对象
{
    id: 1640000000000,
    text: '学习 JavaScript',
    completed: false  // false 表示进行中，true 表示已完成
}
```
