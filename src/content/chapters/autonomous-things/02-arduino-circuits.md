---
title: Arduino와 회로 기초
subject: autonomous-things
order: 2
summary: 옴의 법칙과 전력, 직렬과 병렬 저항, LED 제한 저항, 이진수 변환, Arduino 입출력 함수와 PWM, 풀업 저항을 정리한다.
coverage: mixed
sources:
  - { id: at-01, pages: "1-11" }
---

## 이 단원에서 배울 것

- 옴의 법칙, 전력 공식, 직렬과 병렬 합성 저항으로 간단한 회로를 계산할 수 있다.
- LED에 맞는 제한 저항을 구하고 이진수를 십진수로 바꿀 수 있다.
- `pinMode`, `digitalWrite`, `analogRead`, `analogWrite`와 PWM의 동작, 풀업 저항의 의미를 설명할 수 있다.

## 핵심 개념

### 회로 계산 (옴의 법칙, 전력, 직·병렬, LED 제한 저항)

아두이노 같은 마이크로컨트롤러로 LED를 켜거나 센서를 연결할 때 가장 먼저 부딪히는 문제는 "얼마나 큰 전류가 흐를까? 부품이 타지 않을까?"다. 이를 계산하는 전기 회로의 기본 법칙들을 물의 흐름(전압=수압, 전류=유량, 저항=관의 좁기)에 비유하면 직관적이다.

