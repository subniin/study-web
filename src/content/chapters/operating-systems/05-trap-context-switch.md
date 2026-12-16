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

- Trap(Mode Switch)과 Context Switch의 목적, 저장 대상, 저장 위치, 복귀 대상을 정확히 구분할 수 있다.
- `read()` 시스템 콜처럼 커널 진입 후 같은 태스크로 바로 복귀하는 경로와 Context Switch로 이어지는 경로를 비교할 수 있다.
- `int 0x80`과 `syscall`/`sysret`의 진입 경로 차이 및 x86-64 시스템 콜 인자 레지스터 규약을 설명할 수 있다.

## 핵심 개념

### Trap과 Context Switch의 경계

학생들이 가장 자주 섞어 쓰는 세 용어를 정확히 분리해야 한다.

- **Trap**: 시스템 콜이나 예외로 인해 CPU가 **User Mode에서 Kernel Mode로 진입하는 사건** 자체다. 이때 일어나는 권한 수준 변화가 **Mode Switch**다. 목적은 "중단된 사용자 실행으로 정확히 되돌아오는 것"이며, 실행 주체(프로세스/스레드)는 아직 바뀌지 않았다.
- **Context Switch**: 커널 내부에서 스케줄러가 실행 주체를 **태스크 A에서 태스크 B로 교체하는 작업**이다. 모든 Trap이 Context Switch로 이어지지는 않지만, 사용자 프로세스가 도는 중에 Context Switch가 일어나려면 먼저 Trap이나 인터럽트로 커널에 진입해야 한다.

`read(fd, buf, n)` 시스템 콜을 예로 들면 두 갈래 경로가 선명하게 드러난다.

1. **커널 진입(Trap 필수)**: `read()`는 디스크나 소켓 같은 커널 자원을 건드리므로 반드시 `syscall` 명령을 통해 Trap이 발생한다.
2. **갈래 1 (데이터가 이미 커널 버퍼에 있음)**: 커널이 데이터를 사용자 버퍼 `buf`로 복사한 뒤 **Context Switch 없이** 같은 프로세스로 즉시 복귀한다. Mode Switch만 일어났다.
3. **갈래 2 (데이터가 아직 없음)**: 커널이 현재 태스크를 `Waiting` 상태로 바꾸고 대기 큐에 넣은 뒤 `schedule()`을 호출한다. 이때 스케줄러가 다른 태스크를 고르면서 **Context Switch**가 일어난다.

<p class="source">근거: os-12, 1-4쪽</p>

### 상태 저장의 두 층위: 커널 스택 vs PCB

"상태를 저장한다"는 말은 계층마다 주체와 저장 위치가 다르다.

![Trap(커널 스택 저장)과 Context Switch(PCB 저장)의 두 층위 상태 저장 경계](../../../assets/chapters/operating-systems/05-trap-context-switch.svg)

1. **Trap Frame (커널 스택 상단 저장)**: 사용자 코드는 어느 명령어에서 인터럽트나 트랩으로 끊길지 모른다. 따라서 **복귀 정확성**이 최우선이며, 하드웨어와 커널 진입 스텁(entry stub)이 사용자 모드의 `RIP`, `RSP`, `RFLAGS`와 모든 사용자 범용 레지스터를 **현재 태스크의 커널 스택** 위에 Trap Frame(`pt_regs`) 형태로 저장한다.
2. **Switch Context (PCB / 커널 스택 스위치 프레임 저장)**: `context_switch()` 안의 `switch_to(prev, next)`는 이미 커널 내부의 정해진 C 함수 호출 지점에서 일어난다. 컴파일러 호출 규약(ABI) 덕분에 호출자 저장(caller-saved) 레지스터는 이미 호출자가 관리하므로, `switch_to`는 **피호출자 저장(callee-saved) 레지스터와 커널 스택 포인터(RSP)**만 `prev`의 PCB(`task_struct->thread`)나 커널 스택에 저장하고 `next`의 커널 스택 포인터로 갈아 끼운다.

