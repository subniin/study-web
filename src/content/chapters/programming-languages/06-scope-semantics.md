---
title: Scope와 의미론
subject: programming-languages
order: 6
summary: 정적 스코프와 동적 스코프, 이름 가림과 바인딩 시점, 작동 의미론의 규칙 표기와 단순 문장의 의미를 정리한다.
coverage: supplement
sources: []
---

## 이 단원에서 배울 것

- 정적(렉시컬) 스코프와 동적 스코프에서 같은 코드가 다른 값을 내는 경우를 구별할 수 있다.
- 이름 가림, 블록 스코프, 바인딩 시점을 설명할 수 있다.
- 작동 의미론의 간단한 추론 규칙으로 식과 문장의 의미를 쓰고 읽 수 있다.

## 핵심 개념

### 스코프(Scope)와 바인딩(Binding)

프로그램 안에 `x`라는 변수가 여러 블록과 함수에 중복해서 등장할 때, 특정 줄의 `x`가 어느 선언을 가리키는지를 결정하는 규칙이 <mark>스코프</mark>(Scope, 유효 범위)다. 그리고 `x`라는 이름(식별자)에 자료형, 메모리 주소, 값 같은 속성을 실제로 묶어 주는 행위를 <mark>바인딩</mark>(Binding)이라 한다.

바인딩이 일어나는 시점(<dfn>바인딩 시점</dfn>)에 따라 언어의 성격이 크게 달라진다.

| 바인딩 시점 | 결정되는 속성의 예 | 분류 |
|---|---|---|
| 언어 설계 시점 | `+` 연산자 의미, 예약어 `if` | 정적 바인딩 |
| 컴파일 시점 | 정적 타입(`int x`), 함수 오버로딩 해소, 정적 스코프 연결 | 정적 바인딩 (실행 전 확정) |
| 링크·로드 시점 | 전역 변수·함수의 메모리 주소 배치 | 정적 바인딩 |
| 실행 시점 (런타임) | 지역 변수의 스택 주소, 변수에 대입되는 값, 가상 함수 동적 디스패치, 동적 스코프 탐색 | 동적 바인딩 (실행 중 결정) |

<mark>블록 스코프와 이름 가림</mark>(Shadowing): 중괄호 `{ ... }`나 `let ... in ... end` 같은 안쪽 블록에서 바깥 블록과 같은 이름 `k`를 새로 선언하면, 안쪽 블록 안에서는 안쪽 `k`가 바깥 `k`를 가린다(shadowing).

중요한 점은 바깥 `k`의 값이 덮어씌워지는 것이 아니라 잠시 가려질 뿐이므로, 안쪽 블록이 끝나면 바깥 `k`가 원래 값 그대로 되살아난다는 것이다.

스코프 규칙의 가장 큰 갈림길은 함수 안에서 비지역 변수(자유 변수: 자기 매개변수도 지역 변수도 아닌 변수)를 어디서 찾느냐에 따른 <mark>정적 스코프</mark>와 <mark>동적 스코프</mark>의 대립이다.

<aside class="supplement">

**보충 설명.** 이 단원은 과제 자료에 이론 교안이 없어 일반 교과 내용으로 새로 작성했다. 과제의 상태 스택에서 이름을 위에서부터 찾는 방식은 동적 스코프의 모형과 닮았으며 함수 단원의 설명과 연결해 읽는다.

</aside>

### 정적(어휘적) 스코프 vs 동적 스코프

다음 세 줄짜리 프로그램에서 `g()`를 호출했을 때 반환되는 값을 추적해 보자.

```
int x = 10;
int f()  { return x; }               // f 안에서 x는 비지역(자유) 변수!
int g()  { int x = 20; return f(); } // g가 지역 변수 x를 만든 뒤 f를 호출
```

<figure class="viz" data-viz="cmp">
<p class="viz-title">그림. 정적 스코프와 동적 스코프</p>
<div class="viz-stage">
<div class="viz-tables" tabindex="0" role="region" aria-label="비교표, 가로로 움직여 볼 수 있음"><table class="viz-table viz-compare"><thead><tr><th scope="col">정적(Lexical)</th><th scope="col">동적</th></tr></thead><tbody><tr><td>함수가 정의된 위치로 변수를 찾는다</td><td>호출된 순서(호출 스택)로 변수를 찾는다</td></tr><tr><td>정적 링크를 따라 바깥 블록을 탐색</td><td>실행 시점에 결정</td></tr><tr><td>컴파일 시점에 바인딩 확정 가능</td><td>같은 함수도 호출자에 따라 다른 값을 본다</td></tr><tr><td>읽기 쉽고 예측 가능</td><td></td></tr></tbody></table></div>
</div>
<figcaption>대부분의 현대 언어는 정적 스코프를 쓴다.</figcaption>
</figure>

