---
title: Trap과 Context Switch
subject: operating-systems
order: 5
summary: Trap, Mode Switch, Context Switch의 경계를 명확히 구분하고, 커널 스택과 PCB의 상태 저장 위치 및 int 0x80과 syscall의 차이를 이해한다.
coverage: source
sources:
  - { id: os-12, pages: "1-15" }
  - { id: os-04, pages: "30-38" }
  - { id: os-02, pages: "8-16" }
---

## 이 단원에서 배울 것

- Trap(Mode Switch)과 Context Switch의 목적, 저장 대상, 저장 위치, <mark>복귀 대상</mark>을 정확히 구분할 수 있다.
- `read()` <mark>시스템 콜처럼</mark> 커널 진입 후 같은 태스크로 바로 복귀하는 경로와 Context Switch로 이어지는 경로를 비교할 수 있다.
- `int 0x80`과 `syscall`/`sysret`의 진입 경로 차이 및 x86-64 시스템 콜 인자 <mark>레지스터 규약</mark>을 설명할 수 있다.

## 핵심 개념

### Trap(Mode Switch)과 Context Switch의 경계: 왜 둘을 철저히 분리해야 하는가

운영체제 시험과 실무 면접에서 가장 자주 틀리는 개념 중 하나가 <dfn>Trap(Mode Switch)</dfn>과 <dfn>Context Switch</dfn>를 한 덩어리로 뒤섞는 것이다. "시스템 콜을 부르면 문맥 교환이 일어난다"라고 막연히 외우고 있으면, `getpid()`나 커널 캐시 히트 `read()`의 실행 흐름을 완전히 오해하게 된다.

두 사건은 <mark>발생 지점, 목적, 실행 주체의 변화 여부</mark>가 완전히 다르다.

- <dfn>Trap (Mode Switch)</dfn>: 시스템 콜이나 예외 때문에 CPU의 특권 수준이 **User Mode(Ring 3)에서 Kernel Mode(Ring 0)로 넘어가는 사건**이다. 이때 실행 주체(프로세스/스레드)는 <mark>전혀 바뀌지 않았다</mark>! 목적은 단 하나, 커널 서비스를 안전하게 수행한 뒤 <dfn>"중단된 바로 그 사용자 코드의 다음 줄로 정확히 되돌아오는 것"</dfn>이다.
- <dfn>Context Switch</dfn>: 이미 커널 모드에 들어온 상태에서, 스케줄러가 실행 주체를 <mark>태스크 A에서 다른 태스크 B로 교체하는 작업</mark>이다. 모든 Trap이 Context Switch를 유발하지는 않지만, 반대로 사용자 프로세스가 실행 중에 Context Switch가 일어나려면 반드시 먼저 Trap이나 하드웨어 인터럽트로 커널에 진입(Mode Switch)해야 한다.

<div class="callout callout--key" data-label="절차">

`read(fd, buf, n)` 시스템 콜을 호출했을 때 커널 내부에서 갈라지는 <mark>두 가지 경로</mark>를 따라가면 경계가 한눈에 잡힌다.

1. <dfn>공통 1단계 (Trap 필수)</dfn>: `read()`는 커널 파일 버퍼와 디스크에 접근해야 하므로 반드시 `syscall` 명령으로 <dfn>Trap(Mode Switch)</dfn>이 발생해 커널에 진입한다.
2. <dfn>갈래 1 (Fast Path: 데이터가 이미 커널 페이지 캐시에 있음)</dfn>: 커널이 캐시의 데이터를 사용자 버퍼 `buf`로 복사(`copy_to_user`)한 뒤, <dfn>Context Switch 없이</dfn> 곧바로 `sysret`으로 같은 프로세스에 복귀한다. 여기서는 Mode Switch만 일어났다.
3. <dfn>갈래 2 (Slow Path: 디스크나 소켓에 데이터가 아직 없음)</dfn>: 현재 태스크가 더 이상 진행할 수 없으므로 커널이 디스크 읽기 요청을 보낸 뒤, 현재 태스크를 `Waiting` 상태로 바꾸어 대기 큐에 넣고 `schedule()`을 호출한다. 스케줄러가 다른 준비된 태스크 B를 고르면서 비로소 <dfn>Context Switch</dfn>가 일어난다.

