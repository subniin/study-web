---
title: SDN과 ICMP
subject: computer-networks
order: 17
summary: SDN 제어 평면 구조와 OpenFlow, ICMP 메시지와 traceroute, 네트워크 관리 프로토콜을 정리한다.
coverage: mixed
sources:
  - { id: cn-17, pages: "1-45" }
  - { id: cn-21, pages: "1-4" }
---

## 이 단원에서 배울 것

- 라우터별 제어 평면과 논리적으로 중앙집중된 SDN <mark>제어 평면</mark>을 비교할 수 있다.
- OpenFlow의 주요 메시지를 <mark>구분할</mark> 수 있다.
- ICMP 메시지와 traceroute의 <mark>동작</mark>을 설명할 수 있다.

## 핵심 개념

### SDN

<div class="callout callout--def" data-label="정의">

<mark>**전통적 라우터**</mark>는 하드웨어, 운영체제, 프로토콜 구현이 한 제조사의 폐쇄된 상자에 묶여 있었다. 새 라우팅 방식을 쓰고 싶어도 제조사가 지원해 줘야 했다. 스마트폰 시장에서 하드웨어와 운영체제, 앱이 분리되어 발전한 것처럼 네트워크도 분리하자는 것이 SDN의 동기다. 또 장비마다 설정을 따로 해야 하는 운영 부담이 컸다.

</div>

컨트롤러 한 곳에서 정책을 바꾸면 전체 망에 일관되게 반영되는 것이 큰 이점이다.

<div class="callout callout--def" data-label="정의">

<mark>**전통적 방식**</mark>은 각 라우터가 라우팅 알고리즘 모듈과 포워딩 테이블을 함께 가진다. SDN은 제어 평면을 라우터 밖으로 분리해 원격 컨트롤러가 계산하고 각 장비에 플로 테이블을 설치한다. 분리하면 라우팅 정책을 소프트웨어로 바꾸기 쉽고 망 전체를 보고 최적화할 수 있으며 개방형 인터페이스로 장비와 소프트웨어를 따로 발전시킬 수 있다.

</div>

SDN 컨트롤러는 아래로는 장비와 통신하는 계층, 가운데는 망 상태 관리, 위로는 응용을 위한 인터페이스로 구성된다.

<figure class="viz" data-viz="layers">
<p class="viz-title">그림. SDN 아키텍처 (위에서 아래로)</p>
<div class="viz-stage">
<ol class="viz-layers">
<li><b>제어 응용</b><span>라우팅, 방화벽</span></li>
<li><b>Northbound API</b><span>REST 등, 추상화</span></li>
<li><b>SDN 컨트롤러</b><span>네트워크 OS, 전역 상태</span></li>
<li><b>Southbound API</b><span>OpenFlow</span></li>
<li><b>데이터 평면</b><span>Match + Action</span></li>
</ol>
</div>
<figcaption>제어 평면을 컨트롤러로 모으고 스위치는 표대로 전달만 한다. ICMP는 IP 위에서 오류를 알리고 ping(Echo Type 8과 0)으로 도달성을 본다. 제어 응용에는 로드밸런서도 있고, Southbound API는 OpenFlow로 플로 테이블을 배포한다.</figcaption>
</figure>

<div class="callout callout--key" data-label="핵심">

| 항목 | 라우터별 제어 평면 | SDN |
|---|---|---|
| 경로 계산 위치 | 각 라우터 | 원격 컨트롤러 |
| 라우터의 역할 | 계산과 포워딩 | 포워딩(플로 테이블 따름) |
| 정책 변경 | 장비마다 설정 | 컨트롤러 소프트웨어 수정 |
| 시야 | 이웃 정보 중심 | 망 전체 상태 |
| 단일 장애점 | 없음 | 컨트롤러(복제로 대응) |

</div>

<p class="source">근거: cn-17, SDN 개요와 controller 구조 구간</p>

### OpenFlow 메시지

방향을 중심으로 정리하면 헷갈리지 않는다.

| 방향 | 메시지 | 용도 |
|---|---|---|
| 컨트롤러에서 스위치 | features | 스위치의 능력과 포트 조회 |
| 컨트롤러에서 스위치 | modify-state | 플로 항목 추가, 수정, 삭제 |
| 컨트롤러에서 스위치 | read-state | 카운터, 항목 통계 조회 |
| 컨트롤러에서 스위치 | packet-out | 특정 패킷을 지정 포트로 내보냄 |
| 스위치에서 컨트롤러 | packet-in | 일치하는 항목이 없는 패킷 전달 |
| 스위치에서 컨트롤러 | flow-removed | 항목이 만료되어 삭제됨 |
| 스위치에서 컨트롤러 | port status | 포트 상태 변화 알림 |

