---
title: 관계 연산
subject: databases
order: 6
summary: 선택, 프로젝션, 합병, 차집합, 카티션 곱, 조인, 나누기 같은 관계 대수 연산을 작은 표로 직접 계산한다.
coverage: mixed
sources:
  - { id: db-06, pages: "1-63" }
---

## 이 단원에서 배울 것

- 선택(σ)과 프로젝션(π)의 결과 표를 구할 수 있다.
- 합집합, 차집합, 교집합, 카티션 곱의 조건과 결과를 구할 수 있다.
- 자연 조인과 나누기 연산의 결과를 구할 수 있다.

## 핵심 개념

### 왜 SQL 전에 관계 대수를 배우는가

우리가 SQL로 `SELECT ... FROM ... JOIN ... WHERE ...`를 날리면 DBMS 내부의 질의 처리기는 그 SQL 문장을 그대로 실행하지 않는다.

먼저 수학적으로 엄밀하고 최적화하기 쉬운 <mark>**관계 대수(Relational Algebra)**</mark> 연산 트리(예: "먼저 조건으로 행을 줄이고, 그다음 조인하고, 마지막에 필요한 열만 뽑아라")로 번역한 뒤 실행 계획을 짠다.

따라서 관계 대수를 알면 SQL이 내부적으로 어떻게 작동하는지, 왜 특정 질의가 빠르거나 느린지를 꿰뚫어 볼 수 있다.

관계 대수의 가장 중요한 성질은 <mark>**닫힘 성질(Closure Property)**</mark>이다. 모든 연산의 입력도 릴레이션이고 <dfn>출력도 항상 릴레이션</dfn>이다. 덕분에 연산 결과를 다른 연산의 입력으로 계속 중첩해($\pi_{\text{name}}(\sigma_{\text{salary}>3500}(\text{Emp}))$) 복잡한 질의를 조립할 수 있다.

### 단항 연산과 집합 연산

<dfn>1. 단항 연산(릴레이션 하나를 입력으로 받음)</dfn>

- <mark>**선택(Selection, $\sigma_{\text{조건}}(R)$)**</mark>: 릴레이션 $R$에서 주어진 조건(비교 연산자 $=, \ne, <, \le, >, \ge$ 및 논리 연산 $\land, \lor, \neg$)을 만족하는 <dfn>튜플(행)만 수평으로 골라낸다</dfn>. 결과의 차수(열 수)는 원본과 같고, 카디널리티(행 수)는 원본 이하로 줄어든다. SQL의 `WHERE` 절에 대응한다.
- <mark>**프로젝션(Projection, $\pi_{\text{속성목록}}(R)$)**</mark>: 릴레이션 $R$에서 지정한 <dfn>속성(열)만 수직으로 추출</dfn>한다. 관계 대수의 결과도 수학적 집합(릴레이션)이므로, 열을 줄인 결과 똑같은 튜플이 여러 개 생기면 <dfn>중복 튜플을 자동으로 제거</dfn>한다. SQL의 `SELECT DISTINCT`에 대응한다.

<dfn>2. 집합 연산(릴레이션 둘을 입력으로 받음)</dfn>
수학의 집합 연산인 <dfn>합집합($R \cup S$)</dfn>, <dfn>교집합($R \cap S$)</dfn>, <dfn>차집합($R - S$)</dfn>을 적용하려면 두 릴레이션 $R$과 $S$가 반드시 <dfn>합병 가능(Union-Compatible)</dfn>해야 한다.

- 합병 가능 조건: (1) 두 릴레이션의 <dfn>차수(속성 개수)가 같아야</dfn> 하고, (2) 대응하는 각 위치의 <dfn>속성 도메인(자료형)이 서로 같아야</dfn> 한다. (속성 이름 자체는 달라도 되며 결과는 보통 왼쪽 릴레이션의 이름을 따른다.)

**3. 카티션 곱(Cartesian Product, $R \times S$)**
합병 가능 조건이 필요 없으며, $R$의 모든 튜플과 $S$의 모든 튜플을 <dfn>가능한 모든 쌍으로 이어 붙인다</dfn>.

