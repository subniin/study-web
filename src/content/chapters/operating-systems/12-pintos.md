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

- PintOS 커널의 디렉터리 구조(`threads/`, `devices/`, `tests/`)와 `make` 기반 수정-빌드-<mark>테스트 루프</mark>를 파악할 수 있다.
- `struct thread`가 4KB 단일 페이지 바닥에 놓이고 커널 스택이 위에서 아래로 자라는 메모리 배치와 `thread_create()` 4<mark>단계</mark>를 설명할 수 있다.
- `timer_sleep()`의 Busy Waiting 문제를 Sleep Queue와 `wakeup_tick`, `intr_disable()`, `thread_block()`, `timer_interrupt()`로 해결하는 설계를 <mark>작성할</mark> 수 있다.
- PintOS의 <mark>세마포어</mark>(`sema_down`/`up`)와 락(`lock_acquire`/`release`)을 활용해 경쟁 조건과 락 순서 데드락을 해결하는 원리를 이해한다.

## 핵심 개념

### 왜 PintOS를 실습하는가: <mark>커널 소스</mark> <mark>구조</mark>와 빌드-실행 <mark>루프</mark>

지금까지 배운 스레드, 문맥 교환, 인터럽트, 스케줄링, 락, 세마포어를 개념으로만 읽으면 "커널이 알아서 해 준다"는 추상적 감각에 머물기 쉽다.

<dfn>PintOS</dfn>는 스탠퍼드 대학에서 개발한 교육용 OS 커널로, 수만 줄 수준의 읽기 쉬운 C 코드로 이루어져 있어 학생이 실제 커널의 스레드 스케줄러와 타이머, 동기화 코드를 직접 뜯어고치고 QEMU/Bochs 에뮬레이터 위에서 부팅해 검증할 수 있다.

핵심 디렉터리 구조와 역할은 다음과 같다.

- <dfn>`threads/`</dfn>: 커널 스레드 생성·스케줄링(`thread.c`, `thread.h`), 세마포어·락·조건 변수(`synch.c`, `synch.h`), 인터럽트 진입·제어(`interrupt.c`), 이중 연결 리스트(`lib/kernel/list.c`).
- <dfn>`devices/`</dfn>: 하드웨어 타이머(`timer.c`), 콘솔, 키보드, 디스크 드라이버.
- <dfn>`userprog/`, `vm/`, `filesys/`</dfn>: 사용자 프로그램 로더·시스템 콜, 가상 메모리, 파일 시스템 모듈.
- <dfn>`tests/threads/`</dfn>: `alarm-single`, `alarm-multiple`, `alarm-zero`, `alarm-negative` 등 자동 채점 테스트 스위트.

실습 개발 루프는 매우 간결하다: `src/threads/`에서 C 코드를 수정 $\to$ `make`로 `build/kernel.bin` 빌드 $\to$ `build/` 안에서 `pintos -- -q run alarm-single`로 특정 테스트 하나만 빠르게 검증 $\to$ 최종적으로 `make check`로 전체 테스트 통과 여부를 확인한다.

<p class="source">근거: os-11, 20-24쪽 및 34-37쪽</p>

### `struct thread` 4KB 페이지 <mark>배치</mark>와 스레드 생성·블록 메커니즘

PintOS에서 모든 커널 스레드는 <dfn>정확히 4KB(1페이지, `PGSIZE`) 크기의 정렬된 단일 페이지</dfn>로 관리된다. 이 한 페이지 안에 TCB와 커널 스택이 마주 보고 공존한다.

| 주소 영역 (4KB 페이지 내부) | 배치 요소 | 핵심 특징 및 주의점 |
|---|---|---|
| <dfn>맨 아래 (낮은 주소, `0x...000`)</dfn> | `struct thread` (TCB) | `tid`, `enum thread_status`, `priority`, `struct list_elem elem`, 그리고 맨 끝 경계의 <dfn>`magic` 카나리 값(`0xcd6abf4b`)</dfn> |
| <dfn>맨 위 (높은 주소, `0x...FFF`)</dfn> | <dfn>커널 스택 (Kernel Stack)</dfn> | 위에서 아래(낮은 주소 방향)로 자람. `thread_current()`는 현재 `RSP`의 하위 12비트를 0으로 마스킹해 즉시 자기 `struct thread` 주소를 $O(1)$에 찾아냄. |

