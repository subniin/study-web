---
title: 최대 전송률
subject: data-comm
order: 4
summary: 감쇠, 잡음, dB, SNR을 이해하고 Nyquist와 Shannon 공식으로 최대 전송률을 단계별로 계산한다.
coverage: mixed
sources:
  - { id: dc-04, pages: "1-33" }
  - { id: dc-21 }
---

## 이 단원에서 배울 것

- <mark>감쇠</mark>, 왜곡, 잡음의 차이를 구분하고 dB로 전력비와 SNR을 변환할 수 있다.
- Nyquist 공식으로 <mark>잡음</mark> 없는 채널의 최대 비트율과 필요한 신호 레벨 수를 계산할 수 있다.
- Shannon 공식과 Nyquist 공식을 순서대로 써서 현실적인 <mark>전송 설계</mark>를 완성할 수 있다.

## 핵심 개념: 전송 속도의 천장

### 전송 장애와 dB

왜 로그 단위를 쓸까? 신호 전력은 수십 배에서 수십억 배까지 넓게 변하므로 선형 눈금으로는 다루기 불편하다. 로그를 쓰면 곱셈이 덧셈으로 바뀌어, 케이블 손실과 증폭기 이득이 여러 구간에 걸쳐 있을 때 각 구간의 dB 값을 그냥 더하면 된다. 어림 기준 몇 개를 외워 두면 계산이 쉽다.

| 전력비 | dB |
|---|---|
| 1배 | 0 dB |
| 2배 | 약 +3 dB |
| 10배 | +10 dB |
| 100배 | +20 dB |
| 1,000배 | +30 dB |
| 0.5배 | 약 -3 dB |
| 0.1배 | -10 dB |

세 장애의 구분도 분명히 해 두자. 감쇠는 신호가 약해지는 것이므로 증폭하면 해결되지만, 잡음은 신호와 함께 증폭되므로 증폭만으로는 SNR이 좋아지지 않는다. 왜곡은 신호가 모양이 바뀌는 것이며 주파수마다 속도가 다른 매체에서 생긴다.

완벽한 매체는 없어서 도착한 신호는 보낸 신호와 다르다. 원인은 세 가지다.

- <mark>감쇠</mark>: 저항 때문에 신호 에너지가 줄어드는 것. 증폭기로 보상한다.
- <mark>왜곡</mark>: 서로 다른 푸리에 성분이 다른 속도로 달려 파형이 변하는 것.
- <mark>잡음</mark>: 송신기 이외의 열잡음, 유도 잡음, 누화(crosstalk) 같은 원치 않는 에너지.

<div class="callout callout--key" data-label="공식">

에너지의 손실과 이득은 데시벨로 측정한다. 입력 전력 $P_1$, 출력 전력 $P_2$일 때

$$
\mathrm{dB} = 10\log_{10}\frac{P_2}{P_1}
$$

</div>

이다. 손실이면 음수가 된다. 신호 대 잡음비(SNR)는 신호 전력 $S$와 잡음 전력 $N$의 비 $S/N$이고, 데시벨로는 $\mathrm{SNR_{dB}} = 10\log_{10}(S/N)$이다. SNR이 높으면 수신기가 0과 1을 쉽게 구별하고, 낮으면 비트 판정 오류가 늘어난다.

<p class="source">근거: dc-04, Transmission Impairment와 SNR 구간</p>

### 기저대역과 통과대역

기저대역은 라디오 방송국 이전의 시대에 전선으로 직접 신호를 보내는 방식에 비유할 수 있다. 구리선은 0 Hz 근처부터 통과시키므로 디지털 파형 그대로 보낼 수 있다. 반면 무선이나 케이블 TV는 여러 방송이 함께 쓰므로 각자 할당된 주파수 구간(통과대역)에만 신호를 실어야 한다. 이때는 디지털 비트를 해당 구간의 주파수 신호로 옮기는 변조가 필수다.

디지털 신호는 무한 대역폭을 가진 합성 신호다. 저역 통과 채널에서 베이스밴드 전송을 하려면 채널이 매우 넓어야 하고, 필요한 대역폭은 비트율에 비례한다. 채널이 특정 주파수 대역만 통과시키는 통과대역(bandpass) 채널이면 디지털 신호를 직접 보낼 수 없고 아날로그 신호로 바꿔야 한다(6강).

