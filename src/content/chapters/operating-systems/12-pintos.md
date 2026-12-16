---
title: PintOS
subject: operating-systems
order: 12
summary: PintOS 커널 소스 구조와 struct thread 4KB 스택 배치, Busy Waiting을 제거하는 Alarm Clock(Sleep Queue) 설계, PintOS 동기화 프리미티브 실습을 이해한다.
coverage: mixed
sources:
  - { id: os-11, pages: "1-43" }
  - { id: os-28, pages: "1-8" }
  - { id: os-25, pages: "1-16" }
---

## 이 단원에서 배울 것

- PintOS 커널의 디렉터리 구조(`threads/`, `devices/`, `tests/`)와 `make` 기반 수정-빌드-테스트 루프를 파악할 수 있다.
- `struct thread`가 4KB 단일 페이지 바닥에 놓이고 커널 스택이 위에서 아래로 자라는 메모리 배치와 `thread_create()` 4단계를 설명할 수 있다.
- `timer_sleep()`의 Busy Waiting 문제를 Sleep Queue와 `wakeup_tick`, `intr_disable()`, `thread_block()`, `timer_interrupt()`로 해결하는 설계를 작성할 수 있다.
- PintOS의 세마포어(`sema_down`/`up`)와 락(`lock_acquire`/`release`)을 활용해 경쟁 조건과 락 순서 데드락을 해결하는 원리를 이해한다.

## 핵심 개념

### PintOS 소스 구조와 빌드-실행 루프

PintOS는 x86/x86-64 교육용 운영체제 커널로, 실제 커널의 스레드 스케줄링과 동기화 코드를 직접 수정하고 QEMU/Bochs 에뮬레이터 위에서 테스트해 볼 수 있다. 핵심 디렉터리는 다음과 같다.

- `threads/`: 커널 스레드 관리(`thread.c`, `thread.h`), 동기화 프리미티브(`synch.c`, `synch.h`), 인터럽트 처리(`interrupt.c`).
- `devices/`: 타이머(`timer.c`), 콘솔, 디스크 등 하드웨어 장치 드라이버.
- `userprog/`, `vm/`, `filesys/`: 사용자 프로그램, 가상 메모리, 파일 시스템 모듈.
- `tests/threads/`: `alarm-single`, `alarm-multiple` 등 자동 채점 테스트 코드.

개발 루프는 `src/threads/`에서 코드를 수정한 뒤 `make`로 `build/kernel.bin`을 생성하고, `build/` 안에서 `pintos -- -q run alarm-single` 명령으로 특정 테스트만 빠르게 실행해 로그를 검증하는 순환이다. 전체 테스트 검증은 `make check`로 수행한다.

<p class="source">근거: os-11, 20-24쪽 및 34-37쪽</p>

### `struct thread` 메모리 배치와 스레드 생성

PintOS에서 커널 스레드는 **정확히 4KB(1페이지) 크기의 연속 메모리**로 표현된다.

- **페이지 맨 아래(낮은 주소)**: `struct thread` 구조체(TID, `enum thread_status`, 우선순위, `struct list_elem elem`, `magic` 카나리 값 등)가 놓인다.
- **페이지 맨 위(높은 주소)**: 해당 스레드의 **커널 스택(Kernel Stack)**이 시작되어 아래(낮은 주소) 방향으로 자란다.
- 따라서 커널 함수 안에서 큰 지역 배열을 선언하면 스택이 아래로 넘쳐 `struct thread`의 `magic` 값을 덮어쓰는 **스택 오버플로**가 발생한다.

`thread_create()`는 (1) 4KB 페이지 할당 및 `init_thread()`로 TCB 초기화, (2) 스레드 실행 함수와 스위치용 초기 스택 프레임 구성, (3) `thread_unblock()`으로 `THREAD_READY` 상태 전환 및 `ready_list` 삽입의 흐름으로 새 스레드를 준비한다.

PintOS의 스레드 상태는 `THREAD_RUNNING`, `THREAD_READY`, `THREAD_BLOCKED`, `THREAD_DYING` 4가지다. `thread_block()`은 현재 스레드를 `THREAD_BLOCKED`로 바꾸고 `schedule()`을 호출하는데, 내부에 `ASSERT(!intr_context())`와 `ASSERT(intr_get_level() == INTR_OFF)` 검사가 있으므로 **반드시 인터럽트를 끈(`intr_disable()`) 상태에서** 호출해야 한다.

<p class="source">근거: os-11, 14-17쪽 및 35-36쪽</p>

### Project 1 핵심 과제: Alarm Clock (Busy Waiting -> Sleep Queue)

초기 PintOS의 `devices/timer.c`에 구현된 `timer_sleep(int64_t ticks)`는 다음과 같은 **Busy Waiting** 방식이다.

