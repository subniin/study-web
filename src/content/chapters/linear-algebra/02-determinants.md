---
title: 행렬식
subject: linear-algebra
order: 2
summary: 행렬식의 정의와 기본행연산에 따른 변화 성질, 여인수 전개와 수반행렬을 이용한 역행렬 공식, 그리고 크래머(Cramer) 공식을 정리한다.
coverage: supplement
sources:
  - { id: la-01, pages: "49-76" }
---

## 이 단원에서 배울 것

- 기본행연산이 행렬식(determinant)에 미치는 영향을 이용해 고차 정사각행렬의 행렬식을 효율적으로 계산할 수 있다.
- 여인수(cofactor) 전개로 행렬식을 구하고, 수반행렬(adjugate matrix)로 역행렬 $A^{-1} = \frac{1}{\det A}\operatorname{adj}(A)$를 이끌어 낼 수 있다.
- 크래머(Cramer) 공식으로 가역 연립일차방정식의 특정 미지수 하나를 직접 계산할 수 있다.

## 핵심 개념: 행렬식의 성질, 여인수 전개, 크래머 공식

<aside class="supplement">

**범위 안내.** 강의에서 어디까지 다뤘는지는 확인되지 않았다. 교재 2장 차례(`la-01`: 행렬식의 정의와 성질, 여인수 전개, Cramer 공식)에 맞춰 개념 해설과 예제를 새로 썼다.

</aside>

### 행렬식의 기본 성질과 행연산

정사각행렬 $A \in \mathbb{R}^{n \times n}$의 <dfn>행렬식 $\det(A)$</dfn>(또는 $|A|$)는 선형변환이 부피(넓이)를 몇 배로 키우거나 줄이고, 방향을 뒤집는지를 나타내는 스칼라다.

**왜 행렬식인가.** 행렬식은 "이 선형변환이 공간을 찌그러뜨려 납작하게 만드는가"를 한 숫자로 알려 준다.

$2 \times 2$에서 열벡터 $(3, 1)^T$와 $(1, 2)^T$가 만드는 평행사변형의 넓이는 $\left\lvert \det \begin{pmatrix} 3 & 1 \\ 1 & 2 \end{pmatrix} \right\rvert = \lvert 6 - 1 \rvert = 5$이고, $3 \times 3$에서는 세 열벡터가 만드는 평행육면체의 부피이다.

부호는 방향(오른손 좌표계가 뒤집혔는지)을 나타낸다. 열벡터들이 한 평면 안에 있어 납작해지면 부피가 $0$이고, 이때 변환은 정보를 잃으므로 되돌릴 수 없다. 이것이 $\det A = 0 \iff A$가 가역이 아니다라는 가역성 판정의 기하학적 의미이다.

<figure class="viz" data-viz="graph">
<p class="viz-title">그림. A = [[2, 1], [0, 2]]가 단위 정사각형을 늘리는 모습</p>
<div class="viz-stage viz-plot">
<svg viewBox="0 0 400 256" role="img" aria-labelledby="v1-t" aria-describedby="v1-d" focusable="false">
<title id="v1-t">넓이 1인 단위 정사각형이 넓이 4인 평행사변형으로 바뀐다</title>
<desc id="v1-d">단위 정사각형의 꼭짓점 (0,0), (1,0), (1,1), (0,1)은 A에 의해 (0,0), (2,0), (3,2), (1,2)로 옮겨져 평행사변형이 된다. 넓이는 1에서 4로, 행렬식 det A = 4배가 된다.</desc>
<line class="g-grid" x1="40" y1="216" x2="388" y2="216"/>
<line class="g-grid" x1="40" y1="132.7" x2="388" y2="132.7"/>
<line class="g-grid" x1="40" y1="49.3" x2="388" y2="49.3"/>
<polyline class="g-axis" points="40,16 40,216 388,216"/>
<polyline class="g-ref" points="40,216 148.8,216 148.8,132.7 40,132.7 40,216"/>
<polyline class="g-s1" points="40,216 257.5,216 366.3,49.3 148.8,49.3 40,216"/>
<text class="g-tick" x="34" y="220" text-anchor="end">0</text>
<text class="g-tick" x="34" y="136.7" text-anchor="end">1</text>
<text class="g-tick" x="34" y="53.3" text-anchor="end">2</text>
<text class="g-tick" x="40" y="236" text-anchor="middle">0</text>
<text class="g-tick" x="148.8" y="236" text-anchor="middle">1</text>
<text class="g-tick" x="257.5" y="236" text-anchor="middle">2</text>
<text class="g-tick" x="366.3" y="236" text-anchor="middle">3</text>
<text class="g-label" x="46" y="10">y</text>
<text class="g-label" x="388" y="254" text-anchor="end">x</text>
</svg>
<ul class="viz-legend">
<li><i class="ref"></i>단위 정사각형 (넓이 1)</li>
<li><i class=""></i>A 적용 후 (넓이 4)</li>
</ul>
</div>
<details>
<summary>그래프 값을 표로 보기</summary>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th>꼭짓점</th><th>(0,0)</th><th>(1,0)</th><th>(1,1)</th><th>(0,1)</th></tr></thead><tbody><tr><th>A 적용 후</th><td>(0,0)</td><td>(2,0)</td><td>(3,2)</td><td>(1,2)</td></tr></tbody></table></div>
</details>
<figcaption>|det A| = 2·2 − 1·0 = 4는 넓이가 변하는 배율이다. det = 0이면 평행사변형이 선으로 찌그러져 역행렬이 없다. 행 교환은 부호를 바꾼다.</figcaption>
</figure>

