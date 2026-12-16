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

프로젝트에서 구현한 단순 CPU는 16비트 명령어를 쓴다. 상위 4비트가 opcode, 하위 12비트가 operand이며 12비트 주소로 `4096`바이트 메모리를 가리킬 수 있다.

```
 15      12 11                  0
+----------+---------------------+
|  opcode  |       operand       |
+----------+---------------------+
```

- 레지스터: `PC`(다음 명령어 주소, 한 명령어를 가져올 때마다 +2), `IR`(현재 명령어), `AC`(누산기).
- 메모리: 바이트 배열. CPU는 16비트 단위로 다루므로 두 바이트를 합쳐 읽는다.
- ALU: opcode에 맞춰 `AC`에 덧셈, 곱셈 같은 연산을 한다.
- 제어 장치(CU): 명령어를 opcode와 operand로 해독한다.

각각을 클래스로 만들고 공통 부분은 상위 `Register` 클래스를 상속하게 하면 `PC`는 `increment`만 추가해 만들 수 있다.

<p class="source">근거: ss-02, 레지스터, 명령어 집합, 메모리 구조 설계 구간. ss-12, 클래스 구성</p>

### 사이클

CPU의 한 사이클은 세 단계다.

![CPU 시뮬레이터의 Fetch-Decode-Execute-Writeback 루프와 Big/Little Endian 메모리 배치 비교](../../../assets/chapters/system-software/06-cpu-simulator.svg)

1. Fetch: `PC`가 가리키는 주소에서 2바이트를 읽어 `IR`에 넣고 `PC`를 2 늘린다.
2. Decode: `opcode = (IR & 0xF000) >> 12`, `operand = IR & 0x0FFF`.
3. Execute: opcode에 따라 분기한다. 메모리 읽기와 쓰기가 필요한 명령과 연산만 하는 명령으로 갈린다.

```cpp
uint16_t ir = mem.readAt(pc);          // fetch
pc += 2;
uint16_t op = (ir & 0xF000) >> 12;     // decode
uint16_t x  = ir & 0x0FFF;
switch (op) {                          // execute
    case 0x0: ac = mem.readAt(x);  break;   // LDA 주소
    case 0x1: mem.writeAt(x, ac);  break;   // STA 주소
    case 0x2: ac += x;             break;   // ADD 즉치
}
```

<p class="source">근거: ss-02, Fetch-Decode-Execute 사이클 구현 구간. ss-12, 해독과 실행 함수</p>

### 메모리와 엔디안

메모리는 1바이트씩이지만 CPU 데이터는 16비트이므로 두 바이트를 한 워드로 합친다. 빅 엔디안은 상위 바이트가 낮은 주소에 놓이는 방식이다.

- 읽기: `(data[a] << 8) | data[a+1]`
- 쓰기: `data[a] = v >> 8; data[a+1] = v & 0xFF;`

주소가 범위 `0..4095`를 벗어나지 않도록 검사하고 범위 밖이면 예외 처리한다. 프로젝트에서는 특정 주소, 현재 위치, 시작 위치에서 읽고 쓰는 함수와 16진수 또는 2진수 출력(`bitset`), 초기화 함수도 구현했다.

### 간단한 어셈블러

`LDA 100` 같은 문자열 명령을 읽어 opcode 표로 숫자로 바꾸고 `(opcode << 12) | (operand & 0x0FFF)`로 기계어를 만든 뒤 메모리에 적재한다. 앞 단원의 어셈블러가 하는 일의 축소판이다.

<p class="source">근거: ss-02, 빅 엔디안 읽기와 쓰기, 니모닉 변환 후 적재 기능 구간</p>

<aside class="supplement">

**보충 설명.** 아래 예제의 명령어 의미와 값은 위 구조를 따라 새로 정했다. 프로젝트의 명령어 일부(`LDA`는 메모리에서 읽기, `STA`는 메모리에 쓰기, 나머지는 즉치 연산)와 같은 규칙이다.

</aside>

## 풀이 예제

### 예제 1: 디코딩

기계어 `0x2007`은 상위 4비트가 `2`, 하위 12비트가 `007`이다. opcode `2`가 덧셈(즉치)이면 `AC += 7`이다. `0x1102`는 opcode `1`(STA), operand `0x102`라 `AC`를 주소 `0x102`에 쓴다.

### 예제 2: 프로그램 추적

메모리 `0x100`에 워드 `5`가 있다. 주소 `0`부터 `0100`(LDA 0x100), `2003`(ADD 3), `3004`(MUL 4), `1102`(STA 0x102)가 있다(곱셈 opcode는 `3`).

1. PC=0: `AC = 5`, PC=2.
2. PC=2: `AC = 5 + 3 = 8`, PC=4.
3. PC=4: `AC = 8 * 4 = 32`, PC=6.
4. PC=6: 주소 `0x102`에 32 저장, PC=8. `0x102`는 `0x00`, `0x103`은 `0x20`이다(빅 엔디안).

### 예제 3: 엔디안 확인

`writeAt(0x10, 0xABCD)` 후 `data[0x10] = 0xAB`, `data[0x11] = 0xCD`이다. 리틀 엔디안이면 순서가 반대다.

<p class="source">근거: ss-02, 프로그램 적재와 실행, 메모리 보기 기능의 동작 흐름</p>

## 자주 틀리는 부분

- **PC 증가 단위**: 명령어가 2바이트라 1이 아니라 2씩 증가한다.
- **비트 마스크 순서**: 시프트(`>> 12`)를 빼면 opcode 값이 틀린다.
- **엔디안**: 읽을 때와 쓸 때 같은 방식이어야 한다.
- **주소 범위**: 4096을 넘는 operand나 마지막 칸 읽기에서 `a+1`이 범위를 벗어나는지 검사한다.
- **0 명령어 처리**: 빈 메모리(0)를 실행 종료로 볼지 `LDA 0`으로 볼지 규칙을 정해 둔다.

<aside class="supplement">

**보충 설명.** 나눗셈과 나머지(`DIV`, `MOD`)는 0으로 나누는 경우를 검사해야 한다. 분기 명령을 추가하려면 `PC`에 operand를 대입하는 opcode를 하나 더 정의하면 된다.

</aside>

## 핵심 요약

- 단순 CPU는 `PC`, `IR`, `AC`, 메모리, ALU, CU로 구성되고 16비트 명령어는 4비트 opcode와 12비트 operand이다.
- Fetch에서 `PC`를 2 늘리고 Decode에서 마스크와 시프트로 분해하며 Execute에서 opcode별로 동작한다.
- 빅 엔디안 읽기와 쓰기, 범위 검사, 니모닉 변환 어셈블러가 시뮬레이터의 기본 기능이다.