</div>

<p class="source">근거: os-12, 1-4쪽</p>

### 상태 저장의 두 층위: 커널 스택(Trap Frame) vs PCB(Switch Context)

4장의 LDE 예제에서 "A의 사용자 레지스터는 A의 커널 스택에 저장되고, A의 커널 레지스터는 A의 PCB에 저장된다"는 다소 복잡해 보이는 이중 저장 구조가 나왔다. 왜 OS는 한 번에 한 곳에만 저장하지 않고 <dfn>두 층위로 나누어 저장</dfn>할까? 바로 <dfn>저장하는 시점과 복귀 조건이 다르기 때문</dfn>이다.

<figure class="viz" data-viz="cmp">
<p class="viz-title">그림. 상태를 저장하는 두 층</p>
<div class="viz-stage">
<div class="viz-tables" tabindex="0" role="region" aria-label="비교표, 가로로 움직여 볼 수 있음"><table class="viz-table viz-compare"><thead><tr><th scope="col">1층: trap / interrupt</th><th scope="col">2층: context switch</th></tr></thead><tbody><tr><td>주체: CPU 하드웨어가 자동으로</td><td>주체: 커널의 switch 루틴(소프트웨어)</td></tr><tr><td>저장 위치: 현재 프로세스의 커널 스택</td><td>저장 위치: 프로세스 구조체(PCB)</td></tr><tr><td>저장 대상: 사용자 PC, SP, 플래그</td><td>저장 대상: 커널 레지스터와 커널 SP</td></tr><tr><td>프로세스는 바뀌지 않는다</td><td>다른 프로세스로 바뀐다</td></tr></tbody></table></div>
</div>
<figcaption>타이머 인터럽트가 오면 먼저 1층이 사용자 상태를 저장하고, 스케줄러가 다른 프로세스를 고르면 2층이 커널 상태를 바꿔 끼운다.</figcaption>
</figure>

| 비교 기준 | Trap Frame (사용자 $\to$ 커널 진입) | Switch Context (태스크 A $\to$ 태스크 B 전환) |
|---|---|---|
| 발생 시점 | 사용자 코드의 <dfn>임의의 명령어</dfn>에서 비동기 인터럽트/트랩 발생 | 커널 내부 `schedule()` 안의 <dfn>정해진 C 함수 `switch_to()` 호출 지점</dfn> |
| 핵심 목적 | 중단된 <dfn>같은 태스크의 사용자 모드</dfn>로 오차 없이 복귀 | 커널 실행 흐름을 <dfn>다른 태스크의 커널 스택</dfn>으로 갈아 끼우기 |
| 저장 대상 | 사용자 `RIP`, `RSP`, `RFLAGS` 및 <dfn>모든 사용자 범용 레지스터</dfn> | <dfn>피호출자 저장(Callee-saved) 레지스터</dfn> + <dfn>커널 스택 포인터(`RSP`)</dfn> |
| 저장 위치 | <dfn>현재 태스크의 커널 스택 상단</dfn> (`struct pt_regs`) | <dfn>PCB</dfn>(`task_struct->thread`) 및 커널 스택 스위치 프레임 |
| 저장 주체 | CPU 하드웨어 + 어셈블리 커널 진입 스텁(entry stub) | OS 커널의 어셈블리 `switch_to(prev, next)` 루틴 |

이 차이를 이해하는 열쇠가 바로 <dfn>호출 규약(Calling Convention, ABI)</dfn>이다.

