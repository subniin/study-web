---
title: 다중화
subject: data-comm
order: 7
summary: FDM, WDM, 동기식과 통계적 TDM, 대역 확산과 CDM, OFDM의 원리를 비교하고 대역폭과 프레임 계산을 연습한다.
coverage: source
sources:
  - { id: dc-07, pages: "1-45" }
  - { id: dc-23 }
  - { id: dc-24 }
---

## 이 단원에서 배울 것

- 다중화가 필요한 이유와 FDM, WDM, TDM, CDM의 <mark>분류</mark>를 설명할 수 있다.
- FDM의 보호 대역과 동기식 TDM의 <mark>프레임 구조</mark>를 계산할 수 있다.
- <mark>직교</mark> 칩 시퀀스로 CDM의 합성과 복원을 손으로 계산할 수 있다.

## 핵심 개념: 하나의 링크를 여럿이 나눠 쓰기

### 다중화의 분류

다중화가 필요한 이유는 경제성이다. 도시 사이에 광케이블을 한 가닥 깔 때 비용은 케이블의 대부분이 설치(공사)에서 나오고 용량은 거의 무관하다. 이 케이블을 통화 한 건만 쓰는 것은 낭비이므로 수천 건을 한꺼번에 태운다. 비유하면 고속도로 한 개를 차 한 대가 쓰지 않고 차선을 나눠 많은 차가 같이 쓰는 것이다.

어떻게 나눌지에 따라 차선을 나누는 방식(주파수), 순서대로 들어가는 방식(시간), 서로 다른 언어로 말하는 방식(코드)이 갈린다.

링크 하나의 용량은 신호 하나가 필요로 하는 양보다 큰 경우가 많다. 다중화(MUX)는 저속 입력 $n$개를 합쳐 고속 링크 하나로 보내고, 수신 쪽 역다중화기(DEMUX)가 다시 분리한다. 입력이 아날로그면 주파수나 파장을 나누고, 디지털이면 시간이나 코드를 나눈다.

<figure class="viz" data-viz="graph">
<p class="viz-title">그림. FDM, TDM, CDM이 자원을 나누는 방식</p>
<div class="viz-stage viz-plot">
<svg viewBox="0 0 420 170" role="img" aria-label="시간과 주파수 평면에서 FDM은 가로 띠, TDM은 세로 조각, CDM은 같은 자리에 겹쳐 쓰는 모양" focusable="false">
<text class="g-label" x="70" y="14" text-anchor="middle">FDM</text>
<rect class="g-ring g-ring0" x="14" y="98.7" width="112" height="37.3"/>
<text class="g-label" x="70" y="121.3" text-anchor="middle">A</text>
<rect class="g-ring g-ring1" x="14" y="61.3" width="112" height="37.3"/>
<text class="g-label" x="70" y="84" text-anchor="middle">B</text>
<rect class="g-ring g-ring0" x="14" y="24" width="112" height="37.3"/>
<text class="g-label" x="70" y="46.7" text-anchor="middle">C</text>
<polyline class="g-axis" points="14,22 14,136 126,136"/>
<text class="g-tick" x="126" y="152" text-anchor="end">시간</text>
<text class="g-tick" x="18" y="152">주파수↑</text>
<text class="g-label" x="206" y="14" text-anchor="middle">TDM</text>
<rect class="g-ring g-ring0" x="150" y="24" width="37.3" height="112"/>
<text class="g-label" x="168.7" y="84" text-anchor="middle">A</text>
<rect class="g-ring g-ring1" x="187.3" y="24" width="37.3" height="112"/>
<text class="g-label" x="206" y="84" text-anchor="middle">B</text>
<rect class="g-ring g-ring0" x="224.7" y="24" width="37.3" height="112"/>
<text class="g-label" x="243.3" y="84" text-anchor="middle">C</text>
<polyline class="g-axis" points="150,22 150,136 262,136"/>
<text class="g-tick" x="262" y="152" text-anchor="end">시간</text>
<text class="g-tick" x="154" y="152">주파수↑</text>
<text class="g-label" x="342" y="14" text-anchor="middle">CDM</text>
<rect class="g-ring g-ring0" x="286" y="24" width="112" height="112"/>
<rect class="g-ring g-ring3" x="293" y="24" width="105" height="112"/>
<rect class="g-ring g-ring0" x="300" y="24" width="98" height="112"/>
<text class="g-label" x="342" y="84" text-anchor="middle">A+B+C</text>
<polyline class="g-axis" points="286,22 286,136 398,136"/>
<text class="g-tick" x="398" y="152" text-anchor="end">시간</text>
<text class="g-tick" x="290" y="152">주파수↑</text>
</svg>
</div>
<details>
<summary>그림 내용을 표로 보기</summary>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th>방식</th><th>나누는 것</th><th>A, B, C가 쓰는 자리</th></tr></thead><tbody><tr><th>FDM</th><td>주파수</td><td>같은 시간에 서로 다른 주파수 띠</td></tr><tr><th>TDM</th><td>시간</td><td>같은 주파수에서 번갈아 가며 시간 조각</td></tr><tr><th>CDM</th><td>코드</td><td>같은 시간, 같은 주파수에 겹쳐 쓰고 코드로 분리</td></tr></tbody></table></div>
</details>
<figcaption>FDM은 주파수 띠를 나눠 동시에 쓴다. TDM은 시간 조각을 번갈아 쓴다. CDM은 같은 시간, 같은 주파수에 겹쳐 쓰고 직교 코드로 분리한다.</figcaption>
</figure>

