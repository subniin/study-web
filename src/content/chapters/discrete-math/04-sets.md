---
title: 집합
subject: discrete-math
order: 4
summary: 집합의 표현과 카디널리티, 부분집합과 멱집합, 합집합/교집합/차집합/대칭차집합과 카테시안 곱, 집합 대수법칙, 분할과 포함-배제 원리를 정리한다.
coverage: mixed
sources:
  - { id: dm-04, pages: "1-78" }
---

## 이 단원에서 배울 것

- 원소 소속($\in$)과 부분집합($\subseteq$)을 정확히 구분하고 멱집합 $\mathcal{P}(A)$와 카테시안 곱 $A \times B$를 구할 수 있다.
- 집합 연산($\cup, \cap, -, \oplus, A^c$)과 대수법칙을 이용해 집합 항등식을 증명하고 간소화할 수 있다.
- 집합의 분할(partition) 조건을 판별하고 포함-배제 원리로 합집합의 원소 개수를 계산할 수 있다.

## 핵심 개념: 집합의 구조, 연산, 분할

### 집합, 부분집합, 멱집합

<div class="callout callout--def" data-label="정의">

<mark>**집합(set)**</mark>은 명확한 기준을 만족하는 서로 다른 대상들의 모임이며, 원소의 순서와 중복은 무시한다. 유한집합 $A$의 원소 개수를 <dfn>기수(cardinality)</dfn>라 하며 $|A|$로 쓴다.

</div>

**왜 집합인가.** 집합은 수학 전체의 공통 언어다. 데이터베이스의 테이블은 튜플의 집합, 프로그래밍 언어의 타입은 값의 집합, 관계와 함수(다음 단원들)는 곱집합의 부분집합으로 정의된다. 기준만 명확하면 어떤 대상이든 한 덩어리로 묶어 다룰 수 있고, 그 덩어리 사이의 포함, 겹침, 합침을 논리와 같은 규칙으로 계산할 수 있다는 점이 강점이다.

집합을 나타내는 방법은 원소 나열법($\{1, 2, 3\}$), 조건 제시법($\{x \mid x \text{는 짝수}\}$), 벤 다이어그램이 있고, 순서와 중복을 무시하므로 $\{1, 2, 2, 3\} = \{3, 1, 2\}$이다.

- <dfn>부분집합</dfn>: 모든 $x$에 대해 $x \in A \to x \in B$이면 $A \subseteq B$다. $A \subseteq B$이면서 $A \neq B$이면 진부분집합($A \subset B$)이다.
- <dfn>공집합 $\emptyset$</dfn>: 원소가 하나도 없는 집합으로, 모든 집합 $A$에 대해 $\emptyset \subseteq A$가 성립한다.
- <mark>**멱집합(power set) $\mathcal{P}(A)$**</mark>: 집합 $A$의 모든 부분집합을 원소로 갖는 집합이다. $|A| = n$이면 $|\mathcal{P}(A)| = 2^n$이다.

$|\mathcal{P}(A)| = 2^n$인 이유는 각 원소에 대해 "부분집합에 넣는다 / 넣지 않는다" 두 선택이 독립적으로 있기 때문이다. 원소가 $n$개이면 선택 방법이 $2 \times 2 \times \dots \times 2 = 2^n$가지다. 공집합과 $A$ 자신도 부분집합에 포함되므로 $\emptyset$도 1개로 센다.

원소의 개수에 따른 증가를 표로 보면 지수 증가의 속도가 실감난다.

| $\lvert A \rvert$ | 0 | 1 | 2 | 3 | 4 | 10 |
|------|---|---|---|---|---|----|
| $\lvert \mathcal{P}(A) \rvert$ | 1 | 2 | 4 | 8 | 16 | 1024 |

기호의 의미를 정리해 두자. $\in$는 원소와 집합 사이의 관계이고 $\subseteq$는 집합과 집합 사이의 관계이다.

