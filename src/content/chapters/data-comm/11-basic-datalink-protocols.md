---
title: 기본 데이터링크 프로토콜
subject: data-comm
order: 11
summary: Utopia에서 정지 대기, ARQ, 1비트 슬라이딩 윈도우까지 단계별로 오류와 흐름을 다루는 방식과 링크 이용률 계산을 익힌다.
coverage: source
sources:
  - { id: dc-11, pages: "1-49" }
  - { id: dc-27 }
---

## 이 단원에서 배울 것

- <mark>오류</mark> 검출만으로는 부족한 세 가지 문제(손상, 분실, 수신 과부하)를 설명할 수 있다.
- Utopia, 정지 대기, 정지 대기 ARQ의 차이와 순서 번호가 필요한 이유를 <mark>설명할</mark> 수 있다.
- 정지 대기의 링크 이용률 $U = 1/(1+2a)$를 계산하고 피기백과 1비트 <mark>슬라이딩 윈도우</mark>를 설명할 수 있다.

## 핵심 개념: 믿을 수 없는 선로 위에서 믿을 수 있게

### 해결할 세 가지 문제

전화 통화를 떠올리면 이 문제의 해법이 직관적이다. 상대의 말이 잡음에 가려 안 들리면 "다시 말해 주세요"라고 되묻고(오류 제어), 상대가 너무 빨리 말하면 "천천히요"라고 요청하며(흐름 제어), 말하는 쪽은 상대가 "네"라고 답할 때까지 기다리다가 대답이 없으면 한 번 더 말한다(타이머와 재전송).

<div class="callout callout--def" data-label="정의">

<mark>**데이터링크 프로토콜**</mark>은 이 자연스러운 대화의 규칙을 기계가 따르도록 규칙으로 쓴 것이다.

</div>

<div class="callout callout--def" data-label="정의">

<mark>**오류 검출**</mark>은 경보를 울릴 뿐이다. 수신기가 송신기에게 상황을 알리고 송신기가 행동해야 한다. 문제는 세 가지다.

</div>

1. 손상된 프레임: CRC가 실패하면 수신기는 조용히 버린다.
2. 프레임이나 ACK의 분실: 피드백이 없으니 송신기가 원인을 알 수 없다.
3. 수신 과부하: 빠른 송신기가 느린 수신기의 유한한 버퍼를 넘치게 한다.

<div class="callout callout--def" data-label="정의">

<mark>**오류 제어**</mark>는 손상이나 분실을 송신기에 알려 재전송하게 하는 일이고, 흐름 제어는 ACK를 받기 전에 보낼 수 있는 양을 제한하는 절차다. 이 장의 가정은 호스트가 죽지 않고, 네트워크 계층은 보낼 패킷이 늘 있으며, 처음에는 한 방향(단방향, simplex)이라는 것이다.

</div>

<div class="callout callout--def" data-label="정의">

<mark>**프레임**</mark>은 종류(kind), 순서 번호(seq), 확인 번호(ack), 정보(info)로 이루어진다. ack는 마지막으로 올바로 받은 프레임의 번호다.

</div>

<p class="source">근거: dc-11, From Error Detection to Reliable Delivery, Basic Transmission and Receipt 구간</p>

### 단방향 프로토콜 세 단계

세 프로토콜이 가정을 하나씩 현실로 가져오는 과정은 다음과 같다.

| 프로토콜 | 채널 | 수신기 | 추가되는 장치 |
|---|---|---|---|
| Utopia | 완벽 | 무한히 빠름 | 없음 |
| 정지 대기 | 완벽 | 느림, 버퍼 유한 | ACK로 흐름 제어 |
| 정지 대기 ARQ(PAR) | 잡음, 분실 | 느림 | 타이머, 재전송, 순서 번호 |

<dfn>프로토콜 1, Utopia</dfn>: 잡음 없는 완벽한 채널과 무한히 빠른 수신기를 가정한다. 송신기는 프레임을 최대한 빨리 내보내고 수신기는 받은 대로 전달한다. ACK, 순서 번호, 흐름 제어가 모두 필요 없다.

<dfn>프로토콜 2, 정지 대기(Stop-and-Wait)</dfn>: 채널은 완벽하지만 수신기의 버퍼와 속도가 유한하다. 송신기가 한 프레임을 보내고 ACK를 기다린 뒤 다음을 보낸다. 수신기가 속도를 조절하는 것이 흐름 제어다.

