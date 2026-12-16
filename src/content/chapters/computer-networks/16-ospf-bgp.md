---
title: L16 OSPF와 BGP
subject: computer-networks
order: 16
summary: 자율 시스템(AS)과 AS 내부 라우팅(OSPF), AS 간 라우팅(BGP)의 경로 선택 규칙과 hot potato 라우팅을 정리한다.
coverage: mixed
sources:
  - { id: cn-16, pages: "1-26" }
  - { id: cn-21, pages: "1-4" }
---

## 이 단원에서 배울 것

- 자율 시스템과 AS 내부, AS 간 라우팅의 분리 이유를 설명할 수 있다.
- OSPF의 특징(링크 상태, 영역, 계층 구조)을 말할 수 있다.
- BGP의 경로 선택 순서와 hot potato 라우팅을 적용해 경로를 고를 수 있다.

## 핵심 개념

### 자율 시스템과 두 종류의 라우팅

수억 개의 목적지를 하나의 알고리즘으로 다루기 어렵고 관리 주체마다 정책이 달라 인터넷을 자율 시스템(AS) 단위로 나눈다. AS는 한 조직이 관리하는 라우터의 집합이다. AS 안의 경로는 intra-AS(IGP) 프로토콜이 정하고, AS 사이는 inter-AS 프로토콜인 BGP가 정한다. 게이트웨이 라우터가 AS 경계에서 두 역할을 맡는다. 내부에서는 성능이, AS 간에는 정책이 중심이다.

<p class="source">근거: cn-16, autonomous system과 intra, inter-AS routing 구간</p>

### OSPF

OSPF는 링크 상태 방식의 IGP다. 모든 라우터가 링크 상태를 같은 AS 안에 방송하고 각자 Dijkstra로 계산한다. 링크 비용은 관리자가 정하며(대역폭이 클수록 낮게 두는 것이 보통), 보안을 위해 메시지에 인증을 넣을 수 있다. 같은 비용의 경로 여러 개를 허용하고 큰 AS는 영역(area)으로 나누어 계층화한다. 영역 경계 라우터가 영역의 정보를 요약해 백본 영역에 전한다.

![AS 내부 라우팅(OSPF)과 AS 간 라우팅(eBGP/iBGP) 계층 구조 비교](../../../assets/chapters/computer-networks/16-ospf-bgp.svg)

<p class="source">근거: cn-16, OSPF 구간</p>

### BGP

BGP 세션은 TCP 위에서 이루어진다. 인접 AS의 게이트웨이끼리 맺는 것이 eBGP, 같은 AS 안의 라우터끼리 맺는 것이 iBGP다. 광고하는 것은 접두어와 속성이다. 주요 속성은 AS-PATH(경유한 AS 목록, 루프 방지)와 NEXT-HOP(다음 홉의 라우터 주소)이다. 같은 접두어에 대한 경로가 여럿이면 다음 순서로 고른다. (1) 정책에 따른 local preference가 높은 경로. (2) AS-PATH가 짧은 경로. (3) NEXT-HOP까지 AS 내부 비용이 가장 작은 경로(hot potato). (4) 그 외 기준. Hot potato는 트래픽을 최대한 빨리 자기 AS 밖으로 내보내는 방식이다. 정책은 상업 관계(고객, 제공자, 피어)를 반영한다.

<aside class="supplement">

**보충 설명.** *peering*은 두 AS가 서로의 고객 트래픽을 무료로 교환하는 관계다. 어떤 AS는 다른 AS의 트래픽을 대신 전달하기 싫어 광고를 선택적으로 제한한다. 이것이 BGP를 정책 프로토콜이라 부르는 이유다.

</aside>

## 풀이 예제

### 예제 1: BGP 경로 선택

라우터가 접두어 P에 대해 다음 세 경로를 받았다. local preference는 모두 같다.

| 경로 | AS-PATH | NEXT-HOP까지 내부 비용 |
|---|---|---|
| R1 | AS4, AS9 | 12 |
| R2 | AS7, AS5, AS9 | 3 |
| R3 | AS6, AS9 | 8 |

1. local preference가 같으므로 AS-PATH 길이를 비교한다. R1은 2, R2는 3, R3은 2.
2. R2는 탈락한다. R1과 R3이 남는다.
3. 남은 후보에서 NEXT-HOP까지 내부 비용이 작은 R3(8)이 선택된다(hot potato).
4. R2의 비용이 3으로 가장 작아도 AS-PATH 규칙이 먼저라 선택되지 않는다.

### 예제 2: OSPF 영역 구조의 이득

AS에 라우터 60개를 하나의 영역으로 두면 각 라우터가 링크 상태 전체를 저장한다. 영역 3개(각 20개)로 나누면 각 라우터는 자기 영역의 링크 상태와 요약 정보만 저장한다.

1. 링크 상태 데이터베이스가 줄어 Dijkstra 계산량이 줄어든다.
2. 영역 안 링크 변화가 다른 영역에 방송되지 않는다.
3. 대신 영역 경계 라우터가 요약을 맡는 복잡성이 생긴다.

<p class="source">근거: cn-16, BGP route selection과 OSPF areas 구간. cn-21, HW4 BGP 경로 선택 유형을 새 값으로 변형</p>

## 자주 틀리는 부분

- **eBGP와 iBGP의 혼동**: eBGP는 AS 사이, iBGP는 같은 AS 안에서 외부 경로를 퍼뜨리는 데 쓴다.
- **최단 AS-PATH가 최선이라는 단정**: 그 앞에 정책(local preference)이 있다.
- **Hot potato의 목적**: 자기 AS 내부 비용을 줄이는 것이고 종단 간 최적이 아니다.

<aside class="supplement">

**보충 설명.** 연습 포인트: 경로 선택 문제는 규칙을 순서대로 적용하는 표를 만들고, 각 규칙에서 탈락한 후보를 지운다. 규칙 순서를 바꿔 풀면 답이 달라진다.

</aside>

## 핵심 요약

- AS 내부는 성능 중심의 IGP(OSPF), AS 간은 정책 중심의 BGP다.
- OSPF는 링크 상태, 영역 계층화, 다중 동일 비용 경로를 지원한다.
- BGP 선택 순서: local preference, AS-PATH 길이, 내부 비용(hot potato).

