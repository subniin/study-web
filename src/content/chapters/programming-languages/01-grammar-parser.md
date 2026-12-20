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

컴파일러나 인터프리터에 들어오는 입력은 그저 `"if (x == 10) y = x + 1;"` 같은 1차원 문자 배열일 뿐이다. 이 문자 흐름을 한꺼번에 해석하려 하면 공백 처리, 주석 무시, 숫자 자릿수 결합, 연산자 우선순위 판별이 모두 뒤엉켜 코드가 통제 불능이 된다. 그래서 언어 처리기의 앞단(front-end)은 역할을 두 단계로 깔끔하게 나눈다.

1. <mark>어휘 분석기</mark>(Lexer / Scanner): 원시 문자 흐름을 읽어 공백과 주석을 제거하고, 언어에서 의미를 갖는 최소 단위인 <mark>토큰</mark>(Token) 열로 잘라낸다.
2. <mark>구문 분석기</mark>(Parser): Lexer가 건네주는 토큰 열이 언어의 문법(Grammar)에 맞는지 검사하고, 맞으면 계층 구조(파스 트리 또는 AST)를 세운다.

<figure class="viz" data-viz="steps">
<p class="viz-title">그림. x = 3 + 4 * 5; 를 파스 트리로</p>
<div class="viz-stage">
<ol class="viz-steps">
<li>
<h4>소스</h4>
<ol class="viz-flow"><li><b>x = 3 + 4 * 5;</b><span>문자 스트림</span></li></ol>
<p>소스는 아직 글자의 나열이다.</p>
</li>
<li>
<h4>Lexer: 토큰</h4>
<div class="viz-cellrow"><span>토큰</span><ul class="viz-cells"><li>ID(x)</li><li>=</li><li>NUM(3)</li><li>+</li><li>NUM(4)</li><li>*</li><li>NUM(5)</li><li>;</li></ul></div>
<p>어휘 분석기가 글자를 토큰으로 묶는다.</p>
</li>
<li>
<h4>Parser: 트리</h4>
<svg viewBox="0 0 400 210" role="img" aria-label="대입 아래에서 3 + (4 * 5)로 묶이는 트리" focusable="false">
<line class="g-edge" x1="200" y1="24" x2="120" y2="80"/>
<line class="g-edge" x1="200" y1="24" x2="280" y2="80"/>
<line class="g-edge" x1="280" y1="80" x2="220" y2="136"/>
<line class="g-edge" x1="280" y1="80" x2="340" y2="136"/>
<line class="g-edge" x1="340" y1="136" x2="300" y2="192"/>
<line class="g-edge" x1="340" y1="136" x2="380" y2="192"/>
<circle class="g-node" cx="200" cy="24" r="17"/>
<text class="g-nt" x="200" y="24">=</text>
<circle class="g-node" cx="120" cy="80" r="17"/>
<text class="g-nt" x="120" y="80">x</text>
<circle class="g-node" cx="280" cy="80" r="17"/>
<text class="g-nt" x="280" y="80">+</text>
<circle class="g-node" cx="220" cy="136" r="17"/>
<text class="g-nt" x="220" y="136">3</text>
<circle class="g-node" cx="340" cy="136" r="17"/>
<text class="g-nt" x="340" y="136">*</text>
<circle class="g-node" cx="300" cy="192" r="17"/>
<text class="g-nt" x="300" y="192">4</text>
<circle class="g-node" cx="380" cy="192" r="17"/>
<text class="g-nt" x="380" y="192">5</text>
</svg>
<p>문법에 따라 트리를 만든다. *가 +보다 깊어 먼저 계산된다(우선순위).</p>
</li>
</ol>
</div>
<figcaption>재귀 하강 파서는 BNF 비단말마다 함수를 하나 두고, 1토큰 미리보기(LL(1))로 어느 규칙을 쓸지 정한다.</figcaption>
</figure>

토큰은 보통 <dfn>종류(type)</dfn>와 <dfn>어휘소 값(lexeme)</dfn>의 쌍으로 표현된다. 예를 들어 `x = 123;`은 `<ID, "x">`, `<ASSIGN, "=">`, `<NUMBER, "123">`, `<SEMICOLON, ";">` 네 개의 토큰으로 변환된다.

```java
enum Token {
    INT, IF, WHILE, ID, NUMBER,
    PLUS, MINUS, STAR, SLASH,
    LPAREN, RPAREN, ASSIGN, EQ, SEMICOLON, EOF
}
```

