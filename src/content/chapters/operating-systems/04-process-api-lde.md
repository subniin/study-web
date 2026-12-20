---
title: Process API 심화와 LDE
subject: operating-systems
order: 4
summary: kill, signal, waitpid와 셸 루프 구현, 그리고 CPU 가상화의 핵심 메커니즘인 제한된 직접 실행(LDE)의 두 가지 문제를 이해한다.
coverage: mixed
sources:
  - { id: os-04, pages: "1-41" }
  - { id: os-22, pages: "1-9" }
  - { id: os-36 }
  - { id: os-37 }
  - { id: os-40 }
---

## 이 단원에서 배울 것

- `kill()`, `signal()`/`sigaction()`, `waitpid()`와 <mark>종료 상태</mark> 매크로(`WIFEXITED`, `WEXITSTATUS`, `WIFSIGNALED`)를 올바르게 사용할 수 있다.
- 셸의 <mark>포그라운드</mark> 및 백그라운드 실행과 I/O 리다이렉션 루프의 구조를 추적할 수 있다.
- 제한된 직접 실행(LDE)이 해결해야 하는 두 가지 문제(특권 연산 통제와 CPU 제어권 회수)와 하드웨어 <mark>지원 메커니즘</mark>을 설명할 수 있다.

## 핵심 개념

### Process API 심화: 시그널 제어, 정밀한 대기, 그리고 셸의 내부 구조

<div class="callout callout--key" data-label="절차">

3장의 기본 `fork`/`exec`/`wait`만으로는 실제 셸(Shell)이나 서버를 만들기 어렵다. "특정 자식만 골라 기다리고 싶다", "종료된 자식이 없으면 기다리지 않고 바로 돌아오고 싶다", "무한 루프에 빠진 프로세스를 외부에서 중단시키고 싶다" 같은 요구를 해결하는 세 가지 핵심 API를 살펴보자.

1. <dfn>`kill(pid, sig)`</dfn>: 이름 때문에 "프로세스를 죽이는 함수"로만 알기 쉽지만, 실제로는 지정한 프로세스(또는 프로세스 그룹)에 <mark>임의의 시그널을 전송하는 범용 시스템 콜</mark>이다.
   - `SIGTERM` (15): 정중한 종료 요청. 대상 프로세스가 핸들러를 등록해 열린 파일을 저장·정리한 뒤 종료하거나 아예 무시할 수도 있다.
   - `SIGINT` (2): 터미널에서 `Ctrl+C`를 눌렀을 때 포그라운드 프로세스에 전달되는 인터럽트 시그널.
   - <dfn>`SIGKILL` (9)과 `SIGSTOP` (19)</dfn>: 커널이 최후의 안전장치로 즉시 집행하므로 <dfn>사용자 프로세스가 핸들러로 가로채거나 무시하거나 막는 것이 절대 불가능</dfn>하다.
2. <dfn>`signal()` / `sigaction()`</dfn>: 특정 시그널이 도착했을 때 실행할 사용자 정의 <mark>시그널 핸들러(Handler)</mark>를 등록한다(현대 POSIX에서는 이식성과 세부 제어가 뛰어난 `sigaction()`을 권장).
   - <dfn>비동기 시그널 안전성(Async-Signal-Safe) 주의</dfn>: 시그널은 메인 코드가 `malloc()`이나 `printf()` 내부 락을 쥔 채 실행하던 한가운데에도 불쑥 끼어들 수 있다. 만약 핸들러 안에서 또 `printf()`나 `malloc()`을 부르면 같은 내부 락을 다시 잡으려다 <mark>자기 데드락(Self-Deadlock)</mark>에 빠지거나 힙이 망가진다. 따라서 핸들러 안에서는 `write()` 같은 비동기 시그널 안전 함수만 쓰거나 `volatile sig_atomic_t` 플래그만 세우고 빠져나와야 한다.
3. <dfn>`waitpid(pid, &status, options)`</dfn>: `wait()`의 일반화 버전이다.
   - `pid > 0`이면 특정 자식만, `pid == -1`이면 아무 자식이나 기다린다.
   - `options`에 <dfn>`WNOHANG`</dfn>을 주면 아직 종료된 자식이 없을 때 블록되지 않고 즉시 `0`을 반환해 비블로킹 수거가 가능하다.
   - 커널이 채워 주는 `status` 정수는 단순한 종료 코드 숫자가 아니라, 상위·하위 비트에 종료 방식과 코드가 함께 인코딩된 비트 필드다. 반드시 표준 매크로로 해석해야 한다.

