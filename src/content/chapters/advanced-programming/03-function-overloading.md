---
title: 함수 중복
subject: advanced-programming
order: 3
summary: 함수 오버로딩의 규칙과 호출 결정 과정, 기본 매개변수, 참조 매개변수, 모호한 호출을 정리한다.
coverage: mixed
sources:
  - { id: ap-06 }
  - { id: ap-07, pages: "1-2" }
---

## 이 단원에서 배울 것

- 이름이 같고 매개변수가 다른 함수를 정의하는 오버로딩 규칙을 설명할 수 있다.
- 호출 인자에 따라 어떤 함수가 선택되는지 판단하고 모호한 호출을 구별할 수 있다.
- 기본 매개변수, 참조 매개변수와 오버로딩이 충돌하는 경우를 알아본다.

## 핵심 개념

### 오버로딩 규칙

C 언어에서는 같은 이름의 함수를 둘 이상 만들 수 없다. 그래서 절댓값을 구할 때도 정수용 `abs`, `long`용 `labs`, 실수용 `fabs`처럼 자료형마다 다른 이름을 외워야 했다. C++은 이 불편을 없애려고 <mark>함수 중복(function overloading)</mark>을 넣었다. 하는 일이 같으면 이름을 하나로 두고, 매개변수 목록만 다르게 정의할 수 있다.

컴파일러가 같은 이름들을 구분하는 장치가 <mark>네임 맹글링(name mangling)</mark>이다. 소스에서는 둘 다 `area`로 보이지만, 컴파일러는 매개변수 개수와 자료형을 이름 뒤에 붙여 오브젝트 파일에서는 `_Z4areaii`, `_Z4aread`처럼 다른 심볼로 만든다.

이 결정은 실행 때가 아니라 <mark>컴파일 시간(정적 바인딩)</mark>에 끝나므로 실행 속도는 줄지 않는다.

<figure class="viz" data-viz="layers">
<p class="viz-title">그림. 오버로딩 호출 선택 순서</p>
<div class="viz-stage">
<ol class="viz-layers">
<li><b>1순위: 정확한 일치</b><span>타입과 개수가 완전히 같다</span></li>
<li><b>2순위: 타입 승격</b><span>char → int</span></li>
<li><b>3순위: 표준 변환</b><span>int ↔ double</span></li>
<li><b>같은 순위 후보 2개 이상</b><span>모호성 오류, 컴파일 에러</span></li>
</ol>
</div>
<figcaption>오버로딩은 매개변수의 타입이나 개수가 달라야 성립한다. 반환형만 다르면 안 된다. 타입 승격에는 float → double도 있다. 표준 변환은 값이 손실될 수 있다.</figcaption>
</figure>

```cpp
int area(int w, int h) { return w * h; }                 // 직사각형
double area(double r) { return 3.14159 * r * r; }        // 원
```

오버로딩이 성립하는 기준(함수 시그니처)과 성립하지 않는 경우를 정리하면 다음과 같다.

| 비교 항목 | 오버로딩 성립 여부 | 예시 | 이유 |
|---|---|---|---|
| 매개변수 개수 다름 | 가능 | `f(int)` vs `f(int, int)` | 호출 인자 개수로 유일하게 구분 |
| 매개변수 자료형 다름 | 가능 | `f(int)` vs `f(double)` | 인자 타입으로 구분 |
| 매개변수 순서 다름 | 가능 | `f(int, double)` vs `f(double, int)` | 위치별 타입 시그니처가 다름 |
| 반환형만 다름 | <dfn>불가능 (오류)</dfn> | `int f(int)` vs `double f(int)` | `f(5);`처럼 반환값을 무시하고 호출할 때 선택 불가 |
| 최상위 `const`만 다름 | <dfn>불가능 (오류)</dfn> | `f(int x)` vs `f(const int x)` | 값 전달은 복사본이므로 호출자 입장에서 동일 |
| 포인터/참조 대상의 `const` 다름 | 가능 | `f(int&)` vs `f(const int&)` | 상수 객체·리터럴과 비상수 객체 구분 가능 |

설계 원칙상 이름이 같으면 기능적 의미도 같아야 한다. 예를 들어 `print(int)`와 `print(string)`처럼 대상 자료형만 다르고 목적은 같을 때 오버로딩이 빛난다. 전혀 무관한 기능(예: 넓이 계산과 파일 삭제)을 같은 이름으로 묶으면 코드를 읽는 사람이 혼란스러워진다.

