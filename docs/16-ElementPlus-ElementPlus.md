---
title: "ElementPlus"
---

# 初识 Element Plus
![](/images/95f67f0f8154959b.jpeg)

**Element Plus** 是基于 Vue 3 的流行前端 UI 组件库，是 Element UI（Vue 2 版本）的升级版。它由饿了么前端团队开发并开源，专为开发者提供高效、灵活的组件化解决方案，适用于构建现代化的 Web 应用。

## 核心特点
1. **基于 Vue 3**  
专为 Vue 3 设计，充分利用 Composition API、Teleport 等新特性，性能更优。
2. **丰富的组件**  
提供 80+ 常用组件，包括表单、表格、弹窗、导航、图表等，覆盖大部分业务场景：
    - **表单类**：Input、Select、DatePicker、Upload 等  
    - **数据展示**：Table、Tag、Tree、Progress 等  
    - **反馈类**：Dialog、Notification、Message、Loading 等  
    - **布局类**：Layout、Grid、Divider 等
3. **主题与样式**  
    - 支持 **Sass** 变量自定义主题颜色、间距等。  
    - 提供暗黑模式（Dark Mode）。  
    - 通过 `el-config-provider` 全局配置组件尺寸（small/default/large）。
4. **国际化**  
内置多语言支持（中文、英文等），可轻松扩展其他语言。
5. **TypeScript 支持**  
完整的 TS 类型定义，提升开发体验。

## 安装与使用
1. **安装**

```bash
npm install element-plus
```

2. **全局引入**（推荐快速上手）  

```typescript
import { createApp } from 'vue'
import App from './App.vue'
// 导入库
import ElementPlus from 'element-plus'
// 导入样式
import 'element-plus/dist/index.css'

const app = createApp(App)

// 使用ElementPlus
app.use(ElementPlus)

app.mount('#app')
```

以上这种安装方式属于全局安装，还有另一种安装方式叫做：按需安装，感兴趣的可以研究一下。但在实际开发中由于 Element Plus 多数使用在后台管理系统，而后台管理系统多数是运行在内网上，并发量并不是很大，没必要纠结安装的体积大小。

3. **添加 Volar 插件支持**

如果你使用 Volar，请在 `**tsconfig.app.json**` 中通过 compilerOptions.type 指定全局组件类型。

```json
{
  "compilerOptions": {
    // ...
    "types": [
      "element-plus/global",
      "vite/client"
    ]
  }
}
```

4. 在 VS Code 中安装**两个**插件，当你在 VS Code 中编写 ElementPlus 代码时，会有更好的提示和补全功能：

`element-plus-doc`

![](/images/b9e6d06149abd6ae.png)

`Element Plus Snippets`

![](/images/63634ab3a76ddd89.png)