</div>

| 매크로 | 의미 | 사용 조건 및 반환값 |
|---|---|---|
| `WIFEXITED(status)` | 자식이 `exit()`나 `return`으로 <mark>정상 종료</mark>했는지 확인 | 참이면 아래 `WEXITSTATUS` 사용 가능 |
| `WEXITSTATUS(status)` | 정상 종료 시 자식이 넘긴 종료 코드 추출 | `0 ~ 255` (하위 8비트만 전달됨) |
| `WIFSIGNALED(status)` | 자식이 잡지 못한 <dfn>시그널로 강제 종료</dfn>되었는지 확인 | 참이면 아래 `WTERMSIG` 사용 가능 |
| `WTERMSIG(status)` | 강제 종료를 유발한 시그널 번호 추출 | 예: `SIGKILL`이면 `9`, `SIGSEGV`이면 `11` |

<dfn>셸(Shell)의 실행 루프</dfn>: `bash` 같은 셸은 결국 `(1) 프롬프트 출력 -> (2) 명령어 파싱 -> (3) fork() -> (4) 자식은 dup2()로 리다이렉션 후 execvp() -> (5) 부모는 포그라운드면 waitpid(child, &st, 0)로 대기, 명령 끝에 '&'가 붙은 백그라운드면 대기 없이 즉시 다음 프롬프트`를 무한 반복하는 평범한 사용자 프로그램이다.

<p class="source">근거: os-04, 5-17쪽. os-36, os-40 시그널 및 wait status 실습 코드</p>

### 제한된 직접 실행(LDE): 빠르면서도 안전한 CPU 가상화의 해법

운영체제가 CPU를 가상화할 때 맞닥뜨리는 근본 딜레마는 <dfn>성능(Performance)</dfn>과 <dfn>제어(Control)</dfn>의 양립이다.

- 가상 머신 인터프리터처럼 OS가 프로세스의 모든 명령어를 한 줄씩 검사하며 대리 실행(에뮬레이션)하면 완벽히 안전하지만 속도가 수십 배 느려진다.
- 반대로 프로그램을 물리 CPU 위에서 아무 간섭 없이 그대로 돌리는 <dfn>직접 실행(Direct Execution)</dfn>을 쓰면 최고 속도를 얻지만, OS가 제어권을 잃고 두 가지 치명적인 문제에 직면한다.

이 딜레마를 하드웨어의 도움을 받아 해결한 현대 OS의 핵심 메커니즘이 바로 <dfn>제한된 직접 실행(Limited Direct Execution, LDE)</dfn>이다.

<figure class="viz" data-viz="steps">
<p class="viz-title">그림. 제한된 직접 실행(LDE)의 시간 순서</p>
<div class="viz-stage">
<ol class="viz-steps">
<li>
<h4>직접 실행</h4>
<ol class="viz-flow"><li><b>프로세스 A</b><span>사용자 모드</span></li><li><b>CPU</b><span>직접 실행</span></li></ol>
<p>프로세스가 CPU에서 직접 실행되므로 빠르다.</p>
</li>
<li>
<h4>시스템 콜</h4>
<ol class="viz-flow"><li><b>trap</b><span>레지스터 저장, 커널 모드</span></li><li><b>커널</b><span>서비스 처리</span></li><li><b>복귀</b><span>사용자 모드 복귀</span></li></ol>
<p>권한이 필요한 일은 trap으로 커널에 맡기고 끝나면 돌아온다.</p>
</li>
<li>
<h4>타이머 인터럽트</h4>
<ol class="viz-flow"><li><b>타이머</b><span>강제 회수</span></li><li><b>스케줄러</b><span>다음 프로세스 선택</span></li><li><b>switch</b><span>문맥 교환</span></li></ol>
<p>프로세스가 CPU를 내놓지 않아도 타이머가 커널로 제어를 되돌린다.</p>
</li>
</ol>
</div>
<figcaption>직접 실행은 성능을, trap과 타이머 인터럽트는 OS의 통제권을 지킨다. 복귀는 return-from-trap 명령으로 한다.</figcaption>
</figure>

