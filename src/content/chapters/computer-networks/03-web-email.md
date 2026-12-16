---
title: L03 Web과 Email
subject: computer-networks
order: 3
summary: HTTP의 요청과 응답, persistent 연결, 쿠키와 캐시, SMTP와 메일 접근 프로토콜을 정리한다.
coverage: mixed
sources:
  - { id: cn-03, pages: "1-67" }
  - { id: cn-19, pages: "1-4" }
---

## 이 단원에서 배울 것

- HTTP 요청 응답 구조와 비영속, 영속 연결의 응답 시간을 계산할 수 있다.
- 쿠키와 웹 캐시(조건부 GET)가 하는 일을 설명할 수 있다.
- 메일이 보낸 사람에서 받는 사람까지 가는 동안 쓰이는 프로토콜을 순서대로 말할 수 있다.

## 핵심 개념

### HTTP와 연결 방식

HTTP는 클라이언트가 요청하고 서버가 응답하는 응용 계층 프로토콜이며 TCP 위에서 동작한다. 서버는 이전 요청을 기억하지 않는 stateless 방식이다. 비영속(non-persistent) HTTP는 객체 하나마다 TCP 연결을 새로 맺고 닫는다. 객체 하나의 소요는 TCP 연결 설정 1 RTT, 요청과 응답 1 RTT, 그리고 전송 시간이다. 영속(persistent) HTTP는 연결을 유지해 첫 객체 뒤에는 연결 설정 RTT가 사라진다. 파이프라이닝이나 병렬 연결을 쓰면 더 줄어든다.

![비지속(Non-persistent) HTTP와 지속(Persistent) HTTP의 RTT 비교 및 웹 캐시 동작](../../../assets/chapters/computer-networks/03-web-email.svg)

<p class="source">근거: cn-03, HTTP 개요와 persistent/non-persistent 구간</p>

### 쿠키와 웹 캐시

쿠키는 서버가 Set-Cookie 헤더로 식별자를 내려 주고 브라우저가 이후 요청에 Cookie 헤더로 되돌려 보내 stateless 서버 위에서 상태를 유지하게 한다. 웹 캐시(proxy)는 가까운 곳에 사본을 두어 응답을 줄이고 접속 링크 부하를 낮춘다. 조건부 GET은 If-Modified-Since 헤더로 사본이 최신인지 묻고, 서버가 304 Not Modified를 응답하면 본문 없이 사본을 쓴다.

<p class="source">근거: cn-03, cookies와 web caching 구간</p>

### 이메일

메일 시스템은 user agent, 메일 서버, SMTP로 구성된다. 보내는 쪽 에이전트에서 자기 메일 서버까지, 그리고 서버에서 서버까지는 SMTP(TCP 25)로 밀어 넣는 push 방식이다. 받는 사람이 자기 서버에서 메일을 가져올 때는 IMAP이나 POP3를 쓴다(pull). 웹메일은 에이전트와 서버 사이에 HTTP를 쓴다.

<aside class="supplement">

**보충 설명.** *push*는 보내는 쪽이 주도해 상대에게 밀어 넣는 방향, *pull*은 받는 쪽이 요청해 가져오는 방향이다. HTTP는 pull, SMTP는 push로 외우면 경로 문제에서 방향을 헷갈리지 않는다. IMAP은 서버에 메일을 두고 폴더 상태를 동기화하고, POP3는 내려받고 지우는 기본 동작이다.

</aside>

## 풀이 예제

### 예제 1: 객체 8개를 받는 시간

HTML 1개와 이미지 7개, 총 8개 객체. RTT는 50 ms, 객체 전송 시간은 객체당 5 ms로 가정한다. 병렬 연결은 쓰지 않는다.

1. 비영속: 객체마다 (연결 RTT + 요청 RTT + 전송) = 50 + 50 + 5 = 105 ms. 8개면 840 ms.
2. 영속(파이프라이닝 없음): 첫 객체 105 ms, 나머지 7개는 요청 RTT + 전송 = 55 ms씩 = 385 ms. 합 490 ms.
3. 파이프라이닝: 연결 설정 50 ms, HTML 요청과 응답 55 ms, 이미지 7개 요청을 연달아 보내 응답을 받는 데 RTT 50 ms와 전송 35 ms가 들어 합 190 ms가 된다.

### 예제 2: DNS까지 포함한 시간

DNS 서버 3곳을 거치며 왕복이 각각 20, 30, 10 ms, 원 서버 RTT는 40 ms, 객체는 HTML 하나이고 전송 시간은 2 ms이다.

1. DNS 조회 합: 20 + 30 + 10 = 60 ms.
2. TCP 연결 40 ms, 요청과 응답 40 ms, 전송 2 ms로 82 ms.
3. 총 142 ms.

<p class="source">근거: cn-03, HTTP 응답 시간 계산 구간. cn-19, HW1 풀이 유형(DNS와 HTTP 합산, 웹메일 프로토콜 경로)을 새 숫자로 변형</p>

## 자주 틀리는 부분

- **웹메일의 경로**: 보내는 사람 호스트에서 자기 서버까지는 HTTP, 서버에서 서버는 SMTP, 받는 쪽이 IMAP으로 가져오면 마지막 구간은 IMAP이다.
- **쿠키는 서버 상태가 아님**: 상태는 클라이언트가 들고 다니는 식별자와 서버 DB의 조합이다.
- **304 응답**: 본문이 없다. 캐시 적중이어도 서버에 확인하는 RTT는 든다.

<aside class="supplement">

**보충 설명.** 연습 포인트: 응답 시간 문제는 RTT 몇 번이 드는지를 먼저 세고, 그다음 전송 시간을 더한다. 연결 설정 RTT를 빠뜨리는 실수가 가장 흔하다.

</aside>

## 핵심 요약

- HTTP는 stateless이며 영속 연결은 연결 설정 RTT를 줄인다.
- 쿠키는 상태 유지, 조건부 GET은 캐시 갱신 확인에 쓴다.
- 메일은 SMTP로 서버까지 밀고 IMAP이나 POP3로 가져온다.

