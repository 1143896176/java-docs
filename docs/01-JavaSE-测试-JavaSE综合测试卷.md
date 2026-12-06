---
title: "JavaSE综合测试卷"
---

**考试时间：3小时**  
**总分：100分**

#  选择题（每题2分，共20题，共40分）
## 程序输出结果是？
```java
String s1 = "Hello";
String s2 = new String("Hello");
String s3 = "Hel" + "lo";
String s4 = "Hel";
String s5 = s4 + "lo";

System.out.println(s1 == s2);
System.out.println(s1 == s3);
System.out.println(s1 == s5);
System.out.println(s1.equals(s2));
```

输出结果正确的是：  
A) false, false, true, true  
B) false, true, false, true  
C) true, false, true, false  
D) false, true, true, true

## 程序输出结果是？
```java
class A {
    public void print() {
        System.out.println("A");
    }
}

class B extends A {
    public void print() {
        System.out.println("B");
    }
    
    public void test() {
        super.print();
        ((A) this).print();
    }
}

public class Main {
    public static void main(String[] args) {
        new B().test();
    }
}
```

输出结果：  
A) A, A  
B) A, B  
C) B, B  
D) B, A

## 程序的输出结果是？
```java
public class ExceptionTest {
    public static String test() {
        try {
            System.out.println("try");
            throw new RuntimeException();
        } catch (Exception e) {
            System.out.println("catch");
            return "return from catch";
        } finally {
            System.out.println("finally");
            return "return from finally";
        }
    }
    
    public static void main(String[] args) {
        System.out.println(test());
    }
}
```

输出结果：  
A) try, catch, finally, return from catch  
B) try, catch, finally, return from finally  
C) try, catch, return from catch  
D) 编译错误

## 这段代码会？
```java
List&lt;Integer&gt; list = new ArrayList<>();
list.add(1);
list.add(2);
list.add(3);
list.add(4);

for (Integer num : list) {
    if (num % 2 == 0) {
        list.remove(num);
    }
}
```

A) 正常执行，list变为[1, 3]  
B) 抛出ConcurrentModificationException  
C) 正常执行，list变为[1]  
D) 无限循环

## 这段代码会？
```java
public class VisibilityTest {
    private static boolean flag = true;
    
    public static void main(String[] args) throws InterruptedException {
        Thread thread = new Thread(() -> {
            while (flag) {
                // 空循环
            }
            System.out.println("Thread stopped");
        });
        
        thread.start();
        Thread.sleep(1000);
        flag = false;
        System.out.println("Main set flag to false");
    }
}
```

A) 1秒后正常停止  
B) 可能永远不会停止  
C) 立即停止  
D) 抛出异常

## 输出结果是？
```java
public class BoxingTrap {
    public static void main(String[] args) {
        Integer a = 100;
        Integer b = 100;
        Integer c = 200;
        Integer d = 200;
        
        System.out.println(a == b);
        System.out.println(c == d);
        System.out.println(a.equals(b));
        System.out.println(c.equals(d));
    }
}
```

输出结果：  
A) true, true, true, true  
B) true, false, true, true  
C) false, false, true, true  
D) true, false, false, true

## 输出结果是？
```java
public class LambdaTrap {
    private String value = "outer";
    
    public void test() {
        String value = "inner";
        Runnable r = () -> System.out.println(this.value);
        r.run();
    }
    
    public static void main(String[] args) {
        new LambdaTrap().test();
    }
}
```

输出结果：  
A) inner  
B) outer  
C) null  
D) 编译错误

## 这段代码会？
```java
List&lt;String&gt; list = Arrays.asList("a", "b", "c");
Stream&lt;String&gt; stream = list.stream();

stream.forEach(System.out::print);
stream.forEach(System.out::print);
```

A) 输出"abcabc"  
B) 抛出IllegalStateException  
C) 输出"abc"  
D) 编译错误

