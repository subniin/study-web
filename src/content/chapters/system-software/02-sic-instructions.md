---
title: SIC 명령어
subject: system-software
order: 2
summary: 데이터 이동, 산술, 문자 처리, 비교와 분기 명령어를 정리하고 실습 형태의 프로그램으로 추적한다.
coverage: mixed
sources:
  - { id: ss-03, pages: "1-7" }
  - { id: ss-08 }
  - { id: ss-06 }
---

## 이 단원에서 배울 것

- `LDA`, `STA`, `ADD`, `SUB`, `LDCH`, `STCH`의 동작을 레지스터와 메모리 변화로 설명할 수 있다.
- `COMP`와 상태 워드, `J`, `JEQ`, `JLT`, `JGT`로 조건 분기를 작성할 수 있다.
- 요구사항을 주면 간단한 SIC 프로그램을 직접 작성하고 값을 추적할 수 있다.

## 핵심 개념

### 데이터 이동과 산술

고급 언어에서는 `DIFF = BETA - DELTA;` 한 줄로 두 변수의 차를 세 번째 변수에 넣는다. SIC는 범용 레지스터가 여러 개인 RISC가 아니다. 작업대가 하나인 <mark>누산기 A 기반 아키텍처</mark>다.

메모리 주소 두 개를 동시에 받는 명령어가 없기 때문에, 모든 산술 연산은 **메모리 → `A` 로드 → `A`와 메모리 연산 → `A`를 메모리에 저장**이라는 3단계 패턴을 거친다.

<figure class="viz" data-viz="cmp">
<p class="viz-title">그림. SIC 명령어 분류</p>
<div class="viz-stage">
<div class="viz-tables" tabindex="0" role="region" aria-label="비교표, 가로로 움직여 볼 수 있음"><table class="viz-table viz-compare"><thead><tr><th scope="col">데이터 이동</th><th scope="col">산술</th><th scope="col">문자</th><th scope="col">비교와 분기</th></tr></thead><tbody><tr><td>LDA, STA (A와 메모리 워드)</td><td>ADD, SUB, MUL, DIV</td><td>LDCH, STCH</td><td>COMP, J, JEQ, JLT, JGT</td></tr><tr><td>LDX, STX, LDL, STL</td><td>A와 메모리 워드 연산</td><td>바이트 하나 적재, 저장</td><td>JSUB, RSUB</td></tr></tbody></table></div>
</div>
<figcaption>모든 연산이 누산기 A 중심이다. 워드는 3바이트(24비트)다.</figcaption>
</figure>

<div class="callout callout--key" data-label="핵심">

| 명령어 | 형식 | 동작 (RTL 표기) | 영향 레지스터 / 비고 |
|---|---|---|---|
| `LDA m` | 로드 | `A <- (m..m+2)` | 메모리 3바이트 워드를 `A`로 적재 |
| `STA m` | 저장 | `(m..m+2) <- A` | `A`의 3바이트를 메모리에 기록 |
| `ADD m` | 산술 | `A <- A + (m..m+2)` | 24비트 2의 보수 덧셈 |
| `SUB m` | 산술 | `A <- A - (m..m+2)` | <dfn>`A`에서 메모리 값을 뺌</dfn> (순서 주의) |
| `MUL m`, `DIV m` | 산술 | `A <- A * (m..m+2)`, `A <- A / (m..m+2)` | `DIV`는 정수 나눗셈의 몫만 `A`에 저장 |
| `LDX m`, `STX m` | 인덱스 | `X <- (m..m+2)`, `(m..m+2) <- X` | `A` 값을 건드리지 않고 `X`만 이동 |
| `TIX m` | 루프 제어 | `X <- X + 1; SW(CC) <- (X : (m..m+2))` | 바이트 단위 반복문 카운터 + 비교를 1명령으로 수행 |

</div>

```
        LDA   BETA      . A <- BETA
        SUB   DELTA     . A <- BETA - DELTA
        STA   DIFF1     . DIFF1 <- A
```

