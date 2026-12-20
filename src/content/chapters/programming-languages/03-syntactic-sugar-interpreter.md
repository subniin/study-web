---
title: 설탕 구문과 Interpreter
subject: programming-languages
order: 3
summary: 설탕 구문(do-while, for)을 기본 구문으로 변환하는 방법과 상태를 스택으로 둔 AST 인터프리터의 Eval 구조를 정리한다.
coverage: mixed
sources:
  - { id: pl-05 }
  - { id: pl-06, pages: "1-9" }
  - { id: pl-13 }
  - { id: pl-14 }
---

## 이 단원에서 배울 것

- 설탕 구문이 기존 구문의 편한 표기일 뿐이며 파서에서 기본 구문으로 바꿀 수 있음을 설명할 수 있다.
- `do-while`과 `for`를 `while`과 블록으로 변환하는 규칙을 쓸 수 있다.
- 상태(State)를 스택으로 두고 AST를 순회하며 실행하는 인터프리터의 `Eval` 구조를 이해한다.

## 핵심 개념

### 설탕 구문 (Syntactic Sugar)과 탈설탕화 (Desugaring)

언어 사용자 입장에서는 `while`만 있는 것보다 `do-while`, `for`, `x += 1` 같은 편의 문법이 많을수록 코드가 읽기 쉽다. 하지만 언어 구현자 입장에서 새 문법을 추가할 때마다 AST 노드 클래스, 타입 검사기(`Check`), 인터프리터(`Eval`), 컴파일러 코드 생성기를 전부 수정하면 코드가 비대해지고 버그가 늘어날 위험이 크다.

이 딜레마를 푸는 기법이 <mark>문법적 설탕</mark>(Syntactic Sugar)과 <mark>탈설탕화</mark>(Desugaring)다. 새 문법이 사실 기존 핵심 문법(Core Language)의 조합으로 100% 표현 가능하다면, 파서가 AST를 조립하는 단계에서 이미 있는 기본 AST 노드로 바꿔 버린다.

그러면 뒤쪽의 타입 검사기와 인터프리터는 한 줄도 고치지 않고 새 문법을 지원할 수 있다.

<figure class="viz" data-viz="steps">
<p class="viz-title">그림. 설탕 구문 풀기와 실행</p>
<div class="viz-stage">
<ol class="viz-steps">
<li>
<h4>설탕 구문</h4>
<ol class="viz-flow"><li><b>for</b><span>init; 조건; step</span></li></ol>
<p>읽기 편한 고수준 문법이다.</p>
</li>
<li>
<h4>핵심 구문으로 변환</h4>
<ol class="viz-flow"><li><b>init;</b></li><li><b>while (cond)</b><span>{ body; step }</span></li></ol>
<p>핵심 언어에 없는 for를 while로 바꾼다(desugaring).</p>
</li>
<li>
<h4>상태로 실행</h4>
<ol class="viz-flow"><li><b>Eval(Stmt, σ)</b><span>→ 새 상태 σ′</span></li><li><b>Eval(Expr, σ)</b><span>→ 값</span></li></ol>
<p>인터프리터는 변수와 값의 표(상태 σ)를 갱신하며 실행한다.</p>
</li>
</ol>
</div>
<figcaption>설탕 구문은 핵심 언어를 늘리지 않고 문법만 편하게 한다.</figcaption>
</figure>

<div class="callout callout--key" data-label="핵심">

| 설탕 구문 (사용자 표기) | 탈설탕화 결과 (기본 AST 조합) | 핵심 주의점 |
|---|---|---|
| `do S while (C);` | `S; while (C) S` | 본문 `S`를 조건 검사 전에 먼저 1회 실행; 두 자리에서 같은 AST 서브트리 `S` 참조 |
| `for (init; C; step) S` | `init; while (C) { S; step; }` | `step`은 본문 `S` **뒤**에 위치; `init`에 변수 선언이 있으면 `let init in while (C) { S; step; } end`로 스코프 격리 |
| `x += e;` | `x = x + e;` | 단, `x`가 부수효과가 있는 배열 인덱스(`a[f()] += 1`)면 단순 복제 주의 |

