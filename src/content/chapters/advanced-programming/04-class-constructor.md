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

절차적 프로그래밍(C 스타일)에서는 계좌 잔액 구조체 `Account`와 입출금 함수 `deposit(&acc, v)`가 서로 떨어져 있다. 외부 코드가 `acc.balance = -50000;`처럼 잔액을 임의로 망가뜨려도 막을 방법이 없다.

<div class="callout callout--def" data-label="정의">

객체지향의 <mark>**클래스(class)**</mark>는 상태(멤버 변수)와 그 상태를 다루는 행동(멤버 함수)을 하나의 사용자 정의 자료형으로 묶고, <mark>접근 지정자</mark>로 바깥의 접근을 막는다.

</div>

- `private`: 클래스 내부의 멤버 함수(및 `friend`)에서만 접근할 수 있다. 내부 데이터를 숨겨 불변 조건(예: 잔액은 음수가 될 수 없음)을 지키는 <mark>정보 은닉(캡슐화)</mark>의 핵심이다.
- `public`: 클래스 외부 어디서든 호출할 수 있는 공식 인터페이스다.
- `protected`: 외부에는 숨기되, 이 클래스를 상속받는 파생 클래스에는 열어 준다(상속 단원에서 다룸).
- C++에서 `class`와 `struct`의 유일한 문법적 차이는 기본 접근 지정자다. `class`는 생략 시 `private`, `struct`는 `public`이다.

```cpp
class Account {
    int balance;                 // 기본 private: 외부에서 직접 수정 불가
public:
    Account(int b = 0) : balance(b >= 0 ? b : 0) {}
    void deposit(int v) { if (v > 0) balance += v; }
    bool withdraw(int v) {
        if (v <= 0 || v > balance) return false;
        balance -= v;
        return true;
    }
    int get() const { return balance; }
};
```

멤버 함수 선언 뒤의 `const`(`int get() const`)는 "이 함수는 호출 대상 객체의 멤버 변수를 수정하지 않는다"는 컴파일러 수준의 약속이다. `const Account a(1000);`처럼 상수로 선언된 객체에서는 오직 `const` 멤버 함수만 호출할 수 있으므로, 단순 조회 함수에는 습관적으로 `const`를 붙여야 한다.

<aside class="supplement">

**보충 설명.** 이 단원은 제공된 과제 범위 밖이라 교과 순서에 따라 새로 작성했다. 코드는 직접 작성한 예시다.

</aside>

### 생성자와 소멸자

객체를 선언했는데 초기화를 깜빡하면 멤버 변수에 쓰레기 값이 남는다. 반대로 객체가 사라질 때 열어 둔 파일이나 동적 메모리를 정리하지 않으면 자원 누수가 생긴다. C++은 객체가 생길 때와 사라질 때 자동으로 도는 특수 멤버 함수, <mark>생성자(constructor)</mark>와 <mark>소멸자(destructor)</mark>를 둔다.

- <dfn>생성자</dfn>: 클래스 이름과 동일하며 반환형(`void` 포함)을 적지 않는다. 매개변수를 달리해 여러 개 오버로딩할 수 있다.
- <mark>기본 생성자(default constructor)</mark>: 인자 없이 호출할 수 있는 생성자(`T()` 또는 모든 매개변수에 기본값이 있는 생성자)다. 생성자를 하나도 적지 않으면 컴파일러가 아무 일도 하지 않는 기본 생성자를 만들어 주지만, 인자를 받는 생성자를 하나라도 직접 정의하면 그 자동 합성이 끊긴다.
- <mark>멤버 초기화 리스트(member initializer list)</mark>: `Account(int b) : balance(b) {}`처럼 콜론(`:`) 뒤에 멤버를 적는 문법이다. 생성자 본문 `{ balance = b; }` 안에서 대입하는 것과 내부 동작이 근본적으로 다르다. 본문 대입은 멤버가 먼저 기본 생성된 뒤 대입 연산을 한 번 더 거치는 2단계 비용이 들지만, 초기화 리스트는 생성 시점에 바로 원하는 값으로 초기화한다. 특히 <dfn>`const` 멤버, 참조(`&`) 멤버, 기본 생성자가 없는 멤버 객체</dfn>는 대입이 불가능하므로 반드시 초기화 리스트를 써야 한다.
- <dfn>소멸자</dfn>: `~클래스이름()` 형태이며 매개변수도 반환형도 없어 오버로딩할 수 없다(클래스당 정확히 1개). 지역 객체가 스코프(`{}`)를 벗어날 때, `delete`로 동적 객체를 해제할 때 자동 호출된다. 같은 스코프의 지역 객체는 스택이므로 <mark>생성된 순서의 역순(LIFO)</mark>으로 소멸한다.

