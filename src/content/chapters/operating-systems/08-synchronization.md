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

- 공유 상태와 인터리빙이 만드는 경쟁 조건을 기계어 수준에서 추적하고 임계구역 문제의 세 요구조건을 설명할 수 있다.
- Peterson의 소프트웨어 해법이 현대 멀티코어 CPU에서 실패하는 이유와 하드웨어 원자적 연산(TAS, CAS, FAA)의 역할을 이해한다.
- Spinlock과 Mutex의 대기 방식 차이, Condition Variable의 `while` 루프 규칙(Mesa semantics), Semaphore(P/V)와 Monitor의 역할을 구분할 수 있다.

## 핵심 개념

### 공유 상태, 경쟁 조건, 임계구역의 3요구조건

여러 스레드가 같은 메모리(공유 상태)를 읽고 쓸 때 실행 순서(interleaving)에 따라 결과가 달라지는 현상이 **경쟁 조건(Race Condition)**이다. 예를 들어 공유 버퍼의 `count++`와 `count--`는 C에서 한 줄이지만 기계어에서는 `load -> modify -> store` 3단계로 나뉜다. 두 스레드가 동시에 `count = 5`를 읽으면 한쪽이 `6`, 다른 쪽이 `4`를 덮어써 최종 결과가 `5`가 아닌 `6`이나 `4`로 깨진다.

공유 상태를 변경하는 코드 구간을 **임계구역(Critical Section)**이라 하며, 올바른 임계구역 해법은 세 가지 조건을 모두 만족해야 한다.

1. **상호 배제(Mutual Exclusion)**: 임계구역에는 한 순간에 최대 하나의 실행 흐름만 들어갈 수 있다.
2. **진행(Progress)**: 임계구역이 비어 있고 들어가려는 스레드가 있으면, 임계구역 밖에 있는 스레드의 방해 없이 유한 시간 안에 진입 대상이 결정되어야 한다.
3. **한정 대기(Bounded Waiting)**: 어떤 스레드가 진입을 요청한 뒤 허용될 때까지 다른 스레드들이 임계구역에 들어갈 수 있는 횟수에 상한이 있어야 한다(기아 방지).

고전 소프트웨어 해법인 **Peterson의 알고리즘**(`flag[2]`, `turn`)은 순차적 일관성(Sequential Consistency) 모델에서 두 프로세스에 대해 위 3조건을 모두 만족한다. 그러나 현대 CPU는 성능 최적화를 위해 명령어 순서 재배치(Out-of-Order Execution)와 스토어 버퍼(Store Buffer)를 사용하므로, 메모리 배리어(Memory Fence) 없이는 `flag[0] = true`보다 `flag[1]` 읽기가 먼저 수행되어 두 스레드가 동시에 임계구역에 들어가는 문제가 발생한다.

<p class="source">근거: os-07, 10-64쪽. os-34, 공유 카운터 경쟁 조건 실습 코드</p>

### 하드웨어 원자적 연산과 Lock (Spinlock vs Mutex)

소프트웨어 플래그만으로는 "잠금 상태 확인(test)"과 "잠금 설정(set)" 사이에 문맥 교환이 끼어드는 보호 변수 경쟁을 막기 어렵다. 따라서 현대 동기화 도구는 하드웨어가 단일 불가분 연산으로 보장하는 **원자적(Atomic) 명령** 위에 구축된다.

![임계구역 3대 조건과 Spinlock, Mutex, Condition Variable, Semaphore 동기화 도구 비교](../../../assets/chapters/operating-systems/08-synchronization.svg)

- **Test-and-Set(TAS)**: 기존 값을 읽고 동시에 `1`을 기록하며 이전 값을 반환한다.
- **Compare-and-Swap(CAS)**: 메모리 값이 `expected`와 같을 때만 `new_val`로 바꾼다.
- **Fetch-and-Add(FAA)**: 기존 값을 반환하고 1 증가시킨다. 번호표를 뽑아 순서대로 진입하는 **Ticket Lock**을 만들면 한정 대기(공정성)까지 보장할 수 있다.

하드웨어 원자 연산으로 락을 구현할 때, 이미 잠겨 있을 때 대기하는 방식에 따라 두 가지로 나뉜다.

- **Spinlock**: 락이 풀릴 때까지 `while (TAS(&lock) == 1);` 루프를 돌며 CPU를 계속 소비한다(Busy Waiting). 문맥 교환 비용이 없으므로 멀티코어에서 임계구역이 아주 짧을 때(수십 나노초) 유리하지만, 단일 코어나 긴 임계구역에서는 CPU를 낭비한다.
- **Mutex (Sleep-Wait Lock)**: 락을 못 잡으면 OS 커널이 스레드를 `Waiting(Blocked)` 상태로 바꾸고 해당 뮤텍스의 **대기 큐(Waiting Queue)**에서 재운다. 락을 소유한 스레드가 `unlock`할 때 대기 큐의 스레드를 깨워 **Ready Queue**로 옮긴다. 실무 Linux에서는 경합이 없을 때 사용자 공간 원자 연산으로 빠르게 통과하고 경합 시에만 커널에 재우는 **Futex** 방식을 쓴다.