<div class="callout callout--key" data-label="핵심">

| 방식 | 분류 | 나누는 자원 | 응용 |
|---|---|---|---|
| FDM | 아날로그 | 주파수 | AM/FM 라디오, 케이블 TV |
| WDM | 아날로그 | 빛의 파장 | 광섬유 백본 |
| TDM | 디지털 | 시간 슬롯 | 전화망 |
| CDM | 디지털 | 직교 코드 | CDMA, GPS |

</div>

<p class="source">근거: dc-07, Multiplexing과 Classification 구간</p>

### FDM과 WDM

FDM의 구성은 TV 방송으로 이해하면 쉽다. 방송국마다 서로 다른 채널(주파수 구간)을 쓰므로 한 안테나로 여러 방송이 동시에 수신되고, 리모컨으로 채널을 돌려 원하는 주파수만 거른다. 보호 대역이 필요한 이유는 현실의 필터가 완전히 날카롭지 않아 인접 채널 신호가 새어 들어오기 때문이다.

WDM은 프리즘이 빛을 색으로 가르듯, 광섬유 한 가닥에 색(파장)이 다른 레이저 여러 개를 동시에 실어 보낸다. 가닥을 새로 깔지 않고 레이저 장비만 늘려 용량을 키울 수 있다.

FDM은 채널 대역폭을 서로 겹치지 않는 부대역으로 나누고 사용자마다 하나씩 할당해 동시에 전송한다. 각 신호를 서로 다른 반송파로 변조해 올려놓는 방식이라 변조 개념을 쓴다. 인접 부대역 사이 간섭을 줄이려 아무것도 쓰지 않는 좁은 주파수 구간인 보호 대역(guard band)을 둔다.

WDM은 FDM과 개념이 같지만 한 광섬유에 서로 다른 색의 빛을 실어 보내며, MUX에서 합치고 DEMUX에서 가른다.

<p class="source">근거: dc-07, FDM, Guard band, WDM 구간</p>

### 동기식 TDM과 통계적 TDM

두 TDM을 비교하면 다음과 같다.

| 항목 | 동기식 TDM | 통계적 TDM |
|---|---|---|
| 슬롯 할당 | 입력마다 고정 | 활성 입력에만 동적 |
| 유휴 시 | 슬롯이 비어 낭비 | 다른 입력이 사용 |
| 수신자 구분 | 슬롯 위치로 | 슬롯마다 주소 필요 |
| 출력 용량 | 입력 합 | 입력 합보다 작아도 됨 |
| 지연 | 일정 | 버퍼 때문에 변동 |
| 복잡도 | 낮음 | 높음 |

동기식 TDM에서 슬롯이 바이트이면 바이트 인터리빙, 비트이면 비트 인터리빙이라 부른다. 같은 자원 분할이지만 슬롯 크기가 작을수록 입력이 느껴 기다리는 지연은 줄어든다.

동기식 TDM은 각 장치에 고정된 시간 슬롯을 라운드로빈으로 할당한다. 한 바퀴 돈 슬롯의 묶음이 프레임이다. $n$개 채널을 합친 출력 링크의 속도는 입력 속도의 $n$배이고 비트 지속 시간은 $1/n$로 줄어든다. 수신기가 비트 경계를 알도록 프레임 사이에 알려진 비트 패턴(동기 비트)을 넣으며, 이는 오버헤드다.