컨트롤러에서 스위치로 보내는 주요 메시지는 features(능력 조회), configuration, modify-state(플로 항목 추가, 삭제), read-state, packet-out(패킷을 특정 포트로 내보내라는 지시)이다.

스위치에서 컨트롤러로는 packet-in(맞는 항목이 없는 패킷 전달), flow-removed(항목이 만료됨), port status(포트 상태 변화)를 보낸다.

<p class="source">근거: cn-17, OpenFlow protocol 구간</p>

### ICMP와 네트워크 관리

ICMP는 IP가 직접 처리하지 못하는 "상황 보고"를 담당한다. 예를 들어 TTL이 0이 되어 패킷을 버린 라우터는 출발지에게 이 사실을 알려야 하는데, 그 알림은 IP 위의 ICMP 메시지로 전달된다. ICMP 자체도 IP 데이터그램에 실려 가므로 신뢰성이 보장되지는 않는다.

| 유형 | 의미 | 쓰이는 경우 |
|---|---|---|
| 0 | echo reply | ping 응답 |
| 3 | destination unreachable | 목적지, 포트, 프로토콜에 도달 불가 |
| 8 | echo request | ping 요청 |
| 11 | TTL expired | 경로 중 TTL이 0이 됨, traceroute가 이용 |

traceroute의 원리는 일부러 TTL을 낮게 설정해 라우터가 대신 신분을 밝히게 하는 것이다. 첫 패킷의 TTL을 1로 보내면 첫 라우터가 TTL을 0으로 만들고 폐기하며 ICMP 유형 11을 출발지로 돌려보낸다. 응답의 출발지 주소가 첫 라우터의 주소다. TTL을 2로 올리면 두 번째 라우터가 응답한다.

이렇게 TTL을 올리며 반복하면 경로 위 라우터가 순서대로 드러난다. 보통 홉마다 프로브를 3번씩 보내 RTT 세 개를 표시한다.

ICMP는 호스트와 라우터가 오류와 상태를 알리는 프로토콜이며 IP 위에서 동작하지만 네트워크 계층의 보조 역할이다. 메시지는 유형과 코드, 문제를 일으킨 데이터그램의 앞부분을 담는다.

<div class="callout callout--def" data-label="정의">

<mark>**대표 유형**</mark>은 echo reply(0), destination unreachable(3), echo request(8), TTL expired(11)이다. ping은 echo request와 reply로 도달성과 RTT를 잰다.

</div>

traceroute는 TTL을 1부터 올려 가며 보내고, TTL이 0이 된 라우터가 돌려보내는 ICMP 유형 11 메시지로 경로의 각 홉을 알아낸다. 목적지에서는 도달 불가 메시지(예: 포트 도달 불가)를 받으면 종료한다.

네트워크 관리에는 SNMP(관리 정보 요청과 응답, 장애 알림 trap)와 NETCONF, YANG(구성 관리용 데이터 모델)이 쓰인다.

<aside class="supplement">

**보충 설명.** *managed device*(관리 대상 장비)에는 *agent*가 있고 *managing server*가 질의한다. MIB는 장비가 가진 관리 정보의 집합이다. ICMP 메시지는 보안상 일부 방화벽이 막기도 해 traceroute가 중간에서 끊겨 보일 수 있다.

</aside>

## 풀이 예제

### 예제 1: traceroute <mark>해석</mark>

<div class="callout callout--ex" data-label="풀이">

호스트가 목적지 D로 traceroute를 실행한다. TTL 1 패킷은 첫 라우터 R1에서, TTL 2는 R2에서, TTL 3은 R3에서 소멸해 각각 ICMP 유형 11이 돌아오고, TTL 4 패킷은 목적지에 도달했다.

1. 경로는 호스트, R1, R2, R3, D 순서다. 홉 수는 4다.
2. TTL 4 패킷에 대한 응답이 포트 도달 불가(유형 3)이면 목적지에 도착했다는 뜻이므로 탐색이 끝난다.
3. 홉별 RTT가 R2에서 크게 늘어나면 R1-R2 구간의 링크가 느리거나 큐잉이 길다고 추정한다.