이 절묘한 배치 덕분에 `thread_current()`가 매우 빠르지만, 반대로 치명적 제약이 생긴다. 커널 함수 안에 `char buf[4096];` 같은 큰 지역 변수를 선언하면 커널 스택이 아래로 넘쳐 바닥의 `struct thread`와 `magic` 값을 덮어쓰며 즉시 `ASSERT(is_thread(t))` <dfn>커널 패닉</dfn>이 발생한다.

<div class="callout callout--key" data-label="절차">

<dfn>`thread_create()`의 4단계 흐름</dfn>:

1. `palloc_get_page(PAL_ZERO)`로 4KB 페이지 할당.
2. `init_thread()`로 바닥의 `struct thread` 필드(`tid`, `status = THREAD_BLOCKED`, `priority`, `magic`) 초기화.
3. 커널 스택 상단에 초기 실행 함수(`kernel_thread`)와 문맥 교환(`switch_threads`)용 초기 스택 프레임 구성.
4. `thread_unblock()`을 호출해 상태를 `THREAD_READY`로 바꾸고 `ready_list`에 삽입.

</div>

PintOS의 스레드 상태는 **`THREAD_RUNNING`, `THREAD_READY`, `THREAD_BLOCKED`, `THREAD_DYING`** 4가지다.

`thread_block()`은 현재 스레드의 상태를 `THREAD_BLOCKED`로 바꾸고 `schedule()`을 호출하는데, 함수 첫머리에 <dfn>`ASSERT(!intr_context())`</dfn>(인터럽트 핸들러 안에서 호출 금지)와 <dfn>`ASSERT(intr_get_level() == INTR_OFF)`</dfn>(반드시 인터럽트가 꺼진 상태에서 호출) 검사가 들어 있다.

<p class="source">근거: os-11, 14-17쪽 및 35-36쪽</p>

### Project 1 핵심: Alarm Clock (Busy Waiting 제거와 Sleep Queue 설계)

초기 PintOS의 `devices/timer.c`에 구현된 `timer_sleep(int64_t ticks)`는 전형적인 <dfn>Busy Waiting</dfn>이다.

<figure class="viz" data-viz="layers">
<p class="viz-title">그림. Pintos 스레드 페이지 (4KB, 높은 주소 → 낮은 주소)</p>
<div class="viz-stage">
<ol class="viz-layers">
<li><b>커널 스택</b><span>아래로 자람</span></li>
<li><b>(빈 공간)</b><span>넘치면 덮음</span></li>
<li><b>struct thread</b><span>페이지 맨 아래에 있다</span></li>
</ol>
</div>
<figcaption>한 스레드가 4KB 페이지 하나를 쓴다. 스택이 아래로 자라 struct thread에 닿으면 깨지므로 큰 지역 변수를 피한다. 스택이 넘치면 struct thread를 덮어쓴다.</figcaption>
</figure>

<figure class="viz" data-viz="cmp">
<p class="viz-title">그림. Alarm Clock: 바쁜 대기와 sleep queue</p>
<div class="viz-stage">
<div class="viz-tables" tabindex="0" role="region" aria-label="비교표, 가로로 움직여 볼 수 있음"><table class="viz-table viz-compare"><thead><tr><th scope="col">바쁜 대기 (기존)</th><th scope="col">sleep queue (개선)</th></tr></thead><tbody><tr><td>thread_yield() 반복</td><td>깰 시각을 적고 BLOCKED로 둔다</td></tr><tr><td>READY와 RUNNING을 계속 오간다</td><td>타이머 인터럽트가 깰 시각을 확인</td></tr><tr><td>CPU와 문맥 교환 낭비</td><td>때가 되면 READY로 옮긴다</td></tr></tbody></table></div>
</div>
<figcaption>기다리는 스레드는 CPU를 쓰지 않아야 한다.</figcaption>
</figure>

```c
/* 초기 Busy Waiting 구현 (비효율적: ready_list를 계속 맴돌며 CPU 낭비) */
void timer_sleep(int64_t ticks) {
    int64_t start = timer_ticks();
    while (timer_elapsed(start) < ticks) {
        thread_yield();
    }
}
```

