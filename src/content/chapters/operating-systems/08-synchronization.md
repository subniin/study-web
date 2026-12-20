---
title: 동기화
subject: operating-systems
order: 8
summary: 경쟁 조건과 임계구역 3요구조건, Peterson 해법의 한계, 하드웨어 원자적 연산, Spinlock과 Mutex, Condition Variable과 Semaphore, Monitor를 이해한다.
coverage: source
sources:
  - { id: os-07, pages: "1-129" }
  - { id: os-23, pages: "1-16" }
  - { id: os-34 }
---

## 이 단원에서 배울 것

- 공유 상태와 인터리빙이 만드는 경쟁 조건을 기계어 수준에서 추적하고 임계구역 문제의 세 <mark>요구조건</mark>을 설명할 수 있다.
- Peterson의 소프트웨어 해법이 현대 멀티코어 CPU에서 실패하는 이유와 하드웨어 원자적 연산(TAS, CAS, FAA)의 <mark>역할</mark>을 이해한다.
- Spinlock과 Mutex의 대기 방식 차이, Condition Variable의 `while` 루프 규칙(Mesa semantics), Semaphore(P/V)와 Monitor의 <mark>역할</mark>을 구분할 수 있다.

## 핵심 개념

### 왜 동기화가 필요한가: 경쟁 조건, 임계구역 3요구조건, Peterson의 한계

멀티스레드 프로그램에서 여러 스레드가 힙이나 전역 변수 같은 <mark>공유 상태(Shared State)</mark>를 동시에 읽고 쓸 때, 타이머 인터럽트나 멀티코어 실행 시점에 따라 명령어 실행 순서(<mark>인터리빙, Interleaving</mark>)가 매번 달라진다.

이로 인해 프로그램의 최종 결과가 실행할 때마다 우연히 달라지는 치명적 버그가 <mark>경쟁 조건(Race Condition)</mark>이다.

왜 C 언어의 `count++` 한 줄조차 안전하지 않을까? CPU는 메모리 값을 직접 1 더하지 않고 보통 **(1) 메모리 읽기(`LOAD`) → (2) 레지스터 덧셈(`ADD`) → (3) 메모리 쓰기(`STORE`)**라는 3개 기계어 명령으로 쪼개 실행한다. 이 3단계 사이 어느 틈에든 다른 스레드가 끼어들면 한쪽의 갱신이 덮어씌워져 사라진다.

<div class="callout callout--key" data-label="절차">

공유 자원에 접근해 수정하는 코드 구간을 <mark>임계구역(Critical Section)</mark>이라 하며, 올바른 임계구역 동기화 해법은 반드시 다음 <dfn>세 가지 요구조건</dfn>을 모두 충족해야 한다.

1. <dfn>상호 배제(Mutual Exclusion)</dfn>: 임계구역 안에는 어느 순간에도 <dfn>최대 하나의 스레드만</dfn> 존재할 수 있다(안전성, Safety).
2. <dfn>진행(Progress)</dfn>: 임계구역이 비어 있고 들어가려는 스레드가 있다면, 임계구역 바깥에서 다른 일을 하는 스레드가 진입 결정을 방해할 수 없으며 유한 시간 안에 진입 대상이 결정되어야 한다(데드락 방지).
3. <dfn>한정 대기(Bounded Waiting)</dfn>: 어떤 스레드가 진입을 요청한 뒤 실제로 허용될 때까지 다른 스레드들이 임계구역에 들어갈 수 있는 횟수에 <dfn>유한한 상한</dfn>이 있어야 한다(기아 방지, 공정성).

</div>

고전적 순수 소프트웨어 해법인 <dfn>Peterson의 알고리즘</dfn>(`bool flag[2]; int turn;`)은 "내가 들어가고 싶다(`flag[i] = true`)"고 선언한 뒤 "상대에게 먼저 양보(`turn = j`)"하고 `while (flag[j] && turn == j);`로 기다린다.

이론적인 순차적 일관성(Sequential Consistency) 머신에서는 두 프로세스가 위 세 조건을 모두 만족한다.

