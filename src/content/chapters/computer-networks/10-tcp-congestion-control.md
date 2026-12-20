---
title: TCP 혼잡 제어
subject: computer-networks
order: 10
summary: AIMD, slow start, Tahoe와 Reno, cwnd 변화 추적, TCP 처리량 식과 공정성을 정리한다.
coverage: mixed
sources:
  - { id: cn-10, pages: "1-26" }
  - { id: cn-20, pages: "1-4" }
---

## 이 단원에서 배울 것

- slow start, congestion avoidance, fast recovery의 <mark>규칙</mark>을 말할 수 있다.
- 주어진 이벤트 열에서 cwnd와 ssthresh의 <mark>변화</mark>를 추적할 수 있다.
- <mark>평균</mark> 처리량과 공정성을 간단한 식으로 계산할 수 있다.

## 핵심 개념

### cwnd와 AIMD

TCP는 망의 상태를 직접 볼 수 없고 라우터도 알려 주지 않는다. 그래서 보내 보고 반응을 보는 방식을 택한다.

- ACK가 순조롭게 돌아오면 아직 여유가 있다고 보고 조금 더 보낸다.
- 손실이 나면 한계를 넘었다고 보고 크게 줄인다.

천천히 올리고 빨리 내리는 이 비대칭이 AIMD의 핵심이다. 한 번 넘치면 모두가 손해를 보므로 올릴 때는 조심스럽고 내릴 때는 과감해야 안정적이다. 모든 연결이 이 규칙을 따르면 서로 공평한 몫으로 수렴한다.

<div class="callout callout--def" data-label="정의">

<mark>**cwnd(혼잡 윈도)**</mark>는 망 상태를 보고 송신자가 조절하는 창이다. 송신자는 확인되지 않은 바이트 수를 $\min(\text{cwnd}, \text{rwnd})$ 이하로 제한한다. 한 RTT 동안 cwnd만큼 보내므로 속도는 대략 cwnd/RTT다.

<mark>**AIMD**</mark>는 손실이 없으면 RTT마다 1 MSS씩 더하고(additive increase), 손실이 있으면 절반으로 줄인다(multiplicative decrease). 그래프로 그리면 톱니 모양이 된다.

</div>

<p class="source">근거: cn-10, TCP congestion control과 AIMD 구간</p>

### Slow start와 손실 반응

왜 1 MSS에서 시작해 지수로 늘릴까? 연결을 시작할 때 쓸 수 있는 용량을 모르기 때문이다. 처음부터 크게 보내면 라우터를 넘치게 하고, 선형으로만 늘리면 용량에 닿는 데 너무 오래 걸린다. <mark>지수 증가</mark>는 모르는 값을 빠르게 탐색하는 방법이다. ssthresh는 지난번에 문제가 생긴 지점의 절반이라는 기억으로, 이 값에 가까워지면 선형으로 조심스럽게 접근하게 한다.

| 단계 | 증가 방식 | 진입 조건 | 빠져나오는 조건 |
|---|---|---|---|
| Slow start | RTT마다 2배(ACK당 +1 MSS) | 연결 시작, 타임아웃 후 | cwnd가 ssthresh 도달, 손실 |
| Congestion avoidance | RTT마다 +1 MSS | cwnd ≥ ssthresh | 손실 |
| Fast recovery(Reno) | 중복 ACK마다 +1 MSS | 중복 ACK 3개 | 새 ACK 도착(CA로 복귀) |

손실 신호는 두 종류이고 반응이 다르다.

| 이벤트 | Tahoe | Reno |
|---|---|---|
| 중복 ACK 3개 | ssthresh = cwnd/2, cwnd = 1 MSS, slow start | ssthresh = cwnd/2, cwnd = ssthresh + 3 MSS, fast recovery |
| 타임아웃 | ssthresh = cwnd/2, cwnd = 1 MSS | ssthresh = cwnd/2, cwnd = 1 MSS |

중복 ACK가 온다는 것은 뒤쪽 세그먼트가 수신자에게 도달하고 있다는 뜻이므로 망이 완전히 막힌 것은 아니다. 그래서 Reno는 이 신호를 약하게 보고 윈도를 절반 수준에 유지한다. 타임아웃은 ACK조차 오지 않는 상황이므로 가장 보수적으로 1 MSS로 돌아간다. 옛 Tahoe는 어느 손실이든 cwnd를 1로 되돌린다.

