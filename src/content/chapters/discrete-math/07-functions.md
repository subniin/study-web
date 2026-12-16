---
title: 7 함수
subject: discrete-math
order: 7
summary: 함수의 정의와 단사/전사/전단사 함수, 합성함수와 역함수의 존재 조건, 특성함수, 바닥함수와 천장함수의 성질을 정리한다.
coverage: mixed
sources:
  - { id: dm-07, pages: "1-77" }
  - { id: dm-13, pages: "1-2" }
---

## 이 단원에서 배울 것

- 관계 중 함수가 되는 조건을 판별하고, 단사(일대일), 전사(위로), 전단사(일대일대응) 함수를 정의와 예제로 구분할 수 있다.
- 합성함수 $(g \circ f)(x) = g(f(x))$의 단사/전사 보존 성질과 역함수 $f^{-1}$의 존재 조건을 설명할 수 있다.
- 특성함수 $\chi_A(x)$, 바닥함수 $\lfloor x \rfloor$, 천장함수 $\lceil x \rceil$의 정의와 음수에서의 계산을 정확히 수행할 수 있다.

## 핵심 개념: 함수의 분류, 합성, 특수 함수

### 함수의 정의와 단사/전사/전단사

집합 $X$(정의역)에서 $Y$(공역)로의 관계 $f$가 **모든 $x \in X$에 대해 유일한 $y \in Y$를 대응**시키면 $f: X \to Y$를 **함수(function)**라 한다. 실제로 함숫값으로 나오는 원소들의 모임 $\text{Range}(f) = \{f(x) \mid x \in X\} \subseteq Y$가 **치역(range)**이다.

![함수의 단사(일대일), 전사(위로), 전단사(일대일대응) 매핑 비교와 역함수 존재 조건](../../../assets/chapters/discrete-math/07-functions.svg)

- **단사함수 (Injective, One-to-One)**: 서로 다른 입력은 서로 다른 출력으로 간다.
  $$
  f(x_1) = f(x_2) \implies x_1 = x_2
  $$
  유한집합에서 단사함수가 존재하려면 $|X| \le |Y|$여야 한다.
- **전사함수 (Surjective, Onto)**: 공역의 모든 원소가 적어도 하나의 입력과 대응된다(치역 = 공역).
  $$
  \forall y \in Y,\ \exists x \in X \text{ such that } f(x) = y
  $$
  유한집합에서 전사함수가 존재하려면 $|X| \ge |Y|$여야 한다.
- **전단사함수 (Bijective, One-to-One Correspondence)**: 단사이면서 동시에 전사인 함수다. 유한집합에서는 $|X| = |Y|$일 때만 존재하며, **역함수 $f^{-1}: Y \to X$가 존재할 필요충분조건**이다.

<p class="source">근거: dm-07, 7.1 함수의 개념, 7.2 단사/전사/전단사 함수 구간. dm-13, 1-2쪽(함수 판별 예제)</p>

### 합성함수와 역함수

$f: X \to Y$와 $g: Y \to Z$의 **합성함수** $g \circ f: X \to Z$는 $(g \circ f)(x) = g(f(x))$로 정의한다.

- $f$와 $g$가 모두 단사이면 $g \circ f$도 단사다.
- $f$와 $g$가 모두 전사이면 $g \circ f$도 전사다.
- $f$와 $g$가 모두 전단사이면 $g \circ f$도 전단사이며, 역함수는 $(g \circ f)^{-1} = f^{-1} \circ g^{-1}$이다.

<p class="source">근거: dm-07, 7.3 합성함수 및 7.4.1 항등함수, 7.4.2 역함수 구간</p>

### 특수 함수: 특성함수, 바닥함수, 천장함수

- **상수함수**: 모든 입력이 같은 값 $c$로 대응되는 함수.
- **특성함수(Characteristic Function) $\chi_A: U \to \{0, 1\}$**: 전체집합 $U$의 부분집합 $A$에 대해 $x \in A$이면 $1$, $x \notin A$이면 $0$을 반환한다. $\chi_{A \cap B}(x) = \chi_A(x)\chi_B(x)$, $\chi_{A \cup B}(x) = \chi_A(x) + \chi_B(x) - \chi_A(x)\chi_B(x)$가 성립한다.
- **바닥함수(Floor) $\lfloor x \rfloor$**: $x$보다 크지 않은 가장 큰 정수($\lfloor x \rfloor \le x < \lfloor x \rfloor + 1$).
- **천장함수(Ceiling) $\lceil x \rceil$**: $x$보다 작지 않은 가장 작은 정수($\lceil x \rceil - 1 < x \le \lceil x \rceil$).

<p class="source">근거: dm-07, 7.4.3 상수함수, 7.4.4 특성함수, 7.4.5 바닥함수와 천장함수 구간</p>

<aside class="supplement">

