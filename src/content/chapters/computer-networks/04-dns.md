---
title: DNS
subject: computer-networks
order: 4
summary: 도메인 이름이 IP 주소로 바뀌는 계층형 구조, 재귀와 반복 질의, 캐싱과 리소스 레코드를 정리한다.
coverage: mixed
sources:
  - { id: cn-04, pages: "1-22" }
---

## 이 단원에서 배울 것

- DNS가 해결하는 문제와 계층형 <mark>서버 구조</mark>를 설명할 수 있다.
- <mark>재귀</mark> 질의와 반복 질의에서 질의 횟수를 세고 소요 시간을 계산할 수 있다.
- 주요 <mark>리소스</mark> 레코드(A, NS, CNAME, MX)의 용도를 구분할 수 있다.

## 핵심 개념

### 이름과 주소를 잇는 분산 DB

DNS가 없던 초기 인터넷에서는 모든 호스트 이름과 주소를 한 파일(hosts.txt)에 모아 모든 컴퓨터가 복사해 갔다. 호스트가 수십 대일 때는 문제가 없었지만 수가 늘면서 파일 갱신, 이름 충돌, 배포 부담이 감당할 수 없게 되었다. 전화번호부에 비유하면 전국 모든 번호를 책 한 권에 담아 모두에게 나눠 주는 방식이다.

DNS는 이를 "지역별로 나눈 번호부와, 어느 번호부를 펼칠지 알려 주는 안내 창구"로 바꾼 것이다.

<div class="callout callout--def" data-label="정의">

<mark>**사람**</mark>은 이름을 기억하고 라우터는 IP 주소로 전달하므로 둘을 이어 주는 서비스가 필요하다. 한 대의 서버가 모든 이름을 맡으면 단일 장애점, 트래픽 집중, 거리 문제가 생기므로 DNS는 계층형 분산 데이터베이스로 만든다.

</div>

루트 서버가 최상위 도메인(TLD, 예: com, org, kr) 서버를 알려 주고, TLD 서버가 권한(authoritative) 서버를 알려 주며, 권한 서버가 이름과 주소의 실제 짝을 보관한다. 기관의 로컬 DNS 서버는 호스트의 질의를 대신 처리하는 대리인이다.

이름은 오른쪽에서 왼쪽으로 읽으며 범위를 좁힌다. `www.example.com.`에서 맨 뒤의 점은 루트, `com`은 TLD, `example`은 그 아래 기관, `www`는 기관이 관리하는 호스트다. 각 기관은 자기 도메인 아래의 이름을 스스로 관리하므로 중앙의 부담이 없다.

DNS는 주소 변환 외에도 호스트 별칭, 메일 서버 이름, 여러 서버로 부하를 나누는 일(한 이름에 여러 주소를 번갈아 돌려줌)을 함께 맡는다.

<p class="source">근거: cn-04, DNS 구조와 서버 계층 구간</p>

### 반복 질의와 재귀 질의

반복(iterated) 질의에서는 로컬 서버가 루트, TLD, 권한 서버에 차례로 직접 물어보고 각 서버는 다음에 물어볼 곳을 알려 준다. 재귀(recursive) 질의에서는 질의받은 서버가 다음 서버에 대신 물어보고 최종 답을 돌려준다.

<div class="callout callout--def" data-label="정의">

<mark>**재귀**</mark>는 윗 계층 서버의 부담이 커서 실제로는 호스트에서 로컬 서버까지만 재귀, 그 뒤는 반복을 주로 쓴다. <mark>로컬 서버</mark>는 답을 일정 시간(TTL) 캐시해 같은 질의를 줄인다. TLD 서버 주소는 거의 항상 캐시에 있어 루트 서버 질의는 드물다.

</div>

<figure class="viz" data-viz="steps">
<p class="viz-title">그림. DNS 이름 풀이 순서</p>
<div class="viz-stage">
<ol class="viz-steps">
<li>
<h4>재귀 질의</h4>
<ol class="viz-flow"><li><b>호스트</b></li><li><b>Local DNS</b><span>대신 해결</span></li></ol>
<p>호스트는 Local DNS에 한 번만 묻고, 최종 답이 올 때까지 기다린다.</p>
</li>
<li>
<h4>반복 질의</h4>
<ol class="viz-flow"><li><b>Root</b><span>TLD 주소 반환</span></li><li><b>TLD</b><span>권한 서버 반환</span></li><li><b>Authoritative</b><span>IP 반환</span></li></ol>
<p>Local DNS가 Root, TLD, 권한 서버를 차례로 찾아 가며 다음 네임서버(NS)를 받는다.</p>
</li>
<li>
<h4>응답과 캐시</h4>
<ol class="viz-flow"><li><b>A 레코드</b><span>IP 주소</span></li><li><b>호스트에 응답</b></li><li><b>TTL 동안 캐시</b></li></ol>
<p>최종 IP(A 레코드)를 호스트에 돌려주고 TTL 동안 캐시에 둔다.</p>
</li>
</ol>
</div>
<figcaption>호스트에서 Local DNS까지는 재귀, Local DNS에서 위쪽 서버까지는 반복 질의가 보통이다. 레코드: A(이름→IP), NS, CNAME(별칭), MX(메일 서버).</figcaption>
</figure>