<dfn>그런데 왜 현대 멀티코어 CPU에서 Peterson 알고리즘이 실패할까?</dfn>
현대 CPU는 속도를 높이기 위해 서로 의존성이 없는 명령어의 실행 순서를 뒤바꾸고(<dfn>비순차 실행, Out-of-Order Execution</dfn>), 메모리 쓰기를 즉시 캐시에 반영하지 않고 코어 전용 <dfn>스토어 버퍼(Store Buffer)</dfn>에 잠시 쌓아 둔다.

그 결과 코어 0에서 `flag[0] = true` 쓰기가 스토어 버퍼에 머문 채 `flag[1]` 읽기가 먼저 실행되고, 동시에 코어 1에서도 `flag[1] = true`가 버퍼에 머문 채 `flag[0]` 읽기가 먼저 실행되어 **두 스레드가 모두 상대방 플래그를 `false`로 보고 동시에 임계구역에 진입**해 버린다.

따라서 소프트웨어 플래그만으로는 부족하며 메모리 배리어(Memory Fence)와 하드웨어 원자 명령이 필수적이다.

<p class="source">근거: os-07, 10-64쪽. os-34, 공유 카운터 경쟁 조건 실습 코드</p>

### 하드웨어 원자적 연산과 Lock (Spinlock vs Mutex)

단순한 `if (lock == 0) lock = 1;` 검사가 실패하는 이유는 "확인(Test)"과 "설정(Set)"이 두 명령으로 나뉘어 있어 그 사이에 다른 스레드가 끼어들 수 있기 때문이다. 현대 CPU는 이 두 동작을 <dfn>하드웨어 버스/캐시 일관성 수준에서 절대 쪼개지지 않는 단일 명령</dfn>으로 묶어 제공하는 <dfn>원자적(Atomic) 연산</dfn>을 지원한다.

- <dfn>Test-and-Set (TAS)</dfn>: 메모리 주소의 기존 값을 읽어 반환함과 동시에 원자적으로 `1`을 기록한다. 반환값이 `0`이면 내가 최초로 잠근 것이고, `1`이면 이미 누군가 잠갔다는 뜻이다.
- <dfn>Compare-and-Swap (CAS)</dfn>: 메모리 값이 내가 기대한 `expected`와 같을 때만 원자적으로 `new_val`로 교체한다. 락 구현뿐 아니라 락-프리(Lock-free) 자료구조의 핵심 기초 연산이다.
- <dfn>Fetch-and-Add (FAA)</dfn>: 메모리 주소의 기존 값을 반환하고 원자적으로 `1` 증가시킨다. 은행 대기표처럼 각 스레드가 고유 번호표(`my_turn = FAA(&ticket)`)를 뽑고 `while (turn != my_turn);`로 기다리는 <dfn>Ticket Lock</dfn>을 만들면, TAS 스핀락에 부족했던 <dfn>한정 대기(FIFO 공정성)</dfn>까지 완벽히 보장할 수 있다.

원자 연산 위에 락을 올릴 때, 이미 다른 스레드가 락을 쥐고 있을 경우 <dfn>기다리는 방식</dfn>에 따라 두 가지 대표 락으로 나뉜다.

<figure class="viz" data-viz="steps">
<p class="viz-title">그림. 락이 없을 때 생기는 경쟁 상황 (counter = 0에서 시작)</p>
<div class="viz-stage">
<ol class="viz-steps">
<li>
<h4>T1이 읽는다</h4>
<ol class="viz-flow"><li><b>T1</b><span>counter 읽기 → 0</span></li><li><b>counter</b><span>0</span></li></ol>
<p>T1이 0을 읽었지만 아직 쓰지 않았다.</p>
</li>
<li>
<h4>T2도 읽는다</h4>
<ol class="viz-flow"><li><b>T1</b><span>0을 가지고 있음</span></li><li><b>T2</b><span>counter 읽기 → 0</span></li><li><b>counter</b><span>0</span></li></ol>
<p>문맥 교환으로 T2가 같은 0을 읽는다.</p>
</li>
<li>
<h4>둘 다 쓴다</h4>
<ol class="viz-flow"><li><b>T1</b><span>1 쓰기</span></li><li><b>T2</b><span>1 쓰기</span></li><li><b>counter</b><span>1 (기대값 2)</span></li></ol>
<p>두 번 증가했는데 결과는 1이다. 한 번의 갱신이 사라진다.</p>
</li>
<li>
<h4>락을 쓰면</h4>
<ol class="viz-flow"><li><b>T1</b><span>lock 후 갱신</span></li><li><b>T2</b><span>lock에서 대기</span></li><li><b>counter</b><span>2</span></li></ol>
<p>임계구역에는 한 번에 하나만 들어가므로 결과가 2로 맞는다.</p>
</li>
</ol>
</div>
<figcaption>임계구역의 3조건: 상호 배제, 진행, 한정 대기. 락은 Spinlock(바쁜 대기)과 Mutex(잠자며 대기)로 나뉜다.</figcaption>
</figure>

