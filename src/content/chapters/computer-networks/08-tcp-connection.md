---
title: L08 TCP 연결
subject: computer-networks
order: 8
summary: TCP 세그먼트 구조, 순서 번호와 ACK, RTT 추정과 타임아웃, 흐름 제어, 3-way handshake를 정리한다.
coverage: mixed
sources:
  - { id: cn-08, pages: "1-30" }
  - { id: cn-20, pages: "1-4" }
---

## 이 단원에서 배울 것

- 순서 번호와 ACK 번호를 바이트 단위로 계산할 수 있다.
- EstimatedRTT와 타임아웃 간격을 계산할 수 있다.
- 흐름 제어와 연결 설정, 종료 과정을 설명할 수 있다.

## 핵심 개념

### 순서 번호와 ACK

TCP의 순서 번호는 세그먼트 번호가 아니라 세그먼트 데이터 첫 바이트의 바이트 번호다. ACK 번호는 상대에게서 받기를 기대하는 다음 바이트 번호이며 누적 방식이다. 번호 97번까지 받았다면 ACK는 98이다. 순서가 어긋나서 도착한 세그먼트의 처리 방식은 표준이 정하지 않았고 구현마다 버퍼링하거나 버린다.

<p class="source">근거: cn-08, TCP segment structure와 sequence number 구간</p>

### RTT와 타임아웃

타임아웃은 RTT보다 길어야 하지만 너무 길면 손실 반응이 느리다. 샘플 RTT에서 지수 가중 이동 평균으로 추정한다. EstimatedRTT = (1 - α)·EstimatedRTT + α·SampleRTT, α는 0.125가 권장값이다. DevRTT = (1 - β)·DevRTT + β·|SampleRTT - EstimatedRTT|, β는 0.25다. TimeoutInterval = EstimatedRTT + 4·DevRTT이다. 재전송된 세그먼트는 샘플로 쓰지 않는다.

<p class="source">근거: cn-08, RTT 추정과 timeout 구간</p>

### 흐름 제어와 연결 관리

수신자는 버퍼의 남은 공간 rwnd를 헤더로 알리고 송신자는 미확인 바이트 수를 rwnd 이하로 유지한다. 연결 설정은 3-way handshake다. 클라이언트가 SYN(순서 번호 x)을 보내고, 서버가 SYN+ACK(자기 순서 번호 y, ACK x+1)로 답하고, 클라이언트가 ACK(y+1)를 보낸다. 종료는 양쪽이 FIN을 보내고 ACK로 확인한다.

![TCP 3-Way Handshake 연결 수립, 바이트 순서 번호 교환, 4-Way 종료 시퀀스](../../../assets/chapters/computer-networks/08-tcp-connection.svg)

<aside class="supplement">

**보충 설명.** *handshake*는 양쪽이 서로의 존재와 초기 순서 번호를 확인하는 절차다. 마지막 ACK에는 데이터를 실어 보낼 수 있다. SYN과 FIN은 순서 번호를 1 소비한다.

</aside>

## 풀이 예제

### 예제 1: 순서 번호 계산

호스트 B가 바이트 119까지 받았다. 호스트 A가 데이터 30바이트와 50바이트 세그먼트를 연달아 보낸다. 첫 세그먼트의 순서 번호는 120이다.

1. 첫 세그먼트: 120부터 149. 둘째 세그먼트의 순서 번호는 150.
2. 둘째가 먼저 도착하면 ACK 번호는 120(여전히 120을 기다린다).
3. 두 세그먼트가 순서대로 도착하면 ACK는 첫 번째에 150, 둘째에 200이다.

### 예제 2: 타임아웃 계산

EstimatedRTT = 80 ms, DevRTT = 10 ms. 새 SampleRTT = 112 ms.

1. EstimatedRTT = 0.875×80 + 0.125×112 = 70 + 14 = 84 ms.
2. DevRTT = 0.75×10 + 0.25×|112 - 84| = 7.5 + 7 = 14.5 ms. 이 풀이는 갱신된 EstimatedRTT를 쓴다. 문제가 순서를 지정하면 그것을 따른다.
3. TimeoutInterval = 84 + 4×14.5 = 142 ms.

<p class="source">근거: cn-08, 순서 번호와 timeout 계산 구간. cn-20, HW2 순서 번호 유형을 새 숫자로 변형</p>

## 자주 틀리는 부분

- **ACK 번호 방향**: 받은 마지막 바이트 번호가 아니라 기다리는 다음 번호다.
- **세그먼트 번호 착각**: 순서 번호는 바이트 단위라 데이터 길이만큼 늘어난다.
- **타임아웃 두 배 규칙**: 타임아웃이 발생하면 간격을 두 배로 늘리고, 정상 ACK가 오면 공식으로 되돌린다.

<aside class="supplement">

**보충 설명.** 연습 포인트: 순서 번호 표를 시작과 끝 바이트 두 열로 만들면 다음 번호가 바로 보인다. 끝 바이트 + 1이 다음 순서 번호이고 같은 값이 ACK로 돌아온다.

</aside>

## 핵심 요약

- 순서 번호는 바이트, ACK는 다음에 기대하는 바이트다.
- TimeoutInterval = EstimatedRTT + 4·DevRTT.
- 연결은 SYN, SYN+ACK, ACK 세 번으로 맺고 rwnd로 흐름을 제어한다.