- <dfn>삼각행렬의 행렬식</dfn>: 상삼각, 하삼각, 대각행렬의 행렬식은 <dfn>주대각성분의 곱</dfn>이다.

행렬식의 모든 성질은 세 가지 규칙에서 나온다. (1) $\det I = 1$. (2) 한 행에 대해 선형이다(한 행을 $k$배 하면 $k$배, 한 행이 두 벡터의 합이면 각각의 행렬식의 합). (3) 두 행을 교환하면 부호가 바뀐다. 두 행이 같으면 교환해도 행렬이 같으므로 $\det = -\det$, 곧 $\det = 0$이다.

<div class="callout callout--key" data-label="공식">

한 행에 다른 행의 배수를 더해도 변하지 않는 것은 선형성과 "같은 두 행이면 $0$"의 결합이다. 곱셈 정리 $\det(AB) = \det A \det B$에서 $\det(A^{-1}) = 1/\det A$가 따른다. 예를 들어 $4 \times 4$ 행렬 $A$의 $\det A = 3$이면 다음과 같다.

$$
\begin{aligned}
\det(2A^T A^{-1}) &= 2^4 \det(A^T)\det(A^{-1}) \\
&= 16 \cdot 3 \cdot \tfrac{1}{3} = 16
\end{aligned}
$$

</div>

계산 방법의 효율도 비교하자. 정의대로 여인수 전개를 모두 펼치면 곱셈이 약 $n!$번 필요해 $n = 10$이면 $3{,}628{,}800$번이다. 반면 가우스 소거로 상삼각행렬을 만들어 대각선을 곱하면 $O(n^3)$으로 $n = 10$에서 수백 번이면 된다. 소거 중 행 교환 횟수만 세어 부호를 보정한다.

- <dfn>기본행연산의 효과</dfn>:
  1. 두 행을 교환하면 행렬식의 <dfn>부호가 바뀐다</dfn>($\times (-1)$).
  2. 한 행에 상수 $k$를 곱하면 행렬식도 <dfn>$k$배</dfn> 된다. 따라서 행렬 전체에 $k$를 곱하면 $\det(kA) = k^n \det(A)$다.
  3. 한 행의 상수배를 다른 행에 더해도 행렬식은 <dfn>변하지 않는다</dfn>.
- <dfn>곱셈과 전치</dfn>: $\det(AB) = \det(A)\det(B)$, $\det(A^T) = \det(A)$, $\det(A^{-1}) = 1/\det(A)$.
- <dfn>가역성 판별</dfn>: $A$가 가역일 필요충분조건은 $\det(A) \neq 0$이다.

### 여인수 전개와 수반행렬

<div class="callout callout--key" data-label="공식">

행렬 $A$에서 $i$행과 $j$열을 제거한 $(n-1) \times (n-1)$ 부분행렬의 행렬식을 <dfn>소행렬식($M_{ij}$)</dfn>이라 하고, 부호를 붙인 $C_{ij} = (-1)^{i+j} M_{ij}$를 <dfn>여인수(cofactor)</dfn>라 한다. 임의의 $i$행 또는 $j$열을 따라 전개해도 항상 같은 행렬식을 얻는다.

$$
\det(A) = \sum_{j=1}^{n} a_{ij} C_{ij} = \sum_{i=1}^{n} a_{ij} C_{ij}
$$

</div>

여인수 행렬 $[C_{ij}]$의 <dfn>전치행렬</dfn>을 <dfn>수반행렬(adjugate)</dfn> $\operatorname{adj}(A) = [C_{ij}]^T$이라 하며, $A \cdot \operatorname{adj}(A) = (\det A) I_n$이 성립한다. 따라서 $\det(A) \neq 0$일 때:

