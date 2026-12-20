---
title: 함수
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

집합 $X$(정의역)에서 $Y$(공역)로의 관계 $f$가 <dfn>모든 $x \in X$에 대해 유일한 $y \in Y$를 대응</dfn>시키면 $f: X \to Y$를 <mark>**함수(function)**</mark>라 한다.

실제로 함숫값으로 나오는 원소들의 모임 $\text{Range}(f) = \{f(x) \mid x \in X\} \subseteq Y$가 <dfn>치역(range)</dfn>이다.

**왜 함수인가.** 프로그램의 함수, 수학의 $y = f(x)$, 데이터베이스의 키-값 조회는 모두 "입력 하나에 출력이 정확히 하나"라는 약속에 기대고 있다. 함수는 관계 중에서 이 약속을 지키는 특별한 경우다. 약속에는 두 부분이 있다. 첫째, 정의역의 모든 원소가 출력을 가져야 한다(빠짐 없음).

둘째, 한 원소의 출력이 둘 이상이면 안 된다(유일). 관계 $R = \{(1,a), (1,b), (2,a)\}$는 $1$이 두 값에 대응하므로 함수가 아니고, $\{(1,a)\}$를 $X = \{1, 2\}$에서 보면 $2$에 대응이 없어 함수가 아니다. 함수의 개수도 셀 수 있다.

$\lvert X \rvert = m$, $\lvert Y \rvert = n$이면 각 입력에 $n$가지 출력 선택이 독립이므로 함수는 총 $n^m$개이다.

<figure class="viz" data-viz="steps">
<p class="viz-title">그림. 함수의 화살표 그림</p>
<div class="viz-stage">
<ol class="viz-steps">
<li>
<h4>단사 (1-to-1)</h4>
<svg viewBox="0 0 400 204" role="img" aria-label="a, b, c가 서로 다른 1, 2, 3으로 가고 4는 남는다" focusable="false">
<line class="g-edge" x1="90" y1="34" x2="310" y2="34"/>
<polygon class="g-arrow" points="288,34 279,39 279,29"/>
<line class="g-edge" x1="90" y1="80" x2="310" y2="80"/>
<polygon class="g-arrow" points="288,80 279,85 279,75"/>
<line class="g-edge" x1="90" y1="126" x2="310" y2="126"/>
<polygon class="g-arrow" points="288,126 279,131 279,121"/>
<circle class="g-node" cx="90" cy="34" r="17"/>
<text class="g-nt" x="90" y="34">a</text>
<circle class="g-node" cx="90" cy="80" r="17"/>
<text class="g-nt" x="90" y="80">b</text>
<circle class="g-node" cx="90" cy="126" r="17"/>
<text class="g-nt" x="90" y="126">c</text>
<circle class="g-node" cx="310" cy="34" r="17"/>
<text class="g-nt" x="310" y="34">1</text>
<circle class="g-node" cx="310" cy="80" r="17"/>
<text class="g-nt" x="310" y="80">2</text>
<circle class="g-node" cx="310" cy="126" r="17"/>
<text class="g-nt" x="310" y="126">3</text>
<circle class="g-node" cx="310" cy="172" r="17"/>
<text class="g-nt" x="310" y="172">4</text>
</svg>
<p>서로 다른 입력은 서로 다른 출력으로 간다. 4가 남아도 된다.</p>
</li>
<li>
<h4>전사 (onto)</h4>
<svg viewBox="0 0 400 158" role="img" aria-label="a와 b가 모두 1로 가고 c는 2로 간다. 공역 1과 2를 모두 채운다" focusable="false">
<line class="g-edge" x1="90" y1="34" x2="310" y2="34"/>
<polygon class="g-arrow" points="288,34 279,39 279,29"/>
<line class="g-edge" x1="90" y1="80" x2="310" y2="34"/>
<polygon class="g-arrow" points="288.5,38.5 280.7,45.2 278.6,35.5"/>
<line class="g-edge" x1="90" y1="126" x2="310" y2="80"/>
<polygon class="g-arrow" points="288.5,84.5 280.7,91.2 278.6,81.5"/>
<circle class="g-node" cx="90" cy="34" r="17"/>
<text class="g-nt" x="90" y="34">a</text>
<circle class="g-node" cx="90" cy="80" r="17"/>
<text class="g-nt" x="90" y="80">b</text>
<circle class="g-node" cx="90" cy="126" r="17"/>
<text class="g-nt" x="90" y="126">c</text>
<circle class="g-node" cx="310" cy="34" r="17"/>
<text class="g-nt" x="310" y="34">1</text>
<circle class="g-node" cx="310" cy="80" r="17"/>
<text class="g-nt" x="310" y="80">2</text>
</svg>
<p>공역의 모든 원소에 화살표가 닿는다. 1로 두 개가 가도 된다.</p>
</li>
<li>
<h4>전단사</h4>
<svg viewBox="0 0 400 158" role="img" aria-label="a, b, c가 1, 2, 3으로 하나씩 간다" focusable="false">
<line class="g-edge" x1="90" y1="34" x2="310" y2="34"/>
<polygon class="g-arrow" points="288,34 279,39 279,29"/>
<line class="g-edge" x1="90" y1="80" x2="310" y2="80"/>
<polygon class="g-arrow" points="288,80 279,85 279,75"/>
<line class="g-edge" x1="90" y1="126" x2="310" y2="126"/>
<polygon class="g-arrow" points="288,126 279,131 279,121"/>
<circle class="g-node" cx="90" cy="34" r="17"/>
<text class="g-nt" x="90" y="34">a</text>
<circle class="g-node" cx="90" cy="80" r="17"/>
<text class="g-nt" x="90" y="80">b</text>
<circle class="g-node" cx="90" cy="126" r="17"/>
<text class="g-nt" x="90" y="126">c</text>
<circle class="g-node" cx="310" cy="34" r="17"/>
<text class="g-nt" x="310" y="34">1</text>
<circle class="g-node" cx="310" cy="80" r="17"/>
<text class="g-nt" x="310" y="80">2</text>
<circle class="g-node" cx="310" cy="126" r="17"/>
<text class="g-nt" x="310" y="126">3</text>
</svg>
<p>단사이면서 전사다. 역함수가 있는 경우다.</p>
</li>
</ol>
</div>
<figcaption>유한 집합에서 |A| = |B|이면 단사와 전사는 서로 동치다.</figcaption>
</figure>