<p class="source">근거: os-07, 65-76쪽</p>

### Condition Variable, Semaphore, Monitor

Lock은 "한 번에 하나만 상태를 수정하게 보호(상호 배제)"할 뿐, "특정 조건이 만족될 때까지 기다렸다가 깨어나는 순서 제어(Ordering)"는 직접 해결하지 못한다.

#### Condition Variable (조건 변수)

조건 변수는 항상 **뮤텍스 + 공유 상태 변수(조건 술어)**와 함께 사용한다.

```c
pthread_mutex_lock(&mtx);
while (!condition_ready) {          /* 반드시 if가 아니라 while */
    pthread_cond_wait(&cv, &mtx);   /* 원자적으로 unlock + sleep, 복귀 시 re-lock */
}
/* 조건이 참인 상태에서 작업 수행 */
pthread_mutex_unlock(&mtx);
```

`pthread_cond_wait(&cv, &mtx)`는 호출 시점에 **뮤텍스를 풀고 잠드는 동작을 원자적으로** 수행한다(그렇지 않으면 `unlock` 직후 신호를 놓치는 Lost Wakeup이 발생한다). 깨어날 때는 뮤텍스를 다시 획득한 뒤 반환된다. 또한 대부분의 OS는 **Mesa Semantics**를 따르므로, `signal()`로 깨어나 Ready 큐로 옮겨진 뒤 다시 뮤텍스를 얻는 사이에 다른 스레드가 먼저 들어가 조건을 바꿔 버릴 수 있다(또는 가짜 깨어남, Spurious Wakeup). 따라서 조건 검사는 **반드시 `if`가 아니라 `while` 루프**로 작성해야 한다.

#### Semaphore (세마포어)

정수 카운터 `S`로 허용량을 표현하는 동기화 객체다. 두 원자적 연산만 제공한다.

- **`wait(S)` / `P` / `sem_wait`**: `S`를 1 감소시키고, `S < 0`이면(또는 0 이하일 때 감소 전) 대기 큐에서 잠든다.
- **`signal(S)` / `V` / `sem_post`**: `S`를 1 증가시키고, 기다리는 스레드가 있으면 하나를 깨운다.

초기값이 `1`이면 상호 배제용 **Binary Semaphore**, 초기값이 `0`이면 순서 제어용(부모가 자식 완료 대기), 초기값이 `N`이면 가용 자원 개수를 세는 **Counting Semaphore**로 활용한다.

#### Monitor (모니터)

공유 데이터, 이를 다루는 프로시저, 내부 상호 배제 락, 조건 변수를 하나의 추상 자료형(ADT)처럼 캡슐화한 고수준 동기화 구조다. 호출자가 매번 락 획득과 해제를 실수할 위험을 크게 줄여 준다.

<p class="source">근거: os-07, 77-99쪽. os-23, 동기화 과제 패턴</p>

<aside class="supplement">

**보충 설명.** Binary Semaphore와 Mutex는 비슷해 보이지만 **소유권(Ownership)**에서 결정적 차이가 있다. Mutex는 잠근 스레드만 해제해야 하며 우선순위 상속(Priority Inheritance)을 적용할 수 있다. 반면 Semaphore는 스레드 A가 `wait`하고 스레드 B가 `signal`하는 순서 신호 용도로도 자유롭게 쓰인다.

</aside>

## 풀이 예제

### 예제 1: `count++`와 `count--`의 인터리빙 손상 추적

초기 공유 변수 `count = 10`일 때, 스레드 T1은 `count++`를, 스레드 T2는 `count--`를 실행한다. 정상 결과는 `10`이어야 하지만 다음 순서로 인터리빙되면 값이 깨진다.

1. T1: `LOAD R1, [count]` -> `R1 = 10`
2. T1: `ADD R1, 1` -> `R1 = 11` (이 시점에서 타이머 인터럽트로 문맥 교환 발생)
3. T2: `LOAD R2, [count]` -> 메모리는 아직 `10`이므로 `R2 = 10`
4. T2: `SUB R2, 1` -> `R2 = 9`
5. T2: `STORE [count], R2` -> 메모리에 `9` 기록
6. T1 복귀: `STORE [count], R1` -> 메모리에 `11` 덮어쓰기

최종 `count`는 `10`이 아니라 `11`이 되며 T2의 감소 연산이 통째로 유실된다. 두 연산을 동일한 `pthread_mutex_t`로 감싸면 한 스레드의 `load-modify-store` 전체가 끝난 뒤에야 다른 스레드가 진입해 항상 `10`이 보장된다.