<dfn>인덱스 레지스터 `X`와 바이트 변위</dfn>: 피연산자에 `,X`를 붙여 `ADD TABLE,X`처럼 쓰면 명령어의 `x` 비트가 1이 되며, 유효 주소는 `TABLE + (X)`로 계산된다. 핵심은 <mark>X가 원소 번호가 아니라 바이트 오프셋</mark>이라는 점이다.

- <dfn>문자(바이트) 배열</dfn>: 원소 하나가 1바이트이므로 `X`를 `0, 1, 2, ...`로 1씩 증가시킨다. 이때 `TIX LEN`은 `X`를 1 올린 뒤 `LEN`과 비교해 조건 코드를 바로 세팅하므로 바이트 반복문에 최적화되어 있다.
- <dfn>정수(워드) 배열</dfn>: 원소 하나가 <dfn>3바이트</dfn>이므로 `X`를 `0, 3, 6, ...`으로 <dfn>3씩</dfn> 증가시켜야 한다. 기본 SIC에는 `X`에 3을 바로 더하는 명령이 없으므로, `STX TMP -> LDA TMP -> ADD THREE -> STA TMP -> LDX TMP`처럼 임시 변수와 `A`를 거쳐 `X`를 갱신한다.

<p class="source">근거: ss-03, 누산기에서 더하기와 빼기 실습 구간. ss-08, 주차별 실습 보고서</p>

### 문자 처리

정수 워드(`LDA`, `STA`)는 항상 3바이트씩 읽고 쓴다. 만약 1바이트 문자를 복사하려고 `LDA CHARZ`와 `STA C1`을 쓰면 `C1`뿐 아니라 그 뒤에 붙어 있는 `C1+1`, `C1+2`의 다른 변수 2바이트까지 덮어써 메모리가 망가진다. 이를 막기 위해 SIC는 1바이트 전용 명령어 `LDCH`와 `STCH`를 제공한다.

- `LDCH m`: 메모리 `m`의 <mark>1바이트만</mark> 읽어 `A`의 <mark>가장 오른쪽 바이트(비트 0~7)</mark>에 넣는다. 주의할 점은 `A`의 상위 2바이트(비트 8~23)는 0으로 지워지지 않고 이전 값이 그대로 남는다는 것이다.
- `STCH m`: `A` 레지스터의 <dfn>가장 오른쪽 1바이트</dfn>를 메모리 `m`번지 한 칸에만 저장한다.

| 비교 항목 | 워드 명령 (`LDA` / `STA`) | 문자 명령 (`LDCH` / `STCH`) |
|---|---|---|
| 전송 크기 | 3바이트 (24비트) | 1바이트 (8비트) |
| `A` 레지스터 범위 | 24비트 전체 | 최하위 8비트(가장 오른쪽 바이트)만 |
| 주 대상 지시어 | `WORD`, `RESW` | `BYTE`, `RESB` |
| 배열 순회 시 `X` 증가폭 | `+3` | `+1` (`TIX` 활용 가능) |

```
        LDCH  CHARZ     . A의 최하위 1바이트 <- 'Z' (0x5A)
        STCH  C1        . C1(1바이트) <- A의 최하위 1바이트
CHARZ   BYTE  C'Z'      . 1바이트 상수 0x5A
C1      RESB  1         . 1바이트 예약 공간
```

<p class="source">근거: ss-03, LDCH와 STCH 문자 로드와 저장 실습 구간</p>

### 비교와 분기

고급 언어의 `if-else`, `while`, `for`는 어셈블리에서 <mark>비교(COMP 또는 TIX)</mark>로 <mark>상태 워드 SW의 조건 코드(CC)</mark>를 세운 뒤, `JEQ`, `JLT`, `JGT`, `J`로 갈라진다.

`COMP m`은 누산기 `A`의 값과 메모리 `(m..m+2)`의 값을 빼 보되 `A`의 값은 바꾸지 않고, 그 대소 관계만 상태 워드 `SW`의 조건 코드(`<`, `=`, `>`)에 기록한다.

