---
title: L10 TCP 혼잡 제어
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

TCP는 망의 상태를 직접 볼 수 없다. 라우터가 알려 주는 것도 없다. 그래서 "보내 보고 반응을 보는" 방식을 택한다. 모든 ACK가 순조롭게 돌아오면 아직 여유가 있다고 보고 조금 더 보내며, 손실이 나면 한계를 넘었다고 판단해 크게 줄인다. 천천히 올리고 빨리 내리는 비대칭이 AIMD의 핵심이다. 혼잡의 비용은 한 번 넘치면 모두가 손해를 보는 것이므로 올릴 때는 조심스럽고 내릴 때는 과감해야 안정적이다. 또한 이 규칙을 모든 연결이 따르면 서로 공평한 몫으로 수렴한다.

<mark>송신자</mark>는 확인되지 않은 바이트 수를 min(cwnd, rwnd) 이하로 제한한다. cwnd는 망 상태를 보고 조절하는 창이다. 한 RTT 동안 cwnd만큼 보내므로 대략 속도는 cwnd/RTT다. AIMD는 손실이 없으면 RTT마다 1 MSS씩 더하고(additive increase), 손실이 있으면 절반으로 줄인다(multiplicative decrease). 그림으로는 톱니 모양이 된다.

<p class="source">근거: cn-10, TCP congestion control과 AIMD 구간</p>

### Slow start와 손실 반응

왜 1 MSS에서 시작해 지수로 늘릴까? 연결을 시작할 때 사용할 수 있는 용량을 모르기 때문이다. 처음부터 큰 값으로 보내면 라우터를 넘치게 할 수 있고, 선형으로만 늘리면 용량에 닿는 데 너무 오래 걸린다. <mark>지수 증가</mark>는 모르는 값을 빠르게 탐색하는 방법이다. ssthresh는 "지난번에 문제가 생긴 지점의 절반"이라는 기억으로, 그 값에 가까워지면 조심스럽게(선형) 접근하도록 해 준다.

| 단계 | 증가 방식 | 진입 조건 | 빠져나오는 조건 |
|---|---|---|---|
| Slow start | RTT마다 2배(ACK당 +1 MSS) | 연결 시작, 타임아웃 후 | cwnd가 ssthresh 도달, 손실 |
| Congestion avoidance | RTT마다 +1 MSS | cwnd >= ssthresh | 손실 |
| Fast recovery(Reno) | 중복 ACK마다 +1 MSS | 중복 ACK 3개 | 새 ACK 도착(CA로 복귀) |

| 이벤트 | Tahoe | Reno |
|---|---|---|
| 중복 ACK 3개 | ssthresh = cwnd/2, cwnd = 1 MSS, slow start | ssthresh = cwnd/2, cwnd = ssthresh + 3 MSS, fast recovery |
| 타임아웃 | ssthresh = cwnd/2, cwnd = 1 MSS | ssthresh = cwnd/2, cwnd = 1 MSS |

중복 ACK가 도착한다는 것은 뒤쪽 세그먼트가 수신자에게 도달하고 있다는 뜻이므로 망이 완전히 막힌 것은 아니다. 그래서 Reno는 이 신호를 약하게 보고 윈도를 절반 수준에 유지한다. 반대로 타임아웃은 ACK조차 오지 않는 상황이므로 가장 보수적으로 1 MSS로 돌아간다.

연결이 시작되면 cwnd = 1 MSS로 시작해 ACK를 받을 때마다 1 MSS씩 늘리므로 RTT마다 두 배가 된다(지수 증가). cwnd가 ssthresh에 닿으면 congestion avoidance로 바뀌어 RTT당 1 MSS씩 선형으로 늘어난다. <mark>손실 신호</mark>는 두 종류다. 3개의 중복 ACK는 가벼운 신호로 보고, 타임아웃은 심각한 신호로 본다. TCP Reno는 중복 ACK 3개에서 ssthresh = cwnd/2, cwnd = ssthresh + 3 MSS로 fast recovery에 들어가 선형 증가로 이어간다. 타임아웃에서는 ssthresh = cwnd/2, cwnd = 1 MSS로 slow start부터 다시 한다. 옛 Tahoe는 어느 손실이든 cwnd를 1로 되돌린다.