결국 하나의 태스크가 잠들었다가 나중에 깨어날 때는 **두 겹의 복원**이 거꾸로 풀린다. 먼저 `switch_to`가 `next`의 커널 스택으로 전환해 커널 실행을 이어가고, 시스템 콜/인터럽트 처리가 끝나 커널을 빠져나갈 때 `next`의 커널 스택에 남아 있던 Trap Frame을 꺼내 사용자 모드로 돌아간다.

<p class="source">근거: os-12, 5-8쪽 및 12-14쪽</p>

### `int 0x80`에서 `syscall`로의 진화와 레지스터 규약

x86 아키텍처에서 시스템 콜 진입 방식은 성능을 위해 진화했다.

- **`int 0x80` (32비트 x86 소프트웨어 인터럽트)**: 범용 인터럽트 게이트 `IDT[0x80]`을 거쳐 메모리에서 기술자(descriptor)를 조회하고 스택에 상태를 밀어 넣은 뒤 `iret`로 복귀한다. 범용적이지만 경로가 길어 느리다.
- **`syscall` / `sysret` (64비트 x86-64 전용 Fast Path)**: IDT 테이블 조회를 생략하고 CPU 내부 특수 레지스터(MSR, `LSTAR`)에 미리 적어 둔 커널 진입점으로 즉시 점프한다. 복귀할 `RIP`는 `RCX`에, `RFLAGS`는 `R11`에 빠르게 보관하고 `sysret`으로 돌아오므로 지연이 크게 줄어든다.

x86-64 Linux의 시스템 콜 인자 전달 규약은 다음과 같다.

| 용도 | x86 32비트 (`int 0x80`) | x86-64 (`syscall`) |
|---|---|---|
| 시스템 콜 번호 | `eax` | `rax` |
| 인자 1 ~ 3 | `ebx`, `ecx`, `edx` | `rdi`, `rsi`, `rdx` |
| 인자 4 ~ 6 | `esi`, `edi`, `ebp` | `r10`, `r8`, `r9` |
| 반환값 | `eax` | `rax` |

<p class="source">근거: os-12, 9-11쪽</p>

<aside class="supplement">

**보충 설명.** x86-64의 일반 C 함수 호출 규약(System V AMD64 ABI)은 4번째 인자에 `rcx`를 쓰지만, `syscall` 명령어가 하드웨어 차원에서 복귀 주소 `RIP`를 `rcx`에 덮어쓰기 때문에 시스템 콜 규약에서는 4번째 인자만 `rcx` 대신 `r10`을 사용한다.

</aside>

## 풀이 예제

### 예제 1: 시나리오별 Trap과 Context Switch 발생 여부 판별

다음 네 가지 사건이 일어날 때 (a) Trap/Interrupt 발생 여부, (b) Context Switch 발생 여부, (c) 상태가 저장되는 주 위치를 판별하자.

1. **사용자 프로세스가 `getpid()` 시스템 콜을 호출해 즉시 PID를 받고 복귀함**:
   - Trap: 발생 (`syscall`로 커널 진입).
   - Context Switch: 미발생 (블록되지 않고 같은 태스크로 복귀).
   - 저장 위치: 해당 태스크의 커널 스택(Trap Frame만 형성 후 복원).
2. **사용자 프로세스가 일반 C 함수 `int add(int a, int b)`를 호출함**:
   - Trap: 미발생 (사용자 모드 유지).
   - Context Switch: 미발생.
   - 저장 위치: 해당 프로세스의 사용자 스택(일반 함수 호출 프레임).
3. **실행 중이던 프로세스 A가 빈 파이프에 `read()`를 호출해 잠들고 B가 실행됨**:
   - Trap: 발생 (`read` 시스템 콜 진입).
   - Context Switch: 발생 (`schedule()` -> `switch_to(A, B)`).
   - 저장 위치: A의 사용자 상태는 A의 커널 스택 Trap Frame에, A의 커널 문맥과 커널 `RSP`는 A의 PCB/스위치 프레임에 저장된다.