- <mark>**단사함수 (Injective, One-to-One)**</mark>: 서로 다른 입력은 서로 다른 출력으로 간다.
  $$
  f(x_1) = f(x_2) \implies x_1 = x_2
  $$
  유한집합에서 단사함수가 존재하려면 $|X| \le |Y|$여야 한다.
- <mark>**전사함수 (Surjective, Onto)**</mark>: 공역의 모든 원소가 적어도 하나의 입력과 대응된다(치역 = 공역).
  $$
  \forall y \in Y,\ \exists x \in X \text{ such that } f(x) = y
  $$
  유한집합에서 전사함수가 존재하려면 $|X| \ge |Y|$여야 한다.
- <mark>**전단사함수 (Bijective, One-to-One Correspondence)**</mark>: 단사이면서 동시에 전사인 함수다. 유한집합에서는 $|X| = |Y|$일 때만 존재하며, <dfn>역함수 $f^{-1}: Y \to X$가 존재할 필요충분조건</dfn>이다.

세 성질의 의미를 "화살표 그림"으로 요약하면 판별이 쉬워진다. 단사는 공역의 한 점에 화살이 두 개 이상 들어오지 않는 것, 전사는 공역의 모든 점에 화살이 적어도 하나 들어오는 것, 전단사는 모든 점에 화살이 정확히 하나 들어오는 것이다.

<div class="callout callout--key" data-label="핵심">

