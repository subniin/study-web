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

### 왜 AST인가

파싱 결과를 그대로 트리로 만들면 괄호, 세미콜론 같은 문법 장식까지 모두 노드가 된다. AST는 의미에 필요한 정보(연산자, 피연산자, 문장 종류)만 남긴 트리다.

![구체 파스 트리(CST)와 추상 구문 트리(AST) 비교 및 Language S AST 노드 클래스 계층](../../../assets/chapters/programming-languages/02-ast-language-s.svg)

`(1 + 2) * x`의 AST는 곱셈 노드 아래에 덧셈 노드(자식 1, 2)와 변수 `x`가 달리며 괄호는 트리 구조로 흡수되어 사라진다. 이후 단계(타입 검사, 해석 실행)는 소스 문자열이 아니라 AST를 읽는다.

<p class="source">근거: pl-04, 파서가 AST를 생성하는 것을 목표로 한 과제 개요</p>

### Language S의 구성

수업에서 쓰는 작은 명령형 언어 S는 다음과 같은 요소로 이루어진다.

- 선언 `decl`: 자료형(`int`, `bool`, `string`, `void`)과 식별자, 선택적 초기식 또는 배열 크기.
- 문장 `stmt`: 대입, 블록, `if`, `while`, `read`, `print`, `let ... in ... end`.
- 식 `expr`: 변수, 상수, 단항과 이항 연산.
- 이후 과제에서 `do-while`, `for`(설탕 구문), 배열, 함수 정의와 호출이 단계적으로 추가된다.

문법의 한 부분을 EBNF로 쓰면 다음과 같은 모양이다.

```
<stmt>  -> <assign> | { <stmts> } | if ( <expr> ) <stmt> [ else <stmt> ]
         | while ( <expr> ) <stmt> | read ID ; | print <expr> ;
<assign>-> ID = <expr> ;
```

과제에서는 `while`, `read`, `print`와 `expr`을 파서에서 직접 구현하고 AST 출력을 위한 `display()`를 노드 클래스마다 작성했다.

<p class="source">근거: pl-04, pl-03, Language S 문법과 직접 구현 대상 설명 구간</p>

### AST 노드 클래스

노드를 클래스로 표현하고 상속으로 분류한다.

```java
abstract class Command {}
abstract class Stmt extends Command {}
abstract class Expr extends Stmt {}

class Assignment extends Stmt {
    Identifier id; Expr expr;
    Assignment(Identifier id, Expr e) { this.id = id; this.expr = e; }
}
class While extends Stmt {
    Expr test; Stmt body;
    While(Expr t, Stmt b) { test = t; body = b; }
}
class Binary extends Expr {
    Operator op; Expr left, right;
}
```

`Command`가 최상위이고 선언과 문장이 그 아래, 식은 문장의 하위 형태로 둘 수 있다. 파서의 각 규칙 함수가 해당 AST 노드를 만들어 반환하면 반환값들이 겹쳐져 트리가 된다. `display(int level)` 같은 메서드는 들여쓰기 단계를 매개변수로 넘겨 자식을 한 칸 더 들여 출력한다.

<p class="source">근거: pl-10, AST 클래스 정의 실습 코드. pl-12, 파서가 노드를 만들어 반환하는 구조</p>

<aside class="supplement">

**보충 설명.** 실제 과제의 클래스 이름과 문법 세부는 위와 조금 다를 수 있다. 위 코드와 아래 예제는 같은 설계 원칙으로 새로 쓴 요약이다.

</aside>

## 풀이 예제

### 예제 1: AST 그리기

문장 `while (n > 0) { s = s + n; n = n - 1; }`의 AST를 그린다.

1. 루트는 `While`. 자식은 조건 `Binary(>, n, 0)`와 본문 `Stmts`.
2. `Stmts`의 자식은 `Assignment(s, Binary(+, s, n))`, `Assignment(n, Binary(-, n, 1))`.
3. 중괄호와 세미콜론은 트리에 나타나지 않는다.

### 예제 2: 파서 함수

`print <expr> ;` 규칙의 파서 함수:

```java
Stmt printStmt() {
    match(Token.PRINT);
    Expr e = expr();
    match(Token.SEMICOLON);
    return new Print(e);
}
```

터미널은 `match`로 소비하고 논터미널은 함수 호출로 처리하며 의미 있는 부분만 노드 생성자에 넘긴다.

### 예제 3: display 출력 형식

`display(level)`을 `Binary`에서 연산자를 먼저 한 줄에 출력하고 `left.display(level+1)`, `right.display(level+1)`을 부르면 `n - 1`은 다음처럼 출력된다.

```
Binary -
  Identifier n
  Value 1
```

<p class="source">근거: pl-04, display 메서드와 실행 결과 확인 구간</p>

## 자주 틀리는 부분

- **파싱 트리와 AST 혼동**: 괄호, 세미콜론 같은 터미널은 AST에 담지 않는다.
- **`match`한 값 버리기**: 식별자 이름이나 숫자 값을 먼저 읽어 노드에 담지 않으면 정보가 사라진다.
- **선택 규칙 처리**: `else`가 없을 때 `null`이나 빈 문장으로 일관되게 표현한다.
- **들여쓰기 레벨 누락**: 재귀로 자식을 출력할 때 `level + 1`을 넘겨야 구조가 보인다.
- **상속 계층 설계**: 식을 문장 하위로 두는 것은 구현 선택이다. 문서의 설계를 따른다.

<aside class="supplement">

**보충 설명.** 방문자(Visitor) 패턴을 쓰면 노드 클래스를 고치지 않고 출력, 검사, 실행 같은 처리를 외부에서 추가할 수 있다. 과제는 오버로딩한 `Eval`, `Check` 함수를 사용한다.

</aside>

## 핵심 요약

- AST는 문법 장식을 제거하고 의미에 필요한 구조만 담은 트리로 다음 단계의 입력이다.
- Language S는 선언, 문장, 식으로 구성되며 단계마다 기능이 추가된다.
- 파서의 각 규칙 함수가 AST 노드를 만들어 반환하고 클래스 계층과 `display`로 구조를 확인한다.