## 生态与工具
+ **官方工具**  
    - [Element Plus 官方文档](https://element-plus.org/)（含示例和 API 详情）  
    - [**Element Plus 官方文档（中文站）**](https://element-plus.org/zh-CN/)
+ **社区扩展**  
    - **Pro 版本**：提供高级模板和业务组件（需付费）。  
    - **Icon 库**：内置丰富的图标。

## 适用场景
+ 后台管理系统（如 Admin 面板、CRM 系统）。  
+ 需要快速搭建标准化界面的项目。  
+ 对 Vue 3 和 TypeScript 有需求的团队。



Element Plus 凭借其成熟的组件体系、Vue 3 的深度优化，以及友好的中文文档，成为国内开发者常用的 UI 库之一。适合追求开发效率、需要稳定组件支持的团队。对于个性化需求较强的项目，可通过自定义主题或组合其他库（如 TailwindCSS【CSS 框架】）实现。

# 按钮
![](/images/95f67f0f8154959b.jpeg)

```vue
&lt;template&gt;
    &lt;h3&gt;按钮的配色风格&lt;/h3&gt;
    &lt;!-- 按钮配色风格是通过 type 属性来定义的 --&gt;
    &lt;el-button&gt;默认按钮&lt;/el-button&gt;


    &lt;el-button type="primary"&gt;主要按钮&lt;/el-button&gt;【type='primary'】


    &lt;el-button type="success"&gt;成功按钮&lt;/el-button&gt;【type='success'】


    &lt;el-button type="info"&gt;信息按钮&lt;/el-button&gt;【type='info'】


    &lt;el-button type="warning"&gt;警告按钮&lt;/el-button&gt;【type='warning'】


    &lt;el-button type="danger"&gt;危险按钮&lt;/el-button&gt;【type='danger'】



    &lt;h3&gt;按钮形状控制属性&lt;/h3&gt;
    &lt;el-button round&gt;圆角按钮&lt;/el-button&gt;【round】


    &lt;el-button circle&gt;圆&lt;/el-button&gt;【circle】



    &lt;h3&gt;按钮样式控制属性&lt;/h3&gt;
    &lt;!-- 朴素按钮 与 默认按钮 鼠标悬停时的背景色不同 --&gt;
    &lt;!-- 朴素按钮的适用场景：次要操作（如取消、返回） --&gt;
    &lt;el-button plain&gt;朴素按钮&lt;/el-button&gt;【plain】



    &lt;h3&gt;按钮状态控制属性&lt;/h3&gt;
    &lt;el-button disabled&gt;禁用按钮&lt;/el-button&gt;【disabled】


    &lt;el-button loading&gt;加载按钮&lt;/el-button&gt;【loading】



    &lt;h3&gt;按钮的大小&lt;/h3&gt;
    &lt;el-button size="small"&gt;小按钮&lt;/el-button&gt;【size='small'】


    &lt;el-button&gt;默认按钮&lt;/el-button&gt;


    &lt;el-button size="large"&gt;大按钮&lt;/el-button&gt;【size='large'】



    &lt;h3&gt;组合&lt;/h3&gt;
    &lt;el-button type="danger" size="large" round&gt;删除&lt;/el-button&gt;

&lt;/template&gt;

&lt;script lang='ts' setup name="App"&gt;&lt;/script&gt;
```



**效果如下：**

![](/images/df7ee4ecd443d974.png)

# 图标
![](/images/95f67f0f8154959b.jpeg)

## 环境准备
1. 导入 Element Plus 组件库中所有图标

```typescript
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
```

2. 将 Element Plus 组件库中所有图标注册到全局 Vue 应用中

```typescript
for(const [key, component] of Object.entries(ElementPlusIconsVue)){
    app.component(key, component);
}
```

**第一：遍历数组推荐用 **`**for...of**`

**第二：**`**Object.entries()**`

```javascript
const obj = { a: 1, b: 2 };
Object.entries(obj);  // 结果：[['a', 1], ['b', 2]]
```

## 使用图标
**Element Plus 官方提供的图标组件本质上都是 SVG 图标。SVG 图标是矢量图形，无论放大多少倍都清晰不模糊，且文件体积小、加载快，还能用 CSS 灵活控制颜色和大小。**

```vue
&lt;template&gt;

    &lt;h3&gt;图标&lt;/h3&gt;
    &lt;!-- 加号图标 --&gt;
    
    &lt;!-- 如果你需要设置图标的颜色和大小，可以在外面套一个 el-icon 标签，使用color和size方便的设置属性，size单位px --&gt;
    &lt;el-icon size="50" color="red"&gt;&lt;/el-icon&gt;


    &lt;el-icon&gt;&lt;Delete/&gt;&lt;/el-icon&gt;


    &lt;el-icon&gt;&lt;Edit/&gt;&lt;/el-icon&gt;


    &lt;el-icon&gt;&lt;Search/&gt;&lt;/el-icon&gt;


    &lt;el-icon&gt;&lt;Loading/&gt;&lt;/el-icon&gt;


    &lt;el-icon class="is-loading"&gt;&lt;Loading/&gt;&lt;/el-icon&gt;



    &lt;h3&gt;图标的尺寸和颜色属性&lt;/h3&gt;
    &lt;!-- size属性的单位是px --&gt;
    &lt;el-icon size="20" color="red"&gt;&lt;Search/&gt;&lt;/el-icon&gt;



    &lt;h3&gt;按钮与图标组合&lt;/h3&gt;
    &lt;el-button type="primary"&gt;
        &lt;el-icon&gt;&lt;Search/&gt;&lt;/el-icon&gt;
        搜索
    &lt;/el-button&gt;
    &lt;el-button type="primary"&gt;
        &lt;el-icon&gt;&lt;Search/&gt;&lt;/el-icon&gt;
    &lt;/el-button&gt;
    &lt;el-button type="primary" circle&gt;
        &lt;el-icon&gt;&lt;Search/&gt;&lt;/el-icon&gt;
    &lt;/el-button&gt;

    &lt;h3&gt;按钮组&lt;/h3&gt;
    &lt;!-- 按钮组使用它包裹 --&gt;
    &lt;el-button-group&gt;
        &lt;el-button type="primary"&gt;
            &lt;el-icon&gt;&lt;/el-icon&gt;
        &lt;/el-button&gt;
        &lt;el-button type="primary"&gt;
            &lt;el-icon&gt;&lt;Edit/&gt;&lt;/el-icon&gt;
        &lt;/el-button&gt;
        &lt;el-button type="primary"&gt;
            &lt;el-icon&gt;&lt;Delete/&gt;&lt;/el-icon&gt;
        &lt;/el-button&gt;
    &lt;/el-button-group&gt;

&lt;/template&gt;

&lt;script lang='ts' setup name="App"&gt;&lt;/script&gt;
```



效果如下：

![](/images/d32879906c0ec949.png)

# 提示框
![](/images/95f67f0f8154959b.jpeg)

## 三个常用的提示框组件
1. 消息：`**ElMessage**`
2. 确认框：`**ElMessageBox**`
3. 通知：`**ElNotification**`

## 使用提示框
```vue
&lt;template&gt;
    &lt;el-button @click="openMsg"&gt;消息&lt;/el-button&gt;
    &lt;el-button @click="openConfirm"&gt;确认框&lt;/el-button&gt;
    &lt;el-button @click="openNotify"&gt;通知&lt;/el-button&gt;
    &lt;el-button @click="openNotify2"&gt;通知2&lt;/el-button&gt;
&lt;/template&gt;

&lt;script lang='ts' setup name="App"&gt;
    import { ElMessage, ElMessageBox, ElNotification } from 'element-plus';

    // 消息框
    function openMsg(){
        // 如果你仅仅是为了弹出一个消息框：不需要写return。
        // 如果你需要再 openMsg() 函数外面操作消息框架：可以使用return将消息框实例返回，这样在外部就可以拿到实例。
        return ElMessage({
            type: 'success', // success | warning | info | error  消息的类型
            message: '极课未来', // 具体的消息
            duration: 2000,
            showClose: true, // 是否显示关闭按钮，true表示显示
            onClose: ()=>{
              // 关闭之后执行的回调。
            }
        });
    }

    // 如果你需要获取到消息框实例，并调用实例的相关方法，则 openMsg() 中的 return 就是有必要的。
    const msgInstance = openMsg();
    setTimeout(()=>{
      msgInstance.close();
    }, 1000)

    // 确认框
    function openConfirm(){
        return ElMessageBox.confirm('确认删除？','标题', {
            type: 'warning',
            confirmButtonText: '确认',
            cancelButtonText: '取消'
        }).then(() => {
            // 用户点击确认时走这个分支
            console.log('确认');
        }).catch(()=>{
            // 用户点击取消时走这个分支
            console.log('取消');
        });
    }

    // 通知
    function openNotify(){
        return ElNotification({
            title: "say hello",
            message: 'Welcome to jikeweilai',
            duration: 3000 // 展示时间，单位毫秒
        });
    }

    // 通知2
    function openNotify2(){
        return ElNotification({
            title: 'say hello',
            message: 'Welcome to jikeweilai',
            duration: 3000,
            type: 'success', // success | warning | error | info
            position: 'bottom-right'
        });
    }
&lt;/script&gt;
```

# 导航
![](/images/95f67f0f8154959b.jpeg)

## 水平导航
```vue
&lt;template&gt;
    &lt;h3&gt;水平导航&lt;/h3&gt;
    &lt;!-- 导航菜单 --&gt;
    &lt;!--mode="horizontal"，如果是垂直导航则不需要这个属性--&gt;
    &lt;!-- :default-active 默认选中的菜单索引 --&gt;
    &lt;!-- @select 选中菜单项时触发回调 --&gt;
    &lt;el-menu mode="horizontal" :default-active="selectedIndex" @select="selected"&gt; 
        &lt;!-- 菜单项 --&gt;
        &lt;el-menu-item index="1"&gt;极课未来&lt;/el-menu-item&gt;
        &lt;el-menu-item index="2"&gt;免费课&lt;/el-menu-item&gt;
        &lt;el-menu-item index="3"&gt;体系课&lt;/el-menu-item&gt;
        &lt;!-- 子菜单项 --&gt;
        &lt;el-sub-menu index="4"&gt;
            &lt;!-- 子菜单项的标题 --&gt;
            &lt;template #title&gt;商业合作&lt;/template&gt;
            &lt;el-menu-item index="4-1"&gt;企业服务&lt;/el-menu-item&gt;
            &lt;el-menu-item index="4-2"&gt;讲师入驻&lt;/el-menu-item&gt;
        &lt;/el-sub-menu&gt;
    &lt;/el-menu&gt;
&lt;/template&gt;

&lt;script lang='ts' setup name="App"&gt;
    import { ref } from 'vue';

    // 默认选中的导航索引
    const selectedIndex = ref('4-2');

    // 选中导航项时触发的回调
    const selected = (index: string, indexPath: string[])=>{
        console.log(index, indexPath);
    }
&lt;/script&gt;
```

效果如下：

![](/images/a3c136d3c0cc0a5f.png)

## 水平导航自定义样式
```vue
&lt;template&gt;
    &lt;h3&gt;水平导航&lt;/h3&gt;
    &lt;!-- 
        背景色：background-color
        文字颜色：text-color
        菜单项被选中时的文字颜色：active-text-color
    --&gt;
    &lt;el-menu mode="horizontal" :default-active="selectedIndex" @select="selected"
            background-color="#545c64"
            text-color="#fff"
            active-text-color="#ffd04b"
        > 
        &lt;el-menu-item index="1"&gt;极课未来&lt;/el-menu-item&gt;
        &lt;el-menu-item index="2"&gt;免费课&lt;/el-menu-item&gt;
        &lt;el-menu-item index="3"&gt;体系课&lt;/el-menu-item&gt;
        &lt;el-sub-menu index="4"&gt;
            &lt;template #title&gt;商业合作&lt;/template&gt;
            &lt;el-menu-item index="4-1"&gt;企业服务&lt;/el-menu-item&gt;
            &lt;el-menu-item index="4-2"&gt;讲师入驻&lt;/el-menu-item&gt;
        &lt;/el-sub-menu&gt;
    &lt;/el-menu&gt;
&lt;/template&gt;

&lt;script lang='ts' setup name="App"&gt;
    import { ref } from 'vue';

    const selectedIndex = ref('4-2');

    const selected = (index: string, indexPath: string[])=>{
        console.log(index, indexPath);
    }
&lt;/script&gt;
```

效果：

![](/images/630e51cfbe535a50.png)



**EP 组件库中也可以通过下面方式来设置样式：**

**第一种：**最常用的方式（使用 EP 组件库内置的 CSS 变量）

```vue
&lt;template&gt;
  &lt;!-- 第一步：给组件套个父容器，加个自定义类名 --&gt;
  
    &lt;el-button&gt;按钮&lt;/el-button&gt;
  
&lt;/template&gt;

&lt;script lang='ts' setup&gt;
&lt;/script&gt;

&lt;style scoped&gt;
  /* 第二步：在 scoped 样式里覆盖 CSS 变量 */
  .epb {
    /* 改按钮主色 */
    --el-color-primary: #ff6b00;

    /* 改按钮圆角 */
    --el-border-radius-base: 8px;
  }
&lt;/style&gt;
```

去哪里找这些变量，多种方式，最常见的方式包括：在浏览器 F12 打开面板之后，查看元素。



**第二种：**使用组件自带的样式属性：官方文档中的每一个组件都提供了属性的使用说明。

```vue
&lt;template&gt;
  &lt;!--:style 是 Vue 的通用属性（不是EP的），所有组件都有，但它只能把样式应用到组件渲染后的最外层根元素上，无法穿透到组件内部的子元素。--&gt;
  &lt;el-button :style="{ borderRadius: '20px' }"&gt;
    按钮
  &lt;/el-button&gt;

  &lt;!-- 特定组件提供的专用属性 --&gt;
  &lt;el-input
    :input-style="{ borderColor: '#409eff' }"
    :style="{ width: '100%' }"
    />

  &lt;el-table
    :header-cell-style="{ background: '#f0f9ff' }"
    :cell-style="{ padding: '10px' }"
    />
&lt;/template&gt;
```

## 垂直导航
```vue
&lt;template&gt;
    &lt;h3&gt;垂直导航&lt;/h3&gt;
    &lt;!-- 去掉mode属性就是垂直导航，style可以设置宽度和高度 --&gt;
    &lt;el-menu :default-active="selectedIndex" @select="selected"
            background-color="#545c64"
            text-color="#fff"
            active-text-color="#ffd04b"
            style="width: 200px;"
        > 
        &lt;el-menu-item index="1"&gt;极课未来&lt;/el-menu-item&gt;
        &lt;el-menu-item index="2"&gt;免费课&lt;/el-menu-item&gt;
        &lt;el-menu-item index="3"&gt;体系课&lt;/el-menu-item&gt;
        &lt;el-sub-menu index="4"&gt;
            &lt;template #title&gt;商业合作&lt;/template&gt;
            &lt;el-menu-item index="4-1"&gt;企业服务&lt;/el-menu-item&gt;
            &lt;el-menu-item index="4-2"&gt;讲师入驻&lt;/el-menu-item&gt;
        &lt;/el-sub-menu&gt;
    &lt;/el-menu&gt;
&lt;/template&gt;

&lt;script lang='ts' setup name="App"&gt;
    import { ref } from 'vue';

    const selectedIndex = ref('4-2');

    const selected = (index: string, indexPath: string[])=>{
        console.log(index, indexPath);
    }
&lt;/script&gt;
```

效果：

![](/images/8e4d3960601e8de5.png)

## 菜单项也可以用图标
```vue
&lt;template&gt;
    &lt;h3&gt;垂直导航&lt;/h3&gt;
    &lt;el-menu :default-active="selectedIndex" @select="selected"
            background-color="#545c64"
            text-color="#fff"
            active-text-color="#ffd04b"
            style="width: 200px;"
        > 
        &lt;el-menu-item index="1"&gt;
            &lt;!-- 菜单项也可以使用图标 --&gt;
            &lt;el-icon&gt;&lt;Search/&gt;&lt;/el-icon&gt;
            极课未来
        &lt;/el-menu-item&gt;
        &lt;el-menu-item index="2"&gt;免费课&lt;/el-menu-item&gt;
        &lt;el-menu-item index="3"&gt;体系课&lt;/el-menu-item&gt;
        &lt;el-sub-menu index="4"&gt;
            &lt;template #title&gt;
                &lt;!-- 菜单项也可以使用图标 --&gt;
                &lt;el-icon&gt;&lt;/el-icon&gt;
                商业合作
            &lt;/template&gt;
            &lt;el-menu-item index="4-1"&gt;企业服务&lt;/el-menu-item&gt;
            &lt;el-menu-item index="4-2"&gt;讲师入驻&lt;/el-menu-item&gt;
        &lt;/el-sub-menu&gt;
    &lt;/el-menu&gt;
&lt;/template&gt;

&lt;script lang='ts' setup name="App"&gt;
    import { ref } from 'vue';

    const selectedIndex = ref('4-2');

    const selected = (index: string, indexPath: string[])=>{
        console.log(index, indexPath);
    }
&lt;/script&gt;
```

效果：

![](/images/a0c3f9061bcb6c2d.png)

## 默认展开
```vue
&lt;template&gt;
    &lt;h3&gt;垂直导航&lt;/h3&gt;
    &lt;!-- :defaultOpeneds 使用它绑定默认展开 --&gt;
    &lt;el-menu :default-active="selectedIndex" @select="selected"
            background-color="#545c64"
            text-color="#fff"
            active-text-color="#ffd04b"
            style="width: 200px;"
            :defaultOpeneds="defaultOpeneds"
        > 
        &lt;el-menu-item index="1"&gt;
            &lt;el-icon&gt;&lt;Search/&gt;&lt;/el-icon&gt;
            极课未来
        &lt;/el-menu-item&gt;
        &lt;el-menu-item index="2"&gt;免费课&lt;/el-menu-item&gt;
        &lt;el-menu-item index="3"&gt;体系课&lt;/el-menu-item&gt;
        &lt;el-sub-menu index="4"&gt;
            &lt;template #title&gt;
                &lt;el-icon&gt;&lt;/el-icon&gt;
                商业合作
            &lt;/template&gt;
            &lt;el-menu-item index="4-1"&gt;企业服务&lt;/el-menu-item&gt;
            &lt;el-menu-item index="4-2"&gt;讲师入驻&lt;/el-menu-item&gt;
        &lt;/el-sub-menu&gt;
    &lt;/el-menu&gt;
&lt;/template&gt;

&lt;script lang='ts' setup name="App"&gt;
    import { ref } from 'vue';

    const selectedIndex = ref('1');

    // 默认展开 index="4" 的子菜单（商业合作）
    const defaultOpeneds = ref(['4']);  

    const selected = (index: string, indexPath: string[])=>{
        console.log(index, indexPath);
    }
&lt;/script&gt;
```

## 面包屑
```vue
&lt;template&gt;
    &lt;h3&gt;面包屑&lt;/h3&gt;
    &lt;el-breadcrumb separator="/"&gt;
        &lt;el-breadcrumb-item&gt;[首页](#)&lt;/el-breadcrumb-item&gt;
        &lt;el-breadcrumb-item&gt;课程&lt;/el-breadcrumb-item&gt;
        &lt;el-breadcrumb-item&gt;免费课&lt;/el-breadcrumb-item&gt;
    &lt;/el-breadcrumb&gt;
&lt;/template&gt;

&lt;script lang='ts' setup name="App"&gt;
&lt;/script&gt;
```

效果：

![](/images/04fec78e826799d1.png)

## 下拉菜单
```vue
&lt;template&gt;
    &lt;h3&gt;下拉菜单&lt;/h3&gt;
    &lt;!-- 用户点击菜单时触发该事件 --&gt;
    &lt;el-dropdown @command="userCommand"&gt;

        &lt;!-- &lt;el-button type="primary" :icon="User"&gt;
            个人中心
        &lt;/el-button&gt; --&gt;

        &lt;span&gt;
            个人中心&lt;el-icon&gt;&lt;User/&gt;&lt;/el-icon&gt;
        &lt;/span&gt;
        &lt;template #dropdown&gt;
            &lt;el-dropdown-menu&gt;
                &lt;!-- :icon 可以直接指定图标 --&gt;
                &lt;el-dropdown-item command="order" :icon="Document"&gt;订单&lt;/el-dropdown-item&gt;
                &lt;!-- divided 属性可以添加分割线。:icon中的冒号可以省略，省略后不需要import，Vue会按照字符串形式全局查找已注册的图标 --&gt;
                &lt;el-dropdown-item divided command="logout" icon="SwitchButton"&gt;退出&lt;/el-dropdown-item&gt;
            &lt;/el-dropdown-menu&gt;
        &lt;/template&gt;
    &lt;/el-dropdown&gt;
&lt;/template&gt;

&lt;script lang='ts' setup name="App"&gt;

    // 如果要使用 :icon 语法，需要手动导入图标
    import { User, Document } from '@element-plus/icons-vue';

    // 用户点击菜单时触发的回调
    const userCommand = (command: string)=>{
        console.log('用户点击了：', command);
    }
&lt;/script&gt;
```

效果：

![](/images/6a40fe3cfcc4f972.png)

# 标签页
![](/images/95f67f0f8154959b.jpeg)

## 标签页
```vue
&lt;template&gt;
    &lt;h3&gt;标签页&lt;/h3&gt;
    &lt;!-- type='card' 表示设置为卡片风格。不设置时它有默认风格。 --&gt;
    &lt;!-- type='border-card' 设置为带有边框的卡片风格。 --&gt;
    &lt;el-tabs v-model="selectedName" @tab-click="tabClick" type="border-card"&gt;
        &lt;el-tab-pane label="Home" name="1"&gt;Home Content...&lt;/el-tab-pane&gt;
        &lt;el-tab-pane label="News" name="2"&gt;News List...&lt;/el-tab-pane&gt;
        &lt;el-tab-pane label="About" name="3"&gt;About Content...&lt;/el-tab-pane&gt;
    &lt;/el-tabs&gt;
&lt;/template&gt;

&lt;script lang='ts' setup&gt;
    import { ref } from 'vue';

    // 默认选中的标签名称
    const selectedName = ref('2');

    // 选中标签时触发的回调
    const tabClick = (tab: any, event: any)=>{
        // 当前标签页的属性
        console.log(tab.props);
        // 当前事件对象
        console.log(event);
    }
&lt;/script&gt;
```

效果：

![](/images/9101ab3ca6549a40.png)

## 动态标签页
```vue
&lt;template&gt;
    &lt;h3&gt;动态标签页&lt;/h3&gt;
    &lt;el-button @click="tabAdd" type="primary" round&gt;
        &lt;el-icon&gt;&lt;/el-icon&gt;
        新增
    &lt;/el-button&gt;
    &lt;hr&gt;
    &lt;!-- closable 标签页变为可关闭的 --&gt;
    &lt;!-- @tab-remove 用来绑定标签页关闭时的回调 --&gt;
    &lt;el-tabs v-model="selectedName" @tab-click="tabClick" type="border-card" @tab-remove="tabRemove" closable&gt;
        &lt;el-tab-pane v-for="tab in tabList" :key="tab.id" :label="tab.label" :name="tab.name"&gt;{{ tab.content }}&lt;/el-tab-pane&gt;
    &lt;/el-tabs&gt;
&lt;/template&gt;

&lt;script lang='ts' setup&gt;
    import { reactive, ref } from 'vue';
    const selectedName = ref('2');
    const tabClick = (tab: any, event: any)=>{
        console.log(tab.props);
        console.log(event);
    }
    const tabList = reactive([
        {id:'tab001', name: '1', label: '主页', content: 'Home Content...'},
        {id:'tab002', name: '2', label: '新闻', content: 'News List...'},
        {id:'tab003', name: '3', label: '关于', content: 'About Content...'}
    ]);

    // 回调的参数是 el-tab-pane 的name属性的值
    const tabRemove = (name: any)=>{
        let index = tabList.findIndex((tab)=>{
            return tab.name === name;
        });
        tabList.splice(index, 1); // 从指定位置index开始删除，删除1个元素。
    }
    const tabAdd = ()=>{
        let index = tabList.length + 1;
        tabList.push({
            id:`tab00${index}`, 
            name: `${index}`, 
            label: `新选项卡${index}`, 
            content: `新选项卡${index}`
        });
    }
&lt;/script&gt;
```



效果：

![](/images/a16a3a6ab0fdca56.png)

# 输入框
![](/images/95f67f0f8154959b.jpeg)

```vue
&lt;template&gt;
    
    
        &lt;!-- clearable 可一键清空 --&gt;
        &lt;h3&gt;输入框&lt;/h3&gt;
        &lt;el-input v-model="name" placeholder="请输入用户名" clearable&gt;&lt;/el-input&gt;

        &lt;!-- maxlength 长度限制 --&gt;
        &lt;!-- show-word-limit 显示还能输入的字符数量 --&gt;
        &lt;h3&gt;输入框：长度限制&lt;/h3&gt;
        &lt;el-input v-model="name" placeholder="请输入用户名" clearable maxlength="20" show-word-limit&gt;&lt;/el-input&gt;

        &lt;!-- show-password 密码可查看 --&gt;
        &lt;h3&gt;密码框&lt;/h3&gt;
        &lt;el-input v-model="password" placeholder="请输入密码" show-password&gt;&lt;/el-input&gt;

        &lt;h3&gt;文本域&lt;/h3&gt;
        &lt;!-- :rows 设置初始显示行数--&gt;
        &lt;el-input type="textarea" v-model="content" :rows="2"&gt;&lt;/el-input&gt;

        &lt;h3&gt;文本域：长度限制&lt;/h3&gt;
        &lt;!-- show-word-limit 显示字数的限制 --&gt;
        &lt;el-input type="textarea" v-model="content2" :rows="2" maxlength="100" show-word-limit&gt;&lt;/el-input&gt;

        &lt;h3&gt;尺寸&lt;/h3&gt;
        大&lt;el-input size="large"&gt;&lt;/el-input&gt;
        默认&lt;el-input&gt;&lt;/el-input&gt;
        小&lt;el-input size="small"&gt;&lt;/el-input&gt;

        &lt;h3&gt;前置&lt;/h3&gt;
        &lt;el-input v-model="url"&gt;
            &lt;!-- 前置 --&gt;
            &lt;template #prepend&gt;https://&lt;/template&gt;
        &lt;/el-input&gt;
        
        &lt;h3&gt;后置&lt;/h3&gt;
        &lt;el-input v-model="email"&gt;
            &lt;!-- 后置 --&gt;
            &lt;template #append&gt;@qq.com&lt;/template&gt;
        &lt;/el-input&gt;

        &lt;h3&gt;前置后置&lt;/h3&gt;
        &lt;el-input v-model="url2"&gt;
            &lt;template #prepend&gt;http://www.&lt;/template&gt;
            &lt;template #append&gt;.com&lt;/template&gt;
        &lt;/el-input&gt;

        &lt;h3&gt;前置后置扩展：搜索&lt;/h3&gt;
        &lt;el-input placeholder="请输入课程名称"&gt;
            &lt;template #prepend&gt;
                &lt;el-select v-model="selected" placeholder="请选择" style="width: 100px;"&gt;
                    &lt;el-option label="java" value="1"&gt;&lt;/el-option&gt;
                    &lt;el-option label="python" value="2"&gt;&lt;/el-option&gt;
                    &lt;el-option label="go" value="3"&gt;&lt;/el-option&gt;
                &lt;/el-select&gt;
            &lt;/template&gt;
            &lt;template #append&gt;
                &lt;el-button&gt;
                    &lt;el-icon&gt;&lt;Search/&gt;&lt;/el-icon&gt;
                &lt;/el-button&gt;
            &lt;/template&gt;
        &lt;/el-input&gt;
    
&lt;/template&gt;

&lt;script lang='ts' setup name="App"&gt;
    import { ref } from 'vue';

    let name = ref('');
    let password = ref('');
    let content = ref('极课未来');
    let content2 = ref('极课未来');
    let url = ref('www.jkweilai.com');
    let email = ref('3181786880');
    let url2 = ref('jkweilai');
    let selected = ref('1');

&lt;/script&gt;

&lt;style scoped&gt;
.elinput {
    width: 300px;
}
&lt;/style&gt;
```

# 单选框和复选框
![](/images/95f67f0f8154959b.jpeg)

```vue
&lt;template&gt;
    &lt;h3&gt;单选框&lt;/h3&gt;
    &lt;!-- v-model 的值决定哪个单选框被选中 --&gt;
    &lt;el-radio v-model="radio1" value="1"&gt;java&lt;/el-radio&gt;
    &lt;el-radio v-model="radio1" value="2"&gt;python&lt;/el-radio&gt;
    &lt;el-radio v-model="radio1" value="3"&gt;go&lt;/el-radio&gt;

    &lt;h3&gt;单选框-事件绑定&lt;/h3&gt;
    &lt;el-radio v-model="radio2" value="a" @change="radioChange"&gt;java&lt;/el-radio&gt;
    &lt;el-radio v-model="radio2" value="b" @change="radioChange"&gt;python&lt;/el-radio&gt;
    &lt;el-radio v-model="radio2" value="c" @change="radioChange"&gt;go&lt;/el-radio&gt;

    &lt;h3&gt;单选框组&lt;/h3&gt;
    &lt;!-- 优点：只需要在单选框组上绑定事件即可。 --&gt;
    &lt;el-radio-group v-model="radio3" @change="radioGroupChange"&gt;
        &lt;el-radio value="x"&gt;java&lt;/el-radio&gt;
        &lt;el-radio value="y"&gt;python&lt;/el-radio&gt;
        &lt;el-radio value="z"&gt;go&lt;/el-radio&gt;
    &lt;/el-radio-group&gt;

    &lt;h3&gt;复选框&lt;/h3&gt;
    &lt;!-- v-model指定的是一个字符串数组，来确定默认选中 --&gt;
    &lt;el-checkbox-group v-model="checked1"&gt;
        &lt;el-checkbox value="1"&gt;java&lt;/el-checkbox&gt;
        &lt;el-checkbox value="2"&gt;python&lt;/el-checkbox&gt;
        &lt;el-checkbox value="3"&gt;go&lt;/el-checkbox&gt;
    &lt;/el-checkbox-group&gt;

    &lt;h3&gt;复选框-事件绑定&lt;/h3&gt;
    &lt;el-checkbox-group v-model="checked2" @change="checkChange"&gt;
        &lt;el-checkbox value="x"&gt;java&lt;/el-checkbox&gt;
        &lt;el-checkbox value="y"&gt;python&lt;/el-checkbox&gt;
        &lt;el-checkbox value="z"&gt;go&lt;/el-checkbox&gt;
    &lt;/el-checkbox-group&gt;
&lt;/template&gt;

&lt;script setup name="App" lang="ts"&gt;
    import { ref } from 'vue';

    let radio1 = ref('3');
    let radio2 = ref('c');
    let radio3 = ref('z');
    let checked1 = ref(['1', '2']);
    let checked2 = ref([]);

    const radioChange = (val: string)=>{
        console.log('radioChange:', val);
    }

    // val 参数是选中项的值
    const radioGroupChange = (val: string)=>{
        console.log('radioGroupChange:', val);
    }

    // val 参数是所有选中项的值形成的一个数组
    const checkChange = (val: string) => {
        console.log('checkChange:', val);
    }
&lt;/script&gt;
```

效果：

![](/images/0986baa61182e11b.png)

# 下拉框
![](/images/95f67f0f8154959b.jpeg)

```vue
&lt;template&gt;
    &lt;h3&gt;下拉框&lt;/h3&gt;
    &lt;!-- v-model 决定选中哪一项 --&gt;
    &lt;el-select v-model="selected1"&gt;
        &lt;!-- label 决定显示的内容 --&gt;
        &lt;el-option value="1" label="java"&gt;&lt;/el-option&gt;
        &lt;el-option value="2" label="python"&gt;&lt;/el-option&gt;
        &lt;el-option value="3" label="go"&gt;&lt;/el-option&gt;
    &lt;/el-select&gt;

    &lt;h3&gt;下拉框-事件绑定&lt;/h3&gt;
    &lt;!-- placeholder用来设置未选择任何选项时默认显示的内容 --&gt;
    &lt;el-select v-model="selected2" placeholder="请选择" @change="changeSelected"&gt;
        &lt;el-option value="1" label="java"&gt;&lt;/el-option&gt;
        &lt;el-option value="2" label="python"&gt;&lt;/el-option&gt;
        &lt;el-option value="3" label="go"&gt;&lt;/el-option&gt;
    &lt;/el-select&gt;

    &lt;h3&gt;动态下拉框&lt;/h3&gt;
    &lt;el-select v-model="selected3" placeholder="请选择编程语言"&gt;
        &lt;el-option v-for="item in items" 
                    :value="item.value" 
                    :label="item.label" 
                    :key="item.id">&lt;/el-option&gt;
    &lt;/el-select&gt;

    &lt;h3&gt;下拉框-多选&lt;/h3&gt;
    &lt;!-- multiple 多选 --&gt;
    &lt;el-select v-model="selected4" placeholder="请选择" multiple&gt;
        &lt;el-option value="1" label="java"&gt;&lt;/el-option&gt;
        &lt;el-option value="2" label="python"&gt;&lt;/el-option&gt;
        &lt;el-option value="3" label="go"&gt;&lt;/el-option&gt;
    &lt;/el-select&gt;

&lt;/template&gt;

&lt;script lang="ts" name="App" setup&gt;
    import { reactive, ref } from 'vue';

    let selected1 = ref('2')
    let selected2 = ref('3');
    let selected3 = ref('');
    let selected4 = ref(['1', '3']);

    const changeSelected = (val: string)=>{
        console.log('changeSelected: ', val);
    }

    const items = reactive([
        {id:'item001', label:'java', value: '1'},
        {id:'item002', label:'python', value: '2'},
        {id:'item003', label:'go', value: '3'},
        {id:'item004', label:'c++', value: '4'}
    ]);
&lt;/script&gt;
```

效果：

![](/images/32afe420ae955278.png)

# 日期选择器
![](/images/95f67f0f8154959b.jpeg)

## 默认的日期选择器
```vue
&lt;template&gt;
    &lt;h3&gt;日期选择器&lt;/h3&gt;
    &lt;el-date-picker v-model="date" type="date" placeholder="请选择开始日期"&gt;&lt;/el-date-picker&gt;

    &lt;h3&gt;日期时间选择器&lt;/h3&gt;
    &lt;el-date-picker v-model="date2" type="datetime" placeholder="请选择结束日期"&gt;&lt;/el-date-picker&gt;

    &lt;h3&gt;日期时间选择器-绑定事件&lt;/h3&gt;
    &lt;!-- value-format 是决定value的格式哦，不是决定显示的格式哦。 --&gt;
    &lt;el-date-picker v-model="date3" type="datetime" placeholder="请选择日期" 
                    @change="dateChange"
                    value-format="HH:mm:ss YYYY-MM-DD">&lt;/el-date-picker&gt;
&lt;/template&gt;

&lt;script lang="ts" name="App" setup&gt;
    import { ref } from 'vue';

    let date = ref('');
    let date2 = ref('');
    let date3 = ref('');

    const dateChange = (val:string) => {
        console.log('您选择的日期：', val);
    }
&lt;/script&gt;
```

效果：

![](/images/186548d6e6ef4375.png)

## 中文的日期选择器
1. 首先你要导入 Element Plus 组件库的中文语言包

```typescript
import { zhCn } from "element-plus/es/locales.mjs";
```

2. 设置区域语言为中文简体

```typescript
app.use(ElementPlus, {
    locale: zhCn
})
```

效果：

![](/images/3e00dc48b1eb369a.png)

# 表单
![](/images/95f67f0f8154959b.jpeg)

```vue
&lt;template&gt;
    &lt;el-form label-width="80" style="width: 400px;"&gt;
        &lt;el-form-item label="姓名"&gt;
            &lt;el-input v-model="data.name" placeholder="请输入您的姓名"&gt;&lt;/el-input&gt;
        &lt;/el-form-item&gt;

        &lt;el-form-item label="性别"&gt;
            &lt;el-radio-group v-model="data.radio"&gt;
                &lt;el-radio value="1"&gt;男&lt;/el-radio&gt;
                &lt;el-radio value="0"&gt;女&lt;/el-radio&gt;
            &lt;/el-radio-group&gt;
        &lt;/el-form-item&gt;

        &lt;el-form-item label="爱好"&gt;
            &lt;el-checkbox-group v-model="data.checkbox"&gt;
                &lt;el-checkbox value="1"&gt;抽烟&lt;/el-checkbox&gt;
                &lt;el-checkbox value="2"&gt;喝酒&lt;/el-checkbox&gt;
                &lt;el-checkbox value="3"&gt;烫头&lt;/el-checkbox&gt;
            &lt;/el-checkbox-group&gt;
        &lt;/el-form-item&gt;

        &lt;el-form-item label="生日"&gt;
            &lt;el-date-picker v-model="data.date" type="date" 
                            value-format="YYYY-MM-DD">&lt;/el-date-picker&gt;
        &lt;/el-form-item&gt;

        &lt;el-form-item label="学历"&gt;
            &lt;el-select v-model="data.select" placeholder="请选择"&gt;
                &lt;el-option value="1" label="学士"&gt;&lt;/el-option&gt;
                &lt;el-option value="2" label="硕士"&gt;&lt;/el-option&gt;
                &lt;el-option value="3" label="博士"&gt;&lt;/el-option&gt;
            &lt;/el-select&gt;
        &lt;/el-form-item&gt;

        &lt;el-form-item label="选择语言"&gt;
            &lt;el-select v-model="data.multipleSelect" placeholder="请选择" multiple&gt;
                &lt;el-option value="1" label="java"&gt;&lt;/el-option&gt;
                &lt;el-option value="2" label="python"&gt;&lt;/el-option&gt;
                &lt;el-option value="3" label="go"&gt;&lt;/el-option&gt;
            &lt;/el-select&gt;
        &lt;/el-form-item&gt;

        &lt;el-form-item label="简介"&gt;
            &lt;el-input type="textarea" v-model="data.textarea" :rows="10"&gt;&lt;/el-input&gt;
        &lt;/el-form-item&gt;

        &lt;el-form-item&gt;
            &lt;el-button type="primary" @click="add"&gt;保存&lt;/el-button&gt;
            &lt;el-button @click="reset"&gt;重置&lt;/el-button&gt;
        &lt;/el-form-item&gt;
        

    &lt;/el-form&gt;
&lt;/template&gt;
&lt;script setup lang="ts" name="App"&gt;
    import { ref } from 'vue';

    const data = ref({
        name: 'jack',
        radio: '0',
        checkbox: ['1', '2'],
        date: '',
        select: '1',
        multipleSelect: ['1','2'],
        textarea: 'Welcome to One Master Study IT!'
    });

    const add = () => {
        console.log('data.value:', data.value);
    }

    const reset = () => {
        data.value = {
            name: '',
            radio: '',
            checkbox: [],
            date: '',
            select: '',
            multipleSelect: [],
            textarea: ''
        };
    }
&lt;/script&gt;
```



效果：

![](/images/46bbe32899a265d1.png)

# 对话框
![](/images/95f67f0f8154959b.jpeg)

```vue
&lt;template&gt;
    &lt;el-button @click="dialog = true"&gt;填写用户信息&lt;/el-button&gt;
    &lt;!-- v-model是true表示显示对话框，false隐藏对话框 --&gt;
    &lt;!-- draggable 表示对话框可拖拽可移动 --&gt;
    &lt;!-- @close 关闭对话框时触发事件 --&gt;
    &lt;el-dialog v-model="dialog" width="500" title="保存用户信息" draggable @close="dialogClose"&gt;
        &lt;el-form label-width="80" style="width: 400px;"&gt;
            &lt;el-form-item label="姓名"&gt;
                &lt;el-input v-model="data.name" placeholder="请输入您的姓名"&gt;&lt;/el-input&gt;
            &lt;/el-form-item&gt;

            &lt;el-form-item label="性别"&gt;
                &lt;el-radio-group v-model="data.radio"&gt;
                    &lt;el-radio value="1"&gt;男&lt;/el-radio&gt;
                    &lt;el-radio value="0"&gt;女&lt;/el-radio&gt;
                &lt;/el-radio-group&gt;
            &lt;/el-form-item&gt;

            &lt;el-form-item label="爱好"&gt;
                &lt;el-checkbox-group v-model="data.checkbox"&gt;
                    &lt;el-checkbox value="1"&gt;抽烟&lt;/el-checkbox&gt;
                    &lt;el-checkbox value="2"&gt;喝酒&lt;/el-checkbox&gt;
                    &lt;el-checkbox value="3"&gt;烫头&lt;/el-checkbox&gt;
                &lt;/el-checkbox-group&gt;
            &lt;/el-form-item&gt;

            &lt;el-form-item label="生日"&gt;
                &lt;el-date-picker v-model="data.date" type="date" 
                                value-format="YYYY-MM-DD">&lt;/el-date-picker&gt;
            &lt;/el-form-item&gt;

            &lt;el-form-item label="学历"&gt;
                &lt;el-select v-model="data.select" placeholder="请选择"&gt;
                    &lt;el-option value="1" label="学士"&gt;&lt;/el-option&gt;
                    &lt;el-option value="2" label="硕士"&gt;&lt;/el-option&gt;
                    &lt;el-option value="3" label="博士"&gt;&lt;/el-option&gt;
                &lt;/el-select&gt;
            &lt;/el-form-item&gt;

            &lt;el-form-item label="选择语言"&gt;
                &lt;el-select v-model="data.multipleSelect" placeholder="请选择" multiple&gt;
                    &lt;el-option value="1" label="java"&gt;&lt;/el-option&gt;
                    &lt;el-option value="2" label="python"&gt;&lt;/el-option&gt;
                    &lt;el-option value="3" label="go"&gt;&lt;/el-option&gt;
                &lt;/el-select&gt;
            &lt;/el-form-item&gt;

            &lt;el-form-item label="简介"&gt;
                &lt;el-input type="textarea" v-model="data.textarea" :rows="10"&gt;&lt;/el-input&gt;
            &lt;/el-form-item&gt;

            &lt;el-form-item&gt;
                &lt;el-button type="primary" @click="add"&gt;保存&lt;/el-button&gt;
                &lt;el-button @click="reset"&gt;重置&lt;/el-button&gt;
            &lt;/el-form-item&gt;
        &lt;/el-form&gt;
    &lt;/el-dialog&gt;
&lt;/template&gt;
&lt;script setup lang="ts" name="App"&gt;
    import { ref } from 'vue';

    const data = ref({
        name: 'jack',
        radio: '0',
        checkbox: ['1', '2'],
        date: '',
        select: '1',
        multipleSelect: ['1','2'],
        textarea: 'Welcome to One Master Study IT!'
    });

    const add = () => {
        console.log('data.value:', data.value);
    }

    const reset = () => {
        data.value = {
            name: '',
            radio: '',
            checkbox: [],
            date: '',
            select: '',
            multipleSelect: [],
            textarea: ''
        };
    }

    const dialog = ref(false);

    const dialogClose = () => {
        console.log('关闭');
    }
&lt;/script&gt;
```



效果如下：

![](/images/3b982f307c776c69.png)

# 分页
![](/images/95f67f0f8154959b.jpeg)

```vue
&lt;template&gt;
    &lt;h3&gt;page-size: 每页显示记录条数&lt;/h3&gt;
    &lt;h3&gt;total:总记录数&lt;/h3&gt;
    &lt;h3&gt;layout布局方式：prev 上一页 pager 分页 next 下一页&lt;/h3&gt;
    &lt;el-pagination layout="prev, pager, next" :page-size="10" :total="50"&gt;&lt;/el-pagination&gt;

    &lt;h3&gt;backgroud：显示背景&lt;/h3&gt;
    &lt;el-pagination layout="prev, pager, next" :page-size="10" :total="50" background&gt;&lt;/el-pagination&gt;

    &lt;h3&gt;layout='total': 显示总数&lt;/h3&gt;
    &lt;el-pagination layout="prev, pager, next, total" :page-size="10" :total="50" background&gt;&lt;/el-pagination&gt;

    &lt;h3&gt;layout='jumper': 显示跳转&lt;/h3&gt;
    &lt;el-pagination layout="prev, pager, next, jumper, total" :page-size="10" :total="50" background&gt;&lt;/el-pagination&gt;

    &lt;h3&gt;事件绑定&lt;/h3&gt;
    &lt;el-pagination layout="prev, pager, next" :page-size="10" :total="50" @current-change='currentChange'&gt;&lt;/el-pagination&gt;
&lt;/template&gt;
&lt;script lang="ts" name="App" setup&gt;
    const currentChange = (val: number)=>{
        console.log('pageNo:', val);
    }
&lt;/script&gt;
```



效果：

![](/images/21255428940a2d54.png)



完整的分页组件：

```vue
&lt;template&gt;
  
    &lt;h3&gt;完整功能分页&lt;/h3&gt;
    &lt;el-pagination
      v-model:page-size="pageSize"
      v-model:current-page="currentPage"
      :page-sizes="pageSizeOptions"
      :total="total"
      :layout="layout"
      background
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
    
    
      当前页码：{{ currentPage }}，每页条数：{{ pageSize }}
    
  
&lt;/template&gt;

&lt;script setup lang="ts"&gt;
import { ref } from 'vue'

// 数据
const total = ref(150)
const currentPage = ref(1)
const pageSize = ref(10)

// 配置
const pageSizeOptions = ref([10, 20, 50, 100])
const layout = ref('sizes, prev, pager, next, jumper, total')

// 事件处理
const handleSizeChange = (val: number) => {
  console.log(`每页 ${val} 条`)
  // 这里可以重新请求数据
  fetchData()
}

const handleCurrentChange = (val: number) => {
  console.log(`当前页: ${val}`)
  fetchData()
}

const fetchData = () => {
  console.log(`请求数据：页码=${currentPage.value}, 每页=${pageSize.value}`)
  // 实际项目中的 API 请求
}
&lt;/script&gt;

&lt;style scoped&gt;
.pagination-demo {
  padding: 20px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  margin: 20px 0;
}

.info {
  margin-top: 15px;
  color: #606266;
  font-size: 14px;
}
&lt;/style&gt;
```

# 表格
![](/images/95f67f0f8154959b.jpeg)

```vue
&lt;template&gt;
    &lt;h3&gt;表格&lt;/h3&gt;
    &lt;!-- border 添加边框效果 --&gt;
    &lt;!-- height 设置表格高度，如果数据无法全部展示，会显示滚动条展示 --&gt;
    &lt;el-table :data="dataList" style="width: 800px;" border height="120"&gt;

        &lt;!-- 在表格最左侧添加多选框 --&gt;
        &lt;el-table-column type="selection" width="55"&gt;&lt;/el-table-column&gt;

        &lt;el-table-column prop="id" label="编号" width="80"&gt;&lt;/el-table-column&gt;
        &lt;el-table-column prop="name" label="姓名"&gt;&lt;/el-table-column&gt;
        &lt;el-table-column prop="age" label="年龄"&gt;&lt;/el-table-column&gt;
        &lt;el-table-column prop="birth" label="生日" width="300"&gt;&lt;/el-table-column&gt;
    &lt;/el-table&gt;

    &lt;h3&gt;按钮&lt;/h3&gt;
    &lt;!-- 批量删除按钮 --&gt;
    &lt;el-button type="danger" @click="del"&gt;删除&lt;/el-button&gt;
  
    &lt;!-- 表格组件 --&gt;
    &lt;!-- :data - 绑定的数据源 --&gt;
    &lt;!-- @selection-change - 勾选框变化事件，用于获取选中行 --&gt;
    &lt;el-table :data="dataList" style="width: 900px; margin: 3px 0;" border @selection-change="selected"&gt;
      
      &lt;!-- 选择列：type="selection" 添加勾选框 --&gt;
      &lt;el-table-column type="selection" width="55"&gt;&lt;/el-table-column&gt;
      
      &lt;!-- 数据列：prop 对应 dataList 中对象的属性名 --&gt;
      &lt;el-table-column prop="id" label="编号" width="80"&gt;&lt;/el-table-column&gt;
      &lt;el-table-column prop="name" label="姓名"&gt;&lt;/el-table-column&gt;
      &lt;el-table-column prop="age" label="年龄"&gt;&lt;/el-table-column&gt;
      &lt;el-table-column prop="birth" label="生日" width="300"&gt;&lt;/el-table-column&gt;
      
      &lt;!-- 操作列--&gt;
      &lt;el-table-column label="操作" width="150"&gt;
        &lt;!-- 使用 template 插槽自定义列内容 --&gt;
        &lt;!-- #default="currentRow" 获取当前行的数据 --&gt;
        &lt;!-- currentRow.$index: 当前行索引 --&gt;
        &lt;!-- currentRow.row: 当前行的数据对象 --&gt;
        &lt;template #default="currentRow"&gt;
          &lt;!-- 编辑按钮：传入当前行索引和数据 --&gt;
          &lt;el-button size="small" type="primary" @click="edit(currentRow.$index, currentRow.row)"&gt;编辑&lt;/el-button&gt;
          &lt;!-- 删除按钮：可添加点击事件处理当前行删除 --&gt;
          &lt;el-button type="danger" size="small"&gt;删除&lt;/el-button&gt;
        &lt;/template&gt;
      &lt;/el-table-column&gt;
      
    &lt;/el-table&gt;

&lt;/template&gt;
&lt;script lang="ts" name="App" setup&gt;
    import { reactive } from 'vue';

    const dataList = reactive([
        {id: '1', name: '张三', age: 21, birth: '2000-10-11'},
        {id: '2', name: '李四', age: 22, birth: '2001-10-11'},
        {id: '3', name: '王五', age: 23, birth: '2002-10-11'},
        {id: '4', name: '赵六', age: 24, birth: '2003-10-11'},
        {id: '5', name: '老杜', age: 25, birth: '2000-10-11'}
    ]);

    // 参数val就是被选中的那些行对应的数据
    let idArr: object[] = [];
    const selected = (vals: any) => {
        console.log(vals);
        idArr = [];
        vals.forEach((val: object) => {
            idArr.push(val);
        });
    }

    const del = () => {
        console.log(idArr);
    }

    const edit = (index: number, row: any) => {
        console.log(index, row);
    }
&lt;/script&gt;
```

效果：

![](/images/e85631145324ec3f.png)

# 按需导入+自动导入
**按需导入是指****只导入****项目中实际用到的组件，而不是导入整个 Element Plus 库，这样可以显著减小打包体积。**

**另外，以下我们也设置了自动导入，这样在开发中也不需要手动编写 import 语句了。**

![](/images/95f67f0f8154959b.jpeg)

1. 如果按需导入，则需要安装以下插件：

```bash
npm i -D unplugin-vue-components unplugin-auto-import
npm i -D unplugin-icons
```

2. main.ts 代码恢复

```typescript
import { createApp } from 'vue'
import App from './App.vue'
const app = createApp(App)
app.mount('#app')
```

3. 配置 `vite.config.ts`

以下配置了 Element Plus 组件、Vue API 和图标的自动按需导入，让你写代码时无需手动 import。

```typescript
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import AutoImport from "unplugin-auto-import/vite";
import Components from "unplugin-vue-components/vite";
import vueDevTools from 'vite-plugin-vue-devtools'
import { ElementPlusResolver } from "unplugin-vue-components/resolvers";
import Icons from "unplugin-icons/vite";
import IconsResolver from "unplugin-icons/resolver";

export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
    AutoImport({
      imports: ["vue"],
      resolvers: [ElementPlusResolver()],
      dts: "src/auto-imports.d.ts",
    }),
    Components({
      resolvers: [
        ElementPlusResolver(),
        IconsResolver({
          enabledCollections: ["ep"],
          //prefix: "i" //通过它可以自定义前缀
        }),
      ],
      dts: "src/components.d.ts",
    }),
    Icons({
      autoInstall: true,
      scale: 1,
    }),
  ],
});

```

3. 使用图标时，前缀需要添加：`i-ep-`或 `IEp`或 `iEp`（`**i-ep-**`** 是 **`**unplugin-icons**`** 的约定前缀。**固定写法，不过可以修改以上的配置来设置前缀）

```vue
&lt;template&gt;
    &lt;el-button @click="openMsg"&gt;消息&lt;/el-button&gt;
    &lt;el-button @click="openConfirm"&gt;确认框&lt;/el-button&gt;
    &lt;el-button @click="openNotify"&gt;通知&lt;/el-button&gt;
    &lt;el-button @click="openNotify2"&gt;通知2&lt;/el-button&gt;

    &lt;h3&gt;图标&lt;/h3&gt;
    &lt;!-- 使用 `i-ep-` 前缀的图标名称 --&gt;
    &lt;el-icon&gt;&lt;i-ep-plus /&gt;&lt;/el-icon&gt;


    &lt;el-icon&gt;&lt;i-ep-delete /&gt;&lt;/el-icon&gt;


    &lt;el-icon&gt;&lt;i-ep-edit /&gt;&lt;/el-icon&gt;


    &lt;el-icon&gt;&lt;i-ep-search /&gt;&lt;/el-icon&gt;


    &lt;el-icon&gt;&lt;i-ep-loading /&gt;&lt;/el-icon&gt;


    &lt;el-icon class="is-loading"&gt;&lt;i-ep-loading /&gt;&lt;/el-icon&gt;



    &lt;h3&gt;图标的尺寸和颜色属性&lt;/h3&gt;
    &lt;el-icon size="20" color="red"&gt;&lt;i-ep-search /&gt;&lt;/el-icon&gt;



    &lt;h3&gt;按钮与图标组合&lt;/h3&gt;
    &lt;el-button type="primary"&gt;
        &lt;el-icon&gt;&lt;i-ep-search /&gt;&lt;/el-icon&gt;
        搜索
    &lt;/el-button&gt;
    &lt;h3&gt;输入框&lt;/h3&gt;
    &lt;el-input v-model="username" placeholder="请输入用户名"&gt;&lt;/el-input&gt;
&lt;/template&gt;

&lt;script lang='ts' setup name="App"&gt;
  
let username = ref('jackson');

function openMsg() {
    return ElMessage({
        type: 'success',
        message: '极课未来', 
        showClose: true
    });
}

function openConfirm() {
    return ElMessageBox.confirm('确认删除？', '标题', {
        type: 'warning',
        confirmButtonText: '确认',
        cancelButtonText: '取消'
    }).then(() => {
        console.log('确认');
    }).catch(() => {
        console.log('取消');
    });
}

function openNotify() {
    return ElNotification({
        title: "say hello",
        message: 'Welcome to OneMaster',
        duration: 3000
    });
}

function openNotify2() {
    return ElNotification({
        title: 'say hello',
        message: 'Welcome to OneMaster',
        duration: 3000,
        type: 'success',
        position: 'bottom-right'
    });
}
&lt;/script&gt;
```



大家掌握以上内容之后基本上是可以应付日常管理系统界面的开发了！！！