| 기호 | 읽기 | 예 ($A = \{1, 2, \{3\}\}$) | 참거짓 |
|------|------|----------------------------|--------|
| $1 \in A$ | 1은 $A$의 원소 | | 참 |
| $\{1\} \subseteq A$ | $\{1\}$은 $A$의 부분집합 | | 참 |
| $\{1\} \in A$ | $\{1\}$은 $A$의 원소 | | 거짓 |
| $\{3\} \in A$ | $\{3\}$은 $A$의 원소 | | 참 |
| $3 \in A$ | 3은 $A$의 원소 | | 거짓 |

<p class="source">근거: dm-04, 4.1 집합의 개념 및 4.2 집합의 종류 구간</p>

### 집합 연산과 대수법칙

<div class="callout callout--key" data-label="공식">

전체집합 $U$의 부분집합 $A, B$에 대해 주요 연산은 다음과 같다.

$$
\begin{aligned}
A \cup B &= \{x \mid x \in A \lor x \in B\} \\
A \cap B &= \{x \mid x \in A \land x \in B\} \\
A - B &= \{x \mid x \in A \land x \notin B\} = A \cap B^c \\
A \oplus B &= (A - B) \cup (B - A) = (A \cup B) - (A \cap B) \\
A \times B &= \{(a, b) \mid a \in A \land b \in B\}
\end{aligned}
$$

</div>

집합 대수법칙은 명제 논리의 동치법칙과 일대일 대응한다. 특히 드모르간 법칙 $(A \cup B)^c = A^c \cap B^c$, $(A \cap B)^c = A^c \cup B^c$와 분배법칙 $A \cup (B \cap C) = (A \cup B) \cap (A \cup C)$가 식 정리에 자주 쓰인다.

집합 연산과 논리 연산의 대응을 알면 외울 법칙의 수가 크게 줄어든다.

| 집합 | 논리 | 법칙 예 |
|------|------|---------|
| $A \cup B$ | $p \lor q$ | 교환, 결합, 분배 |
| $A \cap B$ | $p \land q$ | 교환, 결합, 분배 |
| $A^c$ | $\neg p$ | 이중 여집합 $(A^c)^c = A$ |
| $A \subseteq B$ | $p \to q$ | 추이 $A \subseteq B \subseteq C \Rightarrow A \subseteq C$ |
| $A = B$ | $p \equiv q$ | 서로 부분집합 |
| $\emptyset$, $U$ | $F$, $T$ | $A \cup \emptyset = A$, $A \cap U = A$ |

집합식이 성립함을 증명하는 방법은 두 가지다. 첫째, <dfn>원소 방법</dfn>은 임의의 $x$를 잡아 좌변에 속하는 것과 우변에 속하는 것이 서로 동치임을 논리식으로 보인다. 둘째, <dfn>대수 방법</dfn>은 위의 법칙을 차례로 적용해 한쪽을 다른 쪽으로 바꾼다. 항등식을 증명할 때는 $A - B = A \cap B^c$로 차집합을 먼저 풀어 쓰는 것이 출발점이다.

<p class="source">근거: dm-04, 4.3 집합의 연산 및 4.4 집합의 대수법칙 구간</p>

### 집합의 분할(Partition)과 포함-배제 원리

공집합이 아닌 집합 $A$의 부분집합들의 모임 $\Pi = \{A_1, A_2, \dots, A_k\}$가 $A$의 <mark>**분할(partition)**</mark>이 되려면 다음 세 조건을 모두 만족해야 한다.