1. <mark>옴의 법칙</mark>(Ohm's Law): 도체에 흐르는 전류 $I$는 전압 $V$에 비례하고 저항 $R$에 반비례한다.
$$V = I \cdot R \qquad \left(I = \frac{V}{R},\quad R = \frac{V}{I}\right)$$
   단위는 전압 볼트($\text{V}$), 전류 암페어($\text{A}$, $1\text{A} = 1000\text{mA}$), 저항 옴($\Omega$, $1\text{k}\Omega = 1000\Omega$)이다.
2. **전력 (Power)**: 단위 시간당 소비하거나 공급하는 에너지(단위: 와트 $\text{W}$). 옴의 법칙을 대입하면 세 가지 등가 형태를 얻는다.
$$P = V \cdot I = I^2 R = \frac{V^2}{R}$$
3. **직렬 연결 vs 병렬 연결**:

| 구분 | 직렬 연결 (Series) | 병렬 연결 (Parallel) |
|---|---|---|
| 전류 관계 | 모든 저항에 **같은 전류** 흐름 ($I = I_1 = I_2$) | 전체 전류가 각 가지로 나뉨 ($I = I_1 + I_2$) |
| 전압 관계 | 전압이 저항 비율대로 분배됨 ($V = V_1 + V_2$) | 모든 가지에 **같은 전압** 걸림 ($V = V_1 = V_2$) |
| 합성 저항 $R_{\text{eq}}$ | $R_{\text{eq}} = R_1 + R_2 + \cdots$ | $\dfrac{1}{R_{\text{eq}}} = \dfrac{1}{R_1} + \dfrac{1}{R_2} + \cdots$ |
| 2개 저항 공식 | $R_1 + R_2$ | $\dfrac{R_1 R_2}{R_1 + R_2}$ (합 분의 곱) |
| 크기 특징 | 가장 큰 저항보다 **커짐** | 가장 작은 저항보다 **작아짐** (길이 늘어나 전류가 더 잘 흐름) |

4. <mark>LED 제한 저항</mark>(Current-Limiting Resistor)이 필수인 이유: LED는 일반 저항과 달리 <mark>다이오드</mark>다. 문턱 전압(순방향 전압 $V_f$, 빨간색 약 $1.8\sim 2.0\text{V}$, 파란·흰색 약 $3.0\sim 3.3\text{V}$)을 넘는 순간 내부 저항이 거의 0에 가까워져 전류가 순식간에 폭증하고 LED와 아두이노 핀이 함께 타 버린다. 따라서 반드시 LED와 **직렬**로 제한 저항을 연결해 남는 전압 $(V_{\text{cc}} - V_f)$을 저항이 받아 내도록 해야 한다.
$$R = \frac{V_{\text{cc}} - V_f}{I_{\text{LED}}}$$
   계산된 값이 시판 표준 저항값과 정확히 일치하지 않으면, 전류를 허용치 이하로 안전하게 낮추기 위해 **계산값보다 한 단계 큰 표준 저항**을 선택한다.

<p class="source">근거: at-01, 회로의 전력, 합성 저항, LED 적정 저항, 전류를 묻는 계산 문항 주제</p>

### 이진수와 아날로그 입력 (ADC)

디지털 컴퓨터 내부는 전압의 높음(`HIGH = 1`, 5V)과 낮음(`LOW = 0`, 0V) 두 상태만 구분하므로 모든 숫자를 **이진수(2진법)**로 저장한다. 이진수의 각 자리는 오른쪽부터 $2^0=1, 2^1=2, 2^2=4, 2^3=8, 2^4=16, 2^5=32, \dots$의 가중치를 가지며, `1`이 서 있는 자리의 가중치를 모두 더하면 십진수가 된다.

그런데 현실 세계의 온도, 조도, 가변저항 전압은 0V와 5V 사이의 연속적인 **아날로그 신호**다. 아두이노 우노(Uno)는 내부의 <mark>10비트 ADC</mark>(Analog-to-Digital Converter)로 `analogRead(A0)` 핀에 들어온 0V~5V 전압을 $2^{10} = 1024$단계의 정수 0~1023으로 양자화한다.

$$\text{ADC 값} \approx \frac{V_{\text{in}}}{5\text{V}} \times 1023 \qquad \Longleftrightarrow \qquad V_{\text{in}} \approx \frac{\text{ADC 값}}{1023} \times 5\text{V}$$

- $0\text{V} \to 0$, $2.5\text{V} \to 511 \text{ 또는 } 512$, $5.0\text{V} \to 1023$.
- 1단계당 해상도(최소 구분 전압)는 $5\text{V} / 1024 \approx 4.88\text{mV}$다.

<p class="source">근거: at-01, 이진수를 십진수로 바꾸는 문항과 아날로그 입력 변환 값을 묻는 문항 주제</p>

### Arduino 프로그램 구조와 디지털 입출력

아두이노 스케치(C/C++ 기반)는 운영체제 없이 칩 전원이 켜지는 즉시 실행되는 임베디드 프로그램이므로, 일반 C의 `main()` 대신 역할을 둘로 나눈 `setup()`과 `loop()` 함수를 작성한다.
- <mark>setup</mark>(): 전원을 켜거나 리셋 버튼을 누른 직후 딱 1번 실행된다. 핀 방향 설정(`pinMode`), 시리얼 통신 시작(`Serial.begin`) 같은 초기화를 담당한다.
- <mark>loop</mark>(): `setup()`이 끝나면 전원이 꺼질 때까지 무한 반복 실행된다. 센서 읽기, 판단, 출력 제어를 주기적으로 한다.

![Arduino 회로 기초(옴의 법칙 V=IR, ADC 10비트 0~1023, PWM 듀티 사이클)와 setup()/loop() 구조](../../../assets/chapters/autonomous-things/02-arduino-circuits.svg)

```cpp
const int LED = 9;                      // PWM(~) 지원 디지털 핀

void setup() {
  pinMode(LED, OUTPUT);                 // 9번 핀을 출력 방향으로 설정 (1회 실행)
}

void loop() {
  digitalWrite(LED, HIGH);              // 5V 출력 -> LED 점등
  delay(500);                           // 500ms(0.5초) 대기
  digitalWrite(LED, LOW);               // 0V 출력 -> LED 소등
  delay(500);
}
```

| 함수 | 용도 및 매개변수 | 값의 범위 / 반환값 | 주의점 |
|---|---|---|---|
| `pinMode(pin, mode)` | 핀의 입출력 방향 설정 | `OUTPUT`, `INPUT`, `INPUT_PULLUP` | 출력 전 `OUTPUT` 미설정 시 전류가 매우 약해 LED가 희미하게만 켜짐 |
| `digitalWrite(pin, val)` | 디지털 핀에 전압 출력 | `HIGH`(5V) 또는 `LOW`(0V) | 핀 방향을 바꾸는 함수가 아니라 출력 전압만 제어 |
| `digitalRead(pin)` | 디지털 핀의 현재 논리 상태 읽기 | `HIGH`(1) 또는 `LOW`(0) | 스위치 연결 시 플로팅 방지를 위해 풀업/풀다운 저항 필수 |
| `analogRead(A0~A5)` | 아날로그 핀 전압을 10비트 정수로 읽기 | `0 ~ 1023` (1024단계) | 아날로그 전용 핀 `A0~A5` 사용 |
| `analogWrite(pin, duty)` | PWM 핀에 8비트 듀티 사이클 출력 | `0 ~ 255` (256단계) | Uno 기준 **`~` 표시가 있는 3, 5, 6, 9, 10, 11번 핀**만 지원 |

### PWM (펄스 폭 변조, Pulse Width Modulation)

아두이노 우노에는 진짜 아날로그 전압(예: 2.5V 직류)을 만들어 내는 DAC 칩이 없다. 대신 디지털 핀을 1초에 수백 번(약 490Hz 또는 980Hz) 빠르게 `HIGH(5V)`와 `LOW(0V)`로 스위칭하여 평균 전압을 조절하는 기법이 <mark>PWM</mark>이다.
- <mark>듀티 사이클</mark>(Duty Cycle): 한 주기($T$) 중에서 신호가 `HIGH`로 켜져 있는 시간($T_{\text{on}}$)의 비율.
$$\text{Duty Cycle} = \frac{T_{\text{on}}}{T} = \frac{\text{val}}{255} \times 100\%, \qquad V_{\text{avg}} = 5\text{V} \times \frac{\text{val}}{255}$$
- `analogWrite(9, 0)` -> 0% (0V, 꺼짐), `analogWrite(9, 128)` -> 약 50% (평균 2.5V, 중간 밝기), `analogWrite(9, 255)` -> 100% (5V, 최대 밝기).
- LED는 사람 눈의 잔상 효과 때문에 깜빡임 대신 밝기가 부드럽게 변하는 것처럼 보이고, DC 모터는 관성 덕분에 평균 전압에 비례해 회전 속도가 조절된다.

### 풀업 저항 (Pull-up Resistor)과 플로팅(Floating) 방지

스위치를 아두이노 입력 핀에 연결할 때, 스위치를 누르지 않아 회로가 끊어진 상태(열림)를 생각해 보자. 이때 입력 핀은 5V에도, GND(0V)에도 연결되지 않고 공중에 떠 있는 <mark>플로팅</mark>(floating) 상태가 된다. 플로팅 핀은 주변 전자기 노이즈나 사람 손의 정전기만 스쳐도 `HIGH`와 `LOW` 사이를 제멋대로 요동쳐 오동작을 일으킨다.

이를 막기 위해 큰 저항(보통 $10\text{k}\Omega$)으로 핀의 기본 전압을 미리 한쪽에 확실히 묶어 둔다.

| 구성 방식 | 저항 연결 위치 | 스위치 안 눌림 (열림) | 스위치 눌림 (닫힘) | 비고 |
|---|---|---|---|---|
| <mark>풀업</mark> (Pull-up) | 핀 <-> `5V` (스위치는 핀 <-> `GND`) | **`HIGH` (5V)** | **`LOW` (0V)** | Active-Low 논리. `pinMode(pin, INPUT_PULLUP)`으로 내장 저항 활용 가능 |
| **풀다운 (Pull-down)** | 핀 <-> `GND` (스위치는 핀 <-> `5V`) | **`LOW` (0V)** | **`HIGH` (5V)** | Active-High 논리 (직관적이지만 외부 저항 직접 연결 필요) |

풀업 저항을 쓰는 순간 <mark>스위치를 누르면 핀 전압이 LOW(0V)</mark>가 된다는 점(직관과 반대)이 시험과 실습에서 가장 자주 나오는 포인트다.

<p class="source">근거: at-01, setup과 loop, digitalWrite, analogWrite, PWM 핀, 풀업 스위치 전압을 묻는 문항 주제</p>

## 풀이 예제

### 예제 1: 병렬 합성 저항, 가지 전류, 전력 계산

전원 $12\text{V}$에 $R_1 = 300\Omega$과 $R_2 = 600\Omega$ 저항이 병렬로 연결되어 있다.

1. **합성 저항**:
$$R_{\text{eq}} = \frac{R_1 \cdot R_2}{R_1 + R_2} = \frac{300 \times 600}{300 + 600} = \frac{180{,}000}{900} = 200\Omega$$
   (확인: 가장 작은 저항 $300\Omega$보다 작은 $200\Omega$이 나왔으므로 합리적이다.)
2. **전체 전류 및 가지 전류**:
   - 전체 전류: $I = \dfrac{12\text{V}}{200\Omega} = 0.06\text{A} = 60\text{mA}$.
   - 검산(가지별 전류): 병렬이므로 각 가지에 $12\text{V}$가 동일하게 걸린다. $I_1 = 12/300 = 40\text{mA}$, $I_2 = 12/600 = 20\text{mA}$, 합 $40 + 20 = 60\text{mA}$로 일치한다.
3. **전체 소비 전력**:
$$P = V \cdot I = 12\text{V} \times 0.06\text{A} = 0.72\text{W}$$

### 예제 2: LED 제한 저항 계산

전원 $V_{\text{cc}} = 5\text{V}$, 빨간색 LED 순방향 전압 $V_f = 2\text{V}$, 허용 최대 전류 $I = 20\text{mA}$다.

1. **단위 변환**: $20\text{mA} = 0.02\text{A}$.
2. **저항 양단 전압**: $V_R = V_{\text{cc}} - V_f = 5 - 2 = 3\text{V}$.
3. **최소 필요 저항**: $R = \dfrac{3\text{V}}{0.02\text{A}} = 150\Omega$.
4. **부품 선정**: $150\Omega$이 없으면 한 단계 큰 표준 저항 **$220\Omega$**을 사용한다. 이때 흐르는 실제 전류는 $3 / 220 \approx 13.6\text{mA}$로 허용치($20\text{mA}$) 이하라 안전하게 오래 켜진다(반대로 $100\Omega$을 쓰면 $30\text{mA}$가 흘러 과전류 위험).

### 예제 3: 이진수, ADC, PWM 통합 계산

1. **이진수 -> 십진수**: `101101`(2진수)
   - 자리별 가중치: $1\times 32 + 0\times 16 + 1\times 8 + 1\times 4 + 0\times 2 + 1\times 1 = 32 + 8 + 4 + 1 = \mathbf{45}$.
2. **PWM 듀티 및 평균 전압**: `analogWrite(10, 64)` (10번 핀은 `~` PWM 핀)
   - 듀티 사이클 = $64 / 255 \approx \mathbf{25.1\%}$, 평균 전압 $\approx 5 \times 0.251 \approx \mathbf{1.25\text{V}}$.
3. **ADC 역산**: `analogRead(A0)` 반환값이 `256`일 때 입력 전압
   - $V_{\text{in}} \approx \dfrac{256}{1023} \times 5\text{V} \approx \mathbf{1.25\text{V}}$.

<aside class="supplement">

**보충 설명.** 세 예제는 모두 새로 만든 수치이다. 연습 포인트: 단위(옴, mA, W)와 전압, 전류의 부호 방향을 항상 함께 적어 계산한다.

</aside>

## 자주 틀리는 부분

- **병렬 합성 저항을 단순 합으로 계산**: $300\Omega$과 $600\Omega$ 병렬은 $900\Omega$이 아니라 $200\Omega$이다. 병렬 합성 저항은 **항상 구성 저항 중 가장 작은 값보다 더 작다**.
- **밀리암페어($\text{mA}$) 단위 변환 누락**: $20\text{mA}$를 그대로 공식에 넣어 $R = 3 / 20 = 0.15\Omega$으로 계산하는 실수가 잦다. 반드시 $0.02\text{A}$로 고쳐 1000배 오차를 막는다.
- **`digitalWrite`와 `pinMode` 역할 혼동**: `digitalWrite(13, HIGH)`는 13번 핀에 5V를 출력하는 명령이지 핀을 출력 모드로 바꾸는 명령이 아니다. 반드시 `setup()`에서 `pinMode(13, OUTPUT)`을 먼저 선언한다.
- **`analogRead`(10비트)와 `analogWrite`(8비트) 범위 뒤바뀜**: 읽기는 `0 ~ 1023`, 쓰기(PWM)는 `0 ~ 255`다. 가변저항 값을 그대로 LED 밝기로 옮길 때는 `analogWrite(9, val / 4)` 또는 `map(val, 0, 1023, 0, 255)`로 축소해야 한다.
- **PWM 불가 핀에 `analogWrite` 사용**: Uno에서 2, 4, 7, 8, 12, 13번 핀은 PWM을 지원하지 않아 `analogWrite`를 써도 중간 밝기가 나오지 않고 128 기준으로 단순히 켜지거나 꺼진다. 반드시 `~` 표시 핀(3, 5, 6, 9, 10, 11)을 쓴다.
- **풀업 스위치 논리 반전 망각**: 풀업 회로에서는 **안 눌렀을 때 `HIGH(5V)`, 눌렀을 때 `LOW(0V)`**다. 코드에서 버튼 클릭을 감지할 때 `if (digitalRead(BTN) == LOW)`로 검사해야 한다.

<aside class="supplement">

**보충 설명.** `analogWrite`는 진짜 아날로그 전압이 아니라 빠르게 켜고 끄는 PWM이다. LED에는 사람 눈의 잔상 때문에 밝기가 달라진 것처럼 보인다.

</aside>

## 핵심 요약

- 회로 해석의 기본은 옴의 법칙($V = IR$), 전력($P = VI = I^2R = V^2/R$), 직렬($R_1 + R_2$)·병렬($R_1R_2/(R_1+R_2)$) 합성 저항이며, LED는 반드시 직렬 제한 저항 $R = (V_{\text{cc}} - V_f)/I$로 보호한다.
- 아두이노는 1회 실행 `setup()`과 무한 반복 `loop()`로 구성되며, `analogRead`는 0~5V를 10비트(`0~1023`)로, `analogWrite`는 `~` 핀(3, 5, 6, 9, 10, 11)에 8비트(`0~255`) PWM 듀티 사이클을 출력한다.
- <mark>풀업 저항</mark>은 스위치 열림 시 핀이 플로팅되는 것을 막아 `HIGH(5V)`로 고정하며, 스위치를 누르면 GND와 연결되어 `LOW(0V)`가 읽힌다.
