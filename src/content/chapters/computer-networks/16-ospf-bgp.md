---
title: OSPF와 BGP
subject: computer-networks
order: 16
summary: 자율 시스템(AS)과 AS 내부 라우팅(OSPF), AS 간 라우팅(BGP)의 경로 선택 규칙과 hot potato 라우팅을 정리한다.
coverage: mixed
sources:
  - { id: cn-16, pages: "1-26" }
  - { id: cn-21, pages: "1-4" }
---

## 이 단원에서 배울 것

- <mark>자율</mark> 시스템과 AS 내부, AS 간 라우팅의 분리 이유를 설명할 수 있다.
- OSPF의 <mark>특징</mark>(링크 상태, 영역, 계층 구조)을 말할 수 있다.
- BGP의 경로 선택 순서와 hot potato <mark>라우팅</mark>을 적용해 경로를 고를 수 있다.

## 핵심 개념

### 자율 시스템과 두 종류의 라우팅

하나의 LS 알고리즘으로 인터넷 전체를 다루면 어떻게 될까? 모든 라우터가 수십만 개 접두어와 수백만 링크를 알아야 하고 한 곳의 링크 변화가 전 세계에 방송된다. 규모 문제에 더해 관리 문제도 있다. 각 기관은 자기 망의 내부 구조를 공개하고 싶지 않고 경쟁 관계의 ISP는 서로의 트래픽을 무료로 전달해 주기 싫다.

그래서 인터넷을 AS로 나누고, AS 안에서는 단순하고 빠른 경로를, AS 사이에서는 협상된 정책을 따르는 두 단계 구조를 쓴다. 도시 안 교통망(내부 도로)과 도시 사이 항공망(국가 간 협정)을 따로 운영하는 것에 비유할 수 있다.

수억 개의 목적지를 하나의 알고리즘으로 다루기 어렵고 관리 주체마다 정책이 달라 인터넷을 자율 시스템(AS) 단위로 나눈다. AS는 한 조직이 관리하는 라우터의 집합이다. AS 안의 경로는 intra-AS(IGP) 프로토콜이 정하고, AS 사이는 inter-AS 프로토콜인 BGP가 정한다. 게이트웨이 라우터가 AS 경계에서 두 역할을 맡는다. 내부에서는 성능이, AS 간에는 정책이 중심이다.

<div class="callout callout--key" data-label="핵심">

| 항목 | AS 내부(intra-AS) | AS 간(inter-AS) |
|---|---|---|
| 프로토콜 | OSPF, IS-IS, RIP | BGP |
| 우선하는 목표 | 성능(최소 비용) | 정책(누구의 트래픽을 어디로) |
| 관리 주체 | 하나의 조직 | 서로 다른 조직 |
| 규모 대응 | 영역으로 계층화 | 접두어 집약, 정책 필터링 |

</div>

<p class="source">근거: cn-16, autonomous system과 intra, inter-AS routing 구간</p>

### OSPF

OSPF를 큰 회사의 사내 길 안내에 비유해 보자. 모든 부서(라우터)가 같은 건물 지도(링크 상태 DB)를 갖고 있고, 층별 안내(영역)가 있어 한 층의 공사 소식이 다른 층에 퍼지지 않는다. 백본 영역(area 0)이 모든 영역을 연결하는 중앙 복도 역할을 하며, 영역 경계 라우터는 자기 영역의 요약을 백본에 알린다.

링크 비용을 대역폭에 반비례하게 두는 이유는 빠른 링크를 우선 선택하기 위해서다. 같은 비용 경로가 둘이면 두 경로에 트래픽을 나눌 수 있다.

OSPF는 링크 상태 방식의 IGP다. 모든 라우터가 링크 상태를 같은 AS 안에 방송하고 각자 Dijkstra로 계산한다. <mark>링크 비용</mark>은 관리자가 정하며(대역폭이 클수록 낮게 두는 것이 보통), 보안을 위해 메시지에 인증을 넣을 수 있다. 같은 비용의 경로 여러 개를 허용하고 큰 AS는 영역(area)으로 나누어 계층화한다. 영역 경계 라우터가 영역의 정보를 요약해 백본 영역에 전한다.

