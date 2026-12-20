---
title: 함수와 호출 Stack
subject: programming-languages
order: 5
summary: 함수 정의와 호출의 문법 확장, 인자 평가와 활성 레코드, 호출 스택, 반환값 처리와 재귀를 인터프리터 관점에서 정리한다.
coverage: mixed
sources:
  - { id: pl-01 }
  - { id: pl-09, pages: "1-9" }
---

## 이 단원에서 배울 것

- 함수 정의, 매개변수 목록, 호출식, `return`을 문법과 AST에 추가하는 방법을 설명할 수 있다.
- 함수 호출 시 인자 평가, 메모리(스택 프레임) 할당, 본문 실행, 반환값 전달의 순서를 추적할 수 있다.
- 재귀 호출에서 호출 스택이 쌓이고 풀리는 과정을 그릴 수 있다.

## 핵심 개념

### 문법과 AST 확장

함수가 없는 언어에서는 같은 계산을 여러 곳에서 쓸 때마다 코드를 복사해야 하고, 재귀적 분할 정복 같은 구조도 표현할 수 없다. Language S에 함수를 도입하면 명령·문장·식의 세 층위에서 문법과 AST가 함께 확장된다.

```
<function> -> <type> ID ( [ <params> ] ) <stmt>
<params>   -> <type> ID { , <type> ID }
<stmt>     -> ... | return [ <expr> ] ; | <call> ;
<factor>   -> ... | <call>
<call>     -> ID ( [ <expr> { , <expr> } ] )
```

여기서 파서가 구현상 주의해야 할 지점이 <dfn>LL(1) 선행 토큰 충돌(ID로 시작하는 문장들)</dfn>이다.

- 문장 시작에서 `ID` 토큰을 만났을 때, 그것이 대입문 `x = 3;`, 배열 대입 `a[0] = 3;`, 함수 호출문 `foo(3);` 중 무엇인지는 `ID` 하나만 봐서는 알 수 없다.
- 따라서 `ID`를 먼저 읽은 뒤 <dfn>바로 다음 토큰</dfn>을 보고 분기한다:
  - `(`가 오면 → <dfn>함수 호출(`Call`)</dfn>
  - `[`가 오면 → <dfn>배열 대입(`Array` 좌변)</dfn>
  - `=`가 오면 → <dfn>일반 변수 대입(`Assignment`)</dfn>

AST 노드 측면에서는 다음 두 클래스가 추가된다.

- **`Function(Type returnType, Identifier id, Decls params, Stmt body)`**: 함수 정의를 표현한다. 매개변수 목록 `params`는 기존 변수 선언 목록 `Decls`와 구조가 똑같으므로 재사용할 수 있다.
- <dfn>`Call(Identifier name, Exprs args)`</dfn>: 함수 호출식/호출문을 표현한다. `Expr`을 상속하면 `x = f(3) + 1;`처럼 식 안에 자연스럽게 들어가고, `Expr`이 `Stmt`를 상속하는 설계에서는 `foo(3);` 단독 문장으로도 쓸 수 있다.
- <dfn>`Return(Identifier fid, Expr expr)`</dfn>: 함수 본문 실행을 즉시 중단하고 호출자에게 결과값을 돌려준다.

<p class="source">근거: pl-01, pl-09, 함수를 위한 EBNF 확장과 Parser의 params, call 구현 구간</p>

### 함수 호출 과정과 인자 전달 방식

<div class="callout callout--key" data-label="절차">

인터프리터가 호출식 `f(a1, a2)`를 만나면 다음 <mark>6단계 호출 규약</mark>을 순서대로 실행한다.