<div class="callout callout--def" data-label="정의">

<mark>**단점**</mark>은 버스트 트래픽에서 비는 슬롯이 낭비된다는 것이다.

</div>

통계적 TDM은 활성 사용자에게만 슬롯을 동적으로 할당한다. 출력 링크 용량이 입력 용량의 합보다 작아도 되지만 슬롯마다 수신자 주소가 필요해 헤더 오버헤드와 복잡도가 생긴다. 대역폭 효율과 헤더 오버헤드의 맞교환이다. Ethernet과 패킷 망이 이 계열이다.

<p class="source">근거: dc-07, Synchronous TDM, Statistical TDM 구간</p>

### 대역 확산, CDM, OFDM

CDM을 파티 대화에 비유하면 이렇다. 한 방에서 여러 사람이 서로 다른 언어로 동시에 말해도, 한 언어만 아는 사람은 자기 언어의 말만 알아듣고 나머지는 잡음으로 여긴다. 직교 코드가 "언어"에 해당하고 내적은 "그 언어를 아는지 확인하는 과정"이다. 칩 시퀀스 코드를 구하는 대표 방법이 Walsh 표다.

2x2 기본형 $W_2 = \begin{bmatrix}+1 & +1\\ +1 & -1\end{bmatrix}$에서 시작해 $W_4 = \begin{bmatrix}W_2 & W_2\\ W_2 & -W_2\end{bmatrix}$처럼 규칙적으로 키우면 모든 행이 서로 직교한다.

<div class="callout callout--def" data-label="정의">

<mark>**대역 확산**</mark>은 대역폭 $B$의 신호를 더 넓은 $B_{ss}$에 퍼뜨려 보내는 것으로, 대역 활용과 도청, 재밍 방지를 노린다. FHSS는 의사 난수 패턴으로 주파수를 이리저리 뛰어 좁은 대역 간섭에 강하다(예: Bluetooth). DSSS는 모든 신호를 같은 대역에 퍼뜨리되 서로 다른 고속 확산 코드를 써서 수신기가 같은 코드로 복원한다.

</div>

CDM에서는 각 송신자에게 칩 시퀀스 $C_i$(길이 $N$)를 주고 서로 직교하게 만든다. 즉 $C_i\cdot C_j = 0\ (i\ne j)$, $C_i\cdot C_i = N$. <mark>전송 신호</mark>는 $S = d_1C_1 + d_2C_2 + \cdots$이고, 수신기는 $d_i = \dfrac{S\cdot C_i}{N}$로 복원한다.

비트 1은 $+1$, 비트 0은 $-1$로 두고, 송신하지 않는 국은 0으로 본다.

OFDM은 채널을 아주 많은 좁은 부반송파로 나눈 현대판 FDM이다. 부반송파끼리 직교해서 겹쳐도 간섭하지 않는다. 한 부반송파의 정점이 이웃의 영점(null)과 일치하므로 보호 대역이 필요 없고 스펙트럼 효율이 높다. Wi-Fi와 LTE, 5G가 쓴다.

<p class="source">근거: dc-07, Spread Spectrum, CDM, OFDM 구간</p>

<aside class="supplement">

**보충 설명.** CDM 복원이 되는 이유는 내적의 선형성이다. $S\cdot C_1 = d_1(C_1\cdot C_1) + d_2(C_2\cdot C_1) = d_1N + 0$이므로 상대방 항이 사라진다. 코드가 직교하지 않으면 $d_2$의 항이 남아 간섭이 된다.

</aside>

## 풀이 예제

### 예제 1: FDM <mark>대역폭</mark>

<div class="callout callout--ex" data-label="풀이">

1. 각 100 kHz인 채널 6개를 10 kHz 보호 대역으로 분리: 채널 $6\times100 = 600$ kHz, 보호 대역은 채널 사이 5곳이라 $5\times10 = 50$ kHz. 최소 링크 대역폭은 650 kHz.
2. 전체 240 kHz를 4명이 보호 대역 6 kHz로 나누면 보호 대역 3곳이 $18$ kHz, 사용 가능 대역은 $240 - 18 = 222$ kHz, 사용자당 $55.5$ kHz.

</div>

### 예제 2: <mark>동기식</mark> TDM

<div class="callout callout--ex" data-label="풀이">

200 kbps 채널 4개를 슬롯당 3비트로 합친다.

