---
title: Type Checking과 배열
subject: programming-languages
order: 4
summary: 정적 타입 검사의 규칙과 타입 환경, 배열 선언과 접근의 파싱 및 실행, 인덱스 범위 검사를 정리한다.
coverage: mixed
sources:
  - { id: pl-07 }
  - { id: pl-08, pages: "1-8" }
  - { id: pl-21 }
  - { id: pl-22 }
---

## 이 단원에서 배울 것

- 정적 타입 검사가 실행 전에 어떤 오류를 잡는지 설명하고 타입 규칙을 규칙 형태로 쓸 수 있다.
- 타입 환경으로 변수 선언 중복, 초기화 타입 불일치, 미선언 변수를 검사할 수 있다.
- 배열 선언, 대입, 읽기 구문을 파서와 인터프리터에 추가하는 방법과 범위 검사를 설명할 수 있다.

## 핵심 개념

### 정적 타입 검사 (Static Type Checking)

파서가 문법 오류를 걸러냈더라도 프로그램에는 여전히 의미적 오류(semantic error)가 남아 있을 수 있다. 예를 들어 `int x = true + "hi";`나 `if (3 + 4) ...`는 괄호와 세미콜론이 완벽해 파서를 통과하지만, 정수 덧셈에 불리언과 문자열을 넘기는 것은 말이 되지 않는다.

이 오류를 잡아내는 시점에 따라 언어는 <mark>정적 타입 검사</mark>와 <mark>동적 타입 검사</mark>로 갈린다.

| 비교 항목 | 정적 타입 검사 (C, Java, Language S) | 동적 타입 검사 (Python, JavaScript) |
|---|---|---|
| 검사 시점 | <dfn>실행 전</dfn> (컴파일 / AST 분석 단계) | <dfn>실행 중</dfn> (연산이 실제로 수행될 때) |
| 검사 대상 | 식과 변수의 <dfn>타입(자료형)</dfn> 만 추상적으로 계산 | 변수에 담긴 실제 <dfn>값의 타입 태그</dfn> 확인 |
| 장점 | 실행되지 않는 분기 안의 오류도 사전에 검출, 런타임 빠름 | 코드가 간결하고 빠른 프로토타이핑에 유리 |
| 한계 | 실행 시 결정되는 값(배열 인덱스 범위, 0 나눗셈)은 검증 불가 | 테스트하지 않은 경로의 타입 버그가 배포 후 터질 수 있음 |

정적 타입 검사기는 인터프리터와 구조가 놀라울 정도로 닮아 있다. 인터프리터가 `State`(이름 → 값) 위에서 AST를 순회하며 **값**을 계산한다면, 타입 검사기는 <mark>타입 환경</mark>(Type Environment $\Gamma$: 이름 → 타입) 위에서 AST를 순회하며 타입($\tau$)만 계산한다.

<figure class="viz" data-viz="steps">
<p class="viz-title">그림. 정적 타입 검사</p>
<div class="viz-stage">
<ol class="viz-steps">
<li>
<h4>타입 환경 Γ</h4>
<ol class="viz-flow"><li><b>x</b><span>int</span></li><li><b>y</b><span>bool</span></li></ol>
<p>선언부(Decls)를 읽어 변수의 타입 표를 만든다.</p>
</li>
<li>
<h4>식 검사</h4>
<ol class="viz-flow"><li><b>Γ ⊢ x + 1</b><span>int</span></li></ol>
<p>하위 식의 타입을 확인한 뒤 전체 식의 타입을 정한다.</p>
</li>
<li>
<h4>문장 검사</h4>
<ol class="viz-flow"><li><b>if, while</b><span>조건은 Bool</span></li><li><b>대입</b><span>좌우 타입이 같음</span></li></ol>
<p>규칙을 어기면 실행 전에 오류를 낸다.</p>
</li>
</ol>
</div>
<figcaption>정적 타입 검사는 컴파일이나 로드 시점에 한다.</figcaption>
</figure>

타입 규칙은 수학적으로 "전제 조건이 참이면 결론 타입이 성립한다"는 추론 규칙 $\Gamma \vdash e : \tau$ ("타입 환경 $\Gamma$ 아래에서 식 $e$의 타입은 $\tau$이다")로 표기한다.