| 비교 항목 | Spinlock (바쁜 대기) | Mutex (수면 대기, Sleep-Wait) |
|---|---|---|
| 대기 방식 | `while (TAS(&lock) == 1);` 루프를 돌며 CPU 계속 소비 (<dfn>Busy Waiting</dfn>) | 락 획득 실패 시 커널이 스레드를 `Waiting` 상태로 재우고 <dfn>대기 큐</dfn>에 보관 |
| 해제 시 동작 | `lock = 0` 기록만으로 즉시 대기 스레드 진입 | 대기 큐의 스레드를 깨워 `Ready` 큐로 이동 |
| 오버헤드 특성 | 문맥 교환 비용 0, 대신 대기 시간 내내 CPU 100% 소모 | 잠들고 깨어나는 문맥 교환(2회) 비용 발생, 대신 대기 중 CPU 소모 0% |
| 적합한 환경 | <dfn>멀티코어 + 매우 짧은 임계구역</dfn>(수십 ns, 커널 내부) | <dfn>단일 코어</dfn> 또는 <dfn>임계구역이 긴 일반 응용 프로그램</dfn> |

실무 Linux의 `pthread_mutex`는 둘의 장점을 결합한 <dfn>Futex(Fast Userspace Mutex)</dfn>로 구현된다. 경합이 없을 때는 커널에 들어가지 않고 사용자 공간에서 원자적 CAS 1회만으로 나노초 단위에 잠금/해제를 끝내고, 실제로 경합이 발생했을 때만 `futex()` 시스템 콜로 커널 대기 큐에 잠든다.

<p class="source">근거: os-07, 65-76쪽</p>

### Condition Variable, Semaphore, Monitor: 상호 배제를 넘어 순서 제어로

Lock은 "공유 변수를 한 번에 하나만 고치게 막는 것(상호 배제)"에는 완벽하지만, **"생산자가 버퍼에 데이터를 넣을 때까지 소비자가 기다렸다가 깨어나는 것(조건 대기 / 순서 제어)"**에는 맞지 않는다. 락만 가지고 `while (ready == 0);`처럼 기다리면 CPU를 태우는 스핀 대기가 되어 버린다.

이를 해결하는 고수준 동기화 도구가 <dfn>조건 변수</dfn>, <dfn>세마포어</dfn>, <dfn>모니터</dfn>다.

#### 1. Condition Variable (조건 변수)

조건 변수는 <dfn>반드시 "뮤텍스 + 공유 상태 변수(조건 술어)"와 한 세트</dfn>로 사용한다.

```c
pthread_mutex_lock(&mtx);
while (!condition_ready) {          /* 반드시 if가 아니라 while */
    pthread_cond_wait(&cv, &mtx);   /* 원자적으로 unlock + sleep, 복귀 시 re-lock */
}
/* 조건이 참인 상태에서 작업 수행 */
pthread_mutex_unlock(&mtx);
```

이 패턴에 숨은 두 가지 필수 원리를 정확히 이해해야 한다.