#### 문제 1: 제한된 연산(Restricted Operations)은 어떻게 통제하는가?

<div class="callout callout--key" data-label="절차">

사용자 프로세스가 디스크를 직접 읽거나 다른 프로세스의 메모리를 훔쳐보는 위험한 연산은 막으면서도, 합법적인 파일 읽기나 메모리 할당 요청은 안전하게 처리해 주어야 한다. 해법은 <dfn>이중 특권 모드 + 트랩 테이블 + 커널 스택 분리</dfn>다.

1. <dfn>이중 모드(User Mode vs Kernel Mode)</dfn>: CPU는 제한된 권한의 <dfn>사용자 모드</dfn>와 모든 하드웨어 명령을 실행할 수 있는 <dfn>커널 모드</dfn>를 하드웨어 비트로 구분한다. 사용자 모드에서 I/O 명령이나 페이지 테이블 변경 같은 특권 명령을 실행하면 CPU가 즉시 예외 트랩을 발생시켜 커널이 해당 프로세스를 종료한다.
2. <dfn>부팅 시 트랩 테이블(Trap Table / IDT) 초기화</dfn>: 컴퓨터가 부팅될 때 아직 커널 모드인 OS가 하드웨어에 <dfn>트랩 테이블</dfn>(시스템 콜 번호, 0으로 나누기, 페이지 폴트, 타이머 인터럽트 등 사건별 커널 핸들러 주소 표)의 위치를 등록한다. 트랩 테이블 등록 명령 자체가 특권 명령이므로 부팅 이후 사용자 프로그램은 절대 이 표를 고칠 수 없다.
3. <dfn>시스템 콜 트랩 진입과 복귀</dfn>: 사용자 프로그램이 파일을 읽고 싶으면 직접 커널 함수 주소로 `call`하는 것이 아니라, 시스템 콜 번호와 인자를 레지스터에 넣고 <dfn>`syscall`(또는 `int 0x80`) 트랩 명령</dfn>을 실행한다. 하드웨어는 현재 사용자 `PC`, `RFLAGS`, `RSP`를 <dfn>그 프로세스 전용의 커널 스택</dfn>에 안전하게 저장하고 커널 모드로 격상한 뒤 트랩 테이블에 등록된 지정 관문으로만 점프한다. 커널이 권한 검사와 작업을 마치면 `sysret`/`iret` 명령으로 커널 스택에서 사용자 레지스터를 복원하고 사용자 모드로 복귀한다.

</div>

<dfn>왜 프로세스마다 사용자 스택과 별도로 커널 스택을 따로 둘까?</dfn> 만약 커널이 사용자 스택 위에 커널 지역 변수와 복귀 주소를 쌓으면, 악의적이거나 버그가 있는 사용자 프로그램이 스택 포인터(`RSP`)를 엉뚱한 주소로 망가뜨리거나 다른 스레드가 사용자 스택 메모리를 바꿔치기해 커널 권한을 탈취할 수 있기 때문이다.

커널 스택은 사용자 영역에서 접근 불가능한 커널 메모리에 격리되어 있다.

#### 문제 2: CPU를 독점한 프로세스로부터 제어권을 어떻게 되찾아 오는가?

직접 실행 중인 순간에는 **물리 CPU 위에서 오직 사용자 프로세스의 명령어만 돌고 있고, 운영체제 코드는 한 줄도 실행되지 않고 있다!** 만약 사용자 프로세스가 `while (1);` 같은 무한 루프에 빠지면 OS는 어떻게 CPU를 되찾아 다른 프로세스로 전환할 수 있을까?

| 제어권 회수 방식 | 작동 원리 | 한계 및 현대 OS 채택 여부 |
|---|---|---|
| <dfn>협력적(Cooperative) 방식</dfn> | 프로세스가 시스템 콜을 부르거나 `yield()`로 자발적으로 CPU를 반납할 때까지 OS가 기다림 | 악의적·버그 무한 루프 프로세스가 CPU를 놓지 않으면 시스템 전체가 멈춰 <dfn>재부팅 외에 해법 없음</dfn> (초기 Mac OS, Windows 3.1) |
| <dfn>비협력적(Non-cooperative) 방식</dfn> | 부팅 시 OS가 <dfn>하드웨어 타이머</dfn>를 설정해 수 ms마다 <dfn>타이머 인터럽트</dfn>를 강제 발생시킴 | 타이머가 울리면 하드웨어가 사용자 실행을 강제 중단하고 커널 핸들러로 진입시키므로 OS가 확실히 제어권 회수 (<dfn>현대 모든 범용 OS의 표준</dfn>) |

