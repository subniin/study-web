---
title: Web과 Email
subject: computer-networks
order: 3
summary: HTTP의 요청과 응답, persistent 연결, 쿠키와 캐시, SMTP와 메일 접근 프로토콜을 정리한다.
coverage: mixed
sources:
  - { id: cn-03, pages: "1-67" }
  - { id: cn-19, pages: "1-4" }
---

## 이 단원에서 배울 것

- HTTP 요청 응답 구조와 비영속, 영속 연결의 <mark>응답 시간</mark>을 계산할 수 있다.
- 쿠키와 웹 <mark>캐시</mark>(조건부 GET)가 하는 일을 설명할 수 있다.
- 메일이 <mark>보낸</mark> 사람에서 받는 사람까지 가는 동안 쓰이는 프로토콜을 순서대로 말할 수 있다.

## 핵심 개념

### HTTP와 연결 방식

웹이 처음 설계될 때의 목표는 단순했다. 어느 컴퓨터에 있든 문서를 이름(URL)으로 불러올 수 있게 하자는 것이다. 이를 위해 HTTP는 "달라고 요청하면 주는" 식당 주문 같은 구조를 택했다. 손님(클라이언트)이 메뉴를 말하면 종업원(서버)이 가져다주고, 종업원은 손님이 지난번에 무엇을 시켰는지 기억하지 않는다. 기억하지 않기 때문에 서버가 단순해지고 수많은 클라이언트를 처리하기 쉽다.

HTTP는 클라이언트가 요청하고 서버가 응답하는 응용 계층 프로토콜이며 TCP 위에서 동작한다. <mark>서버</mark>는 이전 요청을 기억하지 않는 stateless 방식이다. 비영속(non-persistent) HTTP는 객체 하나마다 TCP 연결을 새로 맺고 닫는다.

객체 하나의 소요는 TCP 연결 설정 1 RTT, 요청과 응답 1 RTT, 그리고 전송 시간이다. 영속(persistent) HTTP는 연결을 유지해 첫 객체 뒤에는 연결 설정 RTT가 사라진다. 파이프라이닝이나 병렬 연결을 쓰면 더 줄어든다.

HTTP 메시지는 사람이 읽을 수 있는 텍스트다. 요청 메시지의 첫 줄(request line)은 메서드, URL, 버전으로 이루어지고, 이어서 Host, User-Agent 같은 헤더 줄들이 나온다. 응답 메시지의 첫 줄(status line)은 상태 코드를 담는다. 자주 보이는 코드를 정리하면 다음과 같다.

| 코드 | 이름 | 의미 |
|---|---|---|
| 200 | OK | 요청 성공, 본문 포함 |
| 301 | Moved Permanently | 객체가 영구히 옮겨짐, Location 헤더로 새 위치 안내 |
| 304 | Not Modified | 캐시 사본이 최신, 본문 없음 |
| 404 | Not Found | 요청한 객체가 서버에 없음 |
| 505 | HTTP Version Not Supported | 서버가 요청 버전을 지원하지 않음 |

연결 방식 비교는 다음과 같다. 객체가 n개일 때 RTT를 중심으로 센다.

| 방식 | 객체당 연결 설정 | 요청 방식 | 총 RTT 개수 (순차, 객체 n개) |
|---|---|---|---|
| 비영속 | 매번 | 한 개씩 | 2n |
| 영속, 파이프라이닝 없음 | 한 번 | 응답을 받고 다음 요청 | n + 1 |
| 영속, 파이프라이닝 | 한 번 | 응답을 기다리지 않고 연속 요청 | 약 2 (HTML 이후 객체들) |

비영속의 비용은 RTT뿐만이 아니다. 연결마다 서버가 버퍼와 변수를 할당해야 하고 TCP 슬로 스타트가 처음부터 다시 시작된다. 이 때문에 현대 브라우저는 영속 연결과 여러 개의 병렬 연결을 함께 쓴다.

