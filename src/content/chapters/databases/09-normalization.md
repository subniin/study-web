---
title: 9 정규화와 함수 종속
subject: databases
order: 9
summary: 이상 현상, 함수 종속과 속성 폐포, 후보키 찾기, 1NF부터 BCNF까지의 단계별 판정 절차와 분해 방법을 정리한다.
coverage: mixed
sources:
  - { id: db-09, pages: "1-67" }
  - { id: db-10, pages: "1-17" }
  - { id: db-14, pages: "1-13" }
---

## 이 단원에서 배울 것

- 삽입, 삭제, 갱신 이상이 왜 생기는지 설명할 수 있다.
- 속성 폐포로 후보키를 찾고 함수 종속을 이용해 정규형을 판정할 수 있다.
- 부분 종속, 이행 종속, 결정자 문제를 단계별로 제거해 BCNF까지 분해할 수 있다.

## 핵심 개념

### 이상 현상과 함수 종속

한 릴레이션에 서로 다른 사실이 섞여 있으면 이상 현상이 생긴다. 삽입 이상은 어떤 사실을 저장하려면 무관한 다른 사실이 필요해서 넣지 못하는 문제, 삭제 이상은 한 사실을 지웠더니 다른 사실도 사라지는 문제, 갱신 이상은 중복된 값 일부만 고쳐 불일치가 생기는 문제다. 함수 종속 X → Y는 X의 값이 같은 두 튜플은 Y의 값도 같다는 제약이다. X를 결정자, Y를 종속자라 한다. 속성 집합 X의 폐포 X+는 함수 종속으로 X가 결정하는 모든 속성의 집합이며, X+가 릴레이션의 모든 속성을 포함하면 X는 슈퍼키다.

<p class="source">근거: db-09, 이상 현상과 함수 종속 구간. db-10, 함수 종속 보조 자료</p>

### 정규형 판정 절차

판정은 다음 순서로 한다. (0) 함수 종속을 모두 적고 폐포로 후보키를 찾는다. 어떤 FD의 오른쪽에도 나오지 않는 속성은 모든 후보키에 반드시 들어간다. 후보키에 속한 속성을 주속성이라 한다. (1) 1NF: 모든 속성값이 원자값인가. 아니면 값을 분리한다. (2) 2NF: 후보키의 일부만 결정하는 종속(부분 종속)이 비주속성에 있는가. 있으면 분해한다. (3) 3NF: 비주속성이 비주속성을 결정하는(이행 종속) FD가 있는가. 모든 FD X → Y에서 X가 슈퍼키이거나 Y가 주속성이면 3NF다. (4) BCNF: 모든 FD X → Y에서 X가 슈퍼키인가. 아니면 결정자가 슈퍼키가 아닌 FD로 분해한다. 포함 관계는 BCNF ⊂ 3NF ⊂ 2NF ⊂ 1NF다. 무손실 분해는 항상 가능하고 BCNF 분해는 함수 종속이 보존되지 않을 수 있다.

![함수 종속(FD) 기반 1NF -> 2NF -> 3NF -> BCNF 정규화 단계와 이상 현상 제거 흐름](../../../assets/chapters/databases/09-normalization.svg)

<p class="source">근거: db-09, 정규화 단계 구간. db-14, 정규화 실습 예제 구간</p>

<aside class="supplement">

**보충 설명.** 영어 용어 정리. *anomaly*는 이상 현상, *determinant*는 결정자, *closure*는 폐포, *lossless decomposition*은 무손실 분해다. 3NF의 "Y가 주속성" 조건 덕분에 3NF는 항상 무손실에 종속 보존인 분해가 가능하지만 BCNF는 그렇지 못할 수 있다.

</aside>

## 풀이 예제

### 예제 1: 폐포로 후보키 찾기

R(A, B, C, D, E), F = { A → B, BC → D, D → E }.