| 비교 항목 | 정적 스코프 (Static / Lexical Scope) | 동적 스코프 (Dynamic Scope) |
|---|---|---|
| 탐색 기준 | 함수가 <dfn>정의(작성)된 소스 코드 위치</dfn>의 바깥 블록/전역 | 함수가 <dfn>실행 중 호출된 호출 스택</dfn>을 거꾸로 거슬러 탐색 |
| 위 코드 `g()` 결과 | `f`가 정의된 전역의 `x` → <dfn>`10`</dfn> | `f`를 부른 `g`의 프레임에 있는 `x` → <dfn>`20`</dfn> |
| 가독성·유지보수 | 소스 코드만 읽으면 변수의 출처가 100% 확정됨 | 호출 경로에 따라 `f()`의 의미가 바뀌어 예측·디버깅이 매우 어려움 |
| 정적 타입 검사 | 컴파일 시점에 비지역 변수의 타입 확정 가능 | 호출자마다 `x` 타입이 다를 수 있어 정적 타입 검사가 사실상 불가 |
| 구현 메커니즘 | 정적 링크(Static Link) 또는 클로저(Closure = 코드 + 정의 환경) | 단일 상태 스택에서 위→아래로 단순 선형 검색 |
| 채택 언어 | C, C++, Java, Python, JavaScript, Rust 등 거의 모든 현대 언어 | 초기 Lisp, Bash 셸 변수, Emacs Lisp(기본 구버전) |

왜 현대 언어들이 거의 만장일치로 <dfn>정적 스코프</dfn>를 선택했을까? 동적 스코프에서는 `g()` 작성자가 지역 변수 이름을 우연히 `temp`에서 `x`로 바꿨을 뿐인데, `g()`가 부르는 라이브러리 함수 `f()`의 동작이 갑자기 깨지는 치명적 결합이 생기기 때문이다. 정적 스코프를 쓰면 함수의 의미가 호출자의 내부 구현과 완전히 격리되어 안전한 모듈화가 가능해진다.

<aside class="supplement">

**보충 설명.** 한 번의 스택 하나에서 이름을 위에서부터 찾는 인터프리터에서 함수가 호출자의 지역 변수를 보지 못하게 하려면 호출 때 새 상태(전역과 매개변수만 담은 환경)로 시작해야 한다.

</aside>

### 작동 의미론 (Operational Semantics)

문법(BNF/EBNF)은 "무엇이 올바른 코드 모양인가(Syntax)"만 규정할 뿐, "그 코드가 실행되면 어떤 결과가 나와야 하는가(Semantics)"는 말해 주지 않는다.

프로그램의 의미를 수학적으로 엄밀하게 정의하는 대표적인 세 가지 방법 중, 앞 단원들의 인터프리터 `Eval`/`V`와 1:1로 맞닿아 있는 것이 <mark>작동 의미론</mark>(Operational Semantics)이다.

작동 의미론(특히 Big-step / 자연 의미론)에서는 메모리 상태 $\sigma$(변수 이름 $\to$ 값 함수)를 두고 다음 두 판단(judgment)을 추론 규칙으로 정의한다.

- <dfn>식의 평가</dfn>: $\langle e, \sigma \rangle \Downarrow v$ ("상태 $\sigma$에서 식 $e$를 평가하면 값 $v$가 된다")
- <dfn>문장의 실행</dfn>: $\langle s, \sigma \rangle \Downarrow \sigma'$ ("상태 $\sigma$에서 문장 $s$를 실행하면 새 상태 $\sigma'$가 된다")

추론 규칙은 가로선 위에 <dfn>전제(Premises)</dfn>, 가로선 아래에 <dfn>결론(Conclusion)</dfn>을 적는 형태로 쓴다.

- <dfn>변수 조회</dfn>:

<div class="callout callout--key" data-label="공식">

$$\frac{\sigma(x) = v}{\langle x, \sigma \rangle \Downarrow v}$$

</div>

- <dfn>덧셈 식</dfn>:

$$\frac{\langle e_1, \sigma \rangle \Downarrow v_1 \qquad \langle e_2, \sigma \rangle \Downarrow v_2}{\langle e_1 + e_2, \sigma \rangle \Downarrow v_1 + v_2}$$

- <dfn>대입 문장</dfn> ($\sigma[x \mapsto v]$는 $\sigma$에서 $x$의 값만 $v$로 바꾼 새 상태):

