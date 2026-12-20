---
title: DB 시스템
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

### 스키마와 인스턴스: 변하지 않는 틀과 계속 변하는 내용

데이터베이스 시스템을 설계하고 운영할 때 가장 먼저 구분해야 하는 쌍이 <dfn>스키마(Schema)</dfn>와 <dfn>인스턴스(Instance)</dfn>다. 객체지향 프로그래밍의 `Class`(설계도)와 `Object`(메모리에 생성된 실제 실체), 혹은 엑셀의 '열 제목과 서식'과 '그 아래 채워진 행 데이터'의 관계로 비유하면 단번에 이해된다.

- <mark>**스키마(Schema, 내포/Intension)**</mark>: 데이터베이스의 <dfn>전체 구조와 제약 조건</dfn>을 기술한 설계도다. 어떤 테이블이 있고, 각 열의 이름과 자료형은 무엇이며, 어떤 키와 제약이 걸려 있는지를 정의한다. 한 번 설계해 두면 <dfn>자주 바뀌지 않는 정적인 성격</dfn>을 가지며, DBMS 내부의 <dfn>데이터 사전(Data Dictionary / 시스템 카탈로그)</dfn>에 메타데이터 형태로 저장된다.
- <mark>**인스턴스(Instance, 외연/Extension, 데이터베이스 상태)**</mark>: 특정 시점에 데이터베이스에 실제로 저장되어 있는 <dfn>데이터 값(행)들의 스냅샷</dfn>이다. 새 회원이 가입하거나 상품을 주문할 때마다 삽입·수정·삭제가 일어나므로 <dfn>시시각각 계속 변하는 동적인 성격</dfn>을 가진다.

| 비교 항목 | 스키마 (Schema) | 인스턴스 (Instance) |
|---|---|---|
| 의미 | 데이터베이스의 구조, 자료형, 제약 조건의 명세 | 특정 시점에 실제로 저장된 값의 집합 |
| 변화 빈도 | 거의 변하지 않음 (정적, 구조 개편 시에만 변경) | 삽입·수정·삭제로 매 순간 변함 (동적) |
| 프로그래밍 비유 | 변수 선언(`int age;`), 클래스 정의(`class Emp`) | 변수에 담긴 현재 값(`25`), 생성된 객체 목록 |
| 조작 언어 | 주로 DDL (`CREATE`, `ALTER`, `DROP`) | 주로 DML (`INSERT`, `UPDATE`, `DELETE`, `SELECT`) |

<p class="source">근거: db-03, 스키마와 인스턴스 구간</p>

### ANSI/SPARC 3단계 데이터베이스 구조와 두 사상

<div class="callout callout--key" data-label="절차">

2장에서 배운 논리적·물리적 데이터 독립성을 실제로 구현하기 위해, ANSI/SPARC 표준 위원회는 데이터베이스를 <dfn>세 개의 추상화 계층(3단계 스키마)</dfn>으로 나누는 아키텍처를 제안했다. 같은 데이터베이스라도 "누가 어떤 관점에서 보느냐"에 따라 세 겹의 시야를 분리하는 것이다.

1. <mark>**외부 스키마(External Schema / 서브 스키마, 사용자 뷰)**</mark>:
   - 개별 사용자나 특정 응용 프로그램의 입장에서 필요한 일부분만 추려 보여 주는 논리적 구조다.
   - 예를 들어 같은 대학 DB라도 학생은 '내 성적과 수강 신청 뷰'만 보고, 교수님은 '담당 과목 출석부 뷰'만 보며, 회계팀은 '등록금 납부 뷰'만 본다.
   - 따라서 하나의 데이터베이스에 <dfn>여러 개</dfn>가 존재할 수 있으며, 불필요하거나 민감한 열을 감춰 <dfn>보안</dfn>을 강화하는 효과도 크다.
2. <mark>**개념 스키마(Conceptual Schema / 전체 논리적 뷰)**</mark>:
   - 조직 전체의 관점에서 모든 데이터 개체, 속성, 관계, 무결성 제약 조건, 보안 규칙을 하나로 통합해 정의한 설계도다.
   - 물리적으로 디스크의 어느 트랙에 저장되는지는 전혀 신경 쓰지 않고 오직 <dfn>논리적 구조</dfn>만 다룬다.
   - 하나의 데이터베이스에 <dfn>오직 하나만</dfn> 존재하며, 보통 DBA(데이터베이스 관리자)가 관리한다. 우리가 흔히 "데이터베이스 스키마"라고 말할 때 바로 이 개념 스키마를 가리킨다.