- <dfn>열거형(`enum`) 사용 이유</dfn>: 토큰 종류를 문자열(`"plus"`, `"id"`) 대신 `enum` 상수로 정의하면 오타를 컴파일 시점에 잡아내고 `switch` 문으로 빠르고 안전하게 분기할 수 있다.
- <mark>최장 일치 규칙</mark>(Maximal Munch)과 미리 보기(Lookahead): 입력에 `==`가 들어왔을 때 첫 글자 `=`만 보고 즉시 `ASSIGN` 토큰을 반환하면 안 된다. Lexer는 다음 한 글자를 미리 확인(lookahead)해 `=`이면 `EQ`(`==`)로 묶고, 다른 문자면 `ASSIGN`(`=`)만 반환한 뒤 그 문자를 다음 토큰의 시작으로 남긴다. `ifx` 역시 예약어 `IF` + `ID("x")`가 아니라 전체를 하나의 식별자 `ID("ifx")`로 읽어야 한다.

<div class="callout callout--key" data-label="핵심">

| 비교 항목 | 어휘 분석기 (Lexer) | 구문 분석기 (Parser) |
|---|---|---|
| 입력 → 출력 | 원시 문자 스트림 → 토큰 열 | 토큰 열 → 파스 트리 / AST |
| 담당 규칙 | 정규 표현식(단어 모양: 식별자, 숫자, 연산자) | 문맥 자유 문법(문장 구조: 중첩 괄호, 블록, 수식) |
| 무시하는 것 | 공백, 탭, 줄 바꿈, 주석 | (이미 Lexer가 제거한 상태) |
| 검출하는 오류 | 불법 문자(`@`, `$`), 닫히지 않은 문자열 | 세미콜론 누락, 괄호 불일치, 잘못된 연산자 순서 |

</div>

<p class="source">근거: pl-20, pl-11, 토큰 정의와 Lexer 실습 코드 구조</p>

### BNF와 EBNF

프로그래밍 언어의 문법을 한국어나 영어 산문으로 설명하면 모호함이 남는다. 이를 수학적으로 정확하게 기술하는 표준 표기법이 <mark>BNF</mark>(Backus-Naur Form)와 그 확장판 <mark>EBNF</mark>(Extended BNF)다.

문법은 다음 두 종류의 기호와 생성 규칙(production rule)으로 이루어진다.

- <mark>터미널</mark>(Terminal): 더 이상 쪼개지지 않는 실제 토큰(`+`, `(`, `NUMBER`, `if` 등).
- <mark>논터미널</mark>(Non-terminal): 여러 토큰과 하위 규칙을 대표하는 문법 변수(`<expr>`, `<term>`, `<stmt>` 등).

| 표기 요소 | BNF | EBNF | 파서 코드 대응 |
|---|---|---|---|
| 정의 | `::=` | `->` 또는 `::=` | 함수 정의 (`void expr()`) |
| 선택 (OR) | `A \| B` | `A \| B` | `if / else if / switch` |
| 0회 이상 반복 | 재귀로만 표현 (`E -> E + T \| T`) | `{ ... }` | `while (...) { ... }` |
| 0회 또는 1회 선택 | 별도 규칙 분리 | `[ ... ]` | `if (...) { ... }` |
| 그룹화 | 별도 논터미널 도입 | `( ... )` | 인라인 묶음 |

대표적인 사칙연산 수식 문법을 EBNF로 작성해 보자.

```
<expr>   -> <term>   { ( + | - ) <term> }
<term>   -> <factor> { ( * | / ) <factor> }
<factor> -> NUMBER | ID | ( <expr> )
```

이 세 줄짜리 문법에는 <dfn>연산자 우선순위</dfn>와 <dfn>결합 법칙</dfn>이 정교하게 녹아 있다.

1. <dfn>우선순위(Precedence)</dfn>: `1 + 2 * 3`을 파싱할 때 `<expr>`이 먼저 `+`를 기준으로 `<term>`들을 나누고, 각 `<term>` 안쪽에서 `*`를 처리한다. 즉 **우선순위가 높은 연산자(`*`, `/`, 그리고 가장 높은 괄호 `()`)일수록 문법 계층에서 더 깊은(아래쪽) 규칙에 배치**된다. 그 결과 파스 트리에서 `2 * 3`이 `1 + (...)`보다 아래 서브트리로 묶여 곱셈이 먼저 평가된다.
2. <dfn>좌결합(Left-Associativity)</dfn>: `8 - 3 - 2`는 `(8 - 3) - 2 = 3`이어야지 `8 - (3 - 2) = 7`이 되어서는 안 된다. `{ (- ) <term> }` 반복을 `while`문으로 왼쪽부터 차례로 새 `Binary` 노드를 감싸 올라가면 자연스럽게 `((8 - 3) - 2)`의 좌결합 트리가 만들어진다.

<p class="source">근거: pl-02, pl-12, 문법 규칙을 함수로 옮기는 Parser 구현 구간</p>

### 재귀 하강 파서 (Recursive Descent Parser)

