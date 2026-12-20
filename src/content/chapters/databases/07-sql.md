---
title: SQL
subject: databases
order: 7
summary: DDL, 기본 SELECT, 조인, 그룹과 집계, 부속 질의, 뷰와 DML을 작은 예제 표의 결과로 확인한다.
coverage: mixed
sources:
  - { id: db-07, pages: "1-139" }
---

## 이 단원에서 배울 것

- CREATE TABLE에서 제약 조건을 지정할 수 있다.
- SELECT의 처리 순서를 알고 WHERE와 HAVING을 구분할 수 있다.
- 조인, 그룹 집계, 부속 질의의 결과를 직접 계산할 수 있다.

## 핵심 개념

### 데이터 정의(DDL)와 조작(DML): 테이블 생성부터 행 수정까지

SQL(Structured Query Language)은 관계형 데이터베이스와 대화하는 국제 표준 선언적 언어다. 5장의 관계 모델과 무결성 제약 조건이 실제 코드로 어떻게 구현되는지 DDL과 DML 기본 구문으로 확인해 보자.

<dfn>1. `CREATE TABLE`과 5대 무결성 제약 조건</dfn>
테이블을 만들 때 각 열의 자료형(`INT`, `VARCHAR(n)`, `DATE`, `DECIMAL` 등)과 함께 데이터의 정확성을 지킬 제약을 선언한다.

- <mark>**`PRIMARY KEY`**</mark>: 기본키 지정(`NOT NULL` + `UNIQUE` 자동 적용, 개체 무결성).
- <mark>**`NOT NULL`**</mark>: 해당 열에 널(`NULL`) 입력 금지.
- <mark>**`UNIQUE`**</mark>: 기본키는 아니지만 중복 값 금지(대체키 구현; `NULL` 허용 여부는 DBMS별 규칙 따름).
- <dfn>`CHECK (조건)`</dfn>: 열 값이 특정 범위나 조건(예: `salary >= 0`, `grade IN ('A','B','C')`)을 만족하도록 강제.
- **`FOREIGN KEY (...) REFERENCES 부모테이블(기본키)`**: 참조 무결성 선언(`ON DELETE RESTRICT / CASCADE / SET NULL` 옵션 병기).

이미 만든 테이블 구조를 바꿀 때는 <dfn>`ALTER TABLE`</dfn>(열 추가·수정·삭제, 제약 추가), 테이블 자체를 없앨 때는 <dfn>`DROP TABLE`</dfn>을 쓴다.

**2. 행 조작(DML: `INSERT`, `UPDATE`, `DELETE`)**

- 삽입: `INSERT INTO 테이블(열목록) VALUES (값목록);`
- 수정: `UPDATE 테이블 SET 열 = 새값 WHERE 조건;`
- 삭제: `DELETE FROM 테이블 WHERE 조건;`
- 실무에서 가장 무서운 실수가 `UPDATE`나 `DELETE`에서 <dfn>`WHERE` 절을 빼먹는 것</dfn>이다. `WHERE`가 없으면 테이블의 <dfn>모든 행</dfn>이 한꺼번에 수정되거나 삭제된다.

<p class="source">근거: db-07, 데이터 정의와 조작 구간</p>

### `SELECT`의 논리적 처리 순서: 작성 순서와 실행 순서는 다르다.

SQL에서 초보자가 겪는 문법 오류의 80%는 "SQL을 위에서 아래로 읽는 순서대로 실행된다"고 착각하는 데서 나온다. 예를 들어 `SELECT` 절에 만든 별칭(alias)을 `WHERE` 절에서 쓰면 오류가 나고, `WHERE AVG(salary) > 3000`을 쓰면 오류가 나는 이유는 모두 <mark>**논리적 실행 순서**</mark> 때문이다.

| 실행 순서 | SQL 절 | 하는 일 | 주의할 규칙 |
|---|---|---|---|
| **1** | `FROM` (+ `JOIN`) | 대상 테이블을 결정하고 조인해 작업 집합 생성 | 테이블 별칭(`Emp e`)이 여기서 확정됨 |
| **2** | `WHERE` | 개별 행 단위로 조건을 검사해 불필요한 행 제거 | 아직 그룹화 전이므로 <dfn>집계 함수 사용 불가</dfn>, `SELECT` 별칭 사용 불가 |
| **3** | `GROUP BY` | 지정한 열 값이 같은 행끼리 그룹(묶음)으로 묶음 | 이후부터는 그룹당 1행만 출력 가능 |
| **4** | `HAVING` | 만들어진 <dfn>그룹 단위</dfn>로 집계 조건을 필터링 | `COUNT`, `AVG` 등 <dfn>집계 함수 조건을 쓰는 자리</dfn> |
| **5** | `SELECT` (+ `DISTINCT`) | 최종 출력할 열과 식을 계산하고 별칭(`AS`) 부여 | `GROUP BY`에 없는 비집계 열은 올 수 없음 |
| **6** | `ORDER BY` | 최종 결과 행을 오름차순(`ASC`)·내림차순(`DESC`) 정렬 | `SELECT` 이후이므로 <dfn>`SELECT` 별칭 사용 가능!</dfn> |

