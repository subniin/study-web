---
title: 데이터베이스 보안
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

### 데이터베이스 보안의 3대 목표(CIA)와 통제 계층

데이터베이스는 조직의 핵심 자산(개인정보, 급여, 결제 기록, 영업 기밀)이 한곳에 집중 저장되어 있으므로, 한 번 보안이 뚫리면 피해가 치명적이다. 데이터베이스 보안은 허가받지 않은 접근, 변조, 파괴로부터 데이터를 지키는 일이며 정보 보안의 세 기둥인 <dfn>CIA 트라이어드</dfn>를 목표로 삼는다.

| 보안 목표 | 핵심 의미 | 침해 사례 예시 | 주요 방어 수단 |
|---|---|---|---|
| <mark>**기밀성(Confidentiality)**</mark> | 허가받은 사용자만 데이터를 <dfn>열람(읽기)</dfn>할 수 있어야 한다 | 인턴 계정이 전 직원 급여 테이블을 무단 조회, 해커가 DB 덤프 탈취 | 접근 통제(`GRANT`), 뷰(열 숨김), 데이터 암호화 |
| <mark>**무결성(Integrity)**</mark> | 허가받지 않은 자가 데이터를 <dfn>위조·변조·삭제</dfn>하지 못해야 한다 | 권한 없는 사용자가 자신의 성적이나 계좌 잔액을 임의로 수정 | 수정 권한 통제, 무결성 제약, 감사 로그 |
| <mark>**가용성(Availability)**</mark> | 정당한 사용자가 <dfn>필요한 시점에 지연 없이</dfn> 데이터에 접근할 수 있어야 한다 | 서비스 거부(DoS) 공격이나 랜섬웨어로 DB 서버가 마비되어 조회 불가 | 백업·이중화, 회복, 트래픽·자원 제한 |

이 세 목표를 달성하기 위해 DBMS는 물리적 보안, 운영체제 보안 위에서 여러 층위의 <dfn>데이터베이스 보안 통제</dfn>를 조합한다.

- <dfn>사용자 인증(Authentication)</dfn>: 아이디/비밀번호, 인증서 등으로 "접속한 자가 정말 본인인가" 확인.
- <mark>**접근 통제(Access Control)**</mark>: 인증된 사용자에게 어떤 객체(테이블, 뷰, 열)에 어떤 연산(조회, 수정 등)을 허가할지 통제(<mark>임의적 접근 통제</mark> DAC vs 강제적 접근 통제 MAC).
- <dfn>뷰(View)를 이용한 세부 제한</dfn>: 특정 열(예: 급여, 주민번호)이나 특정 행(예: 자기 부서 직원만)만 추린 뷰를 만들어 권한을 부여.
- <dfn>암호화(Encryption)</dfn> 및 <dfn>감사 로그(Audit Trail)</dfn>: 저장·전송 데이터 암호화와 함께 누가 언제 어떤 테이블에 접근·변경했는지 추적 기록 유지.

<p class="source">근거: db-12, 데이터베이스 보안 구간</p>

### SQL 권한 관리: `GRANT`, `REVOKE`, 역할(Role), 그리고 연쇄 회수

관계형 DBMS에서 가장 널리 쓰이는 임의적 접근 통제(DAC)는 테이블 소유자나 DBA가 `GRANT`와 `REVOKE` 명령으로 권한을 직접 부여하고 회수하는 방식이다.

<dfn>1. 권한 부여 (`GRANT`)</dfn>

```sql
GRANT 권한목록 ON 객체명 TO 사용자목록 [WITH GRANT OPTION];
```