<p class="source">근거: dc-04, Baseband Transmission, Passband Channel 구간</p>

### 기호율, Nyquist, Shannon

세 개념을 정리하고 비교하자.

| 개념 | 단위 | 정의 | 변하는 요인 |
|---|---|---|---|
| 보율(baud) | 기호/초 | 초당 신호 변화 횟수 | 대역폭이 상한을 정함 |
| 비트율 | bps | 초당 전송 비트 | 보율 × 기호당 비트 수 |
| 기호당 비트 수 | 비트 | $\log_2 V$ | 신호 레벨 수 $V$ |

Nyquist의 뜻은 "대역폭 $B$인 채널에서는 초당 $2B$번까지만 신호를 구별해서 보낼 수 있다"는 것이다. 그보다 빨리 바꾸면 기호들이 서로 겹쳐 구별되지 않는다(기호 간 간섭). 기호율에 한계가 있으므로 비트율을 올리려면 기호당 비트 수를 늘려야 한다. 그러나 레벨을 늘리면 인접 레벨 사이 전압 차가 줄고, 잡음이 있으면 판정이 틀린다.

Shannon은 이 균형이 어디서 끊기는지 SNR로 알려 주는 상한이다.

| 구분 | Nyquist | Shannon |
|---|---|---|
| 채널 | 잡음 없음 | 잡음 있음 |
| 식 | $C = 2B\log_2 V$ | $C = B\log_2(1+\mathrm{SNR})$ |
| 입력 변수 | 대역폭, 레벨 수 | 대역폭, SNR |
| 의미 | 주어진 레벨로 달성 가능한 최대 | 어떤 부호화로도 넘을 수 없는 상한 |
| 설계에서의 용도 | 레벨 수 역산 | 가능성 판단 |

신호 레벨이 $V$개이면 한 기호(심볼)가 담는 비트는 $\log_2 V$이다. 초당 기호 수가 보율(baud rate)이고 초당 비트 수가 비트율이다. 레벨이 많을수록 레벨 간격이 좁아져 오류 확률이 커진다.

<figure class="viz" data-viz="graph">
<p class="viz-title">그림. SNR이 커질 때 채널 용량(Shannon)</p>
<div class="viz-stage viz-plot">
<svg viewBox="0 0 400 256" role="img" aria-labelledby="v1-t" aria-describedby="v1-d" focusable="false">
<title id="v1-t">SNR에 따른 Shannon 용량 그래프</title>
<desc id="v1-d">대역폭 3kHz와 6kHz에서 SNR이 0dB에서 40dB로 커질 때 용량 C=B log2(1+SNR)이 완만하게 늘어난다. 6kHz 곡선이 3kHz 곡선의 정확히 2배다. 40dB에서 3kHz는 약 39.9kbps, 6kHz는 약 79.7kbps다.</desc>
<line class="g-grid" x1="40" y1="216" x2="388" y2="216"/>
<line class="g-grid" x1="40" y1="116" x2="388" y2="116"/>
<line class="g-grid" x1="40" y1="16" x2="388" y2="16"/>
<polyline class="g-axis" points="40,16 40,216 388,216"/>
<polyline class="g-s1" points="40,208.5 57.4,205.7 74.8,202.4 92.2,198.6 109.6,194.5 127,190.1 144.4,185.5 161.8,180.7 179.2,175.9 196.6,171 214,166.1 231.4,161.1 248.8,156.2 266.2,151.2 283.6,146.2 301,141.3 318.4,136.3 335.8,131.3 353.2,126.3 370.6,121.3 388,116.4"/>
<polyline class="g-s2" points="40,201 57.4,195.5 74.8,188.8 92.2,181.3 109.6,173 127,164.1 144.4,154.9 161.8,145.4 179.2,135.7 196.6,126 214,116.1 231.4,106.3 248.8,96.3 266.2,86.4 283.6,76.5 301,66.5 318.4,56.5 335.8,46.6 353.2,36.6 370.6,26.7 388,16.7"/>
<text class="g-tick" x="34" y="220" text-anchor="end">0</text>
<text class="g-tick" x="34" y="120" text-anchor="end">40</text>
<text class="g-tick" x="34" y="20" text-anchor="end">80</text>
<text class="g-tick" x="40" y="236" text-anchor="middle">0</text>
<text class="g-tick" x="127" y="236" text-anchor="middle">10</text>
<text class="g-tick" x="214" y="236" text-anchor="middle">20</text>
<text class="g-tick" x="301" y="236" text-anchor="middle">30</text>
<text class="g-tick" x="388" y="236" text-anchor="middle">40</text>
<text class="g-label" x="46" y="10">C (kbps)</text>
<text class="g-label" x="388" y="254" text-anchor="end">SNR (dB)</text>
</svg>
<ul class="viz-legend">
<li><i class=""></i>B = 3 kHz</li>
<li><i class="s2"></i>B = 6 kHz</li>
</ul>
</div>
<details>
<summary>그래프 값을 표로 보기</summary>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th>SNR (dB)</th><th>0</th><th>10</th><th>20</th><th>30</th><th>40</th></tr></thead><tbody>
<tr><th>B = 3 kHz</th><td>3</td><td>10.38</td><td>19.97</td><td>29.9</td><td>39.86</td></tr>
<tr><th>B = 6 kHz</th><td>6</td><td>20.76</td><td>39.95</td><td>59.8</td><td>79.73</td></tr>
</tbody></table></div>
</details>
<figcaption>C = Blog2(1+SNR). 대역폭은 용량에 비례하고, SNR은 로그로만 영향을 준다. SNR이 10dB 늘어도 용량은 같은 비율로 늘지 않는다.</figcaption>
</figure>