| 성질 | 증명 방법 | 반증 방법 | 유한집합 조건 |
|------|-----------|-----------|----------------|
| 단사 | $f(a) = f(b)$로 놓고 $a = b$ 유도 | 서로 다른 $a \ne b$에서 $f(a) = f(b)$인 예 하나 | $\lvert X \rvert \le \lvert Y \rvert$ |
| 전사 | 임의의 $y$에 대해 $f(x) = y$를 푼 $x$를 제시 | $f(x) = y$가 해를 갖지 않는 $y$ 하나 | $\lvert X \rvert \ge \lvert Y \rvert$ |
| 전단사 | 단사와 전사를 모두 증명 | 둘 중 하나를 반증 | $\lvert X \rvert = \lvert Y \rvert$ |

</div>

$\lvert X \rvert = 3$, $\lvert Y \rvert = 4$인 함수 $64$개 중 단사는 첫 입력에 $4$, 둘째에 $3$, 셋째에 $2$가지 선택이 가능해 $4 \cdot 3 \cdot 2 = 24$개이고, 전사는 $\lvert X \rvert < \lvert Y \rvert$이므로 $0$개이다.

반대로 $\lvert X \rvert = 4$, $\lvert Y \rvert = 3$이면 단사는 $0$개이고 전사의 개수는 포함-배제 원리로 $3^4 - 3 \cdot 2^4 + 3 \cdot 1^4 = 81 - 48 + 3 = 36$개이다. 크기가 같은 $n$개 집합 사이의 전단사는 $n!$개이다.

<p class="source">근거: dm-07, 7.1 함수의 개념, 7.2 단사/전사/전단사 함수 구간. dm-13, 1-2쪽(함수 판별 예제)</p>

### 합성함수와 역함수

$f: X \to Y$와 $g: Y \to Z$의 <dfn>합성함수</dfn> $g \circ f: X \to Z$는 $(g \circ f)(x) = g(f(x))$로 정의한다.

- $f$와 $g$가 모두 단사이면 $g \circ f$도 단사다.
- $f$와 $g$가 모두 전사이면 $g \circ f$도 전사다.
- $f$와 $g$가 모두 전단사이면 $g \circ f$도 전단사이며, 역함수는 $(g \circ f)^{-1} = f^{-1} \circ g^{-1}$이다.

합성의 성질은 증명이 짧아서 직접 써 보면 이해가 깊어진다. $g \circ f$가 단사이면 $f$가 단사임을 보이자. $f(a) = f(b)$라 하자. 양변에 $g$를 적용하면 $g(f(a)) = g(f(b))$, 즉 $(g \circ f)(a) = (g \circ f)(b)$이다. $g \circ f$가 단사이므로 $a = b$이다.

따라서 $f$는 단사이다. 같은 방식으로 $g \circ f$가 전사이면 $g$가 전사임도 보일 수 있다. $z \in Z$를 임의로 잡으면 $g(f(x)) = z$인 $x$가 있으므로 $y = f(x)$가 $g(y) = z$를 만족한다.

역함수는 입력과 출력을 뒤집는 함수이다. $f(x) = 2x + 1$, $g(x) = x^3$이 모두 $\mathbb{R}$에서 전단사이면 $(g \circ f)(x) = (2x+1)^3$이고 역함수는 $y$에서 세제곱근을 취하고 $1$을 뺀 뒤 $2$로 나누는 순서, 즉 $(g \circ f)^{-1}(y) = (\sqrt[3]{y} - 1)/2$이다.

이것은 $f^{-1}(t) = (t-1)/2$와 $g^{-1}(y) = \sqrt[3]{y}$를 $f^{-1} \circ g^{-1}$ 순서로 합성한 결과와 같다. 양말을 신고 신발을 신었다면 벗을 때는 신발을 먼저 벗어야 하는 것과 같은 순서 뒤집기이다.

<p class="source">근거: dm-07, 7.3 합성함수 및 7.4.1 항등함수, 7.4.2 역함수 구간</p>

### 특수 함수: 특성함수, 바닥함수, 천장함수