1. <dfn>Trap Frame이 모든 레지스터를 다 저장하는 이유</dfn>: 타이머 인터럽트는 사용자 프로그램이 `RAX`, `RCX`, `RDX` 등 온갖 임시 레지스터에 중간 계산값을 잔뜩 들고 있는 한가운데에 예고 없이 들이닥친다. 커널이 그중 하나라도 덮어쓰면 사용자 프로그램의 계산이 틀어지므로, 진입 즉시 사용자 레지스터 전체를 <dfn>현재 태스크의 커널 스택 맨 위(`pt_regs`)</dfn>에 통째로 스냅샷 찍어 두어야 한다.
2. <dfn>Switch Context가 일부만 저장해도 되는 이유</dfn>: `switch_to(prev, next)`는 예고 없는 인터럽트가 아니라 커널이 스스로 호출하는 <dfn>정상적인 함수 호출 지점</dfn>이다. C 컴파일러는 함수 호출을 가로질러 살아남아야 하는 값들을 이미 규약에 따라 처리해 두었으므로, `switch_to`는 피호출자가 보존할 책임이 있는 **callee-saved 레지스터(`RBX`, `RBP`, `R12`~`R15`)와 현재 커널 `RSP`**만 저장하고 `next`의 커널 `RSP`로 스택 포인터를 교체하면 끝난다.

따라서 태스크 A가 `read()`로 잠들었다가 나중에 디스크 I/O 완료 후 깨어날 때는 <dfn>양파 껍질처럼 두 겹이 역순으로 풀린다</dfn>.

1. <dfn>안쪽 껍질 해제(Context Switch 복원)</dfn>: 다른 태스크가 `switch_to(..., A)`를 실행해 CPU의 `RSP`를 <dfn>A의 커널 스택</dfn>으로 되돌리고 callee-saved 레지스터를 복원한다. 이제 CPU는 A가 잠들었던 `schedule()` 바로 다음 줄의 커널 코드를 이어서 실행한다.
2. <dfn>바깥쪽 껍질 해제(Trap 복귀)</dfn>: 커널의 `read()` 핸들러가 데이터를 복사하고 종료되면서 `sysret`/`iret`을 실행하면, **A의 커널 스택 상단에 고이 보관되어 있던 Trap Frame(`pt_regs`)**이 CPU에 복원되고 A는 사용자 모드로 안전하게 돌아간다.

<p class="source">근거: os-12, 5-8쪽 및 12-14쪽</p>

### `int 0x80`에서 `syscall`로의 진화와 x86-64 인자 레지스터 규약

시스템 콜은 초당 수십만~수백만 번 호출되는 핵심 경로이므로, x86 아키텍처는 진입 지연 시간을 줄이기 위해 명령어를 진화시켰다.

- <dfn>전통적 32비트 x86: `int 0x80` / `iret`</dfn>
  - 범용 소프트웨어 인터럽트 메커니즘을 빌려 쓴다. CPU가 메모리 상의 인터럽트 서술자 테이블 <dfn>`IDT[0x80]`</dfn>을 조회하고, 세그먼트 권한 검사(GDT/TSS 조회)를 거친 뒤 커널 스택에 상태를 푸시하고 핸들러로 점프한다. 범용적이지만 메모리 조회와 권한 검사 단계가 길어 사이클 비용이 크다.
- **현대 64비트 x86-64: `syscall` / `sysret` (Fast Path)**
  - 오직 시스템 콜만 빠르게 처리하기 위해 설계된 전용 명령어다. <dfn>IDT 메모리 조회를 완전히 생략</dfn>하고, OS가 부팅 시 CPU 내부 특수 레지스터(<dfn>MSR: `IA32_LSTAR`</dfn>)에 미리 적어 둔 커널 진입 주소로 즉시 점프한다.
  - 복귀할 사용자 `RIP`는 스택에 쓰지 않고 곧바로 <dfn>`RCX`</dfn> 레지스터에, `RFLAGS`는 <dfn>`R11`</dfn> 레지스터에 하드웨어가 1사이클 만에 저장하며, 복귀할 때도 `sysret`으로 빠르게 사용자 모드로 돌아온다.

x86-64 Linux에서 시스템 콜을 호출할 때 번호와 인자는 메모리가 아니라 다음 레지스터에 실어 전달한다.