3. <mark>**내부 스키마(Internal Schema / 물리적 저장 구조)**</mark>:
   - 물리적 저장 장치(디스크, SSD) 입장에서 데이터가 실제로 어떻게 배치되는지를 기술한다.
   - 레코드의 바이트 크기, 저장 순서, B+트리/해시 인덱스 구성, 데이터 압축 및 암호화 방식 등이 포함된다.
   - 개념 스키마와 마찬가지로 하나의 데이터베이스에 <dfn>오직 하나만</dfn> 존재한다.

</div>

이 세 단계가 따로 놀지 않고 하나의 시스템으로 작동하게 연결해 주는 번역 장치가 바로 <dfn>사상(Mapping, 매핑)</dfn>이다.

- <dfn>외부/개념 사상 (응용 인터페이스)</dfn>: 외부 뷰의 요청을 개념 스키마의 실제 테이블로 변환한다. 개념 스키마가 바뀌어도 이 사상(뷰 정의)만 고치면 외부 스키마와 응용 프로그램을 그대로 둘 수 있어 <dfn>논리적 데이터 독립성</dfn>을 보장한다.
- <dfn>개념/내부 사상 (저장 인터페이스)</dfn>: 개념 스키마의 논리적 테이블을 디스크 상의 물리적 파일·인덱스로 연결한다. 내부 저장 구조나 인덱스를 바꿔도 이 사상만 수정하면 개념 스키마에 영향이 없어 <dfn>물리적 데이터 독립성</dfn>을 보장한다.

<figure class="viz" data-viz="layers">
<p class="viz-title">그림. ANSI/SPARC 3단계 구조 (위에서 아래로)</p>
<div class="viz-stage">
<ol class="viz-layers">
<li><b>외부 단계</b><span>사용자별 뷰, 여러 개</span></li>
<li><b>외부/개념 사상</b><span>논리적 데이터 독립성</span></li>
<li><b>개념 단계</b><span>조직 전체, 1개</span></li>
<li><b>개념/내부 사상</b><span>물리적 데이터 독립성</span></li>
<li><b>내부 단계</b><span>물리적 저장 구조</span></li>
</ol>
</div>
<figcaption>사상(mapping)이 단계 사이를 이어 주므로 한 단계를 바꿔도 위 단계에 영향이 적다.</figcaption>
</figure>

<p class="source">근거: db-03, 3단계 데이터베이스 구조 구간</p>

### 데이터 언어: DDL, DML, DCL

<div class="callout callout--key" data-label="절차">

사용자나 응용 프로그램이 DBMS와 의사소통하기 위해 사용하는 언어를 <dfn>데이터 언어(Data Language)</dfn>라 하며, 2장의 DBMS 3대 기능(정의, 조작, 제어)과 정확히 일대일로 대응하는 세 부류로 나뉜다.

1. <dfn>DDL (Data Definition Language, 데이터 정의어)</dfn>:
   - 스키마(테이블, 뷰, 인덱스, 제약 조건)를 생성·변경·제거하는 언어다.
   - 대표 명령: <dfn>`CREATE`</dfn>(생성), <dfn>`ALTER`</dfn>(구조 변경), <dfn>`DROP`</dfn>(구조 삭제), `TRUNCATE`.
   - DDL을 실행하면 DBMS의 DDL 컴파일러가 이를 해석해 <dfn>데이터 사전(시스템 카탈로그)</dfn>에 구조 정보를 등록·갱신한다.
2. **DML (Data Manipulation Language, 데이터 조작어)**:
   - 데이터베이스에 저장된 실제 인스턴스(행 데이터)를 검색·삽입·수정·삭제하는 언어다.
   - 대표 명령: <dfn>`SELECT`</dfn>(조회), <dfn>`INSERT`</dfn>(삽입), <dfn>`UPDATE`</dfn>(수정), <dfn>`DELETE`</dfn>(삭제).
   - DML은 작성 방식에 따라 <dfn>절차적(Procedural) DML</dfn>과 <dfn>비절차적/선언적(Declarative) DML</dfn>로 나뉜다. 절차적 DML은 "어떤 인덱스를 열어 어떤 순서로 반복해 데이터를 가져와라(How)"까지 지정해야 하는 반면, <dfn>SQL 같은 선언적 DML</dfn>은 "무엇을 원하는지(What)"만 조건으로 쓰면 DBMS 내부의 질의 최적화기(Query Optimizer)가 가장 빠른 실행 경로(How)를 알아서 결정한다.
