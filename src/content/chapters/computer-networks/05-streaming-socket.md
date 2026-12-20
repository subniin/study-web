---
title: Streaming과 Socket
subject: computer-networks
order: 5
summary: 비디오 스트리밍의 DASH와 CDN, UDP와 TCP 소켓 프로그래밍의 호출 순서를 정리한다.
coverage: mixed
sources:
  - { id: cn-05, pages: "1-32" }
  - { id: cn-26 }
---

## 이 단원에서 배울 것

- 비디오가 <mark>프레임</mark>, 픽셀, 비트율 관점에서 어떻게 압축되고 전송되는지 설명할 수 있다.
- DASH와 CDN의 <mark>역할</mark>을 구분할 수 있다.
- UDP와 TCP <mark>소켓</mark> 프로그램의 호출 순서를 쓸 수 있다.

## 핵심 개념

### 비디오와 DASH

먼저 비디오가 얼마나 큰 데이터인지 감을 잡자. 1920×1080 해상도, 픽셀당 24비트, 초당 30프레임의 원본 영상은 1920 × 1080 × 24 × 30 = 약 1.49 Gbps다. 가정용 회선으로는 도저히 보낼 수 없는 값이므로 압축이 필수다. 실제 스트리밍은 5 Mbps 안팎이며 압축률이 약 300배라는 뜻이다.

압축이 가능한 이유는 한 장면 안에서 인접 픽셀이 비슷하고(공간 중복), 연속된 프레임이 거의 같기 때문이다. 대신 장면 변화가 큰 구간은 비트가 많이 들어 비트율이 오르내린다.

<div class="callout callout--def" data-label="정의">

<mark>**비디오**</mark>는 프레임의 연속이며 프레임은 픽셀의 배열이다. 공간 중복(한 이미지 안의 비슷한 영역)과 시간 중복(이웃 프레임의 비슷한 내용)을 줄여 압축하므로 비트율이 일정하지 않을 수 있다(VBR). 네트워크 지연이 요동치므로 클라이언트가 버퍼를 두고 재생을 늦춰 요동을 흡수한다.

</div>

DASH는 영상을 몇 초 단위 조각(chunk)으로 나누어 여러 비트율로 서버에 두고, 클라이언트가 측정한 처리량에 따라 조각마다 적절한 비트율을 요청한다. 매니페스트 파일이 조각의 URL 목록을 알려 준다. <mark>지능</mark>은 클라이언트 쪽에 있다.

<div class="callout callout--key" data-label="절차">

네트워크 처리량도 일정하지 않다. 그래서 단순한 방식(한 가지 비트율로 서버가 계속 밀어 줌)은 회선이 느려지면 끊기거나, 빠르게 개선되어도 낮은 화질만 본다. DASH가 이를 해결하는 순서는 다음과 같다.

1. <mark>서버</mark>는 영상을 몇 초 길이 조각으로 자르고 조각마다 여러 비트율 버전을 준비한다.
2. 클라이언트가 매니페스트 파일을 받아 어떤 조각이 어떤 URL에 있는지 안다.
3. <mark>클라이언트</mark>는 조각을 하나 받으며 처리량과 재생 버퍼 상태를 측정한다.
4. 다음 조각의 비트율을 측정값에 맞춰 골라 요청한다. 버퍼가 충분하면 높게, 비어 가면 낮게 고른다.

</div>

서버가 단순해지고 일반 HTTP 서버와 캐시를 그대로 쓸 수 있다는 점이 장점이다. 반대로 화질이 자주 바뀌면 시청 경험이 나빠지므로 알고리즘은 화질 안정성과 버퍼 안전성 사이의 균형을 잡는다.

<p class="source">근거: cn-05, video streaming과 DASH 구간</p>

### CDN