<figure class="viz" data-viz="cmp">
<p class="viz-title">그림. HTTP 연결 방식</p>
<div class="viz-stage">
<div class="viz-tables" tabindex="0" role="region" aria-label="비교표, 가로로 움직여 볼 수 있음"><table class="viz-table viz-compare"><thead><tr><th scope="col">비지속 (HTTP/1.0)</th><th scope="col">지속 (HTTP/1.1, 2)</th></tr></thead><tbody><tr><td>객체마다 TCP 연결을 새로 수립</td><td>한 TCP 연결을 재사용</td></tr><tr><td>객체 1개: 2 RTT + 전송 시간</td><td>연결 수립은 처음 1 RTT만</td></tr><tr><td>객체 N개(직렬): 2(N+1) RTT</td><td>객체 N개: 1 RTT + N RTT</td></tr><tr><td>연결 오버헤드가 큼</td><td>파이프라이닝 시 약 2 RTT</td></tr></tbody></table></div>
</div>
<figcaption>지속 연결은 3-way handshake를 한 번만 치른다. HTTP는 상태가 없어서 쿠키로 상태를 보완한다.</figcaption>
</figure>

<figure class="viz" data-viz="flow">
<p class="viz-title">그림. 이메일 전달 경로</p>
<div class="viz-stage">
<ol class="viz-flow">
<li><b>보내는 UA</b><span>메일 작성</span></li>
<li><b>보내는 메일 서버</b><span>SMTP</span></li>
<li><b>받는 메일 서버</b><span>SMTP로 도착</span></li>
<li><b>받는 UA</b><span>IMAP/POP3로 읽기</span></li>
</ol>
</div>
<figcaption>서버 사이는 SMTP로 밀어 보내고(push), 받는 사람은 IMAP이나 POP3로 가져온다(pull).</figcaption>
</figure>

<p class="source">근거: cn-03, HTTP 개요와 persistent/non-persistent 구간</p>

### 쿠키와 웹 캐시

쿠키가 필요한 이유는 HTTP가 기억을 하지 않기 때문이다. 쇼핑몰에서 장바구니에 물건을 담았는데 다음 요청에서 서버가 나를 못 알아본다면 장바구니가 의미가 없다. <mark>쿠키</mark>는 식당의 번호표와 같다. 처음 방문하면 번호표(식별자)를 받고, 다음 방문부터 번호표를 보여 주면 서버가 자기 장부(DB)에서 내 기록을 찾는다.

<div class="callout callout--key" data-label="절차">

쿠키가 동작하는 순서는 네 단계다.

1. 클라이언트가 처음 요청을 보낸다. <mark>쿠키 헤더</mark>는 없다.
2. 서버가 응답에 `Set-Cookie: id=1678` 같은 헤더를 붙이고 자기 DB에 식별자 1678의 항목을 만든다.
3. 브라우저가 이 값을 쿠키 파일에 그 사이트 이름과 함께 저장한다.
4. 이후 같은 사이트로 보내는 모든 요청에 `Cookie: id=1678`을 붙이고, 서버는 DB에서 이 사용자의 기록을 찾는다.

</div>

편리한 만큼 같은 식별자로 사이트 안의 행동을 추적할 수 있어 개인정보 문제가 따른다.

쿠키는 서버가 Set-Cookie 헤더로 식별자를 내려 주고 브라우저가 이후 요청에 Cookie 헤더로 되돌려 보내 stateless 서버 위에서 상태를 유지하게 한다. 웹 캐시(proxy)는 가까운 곳에 사본을 두어 응답을 줄이고 접속 링크 부하를 낮춘다.

조건부 GET은 If-Modified-Since 헤더로 사본이 최신인지 묻고, 서버가 304 Not Modified를 응답하면 본문 없이 사본을 쓴다.

웹 캐시가 효과를 내는 이유는 두 가지다. 첫째, 가까운 캐시에서 응답하므로 사용자가 느끼는 응답 시간이 줄어든다. 둘째, 기관의 접속 링크를 지나는 트래픽이 줄어 링크를 증설하지 않고도 혼잡을 낮춘다. 캐시의 적중률(hit rate)이 h라면 평균 접근 지연은 h × (캐시 지연) + (1 - h) × (원 서버 지연)으로 계산한다.

