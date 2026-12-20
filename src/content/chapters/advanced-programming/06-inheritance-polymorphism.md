---
title: 상속과 다형성
subject: advanced-programming
order: 6
summary: 상속의 접근 규칙, 생성과 소멸 순서, 가상 함수와 동적 바인딩, 추상 클래스와 가상 소멸자를 정리한다.
coverage: supplement
sources: []
---

## 이 단원에서 배울 것

- 기반 클래스와 파생 클래스의 관계, 접근 지정자에 따른 멤버 가시성을 설명할 수 있다.
- 파생 객체의 생성자와 소멸자 호출 순서를 추적할 수 있다.
- `virtual` 함수의 동적 바인딩과 추상 클래스, 가상 소멸자의 필요성을 설명할 수 있다.

## 핵심 개념

### 상속과 접근 규칙

도형 편집기에서 `Rect`, `Circle`, `Triangle` 클래스를 따로 만들면 이름, 색상, 좌표 같은 공통 속성과 처리 코드를 모든 클래스에 중복 작성해야 한다. 더 큰 문제는 "화면에 있는 모든 도형의 넓이 합을 구하라"는 기능을 짤 때 도형 종류마다 `if/switch` 분기가 끝없이 늘어난다는 점이다.

<div class="callout callout--def" data-label="정의">

<mark>**상속(inheritance)**</mark>은 공통 속성과 인터페이스를 <mark>기반 클래스(base class)</mark>에 모아 두고, 세부만 <mark>파생 클래스(derived class)</mark>에서 덧붙이게 한다.

</div>

```cpp
class Shape {
protected:
    string name;
public:
    Shape(string n) : name(n) {}
    virtual double area() const { return 0; }
    virtual ~Shape() {}
};

class Rect : public Shape {
    double w, h;
public:
    Rect(double w, double h) : Shape("rect"), w(w), h(h) {}
    double area() const override { return w * h; }
};
```

메모리 관점에서 `Rect` 객체 안에는 먼저 `Shape` 하위 객체(subobject: `name`, 그리고 가상 함수가 있으므로 `vptr`)가 자리 잡고, 그 바로 뒤에 `Rect`만의 멤버(`w`, `h`)가 이어져 배치된다.

즉 기반의 `private` 멤버도 메모리상으로는 파생 객체 내부에 <dfn>상속되어 존재</dfn>하지만, 문법상 접근이 막혀 파생 클래스 코드에서 이름을 직접 부를 수 없을 뿐이다. 기반의 `public`/`protected` 함수로 간접 접근한다.

상속 방식(`public`, `protected`, `private` 상속)에 따라 기반 멤버가 파생 클래스 외부와 내부에서 어떻게 보이는지는 다음과 같다.

<div class="callout callout--key" data-label="핵심">

| 기반 클래스의 멤버 권한 | `public` 상속 시 파생에서의 권한 | `protected` 상속 시 | `private` 상속 시 |
|---|---|---|---|
| `public` | `public` | `protected` | `private` |
| `protected` | `protected` | `protected` | `private` |
| `private` | 파생에서 직접 접근 불가 | 파생에서 직접 접근 불가 | 파생에서 직접 접근 불가 |

</div>

객체지향 설계에서는 대부분 <mark>public 상속</mark>을 쓴다. "`Rect`는 `Shape`의 일종이다"라는 <mark>is-a</mark> 계약이라, `Shape`이 필요한 자리에 `Rect`를 넣을 수 있다(리스코프 치환 원칙). 반면 `private` 상속은 단순히 구현을 빌려 쓰는 용도(has-a에 가까움)이며 보통 상속 대신 멤버 객체로 포함하는 합성이 권장된다.

<aside class="supplement">

**보충 설명.** 이 단원은 제공된 과제 범위 밖이라 교과 순서에 따라 새로 작성했다.

</aside>

### 생성과 소멸 순서

파생 객체의 생성자는 기반 부분이 먼저 완전히 준비된 뒤에야 자신의 멤버를 안전하게 초기화할 수 있다. 그래서 생성은 항상 <mark>기반에서 파생</mark>으로 가고, 소멸은 반대로 <mark>파생에서 기반</mark>으로 역순이다.