- <dfn>상수함수</dfn>: 모든 입력이 같은 값 $c$로 대응되는 함수.
- <mark>**특성함수(Characteristic Function) $\chi_A: U \to \{0, 1\}$**</mark>: 전체집합 $U$의 부분집합 $A$에 대해 $x \in A$이면 $1$, $x \notin A$이면 $0$을 반환한다. $\chi_{A \cap B}(x) = \chi_A(x)\chi_B(x)$, $\chi_{A \cup B}(x) = \chi_A(x) + \chi_B(x) - \chi_A(x)\chi_B(x)$가 성립한다.
- <dfn>바닥함수(Floor) $\lfloor x \rfloor$</dfn>: $x$보다 크지 않은 가장 큰 정수($\lfloor x \rfloor \le x < \lfloor x \rfloor + 1$).
- <dfn>천장함수(Ceiling) $\lceil x \rceil$</dfn>: $x$보다 작지 않은 가장 작은 정수($\lceil x \rceil - 1 < x \le \lceil x \rceil$).

바닥과 천장의 기본 관계와 쓸모 있는 항등식은 다음과 같다.

| 식 | 설명 | 예 |
|----|------|----|
| $\lceil x \rceil = -\lfloor -x \rfloor$ | 천장은 부호를 뒤집은 바닥 | $\lceil 2.3 \rceil = -\lfloor -2.3 \rfloor = 3$ |
| $\lfloor x + n \rfloor = \lfloor x \rfloor + n$ ($n \in \mathbb{Z}$) | 정수는 밖으로 꺼낼 수 있다 | $\lfloor 2.7 + 5 \rfloor = 7$ |
| $\lceil n/m \rceil = \lfloor (n + m - 1)/m \rfloor$ ($n, m$ 양의 정수) | 올림 나눗셈을 정수 연산으로 | $\lceil 47/10 \rceil = \lfloor 56/10 \rfloor = 5$ |
| $\lfloor x \rfloor = \lceil x \rceil$ | $x$가 정수일 때만 | $\lfloor 4 \rfloor = \lceil 4 \rceil = 4$ |
| $\lfloor x + 0.5 \rfloor$ | 반올림 | $\lfloor 3.5 + 0.5 \rfloor = 4$ |

특성함수는 집합 문제를 대수식으로 바꿔 준다. 집합의 원소 개수는 $\lvert A \rvert = \sum_{x \in U} \chi_A(x)$이고, $\chi_{A^c} = 1 - \chi_A$, 대칭차는 $\chi_{A \oplus B} = \chi_A + \chi_B - 2\chi_A\chi_B$이다.

<p class="source">근거: dm-07, 7.4.3 상수함수, 7.4.4 특성함수, 7.4.5 바닥함수와 천장함수 구간</p>

<aside class="supplement">

**보충 설명 (비둘기집 원리와의 연결).** 유한집합에서 $|X| > |Y|$이면 어떤 함수 $f: X \to Y$도 단사가 될 수 없다. 즉 적어도 두 개의 입력이 같은 출력으로 매핑된다. 이것이 바로 이산수학의 비둘기집 원리(Pigeonhole Principle)다.

비둘기집 원리의 일반형은 "$n$개의 대상을 $k$개의 칸에 넣으면 어떤 칸에는 적어도 $\lceil n/k \rceil$개가 들어간다"이다. 예를 들어 사람 13명이 있으면 태어난 달이 같은 두 사람이 반드시 있다($\lceil 13/12 \rceil = 2$).

물건 $25$개를 상자 $6$개에 나누면 어떤 상자에는 $\lceil 25/6 \rceil = 5$개 이상 들어간다. 해시 테이블에서 충돌이 피할 수 없다는 주장도 같은 원리이며, 정의역(키)이 공역(칸)보다 크면 해시 함수는 단사가 될 수 없다.

</aside>

## 풀이 예제

### 예제 1: 정의역과 공역에 따른 단사/전사 판별

<div class="callout callout--ex" data-label="풀이">

함수 $f(x) = 2x + 1$을 두 가지 정의역/공역 설정에서 판별하자.

1. $f: \mathbb{R} \to \mathbb{R}$:
   - 단사: $2x_1 + 1 = 2x_2 + 1 \Rightarrow x_1 = x_2$ (참).
   - 전사: 임의의 $y \in \mathbb{R}$에 대해 $x = (y-1)/2 \in \mathbb{R}$가 존재하므로 $f(x) = y$ (참).
   - 결론: <mark>전단사</mark>이며 역함수는 $f^{-1}(y) = (y-1)/2$다.
