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

상속은 기존 클래스(기반)의 멤버를 이어받아 새 클래스(파생)를 만드는 기능이다. 파생 클래스는 기반의 `public`과 `protected` 멤버를 쓸 수 있고 `private` 멤버는 상속은 되지만 직접 접근할 수 없다.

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

`public` 상속은 "파생은 기반의 일종이다(is-a)" 관계를 뜻한다. `protected`와 `private` 상속은 기반의 `public` 멤버를 바깥에서 가리는 용도이며 드물다.

<aside class="supplement">

**보충 설명.** 이 단원은 제공된 과제 범위 밖이라 교과 순서에 따라 새로 작성했다.

</aside>

### 생성과 소멸 순서

파생 객체를 만들면 기반 생성자가 먼저, 그다음 파생 생성자가 실행된다. 소멸은 반대로 파생 소멸자가 먼저, 기반 소멸자가 나중이다. 기반에 기본 생성자가 없으면 파생의 초기화 리스트에서 기반 생성자를 명시해야 한다(`Rect`의 `Shape("rect")`).

<aside class="supplement">

**보충 설명.** 멤버 객체가 있으면 기반, 멤버, 파생 본문 순으로 생성된다.

</aside>

### 가상 함수와 동적 바인딩

기반 클래스 포인터나 참조로 파생 객체를 가리킬 수 있다(업캐스팅). 이때 호출되는 함수를 정하는 방식이 두 가지다.

![C++ 상속 생성/소멸 순서, 업캐스팅 및 가상 함수 테이블(vtable/vptr) 동적 바인딩 구조](../../../assets/chapters/advanced-programming/06-inheritance-polymorphism.svg)

- 정적 바인딩: 포인터의 선언 형식으로 컴파일 시점에 결정. `virtual`이 없을 때.
- 동적 바인딩: 실제 객체의 형식에 따라 실행 시점에 결정. 기반 함수에 `virtual`이 있을 때.

```cpp
Shape *s = new Rect(2, 3);
cout << s->area();   // virtual이면 6, 아니면 0
delete s;            // 가상 소멸자가 있어야 Rect 소멸자까지 호출
```

파생 클래스에서 같은 시그니처로 다시 정의하는 것을 오버라이딩이라 하고 `override` 키워드를 붙이면 시그니처가 다를 때 컴파일 오류로 잡아 준다. 오버로딩은 같은 범위에서 매개변수가 다른 함수들이고 오버라이딩은 상속 관계에서 같은 시그니처를 다시 정의하는 것으로 서로 다르다.

`virtual double area() const = 0;` 처럼 순수 가상 함수를 가진 클래스는 추상 클래스라 객체를 만들 수 없고, 파생 클래스가 모두 구현해야 객체를 만들 수 있다. 기반 포인터로 `delete`할 가능성이 있으면 소멸자를 `virtual`로 선언해야 파생 소멸자가 호출된다.

<aside class="supplement">

**보충 설명.** 가상 함수 호출은 객체 안의 숨은 포인터(vptr)가 가리키는 함수 표(vtable)를 거치므로 일반 호출보다 약간 느리다.

</aside>

## 풀이 예제

### 예제 1: 생성 소멸 순서

```cpp
struct A { A(){cout<<"A+ ";} virtual ~A(){cout<<"A- ";} };
struct B : A { B(){cout<<"B+ ";} ~B(){cout<<"B- ";} };
int main(){ B b; }
```

출력은 `A+ B+ B- A-`이다. 기반이 먼저 생성되고 파생이 먼저 소멸한다.

### 예제 2: 정적과 동적 바인딩

```cpp
struct X { virtual void f(){cout<<"X";} void g(){cout<<"X";} };
struct Y : X { void f() override {cout<<"Y";} void g(){cout<<"Y";} };
X *p = new Y;
p->f(); p->g();
```

`f`는 가상이라 실제 형식 `Y`를 따라 `Y`, `g`는 비가상이라 포인터 형식 `X`를 따라 `X`이다. 출력은 `YX`이다.

### 예제 3: 도형 합 구하기

`Shape*` 배열에 `Rect(2,3)`, `Rect(1,4)`를 넣고 `area()`를 더하면 가상 함수 덕에 각 도형의 넓이 6, 4를 불러 합계 10을 얻는다. 새 도형이 추가되어도 합계 코드를 고치지 않는 것이 다형성의 이점이다.

<aside class="supplement">

**보충 설명.** 세 예제 모두 새로 만든 값이다.

</aside>

## 자주 틀리는 부분

- **가상 소멸자 누락**: `Base *p = new Derived; delete p;`에서 파생 소멸자가 호출되지 않아 누수가 난다.
- **`virtual` 없는 재정의**: 함수 가림(hiding)일 뿐 다형성이 동작하지 않는다.
- **슬라이싱**: 파생 객체를 기반 객체 변수에 값으로 대입하면 파생 부분이 잘린다. 포인터나 참조를 쓴다.
- **오버로딩과 오버라이딩 혼동**: 시그니처가 같은지, 상속 관계인지로 구분한다.
- **생성자에서 가상 함수 호출**: 생성 중에는 아직 파생 부분이 없어 기반 버전이 호출된다.

<aside class="supplement">

**보충 설명.** 다중 상속에서 같은 기반이 두 번 상속되면 다이아몬드 문제가 생기고 `virtual` 상속으로 해결한다.

</aside>

## 핵심 요약

- 파생 클래스는 기반의 `public`, `protected` 멤버를 이어받고 생성은 기반이 먼저, 소멸은 파생이 먼저다.
- `virtual` 함수는 실제 객체 형식에 따라 실행 시점에 결정되며 기반 포인터로 지우려면 가상 소멸자가 필요하다.
- 순수 가상 함수를 가진 추상 클래스는 인터페이스 역할을 하며 직접 객체를 만들 수 없다.