캐시가 가진 사본이 오래되었을 위험은 조건부 GET이 해결한다. 서버는 If-Modified-Since에 담긴 날짜 이후 바뀌지 않았다면 본문 없이 304만 돌려주므로 확인 비용은 RTT 한 번뿐이다.

<p class="source">근거: cn-03, cookies와 web caching 구간</p>

### 이메일

이메일이 왜 지금과 같은 3단 구조(보내는 에이전트, 메일 서버, 받는 에이전트)가 되었을까? 받는 사람의 컴퓨터가 항상 켜져 있지 않기 때문이다. 우편함처럼 항상 열려 있는 메일 서버가 중간에서 메일을 맡아 두었다가 받는 사람이 접속할 때 건네준다. <mark>보내</mark>는 쪽 서버도 상대 서버가 잠시 꺼져 있으면 일정 간격으로 재시도하며 메일을 큐에 보관한다.

메일 시스템은 user agent, 메일 서버, SMTP로 구성된다. 보내는 쪽 에이전트에서 자기 메일 서버까지, 그리고 서버에서 서버까지는 SMTP(TCP 25)로 밀어 넣는 push 방식이다. 받는 사람이 자기 서버에서 메일을 가져올 때는 IMAP이나 POP3를 쓴다(pull). 웹메일은 에이전트와 서버 사이에 HTTP를 쓴다.

메일 프로토콜의 역할은 표로 정리하면 쉽다.

| 프로토콜 | 구간 | 방향 | 특징 |
|---|---|---|---|
| SMTP | 에이전트에서 자기 서버, 서버에서 서버 | push | TCP 25, 메일을 상대에게 밀어 넣음 |
| IMAP | 서버에서 수신 에이전트 | pull | 서버에 메일과 폴더 상태를 유지 |
| POP3 | 서버에서 수신 에이전트 | pull | 내려받고 서버에서 삭제하는 것이 기본 |
| HTTP | 웹메일 에이전트와 서버 사이 | pull/push 모두 | 브라우저가 서버와 직접 통신 |

SMTP 대화는 `HELO`, `MAIL FROM`, `RCPT TO`, `DATA`, `QUIT` 순서의 명령으로 이루어지며 서버가 숫자 코드(250 등)로 응답한다. 본문의 끝은 단독으로 있는 마침표 한 줄로 표시한다.

<aside class="supplement">

**보충 설명.** *push*는 보내는 쪽이 주도해 상대에게 밀어 넣는 방향, *pull*은 받는 쪽이 요청해 가져오는 방향이다. HTTP는 pull, SMTP는 push로 외우면 경로 문제에서 방향을 헷갈리지 않는다. IMAP은 서버에 메일을 두고 폴더 상태를 동기화하고, POP3는 내려받고 지우는 기본 동작이다.

</aside>

## 풀이 예제

### 예제 1: <mark>객체</mark> 8개를 받는 <mark>시간</mark>

<div class="callout callout--ex" data-label="풀이">

HTML 1개와 이미지 7개, 총 8개 객체. RTT는 50 ms, 객체 전송 시간은 객체당 5 ms로 가정한다. 병렬 연결은 쓰지 않는다.

1. 비영속: 객체마다 (연결 RTT + 요청 RTT + 전송) = 50 + 50 + 5 = 105 ms. 8개면 840 ms.
2. 영속(파이프라이닝 없음): 첫 객체 105 ms, 나머지 7개는 요청 RTT + 전송 = 55 ms씩 = 385 ms. 합 490 ms.
3. 파이프라이닝: 연결 설정 50 ms, HTML 요청과 응답 55 ms, 이미지 7개 요청을 연달아 보내 응답을 받는 데 RTT 50 ms와 전송 35 ms가 들어 합 190 ms가 된다.

</div>

### 예제 2: DNS까지 포함한 시간

<div class="callout callout--ex" data-label="풀이">

DNS 서버 3곳을 거치며 왕복이 각각 20, 30, 10 ms, 원 서버 RTT는 40 ms, 객체는 HTML 하나이고 전송 시간은 2 ms이다.