<p class="source">근거: ap-06, 함수 중복 활용 출제 의도와 평가 기준</p>

### 호출 선택 순서 (오버로드 해소, Overload Resolution)

<div class="callout callout--key" data-label="절차">

함수를 호출하면 컴파일러는 같은 이름의 후보 함수(candidate functions)를 모두 모은 뒤, 인자 개수와 타입 변환이 가능한 실행 가능 함수(viable functions)를 추려내고, 그중 <dfn>가장 변환 비용이 적은 최선 함수</dfn>를 고른다. 우선순위는 다음 4단계다.

1. <dfn>정확히 일치 (Exact Match)</dfn>: 타입이 완전히 같거나, 배열이 포인터로 바뀌는 정도의 사소한 조정(`int[] -> int*`), 값에 `const`를 붙이는 변환.
2. <dfn>승격 (Promotion)</dfn>: 값 손실 없이 더 넓은 기본형으로 자동 확장되는 변환. 대표적으로 `bool`, `char`, `short` → `int`, 그리고 `float` → `double`이 여기 속한다.
3. <dfn>표준 변환 (Standard Conversion)</dfn>: 승격 외의 기본형 간 변환. 예: `int` <-> `double`, `long` → `int`, `double` → `float`, 포인터 → `void*`. 표준 변환끼리는 서로 <dfn>우선순위가 같다</dfn>는 점이 핵심이다.
4. <dfn>사용자 정의 변환 (User-defined Conversion)</dfn>: 변환 생성자나 타입 변환 연산자를 통한 클래스 변환.

</div>

컴파일러는 1단계부터 차례로 내려가며 일치하는 후보를 찾는다. 같은 단계에 후보가 둘 이상이면 어느 쪽이 나은지 정할 수 없어 <mark>모호한 호출(ambiguous call)</mark> 컴파일 오류가 난다.

```cpp
void show(int a)    { cout << "int " << a << '\n'; }
void show(double a) { cout << "double " << a << '\n'; }

show(3);     // 1단계 정확 일치 -> show(int)
show(3.0);   // 1단계 정확 일치 -> show(double)
show('A');   // 'A'(char)는 int로 승격(2단계), double은 표준 변환(3단계) -> show(int) 선택 -> "int 65"
show(3.0f);  // 3.0f(float)는 double로 승격(2단계), int는 표준 변환(3단계) -> show(double) 선택
// show(3L); // long -> int도 3단계(표준 변환), long -> double도 3단계(표준 변환) -> 모호한 호출 오류!
```

`show('A')`와 `show(3L)`의 차이를 잘 보자. `char -> int`는 2단계(승격)이고 `char -> double`은 3단계(표준 변환)이므로 2단계인 `show(int)`가 명확히 승리한다.

반면 `long -> int`와 `long -> double`은 둘 다 3단계(표준 변환)여서 동점이 되고, 컴파일러는 추측하지 않고 오류를 낸다. 이런 경우 호출자가 `show(static_cast<int>(3L))`처럼 의도를 직접 명시해야 한다.

매개변수가 여러 개일 때는 **모든 인자에서 다른 후보보다 나쁘지 않으면서, 적어도 하나의 인자에서 확실히 더 나은 후보**가 유일하게 존재해야 선택된다.

<p class="source">근거: ap-06, 같은 이름의 getArea 두 함수 호출 구조</p>

### 기본 매개변수와 참조

<div class="callout callout--def" data-label="정의">

<mark>**기본 매개변수(default argument)**</mark>는 호출자가 인자를 빼면 컴파일러가 대신 넣는 값이다. 호출 시 인자는 왼쪽부터 순서대로 대응되므로, 기본값은 반드시 <dfn>오른쪽 끝 매개변수부터 빈틈없이</dfn> 지정해야 한다.

</div>

```cpp
void logMsg(string msg, int level = 1, bool newline = true); // 가능
// void bad(int a = 1, int b);                               // 오류: 오른쪽 b에 기본값 없음
```

주의할 점은 **기본 매개변수를 가진 함수 1개가 사실상 여러 개의 오버로딩 함수처럼 행동한다**는 것이다. 예를 들어 `void f(int a, int b = 5)`는 `f(int)`와 `f(int, int)` 호출을 모두 받을 수 있다.