2. $f: \mathbb{Z} \to \mathbb{Z}$:
   - 단사: 여전히 $x_1 = x_2$이므로 단사다.
   - 전사: 공역의 짝수 $y = 4 \in \mathbb{Z}$에 대해 $2x + 1 = 4$를 만족하는 정수 $x$가 없다(거짓).
   - 결론: 단사이지만 전사가 아니므로 전단사도 아니고 역함수도 존재하지 않는다.

</div>

### 예제 2: 합성함수와 바닥/천장함수 계산

<div class="callout callout--ex" data-label="풀이">

1. $f(x) = 3x - 2$, $g(x) = x^2 + 1$일 때:
   - $(g \circ f)(2) = g(f(2)) = g(4) = 4^2 + 1 = 17$.
   - $(f \circ g)(2) = f(g(2)) = f(5) = 3(5) - 2 = 13$.
   일반적으로 $g \circ f \neq f \circ g$이다.
2. 음수가 포함된 <mark>바닥함수</mark>와 <mark>천장함수</mark>:
   - $\lfloor 3.7 \rfloor = 3$, $\lceil 3.7 \rceil = 4$
   - $\lfloor -3.7 \rfloor = -4$, $\lceil -3.7 \rceil = -3$
   - $\lfloor -3.7 + \lceil 2.1 \rceil \rfloor = \lfloor -3.7 + 3 \rfloor = \lfloor -0.7 \rfloor = -1$.

</div>

### 예제 3: 단사와 전사를 증명으로 판별

<div class="callout callout--ex" data-label="풀이">

$f: \mathbb{Z} \to \mathbb{Z}$, $f(x) = x + 3$과 $g: \mathbb{Z} \to \mathbb{Z}$, $g(x) = x^2$을 판별하자.

1. $f$ 단사: $f(a) = f(b)$이면 $a + 3 = b + 3$이므로 $a = b$.
2. $f$ 전사: 임의의 $y \in \mathbb{Z}$에 대해 $x = y - 3 \in \mathbb{Z}$이면 $f(x) = y$. 따라서 전단사이고 $f^{-1}(y) = y - 3$.
3. $g$ 단사 반증: $g(2) = g(-2) = 4$이지만 $2 \ne -2$이므로 단사가 아니다.
4. $g$ 전사 반증: $g(x) = 2$를 만족하는 정수 $x$가 없으므로 전사가 아니다. 치역은 완전제곱수 집합 $\{0, 1, 4, 9, \dots\}$이다.

</div>

### 예제 4: 특성함수로 집합 연산 검증

<div class="callout callout--ex" data-label="풀이">

$U = \{1, 2, 3, 4, 5, 6\}$, $A = \{1, 2, 3\}$, $B = \{2, 3, 4\}$에서 $x = 2$, $x = 4$, $x = 5$의 값을 확인한다.

1. $x = 2$: $\chi_A = 1$, $\chi_B = 1$. $\chi_{A \cap B} = 1 \cdot 1 = 1$, $\chi_{A \cup B} = 1 + 1 - 1 = 1$, $\chi_{A \oplus B} = 1 + 1 - 2 = 0$.
2. $x = 4$: $\chi_A = 0$, $\chi_B = 1$. $\chi_{A \cap B} = 0$, $\chi_{A \cup B} = 0 + 1 - 0 = 1$, $\chi_{A \oplus B} = 0 + 1 - 0 = 1$.
3. $x = 5$: 둘 다 $0$이므로 세 값이 모두 $0$.
4. 원소 개수는 $\lvert A \cup B \rvert = \sum_x \chi_{A \cup B}(x)$로 계산된다. $x = 1, 2, 3, 4$에서 $1$이므로 $4$이다. 이는 $\lvert A \rvert + \lvert B \rvert - \lvert A \cap B \rvert = 3 + 3 - 2 = 4$와 일치한다.