$A\operatorname{adj}(A) = (\det A)I$가 성립하는 이유를 보자. $A\operatorname{adj}(A)$의 $(i,j)$ 성분은 $A$의 $i$행과 $C_{j1}, C_{j2}, \dots$를 곱해 더한 값이다. $i = j$이면 $i$행에 대한 여인수 전개이므로 $\det A$이다.

$i \ne j$이면 $A$의 $j$행을 $i$행으로 바꾼 행렬(두 행이 같은 행렬)의 $j$행 전개이므로 $0$이다. 그래서 대각선은 $\det A$, 나머지는 $0$이다.

$2 \times 2$에서 $\operatorname{adj}\begin{pmatrix} a & b \\ c & d \end{pmatrix} = \begin{pmatrix} d & -b \\ -c & a \end{pmatrix}$이고 이것이 익숙한 역행렬 공식의 정체이다.

$3 \times 3$ 예로 $A = \begin{pmatrix} 1 & 2 & 0 \\ 0 & 1 & 3 \\ 2 & 0 & 1 \end{pmatrix}$를 보자. 첫 행으로 전개하면 $\det A = 1(1 - 0) - 2(0 - 6) + 0 = 1 + 12 = 13$이다.

여인수는 $C_{11} = 1$, $C_{12} = 6$, $C_{13} = -2$, $C_{21} = -2$, $C_{22} = 1$, $C_{23} = 4$, $C_{31} = 6$, $C_{32} = -3$, $C_{33} = 1$이므로 다음과 같다.

$$
\begin{aligned}
\operatorname{adj}(A) = \begin{pmatrix} 1 & -2 & 6 \\ 6 & 1 & -3 \\ -2 & 4 & 1 \end{pmatrix}, \qquad
A^{-1} = \frac{1}{13}\operatorname{adj}(A)
\end{aligned}
$$

<div class="callout callout--key" data-label="공식">

$A \cdot \operatorname{adj}(A)$의 첫 행은 $(1 + 12 + 0,\ -2 + 2 + 0,\ 6 - 6 + 0) = (13, 0, 0)$으로 검산된다.

$$
A^{-1} = \frac{1}{\det(A)} \operatorname{adj}(A)
$$

</div>

### <mark>크래머</mark>(Cramer) 공식

가역행렬 $A$에 대한 연립방정식 $A\mathbf{x} = \mathbf{b}$에서, $A$의 $j$번째 열을 상수 벡터 $\mathbf{b}$로 교체한 행렬을 $A_j$라 하면 $j$번째 미지수는 다음과 같다.

$$
x_j = \frac{\det(A_j)}{\det(A)} \qquad (j = 1, 2, \dots, n)
$$

크래머 공식은 $n$이 크면 계산량이 $O(n \cdot n!)$에 달해 수치 계산용으로는 비효율적이지만, 미지수 하나만 필요하거나 계수에 기호(매개변수)가 들어 있는 이론 유도에 매우 유용하다.

크래머 공식의 의미는 기하로도 해석된다. $A\mathbf{x} = \mathbf{b}$는 $\mathbf{b} = x_1\mathbf{a}_1 + \dots + x_n\mathbf{a}_n$이다.

$x_j$를 구할 때 $j$번째 열 자리에 $\mathbf{b}$를 넣은 평행육면체의 부피는 $x_j$배로 늘어난 $\mathbf{a}_j$를 가진 부피와 같고, 이를 원래 부피 $\det A$로 나눈 것이 $x_j$이다.

작은 예로 $2x + y = 5$, $x - y = 1$을 풀면 $\det A = -2 - 1 = -3$이고 $x = \dfrac{\det\begin{pmatrix} 5 & 1 \\ 1 & -1 \end{pmatrix}}{-3} = \dfrac{-6}{-3} = 2$, $y = \dfrac{\det\begin{pmatrix} 2 & 5 \\ 1 & 1 \end{pmatrix}}{-3} = \dfrac{-3}{-3} = 1$이다.

| 방법 | 계산량 | 장점 | 적합한 상황 |
|------|--------|------|--------------|
| 가우스 소거 | $O(n^3)$ | 가장 빠름 | 수치 계산 전반 |
| 크래머 공식 | 행렬식 $n + 1$개 | 미지수 하나만 구할 수 있음, 기호 해석 | 작은 $n$, 매개변수 포함 |
| 수반행렬 역행렬 | $n^2$개의 여인수 | 공식이 닫힌 형태 | $2 \times 2$, $3 \times 3$ 이론 유도 |

