---
title: CPU Simulator
subject: system-software
order: 6
summary: 16비트 단순 명령어 CPU를 클래스로 설계하는 방법, Fetch-Decode-Execute 사이클, 빅 엔디안 메모리와 간단한 어셈블러를 정리한다.
coverage: mixed
sources:
  - { id: ss-02, pages: "1-9" }
  - { id: ss-12 }
---

## 이 단원에서 배울 것

- 레지스터, 메모리, ALU, 제어 장치를 클래스로 나누어 설계하는 구조를 설명할 수 있다.
- 16비트 명령어를 opcode와 operand로 분해하고 Fetch-Decode-Execute 한 사이클을 손으로 추적할 수 있다.
- 빅 엔디안 메모리 읽기와 쓰기, 간단한 니모닉 변환 어셈블러를 구현할 수 있다.

## 핵심 개념

### 구성 요소와 명령어 형식

실제 CPU 내부가 어떻게 명령어를 꺼내 해석하고 실행하는지 가장 확실하게 이해하는 방법은 소프트웨어로 <mark>명령어 집합 시뮬레이터</mark>(ISS, Instruction Set Simulator)를 직접 구현해 보는 것이다. 프로젝트에서 설계한 16비트 단순 CPU(누산기 기반 폰 노이만 구조)는 고정 길이 <mark>16비트(2바이트) 명령어</mark>를 사용한다.

```
비트:  15      12  11                      0
      +----------+-------------------------+
      | opcode(4)|       operand(12)       |
      +----------+-------------------------+
```

- <dfn>상위 4비트 (`opcode`)</dfn>: 최대 $2^4 = 16$종류(`0x0 ~ 0xF`)의 연산을 표현한다.
- <dfn>하위 12비트 (`operand`)</dfn>: 메모리 주소 또는 즉치 상수를 담는다. 주소 폭이 12비트이므로 이 CPU가 직접 지정할 수 있는 메모리 공간은 정확히 $2^{12} = 4096$바이트(`0x000 ~ 0xFFF`)로 결정된다.

이 하드웨어를 객체지향(C++) 클래스로 모델링할 때는 각 물리적 장치를 독립된 클래스로 분리해 책임을 명확히 나눈다.

| 하드웨어 구성 요소 | 클래스 역할 및 상태 | 핵심 멤버 연산 |
|---|---|---|
| `Register` (기반 클래스) | 16비트 값(`uint16_t`) 보관 | `get()`, `set(val)` |
| `PC` (`Register` 상속) | 다음에 가져올 명령어 주소 보관 | `increment()` (명령어가 2바이트이므로 `+2`) |
| `IR` (`Register` 상속) | 방금 메모리에서 가져온 현재 16비트 명령어 | `getOpcode()`, `getOperand()` |
| `AC` (`Register` 상속) | 산술·로드·저장 중심 누산기 | `get()`, `set(val)` |
| `Memory` | 크기 4096의 `uint8_t` 바이트 배열 | `readAt(addr)`, `writeAt(addr, val)`, 범위 검사, 덤프 출력 |
| `ALU` | 산술·논리 연산기 | `ADD`, `SUB`, `MUL`, `DIV`, `MOD` 등 `AC` 갱신 |
| `ControlUnit` (CU) | 전체 사이클 지휘자 | `fetch()`, `decode()`, `execute()` 제어 및 신호 전달 |

`PC`, `IR`, `AC`의 공통 저장·조회 기능을 상위 `Register` 클래스에 두고 상속받으면 코드 중복을 줄이면서 `PC`에는 `increment()` 같은 고유 동작만 깔끔하게 추가할 수 있다.

<p class="source">근거: ss-02, 레지스터, 명령어 집합, 메모리 구조 설계 구간. ss-12, 클래스 구성</p>

### Fetch-Decode-Execute 사이클

전원이 켜진 CPU는 정지 명령(`HALT`)을 만날 때까지 <mark>인출(Fetch), 해독(Decode), 실행(Execute)</mark> 3단계 사이클을 반복한다.

<figure class="viz" data-viz="flow">
<p class="viz-title">그림. 시뮬레이터 명령 사이클</p>
<div class="viz-stage">
<ol class="viz-flow">
<li><b>Fetch</b><span>IR = mem[PC++]</span></li>
<li><b>Decode</b><span>opcode, reg 분리</span></li>
<li><b>Execute</b><span>ALU, 분기 계산</span></li>
<li><b>Update</b><span>레지스터, 메모리, 플래그</span></li>
</ol>
</div>
<figcaption>이 네 단계를 루프로 반복한다.</figcaption>
</figure>

