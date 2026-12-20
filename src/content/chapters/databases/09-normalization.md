---
title: 정규화와 함수 종속
subject: databases
order: 9
summary: 이상 현상, 함수 종속과 속성 폐포, 후보키 찾기, 1NF부터 BCNF까지의 단계별 판정 절차와 분해 방법을 정리한다.
coverage: mixed
sources:
  - { id: db-09, pages: "1-67" }
  - { id: db-10, pages: "1-17" }
  - { id: db-14, pages: "1-13" }
---

## 이 단원에서 배울 것

- 삽입, 삭제, 갱신 이상이 왜 생기는지 설명할 수 있다.
- 속성 폐포로 후보키를 찾고 함수 종속으로 정규형을 판정할 수 있다.
- 부분 종속과 이행 종속, 결정자 문제를 차례로 제거해 BCNF까지 분해할 수 있다.

## 핵심 개념

### 왜 정규화가 필요한가

E-R 모델에서 테이블을 만들었더라도 한 표에 성격이 다른 사실을 함께 넣으면 데이터가 중복되고 세 가지 이상 현상이 생긴다. 학생의 수강, 학생의 주소, 과목의 담당 교수를 `수강통합(학번, 과목코드, 성적, 학생주소, 과목명)` 한 표에 넣은 경우를 보자.

| 이상 현상 | 언제 생기나 | 결과 |
|---|---|---|
| <mark>삽입 이상(Insertion Anomaly)</mark> | 수강 신청 전인 신입생의 주소를 넣으려 한다 | 기본키 일부인 `과목코드`가 비어 있어 행을 넣을 수 없다 |
| <mark>삭제 이상(Deletion Anomaly)</mark> | 학생이 마지막 수강 과목을 취소해 행을 지운다 | 그 학생의 주소 정보까지 함께 사라진다 |
| <mark>갱신 이상(Update Anomaly)</mark> | 주소가 5개 행에 중복 저장된 학생이 이사한다 | 3개 행만 고치면 같은 학생의 주소가 서로 달라진다 |

<mark>정규화(Normalization)</mark>는 한 표에 섞인 주제를 나누어 이 <mark>이상 현상(Anomaly)</mark>을 없애는 과정이다. 무엇이 무엇을 결정하는지 표현하는 도구가 함수 종속이다.

<div class="callout callout--def" data-label="정의">

<mark>함수 종속(Functional Dependency, FD)</mark>은 $X \to Y$로 쓴다. 두 튜플의 $X$ 값이 같으면 $Y$ 값도 반드시 같다. $X$를 <mark>결정자(Determinant)</mark>, $Y$를 <mark>종속자(Dependent)</mark>라 부른다. 예: `학번 → 이름`, `(학번, 과목코드) → 성적`.

</div>

<div class="callout callout--def" data-label="정의">

<mark>속성 폐포(Attribute Closure, $X^+$)</mark>: 함수 종속 집합 $F$를 반복 적용해 $X$로부터 결정할 수 있는 <mark>모든 속성의 집합</mark>이다.

1. 결과를 $X$로 시작한다.
2. $F$의 각 $A \to B$에서 $A$가 결과에 들어 있으면 $B$를 결과에 더한다.
3. 더 이상 속성이 늘지 않을 때까지 2를 반복한다.

</div>

폐포로 후보키를 판정한다. $X^+$가 전체 속성과 같으면 $X$는 <dfn>슈퍼키</dfn>이고, 속성을 하나라도 빼면 그렇지 않은 최소 슈퍼키가 <mark>후보키(Candidate Key)</mark>다.

<p class="source">근거: db-09, 이상 현상과 함수 종속 구간. db-10, 함수 종속 보조 자료</p>

### 정규형 판정 절차

정규형은 단계가 오를수록 조건이 엄격하다. 포함 관계는 <mark>`BCNF ⊂ 3NF ⊂ 2NF ⊂ 1NF`</mark>이므로 BCNF이면 나머지는 자동으로 만족한다. 판정은 감으로 하지 않고 아래 순서를 따른다.

<div class="callout callout--key" data-label="핵심 절차">

0단계. 후보키와 주속성부터 찾는다.