- <dfn>권한 종류</dfn>: `SELECT`(조회), `INSERT`(삽입), `UPDATE[(열목록)]`(수정, 특정 열만 지정 가능!), `DELETE`(삭제), `REFERENCES`(외래키 참조 권한), `ALL PRIVILEGES`(모든 권한).
- <dfn>`PUBLIC`</dfn>: 특정 사용자 이름 대신 `PUBLIC`을 쓰면 데이터베이스의 <dfn>모든 사용자</dfn>에게 권한을 일괄 부여한다.
- <dfn>`WITH GRANT OPTION`</dfn>: 이 옵션을 붙여 권한을 받은 사용자는 자신이 받은 권한을 <dfn>다른 사용자에게 다시 재부여(위임)</dfn>할 수 있다. 단, 자신이 부여받은 권한 범위와 열 범위를 넘어서 줄 수는 없다.

**2. 권한 회수 (`REVOKE`)와 연쇄 효과 (`CASCADE` vs `RESTRICT`)**

```sql
REVOKE [GRANT OPTION FOR] 권한목록 ON 객체명 FROM 사용자목록 {CASCADE | RESTRICT};
```

권한이 `DBA -> A -> B -> C`처럼 여러 단계로 재부여되었을 때, 중간의 `A`로부터 권한을 회수하면 `B`와 `C`의 권한을 어떻게 처리할지 결정해야 한다.

- <dfn>`CASCADE` (연쇄 회수)</dfn>: `A`의 권한을 회수하면서, **`A`를 유일한 근거로 하여 연쇄적으로 재부여된 `B`와 `C`의 권한도 함께 모두 회수**한다. (단, 만약 `B`가 `A`뿐 아니라 `DBA`나 다른 독립된 경로 `D`로부터도 같은 권한을 따로 받았다면 `B`의 권한은 살아남는다!)
- <dfn>`RESTRICT` (제한 회수)</dfn>: `A`가 다른 사람(`B`)에게 재부여한 의존 권한이 하나라도 남아 있으면 <dfn>회수 명령 자체를 거부(오류 발생)</dfn>하여 의도치 않은 대량 권한 상실을 막는다.

<dfn>3. 역할(Role) 기반 권한 관리 (RBAC)</dfn>
회사에 신입 개발자가 100명 들어올 때마다 각자에게 `SELECT ON A`, `INSERT ON B`, `UPDATE ON C`를 일일이 `GRANT`하고, 부서를 옮길 때마다 하나씩 `REVOKE`하는 것은 엄청난 관리 부담과 실수를 부른다.

<div class="callout callout--key" data-label="절차">

<dfn>역할(Role)</dfn>은 관련 권한들을 하나의 묶음으로 정의해 이름을 붙인 것이다.

1. 역할 생성: `CREATE ROLE dev_role;`
2. 역할에 권한 부여: `GRANT SELECT, INSERT ON Orders TO dev_role;`
3. 사용자에게 역할 부여: `GRANT dev_role TO u1, u2, u3;`
이제 개발팀의 권한 정책이 바뀌어도 `dev_role`의 권한만 한 번 고치면 해당 역할을 가진 100명의 권한이 즉시 일괄 반영된다.

</div>

<figure class="viz" data-viz="net">
<p class="viz-title">그림. WITH GRANT OPTION 권한 전파</p>
<div class="viz-stage viz-net">
<svg viewBox="0 0 400 170" role="img" aria-label="DBA가 A에게, A가 B와 D에게, B가 C에게 권한을 부여한다" focusable="false">
<line class="g-edge" x1="44" y1="90" x2="140" y2="90"/>
<polygon class="g-arrow" points="118,90 109,95 109,85"/>
<line class="g-edge" x1="140" y1="90" x2="250" y2="44"/>
<polygon class="g-arrow" points="229.7,52.5 223.3,60.6 219.5,51.3"/>
<line class="g-edge" x1="250" y1="44" x2="350" y2="44"/>
<polygon class="g-arrow" points="328,44 319,49 319,39"/>
<line class="g-edge" x1="140" y1="90" x2="250" y2="136"/>
<polygon class="g-arrow" points="229.7,127.5 219.5,128.7 223.3,119.4"/>
<circle class="g-node" cx="44" cy="90" r="17"/>
<text class="g-nt" x="44" y="90">DBA</text>
<circle class="g-node" cx="140" cy="90" r="17"/>
<text class="g-nt" x="140" y="90">A</text>
<circle class="g-node" cx="250" cy="44" r="17"/>
<text class="g-nt" x="250" y="44">B</text>
<circle class="g-node" cx="350" cy="44" r="17"/>
<text class="g-nt" x="350" y="44">C</text>
<circle class="g-node" cx="250" cy="136" r="17"/>
<text class="g-nt" x="250" y="136">D</text>
</svg>
</div>
<figcaption>화살표는 GRANT다. DBA가 A의 권한을 REVOKE하면 A가 준 B, D와 B가 준 C의 권한까지 연쇄로 회수된다. 보안 목표는 기밀성, 무결성, 가용성이다.</figcaption>
</figure>