- <dfn>상수</dfn>: $\Gamma \vdash 3 : \text{int}$, $\Gamma \vdash \text{true} : \text{bool}$.
- <dfn>변수</dfn>: $\Gamma(x) = \tau$이면 $\Gamma \vdash x : \tau$ (환경에 $x$가 없으면 <dfn>미선언 변수 오류</dfn>).
- <dfn>산술 연산</dfn>: $\Gamma \vdash e_1 : \text{int}$이고 $\Gamma \vdash e_2 : \text{int}$이면 $\Gamma \vdash e_1 + e_2 : \text{int}$.
- <dfn>비교 연산</dfn>: $\Gamma \vdash e_1 : \text{int}$이고 $\Gamma \vdash e_2 : \text{int}$이면 $\Gamma \vdash e_1 < e_2 : \text{bool}$.
- <dfn>논리 연산</dfn>: $\Gamma \vdash e_1 : \text{bool}$이고 $\Gamma \vdash e_2 : \text{bool}$이면 $\Gamma \vdash e_1 \land e_2 : \text{bool}$.
- <dfn>대입문</dfn>: $\Gamma(x) = \tau$이고 $\Gamma \vdash e : \tau$이면 `x = e;`는 타당(well-typed).
- <dfn>조건/반복문</dfn>: $\Gamma \vdash c : \text{bool}$이고 본문 문장이 타당하면 `if (c) s1 else s2`, `while (c) s`가 타당.

<p class="source">근거: pl-21, TypeChecker의 검사 함수 구조(중복 선언, 초기화 타입 불일치 오류 등)</p>

### 타입 환경 (`TypeEnv`)과 선언 검사

<div class="callout callout--key" data-label="절차">

`TypeEnv` 역시 인터프리터의 `State`와 동일하게 <dfn>스택</dfn> 구조로 블록 스코프를 관리한다.

1. `let` 블록 진입 시: 같은 선언 목록(`Decls`) 안에 중복된 변수 이름이 있는지 먼저 검사(`duplicate(Decls)`)한다.
2. 각 선언 `Decl d`마다:
   - 초기식 `d.expr`이 존재하면 `Check(d.expr, te)`를 호출해 그 타입이 선언 타입 `d.type`과 정확히 일치하는지 확인한다. 다르면 <dfn>초기화 타입 불일치 오류</dfn>를 보고한다.
   - 통과하면 `te.push(d.id, d.type)`로 타입 환경에 등록한다.
3. 블록 본문(`stmts`)을 `te` 아래에서 모두 검사한다.
4. 블록을 빠져나올 때 `te.pop()`으로 지역 변수들의 타입 정보를 모두 제거한다.

</div>

```java
Type Check(Decl d, TypeEnv te) {
    if (d.arraysize == 0 && d.expr != null) {
        Type initType = Check(d.expr, te);
        if (d.type != initType)
            error(d, "type error: incorrect initialization to " + d.id);
    }
    te.push(d.id, d.type);
    return d.type;
}
```

한 선언 목록 안의 중복 선언 검사는 이중 루프로 `decls.get(i).id.equals(decls.get(j).id)`를 비교하거나 `HashSet`으로 $O(n)$에 검사한다. 주의할 점은 <dfn>같은 블록 안의 중복 선언</dfn>은 오류지만, <dfn>안쪽 중첩 블록에서 바깥 블록과 같은 이름을 다시 선언하는 것</dfn>은 이름 가림(shadowing)으로 허용된다는 것이다.

<p class="source">근거: pl-21, pl-22, 타입 검사 코드와 TypeEnv 구현 구간</p>

### 배열(Array) 구현: 파서, AST, 타입 검사, 인터프리터

배열은 같은 자료형 원소 여러 개를 하나의 이름과 정수 인덱스로 다루는 복합 자료구조다. Language S에 1차원 배열을 추가하려면 언어 처리기의 <mark>네 단계</mark>(파서, AST, 타입 검사, 인터프리터)를 일관되게 확장해야 한다.