1. 모든 FD를 적고, 어느 FD의 오른쪽에도 나오지 않는 속성을 모은다. 이 속성은 다른 속성으로 유도되지 않으므로 모든 후보키에 들어간다.
2. 이 속성들의 폐포가 전체 속성이면 그것이 유일한 후보키다. 모자라면 나머지 속성을 하나씩 붙여 본다.
3. 어떤 후보키에든 속하는 속성이 <mark>주속성(Prime Attribute)</mark>, 어느 후보키에도 속하지 않는 속성이 <mark>비주속성(Non-Prime Attribute)</mark>이다.

</div>

이후 단계는 비자명 FD $X \to Y$ ($Y \not\subseteq X$)를 하나씩 검사한다.

| 정규형 | 만족 조건 | 없애는 문제 | 위반하면 |
|---|---|---|---|
| <dfn>1NF</dfn> | 모든 속성이 <mark>원자값</mark>이다 | 반복 그룹, 다치 속성 | 다치 속성을 별도 릴레이션으로 분리 |
| <dfn>2NF</dfn> | 1NF이고 <mark>비주속성</mark>이 후보키의 일부에 종속되지 않는다 | <mark>부분 함수 종속</mark> | $X \to Y$를 떼어 $R_1(X, Y)$, $R_2(R - Y)$로 분해 |
| <dfn>3NF</dfn> | 2NF이고 모든 $X \to Y$에서 $X$가 슈퍼키이거나 $Y$가 <mark>주속성</mark>이다 | <mark>이행 함수 종속</mark> | 같은 방식으로 분해 |
| <dfn>BCNF</dfn> | 3NF이고 모든 $X \to Y$에서 $X$가 슈퍼키이다 | 후보키가 아닌 결정자가 주속성을 결정하는 경우 | 같은 방식으로 분해 |

후보키가 단일 속성뿐이면 진부분집합이 없으므로 2NF는 자동으로 만족한다.

분해에는 두 가지 성질이 필요하다.

| 성질 | 뜻 | 보장 |
|---|---|---|
| <mark>무손실 조인 분해(Lossless-Join Decomposition)</mark> | 쪼갠 표를 자연 조인하면 원래 행이 그대로 복원되고 가짜 행이 생기지 않는다 | $R_1 \cap R_2$가 $R_1$ 또는 $R_2$의 슈퍼키이면 보장된다. 위 분해 공식은 공통 속성 $X$가 $R_1$의 키이므로 항상 무손실이다 |
| <mark>함수 종속 보존(Dependency Preservation)</mark> | 원래의 모든 FD를 조인 없이 각 표 안에서 검사할 수 있다 | 3NF 분해는 무손실이면서 보존이 가능하다. BCNF 분해는 무손실은 항상 가능하지만 보존은 깨질 수 있다(예제 3) |

