---
title: L17 SDN과 ICMP
subject: computer-networks
order: 17
summary: SDN 제어 평면 구조와 OpenFlow, ICMP 메시지와 traceroute, 네트워크 관리 프로토콜을 정리한다.
coverage: mixed
sources:
  - { id: cn-17, pages: "1-45" }
  - { id: cn-21, pages: "1-4" }
---

## 이 단원에서 배울 것

- 라우터별 제어 평면과 논리적으로 중앙집중된 SDN 제어 평면을 비교할 수 있다.
- OpenFlow의 주요 메시지를 구분할 수 있다.
- ICMP 메시지와 traceroute의 동작을 설명할 수 있다.

## 핵심 개념

### SDN

전통적 방식은 각 라우터가 라우팅 알고리즘 모듈과 포워딩 테이블을 함께 가진다. SDN은 제어 평면을 라우터 밖으로 분리해 원격 컨트롤러가 계산하고 각 장비에 플로 테이블을 설치한다. 분리하면 라우팅 정책을 소프트웨어로 바꾸기 쉽고 망 전체를 보고 최적화할 수 있으며 개방형 인터페이스로 장비와 소프트웨어를 따로 발전시킬 수 있다. SDN 컨트롤러는 아래로는 장비와 통신하는 계층, 가운데는 망 상태 관리, 위로는 응용을 위한 인터페이스로 구성된다.

![SDN 3계층 아키텍처(네트워크 앱, 컨트롤러, 데이터 평면)와 ICMP 진단 도구](../../../assets/chapters/computer-networks/17-sdn-icmp.svg)

<p class="source">근거: cn-17, SDN 개요와 controller 구조 구간</p>

### OpenFlow 메시지

컨트롤러에서 스위치로 보내는 주요 메시지는 features(능력 조회), configuration, modify-state(플로 항목 추가, 삭제), read-state, packet-out(패킷을 특정 포트로 내보내라는 지시)이다. 스위치에서 컨트롤러로는 packet-in(맞는 항목이 없는 패킷 전달), flow-removed(항목이 만료됨), port status(포트 상태 변화)를 보낸다.

<p class="source">근거: cn-17, OpenFlow protocol 구간</p>

### ICMP와 네트워크 관리

ICMP는 호스트와 라우터가 오류와 상태를 알리는 프로토콜이며 IP 위에서 동작하지만 네트워크 계층의 보조 역할이다. 메시지는 유형과 코드, 문제를 일으킨 데이터그램의 앞부분을 담는다. 대표 유형은 echo reply(0), destination unreachable(3), echo request(8), TTL expired(11)이다. ping은 echo request와 reply로 도달성과 RTT를 잰다. traceroute는 TTL을 1부터 올려 가며 보내고, TTL이 0이 된 라우터가 돌려보내는 ICMP 유형 11 메시지로 경로의 각 홉을 알아낸다. 목적지에서는 도달 불가 메시지(예: 포트 도달 불가)를 받으면 종료한다. 네트워크 관리에는 SNMP(관리 정보 요청과 응답, 장애 알림 trap)와 NETCONF, YANG(구성 관리용 데이터 모델)이 쓰인다.

<aside class="supplement">

**보충 설명.** *managed device*(관리 대상 장비)에는 *agent*가 있고 *managing server*가 질의한다. MIB는 장비가 가진 관리 정보의 집합이다. ICMP 메시지는 보안상 일부 방화벽이 막기도 해 traceroute가 중간에서 끊겨 보일 수 있다.

</aside>

## 풀이 예제

### 예제 1: traceroute 해석

호스트가 목적지 D로 traceroute를 실행한다. TTL 1 패킷은 첫 라우터 R1에서, TTL 2는 R2에서, TTL 3은 R3에서 소멸해 각각 ICMP 유형 11이 돌아오고, TTL 4 패킷은 목적지에 도달했다.

1. 경로는 호스트, R1, R2, R3, D 순서다. 홉 수는 4다.
2. TTL 4 패킷에 대한 응답이 포트 도달 불가(유형 3)이면 목적지에 도착했다는 뜻이므로 탐색이 끝난다.
3. 홉별 RTT가 R2에서 크게 늘어나면 R1-R2 구간의 링크가 느리거나 큐잉이 길다고 추정한다.

### 예제 2: OpenFlow packet-in 흐름

스위치 S가 처음 보는 흐름의 패킷을 받았다.

1. S의 플로 테이블에 일치하는 항목이 없다. S는 packet-in 메시지로 컨트롤러에 알린다.
2. 컨트롤러가 경로를 계산해 S에 modify-state 메시지로 항목(패턴, 포트 2로 전달)을 설치한다.
3. 컨트롤러는 첫 패킷에는 packet-out을 보내 포트 2로 내보낸다. 이후 같은 흐름은 S가 직접 처리한다.

<p class="source">근거: cn-17, OpenFlow 메시지와 ICMP traceroute 구간. 경로와 구간은 새로 설정</p>

## 자주 틀리는 부분

- **TTL 초과 유형**: TTL 만료는 유형 11, 목적지 도달 불가는 유형 3이다. 헷갈리지 않게 한다.
- **packet-in과 packet-out의 방향**: packet-in은 스위치가 컨트롤러로, packet-out은 컨트롤러가 스위치로 보낸다.
- **SDN이 중앙집중 서버 한 대라는 오해**: 논리적으로 중앙이며 실제로는 여러 대로 복제한다.

<aside class="supplement">

**보충 설명.** 연습 포인트: ICMP 유형 번호는 암기 카드를 만들어 0, 3, 8, 11 네 개만 먼저 외운다. traceroute 문제는 TTL별로 어느 장비에서 소멸하는지 표로 적는다.

</aside>

## 핵심 요약

- SDN은 제어 평면을 컨트롤러로 분리하고 OpenFlow로 장비에 플로 항목을 설치한다.
- ICMP는 오류와 상태를 알리고 traceroute는 TTL 소멸 메시지로 경로를 알아낸다.
- 네트워크 관리는 SNMP, NETCONF, YANG이 맡는다.