이 코드는 100틱 동안 잠자야 할 스레드가 `THREAD_BLOCKED`로 잠들지 않고 `ready_list`에 계속 남아, 매번 CPU를 받았다가 시간만 확인하고 `thread_yield()`로 반납하는 무의미한 문맥 교환을 수백 번 반복한다.

이를 <dfn>Sleep Queue 기반 Blocking 방식</dfn>으로 개선하는 설계는 세 모듈의 협력으로 완성된다.

| 단계 | 수정 위치 | 구체적 구현 설계 |
|---|---|---|
| <dfn>1. 상태 확장</dfn> | `threads/thread.h` | `struct thread`에 깨어날 절대 시각을 기록할 `int64_t wakeup_tick;` 필드 추가. 전역 리스트 `static struct list sleep_list;` 선언 및 `thread_init()`에서 초기화 |
| <dfn>2. 재우기</dfn> | `devices/timer.c` $\to$ `thread_sleep(int64_t wakeup)` | `timer_sleep(ticks)`에서 <dfn>`ticks <= 0`이면 즉시 반환</dfn>(`alarm-zero`, `alarm-negative` 통과!). 그 외에는 `wakeup = start + ticks` 계산 후 <dfn>`old_level = intr_disable()`</dfn>로 인터럽트를 끄고, 현재 스레드가 `idle_thread`가 아니면 `cur->wakeup_tick = wakeup` 기록 $\to$ `sleep_list`에 `wakeup_tick` 오름차순으로 `list_insert_ordered()` 삽입 $\to$ `thread_block()` 호출. 깨어나 복귀하면 `intr_set_level(old_level)`로 인터럽트 복원 |
| <dfn>3. 깨우기</dfn> | `devices/timer.c` (`timer_interrupt`) $\to$ `thread_awake(ticks)` | 매 하드웨어 타이머 틱마다 실행되는 `timer_interrupt()`가 `ticks++` 후 `thread_awake(ticks)` 호출. `sleep_list` 맨 앞부터 보며 <dfn>`wakeup_tick <= ticks`인 모든 스레드</dfn>를 `list_remove()`로 빼내고 `thread_unblock()`으로 `ready_list`에 이동. 정렬되어 있으므로 `wakeup_tick > ticks`인 첫 스레드를 만나면 즉시 루프 종료. |

**왜 `sleep_list`를 락이 아니라 `intr_disable()`로 보호해야 할까?**
`sleep_list`는 일반 스레드 문맥(`timer_sleep`)과 <dfn>하드웨어 인터럽트 문맥(`timer_interrupt`)</dfn>이 동시에 접근하는 공유 리스트다.

만약 `lock_acquire()`로 보호하려 하면, 일반 스레드가 락을 쥔 순간에 타이머 인터럽트가 터졌을 때 `timer_interrupt()`가 락을 기다리며 `thread_block()`을 시도하게 된다.

그러나 인터럽트 핸들러는 독립 스레드가 아니므로 절대 블록할 수 없고(커널 패닉 + 영구 데드락!), 따라서 단일 코어 PintOS에서는 인터럽트 핸들러와 공유하는 자료구조를 반드시 <dfn>`intr_disable()`</dfn>로 보호해야 한다.

<div class="callout callout--key" data-label="절차">

<dfn>PintOS 동기화 실습 (`synch.c`) 핵심 포인트</dfn>
PintOS의 락(`struct lock`)은 내부적으로 초기값 `1`인 세마포어(`struct semaphore`) + 소유자 포인터(`struct thread *holder`)로 구현된다. 실습에서는 `sema_init/down/up`과 `lock_init/acquire/release`를 직접 적용해:

1. 임계구역 한가운데 `thread_yield()`를 강제로 끼워 넣어 공유 카운터가 깨지는 경쟁 조건을 재현하고,
2. 락으로 공유 카운터의 원자성을 복원하며,
3. 카운팅 세마포어(초기값 $K$)로 동시 입장 인원(티켓 풀)을 제어하고,
4. 두 계좌 이체에서 락 획득 순서를 `lo = min(src, dst)`, `hi = max(src, dst)`(Lock Ordering)로 통일해 원형 대기 데드락을 제거하는 패턴을 검증한다.