<div class="callout callout--key" data-label="공식">

<mark>Nyquist (잡음 없는 채널)</mark>: 대역폭 $B$ Hz, 신호 레벨 $V$이면 최대 비트율은

$$
C = 2B\log_2 V\ \text{bps}
$$

</div>

<div class="callout callout--key" data-label="공식">

<dfn>Shannon (잡음 있는 채널)</dfn>: 레벨을 아무리 늘려도 잡음이 한계를 만든다.

$$
C = B\log_2(1 + \mathrm{SNR})\ \text{bps}
$$

</div>

여기서 SNR은 dB가 아닌 선형 비율이다. SNR이 0에 가까우면 $\log_2(1) = 0$이므로 용량이 0이다. 더 빠르게 보내려면 대역폭을 늘리거나 SNR을 개선해야 한다.

<p class="source">근거: dc-04, Data Rate Limits, Nyquist's Theorem, Shannon's Theorem 구간</p>

### 성능 지표

대역폭(bps)은 이론상 최대 속도, 처리량(throughput)은 실제로 목적지에 전달되는 속도이고 처리량은 대역폭 이하다. 종단 지연은 네 항의 합이다.

$$
\text{지연} = \text{전파} + \text{전송} + \text{큐잉} + \text{처리}
$$

전파 지연은 거리를 전파 속도로, 전송 지연은 데이터 크기를 비트율로 나눈 값이다. 대역폭-지연 곱(BDP)은 링크를 가득 채우는 비트 수다.

성능 지표를 도로에 비유하면 대역폭은 차선 수(통과 가능한 최대 차량 수), 처리량은 실제로 통과한 차량 수, 지연은 한 대가 출발점에서 도착점까지 걸리는 시간이다. 차선이 많아도(대역폭이 커도) 거리가 멀면(전파 지연이 길면) 도착은 늦다. BDP는 "도로가 가득 찼을 때 도로 위에 있는 차의 수"에 해당한다.

송신자가 응답을 기다리지 않고 보내려면 BDP만큼의 비트를 한꺼번에 내보내야 링크를 낭비하지 않는다.

<p class="source">근거: dc-04, Performance Measurements 구간</p>

<aside class="supplement">

**보충 설명.** 계산 절차를 고정해 두면 실수가 줄어든다. (1) 단위 정리: kHz, MHz를 Hz로. (2) SNR이 dB로 주어지면 $S/N = 10^{\mathrm{dB}/10}$로 선형 변환. (3) Shannon으로 상한 계산. (4) 상한보다 낮은 목표 속도를 정하고 Nyquist로 레벨 수를 역산. (5) 레벨 수는 2의 거듭제곱으로 올림.

