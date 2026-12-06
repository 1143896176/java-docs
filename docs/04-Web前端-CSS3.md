---
title: "CSS3"
---

![](/images/95f67f0f8154959b.jpeg)

# CSS的简介
## 什么是CSS
CSS（层叠样式表，Cascading Style Sheets）是一种用于控制网页外观和布局的标记语言，专门为HTML（或XML等结构化文档）设计。它的核心作用是将网页的内容（HTML）与样式（如颜色、字体、间距等）分离，让开发者更高效地管理网页的视觉效果。



CSS是前端开发的三大基石之一（HTML+CSS+JavaScript），负责将枯燥的HTML页面变成视觉美观、布局合理的网页。现代CSS还支持动画、变量（CSS Variables）等高级功能，是构建用户友好界面的关键工具。

## CSS主要功能
1. 美化页面
    1. 控制文字颜色、字体、大小、对齐方式。
    2. 设置背景颜色、图片、渐变效果。
    3. 调整元素间距（内边距、外边距）、边框样式。



2. 布局设计
    1. 实现多栏布局、响应式设计（适配不同设备屏幕）。
    2. 定位元素（固定、浮动、绝对定位等）。
    3. 使用Flexbox或Grid系统创建复杂排版。



3. 交互增强
    1. 定义鼠标悬停（:hover）、点击等状态的样式。
    2. 配合JavaScript实现动画或动态效果（如过渡、变换）。

## CSS的优势
+ 结构与样式分离：修改外观无需改动HTML代码。
+ 复用性强：一套样式可应用于多个页面或元素。
+ 响应式设计：网页能自动适配不同设备屏幕尺寸与分辨率，我们把这个称为响应式设计。



![](/images/95f67f0f8154959b.jpeg)

