---
title: 동기화 패턴과 버그 (Deadlock 포함)
subject: operating-systems
order: 9
summary: 고전 동기화 패턴, 비데드락 병행성 버그, Deadlock의 4조건과 RAG, Banker 알고리즘, 탐지와 복구, Priority Inversion을 이해한다.
coverage: mixed
sources:
  - { id: os-08, pages: "1-83" }
  - { id: os-07, pages: "100-129" }
  - { id: os-23, pages: "1-16" }
---

## 이 단원에서 배울 것

- Bounded Buffer, Readers-Writers, Dining Philosophers 고전 문제의 동기화 설계와 기아/<mark>데드락 위험</mark>을 설명할 수 있다.
- 비데드락 병행성 버그(Atomicity Violation, Order Violation)와 Deadlock, Livelock, Starvation의 <mark>차이</mark>를 구분할 수 있다.
- Deadlock의 4가지 필요조건, RAG 판정 규칙, Prevention, Avoidance(Banker's Algorithm), Detection/Recovery <mark>전략</mark>을 적용할 수 있다.
- Priority Inversion의 발생 메커니즘과 Priority Inheritance/Ceiling <mark>해법</mark>을 추적할 수 있다.

## 핵심 개념

### 고전 동기화 패턴 3가지: 락과 조건의 올바른 조합법

<div class="callout callout--key" data-label="절차">

8장에서 배운 뮤텍스, 조건 변수, 세마포어를 실제 문제에 적용할 때, 단순히 도구 문법만 안다고 올바른 동시성 코드가 나오지는 않는다. 호출 순서 한 줄만 바뀌어도 즉시 데드락이나 기아(Starvation)가 터지기 때문이다. 운영체제의 고전 동기화 패턴 세 가지로 설계 원칙을 익힌다.

1. <dfn>Bounded Buffer (유한 버퍼 / 생산자-소비자 문제)</dfn>
   - 크기 $N$인 공유 원형 버퍼를 두고 생산자(Producer)는 데이터를 넣고 소비자(Consumer)는 꺼낸다.
   - 반드시 해결해야 할 세 가지 조건: (1) 버퍼 포인터와 카운터 수정의 <dfn>상호 배제(`mutex`)</dfn>, (2) 버퍼가 가득 찼을 때 생산자 대기, (3) 버퍼가 비었을 때 소비자 대기.
   - <mark>세마포어 구현의 절대 규칙</mark>: `empty`(빈 칸 수, 초기값 $N$), `full`(찬 칸 수, 초기값 $0$), `mutex`(초기값 $1$)를 둔다. 이때 반드시 **`sem_wait(&empty)`(생산자)와 `sem_wait(&full)`(소비자)을 `lock(&mutex)`보다 먼저 호출**해야 한다. 만약 생산자가 `mutex`를 먼저 잠근 채 버퍼가 꽉 차 `sem_wait(&empty)`에서 잠들어 버리면, 소비자가 버퍼를 비워 주려 해도 `mutex`를 얻을 수 없어 즉시 영구 데드락에 빠진다.
   - <mark>조건 변수(CV) 구현의 절대 규칙</mark>: 조건 변수를 1개만 공유하면 소비자가 다른 소비자를 깨워 버려 모두가 잠드는 버그가 생길 수 있다. 반드시 **생산자가 기다리는 `not_full`과 소비자가 기다리는 `not_empty` 두 개의 조건 변수**를 분리하고, 각 대기를 `while` 루프로 감싼다.

2. <mark>Readers-Writers (독자-저자 문제)</mark>
   - 데이터베이스나 설정 캐시처럼 읽기는 많고 쓰기는 드문 공유 구조에서, 여러 Reader의 동시 읽기는 허용하되 Writer가 쓸 때는 다른 모든 Reader와 Writer를 배제해야 한다.
   - 단순한 <dfn>Reader-Preference</dfn> 구현은 첫 번째 Reader가 들어올 때 `rw_mutex`를 잠그고 마지막 Reader(`read_count == 0`)가 나갈 때 푼다. 하지만 Reader가 끊임없이 이어 들어오면 `read_count`가 0이 되지 않아 <dfn>Writer가 영원히 굶는 Writer Starvation</dfn>이 발생한다.
   - 이를 막기 위해 대기 중인 Writer가 있으면 새로 도착하는 Reader를 뒤로 줄 세우는 회전식 개찰구(<mark>Turnstile 세마포어</mark> 또는 도착 순서 공정 큐)를 추가해 공정성을 확보한다.

3. <dfn>Dining Philosophers (식사하는 철학자 문제)</dfn>
   - 원탁에 둘러앉은 $N$명의 철학자 사이에 포크가 1개씩 놓여 있으며, 식사하려면 왼쪽과 오른쪽 포크 2개를 모두 집어야 한다.
   - 모든 철학자가 동시에 왼쪽 포크를 집어 든 뒤 오른쪽 포크가 비기를 기다리면, 5명 전원이 포크 1개씩 쥔 채 영원히 굶어 죽는 <dfn>원형 대기(Circular Wait) 데드락</dfn>이 발생한다.
   - 네 가지 대표 해법:
     - <dfn>(a) Lock Ordering (자원 순서 강제)</dfn>: 포크에 `0 ~ N-1` 번호를 매기고 항상 <dfn>번호가 작은 포크를 먼저</dfn> 집도록 강제(마지막 철학자만 오른쪽 포크인 `0`번부터 집게 됨).
     - <dfn>(b) 비대칭(Asymmetric)</dfn>: 홀수 번호 철학자는 왼쪽 먼저, 짝수 번호는 오른쪽 먼저 집기.
     - <dfn>(c) 입장 인원 제한</dfn>: 세마포어(초기값 $N-1$)로 원탁에 동시에 앉을 수 있는 철학자를 최대 $N-1$명으로 제한(비둘기집 원리로 최소 1명은 반드시 양쪽 포크를 얻어 식사 후 반납).
     - <dfn>(d) `trylock` 백오프</dfn>: 두 번째 포크 획득에 실패하면 첫 번째 포크까지 내려놓고 랜덤 시간 후 재시도(단, 동시 재시도 시 Livelock 주의).

</div>

<p class="source">근거: os-07, 100-118쪽. os-08, 1-33쪽</p>

### 비데드락 병행성 버그와 4가지 진행 장애 구분

실제 대형 오픈소스(MySQL, Apache, Firefox 등)의 병행성 버그를 분석한 Lu 등의 연구에 따르면, 전체 버그의 약 3분의 2는 데드락이 아닌 <dfn>비데드락 버그</dfn>였다.

- <dfn>Atomicity Violation (원자성 위반)</dfn>: 개발자가 한 덩어리로 실행되리라 무심코 가정한 두 연산 사이에 다른 스레드가 끼어들어 불변식이 깨진다. 예: 스레드 1이 `if (thd->proc_info != NULL)`을 통과한 직후 스레드 2가 `thd->proc_info = NULL`로 바꿔 버려, 바로 다음 줄 `fputs(thd->proc_info, ...)`에서 `NULL` 역참조 크래시가 터진다. <dfn>해법</dfn>: 검사와 사용 전체를 <dfn>동일한 뮤텍스</dfn>로 묶는다.
- <dfn>Order Violation (순서 위반)</dfn>: 코드 A가 코드 B보다 반드시 먼저 실행되어야 하는데 동기화 없이 두 스레드를 띄워 B가 먼저 실행되어 버린다. 예: 메인 스레드가 `mThread = init_thread()`를 끝내기 전에 워커 스레드가 먼저 `mThread->state`를 참조해 크래시한다. <dfn>해법</dfn>: <dfn>조건 변수나 초기값 0인 세마포어</dfn>로 "초기화 완료 후 참조" 순서를 명시적으로 강제한다.

스레드가 정상적으로 진행되지 못하는 네 가지 장애 현상을 명확히 구분하자.

| 장애 현상 | CPU 사용 여부 | 전체 시스템 진전 | 핵심 원인과 해법 |
|---|---|---|---|
| <dfn>Deadlock (교착 상태)</dfn> | 0% (영구 블록) | 관련 스레드 전원 정지 | 순환 대기로 서로가 쥔 자원을 영원히 기다림 $\to$ 예방/회피/탐지 복구 |
| <dfn>Livelock (라이브락)</dfn> | <dfn>높음 (계속 실행)</dfn> | <dfn>전혀 진전 없음</dfn> | 좁은 복도에서 두 사람이 서로 비켜 주려다 같은 방향으로 계속 부딪히듯, `trylock` 실패 후 동시에 양보·재시도 무한 반복 $\to$ 랜덤 백오프 |
| <dfn>Starvation (기아)</dfn> | 일부 스레드 0% | 다른 스레드는 진전 | 우선순위나 Reader-Preference 정책 때문에 특정 스레드만 무기한 배제 $\to$ Aging, Priority Boost, Turnstile |
| <dfn>Priority Inversion (우선순위 역전)</dfn> | 중간 우선순위가 점유 | 최고 우선순위가 지연 | 저우선순위(`T_L`)가 쥔 락을 고우선순위(`T_H`)가 기다리는 동안, 중우선순위(`T_M`)가 `T_L`을 선점해 결과적으로 `T_H`가 `T_M`에 밀림 $\to$ <dfn>Priority Inheritance</dfn> / <dfn>Priority Ceiling</dfn> |

Priority Inversion은 1997년 화성 탐사선 <dfn>Mars Pathfinder</dfn>의 반복 시스템 리셋 장애의 실제 원인이었으며, 락을 쥔 `T_L`에게 그 락을 기다리는 최고 우선순위(`T_H`)를 임시로 물려주는 <dfn>Priority Inheritance(우선순위 상속)</dfn>를 켜서 원격으로 해결했다.

<p class="source">근거: os-08, 34-43쪽 및 73-81쪽</p>

### Deadlock의 4대 필요조건, RAG, 그리고 4가지 대응 전략

교착 상태(Deadlock)가 발생하려면 아래 <dfn>네 가지 조건이 모두 동시에(AND)</dfn> 성립해야 한다. 뒤집어 말하면, 네 조건 중 <dfn>단 하나만 깨뜨려도</dfn> 데드락은 수학적으로 절대 발생할 수 없다.

<figure class="viz" data-viz="steps">
<p class="viz-title">그림. 교착 상태가 만들어지는 과정</p>
<div class="viz-stage">
<ol class="viz-steps">
<li>
<h4>각자 하나를 잡는다</h4>
<ol class="viz-flow"><li><b>R1</b><span>T1에 할당</span></li><li><b>R2</b><span>T2에 할당</span></li></ol>
<p>T1은 R1을, T2는 R2를 가지고 있다.</p>
</li>
<li>
<h4>상대 것을 요청한다</h4>
<ol class="viz-flow"><li><b>T1</b><span>R2 요청, 대기</span></li><li><b>T2</b><span>R1 요청, 대기</span></li></ol>
<p>T1은 T2가 가진 R2를, T2는 T1이 가진 R1을 요청한다.</p>
</li>
<li>
<h4>순환 대기</h4>
<ol class="viz-flow"><li><b>T1</b><span>→ R2</span></li><li><b>R2</b><span>→ T2</span></li><li><b>T2</b><span>→ R1</span></li><li><b>R1</b><span>→ T1</span></li></ol>
<p>자원 할당 그래프에 사이클이 생겼고, 아무도 진행하지 못한다.</p>
</li>
</ol>
</div>
<figcaption>교착의 4조건은 상호 배제, 점유와 대기, 비선점, 순환 대기다. 하나라도 깨면 예방된다.</figcaption>
</figure>

<div class="callout callout--key" data-label="절차">

1. <dfn>Mutual Exclusion (상호 배제)</dfn>: 자원을 한 번에 하나의 스레드만 배타적으로 사용한다.
2. <dfn>Hold and Wait (점유 대기)</dfn>: 최소 하나의 자원을 쥔 상태에서 다른 스레드가 쥔 자원을 추가로 기다린다.
3. <dfn>No Preemption (비선점)</dfn>: 이미 점유된 자원을 강제로 빼앗을 수 없고 보유자가 자발적으로 반납해야만 풀린다.
4. <dfn>Circular Wait (순환 대기)</dfn>: 스레드들이 원형 고리($T_0 \to T_1 \to \dots \to T_{k-1} \to T_0$)를 이루며 다음 스레드가 쥔 자원을 기다린다.

</div>

**자원 할당 그래프(Resource Allocation Graph, RAG)** 판정 규칙:

- `스레드 -> 자원` 간선은 <dfn>요청(Request)</dfn>, `자원 -> 스레드` 간선은 <dfn>할당(Assignment)</dfn>을 뜻한다.
- 그래프에 <dfn>사이클이 없으면</dfn> 절대 데드락이 아니다.
- <dfn>자원 유형당 인스턴스가 1개뿐</dfn>이면: <dfn>사이클 존재 $\iff$ 데드락 (필요충분조건)</dfn>.
- <dfn>자원 유형당 인스턴스가 여러 개(다중 인스턴스)</dfn>이면: 사이클은 데드락의 <dfn>필요조건일 뿐 충분조건이 아니다</dfn>! 사이클에 속하지 않은 다른 스레드가 같은 유형의 여분 인스턴스를 반납하면 대기가 풀릴 수 있기 때문이다.

<dfn>Deadlock 4대 대응 전략</dfn>

| 전략 | 핵심 아이디어 | 대표 기법 | 장단점 및 실무 활용 |
|---|---|---|---|
| <dfn>1. Prevention (예방)</dfn> | 4가지 필요조건 중 하나를 설계 단계에서 원천 차단 | <dfn>Lock Ordering</dfn> (Circular Wait 차단), 전체 자원 일괄 요청 (Hold-and-Wait 차단), `trylock` (No Preemption 완화) | <dfn>Lock Ordering이 실무 최다 활용</dfn>. 락 주소·ID 오름차순 획득 규칙만으로 간단·확실하게 예방 |
| <dfn>2. Avoidance (회피)</dfn> | 사전 최대 요구량(`Max`)을 바탕으로, 요청 승인 후 <dfn>Safe State</dfn>(모든 스레드가 완료 가능한 안전 순서열 존재)를 유지할 때만 할당 | <dfn>Banker's Algorithm (은행원 알고리즘)</dfn> | 데드락 원천 회피 가능하나 `Max` 사전 인지 불가·$O(mn^2)$ 비용으로 범용 OS에서는 이론적 기준선으로 활용 |
| <dfn>3. Detection & Recovery (탐지·복구)</dfn> | 발생을 막지 않고 주기적으로 탐지한 뒤 강제 복구 | 단일: Wait-for Graph 사이클 / 다중: `Request <= Work` 시뮬레이션 $\to$ Victim 종료·롤백 | <dfn>상용 DBMS 트랜잭션</dfn>의 핵심 전략(롤백이 자연스럽게 지원되므로) |
| <dfn>4. Ignore (무시 / 타조 알고리즘)</dfn> | 발생 빈도가 극히 낮으므로 OS 차원의 비용을 들이지 않고 무시 | 발생 시 사용자가 재시작 | <dfn>Linux, Windows 등 범용 OS</dfn>의 일반 프로세스 기본 태도 |

여기서 <dfn>Safe State</dfn>와 <dfn>Unsafe State</dfn>의 포함 관계를 절대 혼동하지 말자:

- 모든 Safe State는 데드락이 절대 일어나지 않는다.
- <dfn>Unsafe State $\neq$ Deadlock!</dfn> Unsafe State는 "앞으로 스레드들이 최악의 타이밍에 최대치를 요구하면 데드락으로 빠질 <dfn>위험이 열린 상태</dfn>"일 뿐, 실제로 스레드들이 적게 쓰고 반납하면 데드락 없이 무사히 끝날 수도 있다.

<p class="source">근거: os-08, 44-72쪽</p>

<aside class="supplement">

**보충 설명.** Banker's Algorithm이 Linux 커널이나 일반 DBMS에서 거의 쓰이지 않는 이유는, 실행 전에 각 프로세스의 최대 자원 요구량(`Max`)을 미리 알기 어렵고, 실행 중 프로세스 수와 자원 수가 동적으로 변하며, 매 요청마다 $O(m \cdot n^2)$ 안전성 검사를 돌리는 오버헤드가 크기 때문이다.

그럼에도 안전 상태와 자원 여유 판정의 이론적 기준선으로 중요하게 배운다.

</aside>

## 풀이 예제

### 예제 1: Banker's Algorithm 안전성 검사 및 추가 요청 승인 판정

<div class="callout callout--ex" data-label="풀이">

자원 3종: A(총 10), B(총 5), C(총 7). 4개 스레드 T0~T3의 현재 할당 합계는 A=7, B=3, C=5이므로 현재 가용 자원 `Available = (10-7, 5-3, 7-5) = (3, 2, 2)`다.

| 스레드 | Allocation (A,B,C) | Max (A,B,C) | Need = Max - Alloc |
|---|---|---|---|
| T0 | `(1, 0, 1)` | `(4, 2, 3)` | `(3, 2, 2)` |
| T1 | `(2, 1, 1)` | `(3, 2, 2)` | `(1, 1, 1)` |
| T2 | `(3, 0, 2)` | `(6, 1, 4)` | `(3, 1, 2)` |
| T3 | `(1, 2, 1)` | `(2, 3, 2)` | `(1, 1, 1)` |

<mark>1) 현재 상태의 Safe 여부 검사</mark> (`Work = (3, 2, 2)`):