</div>

<p class="source">근거: os-11, 18-19쪽 및 38-42쪽. os-28, Alarm Clock 설계 범위. os-25, PintOS 동기화 실습 주제</p>

<aside class="supplement">

**보충 설명.** PintOS 소스 트리에는 `filesys/` 디렉터리가 존재하지만, 본 강의의 원본 자료는 스레드, Alarm Clock, 동기화 실습까지를 다루며 <dfn>파일 시스템(File System) 이론과 구현은 원본 자료 범위 밖</dfn>이다.

</aside>

## 풀이 예제

### 예제 1: `sleep_list` 오름차순 삽입과 `timer_interrupt()` 깨우기 단계별 추적

<div class="callout callout--ex" data-label="풀이">

현재 시각 `timer_ticks() = 100`에서 세 스레드가 차례로 잠든다.

- `T1`: `timer_sleep(25)` $\to$ `wakeup_tick = 125`
- `T2`: `timer_sleep(10)` $\to$ `wakeup_tick = 110`
- `T3`: `timer_sleep(10)` $\to$ `wakeup_tick = 110`

1. <mark>정렬 삽입 결과</mark>: `sleep_list`가 `wakeup_tick` 오름차순으로 유지되면 `[T2(110), T3(110), T1(125)]`가 된다. 또한 리스트 맨 앞의 최솟값 `next_tick_to_awake = 110`을 전역 변수에 캐싱해 둘 수 있다.
2. `ticks = 101 ~ 109` 구간: 매 틱마다 `timer_interrupt()`가 `ticks < next_tick_to_awake`임을 확인하고 리스트를 아예 순회하지 않고 $O(1)$에 즉시 빠져나온다. (불필요한 인터럽트 지연 최소화!)
3. `ticks = 110` 도달 시점:
   - `sleep_list` 맨 앞 `T2(110)`: `110 <= 110` 참 $\to$ `list_remove()` 후 `thread_unblock(T2)` (`ready_list`로 이동).
   - 다음 원소 `T3(110)`: `110 <= 110` 참 $\to$ `list_remove()` 후 `thread_unblock(T3)`.
   - 다음 원소 `T1(125)`: `125 > 110` $\to$ 오름차순 정렬이므로 뒤쪽은 볼 필요 없이 루프 종료. `next_tick_to_awake = 125`로 갱신.
4. <mark>핵심 주의점</mark>: `T2`와 `T3`처럼 <mark>같은 틱에 깨어날 스레드가 여러 개</mark>일 수 있으므로 `if`로 맨 앞 1개만 깨우면 `T3`가 늦게 깨어나 테스트에 실패한다. 반드시 `while`로 `wakeup_tick <= ticks`인 모든 스레드를 깨워야 한다.

</div>

### 예제 2: PintOS 동기화 실습에서 세마포어와 락의 역할 분리

<div class="callout callout--ex" data-label="풀이">

동시에 최대 3개의 스레드만 입장할 수 있는 작업 풀(Pool)을 구현하면서, 현재 풀 내부 인원수 `inside`와 역대 최대 동시 입장 수 `max_inside`를 기록하려 한다.

- 세마포어 `tickets` (초기값 `3`): 동시에 입장할 수 있는 허용량(동시성 한도) 제어. 입장 시 `sema_down(&tickets)`, 퇴장 시 `sema_up(&tickets)`.
- 락 `counter_lock`: 3개 스레드가 동시에 풀 안에서 `inside++`, `if (inside > max_inside) max_inside = inside;`, `inside--`를 실행할 때 공유 통계 변수의 경쟁 조건을 막는 짧은 상호 배제.

왜 둘을 섞으면 안 될까?

- `tickets`만으로 `inside++`를 감싸면 동시에 3개 스레드가 임계구역에 들어가므로 `inside` 값이 경쟁 조건으로 깨진다.
- 반대로 `counter_lock`으로 작업 구간 전체를 감싸면 한 번에 1개 스레드만 실행되어 "최대 3개 동시 입장" 요구사항이 완전히 깨진다.
- 따라서 "허용량 제어는 카운팅 세마포어(바깥), 짧은 공유 변수 갱신은 락(안쪽)"으로 역할을 깔끔히 분리해야 한다.