<figure class="viz" data-viz="steps">
<p class="viz-title">그림. 주문 표 R이 BCNF가 되기까지 (예제 2)</p>
<div class="viz-stage">
<ol class="viz-steps">
<li>
<h4>한 표에 세 가지 사실이 섞여 있다</h4>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음">
<table class="viz-table"><caption>R</caption><thead><tr><th class="pk">OrderID</th><th class="pk">ItemID</th><th>CustID</th><th>CustCity</th><th>Qty</th></tr></thead><tbody>
<tr><td>O1</td><td>I1</td><td class="dup">C1</td><td class="dup">서울</td><td>2</td></tr>
<tr><td>O1</td><td>I2</td><td class="dup">C1</td><td class="dup">서울</td><td>1</td></tr>
<tr><td>O2</td><td>I1</td><td class="dup">C2</td><td class="dup">부산</td><td>5</td></tr>
<tr><td>O3</td><td>I3</td><td class="dup">C2</td><td class="dup">부산</td><td>3</td></tr>
</tbody></table>
</div>
<p>키는 (OrderID, ItemID)다. 붉은 칸은 같은 사실이 반복 저장된 곳이며 갱신 이상의 원인이다.</p>
</li>
<li>
<h4>2NF: 부분 종속을 떼어 낸다</h4>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음">
<table class="viz-table"><caption>R1</caption><thead><tr><th class="pk">OrderID</th><th class="pk">ItemID</th><th>Qty</th></tr></thead><tbody>
<tr><td>O1</td><td>I1</td><td>2</td></tr>
<tr><td>O1</td><td>I2</td><td>1</td></tr>
<tr><td>O2</td><td>I1</td><td>5</td></tr>
<tr><td>O3</td><td>I3</td><td>3</td></tr>
</tbody></table>
<table class="viz-table"><caption>R2</caption><thead><tr><th class="pk">OrderID</th><th>CustID</th><th>CustCity</th></tr></thead><tbody>
<tr><td>O1</td><td>C1</td><td>서울</td></tr>
<tr><td>O2</td><td>C2</td><td class="dup">부산</td></tr>
<tr><td>O3</td><td>C2</td><td class="dup">부산</td></tr>
</tbody></table>
</div>
<p>OrderID는 키의 일부인데 CustID를 결정했으므로 따로 뺐다. R2에는 CustID → CustCity가 남아 부산이 두 번 나온다.</p>
</li>
<li>
<h4>3NF와 BCNF: 이행 종속을 떼어 낸다</h4>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음">
<table class="viz-table"><caption>R1</caption><thead><tr><th class="pk">OrderID</th><th class="pk">ItemID</th><th>Qty</th></tr></thead><tbody>
<tr><td>O1</td><td>I1</td><td>2</td></tr>
<tr><td>O1</td><td>I2</td><td>1</td></tr>
<tr><td>O2</td><td>I1</td><td>5</td></tr>
<tr><td>O3</td><td>I3</td><td>3</td></tr>
</tbody></table>
<table class="viz-table"><caption>R2a</caption><thead><tr><th class="pk">OrderID</th><th>CustID</th></tr></thead><tbody>
<tr><td>O1</td><td>C1</td></tr>
<tr><td>O2</td><td>C2</td></tr>
<tr><td>O3</td><td>C2</td></tr>
</tbody></table>
<table class="viz-table"><caption>R2b</caption><thead><tr><th class="pk">CustID</th><th>CustCity</th></tr></thead><tbody>
<tr><td>C1</td><td class="ok">서울</td></tr>
<tr><td>C2</td><td class="ok">부산</td></tr>
</tbody></table>
</div>
<p>세 표 모두 결정자가 그 표의 키이므로 BCNF다. 도시는 고객당 한 번만 저장된다.</p>
</li>
</ol>
</div>
<figcaption>밑줄은 기본키, 붉은 칸은 중복 저장, 초록 칸은 중복이 사라진 곳이다. 단계 버튼이나 좌우 방향키로 넘겨 본다.</figcaption>
</figure>

<p class="source">근거: db-09, 정규화 단계 구간. db-14, 정규화 실습 예제 구간</p>

<aside class="supplement">

보충 설명. 영어 용어는 *anomaly*(이상 현상), *determinant*(결정자), *closure*(폐포), *lossless decomposition*(무손실 분해)이다. 3NF의 "$Y$가 주속성" 조건 덕분에 3NF는 항상 무손실이면서 종속 보존인 분해가 가능하다.

</aside>

## 풀이 예제

### 예제 1: 폐포로 후보키 찾고 정규형 판정하기

`R(A, B, C, D, E)`, $F = \{ A \to B,\ BC \to D,\ D \to E \}$, 모든 값은 원자값이다.

1. 우변에 나오는 속성은 `{B, D, E}`다. 나오지 않는 `A`와 `C`가 모든 후보키에 들어간다.
2. $\{A, C\}^+$를 구한다. `{A, C}` → $A \to B$로 `{A, B, C}` → $BC \to D$로 `{A, B, C, D}` → $D \to E$로 `{A, B, C, D, E}`가 되어 전체에 닿는다.
3. <mark>**유일한 후보키는 `{A, C}`**</mark>다. 주속성은 `A, C`, 비주속성은 `B, D, E`다.
4. $A \to B$에서 결정자 `A`는 후보키의 일부이고 `B`는 비주속성이므로 부분 종속이다. 2NF 위반이며 `R`의 정규형은 1NF다.

### 예제 2: 1NF에서 BCNF까지 분해하기

`R(OrderID, ItemID, CustID, CustCity, Qty)`, 모든 값은 원자값이다.
$F = \{ (\text{OrderID}, \text{ItemID}) \to \text{Qty},\ \text{OrderID} \to \text{CustID},\ \text{CustID} \to \text{CustCity} \}$

