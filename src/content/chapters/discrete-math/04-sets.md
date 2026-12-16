---
title: 4 집합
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

**집합(set)**은 명확한 기준을 만족하는 서로 다른 대상들의 모임이며, 원소의 순서와 중복은 무시한다. 유한집합 $A$의 원소 개수를 **기수(cardinality)**라 하며 $|A|$로 쓴다.

- **부분집합**: 모든 $x$에 대해 $x \in A \to x \in B$이면 $A \subseteq B$다. $A \subseteq B$이면서 $A \neq B$이면 진부분집합($A \subset B$)이다.
- **공집합 $\emptyset$**: 원소가 하나도 없는 집합으로, 모든 집합 $A$에 대해 $\emptyset \subseteq A$가 성립한다.
- **멱집합(power set) $\mathcal{P}(A)$**: 집합 $A$의 모든 부분집합을 원소로 갖는 집합이다. $|A| = n$이면 $|\mathcal{P}(A)| = 2^n$이다.

<p class="source">근거: dm-04, 4.1 집합의 개념 및 4.2 집합의 종류 구간</p>

### 집합 연산과 대수법칙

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

집합 대수법칙은 명제 논리의 동치법칙과 일대일 대응한다. 특히 드모르간 법칙 $(A \cup B)^c = A^c \cap B^c$, $(A \cap B)^c = A^c \cup B^c$와 분배법칙 $A \cup (B \cap C) = (A \cup B) \cap (A \cup C)$가 식 정리에 자주 쓰인다.

<p class="source">근거: dm-04, 4.3 집합의 연산 및 4.4 집합의 대수법칙 구간</p>

### 집합의 분할(Partition)과 포함-배제 원리

공집합이 아닌 집합 $A$의 부분집합들의 모임 $\Pi = \{A_1, A_2, \dots, A_k\}$가 $A$의 **분할(partition)**이 되려면 다음 세 조건을 모두 만족해야 한다.

![집합 연산(합·교·차·여·대칭차), 멱집합 크기 2^n, 분할 3조건 및 포함-배제 원리](../../../assets/chapters/discrete-math/04-sets.svg)

1. 모든 블록이 공집합이 아니다: $A_i \neq \emptyset$ ($i = 1, \dots, k$).
2. 서로 다른 두 블록은 서로소다: $i \neq j \Rightarrow A_i \cap A_j = \emptyset$.
3. 모든 블록의 합집합이 전체 집합 $A$다: $\bigcup_{i=1}^{k} A_i = A$.

또한 유한집합의 원소 개수에 대한 **포함-배제 원리(Inclusion-Exclusion Principle)**는 겹친 부분을 빼고 다시 더하는 규칙이다.

$$
\begin{aligned}
|A \cup B| &= |A| + |B| - |A \cap B| \\
|A \cup B \cup C| &= |A| + |B| + |C| - |A \cap B| - |B \cap C| - |C \cap A| + |A \cap B \cap C|
\end{aligned}
$$

<p class="source">근거: dm-04, 4.5 집합의 분할 구간</p>

<aside class="supplement">

**보충 설명.** 분할 개념은 6단원 동치관계에서 동치류(equivalence class)들의 모임과 정확히 연결된다. 즉 집합 위의 모든 동치관계는 그 집합의 분할을 하나 결정하고, 역으로 모든 분할도 동치관계를 하나 결정한다.

</aside>

## 풀이 예제

### 예제 1: 멱집합과 카테시안 곱

$A = \{1, 2\}$, $B = \{x, y, z\}$일 때 다음을 구하자.

1. **멱집합 $\mathcal{P}(A)$**:
   $$
   \mathcal{P}(A) = \{\emptyset, \{1\}, \{2\}, \{1, 2\}\}, \qquad |\mathcal{P}(A)| = 2^2 = 4
   $$
2. **$\mathcal{P}(\emptyset)$과 $\mathcal{P}(\{\emptyset\})$**:
   - $\mathcal{P}(\emptyset) = \{\emptyset\}$ (원소 1개)
   - $\mathcal{P}(\{\emptyset\}) = \{\emptyset, \{\emptyset\}\}$ (원소 2개)
3. **카테시안 곱 크기**: $|A \times B| = |A| \cdot |B| = 2 \times 3 = 6$이며, 순서쌍은 $(1,x), (1,y), (1,z), (2,x), (2,y), (2,z)$다.

### 예제 2: 포함-배제 원리 적용

$1$부터 $120$까지의 자연수 중 $3$의 배수이거나 $5$의 배수인 수의 개수를 구하자.

- $A$: $3$의 배수 집합 $\Rightarrow |A| = \lfloor 120 / 3 \rfloor = 40$
- $B$: $5$의 배수 집합 $\Rightarrow |B| = \lfloor 120 / 5 \rfloor = 24$
- $A \cap B$: $3$과 $5$의 공배수($15$의 배수) 집합 $\Rightarrow |A \cap B| = \lfloor 120 / 15 \rfloor = 8$

따라서 포함-배제 원리에 의해:

$$
|A \cup B| = 40 + 24 - 8 = 56
$$

<p class="source">근거: dm-04, 4.2 멱집합, 4.3 카테시안 곱, 4.5 분할과 개수 계산 절차를 바탕으로 새 수치로 구성</p>

## 자주 틀리는 부분

- **$\in$와 $\subseteq$ 혼동**: $a \in \{a, b\}$는 참이지만 $a \subseteq \{a, b\}$는 거짓이다. 반대로 $\{a\} \subseteq \{a, b\}$는 참이지만 $\{a\} \in \{a, b\}$는 거짓이다.
- **$\emptyset$과 $\{\emptyset\}$ 혼동**: $\emptyset$은 원소가 0개인 빈 집합이고, $\{\emptyset\}$은 "공집합"이라는 원소 1개를 담은 집합이다. 따라서 $|\{\emptyset\}| = 1$이다.
- **분할에 공집합 포함**: $\{\emptyset, \{1, 2\}, \{3\}\}$은 합집합이 $\{1, 2, 3\}$이고 서로소이지만 $\emptyset$이 들어 있어 분할 조건 1을 위반하므로 분할이 아니다.
- **카테시안 곱의 교환법칙 착각**: 일반적으로 $A \neq B$이고 둘 다 공집합이 아니면 $(a, b) \neq (b, a)$이므로 $A \times B \neq B \times A$다.

<aside class="supplement">

**보충 설명.** 연습 포인트: 집합 대수법칙을 이용해 $(A - B) \cup (A \cap B) = A$ 같은 항등식을 한 단계씩 증명하고, 3개 집합의 포함-배제 원리를 벤 다이어그램과 함께 검산해 둔다.

</aside>

## 핵심 요약

- $|A|=n$이면 멱집합의 크기는 $|\mathcal{P}(A)|=2^n$이며, 카테시안 곱의 크기는 $|A \times B|=|A||B|$다.
- 대칭차집합은 $A \oplus B = (A - B) \cup (B - A)$이고, 드모르간 법칙과 분배법칙으로 집합식을 간소화한다.
- 집합의 분할은 공집합이 아닌 서로소 부분집합들이 모여 전체 집합을 이루는 구조다.