따라서 여기에 `void f(int a)`를 추가로 오버로딩하면, 두 정의 자체는 컴파일되더라도 `f(10)`을 호출하는 순간 두 후보가 모두 1단계 정확 일치가 되어 <dfn>모호성 오류</dfn>가 발생한다.

<mark>참조 매개변수</mark>(`T&`)는 인자를 복사하지 않고 원본 변수의 별명(alias)을 넘겨, 함수 안에서 원본을 직접 고칠 수 있게 한다.

```cpp
void inc(int &x) { x++; }   // 원본 수정 가능
void printVal(int x) { cout << x; }
```

오버로딩 관점에서 `void g(int x)`와 `void g(int &x)`를 함께 정의하는 것도 매우 위험하다.

- `g(3)`처럼 리터럴(우측값, rvalue)을 넘기면 비상수 참조 `int&`에 묶일 수 없으므로 `g(int)`가 선택된다.
- 하지만 `int a = 3; g(a);`처럼 변수(좌측값, lvalue)를 넘기면 `g(int)`와 `g(int&)` 둘 다 정확 일치 후보가 되어 모호한 호출 오류가 난다.
- 반면 `void h(int &x)`와 `void h(const int &x)`의 조합은 가능하다. 일반 변수는 `int&`로, 상수 변수나 리터럴(`3`)은 `const int&`로 명확히 갈린다.

<p class="source">근거: ap-07, 함수 중복 구현 코드 구간</p>

<aside class="supplement">

**보충 설명.** 과제는 직사각형 넓이(정수 두 값)와 원 넓이(실수 하나)를 `getArea`라는 같은 이름으로 만들도록 요구한다. 아래 예제는 도형과 수치를 바꾼 새 문제다.

</aside>

## 풀이 예제

### 예제 1: 부피 함수 오버로딩

<div class="callout callout--ex" data-label="풀이">

정육면체, 직육면체, 구의 부피를 모두 `getVolume`이라는 하나의 이름으로 구현하고 호출 매칭을 추적해 보자.

```cpp
#include <iostream>
using namespace std;

int getVolume(int a)               { return a * a * a; }                     // (1) 정육면체
int getVolume(int w, int h, int d) { return w * h * d; }                     // (2) 직육면체
double getVolume(double r)         { return 4.0 / 3.0 * 3.14159 * r * r * r; } // (3) 구

int main() {
    cout << getVolume(3) << '\n';       // 27
    cout << getVolume(2, 3, 4) << '\n'; // 24
    cout << getVolume(1.0) << '\n';     // 4.18879
    cout << getVolume(2.0f) << '\n';    // float -> double 승격 -> (3) 선택 -> 약 33.5103
}
```

- `getVolume(3)`: 인자 1개, 타입 `int` → (1)과 정확 일치 → `3 * 3 * 3 = 27`.
- `getVolume(2, 3, 4)`: 인자 3개, 모두 `int` → (2)만 인자 개수가 일치 → `2 * 3 * 4 = 24`.
- `getVolume(1.0)`: 인자 1개, `1.0`은 C++에서 기본 `double` 리터럴 → (3)과 정확 일치 → `4.0 / 3.0 * 3.14159 * 1 = 4.18879`.
- `getVolume(2.0f)`: 인자 `float`는 (3)으로 2단계 승격, (1)으로는 3단계 표준 변환이므로 (3)이 선택된다. 참고로 식에서 `4 / 3` 대신 `4.0 / 3.0`을 써야 정수 나눗셈(`1`)으로 잘리는 실수를 막을 수 있다.

</div>

### 예제 2: 다중 매개변수 호출 결정과 모호성 판정

<div class="callout callout--ex" data-label="풀이">

```cpp
void pr(int a, double b) { cout << "A\n"; }  // 후보 A
void pr(double a, int b) { cout << "B\n"; }  // 후보 B
```

각 호출에 대해 두 인자의 매칭 단계를 비교해 보자.

1. `pr(1, 2.0)`:
   - 후보 A: 1번 인자 정확 일치, 2번 인자 정확 일치.
   - 후보 B: 1번 인자 표준 변환(`int -> double`), 2번 인자 표준 변환(`double -> int`).
   - 모든 인자에서 A가 우세하므로 A 선택.
2. `pr(1.0, 2)`:
   - 후보 B가 두 인자 모두 정확 일치이므로 B 선택.