<dfn>프로토콜 3, PAR/ARQ(정지 대기 ARQ)</dfn>: 채널에 잡음이 있다. 수신기는 올바른 프레임에만 ACK를 보내고, 송신기는 사본을 보관하고 타이머를 켠다. 타이머가 ACK보다 먼저 끝나면 분실로 보고 재전송한다. 타임아웃 간격은 RTT보다 길어야 한다.

| 실패 | 수신기 | 송신기 |
|---|---|---|
| 프레임 손상 | 검사 실패로 폐기 | ACK 없음 |
| 프레임 분실 | 아무것도 모름 | ACK 없음 |
| ACK 손상이나 분실 | 프레임은 정상 수신, 패킷 전달 | ACK 없음 |

세 번째 경우 송신기가 재전송하면 수신기는 중복 패킷을 새 것으로 착각한다. 타임아웃이 너무 짧아 일찍 재전송할 때도 같은 일이 생기고, 늦게 온 ACK를 다음 프레임의 ACK로 오해한다. 그래서 1비트 순서 번호(0, 1)가 필요하다. 수신기는 기대한 번호면 전달하고 번호를 뒤집어 ACK를 보내며, 중복이면 버리고 이전 ACK를 다시 보낸다. 송신기는 현재 번호와 다른 ACK는 무시한다.

<p class="source">근거: dc-11, Simplex Link-Layer Protocols, ARQ, Protocols with Sequence Numbers 구간</p>

### 이용률

이용률 식을 단계별로 읽어 보자. 한 번의 사이클은 (1) 프레임을 선로에 모두 밀어 넣는 시간 $T_f$, (2) 마지막 비트가 수신기에 닿는 시간 $T_p$, (3) ACK가 돌아오는 시간 $T_p$로 이루어진다. 송신기가 실제로 "일하는" 시간은 (1)뿐이고 나머지 $2T_p$는 기다림이다.

그래서 이용률은 일하는 시간의 비율 $T_f/(T_f + 2T_p)$이다. $a = T_p/T_f$는 "전파 지연이 전송 시간의 몇 배인가"를 나타내며, 같은 프레임 크기에서 속도가 빨라질수록 $T_f$가 작아져 $a$가 커지고 이용률이 떨어진다. 속도를 올렸더니 오히려 이용률이 나빠진다는 이 역설은 정지 대기의 한계를 잘 보여 준다.

한 주기는 프레임 전송 시간 $T_f = L/R$과 편도 전파 지연 $T_p = d/v$로 이루어진다. ACK의 전송과 처리 시간은 무시한다. 한 주기 길이는 $T_f + 2T_p$이고