</div>

`do-while`을 파서에서 탈설탕화하는 실제 Java 코드는 다음과 같다.

```java
Stmts doStmt() {                 // do <stmt> while ( <expr> ) ;
    match(Token.DO);
    Stmt s = stmt();             // 본문 AST를 1번만 파싱
    match(Token.WHILE);
    match(Token.LPAREN);
    Expr c = expr();             // 조건식 AST 파싱
    match(Token.RPAREN);
    match(Token.SEMICOLON);

    Stmts r = new Stmts();       // 별도 DoWhile 노드 없이 기존 Stmts + While 재사용!
    r.add(s);                    // (1) 본문 무조건 1회 실행
    r.add(new While(c, s));      // (2) 조건이 참인 동안 같은 본문 반복
    return r;
}
```

마찬가지로 `for (init; C; step) S`도 별도의 `For` AST 노드를 만들지 않고 `Stmts` 안에 `init`과 `While(C, Stmts(S, step))`을 넣어 반환하면 된다(단 `init`이 변수 선언 `int i = 0`을 포함한다면 루프 밖에서 `i`가 보이지 않도록 `Let` 블록으로 감싸야 한다).

<p class="source">근거: pl-06, pl-05, do-while과 for를 파서에서 구현한 과제 설명과 코드 분석 구간</p>

### 상태(State) 스택과 인터프리터 `Eval` / `V`

AST 인터프리터는 트리를 직접 순회하며 프로그램을 실행하는 엔진이다. 실행 도중 변수의 현재 값을 기억하는 메모리 모델을 <mark>상태</mark>(State, 기호 $\sigma$)라고 부른다.

Language S의 인터프리터는 중첩 블록(`let ... in ... end`)의 지역 변수 수명을 자연스럽게 지원하기 위해 상태를 `(변수 이름, 값)` 쌍의 <mark>스택</mark>(Stack)으로 구현한다.

| `State` 연산 | 동작 | 호출 시점 |
|---|---|---|
| `push(id, val)` | 스택 꼭대기(top)에 새 `<id, val>` 쌍 추가 | `let` 블록 진입 시 변수 선언 처리 |
| `lookup(id)` | 스택 <dfn>꼭대기에서 바닥 방향</dfn>으로 탐색해 처음 만나는 `id`의 값 반환 | 식에서 변수 읽기(안쪽 지역 변수가 바깥 변수를 자동으로 가림) |
| `set(id, val)` | 스택 꼭대기에서부터 가장 가까운 `id`를 찾아 그 값을 `val`로 갱신 | 대입문 `x = e;` 실행 |
| `pop()` | 스택 꼭대기에서 선언된 개수만큼 쌍 제거 | `let ... end` 블록 종료 시 지역 변수 회수 |

인터프리터의 실행 함수는 크게 두 갈래로 역할이 나뉜다.

1. <dfn>식의 평가 `Value V(Expr e, State s)`</dfn>: 식을 계산해 <dfn>값(`Value`: 정수, 불리언, 문자열 등)</dfn>을 돌려준다(부수효과가 없으므로 상태 `s`를 바꾸지 않음).
2. <dfn>문장의 실행 `State Eval(Stmt st, State s)`</dfn>: 문장을 실행해 <dfn>갱신된 새 상태(`State`)</dfn>를 돌려준다.