![PintOS Project 1 Alarm Clock의 Busy Waiting 제거와 sleep_list 정렬 대기 큐 동작](../../../assets/chapters/operating-systems/12-pintos.svg)

```c
/* 초기 Busy Waiting 구현 (비효율적) */
void timer_sleep(int64_t ticks) {
    int64_t start = timer_ticks();
    while (timer_elapsed(start) < ticks) {
        thread_yield();
    }
}
```

이 코드는 잠들어 있어야 할 스레드가 `THREAD_READY` 큐에 계속 남아 CPU를 받았다가 `thread_yield()`로 반납하는 일을 반복하므로 CPU 사이클과 전력을 낭비한다. 이를 **Sleep Queue 기반 Blocking 방식**으로 바꾸는 설계는 세 부분으로 이루어진다.

1. **`struct thread` 확장 (`thread.h`)**: 깨어날 시각을 기록할 `int64_t wakeup_tick;` 필드를 추가한다.
2. **재우기 (`timer_sleep` -> `thread_sleep`)**: `ticks <= 0`이면 즉시 반환한다. 그렇지 않으면 `wakeup_tick = timer_ticks() + ticks`를 계산하고, **`intr_disable()`로 인터럽트를 끈 뒤** 현재 스레드를 `sleep_list`(보통 `wakeup_tick` 오름차순 정렬)에 넣고 `thread_block()`을 호출한다. 깨어난 뒤에는 `intr_set_level(old_level)`로 인터럽트 상태를 복원한다.
3. **깨우기 (`timer_interrupt` -> `thread_awake`)**: 매 타이머 틱마다 실행되는 `timer_interrupt()`에서 현재 시각 `ticks`와 `sleep_list` 앞쪽 스레드들의 `wakeup_tick`을 비교한다. `wakeup_tick <= ticks`인 스레드를 리스트에서 빼고 `thread_unblock()`으로 `ready_list`에 넣는다.

또한 PintOS 동기화 실습(`synch.c`)에서는 `sema_init`, `sema_down`, `sema_up`, `lock_init`, `lock_acquire`, `lock_release`를 직접 적용해 (1) `thread_yield()`를 끼워 넣었을 때 공유 카운터가 깨지는 경쟁 조건 재현, (2) 락으로 공유 상태 보호, (3) 세마포어 티켓 풀로 동시 진입 수 제한, (4) 두 계좌 이체 시 락 획득 순서를 `lo = min(src, dst)`, `hi = max(src, dst)`로 통일해 데드락을 제거하는 실습을 수행한다.

<p class="source">근거: os-11, 18-19쪽 및 38-42쪽. os-28, Alarm Clock 설계 범위. os-25, PintOS 동기화 실습 주제</p>

<aside class="supplement">

**보충 설명.** PintOS 소스 트리에는 `filesys/` 디렉터리가 존재하지만, 본 강의의 원본 자료는 스레드, Alarm Clock, 동기화 실습까지를 다루며 **파일 시스템(File System) 이론과 구현은 원본 자료 범위 밖**이다.

</aside>

## 풀이 예제

### 예제 1: Alarm Clock의 `sleep_list` 정렬 삽입과 깨우기 추적

현재 시각 `timer_ticks() = 100`에서 세 스레드가 차례로 잠든다.
- `T1`: `timer_sleep(25)` 호출 -> `wakeup_tick = 125`
- `T2`: `timer_sleep(10)` 호출 -> `wakeup_tick = 110`
- `T3`: `timer_sleep(10)` 호출 -> `wakeup_tick = 110`

1. `sleep_list`를 `wakeup_tick` 오름차순으로 유지하면 리스트 상태는 `[T2(110), T3(110), T1(125)]`가 되며, 전역 최솟값 `next_tick_to_awake = 110`으로 캐싱할 수 있다.
2. `ticks = 101 ~ 109` 동안 `timer_interrupt()`는 `ticks < next_tick_to_awake`이므로 리스트를 순회하지 않고 즉시 빠져나온다($O(1)$).
3. `ticks = 110`이 되면 `timer_interrupt()`가 `sleep_list` 앞쪽부터 검사해 `T2(110)`과 `T3(110)`을 모두 `list_remove()`한 뒤 `thread_unblock()`으로 `ready_list`로 옮긴다. `T1(125)`에서 `125 > 110`이므로 순회를 멈추고 `next_tick_to_awake = 125`로 갱신한다.
4. 주의할 점: `T2`와 `T3`처럼 **같은 시각에 깨어날 스레드가 여러 개**일 수 있으므로 `if`로 1개만 깨우지 말고 `while`로 `wakeup_tick <= ticks`인 항목을 모두 깨워야 한다.