1. <dfn>함수 정의 조회</dfn>: 별도의 함수 테이블(`FuncTable` 또는 전역 상태)에서 이름 `f`에 해당하는 `Function` AST 노드를 찾는다. 인자 개수와 매개변수 개수가 다르면 오류다.
2. <dfn>실인자(Actual Arguments) 평가</dfn>: 인자 식 `a1`, `a2`를 반드시 <mark>호출자의 현재 상태</mark>에서 평가해 값 `v1`, `v2`를 얻는다. (새 프레임에서 평가하면 호출자의 지역 변수를 찾을 수 없다.)
3. <dfn>새 프레임(활성 레코드) 생성 및 바인딩</dfn>: 피호출자(callee) 전용의 새 지역 상태(또는 스택 프레임)를 만들고, 형식 매개변수 `p1`, `p2`에 방금 계산한 값 `v1`, `v2`를 순서대로 `push`한다.
4. <dfn>함수 본문 실행</dfn>: 새 프레임 위에서 `f.body`를 실행한다. 함수 내부에서 선언되는 지역 변수도 이 프레임에 `push`된다.
5. <dfn>`return` 처리와 조기 탈출</dfn>: 본문 실행 중 `return e;`를 만나면 `e`를 평가해 반환값으로 기록하고, 남은 뒷문장들을 실행하지 않고 즉시 함수 본문을 빠져나온다.
6. <dfn>프레임 회수(`pop`) 및 값 반환</dfn>: 피호출자 프레임을 스택에서 제거해 호출 이전 상태를 복원하고, 반환값을 `Call` 식의 평가 결과로 돌려준다.

</div>

```java
Value Eval(Call c, State st) {
    Function f = lookupFunction(c.name);        // 1. 함수 정의 조회
    State callee = new State(globalState);      // 3. 전역 + 새 프레임 준비
    for (int i = 0; i < f.params.size(); i++) {
        Value v = V(c.args.get(i), st);         // 2. 인자는 반드시 호출자 상태 st에서 평가!
        callee.push(f.params.get(i).id, v);     // 3. 매개변수 바인딩
    }
    Value result = execBody(f.body, callee);    // 4~5. 본문 실행 및 return 값 포착
    return result;                              // 6. callee 프레임은 자동 폐기되고 값만 반환
}
```

인자를 매개변수에 묶는 방식에 따라 호출자의 변수에 미치는 영향이 달라진다.

| 전달 방식 | 동작 원리 | 함수 내 `x = x + 1`이 호출자 변수 `a`에 미치는 영향 | 대표 언어 |
|---|---|---|---|
| <mark>값 전달</mark> (Call by Value) | 실인자 식을 평가한 <dfn>값의 복사본</dfn>을 매개변수에 저장 | <dfn>영향 없음</dfn> (`a` 그대로 유지) | C, Java, Language S |
| <mark>참조 전달</mark> (Call by Reference) | 실인자 변수의 <dfn>메모리 주소(별명)</dfn>를 매개변수에 연결 | <dfn>원본 `a`가 함께 변경됨</dfn> | C++(`int&`), C#(`ref`) |
| <dfn>이름 전달 (Call by Name)</dfn> | 평가하지 않은 인자 식 자체를 텍스트처럼 대입해 사용 시마다 재평가 | 인자 식이 사용될 때마다 재평가(지연 평가의 기원) | Algol 60 |

<p class="source">근거: pl-01, pl-09, 함수 호출 시 인자 계산, 메모리 할당, 본문 계산, 결과 반환 흐름 설명</p>

### 호출 스택(Call Stack)과 활성 레코드(Activation Record)

함수 `A`가 `B`를 부르고 `B`가 `C`를 부르면, 종료는 항상 `C -> B -> A` 순으로 마지막에 불린 함수가 먼저 끝난다(LIFO). 따라서 실행 중인 함수들의 메모리 공간은 자연스럽게 <mark>호출 스택</mark>(Call Stack)으로 관리된다.

<figure class="viz" data-viz="layers">
<p class="viz-title">그림. fact(3)의 호출 스택 (위가 최신)</p>
<div class="viz-stage">
<ol class="viz-layers">
<li><b>#3 fact(1)</b><span>기저, 1 반환</span></li>
<li><b>#2 fact(2)</b><span>대기</span></li>
<li><b>#1 fact(3)</b><span>대기</span></li>
<li><b>#0 main()</b></li>
</ol>
</div>
<figcaption>함수 호출은 인자 평가(값에 의한 호출), 프레임 생성, 본문 실행, 반환 값 전달과 프레임 제거 순으로 진행된다.</figcaption>
</figure>