</div>

### 예제 2: OpenFlow packet-in <mark>흐름</mark>

<div class="callout callout--ex" data-label="풀이">

스위치 S가 처음 보는 흐름의 패킷을 받았다.

1. S의 플로 테이블에 일치하는 항목이 없다. S는 packet-in 메시지로 컨트롤러에 알린다.
2. 컨트롤러가 경로를 계산해 S에 modify-state 메시지로 항목(패턴, 포트 2로 전달)을 설치한다.
3. 컨트롤러는 첫 패킷에는 packet-out을 보내 포트 2로 내보낸다. 이후 같은 흐름은 S가 직접 처리한다.

</div>

### 예제 3: ping 결과에서 RTT 읽기

<div class="callout callout--ex" data-label="풀이">

ping을 5번 보내 RTT가 22, 20, 24, 21, 98 ms, 손실은 없었다고 하자.

1. 평균 RTT = (22 + 20 + 24 + 21 + 98) / 5 = 185 / 5 = 37 ms.
2. 대부분 20 ms 안팎인데 한 번만 98 ms다. 평균이 올라간 것은 일시적인 큐잉이나 경로 변화가 원인일 수 있다. 중앙값(22 ms)이 대표성이 더 높다.
3. 손실 0이므로 손실률은 0%다. 5개 보내 4개 받았다면 손실률 20%다.

</div>

### 예제 4: TTL별 <mark>소멸 위치</mark> 표

<div class="callout callout--ex" data-label="풀이">

경로가 호스트 H, 라우터 R1, R2, R3, 서버 S일 때 TTL에 따른 결과는 다음과 같다.

| TTL | 소멸하는 곳 | 호스트가 받는 메시지 |
|---|---|---|
| 1 | R1 | R1이 보낸 ICMP 유형 11 |
| 2 | R2 | R2가 보낸 ICMP 유형 11 |
| 3 | R3 | R3가 보낸 ICMP 유형 11 |
| 4 | S에 도착 | UDP 프로브라면 포트 도달 불가(유형 3) |

1. 각 라우터는 TTL을 1 줄이고 0이 되면 폐기하며 유형 11을 돌려보낸다. R1이 TTL 1을 받으면 0이 되므로 곧바로 소멸한다.
2. TTL 4는 R1~R3를 지나며 1이 되어 S에 도착한다. 일부러 열려 있지 않은 포트로 보내면 S가 포트 도달 불가를 알려 탐색이 끝난다.
3. 한 홉이 응답하지 않으면 별표(`*`)로 표시되는데, 이는 방화벽이 ICMP를 막았을 가능성이 있다.

</div>

<p class="source">근거: cn-17, OpenFlow 메시지와 ICMP traceroute 구간. 경로와 구간은 새로 설정</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>TTL 초과 유형</mark>**: TTL 만료는 유형 11, 목적지 도달 불가는 유형 3이다. 헷갈리지 않게 한다.
- **packet-in과 packet-out의 <mark>방향</mark>**: packet-in은 스위치가 컨트롤러로, packet-out은 컨트롤러가 스위치로 보낸다.
- **<mark>SDN이 중앙집중 서버 한 대라는 오해</mark>**: 논리적으로 중앙이며 실제로는 여러 대로 복제한다.
- **ICMP가 TCP나 UDP 같은 <mark>전송</mark> 프로토콜이라는 오해**: ICMP는 IP 바로 위에서 상태 보고를 하는 프로토콜이며 포트 번호가 없다.
- **traceroute의 경로는 항상 같다는 가정**: 로드 밸런싱과 경로 변화로 프로브마다 다른 경로가 보일 수 있다.

</div>

<aside class="supplement">

**보충 설명.** 연습 포인트: ICMP 유형 번호는 암기 카드를 만들어 0, 3, 8, 11 네 개만 먼저 외운다. traceroute 문제는 TTL별로 어느 장비에서 소멸하는지 표로 적는다.

</aside>

## 핵심 요약

- SDN은 <mark>제어 평면</mark>을 컨트롤러로 분리하고 OpenFlow로 장비에 플로 항목을 설치한다.
- ICMP는 오류와 상태를 알리고 traceroute는 TTL <mark>소멸</mark> 메시지로 경로를 알아낸다.
- <mark>네트워크</mark> 관리는 SNMP, NETCONF, YANG이 맡는다.