</div>

<p class="source">근거: os-11, 38-41쪽. os-28, Alarm Clock 설계. os-25, 세마포어와 락 역할 분리 실습 주제</p>

<aside class="supplement">

보충 설명. 연습 포인트: PintOS `list.c`에서 리스트를 순회하면서 원소를 삭제(`list_remove(e)`)할 때는, `e = list_next(e)`를 삭제 전에 쓰면 해제/분리된 포인터를 따라가는 버그가 난다. 반드시 `e = list_remove(e)`가 반환하는 다음 원소 포인터를 받아 루프를 이어가야 한다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **`intr_disable()` 없이 `sleep_list` <mark>삽입</mark> 및 `thread_block()` 호출**: 스레드가 리스트 포인터를 연결하는 도중 타이머 인터럽트가 끼어들어 같은 리스트를 건드리면 연결 리스트가 깨지고, `thread_block()` 내부의 `ASSERT(intr_get_level() == INTR_OFF)`에서 즉시 커널 패닉이 난다.
- **<mark>인터럽트 핸들러</mark>(`timer_interrupt`) 안에서 `lock_acquire()` 호출**: PintOS 락은 획득 실패 시 `thread_block()`으로 잠들 수 있는데, 인터럽트 문맥에서는 블록이 금지되어 있다(`ASSERT(!intr_context())`). 인터럽트 핸들러와 공유하는 자료구조는 반드시 `intr_disable()`로 보호해야 한다.
- **<mark>`ticks <= 0` 예외 미처리</mark>**: `timer_sleep(0)`이나 `timer_sleep(-5)`를 검증 없이 `sleep_list`에 넣고 재우면 `alarm-zero` / `alarm-negative` 테스트에서 즉시 실패하거나 불필요하게 블록된다. 함수 첫머리에서 `if (ticks <= 0) return;`을 반드시 넣는다.
- **<mark>리스트 순회 중 삭제 시 포인터 유실</mark>**: `list_remove(e)`를 호출하면 `e`의 앞뒤 포인터가 끊어지므로, 삭제 뒤 `list_next(e)`를 부르면 커널 패닉이 난다. 반드시 `e = list_remove(e);`의 반환값(원래 다음 원소)으로 반복 변수를 갱신해야 한다.
- **커널 스레드 함수에 거대한 지역 배열 선언**: PintOS 스레드 페이지는 4KB뿐이므로 큰 지역 변수를 잡으면 바닥의 `struct thread`를 덮어써 `is_thread` 매직 넘버 어서션이 터진다. 큰 버퍼는 반드시 `malloc()`/`palloc_get_page()`로 동적 할당한다.

</div>

<aside class="supplement">

**보충 설명.** `idle` 스레드는 실행할 스레드가 하나도 없을 때 CPU를 점유하는 특수 스레드이므로 절대로 `sleep_list`에 넣거나 `thread_block()`해서는 안 된다. `thread_sleep()` 진입 시 `if (cur != idle_thread)` 방어 조건을 두는 것이 안전하다.

</aside>

## 핵심 요약

- PintOS 스레드는 4KB <mark>단일</mark> 페이지 하단의 `struct thread`와 상단에서 아래로 자라는 커널 스택으로 구성되어 스택 오버플로에 특히 주의해야 한다.
- Project 1 Alarm Clock은 `timer_sleep()`의 `thread_yield()` Busy Waiting을 제거하고, `ticks <= 0` <mark>방어</mark> 후 `intr_disable()` 상태에서 `sleep_list`에 정렬 삽입 + `thread_block()`하며, `timer_interrupt()`에서 `wakeup_tick <= ticks`인 모든 스레드를 `while`로 `thread_unblock()`하는 설계다.
- <mark>인터럽트</mark> 핸들러와 공유하는 자료구조는 블록 가능한 락이 아니라 `intr_disable()`로 보호해야 한다.
- PintOS 동기화 실습은 카운팅 세마포어(허용량 제어)와 락(공유 변수 상호 배제, 전역 락 순서로 데드락 방지)의 역할을 명확히 분리하는 데 <mark>초점</mark>을 두며, 파일 시스템은 원본 강의 범위 밖이다.