<figure class="viz" data-viz="net">
<p class="viz-title">그림. 두 집합의 포함-배제 (|A| = 5, |B| = 4, |A ∩ B| = 2)</p>
<div class="viz-stage">
<div class="viz-net"><svg viewBox="0 0 400 190" role="img" aria-label="집합 A에만 속한 원소 3개, 둘 다 속한 원소 2개, B에만 속한 원소 2개를 보여 주는 벤 다이어그램" focusable="false"><circle class="g-vA" cx="155" cy="95" r="70"/><circle class="g-vB" cx="245" cy="95" r="70"/><text class="g-label" x="105" y="40" text-anchor="middle">A</text><text class="g-label" x="295" y="40" text-anchor="middle">B</text><text class="g-nt" x="115" y="95">3</text><text class="g-nt" x="200" y="95">2</text><text class="g-nt" x="285" y="95">2</text></svg></div>
</div>
<figcaption>A에만 3개, 겹침 2개, B에만 2개다. |A ∪ B| = |A| + |B| − |A ∩ B| = 5 + 4 − 2 = 7이다. 멱집합 |P(A)|은 2^|A|이다.</figcaption>
</figure>

1. 모든 블록이 공집합이 아니다: $A_i \neq \emptyset$ ($i = 1, \dots, k$).

분할의 의미를 구체적인 예로 확인하자. $A = \{1, 2, 3, 4, 5, 6\}$에 대해 다음을 판정한다.

| 모임 | 분할? | 이유 |
|------|-------|------|
| $\{\{1,3,5\}, \{2,4\}, \{6\}\}$ | 예 | 세 조건 모두 만족 |
| $\{\{1,2\}, \{2,3,4\}, \{5,6\}\}$ | 아니오 | $2$가 두 블록에 속함(서로소 위반) |
| $\{\{1,2\}, \{3,4\}\}$ | 아니오 | $5, 6$이 빠짐(합집합 조건 위반) |
| $\{\{1,2,3,4,5,6\}\}$ | 예 | 블록이 하나인 분할 |

원소가 3개인 집합 $\{a, b, c\}$의 분할은 $\{\{a,b,c\}\}$, $\{\{a\},\{b,c\}\}$, $\{\{b\},\{a,c\}\}$, $\{\{c\},\{a,b\}\}$, $\{\{a\},\{b\},\{c\}\}$의 5가지다. 이 수를 벨 수라고 하고 원소 4개일 때는 15이다.

2. 서로 다른 두 블록은 서로소다: $i \neq j \Rightarrow A_i \cap A_j = \emptyset$.
3. 모든 블록의 합집합이 전체 집합 $A$다: $\bigcup_{i=1}^{k} A_i = A$.

<div class="callout callout--key" data-label="공식">

또한 유한집합의 원소 개수에 대한 <mark>**포함-배제 원리(Inclusion-Exclusion Principle)**</mark>는 겹친 부분을 빼고 다시 더하는 규칙이다.

$$
\begin{aligned}
|A \cup B| &= |A| + |B| - |A \cap B| \\
|A \cup B \cup C| &= |A| + |B| + |C| - |A \cap B| - |B \cap C| - |C \cap A| + |A \cap B \cap C|
\end{aligned}
$$

</div>

<p class="source">근거: dm-04, 4.5 집합의 분할 구간</p>

포함-배제 원리가 필요한 이유는 단순히 더하면 겹친 부분을 두 번 세기 때문이다. $|A| + |B|$는 $A \cap B$의 원소를 두 번 세므로 한 번을 빼야 한다.

세 집합이면 세 쌍의 교집합을 모두 뺐을 때 세 집합 모두에 속하는 원소는 세 번 더하고 세 번 뺀 셈이 되어 한 번도 세지 않은 상태가 되므로 마지막에 $|A \cap B \cap C|$를 다시 더한다. 일반적으로 홀수 개 집합의 교집합은 더하고 짝수 개 집합의 교집합은 뺀다.

<aside class="supplement">

**보충 설명.** 분할 개념은 6장 동치관계에서 동치류(equivalence class)들의 모임과 정확히 연결된다. 즉 집합 위의 모든 동치관계는 그 집합의 분할을 하나 결정하고, 역으로 모든 분할도 동치관계를 하나 결정한다.