</aside>

## 풀이 예제

### 예제 1: Nyquist

<div class="callout callout--ex" data-label="풀이">

1. 대역폭 4000 Hz, 레벨 8인 잡음 없는 채널: $C = 2 \times 4000 \times \log_2 8 = 8000 \times 3 = 24000$ bps.
2. 대역폭 15 kHz에서 90 kbps를 내려면: $90000 = 2 \times 15000 \times \log_2 V$, $\log_2 V = 3$, $V = 8$ 레벨.
3. 같은 대역폭에서 레벨을 8에서 16으로 늘리면 비트 수가 3에서 4로 늘어 $120$ kbps가 되지만 레벨 간격은 좁아진다.

</div>

### 예제 2: Shannon과 dB

<div class="callout callout--ex" data-label="풀이">

1. 대역폭 2 MHz, SNR 30 dB: $S/N = 10^{30/10} = 1000$. $C = 2\times10^6 \times \log_2(1001)$.
2. $\log_2 1001 \approx 9.967$이므로 $C \approx 19.93$ Mbps.
3. 전력이 10 mW에서 0.5 mW로 줄었다면 $10\log_{10}(0.5/10) = 10\log_{10}0.05 \approx -13.01$ dB 손실이다.

</div>

### 예제 3: 두 <mark>공식 결합</mark>

<div class="callout callout--ex" data-label="풀이">

대역폭 500 kHz, SNR 15 dB 채널에서 현실적인 전송 속도와 레벨 수를 정하라.

1. $S/N = 10^{1.5} \approx 31.62$.
2. Shannon 상한: $C = 5\times10^5 \times \log_2(32.62) \approx 5\times10^5 \times 5.03 \approx 2.51$ Mbps.
3. 상한보다 낮은 2 Mbps를 목표로 한다.
4. Nyquist: $2\times10^6 = 2 \times 5\times10^5 \times \log_2 V$, $\log_2 V = 2$, $V = 4$레벨.

</div>

### 예제 4: <mark>지연</mark>과 BDP

<div class="callout callout--ex" data-label="풀이">

1. 거리 3000 km, 전파 속도 $2\times10^8$ m/s: 전파 지연 $= 3\times10^6 / 2\times10^8 = 15$ ms.
2. 프레임 12,000비트, 링크 10 Mbps: 전송 지연 $= 12000 / 10^7 = 1.2$ ms.
3. 100 Mbps 링크에서 BDP $= 10^8 \times 0.015 = 1.5\times10^6$비트(약 187.5 KB).

</div>

### 예제 5: <mark>케이블</mark> 구간의 dB <mark>합산</mark>

<div class="callout callout--ex" data-label="풀이">

신호 전력 2 mW를 150 km 케이블로 보낸다. 케이블 손실은 $0.2$ dB/km이고 50 km마다 이득 +10 dB의 증폭기를 둔다.

1. 50 km 구간 손실: $0.2 \times 50 = 10$ dB.
2. 구간마다 손실 -10 dB와 증폭 +10 dB가 상쇄되어 증폭기 뒤의 전력은 구간 앞과 같다.
3. 증폭기를 2개 쓰고 마지막 50 km에서는 증폭하지 않는다면 총 이득은 $-10 + 10 - 10 + 10 - 10 = -10$ dB다.
4. 선형 값: $10^{-10/10} = 0.1$이므로 수신 전력은 $2 \times 0.1 = 0.2$ mW다. dB를 더한 뒤 마지막에 한 번만 선형으로 변환하면 계산이 쉽다.

</div>

### 예제 6: 전화선의 Shannon 한계

<div class="callout callout--ex" data-label="풀이">

대역폭 3 kHz, SNR 35 dB인 전화선의 이론적 최대 속도를 구한다.