1. <dfn>생성 순서</dfn>: `기반 클래스 생성자 -> 파생의 멤버 객체 생성자(선언 순) -> 파생 클래스 생성자 본문`
2. <dfn>소멸 순서</dfn>: `파생 클래스 소멸자 본문 -> 파생의 멤버 객체 소멸자(역순) -> 기반 클래스 소멸자`

만약 파생 생성자의 초기화 리스트에서 기반 생성자를 명시하지 않으면 컴파일러는 자동으로 <dfn>기반 클래스의 기본 생성자</dfn>를 호출한다.

위 `Shape`처럼 매개변수 있는 생성자 `Shape(string n)`만 정의되어 기본 생성자가 없을 때는, `Rect(double w, double h) : Shape("rect"), w(w), h(h) {}`처럼 파생 생성자의 초기화 리스트에서 기반 생성자를 반드시 명시적으로 호출해야 한다. 그렇지 않으면 컴파일 오류가 발생한다.

<aside class="supplement">

**보충 설명.** 멤버 객체가 있으면 기반, 멤버, 파생 본문 순으로 생성된다.

</aside>

### 가상 함수와 동적 바인딩

`public` 상속 관계에서는 파생 객체의 주소를 기반 클래스 포인터나 참조에 담을 수 있다(`Shape *s = new Rect(2, 3);`). 이를 <mark>업캐스팅(upcasting)</mark>이라 하며, 형 변환을 따로 쓰지 않아도 된다. 이때 `s->area()`를 호출하면 `Shape::area()`와 `Rect::area()` 중 어느 쪽이 실행될까?

<figure class="viz" data-viz="flow">
<p class="viz-title">그림. 가상 함수 호출 경로</p>
<div class="viz-stage">
<ol class="viz-flow">
<li><b>객체</b><span>vptr 보관</span></li>
<li><b>vtable</b><span>가상 함수 주소 표</span></li>
<li><b>함수</b><span>실제 형의 구현</span></li>
</ol>
</div>
<figcaption>virtual 함수는 실행 시 객체의 실제 형으로 vtable을 거쳐 호출된다(동적 바인딩). 생성은 Base에서 Derived로, 소멸은 역순이다. 기반 클래스 포인터로 지우려면 소멸자를 virtual로 둔다.</figcaption>
</figure>

C++은 함수의 `virtual` 유무에 따라 두 가지 바인딩 전략을 제공한다.

| 구분 | 정적 바인딩 (Static / Early Binding) | 동적 바인딩 (Dynamic / Late Binding) |
|---|---|---|
| 조건 | `virtual` 키워드 없음 (기본값) | 기반 클래스 함수에 `virtual` 선언 |
| 결정 시점 | 컴파일 시점 | 실행 시점 (런타임) |
| 판단 기준 | 포인터/참조의 <dfn>선언된 형식</dfn> (`Shape*`) | 포인터가 가리키는 <dfn>실제 객체의 형식</dfn> (`Rect`) |
| 구현 메커니즘 | 고정 주소로 직접 호출 | 객체의 숨은 포인터 `vptr` → 클래스별 `vtable` 조회 후 간접 호출 |
| 성능 및 용도 | 오버헤드 없음, 일반 연산 | 약간의 간접 참조 비용, 다형성(확장 가능한 설계) |

<dfn>vtable과 vptr의 동작 원리</dfn>: 가상 함수가 하나라도 있는 클래스마다 컴파일러는 그 함수들의 주소를 담은 <mark>가상 함수 테이블(vtable)</mark>을 정적 메모리에 하나씩 만든다.

예를 들어 `Shape`의 vtable에는 `&Shape::area`가, `Rect`의 vtable에는 오버라이딩된 `&Rect::area`가 들어 있다. 객체가 생길 때 앞부분에 숨은 포인터 <mark>vptr</mark>이 들어가 자기 클래스의 vtable을 가리킨다.

`s->area()`가 실행되면 CPU는 `s`가 가리키는 객체의 `vptr`을 따라 `Rect`의 vtable을 조회하고, 그 슬롯에 적힌 `Rect::area`를 호출한다.

```cpp
Shape *s = new Rect(2, 3);
cout << s->area();   // virtual이면 vtable 조회 -> Rect::area() -> 6, 비가상이면 Shape::area() -> 0
delete s;            // ~Shape()가 virtual이어야 ~Rect() -> ~Shape() 순으로 완전 해제
```