실제 컴파일러와 CPU(예: C/x86-64)가 함수 호출 1회당 스택에 쌓는 데이터 묶음을 <mark>활성 레코드</mark>(Activation Record) 또는 <mark>스택 프레임</mark>(Stack Frame)이라 하며, 보통 다음 정보들로 이루어진다.

- <dfn>매개변수(Parameters)</dfn>와 <dfn>지역 변수(Local Variables)</dfn>: 이번 호출만의 독립된 저장 공간.
- <dfn>복귀 주소(Return Address)</dfn>: `return` 시 돌아가 이어서 실행할 호출자의 다음 명령어 주소(SIC의 `L` 레지스터에 대응).
- <dfn>동적 링크(Dynamic Link / Control Link)</dfn>: 이전(호출자) 스택 프레임의 시작 위치(프레임 포인터 `FP`)를 가리켜, `pop`할 때 호출자 프레임을 즉시 복구하게 해 준다.
- <dfn>반환값 슬롯(Return Value)</dfn> 및 <dfn>정적 링크(Static Link, 중첩 함수 지원 시)</dfn>.

<dfn>재귀 호출(Recursion)이 동작하는 원리</dfn>: 재귀 함수 `fact(n)`은 코드 영역에 단 하나만 존재하지만, 호출될 때마다 <dfn>서로 독립된 새 활성 레코드</dfn>가 스택 위에 차곡차곡 쌓인다. 즉 `fact(3)`의 `n=3`과 `fact(2)`의 `n=2`는 서로 다른 프레임에 저장되어 절대 충돌하지 않는다.

기저 조건(base case, `n <= 1`)에 도달하면 더 이상 프레임을 쌓지 않고 값을 반환하면서 스택이 위에서부터 한 층씩 풀려 올라온다. 만약 기저 조건이 없거나 잘못되어 재귀가 멈추지 않으면, 할당된 스택 메모리가 바닥나 <dfn>스택 오버플로(Stack Overflow)</dfn> 오류가 발생한다.

<aside class="supplement">

**보충 설명.** 활성 레코드의 구성(복귀 주소, 매개변수, 지역 변수, 이전 프레임 포인터)은 일반 교과 내용을 보충했다. 과제의 인터프리터는 상태 스택 위에 프레임을 쌓는 단순한 모형이다.

</aside>

## 풀이 예제

### 예제 1: 일반 함수 호출 상태 추적

<div class="callout callout--ex" data-label="풀이">

```
int twice(int n) { return n * 2; }
int main_val = twice(3) + 1;
```

1. `main_val` 초기식 `Binary(+, Call(twice, [3]), 1)` 평가 시작.
2. 왼쪽 피연산자 `Call(twice, [3])` 실행:
   - 호출자 상태에서 인자 `3` 평가 → `Value(3)`.
   - 새 프레임 push: `[<n, 3>]`.
   - `twice` 본문 `return n * 2;` 실행 → `3 * 2 = 6` 반환.
   - `twice` 프레임 pop.
3. 호출식 자리가 `6`으로 치환되어 `6 + 1 = 7` 계산 완료 → `main_val = 7`.

</div>

### 예제 2: 재귀 팩토리얼 호출 스택 추적 (`fact(3)`)

<div class="callout callout--ex" data-label="풀이">

```
int fact(int n) {
    if (n <= 1) return 1;
    return n * fact(n - 1);
}
```

스택의 쌓임(Push)과 풀림(Pop)을 단계별로 추적하면 다음과 같다.

| 단계 | 동작 | 호출 스택 상태 (바닥 → 꼭대기) | 반환 / 계산 |
|---|---|---|---|
| 1 | `fact(3)` 호출 | `[fact(n=3)]` | `3 <= 1` 거짓 → `3 * fact(2)` 대기 |
| 2 | `fact(2)` 호출 | `[fact(n=3), fact(n=2)]` | `2 <= 1` 거짓 → `2 * fact(1)` 대기 |
| 3 | `fact(1)` 호출 | `[fact(n=3), fact(n=2), fact(n=1)]` | `1 <= 1` 참 → 기저 조건 도달. |
| 4 | `fact(1)` 반환 | `[fact(n=3), fact(n=2)]` | `1` 반환 → `fact(2)`가 `2 * 1 = 2` 계산 |
| 5 | `fact(2)` 반환 | `[fact(n=3)]` | `2` 반환 → `fact(3)`이 `3 * 2 = 6` 계산 |
| 6 | `fact(3)` 반환 | `[]` | 최종 결과 `6` 반환 (최대 스택 깊이 = 3) |