<figure class="viz" data-viz="cmp">
<p class="viz-title">그림. AS 안은 OSPF, AS 사이는 BGP</p>
<div class="viz-stage">
<div class="viz-tables" tabindex="0" role="region" aria-label="비교표, 가로로 움직여 볼 수 있음"><table class="viz-table viz-compare"><thead><tr><th scope="col">Intra-AS: OSPF</th><th scope="col">Inter-AS: BGP</th></tr></thead><tbody><tr><td>Link-State(Dijkstra)</td><td>정책 기반 도달 가능성</td></tr><tr><td>목표는 성능, 최소 비용 경로</td><td>eBGP는 AS 사이, iBGP는 AS 안</td></tr><tr><td>Backbone Area 0과 지역 Area</td><td>AS-PATH(루프 방지), NEXT-HOP</td></tr><tr><td>IP 위에서 직접 동작</td><td>목표는 정책과 확장성</td></tr></tbody></table></div>
</div>
<figcaption>한 AS 안에서는 성능을, AS 사이에서는 정책을 우선한다.</figcaption>
</figure>

<p class="source">근거: cn-16, OSPF 구간</p>

### BGP

BGP를 이해하는 핵심은 "BGP는 최단 경로가 아니라 정책에 맞는 경로를 찾는다"는 점이다. 한 AS가 인접 AS에게 어떤 접두어에 대한 경로를 광고한다는 것은 "그 접두어로 가는 트래픽을 내가 받아 전달해 주겠다"는 약속이다. 그래서 상업 관계에 따라 광고를 제한한다.

| 경로를 받은 곳 | 고객에게 광고 | 피어에게 광고 | 제공자에게 광고 |
|---|---|---|---|
| 고객에게서 받은 경로 | 예 | 예 | 예 |
| 피어에게서 받은 경로 | 예 | 아니오 | 아니오 |
| 제공자에게서 받은 경로 | 예 | 아니오 | 아니오 |

피어나 제공자에게서 받은 경로를 다른 피어나 제공자에게 광고하면 대가를 받지 않고 남의 트래픽을 날라 주게 되기 때문이다. 고객 경로만 모두에게 광고하는 것이다.

local preference는 이런 상업 정책을 숫자로 나타내는 속성으로, 보통 고객 경로를 가장 높게, 피어를 중간으로, 제공자를 가장 낮게 둔다(돈을 받는 쪽을 우선하고, 돈을 내는 쪽을 마지막으로).

BGP 세션은 TCP 위에서 이루어진다. 인접 AS의 게이트웨이끼리 맺는 것이 eBGP, 같은 AS 안의 라우터끼리 맺는 것이 iBGP다. 광고하는 것은 접두어와 속성이다. 주요 속성은 AS-PATH(경유한 AS 목록, 루프 방지)와 NEXT-HOP(다음 홉의 라우터 주소)이다. 같은 접두어에 대한 경로가 여럿이면 다음 순서로 고른다.

(1) 정책에 따른 local preference가 높은 경로. (2) AS-PATH가 짧은 경로. (3) NEXT-HOP까지 AS 내부 비용이 가장 작은 경로(hot potato). (4) 그 외 기준. Hot potato는 트래픽을 최대한 빨리 자기 AS 밖으로 내보내는 방식이다.

<div class="callout callout--def" data-label="정의">

<mark>**정책**</mark>은 상업 관계(고객, 제공자, 피어)를 반영한다.

</div>

<aside class="supplement">

**보충 설명.** *peering*은 두 AS가 서로의 고객 트래픽을 무료로 교환하는 관계다. 어떤 AS는 다른 AS의 트래픽을 대신 전달하기 싫어 광고를 선택적으로 제한한다. 이것이 BGP를 정책 프로토콜이라 부르는 이유다.

</aside>

## 풀이 예제

### 예제 1: BGP 경로 <mark>선택</mark>

<div class="callout callout--ex" data-label="풀이">

라우터가 접두어 P로 다음 세 경로를 받았다. local preference는 모두 같다.

| 경로 | AS-PATH | NEXT-HOP까지 내부 비용 |
|---|---|---|
| R1 | AS4, AS9 | 12 |
| R2 | AS7, AS5, AS9 | 3 |
| R3 | AS6, AS9 | 8 |

