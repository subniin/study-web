---
title: TCP 연결
subject: computer-networks
order: 8
summary: TCP 세그먼트 구조, 순서 번호와 ACK, RTT 추정과 타임아웃, 흐름 제어, 3-way handshake를 정리한다.
coverage: mixed
sources:
  - { id: cn-08, pages: "1-30" }
  - { id: cn-20, pages: "1-4" }
---

## 이 단원에서 배울 것

- 순서 번호와 ACK <mark>번호</mark>를 바이트 단위로 계산할 수 있다.
- EstimatedRTT와 <mark>타임아웃 간격</mark>을 계산할 수 있다.
- 흐름 제어와 연결 설정, <mark>종료 과정</mark>을 설명할 수 있다.

## 핵심 개념

### 순서 번호와 ACK

TCP가 번호를 바이트 단위로 붙이는 이유는 응용이 보내는 데이터를 하나의 긴 바이트 줄(스트림)로 보기 때문이다. <mark>세그먼트</mark>는 그 줄을 적당한 크기로 자른 조각일 뿐이므로, "이 조각이 줄의 몇 번째 바이트부터인가"를 알려 주면 수신자가 순서대로 맞출 수 있다. 책을 쪽수가 아니라 글자 위치로 가리키는 것과 같다.

수신자가 ACK로 보내는 번호는 "여기까지는 확실히 받았으니 다음에 120번째부터 보내 달라"는 뜻이다.

TCP의 순서 번호는 세그먼트 번호가 아니라 세그먼트 데이터 첫 바이트의 바이트 번호다. ACK 번호는 상대에게서 받기를 기대하는 다음 바이트 번호이며 누적 방식이다. 번호 97번까지 받았다면 ACK는 98이다. 순서가 어긋나서 도착한 세그먼트의 처리 방식은 표준이 정하지 않았고 구현마다 버퍼링하거나 버린다.

<p class="source">근거: cn-08, TCP segment structure와 sequence number 구간</p>

### RTT와 타임아웃

타임아웃을 어떻게 정하는지 고민해 보자. 너무 짧으면 ACK가 오는 중인데 재전송해서 불필요한 중복이 생긴다. 너무 길면 실제 손실이 났을 때 오래 멈춰 있는다. 그래서 RTT의 평균(EstimatedRTT)에 변동폭(DevRTT)의 여유를 얹는다. EWMA에서 α = 0.125는 새 샘플을 12.5%, 과거 추정을 87.5% 반영한다는 뜻이다.

한 번의 튀는 샘플에 추정이 흔들리지 않으면서도 오래된 정보는 지수적으로 잊힌다. DevRTT는 샘플이 평균에서 얼마나 벗어나는지를 따로 추적해 RTT가 불안정할 때 타임아웃에 큰 여유를 주게 한다.

<div class="callout callout--def" data-label="정의">

<mark>**타임아웃**</mark>은 RTT보다 길어야 하지만 너무 길면 손실 반응이 느리다. 샘플 RTT에서 지수 가중 이동 평균으로 추정한다. EstimatedRTT = (1 - α)·EstimatedRTT + α·SampleRTT, α는 0.125가 권장값이다.

</div>

DevRTT = (1 - β)·DevRTT + β·|SampleRTT - EstimatedRTT|, β는 0.25다. TimeoutInterval = EstimatedRTT + 4·DevRTT이다. 재전송된 세그먼트는 샘플로 쓰지 않는다.

<div class="callout callout--key" data-label="핵심">

| 변수 | 의미 | 갱신 | 쓰임 |
|---|---|---|---|
| SampleRTT | 최근 세그먼트 하나의 측정 RTT | 매번 측정(재전송 제외) | 추정의 입력 |
| EstimatedRTT | RTT의 지수 가중 평균 | α = 0.125 | 타임아웃의 기준 |
| DevRTT | 샘플과 평균의 평균 편차 | β = 0.25 | 변동폭 여유 |
| TimeoutInterval | 재전송 대기 시간 | EstimatedRTT + 4·DevRTT | 재전송 타이머 |

</div>

재전송된 세그먼트를 샘플에서 빼는 이유는 ACK가 첫 전송에 대한 것인지 재전송에 대한 것인지 구별할 수 없기 때문이다.

<p class="source">근거: cn-08, RTT 추정과 timeout 구간</p>