![TCP 혼잡 제어 cwnd 변화 그래프: Slow Start 지수 증가, 혼잡 회피 선형 증가(AIMD), 손실 시 반응](../../../assets/chapters/computer-networks/10-tcp-congestion-control.svg)

<p class="source">근거: cn-10, slow start와 Tahoe, Reno 비교 구간</p>

### 처리량과 공정성

평균 처리량 식이 어떻게 나오는지 보자. 톱니의 윈도가 W/2에서 W까지 선형으로 오르므로 평균 창은 (W/2 + W)/2 = 3W/4이다. RTT마다 평균 3W/4 바이트(MSS 단위라면 3W/4 MSS)를 보내므로 처리량이 0.75W/RTT다. 이 식은 RTT가 길수록 처리량이 낮아진다는 것도 보여 준다. 같은 병목을 쓰더라도 RTT가 짧은 연결이 창을 더 빨리 키우므로 더 많은 몫을 가져간다.

공정성이 AIMD에서 나오는 이유는 다음과 같다. 두 연결이 같은 병목에서 각각 20, 10 MSS를 쓰고 있고 용량 합이 40이라고 하자. 매 RTT마다 둘 다 +1이면 합이 2씩 늘어 5 RTT 뒤 (25, 15)가 되어 용량 40에 닿고 손실이 나서 각각 절반인 (12.5, 7.5)가 된다. 두 연결의 차이는 10에서 5로 줄었다. <mark>덧셈 증가</mark>는 차이를 바꾸지 않고 곱셈 감소는 차이를 절반으로 줄이므로, 손실이 반복될수록 두 몫이 같아진다.

손실이 발생할 때 창이 W이고 곧 W/2로 줄었다 다시 W로 오르는 톱니를 평균하면 평균 창은 3W/4, 평균 처리량은 약 0.75 W/RTT이다. 같은 병목 링크를 쓰는 AIMD 연결들은 서로 비슷한 몫으로 수렴해 공정하다. UDP는 혼잡 제어를 하지 않아 TCP의 몫을 잠식할 수 있고, 연결을 여러 개 여는 응용도 더 큰 몫을 가져간다.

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

ssthresh 초깃값은 16 MSS, cwnd는 1 MSS로 시작한다. 전송 라운드(RTT)마다 값을 적는다. 8번째 라운드에서 중복 ACK 3개, 이후 13번째 라운드에서 타임아웃이 발생한다.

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

예제 1과 같은 조건(ssthresh = 16 MSS, 라운드 8에서 중복 ACK 3개)에서 Tahoe는 어떻게 되는지 본다.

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

- **<mark>slow start가 느린 것은 아님</mark>**: 이름은 1 MSS로 시작해서 붙었지만 증가는 지수다.
- **<mark>중복 ACK와 타임아웃의 처리 차이</mark>**: 중복 ACK 3개는 cwnd를 절반 근처에서 이어가고, 타임아웃은 1 MSS로 돌아간다. 둘을 같게 처리하는 것은 Tahoe다.
- **<mark>ssthresh 갱신 기준</mark>**: 손실 시점의 cwnd를 반으로 나눈 값이며 이전 ssthresh가 아니다.
- **cwnd와 ssthresh를 같은 값으로 읽기**: cwnd는 현재 창, ssthresh는 증가 방식을 바꾸는 기준값이다. 둘은 별개이며 손실 때 함께 갱신된다.
- **<mark>AIMD의 "공정"의 범위</mark>**: 같은 RTT, 같은 병목에서 TCP끼리일 때 해당한다. RTT가 다르거나 UDP, 다중 연결이 섞이면 몫이 같아지지 않는다.

<aside class="supplement">

**보충 설명.** 연습 포인트: cwnd 추적 문제는 라운드, cwnd, ssthresh, 현재 단계(SS, CA, FR) 네 열을 표로 만들고 사건마다 한 줄씩 채운다. 정수 나눗셈 처리 방식은 문제의 표기를 따른다.

</aside>

## 핵심 요약

- cwnd는 slow start에서 <mark>지수</mark>, congestion avoidance에서 선형으로 늘고 손실 때 줄어든다.
- <mark>중복</mark> ACK 3개는 절반으로 줄여 계속(Reno), 타임아웃은 1 MSS로 초기화한다.
- <mark>평균</mark> 처리량은 약 0.75 × W / RTT이며 AIMD는 같은 병목을 쓰는 연결에게 공정한 몫을 준다.