1. 프레임 크기: $4\times3 = 12$비트.
2. 한 채널이 초당 $200000/3 \approx 66667$개의 슬롯을 만들므로 프레임율은 약 $66{,}667$ 프레임/초.
3. 프레임 지속 시간: $1/66667 = 15\ \mu s$.
4. 출력 비트율: $4\times200 = 800$ kbps, 비트 지속 시간 $= 1/(8\times10^5) = 1.25\ \mu s$.
5. 프레임마다 동기 비트 1개를 추가하면 프레임은 13비트이고 프레임율은 그대로이므로 출력 비트율은 $13\times66667 \approx 866.7$ kbps다.

</div>

### 예제 3: <mark>통계적</mark> TDM의 이점

<div class="callout callout--ex" data-label="풀이">

입력 10개가 각 10 kbps로 시간의 20%만 활성이다.

1. 동기식 TDM은 항상 $10\times10 = 100$ kbps가 필요하다.
2. 평균 부하는 $10\times10\times0.2 = 20$ kbps이므로 통계적 TDM은 30 kbps 정도의 링크로도 감당한다. 단, 동시에 활성인 입력이 많아지면 지연이나 손실이 생길 수 있다.

</div>

### 예제 4: CDM <mark>합성</mark>과 복원

<div class="callout callout--ex" data-label="풀이">

코드 $C_A = [+1,-1,-1,+1]$, $C_B = [+1,+1,-1,-1]$ (내적 $1-1+1-1 = 0$이라 직교). A는 비트 0, B는 비트 1을 보낸다.

1. $d_A = -1$, $d_B = +1$이므로 $S = -C_A + C_B = [-1,+1,+1,-1] + [+1,+1,-1,-1] = [0,+2,0,-2]$.
2. A 복원: $S\cdot C_A / 4 = (0 -2 +0 -2)/4 = -1$이므로 비트 0.
3. B 복원: $S\cdot C_B / 4 = (0 +2 +0 +2)/4 = +1$이므로 비트 1.

</div>

<p class="source">근거: dc-07, FDM, TDM, CDM 예제 유형. 코드와 숫자는 새로 만든 값이다</p>

### 예제 5: FDM 주파수 배치와 동기식 TDM 프레임 (과제 유형)

<div class="callout callout--ex" data-label="풀이">

1. 각 60 kHz인 신호 5개를 보호 대역 8 kHz로 FDM 한다. 스펙트럼은 100 kHz에서 시작한다.
   - 최소 대역폭: $5\times60 + 4\times8 = 332$ kHz.
   - 배치(kHz): 채널 1은 100~160, 보호 160~168, 채널 2는 168~228, 보호 228~236, 채널 3은 236~296, 보호 296~304, 채널 4는 304~364, 보호 364~372, 채널 5는 372~432.
   - 확인: 끝 주파수 432는 시작 100에 대역폭 332를 더한 값과 같다.
2. 동기식 TDM에서 6개 입력이 각각 90 kbps이고 슬롯이 3비트이다.
   - 프레임 크기: $6\times3 = 18$비트.
   - 프레임율: $90000/3 = 30000$ 프레임/초, 프레임 지속 시간 $1/30000 \approx 33.3\ \mu s$.
   - 출력 비트율: $30000\times18 = 540$ kbps.
   - 프레임마다 동기 비트 2개를 더하면 프레임은 20비트이고 출력은 $30000\times20 = 600$ kbps. 프레임율은 그대로다.

</div>

<p class="source">근거: dc-23, dc-24, HW2의 FDM 배치와 동기식 TDM 문제 유형. 수치는 새로 정했고 해설의 값(최소 대역폭 350 kHz, 프레임율 40,000/s, 320 kbps와 360 kbps)도 직접 재계산해 맞음을 확인했다</p>

### 예제 6: 통계적 TDM의 주소 오버헤드

<div class="callout callout--ex" data-label="풀이">

통계적 TDM에서 슬롯마다 데이터 64비트와 주소 8비트가 들어간다.

1. 슬롯 효율은 $64/72 \approx 88.9\%$다.
2. 입력 10개가 각각 10 kbps이고 시간의 20%만 활성이면 평균 데이터량은 $10\times10\times0.2 = 20$ kbps다.
3. 주소 오버헤드를 포함한 링크 필요량은 $20\times 72/64 = 22.5$ kbps다. 동기식 TDM(100 kbps)에 비해 훨씬 적다.
4. 실제 링크는 순간적인 몰림을 흡수하려고 이보다 여유를 둔다. 여유가 부족하면 큐 지연과 손실이 생긴다.