4. **타이머 인터럽트가 발생했으나 A의 타임 슬라이스가 아직 남아 있어 A가 계속 실행됨**:
   - Interrupt: 발생 (하드웨어 인터럽트로 커널 진입).
   - Context Switch: 미발생 (스케줄러가 A 유지 결정).
   - 저장 위치: A의 커널 스택에 인터럽트 복귀 상태 저장 후 복원.

### 예제 2: x86-64 `write(1, msg, 6)` 시스템 콜의 레지스터 배치

x86-64 Linux에서 `write` 시스템 콜 번호가 `1`이고, 문자열 `"hello\n"`의 주소가 `0x402000`, 길이가 `6`일 때 `syscall` 실행 직전의 레지스터 상태를 구성하자.

1. `rax = 1` (`SYS_write` 시스템 콜 번호)
2. `rdi = 1` (인자 1: 표준 출력 `fd = 1`)
3. `rsi = 0x402000` (인자 2: 버퍼 시작 주소 `msg`)
4. `rdx = 6` (인자 3: 출력할 바이트 수)
5. `syscall` 명령이 실행되면 CPU가 다음 명령어 주소를 `rcx`에, `RFLAGS`를 `r11`에 저장하고 커널 진입점으로 점프한다. 커널이 출력을 마친 뒤 기록된 바이트 수 `6`을 `rax`에 담아 `sysret`으로 복귀한다.

<p class="source">근거: os-12, 3-4쪽 및 10-13쪽. os-37, 어셈블리 시스템 콜 호출 구조</p>

<aside class="supplement">

**보충 설명.** 연습 포인트: "Trap은 같은 태스크로 돌아오기 위한 저장, Context Switch는 다른 태스크로 바꾸기 위한 저장"이라는 한 줄 대비를 기억하면, 커널 스택의 Trap Frame과 PCB의 Switch Context가 왜 둘 다 존재하는지 헷갈리지 않는다.

</aside>

## 자주 틀리는 부분

- **Trap과 Context Switch를 동의어로 취급**: `getpid()`나 버퍼 히트가 난 `read()`는 Trap(Mode Switch)만 일어나고 Context Switch는 일어나지 않는다.
- **Trap Frame이 PCB에 직접 저장된다고 착각**: 사용자 모드 복귀를 위한 Trap Frame은 해당 태스크의 **커널 스택** 위에 쌓이고, PCB는 그 커널 스택 포인터와 커널 스위치 문맥을 보관한다.
- **Context Switch에서 모든 레지스터를 전부 다시 저장한다고 오해**: 사용자 레지스터는 이미 커널 진입 시 Trap Frame에 보존되어 있으므로, 커널 내부 `switch_to`는 커널 실행을 이어가는 데 필요한 callee-saved 레지스터와 커널 스택 포인터만 교체한다.
- **`syscall`이 IDT를 조회한다고 착각**: `int 0x80`은 IDT를 조회하지만, x86-64의 `syscall`은 전용 MSR 레지스터를 통해 IDT 조회 없이 빠르게 커널 진입점으로 점프한다.

<aside class="supplement">

**보충 설명.** 같은 프로세스 안의 다른 스레드로 Context Switch할 때는 페이지 테이블 기준 레지스터(`CR3`)를 교체할 필요가 없어 주소 공간 전환과 TLB 플러시 비용이 줄어든다. 반면 다른 프로세스로 전환하면 `CR3` 교체와 함께 메모리 문맥까지 바뀐다.

</aside>

## 핵심 요약

- Trap은 User Mode에서 Kernel Mode로 들어가는 사건이며 복귀 대상은 같은 태스크다.
- Context Switch는 커널 안에서 스케줄러가 실행 주체를 다른 태스크로 교체하는 사건이다.
- 사용자 복귀 상태(Trap Frame)는 커널 스택에 저장되고, 태스크 전환용 커널 문맥(callee-saved 레지스터와 커널 SP)은 `switch_to`에서 PCB/커널 스택에 저장된다.
- x86-64의 `syscall`/`sysret`은 `int 0x80`의 IDT 조회를 생략한 고속 경로이며, `rax`에 번호를, `rdi, rsi, rdx, r10, r8, r9`에 인자를 전달한다.