<figure class="viz" data-viz="cmp">
<p class="viz-title">그림. 0x12345678의 바이트 배치</p>
<div class="viz-stage">
<div class="viz-tables" tabindex="0" role="region" aria-label="비교표, 가로로 움직여 볼 수 있음"><table class="viz-table viz-compare"><thead><tr><th scope="col">Big-Endian</th><th scope="col">Little-Endian</th></tr></thead><tbody><tr><td>낮은 주소부터 12 34 56 78</td><td>낮은 주소부터 78 56 34 12</td></tr><tr><td>SIC, 네트워크 바이트 순서</td><td>x86</td></tr></tbody></table></div>
</div>
<figcaption>가장 높은 자리(MSB)를 낮은 주소에 두면 Big, 가장 낮은 자리를 먼저 두면 Little이다.</figcaption>
</figure>

<div class="callout callout--key" data-label="절차">

1. <dfn>Fetch (명령어 인출)</dfn>: `PC`가 가리키는 메모리 주소에서 2바이트(16비트)를 읽어 `IR`에 적재하고, 곧바로 <mark>PC를 2 증가</mark>시켜 다음 명령어를 가리키게 한다. (실행 단계에서 분기 명령이 `PC`를 덮어쓸 수도 있으므로 Fetch 직후 미리 올려 두는 것이 표준이다.)
2. <dfn>Decode (명령어 해독)</dfn>: 비트 마스크(`&`)와 비트 시프트(`>>`)를 사용해 16비트 `IR`을 4비트 `opcode`와 12비트 `operand`로 쪼갠다.
   - `opcode = (IR & 0xF000) >> 12;` (상위 4비트만 남긴 뒤 오른쪽으로 12칸 밀어 `0x0 ~ 0xF` 값으로 정규화)
   - `operand = IR & 0x0FFF;` (상위 4비트를 0으로 지워 하위 12비트만 추출)
3. <dfn>Execute (명령어 실행)</dfn>: 해독된 `opcode`에 따라 제어 장치가 메모리 접근이나 ALU 연산을 한다.

</div>

```cpp
uint16_t ir = mem.readAt(pc);          // 1. Fetch: PC 번지에서 2바이트 읽기
pc += 2;                               //    다음 명령어 주소로 전진 (2바이트 단위)

uint16_t op = (ir & 0xF000) >> 12;     // 2. Decode: 상위 4비트 추출
uint16_t x  = ir & 0x0FFF;             //            하위 12비트 추출

switch (op) {                          // 3. Execute: opcode별 분기
    case 0x0: ac = mem.readAt(x);  break;   // LDA addr (메모리 -> AC)
    case 0x1: mem.writeAt(x, ac);  break;   // STA addr (AC -> 메모리)
    case 0x2: ac += x;             break;   // ADD #imm (즉치 덧셈)
    case 0x3: ac *= x;             break;   // MUL #imm (즉치 곱셈)
    case 0x4: ac -= x;             break;   // SUB #imm (즉치 뺄셈)
    case 0x5:                               // DIV #imm (0 나눗셈 검사 필수)
        if (x == 0) throw runtime_error("Division by zero");
        ac /= x;
        break;
}
```

<p class="source">근거: ss-02, Fetch-Decode-Execute 사이클 구현 구간. ss-12, 해독과 실행 함수</p>

### 메모리와 빅 엔디안(Big-Endian)

메모리 배열 `uint8_t data[4096]`은 한 칸이 1바이트(8비트)지만, CPU의 명령어와 데이터는 16비트(2바이트) 단위다. 따라서 16비트 값 `0xABCD`를 주소 `a`와 `a+1` 두 칸에 나누어 저장하는 순서(<mark>바이트 오더</mark>, Endianness)를 약속해야 한다.

| 방식 | 낮은 주소 `data[a]` | 높은 주소 `data[a+1]` | 특징 및 사용처 |
|---|---|---|---|
| <mark>빅 엔디안</mark> (Big-Endian) | 상위 바이트 (`0xAB`, MSB) | 하위 바이트 (`0xCD`, LSB) | 사람이 16진수를 읽는 순서와 일치, 네트워크 표준(Network Byte Order), SIC 및 본 시뮬레이터 |
| <dfn>리틀 엔디안 (Little-Endian)</dfn> | 하위 바이트 (`0xCD`, LSB) | 상위 바이트 (`0xAB`, MSB) | x86-64, 대부분의 ARM 환경 |