1. local preference가 같으므로 AS-PATH 길이를 비교한다. R1은 2, R2는 3, R3은 2.
2. R2는 탈락한다. R1과 R3이 남는다.
3. 남은 후보에서 NEXT-HOP까지 내부 비용이 작은 R3(8)이 선택된다(hot potato).
4. R2의 비용이 3으로 가장 작아도 AS-PATH 규칙이 먼저라 선택되지 않는다.

</div>

### 예제 2: OSPF <mark>영역</mark> 구조의 이득

<div class="callout callout--ex" data-label="풀이">

AS에 라우터 60개를 하나의 영역으로 두면 각 라우터가 링크 상태 전체를 저장한다. 영역 3개(각 20개)로 나누면 각 라우터는 자기 영역의 링크 상태와 요약 정보만 저장한다.

1. 링크 상태 데이터베이스가 줄어 Dijkstra 계산량이 줄어든다.
2. 영역 안 링크 변화가 다른 영역에 방송되지 않는다.
3. 대신 영역 경계 라우터가 요약을 맡는 복잡성이 생긴다.

</div>

### 예제 3: 정책이 AS-PATH보다 먼저인 경우

<div class="callout callout--ex" data-label="풀이">

접두어 P에 대한 두 경로가 있다.

| 경로 | AS-PATH | 받은 곳 | local preference |
|---|---|---|---|
| R1 | AS3, AS8 | 제공자 | 100 |
| R2 | AS5, AS6, AS7, AS8 | 고객 | 300 |

1. 첫 규칙은 local preference다. R2의 300이 R1의 100보다 높다.
2. AS-PATH는 R1이 2, R2가 4로 R1이 짧지만 비교 순서가 뒤라 쓰이지 않는다.
3. 선택은 R2다. 고객을 거치는 경로가 수익이 되므로 AS-PATH가 길어도 우선한다.

</div>

### 예제 4: hot potato와 <mark>내부 비용</mark>

<div class="callout callout--ex" data-label="풀이">

게이트웨이 G1, G2가 같은 외부 AS에 닿아 있고 두 경로의 local preference와 AS-PATH 길이가 같다. 내부 라우터 A에서 G1까지 비용 5, G2까지 비용 15다.

1. 앞 두 규칙에서 동률이므로 NEXT-HOP까지의 내부 비용을 비교한다. A는 G1(5)을 고른다.
2. 이 선택은 A의 AS 안에서 트래픽이 지나는 거리를 줄인다(자기 비용 절약).
3. G2가 외부 AS의 목적지에 훨씬 가깝다면 종단 간 총 비용은 G2 쪽이 작을 수도 있지만 hot potato는 이를 고려하지 않는다. 이 한계가 hot potato의 약점이다.

</div>

<p class="source">근거: cn-16, BGP route selection과 OSPF areas 구간. cn-21, HW4 BGP 경로 선택 유형을 새 값으로 변형</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>eBGP와 iBGP의 혼동</mark>**: eBGP는 AS 사이, iBGP는 같은 AS 안에서 외부 경로를 퍼뜨리는 데 쓴다.
- **<mark>최단 AS-PATH가 최선이라는 단정</mark>**: 그 앞에 정책(local preference)이 있다.
- **<mark>Hot potato의 목적</mark>**: 자기 AS 내부 비용을 줄이는 것이고 종단 간 최적이 아니다.
- **<mark>BGP 광고와 실제 트래픽 방향 혼동</mark>**: 경로 광고는 반대 방향(목적지 쪽으로의 약속)이고 트래픽은 그 광고를 받은 쪽에서 광고한 쪽으로 흐른다.
- **OSPF가 BGP를 대체한다는 오해**: 둘은 다른 층에서 서로 보완한다. AS 안에서는 OSPF가 내부 경로를, BGP가 외부 접두어를 담당한다.

</div>

<aside class="supplement">

**보충 설명.** 연습 포인트: 경로 선택 문제는 규칙을 순서대로 적용하는 표를 만들고, 각 규칙에서 탈락한 후보를 지운다. 규칙 순서를 바꿔 풀면 답이 달라진다.

</aside>

## 핵심 요약

- AS 내부는 <mark>성능</mark> 중심의 IGP(OSPF), AS 간은 정책 중심의 BGP다.
- OSPF는 <mark>링크 상태</mark>, 영역 계층화, 다중 동일 비용 경로를 지원한다.
- BGP <mark>선택</mark> 순서: local preference, AS-PATH 길이, 내부 비용(hot potato).