## 这段代码会？
```java
public class ReflectionTrap {
    private String secret = "confidential";
    
    public static void main(String[] args) throws Exception {
        ReflectionTrap obj = new ReflectionTrap();
        Field field = ReflectionTrap.class.getDeclaredField("secret");
        
        field.set(obj, "hacked");
        System.out.println(obj.secret);
    }
}
```

A) confidential  
B) hacked  
C) 抛出IllegalAccessException  
D) 编译错误

## 这段代码的输出结果是？
```java
@Inherited
@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@interface MyAnnotation {
    String value();
}

@MyAnnotation("parent")
class Parent {}

class Child extends Parent {}

public class AnnotationTrap {
    public static void main(String[] args) {
        System.out.println(Child.class.isAnnotationPresent(MyAnnotation.class));
    }
}
```

A) false  
B) true  
C) 抛出异常  
D) 编译错误

## 程序输出结果是？
```java
public class TryWithResourceTrap {
    static class Resource implements AutoCloseable {
        public void close() {
            System.out.print("close ");
            throw new RuntimeException("from close");
        }
    }
    
    public static void main(String[] args) {
        try (Resource r = new Resource()) {
            throw new RuntimeException("from try");
        } catch (Exception e) {
            System.out.print(e.getMessage());
        }
    }
}
```

A) from try  
B) close from try  
C) from close  
D) close from close  

## 这段代码会？
```java
public class DoubleNaN {
    public static void main(String[] args) {
        double d1 = 0.0 / 0.0;
        double d2 = 0.0 / 0.0;
        
        System.out.println(d1 == d2);
        System.out.println(Double.compare(d1, d2) == 0);
    }
}
```

A) false, false  
B) false, true  
C) true, false  
D) true, true

## 程序输出结果是？
```java
public class StaticInitialization {
    private static StaticInitialization instance = new StaticInitialization();
    private static int x = 5;
    private int y = x;
    
    public StaticInitialization() {
        System.out.println("x=" + x + ", y=" + y);
    }
    
    public static void main(String[] args) {
        new StaticInitialization();
    }
}
```

A) x=5, y=5 两次  
B) x=0, y=0 然后 x=5, y=5  
C) x=0, y=0 两次  
D) x=5, y=0 然后 x=5, y=5

## 这段代码会？
```java
public class MethodReference {
    public static void main(String[] args) {
        List&lt;String&gt; list = Arrays.asList("a", "b", "c");
        list.forEach(System.out::println);
        
        // 下面这行会怎样？
        MethodReference::nonStaticMethod;
    }
    
    public void nonStaticMethod(String s) {
        System.out.println(s);
    }
}
```

A) 正常输出abc  
B) 编译错误  
C) 运行时报错  
D) 输出abc然后编译错误

## 程序输出结果是？
```java
public class GenericErasure {
    public void method(List&lt;String&gt; list) {
        System.out.println("String");
    }
    
    public void method(List&lt;Integer&gt; list) {
        System.out.println("Integer");
    }
    
    public static void main(String[] args) {
        new GenericErasure().method(new ArrayList<>());
    }
}
```

A) String  
B) 编译错误  
C) Integer  
D) 运行时报错

## 这段代码会？
```java
public class ThreadLocalTrap {
    private static ThreadLocal&lt;Integer&gt; threadLocal = new ThreadLocal<>();
    
    public static void main(String[] args) {
        threadLocal.set(1);
        
        Thread thread = new Thread(() -> {
            System.out.println(threadLocal.get());
        });
        
        thread.start();
    }
}
```

A) 输出1  
B) 输出null  
C) 编译错误  
D) 运行时报错

## 程序输出结果是？
```java
public class EnumTrap {
    enum Color {
        RED, GREEN;
        
        Color() {
            System.out.print(name() + " ");
        }
    }
    
    public static void main(String[] args) {
        System.out.print("Start ");
        Color color = Color.RED;
        System.out.print("End");
    }
}
```

A) Start RED End  
B) Start RED GREEN End  
C) RED GREEN Start End  
D) Start End