```java
// 대입문: 우변 식 e를 현재 상태 s에서 평가한 뒤 id 값을 갱신한 상태 반환
State Eval(Assignment a, State s) {
    Value val = V(a.expr, s);
    return s.set(a.id, val);
}

// 순차 문장 목록: 앞 문장이 만든 상태를 다음 문장의 입력으로 연쇄 전달
State Eval(Stmts ss, State s) {
    for (Stmt stmt : ss.stmts) {
        s = Eval(stmt, s);
    }
    return s;
}

// while 문: 조건이 참이면 본문 실행 후 갱신된 상태로 자기 자신을 재귀 호출
State Eval(While w, State s) {
    if (V(w.test, s).boolValue()) {
        State nextState = Eval(w.body, s);
        return Eval(w, nextState);
    }
    return s;
}

// let 블록: 선언들을 push -> 본문 실행 -> 선언 개수만큼 pop하여 범위 복구
State Eval(Let l, State s) {
    s = allocate(l.decls, s);    // push
    s = Eval(l.stmts, s);        // 본문 실행
    return free(l.decls, s);     // pop
}
```

<p class="source">근거: pl-13, pl-14, Sint 인터프리터의 Eval, V 구조와 State 스택 구현</p>

### 의미의 정의와의 연결

위 `Eval` 함수의 시그니처 `(Stmt, State) -> State`는 단순한 구현 요령이 아니라, 프로그래밍 언어 이론에서 프로그램의 의미를 수학적으로 정의하는 <dfn>작동 의미론(Operational Semantics)</dfn>의 상태 전이 규칙 $\langle s, \sigma \rangle \Downarrow \sigma'$를 Java 코드로 1:1 옮긴 것이다.

이 형식 표기법은 마지막 단원(Scope와 의미론)에서 본격적으로 정리한다.

<aside class="supplement">

**보충 설명.** 설탕 구문의 개념과 for 변환 규칙은 일반 교과 내용을 정리했다. 아래 예제는 새로 만든 것이다.

</aside>

## 풀이 예제

### 예제 1: `for` 루프 탈설탕화와 실행 추적

<div class="callout callout--ex" data-label="풀이">

소스 코드 `for (int i = 0; i < 3; i = i + 1) print i;`가 파서에서 탈설탕화되면 다음 AST 구조와 동치가 된다.

```
let int i = 0;
in
    while (i < 3) {
        print i;
        i = i + 1;
    }
end
```

실행 추적:

1. `let` 진입: 상태 스택에 `<i, 0>` push → 상태 `[<i, 0>]`.
2. `while` 1회차: `V(i < 3) = true` → `print 0` → `i = 1` → 상태 `[<i, 1>]`.
3. `while` 2회차: `V(i < 3) = true` → `print 1` → `i = 2` → 상태 `[<i, 2>]`.
4. `while` 3회차: `V(i < 3) = true` → `print 2` → `i = 3` → 상태 `[<i, 3>]`.
5. `while` 4회차: `V(i < 3) = false` → 루프 종료.
6. `end` 도달: `<i, 3>` pop → 상태 `[]`. 출력은 `0 1 2`이고 루프 밖에서는 `i`에 접근할 수 없다.

</div>

### 예제 2: `do-while`과 `while`의 조건 거짓 시 동작 차이

<div class="callout callout--ex" data-label="풀이">

초기 상태 `[<x, 5>]`에서 두 문장을 비교해 보자.

- `while (x < 3) { print x; x = x + 1; }`: 처음부터 `5 < 3`이 `false`이므로 본문이 0회 실행되고 아무것도 출력하지 않는다. 최종 `x = 5`.
- `do { print x; x = x + 1; } while (x < 3);`: 탈설탕화된 `S; while (x < 3) S`에 따라 먼저 앞의 `S`가 무조건 1회 실행되어 `5`를 출력하고 `x`가 `6`이 된다. 이어서 `while (6 < 3)`이 `false`로 종료된다. 최종 출력 `5`, 최종 `x = 6`.

</div>

### 예제 3: `let` 블록 중첩과 상태 스택 변화 추적

<div class="callout callout--ex" data-label="풀이">

초기 상태 `[]`에서 다음 프로그램을 단계별로 추적한다.