<p class="source">근거: os-04, 18-39쪽. os-37, 시스템 콜 어셈블리 실습 구조</p>

<aside class="supplement">

**보충 설명.** OSTEP 6장의 LDE(Limited Direct Execution) 프로토콜은 "부팅 시 OS가 트랩 테이블과 타이머를 미리 심어 두는 초기화 단계"와 "실행 중 트랩 또는 타이머 인터럽트로 하드웨어가 커널에 제어권을 넘겨주는 런타임 단계"로 나누어 이해하면 전체 그림이 명확해진다.

</aside>

## 풀이 예제

### 예제 1: `waitpid()` 종료 상태 매크로 해석과 자식이 없을 때의 반환

<div class="callout callout--ex" data-label="풀이">

부모 프로세스가 자식 A와 자식 B를 `fork()`했다. 자식 A는 `exit(42)`로 정상 종료했고, 자식 B는 무한 루프 도중 `kill(pid_B, SIGKILL)`을 맞아 강제 종료되었다.

1. 자식 A 수거 (`waitpid(pid_A, &stA, 0)`):
   - `WIFEXITED(stA)` $\to$ 참(0이 아님), `WEXITSTATUS(stA)` = `42`.
   - `WIFSIGNALED(stA)` $\to$ 거짓(`0`).
   - <mark>주의</mark>: 리눅스 비트 레이아웃상 `stA`의 raw 정수 값은 `(42 << 8) = 10752`다. 따라서 `if (stA == 42)`라고 비교하면 거짓이 나오는 치명적 버그가 생기므로 반드시 `WEXITSTATUS(stA)`를 써야 한다. (또한 `exit(300)`처럼 255를 넘기면 하위 8비트인 `300 % 256 = 44`만 전달된다.)
2. 자식 B 수거 (`waitpid(pid_B, &stB, 0)`):
   - `WIFEXITED(stB)` $\to$ 거짓(`0`).
   - `WIFSIGNALED(stB)` $\to$ 참, `WTERMSIG(stB)` = `9` (`SIGKILL`).
3. 자식이 없는 상태에서 `wait(NULL)` 호출:
   - 예컨대 자식 A 내부나 모든 자식을 이미 수거한 뒤 부모가 `wait(NULL)`을 한 번 더 부르면, 기다릴 자식이 없으므로 블록되지 않고 즉시 `-1`을 반환하며 `errno = ECHILD`가 설정된다.

</div>

### 예제 2: LDE 타이머 인터럽트 기반 문맥 교환 프로토콜 6단계 추적

<div class="callout callout--ex" data-label="풀이">

프로세스 A가 사용자 모드에서 `while (1);` 무한 루프를 도는 중 타이머 인터럽트가 발생해 프로세스 B로 전환되는 과정을 <mark>하드웨어</mark>와 <mark>OS 커널</mark>의 역할 분담으로 추적하자.

| 단계 | 수행 주체 | 구체적 동작 |
|---|---|---|
| 1 | 하드웨어 | 타이머 만료로 인터럽트 발생. 현재 A의 사용자 레지스터(`RIP`, `RFLAGS`, `RSP` 등)를 A의 커널 스택에 푸시하고 커널 모드로 전환해 IDT의 타이머 핸들러로 점프 |
| 2 | OS (스케줄러) | 타이머 핸들러가 A의 타임 슬라이스 만료를 확인하고 `Ready` 큐에서 다음 실행 대상 B를 선택한 뒤 `switch(A, B)` 호출 |
| 3 | OS (`switch`) | 현재 커널 레지스터를 A의 PCB(또는 A의 커널 스택)에 저장하고, B의 PCB에서 B의 커널 레지스터와 B의 커널 스택 포인터(`RSP`)를 CPU에 복원 (이 순간 실행 문맥이 A $\to$ B로 바뀜!) |
| 4 | OS | `switch()`에서 돌아온 뒤 B의 문맥에서 커널 복귀 명령(`iret` 등) 실행 |
| 5 | 하드웨어 | 현재 `RSP`가 가리키는 B의 커널 스택에서 예전에 저장해 두었던 B의 사용자 레지스터(`RIP`, `RFLAGS`, `RSP` 등)를 꺼내 CPU에 복원하고 사용자 모드로 하강 |
| 6 | 프로세스 B | 이전에 중단되었던 바로 다음 사용자 명령어부터 정상 실행 재개 |

