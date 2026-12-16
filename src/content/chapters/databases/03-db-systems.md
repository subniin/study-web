---
title: 3 DB 시스템
subject: databases
order: 3
summary: 스키마와 인스턴스, 3단계 스키마 구조, 데이터 독립성, 데이터 언어(DDL, DML, DCL)를 정리한다.
coverage: mixed
sources:
  - { id: db-03, pages: "1-33" }
---

## 이 단원에서 배울 것

- 스키마와 인스턴스를 구분할 수 있다.
- 외부, 개념, 내부 스키마의 역할과 사상을 설명할 수 있다.
- DDL, DML, DCL이 담당하는 명령을 분류할 수 있다.

## 핵심 개념

### 스키마와 인스턴스

스키마는 데이터베이스의 구조와 제약 조건을 기술한 것으로 자주 바뀌지 않는다. 인스턴스는 특정 시점에 데이터베이스에 저장된 실제 값의 집합으로 삽입과 삭제에 따라 계속 변한다. 틀과 내용, 또는 클래스 정의와 객체의 관계와 비슷하다.

<p class="source">근거: db-03, 스키마와 인스턴스 구간</p>

### 3단계 스키마

외부 스키마는 사용자나 응용이 보는 부분 뷰로 하나의 데이터베이스에 여러 개가 있을 수 있다. 개념 스키마는 조직 전체의 논리적 구조로 하나만 있다. 내부 스키마는 저장 장치에서의 물리적 저장 구조(파일 구성, 인덱스)다. 외부와 개념 사이의 사상이 논리적 독립성을, 개념과 내부 사이의 사상이 물리적 독립성을 보장한다.

![ANSI/SPARC 3단계 데이터베이스 구조(외부, 개념, 내부 스키마)와 두 단계 사상(Mapping)](../../../assets/chapters/databases/03-db-systems.svg)

<p class="source">근거: db-03, 3단계 데이터베이스 구조 구간</p>

### 데이터 언어

DDL(정의어)은 스키마를 정의하고 바꾸는 명령으로 CREATE, ALTER, DROP이 있다. DML(조작어)은 데이터를 다루는 명령으로 SELECT, INSERT, UPDATE, DELETE가 있다. DCL(제어어)은 권한과 트랜잭션 제어로 GRANT, REVOKE, COMMIT, ROLLBACK이 있다. DML은 사용자가 무엇을 원하는지만 쓰는 선언적 방식과 처리 절차까지 쓰는 절차적 방식으로 나뉘며 SQL은 선언적이다.

<aside class="supplement">

**보충 설명.** *declarative*는 무엇을 얻을지만 쓰는 방식, *procedural*은 어떻게 얻을지 순서까지 쓰는 방식이다. COMMIT과 ROLLBACK을 TCL(트랜잭션 제어어)로 따로 부르는 교재도 있으며 분류 기준은 교재마다 다르다.

</aside>

## 풀이 예제

### 예제 1: 스키마와 인스턴스

Emp(emp_id, name, salary) 표에 처음에 행 3개가 있었고 하루 뒤 행 5개가 되었다.

1. 표의 이름과 칸 정의, 기본키 지정은 스키마이며 그대로다.
2. 저장된 행 3개와 5개는 각각 시점별 인스턴스다. 인스턴스는 변했지만 스키마는 같다.
3. 칸 하나를 ALTER로 추가하면 스키마가 바뀐 것이다.

### 예제 2: 명령 분류

각 SQL 문이 어느 언어에 속하는지 분류한다.

1. CREATE TABLE Dept (...): DDL.
2. SELECT name FROM Emp WHERE salary > 3000: DML.
3. GRANT SELECT ON Emp TO user1: DCL.
4. UPDATE Emp SET salary = salary + 100: DML.
5. DROP TABLE Dept: DDL.

### 예제 3: 하나의 표를 세 스키마로 보기

Emp(emp_id, name, salary) 표를 세 단계에서 각각 다음 명령으로 정의한다.

| 단계 | 대표 명령 | 하는 일 |
|---|---|---|
| 개념 스키마 | `CREATE TABLE Emp (emp_id INT PRIMARY KEY, name VARCHAR(30), salary INT);` | 조직 전체의 논리 구조 |
| 외부 스키마 | `CREATE VIEW EmpPublic AS SELECT emp_id, name FROM Emp;` | 일반 사용자에게 급여를 감춘 부분 뷰 |
| 내부 스키마 | `CREATE INDEX idx_emp_name ON Emp(name);` | 이름 검색을 빠르게 하는 저장 구조 |

1. 일반 사용자는 `EmpPublic`만 조회하므로 `salary` 열이 있는 줄도 모른다.
2. `idx_emp_name`을 지워도 `Emp`의 열 구조와 `EmpPublic`의 결과는 같다. 물리적 독립성의 예다.
3. `Emp`에 열을 추가해도 `EmpPublic`의 정의가 그대로면 사용자가 보는 결과는 같다. 논리적 독립성의 예다.
4. 셋 모두 구조를 정의하는 명령이라 DDL에 속한다. `CREATE INDEX` 같은 내부 스키마 명령은 DBMS마다 문법이 다르다.

<p class="source">근거: db-03, 데이터 언어 구간. 예시는 새로 작성</p>

## 자주 틀리는 부분

- **외부 스키마의 개수**: 하나가 아니라 사용자 집단마다 여러 개다. 개념 스키마와 내부 스키마는 하나씩이다.
- **DROP의 분류**: 데이터 삭제처럼 보여도 구조를 없애므로 DDL이다. 행 삭제는 DML의 DELETE다.
- **인스턴스의 변화**: 스키마는 안정적이고 인스턴스가 자주 바뀐다.

<aside class="supplement">

**보충 설명.** 연습 포인트: 외부, 개념, 내부를 사용자, 조직, 저장 장치 순으로 연결해 외우고 두 사상이 각각 어떤 독립성을 주는지 한 줄로 적는다.

</aside>

## 핵심 요약

- 스키마는 구조, 인스턴스는 특정 시점의 값이다.
- 외부, 개념, 내부 3단계와 두 사상이 논리적, 물리적 독립성을 준다.
- DDL은 구조 정의, DML은 데이터 조작, DCL은 권한과 트랜잭션 제어다.