- $R$의 차수가 $d_R$, 카디널리티가 $c_R$이고 $S$의 차수가 $d_S$, 카디널리티가 $c_S$이면:
  - $R \times S$의 <dfn>차수 = $d_R + d_S$</dfn> (열이 옆으로 붙음)
  - $R \times S$의 <dfn>카디널리티 = $c_R \times c_S$</dfn> (행이 곱으로 폭발함)
- 단독으로는 의미 없는 조합까지 다 만들어 내지만, 바로 뒤에 선택($\sigma$)을 붙여 필요한 짝만 골라내는 <dfn>조인(Join)</dfn>의 수학적 바탕이 된다.

<p class="source">근거: db-06, 선택, 프로젝션과 집합 연산 구간</p>

### 조인(Join)과 나누기(Division)

<dfn>1. 조인($R \bowtie S$): 흩어진 표를 조건으로 연결하기</dfn>
정규화로 나누어 둔 여러 릴레이션을 다시 하나로 합쳐 조회할 때 쓰는 핵심 연산이다. 개념적으로는 **"카티션 곱($R \times S$)을 한 뒤 조인 조건으로 선택($\sigma$)하는 것"**과 같다.

<div class="callout callout--key" data-label="핵심">

| 조인 종류 | 기호 | 동작 원리와 결과 속성 |
|---|---|---|
| <dfn>세타 조인</dfn> ($\theta$-Join) | $R \bowtie_{\theta} S$ | 일반 비교 조건($=, <, >, \le, \ge, \ne$)을 만족하는 쌍만 연결. 양쪽 속성이 모두 남음 |
| <dfn>동등 조인</dfn> (Equi-Join) | $R \bowtie_{R.A = S.B} S$ | 세타 조인 중 조건이 같음(`=`)인 특수 경우. `R.A`와 `S.B` 두 속성이 모두 결과에 남음 |
| <dfn>자연 조인</dfn> (Natural Join) | $R \bowtie S$ | 양쪽 릴레이션에서 <dfn>이름이 같은 모든 속성</dfn>의 값이 일치하는 튜플을 짝짓고, <dfn>중복되는 공통 속성을 한 번만 남김</dfn> |
| <dfn>외부 조인</dfn> (Outer Join) | `⟕`, `⟖`, `⟗` (Left / Right / Full) | 내부 조인에서 짝이 없어 버려지는 튜플을 왼쪽(Left), 오른쪽(Right), 양쪽(Full) 중 지정한 쪽에서 <dfn>NULL로 채워 보존</dfn> |

</div>

**2. 나누기(Division, $R \div S$): "모든 ~를 만족하는" 질의의 해법**
학생들이 가장 생소해하지만 원리를 알면 아주 깔끔한 연산이다.

릴레이션 $R(A, B)$와 $S(B)$가 있을 때($S$의 속성 집합 $B$가 $R$의 속성 집합의 부분집합), <dfn>$R \div S$</dfn>는 결과의 속성은 $R$에만 있는 $A$이고, **$S$에 들어 있는 모든 튜플 $b \in S$에 대해 $(a, b) \in R$이 성립하는 $a$ 값들만** 골라낸다.

쉽게 말해 카티션 곱의 역연산이다: $(R \div S) \times S \subseteq R$이 성립하는 가장 큰 튜플 집합을 찾는다.

문제 문장에 <dfn>"모든 필수 과목을 다 수강한 학생"</dfn>, <dfn>"서울의 모든 지점에 상품을 공급하는 공급자"</dfn>처럼 <dfn>"모든(for all) ~를 만족하는"</dfn>이라는 전칭 표현이 보이면 곧바로 나누기 연산을 떠올리면 된다.

(참고로 나누기는 기본 연산 5가지인 $\sigma, \pi, \cup, -, \times$의 조합으로 표현할 수 있다: $\pi_A(R) - \pi_A((\pi_A(R) \times S) - R)$.)