| 단계 | 추가할 문법 / 구조 | 핵심 처리 내용 |
|---|---|---|
| <dfn>1. 파서 (Parser)</dfn> | 선언: `<type> ID [ NUMBER ] ;`<br>대입: `ID [ <expr> ] = <expr> ;`<br>읽기(`factor`): `ID [ <expr> ]` | `ID` 뒤에 `[` 토큰이 오면 배열 선언/접근으로 분기하고 `]`를 `match` |
| <dfn>2. AST 노드</dfn> | `Decl`에 `arraysize` 필드 추가<br>`Array(Identifier id, Expr index)` 노드 추가 | `Assignment`의 좌변(`target`)이 일반 `Identifier`뿐 아니라 `Array`도 받을 수 있게 확장 |
| <dfn>3. 타입 검사기</dfn> | `Array` 접근 규칙:<br>$\Gamma(\text{arr}) = \text{array of }\tau$, $\Gamma \vdash idx : \text{int} \implies \Gamma \vdash \text{arr}[idx] : \tau$ | 인덱스 식이 `int`인지, 대입 우변 타입이 배열 원소 타입 $\tau$와 같은지 정적 검증 |
| <dfn>4. 인터프리터</dfn> | 선언 시 `new Value[arraysize]` 배열 객체를 생성해 `State`에 `push` | 대입/읽기 시 인덱스 식을 평가해 `int i = V(idx, s).intValue()`를 구하고 `0 <= i < len` <dfn>동적 범위 검사</dfn> 후 원소 접근 |

왜 배열 인덱스 타입 검사는 <mark>정적(실행 전)</mark>으로 하고, 인덱스 범위 검사(`0 <= i < n`)는 <mark>동적(실행 중)</mark>으로 할까? `v[i + 1]`에서 `i`가 `int`라는 사실은 실행 전 타입 환경만으로 100% 판명할 수 있다.

하지만 `i`가 실행 중에 사용자 입력 `read i;`로 `100`이 들어올지 `2`가 들어올지는 코드를 실행해 보기 전에는 알 수 없기 때문이다.

<p class="source">근거: pl-08, pl-07, Parser의 decl, assignment, factor 배열 구현과 Interpreter 확장 설명</p>

<aside class="supplement">

**보충 설명.** 정적과 동적 타입 검사의 비교, 형식 규칙 표기는 이론 교안이 없어 일반 교과 내용을 보충했다. 아래 예제는 모두 새로 만들었다.

</aside>

## 풀이 예제

### 예제 1: 정적 타입 검사 전체 추적

<div class="callout callout--ex" data-label="풀이">

다음 Language S 프로그램 조각을 `TypeEnv`가 위에서 아래로 훑으며 검출하는 오류를 추적해 보자.

```
int a = 3;
bool b = a + 1;
int a;
c = 5;
if (a) { print a; }
```

| 줄 | 코드 | 검사 시점 `TypeEnv` | 판정 및 이유 |
|---|---|---|---|
| 1 | `int a = 3;` | `{}` → `{a: int}` | `3: int == int` → 정상, `a: int` push |
| 2 | `bool b = a + 1;` | `{a: int}` | `a: int`, `1: int` => `a + 1: int`. 선언 `bool`과 불일치 → 초기화 타입 오류 |
| 3 | `int a;` | `{a: int, ...}` | 같은 블록 내에 `a`가 이미 존재 → 중복 선언 오류 |
| 4 | `c = 5;` | `{a: int, ...}` | `TypeEnv`에서 `c`를 찾을 수 없음 → 미선언 변수 오류 |
| 5 | `if (a) { ... }` | `{a: int, ...}` | `if` 조건식은 `bool`이어야 하나 `a`는 `int` → 조건식 타입 오류 |

</div>

### 예제 2: 배열 선언·대입·읽기 인터프리터 상태 추적

<div class="callout callout--ex" data-label="풀이">

```
int v[3];
v[0] = 4;
v[1] = v[0] + 2;
print v[1];
v[3] = 1;
```