<div class="callout callout--key" data-label="공식">

$$\frac{\langle e, \sigma \rangle \Downarrow v}{\langle x = e, \sigma \rangle \Downarrow \sigma[x \mapsto v]}$$

</div>

- <dfn>순차 실행 ($s_1; s_2$)</dfn>:

$$\frac{\langle s_1, \sigma \rangle \Downarrow \sigma_1 \qquad \langle s_2, \sigma_1 \rangle \Downarrow \sigma_2}{\langle s_1 ; s_2, \sigma \rangle \Downarrow \sigma_2}$$

- <dfn>조건문 (`if`)</dfn>:

<div class="callout callout--key" data-label="공식">

$$\frac{\langle c, \sigma \rangle \Downarrow \text{true} \qquad \langle s_1, \sigma \rangle \Downarrow \sigma'}{\langle \text{if }(c)\; s_1 \text{ else } s_2, \sigma \rangle \Downarrow \sigma'}$$

</div>

- <dfn>반복문 (`while`)</dfn>:
  - 조건이 거짓일 때 (종료):

$$\frac{\langle c, \sigma \rangle \Downarrow \text{false}}{\langle \text{while }(c)\; s, \sigma \rangle \Downarrow \sigma}$$

  - 조건이 참일 때 (본문 1회 실행 후 갱신된 상태 $\sigma_1$에서 `while` 재귀 적용):

$$\frac{\langle c, \sigma \rangle \Downarrow \text{true} \qquad \langle s, \sigma \rangle \Downarrow \sigma_1 \qquad \langle \text{while }(c)\; s, \sigma_1 \rangle \Downarrow \sigma_2}{\langle \text{while }(c)\; s, \sigma \rangle \Downarrow \sigma_2}$$

3장에서 구현한 Java 코드 `State Eval(While w, State s)`를 다시 떠올려 보면, 바로 위 `while` 추론 규칙의 세 전제를 그대로 `if (V(w.test, s).boolValue()) return Eval(w, Eval(w.body, s)); return s;`로 번역해 놓은 것임을 알 수 있다.

<aside class="supplement">

**보충 설명.** 의미론에는 작동 의미론 외에도 공리 의미론(사전, 사후 조건), 표시 의미론(수학적 함수)이 있다. 이 단원은 작동 의미론의 가장 단순한 형태만 다룬다.

</aside>

## 풀이 예제

### 예제 1: 정적 스코프 vs 동적 스코프 값 계산

<div class="callout callout--ex" data-label="풀이">

```
int a = 1;
int show() { return a; }
int run()  { int a = 5; return show() + a; }
```

`run()` 호출 결과를 두 스코프 규칙으로 각각 추적해 보자.

1. 정적 스코프:
   - `run()` 안의 덧셈 우항 `+ a`는 `run` 자신의 지역 변수 `5`.
   - `show()` 안의 `a`는 `show`가 정의된 위치인 전역 스코프의 `a = 1`.
   - 결과: `1 + 5 = 6`.
2. 동적 스코프:
   - `run()`이 지역 변수 `a = 5`를 스택에 쌓은 뒤 `show()`를 호출한다.
   - `show()` 안에서 `a`를 찾을 때 호출 스택 위에서부터 검색하므로 `run`의 `a = 5`가 먼저 잡힌다.
   - 결과: `5 + 5 = 10`.

</div>

### 예제 2: 중첩 블록의 이름 가림(Shadowing) 추적

<div class="callout callout--ex" data-label="풀이">

```
int k = 3;
{
    int k = 8;
    k = k + 1;
    print k;
}
print k;
```

1. 바깥 스코프에 `k = 3` 선언.
2. 안쪽 블록 `{ ... }` 진입: 새 지역 변수 `k = 8`이 선언되어 바깥 `k`를 가린다.
3. `k = k + 1`은 안쪽 `k`만 `9`로 바꾸고 바깥 `k`는 건드리지 않는다. 안쪽 `print k` → `9` 출력.
4. 안쪽 블록 `}` 종료: 안쪽 `k` 소멸, 바깥 `k`가 다시 드러남. 바깥 `print k` → `3` 출력.
- 전체 출력: `9 3` (만약 안쪽 블록에 `int` 없이 `k = 8;`만 적었다면 새 선언이 아니라 바깥 `k`에 대한 대입이 되어 두 번째 출력도 바뀌었을 것이다).

</div>

### 예제 3: 작동 의미론 추론 규칙의 단계별 도출

<div class="callout callout--ex" data-label="풀이">