<figure class="viz" data-viz="steps">
<p class="viz-title">그림. 셀렉션과 프로젝션</p>
<div class="viz-stage">
<ol class="viz-steps">
<li>
<h4>원래 릴레이션</h4>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><caption>학생</caption><thead><tr><th>학번</th><th>이름</th><th>학과</th></tr></thead><tbody><tr><td>1</td><td>김</td><td>CS</td></tr><tr><td>2</td><td>이</td><td>EE</td></tr><tr><td>3</td><td>박</td><td>CS</td></tr></tbody></table></div>
<p>학생 릴레이션 세 행이다.</p>
</li>
<li>
<h4>셀렉션 σ 학과=CS</h4>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><caption>조건을 만족하는 행</caption><thead><tr><th>학번</th><th>이름</th><th>학과</th></tr></thead><tbody><tr><td>1</td><td>김</td><td class="ok">CS</td></tr><tr><td>3</td><td>박</td><td class="ok">CS</td></tr></tbody></table></div>
<p>조건을 만족하는 행만 남긴다(가로로 거른다).</p>
</li>
<li>
<h4>프로젝션 π 이름</h4>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><caption>지정한 열</caption><thead><tr><th>이름</th></tr></thead><tbody><tr><td class="ok">김</td></tr><tr><td class="ok">박</td></tr></tbody></table></div>
<p>지정한 열만 남기고 중복을 없앤다(세로로 고른다).</p>
</li>
</ol>
</div>
<figcaption>단항 연산(σ, π) 외에 합집합, 교집합, 차집합, 조인, 나누기가 있다. 집합 연산은 합병 호환일 때만 쓴다.</figcaption>
</figure>

<p class="source">근거: db-06, 조인과 나누기 구간</p>

<aside class="supplement">

**보충 설명.** 관계 대수는 절차적(어떤 순서로 연산하는지)이고 관계 해석(calculus)은 선언적(어떤 튜플을 원하는지)이다. 둘은 표현력이 같다. SQL은 관계 대수와 해석의 영향을 모두 받았다.

</aside>

## 풀이 예제

### 예제 1: 선택, 프로젝션, 자연 조인, 외부 조인 단계별 계산

<div class="callout callout--ex" data-label="풀이">

다음 두 릴레이션이 주어졌다.

- `Emp(emp_id, name, dept_id, salary)`: `(1, Ann, 10, 3000)`, `(2, Bob, 10, 4000)`, `(3, Cara, 20, 3500)`, `(4, Dan, 30, 2800)`, `(5, Eve, 20, 4500)`
- `Dept(dept_id, dname)`: `(10, Sales)`, `(20, Dev)`, `(30, HR)`, `(40, Legal)`

1. 선택 $\sigma_{\text{salary} > 3500}(\text{Emp})$:
   - 조건을 만족하는 행만 추출: `(2, Bob, 10, 4000)`, `(5, Eve, 20, 4500)`. (2행, 4열. `3500`인 Cara는 `>` 조건에 불포함!)
2. 프로젝션 $\pi_{\text{dept\_id}}(\text{Emp})$:
   - 직원 5명의 부서 번호는 `10, 10, 20, 30, 20`이지만 중복 제거 후 결과는 `{10, 20, 30}` (3행, 1열)이다.
3. <mark>자연 조인 $\text{Emp} \bowtie \text{Dept}$</mark>:
   - 공통 속성 `dept_id`가 같은 행끼리 짝짓고 `dept_id`를 1번만 남긴다(결과 차수 $4 + 2 - 1 = 5$열: `emp_id, name, dept_id, salary, dname`).
   - 결과: `(1, Ann, 10, 3000, Sales)`, `(2, Bob, 10, 4000, Sales)`, `(3, Cara, 20, 3500, Dev)`, `(4, Dan, 30, 2800, HR)`, `(5, Eve, 20, 4500, Dev)`.
   - `Dept`의 `(40, Legal)`은 속한 직원이 없어 내부 조인(자연 조인) 결과에서 사라진다.
4. 오른쪽 외부 조인 (Right Outer Join, `Emp`와 `Dept`):
   - 위 자연 조인 결과 5행에 더해, 짝이 없던 오른쪽 릴레이션 `Dept`의 `(40, Legal)`이 직원 속성을 NULL로 채운 `(NULL, NULL, 40, NULL, Legal)` 행으로 추가되어 총 6행이 된다.

</div>

### 예제 2: 나누기($\div$) 연산 직접 추적

<div class="callout callout--ex" data-label="풀이">

- `Enroll(student, course)`: `(S1, DB)`, `(S1, OS)`, `(S1, NET)`, `(S2, DB)`, `(S2, OS)`, `(S3, DB)`, `(S3, NET)`
- `Required(course)`: `(DB)`, `(OS)`