빅 엔디안 기준의 16비트 읽기·쓰기 비트 연산은 다음과 같다.

- <dfn>읽기 (`readAt(a)`)</dfn>: `(static_cast<uint16_t>(data[a]) << 8) | data[a + 1]`
  - 상위 바이트 `0xAB`를 왼쪽으로 8비트 밀어 `0xAB00`으로 만들고, 하위 바이트 `0xCD`와 비트 OR(`|`)해 `0xABCD`를 복원한다.
- <dfn>쓰기 (`writeAt(a, v)`)</dfn>:
  - `data[a]     = static_cast<uint8_t>((v >> 8) & 0xFF);` (상위 8비트 저장)
  - `data[a + 1] = static_cast<uint8_t>(v & 0xFF);` (하위 8비트 저장)

여기서 <dfn>경계 검사</dfn>는 `a + 1 < 4096`(즉 `a <= 4094`)이어야 한다. `a == 4095`이면 `data[a + 1]`이 `data[4096]`으로 배열 범위를 1바이트 넘기 때문이다. 프로젝트에서는 특정 주소·현재 위치·시작 위치 읽기/쓰기 외에도 `bitset<16>`을 이용한 2진수/16진수 메모리 덤프와 초기화 기능을 함께 구현했다.

### 간단한 어셈블러 내장

<div class="callout callout--key" data-label="절차">

기계어 `0x0100`, `0x2003`을 사람이 직접 입력하는 대신 `"LDA 100"`, `"ADD 3"` 같은 텍스트 명령을 메모리에 적재하는 소형 어셈블러도 같은 비트 연산의 역과정으로 구현된다.

1. 줄을 토큰화해 니모닉(`"LDA"`)과 피연산자 문자열(`"100"`)로 분리한다.
2. 니모닉 표(`map<string, uint16_t>`)에서 opcode(`0x0`)를 찾고, 피연산자를 정수로 변환한다(`0x100` 또는 10진수, 규칙에 맞춰 파싱).
3. <dfn>인코딩</dfn>: `uint16_t inst = ((opcode & 0xF) << 12) | (operand & 0x0FFF);`
4. `mem.writeAt(loadAddr, inst); loadAddr += 2;`로 메모리에 순서대로 적재한다.

</div>

<p class="source">근거: ss-02, 빅 엔디안 읽기와 쓰기, 니모닉 변환 후 적재 기능 구간</p>

<aside class="supplement">

**보충 설명.** 아래 예제의 명령어 의미와 값은 위 구조를 따라 새로 정했다. 프로젝트의 명령어 일부(`LDA`는 메모리에서 읽기, `STA`는 메모리에 쓰기, 나머지는 즉치 연산)와 같은 규칙이다.

</aside>

## 풀이 예제

### 예제 1: 비트 연산으로 기계어 디코딩 & 인코딩

<div class="callout callout--ex" data-label="풀이">

1. 디코딩:
   - `IR = 0x2007`:
     - `op = (0x2007 & 0xF000) >> 12 = 0x2000 >> 12 = 0x2` (ADD 즉치)
     - `x = 0x2007 & 0x0FFF = 0x007` (7)
     - 동작: `AC <- AC + 7`.
   - `IR = 0x1102`:
     - `op = 0x1` (STA), `x = 0x102`
     - 동작: `Memory[0x102..0x103] <- AC`.
2. 인코딩:
   - `STA 0x102` (`op = 0x1`, `x = 0x102`): `(0x1 << 12) | (0x102 & 0x0FFF) = 0x1000 | 0x0102 = 0x1102`.

</div>

### 예제 2: 4사이클 프로그램 실행 추적

<div class="callout callout--ex" data-label="풀이">

메모리 주소 `0x100..0x101`에 16비트 정수 `5`(`0x00`, `0x05`)가 저장되어 있고, 주소 `0x000`부터 아래 4개 명령어가 적재되어 있다(`0:LDA`, `1:STA`, `2:ADD #`, `3:MUL #`).