<figure class="viz" data-viz="cells">
<p class="viz-title">그림. 객체의 생성 순서와 소멸 순서</p>
<div class="viz-stage">
<div class="viz-cellrow"><span>생성</span><ul class="viz-cells"><li>A<small>1번째</small></li><li>B<small>2번째</small></li><li class="hi">C<small>3번째</small></li></ul></div>
<div class="viz-cellrow"><span>소멸</span><ul class="viz-cells"><li class="hi">C<small>1번째</small></li><li>B<small>2번째</small></li><li>A<small>3번째</small></li></ul></div>
</div>
<figcaption>소멸은 생성의 역순(LIFO)이다. 생성자는 클래스 이름과 같고 반환형이 없으며, const나 참조 멤버는 초기화 리스트(: x(a))로 초기화한다. 소멸자(~Class)는 매개변수 없이 하나뿐이고 자원을 해제한다.</figcaption>
</figure>

<div class="callout callout--key" data-label="핵심">

| 구분 | 생성자 (`T(...)`) | 소멸자 (`~T()`) |
|---|---|---|
| 호출 시점 | 객체가 메모리에 만들어질 때 자동 호출 | 객체의 수명이 끝날 때(스코프 종료, `delete`) 자동 호출 |
| 오버로딩 | 가능 (매개변수에 따라 여러 개 정의) | 불가능 (매개변수 없음, 1개만 존재) |
| 반환형 | 없음 (`void`도 쓰지 않음) | 없음 |
| 초기화 리스트 | 사용 가능 (권장 및 일부 멤버 필수) | 해당 없음 |
| 호출 순서 | 선언 순서(상위 블록 → 하위 블록) | 생성의 역순(LIFO) |

</div>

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

<dfn>1. 복사 생성자 (`T(const T &other)`)</dfn>
기존 객체의 상태를 복제해 <dfn>새 객체를 생성</dfn>할 때 호출된다. 다음 세 상황에서 자동으로 불린다.

- 선언과 동시에 초기화할 때: `Account b = a;` 또는 `Account b(a);`
- 함수에 객체를 값으로 전달할 때: `void show(Account x)`에 `show(a)` 호출
- 함수가 객체를 값으로 반환할 때(컴파일러의 복사 생략 최적화가 없는 경우)

직접 정의하지 않으면 컴파일러가 모든 멤버를 1:1로 그대로 복사하는 기본 복사 생성자를 만들어 준다. 단순 `int`나 `string` 멤버만 있을 때는 충분하지만, 포인터로 힙 메모리를 관리하는 클래스에서는 두 객체가 같은 주소를 가리키는 <mark>얕은 복사(shallow copy)</mark>가 터진다(다음 단원에서 깊은 복사로 고친다).

참고로 복사 생성자의 매개변수가 `T other`처럼 값 전달이면 그 인자를 복사하기 위해 또 복사 생성자를 호출하는 무한 재귀에 빠지므로 반드시 참조 `const T&`여야 한다.

<dfn>2. `this` 포인터</dfn>
클래스의 멤버 함수 코드는 객체마다 복제되지 않고 코드 영역에 단 하나만 올라간다.

그렇다면 `a.deposit(100)`과 `b.deposit(200)`이 실행될 때 같은 함수가 어떻게 `a`의 `balance`와 `b`의 `balance`를 구분할까? 컴파일러가 모든 비정적 멤버 함수의 숨은 첫 매개변수로, 호출된 객체의 주소인 <mark>this 포인터</mark>를 넘기기 때문이다.

- 멤버 변수 이름과 매개변수 이름이 겹칠 때 `this->x = x;`로 구분한다.
- 멤버 함수가 `return *this;`로 자기 자신의 참조(`T&`)를 돌려주면 `calc.add(3).mul(2)` 같은 메서드 체이닝을 구현할 수 있다.