목표: "필수 과목(`Required`)을 모두 수강한 학생" $\implies \text{Enroll} \div \text{Required}$.

1. 결과 속성 결정: `{student, course} - {course} = {student}`.
2. 학생별 수강 과목 집합 정리:
   - `S1`: `{DB, OS, NET}` $\supseteq$ `{DB, OS}` $\to$ 합격 (추가 과목 NET을 더 들었어도 상관없음!)
   - `S2`: `{DB, OS}` $\supseteq$ `{DB, OS}` $\to$ 합격
   - `S3`: `{DB, NET}` $\nsupseteq$ `{DB, OS}` (`OS` 누락) $\to$ 탈락
3. 최종 결과: `Enroll ÷ Required = {(S1), (S2)}`.

</div>

### 예제 3: 카티션 곱의 크기와 조인 비용 감각

<div class="callout callout--ex" data-label="풀이">

`R`은 차수 3, 카디널리티 4이고 `S`는 차수 2, 카디널리티 5다.

1. $R \times S$의 <mark>차수</mark> = $3 + 2 = 5$.
2. $R \times S$의 <mark>카디널리티</mark> = $4 \times 5 = 20$.
3. 이 20개 쌍 중에서 조인 조건을 만족하는 짝만 추려 내는 것이 세타 조인이다. 만약 두 릴레이션에 각각 행이 10만 개씩 있다면 카티션 곱은 $10^{10}$행이 되므로, 실무 DBMS는 절대 카티션 곱을 다 만들지 않고 선택($\sigma$)을 먼저 내려보낸 뒤(Selection Pushdown) 해시 조인이나 인덱스 조인으로 빠르게 처리한다.

</div>

<p class="source">근거: db-06, 관계 대수 연산 예시 구간. 표와 값은 새로 작성</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **관계 대수 프로젝션($\pi$)과 SQL `SELECT`의 중복 처리 차이**: 관계 대수의 $\pi$는 집합 연산이므로 <mark>**항상 중복을 자동 제거**</mark>한다. 반면 SQL의 `SELECT`는 성능상의 이유로 멀티셋(Bag)을 허용해 `DISTINCT`를 명시해야만 중복을 제거한다.
- **합집합·차집합에서 합병 가능성 확인 누락**: 열의 개수(차수)나 대응 열의 도메인이 다른 두 표끼리는 $R \cup S$, $R - S$를 아예 수행할 수 없다.
- **동등 조인과 자연 조인의 차수 차이**: `R(A, B)`와 `S(B, C)`를 `R.B = S.B`로 <mark>**동등 조인**</mark>하면 결과 스키마는 `(A, R.B, S.B, C)`로 4열(공통 속성 중복 유지)이지만, <mark>**자연 조인**</mark>하면 공통 속성 `B`가 하나로 합쳐져 `(A, B, C)`로 3열이 된다.
- **나누기($R \div S$)의 결과 스키마 착각**: 결과에는 나누는 쪽($S$)의 속성이 **제거**되고, 피제수($R$)에만 있던 속성만 남는다. 또한 학생이 필수 과목 외에 다른 선택 과목을 더 들었더라도 필수 과목을 모두 포함하기만 하면 결과에 포함된다.

</div>

<aside class="supplement">

**보충 설명.** 연습 포인트: 조인 문제는 짝이 맞는 튜플을 먼저 연결선으로 표시하고, 짝이 없는 튜플이 어느 쪽에 있는지 확인한 뒤 조인의 종류에 따라 처리한다.

</aside>

## 핵심 요약

- 단항 연산 $\sigma$(선택)는 조건에 맞는 행을 추출하고 $\pi$(프로젝션)는 지정 열을 추출하며 중복 튜플을 제거한다.
- 집합 연산($\cup, \cap, -$)은 차수와 도메인이 같은 합병 가능한 릴레이션끼리만 가능하며, 카티션 곱($\times$)은 차수의 합과 카디널리티의 곱을 만든다.
- 조인은 카티션 곱과 선택의 결합으로 자연 조인은 공통 이름 속성을 하나로 합치고, 외부 조인은 짝이 없는 행을 NULL로 보존하며, 나누기($\div$)는 "모든 ~를 만족하는" 질의에 사용한다.