<figure class="viz" data-viz="graph">
<p class="viz-title">그림. 정지 대기 이용률 U와 a</p>
<div class="viz-stage viz-plot">
<svg viewBox="0 0 400 256" role="img" aria-labelledby="v1-t" aria-describedby="v1-d" focusable="false">
<title id="v1-t">정지 대기 이용률 그래프</title>
<desc id="v1-d">a는 전파 시간을 프레임 전송 시간으로 나눈 값이다. a가 0이면 이용률이 1이고, a가 1이면 약 0.33, a가 10이면 약 0.05로 빠르게 떨어진다.</desc>
<line class="g-grid" x1="40" y1="216" x2="388" y2="216"/>
<line class="g-grid" x1="40" y1="116" x2="388" y2="116"/>
<line class="g-grid" x1="40" y1="16" x2="388" y2="16"/>
<polyline class="g-axis" points="40,16 40,216 388,216"/>
<polyline class="g-s1" points="40,16 47,73.2 53.9,104.8 60.9,125 67.8,139 74.8,149.4 81.8,157.2 88.7,163.4 95.7,168.4 102.6,172.6 109.6,176 116.6,179 123.5,181.6 130.5,183.8 137.4,185.6 144.4,187.4 151.4,189 158.3,190.4 165.3,191.6 172.2,192.8 179.2,193.8 186.2,194.8 193.1,195.6 200.1,196.4 207,197.2 214,197.8 221,198.4 227.9,199 234.9,199.6 241.8,200.2 248.8,200.6 255.8,201 262.7,201.6 269.7,202 276.6,202.4 283.6,202.6 290.6,203 297.5,203.4 304.5,203.6 311.4,204 318.4,204.2 325.4,204.6 332.3,204.8 339.3,205 346.2,205.2 353.2,205.4 360.2,205.6 367.1,205.8 374.1,206 381,206.2 388,206.4"/>
<g class="g-mark"><circle cx="74.8" cy="149.3" r="9"/><text x="74.8" y="149.3">1</text></g>
<text class="g-tick" x="34" y="220" text-anchor="end">0</text>
<text class="g-tick" x="34" y="120" text-anchor="end">0.5</text>
<text class="g-tick" x="34" y="20" text-anchor="end">1</text>
<text class="g-tick" x="40" y="236" text-anchor="middle">0</text>
<text class="g-tick" x="109.6" y="236" text-anchor="middle">2</text>
<text class="g-tick" x="179.2" y="236" text-anchor="middle">4</text>
<text class="g-tick" x="248.8" y="236" text-anchor="middle">6</text>
<text class="g-tick" x="318.4" y="236" text-anchor="middle">8</text>
<text class="g-tick" x="388" y="236" text-anchor="middle">10</text>
<text class="g-label" x="46" y="10">이용률 U</text>
<text class="g-label" x="388" y="254" text-anchor="end">a = Tp / Tf</text>
</svg>
<ul class="viz-legend">
<li><i class=""></i>U = 1/(1+2a)</li>
</ul>
<ol class="viz-notes">
<li><b>1</b><span>a=1이면 U=1/3. 링크의 3분의 2는 ACK를 기다리며 논다.</span></li>
</ol>
</div>
<details>
<summary>그래프 값을 표로 보기</summary>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th>a = Tp / Tf</th><th>0</th><th>1</th><th>2</th><th>5</th><th>10</th></tr></thead><tbody>
<tr><th>U = 1/(1+2a)</th><td>1</td><td>0.333</td><td>0.2</td><td>0.091</td><td>0.048</td></tr>
</tbody></table></div>
</details>
<figcaption>U = (1) / (1+2a). 링크가 길거나 빠를수록 a가 커져 정지 대기는 대역폭을 거의 쓰지 못한다.</figcaption>
</figure>

<div class="callout callout--key" data-label="공식">

$$
U = \frac{T_f}{T_f + 2T_p} = \frac{1}{1 + 2a}, \qquad a = \frac{T_p}{T_f}
$$

</div>

이다. 실효 처리량은 $U\times R$이다. $a$가 작은 LAN은 $U\approx1$이지만, $a$가 큰 WAN이나 위성(길고 빠른 링크에 짧은 프레임)은 링크가 거의 놀아 $U\approx0$이다. 정지 대기는 항상 프레임 한 개만 전송 중(in flight)에 둔다.

<p class="source">근거: dc-11, Stop-and-Wait Protocol 이용률과 예제 구간</p>

### 양방향과 1비트 슬라이딩 윈도우

단방향에서는 ACK 채널이 거의 낭비된다. 양방향이면 데이터 프레임에 ACK를 얹어 보내는 피기배킹(piggybacking)이 가능해 헤더와 체크섬 오버헤드가 줄고 수신기 부하도 줄지만, 얹을 데이터를 얼마나 기다릴지가 문제다. ACK 타이머가 끝나면 단독 ACK를 보낸다.

슬라이딩 윈도우에서 송신기는 보낼 수 있는 번호 집합(송신 윈도우), 수신기는 받아도 되는 번호 집합(수신 윈도우)을 유지한다. 송신 윈도우는 프레임을 보내면 위쪽 경계가 늘고 ACK가 오면 아래쪽 경계가 전진한다. 1비트 슬라이딩 윈도우는 윈도우 크기 1에 번호 0과 1을 번갈아 쓰는, 양방향 정지 대기 ARQ다.

프레임 표기는 (seq, ack, packet)이다. 두 쪽이 동시에 시작하면 전송 오류가 없어도 중복이 생기는 비효율이 있지만 정확성은 유지된다.

효율을 올리려면 ACK를 기다리지 않고 $W$개를 연속으로 보내는 파이프라이닝이 필요하며 이것이 Go-Back-N과 Selective Repeat다(12장).

<p class="source">근거: dc-11, Bidirectional Transmission, Sliding Window, One-bit Sliding Window 구간</p>

<aside class="supplement">