- `T1`: `Need (1,1,1) <= (3,2,2)` (O) $\to$ 완료 후 반납: `Work = (3,2,2) + (2,1,1) = (5, 3, 3)`.
- `T3`: `Need (1,1,1) <= (5,3,3)` (O) $\to$ `Work = (5,3,3) + (1,2,1) = (6, 5, 4)`.
- `T0`: `Need (3,2,2) <= (6,5,4)` (O) $\to$ `Work = (6,5,4) + (1,0,1) = (7, 5, 5)`.
- `T2`: `Need (3,1,2) <= (7,5,5)` (O) $\to$ `Work = (7,5,5) + (3,0,2) = (10, 5, 7)` (총 자원과 일치!).
- 안전 순서열 `<T1, T3, T0, T2>` 존재 $\implies$ 현재 상태는 Safe.

2) `T2`가 `Request_2 = (2, 1, 1)`을 추가 요청할 때 승인 여부 (3단계 검증):

- 1단계 (`Request_2 <= Need_2`): `(2,1,1) <= (3,1,2)` $\to$ 참.
- 2단계 (`Request_2 <= Available`): `(2,1,1) <= (3,2,2)` $\to$ 참.
- 3단계 (가할당 후 안전성 검사):
  - `Available' = (3,2,2) - (2,1,1) = (1, 1, 1)`
  - `Alloc_2' = (5, 1, 3)`, `Need_2' = (1, 0, 1)`
  - `Work = (1, 1, 1)`에서 `T2`의 `Need_2' (1,0,1) <= (1,1,1)` 만족. `T2` 완료 시 `Work = (1,1,1) + (5,1,3) = (6, 2, 4)` $\to$ 이어 `T1 -> T3 -> T0` 순으로 전원 완료 가능.
  - 따라서 안전 순서열 `<T2, T1, T3, T0>`가 존재하므로 <mark>요청 즉시 승인 가능!</mark>