</div>

### 예제 7: 세 국의 CDM

<div class="callout callout--ex" data-label="풀이">

Walsh 행 $C_1 = [+1,-1,+1,-1]$, $C_2 = [+1,+1,-1,-1]$, $C_3 = [+1,-1,-1,+1]$을 쓴다. 국 1은 비트 1, 국 2는 비트 0, 국 3은 침묵한다.

1. 합성 신호: $S = (+1)C_1 + (-1)C_2 + 0\cdot C_3 = [1,-1,1,-1] + [-1,-1,1,1] = [0,-2,2,0]$.
2. 국 1 복원: $S\cdot C_1 = 0 + 2 + 2 + 0 = 4$, $4/4 = +1$이므로 비트 1.
3. 국 2 복원: $S\cdot C_2 = 0 - 2 - 2 + 0 = -4$, $-4/4 = -1$이므로 비트 0.
4. 국 3 확인: $S\cdot C_3 = 0 + 2 - 2 + 0 = 0$이므로 송신하지 않았다.
5. 세 코드가 모두 서로 직교하므로 세 국의 신호가 섞여도 따로 복원된다.

</div>

### 예제 8: OFDM의 부반송파

<div class="callout callout--ex" data-label="풀이">

20 MHz 채널을 부반송파 간격 312.5 kHz로 나눈다.

1. 부반송파 수 $= 20\,\text{MHz}/312.5\,\text{kHz} = 64$개.
2. 부반송파 간격의 역수가 심볼 지속 시간이므로 $1/312.5\,\text{kHz} = 3.2\ \mu s$.
3. 모든 부반송파가 직교하므로 겹쳐 있어도 보호 대역 없이 간섭하지 않는다. FDM과 같은 대역폭이라면 보호 대역 낭비가 없어 더 많은 데이터를 실을 수 있다.
4. 부반송파마다 BPSK부터 64-QAM까지 서로 다른 변조를 쓸 수 있어 채널 상태가 나쁜 부반송파는 낮은 차수를 쓴다.

</div>

<p class="source">근거: dc-07, FDM, TDM, CDM, OFDM 확장 예제. 수치와 코드는 새로 설정</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>보호 대역 개수</mark>**: 채널이 $n$개이면 보호 대역은 $n-1$개다.
- **<mark>TDM 프레임율</mark>**: 프레임율은 한 입력 채널의 슬롯 생성 속도로 구하지, 출력 비트율로 바로 나누는 것이 아니다. 출력 비트율을 프레임 크기로 나누면 같은 값이 나온다.
- **<mark>동기 비트의 효과</mark>**: 프레임 크기가 커질 뿐 프레임율은 변하지 않아 출력 비트율이 올라간다.
- **<mark>CDM 복원</mark>**: 내적을 $N$으로 나누는 것을 잊거나, 비트 0을 $0$이 아니라 $-1$로 써야 한다.
- **WDM의 분류**: 빛을 쓰지만 분류는 아날로그 다중화다.
- **통계적 TDM의 출력 용량**: 입력 합보다 작게 잡아도 되지만 평균 부하가 용량을 넘으면 큐가 영구히 쌓인다.
- **CDM 코드의 직교 조건**: 서로 다른 코드의 내적이 0이어야 한다. 단순히 서로 다르다고 직교가 아니다.

</div>

<aside class="supplement">

**보충 설명.** 동기식 TDM에서 슬롯이 작을수록 지연이 줄고, 슬롯이 클수록 동기와 헤더 비율이 낮아 효율이 오른다. 슬롯 크기 선택도 일종의 맞교환이다.

</aside>

## 핵심 요약

- FDM과 WDM은 주파수와 파장을, TDM은 시간을, CDM은 <mark>직교 코드</mark>를 나눈다.
- FDM <mark>최소</mark> 대역폭은 채널 합에 보호 대역 $(n-1)$개를 더한 값이다.
- 동기식 TDM의 출력 속도는 입력 합이고, 통계적 TDM은 유휴 슬롯을 없애는 대신 <mark>주소 헤더</mark>를 둔다.
- CDM은 $d_i = S\cdot C_i/N$으로 복원하고, OFDM은 직교 부반송파로 <mark>보호 대역</mark>을 없앤다.