캐시가 성능의 열쇠인 이유를 살펴보자. 인터넷 이름 질의의 대부분은 인기 있는 소수의 이름에 몰리고, TLD 서버의 주소는 거의 모든 질의에서 필요하다. 그래서 로컬 서버는 한 번 얻은 NS, A 레코드를 TTL 동안 보관하고 다음 질의에서 재사용한다. TTL이 길면 질의가 줄지만 주소를 바꿔도 반영이 늦고, 짧으면 반대다. 서비스 이전 전에 TTL을 미리 낮추는 운영 관행이 여기서 나온다.

<p class="source">근거: cn-04, iterated와 recursive query 구간</p>

### 리소스 레코드

<div class="callout callout--def" data-label="정의">

<mark>**레코드**</mark>는 (name, value, type, ttl) 형태다. A는 이름에서 IPv4 주소, NS는 도메인을 맡은 권한 서버의 이름, CNAME은 별칭에서 정식 이름, MX는 메일 서버 이름이다. AAAA는 IPv6 주소를 준다.

</div>

<div class="callout callout--key" data-label="핵심">

| type | name | value | 의미 |
|---|---|---|---|
| A | www.example.com | 203.0.113.10 | 이름에서 IPv4 주소 |
| NS | example.com | ns1.example.com | 이 도메인을 맡은 권한 서버의 이름 |
| A (glue) | ns1.example.com | 203.0.113.53 | 권한 서버 이름에서 주소 |
| CNAME | web.example.com | www.example.com | 별칭에서 정식 이름 |
| MX | example.com | mail.example.com | 메일 서버의 이름 |

</div>

| 항목 | 반복 질의 | 재귀 질의 |
|---|---|---|
| 다음 서버에 묻는 주체 | 로컬 서버가 직접 | 질의받은 서버가 대신 |
| 각 서버의 응답 | 다음에 물어볼 서버를 알려 준다 | 최종 답을 돌려준다 |
| 상위 서버의 부담 | 작다 | 크다(대신 물어 주는 동안 상태를 유지) |
| 질의 순서 | 로컬이 루트, TLD, 권한 서버에 차례로 묻는다 | 로컬에서 루트, TLD, 권한 서버로 전달되고 답이 역순으로 돌아온다 |

이름 확인에서 서버 종류별 역할은 다음과 같다.

| 서버 | 아는 것 | 응답하는 내용 |
|---|---|---|
| 루트 | 모든 TLD 서버의 위치 | TLD 서버의 NS와 glue A |
| TLD (com, kr 등) | 그 TLD 아래 각 도메인의 권한 서버 | 권한 서버의 NS와 glue A |
| 권한 서버 | 자기 도메인의 호스트 주소 | A, AAAA, CNAME, MX의 최종 답 |
| 로컬 서버 | 직접 보유한 레코드는 없고 캐시만 보유 | 호스트 대신 질의하고 캐시에서 응답 |

<aside class="supplement">

**보충 설명.** *authoritative*는 해당 도메인의 공식 답을 가진다는 뜻이다. DNS는 보통 UDP 53번 포트를 쓰고 응답이 클 때 TCP로 전환한다. 캐시된 답은 TTL이 지나면 폐기되므로 주소 변경이 즉시 전파되지 않을 수 있다.

</aside>

## 풀이 예제

### 예제 1: 질의 <mark>횟수</mark>와 <mark>시간</mark>

<div class="callout callout--ex" data-label="풀이">

호스트에서 로컬 서버까지 RTT 5 ms, 로컬에서 루트까지 30 ms, TLD까지 20 ms, 권한 서버까지 25 ms. 로컬 서버 캐시는 비어 있다. 반복 질의로 이름 하나를 찾는다.