3. `pr(1, 2)`:
   - 후보 A: 1번 인자 정확 일치(우세), 2번 인자 표준 변환(열세).
   - 후보 B: 1번 인자 표준 변환(열세), 2번 인자 정확 일치(우세).
   - 서로 한 인자씩 이기고 지므로 어느 쪽도 지배적 우위를 갖지 못한다 → 모호한 호출 컴파일 오류.
4. `pr('a', 2.0f)`:
   - 후보 A: 1번 인자 `char -> int` 승격(2단계), 2번 인자 `float -> double` 승격(2단계).
   - 후보 B: 1번 인자 `char -> double` 표준 변환(3단계), 2번 인자 `float -> int` 표준 변환(3단계).
   - 두 인자 모두 A가 2단계로 3단계보다 우세하므로 A 선택.

</div>

### 예제 3: 기본 매개변수 충돌 해결

<div class="callout callout--ex" data-label="풀이">

```cpp
void f(int a)           { cout << "one: " << a << '\n'; }
void f(int a, int b=5)  { cout << "two: " << a << ", " << b << '\n'; }
// f(2);   // 컴파일 오류: f(int)와 f(int, int=5) 둘 다 가능하여 모호!
```

이 문제를 해결하는 방법은 두 가지다.

- 방법 1 (통합): 기본 매개변수를 가진 `void f(int a, int b = 5)` 하나만 남긴다. `f(2)`는 `f(2, 5)`로, `f(2, 9)`는 그대로 실행된다.
- 방법 2 (순수 오버로딩): 기본값을 제거해 `void f(int a)`와 `void f(int a, int b)`로 분리한다. 인자 1개일 때 완전히 다른 로직이 필요할 때 유리하다.

</div>

<p class="source">근거: ap-06, 매개변수 개수와 자료형에 따른 호출 연습 유형</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **반환형만 다른 중복**: `int calc(int x)`와 `double calc(int x)`를 같이 두면 `calc(5)`를 호출할 때 반환형을 알 수 없어 컴파일 오류(재정의)가 난다. <mark>반환형만 다른 오버로딩은 불가</mark>하다.
- **리터럴 타입 오해 (`3`, `3.0`, `3.0f`, `'3'`)**: `3`은 `int`, `3.0`은 `double`, `3.0f`는 `float`, `'3'`은 `char`(아스키 51)다. 실수 리터럴을 소수점 없이 `3`으로 넘기면 `double` 오버로드가 아니라 `int` 오버로드가 호출된다.
- **표준 변환끼리의 동점**: `show(int)`와 `show(double)`만 있을 때 `long`이나 `unsigned int`를 넘기면 두 후보 모두 3단계 표준 변환이라 <mark>모호한 호출</mark>이 된다. `static_cast<double>(x)`처럼 명시적 형 변환으로 해결한다.
- **기본 매개변수의 선언과 정의 중복**: 함수 원형(선언)과 함수 본문(정의)을 분리했을 때 기본 매개변수는 **선언부 한 곳에만** 적어야 한다. 선언과 정의 양쪽에 같은 기본값을 반복해 적으면 컴파일 오류다.
- **값 전달과 비상수 참조 오버로딩**: `f(int)`와 `f(int&)`를 함께 두면 변수를 넘길 때 모호해진다. 또한 `int&` 매개변수에는 상수 리터럴 `f(10)`이나 수식 `f(a + b)`를 넘길 수 없다(읽기 전용이라면 `const int&`를 쓴다).

</div>

<aside class="supplement">

**보충 설명.** 함수 포인터나 템플릿과 같이 쓰면 후보가 더 늘어난다. 템플릿보다 일반 함수가 정확히 일치할 때 우선한다.

</aside>

## 핵심 요약

- 함수 오버로딩은 같은 이름에 매개변수 개수, 자료형, 순서를 달리해 컴파일할 때 호출 대상을 정하는 <mark>정적 바인딩</mark>이다. 반환형만 다른 중복은 안 된다.
- 컴파일러는 <mark>정확 일치, 승격, 표준 변환, 사용자 정의 변환</mark> 순으로 후보를 고른다. 같은 순위의 후보가 둘 이상이거나, 인자가 여러 개일 때 우열이 갈리면 모호한 호출 오류가 난다.
- 기본 매개변수는 오른쪽 끝부터 지정하며, 오버로딩이나 `T`/`T&` 조합과 섞으면 모호성이 쉽게 생기므로 하나로 통합하거나 명확히 분리한다.