- <dfn>오버라이딩(overriding)과 `override` 키워드</dfn>: 파생 클래스가 기반의 가상 함수를 <dfn>이름, 매개변수 목록, `const` 여부까지 동일한 시그니처</dfn>로 재정의하는 것이다. 만약 파생 클래스에서 실수로 `const`를 빼먹거나 매개변수 타입을 다르게 적으면 오버라이딩이 아니라 전혀 별개의 새 함수가 만들어져 다형성이 조용히 깨진다. C++11의 `override` 키워드를 붙여 두면 시그니처가 기반과 1글자라도 어긋날 때 컴파일러가 즉시 오류로 잡아 주므로 항상 붙이는 것이 좋다.
- <dfn>오버로딩 vs 오버라이딩</dfn>: 오버로딩은 <dfn>같은 범위(클래스)</dfn> 안에서 이름만 같고 매개변수가 다른 함수를 여럿 두는 것(정적 결정)이고, 오버라이딩은 <dfn>상속 관계</dfn>에서 같은 시그니처의 가상 함수를 파생 클래스가 덮어쓰는 것(동적 결정)이다.
- <dfn>순수 가상 함수와 추상 클래스</dfn>: `virtual double area() const = 0;`처럼 `= 0`을 붙이면 "기반에서는 구현을 제공하지 않고, 파생 클래스가 반드시 구현하도록 강제하는 계약"이 된다. 순수 가상 함수가 하나라도 있으면 <mark>추상 클래스(abstract class)</mark>가 되어 `Shape s;`처럼 객체를 직접 만들 수 없다. `Shape*` 포인터와 참조 선언은 가능하고, 순수 가상 함수를 모두 구현한 구체 파생 클래스만 인스턴스를 만들 수 있다.
- <dfn>가상 소멸자(`virtual ~Shape()`)</dfn>: `Shape *s = new Rect(2, 3); delete s;`에서 `~Shape()`가 `virtual`이 아니면 정적 바인딩이 일어나 `~Shape()`만 호출되고 `~Rect()`는 호출되지 않는다. 만약 `Rect`가 동적 배열이나 파일 핸들을 들고 있었다면 그대로 누수가 발생한다. 그래서 <mark>상속할 기반 클래스의 소멸자는 virtual</mark>이어야 한다.

<aside class="supplement">

**보충 설명.** 가상 함수 호출은 객체 안의 숨은 포인터(vptr)가 가리키는 함수 표(vtable)를 거치므로 일반 호출보다 약간 느리다.

</aside>

## 풀이 예제

### 예제 1: 상속 계층의 생성·소멸 순서 추적

<div class="callout callout--ex" data-label="풀이">

```cpp
struct A {
    A() { cout << "A+ "; }
    virtual ~A() { cout << "A- "; }
};
struct B : A {
    B() { cout << "B+ "; }
    ~B() override { cout << "B- "; }
};
int main() { B b; }
```

1. `B b;` 생성 시작: 파생 `B` 본문을 실행하기 전에 기반 `A`의 생성자가 먼저 실행 → `A+ ` 출력.
2. 이어서 `B`의 생성자 본문 실행 → `B+ ` 출력.
3. `main` 종료로 `b` 소멸 시작: 파생 `B`의 소멸자가 먼저 실행 → `B- ` 출력.
4. 마지막으로 기반 `A`의 소멸자 실행 → `A- ` 출력.
- 최종 출력: `A+ B+ B- A- `

</div>

### 예제 2: 정적 바인딩과 동적 바인딩의 혼합 추적

<div class="callout callout--ex" data-label="풀이">

```cpp
struct X {
    virtual void f() { cout << "X"; }   // 가상 함수 -> 동적 바인딩
    void g()         { cout << "X"; }   // 비가상 함수 -> 정적 바인딩
    virtual ~X() = default;
};
struct Y : X {
    void f() override { cout << "Y"; }
    void g()          { cout << "Y"; }  // 오버라이딩이 아니라 이름 가림(hiding)
};

int main() {
    X *p = new Y;
    p->f();
    p->g();
    delete p;
}
```

- `p`의 정적 타입(포인터 선언 형식)은 `X*`이고, 동적 타입(실제 힙 객체 형식)은 `Y`다.
- `p->f()`: `X::f`가 `virtual`이므로 실행 시점에 `Y`의 vtable을 조회해 `Y::f()` 호출 → `Y` 출력.
- `p->g()`: `X::g`가 비가상이므로 컴파일 시점에 포인터 타입 `X*`만 보고 `X::g()`로 고정 → `X` 출력.
- 최종 출력은 `YX`다.