인기 영상 하나를 서버 한 곳에서 전 세계에 보낸다면 어떨까? 멀리 있는 사용자는 지연이 길고, 서버 접속 링크에는 같은 영상이 수없이 중복해서 흐르며, 서버 한 대가 고장 나면 서비스가 멈춘다. CDN은 사본을 곳곳에 미리 두어 이 세 문제를 함께 푼다.

콘텐츠 사본을 여러 지역에 두고 가까운 서버가 응답하게 하는 구조가 CDN이다. 서버와 사용자 사이의 거리와 병목 링크가 줄어 지연이 낮아지고 원 서버의 부하도 분산된다. 이름 질의를 이용해 사용자를 가까운 사본으로 안내하는 방식이 흔하다.

| 배치 방식 | 서버를 두는 위치 | 장점 | 단점 |
|---|---|---|---|
| enter deep | 접속망 안쪽 ISP 구내에 많이 분산 | 사용자와 가장 가까워 지연이 낮음 | 서버 수가 많아 관리가 어려움 |
| bring home | 주요 거점(IXP 근처)에 큰 클러스터 | 관리가 쉽고 비용이 낮음 | 사용자까지 경로가 더 김 |

사용자가 영상을 요청하면 DNS 단계에서 CDN이 개입한다. 원 서비스의 이름을 CNAME으로 CDN 이름에 연결해 두면 CDN의 DNS가 사용자 위치와 서버 부하를 보고 가장 적합한 사본 서버의 주소를 돌려준다. 해당 서버에 객체가 없으면 원 서버에서 가져와 저장한 뒤 응답한다.

<p class="source">근거: cn-05, CDN 구간</p>

### 소켓 프로그래밍

소켓을 건물의 우편 투입구에 비유해 보자. 응용 프로세스는 건물 안의 사람이고 네트워크는 바깥 우편망이다. 사람은 투입구(소켓)에 편지를 넣고 꺼낼 뿐 우편망의 내부는 모른다. UDP는 엽서처럼 매번 주소를 쓰고 보낸다. 받는 사람이 있는지 미리 확인하지 않고 도착도 보장하지 않는다. TCP는 전화처럼 먼저 상대를 불러 연결을 만든 뒤 대화한다.

연결 후에는 주소를 다시 말하지 않아도 바이트가 순서대로 전달된다.

소켓은 프로세스와 네트워크 사이의 문이다. UDP는 연결 설정 없이 데이터그램을 보낸다. 서버는 socket, bind 후 recvfrom으로 기다리고 클라이언트는 socket 후 sendto로 목적지 주소를 매번 지정한다. TCP는 서버가 socket, bind, listen, accept 순서로 대기하며 accept가 연결마다 새 소켓을 만든다.

클라이언트는 socket, connect 후 send와 recv를 한다. 서버의 환영 소켓(listening)과 연결 소켓은 다르다.

| 항목 | UDP 소켓 | TCP 소켓 |
|---|---|---|
| 소켓 종류 | SOCK_DGRAM | SOCK_STREAM |
| 서버 대기 | bind 후 recvfrom | bind, listen, accept |
| 목적지 지정 | sendto마다 지정 | connect 때 한 번 |
| 보낸 쪽 주소 확인 | recvfrom이 함께 반환 | 연결 소켓이 상대를 기억 |
| 데이터 경계 | 데이터그램 단위로 유지 | 바이트 스트림이라 경계 없음 |
| 신뢰성 | 응용이 책임 | 순서 보장과 재전송 제공 |