1. **`pthread_cond_wait(&cv, &mtx)`가 뮤텍스를 인자로 받는 이유**: 소비자가 `condition_ready`가 거짓임을 확인하고 `unlock(&mtx)`를 한 뒤 `sleep()`을 호출하기 직전의 그 미세한 틈에, 생산자가 들어와 `condition_ready = 1; signal(&cv);`를 끝내 버리면 소비자는 이미 지나간 신호를 영영 놓치고 잠들어 버린다(<dfn>Lost Wakeup</dfn>). 이를 막기 위해 `cond_wait`는 <dfn>뮤텍스 해제와 조건 변수 대기 큐 진입을 커널 수준에서 원자적으로 묶어</dfn> 처리하며, 깨어난 뒤에는 뮤텍스를 다시 획득한 상태로 반환한다.
2. **왜 `if`가 아니라 반드시 `while` 루프를 써야 하는가 (Mesa Semantics)**:
   - 신호를 보내는 측이 깨어난 스레드에게 즉시 CPU와 락을 양도하는 이론적 모델(Hoare Semantics)과 달리, Linux·POSIX·Java 등 현대 OS는 모두 <dfn>Mesa Semantics</dfn>를 따른다.
   - Mesa Semantics에서 `signal()`은 "조건이 참이 되었을 <dfn>가능성이 있으니</dfn> 깨어나 Ready 큐로 가라"는 힌트일 뿐이다. 깨어난 스레드 A가 실제로 뮤텍스를 다시 잡기 전에 제3의 스레드 B가 먼저 끼어들어 자원을 다 써 버리고 조건을 다시 거짓으로 바꿔 놓을 수 있다(또한 OS 구현상 이유 없이 깨어나는 Spurious Wakeup도 존재). 따라서 깨어난 직후 <dfn>`while` 루프로 조건 술어를 반드시 재검사</dfn>해야 안전하다.

#### 2. Semaphore (세마포어)

다익스트라(Dijkstra)가 제안한 세마포어는 정수 카운터 `S`와 대기 큐를 묶어 두 원자적 연산만 제공하는 만능 동기화 객체다.

- <dfn>`wait(S)` (`P`, `sem_wait`)</dfn>: `S`를 1 감소시키고, 결과 `S < 0`이면(또는 비음수 정의에서는 `S == 0`일 때 대기) 호출 스레드를 대기 큐에서 재운다. (음수 절댓값은 현재 대기 중인 스레드 수와 같다.)
- <dfn>`signal(S)` (`V`, `sem_post`)</dfn>: `S`를 1 증가시키고, 기다리는 스레드가 있으면 하나를 깨운다.

세마포어의 용도는 <dfn>초기값</dfn>에 따라 세 가지로 변신한다.

- <dfn>초기값 `1` (Binary Semaphore)</dfn>: 락처럼 상호 배제에 사용.
- <dfn>초기값 `0` (순서 제어 / Signaling)</dfn>: 스레드 A가 `wait(0)`로 기다리고 스레드 B가 작업 완료 후 `post`로 깨움. (B가 먼저 `post`해도 값이 `+1`로 누적 기억되어 Lost Wakeup이 없다!)
- <dfn>초기값 `N` (Counting Semaphore)</dfn>: DB 커넥션 풀처럼 동시에 최대 `N`개까지만 진입을 허용하는 자원 개수 관리.

#### 3. Monitor (모니터)

락과 조건 변수를 개발자가 매번 손으로 짝지어 쓰다 보면 `unlock` 누락이나 잘못된 락 순서 같은 버그가 잦다.

<dfn>모니터(Monitor)</dfn>는 공유 데이터, 이를 조작하는 메서드, 내부 상호 배제 락, 조건 변수를 하나의 객체(ADT)로 캡슐화하여 **한 순간에 오직 하나의 스레드만 모니터 내부에서 활동하도록 언어·런타임 차원에서 강제**하는 고수준 추상화다(예: Java의 `synchronized` 메서드와 `wait()`/`notify()`).

| 도구 | 주된 용도 | 소유권(Ownership) | 과거 신호 기억 여부 |
|---|---|---|---|
| <dfn>Spinlock</dfn> | 아주 짧은 임계구역 보호 (멀티코어) | 잠근 스레드가 해제 | 해당 없음 |
| <dfn>Mutex</dfn> | 일반 임계구역 상호 배제 | <dfn>있음</dfn> (잠근 스레드만 해제, 우선순위 상속 가능) | 해당 없음 |
| <dfn>Condition Variable</dfn> | 특정 상태 조건이 참이 될 때까지 대기 | 뮤텍스와 결합해 사용 | <dfn>기억 안 함</dfn> (반드시 공유 상태 변수 병용) |
| <dfn>Semaphore</dfn> | 자원 개수 제한(`N`), 순서 제어(`0`), 상호 배제(`1`) | <dfn>없음</dfn> (A가 `wait`, B가 `post` 가능) | <dfn>정수 카운터로 누적 기억</dfn> |

