---
title: 문법과 Parser
subject: programming-languages
order: 1
summary: 토큰과 Lexer, BNF와 EBNF 문법 표기, 재귀 하강 파서의 작성 규칙과 좌재귀, 연산자 우선순위 처리를 정리한다.
coverage: mixed
sources:
  - { id: pl-02 }
  - { id: pl-11 }
  - { id: pl-12 }
  - { id: pl-20 }
---

## 이 단원에서 배울 것

- 소스 코드가 토큰으로 나뉘는 과정(어휘 분석)과 문법 검사(구문 분석)를 구별할 수 있다.
- BNF와 EBNF로 간단한 문법을 쓰고 유도로 문장이 문법에 맞는지 확인할 수 있다.
- EBNF 규칙 하나를 함수 하나로 옮기는 재귀 하강 파서를 작성하고 좌재귀 문제와 우선순위 처리를 설명할 수 있다.

## 핵심 개념

### Lexer와 토큰

Lexer(스캐너)는 문자 흐름을 의미 있는 최소 단위인 토큰으로 자른다. 토큰은 종류(예약어, 식별자, 숫자, 연산자, 구분자)와 값을 가진다. 파서는 Lexer에게 다음 토큰을 요청해 문법을 확인한다.

![소스 코드 -> Lexer(토큰열) -> 재귀 하강 Parser(파스 트리) 구문 분석 파이프라인](../../../assets/chapters/programming-languages/01-grammar-parser.svg)

```java
enum Token { INT, IF, WHILE, ID, NUMBER, PLUS, MINUS, STAR,
             LPAREN, RPAREN, ASSIGN, SEMICOLON, EOF }
```

토큰 종류를 `enum`으로 미리 정의해 두면 문자열 비교보다 오타가 적고 `switch`로 분기하기 쉽다. 공백과 주석은 Lexer가 버린다. `==`와 `=`처럼 앞부분이 같은 연산자는 한 글자를 더 읽어 보고(미리 보기) 길게 맞는 쪽을 택한다.

<p class="source">근거: pl-20, pl-11, 토큰 정의와 Lexer 실습 코드 구조</p>

### BNF와 EBNF

문법은 터미널(토큰)과 논터미널(규칙 이름)로 된 생성 규칙의 모임이다.

- BNF: `<expr> ::= <expr> + <term> | <term>` 처럼 `::=`(또는 `->`), 선택은 `|`.
- EBNF는 반복과 선택을 간결하게 한 확장이다. `{ ... }`는 0번 이상 반복, `[ ... ]`는 0번 또는 1번 선택, `( ... )`는 묶음.

```
<expr>   -> <term>   { (+ | -) <term> }
<term>   -> <factor> { (* | /) <factor> }
<factor> -> NUMBER | ID | ( <expr> )
```

위 문법에서 `1 + 2 * 3`은 `*`가 더 아래 규칙인 `term`에서 묶이므로 곱셈이 먼저 계산되는 구조다. 우선순위가 높은 연산자일수록 문법에서 더 깊은 규칙에 둔다. 반복을 `{ }`로 쓰면 연산이 왼쪽에서 오른쪽으로 묶이는 좌결합이 된다.

<p class="source">근거: pl-02, pl-12, 문법 규칙을 함수로 옮기는 Parser 구현 구간</p>

### 재귀 하강 파서

논터미널마다 함수 하나를 만들고, 터미널은 `match`로 소비한다. 반복은 `while`, 선택은 `if` 또는 `switch`로 옮긴다.

```java
Token tok;                             // 현재 토큰

void match(Token t) {
    if (tok == t) tok = lexer.next();
    else error(t);
}

Expr expr() {                          // <expr> -> <term> { (+|-) <term> }
    Expr e = term();
    while (tok == Token.PLUS || tok == Token.MINUS) {
        Token op = tok;
        match(tok);
        e = new Binary(op, e, term());
    }
    return e;
}
```

이 방식은 규칙이 다음 토큰 하나로 구별되는 문법(LL(1))에서 동작한다. 좌재귀 규칙 `<expr> -> <expr> + <term>`을 그대로 함수로 옮기면 `expr()`이 입력을 소비하기 전에 자기 자신을 호출하여 무한 재귀가 된다. 그래서 EBNF의 `{ }` 반복으로 바꾼다. 오류가 나면 어떤 토큰을 기대했고 무엇이 왔는지 알리고 다음 토큰으로 넘어가 계속 검사하도록 구현할 수 있다.

<p class="source">근거: pl-12, match 함수와 command, decl, stmt 규칙 함수 구조</p>

<aside class="supplement">

**보충 설명.** 이론 교안이 없어 문법 이론 부분(LL(1), 좌재귀 제거, 모호성)은 일반 교과 내용을 보충했다. 아래 예제와 문법은 모두 새로 만들었다.

</aside>

## 풀이 예제

### 예제 1: 유도

위의 `expr` 문법으로 `2 * (3 + 1)`을 최좌단 유도한다.

1. `expr -> term -> factor * factor`
2. 첫 `factor -> 2`. 둘째 `factor -> ( expr )`.
3. 안쪽 `expr -> term + term -> 3 + 1`.
4. 문장이 규칙으로 모두 유도되므로 문법에 맞는다. `2 * 3 +` 는 `+` 뒤에 `term`이 없어 유도할 수 없으므로 틀린 문장이다.

### 예제 2: 문법 작성

"정수 변수 선언 `int id;` 또는 `int id = <expr>;`"를 EBNF로 쓴다.

```
<decl> -> int ID [ = <expr> ] ;
```

이를 파서로 옮기면 `match(INT); match(ID); if (tok == ASSIGN) { match(ASSIGN); expr(); } match(SEMICOLON);`이다.

### 예제 3: 좌재귀 제거

`<list> -> <list> , NUMBER | NUMBER`는 좌재귀이다. 같은 언어를 `<list> -> NUMBER { , NUMBER }`로 쓰면 `while (tok == COMMA)` 반복으로 구현할 수 있다.

<p class="source">근거: pl-02, 간단한 문법을 파서 함수로 구현하는 과제 유형</p>

## 자주 틀리는 부분

- **어휘와 구문의 혼동**: Lexer는 토큰 단위, 파서는 토큰 순서(문법)를 본다.
- **좌재귀 그대로 구현**: 무한 재귀가 난다. 반복 형태로 바꾼다.
- **`match`와 현재 토큰 갱신**: `match`가 성공하면 다음 토큰으로 넘어가야 한다. 넘기지 않으면 같은 토큰에서 반복한다.
- **우선순위와 결합 규칙**: 규칙 수준이 높을수록 우선순위가 낮다. 뺄셈은 좌결합이라 `8-3-2 = 3`이다.
- **세미콜론 같은 구분자 누락**: 문법에 있는 터미널은 모두 `match`한다.

<aside class="supplement">

**보충 설명.** `if ... else`의 else가 어느 `if`에 붙는지 모호한 문제(dangling else)는 가장 가까운 `if`와 결합한다는 규칙으로 해결한다.

</aside>

## 핵심 요약

- Lexer는 소스를 토큰으로 나누고 파서는 토큰열이 문법에 맞는지 확인한다.
- EBNF의 반복 `{ }`, 선택 `[ ]`는 각각 `while`, `if`로 옮기며 좌재귀는 반복으로 바꾼다.
- 우선순위가 높은 연산자는 문법의 더 깊은 규칙에 두고 `{ }` 반복으로 좌결합을 만든다.