1. DNS 조회 합: 20 + 30 + 10 = 60 ms.
2. TCP 연결 40 ms, 요청과 응답 40 ms, 전송 2 ms로 82 ms.
3. 총 142 ms.

</div>

### 예제 3: 웹 <mark>캐시 평균</mark> <mark>접근 시간</mark>

<div class="callout callout--ex" data-label="풀이">

기관의 캐시 적중률이 0.4이고, 적중 시 캐시 응답이 10 ms, 적중하지 못하면 원 서버에서 받아 오는 데 200 ms가 걸린다.

1. 적중 경로의 기여: 0.4 × 10 = 4 ms.
2. 미스 경로의 기여: (1 - 0.4) × 200 = 0.6 × 200 = 120 ms.
3. 평균 접근 지연: 4 + 120 = 124 ms. 캐시가 없을 때의 200 ms보다 38% 줄었다.
4. 적중률이 0.8로 오르면 0.8 × 10 + 0.2 × 200 = 8 + 40 = 48 ms다. 적중률이 평균 지연을 좌우하는 것을 알 수 있다.

</div>

### 예제 4: 영속 연결에서 병렬 연결을 쓸 때

<div class="callout callout--ex" data-label="풀이">

RTT 50 ms, 객체 전송 시간 5 ms, HTML 1개와 이미지 8개. HTML을 받은 뒤 영속 연결 2개를 새로 열어 이미지를 4개씩 받는다(파이프라이닝 없음).

1. HTML: 연결 설정 50 ms + 요청 응답 50 ms + 전송 5 ms = 105 ms.
2. 두 연결을 동시에 여는 데 50 ms가 든다(서로 겹쳐 진행되므로 한 번만 더한다).
3. 연결당 이미지 4개: 4 × (요청 RTT 50 + 전송 5) = 220 ms.
4. 총합: 105 + 50 + 220 = 375 ms. 연결 1개로 순차 처리하면 105 + 8 × 55 = 545 ms이므로 병렬화로 170 ms 줄어든다.

</div>

<p class="source">근거: cn-03, HTTP 응답 시간 계산 구간. cn-19, HW1 풀이 유형(DNS와 HTTP 합산, 웹메일 프로토콜 경로)을 새 숫자로 변형</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>웹메일의 경로</mark>**: 보내는 사람 호스트에서 자기 서버까지는 HTTP, 서버에서 서버는 SMTP, 받는 쪽이 IMAP으로 가져오면 마지막 구간은 IMAP이다.
- **<mark>쿠키는 서버 상태가 아님</mark>**: 상태는 클라이언트가 들고 다니는 식별자와 서버 DB의 조합이다.
- **<mark>304 응답</mark>**: 본문이 없다. 캐시 적중이어도 서버에 확인하는 RTT는 든다.
- **<mark>POP3와 IMAP의 방향</mark>**: 둘 다 받는 쪽이 가져오는 pull이다. SMTP로 "받는다"고 말하지 않도록 주의한다. SMTP는 항상 push다.
- **HTTP가 stateless라는 말의 의미**: 서버가 요청 사이에 아무것도 저장하지 못한다는 뜻이 아니라, 프로토콜 자체가 이전 요청을 참조하지 않는다는 뜻이다. 상태는 쿠키 같은 응용 수준 장치가 얹는다.

</div>

<aside class="supplement">

**보충 설명.** 연습 포인트: 응답 시간 문제는 RTT 몇 번이 드는지를 먼저 세고, 그다음 전송 시간을 더한다. 연결 설정 RTT를 빠뜨리는 실수가 가장 흔하다.

</aside>

## 핵심 요약

- HTTP는 stateless이며 <mark>영속</mark> 연결은 연결 설정 RTT를 줄인다.
- <mark>쿠키</mark>는 상태 유지, 조건부 GET은 캐시 갱신 확인에 쓴다.
- <mark>메일</mark>은 SMTP로 서버까지 밀고 IMAP이나 POP3로 가져온다.