- `A < (m..m+2)`이면 CC = `<`
- `A = (m..m+2)`이면 CC = `=`
- `A > (m..m+2)`이면 CC = `>`

| 명령어 | 분기 조건 (SW의 CC) | 고급 언어 대응 예 (`A` 대 `m`) |
|---|---|---|
| `J m` | 항상 점프 (무조건 분기) | `else` 건너뛰기, 루프 처음으로 복귀 |
| `JEQ m` | `=` 일 때 `PC <- m` | `if (A == m)` |
| `JLT m` | `<` 일 때 `PC <- m` | `if (A < m)` |
| `JGT m` | `>` 일 때 `PC <- m` | `if (A > m)` |

SIC에는 `JGE`(>=), `JLE`(<=), `JNE`(!=)이 없다. 따라서 "크거나 같다(`>=`)"를 구현하려면 반대 조건인 `JLT`로 건너뛰거나, `JGT`와 `JEQ`를 연달아 배치해 구현한다.

고급 언어의 `if (P > Q) MAX = P; else MAX = Q;`를 SIC로 옮길 때는 <dfn>두 경로가 하나의 합류 지점(라벨)</dfn>으로 모이게 설계하는 것이 정석이다.

```
        LDA   P
        COMP  Q         . A(P)와 Q를 비교해 CC 설정
        JGT   PBIG      . P > Q이면 A에 이미 P가 있으므로 바로 저장으로 점프
        LDA   Q         . P <= Q인 경우만 실행: A에 Q 적재
PBIG    STA   MAX       . 합류 지점: 어느 경로든 A에 들어 있는 최댓값을 MAX에 저장
```

<p class="source">근거: ss-08, ss-06, 비교와 분기를 포함한 실습 요구사항</p>

<aside class="supplement">

**보충 설명.** 위 코드의 `.`로 시작하는 부분은 SIC 어셈블리의 주석 표기다. 과제의 구체적인 요구사항과 숫자는 사용하지 않고 같은 명령어를 새 시나리오로 다시 짰다.

</aside>

## 풀이 예제

### 예제 1: 다항식 형태의 변수 연산

<div class="callout callout--ex" data-label="풀이">

변수 `P=12`, `Q=5`, 상수 `ONE=1`, 결과 변수 `R`이 있을 때 `R = P - Q + 1`을 계산한다.

```
        LDA   P         . A = 12 (0x00000C)
        SUB   Q         . A = 12 - 5 = 7 (0x000007)
        ADD   ONE       . A = 7 + 1 = 8 (0x000008)
        STA   R         . R <- 8
```

만약 `R = Q - P`를 구해야 한다면 `LDA Q` 다음에 `SUB P`를 써야 한다(`A = 5 - 12 = -7`, 24비트 2의 보수로 `0xFFFFF9`).

</div>

### 예제 2: 최댓값 분기 추적 (`P=3`, `Q=9`)

<div class="callout callout--ex" data-label="풀이">

앞의 `MAX` 코드에 `P=3`, `Q=9`를 넣어 한 줄씩 추적해 보자.

1. `LDA P`: `A = 3`.
2. `COMP Q`: `A(3)`와 `Q(9)` 비교 → $3 < 9$이므로 `SW(CC) = '<'`.
3. `JGT PBIG`: CC가 `>`가 아니므로 점프하지 않고 다음 줄로 통과(fall-through).
4. `LDA Q`: `A = 9`.
5. `PBIG STA MAX`: `MAX`에 `9` 저장.

만약 `P=9`, `Q=3`이었다면 2단계에서 CC = `>`, 3단계에서 `PBIG`로 점프해 4단계 `LDA Q`를 건너뛰고 `A=9`를 `MAX`에 저장한다. 만약 `P=5`, `Q=5`이면 CC = `=`이므로 `JGT`는 점프하지 않고 `LDA Q`를 거쳐 `MAX=5`가 된다(결과 정확).

</div>