<dfn>3. `static` 멤버</dfn>
일반 멤버 변수는 객체(인스턴스)가 만들어질 때마다 각 객체 내부에 별도로 할당된다. `static` 멤버 변수는 객체가 몇 개든, 하나도 없어도, 데이터 영역에 <mark>클래스 전체가 공유하는 변수 하나</mark>로 있다.

- 클래스 안의 `static int count;`는 선언일 뿐 메모리 할당이 아니므로, 클래스 밖 전역 영역에서 `int C::count = 0;`처럼 반드시 한 번 정의해야 링커 오류를 피할 수 있다(C++17부터는 `inline static int count = 0;`도 가능).
- `static` 멤버 함수는 객체 없이 `C::alive()`처럼 클래스 이름으로 직접 호출할 수 있다. 특정 객체에 묶여 있지 않으므로 내부에 `this` 포인터가 존재하지 않으며, 따라서 일반 멤버 변수나 일반 멤버 함수에는 접근할 수 없고 `static` 멤버만 다룰 수 있다.

```cpp
class C {
    static int count;              // 선언 (모든 C 객체가 공유)
public:
    C()  { count++; }
    ~C() { count--; }
    static int alive() { return count; }
};
int C::count = 0;                  // 외부 정의 (메모리 확보)
```

| 구분 | 일반 멤버 | `static` 멤버 |
|---|---|---|
| 메모리 위치 | 각 객체 내부 (객체 수만큼 생성) | 정적 데이터 영역 (클래스당 1개 공유) |
| 수명 | 객체 생성 ~ 객체 소멸 | 프로그램 시작 ~ 프로그램 종료 |
| `this` 포인터 | 멤버 함수 내부에서 사용 가능 | <dfn>없음</dfn> (비정적 멤버 직접 접근 불가) |
| 호출 방식 | `obj.func()` | `ClassName::func()` (또는 `obj.func()`) |

<aside class="supplement">

**보충 설명.** `static` 멤버 함수는 `this`가 없어 `static` 멤버만 직접 쓸 수 있다.

</aside>

## 풀이 예제

### 예제 1: 블록 스코프와 생성·소멸 순서 추적

<div class="callout callout--ex" data-label="풀이">

```cpp
class P {
    string n;
public:
    P(string s) : n(s) { cout << "+" << n << " "; }
    ~P() { cout << "-" << n << " "; }
};
int main() {
    P a("x");
    {
        P b("y");
    }
    P c("z");
}
```

실행 흐름을 스택 프레임 변화와 함께 단계별로 추적하면 다음과 같다.

1. `P a("x");`: `main` 스코프에 `a`가 생성 → `+x ` 출력. (스택: `[a]`)
2. 안쪽 `{` 진입, `P b("y");`: 안쪽 스코프에 `b`가 생성 → `+y ` 출력. (스택: `[a, b]`)
3. 안쪽 `}` 도달: 안쪽 스코프의 지역 객체 `b`가 즉시 소멸 → `-y ` 출력. (스택: `[a]`)
4. `P c("z");`: `main` 스코프에 `c`가 생성 → `+z ` 출력. (스택: `[a, c]`)
5. `main` 함수의 `}` 도달: 남아 있는 `c`, `a`가 생성 역순(LIFO)으로 소멸 → `-z ` 출력 후 `-x ` 출력.
- 전체 출력 결과: `+x +y -y +z -z -x `

</div>

### 예제 2: `static` 멤버로 살아 있는 객체 개수 추적

<div class="callout callout--ex" data-label="풀이">

앞의 `C` 클래스를 사용해 다음 코드를 실행해 보자.

```cpp
cout << C::alive() << ' ';     // 객체가 0개여도 호출 가능 -> 0
C a, b;                        // count: 0 -> 1 -> 2
{
    C c;                       // count: 2 -> 3
    cout << C::alive() << ' '; // 3
}                              // c 소멸 -> count: 3 -> 2
cout << C::alive() << '\n';    // 2
```

- 객체 생성 전에도 `C::alive()`를 호출할 수 있으며 `0`을 반환한다.
- 블록 안에서 `c`가 생성되어 `3`이 출력되고, 블록을 닫는 순간 `c`의 소멸자가 자동 실행되어 `count`가 줄어들므로 마지막 출력은 `2`가 된다. 전체 출력은 `0 3 2`다.