</div>

### 예제 3: 추상 클래스를 활용한 다형성 확장

<div class="callout callout--ex" data-label="풀이">

```cpp
class Shape {
public:
    virtual double area() const = 0;
    virtual ~Shape() = default;
};
class Rect : public Shape {
    double w, h;
public:
    Rect(double w, double h) : w(w), h(h) {}
    double area() const override { return w * h; }
};
class Circle : public Shape {
    double r;
public:
    Circle(double r) : r(r) {}
    double area() const override { return 3.14 * r * r; }
};

double totalArea(const vector<Shape*> &shapes) {
    double sum = 0;
    for (const Shape *s : shapes) sum += s->area();  // 각 객체의 실제 area() 동적 호출
    return sum;
}
```

`shapes`에 `Rect(2, 3)`(넓이 6), `Rect(1, 4)`(넓이 4), `Circle(2)`(넓이 12.56)을 넣으면 `totalArea`는 `22.56`을 계산한다. 나중에 `Triangle`이나 `Trapezoid` 클래스를 새로 추가해도 `totalArea` 함수 코드는 단 한 줄도 고칠 필요가 없다. 이것이 다형성과 개방-폐쇄 원칙(OCP)의 핵심 이점이다.

</div>

<aside class="supplement">

보충 설명. 세 예제 모두 새로 만든 값이다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **가상 소멸자 누락**: `Base *p = new Derived; delete p;`에서 `~Base()`에 `virtual`이 없으면 `~Derived()`가 건너뛰어져 자원 누수 및 미정의 동작이 발생한다.
- **`virtual` 없는 재정의와 `override` 생략**: 기반에 `virtual`이 없거나 시그니처(`const` 등)가 살짝 다르면 오버라이딩이 아니라 이름 가림(hiding)이 되어 기반 포인터 호출 시 다형성이 동작하지 않는다. 파생 쪽에 반드시 `override`를 붙여 컴파일러 검증을 받는다.
- **객체 슬라이싱 (Object Slicing)**: `Shape s = Rect(2, 3);`처럼 포인터나 참조가 아니라 **값(value)**으로 업캐스팅하면, `Shape` 크기에 맞지 않는 `Rect`의 멤버(`w`, `h`)와 `Rect`의 vtable 연결이 통째로 잘려 나가 순수 `Shape` 객체만 남는다. 다형성은 <mark>포인터나 참조</mark>로만 동작한다. `Shape*`나 `Shape&`가 그 통로다.
- **오버로딩과 오버라이딩 혼동**: 같은 클래스 내 매개변수 차이(오버로딩)와 상속 계층 내 동일 시그니처 가상 함수 재정의(오버라이딩)를 혼동하지 않는다.
- **생성자·소멸자 내부에서 가상 함수 호출**: 기반 클래스 생성자가 도는 동안에는 아직 파생 부분이 초기화되지 않았고, 기반 소멸자가 도는 동안에는 이미 파생 부분이 파괴된 상태다. 따라서 생성자·소멸자 안에서 가상 함수를 불러도 동적 바인딩이 파생으로 내려가지 않고 현재 클래스 버전이 호출된다.

</div>

<aside class="supplement">

**보충 설명.** 다중 상속에서 같은 기반이 두 번 상속되면 다이아몬드 문제가 생기고 `virtual` 상속으로 해결한다.

</aside>

## 핵심 요약

- `public` 상속은 is-a 관계를 나타내며 파생 클래스는 기반의 `public`/`protected` 멤버에 접근할 수 있다. 생성은 기반 → 파생, 소멸은 파생 → 기반 역순이다.
- `virtual` 함수는 `vptr`과 `vtable`로 실제 객체 타입을 봐서, 실행 시점에 <mark>동적 바인딩</mark>된다. 다형성은 포인터나 참조로 써야 <mark>객체 슬라이싱</mark>을 피한다.
- <mark>추상 클래스</mark>(순수 가상 함수 `= 0`)로 공통 인터페이스를 강제하고, 기반 포인터로 지우는 계층에는 소멸자를 `virtual`로 둔다.