EBNF 문법이 주어졌을 때 가장 직관적으로 직접 코딩할 수 있는 하향식(top-down) 파싱 기법이 <mark>재귀 하강 파서</mark>다. 시작 논터미널에서 출발해 입력 토큰을 보며 알맞은 하위 논터미널 함수를 재귀적으로 호출한다.

변환 공식은 기계적으로 단순하다.

- 논터미널 `<X>` → 함수 `X()`
- 터미널 `t` → `match(t)` 호출 (현재 토큰이 `t`이면 소비하고 Lexer에서 다음 토큰을 읽음, 아니면 구문 오류 보고)
- 선택 `[ A ]` → `if (tok이 A의 시작 토큰이면) { A 처리 }`
- 반복 `{ A }` → `while (tok이 A의 시작 토큰이면) { A 처리 }`

```java
Token tok;                             // 현재 미리 보기(lookahead) 토큰 1개

void match(Token expected) {
    if (tok == expected) {
        tok = lexer.next();            // 기대한 토큰을 소비하고 다음 토큰으로 전진
    } else {
        error("Expected " + expected + ", got " + tok);
    }
}

Expr expr() {                          // <expr> -> <term> { (+ | -) <term> }
    Expr e = term();
    while (tok == Token.PLUS || tok == Token.MINUS) {
        Token op = tok;
        match(tok);                    // '+' 또는 '-' 소비
        Expr right = term();
        e = new Binary(op, e, right);  // 왼쪽부터 누적 -> 좌결합!
    }
    return e;
}

Expr term() {                          // <term> -> <factor> { (* | /) <factor> }
    Expr e = factor();
    while (tok == Token.STAR || tok == Token.SLASH) {
        Token op = tok;
        match(tok);
        e = new Binary(op, e, factor());
    }
    return e;
}
```

<dfn>LL(1) 조건과 좌재귀(Left Recursion) 문제</dfn>:
재귀 하강 파서는 보통 현재 토큰 <dfn>딱 1개</dfn>만 미리 보고 어느 분기로 갈지 즉시 결정할 수 있는 <dfn>LL(1) 문법</dfn>(Left-to-right scan, Leftmost derivation, 1-token lookahead)에서 동작한다. 이때 치명적인 금기가 <mark>좌재귀 규칙</mark>이다.

- 만약 BNF 규칙 `<expr> -> <expr> + <term> | <term>`을 그대로 함수로 옮기면, `expr()` 함수의 첫 줄이 아무 토큰도 소비하지 않은 채 다시 `expr()`을 호출한다.
- 결과: `expr() -> expr() -> expr() -> ...` 끝없는 무한 재귀에 빠져 즉시 <dfn>스택 오버플로(StackOverflowError)</dfn>가 터진다.
- 해결책: 좌재귀 규칙 `A -> A α | β`는 반드시 동치인 반복 형태 <dfn>`A -> β { α }`</dfn> (또는 우재귀 보조 규칙 `A -> β A'`, `A' -> α A' | ε`)로 바꾼 뒤 `while` 루프로 구현한다.

<p class="source">근거: pl-12, match 함수와 command, decl, stmt 규칙 함수 구조</p>

<aside class="supplement">

**보충 설명.** 이론 교안이 없어 문법 이론 부분(LL(1), 좌재귀 제거, 모호성)은 일반 교과 내용을 보충했다. 아래 예제와 문법은 모두 새로 만들었다.

</aside>

## 풀이 예제

### 예제 1: 최좌단 유도(Leftmost Derivation)와 문장 판별

<div class="callout callout--ex" data-label="풀이">

앞의 `<expr>` 문법으로 입력 `2 * (3 + 1)`을 매 단계 가장 왼쪽 논터미널부터 확장(최좌단 유도)해 보자.

```
<expr>
  => <term>
  => <factor> * <factor>
  => 2 * <factor>
  => 2 * ( <expr> )
  => 2 * ( <term> + <term> )
  => 2 * ( <factor> + <term> )
  => 2 * ( 3 + <term> )
  => 2 * ( 3 + <factor> )
  => 2 * ( 3 + 1 )
```

- 올바른 문장: 모든 논터미널이 규칙에 따라 목표 토큰 열로 유도되었으므로 문법에 합당하다.
- 틀린 문장 판별: `2 * 3 +`를 `expr()`로 추적하면 `term()`이 `2 * 3`을 정상 소비한 뒤 `while (tok == PLUS)`에 들어가 `+`를 소비하고 다시 `term()` → `factor()`를 호출한다. 그런데 남은 토큰이 `EOF`이므로 `factor()`가 기대하는 `NUMBER | ID | (` 어느 것에도 맞지 않아 구문 오류를 검출한다.

</div>

### 예제 2: 변수 선언 EBNF 작성과 재귀 하강 함수 변환

