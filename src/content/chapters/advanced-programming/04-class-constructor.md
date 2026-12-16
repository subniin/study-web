---
title: Class와 생성자
subject: advanced-programming
order: 4
summary: 클래스의 멤버와 접근 지정자, 생성자와 소멸자, 초기화 리스트, this, 복사 생성자, static 멤버를 정리한다.
coverage: supplement
sources: []
---

## 이 단원에서 배울 것

- 클래스의 멤버 변수, 멤버 함수, `public`/`private` 접근 지정을 사용해 객체를 설계할 수 있다.
- 생성자와 소멸자의 호출 시점과 초기화 리스트를 설명할 수 있다.
- 복사 생성자와 `static` 멤버의 동작을 예제로 확인할 수 있다.

## 핵심 개념

### 클래스와 접근 지정

클래스는 데이터와 그 데이터를 다루는 함수를 묶은 사용자 정의 자료형이다. `private` 멤버는 클래스 안에서만, `public` 멤버는 어디서든 접근한다. 데이터를 `private`로 숨기고 필요한 연산만 `public` 함수로 제공하는 것을 캡슐화라고 한다. `class`의 기본 접근은 `private`, `struct`는 `public`이다.

```cpp
class Account {
    int balance;                 // private
public:
    Account(int b = 0) : balance(b) {}
    void deposit(int v) { if (v > 0) balance += v; }
    int get() const { return balance; }
};
```

멤버 함수 뒤의 `const`는 객체를 바꾸지 않겠다는 약속이며 `const` 객체에서 호출할 수 있다.

<aside class="supplement">

**보충 설명.** 이 단원은 제공된 과제 범위 밖이라 교과 순서에 따라 새로 작성했다. 코드는 직접 작성한 예시다.

</aside>

### 생성자와 소멸자

- 생성자는 클래스 이름과 같고 반환형이 없으며 객체가 만들어질 때 자동 호출된다. 중복(오버로딩)으로 여러 개 둘 수 있다.
- 매개변수 없이 호출되는 생성자가 기본 생성자다. 생성자를 하나라도 직접 정의하면 컴파일러가 기본 생성자를 만들어 주지 않는다.
- 초기화 리스트 `Account(int b) : balance(b) {}`는 본문이 실행되기 전에 멤버를 초기화한다. `const` 멤버와 참조 멤버, 기본 생성자가 없는 멤버 객체는 반드시 이 방법으로 초기화해야 한다.
- 소멸자 `~Account()`는 객체가 사라질 때 자동 호출되어 자원을 정리한다. 생성의 역순으로 호출된다.

![C++ 클래스 캡슐화(public/private), 객체 생성·소멸 LIFO 순서 및 this/static 멤버 비교](../../../assets/chapters/advanced-programming/04-class-constructor.svg)

```cpp
class T {
public:
    T()  { cout << "생성 "; }
    ~T() { cout << "소멸 "; }
};
void f() { T a; cout << "본문 "; }   // 출력: 생성 본문 소멸
```

<aside class="supplement">

**보충 설명.** 멤버 변수 초기화는 선언된 순서대로 이루어지며 초기화 리스트에 적은 순서와는 무관하다.

</aside>

### 복사 생성자, this, static

- 복사 생성자 `T(const T &o)`는 같은 클래스의 다른 객체로 새 객체를 만들 때 호출된다. 값으로 인자를 넘길 때, 값으로 반환할 때, `T b = a;`에서 쓰인다. 정의하지 않으면 멤버를 그대로 복사하는데, 포인터 멤버가 있으면 같은 메모리를 공유하는 얕은 복사가 된다(다음 단원).
- `this`는 현재 객체의 주소를 담은 포인터다. 멤버 이름과 매개변수 이름이 같을 때 `this->x = x;`로 구별하고, `return *this;`로 연쇄 호출을 만든다.
- `static` 멤버 변수는 객체마다 있지 않고 클래스에 하나만 존재한다. 클래스 밖에서 한 번 정의해야 하며 객체 수 세기 같은 용도로 쓴다.

```cpp
class C {
    static int count;
public:
    C()  { count++; }
    ~C() { count--; }
    static int alive() { return count; }
};
int C::count = 0;
```

<aside class="supplement">

**보충 설명.** `static` 멤버 함수는 `this`가 없어 `static` 멤버만 직접 쓸 수 있다.

</aside>

## 풀이 예제

### 예제 1: 호출 순서 추적

```cpp
class P {
    string n;
public:
    P(string s) : n(s) { cout << "+" << n << " "; }
    ~P() { cout << "-" << n << " "; }
};
int main() { P a("x"); { P b("y"); } P c("z"); }
```

`a` 생성 `+x`, 안쪽 블록의 `b` 생성 `+y` 후 블록이 끝나 `-y`, `c` 생성 `+z`, 마지막으로 `main` 종료 시 역순으로 `-z -x`. 전체 출력은 `+x +y -y +z -z -x`이다.

### 예제 2: static 개수 세기

앞 `C` 클래스에서 `C a, b; { C c; cout << C::alive(); } cout << C::alive();`를 실행하면 블록 안에서 3, 블록을 나온 뒤 2가 출력된다.

### 예제 3: 초기화 리스트 필요 경우

```cpp
class R {
    const int id;
    int &ref;
public:
    R(int i, int &r) : id(i), ref(r) {}
};
```

`const`와 참조 멤버는 선언과 동시에 초기화되어야 하므로 본문에서 대입하면 오류다.

<aside class="supplement">

**보충 설명.** 세 예제 모두 새로 만든 값이다.

</aside>

## 자주 틀리는 부분

- **기본 생성자 소실**: 인자를 받는 생성자만 정의하면 `T a;` 같은 선언이 오류가 난다.
- **초기화 순서**: 초기화 리스트의 나열 순서가 아니라 멤버 선언 순서로 초기화된다.
- **`static` 멤버의 정의 누락**: 클래스 안의 선언만으로는 링크 오류가 난다.
- **복사 생성자와 대입 연산자 혼동**: `T b = a;`는 복사 생성자, 이미 있는 `b = a;`는 대입 연산자다.
- **소멸 순서**: 지역 객체는 생성의 역순으로 소멸한다.

<aside class="supplement">

**보충 설명.** 기본 인자를 가진 생성자는 기본 생성자 역할도 한다. 두 정의를 함께 두면 모호해진다.

</aside>

## 핵심 요약

- 클래스는 데이터와 함수를 묶고 접근 지정자로 내부를 감춘다.
- 생성자는 객체 생성 시, 소멸자는 소멸 시 자동 호출되며 소멸은 생성의 역순이다.
- 복사 생성자, `this`, `static` 멤버를 구별해 이해한다.