<figure class="viz" data-viz="steps">
<p class="viz-title">그림. UDP와 TCP 소켓 사용 순서</p>
<div class="viz-stage">
<ol class="viz-steps">
<li>
<h4>UDP: 연결 없음</h4>
<ol class="viz-flow"><li><b>소켓 생성</b></li><li><b>sendto</b><span>목적지 붙임</span></li><li><b>recvfrom</b><span>보낸 쪽 주소도 받음</span></li></ol>
<p>연결 설정 없이 패킷마다 목적지를 붙여 보낸다.</p>
</li>
<li>
<h4>TCP: 연결이 먼저</h4>
<ol class="viz-flow"><li><b>서버 listen</b><span>환영 소켓</span></li><li><b>클라이언트 connect</b><span>3-way</span></li><li><b>accept</b><span>연결 전용 새 소켓</span></li><li><b>send / recv</b><span>바이트 스트림</span></li></ol>
<p>환영 소켓이 요청을 받으면 클라이언트마다 새 연결 소켓을 만든다.</p>
</li>
</ol>
</div>
<figcaption>UDP는 소켓 하나로 여러 상대와 주고받는다. TCP는 상대마다 소켓이 하나씩 생긴다.</figcaption>
</figure>

```python
# TCP 서버 골격
s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
s.bind(("", 12000)); s.listen(1)
conn, addr = s.accept()      # 연결마다 새 소켓
data = conn.recv(1024)
conn.send(data.upper()); conn.close()
```

```python
# UDP 서버
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
s.bind(("", 12000))
while True:
    data, addr = s.recvfrom(2048)   # 보낸 쪽 주소도 함께 받는다
    s.sendto(data.upper(), addr)    # 그 주소로 응답
```

```python
# UDP 클라이언트
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
s.sendto(b"hello", ("서버주소", 12000))   # 보낼 때마다 목적지를 지정
data, _ = s.recvfrom(2048)
s.close()
```

```python
# TCP 클라이언트
s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
s.connect(("서버주소", 12000))   # 3-way handshake가 일어남
s.send(b"hello")                # 연결이 있으므로 목적지를 다시 쓰지 않음
data = s.recv(1024)
s.close()
```

<aside class="supplement">

**보충 설명.** TCP는 바이트 스트림이라 한 번의 send가 한 번의 recv와 대응하지 않는다. 메시지 경계는 응용 프로그램이 길이 필드나 구분자로 직접 만들어야 한다. UDP는 데이터그램 단위로 경계가 유지된다.

</aside>

## 풀이 예제

### 예제 1: <mark>적응형 비트율</mark> <mark>선택</mark>

<div class="callout callout--ex" data-label="풀이">

사용할 수 있는 비트율은 1, 2.5, 5 Mbps이다. 클라이언트가 직전 조각을 받으며 측정한 처리량이 3.2 Mbps이다.

1. 측정 처리량을 넘지 않는 가장 높은 비트율은 2.5 Mbps다.
2. 다음 측정이 6 Mbps로 올라가면 5 Mbps를 요청한다.
3. 측정이 0.8 Mbps로 떨어지면 1 Mbps도 처리량을 넘으므로 가장 낮은 값을 고르고, 버퍼가 비지 않는지를 함께 본다.

</div>

### 예제 2: <mark>호출</mark> 순서 맞추기

<div class="callout callout--ex" data-label="풀이">

TCP 서버의 호출 순서를 쓰라.

1. socket으로 소켓 생성.
2. bind로 포트 지정, listen으로 대기 상태.
3. accept로 연결 수락, 새 소켓 반환.
4. recv와 send로 데이터 교환, close로 종료.

</div>

### 예제 3: <mark>재생</mark> 버퍼가 비는 시각

<div class="callout callout--ex" data-label="풀이">

영상 비트율은 4 Mbps이고 네트워크 처리량은 3 Mbps다. 클라이언트는 4초 분량을 받은 뒤 재생을 시작한다.

1. 4초 분량의 데이터는 4 × 4 = 16 Mb다. 3 Mbps로 받으면 16 / 3 ≈ 5.33초 뒤 재생을 시작한다.
2. 재생이 시작되면 버퍼는 초당 4 - 3 = 1 Mb씩 줄어든다.
3. 처음 16 Mb가 1 Mb/s로 줄어 16초 뒤에 버퍼가 빈다. 요청 시작 후로는 약 5.33 + 16 = 21.33초 시점이다.
4. 이 시점에 재생이 멈춘다. 처리량 3 Mbps보다 낮은 2.5 Mbps 비트율(예제 1의 선택지)을 고르면 버퍼가 줄지 않고 늘어난다.