<mark>3) 경계 사례 확인</mark>:

- 만약 `T0`가 `(3, 2, 2)`를 요청하면 가할당 후 `Available' = (0,0,0)`이지만 `Need_0' = (0,0,0)`이라 `T0`가 즉시 완료해 `(4,2,3)`을 반납하므로 여전히 Safe다.
- 반면 `T2`가 `(2, 2, 2)`를 요청하면 `2 > 1`(B 자원)로 1단계 `Request_2 <= Need_2` 자체가 거짓(최대 선언 초과 오류)이므로 즉시 거부된다.

</div>

### 예제 2: Priority Inversion과 Priority Inheritance 타임라인 추적

<div class="callout callout--ex" data-label="풀이">

단일 코어에서 우선순위가 `T_H(높음) > T_M(중간) > T_L(낮음)`인 세 스레드가 실행된다.

| 시각 | Priority Inheritance 미적용 | Priority Inheritance 적용 |
|---|---|---|
| `t=0` | `T_L` 실행, 뮤텍스 `L` 획득 | `T_L` 실행, 뮤텍스 `L` 획득 |
| `t=1` | `T_H` 도착, `T_L` 선점 | `T_H` 도착, `T_L` 선점 |
| `t=2` | `T_H`가 `L` 요청 후 블록 $\to$ `T_L` 재개 | `T_H`가 `L` 요청 후 블록 $\to$ `T_L`이 `T_H`의 높은 우선순위 임시 상속. |
| `t=3` | `T_M` 도착(`L` 불필요). `T_M > T_L`이므로 `T_M`이 `T_L` 선점. `T_H`가 `T_M` 때문에 무기한 지연(역전!) | `T_M` 도착하지만 `T_L`의 유효 우선순위(`T_H`) > `T_M`이므로 선점 불가. `T_L`이 계속 실행 |
| `t=4` | 여전히 `T_M` 실행 중 (`T_H` 지연 지속) | `T_L`이 `L` 해제 후 원래 낮은 우선순위로 복귀 $\to$ `T_H` 즉시 깨어나 실행 완료 $\to$ 마지막에 `T_M` 실행 |