<dfn>집계 함수와 `NULL`의 중요한 규칙</dfn>

- `COUNT(열)`, `SUM(열)`, `AVG(열)`, `MAX(열)`, `MIN(열)`은 모두 <dfn>`NULL` 값을 제외하고 계산</dfn>한다. 예를 들어 값이 `(100, 200, NULL)`이면 `AVG`는 $300 / 3 = 100$이 아니라 $300 / 2 = \mathbf{150}$이다.
- 오직 <dfn>`COUNT(*)`</dfn>만 `NULL` 포함 여부와 상관없이 <dfn>그룹의 전체 행 개수</dfn>를 센다.
- SQL은 3치 논리(`TRUE`, `FALSE`, `UNKNOWN`)를 쓰므로 `salary = NULL`이나 `salary != NULL`은 결과가 항상 `UNKNOWN`(거짓 취급)이다. 널 여부는 반드시 <dfn>`IS NULL`</dfn> 또는 <dfn>`IS NOT NULL`</dfn>로 검사해야 한다.

<figure class="viz" data-viz="flow">
<p class="viz-title">그림. SELECT의 논리적 실행 순서</p>
<div class="viz-stage">
<ol class="viz-flow">
<li><b>FROM</b><span>테이블, JOIN</span></li>
<li><b>WHERE</b><span>행 거르기</span></li>
<li><b>GROUP BY</b><span>묶기</span></li>
<li><b>HAVING</b><span>묶음 거르기</span></li>
<li><b>SELECT</b><span>열 고르기</span></li>
<li><b>ORDER BY</b><span>정렬</span></li>
</ol>
</div>
<figcaption>작성 순서와 실행 순서가 다르다. WHERE는 그룹화 전이라 집계 함수를 못 쓰고, HAVING은 집계 조건에 쓴다.</figcaption>
</figure>

<figure class="viz" data-viz="steps">
<p class="viz-title">그림. INNER JOIN 결과 만들기</p>
<div class="viz-stage">
<ol class="viz-steps">
<li>
<h4>두 테이블</h4>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><caption>학생</caption><thead><tr><th>학번</th><th>이름</th></tr></thead><tbody><tr><td>1</td><td>김</td></tr><tr><td>2</td><td>이</td></tr></tbody></table></div><div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><caption>수강</caption><thead><tr><th>학번</th><th>과목</th></tr></thead><tbody><tr><td>1</td><td>DB</td></tr><tr><td>1</td><td>OS</td></tr><tr><td>3</td><td>DB</td></tr></tbody></table></div>
<p>학번이 같은 행끼리 짝을 짓는다.</p>
</li>
<li>
<h4>일치한 행만 결합</h4>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><caption>JOIN 결과</caption><thead><tr><th>학번</th><th>이름</th><th>과목</th></tr></thead><tbody><tr><td class="ok">1</td><td>김</td><td>DB</td></tr><tr><td class="ok">1</td><td>김</td><td>OS</td></tr></tbody></table></div>
<p>학번 1만 양쪽에 있다. 2는 수강이 없고 3은 학생이 없어 결과에서 빠진다.</p>
</li>
</ol>
</div>
<figcaption>INNER JOIN은 조건이 맞는 쌍만 남긴다. OUTER JOIN은 맞지 않는 쪽도 NULL로 채워 남긴다.</figcaption>
</figure>

<p class="source">근거: db-07, SELECT 기본 구문과 그룹 질의 구간</p>

### 조인, 부속 질의(Subquery), 뷰(View)

<div class="callout callout--key" data-label="절차">

1. <mark>**조인(JOIN)**</mark>:
   - <dfn>`INNER JOIN`</dfn>: 양쪽 테이블에서 `ON` 조건을 만족해 짝이 맞는 행만 결과에 포함.
   - <dfn>`LEFT [OUTER] JOIN`</dfn>: 왼쪽 테이블의 모든 행을 무조건 보존하고, 오른쪽 테이블에 짝이 없으면 오른쪽 열들을 `NULL`로 채운다. `RIGHT JOIN`과 `FULL OUTER JOIN`도 대칭적으로 동작한다.