아래 그래프는 예제 1의 Reno 값과 예제 3의 Tahoe 값을 겹쳐 그린 것이다.

<figure class="viz" data-viz="graph">
<p class="viz-title">그림. 라운드별 cwnd: 지수 증가, 선형 증가, 두 가지 손실 반응</p>
<div class="viz-stage viz-plot">
<svg viewBox="0 0 400 252" role="img" aria-labelledby="cwnd-t" aria-describedby="cwnd-d" focusable="false">
<title id="cwnd-t">라운드별 cwnd 그래프</title>
<desc id="cwnd-d">Reno는 1, 2, 4, 8, 16으로 늘다가 17, 18, 19로 선형 증가한다. 8라운드의 중복 ACK 3개로 9가 되고 13까지 오른 뒤, 13라운드의 타임아웃으로 1이 된다. Tahoe는 8라운드 이후 1로 돌아간다. 같은 데이터가 아래 표에 있다.</desc>
<line class="g-grid" x1="40" y1="116" x2="388" y2="116"/>
<line class="g-grid" x1="40" y1="16" x2="388" y2="16"/>
<polyline class="g-axis" points="40,16 40,216 388,216"/>
<polyline class="g-ref" points="40,56 175.3,56 175.3,126 272,126 272,156 388,156"/>
<polyline class="g-s2" points="175.3,26 194.7,206 214,196 233.3,176 252.7,136 272,126"/>
<polyline class="g-s1" points="40,206 59.3,196 78.7,176 98,136 117.3,56 136.7,46 156,36 175.3,26 194.7,126 214,116 233.3,106 252.7,96 272,86 291.3,206 310.7,196 330,176 349.3,156 368.7,146 388,136"/>
<g class="g-mark"><circle cx="175.3" cy="26" r="9"/><text x="175.3" y="26">1</text><circle cx="272" cy="86" r="9"/><text x="272" y="86">2</text></g>
<text class="g-tick" x="34" y="220" text-anchor="end">0</text>
<text class="g-tick" x="34" y="120" text-anchor="end">10</text>
<text class="g-tick" x="34" y="20" text-anchor="end">20</text>
<text class="g-tick" x="40" y="234" text-anchor="middle">1</text>
<text class="g-tick" x="117.3" y="234" text-anchor="middle">5</text>
<text class="g-tick" x="214" y="234" text-anchor="middle">10</text>
<text class="g-tick" x="310.7" y="234" text-anchor="middle">15</text>
<text class="g-tick" x="388" y="234" text-anchor="middle">19</text>
<text class="g-label" x="46" y="10">cwnd (MSS)</text>
<text class="g-label" x="388" y="250" text-anchor="end">라운드(RTT)</text>
</svg>
<ul class="viz-legend">
<li><i></i>Reno</li>
<li><i class="s2"></i>Tahoe (8라운드 이후)</li>
<li><i class="ref"></i>ssthresh</li>
</ul>
<ol class="viz-notes">
<li><b>1</b><span>8라운드, 중복 ACK 3개. ssthresh = 9. Reno는 9에서 선형으로 이어가고 Tahoe는 1부터 다시 시작한다.</span></li>
<li><b>2</b><span>13라운드, 타임아웃. ssthresh = 6, cwnd = 1. 6에 닿을 때까지 지수로 오른다.</span></li>
</ol>
</div>
<details>
<summary>그래프 값을 표로 보기</summary>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th>라운드</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th><th>8</th><th>9</th><th>10</th><th>11</th><th>12</th><th>13</th><th>14</th><th>15</th><th>16</th><th>17</th><th>18</th><th>19</th></tr></thead><tbody>
<tr><th>Reno</th><td>1</td><td>2</td><td>4</td><td>8</td><td>16</td><td>17</td><td>18</td><td>19</td><td>9</td><td>10</td><td>11</td><td>12</td><td>13</td><td>1</td><td>2</td><td>4</td><td>6</td><td>7</td><td>8</td></tr>
<tr><th>Tahoe</th><td>1</td><td>2</td><td>4</td><td>8</td><td>16</td><td>17</td><td>18</td><td>19</td><td>1</td><td>2</td><td>4</td><td>8</td><td>9</td><td>-</td><td>-</td><td>-</td><td>-</td><td>-</td><td>-</td></tr>
<tr><th>ssthresh</th><td>16</td><td>16</td><td>16</td><td>16</td><td>16</td><td>16</td><td>16</td><td>16</td><td>9</td><td>9</td><td>9</td><td>9</td><td>9</td><td>6</td><td>6</td><td>6</td><td>6</td><td>6</td><td>6</td></tr>
</tbody></table></div>
</details>
<figcaption>1~5라운드는 slow start(2배), 6~8라운드는 선형이다. 손실이 나면 cwnd가 급락하고, 기준선 ssthresh도 함께 낮아진다.</figcaption>
</figure>