</div>

<p class="source">근거: os-08, 59-63쪽 및 74-78쪽. 수치와 스냅샷은 새로 구성</p>

<aside class="supplement">

보충 설명. 연습 포인트: 은행원 알고리즘 문제에서 요청 `Request_i`를 평가할 때는 (1) `Request_i <= Need_i`, (2) `Request_i <= Available`, (3) 가할당 후 `Safety` 검사의 3단계를 반드시 순서대로 점검한다.

또한 탐지(Detection) 알고리즘에서는 `Need`가 아니라 현재 대기 중인 요청 벡터 `Request`를 `Work`와 비교한다는 차이를 기억한다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **Bounded Buffer에서 `lock(mutex)`를 `sem_wait(empty)`보다 먼저 <mark>호출</mark>**: 버퍼가 꽉 찼을 때 생산자가 `mutex`를 쥔 채 `empty`에서 잠들어 소비자가 들어오지 못하는 전형적인 데드락이다. 세마포어 대기가 항상 바깥(먼저), 뮤텍스가 안쪽(나중)에 와야 한다.
- **RAG <mark>사이클 존재</mark> = 무조건 데드락으로 단정**: 자원 유형당 인스턴스가 **1개**일 때만 필요충분조건이다. 다중 인스턴스 RAG에서는 사이클이 있어도 여분 인스턴스가 반납되면 풀릴 수 있다.
- **Unsafe State를 이미 데드락에 <mark>걸린</mark> 상태로 오해**: Unsafe State는 데드락으로 갈 가능성이 열린 상태일 뿐 이미 정지한 상태가 아니다.
- **Lock Ordering에서 락 <mark>해제</mark>(unlock) 순서까지 강제해야 한다고 착각**: 순환 대기를 끊는 데 필수적인 것은 **락을 획득(acquire)하는 전역 순서의 일치**다. 해제 순서는 데드락 예방과 무관하다(다만 관례상 획득의 역순 해제가 깔끔하다).
- **Livelock과 Deadlock 혼동**: 둘 다 작업이 진전되지 않지만, Deadlock은 스레드들이 블록되어 CPU를 전혀 쓰지 않고(0%), Livelock은 스레드들이 계속 상태를 바꾸고 재시도하며 CPU를 태운다는 차이가 있다.