| 용도 | x86 32비트 (`int 0x80`) | x86-64 (`syscall`) | 일반 x86-64 C 함수 호출(ABI) 비교 |
|---|---|---|---|
| 시스템 콜 번호 | `eax` | <dfn>`rax`</dfn> | (해당 없음) |
| 인자 1 ~ 3 | `ebx`, `ecx`, `edx` | <dfn>`rdi`, `rsi`, `rdx`</dfn> | `rdi`, `rsi`, `rdx` (동일) |
| 인자 4 | `esi` | <dfn>`r10`</dfn> | `rcx` (`syscall`이 파괴하므로 변경!) |
| 인자 5 ~ 6 | `edi`, `ebp` | <dfn>`r8`, `r9`</dfn> | `r8`, `r9` (동일) |
| 반환값 | `eax` | <dfn>`rax`</dfn> | `rax` (동일) |

<p class="source">근거: os-12, 9-11쪽</p>

<aside class="supplement">

**보충 설명.** x86-64의 일반 C 함수 호출 규약(System V AMD64 ABI)은 4번째 인자에 `rcx`를 쓰지만, `syscall` 명령어가 하드웨어 차원에서 복귀 주소 `RIP`를 `rcx`에 덮어쓰기 때문에 시스템 콜 규약에서는 4번째 인자만 `rcx` 대신 `r10`을 사용한다.

</aside>

## 풀이 예제

### 예제 1: 시나리오별 Trap, Context Switch, 상태 저장 위치 정밀 판별

<div class="callout callout--ex" data-label="풀이">

다음 4가지 상황에서 (a) Trap/Interrupt 발생 여부, (b) Context Switch 발생 여부, (c) 상태가 저장되는 주 위치를 판별하자.

| 시나리오 | (a) Trap / Interrupt | (b) Context Switch | (c) 주요 상태 저장 위치 및 이유 |
|---|---|---|---|
| 1. `getpid()` 호출 후 즉시 PID 반환 | <mark>발생</mark> (`syscall`) | <mark>미발생</mark> | 해당 태스크의 <mark>커널 스택</mark>(Trap Frame만 형성했다가 `sysret`으로 즉시 복원) |
| 2. 일반 C 함수 `add(3, 5)` 호출 | 미발생 (User Mode 유지) | 미발생 | 해당 프로세스의 사용자 스택(일반 `call`/`ret` 함수 프레임) |
| 3. 빈 파이프에 `read()` 호출해 잠들고 B 실행 | 발생 (`syscall`) | 발생 (`A -> B`) | A의 사용자 상태는 A의 커널 스택 Trap Frame, A의 커널 문맥과 커널 `RSP`는 A의 PCB/스위치 프레임 |
| 4. 타이머 인터럽트 발생했으나 A의 타임 슬라이스 잔여로 A 계속 실행 | 발생 (하드웨어 Interrupt) | 미발생 | A의 커널 스택에 인터럽트 프레임 저장 후 스케줄러가 A 유지 결정 $\to$ 즉시 복원 |

</div>

### 예제 2: x86-64 `write(1, msg, 6)` 시스템 콜의 레지스터 배치 추적

<div class="callout callout--ex" data-label="풀이">

x86-64 Linux에서 `SYS_write`의 시스템 콜 번호는 `1`이다. 주소 `0x402000`에 저장된 6바이트 문자열 `"hello\n"`을 표준 출력(`fd = 1`)에 출력하기 위해 `syscall` 직전에 세팅되는 레지스터와 하드웨어 동작을 단계별로 추적하자.

1. 사용자 래퍼(libc `write`)의 레지스터 세팅:
   - `rax = 1` (`SYS_write` 번호)
   - `rdi = 1` (1번째 인자: `fd = STDOUT_FILENO`)
   - `rsi = 0x402000` (2번째 인자: 버퍼 시작 포인터 `msg`)
   - `rdx = 6` (3번째 인자: 쓸 바이트 길이 `6`)
2. `syscall` 실행 순간의 하드웨어 동작:
   - CPU가 다음 사용자 명령어 주소를 `rcx`에, 현재 `RFLAGS`를 `r11`에 자동 저장한다.
   - 권한을 Ring 0(Kernel Mode)로 바꾸고 `IA32_LSTAR` MSR에 등록된 커널 진입점으로 즉시 점프한다(IDT 조회 없음).