<div class="callout callout--ex" data-label="풀이">

"정수 변수 선언은 `int id;` 또는 초기식이 있는 `int id = <expr>;` 형태다."

1. EBNF 작성:
   ```
   <decl> -> int ID [ = <expr> ] ;
   ```
2. 재귀 하강 파서 변환:
   ```java
   Decl decl() {
       match(Token.INT);
       String name = lexer.value();  // match로 토큰을 넘기기 전에 식별자 이름을 먼저 저장.
       match(Token.ID);
       Expr init = null;
       if (tok == Token.ASSIGN) {    // [ = <expr> ] 선택 규칙 → if 문
           match(Token.ASSIGN);
           init = expr();
       }
       match(Token.SEMICOLON);
       return new Decl(Type.INT, name, init);
   }
   ```
   토큰의 값(`name`)을 `match(Token.ID)` 호출 직전에 뽑아 두어야 한다는 실전 디테일에 주목하자.

</div>

### 예제 3: 좌재귀 제거와 반복 변환

<div class="callout callout--ex" data-label="풀이">

쉼표로 구분된 숫자 목록 문법 `<list> -> <list> , NUMBER | NUMBER`는 좌변 `<list>`가 우변 맨 앞에 그대로 나타나는 직접 좌재귀다.

- 공식 `A -> A α | β`에서 `β = NUMBER`, `α = , NUMBER`로 대응시킨다.
- 변환 결과(EBNF): `<list> -> NUMBER { , NUMBER }`
- 파서 구현:
  ```java
  void list() {
      match(Token.NUMBER);
      while (tok == Token.COMMA) {
          match(Token.COMMA);
          match(Token.NUMBER);
      }
  }
  ```
  입력 `10, 20, 30`이 들어오면 `10`을 먼저 소비한 뒤 `, 20`, `, 30`을 `while`에서 차례로 소비하고 쉼표가 끝나면 안전하게 종료한다.

</div>

<p class="source">근거: pl-02, 간단한 문법을 파서 함수로 구현하는 과제 유형</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **어휘 분석과 구문 분석의 혼동**: `123abc`나 불법 기호 `#`을 거르는 것은 Lexer의 역할이고, `if (x > 0`처럼 닫는 괄호가 빠진 구조 오류를 잡는 것은 Parser의 역할이다.
- **좌재귀 규칙을 함수로 그대로 구현**: `expr()` 첫 줄에서 `expr()`을 부르면 입력을 한 글자도 못 읽고 즉시 스택 오버플로가 난다. 반드시 `{ ... }` 반복 형태로 고쳐 `while`로 구현한다.
- **`match` 시 토큰 갱신 누락 또는 값 읽기 순서 실수**: `match` 안에서 `tok = lexer.next()`를 빼먹으면 같은 토큰에 영원히 갇힌다. 반대로 `match(Token.ID)`를 먼저 호출한 뒤 `lexer.value()`를 읽으면 이미 다음 토큰의 값이 들어 있으므로, 값을 먼저 저장하고 `match`를 호출해야 한다.
- **우선순위 층위 뒤바뀜**: `<expr>`(덧셈/뺄셈)과 `<term>`(곱셈/나눗셈)의 위치를 거꾸로 두면 `1 + 2 * 3`이 `(1 + 2) * 3 = 9`로 잘못 파싱된다. <mark>우선순위가 낮을수록 위(바깥), 높을수록 아래(안쪽)</mark> 규칙에 둔다.
- **우결합과 좌결합 혼동**: `8 - 3 - 2`를 우재귀 `expr -> term - expr`로 구현해 버리면 `8 - (3 - 2) = 7`이 된다. 뺄셈·나눗셈은 반드시 좌결합(`while` 루프 누적)으로 구현해야 `3`이 나온다.

</div>

<aside class="supplement">

**보충 설명.** `if ... else`의 else가 어느 `if`에 붙는지 모호한 문제(dangling else)는 가장 가까운 `if`와 결합한다는 규칙으로 해결한다.

</aside>

## 핵심 요약

- <mark>Lexer</mark>는 문자 흐름에서 공백·주석을 걷어 내고 최장 일치 규칙으로 토큰 열을 생성하며, <mark>Parser</mark>는 이 토큰 열이 문법에 맞는지 검증하고 구문 구조를 만든다.
- <mark>EBNF</mark>는 `{ }` 반복, `[ ]` 선택으로 문법을 간결하게 표현하며, 높은 우선순위 연산자일수록 더 깊은 규칙에 배치한다.
- <mark>재귀 하강 파서</mark>는 논터미널을 함수로, 터미널을 `match`로, `{ }`와 `[ ]`를 `while`과 `if`로 옮겨 구현하며, 무한 재귀를 막기 위해 모든 좌재귀를 반복 형태로 제거해야 한다.