1. 호스트에서 로컬 서버 질의 1회: 5 ms.
2. 로컬에서 루트, TLD, 권한 서버 질의 3회: 30 + 20 + 25 = 75 ms.
3. 합계 80 ms. 이후 TTL 안에 같은 이름을 다시 묻으면 로컬 서버 캐시 적중으로 5 ms다.

</div>

### 예제 2: TLD <mark>캐시 적중</mark>

<div class="callout callout--ex" data-label="풀이">

같은 로컬 서버에 다른 이름이 들어오고 TLD 서버 주소는 캐시에 있다.

1. 루트 질의를 생략한다. 호스트와 로컬 5 ms, TLD 20 ms, 권한 25 ms.
2. 합계 50 ms. 캐시가 없을 때의 80 ms보다 30 ms 줄어든다.

</div>

### 예제 3: 레코드를 이용한 질의 추적

<div class="callout callout--ex" data-label="풀이">

캐시가 비어 있는 로컬 서버에서 호스트가 `web.example.com`의 주소를 묻는다. 반복 질의다.

1. 로컬에서 루트: 루트는 답 대신 NS 레코드 (com, a.gtld-servers.net)와 glue A 레코드를 돌려준다.
2. 로컬에서 com TLD 서버: (example.com, ns1.example.com)인 NS 레코드와 (ns1.example.com, 203.0.113.53)인 glue A 레코드를 받는다.
3. 로컬에서 ns1.example.com(203.0.113.53): 권한 서버가 CNAME 레코드 (web.example.com, www.example.com)와 A 레코드 (www.example.com, 203.0.113.10)를 함께 돌려준다.
4. 로컬 서버는 호스트에게 203.0.113.10을 알려 준다. 호스트가 로컬 서버에 한 번, 로컬 서버가 세 서버에 각각 한 번씩 질의했으므로 질의는 4회, 응답도 4회다.
5. 같은 질의를 모두 재귀로 하면 질의와 응답 수는 같지만 루트와 TLD 서버가 대신 묻는 동안 상태를 유지해야 한다.

</div>

### 예제 4: <mark>캐시</mark> 적중률을 반영한 평균 질의 시간

<div class="callout callout--ex" data-label="풀이">

예제 1의 환경(호스트와 로컬 5 ms, 전체 반복 질의 75 ms)에서 로컬 서버 캐시 적중률이 70%라고 하자. 적중하면 로컬이 바로 답한다.

1. 적중한 경우의 소요: 5 ms. 확률 0.7.
2. 적중하지 못한 경우: 5 + 75 = 80 ms. 확률 0.3.
3. 평균: 0.7 × 5 + 0.3 × 80 = 3.5 + 24 = 27.5 ms.
4. 캐시가 없을 때(80 ms)와 비교하면 약 65% 줄었다. 질의에서 가장 비싼 부분은 로컬 서버가 바깥 서버에 묻는 구간이므로 캐시가 이 구간을 건너뛰게 한다는 것이 효과의 원인이다.

</div>

<p class="source">근거: cn-04, DNS 질의 흐름과 캐싱 구간. 숫자는 새로 설정</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>로컬 DNS 서버는 계층의 일부가 아니다</mark>**: 로컬 서버는 대신 묻는 대리인이며 루트, TLD, 권한 서버와 역할이 다르다.
- **<mark>NS와 A의 혼동</mark>**: NS의 값은 서버 이름이고, 그 서버의 주소는 별도의 A 레코드(glue)로 준다.
- **<mark>재귀와 반복의 방향</mark>**: 반복에서는 로컬 서버가 모든 서버를 직접 찾아간다.
- **<mark>TTL의 단위와 의미</mark>**: TTL은 캐시가 레코드를 보관해도 되는 시간이며 서버가 레코드를 삭제하는 시각이 아니다. 만료되면 캐시는 다시 질의한다.
- **CNAME 뒤의 이름 해석**: CNAME은 주소가 아니라 다른 이름을 알려 주므로 그 이름의 A 레코드를 한 번 더 찾아야 한다. 권한 서버가 둘을 함께 돌려주면 추가 질의가 필요 없다.

</div>

<aside class="supplement">

**보충 설명.** 연습 포인트: 질의 문제는 누가 누구에게 몇 번 묻는지를 화살표로 그린 뒤 화살표 개수와 RTT를 곱해 더한다.

</aside>

## 핵심 요약

- DNS는 <mark>계층형 분산</mark> DB이며 루트, TLD, 권한 서버 순으로 좁혀 간다.
- <mark>캐시</mark>는 TTL 동안 질의 횟수를 줄인다.
- <mark>레코드 종류</mark>: A, AAAA, NS, CNAME, MX.