## 这段代码会？
```java
public class VarArgsTrap {
    public static void method(int... nums) {
        System.out.println("varargs");
    }
    
    public static void method(int num) {
        System.out.println("single");
    }
    
    public static void main(String[] args) {
        method();
        method(1);
        method(1, 2);
    }
}
```

A) varargs, varargs, varargs  
B) varargs, single, varargs  
C) 编译错误  
D) 运行时报错

## 程序输出结果是？
```java
public class BitOperation {
    public static void main(String[] args) {
        int x = Integer.MIN_VALUE;
        System.out.println(x);
        System.out.println(-x);
        System.out.println(Math.abs(x));
    }
}
```

A) -2147483648, 2147483647, 2147483647  
B) -2147483648, -2147483648, -2147483648  
C) -2147483648, 2147483647, -2147483648  
D) -2147483648, -2147483648, 2147483647

## 这段代码会？
```java
public class OptionalTrap {
    public static void main(String[] args) {
        Optional&lt;String&gt; optional = Optional.of("hello");
        optional = optional.filter(s -> s.startsWith("x"));
        
        System.out.println(optional.orElse("world"));
        
        // 下面这行会？
        Optional.of(null);
    }
}
```

A) 输出world然后输出null  
B) 输出world然后抛出异常  
C) 输出hello然后抛出异常  
D) 编译错误

# 编程题：实现一个对象转换工具（60 分）
## 题目描述
实现一个简单的对象转换工具，根据注解配置，把 `User` 对象转换为 `UserVO` 对象。

## 实体类定义
```java
class User {
    private String name;
    private int age;
    private String email;
    private String password;
    // getter/setter 略
}

class UserVO {
    private String userName;
    private int userAge;
    private String contact;
    private String pwd;
    // getter/setter 略
}
```

## 注解定义
```java
@Target(ElementType.FIELD)
@Retention(RetentionPolicy.RUNTIME)
@interface FieldMap {
    String source();      // 源对象中的字段名
    boolean ignore() default false;  // 是否忽略该字段
}
```

在 `UserVO` 上使用注解：

```java
class UserVO {
    @FieldMap(source = "name")
    private String userName;
    
    @FieldMap(source = "age")
    private int userAge;
    
    @FieldMap(source = "email")
    private String contact;
    
    @FieldMap(source = "password")
    private String pwd;
}
```

## 需要实现的功能
1. **单对象转换**：

```java
UserVO vo = converter.convert(user, UserVO.class);
```

    - 利用反射读取 `UserVO` 的所有字段上的 `@FieldMap` 注解。
    - 从 `User` 对象中找到对应的字段值（通过反射 getter 或直接访问字段）。
    - 赋值给 `UserVO` 的对应字段。
2. **批量转换**：

```java
List&lt;UserVO&gt; voList = converter.convertList(userList, UserVO.class);
```

使用 Stream API 实现。

3. **字段忽略**：如果某个字段上注解标记 `ignore = true`，则跳过该字段不转换。
4. **类型兼容**：支持基本类型与包装类型自动转换（如 int ↔ Integer，String 赋值给 String）。
5. **缓存优化**：把每个类的字段映射关系缓存起来（用 `Map<Class<?>, Map<Field, String>>`），避免每次转换都重新反射解析。

## 示例运行效果
```java
User user = new User("张三", 25, "zhang@qq.com", "123456");
UserVO vo = converter.convert(user, UserVO.class);
System.out.println(vo.getUserName());  // 张三
System.out.println(vo.getUserAge());   // 25
System.out.println(vo.getContact());   // zhang@qq.com
System.out.println(vo.getPwd());       // 123456
```

## 要求使用的技术点
+ 反射：获取字段、读取注解、动态赋值
+ 注解：定义并使用 `@Retention(RetentionPolicy.RUNTIME)`
+ 泛型：`<T, S> T convert(S source, Class<T> targetClass)`
+ Stream API：处理批量转换
+ 集合：缓存映射关系
