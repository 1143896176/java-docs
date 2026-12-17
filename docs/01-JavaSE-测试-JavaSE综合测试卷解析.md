---
title: "JavaSE综合测试卷解析"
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



<strong>解析：</strong>

即使将 `this` 转型为 `A`，实际对象仍然是 `B` 类型，所以调用的还是 `B` 的 `print()` 方法。只有使用 `super` 关键字才能显式调用父类方法。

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



<strong>解析：</strong>

+ **只有 finally 中有 return 语句时**才会覆盖之前的返回值
+ finally 中只是修改变量值，不会影响**已经暂存**的返回值拷贝

## 这段代码会？
```java
List<Integer> list = new ArrayList<>();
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



<strong>解析：</strong>

for each 迭代集合时不能使用集合的 remove 方法。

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
        flag = false; // 在主线程中修改了flag（这里修改的是工作内存，不是修改主存。）
        System.out.println("Main set flag to false");
    }
}
```

A) 1秒后正常停止  
B) 可能永远不会停止  
C) 立即停止  
D) 抛出异常



<strong>解析：</strong>  
**CPU 缓存一致性**

+ 每个线程可能在自己的 CPU 缓存中保存 flag 的副本
+ 主线程修改 flag 后，可能只更新了自己 CPU 的缓存
+ 子线程的 CPU 缓存中的旧值 true 没有被刷新

**JIT 编译器可能将循环优化为：JIT 编译器是 Java 运行时将热点代码编译成本地机器码的即时编译器，用来提升程序执行速度。**

```java
if (flag) {
    while (true) {
        // 无限循环
    }
}
```

<strong>解决方案：</strong>使用 volatile 关键字

```java
private static volatile boolean flag = true;
```

**volatile 保证：**

+ 可见性：一个线程的修改对其他线程立即可见
+ 禁止指令重排序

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



<strong>解析：</strong>Integer 提供了整数型常量池 [-128~127]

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



<strong>解析：</strong>

+ 因为 Lambda 表达式中的 `this` 指向的是创建 Lambda 的外部类实例，而不是方法内的局部变量。
+ **Lambda 没有自己的 this**，它继承外部作用域的 this。

## 这段代码会？
```java
List<String> list = Arrays.asList("a", "b", "c");
Stream<String> stream = list.stream();

stream.forEach(System.out::print);
stream.forEach(System.out::print);
```

A) 输出"abcabc"  
B) 抛出IllegalStateException  
C) 输出"abc"  
D) 编译错误



<strong>解析：</strong>已进行终止操作的的 stream 不能再用。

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



<strong>解析：</strong>

因为反射代码写在同一个类内部，所以可以访问本类的私有成员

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



<strong>解析：</strong>因为使用了@Inherited，所以@MyAnnotation 支持继承。

## 程序输出结果是？
```java
public class TryWithResourceTrap {
    static class Resource implements AutoCloseable {
        public void close() {
            System.out.print("close ");
            // 资源自动释放的close方法中出现异常会受到抑制。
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



<strong>解析：</strong> try-with-resources 会先执行 `close()` 方法，其中抛出的异常被抑制，只有 try 块中的原始异常被捕获。

## 这段代码会？
```java
public class DoubleNaN {
    public static void main(String[] args) {
        double d1 = 0.0 / 0.0; // NaN
        double d2 = 0.0 / 0.0; // NaN
        
        System.out.println(d1 == d2); // false
        System.out.println(Double.compare(d1, d2) == 0); // true
    }
}
```

A) false, false  
B) false, true  
C) true, false  
D) true, true



<strong>解析：</strong>NaN 与任何值（包括自己）用 `==` 比较都返回 false，但 `Double.compare()` 方法将两个 NaN 视为相等。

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



<strong>解析：</strong>静态初始化时第一次实例化因变量尚未赋值而输出 x=0,y=0，静态初始化完成后第二次实例化时变量已赋值故输出 x=5,y=5。

## 这段代码会？
```java
public class MethodReference {
    public static void main(String[] args) {
        List<String> list = Arrays.asList("a", "b", "c");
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



<strong>解析：</strong>lambda 表达式必须有上下文环境。

## 程序输出结果是？
```java
public class GenericErasure {
    public void method(List<String> list) {
        System.out.println("String");
    }
    
    public void method(List<Integer> list) {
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



<strong>解析：</strong> 泛型擦除后两个方法签名相同，构成方法重载冲突（方法重复了。）

## 这段代码会？
```java
public class ThreadLocalTrap {
    private static ThreadLocal<Integer> threadLocal = new ThreadLocal<>();
    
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



<strong>解析：</strong>ThreadLocal 只能保存住当前线程中的数据。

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



<strong>解析：</strong>每一个枚举值都是对象。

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



<strong>解析：</strong>空参数调用可变参数方法，单参数优先匹配单参方法，多参数调用可变参数方法。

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



<strong>解析：</strong>Integer.MIN_VALUE 取负和绝对值运算时发生整数溢出，结果仍为 Integer.MIN_VALUE

## 这段代码会？
```java
public class OptionalTrap {
    public static void main(String[] args) {
        Optional<String> optional = Optional.of("hello");
        optional = optional.filter(s -> s.startsWith("x"));
        
        System.out.println(optional.orElse("world"));
        
        // 下面这行会？
        // of 方法的作用是什么？必须返回有一个值的容器。该容器必须不能为空。
        Optional.of(null);
    }
}
```

A) 输出world然后输出null  
B) 输出world然后抛出异常  
C) 输出hello然后抛出异常  
D) 编译错误



<strong>解析：</strong>filter 条件不匹配返回空 Optional 所以输出 "world"，但 `Optional.of(null)` 直接抛空指针异常。