# CSS基础语法
关于 CSS 的学习，可以参考官方文档：[**MDN Web Docs**](https://developer.mozilla.org/zh-CN/)

## CSS语法格式
```css
选择器 {
  属性名1 : 属性值1;
  属性名2 : 属性值2;
  属性名3 : 属性值3;
  ......
}
```

## 引入样式方式
### 内联样式
```html
我是一个p标签
```

### 内部样式
```css
&lt;style&gt;
    body {
        /*设置背景颜色*/
        background-color: yellow;
    }

    h1 {
        /*设置字体颜色*/
        color: blue;
        /*设置字体大小*/
        font-size: 30px;
    }
&lt;/style&gt;
```

注意：CSS中的注释写法

### 外部样式
实现步骤：

第一步：编写单独的css文件，例如`index.css`

```css
body {
    /*设置背景颜色*/
    background-color: yellow;
}

h1 {
    /*设置字体颜色*/
    color: blue;
    /*设置字体大小*/
    font-size: 30px;
}
```

第二步：在需要引入css文件的html文档中使用`<link>`引入

```html
&lt;head&gt;
    &lt;meta charset="UTF-8"&gt;
    &lt;title&gt;CSS层叠样式表&lt;/title&gt;
    &lt;!--引入外部的层叠样式表，href指向的是需要加载样式表的.css文件--&gt;
    &lt;link rel="stylesheet" href="css/index.css"&gt;
&lt;/head&gt;
```



将CSS代码单独保存在 **.css文件** 中，再通过HTML的 `<link>` 标签引入（而非直接写在HTML内），是前端开发的最佳实践之一。这样做的主要好处如下：

1. **结构与样式分离（可维护性高）**
+ **修改方便**：只需修改单个`.css`文件即可全局更新所有页面的样式，无需逐个修改HTML文件。  
_例如：更改网站主题色时，只需调整CSS中的颜色变量，所有页面自动同步。_
+ **代码更清晰**：HTML专注内容结构，CSS专注视觉效果，分工明确，便于团队协作。
2. **复用性强（减少冗余代码）**
+ **多页面共享样式**：多个HTML页面可以引用同一个CSS文件，避免重复编写样式代码。  
_例如：网站的所有页面共用_`styles.css`_，保持整体风格一致。_
+ **模块化管理**：可按功能拆分多个CSS文件（如`layout.css`、`theme.css`），按需引入。
3. **提高加载性能**
+ **浏览器缓存优化**：CSS文件会被浏览器缓存，用户访问同一网站的多个页面时无需重复下载，加快加载速度。  
_对比：内联CSS（写在HTML中）每次访问页面都需重新加载。_
+ **减少代码体积**：复用样式减少了HTML文件的体积，尤其对大型项目更明显。

通过`<link>`引入外部CSS文件是**可维护性、性能、复用性**的最佳平衡方案，尤其适合中大型项目。只有极少数特殊情况（如关键首屏样式）才会考虑内联CSS。



![](/images/95f67f0f8154959b.jpeg)

## 样式的优先级


内联样式优先级最高。

内部样式和外部样式优先级相同，优先级取决于谁在最后，在最后出现的优先级最高。

# CSS参考手册
学习以下内容，可以帮助你更方便的看懂CSS参考手册。

## 长度单位
| **单位** | **描述** |
| --- | --- |
| px | 像素 (计算机屏幕上的一个点) |
| em | 相对于当前元素内文本的字体尺寸，1em 等于当前元素所采用的字体尺寸值。   这个尺寸基准来源于元素自身设置的 `font-size`；如果当前元素没有显式设置字体尺寸，则会继承其父元素的字体尺寸。 |
| % | 相对于父元素高度或宽度的百分比 |




对 em 的理解，可以参考下面代码：

```html
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
&lt;style&gt;
  .parent {
    font-size: 20px;
    background-color: rgb(4, 94, 94);
    width: 5em;
  }
  
  .child {
    background-color: rgb(230, 243, 116);
    width: 10em;
  }
  
&lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;


  父节点
  
    子节点
  


&lt;/body&gt;
&lt;/html&gt;
```

## 颜色单位
颜色是通过对 `红(red)、绿(green)、蓝(blue)`色的组合来显示的。

1. RGB 颜色值是这样规定的：rgb(red, green, blue)，每个参数定义颜色的强度，可以是介于 0 与 255 之间的整数，或者是百分比值（从 0% 到 100%）。
2. 十六进制颜色是这样规定的：#RRGGBB，其中的 RR（红色）、GG（绿色）、BB（蓝色）十六进制整数规定了颜色的成分。所有值必须介于00 到 FF（255的十六进制是 FF） 之间。另外十六进制方式是可以简写的，可简写为：#RGB



![](/images/95f67f0f8154959b.jpeg)

## 相对路径与绝对路径
在Web开发中，**路径（Path）** 用于定位外部资源（如图片、CSS文件、JavaScript文件等）。路径分为 **相对路径** 和 **绝对路径**，它们的核心区别在于 **参照点的不同**。以下是详细解释：

### 相对路径（Relative Path）
**以当前文件所在位置为参照**，通过层级关系指向目标文件。  

#### 常见语法
| **符号** | **说明** |
| --- | --- |
| `file.txt` | 目标文件与当前文件**同级**，直接写文件名。 |
| `./file.txt` | `./` 表示当前目录（可省略，效果同上）。 |
| `../file.txt` | `../` 表示**上一级目录**，每多一个`../`就再往上一层。 |
| `images/photo.jpg` | 进入当前目录下的`images`文件夹，找`photo.jpg`。 |


#### 示例场景
假设项目结构如下：

```text
project/
  ├── index.html
  ├── css/
  │    └── style.css
  └── images/
       ├── logo.png
       └── bg/
            └── background.jpg
```

**在 **`index.html`** 中引用资源**

```html
&lt;!-- 引入同级css文件夹中的style.css --&gt;
&lt;link rel="stylesheet" href="css/style.css"&gt;

&lt;!-- 引入images文件夹下的logo.png --&gt;
&lt;img src="images/logo.png"&gt;

&lt;!-- 引入images/bg/下的background.jpg --&gt;
&lt;img src="images/bg/background.jpg"&gt;
```

**在 **`style.css`** 中引用图片**

```css
body {
  /* 从css文件出发，需先返回上级目录（../），再进入images */
  background-image: url("../images/bg/background.jpg");
}
```



### 绝对路径（Absolute Path）
**从根目录（或完整URL）出发**，直接指向目标文件的完整路径。  

#### 两种形式
1. **基于网站根目录的绝对路径**  
    - 以 `/` 开头，表示从网站的根目录（通常是域名对应的文件夹）开始查找。  
    - _示例_：  

```html
&lt;!-- 无论当前文件在哪，都从根目录开始找 --&gt;
&lt;img src="/images/logo.png"&gt;
&lt;link rel="stylesheet" href="/css/style.css"&gt;
```

2. **完整URL的绝对路径**  
    - 直接使用完整的HTTP/HTTPS地址（常用于引用外部资源）。  
    - _示例_：  

```html
&lt;img src="https://example.com/images/logo.png"&gt;
&lt;link rel="stylesheet" href="https://cdn.example.com/style.css"&gt;
```

#### 示例场景
```text
project/（网站根目录）
  ├── index.html
       ├── css/
       │    └── style.css
       └── images/
            └── logo.png
```

```html
&lt;!-- 从根目录开始找 --&gt;
```



![](/images/95f67f0f8154959b.jpeg)

# CSS选择器
CSS选择器主要包括：

1. 基础选择器
2. 关系选择器
3. 属性选择器
4. 伪类选择器
5. 通配符选择器

## 基础选择器
基础选择器包含：

1. 标签选择器
2. class选择器
3. id选择器

**三者的优先级：id 选择器>class 选择器>标签选择器**

### 标签选择器
```html
&lt;!DOCTYPE html>
&lt;html lang="en"&gt;
&lt;head&gt;
    &lt;meta charset="UTF-8"&gt;
    &lt;title&gt;CSS选择器&lt;/title&gt;
    &lt;style&gt;
        p {
            color: blue;
            font-size: 18px;
            background-color: yellow;
        }
    &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
    我是第一个p标签
    我是第二个p标签
    我是第三个p标签
&lt;/body&gt;
&lt;/html&gt;
```

直接以`标签名`作为选择器，以上代码的含义是：页面中所有的`p`标签将全部使用该样式。

### 类选择器
第一步：给需要选中的元素添加class属性。

第二步：选中该元素再添加样式 `.类名 { 属性: 值; }`

```html
&lt;!DOCTYPE html>
&lt;html lang="en"&gt;
&lt;head&gt;
    &lt;meta charset="UTF-8"&gt;
    &lt;title&gt;CSS层叠样式表&lt;/title&gt;
    &lt;style&gt;
        .tag {
            color: blue;
        }
    &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
    &lt;h1 class="tag"&gt;我是标题&lt;/h1&gt;
    我是一个div
&lt;/body&gt;
&lt;/html&gt;
```

可以看到类选择器可以将样式应用在不同的标签上。

### id选择器
第一步：给需要选中的元素添加id属性

第二步：选中该元素添加样式 `#id { 属性: 值; }`

```html
&lt;!DOCTYPE html>
&lt;html lang="en"&gt;
&lt;head&gt;
    &lt;meta charset="UTF-8"&gt;
    &lt;title&gt;CSS选择器&lt;/title&gt;
    &lt;style&gt;
        #title {
            color: blue;
        }
        #block {
            /*文字居中*/
            text-align: center;
            color: red;
        }
    &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
    &lt;h1 id="title"&gt;我是标题&lt;/h1&gt;
    我是一个div
&lt;/body&gt;
&lt;/html&gt;
```

![](/images/95f67f0f8154959b.jpeg)

## 关系选择器
### 交集选择器
CSS交集选择器是由**两个选择器紧密连接组成的（中间没有空格）**，它用于选中**同时满足两个条件**的元素。

```html
&lt;!DOCTYPE html>
&lt;html lang="en"&gt;
&lt;head&gt;
    &lt;meta charset="UTF-8"&gt;
    &lt;meta name="viewport" content="width=device-width, initial-scale=1.0"&gt;
    &lt;title&gt;交集选择器&lt;/title&gt;
    &lt;style&gt;
        /* 交集选择器：选择器之间没有空格 */
        div.vipInfo {
            width: 200px;
            height: 200px;
            background-color: beige;
            color: blue;
            font-weight: bold;
        }
    &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
    用户信息
    会员信息
    会员的描述信息..
&lt;/body&gt;
&lt;/html&gt;
```

### 并集选择器
并集选择器是由**多个选择器通过逗号**`**,**`**连接在一起**的，这些选择器分别是：标签选择器、类选择器或id选择器等。

```html
&lt;!DOCTYPE html>
&lt;html lang="en"&gt;
  &lt;head&gt;
    &lt;meta charset="UTF-8" /&gt;
    &lt;meta name="viewport" content="width=device-width, initial-scale=1.0" /&gt;
    &lt;title&gt;并集选择器&lt;/title&gt;
    &lt;style&gt;
      /* 并集选择器：多个选择器使用逗号隔开 */
      div.userInfo,p,#important {
        color: rgb(3, 125, 93);
        font-size: 20px;
        font-weight: bold;
      }
    &lt;/style&gt;
  &lt;/head&gt;
  &lt;body&gt;
    用户信息
    会员信息
    会员的描述信息..
    &lt;h1 id="important"&gt;重要信息&lt;/h1&gt;
  &lt;/body&gt;
&lt;/html&gt;

```



![](/images/95f67f0f8154959b.jpeg)

### 后代选择器
后代选择器又称为包含选择器，选择所有被`E元素`包含的`F元素`，**中间用**`**空格**`**隔开**。

```html
&lt;!DOCTYPE html>
&lt;html lang="en"&gt;
  &lt;head&gt;
    &lt;meta charset="UTF-8" /&gt;
    &lt;meta name="viewport" content="width=device-width, initial-scale=1.0" /&gt;
    &lt;title&gt;后代选择器&lt;/title&gt;
    &lt;style&gt;
      div span {
        color: red;
      }
    &lt;/style&gt;
  &lt;/head&gt;
  &lt;body&gt;
    
      用户列表
      
        张三
        李四
        王五
      
    
    订单列表
  &lt;/body&gt;
&lt;/html&gt;

```

### 亲子选择器
选择所有作为`E元素`的直接`子元素F`，**对**`**孙子元素**`**不起作用，用**`**大于号**`**表示。**

```html
&lt;!DOCTYPE html>
&lt;html lang="en"&gt;
  &lt;head&gt;
    &lt;meta charset="UTF-8" /&gt;
    &lt;meta name="viewport" content="width=device-width, initial-scale=1.0" /&gt;
    &lt;title&gt;亲子选择器&lt;/title&gt;
    &lt;style&gt;
      div > span {
        color: red;
      }
    &lt;/style&gt;
  &lt;/head&gt;
  &lt;body&gt;
    
      用户列表
      
        张三
        李四
        王五
      
    
    订单列表
  &lt;/body&gt;
&lt;/html&gt;

```

### 样式的继承
请看下面这个效果就有点意思了：

```html
&lt;!DOCTYPE html>
&lt;html lang="en"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;title&gt;css的亲子选择器&lt;/title&gt;
  &lt;style&gt;
    .tag > span{
      color: red;
      font-size: 30px;
      font-weight: bold;
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  
    &lt;span&gt;spanA
      spanA1
    &lt;/span&gt;
    spanB
  
&lt;/body&gt;
&lt;/html&gt;
```

以上代码渲染之后：`spanA1`为什么也有样式？不是亲子选择器吗？不是应该只作用于 `spanA`元素吗？



这个原因是因为**某些样式是支持继承**，以上亲子选择器确实只作用于直接 span 子元素。只不过 `spanA1`将 `spanA`的样式继承过来了。在 CSS 中都有哪些样式是可以继承的呢？



**会继承的样式（常用）**

**文本相关**

+ `color` - 文字颜色
+ `font-family` - 字体
+ `font-size` - 字体大小
+ `font-weight` - 字体粗细
+ `font-style` - 字体样式（斜体等）
+ `line-height` - 行高
+ `text-align` - 文本对齐
+ `text-indent` - 首行缩进
+ `letter-spacing` - 字母间距
+ `word-spacing` - 单词间距
+ `text-transform` - 文本转换（大小写）

**列表相关**

+ `list-style-type` - 列表标记类型
+ `list-style-position` - 列表标记位置

**其他**

+ `visibility` - 可见性
+ `cursor` - 鼠标光标



**不会继承的样式（常用）**

**盒模型相关**

+ `width` / `height` - 宽高
+ `margin` - 外边距
+ `padding` - 内边距
+ `border` - 边框
+ `background` - 背景
+ `display` - 显示方式

**定位相关**

+ `position` - 定位方式
+ `top` / `right` / `bottom` / `left` - 定位位置
+ `float` - 浮动
+ `clear` - 清除浮动

**其他**

+ `overflow` - 溢出处理
+ `z-index` - 层级
+ `opacity` - 透明度





我们可以添加一个不能被继承的样式测试一下，比如 `border`就不支持继承，测试一下：

```html
&lt;!DOCTYPE html>
&lt;html lang="en"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;title&gt;css的亲子选择器&lt;/title&gt;
  &lt;style&gt;
    .tag > span{
      color: red;
      font-size: 30px;
      font-weight: bold;
      border: 1px solid black;
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  
    &lt;span&gt;spanA
      spanA1
    &lt;/span&gt;
    spanB
  
&lt;/body&gt;
&lt;/html&gt;
```



![](/images/95f67f0f8154959b.jpeg)

## 属性选择器
通过html的属性来选择元素：

+ 
+ align是属性名，center是属性值。



写法：元素[属性名="属性值"] 。

### E[attr]
选择具有attr属性的E元素，不用去管attr属性的值是什么。

```html
&lt;!DOCTYPE html>
&lt;html lang="en"&gt;
&lt;head&gt;
    &lt;meta charset="UTF-8"&gt;
    &lt;title&gt;CSS选择器&lt;/title&gt;
    &lt;style&gt;
        [class] {
            color: red;
        }
    &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
    我是一个div标签
    我是一个p标签
&lt;/body&gt;
&lt;/html&gt;
```

### E[attr="val"]
选择具有attr属性且属性值等于val的E元素。

```html
&lt;!DOCTYPE html>
&lt;html lang="en"&gt;
&lt;head&gt;
    &lt;meta charset="UTF-8"&gt;
    &lt;title&gt;CSS选择器&lt;/title&gt;
    &lt;style&gt;
        [class="title"] {
            color: red;
        }
    &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
    我是一个div标签
    我是一个p标签
&lt;/body&gt;
&lt;/html&gt;
```

## 伪类选择器
伪类选择器用于**选择元素的特定状态**（如鼠标悬停、访问过的链接）或**特定位置的元素**（如第一个子元素），语法以单个冒号 `:` 开头。

伪类选择器选择的**已经不是普通的元素，而是元素的状态**。这样就可以给元素的某个状态来设置样式了。例如：鼠标按下时这个元素的状态，鼠标悬停时这个元素的状态。

```html
&lt;!DOCTYPE html>
&lt;html lang="en"&gt;
  &lt;head&gt;
    &lt;meta charset="UTF-8" /&gt;
    &lt;meta name="viewport" content="width=device-width, initial-scale=1.0" /&gt;
    &lt;title&gt;伪类选择器&lt;/title&gt;
    &lt;style&gt;
      .testActive:active {
        font-weight: bold;
        color: red;
      }
      .testHover:hover {
        font-style: italic;
        color: green;
      }
      div > span:first-child {
        font-weight: bold;
        color: aqua;
      }
    &lt;/style&gt;
  &lt;/head&gt;
  &lt;body&gt;
    鼠标按下时字体加粗，颜色变为红色
    鼠标悬停时字体变为斜体字，颜色变为绿色
    
      用户信息
      商品信息
    
  &lt;/body&gt;
&lt;/html&gt;

```



![](/images/95f67f0f8154959b.jpeg)

## 通配符选择器
在 CSS 中，**通配符选择器** 主要用于匹配具有特定模式的元素名称、属性或属性值。以下是常见的通配符及其用法：

### 通用选择器
+ **作用**：匹配页面中 **所有元素**（包括 `<html>`、`<body>` 及其子元素）。  
+ **示例**：

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
```

    - **用途**：常用于全局重置样式。
+ 上面这个样式表示的含义

```css
* {
  /* 清除 body 元素的默认外边距 */
  /* 浏览器通常给 &lt;body&gt; 设置约 8px 的默认 margin，这会导致页面内容不贴边 */
  margin: 0;
  /* 清除 body 元素的默认内边距，确保 body 内部元素从最边缘开始布局 */
  padding: 0;
  /* 改变盒模型计算方式 */
  /* 默认是 content-box：元素的宽度 = 内容宽度 + padding + border */
  /* 改为 border-box：元素的宽度 = 你设置的宽度（包含 padding 和 border）*/
  box-sizing: border-box;
}
```



盒模型计算方式的对比：

```css
/* 默认 content-box */
.div1 {
  box-sizing: content-box;
  width: 100px;
  padding: 10px;
  border: 5px solid;
  /* 实际占用宽度：100 + 20 + 10 = 130px */
}

/* 使用 border-box */
.div2 {
  box-sizing: border-box;
  width: 100px;
  padding: 10px;
  border: 5px solid;
  /* 实际占用宽度：100px （内容区自动缩小为70px）*/
}
```



![](/images/95f67f0f8154959b.jpeg)

### 属性选择器中的通配符
#### `[attr^="value"]`（匹配开头）
+ **作用**：选择属性值以 `"value"` **开头** 的元素。  
+ **示例**：

```css
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
  &lt;style&gt;
    a[href^="https"] {
      color: green;
      font-weight: bold;
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  [百度 (https - 绿色)](https://www.baidu.com)

  [Example (http - 默认颜色)](http://www.example.com)

  [GitHub (https - 绿色)](https://github.com)

  [本地页面 (默认颜色)](/local-page.html)
&lt;/body&gt;
&lt;/html&gt;
```

#### `[attr$="value"]`（匹配结尾）
+ **作用**：选择属性值以 `"value"` **结尾** 的元素。  
+ **示例**：

```css
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
  &lt;style&gt;
    a[href$=".pdf"] {
      color: red;
      font-weight: bold;
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  [PDF文档 (红色)](document.pdf)

  [在线PDF (红色)](https://example.com/file.pdf)

  [图片文件 (默认颜色)](image.jpg)

  [Word文档 (默认颜色)](report.doc)
&lt;/body&gt;
&lt;/html&gt;
```

#### `[attr*="value"]`（匹配包含）
+ **作用**：选择属性值 **包含** `"value"` 的元素。  
+ **示例**：

```css
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
  &lt;style&gt;
    div[class*="box"] {
      border: 2px solid blue;
      padding: 10px;
      margin: 5px;
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  class="box" (有边框)
  class="content-box" (有边框)
  class="box-container" (有边框)
  class="container" (无边框)
  class="sidebar" (无边框)
&lt;/body&gt;
&lt;/html&gt;
```

#### `[attr~="value"]`（匹配完整单词）
+ **作用**：选择属性值**包含** **独立单词** `"value"` 的元素（以空格分隔）。  
+ **示例**：

```css
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
  &lt;style&gt;
    /* 匹配 class="highlight" 或 class="text highlight" */
    p[class~="highlight"] {
      background: yellow;
      padding: 5px;
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  class="highlight" (黄色背景)
  class="text highlight" (黄色背景)
  class="highlight important" (黄色背景)
  class="text-highlight" (无背景)
  class="highlighted" (无背景)
  class="normal" (无背景)
&lt;/body&gt;
&lt;/html&gt;
```

#### `[attr|="value"]`（匹配前缀或独立值）
+ **作用**：选择属性值**等于** `"value"` 或 **以 **`"value-"`** 开头** 的元素。  
+ **示例**：

```css
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
  &lt;style&gt;
    /* 匹配 lang="en" 或 lang="en-US" */
    div[lang|="en"] {
      font-family: Arial;
      background: lightblue;
      padding: 10px;
      margin: 5px;
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  lang="en" (匹配)
  lang="en-US" (匹配)
  lang="en-GB" (匹配)
  lang="en_UK" (无效果)
  lang="english" (无效果)
  lang="fr" (无效果)
  lang="es-MX" (无效果)
&lt;/body&gt;
&lt;/html&gt;
```

### 伪类选择器中的通配符
#### `:nth-child(n)` / `:nth-of-type(n)`
+ **作用**：从兄弟元素中匹配元素。`nth`中 `n`代表：任意整数（数学中的未知数），`th`代表：英语中的序数词后缀（如 4th、5th、6th）。
+ `nth-child(n)` 是在**同一父元素下的所有兄弟元素中**，按**所有类型元素混在一起排序**，然后根据 `n` 的规则匹配第几个。不看元素类型（`div`、`p`、`span` 一起数），只计数**位置。**  
+ **示例**：

```css
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
  &lt;style&gt;
    /* 匹配所有奇数位置的 li */
    li:nth-child(odd) {
      background: #f0f0f0;
      padding: 5px;
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;ul&gt;
    &lt;li&gt;第1项 - 奇数 (灰色背景)&lt;/li&gt;
    &lt;li&gt;第2项 - 偶数 (无背景)&lt;/li&gt;
    &lt;li&gt;第3项 - 奇数 (灰色背景)&lt;/li&gt;
    &lt;li&gt;第4项 - 偶数 (无背景)&lt;/li&gt;
    &lt;li&gt;第5项 - 奇数 (灰色背景)&lt;/li&gt;
    &lt;li&gt;第6项 - 偶数 (无背景)&lt;/li&gt;
  &lt;/ul&gt;
&lt;/body&gt;
&lt;/html&gt;
```

```css
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
  &lt;style&gt;
    table {
      width: 100%;
      /* 合并表格边框 */
      border-collapse: collapse;
    }
    td {
      padding: 8px;
      border: 1px solid #ddd;
    }
    /* 所有偶数tr行有背景色 */
    tr:nth-child(even) {
      background: #f0f0f0;
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;table&gt;
    &lt;tr&gt;&lt;td&gt;第1行 - 奇数 (无背景)&lt;/td&gt;&lt;/tr&gt;
    &lt;tr&gt;&lt;td&gt;第2行 - 偶数 (灰色背景)&lt;/td&gt;&lt;/tr&gt;
    &lt;tr&gt;&lt;td&gt;第3行 - 奇数 (无背景)&lt;/td&gt;&lt;/tr&gt;
    &lt;tr&gt;&lt;td&gt;第4行 - 偶数 (灰色背景)&lt;/td&gt;&lt;/tr&gt;
    &lt;tr&gt;&lt;td&gt;第5行 - 奇数 (无背景)&lt;/td&gt;&lt;/tr&gt;
    &lt;tr&gt;&lt;td&gt;第6行 - 偶数 (灰色背景)&lt;/td&gt;&lt;/tr&gt;
  &lt;/table&gt;
&lt;/body&gt;
&lt;/html&gt;
```

```css
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
  &lt;style&gt;
    /* 给第2个li设置背景色 */
    li:nth-child(2) {
      background: #f0f0f0;
      padding: 5px;
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;ul&gt;
    &lt;li&gt;第1项 - 无背景&lt;/li&gt;
    &lt;li&gt;第2项 - 灰色背景（被选中）&lt;/li&gt;
    &lt;li&gt;第3项 - 无背景&lt;/li&gt;
    &lt;li&gt;第4项 - 无背景&lt;/li&gt;
    &lt;li&gt;第5项 - 无背景&lt;/li&gt;
  &lt;/ul&gt;
&lt;/body&gt;
&lt;/html&gt;
```

**:nth-child(n) 选择父元素下第n个子元素（无视元素类型），而 ****:nth-of-type(n) ****选择父元素下同类型元素的第n个（仅匹配指定类型的元素）。**

#### `:not(selector)`（反选）
+ **作用**：排除匹配 `selector` 的元素。  
+ **示例**：

```css
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
  &lt;style&gt;
    #tag div {
      padding: 10px;
      margin: 5px;
      border: 1px solid #ccc;
    }
    /* 匹配所有不包含 class="hidden" 的 div */
    #tag div:not(.hidden) {
      background: lightgreen;
      font-weight: bold;
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;

  
    class="visible" (绿色背景)
    class="hidden" (无背景)
    class="content" (绿色背景)
    没有class的div (绿色背景)
    class="hidden important" (无背景)
  
  
&lt;/body&gt;
&lt;/html&gt;
```



![](/images/95f67f0f8154959b.jpeg)

## 选择器优先级
### 单个选择器优先级比较
优先级规则：`**!important > id选择器 > class选择器 > 标签选择器 > 通配符选择器**`

在CSS中，通过对某一样式声明`!important` ，可以更改默认的CSS样式优先级规则，使该条样式属性声明具有最高优先级。

```css
.box {
  color:red !important;
}
```

### 复合选择器优先级比较
复合选择器优先级：由  **三个级别和各级别的出现次数  **决定的，三个级别对应的是：id选择器、class选择器、标签选择器。

+ 先比较复合选择器中`id选择器`出现的次数，谁出现的次数多，则优先级更高，反之则优先级低；
+ 如果复合选择器中的`id选择器`出现的次数相同，则比较`class选择器`出现的次数，谁出现的次数多，则优先级更高，反之则优先级低；
+ 如果复合选择器中的`class选择器`出现的次数相同，则比较`标签选择器`出现的次数，谁出现的次数多，则优先级更高，反之则优先级低。

```html
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
&lt;style&gt;
  div.container { color: blue; }
  .container.box { color: green; }
  #main p.highlight { color: red; }
  .highlight { color: orange; }
  p { color: purple; }
&lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  
    这段文字显示为红色
  
&lt;/body&gt;
&lt;/html&gt;
```

**记住口诀： ID > Class > 标签**，同级比较数量，就像打牌比大小！



### 优先级相同
优先级相同时，则采用就近原则，选择最后出现的样式。

```html
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
&lt;style&gt;
  /* 两个选择器优先级相同：(0,2,0) */
  .text.special {
    color: blue;
  }
  
  .special.text {
    color: red;  /* 这个生效，因为它在后面 */
  }
&lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  这段文字显示为红色
&lt;/body&gt;
&lt;/html&gt;
```



![](/images/95f67f0f8154959b.jpeg)

# CSS常用属性
## 边框样式
```html
&lt;!DOCTYPE html>
&lt;html lang="en"&gt;
  &lt;head&gt;
    &lt;meta charset="UTF-8" /&gt;
    &lt;meta name="viewport" content="width=device-width, initial-scale=1.0" /&gt;
    &lt;title&gt;边框样式&lt;/title&gt;
    &lt;style&gt;
      div {
        width: 300px;
        height: 300px;

        /* 边框样式 */
        border-color: black;
        border-style: solid;
        border-width: 1px;
        border-radius: 20%; /* 设置元素四个角的圆角半径为宽度的20% */

        /* 或者使用复合样式 */
        /* border: 1px solid black; */

        /* 背景色 */
        background-color: aquamarine;

        /* 文本居中 */
        text-align: center;
        /* 文本垂直居中 */
        line-height: 300px;
      }
    &lt;/style&gt;
  &lt;/head&gt;
  &lt;body&gt;
    边框样式
  &lt;/body&gt;
&lt;/html&gt;

```

**效果如下：**

![](/images/7910ae025e9a6dbb.png)

## 背景属性
CSS 允许应用纯色作为背景，也允许使用背景图像创建相当复杂的效果。

| **属性名** | **说明** |
| --- | --- |
| background-color | 设置元素的背景颜色 |
| background-image | 背景图片 |
| background-repeat | 背景重复 |


### background-color
使用 background-color 属性为元素设置背景色，其默认值是 transparent 也就是“透明”的意思，可使用`颜色名称、RGB、十六进制数`来指定颜色。

```html
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
  &lt;style&gt;
    .box {
        background-color: red;
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  这个div有红色背景
&lt;/body&gt;
&lt;/html&gt;
```

### background-image
使用 background-color 属性为元素设置背景图片，其默认值是 none，表示背景上没有放置任何图像。

如果需要设置一个背景图像，需要为这个属性设置URL或设置一个图片路径。

```html
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
  &lt;style&gt;
    .box {
        background-image: url("img/dogx.jpg");
        width: 600px;
        height: 600px;
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  
&lt;/body&gt;
&lt;/html&gt;
```

### background-repeat
使用 background-repeat 属性设置背景图片是否重复：

+ repeat 重复（默认值）
+ repeat-x 图片在横向上平铺
+ repeat-y 图片在纵向上平铺
+ no-repeat 不重复平铺

```html
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
  &lt;style&gt;
    .box {
        background-image: url("img/dogx.jpg");
        width: 600px;
        height: 600px;
        background-color: antiquewhite;
        background-repeat: no-repeat;
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  
&lt;/body&gt;
&lt;/html&gt;
```

### background-position
使用background-position 属性改变图像在背景中的位置

可以使用长度值，如 100px，也可以使用百分数值。

可以使用一些关键字：top、bottom、left、right 和 center，不能超过两个关键字，一个对应水平方向，另一个对应垂直方向。

```html
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
  &lt;style&gt;
    .box {
        background-image: url("img/dogx.jpg");
        width: 600px;
        height: 600px;
        background-color: antiquewhite;
        background-repeat: no-repeat;
        /* 左200px 上100px */
        background-position: 200px 100px;
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  
&lt;/body&gt;
&lt;/html&gt;
```

### background-attachment
设置背景图像是否跟随滚动条的滚动而滚动。

+ scroll 滚动（默认是这个值。）
+ fixed 不滚动

```html
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
  &lt;style&gt;
    body {
      height: 2000px;
      background-image: url("img/dogx.jpg");
      background-attachment: fixed;
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;/body&gt;
&lt;/html&gt;
```



![](/images/95f67f0f8154959b.jpeg)

## 文本属性
CSS 文本属性可定义文本的外观。通过文本属性，可以改变文本的颜色，字符间距，对齐文本，装饰文本，对文本进行缩进等等。

### color文本的颜色
可使用颜色名称、RGB、十六进制数来指定颜色。

### opacity
opacity 用来设置透明度，默认值为1，1为不透明，0为完全透明。

`p{ opacity: 0;}` 隐藏一个元素 ，**完全不显示，但是会占空间**，只是看不到。

`**opacity**`**样式应用在某个元素上之后，例如应用在 div 元素上，则作用于 div 以及 div 中所有的子元素。**

### font字体设置
| **属性名** | **作用** | **参数说明** |
| --- | --- | --- |
| font-family | 字体名称 | 例如：Arial，"微软雅黑"，"宋体" |
| font-size | 字体大小 | 例如：18px，2em |
| font-style | 字体风格 | normal(缺省)，italic, oblique |
| font-weight | 字体粗细 | normal(缺省)，bold或数值 |


```html
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
  &lt;style&gt;
    .title {
        /* 设置字体名字 */
        font-family: "宋体", "微软雅黑", Arial;
        /* 设置字体大小 */
        font-size: 2em;
        /* 设置字体粗细 */
        font-weight: 900;
        /* 设置字体风格 */
        font-style: italic;
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  这是一个带有样式的标题
&lt;/body&gt;
&lt;/html&gt;
```

### text-align
文本对齐属性 text-align 规定元素中的文本的水平对齐方式，只能设置块级元素内文本的水平对齐方式。

| **属性值** | **描述说明** |
| --- | --- |
| left | 把文本排列到左边。默认值：由浏览器决定。 |
| right | 把文本排列到右边。 |
| center | 把文本排列到中间。 |
| justify | 两端对齐 |


```css
&lt;!DOCTYPE html>
&lt;html&gt;
  &lt;head&gt;
    &lt;style&gt;
      p {
        width: 300px;
        border: 1px solid #000;
        margin: 10px;
        padding: 10px;
      }
      .left {
        text-align: left;
      }
      .center {
        text-align: center;
      }
      .right {
        text-align: right;
      }
      .justify {
        text-align: justify;
      }
    &lt;/style&gt;
  &lt;/head&gt;
  &lt;body&gt;
    这段文本左对齐
    这段文本居中对齐
    这段文本右对齐
    
      这是一个中英文混合的测试段落 This is a mixed Chinese-English test
      paragraph 两端对齐会让每行的左右边缘都整齐贴合容器边界 You can see that
      the right edge becomes perfectly straight 英文单词之间的空格会被拉伸或压缩
      中文汉字之间通常不会拉伸 但标点符号和英文单词的空隙会调整
      看看这一行右侧是否比左对齐更整齐 Compare this with normal left alignment
      and you will notice the difference clearly
    
  &lt;/body&gt;
&lt;/html&gt;

```



### text-decoration字体装饰
| **属性值** | **描述说明** |
| --- | --- |
| none | 默认，定义标准的文本。 |
| underline | 定义文本下的一条线。 |
| overline | 定义文本上的一条线。 |
| line-through | 定义穿过文本下的一条线。 |
| **double** | **双线** |
| **dashed** | **虚线** |
| **solid** | **单实线** |




```html
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
  &lt;style&gt;
    p {
      font-size: 20px;
      margin: 10px;
    }
    .none { text-decoration: none; }
    .underline { text-decoration: underline; }
    .overline { text-decoration: overline; }
    .line-through { text-decoration: line-through; }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  这段文本没有装饰
  这段文本有下划线
  这段文本有上划线
  这段文本有删除线
&lt;/body&gt;
&lt;/html&gt;
```

### letter-spacing
设置字与字之间的间距

```html
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
  &lt;style&gt;
    .title {
        letter-spacing: 10px;
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  Hello World
&lt;/body&gt;
&lt;/html&gt;
```

### line-height行高
line-height 属性设置行间的距离（行高），属性值可以为数值也可以为百分比。

line-height妙用：当 line-height 的值等于容器高度时，文本会自然垂直居中。

```html
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
  &lt;style&gt;
    .title {
        line-height: 80px;
        text-align: center;
        height: 80px;
        background-color: lightblue;
        border: 1px solid #333;
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  这段文字垂直居中
&lt;/body&gt;
&lt;/html&gt;
```

### overflow 属性
| **属性值** | **描述** |
| --- | --- |
| visible | 默认值。内容不会被修剪，会呈现在元素框之外。 |
| hidden | 内容会被修剪，并且其余内容是不可见的。 |
| scroll | 内容被修剪，但是浏览器会显示滚动条以便查看其余的内容。 |
| auto | 如果内容被修剪，则浏览器会显示滚动条以便查看其余的内容。 |


overflow 属性规定当内容溢出元素框时发生的事情。

```html
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
  &lt;style&gt;
    #tag > div {
      width: 200px;
      height: 100px;
      border: 2px solid #333;
      margin: 10px;
      padding: 5px;
    }
    .visible { overflow: visible; }
    .hidden { overflow: hidden; }
    .scroll { overflow: scroll; }
    .auto { overflow: auto; }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  
    这个div使用overflow: visible，内容超出部分会显示在框外。这里有很多文字会超出容器。这个div使用overflow: visible，内容超出部分会显示在框外。这里有很多文字会超出容器。
    这个div使用overflow: hidden，超出内容会被隐藏。这里有很多文字会超出容器。这个div使用overflow: hidden，超出内容会被隐藏。这里有很多文字会超出容器。
    这个div使用overflow: scroll，始终显示滚动条。这里有很多文字会超出容器。这个div使用overflow: scroll，始终显示滚动条。这里有很多文字会超出容器。
    这个div使用overflow: auto，只在需要时显示滚动条。这里有很多文字会超出容器。这个div使用overflow: auto，只在需要时显示滚动条。这里有很多文字会超出容器。
  
&lt;/body&gt;
&lt;/html&gt;
```

### 文本溢出显示省略号
让溢出的文字以省略号显示。

```html
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
  &lt;style&gt;
    .title {
        width: 5em; /* 设置容器宽度为5个字符宽度 */
        height: 1.4em; /* 设置容器高度为1.4行高 */
        white-space: nowrap; /* 禁止文本换行 */
        overflow: hidden; /* 隐藏超出容器的内容 */
        text-overflow: ellipsis; /* 超出部分显示省略号... */
        border: 1px solid #ccc; /* 添加边框便于观察 */
        padding: 5px; /* 内边距 */
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  这是一段很长的文本内容会被截断显示省略号
&lt;/body&gt;
&lt;/html&gt;
```

## 外边距与内边距
`**margin**`** 设置元素**外部**（边框外）与其他元素之间的间距**，用于控制元素之间的相对位置。

`**padding**`** 设置元素**内部**（内容区与边框之间）的内间距**，用于控制内容距离边框的远近。

```html
&lt;!DOCTYPE html>
&lt;html lang="en"&gt;
  &lt;head&gt;
    &lt;meta charset="UTF-8" /&gt;
    &lt;meta name="viewport" content="width=device-width, initial-scale=1.0" /&gt;
    &lt;title&gt;外边距与内边距&lt;/title&gt;
    &lt;style&gt;
      .outer {
        width: 300px;
        height: 300px;
        background-color: black;
        border: 1px solid red; /* 测试时，父容器必须设置边框才有效果 */
      }
      .inner {
        width: 100px;
        height: 100px;
        background-color: aquamarine;
        margin: 30px; /* 外边距 上 右 下 左 都是30px */
        padding: 30px; /* 内边距 上 右 下 左 都是30px */
      }
    &lt;/style&gt;
  &lt;/head&gt;
  &lt;body&gt;
    
      test
    
  &lt;/body&gt;
&lt;/html&gt;
```

+ `margin/padding`后面只有一个值时：上右下左都一样。
+ `margin/padding`后面有两个值时：上下同一个值，左右同一个值。
+ `margin/padding`后面有四个值时：指定上右下左的值。



**如果你只需要设置某一个方向，可以使用以下属性：**

+ `margin-top`
+ `margin-right`
+ `margin-bottom`
+ `margin-left`
+ `padding-top`
+ `padding-right`
+ `padding-bottom`
+ `padding-left`



![](/images/95f67f0f8154959b.jpeg)

## 复合样式
```html
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
  &lt;style&gt;
    /* 复合样式示例：同时设置多个边框属性 */
    .box {
      width: 200px;
      height: 100px;
      /* 复合边框样式：宽度 样式 颜色 */
      border: 2px solid red;
      /* 复合字体样式：样式 粗细 大小/行高 字体族 */
      font: italic bold 16px/1.5 Arial, sans-serif;
      /* 复合外边距：上 右 下 左 */
      margin: 10px 20px 10px 20px;
      /* 复合内边距 */
      padding: 15px 25px;
      text-align: center; /* 设置行内文字在元素内水平居中【注意：是作用于文字的】 */
      
      display: flex; /* 将元素设为弹性容器（叫做flex布局），使其子元素默认沿主轴（水平方向）排列 */
      justify-content: center; /* 在主轴（水平方向）上让子元素居中【该属性需要在display:flex;前提下才能生效，也就是它专门为flex布局准备的，作用于flex容器内的flex子项（子div、子块级元素）】 */
      align-items: center; /* 在交叉轴（垂直方向）上让子元素居中 */
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  这是一个使用复合样式的盒子
&lt;/body&gt;
&lt;/html&gt;
```

## 列表属性
list-style-type，列表样式，类型属性值可以为：

+ disc (缺省值，黑圆点)
+ circle (空心圆点) square (小黑方块)
+ decimal (数字排序)
+ lower-roman upper-roman 罗马数字
+ lower-alpha upper-alpha 英文字母
+ none (无列表项标记，针对无序列表)

```html
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
  &lt;style&gt;
    ul.disc { list-style-type: disc; }
    ul.circle { list-style-type: circle; }
    ul.square { list-style-type: square; }
    ul.none { list-style-type: none; }
    ol.decimal { list-style-type: decimal; }
    ol.lower-roman { list-style-type: lower-roman; }
    ol.upper-roman { list-style-type: upper-roman; }
    ol.lower-alpha { list-style-type: lower-alpha; }
    ol.upper-alpha { list-style-type: upper-alpha; }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h3&gt;无序列表样式：&lt;/h3&gt;
  &lt;ul class="disc"&gt;&lt;li&gt;默认黑圆点&lt;/li&gt;&lt;li&gt;项目二&lt;/li&gt;&lt;/ul&gt;
  &lt;ul class="circle"&gt;&lt;li&gt;空心圆点&lt;/li&gt;&lt;li&gt;项目二&lt;/li&gt;&lt;/ul&gt;
  &lt;ul class="square"&gt;&lt;li&gt;小黑方块&lt;/li&gt;&lt;li&gt;项目二&lt;/li&gt;&lt;/ul&gt;
  &lt;ul class="none"&gt;&lt;li&gt;无标记&lt;/li&gt;&lt;li&gt;项目二&lt;/li&gt;&lt;/ul&gt;

  &lt;h3&gt;有序列表样式：&lt;/h3&gt;
  &lt;ol class="decimal"&gt;&lt;li&gt;数字排序&lt;/li&gt;&lt;li&gt;项目二&lt;/li&gt;&lt;/ol&gt;
  &lt;ol class="lower-roman"&gt;&lt;li&gt;小写罗马数字&lt;/li&gt;&lt;li&gt;项目二&lt;/li&gt;&lt;/ol&gt;
  &lt;ol class="upper-roman"&gt;&lt;li&gt;大写罗马数字&lt;/li&gt;&lt;li&gt;项目二&lt;/li&gt;&lt;/ol&gt;
  &lt;ol class="lower-alpha"&gt;&lt;li&gt;小写字母&lt;/li&gt;&lt;li&gt;项目二&lt;/li&gt;&lt;/ol&gt;
  &lt;ol class="upper-alpha"&gt;&lt;li&gt;大写字母&lt;/li&gt;&lt;li&gt;项目二&lt;/li&gt;&lt;/ol&gt;
&lt;/body&gt;
&lt;/html&gt;
```



![](/images/95f67f0f8154959b.jpeg)

# 元素的分类
元素主要分为：块级元素、内联元素和内联块级元素。

## 块级元素
常见的块级元素有：body，div，p，h1~h6，ul，ol，li，pre等。



块级元素具有以下特点：

1. 总是在新行上开始，占据一整行；
2. 高度属性（height）和宽度属性（width）可以设置，并且可设置四个方向的`padding`和`margin`值；
3. 宽始终是与父元素宽度一样，与内容无关；
4. 它可以容纳**内联元素**和**其它块级元素**。



通过`display:block`可以将元素显示设置为块级元素。如下的代码就是将`内联元素a`转成`块级元素`，从而使a元素具有块元素的特点：

```html
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
  &lt;style&gt;
    a { 
      display: block; /* 把一个内联元素变成块级元素 */
      margin: 5px;
      padding: 10px;
      background: lightblue;
      text-decoration: none;
      border: 1px solid #333;
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  [链接1 - 现在是块级元素](#)
  [链接2 - 独占一行](#)
  [链接3 - 可以设置宽高边距](#)
&lt;/body&gt;
&lt;/html&gt;
```



![](/images/95f67f0f8154959b.jpeg)

## 内联元素
常见的行内元素有：**a，span** 等。



内联元素的特点：

1. 可以和别的内联元素和内联块级元素共享一行；
2. **不能设置 width/height；上下 margin 无效，上下 padding 不影响布局（只影响背景色），左右 padding 和左右 margin 均有效。**
3. 内联元素的宽度只与内容有关；
4. 内联元素只能容纳文本或者其他内联元素。



通过`display:inline`可以将元素显示设置为内联元素，如下的代码就是将块级元素div转成内联元素，从而使div元素具有内联元素的特点：

```html
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
  &lt;style&gt;
    div { 
      display: inline;
      background: lightblue;
      margin: 5px;
      padding: 10px;
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  div1 - 现在是行内元素
  div2 - 不换行显示
  div3 - 宽度高度设置无效
  普通文本
&lt;/body&gt;
&lt;/html&gt;
```

## 内联块级元素
内联块级元素既有块级元素的特点，又有内联元素的特点。可以与其他内联元素位于同一行，宽度由内容的长度控制，也可以设置宽（width）和高（height），并且还可以设置四个方向的padding和margin值。



常见的内联块级元素有`img`和`input`。



通过`display:inline-block`可以将元素设置为内联块级元素，如下的代码就是将块级元素div转成内联块级元素，从而使div元素具有内联块级元素的特点：

```html
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
  &lt;style&gt;
    div { 
      display: inline-block;
      background: lightblue;
      margin: 5px;
      padding: 10px;
      width: 100px;
      height: 50px;
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  div1
  div2
  div3
  普通文本
&lt;/body&gt;
&lt;/html&gt;
```



![](/images/95f67f0f8154959b.jpeg)

## 关于隐藏和显示
在CSS中，`visibility`和`display`样式都可以设置元素的隐藏和显示：



1. visibility样式的属性值包括：`visible（显示）`或`hidden（隐藏）`
2. display样式的属性值包括：`none（隐藏）`、`block（块元素）`、`inline（行内元素）`、`inline-block（行内块元素）`



它俩的区别是：`visibility`隐藏时，物理空间不会消失。`display`隐藏时，物理空间会消失。

```html
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
  &lt;style&gt;
    .box {
      width: 150px;
      height: 100px;
      background: lightblue;
      margin: 10px;
      border: 2px solid red;
    }
    .hidden-visibility {
      visibility: hidden;
    }
    .hidden-display {
      display: none;
    }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  正常盒子1
  visibility: hidden (隐藏但占位)
  正常盒子2 - 上面有隐藏元素但位置保留
  display: none (完全隐藏)
  正常盒子3 - 上面隐藏元素不占位
&lt;/body&gt;
&lt;/html&gt;
```



![](/images/95f67f0f8154959b.jpeg)

#  CSS布局
## 文档流
文档流（Normal Flow）是浏览器默认的页面元素排列方式：

+ 块级元素从上到下垂直排列
+ 内联元素从左到右水平排列
+ 每个元素按照在HTML中的出现顺序依次排列

## 脱离文档流
什么叫做脱离文档流？就是它没有按照正常排队，没有在应该在的位置，就是脱离文档流。

第一种情况： float（浮动）

+ 元素脱离文档流，向左或向右浮动（相对于最近的块级父容器来说的，**浮动到左侧或右侧**。）
+ **其他块级元素会忽略它的存在**，但文本不会（文本内容会环绕在浮动元素周围）

第二种情况： position: absolute / fixed（绝对/固定定位）

+ 完全脱离文档流
+ 不占据原来的空间位置
+ 其他元素会完全填充它原来的位置

第三种情况： position: relative（相对定位）的特殊性

+ **不会脱离文档流**
+ 元素仍然占据原来的空间位置
+ 只是视觉上发生偏移



`**display: none**`** 不会"脱离文档流"，而是直接从渲染树中移除。脱离文档流：元素还在页面上，只是不占原来的位置。**

****

![](/images/95f67f0f8154959b.jpeg)

## 脱离文档流之 float 布局
### float 布局初体验
下面代码体验一下用 float 和不用 float 的区别：

`**float: left;**`** 是相对于最近的块级父容器的内容区向左侧进行浮动。**

`**float: right;**`** 是相对于最近的块级父容器的内容区向右侧进行浮动。**

```html
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
&lt;style&gt;
  .layout {
    width: 500px;
    border: 1px solid #ddd;
  }
  .sidebar {
    width: 120px;
    float: left;
    background: #f5f5f5;
    padding: 15px;
    height: 200px;
  }
  .main-content {
    margin-left: 150px; /* 120px + 30px间距 */
    padding: 15px;
    background: white;
    height: 200px;
  }
&lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  
    
      &lt;h3&gt;侧边栏&lt;/h3&gt;
      导航菜单
      分类列表
    
    
      &lt;h2&gt;主要内容区域&lt;/h2&gt;
      这是页面的主要内容，侧边栏通过float实现左浮动，形成两栏布局。
      在响应式布局流行之前，这种float布局是网页设计的标准做法。
    
  
&lt;/body&gt;
&lt;/html&gt;
```

### float 布局的高度塌陷问题
什么是高度塌陷？

高度塌陷是指：当父元素包含浮动子元素时，父元素的高度会变成0，就像"塌陷"了一样。



【示例】

```html
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
&lt;style&gt;
  .parent {
    border: 3px solid red;
    padding: 10px;
  }
  .child {
    float: left;
    width: 100px;
    height: 100px;
    background: lightblue;
  }
&lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  
    浮动子元素
  
&lt;/body&gt;
&lt;/html&gt;
```

### 如何解决高度塌陷问题
编写两个例子大家对比一下就知道了，通常可以通过在父元素上添加 `overflow:hidden`样式来解决高度塌陷的问题。我们称这个样式叫做**清除浮动**。

下面我们来看两个例子，一个是存在高度塌陷的，一个是解决高度塌陷问题的。



存在高度塌陷问题：

```html
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
&lt;style&gt;
  .parent {
    border: 3px solid red;
    margin: 20px;
  }
  .child {
    float: left;
    width: 100px;
    height: 100px;
    background: lightblue;
    margin: 10px;
  }
&lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  
    浮动元素1
    浮动元素2
  
  下面的内容会上移
&lt;/body&gt;
&lt;/html&gt;
```

解决高度塌陷问题：

```html
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
&lt;style&gt;
  .parent {
    border: 3px solid red;
    margin: 20px;
    overflow: hidden; /* 解决方法 */
  }
  .child {
    float: left;
    width: 100px;
    height: 100px;
    background: lightblue;
    margin: 10px;
  }
&lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  
    浮动元素1
    浮动元素2
  
  下面的内容正常显示
&lt;/body&gt;
&lt;/html&gt;
```

### float 是半脱离文档流
`float`浮动不是完全脱离文档流，属于半脱离状态。原则如下：

**浮动元素受它之前（文档流中位置靠前）的块级元素影响，但不影响它之后（文档流中位置靠后）的块级元素的位置（但文字会环绕）。**



如下代码：**无文字环绕**

```html
&lt;!DOCTYPE html>
&lt;html lang="en"&gt;
  &lt;head&gt;
    &lt;meta charset="UTF-8" /&gt;
    &lt;meta name="viewport" content="width=device-width, initial-scale=1.0" /&gt;
    &lt;title&gt;float布局&lt;/title&gt;
    &lt;style&gt;
      #div1 {
        width: 300px;
        height: 300px;
        background-color: #0edc15;
        border: 3px solid red;
      }

      #div2 {
        width: 100px;
        height: 100px;
        background-color: coral;
        border: 1px solid red;
      }

      #div3 {
        width: 100px;
        height: 100px;
        background-color: blueviolet;
        border: 3px solid black;
        float: right; /* 右浮动 */
      }

      #div4 {
        width: 100px;
        height: 100px;
        background-color: rgb(207, 252, 6);
        border: 3px solid black;
      }
    &lt;/style&gt;
  &lt;/head&gt;
  &lt;body&gt;
    
      div1
      div2
      div3(float)
      div4
    
  &lt;/body&gt;
&lt;/html&gt;

```

**最终效果：**

![](/images/f991c058af882b8a.png)



如下代码：**有文字环绕**

```html
&lt;!DOCTYPE html>
&lt;html lang="en"&gt;
  &lt;head&gt;
    &lt;meta charset="UTF-8" /&gt;
    &lt;meta name="viewport" content="width=device-width, initial-scale=1.0" /&gt;
    &lt;title&gt;Document&lt;/title&gt;
    &lt;style&gt;
      #div1 {
        width: 300px;
        height: 300px;
        background-color: #0edc15;
        border: 3px solid red;
      }

      #div2 {
        width: 100px;
        height: 100px;
        background-color: coral;
        border: 1px solid red;
      }

      #div3 {
        width: 100px;
        height: 100px;
        background-color: blueviolet;
        border: 3px solid black;
        float: right; /* 右浮动 */
      }

      #div4 {
        width: 100px;
        height: 100px;
        background-color: rgb(207, 252, 6);
        border: 3px solid black;
      }
    &lt;/style&gt;
  &lt;/head&gt;
  &lt;body&gt;
    
      div1
      div2
      div3(float)
      文字文字文字文字文字文字文字文字文字文字文字文字文字文字文字文字文字文字文字文字
      文字文字文字文字文字文字文字文字文字文字文字文字文字文字文字文字文字文字
      div4
    
  &lt;/body&gt;
&lt;/html&gt;

```

**效果如下：**

![](/images/e2e10962fe8fe92c.png)



![](/images/95f67f0f8154959b.jpeg)

## 脱离文档流之 position 布局
### position 属性值
position 属性有五个主要值：

#### static（默认值）
+ 元素按照正常的文档流排列
+ 使用 static 时，top, right, bottom, left 和 z-index 属性无效
+ 这是所有元素的默认定位方式

```css
.box {
  position: static;
}
```

#### relative（相对定位）
+ 元素先放置在未添加定位时的位置
+ 然后可以通过 top, right, bottom, left 调整位置
+ 不影响其他元素的位置（其他元素仍认为该元素在原来的位置）

```css
.box {
  position: relative;
  top: 20px;
  left: 30px;
}
```

#### absolute（绝对定位）
+ 元素脱离正常文档流
+ 相对于最近的已定位祖先元素（position 不是 static）定位
+ 如果没有已定位的祖先元素，则相对于视口。_**什么是视口：浏览器窗口中实际显示网页内容的区域（不包括地址栏、书签栏等浏览器自身界面），视口会随着窗口大小的变化而变化。**_
+ 会创建新的层叠上下文

```css
.container {
  /* 一般使用relative来设置参照物，把这个元素当做一个祖先元素。让 position: absolute的元素有一个参照物。 */
  position: relative;
}

.box {
  position: absolute;
  top: 0;
  right: 0;
}
```

#### fixed（固定定位）
+ 元素脱离正常文档流
+ 相对于视口定位
+ 不随页面滚动而移动
+ 会创建新的层叠上下文

```css
.header {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
}
```

### 定位属性的使用技巧
+ 相对定位常用于微调元素位置或作为绝对定位元素的容器
+ 绝对定位常用于创建弹出层、工具提示等
+ 固定定位适合导航栏、侧边栏等需要常驻的元素

### 案例代码
```html

  Static
  Relative
  Absolute
  Fixed

&lt;style&gt;
  .container {
    position: relative;
    height: 300px;
    border: 1px solid #ccc;
  }
  
  .box {
    width: 100px;
    height: 100px;
    padding: 10px;
    color: white;
  }
  
  .static {
    position: static;
    background: red;
  }
  
  .relative {
    position: relative;
    background: blue;
    top: 20px;
    left: 30px;
  }
  
  .absolute {
    position: absolute;
    background: green;
    bottom: 20px;
    right: 30px;
  }
  
  .fixed {
    position: fixed;
    background: purple;
    top: 20px;
    right: 30px;
  }
&lt;/style&gt;

```



![](/images/95f67f0f8154959b.jpeg)

## z-index 层叠顺序
### 基本概念
z-index 属性控制定位元素在垂直于屏幕方向（z轴）上的堆叠顺序：

+ 值越大，元素越靠近用户
+ 只对定位元素（position 不是 static）有效
+ 默认 auto（相当于 0）

```css
.box1 {
  position: absolute;
  z-index: 1;
}

.box2 {
  position: absolute;
  z-index: 2; /* 这个元素会显示在 box1 上方 */
}
```

### 案例代码
```html

  Box 1
  Box 2
  Box 3

&lt;style&gt;
  .container {
    position: relative;
    height: 200px;
    background-color: aqua;
  }
  
  .box {
    position: absolute;
    width: 100px;
    height: 100px;
    color: white;
  }
  
  .box1 {
    background: red;
    z-index: 1;
    top: 20px;
    left: 20px;
  }
  
  .box2 {
    background: blue;
    z-index: 2;
    top: 50px;
    left: 50px;
  }
  
  .box3 {
    background: green;
    z-index: 3;
    top: 80px;
    left: 80px;
  }
&lt;/style&gt;

```



![](/images/95f67f0f8154959b.jpeg)

## Flex 布局
flex 布局是用来代替 float 布局的。Flex布局更直观、更易控制，不需要处理浮动带来的布局塌陷问题。

```html
&lt;!DOCTYPE html>
&lt;html&gt;
&lt;head&gt;
&lt;style&gt;
  .container {
    /* 要使用flex布局，必须在父容器上设置display样式为flex */
    display: flex;
  }
  .item {
    flex: 1; /* 每个item平均分配剩余空间 */
    background: lightblue;
    margin: 5px;
    padding: 20px;
  }
&lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  
    项目1
    项目2
    项目3
  
&lt;/body&gt;
&lt;/html&gt;
```

实现这样一个效果：

![](/images/e10466a72266ade4.png)

```html
&lt;!DOCTYPE html>
&lt;html lang="en"&gt;
&lt;head&gt;
    &lt;meta charset="UTF-8"&gt;
    &lt;title&gt;ball&lt;/title&gt;
    &lt;style&gt;
        .container {
            /* 子元素会采用flex布局 */
            display: flex;
            /* 三个球水平居中 */
            justify-content: center;
        }
        .ball {
            /* 子元素会采用flex布局 */
            display: flex;
            /* 圆角程度 */
            border-radius: 50%;
            /* 边框样式 */
            border: 2px solid #000;
            /* 字体大小 */
            font-size: 50px;
            /* 字体加粗 */
            font-weight: bold;
            /* 使用flex布局时，上下居中 */
            align-items: center;
            /* 使用flex布局时，左右居中 */
            justify-content: center;
            /* 字体颜色 */
            color: #fff;
            /* 宽度和高度 */
            width: 100px;
            height: 100px;
            /* 让球和球之间有点间距 */
            margin-right: 30px;
        }
        .red {
            background-color: red;
        }
        .blue {
            background-color: blue;
        }
        .purple {
            background-color: purple;
        }
    &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
    
        1
        2
        3
    
&lt;/body&gt;
&lt;/html&gt;
```