<p class="source">근거: cn-10, slow start와 Tahoe, Reno 비교 구간</p>

### 처리량과 공정성

<div class="callout callout--key" data-label="유도">

톱니의 윈도가 $W/2$에서 $W$까지 선형으로 오르므로 평균 창은 $(W/2 + W)/2 = 3W/4$이다. RTT마다 평균 $3W/4$ MSS를 보내므로 <mark>**평균 처리량은 약 $0.75\,W/\text{RTT}$**</mark>이다.

</div>

이 식은 RTT가 길수록 처리량이 낮아진다는 것도 보여 준다. 같은 병목을 쓰더라도 RTT가 짧은 연결이 창을 더 빨리 키워 더 큰 몫을 가져간다.

공정성이 AIMD에서 나오는 이유를 숫자로 보자. 두 연결이 같은 병목에서 각각 20, 10 MSS를 쓰고 용량 합이 40이다.

1. 매 RTT마다 둘 다 +1이면 합이 2씩 늘어 5 RTT 뒤 $(25, 15)$가 되고 용량 40에 닿아 손실이 난다.
2. 각각 절반이 되어 $(12.5, 7.5)$가 된다. 두 연결의 차이가 10에서 5로 줄었다.

<mark>덧셈 증가</mark>는 차이를 바꾸지 않고 곱셈 감소는 차이를 절반으로 줄인다. 그래서 손실이 반복될수록 두 몫이 같아진다.

UDP는 혼잡 제어를 하지 않아 TCP의 몫을 잠식할 수 있고, 연결을 여러 개 여는 응용도 더 큰 몫을 가져간다.

| 항목 | TCP (AIMD) | UDP |
|---|---|---|
| 혼잡 반응 | 손실 시 윈도 감소 | 반응 없음 |
| 병목 공유 | 서로 공평한 몫에 수렴 | TCP의 몫을 잠식할 수 있음 |
| 연결 수 | 연결 하나에 한 몫 | 응용이 여러 연결을 열면 더 큰 몫 |

<aside class="supplement">

**보충 설명.** *MSS*는 한 세그먼트에 담을 수 있는 최대 데이터 크기다. *ECN*은 라우터가 패킷을 버리는 대신 IP 헤더의 비트로 혼잡을 표시해 주는 방식이다. 현재 널리 쓰는 CUBIC은 손실 뒤 창을 이전 최대치 부근까지 빠르게 되돌리는 3차 함수 형태로 늘린다.

</aside>

## 풀이 예제

### 예제 1: cwnd 추적 (Reno)

ssthresh 초깃값은 16 MSS, cwnd는 1 MSS로 시작한다. 8번째 라운드에서 중복 ACK 3개, 13번째 라운드에서 타임아웃이 발생한다.

1. slow start: 라운드 1부터 5까지 cwnd = 1, 2, 4, 8, 16.
2. 16은 ssthresh에 도달했으므로 라운드 6부터 선형이다. 라운드 6, 7, 8의 cwnd는 17, 18, 19이다.
3. 라운드 8에서 중복 ACK 3개: ssthresh = 19/2 = 9(버림), cwnd는 9로 정리되어(fast recovery의 일시 부풀림은 생략) 선형으로 이어진다. 라운드 9부터 13의 cwnd는 9, 10, 11, 12, 13이다.
4. 라운드 13에서 타임아웃: ssthresh = 13/2 = 6, cwnd = 1. 라운드 14부터 17은 1, 2, 4, 6(ssthresh에서 멈춤)이고 라운드 18부터 7, 8로 선형 증가한다.