</div>

### 예제 5: 올림 나눗셈과 비둘기집

<div class="callout callout--ex" data-label="풀이">

1. 학생 $47$명을 한 조에 $10$명씩 나누면 필요한 조의 수는 $\lceil 47/10 \rceil = 5$이다. 정수 연산으로는 $\lfloor (47 + 9)/10 \rfloor = 5$로 같다.
2. 학생 $47$명이 $5$개 조에 나뉘면 어느 조에는 적어도 $\lceil 47/5 \rceil = 10$명이 있다.
3. 음수가 포함되면 부호에 주의한다. $\lceil -47/10 \rceil = \lceil -4.7 \rceil = -4$이고 $-\lfloor 47/10 \rfloor = -4$로 같다. 반면 $\lfloor -47/10 \rfloor = -5$이다.

</div>

<p class="source">근거: dm-07, 7.2~7.4 및 dm-13의 함수 판별/합성 절차를 바탕으로 새 식과 수치로 구성</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- <mark>**음수의 바닥/천장함수 착각**</mark>: $\lfloor -2.3 \rfloor$을 $-2$로 적는 실수가 매우 많다. 수직선에서 $-2.3$의 왼쪽(작은 쪽) 정수는 $-3$이므로 $\lfloor -2.3 \rfloor = -3$, 오른쪽 정수는 $-2$이므로 $\lceil -2.3 \rceil = -2$다.
- **수식만 보고 공역 무시**: 같은 식 $f(x) = x^2$도 $f: \mathbb{R} \to \mathbb{R}$이면 단사도 전사도 아니지만, $f: [0, \infty) \to [0, \infty)$이면 전단사다. 단사/전사는 항상 정의역과 공역을 함께 보고 판정한다.
- <mark>**합성함수 순서 반전**</mark>: $(g \circ f)(x)$는 오른쪽 함수 $f$를 먼저 적용한 뒤 그 결과를 $g$에 넣는다.
- **$g \circ f$가 단사일 때 $g$도 단사라고 오해**: $g \circ f$가 단사이면 안쪽 함수 $f$는 반드시 단사지만, 바깥 함수 $g$는 단사가 아닐 수 있다. 반대로 $g \circ f$가 전사이면 바깥 함수 $g$는 반드시 전사다.
- <mark>**치역과 공역 혼동**</mark>: 전사 여부는 치역이 공역과 같은지로 판정한다. 같은 함수도 공역을 치역으로 줄이면 전사가 된다.
- <mark>**역함수와 역수 혼동**</mark>: $f^{-1}(x)$는 역함수이고 $1/f(x)$가 아니다. 역함수는 전단사에서만 존재한다.
- **함수 정의 조건 놓치기**: 정의역의 모든 원소에 값이 있는지, 한 원소에 값이 둘 이상은 아닌지 먼저 확인한다. 예를 들어 $f(x) = 1/x$는 정의역에 $0$이 있으면 함수가 아니다.

</div>

<aside class="supplement">

**보충 설명.** 연습 포인트: 동일한 식에 대해 정의역/공역을 $\mathbb{Z}, \mathbb{N}, \mathbb{R}$로 바꾸어 단사/전사를 판정하고, 음수 바닥/천장함수와 특성함수 항등식($\chi_{A^c} = 1 - \chi_A$)을 검산해 둔다.

</aside>

## 핵심 요약

- 함수는 단사($f(x_1)=f(x_2) \Rightarrow x_1=x_2$), 전사(치역=공역), 전단사(단사+전사)로 나뉘며, 전단사일 때만 역함수가 존재한다.
- 합성함수 $(g \circ f)(x) = g(f(x))$는 결합법칙은 성립하지만 교환법칙은 성립하지 않으며, $(g \circ f)^{-1} = f^{-1} \circ g^{-1}$이다.
- 바닥함수 $\lfloor x \rfloor$는 수직선 왼쪽 정수, 천장함수 $\lceil x \rceil$는 오른쪽 정수로, 음수에서는 절댓값 기준과 방향이 반대가 됨에 주의한다.