<p class="source">근거: os-07, 77-99쪽. os-23, 동기화 과제 패턴</p>

<aside class="supplement">

**보충 설명.** Binary Semaphore와 Mutex는 비슷해 보이지만 <dfn>소유권(Ownership)</dfn>에서 결정적 차이가 있다. Mutex는 잠근 스레드만 해제해야 하며 우선순위 상속(Priority Inheritance)을 적용할 수 있다. 반면 Semaphore는 스레드 A가 `wait`하고 스레드 B가 `signal`하는 순서 신호 용도로도 자유롭게 쓰인다.

</aside>

## 풀이 예제

### 예제 1: `count++`와 `count--`의 기계어 인터리빙 손상 추적

<div class="callout callout--ex" data-label="풀이">

공유 변수 `count = 10`일 때, 스레드 T1이 `count++`를, 스레드 T2가 `count--`를 1회씩 실행한다. 순차적으로 실행하면 `10 + 1 - 1 = 10`이어야 하지만 다음 인터리빙에서는 값이 깨진다.

| 시점 | 실행 스레드 | 기계어 명령 | T1의 `R1` | T2의 `R2` | 메모리 `[count]` |
|---|---|---|---|---|---|
| 1 | T1 | `LOAD R1, [count]` | `10` | - | `10` |
| 2 | T1 | `ADD R1, 1` (직후 타이머 선점!) | `11` | - | `10` |
| 3 | T2 | `LOAD R2, [count]` | `11` | `10` | `10` |
| 4 | T2 | `SUB R2, 1` | `11` | `9` | `10` |
| 5 | T2 | `STORE [count], R2` | `11` | `9` | `9` |
| 6 | T1 (복귀) | `STORE [count], R1` | `11` | `9` | `11` (T2 갱신 손실!) |

최종 `count`가 `10`이 아니라 `11`이 된다(만약 T2의 `STORE`가 나중에 일어나면 `9`가 된다). 두 코드 구간을 <mark>동일한 뮤텍스</mark>로 감싸면 한 스레드의 `LOAD-MODIFY-STORE` 3단계가 통째로 끝날 때까지 다른 스레드가 진입하지 못해 항상 `10`이 보장된다.

</div>

### 예제 2: 세마포어 순서 동기화와 조건 변수 `if` vs `while` 버그 추적

<div class="callout callout--ex" data-label="풀이">

1. 부모 스레드가 자식 3개의 초기화를 모두 기다린 뒤 시작하기:
   - 세마포어 `ready`를 `0`으로 초기화한다.
   - 각 자식 스레드 3개는 초기화를 끝낸 뒤 `sem_post(&ready)`를 1번씩 호출한다.
   - 부모 스레드는 `sem_wait(&ready)`를 3번 호출한다.
   - <mark>왜 안전한가?</mark>: 자식이 부모의 `sem_wait`보다 먼저 `sem_post`를 끝내더라도 세마포어 카운터가 `0 -> 1 -> 2 -> 3`으로 누적 기억되므로 신호가 유실되지 않고 부모가 즉시 3번 통과한다.
2. 크기 1 버퍼, 생산자 1명, 소비자 2명에서 `if (count == 0)`을 썼을 때의 Mesa 버그:
   - 초기 `count = 0`. 소비자 C1이 `count == 0`을 보고 `pthread_cond_wait`에서 잠든다(뮤텍스 해제).
   - 생산자 P가 항목 1개를 넣고 `count = 1`로 바꾼 뒤 `pthread_cond_signal`로 C1을 깨우고 뮤텍스를 푼다. C1은 Ready 큐로 옮겨진다(아직 실행 전!).
   - C1이 CPU와 뮤텍스를 얻기 직전에 <mark>소비자 C2가 먼저 뮤텍스를 획득</mark>해 `count == 1`을 보고 항목을 꺼내 `count = 0`으로 만든 뒤 나간다.
   - 이제 뒤늦게 뮤텍스를 얻은 C1이 `cond_wait`에서 복귀한다.
     - `if (count == 0)`을 썼다면: 조건을 다시 묻지 않고 바로 다음 줄로 내려가 비어 있는 버퍼에서 쓰레기 데이터를 꺼내며 크래시한다.
     - `while (count == 0)`을 썼다면: 루프 조건으로 올라가 `count == 0`임을 다시 확인하고 안전하게 다시 잠든다.