</div>

### 예제 3: 값 전달(Call by Value) 대 참조 전달 비교

<div class="callout callout--ex" data-label="풀이">

```
void inc(int x) { x = x + 1; }
int a = 5;
inc(a);
print a;
```

- 값 전달 (Language S 기본): `inc(a)` 호출 시 호출자의 `a` 값 `5`를 복사해 새 프레임의 `<x, 5>`에 넣는다. `inc` 안에서 `x`가 `6`이 되더라도 `inc` 종료 시 프레임이 폐기되며, 호출자의 `a`는 손대지 않았으므로 `5`가 출력된다.
- 만약 참조 전달이었다면: `x`가 호출자의 `a` 메모리 위치를 직접 가리키므로 `x = x + 1`이 `a`를 `6`으로 바꾸어 `6`이 출력된다.

</div>

<aside class="supplement">

보충 설명. 세 예제는 모두 새로 만든 값이다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **인자를 피호출자 프레임에서 평가하는 버그**: `callee`에 빈 프레임을 만든 뒤 `V(arg, callee)`로 인자를 평가하면, 호출자 변수 `a`를 `inc(a)`에 넘길 때 미선언 변수 오류가 나거나, 심지어 매개변수 이름이 우연히 `a`와 같을 때 방금 바인딩된 다른 매개변수 값을 읽어 버린다. 인자는 **반드시 호출자 상태 `st`에서 모두 평가**한 뒤 새 프레임에 넣어야 한다.
- **`return` 이후 남은 문장이 계속 실행되는 버그**: `if (n <= 1) return 1; print 999;`에서 `return`이 반환값만 기록하고 블록 실행을 끊지 않으면 `999`까지 실행되어 버린다. 인터프리터에서 `return`을 만났음을 표시하는 플래그나 예외/상태 표시로 즉시 본문 루프를 탈출해야 한다.
- **프레임 `pop` 누락**: 함수 종료 후 매개변수와 지역 변수를 상태 스택에서 제거하지 않으면, 다음 호출 시 옛 변수가 남아 있거나 스택이 계속 부풀어 오른다.
- **`void` 함수의 반환값 사용**: 반환 타입이 `void`인 함수를 `int y = inc(a);`처럼 식 안에 쓰면 정적 타입 검사에서 오류로 잡아야 한다.
- **재귀 기저 조건 누락 또는 수렴 실패**: `fact(n)`에서 `fact(n)`을 다시 부르거나 음수 `fact(-1)`을 막지 못하면 기저 조건에 영원히 닿지 못해 스택 오버플로가 난다.

</div>

<aside class="supplement">

**보충 설명.** 호출자의 지역 변수가 함수 안에서 보이는지는 스코프 규칙(정적 스코프 또는 동적 스코프)에 달려 있으며 마지막 단원에서 정리한다.

</aside>

## 핵심 요약

- 함수를 추가하려면 문법과 AST에 `Function`, `Call`, `Return`을 확장하고, 파서에서 `ID` 뒤의 `(`, `[`, `=` 토큰으로 호출과 대입을 구분한다.
- 함수 호출은 함수 조회 → 호출자 상태에서 인자 평가 → 새 프레임 생성 및 매개변수 바인딩 → 본문 실행 → `return` 값 회수 및 프레임 제거의 6단계로 진행된다.
- 실행 중인 함수들은 LIFO <mark>호출 스택</mark> 위에 독립된 <mark>활성 레코드(스택 프레임)</mark>로 쌓이므로, 재귀 호출에서도 각 호출의 매개변수와 지역 변수가 서로 간섭하지 않는다.