<p class="source">근거: la-01, 차례 2.1~2.3절(행렬식의 정의와 성질, 여인수 전개, Cramer 공식)</p>

## 풀이 예제

### 예제 1: 행연산과 여인수 전개 결합으로 $4 \times 4$ 행렬식 계산

<div class="callout callout--ex" data-label="풀이">

$$
A = \begin{pmatrix}
2 & 0 & 1 & 3 \\
0 & 4 & -1 & 2 \\
1 & 0 & 2 & 1 \\
0 & 0 & 3 & 5
\end{pmatrix}
$$

2열에 0이 3개 있으므로 2열을 따라 <mark>여인수 전개</mark>로 바로 푼다($a_{22} = 4$, 부호 $(-1)^{2+2} = +1$).

$$
\det(A) = 4 \cdot \det\begin{pmatrix}
2 & 1 & 3 \\
1 & 2 & 1 \\
0 & 3 & 5
\end{pmatrix}
$$

1행과 2행을 교환(부호 $-$)한 뒤 소거:

1. 행 교환 후: $-4 \det\begin{pmatrix} 1 & 2 & 1 \\ 2 & 1 & 3 \\ 0 & 3 & 5 \end{pmatrix}$
2. $R_2 \leftarrow R_2 - 2R_1$: $-4 \det\begin{pmatrix} 1 & 2 & 1 \\ 0 & -3 & 1 \\ 0 & 3 & 5 \end{pmatrix}$
3. $R_3 \leftarrow R_3 + R_2$: $-4 \det\begin{pmatrix} 1 & 2 & 1 \\ 0 & -3 & 1 \\ 0 & 0 & 6 \end{pmatrix} = -4 \cdot (1)(-3)(6) = +72$.

검산(1열 전개): $4 \cdot [2(10-3) - 1(5-9)] = 4 \cdot (14 + 4) = 72$로 일치한다.

</div>

### 예제 2: 크래머 공식으로 $x_2$만 구하기

<div class="callout callout--ex" data-label="풀이">

$$
\begin{aligned}
2x_1 + x_2 - x_3 &= 1 \\
x_1 + 3x_2 + 2x_3 &= 12 \\
3x_1 - x_2 + x_3 &= 4
\end{aligned}
$$

1. $\det(A) = \det\begin{pmatrix} 2 & 1 & -1 \\ 1 & 3 & 2 \\ 3 & -1 & 1 \end{pmatrix} = 2(3+2) - 1(1-6) + (-1)(-1-9) = 10 + 5 + 10 = 25$.
2. 2열을 $\mathbf{b} = (1, 12, 4)^T$로 바꾼 $A_2$:
   $$
   \begin{aligned}
   \det(A_2) &= \det\begin{pmatrix} 2 & 1 & -1 \\ 1 & 12 & 2 \\ 3 & 4 & 1 \end{pmatrix} \\
   &= 2(12-8) - 1(1-6) - 1(4-36) = 8 + 5 + 32 = 45
   \end{aligned}
   $$
3. 따라서 $x_2 = 45 / 25 = 9/5 = 1.8$이다.
4. 나머지 미지수도 같은 방식으로 구해 검산할 수 있다:
   - $\det(A_1) = 1(3+2) - 1(12-8) - 1(-12-12) = 25 \Rightarrow x_1 = 25/25 = 1$.
   - $\det(A_3) = 2(12+12) - 1(4-36) + 1(-1-9) = 70 \Rightarrow x_3 = 70/25 = 14/5 = 2.8$.
   - 원래 식 대입 검산: $2(1) + 1.8 - 2.8 = 1$, $1 + 3(1.8) + 2(2.8) = 12$, $3(1) - 1.8 + 2.8 = 4$로 모두 정확하다.

</div>

### 예제 3: 행렬식의 성질로 계산하기

<div class="callout callout--ex" data-label="풀이">

$A = \begin{pmatrix} 1 & 2 & 3 \\ 2 & 5 & 7 \\ 1 & 1 & 2 \end{pmatrix}$의 행렬식을 행연산으로 구하자.

1. $R_2 \leftarrow R_2 - 2R_1$, $R_3 \leftarrow R_3 - R_1$은 행렬식을 바꾸지 않는다: $\begin{pmatrix} 1 & 2 & 3 \\ 0 & 1 & 1 \\ 0 & -1 & -1 \end{pmatrix}$.
2. $R_3 \leftarrow R_3 + R_2$: $\begin{pmatrix} 1 & 2 & 3 \\ 0 & 1 & 1 \\ 0 & 0 & 0 \end{pmatrix}$. 영행이 생겼으므로 $\det A = 0$이다.
3. 세 행이 <mark>일차종속</mark>이라는 뜻이다. 실제로 $R_3 = 3R_1 - R_2$이고 $3(1,2,3) - (2,5,7) = (1,1,2)$이다. 따라서 $A$는 가역이 아니고 $A\mathbf{x} = \mathbf{b}$는 해가 없거나 무수히 많다.