**보충 설명.** 정지 대기에서 순서 번호가 1비트면 충분한 이유는 송신기가 한 번에 프레임을 하나만 내보내서 "지금 것인가 이전 것인가"만 구별하면 되기 때문이다. 윈도우 크기가 커지면 필요한 번호 범위도 커진다. 12장에서 이 관계를 유도한다.

</aside>

## 풀이 예제

### 예제 1: 정지 대기 이용률

<div class="callout callout--ex" data-label="풀이">

프레임 1500바이트, 링크 속도 100 Mbps, 전파 속도 $2\times10^8$ m/s이다.

1. $T_f = 12000 / 10^8 = 0.12$ ms.
2. LAN 200 m: $T_p = 200 / 2\times10^8 = 1\ \mu s$, $a = 0.001/0.12 \approx 0.0083$, $U = 1/(1+0.0167) \approx 98.4\%$, 처리량은 약 98.4 Mbps.
3. WAN 3000 km: $T_p = 3\times10^6 / 2\times10^8 = 15$ ms, $a = 15/0.12 = 125$, $U = 1/251 \approx 0.40\%$, 처리량은 약 0.40 Mbps.
4. WAN의 RTT는 30 ms, $\mathrm{BDP} = 10^8\times0.03 = 3\times10^6$비트이고 프레임 12,000비트로 나누면 250개 분량이다. 정지 대기는 이 중 1개만 쓴다.

</div>

### 예제 2: 위성 <mark>링크</mark>

<div class="callout callout--ex" data-label="풀이">

1 Mbps 위성 링크, 편도 전파 지연 120 ms, 프레임 1000비트이다.

1. $T_f = 1000/10^6 = 1$ ms.
2. $a = 120/1 = 120$, $U = 1/241 \approx 0.41\%$.
3. 같은 링크에서 한 번에 보낼 수 있는 프레임 수를 늘려 $W = 1 + 2a = 241$로 하면 이용률이 1에 도달한다.

</div>

### 예제 3: ACK <mark>분실</mark> 추적

<div class="callout callout--ex" data-label="풀이">

1비트 순서 번호를 쓴 정지 대기 ARQ에서 송신기 A가 프레임 0을 보낸다.

1. A: 프레임(seq 0) 전송, 타이머 시작. B: 기대 번호 0이므로 패킷 전달, 기대 번호를 1로 바꾸고 ACK(ack 0) 전송.
2. ACK가 중간에 분실. A는 타임아웃으로 프레임(seq 0)을 재전송.
3. B: 기대 번호가 1인데 seq 0이 왔으므로 중복. 버리고 ACK 0을 다시 보냄.
4. A: ACK 0을 받아 다음 프레임(seq 1)을 보낸다. 중복 전달은 일어나지 않았다.

</div>

### 예제 4: 타임아웃이 너무 짧을 때

<div class="callout callout--ex" data-label="풀이">

1비트 순서 번호의 정지 대기 ARQ에서 타임아웃 간격이 실제 RTT보다 짧게 설정되었다.

1. A가 프레임 seq 0을 보내고 타이머를 켠다. 타이머가 ACK보다 먼저 끝나 A가 같은 프레임 seq 0을 다시 보낸다.
2. B는 처음 도착한 seq 0을 새 프레임으로 받아 전달하고 ACK 0을 보낸다. 기대 번호는 1이 된다.
3. 이어 도착한 재전송 seq 0은 중복이므로 버리고 B는 ACK 0을 다시 보낸다.
4. A는 첫 ACK 0을 받아 seq 1을 보내고 타이머를 시작한다. 이어서 늦게 온 두 번째 ACK 0이 도착하는데 A가 기다리는 ACK는 1이므로 번호가 다르다고 보고 무시한다.
5. 순서 번호가 없었다면 두 번째 ACK 0을 seq 1의 ACK로 오해해 seq 1이 전달되지 않았는데도 다음 프레임으로 넘어가는 오류가 생긴다.

</div>

### 예제 5: ACK 길이를 포함한 이용률

<div class="callout callout--ex" data-label="풀이">

링크 1 Mbps, 데이터 프레임 1000바이트, ACK 프레임 100비트, 편도 전파 지연 10 ms다.

