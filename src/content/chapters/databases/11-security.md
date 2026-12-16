---
title: 11 데이터베이스 보안
subject: databases
order: 11
summary: 데이터베이스 보안의 목표, 접근 통제, GRANT와 REVOKE 권한 관리, 역할, 뷰를 이용한 제한을 정리한다.
coverage: mixed
sources:
  - { id: db-12, pages: "1-31" }
---

## 이 단원에서 배울 것

- 보안의 세 목표(기밀성, 무결성, 가용성)를 설명할 수 있다.
- GRANT와 REVOKE로 권한을 부여하고 회수하는 구문을 쓸 수 있다.
- WITH GRANT OPTION이 있는 권한의 연쇄 회수 결과를 추적할 수 있다.

## 핵심 개념

### 보안의 목표와 통제

데이터베이스 보안은 허가받지 않은 접근, 변경, 파괴로부터 데이터를 지키는 일이다. 기밀성은 권한이 있는 사람만 읽게 하는 것, 무결성은 허가 없이 바뀌지 않게 하는 것, 가용성은 필요할 때 쓸 수 있게 하는 것이다. 통제 방법에는 사용자 인증, 권한에 따른 접근 통제, 뷰를 이용한 일부 열과 행의 노출 제한, 암호화, 감사 로그가 있다.

<p class="source">근거: db-12, 데이터베이스 보안 구간</p>

### 권한 관리

GRANT 권한 ON 객체 TO 사용자는 권한을 부여하고 REVOKE 권한 ON 객체 FROM 사용자는 회수한다. 권한 종류에는 SELECT, INSERT, UPDATE, DELETE, REFERENCES 등이 있다. PUBLIC은 모든 사용자를 뜻한다. WITH GRANT OPTION을 붙이면 받은 사용자가 같은 권한을 다시 다른 사람에게 줄 수 있다. 회수할 때 그 사용자가 재부여한 권한이 있으면 CASCADE는 그것까지 연쇄로 회수하고 RESTRICT는 의존하는 권한이 있으면 회수를 거부한다. 역할(role)은 권한 묶음에 이름을 붙인 것으로 역할에 권한을 주고 역할을 사용자에게 부여해 관리하면 사용자가 늘어도 일이 줄어든다.

![데이터베이스 보안 3대 통제와 SQL GRANT / WITH GRANT OPTION / REVOKE CASCADE 권한 전파 구조](../../../assets/chapters/databases/11-security.svg)

<p class="source">근거: db-12, 권한 관리와 역할 구간</p>

<aside class="supplement">

**보충 설명.** 뷰와 권한을 함께 쓰면 열 수준 제한이 쉽다. 예를 들어 급여 열을 뺀 직원 뷰에만 SELECT를 주면 다른 사용자는 급여를 볼 수 없다. 응용 쪽에서는 사용자 입력을 SQL에 직접 이어 붙이면 SQL 삽입 공격에 노출되므로 매개변수화된 질의를 쓰는 것이 기본 방어다.

</aside>

## 풀이 예제

### 예제 1: 권한 부여 문 쓰기

직원 표 Emp에서 사용자 u1은 조회만, 사용자 u2는 조회와 급여 수정이 가능하고 u2가 급여 수정 권한을 다른 사람에게 줄 수도 있게 한다.

1. u1: GRANT SELECT ON Emp TO u1;
2. u2: GRANT SELECT ON Emp TO u2; GRANT UPDATE(salary) ON Emp TO u2 WITH GRANT OPTION;
3. u2가 다시 u3에게 UPDATE(salary)를 부여하는 것도 가능하다. 단 u2가 받은 권한 범위(salary 열)를 넘지 못한다.

### 예제 2: 연쇄 회수

DBA가 u2에게 UPDATE 권한을 WITH GRANT OPTION으로 주었고 u2가 u3에게 같은 권한을 주었다.

1. DBA가 REVOKE UPDATE ON Emp FROM u2 CASCADE;를 실행한다.
2. u2의 권한이 사라지고 u2가 부여한 u3의 권한도 연쇄로 회수된다.
3. RESTRICT를 쓰면 u3처럼 u2에게 의존하는 권한이 있어 회수가 거부된다.

### 예제 3: 뷰로 열 숨기기

Emp(emp_id, name, dept_id, salary)에서 salary를 숨기고 싶다.

1. CREATE VIEW EmpPublic AS SELECT emp_id, name, dept_id FROM Emp;
2. GRANT SELECT ON EmpPublic TO PUBLIC; 그리고 Emp 자체에 대한 권한은 주지 않는다.
3. 사용자는 급여를 제외한 열만 조회할 수 있다.

<p class="source">근거: db-12, GRANT와 REVOKE 구간. 구문 예시는 새로 작성</p>

## 자주 틀리는 부분

- **GRANT OPTION의 범위**: 받은 권한 범위 안에서만 다시 줄 수 있다.
- **REVOKE의 연쇄**: 재부여한 권한이 있을 때 CASCADE와 RESTRICT의 결과가 다르다.
- **뷰는 권한을 대체하지 않음**: 뷰의 원본 표에 직접 접근할 권한이 따로 열려 있으면 숨기려던 열이 노출된다.

<aside class="supplement">

**보충 설명.** 연습 포인트: 권한 문제는 부여 관계를 화살표로 그리고(누가 누구에게) 회수 대상 노드에서 시작해 연쇄 대상이 어디까지인지 따라간다.

</aside>

## 핵심 요약

- 보안의 목표는 기밀성, 무결성, 가용성이다.
- GRANT로 부여하고 REVOKE로 회수하며 WITH GRANT OPTION은 재부여를 허용한다.
- 역할과 뷰를 쓰면 권한 관리와 열 수준 제한이 쉬워진다.