</aside>

## 풀이 예제

### 예제 1: 멱집합과 카테시안 곱

<div class="callout callout--ex" data-label="풀이">

$A = \{1, 2\}$, $B = \{x, y, z\}$일 때 다음을 구하자.

1. <mark>멱집합 $\mathcal{P}(A)$</mark>:
   $$
   \mathcal{P}(A) = \{\emptyset, \{1\}, \{2\}, \{1, 2\}\}, \qquad |\mathcal{P}(A)| = 2^2 = 4
   $$
2. $\mathcal{P}(\emptyset)$과 $\mathcal{P}(\{\emptyset\})$:
   - $\mathcal{P}(\emptyset) = \{\emptyset\}$ (원소 1개)
   - $\mathcal{P}(\{\emptyset\}) = \{\emptyset, \{\emptyset\}\}$ (원소 2개)
3. <mark>카테시안 곱 크기</mark>: $|A \times B| = |A| \cdot |B| = 2 \times 3 = 6$이며, 순서쌍은 $(1,x), (1,y), (1,z), (2,x), (2,y), (2,z)$다.

</div>

### 예제 2: 포함-배제 원리 적용

<div class="callout callout--ex" data-label="풀이">

$1$부터 $120$까지의 자연수 중 $3$의 배수이거나 $5$의 배수인 수의 개수를 구하자.

- $A$: $3$의 배수 집합 $\Rightarrow |A| = \lfloor 120 / 3 \rfloor = 40$
- $B$: $5$의 배수 집합 $\Rightarrow |B| = \lfloor 120 / 5 \rfloor = 24$
- $A \cap B$: $3$과 $5$의 공배수($15$의 배수) 집합 $\Rightarrow |A \cap B| = \lfloor 120 / 15 \rfloor = 8$

따라서 <mark>포함-배제</mark> 원리에 따르면:

$$
|A \cup B| = 40 + 24 - 8 = 56
$$

</div>

### 예제 3: 세 집합의 포함-배제

<div class="callout callout--ex" data-label="풀이">

$1$부터 $100$까지의 자연수 중 $2$, $3$, $5$ 중 적어도 하나로 나누어떨어지는 수의 개수를 구하자. $A, B, C$를 각각 $2, 3, 5$의 배수 집합이라 하자.

1. 단일 집합: $\lvert A \rvert = 50$, $\lvert B \rvert = 33$, $\lvert C \rvert = 20$.
2. 두 집합의 교집합(공배수): $\lvert A \cap B \rvert = \lfloor 100/6 \rfloor = 16$, $\lvert B \cap C \rvert = \lfloor 100/15 \rfloor = 6$, $\lvert A \cap C \rvert = \lfloor 100/10 \rfloor = 10$.
3. 세 집합의 교집합: $\lvert A \cap B \cap C \rvert = \lfloor 100/30 \rfloor = 3$.
4. 합집합: $50 + 33 + 20 - 16 - 6 - 10 + 3 = 74$.
5. 어느 것으로도 나누어지지 않는 수는 $100 - 74 = 26$개이다. 여집합 개수를 구하는 이 방법은 "적어도 하나"를 세는 문제에서 자주 유용하다.

</div>

### 예제 4: 집합 항등식 증명

<div class="callout callout--ex" data-label="풀이">

$(A - B) \cup (A \cap B) = A$를 대수법칙으로 증명하자.

$$
\begin{aligned}
(A - B) \cup (A \cap B) &= (A \cap B^c) \cup (A \cap B) && (\text{차집합 정의}) \\
&= A \cap (B^c \cup B) && (\text{분배법칙}) \\
&= A \cap U && (\text{보수법칙}) \\
&= A && (\text{항등법칙})
\end{aligned}
$$

원소 방법으로도 확인할 수 있다. $x \in A$이면 $x \in B$이거나 $x \notin B$ 둘 중 하나이므로 각각 $A \cap B$ 또는 $A - B$에 속한다. 거꾸로 우변의 어느 쪽에 속해도 $x \in A$이다.