</div>

### 예제 4: 매개변수가 있는 행렬의 가역 조건

<div class="callout callout--ex" data-label="풀이">

$B = \begin{pmatrix} 1 & a & 0 \\ 0 & 1 & a \\ a & 0 & 1 \end{pmatrix}$이 가역이 아니게 하는 $a$를 구하자.

1. 첫 열로 전개한다. $\det B = 1 \cdot \det\begin{pmatrix} 1 & a \\ 0 & 1 \end{pmatrix} + a \cdot \det\begin{pmatrix} a & 0 \\ 1 & a \end{pmatrix}$. 부호는 $(1,1)$이 $+$, $(3,1)$이 $+$이다.
2. 첫 항은 $1 \cdot (1 - 0) = 1$, 둘째 항은 $a \cdot (a^2 - 0) = a^3$. 따라서 $\det B = 1 + a^3$.
3. $1 + a^3 = 0$이면 $a = -1$(실수)이다. 이때만 $B$가 가역이 아니다. 검산: $a = -1$이면 세 행의 합이 $(1 - 1 + 0,\ 0 + 1 - 1,\ -1 + 0 + 1) = (0, 0, 0)$이어서 일차종속이다.

</div>

<aside class="supplement">

보충 설명. 위 예제처럼 크래머 공식으로 구한 해는 원래 연립방정식에 대입해 즉시 검산할 수 있다. 실제로 손계산에서는 0이 가장 많은 행이나 열을 선택해 여인수 전개하는 것이 계산 실수를 줄이는 핵심이다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **$\det(kA) = k \det(A)$로 착각**: 행렬 전체에 스칼라 $k$를 곱하면 $n$개의 모든 행에 각각 $k$가 곱해지므로 반드시 **$\det(kA) = k^n \det(A)$**다.
- **$\det(A + B) = \det(A) + \det(B)$ 착각**: 행렬식은 행렬 덧셈에 대해 선형이 아니다. 예로 $A=I_2, B=I_2$이면 $\det(A+B) = \det(2I_2) = 4$이지만 $\det(A)+\det(B) = 2$다.
- **수반행렬에서 전치 누락**: $\operatorname{adj}(A)$는 여인수 행렬 $[C_{ij}]$ 자체가 아니라 그 **전치행렬 $[C_{ij}]^T$**이다.
- **4차 이상에 <mark>사루스</mark>(Sarrus) 규칙 적용**: 대각선 3개씩 곱하는 사루스 규칙은 오직 $3 \times 3$ 행렬에서만 성립한다. $4 \times 4$ 이상에 적용하면 완전히 틀린 답이 나온다.
- **여인수 부호 패턴 누락**: $(-1)^{i+j}$는 체스판 모양 $\begin{pmatrix} + & - & + \\ - & + & - \\ + & - & + \end{pmatrix}$이다. 전개하는 행(열)의 위치에 맞춰 부호를 붙여야 한다.
- **<mark>행렬식</mark>이 $0$이면 해가 없다고 단정**: $\det A = 0$이면 가역이 아니라는 뜻이지, 해가 없다는 뜻이 아니다. 우변에 따라 해가 없거나 무수히 많다. 크래머 공식은 $\det A \ne 0$일 때만 쓸 수 있다.

</div>

<aside class="supplement">

**보충 설명.** 연습 포인트: (1) $\det(A)=3$인 $4\times4$ 행렬에서 $\det(2 A^T A^{-1})$ 같은 성질 문제, (2) 0이 많은 행/열을 이용한 여인수 전개, (3) 수반행렬을 이용한 $3\times3$ 역행렬과 크래머 공식 계산을 연습한다.

</aside>

## 핵심 요약

- 기본행연산 중 행 교환은 부호 반전, 한 행의 $k$배는 $\times k$, 행 배수 더하기는 불변이며 $\det(kA) = k^n \det(A)$다.
- 아무 행이나 열을 따라 <mark>여인수 전개</mark>하면 행렬식이 나오고, $\det(A) \neq 0$일 때 $A^{-1} = \frac{1}{\det A}\operatorname{adj}(A)$다.
- <mark>크래머 공식</mark> $x_j = \det(A_j)/\det(A)$는 가역인 계수행렬에서 원하는 미지수 하나만 바로 구하게 해 준다.