1. 오른쪽에 나오는 속성은 B, D, E이다. A와 C는 어떤 FD의 오른쪽에도 없어 모든 후보키에 포함된다.
2. {A, C}+: A, C에서 시작. A → B로 B 추가, BC → D로 D 추가, D → E로 E 추가. {A, B, C, D, E}가 되어 전체다.
3. {A, C}가 후보키이고 A, C는 꼭 들어가야 하므로 유일한 후보키다. 주속성은 A, C이다.
4. 판정: 후보키가 {A, C}이고 A → B는 키의 일부 A가 B를 결정하는 부분 종속이므로 2NF가 아니다(1NF까지).

### 예제 2: 1NF에서 3NF로

R(OrderID, ItemID, CustID, CustCity, Qty), F = { (OrderID, ItemID) → Qty, OrderID → CustID, CustID → CustCity }. 속성값은 모두 원자값이다.

1. 후보키: OrderID, ItemID는 오른쪽에 없다. (OrderID, ItemID)+ = 전체이므로 이것이 후보키다.
2. 2NF 검사: OrderID → CustID는 키의 일부가 비주속성을 결정하는 부분 종속이다. 분해: R1(OrderID, ItemID, Qty)와 R2(OrderID, CustID, CustCity).
3. 3NF 검사: R2에서 OrderID → CustID → CustCity는 이행 종속이다. 분해: R2a(OrderID, CustID)와 R2b(CustID, CustCity).
4. 최종: R1(OrderID, ItemID, Qty), R2a(OrderID, CustID), R2b(CustID, CustCity). 이 세 릴레이션은 모두 BCNF다. 결정자가 모두 해당 릴레이션의 키이기 때문이다.

### 예제 3: 3NF이지만 BCNF가 아닌 경우

R(Student, Course, Prof), F = { (Student, Course) → Prof, Prof → Course }. 한 교수는 한 과목만 맡는다.

1. 후보키는 (Student, Course)와 (Student, Prof)이다. 모든 속성이 어떤 후보키에 들어가므로 주속성이다.
2. Prof → Course에서 Prof는 슈퍼키가 아니지만 Course는 주속성이다. 3NF 조건을 만족해 3NF다.
3. BCNF는 결정자가 슈퍼키여야 하는데 Prof가 아니므로 BCNF가 아니다.
4. 분해: R1(Prof, Course), R2(Student, Prof). 무손실이지만 (Student, Course) → Prof는 하나의 릴레이션에서 확인할 수 없어 종속 보존이 깨진다.

<p class="source">근거: db-09, db-14, 정규화 판정 구간. 릴레이션과 종속은 새로 작성</p>

## 자주 틀리는 부분

- **후보키 없이 정규형 판정**: 부분 종속 여부는 후보키를 알아야 판단할 수 있다.
- **이행 종속의 오해**: 키 → 비주속성 → 비주속성 형태만 3NF 위반이다. 키의 일부가 결정하면 2NF 위반이다.
- **3NF와 BCNF 혼동**: 오른쪽이 주속성이면 3NF는 통과하지만 BCNF는 통과하지 못한다.
- **폐포 계산 중단**: 새로 추가된 속성으로 더 적용할 FD가 없을 때까지 반복해야 한다.

<aside class="supplement">

**보충 설명.** 연습 포인트: 판정 문제는 (1) FD 목록, (2) 후보키와 주속성, (3) 각 FD를 하나씩 놓고 결정자가 슈퍼키인지 오른쪽이 주속성인지 검사하는 표를 만든다. 이 표 하나로 2NF, 3NF, BCNF가 모두 나온다.

</aside>

## 핵심 요약

- 이상 현상(삽입, 삭제, 갱신)은 서로 다른 사실이 한 표에 섞여서 생긴다.
- 폐포로 후보키를 찾고 부분 종속, 이행 종속, 결정자의 슈퍼키 여부를 차례로 검사한다.
- 3NF는 오른쪽이 주속성이어도 허용하고 BCNF는 결정자가 반드시 슈퍼키여야 한다.

