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

- slow start, congestion avoidance, fast recovery의 규칙을 말할 수 있다.
- 주어진 이벤트 열에서 cwnd와 ssthresh의 변화를 추적할 수 있다.
- 평균 처리량과 공정성을 간단한 식으로 계산할 수 있다.

## 핵심 개념

### cwnd와 AIMD

송신자는 확인되지 않은 바이트 수를 min(cwnd, rwnd) 이하로 제한한다. cwnd는 망 상태를 보고 조절하는 창이다. 한 RTT 동안 cwnd만큼 보내므로 대략 속도는 cwnd/RTT다. AIMD는 손실이 없으면 RTT마다 1 MSS씩 더하고(additive increase), 손실이 있으면 절반으로 줄인다(multiplicative decrease). 그림으로는 톱니 모양이 된다.

<p class="source">근거: cn-10, TCP congestion control과 AIMD 구간</p>

### Slow start와 손실 반응

연결이 시작되면 cwnd = 1 MSS로 시작해 ACK를 받을 때마다 1 MSS씩 늘리므로 RTT마다 두 배가 된다(지수 증가). cwnd가 ssthresh에 닿으면 congestion avoidance로 바뀌어 RTT당 1 MSS씩 선형으로 늘어난다. 손실 신호는 두 종류다. 3개의 중복 ACK는 가벼운 신호로 보고, 타임아웃은 심각한 신호로 본다. TCP Reno는 중복 ACK 3개에서 ssthresh = cwnd/2, cwnd = ssthresh + 3 MSS로 fast recovery에 들어가 선형 증가로 이어간다. 타임아웃에서는 ssthresh = cwnd/2, cwnd = 1 MSS로 slow start부터 다시 한다. 옛 Tahoe는 어느 손실이든 cwnd를 1로 되돌린다.

![TCP 혼잡 제어 cwnd 변화 그래프: Slow Start 지수 증가, 혼잡 회피 선형 증가(AIMD), 손실 시 반응](../../../assets/chapters/computer-networks/10-tcp-congestion-control.svg)

<p class="source">근거: cn-10, slow start와 Tahoe, Reno 비교 구간</p>

### 처리량과 공정성

손실이 발생할 때 창이 W이고 곧 W/2로 줄었다 다시 W로 오르는 톱니를 평균하면 평균 창은 3W/4, 평균 처리량은 약 0.75 W/RTT이다. 같은 병목 링크를 쓰는 AIMD 연결들은 서로 비슷한 몫으로 수렴해 공정하다. UDP는 혼잡 제어를 하지 않아 TCP의 몫을 잠식할 수 있고, 연결을 여러 개 여는 응용도 더 큰 몫을 가져간다.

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

### 예제 2: 평균 처리량

MSS 1,500바이트, RTT 100 ms, 손실이 발생할 때의 창이 40 MSS이다.

1. 평균 창 = 0.75 × 40 = 30 MSS = 45,000바이트.
2. 평균 처리량 = 45,000 × 8 / 0.1 = 3.6 Mbps.
3. 창이 80 MSS이면 처리량이 두 배인 7.2 Mbps가 된다.

<p class="source">근거: cn-10, cwnd 시각화와 처리량 구간. cn-20, HW2 혼잡 제어 계산 유형을 새 숫자로 변형</p>

## 자주 틀리는 부분

- **slow start가 느린 것은 아님**: 이름은 1 MSS로 시작해서 붙었지만 증가는 지수다.
- **중복 ACK와 타임아웃의 처리 차이**: 중복 ACK 3개는 cwnd를 절반 근처에서 이어가고, 타임아웃은 1 MSS로 돌아간다. 둘을 같게 처리하는 것은 Tahoe다.
- **ssthresh 갱신 기준**: 손실 시점의 cwnd를 반으로 나눈 값이며 이전 ssthresh가 아니다.

<aside class="supplement">

**보충 설명.** 연습 포인트: cwnd 추적 문제는 라운드, cwnd, ssthresh, 현재 단계(SS, CA, FR) 네 열을 표로 만들고 사건마다 한 줄씩 채운다. 정수 나눗셈 처리 방식은 문제의 표기를 따른다.

</aside>

## 핵심 요약

- cwnd는 slow start에서 지수, congestion avoidance에서 선형으로 늘고 손실 때 줄어든다.
- 중복 ACK 3개는 절반으로 줄여 계속(Reno), 타임아웃은 1 MSS로 초기화한다.
- 평균 처리량은 약 0.75 × W / RTT이며 AIMD는 같은 병목을 쓰는 연결에게 공정한 몫을 준다.