초기 상태 $\sigma_0 = \{x \mapsto 2\}$에서 순차 문장 `y = x + 3; x = y * 2;`의 실행 결과를 추론 규칙으로 도출해 보자.

1. 첫째 문장 `y = x + 3` 평가:
   - 변수 규칙: $\sigma_0(x) = 2 \implies \langle x, \sigma_0 \rangle \Downarrow 2$, 상수 규칙: $\langle 3, \sigma_0 \rangle \Downarrow 3$.
   - 덧셈 규칙: $\langle x + 3, \sigma_0 \rangle \Downarrow 2 + 3 = 5$.
   - 대입 규칙: $\langle y = x + 3, \sigma_0 \rangle \Downarrow \sigma_1$, 여기서 $\sigma_1 = \sigma_0[y \mapsto 5] = \{x \mapsto 2,\; y \mapsto 5\}$.
2. 둘째 문장 `x = y * 2` 평가 (반드시 갱신된 상태 $\sigma_1$ 사용):
   - 변수 규칙: $\sigma_1(y) = 5 \implies \langle y, \sigma_1 \rangle \Downarrow 5$, 상수 규칙: $\langle 2, \sigma_1 \rangle \Downarrow 2$.
   - 곱셈 규칙: $\langle y \times 2, \sigma_1 \rangle \Downarrow 5 \times 2 = 10$.
   - 대입 규칙: $\langle x = y \times 2, \sigma_1 \rangle \Downarrow \sigma_2$, 여기서 $\sigma_2 = \sigma_1[x \mapsto 10] = \{x \mapsto 10,\; y \mapsto 5\}$.
3. 순차 규칙 결합:
   - $\langle y = x + 3;\; x = y \times 2,\; \sigma_0 \rangle \Downarrow \{x \mapsto 10,\; y \mapsto 5\}$.

</div>

<aside class="supplement">

보충 설명. 세 예제 모두 새로 만든 값이다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **정적 스코프와 동적 스코프 판별 기준 혼동**: "함수가 어디에 **정의(작성)**되어 있는가?"를 보면 정적 스코프, "함수가 누구에게 **호출**되었는가(호출 스택)?"를 보면 동적 스코프다. 함수 안에 지역 변수가 있느냐 없느냐가 아니라 **비지역(자유) 변수**를 해석할 때 차이가 드러난다.
- **이름 가림(재선언)과 대입(덮어쓰기) 혼동**: 안쪽 블록의 `int k = 8;`은 바깥 `k`와 별개의 새 변수를 만들어 가리는 것이고, 타입 없는 `k = 8;`은 바깥 `k`의 값을 실제로 바꾸는 대입이다.
- **순차 규칙에서 상태 전달 누락**: $\langle s_1; s_2, \sigma \rangle$에서 $s_2$를 초기 상태 $\sigma$가 아니라 반드시 $s_1$의 결과 상태 $\sigma_1$에서 평가해야 한다.
- **무한 루프의 작동 의미론 해석**: `while (true) x = x;`처럼 끝나지 않는 문장은 유한한 추론 트리(결론 상태 $\sigma'$)가 존재하지 않는다.
- **정적/동적 바인딩과 정적/동적 스코프 용어 구별**: 스코프는 **이름의 출처(어느 선언인가)**를 찾는 규칙이고, 바인딩 시점은 이름에 **타입·주소·값 등 모든 속성**이 언제 결합되는지를 포괄하는 더 넓은 개념이다.

</div>

<aside class="supplement">

**보충 설명.** 정적 스코프에서도 정의 환경과 호출 환경을 구별해야 하므로 중첩 함수가 있는 언어에서는 정적 링크로 바깥 프레임을 가리킨다.

</aside>

## 핵심 요약

- <mark>정적(어휘적) 스코프</mark>는 함수가 정의된 소스 코드 구조로 비지역 변수를 찾아 예측 가능성과 정적 타입 검사를 보장하고, <mark>동적 스코프</mark>는 실행 시 호출 스택을 거슬러 찾아 호출 경로에 따라 결과가 달라진다.
- 안쪽 블록의 재선언은 바깥 변수를 덮어쓰지 않고 일시적으로 가림(shadowing) 처리하며, 블록이 끝나면 원래 바인딩이 복원된다.
- <mark>작동 의미론</mark>은 식 평가($\langle e, \sigma \rangle \Downarrow v$)와 문장 상태 전이($\langle s, \sigma \rangle \Downarrow \sigma'$)를 추론 규칙으로 엄밀하게 정의하며, 인터프리터의 `V`와 `Eval`이 그 직접 구현이다.