</div>

<aside class="supplement">

**보충 설명.** 계좌 이체 함수 `transfer(from, to, amount)`에서 `lock(from); lock(to);`처럼 인자 순서대로 잠그면 `transfer(A, B)`와 `transfer(B, A)`가 동시에 돌 때 데드락이 난다.

두 계좌 ID 중 작은 쪽(`min(from, to)`)을 먼저 잠그고 큰 쪽(`max(from, to)`)을 나중에 잠그면(단 `from == to` 예외 처리 필수) 원형 대기를 완전히 없앨 수 있다.

</aside>

## 핵심 요약

- Bounded Buffer는 `empty`/`full` 세마포어 대기를 `mutex` 획득보다 먼저 호출해야 데드락이 없으며, CV 구현은 `not_full`과 `not_empty` 두 개의 <mark>조건 변수</mark>를 사용한다.
- <mark>비데드락</mark> 버그에는 Atomicity Violation(검사와 사용을 같은 락으로 묶기)과 Order Violation(CV/세마포어로 실행 순서 강제)이 있다.
- Deadlock은 <mark>상호 배제</mark>, 점유 대기, 비선점, 순환 대기 4조건이 모두 필요하며, Lock Ordering(예방), Banker's Algorithm(회피: Safe State 유지), Detection/Recovery(DB), Ignore(범용 OS)로 대응한다.
- Priority Inversion은 저우선순위 락 보유자가 중우선순위에 <mark>선점되어</mark> 고우선순위가 지연되는 현상으로, Priority Inheritance나 Priority Ceiling으로 해결한다.
