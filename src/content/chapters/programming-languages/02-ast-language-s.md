---
title: AST와 Language S
subject: programming-languages
order: 2
summary: 추상 구문 트리의 개념, Language S의 문법 구성, Java 클래스로 노드를 만들고 파서가 AST를 생성하는 방법을 정리한다.
coverage: mixed
sources:
  - { id: pl-03 }
  - { id: pl-04, pages: "1-9" }
  - { id: pl-10 }
---

## 이 단원에서 배울 것

- 구체 구문 트리와 추상 구문 트리(AST)의 차이를 설명할 수 있다.
- Language S의 선언, 문장, 식으로 이루어진 구성을 읽고 파서가 만드는 AST를 그릴 수 있다.
- AST 노드 클래스 계층과 `display()` 같은 출력 메서드의 구조를 설계할 수 있다.

## 핵심 개념

### 왜 AST인가 (CST vs AST)

파서가 문법 규칙을 따라 유도를 그대로 트리로 기록하면 <mark>구체 구문 트리</mark>(CST, Concrete Syntax Tree, 파스 트리)가 만들어진다. 그런데 CST는 이후 단계(타입 검사, 인터프리터 실행, 코드 생성)에서 쓰기에는 군더더기가 너무 많다.

- `expr -> term -> factor -> 1`처럼 단순히 우선순위를 맞추기 위해 거쳐 간 중간 논터미널 노드가 수없이 생긴다.
- `(`, `)`, `{`, `}`, `;` 같은 문법 구분자(구두점)가 모두 단말 노드로 매달려 있다.

이 불필요한 문법 장식을 모두 걷어 내고, 프로그램의 실질적 의미(연산자, 피연산자, 제어 흐름 구조)만 압축해 담은 트리가 <mark>추상 구문 트리</mark>(AST, Abstract Syntax Tree)다.

<figure class="viz" data-viz="net">
<p class="viz-title">그림. 수식 3 + 4 * 5의 AST</p>
<div class="viz-stage viz-net">
<svg viewBox="0 0 400 180" role="img" aria-label="Binary +의 왼쪽이 Int 3, 오른쪽이 Binary *이고 그 아래 Int 4와 Int 5" focusable="false">
<line class="g-edge" x1="200" y1="24" x2="110" y2="88"/>
<line class="g-edge" x1="200" y1="24" x2="290" y2="88"/>
<line class="g-edge" x1="290" y1="88" x2="230" y2="152"/>
<line class="g-edge" x1="290" y1="88" x2="350" y2="152"/>
<rect class="g-node" x="156" y="8" width="88" height="32" rx="4"/>
<text class="g-nt" x="200" y="24">Binary +</text>
<rect class="g-node" x="76" y="72" width="68" height="32" rx="4"/>
<text class="g-nt" x="110" y="88">Int 3</text>
<rect class="g-node" x="246" y="72" width="88" height="32" rx="4"/>
<text class="g-nt" x="290" y="88">Binary *</text>
<rect class="g-node" x="196" y="136" width="68" height="32" rx="4"/>
<text class="g-nt" x="230" y="152">Int 4</text>
<rect class="g-node" x="316" y="136" width="68" height="32" rx="4"/>
<text class="g-nt" x="350" y="152">Int 5</text>
</svg>
</div>
<figcaption>파스 트리(CST)는 문법 기호와 괄호까지 모두 담고, AST는 의미에 필요한 노드만 남긴다. Language S의 프로그램은 선언부(Decls)와 문장들(Stmts)로 이루어진다.</figcaption>
</figure>

<div class="callout callout--key" data-label="핵심">

