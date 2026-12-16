---
title: L04 최대 전송률
subject: data-comm
order: 4
summary: 감쇠, 잡음, dB, SNR을 이해하고 Nyquist와 Shannon 공식으로 최대 전송률을 단계별로 계산한다.
coverage: mixed
sources:
  - { id: dc-04, pages: "1-33" }
  - { id: dc-21 }
---

## 이 단원에서 배울 것

- 감쇠, 왜곡, 잡음의 차이를 구분하고 dB로 전력비와 SNR을 변환할 수 있다.
- Nyquist 공식으로 잡음 없는 채널의 최대 비트율과 필요한 신호 레벨 수를 계산할 수 있다.
- Shannon 공식과 Nyquist 공식을 순서대로 써서 현실적인 전송 설계를 완성할 수 있다.

## 핵심 개념: 전송 속도의 천장

### 전송 장애와 dB

완벽한 매체는 없어서 도착한 신호는 보낸 신호와 다르다. 원인은 세 가지다.

- **감쇠**: 저항 때문에 신호 에너지가 줄어드는 것. 증폭기로 보상한다.
- **왜곡**: 서로 다른 푸리에 성분이 다른 속도로 달려 파형이 변하는 것.
- **잡음**: 송신기 이외의 열잡음, 유도 잡음, 누화(crosstalk) 같은 원치 않는 에너지.

에너지의 손실과 이득은 데시벨로 측정한다. 입력 전력 $P_1$, 출력 전력 $P_2$일 때

$$
\mathrm{dB} = 10\log_{10}\frac{P_2}{P_1}
$$

이다. 손실이면 음수가 된다. 신호 대 잡음비(SNR)는 신호 전력 $S$와 잡음 전력 $N$의 비 $S/N$이고, 데시벨로는 $\mathrm{SNR_{dB}} = 10\log_{10}(S/N)$이다. SNR이 높으면 수신기가 0과 1을 쉽게 구별하고, 낮으면 비트 판정 오류가 늘어난다.

<p class="source">근거: dc-04, Transmission Impairment와 SNR 구간</p>

### 기저대역과 통과대역

디지털 신호는 무한 대역폭을 가진 합성 신호다. 저역 통과 채널에서 베이스밴드 전송을 하려면 채널이 매우 넓어야 하고, 필요한 대역폭은 비트율에 비례한다. 채널이 특정 주파수 대역만 통과시키는 통과대역(bandpass) 채널이면 디지털 신호를 직접 보낼 수 없고 아날로그 신호로 바꿔야 한다(6강).

<p class="source">근거: dc-04, Baseband Transmission, Passband Channel 구간</p>

### 기호율, Nyquist, Shannon

한 기호(심볼)가 담는 비트는 신호 레벨 수 $V$에 대해 $\log_2 V$이다. 초당 기호 수가 보율(baud rate)이고 초당 비트 수가 비트율이다. 레벨이 많을수록 레벨 간격이 좁아져 오류 확률이 커진다.

![Nyquist 무잡음 채널 한계와 Shannon 잡음 채널 용량(SNR) 비교 곡선](../../../assets/chapters/data-comm/04-max-data-rate.svg)

**Nyquist (잡음 없는 채널)**: 대역폭 $B$ Hz, 신호 레벨 $V$이면 최대 비트율은

$$
C = 2B\log_2 V\ \text{bps}
$$

**Shannon (잡음 있는 채널)**: 레벨을 아무리 늘려도 잡음이 한계를 만든다.

$$
C = B\log_2(1 + \mathrm{SNR})\ \text{bps}
$$

여기서 SNR은 dB가 아닌 선형 비율이다. SNR이 0에 가까우면 $\log_2(1) = 0$이므로 용량이 0이다. 더 빠르게 보내려면 대역폭을 늘리거나 SNR을 개선해야 한다.

<p class="source">근거: dc-04, Data Rate Limits, Nyquist's Theorem, Shannon's Theorem 구간</p>

### 성능 지표

대역폭(bps)은 이론상 최대 속도, 처리량(throughput)은 실제로 목적지에 전달되는 속도이고 처리량은 대역폭 이하다. 종단 지연은 네 항의 합이다.

$$
\text{지연} = \text{전파} + \text{전송} + \text{큐잉} + \text{처리}
$$

전파 지연은 거리를 전파 속도로, 전송 지연은 데이터 크기를 비트율로 나눈 값이다. 대역폭-지연 곱(BDP)은 링크를 가득 채우는 비트 수다.

<p class="source">근거: dc-04, Performance Measurements 구간</p>

<aside class="supplement">

**보충 설명.** 계산 절차를 고정해 두면 실수가 줄어든다. (1) 단위 정리: kHz, MHz를 Hz로. (2) SNR이 dB로 주어지면 $S/N = 10^{\mathrm{dB}/10}$로 선형 변환. (3) Shannon으로 상한 계산. (4) 상한보다 낮은 목표 속도를 정하고 Nyquist로 레벨 수를 역산. (5) 레벨 수는 2의 거듭제곱으로 올림.

</aside>

## 풀이 예제

### 예제 1: Nyquist