| 사이클 | Fetch 전 `PC` | `IR` (기계어) | Fetch 후 `PC` | 해독 (`op`, `x`) | 실행 후 `AC` | 메모리 변화 |
|---|---|---|---|---|---|---|
| 1 | `0x000` | `0x0100` | `0x002` | `LDA 0x100` | `5` (`0x0005`) | 없음 |
| 2 | `0x002` | `0x2003` | `0x004` | `ADD #3` | `8` (`0x0008`) | 없음 |
| 3 | `0x004` | `0x3004` | `0x006` | `MUL #4` | `32` (`0x0020`) | 없음 |
| 4 | `0x006` | `0x1102` | `0x008` | `STA 0x102` | `32` (`0x0020`) | `mem[0x102]=0x00`, `mem[0x103]=0x20` |

4사이클이 끝난 뒤 `0x102`번지를 빅 엔디안으로 읽으면 `(0x00 << 8) | 0x20 = 0x0020 = 32`가 정확히 복원된다.

</div>

### 예제 3: 빅 엔디안 vs 리틀 엔디안 메모리 배치 비교

<div class="callout callout--ex" data-label="풀이">

`writeAt(0x10, 0xABCD)` 실행 시 두 바이트 칸의 값은 다음과 같이 갈린다.

- 빅 엔디안: `data[0x10] = 0xAB`, `data[0x11] = 0xCD`.
- 리틀 엔디안: `data[0x10] = 0xCD`, `data[0x11] = 0xAB`.
- 읽기 복원 검증(빅 엔디안): `(0xAB << 8) | 0xCD = 0xAB00 | 0x00CD = 0xABCD`.

</div>

<p class="source">근거: ss-02, 프로그램 적재와 실행, 메모리 보기 기능의 동작 흐름</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **PC 증가 단위 오류**: 명령어가 16비트(2바이트)이므로 Fetch마다 `pc += 1`이 아니라 반드시 `pc += 2`를 해야 한다. `pc += 1`을 하면 앞 명령어의 하위 바이트와 다음 명령어의 상위 바이트가 뒤섞인 엉뚱한 명령어를 읽게 된다.
- **시프트 누락 또는 부호 확장**: `ir & 0xF000`만 하고 `>> 12`를 빼먹으면 `0x2`가 아니라 `0x2000`이 되어 `switch`의 모든 `case`에 걸리지 않는다. 또한 `int16_t`(부호 있는 16비트)에 대해 오른쪽 시프트를 하면 최상위 비트가 1일 때 산술 시프트(부호 확장)가 일어나 음수가 될 수 있으므로, 비트 연산 대상은 반드시 <mark>부호 없는 정수</mark>(`uint16_t`, `uint8_t`)를 쓴다.
- **엔디안 불일치**: `writeAt`은 빅 엔디안으로 쓰고 `readAt`은 리틀 엔디안으로 읽으면 상위·하위 바이트가 뒤바뀐다(`0x0020` → `0x2000`).
- **마지막 주소 경계 검사 누락**: 16비트 접근은 `a`와 `a + 1` 두 바이트를 읽으므로 `a < 4096`이 아니라 `a + 1 < 4096`(즉 `a <= 4094`)으로 검사해야 한다.
- **종료 조건(HALT) 미정의**: 프로그램 끝 뒤의 빈 메모리 `0x0000`을 만나면 `opcode = 0x0 (LDA 0x000)`으로 해석되어 무한 실행될 수 있다. 별도의 `HALT` opcode(예: `0xF`)를 정의하거나 프로그램 끝 주소(`pc >= programEnd`)를 종료 조건으로 명확히 둔다.

</div>

<aside class="supplement">

**보충 설명.** 나눗셈과 나머지(`DIV`, `MOD`)는 0으로 나누는 경우를 검사해야 한다. 분기 명령을 추가하려면 `PC`에 operand를 대입하는 opcode를 하나 더 정의하면 된다.

</aside>

## 핵심 요약

- 16비트 단순 CPU는 상위 4비트 `opcode`와 하위 12비트 `operand`(4096바이트 주소 공간)로 명령어를 표현하며, `Register`(`PC`, `IR`, `AC`), `Memory`, `ALU`, `ControlUnit` 클래스로 모듈화해 설계한다.
- 실행 루프는 Fetch(`mem.readAt(pc); pc += 2`) → Decode(`(ir & 0xF000) >> 12`, `ir & 0x0FFF`) → Execute(`switch` 분기)의 반복이다.
- <mark>빅 엔디안</mark>은 상위 바이트를 낮은 주소에 배치하며, 읽기·쓰기 시 부호 없는 정수(`uint8_t`/`uint16_t`)와 `a + 1 < 4096` 경계 검사가 필수다.