1. `int v[3];`: 크기 3의 `Value[3]` 배열 생성 → 상태 `[<v, [0, 0, 0]>]`.
2. `v[0] = 4;`: 인덱스 `0` 평가 (`0 <= 0 < 3` 통과) → 상태 `[<v, [4, 0, 0]>]`.
3. `v[1] = v[0] + 2;`: 우변 `v[0]`(4) + `2` = `6`, 인덱스 `1` 통과 → 상태 `[<v, [4, 6, 0]>]`.
4. `print v[1];`: `6` 출력.
5. `v[3] = 1;`: 정적 타입 검사에서는 `3`이 `int`이므로 통과하지만, 실행 시 동적 범위 검사 `0 <= 3 < 3`이 거짓이므로 런타임 배열 인덱스 초과 오류(IndexOutOfBounds)가 발생한다.

</div>

### 예제 3: 정적 오류 vs 동적 오류 구별하기

<div class="callout callout--ex" data-label="풀이">

`int v[3]; int i = 2;`인 상태에서 두 식을 비교해 보자.

- `v[true]`: 인덱스 식 `true`의 타입이 `bool`이므로 정적 타입 검사 단계에서 즉시 거부된다(프로그램이 실행조차 되지 않음).
- `v[i + 1]`: `i: int`, `1: int`이므로 `i + 1: int`가 되어 정적 타입 검사는 통과한다. 그러나 실행 시점에 `i + 1 = 3`이 되어 동적 범위 검사 단계에서 런타임 오류가 발생한다.

</div>

<p class="source">근거: pl-07, pl-08, 배열 선언과 접근 구현 목표 및 실행 결과 확인 구간</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **정적 검사와 동적 검사의 경계 혼동**: "배열의 인덱스 타입이 `int`인가?"는 정적(컴파일/타입 검사 시), "배열의 인덱스 값이 `0 ~ n-1` 범위 안인가?"는 동적(실행 시) 검사 대상이다.
- **배열 선언에서 `= expr` 초기화와 `[n]` 크기 혼동**: Language S 문법에서 `int a[5];`는 `arraysize = 5`, `expr = null`로 처리하고, 일반 변수 `int x = 5;`는 `arraysize = 0`, `expr = Value(5)`로 처리한다. 두 경로를 `if (tok == LBRACKET)`으로 명확히 갈라야 한다.
- **`TypeEnv`의 `pop` 누락**: `let` 블록이 끝났는데 타입 환경에서 지역 변수를 `pop`하지 않으면, 블록 바깥에서 죽은 지역 변수를 참조해도 타입 검사기가 오류를 놓쳐 실행 중 크래시로 이어진다.
- **대입 좌변(`L-value`)을 `Identifier`로만 고정**: 배열 도입 후 `v[i] = 10;`을 지원하려면 `Assignment` 노드가 단순 변수 이름뿐 아니라 `Array(id, indexExpr)`도 좌변으로 다룰 수 있게 AST와 `Eval(Assignment)`를 모두 수정해야 한다.
- **배열 크기 0 이하 허용**: 선언 `int v[0];` 또는 `int v[-3];`을 파서나 타입 검사기에서 거르지 않으면 실행 중 힙 할당 실패나 접근 불가 배열이 생긴다.

</div>

<aside class="supplement">

**보충 설명.** 타입 안전한 언어는 "검사를 통과한 프로그램은 타입 오류로 멈추지 않는다"를 보장하는 것을 목표로 한다. 배열 범위처럼 정적으로 보장하지 못하는 오류는 실행 시 검사로 남는다.

</aside>

## 핵심 요약

- 정적 타입 검사기는 `TypeEnv`($\Gamma$) 위에서 AST의 모든 식과 문장에 타입 규칙($\Gamma \vdash e : \tau$)을 적용해 실행 전 미선언 변수, 중복 선언, 연산·초기화·조건식 타입 불일치를 잡아낸다.
- 배열을 언어에 추가하려면 파서(`ID[expr]`), AST(`Array` 노드 및 대입 좌변 확장), 타입 검사기(인덱스 `int` 및 원소 타입 일치), 인터프리터(배열 할당 및 동적 범위 검사)의 4단계를 모두 확장해야 한다.
- 타입 안전성의 관점에서 타입 일치는 <mark>정적 검사</mark>, 배열 인덱스 경계(`0 <= i < n`)는 <mark>동적 검사</mark>로 역할을 나눈다.