### 흐름 제어와 연결 관리

<div class="callout callout--def" data-label="정의">

<mark>**흐름 제어**</mark>는 "느린 수신자가 빠른 송신자에게 압도되지 않게 하는" 장치다. 수신 TCP는 받은 데이터를 버퍼에 넣고 응용이 읽어 가기를 기다린다. 응용이 바쁘면 버퍼가 차므로 송신자에게 남은 공간(rwnd)을 알려 더 보내지 말라고 한다. 이는 네트워크의 혼잡을 막는 혼잡 제어와 다른 문제다. 흐름 제어는 종단 두 호스트 사이의 속도 맞춤이다.

</div>

연결 설정이 왜 3-way인지도 짚어 두자. 클라이언트가 SYN을 보내고 서버가 SYN+ACK를 보낸 시점에 서버는 클라이언트가 자기 응답을 받았는지 모른다. 클라이언트의 마지막 ACK가 와야 양쪽이 서로 상대의 초기 순서 번호를 확인했다고 확신한다. 두 번이면 옛 SYN이 늦게 도착한 경우 서버가 유령 연결을 열어 둘 수 있다.

<div class="callout callout--def" data-label="정의">

<mark>**수신자**</mark>는 버퍼의 남은 공간 rwnd를 헤더로 알리고 송신자는 미확인 바이트 수를 rwnd 이하로 유지한다. 수신자는 `rwnd = RcvBuffer - (LastByteRcvd - LastByteRead)`로 계산하고, 송신자는 `LastByteSent - LastByteAcked <= rwnd`를 지킨다.

</div>

rwnd가 0이면 송신자는 1바이트짜리 세그먼트를 보내 재개 시점을 확인한다. 연결 설정은 3-way handshake다. 클라이언트가 SYN(순서 번호 x)을 보내고, 서버가 SYN+ACK(자기 순서 번호 y, ACK x+1)로 답하고, 클라이언트가 ACK(y+1)를 보낸다. 종료는 양쪽이 FIN을 보내고 ACK로 확인한다.

<figure class="viz" data-viz="steps">
<p class="viz-title">그림. TCP 연결의 시작, 전송, 종료</p>
<div class="viz-stage">
<ol class="viz-steps">
<li>
<h4>연결 열기 (3-way)</h4>
<ol class="viz-flow"><li><b>클라이언트</b><span>SYN, seq=x</span></li><li><b>서버 SYN+ACK</b><span>seq=y, ack=x+1</span></li><li><b>클라이언트</b><span>ACK, ack=y+1</span></li></ol>
<p>세 번째 메시지로 연결이 성립한다. 이 메시지에는 데이터를 실을 수 있다.</p>
</li>
<li>
<h4>데이터 전송</h4>
<ol class="viz-flow"><li><b>송신</b><span>seq=x+1, len=L</span></li><li><b>수신</b><span>ack=x+1+L</span></li></ol>
<p>seq는 세그먼트 첫 바이트의 번호이고, ack는 다음에 기대하는 바이트 번호다.</p>
</li>
<li>
<h4>연결 닫기 (4-way)</h4>
<ol class="viz-flow"><li><b>FIN</b></li><li><b>ACK</b></li><li><b>FIN</b></li><li><b>ACK</b><span>TIME_WAIT 2MSL</span></li></ol>
<p>양쪽이 각자 FIN을 보내 닫는다. 마지막 ACK를 보낸 쪽은 TIME_WAIT 동안 기다린다.</p>
</li>
</ol>
</div>
<figcaption>타임아웃은 EstRTT + 4·DevRTT로 잡고, 수신 버퍼가 넘치지 않도록 rwnd로 흐름을 제어한다.</figcaption>
</figure>

<aside class="supplement">

**보충 설명.** *handshake*는 양쪽이 서로의 존재와 초기 순서 번호를 확인하는 절차다. 마지막 ACK에는 데이터를 실어 보낼 수 있다. SYN과 FIN은 순서 번호를 1 소비한다.

</aside>

### 연결 종료와 빠른 재전송

종료는 네 단계다. 먼저 끝내려는 쪽이 FIN을 보내고, 상대가 ACK로 답한다. 상대도 보낼 데이터를 마치면 FIN을 보내고, 처음 쪽이 ACK로 답한다. 마지막 ACK를 보낸 쪽은 TIME_WAIT 상태로 일정 시간(2MSL, 구현마다 수십 초에서 수 분) 기다린다.