| 비교 항목 | 구체 구문 트리 (CST / Parse Tree) | 추상 구문 트리 (AST) |
|---|---|---|
| 포함 요소 | 모든 논터미널과 모든 터미널(괄호, `;`, `,` 포함) | 의미 있는 연산자·문장·식 노드만 포함 |
| 트리 크기 | 매우 크고 깊음 (단일 자식 연쇄 다수) | 간결하고 얕음 |
| 문법 의존성 | EBNF 작성 방식(좌재귀 제거 여부 등)에 민감 | 언어의 의미 구조에 직결 |
| 주 용도 | 문법 유도 증명, 구문 하이라이터 | <dfn>타입 검사, 인터프리터 실행, 최적화, 컴파일</dfn> |

</div>

예를 들어 `(1 + 2) * x`의 AST를 보자. 괄호 `(`와 `)`는 노드로 남지 않고, 단지 `Binary(+)` 노드가 `Binary(*)` 노드의 왼쪽 자식으로 들어가는 <dfn>부모-자식 계층 관계</dfn> 속에 완전히 흡수된다.

따라서 파서가 소스 코드를 한 번 AST로 변환해 놓으면, 타입 검사기와 인터프리터는 더 이상 텍스트나 괄호를 신경 쓰지 않고 깔끔한 트리 객체만 재귀적으로 순회하면 된다.

<p class="source">근거: pl-04, 파서가 AST를 생성하는 것을 목표로 한 과제 개요</p>

### Language S의 구성

<div class="callout callout--def" data-label="정의">

실습에서 다루는 교육용 명령형 언어 <mark>**Language S**</mark>는 C/Java의 핵심 골격만 뽑아낸 소형 언어다. 처음부터 거대한 언어를 한꺼번에 구현하지 않고, 최소 핵심(선언·문장·식) 위에 주차별로 기능을 점진적으로 쌓아 올리는 구조다.

</div>

- <dfn>선언 (`decl`)</dfn>: 자료형(`int`, `bool`, `string`, `void`)과 식별자, 선택적 초기식(`= <expr>`) 또는 배열 크기(`[ n ]`).
- <dfn>문장 (`stmt`)</dfn>: 대입(`ID = <expr>;`), 복합 블록(`{ <stmts> }`), 조건(`if`), 반복(`while`), 입출력(`read`, `print`), 지역 범위 블록(`let <decls> in <stmts> end`).
- <dfn>식 (`expr`)</dfn>: 리터럴 상수, 변수 식별자, 단항 연산(`-`, `!`), 산술·비교·논리 이항 연산.
- <dfn>확장 단계</dfn>: 이후 단원에서 설탕 구문(`do-while`, `for`), 정적 타입 검사, 배열, 함수 정의와 호출 스택이 이 AST 위에 차례로 얹힌다.

Language S의 핵심 문장 문법을 EBNF로 정리하면 다음과 같다.

```
<stmt>   -> <assign>
          | { <stmts> }
          | if ( <expr> ) <stmt> [ else <stmt> ]
          | while ( <expr> ) <stmt>
          | read ID ;
          | print <expr> ;
          | let <decls> in <stmts> end
<assign> -> ID = <expr> ;
```

과제에서는 `while`, `read`, `print`와 수식(`expr`) 파싱 규칙을 직접 구현하고, 파서가 실제로 올바른 트리를 만들었는지 눈으로 검증할 수 있도록 모든 AST 노드 클래스에 트리 출력 메서드 `display()`를 작성했다.

<p class="source">근거: pl-04, pl-03, Language S 문법과 직접 구현 대상 설명 구간</p>

### AST 노드 클래스 설계와 트리 조립

객체지향 언어(Java)에서는 문법 범주마다 추상 기반 클래스를 두고, 각 구체 구문을 하위 클래스로 상속시켜 AST를 표현한다.