3. 커널 처리 및 `sysret` 복귀:
   - 커널 진입 스텁이 커널 스택으로 전환하고 Trap Frame(`pt_regs`)을 구성한 뒤 `sys_write(1, 0x402000, 6)`를 실행한다.
   - 6바이트 출력이 성공하면 반환값 `6`을 `rax`에 기록하고, `rcx`/`r11`을 바탕으로 `sysret`을 실행해 사용자 모드로 복귀한다.

</div>

<p class="source">근거: os-12, 3-4쪽 및 10-13쪽. os-37, 어셈블리 시스템 콜 호출 구조</p>

<aside class="supplement">

보충 설명. 연습 포인트: "Trap은 같은 태스크로 돌아오기 위한 저장, Context Switch는 다른 태스크로 바꾸기 위한 저장"이라는 한 줄 대비를 기억하면, 커널 스택의 Trap Frame과 PCB의 Switch Context가 왜 둘 다 존재하는지 헷갈리지 않는다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **Trap과 Context Switch를 동의어로 <mark>취급</mark>**: `getpid()`나 페이지 캐시 적중 `read()`처럼 블록되지 않는 시스템 콜은 **Trap(Mode Switch)만** 일어나고 Context Switch는 일어나지 않는다.
- **Trap Frame이 PCB에 <mark>직접</mark> 저장된다고 착각**: 사용자 복귀용 Trap Frame(`pt_regs`)은 해당 태스크의 **<mark>커널 스택 상단</mark>**에 저장되고, PCB는 그 커널 스택의 포인터와 `switch_to`용 커널 문맥을 가리킨다.
- **Context Switch에서 모든 레지스터를 <mark>전부</mark> 다시 저장한다고 오해**: 사용자 범용 레지스터 전체는 이미 커널 진입 시 Trap Frame에 안전히 보존되어 있다. 커널 내부의 `switch_to`는 C 호출 규약상 필요한 **callee-saved 레지스터와 커널 스택 포인터**만 교체한다.
- **`syscall`이 `int 0x80`처럼 IDT를 조회한다고 착각**: IDT를 조회하는 것은 32비트의 `int 0x80`이며, 64비트의 `syscall`은 전용 MSR(`LSTAR`)로 직접 점프해 IDT 조회를 생략한다.
- **x86-64 시스템 콜의 4번째 인자를 `rcx`로 착각**: 일반 C 함수 호출은 4번째 인자가 `rcx`이지만, `syscall` 명령어가 하드웨어적으로 `rcx`에 복귀 `RIP`를 덮어쓰므로 시스템 콜 규약에서는 4번째 인자로 **`r10`**을 쓴다.

</div>

<aside class="supplement">

**보충 설명.** 같은 프로세스 안의 다른 스레드로 Context Switch할 때는 페이지 테이블 기준 레지스터(`CR3`)를 교체할 필요가 없어 주소 공간 전환과 TLB 플러시 비용이 줄어든다. 반면 다른 프로세스로 전환하면 `CR3` 교체와 함께 메모리 문맥까지 바뀐다.

</aside>

## 핵심 요약

- Trap(Mode Switch)은 User Mode에서 Kernel Mode로 진입해 같은 태스크로 복귀하기 위한 사건이고, Context Switch는 커널 내부에서 <mark>실행 주체</mark>를 다른 태스크로 교체하는 사건이다.
- <mark>사용자 복귀</mark> 상태(Trap Frame, 모든 사용자 레지스터)는 현재 태스크의 커널 스택 상단에 저장되고, 태스크 전환용 커널 문맥(callee-saved 레지스터와 커널 `RSP`)은 `switch_to`에서 PCB/스위치 프레임에 저장된다.
- 잠들었던 태스크가 깨어날 때는 `switch_to`로 <mark>커널 스택</mark>을 복원한 뒤, 커널 종료 시 그 커널 스택의 Trap Frame을 꺼내 사용자 모드로 복귀하는 2단계 역순 복원이 일어난다.
- x86-64 `syscall`/`sysret`은 `int 0x80`의 IDT 조회를 생략하고 `LSTAR` MSR로 직행하는 고속 경로이며, `rax`에 번호, `rdi, rsi, rdx, r10, r8, r9`에 <mark>인자</mark>를 전달한다.