</div>

<p class="source">근거: os-07, 15-17쪽, 79-91쪽. 예제는 새 수치와 시나리오로 재구성</p>

<aside class="supplement">

보충 설명. 연습 포인트: 조건 변수를 사용할 때는 항상 (1) 상태 변수 변경은 반드시 뮤텍스 안에서, (2) `wait`는 반드시 `while` 루프 안에서, (3) 상태가 바뀐 뒤 `signal`/`broadcast` 호출이라는 3원칙을 점검하면 대부분의 동기화 실수를 예방할 수 있다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **Condition Variable만으로 <mark>상태</mark> 변수 없이 신호를 기다림**: 조건 변수는 세마포어와 달리 과거의 `signal()` 횟수를 기억하지 않는다. 신호가 `wait()`보다 먼저 울리면 그대로 허공에 흩어져 영구 대기(**Lost Wakeup**)가 생기므로, 반드시 뮤텍스로 보호되는 공유 상태 변수(예: `done == 1`)와 `while (!done)`을 함께 써야 한다.
- **<mark>단일 코어에서 Spinlock 사용</mark>**: 단일 코어에서 스레드 A가 스핀락을 쥔 채 타임 슬라이스가 끝나 선점되었는데 스레드 B가 스핀락을 기다리며 `while` 루프를 돌면, A가 CPU를 받아 락을 풀 기회조차 얻지 못하고 B가 자기 타임 슬라이스 전체를 통째로 허비한다.
- **Peterson 알고리즘을 현대 CPU에서 그대로 쓸 수 있다고 <mark>착각</mark>**: 명령어 비순차 실행(OoO)과 스토어 버퍼 때문에 메모리 배리어 없이는 두 스레드가 동시에 임계구역에 들어갈 수 있다.
- **<mark>공유 변수를 서로 다른 뮤텍스로 보호함</mark>**: 함수 A에서는 `mtx1`을 잠그고 함수 B에서는 `mtx2`를 잠그며 같은 전역 변수 `balance`를 건드리면 상호 배제가 전혀 성립하지 않는다. 같은 공유 데이터는 반드시 **동일한 락 인스턴스**로 보호해야 한다.

</div>

<aside class="supplement">

**보충 설명.** `pthread_mutex_lock`으로 감싸는 임계구역은 불변식(invariant)을 지키는 데 필요한 최소 범위로 유지해야 한다. 디스크 I/O나 `sleep()` 같은 긴 작업을 락을 잡은 채 하면 다른 모든 스레드가 불필요하게 멈춘다.

</aside>

## 핵심 요약

- 공유 변수의 비원자적 인터리빙(`load-modify-store`)이 경쟁 조건을 만들며, 올바른 임계구역 해법은 상호 배제, 진행, 한정 대기 3<mark>조건</mark>을 모두 만족해야 한다.
- 현대 CPU의 <mark>명령어</mark> 재배치와 스토어 버퍼 때문에 Peterson 알고리즘만으로는 부족하며, TAS·CAS·FAA(Ticket Lock) 같은 하드웨어 원자 명령 위에 락을 구축한다.
- Spinlock은 멀티코어의 짧은 임계구역에, Mutex(sleep-wait / Futex)는 긴 대기나 <mark>일반</mark> 응용에 적합하다.
- Condition Variable은 <mark>뮤텍스</mark> + 공유 상태 변수 + `while` 루프(Mesa semantics)로 순서 대기를 구현하고, Semaphore는 소유권 없는 정수 카운터(P/V)로 상호 배제(`1`), 순서 제어(`0`), 자원 허용량(`N`)을 표현하며, Monitor는 이를 객체 단위로 캡슐화한다.