```java
abstract class Command {
    abstract void display(int level);
}
abstract class Stmt extends Command {}
abstract class Expr extends Stmt {}

class Assignment extends Stmt {
    Identifier id;
    Expr expr;
    Assignment(Identifier id, Expr e) { this.id = id; this.expr = e; }
    void display(int level) {
        indent(level); System.out.println("Assignment");
        id.display(level + 1);
        expr.display(level + 1);
    }
}

class While extends Stmt {
    Expr test;
    Stmt body;
    While(Expr t, Stmt b) { test = t; body = b; }
    void display(int level) {
        indent(level); System.out.println("While");
        test.display(level + 1);
        body.display(level + 1);
    }
}

class Binary extends Expr {
    Operator op;
    Expr left, right;
    Binary(Operator o, Expr l, Expr r) { op = o; left = l; right = r; }
    void display(int level) {
        indent(level); System.out.println("Binary " + op);
        left.display(level + 1);
        right.display(level + 1);
    }
}
```

이 설계의 두 가지 핵심 포인트는 다음과 같다.

1. <dfn>다형적 컨테이너 구성</dfn>: `If`의 본문이나 `While`의 본문 필드의 타입을 추상 클래스 `Stmt`로 선언하면, 그 자리에 단일 대입문(`Assignment`), 복합 블록(`Stmts`), 또 다른 중첩 `While`이나 `If` 등 어떤 문장 노드든 자유롭게 자식으로 꽂을 수 있다.
2. <dfn>하향식 파싱 + 상향식 트리 조립</dfn>: 파서 함수 호출 자체는 루트(`command() -> stmt() -> expr() -> factor()`)로 내려가는 하향식이지만, 실제 AST 객체는 가장 깊은 리프(`Identifier`, `Value`)가 먼저 생성되어 반환되고, 상위 함수들이 자식 노드를 받아 부모 노드(`Binary`, `Assignment`, `While`)로 감싸 반환하면서 <dfn>아래에서 위로 조립</dfn>된다.

<p class="source">근거: pl-10, AST 클래스 정의 실습 코드. pl-12, 파서가 노드를 만들어 반환하는 구조</p>

<aside class="supplement">

**보충 설명.** 실제 과제의 클래스 이름과 문법 세부는 위와 조금 다를 수 있다. 위 코드와 아래 예제는 같은 설계 원칙으로 새로 쓴 요약이다.

</aside>

## 풀이 예제

### 예제 1: 반복문 소스를 AST로 변환하기

<div class="callout callout--ex" data-label="풀이">

다음 Language S 문장이 파서를 통과해 만드는 AST 구조를 추적해 보자.

```
while (n > 0) {
    s = s + n;
    n = n - 1;
}
```

1. 파서가 `WHILE` 토큰을 보고 `whileStmt()` 진입 → `(` 소비 → 조건식 `expr()`이 `Binary(>, Identifier(n), Value(0))` 반환 → `)` 소비.
2. 본문에서 `{`를 보고 `stmts()` 진입 → 두 개의 `Assignment` 노드를 담은 `Stmts` 리스트 생성 → `}` 소비.
3. 최종 조립된 AST 계층:

```
While
  test: Binary (>)
    left:  Identifier (n)
    right: Value (0)
  body: Stmts
    [0] Assignment
          id:   Identifier (s)
          expr: Binary (+)
                  Identifier (s)
                  Identifier (n)
    [1] Assignment
          id:   Identifier (n)
          expr: Binary (-)
                  Identifier (n)
                  Value (1)
```

소스에 있던 `(`, `)`, `{`, `}`, `;`는 모두 파싱 시점에 경계 확인 용도로만 쓰이고 소비되어 AST에는 단 하나도 남지 않는다.

</div>

### 예제 2: `print`와 `while` 파서 함수 작성

<div class="callout callout--ex" data-label="풀이">

```java
Stmt printStmt() {
    match(Token.PRINT);
    Expr e = expr();
    match(Token.SEMICOLON);
    return new Print(e);
}

Stmt whileStmt() {
    match(Token.WHILE);
    match(Token.LPAREN);
    Expr test = expr();
    match(Token.RPAREN);
    Stmt body = stmt();
    return new While(test, body);
}
```

규칙의 각 요소가 정확히 1:1로 대응한다. 터미널(`while`, `(`, `)`)은 `match`로 검증·소비하고, 논터미널(`expr`, `stmt`)은 하위 파서 함수를 호출해 반환된 AST 서브트리를 변수에 담아 최종 노드 생성자 `new While(test, body)`에 전달한다.