```
let int a = 4;
in
    a = a + 1;
    let int a = 10;
    in
        print a;
    end
    print a;
end
```

| 단계 | 실행 문장 | 상태 스택 (바닥 → 꼭대기) | 출력 / 설명 |
|---|---|---|---|
| 1 | 바깥 `let int a = 4` | `[<a, 4>]` | 바깥 `a` push |
| 2 | `a = a + 1` | `[<a, 5>]` | 꼭대기의 `a`를 5로 `set` |
| 3 | 안쪽 `let int a = 10` | `[<a, 5>, <a, 10>]` | 안쪽 `a` push (바깥 `a`를 가림) |
| 4 | 안쪽 `print a` | `[<a, 5>, <a, 10>]` | 꼭대기부터 검색 → `10` 출력 |
| 5 | 안쪽 `end` | `[<a, 5>]` | 안쪽 `<a, 10>` pop |
| 6 | 바깥 `print a` | `[<a, 5>]` | 살아남은 바깥 `a` 검색 → `5` 출력 |
| 7 | 바깥 `end` | `[]` | 바깥 `<a, 5>` pop (이후 `a` 참조 시 오류) |

</div>

<p class="source">근거: pl-06, 실행 결과 확인 구간. pl-14, State 스택 push와 pop 동작</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **`do-while` 변환 시 선행 본문 누락**: `do S while (C)`를 그냥 `while (C) S`로 바꿔 버리면 조건이 처음부터 거짓일 때 최소 1회 실행 보장이 깨진다. 반드시 `S; while (C) S`로 구성한다.
- **`for` 변환 시 증감식(`step`) 위치 실수**: `while (C) { step; S; }`처럼 `step`을 본문 앞에 두면 첫 반복의 초기값이 건너뛰어지고 마지막 값이 한 칸 밀린다. 반드시 `S` 뒤에 `step`을 둔다.
- **갱신된 상태(`State`) 반환값 무시**: `Eval(s1, state); Eval(s2, state);`처럼 `s1`이 돌려준 새 상태를 받지 않고 옛 `state`를 넘기면 불변 상태 모델에서 앞 문장의 대입 효과가 모두 증발한다. 항상 `state = Eval(stmt, state);`로 체이닝한다.
- **블록 종료 시 `pop` 누락**: `let ... end` 끝에서 선언 개수만큼 `pop`하지 않으면 지역 변수가 스택에 영구히 쌓여 블록 밖에서도 접근되거나 메모리가 샌다.
- **`continue`와 탈설탕화의 한계**: `continue`가 있는 언어에서 `for (init; C; step) S`를 단순히 `init; while (C) { S; step; }`로 바꾸면 `S` 안의 `continue`가 `step`까지 건너뛰어 버려 무한 루프가 생긴다. 제어 이탈 구문이 있으면 탈설탕화만으로 처리할 수 없고 별도 AST 노드나 보조 플래그가 필요하다.

</div>

<aside class="supplement">

**보충 설명.** `continue`와 `break`가 있는 언어에서는 `for` 변환의 `step` 위치가 달라지므로 단순 치환이 불가능하다.

</aside>

## 핵심 요약

- <mark>설탕 구문</mark>(Syntactic Sugar)은 파서 단계에서 기존 기본 AST 노드로 변환(탈설탕화)하여 인터프리터 수정 없이 편의 문법을 제공한다(`do-while -> S; while(C) S`, `for -> init; while(C){ S; step; }`).
- 인터프리터는 식의 값을 구하는 `V(Expr, State) -> Value`와 문장을 실행해 상태를 갱신하는 `Eval(Stmt, State) -> State`의 상호 재귀로 동작한다.
- <mark>상태</mark>(`State`)는 `<변수, 값>` 쌍의 스택이며, 블록 진입 시 `push`, 조회·대입 시 꼭대기부터 탐색(`lookup`/`set`), 종료 시 `pop`으로 지역 변수의 수명과 이름 가림을 구현한다.