마지막 ACK가 손실되어 상대가 FIN을 다시 보내면 응답해야 하고, 이전 연결의 늦은 세그먼트가 같은 4-튜플의 새 연결에 섞이는 것도 막기 위해서다.

송신자가 같은 ACK 번호를 세 번 더 받으면(중복 ACK 3개, 같은 번호의 ACK는 모두 4번) 타임아웃을 기다리지 않고 해당 세그먼트를 바로 다시 보낸다. 이것이 빠른 재전송이다.

| 단계 | 방향 | 플래그 | 이 단계가 하는 일 |
|---|---|---|---|
| 1 | 먼저 끝내려는 쪽에서 상대로 | FIN | 보낼 데이터를 마쳤다고 알린다 |
| 2 | 상대에서 처음 쪽으로 | ACK | FIN을 받았다고 확인한다 |
| 3 | 상대에서 처음 쪽으로 | FIN | 상대도 보낼 데이터를 마쳤다고 알린다 |
| 4 | 처음 쪽에서 상대로 | ACK | FIN을 확인하고 TIME_WAIT에 들어간다 |

## 풀이 예제

### 예제 1: 순서 <mark>번호</mark> 계산

<div class="callout callout--ex" data-label="풀이">

호스트 B가 바이트 119까지 받았다. 호스트 A가 데이터 30바이트와 50바이트 세그먼트를 연달아 보낸다. 첫 세그먼트의 순서 번호는 120이다.

1. 첫 세그먼트: 120부터 149. 둘째 세그먼트의 순서 번호는 150.
2. 둘째가 먼저 도착하면 ACK 번호는 120(여전히 120을 기다린다).
3. 두 세그먼트가 순서대로 도착하면 ACK는 첫 번째에 150, 둘째에 200이다.

</div>

### 예제 2: <mark>타임아웃</mark> 계산

<div class="callout callout--ex" data-label="풀이">

EstimatedRTT = 80 ms, DevRTT = 10 ms. 새 SampleRTT = 112 ms.

1. EstimatedRTT = 0.875×80 + 0.125×112 = 70 + 14 = 84 ms.
2. DevRTT = 0.75×10 + 0.25×|112 - 84| = 7.5 + 7 = 14.5 ms. 이 풀이는 갱신된 EstimatedRTT를 쓴다. 문제가 순서를 지정하면 그것을 따른다.
3. TimeoutInterval = 84 + 4×14.5 = 142 ms.

</div>

### 예제 3: <mark>흐름 제어</mark> 계산

<div class="callout callout--ex" data-label="풀이">

수신 버퍼 RcvBuffer = 5,000바이트이고 LastByteRcvd = 3,200, LastByteRead = 1,200이다. 송신자의 미확인 바이트는 2,000이다.

1. rwnd = 5,000 - (3,200 - 1,200) = 3,000바이트.
2. 송신자는 미확인 바이트를 3,000 이하로 유지해야 하므로 3,000 - 2,000 = 1,000바이트를 더 보낼 수 있다.
3. 응용 프로그램이 1,000바이트를 더 읽어 LastByteRead = 2,200이 되면 rwnd = 5,000 - (3,200 - 2,200) = 4,000바이트로 늘어난다.

</div>

### 예제 4: <mark>연결부터</mark> 종료까지 순서 번호 추적

<div class="callout callout--ex" data-label="풀이">

클라이언트 C의 초기 순서 번호는 100, 서버 S는 500이다. C가 200바이트를 보내고 S가 100바이트로 답한 뒤 C가 먼저 연결을 닫는다.

| 순서 | 방향 | 플래그 | seq | ack | 데이터 길이 |
|---|---|---|---|---|---|
| 1 | C에서 S | SYN | 100 | - | 0 |
| 2 | S에서 C | SYN+ACK | 500 | 101 | 0 |
| 3 | C에서 S | ACK | 101 | 501 | 0 |
| 4 | C에서 S | ACK | 101 | 501 | 200 |
| 5 | S에서 C | ACK | 501 | 301 | 0 |
| 6 | S에서 C | ACK | 501 | 301 | 100 |
| 7 | C에서 S | ACK | 301 | 601 | 0 |
| 8 | C에서 S | FIN+ACK | 301 | 601 | 0 |
| 9 | S에서 C | ACK | 601 | 302 | 0 |
| 10 | S에서 C | FIN+ACK | 601 | 302 | 0 |
| 11 | C에서 S | ACK | 302 | 602 | 0 |