<p class="source">근거: db-12, 권한 관리와 역할 구간</p>

<aside class="supplement">

**보충 설명.** 뷰와 권한을 함께 쓰면 열 수준 제한이 쉽다. 예를 들어 급여 열을 뺀 직원 뷰에만 SELECT를 주면 다른 사용자는 급여를 볼 수 없다. 응용 쪽에서는 사용자 입력을 SQL에 직접 이어 붙이면 SQL 삽입 공격에 노출되므로 매개변수화된 질의를 쓰는 것이 기본 방어다.

</aside>

## 풀이 예제

### 예제 1: 세부 열 권한과 `WITH GRANT OPTION` 부여하기

<div class="callout callout--ex" data-label="풀이">

요구 사항: `Emp(emp_id, name, dept_id, salary)` 테이블에 대해

- 사용자 `u1`은 조회만 가능하게 한다.
- 사용자 `u2`는 조회와 `salary` 열 수정이 가능하며, `salary` 수정 권한은 다른 사용자에게도 위임할 수 있게 한다.

```sql
GRANT SELECT ON Emp TO u1;
GRANT SELECT ON Emp TO u2;
GRANT UPDATE(salary) ON Emp TO u2 WITH GRANT OPTION;
```

1. `u2`는 이제 `GRANT UPDATE(salary) ON Emp TO u3;`를 실행해 `u3`에게 급여 수정 권한을 줄 수 있다.
2. 그러나 `u2`가 `GRANT SELECT ON Emp TO u3;`를 실행하면 거부된다(`SELECT`에는 `WITH GRANT OPTION`이 없었기 때문).
3. 또한 `u2`가 `GRANT UPDATE(name) ON Emp TO u3;`를 실행해도 거부된다(받은 열 범위 `salary`를 초과하기 때문).

</div>

### 예제 2: 권한 전파 그래프와 `CASCADE` vs `RESTRICT` 회수 추적

<div class="callout callout--ex" data-label="풀이">

상황:

1. `DBA`가 `u2`에게 `UPDATE(salary) ON Emp`를 `WITH GRANT OPTION`으로 부여 (`DBA -> u2`).
2. `u2`가 `u3`에게 같은 권한을 `WITH GRANT OPTION`으로 부여 (`u2 -> u3`).
3. `u3`가 `u4`에게 같은 권한을 부여 (`u3 -> u4`).

이제 `DBA`가 `u2`의 권한을 회수하려 한다.

- `REVOKE UPDATE(salary) ON Emp FROM u2 CASCADE;` 실행:
  - `u2`의 권한이 회수되고, `u2`에서 파생된 `u3`와 그 아래 `u4`의 권한까지 <mark>모두 연쇄 회수</mark>된다.
- `REVOKE UPDATE(salary) ON Emp FROM u2 RESTRICT;` 실행:
  - `u2`에 의존하는 `u3`의 권한이 존재하므로 <mark>회수 자체가 거부</mark>되고 `u2, u3, u4`의 권한이 모두 그대로 남는다.