2. <dfn>부속 질의(Subquery)</dfn>:
   - 하나의 SQL 문(`WHERE`, `FROM`, `SELECT` 절 등) 안에 괄호로 감싸 들어간 또 다른 `SELECT` 문이다.
   - <dfn>비상관(독립) 부속 질의</dfn>: 안쪽 질의가 바깥 테이블을 참조하지 않아 딱 1번만 실행되고 그 결과를 바깥 질의가 받아 쓴다(`=`, `>`, `IN`, `ANY`, `ALL`과 결합).
   - <dfn>상관 부속 질의(Correlated Subquery)</dfn>: 안쪽 질의의 `WHERE` 절이 바깥 질의의 현재 행 열을 참조한다. 개념적으로 바깥 질의의 <dfn>매 행마다</dfn> 안쪽 질의가 다시 평가된다(`EXISTS`와 자주 쓰임).
3. <dfn>뷰(View)</dfn>:
   - 실제 데이터를 별도로 복제해 저장하는 표가 아니라, 자주 쓰거나 복잡한 `SELECT` 문에 이름을 붙여 둔 <dfn>가상 테이블</dfn>이다(`CREATE VIEW 이름 AS SELECT ...`).
   - 복잡한 조인·집계를 숨겨 질의를 단순화하고(외부 스키마), 민감한 열을 뺀 뷰에만 접근 권한을 주어 <dfn>보안</dfn>을 강화하며, 논리적 독립성을 실현한다.

</div>

<aside class="supplement">

**보충 설명.** SQL은 표준(ANSI/ISO)이 있지만 DBMS마다 방언이 있다. 예를 들어 결과 행 수를 제한하는 문법은 LIMIT, TOP, FETCH FIRST 등으로 다르다. 시험이나 실습에서는 강의에서 쓴 DBMS의 문법을 따른다.

</aside>

## 풀이 예제

공통 예제 데이터:

- `Emp(emp_id, name, dept_id, salary)`: `(1, Ann, 10, 3000)`, `(2, Bob, 10, 4000)`, `(3, Cara, 20, 3500)`, `(4, Dan, 30, 2800)`, `(5, Eve, 20, 4500)`
- `Dept(dept_id, dname)`: `(10, Sales)`, `(20, Dev)`, `(30, HR)`, `(40, Legal)`

### 예제 1: `GROUP BY`와 `HAVING` 단계별 실행 추적

<div class="callout callout--ex" data-label="풀이">

```sql
SELECT dept_id, COUNT(*) AS cnt, AVG(salary) AS avg_sal
FROM Emp
GROUP BY dept_id
HAVING AVG(salary) > 3200
ORDER BY avg_sal DESC;
```

1. <mark>`FROM Emp`</mark>: 직원 5행 로드. (`WHERE` 없음)
2. <mark>`GROUP BY dept_id`</mark>: 부서별로 3개 그룹 형성.
   - 부서 `10`: `{Ann(3000), Bob(4000)}` $\to$ 인원 `2`, 평균 `3500`
   - 부서 `20`: `{Cara(3500), Eve(4500)}` $\to$ 인원 `2`, 평균 `4000`
   - 부서 `30`: `{Dan(2800)}` $\to$ 인원 `1`, 평균 `2800`
3. <mark>`HAVING AVG(salary) > 3200`</mark>: 평균이 `2800`인 부서 `30` 탈락.
4. `SELECT` & `ORDER BY avg_sal DESC`: 최종 결과는 `(20, 2, 4000)`, `(10, 2, 3500)` 순서로 출력된다(`ORDER BY`는 `SELECT` 뒤이므로 별칭 `avg_sal` 사용 가능).

</div>

### 예제 2: `LEFT JOIN`과 `COUNT(*)` vs `COUNT(열)`의 결정적 차이

<div class="callout callout--ex" data-label="풀이">

목표: "직원이 0명인 부서도 포함해 모든 부서의 이름과 직원 수를 출력하라."

```sql
SELECT d.dname, COUNT(e.emp_id) AS cnt
FROM Dept d LEFT JOIN Emp e ON d.dept_id = e.dept_id
GROUP BY d.dname;
```

1. `LEFT JOIN` 중간 결과(6행):
   - `(10, Sales, 1, Ann, ...)`, `(10, Sales, 2, Bob, ...)`
   - `(20, Dev, 3, Cara, ...)`, `(20, Dev, 5, Eve, ...)`
   - `(30, HR, 4, Dan, ...)`
   - `(40, Legal, NULL, NULL, NULL, NULL)` $\leftarrow$ 짝이 없어 오른쪽 열이 `NULL`로 보존됨.
2. `GROUP BY d.dname` & `COUNT(e.emp_id)`:
   - `Legal` 그룹에는 행이 1개 있지만 `e.emp_id`가 `NULL`이다.
   - `COUNT(e.emp_id)`는 `NULL`을 세지 않으므로 `Legal`의 직원 수가 정확히 `0`이 된다.
   - 만약 실수로 `COUNT(*)`를 썼다면 `NULL` 행도 1행으로 세어 `Legal: 1`이라는 치명적 오답이 나온다.
