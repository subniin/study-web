---
title: L05 Streaming과 Socket
subject: computer-networks
order: 5
summary: 비디오 스트리밍의 DASH와 CDN, UDP와 TCP 소켓 프로그래밍의 호출 순서를 정리한다.
coverage: mixed
sources:
  - { id: cn-05, pages: "1-32" }
  - { id: cn-26 }
---

## 이 단원에서 배울 것

- 비디오가 프레임, 픽셀, 비트율 관점에서 어떻게 압축되고 전송되는지 설명할 수 있다.
- DASH와 CDN의 역할을 구분할 수 있다.
- UDP와 TCP 소켓 프로그램의 호출 순서를 쓸 수 있다.

## 핵심 개념

### 비디오와 DASH

비디오는 프레임의 연속이며 프레임은 픽셀의 배열이다. 공간 중복(한 이미지 안의 비슷한 영역)과 시간 중복(이웃 프레임의 비슷한 내용)을 줄여 압축하므로 비트율이 일정하지 않을 수 있다(VBR). 네트워크 지연이 요동치므로 클라이언트가 버퍼를 두고 재생을 늦춰 요동을 흡수한다. DASH는 영상을 몇 초 단위 조각(chunk)으로 나누어 여러 비트율로 서버에 두고, 클라이언트가 측정한 처리량에 따라 조각마다 적절한 비트율을 요청한다. 매니페스트 파일이 조각의 URL 목록을 알려 준다. 지능은 클라이언트 쪽에 있다.

<p class="source">근거: cn-05, video streaming과 DASH 구간</p>

### CDN

콘텐츠 사본을 여러 지역에 두고 가까운 서버가 응답하게 하는 구조가 CDN이다. 서버와 사용자 사이의 거리와 병목 링크가 줄어 지연이 낮아지고 원 서버의 부하도 분산된다. 이름 질의를 이용해 사용자를 가까운 사본으로 안내하는 방식이 흔하다.

<p class="source">근거: cn-05, CDN 구간</p>

### 소켓 프로그래밍

소켓은 프로세스와 네트워크 사이의 문이다. UDP는 연결 설정 없이 데이터그램을 보낸다. 서버는 socket, bind 후 recvfrom으로 기다리고 클라이언트는 socket 후 sendto로 목적지 주소를 매번 지정한다. TCP는 서버가 socket, bind, listen, accept 순서로 대기하며 accept가 연결마다 새 소켓을 만든다. 클라이언트는 socket, connect 후 send와 recv를 한다. 서버의 환영 소켓(listening)과 연결 소켓은 다르다.

![DASH 적응형 스트리밍/CDN 구조와 UDP vs TCP 소켓 프로그래밍 흐름 비교](../../../assets/chapters/computer-networks/05-streaming-socket.svg)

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

### 예제 1: 적응형 비트율 선택

사용할 수 있는 비트율은 1, 2.5, 5 Mbps이다. 클라이언트가 직전 조각을 받으며 측정한 처리량이 3.2 Mbps이다.

1. 측정 처리량을 넘지 않는 가장 높은 비트율은 2.5 Mbps다.
2. 다음 측정이 6 Mbps로 올라가면 5 Mbps를 요청한다.
3. 측정이 0.8 Mbps로 떨어지면 1 Mbps도 처리량을 넘으므로 가장 낮은 값을 고르고, 버퍼가 비지 않는지를 함께 본다.

### 예제 2: 호출 순서 맞추기

TCP 서버의 호출 순서를 쓰라.

1. socket으로 소켓 생성.
2. bind로 포트 지정, listen으로 대기 상태.
3. accept로 연결 수락, 새 소켓 반환.
4. recv와 send로 데이터 교환, close로 종료.

### 예제 3: 재생 버퍼가 비는 시각

영상 비트율은 4 Mbps이고 네트워크 처리량은 3 Mbps다. 클라이언트는 4초 분량을 받은 뒤 재생을 시작한다.

1. 4초 분량의 데이터는 4 × 4 = 16 Mb다. 3 Mbps로 받으면 16 / 3 ≈ 5.33초 뒤 재생을 시작한다.
2. 재생이 시작되면 버퍼는 초당 4 - 3 = 1 Mb씩 줄어든다.
3. 처음 16 Mb가 1 Mb/s로 줄어 16초 뒤에 버퍼가 빈다. 요청 시작 후로는 약 5.33 + 16 = 21.33초 시점이다.
4. 이 시점에 재생이 멈춘다. 처리량 3 Mbps보다 낮은 2.5 Mbps 비트율(예제 1의 선택지)을 고르면 버퍼가 줄지 않고 늘어난다.

<p class="source">근거: cn-05, DASH와 소켓 호출 구간. cn-26, 소켓 연결 실습 코드의 호출 구조를 일반화</p>

## 자주 틀리는 부분

- **DASH의 결정 주체**: 서버가 아니라 클라이언트가 비트율을 고른다.
- **accept의 반환값**: 환영 소켓이 아니라 새 연결 소켓이다. 서버는 환영 소켓으로 계속 새 연결을 받는다.
- **UDP의 connect**: 보통은 필요 없다. sendto에서 목적지를 지정한다.

<aside class="supplement">

**보충 설명.** 연습 포인트: 처리량과 비트율 문제는 안전 여유를 둘 수도 있다. 실제 구현은 측정 평균과 버퍼 수준을 함께 보지만 시험 문제는 보통 단순한 최대 선택 규칙을 쓴다.

</aside>

## 핵심 요약

- DASH는 조각별로 클라이언트가 비트율을 선택하며 CDN은 사본을 가까이 둔다.
- UDP는 sendto와 recvfrom, TCP는 listen, accept, connect를 쓴다.
- TCP는 바이트 스트림이라 메시지 경계를 응용이 정한다.