1. 후보키: 우변에 나오지 않는 속성은 `{OrderID, ItemID}`다. 폐포가 전체가 되므로 유일한 후보키는 `(OrderID, ItemID)`다. 비주속성은 `CustID, CustCity, Qty`다.
2. 2NF: `OrderID → CustID`는 후보키의 일부가 비주속성을 결정하는 <mark>**부분 종속**</mark>이다. `R1(OrderID, ItemID, Qty)`와 `R2(OrderID, CustID, CustCity)`로 분해한다.
3. 3NF: `R1`은 모든 FD가 키에서 나오므로 통과한다. `R2`에는 `OrderID → CustID → CustCity`인 <mark>**이행 종속**</mark>이 있다. `R2a(OrderID, CustID)`와 `R2b(CustID, CustCity)`로 분해한다.
4. BCNF: `R1`, `R2a`, `R2b`의 결정자는 각각 그 표의 키이므로 모두 BCNF다. 무손실이며 종속도 보존된다.

앞의 그림이 이 과정을 표 데이터로 보여 준다.

### 예제 3: 3NF이지만 BCNF가 아닌 경우

`R(Student, Course, Prof)`, $F = \{ (\text{Student}, \text{Course}) \to \text{Prof},\ \text{Prof} \to \text{Course} \}$. 한 교수는 한 과목만 담당한다.

1. 후보키: `Student`는 우변에 없으므로 필수다. $(\text{Student}, \text{Course})^+$가 전체이므로 후보키 1이다. $(\text{Student}, \text{Prof})^+$도 `Prof → Course`로 전체가 되어 후보키 2다. 모든 속성이 주속성이다.
2. 3NF: `Prof → Course`에서 `Prof`는 슈퍼키가 아니지만 `Course`가 주속성이므로 예외 조건을 만족한다. 3NF를 통과한다.
3. BCNF: 우변이 주속성이어도 봐주지 않고 결정자가 슈퍼키여야 한다. `Prof`는 슈퍼키가 아니므로 위반이다.
4. 분해와 보존 상실: `R1(Prof, Course)`와 `R2(Student, Prof)`로 나누면 두 표 모두 BCNF이고 무손실이다. 그러나 원래 FD `(Student, Course) → Prof`가 어느 한 표에도 들어 있지 않아 종속 보존이 깨진다. 같은 학생이 같은 과목을 두 교수에게 듣는 것을 조인 없이는 막을 수 없다.

<p class="source">근거: db-09, db-14, 정규화 판정 구간. 릴레이션과 종속은 새로 작성</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- 후보키를 다 찾지 않고 판정한다. 후보키가 둘 이상일 때 하나만 찾으면 주속성을 비주속성으로 잘못 보아 2NF와 3NF 판정이 틀어진다. 예제 3처럼 모든 후보키를 먼저 구한다.
- <mark>**후보키가 단일 속성인데 부분 종속을 찾는다.**</mark> 진부분집합이 없으므로 부분 종속이 불가능하다. 모든 후보키가 단일 속성이면 1NF는 자동으로 2NF다.
- <mark>**부분 종속과 이행 종속을 헷갈린다.**</mark> 후보키의 일부 → 비주속성은 2NF 위반(부분 종속)이고, 키 → 비주속성 → 비주속성은 3NF 위반(이행 종속)이다.
- <mark>**폐포를 한 바퀴만 돌고 멈춘다.**</mark> $F$의 순서가 뒤섞여 있을 수 있으므로 새 속성이 늘었다면 처음부터 다시 훑는다.

</div>

<aside class="supplement">

보충 설명. 판정 문제는 (1) FD 목록, (2) 후보키와 주속성, (3) 각 FD마다 "결정자가 슈퍼키인가, 오른쪽이 주속성인가"를 적는 표를 만든다. 이 표 하나로 2NF, 3NF, BCNF가 모두 나온다.

</aside>

## 핵심 요약

- 한 표에 여러 주제가 섞이면 삽입, 삭제, 갱신 이상이 생기고, 함수 종속과 속성 폐포를 이용한 무손실 분해로 없앤다. 이것이 정규화다.
- 정규형은 1NF(원자값), 2NF(부분 종속 제거), 3NF(이행 종속 제거, $X$가 슈퍼키이거나 $Y$가 주속성), BCNF(모든 결정자가 슈퍼키) 순으로 엄격해진다.
- 3NF는 무손실과 종속 보존이 모두 가능하지만, BCNF는 무손실만 보장하고 종속 보존은 깨질 수 있다.