### 예제 2: PintOS 동기화 실습에서 세마포어와 락의 역할 분리

동시에 최대 3개의 스레드만 입장할 수 있는 작업 풀(pool)을 구현하면서, 현재 풀 내부 인원수 `inside`와 최대 동시 입장 기록 `max_inside`를 집계하려 한다.

- **세마포어 `tickets` (초기값 `3`)**: 풀에 동시에 머물 수 있는 **허용 인원(입장권)을 제한**한다. 입장 전 `sema_down(&tickets)`, 퇴장 후 `sema_up(&tickets)`를 호출한다.
- **락 `counter_lock`**: 3개 스레드가 동시에 풀 안에서 `inside++`, `max_inside` 갱신, `inside--`를 수행할 때 **공유 카운터의 경쟁 조건을 막는 상호 배제**를 맡는다.

만약 `tickets`만으로 `inside++`를 보호하려 하면 동시에 3개 스레드가 통과하므로 `inside`가 깨진다. 반대로 `counter_lock`으로 작업 구간 전체를 감싸면 한 번에 1개 스레드만 실행되어 3개 동시 입장이라는 요구사항을 만족하지 못한다. 즉, **허용량 제어는 카운팅 세마포어, 짧은 상태 변수 보호는 락**으로 역할을 분리해야 한다.

<p class="source">근거: os-11, 38-41쪽. os-28, Alarm Clock 설계. os-25, 세마포어와 락 역할 분리 실습 주제</p>

<aside class="supplement">

**보충 설명.** 연습 포인트: PintOS `list.c`에서 리스트를 순회하면서 원소를 삭제(`list_remove(e)`)할 때는, `e = list_next(e)`를 삭제 전에 쓰면 해제/분리된 포인터를 따라가는 버그가 난다. 반드시 `e = list_remove(e)`가 반환하는 **다음 원소 포인터**를 받아 루프를 이어가야 한다.

</aside>

## 자주 틀리는 부분

- **`intr_disable()` 없이 `sleep_list` 조작 및 `thread_block()` 호출**: `sleep_list`는 스레드 문맥(`timer_sleep`)과 인터럽트 핸들러(`timer_interrupt`)가 동시에 건드리는 공유 자료구조다. 인터럽트를 끄지 않으면 리스트가 손상되고 `thread_block()` 내부의 `ASSERT(intr_get_level() == INTR_OFF)`에서 커널 패닉이 발생한다.
- **인터럽트 핸들러 안에서 `lock_acquire()` 호출**: PintOS의 락은 획득 실패 시 `thread_block()`으로 잠들 수 있는데, 인터럽트 문맥에서는 블록할 수 없다. 따라서 `timer_interrupt()`와 공유하는 `sleep_list`는 락이 아니라 **인터럽트 비활성화(`intr_disable`)**로 보호해야 한다.
- **`ticks <= 0` 예외 미처리**: `timer_sleep(0)`이나 음수 인자 테스트(`alarm-zero`, `alarm-negative`)에서 검증 없이 재우면 영원히 깨어나지 않거나 불필요한 블록이 일어난다.
- **커널 스레드 함수에 거대한 지역 배열 선언**: PintOS 스레드 페이지는 4KB뿐이므로 큰 지역 변수를 스택에 잡으면 바닥의 `struct thread`를 덮어써 `is_thread` 매직 넘버 어서션 실패가 난다.

<aside class="supplement">

**보충 설명.** `idle` 스레드는 실행할 스레드가 하나도 없을 때 CPU를 점유하는 특수 스레드이므로 절대로 `sleep_list`에 넣거나 `thread_block()`해서는 안 된다. `thread_sleep()` 진입 시 `if (cur != idle_thread)` 방어 조건을 두는 것이 안전하다.

</aside>

## 핵심 요약

- PintOS 스레드는 4KB 페이지 하단의 `struct thread`와 상단에서 아래로 자라는 커널 스택으로 구성된다.
- Alarm Clock 개선은 `timer_sleep()`의 `thread_yield()` Busy Waiting을 제거하고, 인터럽트를 끈 상태에서 `sleep_list`에 삽입 후 `thread_block()`하며 `timer_interrupt()`에서 만료된 스레드를 `thread_unblock()`하는 구조다.
- 인터럽트 핸들러와 공유하는 자료구조는 락(블록 가능) 대신 `intr_disable()`로 보호해야 한다.
- PintOS 동기화 실습은 세마포어(허용량 제어)와 락(공유 상태 상호 배제, 전역 락 순서로 데드락 방지)의 역할을 명확히 구분하는 데 중점을 두며, 파일 시스템은 원본 강의 범위 밖이다.