### 예제 2: <mark>평균 처리량</mark>

MSS 1,500바이트, RTT 100 ms, 손실이 발생할 때의 창이 40 MSS이다.

1. 평균 창 = 0.75 × 40 = 30 MSS = 45,000바이트.
2. 평균 처리량 = 45,000 × 8 / 0.1 = 3.6 Mbps.
3. 창이 80 MSS이면 처리량이 두 배인 7.2 Mbps가 된다.

### 예제 3: Tahoe의 cwnd 추적

예제 1과 같은 조건(ssthresh = 16 MSS, 라운드 8에서 중복 ACK 3개)에서 Tahoe를 본다.

1. 라운드 1~5: 1, 2, 4, 8, 16(slow start), 라운드 6~8: 17, 18, 19.
2. 라운드 8에서 중복 ACK 3개가 오면 ssthresh = 19/2 = 9, cwnd = 1 MSS로 slow start를 다시 한다.
3. 라운드 9부터 cwnd = 1, 2, 4, 8, 그다음 9(ssthresh에 도달해 멈춤), 10으로 이어진다.
4. 같은 시점의 Reno(예제 1)는 라운드 9에서 이미 9 MSS이므로 Tahoe보다 훨씬 빨리 회복한다.

### 예제 4: slow start에서 <mark>목표</mark> 창까지의 <mark>시간</mark>

RTT 80 ms, MSS 1,500바이트에서 cwnd가 32 MSS가 될 때까지 slow start로 올린다.

1. RTT마다 2배이므로 1, 2, 4, 8, 16, 32다. 32 = 2^5이므로 5 RTT가 걸린다.
2. 시간은 5 × 80 = 400 ms다.
3. 32 MSS = 48,000바이트를 한 RTT에 보내므로 속도는 48,000 × 8 / 0.08 = 4.8 Mbps다.
4. 같은 32 MSS까지 선형(RTT당 +1)이면 31 RTT, 즉 2.48초가 걸린다. 지수 탐색이 얼마나 빠른지 알 수 있다.

<p class="source">근거: cn-10, cwnd 시각화와 처리량 구간. cn-20, HW2 혼잡 제어 계산 유형을 새 숫자로 변형</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- <mark>**slow start가 느린 것은 아니다.**</mark> 이름은 1 MSS로 시작해서 붙었지만 증가는 지수다.
- <mark>**중복 ACK와 타임아웃의 처리가 다르다.**</mark> 중복 ACK 3개는 cwnd를 절반 근처에서 이어가고, 타임아웃은 1 MSS로 돌아간다. 둘을 같게 처리하는 것은 Tahoe다.
- <mark>**ssthresh는 손실 시점의 cwnd를 반으로 나눈 값이다.**</mark> 이전 ssthresh가 아니다.
- **cwnd와 ssthresh는 별개다.** cwnd는 현재 창이고 ssthresh는 증가 방식을 바꾸는 기준값이다. 손실 때 함께 갱신된다.
- <mark>**AIMD의 공정은 조건이 있다.**</mark> 같은 RTT, 같은 병목에서 TCP끼리일 때만 해당한다. RTT가 다르거나 UDP, 다중 연결이 섞이면 몫이 같아지지 않는다.

</div>

<aside class="supplement">

**보충 설명.** 연습 포인트: cwnd 추적 문제는 라운드, cwnd, ssthresh, 현재 단계(SS, CA, FR) 네 열을 표로 만들고 사건마다 한 줄씩 채운다. 정수 나눗셈 처리 방식은 문제의 표기를 따른다.

</aside>

## 핵심 요약

- cwnd는 slow start에서 <mark>지수</mark>, congestion avoidance에서 선형으로 늘고 손실 때 줄어든다.
- <mark>중복</mark> ACK 3개는 절반으로 줄여 계속(Reno), 타임아웃은 1 MSS로 초기화한다.
- <mark>평균</mark> 처리량은 약 0.75 × W / RTT이며 AIMD는 같은 병목을 쓰는 연결에게 공정한 몫을 준다.