</div>

### 예제 5: 대칭차와 원소 개수

<div class="callout callout--ex" data-label="풀이">

$A = \{1, 2, 3, 4\}$, $B = \{3, 4, 5\}$일 때 대칭차 $A \oplus B$를 구하자.

1. $A - B = \{1, 2\}$, $B - A = \{5\}$이므로 $A \oplus B = \{1, 2, 5\}$.
2. 개수 공식 $\lvert A \oplus B \rvert = \lvert A \rvert + \lvert B \rvert - 2 \lvert A \cap B \rvert = 4 + 3 - 2 \cdot 2 = 3$으로 확인된다. 교집합이 두 번 빠지는 이유는 합집합에서 한 번 빼고 대칭차 정의에서 또 한 번 빼기 때문이다.

</div>

<p class="source">근거: dm-04, 4.2 멱집합, 4.3 카테시안 곱, 4.5 분할과 개수 계산 절차를 바탕으로 새 수치로 구성</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **$\in$와 $\subseteq$ 혼동**: $a \in \{a, b\}$는 참이지만 $a \subseteq \{a, b\}$는 거짓이다. 반대로 $\{a\} \subseteq \{a, b\}$는 참이지만 $\{a\} \in \{a, b\}$는 거짓이다.
- **$\emptyset$과 $\{\emptyset\}$ 혼동**: $\emptyset$은 원소가 0개인 빈 집합이고, $\{\emptyset\}$은 "공집합"이라는 원소 1개를 담은 집합이다. 따라서 $|\{\emptyset\}| = 1$이다.
- <mark>**분할에 공집합 포함**</mark>: $\{\emptyset, \{1, 2\}, \{3\}\}$은 합집합이 $\{1, 2, 3\}$이고 서로소이지만 $\emptyset$이 들어 있어 분할 조건 1을 위반하므로 분할이 아니다.
- <mark>**카테시안 곱의 교환법칙 착각**</mark>: 일반적으로 $A \neq B$이고 둘 다 공집합이 아니면 $(a, b) \neq (b, a)$이므로 $A \times B \neq B \times A$다.
- **카테시안 곱과 공집합**: $A \times \emptyset = \emptyset$이다. 어느 한쪽이 공집합이면 곱의 원소가 없다. 또 $\lvert A \times B \times C \rvert = \lvert A \rvert \lvert B \rvert \lvert C \rvert$이지만 $A \times (B \times C)$와 $(A \times B) \times C$는 원소의 모양이 다르다.
- **합집합에서 원소 개수 단순 덧셈**: 겹치는 원소가 있으면 $\lvert A \cup B \rvert \ne \lvert A \rvert + \lvert B \rvert$이다. 서로소일 때만 덧셈이 성립한다.
- <mark>**여집합의 전체집합 누락**</mark>: $A^c$는 전체집합 $U$가 정해져야 의미가 있다. 문제에서 $U$를 먼저 확인한다.

</div>

<aside class="supplement">

**보충 설명.** 연습 포인트: 집합 대수법칙을 이용해 $(A - B) \cup (A \cap B) = A$ 같은 항등식을 한 단계씩 증명하고, 3개 집합의 포함-배제 원리를 벤 다이어그램과 함께 검산해 둔다.

</aside>

## 핵심 요약

- $|A|=n$이면 멱집합의 크기는 $|\mathcal{P}(A)|=2^n$이며, 카테시안 곱의 크기는 $|A \times B|=|A||B|$다.
- 대칭차집합은 $A \oplus B = (A - B) \cup (B - A)$이고, 드모르간 법칙과 분배법칙으로 집합식을 간소화한다.
- 집합의 분할은 공집합이 아닌 서로소 부분집합들이 모여 전체 집합을 이루는 구조다.