**보충 설명 (비둘기집 원리와의 연결).** 유한집합에서 $|X| > |Y|$이면 어떤 함수 $f: X \to Y$도 단사가 될 수 없다. 즉 적어도 두 개의 입력이 같은 출력으로 매핑된다. 이것이 바로 이산수학의 비둘기집 원리(Pigeonhole Principle)다.

</aside>

## 풀이 예제

### 예제 1: 정의역과 공역에 따른 단사/전사 판별

함수 $f(x) = 2x + 1$을 두 가지 정의역/공역 설정에서 판별하자.

1. **$f: \mathbb{R} \to \mathbb{R}$**:
   - 단사: $2x_1 + 1 = 2x_2 + 1 \Rightarrow x_1 = x_2$ (참).
   - 전사: 임의의 $y \in \mathbb{R}$에 대해 $x = (y-1)/2 \in \mathbb{R}$가 존재하므로 $f(x) = y$ (참).
   - 결론: 전단사이며 역함수는 $f^{-1}(y) = (y-1)/2$다.
2. **$f: \mathbb{Z} \to \mathbb{Z}$**:
   - 단사: 여전히 $x_1 = x_2$이므로 단사다.
   - 전사: 공역의 짝수 $y = 4 \in \mathbb{Z}$에 대해 $2x + 1 = 4$를 만족하는 정수 $x$가 없다(거짓).
   - 결론: 단사이지만 전사가 아니므로 전단사도 아니고 역함수도 존재하지 않는다.

### 예제 2: 합성함수와 바닥/천장함수 계산

1. $f(x) = 3x - 2$, $g(x) = x^2 + 1$일 때:
   - $(g \circ f)(2) = g(f(2)) = g(4) = 4^2 + 1 = 17$.
   - $(f \circ g)(2) = f(g(2)) = f(5) = 3(5) - 2 = 13$.
   일반적으로 $g \circ f \neq f \circ g$이다.
2. 음수가 포함된 바닥함수와 천장함수:
   - $\lfloor 3.7 \rfloor = 3$, $\lceil 3.7 \rceil = 4$
   - $\lfloor -3.7 \rfloor = -4$, $\lceil -3.7 \rceil = -3$
   - $\lfloor -3.7 + \lceil 2.1 \rceil \rfloor = \lfloor -3.7 + 3 \rfloor = \lfloor -0.7 \rfloor = -1$.

<p class="source">근거: dm-07, 7.2~7.4 및 dm-13의 함수 판별/합성 절차를 바탕으로 새 식과 수치로 구성</p>

## 자주 틀리는 부분

- **음수의 바닥/천장함수 착각**: $\lfloor -2.3 \rfloor$을 $-2$로 적는 실수가 매우 많다. 수직선에서 $-2.3$의 왼쪽(작은 쪽) 정수는 $-3$이므로 $\lfloor -2.3 \rfloor = -3$, 오른쪽 정수는 $-2$이므로 $\lceil -2.3 \rceil = -2$다.
- **수식만 보고 공역 무시**: 같은 식 $f(x) = x^2$도 $f: \mathbb{R} \to \mathbb{R}$이면 단사도 전사도 아니지만, $f: [0, \infty) \to [0, \infty)$이면 전단사다. 단사/전사는 항상 정의역과 공역을 함께 보고 판정한다.
- **합성함수 순서 반전**: $(g \circ f)(x)$는 오른쪽 함수 $f$를 먼저 적용한 뒤 그 결과를 $g$에 넣는다.
- **$g \circ f$가 단사일 때 $g$도 단사라고 오해**: $g \circ f$가 단사이면 안쪽 함수 $f$는 반드시 단사지만, 바깥 함수 $g$는 단사가 아닐 수 있다. 반대로 $g \circ f$가 전사이면 바깥 함수 $g$는 반드시 전사다.

<aside class="supplement">

**보충 설명.** 연습 포인트: 동일한 식에 대해 정의역/공역을 $\mathbb{Z}, \mathbb{N}, \mathbb{R}$로 바꾸어 단사/전사를 판정하고, 음수 바닥/천장함수와 특성함수 항등식($\chi_{A^c} = 1 - \chi_A$)을 검산해 둔다.

</aside>

## 핵심 요약

- 함수는 단사($f(x_1)=f(x_2) \Rightarrow x_1=x_2$), 전사(치역=공역), 전단사(단사+전사)로 나뉘며, 전단사일 때만 역함수가 존재한다.
- 합성함수 $(g \circ f)(x) = g(f(x))$는 결합법칙은 성립하지만 교환법칙은 성립하지 않으며, $(g \circ f)^{-1} = f^{-1} \circ g^{-1}$이다.
- 바닥함수 $\lfloor x \rfloor$는 수직선 왼쪽 정수, 천장함수 $\lceil x \rceil$는 오른쪽 정수로, 음수에서는 절댓값 기준과 방향이 반대가 됨에 주의한다.