1. SYN은 순서 번호를 1 소비하므로 2번의 ack는 101, 3번의 ack는 501이다.
2. 4번에서 C가 101부터 200바이트를 보냈으므로 5번의 ack는 101 + 200 = 301이다.
3. 6번에서 S가 501부터 100바이트를 보냈으므로 7번의 ack는 501 + 100 = 601이다.
4. FIN도 1 소비하므로 9번과 11번의 ack는 각각 301 + 1 = 302, 601 + 1 = 602다. 11번 뒤 C는 TIME_WAIT에 들어간다.

</div>

### 예제 5: 빠른 재전송

<div class="callout callout--ex" data-label="풀이">

바이트 1000부터 100바이트씩 세그먼트 6개(seq 1000, 1100, 1200, 1300, 1400, 1500)를 보내는데 seq 1100이 손실된다.

1. 수신자는 1000을 받고 ACK 1100을 보낸다.
2. seq 1200, 1300, 1400이 차례로 도착할 때마다 아직 1100을 기다리므로 ACK 1100을 다시 보낸다. 중복 ACK가 3개다.
3. 송신자는 세 번째 중복 ACK에서 타임아웃 전에 seq 1100을 다시 보낸다.
4. 1100이 도착하면 수신자가 1200부터 1400까지 버퍼에 두는 구현이므로 ACK 1500을 보낸다. 버퍼링하지 않고 버리는 구현이면 ACK 1200이다.

</div>

### 예제 6: 연속 샘플로 타임아웃 갱신

<div class="callout callout--ex" data-label="풀이">

예제 2의 결과(EstimatedRTT = 84 ms, DevRTT = 14.5 ms)에서 다음 SampleRTT가 76 ms로 들어온다.

1. EstimatedRTT = 0.875 × 84 + 0.125 × 76 = 73.5 + 9.5 = 83 ms.
2. DevRTT = 0.75 × 14.5 + 0.25 × |76 - 83| = 10.875 + 1.75 = 12.625 ms.
3. TimeoutInterval = 83 + 4 × 12.625 = 83 + 50.5 = 133.5 ms.
4. 샘플이 평균 아래로 내려오자 EstimatedRTT가 조금 줄고, DevRTT도 줄어 타임아웃이 142 ms에서 133.5 ms로 낮아졌다. 안정적인 샘플이 이어지면 타임아웃은 EstimatedRTT에 가까워진다.

</div>

<p class="source">근거: cn-08, 순서 번호와 timeout 계산 구간. cn-20, HW2 순서 번호 유형을 새 숫자로 변형</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>ACK 번호 방향</mark>**: 받은 마지막 바이트 번호가 아니라 기다리는 다음 번호다.
- **<mark>세그먼트 번호 착각</mark>**: 순서 번호는 바이트 단위라 데이터 길이만큼 늘어난다.
- **<mark>타임아웃 두 배 규칙</mark>**: 타임아웃이 발생하면 간격을 두 배로 늘리고, 정상 ACK가 오면 공식으로 되돌린다.
- **<mark>rwnd와 cwnd의 혼동</mark>**: rwnd는 수신자가 알려 주는 버퍼 여유이고 cwnd는 송신자가 혼잡을 보고 정하는 값이다. 실제 전송 가능량은 두 값의 최솟값이다(다음 단원).
- **SYN과 FIN의 순서 번호 소비**: 데이터가 0바이트여도 SYN과 FIN은 순서 번호를 1 소비하므로 다음 ack가 1 커진다.

</div>

<aside class="supplement">

**보충 설명.** 연습 포인트: 순서 번호 표를 시작과 끝 바이트 두 열로 만들면 다음 번호가 바로 보인다. 끝 바이트 + 1이 다음 순서 번호이고 같은 값이 ACK로 돌아온다.

</aside>

## 핵심 요약

- 순서 번호는 <mark>바이트</mark>, ACK는 다음에 기대하는 바이트다.
- TimeoutInterval = EstimatedRTT + 4·DevRTT.
- 연결은 SYN, SYN+ACK, ACK 세 번으로 맺고 rwnd로 <mark>흐름</mark>을 제어한다.