### 예제 3: `1`부터 `3`까지의 합계 반복문 (`for` 변환)

<div class="callout callout--ex" data-label="풀이">

시작 값 `SUM=0`, `I=1`, `LIMIT=3`, `ONE=1`로 `SUM = 1 + 2 + 3`을 계산한다.

```
LOOP    LDA   SUM       . 현재 SUM 로드
        ADD   I         . SUM + I
        STA   SUM       . SUM 갱신
        LDA   I         . 현재 I 로드
        ADD   ONE       . I + 1
        STA   I         . I 갱신 (A에도 새 I가 그대로 남음!)
        COMP  LIMIT     . 새 I와 LIMIT(3) 비교
        JGT   DONE      . I > 3이면 반복 종료
        J     LOOP      . 아니면 다시 LOOP로
DONE    RSUB
```

반복마다 `COMP LIMIT`까지 실행한 직후의 상태를 추적하면 다음과 같다.

| 반복 | `A` (새 `I`) | 메모리 `I` | 메모리 `SUM` | 조건 코드 | 다음 동작 |
|---|---|---|---|---|---|
| 1 | 2 | 2 | 1 | `<` | `JGT` 안 함, `J LOOP` |
| 2 | 3 | 3 | 3 | `=` | `JGT` 안 함, `J LOOP` |
| 3 | 4 | 4 | 6 | `>` | `JGT`로 `DONE` 점프 (종료) |

`STA I`는 메모리에 저장할 뿐 `A` 값을 지우지 않으므로, 바로 이어지는 `COMP LIMIT`가 방금 증가시킨 새 `I` 값과 `LIMIT`을 비교하게 된다. 그래서 `I`가 4가 된 3회차 끝에서 처음 `>`가 되어 `SUM = 6`으로 정확히 멈춘다.

</div>

### 예제 4: 인덱스 레지스터 `X`로 워드 배열의 합 구하기

<div class="callout callout--ex" data-label="풀이">

`TABLE`에 워드 3개(`4`, `7`, `5`)가 연속 배치되어 있다(총 9바이트). `SUM=0`에서 시작해 `X`를 바이트 변위 `0 -> 3 -> 6 -> 9`로 올려 가며 합계를 구한다.

```
        LDX   ZERO
LOOP    LDA   SUM
        ADD   TABLE,X     . TABLE + (X) 번지의 3바이트 워드를 더함
        STA   SUM
        STX   TMP
        LDA   TMP
        ADD   THREE
        STA   TMP
        LDX   TMP         . X <- X + 3 (LDX는 A를 바꾸지 않음)
        COMP  LAST        . A에는 새 X 값, LAST = 9
        JLT   LOOP
```

| 반복 | `X`(시작) | 접근 위치 | 더하는 값 | `SUM` | 새 `X` | 조건 코드 (`A : 9`) |
|---|---|---|---|---|---|---|
| 1 | 0 | `TABLE + 0` | 4 | 4 | 3 | `<` (`JLT` 점프) |
| 2 | 3 | `TABLE + 3` | 7 | 11 | 6 | `<` (`JLT` 점프) |
| 3 | 6 | `TABLE + 6` | 5 | 16 | 9 | `=` (루프 종료) |

`ZERO`, `THREE`, `LAST`는 값이 각각 `0`, `3`, `9`인 `WORD` 상수이고 `TMP`는 `RESW 1`이다. 세 번째 반복 뒤 `A`와 `X`가 모두 `9`가 되어 `COMP LAST` 결과가 `=`이므로 `JLT`가 점프하지 않고 `SUM = 16`으로 끝난다.

</div>

### 예제 5: `TIX`로 바이트 문자열 복사

<div class="callout callout--ex" data-label="풀이">

`BUF`의 3바이트 `CAT`를 `OUT`으로 복사한다(`LEN`은 값 3인 `WORD`, `ZERO`는 값 0인 `WORD`).