1. 대역폭 4000 Hz, 레벨 8인 잡음 없는 채널: $C = 2 \times 4000 \times \log_2 8 = 8000 \times 3 = 24000$ bps.
2. 대역폭 15 kHz에서 90 kbps를 내려면: $90000 = 2 \times 15000 \times \log_2 V$, $\log_2 V = 3$, $V = 8$ 레벨.
3. 같은 대역폭에서 레벨을 8에서 16으로 늘리면 비트 수가 3에서 4로 늘어 $120$ kbps가 되지만 레벨 간격은 좁아진다.

### 예제 2: Shannon과 dB

1. 대역폭 2 MHz, SNR 30 dB: $S/N = 10^{30/10} = 1000$. $C = 2\times10^6 \times \log_2(1001)$.
2. $\log_2 1001 \approx 9.967$이므로 $C \approx 19.93$ Mbps.
3. 전력이 10 mW에서 0.5 mW로 줄었다면 $10\log_{10}(0.5/10) = 10\log_{10}0.05 \approx -13.01$ dB 손실이다.

### 예제 3: 두 공식 결합

대역폭 500 kHz, SNR 15 dB 채널에서 현실적인 전송 속도와 레벨 수를 정하라.

1. $S/N = 10^{1.5} \approx 31.62$.
2. Shannon 상한: $C = 5\times10^5 \times \log_2(32.62) \approx 5\times10^5 \times 5.03 \approx 2.51$ Mbps.
3. 상한보다 낮은 2 Mbps를 목표로 한다.
4. Nyquist: $2\times10^6 = 2 \times 5\times10^5 \times \log_2 V$, $\log_2 V = 2$, $V = 4$레벨.

### 예제 4: 지연과 BDP

1. 거리 3000 km, 전파 속도 $2\times10^8$ m/s: 전파 지연 $= 3\times10^6 / 2\times10^8 = 15$ ms.
2. 프레임 12,000비트, 링크 10 Mbps: 전송 지연 $= 12000 / 10^7 = 1.2$ ms.
3. 100 Mbps 링크에서 BDP $= 10^8 \times 0.015 = 1.5\times10^6$비트(약 187.5 KB).

<p class="source">근거: dc-04, Nyquist, Shannon, Performance Measurements 구간. 예제의 숫자는 새로 만든 값이다</p>

### 예제 5: 두 부대역을 함께 쓰는 설계 (과제 유형)

부대역 A는 $B_1 = 150$ kHz, SNR 30 dB이고 부대역 B는 $B_2 = 250$ kHz, SNR 20 dB이다. 두 부대역은 같은 신호 레벨 수 $L$을 쓰며 수신기는 $L \in \{2, 4, 8, 16\}$을 지원한다.

1. 선형 SNR: $10^{3} = 1000$, $10^{2} = 100$.
2. Shannon 합: $C = 150000\log_2 1001 + 250000\log_2 101 \approx 150000\times9.9672 + 250000\times6.6582 \approx 1.495 + 1.665 = 3.16$ Mbps.
3. $L = 8$일 때 Nyquist (총 대역폭 400 kHz): $R_N = 2\times400000\times\log_2 8 = 2.4$ Mbps.
4. 달성 가능한 최대 속도는 둘 중 작은 값이므로 2.4 Mbps이고 Nyquist가 병목이다.
5. 목표 2.0 Mbps에 필요한 최소 레벨 수: $\log_2 L \ge 2.0\times10^6 / (2\times400000) = 2.5$, $L \ge 2^{2.5} \approx 5.66$. 지원 값 중 $L = 8$. $L=4$는 1.6 Mbps로 모자란다. Shannon 상한 3.16 Mbps보다 작으므로 허용된다.

<p class="source">근거: dc-21, HW1 해설의 부대역과 Nyquist, Shannon 결합 풀이의 절차. 수치는 새로 정했고, 해설의 원래 값(3.6543 Mbps, 2.4 Mbps, L=16)도 직접 재계산해 맞음을 확인했다</p>

## 자주 틀리는 부분

- **SNR을 dB 그대로 대입**: Shannon 공식에는 선형 비율을 넣는다. 30 dB는 30이 아니라 1000이다.
- **Nyquist에서 2를 빠뜨림**: 최대 비트율은 $B\log_2 V$가 아니라 $2B\log_2 V$이다.
- **Shannon에는 레벨이 없다**: Shannon 용량은 레벨 수와 무관한 이론적 상한이다. 레벨은 Nyquist 단계에서 정한다.
- **레벨 수는 정수 거듭제곱**: 계산값이 3.2 같은 값이면 4로 올림한다.
- **처리량과 대역폭**: 처리량이 대역폭보다 클 수는 없다.

<p class="source">근거: dc-04, Nyquist와 Shannon 예제 구간</p>

## 핵심 요약

- 전송 장애는 감쇠, 왜곡, 잡음이고 dB는 $10\log_{10}(P_2/P_1)$이다.
- Nyquist는 $C = 2B\log_2 V$(잡음 없음), Shannon은 $C = B\log_2(1+\mathrm{SNR})$(잡음 있음)이다.
- 설계는 Shannon으로 상한을 구하고 낮은 목표를 잡은 뒤 Nyquist로 레벨 수를 역산한다.
- 지연은 전파, 전송, 큐잉, 처리의 합이고 BDP는 링크를 채우는 비트 수다.