3. <dfn>DCL (Data Control Language, 데이터 제어어)</dfn>:
   - 데이터의 보안(접근 권한), 무결성, 병행 제어, 트랜잭션 회복을 제어하는 언어다.
   - 대표 명령: <dfn>`GRANT`</dfn>(권한 부여), <dfn>`REVOKE`</dfn>(권한 회수), <dfn>`COMMIT`</dfn>(트랜잭션 확정), <dfn>`ROLLBACK`</dfn>(트랜잭션 취소).

</div>

| 데이터 언어 | 역할 | 대표 SQL 명령 | 주요 대상 |
|---|---|---|---|
| <dfn>DDL</dfn> (정의어) | 스키마 구조와 제약 조건 정의·변경·삭제 | `CREATE`, `ALTER`, `DROP` | 스키마(데이터 사전) |
| <dfn>DML</dfn> (조작어) | 실제 데이터 행의 검색·삽입·수정·삭제 | `SELECT`, `INSERT`, `UPDATE`, `DELETE` | 인스턴스(저장된 행) |
| <dfn>DCL</dfn> (제어어) | 사용자 권한 통제 및 트랜잭션 확정·복구 | `GRANT`, `REVOKE`, `COMMIT`, `ROLLBACK` | 보안, 무결성, 회복 |

<aside class="supplement">

**보충 설명.** *declarative*는 무엇을 얻을지만 쓰는 방식, *procedural*은 어떻게 얻을지 순서까지 쓰는 방식이다. COMMIT과 ROLLBACK을 TCL(트랜잭션 제어어)로 따로 부르는 교재도 있으며 분류 기준은 교재마다 다르다.

</aside>

## 풀이 예제

### 예제 1: 스키마 변화 vs 인스턴스 변화 판별

<div class="callout callout--ex" data-label="풀이">

`Emp(emp_id, name, salary)` 테이블이 처음에 직원 행이 3개 있다가 하루 뒤 5명이 되었고, 다음 주에 `email` 열을 추가했다.

1. 초기 상태: 테이블 이름 `Emp`, 열 목록 `(emp_id, name, salary)`, 각 열의 자료형과 기본키 지정은 스키마다. 저장된 3개의 직원 행은 첫날 시점의 인스턴스다.
2. 하루 뒤 (행 3개 → 5개): `INSERT`로 새 직원 2명이 들어오면서 인스턴스가 바뀌었지만, 테이블의 틀인 스키마는 그대로다.
3. 다음 주 (`ALTER TABLE Emp ADD email ...`): 테이블 구조 자체에 새 열이 생겼으므로 이제 스키마가 바뀐 것이다.

</div>

### 예제 2: SQL 명령의 데이터 언어 분류

<div class="callout callout--ex" data-label="풀이">

각 SQL 문이 DDL, DML, DCL 중 어디에 속하는지 이유와 함께 분류하자.

1. `CREATE TABLE Dept (dept_id INT PRIMARY KEY, dname VARCHAR(20));` $\to$ 새 테이블 스키마 정의(DDL).
2. `SELECT name FROM Emp WHERE salary > 3000;` $\to$ 조건에 맞는 행 검색(DML).
3. `GRANT SELECT ON Emp TO user1;` $\to$ 사용자 접근 권한 부여(DCL).
4. `UPDATE Emp SET salary = salary + 100 WHERE emp_id = 1;` $\to$ 저장된 인스턴스 값 수정(DML).
5. `DROP TABLE Dept;` $\to$ 행만 비우는 것이 아니라 테이블 구조 자체를 제거(DDL).
6. `DELETE FROM Dept WHERE dept_id = 40;` $\to$ 구조는 남기고 조건에 맞는 행만 삭제(DML).

</div>

### 예제 3: 하나의 표를 3단계 스키마로 바라보기

<div class="callout callout--ex" data-label="풀이">

`Emp(emp_id, name, salary)` 테이블을 3단계 스키마 각각의 명령으로 표현해 보자.