</div>

<p class="source">근거: os-04, 11쪽, 15-16쪽, 35-38쪽. os-40, wait status 실습 구조</p>

<aside class="supplement">

보충 설명. 연습 포인트: LDE 프로토콜에서 "사용자 레지스터를 커널 스택에 저장하는 주체"는 주로 하드웨어(및 진입 스텁)이고, "커널 레지스터와 커널 스택 포인터를 A에서 B로 갈아 끼우는 주체"는 OS의 `switch()` 코드다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **`waitpid(&status)`의 `status` 값을 <mark>종료</mark> 코드로 직접 사용**: `status`에는 종료 코드가 상위 바이트로 시프트되어 들어 있고 하위 바이트에는 시그널 번호 등이 섞여 있다. 항상 `WIFEXITED`/`WEXITSTATUS`와 `WIFSIGNALED`/`WTERMSIG` 매크로로 해석한다.
- **`SIGKILL`(9)이나 `SIGSTOP`(19)에 핸들러를 등록하려는 시도**: 두 시그널은 어떤 프로그램이 폭주하더라도 관리자와 커널이 확실히 멈추거나 죽일 수 있어야 하므로 사용자 핸들러 등록과 무시가 원천 금지되어 있다.
- **<mark>시스템</mark> 콜을 일반 C 함수 `call`로 오해**: 사용자 코드가 임의의 커널 함수 주소로 직접 점프할 수 있다면 권한 검사를 건너뛸 수 있어 보안이 무너진다. 시스템 콜은 반드시 트랩 번호를 지정해 하드웨어가 **<mark>부팅</mark> 시 고정된 트랩 테이블(IDT/MSR)**로만 커널의 정해진 입구에 들어가게 한다.
- **OS가 <mark>소프트웨어</mark> 루프로 타이머를 감시한다고 오해**: 사용자 프로세스가 CPU를 쓰고 있는 동안 OS 코드는 실행 중이 아니다. 따라서 외부 **하드웨어 타이머 칩**이 물리적으로 전기 신호(인터럽트)를 보내 CPU 실행을 강제로 가로채 주어야만 OS가 깨어나 제어권을 되찾을 수 있다.

</div>

<aside class="supplement">

**보충 설명.** 백그라운드 프로세스(`cmd &`)를 띄운 셸이 `waitpid`를 아예 호출하지 않으면 백그라운드 작업이 끝날 때마다 좀비가 쌓인다. 실제 셸은 `SIGCHLD` 핸들러나 프롬프트 출력 직전에 `waitpid(-1, &status, WNOHANG)`을 반복 호출해 종료된 백그라운드 자식을 수거한다.

</aside>

## 핵심 요약

- `kill`은 <mark>시그널 전송</mark>(`SIGKILL`/`SIGSTOP`은 가로채기 불가), `sigaction`은 핸들러 등록(비동기 안전 함수만 사용), `waitpid`는 특정 자식·비블로킹(`WNOHANG`) 대기 및 `WIFEXITED`/`WEXITSTATUS` 매크로 해석에 사용한다.
- 셸은 `fork()`, `dup2()`, `execvp()`와 <mark>포그라운드</mark> `waitpid()` / 백그라운드 비대기 루프로 동작한다.
- 제한된 직접 실행(LDE)은 사용자 코드를 CPU에서 직접 실행해 최고 성능을 내면서, (1) 사용자/커널 모드와 트랩 테이블 + 커널 스택으로 특권 연산을 통제하고, (2) 하드웨어 타이머 인터럽트로 비협력적 프로세스로부터 CPU <mark>제어권</mark>을 확실히 회수한다.
