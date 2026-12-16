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

### 설탕 구문

새 문법을 언어에 넣을 때 인터프리터를 고치지 않고 파서가 기존 AST로 바꿔 주는 구문을 문법적 설탕(syntactic sugar)이라고 한다. 기본 `while`만 실행할 수 있는 인터프리터에서 `do-while`과 `for`를 지원하려면 파서에서 AST를 변환한다.

![설탕 구문(for -> while) 탈설탕화(Desugaring)와 인터프리터 상태(State) 변환 Eval(AST, σ) -> σ'](../../../assets/chapters/programming-languages/03-syntactic-sugar-interpreter.svg)

- `do S while (C);` 는 본문을 한 번 먼저 실행하는 `S; while (C) S`이다. 본문 트리를 두 번 참조하므로 같은 서브트리를 공유한다.
- `for (init; C; step) S` 는 `init; while (C) { S; step; }`로 바꾼다. 초기식과 증감식은 대입 문장이며 `for` 안에서 선언한 변수가 있으면 `let ... in ... end` 같은 지역 범위로 감싼다.

```java
Stmts doStmt() {                 // do <stmt> while ( <expr> ) ;
    match(Token.DO);
    Stmt s = stmt();
    match(Token.WHILE); match(Token.LPAREN);
    Expr c = expr();
    match(Token.RPAREN); match(Token.SEMICOLON);
    Stmts r = new Stmts();
    r.add(s);                    // 본문 한 번
    r.add(new While(c, s));      // 이후 조건 반복
    return r;
}
```

<p class="source">근거: pl-06, pl-05, do-while과 for를 파서에서 구현한 과제 설명과 코드 분석 구간</p>

### 상태와 Eval

인터프리터는 AST를 입력받아 상태를 바꾸는 함수들의 모임이다. 상태는 변수 이름과 값의 쌍을 쌓은 스택이다.

- `lookup`은 스택 위에서부터 이름을 찾아 가장 최근에 선언된 변수를 얻는다.
- `push`는 선언 시 새 쌍을 쌓고, `set`은 기존 쌍의 값을 바꾼다.
- 블록 진입 때 쌓은 선언은 블록이 끝날 때 `pop`으로 제거해 지역 변수가 사라지게 한다.

```java
State Eval(While w, State s) {
    if (V(w.test, s).boolValue())
        return Eval(w, Eval(w.body, s));    // 본문 후 다시 while
    return s;
}
State Eval(Assignment a, State s) {
    return s.set(a.id, V(a.expr, s));
}
```

문장은 `State Eval(Stmt, State)`로 상태를 바꿔 새 상태를 돌려주고, 식은 `Value V(Expr, State)`로 값을 계산한다. 문장 종류별로 오버로딩한 `Eval`이 있어 AST 노드 종류에 맞게 호출된다.

<p class="source">근거: pl-13, pl-14, Sint 인터프리터의 Eval, V 구조와 State 스택 구현</p>

### 의미의 정의

위 `Eval` 정의는 문장의 의미를 "이전 상태에서 새 상태로 가는 함수"로 정한 것이다. 이를 작동 의미론이라고 부르며 기초 개념은 마지막 단원에서 정리한다.

<aside class="supplement">

**보충 설명.** 설탕 구문의 개념과 for 변환 규칙은 일반 교과 내용을 정리했다. 아래 예제는 새로 만든 것이다.

</aside>

## 풀이 예제

### 예제 1: for 변환

`for (i = 0; i < 3; i = i + 1) print i;`를 변환한다.

```
i = 0;
while (i < 3) { print i; i = i + 1; }
```

실행하면 `0 1 2`가 출력된다.

### 예제 2: do-while 실행 차이

`x = 5; do { print x; x = x + 1; } while (x < 3);`는 조건이 처음부터 거짓이어도 본문을 한 번 실행하므로 `5`를 출력한다. 같은 조건의 `while (x < 3)`은 한 번도 실행하지 않는다.

### 예제 3: 상태 추적

상태 `{}`에서 `let int a = 4; in a = a + 1; print a; end`를 실행한다.

1. `a=4`를 push: 상태 `{<a,4>}`.
2. `a = a + 1`: `set`으로 `{<a,5>}`.
3. `print a`는 5를 출력한다.
4. `end`에서 `pop`하여 상태 `{}`로 돌아간다. 블록 밖에서 `a`를 찾으면 오류다.

<p class="source">근거: pl-06, 실행 결과 확인 구간. pl-14, State 스택 push와 pop 동작</p>

## 자주 틀리는 부분

- **do-while 변환 시 본문 누락**: 먼저 한 번 실행하는 본문을 빼먹으면 조건 거짓일 때 결과가 달라진다.
- **for의 증감식 위치**: 본문 뒤에서 실행되어야 한다. 본문 앞에 두면 값이 틀린다.
- **상태를 새로 만들지 않고 이전 상태 사용**: 문장 `Eval`은 갱신된 상태를 반환하고 다음 문장이 그것을 받아야 한다.
- **`pop` 누락**: 블록이 끝나도 지역 변수가 남아 이후 이름 충돌이나 잘못된 접근을 허용한다.
- **조건식의 타입**: `while` 조건은 `bool` 값이어야 한다.

<aside class="supplement">

**보충 설명.** `continue`와 `break`가 있는 언어에서는 `for` 변환의 `step` 위치가 달라지므로 단순 치환이 불가능하다.

</aside>

## 핵심 요약

- 설탕 구문은 파서가 기본 구문의 AST로 바꿔 주면 인터프리터를 수정하지 않아도 된다.
- 인터프리터는 문장은 상태를 바꾸는 `Eval`, 식은 값을 계산하는 `V`로 구성한다.
- 상태는 변수와 값의 스택이며 블록 진입 시 `push`, 종료 시 `pop`으로 지역 범위를 만든다.