</div>

### 예제 3: `display(int level)` 들여쓰기 추적

<div class="callout callout--ex" data-label="풀이">

`indent(level)`이 공백을 `2 * level`칸 출력한다고 할 때, `n - 1`에 대해 `root.display(0)`을 호출하면 다음 순서로 전위 순회(preorder traversal)가 일어난다.

1. `Binary.display(0)`: 들여쓰기 0칸 + `"Binary -"` 출력 → `left.display(1)` 호출 → `right.display(1)` 호출.
2. `Identifier.display(1)`: 들여쓰기 2칸 + `"Identifier n"` 출력.
3. `Value.display(1)`: 들여쓰기 2칸 + `"Value 1"` 출력.

```
Binary -
  Identifier n
  Value 1
```

</div>

<p class="source">근거: pl-04, display 메서드와 실행 결과 확인 구간</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **파스 트리(CST)와 AST 혼동**: 시험이나 과제에서 AST를 그리라고 했는데 괄호 `(`, `)`, 세미콜론 `;`, 중간 논터미널 `<term>`, `<factor>`를 그대로 그려 넣으면 감점 요인이다. 의미에 필요한 연산자·문장·식 노드만 남긴다.
- **`match` 직전에 토큰 값(어휘소)을 저장하지 않음**: `match(Token.ID)`를 호출하면 내부적으로 다음 토큰으로 넘어가 버린다. 반드시 `String name = tok.value();`로 값을 먼저 확보한 뒤 `match`를 불러야 `new Identifier(name)`에 올바른 이름이 들어간다.
- **`if`의 선택적 `else` 표현 불일치**: `else` 절이 없는 `if (c) s`에서 `elseStmt` 필드를 `null`로 둘지 빈 문장 객체(`new Empty()`)로 둘지 팀/과제 규칙을 하나로 통일해야 한다. `null`로 두었다면 `display()`와 `Eval()`에서 반드시 `if (elseStmt != null)` 검사를 넣어야 `NullPointerException`을 피한다.
- **`display(level)`에서 `level + 1` 전달 누락**: 자식 노드에 그대로 `level`을 넘기면 모든 노드가 왼쪽 벽에 일렬로 붙어 계층 구조가 보이지 않는다. 반대로 `++level`을 쓰면 첫 번째 자식과 두 번째 자식의 들여쓰기가 달라지므로 반드시 `level + 1`을 전달한다.
- **`Stmt`와 `Expr` 상속 계층 혼동**: 어떤 설계에서는 `Expr`이 `Stmt`를 상속(식도 문장으로 쓸 수 있음, 예: C/Java의 함수 호출문)하고, 어떤 설계에서는 완전히 분리한다. 과제에서 제공한 기반 클래스 계층을 먼저 확인하고 따른다.

</div>

<aside class="supplement">

**보충 설명.** 방문자(Visitor) 패턴을 쓰면 노드 클래스를 고치지 않고 출력, 검사, 실행 같은 처리를 외부에서 추가할 수 있다. 과제는 오버로딩한 `Eval`, `Check` 함수를 사용한다.

</aside>

## 핵심 요약

- <mark>AST(추상 구문 트리)</mark>는 괄호·세미콜론·중간 논터미널 같은 구문 장식을 제거하고 언어의 의미 구조만 남긴 트리로, 타입 검사와 인터프리터 실행의 표준 입력이 된다.
- <mark>Language S</mark>는 선언(`decl`), 문장(`stmt`), 식(`expr`)으로 구성되며 `Command -> Stmt -> Expr` 같은 추상 클래스 계층으로 각 구문을 노드 클래스화한다.
- 파서 함수는 터미널을 `match`로 소비하고 논터미널 재귀 호출로 받은 자식 노드를 묶어 부모 AST 노드를 반환하며, `display(level + 1)`로 트리 구조를 검증한다.