- 변형(독립 경로가 있을 때): 만약 2번 직후에 `DBA`가 `u3`에게 직접 `GRANT UPDATE(salary) ON Emp TO u3 WITH GRANT OPTION;`을 따로 주었다면(`DBA -> u3`), `REVOKE ... FROM u2 CASCADE`를 실행해도 `u2`만 사라지고 `u3`와 `u4`는 `DBA`로부터 받은 독립 경로가 살아 있으므로 <mark>권한이 유지</mark>된다.

</div>

### 예제 3: 뷰(View)를 이용한 열·행 수준 접근 통제

<div class="callout callout--ex" data-label="풀이">

`Emp(emp_id, name, dept_id, salary)`에서 일반 직원(`PUBLIC`)에게는 급여를 숨기고, 개발팀장(`dev_mgr`)에게는 개발팀(`dept_id = 20`) 직원의 급여만 보여 주고 싶다.

```sql
-- 1) 열 수준 제한: salary 제외
CREATE VIEW EmpPublic AS
SELECT emp_id, name, dept_id FROM Emp;
GRANT SELECT ON EmpPublic TO PUBLIC;

-- 2) 행 수준 제한: 부서 20만 노출
CREATE VIEW DevEmp AS
SELECT emp_id, name, salary FROM Emp WHERE dept_id = 20;
GRANT SELECT ON DevEmp TO dev_mgr;
```

- 핵심 조건: 원본 테이블 `Emp` 자체에는 `PUBLIC`이나 `dev_mgr`에게 `SELECT` 권한을 주지 않아야 뷰로 걸어 둔 보안 제한이 의미가 있다.

</div>

<p class="source">근거: db-12, GRANT와 REVOKE 구간. 구문 예시는 새로 작성</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- <mark>**`WITH GRANT OPTION`의 권한 범위 오해**</mark>: 이 옵션은 특정 `GRANT` 문에 지정한 바로 그 권한(및 열)에 대해서만 재부여를 허용한다. 예를 들어 `SELECT`는 옵션 없이, `UPDATE(salary)`는 옵션과 함께 받았다면 `SELECT`는 남에게 줄 수 없다.
- <mark>**독립 경로가 있을 때 `CASCADE` 회수 착각**</mark>: 권한 회수 추적은 트리 구조가 아니라 **방향 그래프**로 그려야 정확하다. `DBA`(루트)에서 출발해 살아남은 화살표 경로가 여전히 도달할 수 있는 사용자는 권한을 유지한다.
- <mark>**뷰를 만들면 원본 테이블 접근이 자동 차단된다는 착각**</mark>: 뷰는 원본 테이블의 보안 창구일 뿐, 원본 테이블 `Emp`에 이미 `GRANT SELECT ON Emp TO PUBLIC`이 열려 있다면 사용자는 뷰를 우회해 `Emp`를 직접 조회할 수 있다. 반드시 원본 테이블 권한을 먼저 회수해야 한다.
- **`GRANT`와 `REVOKE`의 전치사 혼동**: 부여는 `GRANT 권한 ON 객체 TO 사용자`, 회수는 `REVOKE 권한 ON 객체 FROM 사용자`다(`TO` vs `FROM`).

</div>

<aside class="supplement">

**보충 설명.** 연습 포인트: 권한 문제는 부여 관계를 화살표로 그리고(누가 누구에게) 회수 대상 노드에서 시작해 연쇄 대상이 어디까지인지 따라간다.

</aside>

## 핵심 요약

- 데이터베이스 보안의 3대 목표는 기밀성(무단 열람 방지), 무결성(무단 변조 방지), 가용성(정상적 접근 보장)이다.
- `GRANT ... TO`로 권한을 부여하고 `REVOKE ... FROM`으로 회수하며, `WITH GRANT OPTION`으로 재부여된 권한은 회수 시 `CASCADE`(연쇄 회수)와 `RESTRICT`(의존 권한 있으면 거부)로 정책을 구분한다.
- 역할(Role)로 사용자별 권한 관리를 단순화하고, 뷰(View)와 원본 테이블 권한 차단을 결합해 열·행 수준의 정교한 접근 통제를 구현한다.