1. $T_f = 8000/10^6 = 8$ ms, $T_{ack} = 100/10^6 = 0.1$ ms, $T_p = 10$ ms.
2. ACK를 무시하면 $U = 8/(8 + 20) \approx 28.6\%$.
3. ACK 전송 시간을 포함하면 $U = 8/(8 + 0.1 + 20) = 8/28.1 \approx 28.5\%$로 거의 같다.
4. ACK가 매우 짧을 때 이를 무시해도 되는 이유가 숫자로 확인된다.

</div>

<p class="source">근거: dc-11, 이용률 예제와 ARQ 실패 사례 구간. 프레임 크기와 거리는 새로 정한 값이다</p>

### 예제 6: ACK가 분실된 정지 대기 <mark>파일</mark> <mark>전송</mark> (과제 유형)

<div class="callout callout--ex" data-label="풀이">

프레임 4개, 각 1000바이트, 링크 8 Mbps, 길이 600 km, 전파 속도 200,000 km/s이다. 타이머는 프레임 전송 시작부터 12 ms 뒤에 만료된다. 헤더, ACK 전송 시간, 처리 시간은 무시한다.

1. 전송 지연: $8000/(8\times10^6) = 1$ ms. 편도 전파 지연: $600/200000 = 3$ ms.
2. 첫 ACK 도착: $1 + 3 + 3 = 7$ ms. 프레임 2는 7 ms에 전송을 시작한다.
3. 프레임 2의 ACK가 분실되면 타이머가 $7 + 12 = 19$ ms에 만료되어 재전송이 시작된다.
4. 재전송 ACK는 $19 + 7 = 26$ ms에 도착한다. 프레임 3은 26~33 ms, 프레임 4는 33~40 ms. 마지막 ACK 수신은 40 ms.
5. 평균 전송률: $4\times8000/0.040 = 800$ kbps. 손실이 없었다면 28 ms에 끝나 약 1.14 Mbps였으므로 한 번의 손실이 속도를 크게 떨어뜨린다.

</div>

<p class="source">근거: dc-27, HW4의 정지 대기 ACK 손실 문제 유형. 수치는 새로 정했고 해설의 풀이 방식(6.4 ms, 16.4 ms, 22.8 ms, 35.6 ms, 약 1.08 Mbps)도 직접 재계산해 맞음을 확인했다</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>이용률 식의 $a$</mark>**: $a = T_p/T_f$이며 $T_p$는 편도 전파 지연이다. 분모의 $2$가 왕복을 반영한다.
- **<mark>타임아웃 설정</mark>**: 타임아웃이 RTT보다 짧으면 정상 프레임도 재전송되어 중복이 늘어난다.
- **<mark>순서 번호의 역할</mark>**: 번호는 손상 검출이 아니라 중복 구별을 위한 것이다.
- **<mark>흐름 제어와 오류 제어</mark>**: 정지 대기는 흐름 제어이고, 타이머와 순서 번호가 붙은 정지 대기 ARQ가 오류 제어까지 한다.
- **피기배킹의 비용**: 이득만 있는 것이 아니라 ACK를 얹으려 기다리는 시간이 늘 수 있어 ACK 타이머가 필요하다.
- **이용률과 처리량의 구분**: 이용률은 비율이고 처리량은 $U \times R$로 속도 단위다. 같은 이용률이어도 링크 속도에 따라 처리량이 다르다.
- **Utopia의 현실성**: Utopia는 실제 프로토콜이 아니라 기준선이다. 이후 프로토콜은 이 가정을 하나씩 제거한 것이다.

</div>

<aside class="supplement">

**보충 설명.** 이용률 계산에서 ACK 프레임의 전송 시간을 무시하는 것은 ACK가 데이터보다 훨씬 짧기 때문이다. 문제가 ACK 길이를 주면 분모에 $T_{ack}$를 더한다.

</aside>

## 핵심 요약

- <mark>손상</mark>, 분실, 과부하를 해결하려고 ACK, 타이머, 순서 번호, 재전송이 쓰인다.
- 정지 대기 ARQ는 <mark>프레임 하나씩</mark> 보내고, 타임아웃(RTT보다 김)이 나면 재전송하며 1비트 번호로 중복을 구별한다.
- 이용률은 $U = 1/(1+2a)$, $a = T_p/T_f$이고, 거리가 <mark>길수록</mark> 급락한다.
- 피기배킹은 ACK를 데이터에 <mark>얹어 대역폭</mark>을 아끼고, 1비트 슬라이딩 윈도우는 양방향 정지 대기 ARQ다.