| 단계 | 대표 명령 | 역할과 시야 |
|---|---|---|
| 개념 스키마 | `CREATE TABLE Emp (emp_id INT PRIMARY KEY, name VARCHAR(30), salary INT);` | 조직 전체의 통합 논리 구조 (1개) |
| <mark>외부 스키마</mark> | `CREATE VIEW EmpPublic AS SELECT emp_id, name FROM Emp;` | 일반 직원에게 민감한 급여(`salary`)를 숨긴 부분 뷰 (여러 개 가능) |
| 내부 스키마 | `CREATE INDEX idx_emp_name ON Emp(name);` | 이름 검색 속도를 높이기 위한 물리적 B+트리 인덱스 저장 구조 |

1. 일반 사용자는 `EmpPublic` 뷰만 조회하므로 원본 테이블에 `salary` 열이 존재한다는 사실조차 알지 못한다(외부 스키마의 보안·추상화).
2. 성능 튜닝을 위해 `idx_emp_name` 인덱스를 삭제하거나 해시 인덱스로 바꾸어도 `Emp`의 열 구조와 `EmpPublic`의 결과는 전혀 변하지 않는다(<mark>물리적 독립성</mark>).
3. `Emp` 테이블에 `phone` 열을 `ALTER TABLE`로 추가하더라도 `EmpPublic` 뷰 정의가 그대로이면 일반 사용자가 보는 결과와 응용 코드는 전혀 영향받지 않는다(<mark>논리적 독립성</mark>).
4. 위 세 명령 모두 구조(테이블, 뷰, 인덱스)를 정의하므로 DDL에 속한다(`CREATE INDEX` 세부 옵션은 DBMS 방언마다 다름).

</div>

<p class="source">근거: db-03, 데이터 언어 구간. 예시는 새로 작성</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- 각 스키마의 개수 착각: 하나의 데이터베이스에서 <mark>**외부 스키마는 여러 개**</mark>(사용자/응용 집단별), <mark>**개념 스키마는 오직 1개**</mark>, <mark>**내부 스키마도 오직 1개**</mark>다. "개념 스키마도 사용자마다 여러 개다"라는 선지는 대표적인 오답이다.
- `DROP`과 `DELETE`의 언어 분류 혼동: 둘 다 "삭제"라는 한국어 뜻 때문에 헷갈리기 쉽다. `DELETE`는 테이블 틀은 그대로 두고 안의 데이터 행(인스턴스)만 지우므로 DML이고, `DROP`은 테이블 자체의 틀(스키마)을 데이터 사전에서 완전히 없애 버리므로 DDL이다.
- 사상과 독립성의 짝 뒤바뀜: 외부-개념 사상이 논리적 독립성, 개념-내부 사상이 물리적 독립성을 제공한다. 물리 저장(내부) 쪽 사상이 물리적 독립성이라고 연결하면 절대 틀리지 않는다.
- SQL을 절차적 언어로 오해: SQL은 반복문이나 탐색 알고리즘(인덱스 스캔 vs 풀 스캔)을 직접 짜지 않고 원하는 결과의 조건만 선언하므로 <mark>**비절차적(선언적) DML**</mark>이다.

</div>

<aside class="supplement">

보충 설명. 연습 포인트: 외부, 개념, 내부를 사용자, 조직, 저장 장치 순으로 연결해 외우고 두 사상이 각각 어떤 독립성을 주는지 한 줄로 적는다.

</aside>

## 핵심 요약

- 스키마는 데이터 사전에 저장되는 정적인 구조·제약 설계도이고, 인스턴스는 특정 시점에 저장된 동적인 실제 데이터 값의 집합이다.
- ANSI/SPARC 3단계 구조는 외부 스키마(여러 개, 사용자 뷰), 개념 스키마(1개, 전체 논리 구조), 내부 스키마(1개, 물리 저장 구조)로 나뉘며, 외부/개념 사상이 논리적 독립성을, 개념/내부 사상이 물리적 독립성을 보장한다.
- 데이터 언어는 구조 정의용 DDL(`CREATE`, `ALTER`, `DROP`), 데이터 조작용 선언적 DML(`SELECT`, `INSERT`, `UPDATE`, `DELETE`), 권한·트랜잭션 제어용 DCL(`GRANT`, `REVOKE`, `COMMIT`, `ROLLBACK`)로 구분된다.