</div>

### 예제 3: 초기화 리스트가 필수인 경우와 선언 순서 함정

<div class="callout callout--ex" data-label="풀이">

```cpp
class R {
    const int id;
    int &ref;
public:
    R(int i, int &r) : id(i), ref(r) {}
    void addToRef(int v) { ref += v; }
    int getId() const { return id; }
};
```

- `const int id`는 생성 이후 값을 바꿀 수 없고, `int &ref`는 생성 시점에 반드시 대상 변수에 묶여야 한다. 만약 생성자 본문에서 `id = i; ref = r;`로 쓰면 컴파일 오류가 발생한다. 초기화 리스트로만 컴파일된다.
- 또 하나 주의할 예: 멤버가 `int a; int b;` 순서로 선언되어 있는데 생성자를 `Box(int x) : b(x), a(b + 1) {}`라고 적으면, 초기화 리스트의 순서와 상관없이 선언 순서대로 `a`가 먼저 초기화된다. 이 시점에 `b`는 아직 초기화되지 않은 쓰레기 값이므로 `a`에 쓰레기 값이 들어간다. 초기화 리스트는 항상 멤버 선언 순서와 동일하게 적어야 한다.

</div>

<aside class="supplement">

보충 설명. 세 예제 모두 새로 만든 값이다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **기본 생성자 소실**: `Account(int b)`처럼 매개변수 있는 생성자만 정의하면 컴파일러가 기본 생성자를 자동 생성하지 않는다. 이후 `Account arr[5];`나 `Account a;`를 선언하면 컴파일 오류가 난다. 필요하다면 `Account() = default;`를 명시하거나 매개변수에 기본값을 준다.
- **초기화 리스트 순서 착각**: 초기화 리스트에 적은 순서가 아니라 클래스 본문에 멤버 변수가 **선언된 순서**대로 초기화된다. 한 멤버가 다른 멤버를 참조해 초기화할 때 선언 순서가 뒤바뀌면 미정의 동작이 된다.
- **`static` 멤버의 외부 정의 누락**: 클래스 안에 `static int count;`만 적고 클래스 밖에서 `int C::count = 0;`을 빠뜨리면 컴파일은 통과해도 링크 단계에서 `undefined reference` 오류가 발생한다.
- **복사 생성자와 대입 연산자 혼동**: `T b = a;`는 `=`가 보여도 <mark>새 객체를 만드는 초기화</mark>라서 복사 생성자가 호출된다. 반면 이미 존재하는 객체에 `b = a;`를 실행할 때만 복사 대입 연산자(`operator=`)가 호출된다.
- **기본 생성자와 기본 인자 생성자 중복**: `T()`와 `T(int x = 0)`을 둘 다 정의하면 `T a;` 선언 시 어느 생성자를 불러야 할지 모호해져 컴파일 오류가 난다.
- **<mark>가장 성가신 구문 해석(Most Vexing Parse)</mark>**: 기본 생성자로 객체를 만들려고 `T a();`라고 쓰면, 컴파일러는 객체 선언이 아니라 "`T`를 반환하고 인자가 없는 함수 `a`의 선언"으로 읽는다. 기본 생성자는 `T a;` 또는 `T a{};`로 적어야 한다.

</div>

<aside class="supplement">

**보충 설명.** 기본 인자를 가진 생성자는 기본 생성자 역할도 한다. 두 정의를 함께 두면 모호해진다.

</aside>

## 핵심 요약

- 클래스는 데이터와 연산을 묶고 `private`/`public`으로 불변 조건을 지키는 <mark>캡슐화</mark> 단위다. 상태를 바꾸지 않는 멤버 함수에는 `const`를 붙인다.
- 생성자는 객체가 생길 때 돈다. 초기화 리스트는 선언 순서대로 실행된다. 소멸자는 스코프가 끝나거나 `delete`될 때 <mark>생성의 역순(LIFO)</mark>으로 호출된다.
- 복사 생성자는 새 객체 복제 시 호출되고, `this`는 호출 객체의 주소를 가리키며, `static` 멤버는 클래스 전체가 하나를 공유한다(`this` 없음).