</div>

### 예제 4: 원본 비트율과 압축률

<div class="callout callout--ex" data-label="풀이">

해상도 1280×720, 픽셀당 24비트, 초당 24프레임의 원본을 2 Mbps로 압축해 보낸다.

1. 프레임당 비트 수: 1280 × 720 × 24 = 22,118,400비트.
2. 초당 비트: 22,118,400 × 24 = 530,841,600 bps, 약 531 Mbps.
3. 압축률: 531 / 2 ≈ 265배.
4. 10분(600초) 영상의 전송량은 2 Mbps × 600 = 1,200 Mb = 150 MB다. 원본이면 약 39.8 GB가 된다. (531 Mbps × 600 / 8 = 39,813 MB)

</div>

### 예제 5: 조각 단위 비트율 선택 과정

<div class="callout callout--ex" data-label="풀이">

조각 길이 2초, 비트율 선택지 1, 2.5, 5 Mbps다. 클라이언트가 직전 조각을 받으며 측정한 처리량이 3.2, 6.0, 2.0, 0.8 Mbps로 변한다. 단순 규칙(측정값 이하 중 최대)을 쓴다.

1. 3.2 Mbps 측정 후 다음 조각: 2.5 Mbps.
2. 6.0 Mbps 측정 후: 5 Mbps. 조각 크기는 5 × 2 = 10 Mb이고 6 Mbps로 받으면 약 1.67초가 걸려 조각 길이 2초보다 짧으므로 버퍼가 늘어난다.
3. 2.0 Mbps 측정 후: 선택지 중 2.0 이하는 1 Mbps뿐이다. 2 Mb를 2 Mbps로 받으면 1초이므로 버퍼가 늘어난다.
4. 0.8 Mbps 측정 후: 가장 낮은 1 Mbps라도 처리량보다 크므로 조각(2 Mb)을 받는 데 2.5초가 걸려 재생보다 느리다. 버퍼가 줄고 반복되면 재생이 멈춘다.

</div>

<p class="source">근거: cn-05, DASH와 소켓 호출 구간. cn-26, 소켓 연결 실습 코드의 호출 구조를 일반화</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>DASH의 결정 주체</mark>**: 서버가 아니라 클라이언트가 비트율을 고른다.
- **<mark>accept의 반환값</mark>**: 환영 소켓이 아니라 새 연결 소켓이다. 서버는 환영 소켓으로 계속 새 연결을 받는다.
- **UDP의 connect**: 보통은 필요 없다. sendto에서 목적지를 지정한다.
- **TCP recv 한 <mark>번이</mark> 메시지 하나가 아님**: send를 두 번 했더라도 recv 한 번에 합쳐서 오거나 나뉘어 올 수 있다. 길이 필드를 두어 직접 경계를 만든다.
- **<mark>CDN이 원 서버를 대체한다는 오해</mark>**: CDN은 사본을 둘 뿐이며 원본은 원 서버에 있다. 없는 객체는 원 서버에서 가져온다.

</div>

<aside class="supplement">

**보충 설명.** 연습 포인트: 처리량과 비트율 문제는 안전 여유를 둘 수도 있다. 실제 구현은 측정 평균과 버퍼 수준을 함께 보지만 시험 문제는 보통 단순한 최대 선택 규칙을 쓴다.

</aside>

## 핵심 요약

- DASH는 조각별로 클라이언트가 비트율을 선택하며 CDN은 <mark>사본</mark>을 가까이 둔다.
- UDP는 sendto와 recvfrom, TCP는 listen, accept, connect를 쓴다.
- TCP는 <mark>바이트 스트림이라</mark> 메시지 경계를 응용이 정한다.