```
        LDX   ZERO
LOOP    LDCH  BUF,X       . BUF + (X)에서 1바이트 읽기
        STCH  OUT,X       . OUT + (X)에 1바이트 쓰기
        TIX   LEN         . X <- X + 1 수행 후 X와 LEN(3) 비교
        JLT   LOOP        . X < 3이면 다음 문자 복사
```

1. 1회차(`X=0`): `BUF+0`의 `'C'`를 `OUT+0`으로 복사 → `TIX`가 `X`를 1로 만들고 `1 < 3`(CC=`<`) → `JLT`로 `LOOP` 복귀.
2. 2회차(`X=1`): `BUF+1`의 `'A'`를 `OUT+1`으로 복사 → `TIX`가 `X`를 2로 만들고 `2 < 3`(CC=`<`) → `JLT`로 `LOOP` 복귀.
3. 3회차(`X=2`): `BUF+2`의 `'T'`를 `OUT+2`으로 복사 → `TIX`가 `X`를 3으로 만들고 `3 = 3`(CC=`=`) → `JLT` 통과, 복사 완료.

`TIX` 하나가 `X` 증가와 종료 비교를 동시에 처리하므로 코드가 극적으로 짧아진다.

</div>

<p class="source">근거: ss-03, 누산기 연산, 비교 점프를 활용한 요구사항 작성 유형</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **메모리끼리 직접 연산 시도**: `ADD A, B` 같은 2-주소 명령은 SIC에 없다. 항상 `LDA`로 `A`에 불러온 뒤 연산하고 `STA`로 저장한다.
- **`LDCH` 후 `A`의 상위 2바이트 잔여값**: `LDCH`는 `A`의 최하위 1바이트만 덮어쓴다. 만약 이전에 `A`에 큰 정수가 들어 있었다면 `LDCH` 직후 `A` 전체를 `STA`나 `COMP`에 쓸 때 상위 2바이트 쓰레기 값 때문에 엉뚱한 값이 된다. 필요하면 미리 `LDA ZERO`로 `A`를 비운다.
- **`COMP`와 분기 사이에 조건 코드를 덮어쓰는 명령 배치**: `COMP`와 `JLT` 사이에 `TIX` 같은 다른 비교 명령이 끼어들면 `SW`의 조건 코드가 덮어씌워진다.
- **`SUB`의 순서**: `SUB m`은 항상 <mark>A에서 m을 뺀 값</mark>이다. `m - A`가 아니다.
- **루프 카운터 메모리 저장 누락**: `LDA I -> ADD ONE -> COMP LIMIT`만 하고 `STA I`를 빠뜨리면 다음 반복에서 `LDA I`가 다시 옛 값을 불러와 무한 루프에 빠진다.
- **워드 배열에서 `TIX` 오용**: `TIX`는 `X`를 항상 <mark>1만</mark> 올린다. 3바이트 워드 배열에서 `TIX`를 쓰면 워드 경계가 어긋나 엉뚱한 바이트 조합을 읽게 된다.

</div>

<aside class="supplement">

**보충 설명.** 상수 `ONE`, `ZERO`처럼 값이 필요한 숫자는 `WORD`로 먼저 만들어 두어야 한다. 즉치 피연산자는 SIC에는 없고 SIC/XE의 `#` 표기가 해결한다.

</aside>

## 핵심 요약

- SIC의 산술·데이터 연산은 모두 누산기 `A`를 거치는 `로드(LDA) -> 연산(ADD/SUB/MUL/DIV) -> 저장(STA)` 패턴을 따른다.
- 1바이트 문자는 `LDCH`/`STCH`로 `A`의 최하위 바이트만 다룬다. 바이트 배열은 `TIX`로 `X`를 1씩 올리고, 워드 배열은 <mark>인덱스 주소 지정</mark>(`,X`)에서 `X`를 3씩 올린다.
- 분기와 반복은 `COMP`(또는 `TIX`)가 상태 워드 `SW`에 기록한 조건 코드(`<`, `=`, `>`)를 `JEQ`, `JLT`, `JGT`, `J`로 제어해 구성한다.
