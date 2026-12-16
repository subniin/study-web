---
title: 7 SQL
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

### 정의와 제약

CREATE TABLE에서 열마다 자료형과 제약을 둔다. PRIMARY KEY는 기본키, NOT NULL은 널 금지, UNIQUE는 중복 금지, CHECK는 값 조건, FOREIGN KEY ... REFERENCES는 참조 무결성이다. ALTER TABLE로 열을 추가하거나 제약을 바꾸고 DROP TABLE로 표를 없앤다. 삽입은 INSERT INTO, 수정은 UPDATE ... SET ... WHERE, 삭제는 DELETE FROM ... WHERE이며 WHERE를 빼면 모든 행에 적용된다.

<p class="source">근거: db-07, 데이터 정의와 조작 구간</p>

### SELECT의 논리적 처리 순서

SELECT 문은 쓰는 순서와 처리되는 순서가 다르다. 처리 순서는 FROM(표 결정과 조인), WHERE(행 필터), GROUP BY(그룹 만들기), HAVING(그룹 필터), SELECT(열 계산), ORDER BY(정렬)다. 그래서 WHERE에서는 집계 함수를 쓸 수 없고 그룹 조건은 HAVING에 쓴다. 집계 함수 COUNT, SUM, AVG, MAX, MIN은 널을 제외하고 계산하며 COUNT(*)만 널 행도 센다. 널 비교는 IS NULL을 쓴다.

![SQL SELECT 구문의 실제 논리적 실행 순서(FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY)](../../../assets/chapters/databases/07-sql.svg)

<p class="source">근거: db-07, SELECT 기본 구문과 그룹 질의 구간</p>

### 조인, 부속 질의, 뷰

내부 조인은 짝이 맞는 행만, LEFT JOIN은 왼쪽 표의 모든 행을 보존하며 짝이 없으면 오른쪽 열을 널로 채운다. 부속 질의는 다른 질의 안의 SELECT이며 IN, EXISTS, 비교 연산자와 함께 쓴다. 뷰는 저장된 SELECT에 이름을 붙인 가상 표로 복잡한 질의를 감추고 접근 권한을 제한하는 데 쓴다.

<aside class="supplement">

**보충 설명.** SQL은 표준(ANSI/ISO)이 있지만 DBMS마다 방언이 있다. 예를 들어 결과 행 수를 제한하는 문법은 LIMIT, TOP, FETCH FIRST 등으로 다르다. 시험이나 실습에서는 강의에서 쓴 DBMS의 문법을 따른다.

</aside>

## 풀이 예제

Emp(emp_id, name, dept_id, salary): (1, Ann, 10, 3000), (2, Bob, 10, 4000), (3, Cara, 20, 3500), (4, Dan, 30, 2800), (5, Eve, 20, 4500). Dept(dept_id, dname): (10, Sales), (20, Dev), (30, HR), (40, Legal).

### 예제 1: 그룹과 HAVING

```sql
SELECT dept_id, COUNT(*) AS cnt, AVG(salary) AS avg_sal
FROM Emp
GROUP BY dept_id
HAVING AVG(salary) > 3200;
```

1. 그룹별 계산: 10은 2명, 평균 3500. 20은 2명, 평균 4000. 30은 1명, 평균 2800.
2. HAVING으로 평균이 3200 초과인 그룹만 남긴다. 30이 탈락한다.
3. 결과는 (10, 2, 3500), (20, 2, 4000)이다.

### 예제 2: LEFT JOIN으로 빈 그룹 세기

```sql
SELECT d.dname, COUNT(e.emp_id) AS cnt
FROM Dept d LEFT JOIN Emp e ON d.dept_id = e.dept_id
GROUP BY d.dname;
```

1. Legal에는 직원이 없어 LEFT JOIN 후 e.emp_id가 널인 행 하나가 생긴다.
2. COUNT(e.emp_id)는 널을 제외하므로 Legal은 0이다. COUNT(*)를 썼다면 1이 되어 틀린다.
3. 결과는 HR 1, Dev 2, Sales 2, Legal 0이다(출력 순서는 DBMS마다 다름).

### 예제 3: 부속 질의

```sql
SELECT name FROM Emp
WHERE salary > (SELECT AVG(salary) FROM Emp);
```

1. 평균 = (3000 + 4000 + 3500 + 2800 + 4500) / 5 = 3560.
2. 급여가 3560보다 큰 직원은 Bob(4000)과 Eve(4500)다.
3. 같은 부서의 평균과 비교하려면 상관 부속 질의 salary > (SELECT AVG(salary) FROM Emp x WHERE x.dept_id = Emp.dept_id)를 쓴다. 이 경우 Bob(부서 10 평균 3500)과 Eve(부서 20 평균 4000)가 남는다.

<p class="source">근거: db-07, GROUP BY, 조인, 부속 질의 구간. 표와 질의는 새로 작성</p>

## 자주 틀리는 부분

- **WHERE에 집계 함수**: 집계는 그룹이 만들어진 뒤에 계산되므로 HAVING에 쓴다.
- **GROUP BY 밖의 열을 SELECT**: 그룹당 하나의 값이 정해지지 않는 열은 SELECT에 둘 수 없다.
- **널 비교**: salary = NULL은 항상 불명이다. IS NULL을 써야 한다.
- **UPDATE와 DELETE의 WHERE 생략**: 모든 행에 적용된다.

<aside class="supplement">

**보충 설명.** 연습 포인트: 질의 결과 문제는 FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY 순서로 중간 표를 한 단계씩 그려 본다.

</aside>

## 핵심 요약

- 제약 조건은 PRIMARY KEY, NOT NULL, UNIQUE, CHECK, FOREIGN KEY로 정한다.
- 처리 순서는 FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY이다.
- LEFT JOIN은 짝이 없는 행을 널로 보존하고 COUNT(열)은 널을 세지 않는다.

