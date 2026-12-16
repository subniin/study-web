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

- Bounded Buffer, Readers-Writers, Dining Philosophers 고전 문제의 동기화 설계와 기아/데드락 위험을 설명할 수 있다.
- 비데드락 병행성 버그(Atomicity Violation, Order Violation)와 Deadlock, Livelock, Starvation의 차이를 구분할 수 있다.
- Deadlock의 4가지 필요조건, RAG 판정 규칙, Prevention, Avoidance(Banker's Algorithm), Detection/Recovery 전략을 적용할 수 있다.
- Priority Inversion의 발생 메커니즘과 Priority Inheritance/Ceiling 해법을 추적할 수 있다.

## 핵심 개념

### 고전 동기화 패턴 3가지

1. **Bounded Buffer (유한 버퍼, Producer-Consumer)**: 크기 $N$인 버퍼에서 (1) 버퍼 구조 수정의 상호 배제(`mutex`), (2) 가득 찬 버퍼에서 생산자 대기(`empty` 세마포어 초기값 $N$ 또는 `not_full` CV), (3) 빈 버퍼에서 소비자 대기(`full` 세마포어 초기값 $0$ 또는 `not_empty` CV)를 동시에 만족해야 한다. 세마포어로 구현할 때는 반드시 `wait(empty)`/`wait(full)`을 **`lock(mutex)`보다 먼저** 호출해야 한다. 반대로 `mutex`를 먼저 잡은 채 `wait(empty)`에서 잠들면 소비자가 `mutex`를 얻지 못해 즉시 데드락이 발생한다. CV로 구현할 때는 생산자와 소비자가 깨울 대상을 분리하기 위해 **조건 변수 2개(`not_full`, `not_empty`)**를 쓰는 것이 정석이다.
2. **Readers-Writers**: 여러 Reader의 동시 읽기는 허용하되 Writer는 배타적 접근을 보장한다. 첫 Reader가 진입할 때 `rw_mutex`를 잠그고 마지막 Reader가 나갈 때 푸는 단순 **Reader-Preference** 방식은, Reader가 끊임없이 들어오면 Writer가 영원히 굶는 **Writer Starvation**이 생긴다. 공정성을 위해 도착 순서 큐나 Writer 대기 플래그(turnstile)를 추가한다.
3. **Dining Philosophers**: 5명의 철학자가 원탁에서 양쪽 포크 2개를 모두 집어야 식사한다. 모두가 왼쪽 포크를 먼저 집으면 오른쪽 포크를 영원히 기다리는 **원형 대기 데드락**이 발생한다. 해법으로는 (a) 포크에 전역 번호를 매겨 항상 낮은 번호부터 집기(**Lock Ordering**), (b) 한 명만 반대 순서로 집기(**Asymmetric**), (c) 동시에 테이블에 앉는 인원을 $N-1$명으로 제한하기, (d) `trylock` 실패 시 쥔 포크를 내려놓기 등이 있다.

<p class="source">근거: os-07, 100-118쪽. os-08, 1-33쪽</p>

### 비데드락 버그와 Deadlock, Livelock, Starvation

실제 시스템의 병행성 버그 상당수는 데드락이 아니다(Lu et al. 분류).

- **Atomicity Violation (원자성 위반)**: 프로그래머가 한 덩어리로 실행되리라 가정한 두 연산 사이에 다른 스레드가 끼어든다. 예: `if (p != NULL)` 검사 직후 다른 스레드가 `p = NULL`로 바꿔 바로 다음 줄 `p->val`에서 크래시가 발생한다. 해법은 검사와 사용을 같은 락으로 묶는 것이다.
- **Order Violation (순서 위반)**: A가 B보다 먼저 실행되어야 한다는 암묵적 순서가 깨진다. 예: 스레드 초기화가 끝나기 전에 워커 스레드가 포인터를 참조한다. 해법은 조건 변수나 세마포어로 순서를 명시적으로 강제하는 것이다.

진행 장애 네 가지를 시간축으로 구분하면 다음과 같다.

- **Deadlock**: 순환 대기로 관련 스레드 모두가 영구 정지(CPU 사용 0%).
- **Livelock**: 스레드들이 상태는 계속 바꾸며 CPU를 쓰지만(예: 서로 `trylock` 실패 후 동시에 양보하고 재시도 반복) 실제 일은 전혀 진전되지 않는다.
- **Starvation**: 시스템 전체는 진전되지만 특정 스레드만 우선순위나 정책 때문에 무기한 배제된다.
- **Priority Inversion**: 높은 우선순위 스레드가 낮은 우선순위 스레드가 쥔 락을 기다리는 동안, 중간 우선순위 스레드가 낮은 우선순위 스레드를 선점해 결과적으로 높은 우선순위 작업이 중간 우선순위 작업에 밀려 무기한 지연되는 현상이다. Mars Pathfinder 리셋 장애의 원인이었으며, 락 보유 스레드에게 대기 중인 최고 우선순위를 임시 상속하는 **Priority Inheritance**나 락별 상한을 두는 **Priority Ceiling**으로 해결한다.

<p class="source">근거: os-08, 34-43쪽 및 73-81쪽</p>

### Deadlock의 4조건, RAG, 그리고 4가지 대응 전략

Deadlock이 발생하려면 다음 **4가지 필요조건이 모두 동시에** 성립해야 한다.

![Deadlock 자원 할당 그래프(RAG) 순환 대기와 4대 발생 조건 및 대응 전략](../../../assets/chapters/operating-systems/09-concurrency-patterns-bugs.svg)

1. **Mutual Exclusion (상호 배제)**: 자원을 동시에 공유할 수 없다.
2. **Hold and Wait (점유 대기)**: 자원을 하나 이상 쥔 채 다른 자원을 기다린다.
3. **No Preemption (비선점)**: 점유한 자원을 강제로 빼앗을 수 없다.
4. **Circular Wait (순환 대기)**: $T_0 \to T_1 \to \dots \to T_{k-1} \to T_0$의 자원 대기 고리가 형성된다.

**자원 할당 그래프(RAG)**에서 자원 유형마다 인스턴스가 **1개뿐**이면 사이클 존재가 데드락의 필요충분조건이다. 그러나 **다중 인스턴스** 자원에서는 사이클이 데드락의 필요조건일 뿐 충분조건이 아니다(사이클 밖의 스레드가 자원을 반납하면 풀릴 수 있음).

데드락 대응 전략은 개입 시점에 따라 네 가지로 나뉜다.

- **Prevention (예방)**: 4조건 중 하나를 설계 단계에서 원천 차단한다. 실무에서 가장 널리 쓰이는 방식은 전역 락 번호 순서를 강제해 **Circular Wait를 깨는 Lock Ordering**이다.
- **Avoidance (회피)**: 각 스레드의 최대 자원 요구량(`Max`)을 미리 안다고 가정하고, 요청을 승인했을 때 시스템이 **Safe State**(모든 스레드가 끝까지 완료할 수 있는 안전 순서열이 존재하는 상태)를 유지할 때만 할당한다. 대표 기법이 **Banker's Algorithm**이다. 주의할 점은 **Unsafe State $\ne$ Deadlock**이라는 것이다(Unsafe는 앞으로 데드락이 일어날 가능성이 열린 상태일 뿐 이미 걸린 상태가 아니다).
- **Detection & Recovery (탐지 및 복구)**: 발생을 막지 않고 주기적으로 탐지 알고리즘(단일 인스턴스는 Wait-for Graph 사이클, 다중 인스턴스는 `Request <= Work` 시뮬레이션)으로 검출한 뒤 프로세스 종료나 트랜잭션 롤백(DB의 Victim Selection)으로 복구한다.
- **Ignore (타조 알고리즘)**: 데드락 발생 빈도가 매우 낮을 때 OS 차원의 비용을 들이지 않고 무시한다(Linux, Windows 일반 프로세스).

<p class="source">근거: os-08, 44-72쪽</p>

<aside class="supplement">

**보충 설명.** Banker's Algorithm이 Linux 커널이나 일반 DBMS에서 거의 쓰이지 않는 이유는, 실행 전에 각 프로세스의 최대 자원 요구량(`Max`)을 미리 알기 어렵고, 실행 중 프로세스 수와 자원 수가 동적으로 변하며, 매 요청마다 $O(m \cdot n^2)$ 안전성 검사를 돌리는 오버헤드가 크기 때문이다. 그럼에도 안전 상태와 자원 여유 판정의 이론적 기준선으로 중요하게 배운다.

</aside>

## 풀이 예제

### 예제 1: Banker's Algorithm 안전성 판정과 요청 승인 검증

자원 유형 3종 A(총 10), B(총 5), C(총 7)와 4개 스레드 T0~T3의 현재 스냅샷이 다음과 같다. 할당 합계는 A=7, B=3, C=5이므로 현재 가용 자원 `Available = (3, 2, 2)`다.

| 스레드 | Allocation (A,B,C) | Max (A,B,C) | Need = Max - Alloc |
|---|---|---|---|
| T0 | `(1, 0, 1)` | `(4, 2, 3)` | `(3, 2, 2)` |
| T1 | `(2, 1, 1)` | `(3, 2, 2)` | `(1, 1, 1)` |
| T2 | `(3, 0, 2)` | `(6, 1, 4)` | `(3, 1, 2)` |
| T3 | `(1, 2, 1)` | `(2, 3, 2)` | `(1, 1, 1)` |

1. **현재 Safe State 판정**: `Work = Available = (3, 2, 2)`로 시작한다.
   - `T1`: `Need (1,1,1) <= Work (3,2,2)` 만족 -> T1 완료 가정, `Work = (3,2,2) + (2,1,1) = (5, 3, 3)`.
   - `T3`: `Need (1,1,1) <= (5,3,3)` 만족 -> `Work = (5,3,3) + (1,2,1) = (6, 5, 4)`.
   - `T0`: `Need (3,2,2) <= (6,5,4)` 만족 -> `Work = (6,5,4) + (1,0,1) = (7, 5, 5)`.
   - `T2`: `Need (3,1,2) <= (7,5,5)` 만족 -> `Work = (7,5,5) + (3,0,2) = (10, 5, 7)`.
   - 안전 순서열 `<T1, T3, T0, T2>`가 존재하므로 현재 상태는 **Safe**하다.
2. **T2가 `Request_2 = (2, 1, 1)`을 추가 요청한 경우**:
   - 조건 1 (`Request_2 <= Need_2`): `(2,1,1) <= (3,1,2)` 참.
   - 조건 2 (`Request_2 <= Available`): `(2,1,1) <= (3,2,2)` 참.
   - 가할당 후 상태: `Available' = (1, 1, 1)`, `Alloc_2' = (5, 1, 3)`, `Need_2' = (1, 0, 1)`.
   - 안전성 검사: `Work = (1, 1, 1)` -> `T2`의 `Need_2' (1,0,1) <= (1,1,1)` 만족! `Work`가 `(6, 2, 4)`가 된 뒤 `T1 -> T3 -> T0` 순으로 모두 완료 가능하다. 따라서 이 요청은 **즉시 승인 가능**하다.
3. 만약 T0가 `Request_0 = (3, 2, 2)`를 요청하면 가할당 후 `Available' = (0, 0, 0)`이 되며, T0는 `Need_0' = (0, 0, 0)`이므로 T0가 바로 종료되어 `(4, 2, 3)`을 반납할 수 있어 여전히 Safe하다. 반면 T2가 `(3, 1, 2)`가 아니라 `(2, 2, 2)`를 요청하면 `Request_2 <= Need_2` 자체가 거짓(최대 선언 초과 오류)이므로 거부된다.

### 예제 2: Priority Inversion과 Priority Inheritance 추적

우선순위가 `T_H(높음) > T_M(중간) > T_L(낮음)`인 세 스레드가 단일 코어에서 실행된다.

1. **Priority Inheritance 미적용 시**:
   - `t=0`: `T_L`이 실행되어 뮤텍스 `L`을 획득.
   - `t=1`: `T_H` 도착해 `T_L`을 선점. `t=2`에 `T_H`가 뮤텍스 `L`을 요청하지만 `T_L`이 쥐고 있어 `T_H` 블록 -> `T_L` 재개.
   - `t=3`: `T_M` 도착(`L`이 필요 없는 긴 CPU 작업). `T_M > T_L`이므로 `T_M`이 `T_L`을 선점해 계속 실행한다. 결과적으로 가장 높은 우선순위 `T_H`가 `T_M`이 끝날 때까지 무한정 기다리는 **Priority Inversion**이 발생한다.
2. **Priority Inheritance 적용 시**:
   - `t=2`에 `T_H`가 `L` 때문에 블록되는 순간, `L`의 소유자인 `T_L`의 유효 우선순위가 **`T_H` 수준으로 임시 상승**한다.
   - `t=3`에 `T_M`이 도착해도 `T_L`의 유효 우선순위가 `T_M`보다 높으므로 `T_M`이 `T_L`을 선점하지 못한다.
   - `T_L`이 빠르게 임계구역을 마치고 `L`을 해제하면, `T_L`은 원래 낮은 우선순위로 돌아가고 즉시 `T_H`가 깨어나 실행을 마친 뒤 마지막으로 `T_M`이 실행된다.

<p class="source">근거: os-08, 59-63쪽 및 74-78쪽. 수치와 스냅샷은 새로 구성</p>

<aside class="supplement">

**보충 설명.** 연습 포인트: 은행원 알고리즘 문제에서 요청 `Request_i`를 평가할 때는 (1) `Request_i <= Need_i`, (2) `Request_i <= Available`, (3) 가할당 후 `Safety` 검사의 3단계를 반드시 순서대로 점검한다. 또한 탐지(Detection) 알고리즘에서는 `Need`가 아니라 현재 대기 중인 요청 벡터 `Request`를 `Work`와 비교한다는 차이를 기억한다.

</aside>

## 자주 틀리는 부분

- **Bounded Buffer에서 `lock(mutex)`를 `sem_wait(empty)`보다 먼저 호출**: 버퍼가 가득 찼을 때 생산자가 `mutex`를 쥔 채 잠들어 소비자가 버퍼를 비우지 못하는 전형적인 데드락이다.
- **RAG에 사이클이 있으면 무조건 데드락이라고 단정**: 자원 유형당 인스턴스가 1개일 때만 그렇다. 다중 인스턴스 RAG에서는 사이클이 있어도 데드락이 아닐 수 있다.
- **Unsafe State를 Deadlock과 동일시**: Unsafe는 안전 순서열을 보장할 수 없는 상태일 뿐, 스레드들이 최대 요구량보다 적게 쓰고 반납하면 데드락 없이 끝날 수도 있다.
- **Lock Ordering 적용 시 해제 순서까지 강제해야 한다고 착각**: 데드락 예방(Circular Wait 차단)에 필수적인 것은 **락을 획득(acquire)하는 전역 순서의 일치**다.

<aside class="supplement">

**보충 설명.** 계좌 이체 함수 `transfer(from, to, amount)`에서 `lock(from); lock(to);`처럼 인자 순서대로 잠그면 `transfer(A, B)`와 `transfer(B, A)`가 동시에 돌 때 데드락이 난다. 두 계좌 ID 중 작은 쪽(`min(from, to)`)을 먼저 잠그고 큰 쪽(`max(from, to)`)을 나중에 잠그면(단 `from == to` 예외 처리 필수) 원형 대기를 완전히 없앨 수 있다.

</aside>

## 핵심 요약

- Bounded Buffer는 상호 배제와 빈/찬 상태 대기(2개 CV 또는 `empty`/`full` 세마포어)를 분리해야 하며, 세마포어 대기가 뮤텍스 획득보다 먼저 와야 한다.
- 비데드락 버그에는 Atomicity Violation(락으로 묶기)과 Order Violation(CV/세마포어로 순서 강제)이 있다.
- Deadlock은 상호 배제, 점유 대기, 비선점, 순환 대기 4조건이 모두 필요하며, Lock Ordering(예방), Banker's Algorithm(회피), Detection/Recovery, Ignore로 대응한다.
- Priority Inversion은 락 보유 저우선순위 스레드가 중우선순위 스레드에 밀려 고우선순위 스레드를 지연시키는 문제로, Priority Inheritance로 해결한다.