3. 최종 결과: `Sales: 2`, `Dev: 2`, `HR: 1`, `Legal: 0`.

</div>

### 예제 3: 비상관 부속 질의 vs 상관 부속 질의

<div class="callout callout--ex" data-label="풀이">

1) 비상관 부속 질의: 전사 평균 급여보다 많이 받는 직원

```sql
SELECT name FROM Emp
WHERE salary > (SELECT AVG(salary) FROM Emp);
```

- 안쪽 질의를 딱 1번 계산: $(3000 + 4000 + 3500 + 2800 + 4500) / 5 = 17800 / 5 = \mathbf{3560}$.
- 바깥 질의에서 `salary > 3560`인 행 필터링 $\to$ `Bob`(4000), `Eve`(4500).

2) 상관 부속 질의: 자기 소속 부서의 평균 급여보다 많이 받는 직원

```sql
SELECT name FROM Emp e
WHERE salary > (SELECT AVG(salary) FROM Emp x WHERE x.dept_id = e.dept_id);
```

- 각 행마다 `e.dept_id`에 해당하는 부서 평균과 비교한다:
  - `Ann(10, 3000)` vs 부서 10 평균 `3500` (탈락)
  - `Bob(10, 4000)` vs 부서 10 평균 `3500` (합격)
  - `Cara(20, 3500)` vs 부서 20 평균 `4000` (탈락)
  - `Dan(30, 2800)` vs 부서 30 평균 `2800` (동일하므로 탈락)
  - `Eve(20, 4500)` vs 부서 20 평균 `4000` (합격)
- 최종 결과: `Bob`, `Eve`.

</div>

<p class="source">근거: db-07, GROUP BY, 조인, 부속 질의 구간. 표와 질의는 새로 작성</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- <mark>**`WHERE` 절에 집계 함수 작성**</mark>: `WHERE COUNT(*) >= 2`는 문법 오류다. 개별 행 필터링(`WHERE`)은 그룹을 만들기 전에 실행되므로, 집계 조건은 반드시 **`HAVING`**에 써야 한다. 반대로 집계와 무관한 일반 행 조건(예: `dept_id = 10`)은 `HAVING`보다 `WHERE`에 미리 두는 편이 불필요한 그룹핑을 줄여 훨씬 효율적이다.
- <mark>**`GROUP BY`에 없는 비집계 열을 `SELECT`에 나열**</mark>: `SELECT dept_id, name, AVG(salary) FROM Emp GROUP BY dept_id;`처럼 쓰면 부서 10에 `Ann`과 `Bob` 두 이름이 있어 어느 하나를 출력할지 모호하므로 표준 SQL에서 오류가 난다. `SELECT`에는 오직 `GROUP BY`에 적은 열과 집계 함수만 올 수 있다.
- **`= NULL` 비교와 `NOT IN (NULL 포함 서브쿼리)` 함정**: `col = NULL`은 항상 `UNKNOWN`이므로 반드시 `col IS NULL`을 쓴다. 또한 `x NOT IN (10, 20, NULL)`은 `(x != 10) AND (x != 20) AND (x != NULL)`로 풀려 결과가 항상 `UNKNOWN`(0행 반환!)이 되므로 `NULL`이 섞일 수 있을 때는 `NOT EXISTS`를 쓰거나 서브쿼리에서 `IS NOT NULL`을 걸어야 한다.
- <mark>**`UPDATE`/`DELETE`에서 `WHERE` 생략**</mark>: 실수로 `WHERE`를 빼먹으면 조건 없이 전체 행이 덮어쓰이거나 삭제된다.

</div>

<aside class="supplement">

**보충 설명.** 연습 포인트: 질의 결과 문제는 FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY 순서로 중간 표를 한 단계씩 그려 본다.

</aside>

## 핵심 요약

- `CREATE TABLE`에서 `PRIMARY KEY`, `NOT NULL`, `UNIQUE`, `CHECK`, `FOREIGN KEY`로 무결성을 강제하며, `UPDATE`/`DELETE`는 `WHERE` 절 누락에 각별히 주의한다.
- `SELECT`의 논리적 실행 순서는 `FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY`이며, 행 조건은 `WHERE`, 그룹 집계 조건은 `HAVING`에 쓴다.
- 집계 함수는 `NULL`을 제외하고 계산하며(`COUNT(*)`만 예외), `LEFT JOIN`에서 0건 그룹을 셀 때는 반드시 `COUNT(오른쪽_기본키)`를 사용한다.