1. 선형 SNR: $10^{35/10} = 10^{3.5} \approx 3162$.
2. $C = 3000 \times \log_2(3163)$. $\log_2 3163 = \ln 3163 / \ln 2 \approx 8.059 / 0.6931 \approx 11.63$.
3. $C \approx 3000 \times 11.63 \approx 34.9$ kbps.
4. 전화선 모뎀이 약 33.6~35 kbps 근처에서 한계를 보인 이유가 이 계산과 맞는다. 이보다 빠르게 하려면 대역폭을 넓히거나 SNR을 높여야 한다.

</div>

<p class="source">근거: dc-04, Nyquist, Shannon, Performance Measurements 구간. 예제의 숫자는 새로 만든 값이다</p>

### 예제 7: 두 부대역을 함께 쓰는 설계 (과제 유형)

<div class="callout callout--ex" data-label="풀이">

부대역 A는 $B_1 = 150$ kHz, SNR 30 dB이고 부대역 B는 $B_2 = 250$ kHz, SNR 20 dB이다. 두 부대역은 같은 신호 레벨 수 $L$을 쓰며 수신기는 $L \in \{2, 4, 8, 16\}$을 지원한다.

1. 선형 SNR: $10^{3} = 1000$, $10^{2} = 100$.
2. Shannon 합: $C = 150000\log_2 1001 + 250000\log_2 101 \approx 150000\times9.9672 + 250000\times6.6582 \approx 1.495 + 1.665 = 3.16$ Mbps.
3. $L = 8$일 때 Nyquist (총 대역폭 400 kHz): $R_N = 2\times400000\times\log_2 8 = 2.4$ Mbps.
4. 달성 가능한 최대 속도는 둘 중 작은 값이므로 2.4 Mbps이고 Nyquist가 병목이다.
5. 목표 2.0 Mbps에 필요한 최소 레벨 수: $\log_2 L \ge 2.0\times10^6 / (2\times400000) = 2.5$, $L \ge 2^{2.5} \approx 5.66$. 지원 값 중 $L = 8$. $L=4$는 1.6 Mbps로 모자란다. Shannon 상한 3.16 Mbps보다 작으므로 허용된다.

</div>

<p class="source">근거: dc-21, HW1 해설의 부대역과 Nyquist, Shannon 결합 풀이의 절차. 수치는 새로 정했고, 해설의 원래 값(3.6543 Mbps, 2.4 Mbps, L=16)도 직접 재계산해 맞음을 확인했다</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>SNR을 dB 그대로 대입</mark>**: Shannon 공식에는 선형 비율을 넣는다. 30 dB는 30이 아니라 1000이다.
- **<mark>Nyquist에서 2를 빠뜨림</mark>**: 최대 비트율은 $B\log_2 V$가 아니라 $2B\log_2 V$이다.
- **<mark>Shannon에는 레벨이 없다</mark>**: Shannon 용량은 레벨 수와 무관한 이론적 상한이다. 레벨은 Nyquist 단계에서 정한다.
- **<mark>레벨 수는 정수 거듭제곱</mark>**: 계산값이 3.2 같은 값이면 4로 올림한다.
- **처리량과 대역폭**: 처리량이 대역폭보다 클 수는 없다.
- **dB 변환에서 10과 20의 혼동**: 전력비는 $10\log_{10}$, 전압이나 전류비는 $20\log_{10}$이다. 이 과목의 SNR 변환은 전력비라 10을 쓴다.
- **보율과 비트율의 동일시**: 한 기호가 여러 비트를 담으면 비트율은 보율보다 크다. 레벨이 2일 때만 같다.

</div>

<p class="source">근거: dc-04, Nyquist와 Shannon 예제 구간</p>

## 핵심 요약

- <mark>전송</mark> 장애는 감쇠, 왜곡, 잡음이고 dB는 $10\log_{10}(P_2/P_1)$이다.
- Nyquist는 $C = 2B\log_2 V$(<mark>잡음 없음</mark>), Shannon은 $C = B\log_2(1+\mathrm{SNR})$(잡음 있음)이다.
- <mark>설계</mark>는 Shannon으로 상한을 구하고 낮은 목표를 잡은 뒤 Nyquist로 레벨 수를 역산한다.
- 지연은 전파, 전송, 큐잉, 처리의 합이고 BDP는 <mark>링크</mark>를 채우는 비트 수다.