### 예제 2: 세마포어 초기값 설계와 조건 변수 `while` 필수성

1. **부모가 자식 스레드 3개의 초기화가 모두 끝난 뒤 작업을 시작해야 할 때**:
   - 세마포어 `ready`를 **`0`으로 초기화**한다.
   - 각 자식 스레드는 초기화를 마친 뒤 `sem_post(&ready)`를 1회 호출한다.
   - 부모 스레드는 `sem_wait(&ready)`를 **3번** 호출한다.
   - 세마포어는 누적 카운트를 기억하므로, 자식이 부모의 `wait`보다 먼저 `post`를 끝내더라도 신호가 유실되지 않고 `ready` 값이 증가해 부모가 즉시 통과한다.
2. **생산자 1명, 소비자 2명인 크기 1 버퍼에서 `if (count == 0)`을 썼을 때의 버그**:
   - 소비자 C1이 `count == 0`을 보고 `cond_wait`에서 잠든다.
   - 생산자가 항목 1개를 넣고 `count = 1`로 바꾼 뒤 `cond_signal`로 C1을 깨운다(C1은 Ready 큐로 이동).
   - C1이 뮤텍스를 다시 잡기 직전에 소비자 C2가 먼저 들어와 항목을 꺼내 `count = 0`으로 만든다.
   - 이제 뮤텍스를 얻은 C1이 `if` 문 바로 다음 줄로 진행해 빈 버퍼에서 데이터를 꺼내며 프로그램이 오작동한다. `while (count == 0)`을 쓰면 C1이 조건을 다시 확인하고 안전하게 다시 잠든다.

<p class="source">근거: os-07, 15-17쪽, 79-91쪽. 예제는 새 수치와 시나리오로 재구성</p>

<aside class="supplement">

**보충 설명.** 연습 포인트: 조건 변수를 사용할 때는 항상 **(1) 상태 변수 변경은 반드시 뮤텍스 안에서**, **(2) `wait`는 반드시 `while` 루프 안에서**, **(3) 상태가 바뀐 뒤 `signal`/`broadcast` 호출**이라는 3원칙을 점검하면 대부분의 동기화 실수를 예방할 수 있다.

</aside>

## 자주 틀리는 부분

- **Condition Variable에서 상태 변수 없이 `wait`/`signal`만 사용**: 조건 변수 자체는 과거의 `signal` 횟수를 기억하지 않는다. 신호가 `wait`보다 먼저 발생하면 사라져 영구 대기(Lost Wakeup)가 생기므로 반드시 공유 상태 변수(예: `done == 1`)와 뮤텍스를 함께 써야 한다.
- **Spinlock을 단일 코어에서 사용하는 실수**: 단일 코어에서 스레드 A가 락을 쥔 채 선점당했는데 스레드 B가 Spinlock으로 계속 돌면, A가 락을 풀 기회조차 얻지 못하고 B의 타임 슬라이스 전체를 통째로 낭비한다.
- **Peterson 알고리즘이 현대 하드웨어에서 바로 동작한다고 착각**: 이론적으로는 완벽하지만 현대 CPU의 명령어 재배치와 스토어 버퍼 때문에 메모리 배리어 없이는 상호 배제가 깨진다.
- **임계구역마다 서로 다른 뮤텍스를 거는 실수**: 같은 공유 변수를 보호하려면 접근하는 **모든 스레드가 동일한 뮤텍스 인스턴스**를 잠가야 한다.

<aside class="supplement">

**보충 설명.** `pthread_mutex_lock`으로 감싸는 임계구역은 불변식(invariant)을 지키는 데 필요한 최소 범위로 유지해야 한다. 디스크 I/O나 `sleep()` 같은 긴 작업을 락을 잡은 채 수행하면 다른 모든 스레드가 불필요하게 멈춘다.

</aside>

## 핵심 요약

- 공유 상태를 여러 스레드가 인터리빙하며 수정하면 경쟁 조건이 발생하며, 임계구역 해법은 상호 배제, 진행, 한정 대기 3조건을 만족해야 한다.
- 현대 CPU의 재배치 때문에 순수 SW 해법(Peterson)만으로는 부족하며 TAS, CAS, FAA 같은 하드웨어 원자 명령 위에 락을 구축한다.
- Spinlock은 짧은 임계구역의 멀티코어에, Mutex(sleep-wait)는 긴 대기나 일반 응용에 적합하다.
- Condition Variable은 뮤텍스 + 상태 변수 + `while` 루프(Mesa semantics)로 순서 대기를 구현하고, Semaphore는 정수 카운터(P/V)로 상호 배제와 자원/순서 제어를 표현한다.

