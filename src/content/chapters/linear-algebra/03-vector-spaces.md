---
title: 벡터공간
subject: linear-algebra
order: 3
summary: 벡터공간과 부분공간, 일차독립과 기저/차원, 4대 기본 부분공간과 계수-퇴화차수 정리, 기저변환, 그람-슈미트 정규직교화와 최소제곱법을 정리한다.
coverage: supplement
sources:
  - { id: la-01, pages: "77-174" }
---

## 이 단원에서 배울 것

- 부분공간 판별 조건(영벡터 포함, 덧셈과 스칼라곱 닫힘)과 일차독립, 생성(span), 기저(basis), 차원(dimension)을 엄밀히 판정할 수 있다.
- 행렬 $A$의 행공간, 열공간, 영공간($A\mathbf{x}=\mathbf{0}$ 해공간)의 기저와 차원을 구하고 기저변환 행렬을 계산할 수 있다.
- 그람-슈미트(Gram-Schmidt) 과정으로 정규직교기저를 만들고, 정규방정식 $A^T A \hat{\mathbf{x}} = A^T \mathbf{b}$로 최소제곱해(어림직선)를 구할 수 있다.

## 핵심 개념: 기저와 차원, 기본 부분공간, 정규직교화와 최소제곱

<aside class="supplement">

**범위 안내.** 강의에서 어디까지 다뤘는지는 확인되지 않았다. 교재 3장 차례(`la-01`, 3.1~3.13절: 공간벡터, 내적/외적, 벡터공간, 부분공간, 일차독립, 기저/차원, 해공간, 행/열공간, 기저변환, 내적공간, 정규직교화, 최소제곱법)에 맞춰 썼다.

</aside>

### 벡터공간, 부분공간, 기저와 차원

<dfn>벡터공간 $V$</dfn>는 벡터 덧셈과 스칼라곱의 10가지 공리를 만족하는 집합이다.

공집합이 아닌 부분집합 $W \subseteq V$가 <dfn>부분공간(subspace)</dfn>이 되려면 $\mathbf{0} \in W$이고 임의의 $\mathbf{u}, \mathbf{v} \in W$와 스칼라 $c$에 대해 $\mathbf{u}+\mathbf{v} \in W$, $c\mathbf{u} \in W$(선형결합에 닫힘)를 만족해야 한다.

**왜 벡터공간이라는 추상화가 필요한가.** 화살표 벡터에서 성립하는 "더하고 상수배해도 같은 집합 안에 남는다"는 구조는 다항식, 함수, 행렬, 신호에서도 똑같이 성립한다. 이 구조만 추려 공리로 정하면 한 번의 증명이 모든 대상에 통한다.

예컨대 차수 $2$ 이하의 다항식 집합은 $\{1, x, x^2\}$을 기저로 하는 $3$차원 벡터공간이고, 다항식 $a + bx + cx^2$은 좌표 $(a, b, c)$와 대응한다. 연립방정식의 해 집합, 주파수 성분, 이미지의 주성분도 모두 벡터공간의 부분공간으로 이해된다.

| 집합 (실수 $\mathbb{R}^n$ 위) | 부분공간? | 이유 |
|--------------------------------|-----------|------|
| $\{(x, y) : x + y = 0\}$ | 예 | $\mathbf{0}$ 포함, 합과 상수배에 닫힘 |
| $\{(x, y) : x + y = 1\}$ | 아니오 | $\mathbf{0}$을 포함하지 않음 |
| $\{(x, y) : x \ge 0\}$ | 아니오 | $-1$배하면 영역을 벗어남 |
| $\{(x, y) : xy = 0\}$ | 아니오 | $(1, 0) + (0, 1) = (1, 1)$이 속하지 않음 |
| $A\mathbf{x} = \mathbf{0}$의 해 집합 | 예 | 동차 선형 조건은 항상 닫힘 |
| 대각합이 $0$인 $2 \times 2$ 행렬 | 예 | 선형 조건 $a + d = 0$ |

- <dfn>일차독립(Linear Independence)</dfn>: $c_1\mathbf{v}_1 + \dots + c_k\mathbf{v}_k = \mathbf{0}$의 유일한 해가 $c_1 = \dots = c_k = 0$일 때 일차독립이다.

일차독립과 생성, 기저, 차원을 계산으로 확인하는 방법은 모두 같은 틀이다. 벡터들을 열로 놓은 행렬 $A$를 만들고 RREF를 구한다. 피벗이 모든 열에 있으면 일차독립(자유변수가 없어 $A\mathbf{c} = \mathbf{0}$이 자명해뿐)이고, 피벗이 모든 행에 있으면 공간 전체를 생성한다. 둘이 동시에 성립할 때가 기저이다.

$\mathbb{R}^n$에서 $n$개의 벡터는 일차독립, 생성, 기저 셋 중 하나만 확인하면 나머지가 자동으로 성립한다. 반대로 $n$보다 많은 벡터는 항상 일차종속이고 $n$보다 적은 벡터는 $\mathbb{R}^n$을 생성할 수 없다. 기저가 중요한 이유는 모든 벡터가 기저의 선형결합으로 <dfn>유일하게</dfn> 표현되기 때문이다.

- <dfn>기저(Basis)와 차원(Dimension)</dfn>: 일차독립이면서 공간 $V$ 전체를 생성(span)하는 집합이 기저이며, 기저의 원소 개수가 <dfn>차원 $\dim(V)$</dfn>이다.
- <dfn>행공간, 열공간, 영공간</dfn>: $m \times n$ 행렬 $A$의 계수(피벗 수)를 $r = \operatorname{rank}(A)$라 하면:

네 가지 기본 부분공간의 차원과 위치를 표로 정리하면 전체 구조가 보인다. $A$가 $m \times n$이고 계수가 $r$일 때 다음과 같다.

| 부분공간 | 속한 공간 | 차원 | 정의 |
|----------|-----------|------|------|
| 열공간 $\operatorname{Col}(A)$ | $\mathbb{R}^m$ | $r$ | 열들의 선형결합 전체 |
| 영공간 $\operatorname{Null}(A)$ | $\mathbb{R}^n$ | $n - r$ | $A\mathbf{x} = \mathbf{0}$의 해 |
| 행공간 $\operatorname{Row}(A)$ | $\mathbb{R}^n$ | $r$ | 행들의 선형결합 전체 |
| 좌영공간 $\operatorname{Null}(A^T)$ | $\mathbb{R}^m$ | $m - r$ | $A^T\mathbf{y} = \mathbf{0}$의 해 |

행공간은 영공간과 서로 직교하고($\mathbb{R}^n = \operatorname{Row}(A) \oplus \operatorname{Null}(A)$), 열공간은 좌영공간과 서로 직교한다. $A\mathbf{x} = \mathbf{b}$가 해를 가질 필요충분조건은 $\mathbf{b} \in \operatorname{Col}(A)$이다.
  $$

  \dim(\operatorname{Row}(A)) = \dim(\operatorname{Col}(A)) = r, \qquad \dim(\operatorname{Null}(A)) = n - r
  $$

  이것이 <mark>계수-퇴화차수 정리</mark> $\operatorname{rank}(A) + \operatorname{nullity}(A) = n$이다.

### 좌표벡터와 기저변환

순서기저 $\mathcal{B} = \{\mathbf{b}_1, \dots, \mathbf{b}_n\}$에 대해 $\mathbf{v} = c_1\mathbf{b}_1 + \dots + c_n\mathbf{b}_n$이면 $[\mathbf{v}]_{\mathcal{B}} = (c_1, \dots, c_n)^T$가 좌표벡터다.

기저 $\mathcal{B}$에서 기저 $\mathcal{C}$로의 <dfn>전이행렬(기저변환 행렬)</dfn> $P_{\mathcal{C} \leftarrow \mathcal{B}} = \begin{bmatrix} [\mathbf{b}_1]_{\mathcal{C}} & \cdots & [\mathbf{b}_n]_{\mathcal{C}} \end{bmatrix}$은 $[\mathbf{v}]_{\mathcal{C}} = P_{\mathcal{C} \leftarrow \mathcal{B}} [\mathbf{v}]_{\mathcal{B}}$를 만족한다.

기저변환의 의미를 작은 예로 확인하자.

$\mathbb{R}^2$의 기저 $\mathcal{B} = \{(1, 1)^T, (1, -1)^T\}$에서 $\mathbf{v} = (3, 1)^T$의 좌표를 구하려면 $c_1(1, 1) + c_2(1, -1) = (3, 1)$을 풀어 $c_1 + c_2 = 3$, $c_1 - c_2 = 1$에서 $c_1 = 2$, $c_2 = 1$이다.

따라서 $[\mathbf{v}]_{\mathcal{B}} = (2, 1)^T$이다.

표준기저에서 $\mathcal{B}$로 가는 변환행렬은 $P_{\mathcal{E} \leftarrow \mathcal{B}} = \begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}$의 역행렬 $\dfrac{1}{2}\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}$이다.

$\dfrac{1}{2}\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}\begin{pmatrix} 3 \\ 1 \end{pmatrix} = \begin{pmatrix} 2 \\ 1 \end{pmatrix}$로 일치한다.

같은 벡터라도 어떤 기저를 쓰느냐에 따라 좌표가 달라진다는 점은 이후 고유벡터 기저로 행렬을 대각화하는 아이디어의 바탕이다.

<figure class="viz" data-viz="graph">
<p class="viz-title">그림. 기저 b1 = (1, 0), b2 = (1, 1)로 (3, 2) 나타내기</p>
<div class="viz-stage viz-plot">
<svg viewBox="0 0 400 256" role="img" aria-labelledby="v1-t" aria-describedby="v1-d" focusable="false">
<title id="v1-t">점 (3, 2)는 b1 한 번과 b2 두 번을 더한 것</title>
<desc id="v1-d">평면의 벡터 (3,2)는 b1=(1,0)을 1번, b2=(1,1)을 2번 더해 만든다. 두 기저 벡터는 일차독립이라 평면의 모든 점을 이런 식으로 유일하게 나타낸다.</desc>
<line class="g-grid" x1="40" y1="216" x2="388" y2="216"/>
<line class="g-grid" x1="40" y1="136" x2="388" y2="136"/>
<line class="g-grid" x1="40" y1="56" x2="388" y2="56"/>
<polyline class="g-axis" points="40,16 40,216 388,216"/>
<polyline class="g-s1" points="40,216 139.4,216"/>
<polyline class="g-s2" points="40,216 139.4,136"/>
<polyline class="g-ref" points="40,216 139.4,216 238.9,136 338.3,56"/>
<g class="g-mark"><circle cx="338.3" cy="56" r="9"/><text x="338.3" y="56">1</text></g>
<text class="g-tick" x="34" y="220" text-anchor="end">0</text>
<text class="g-tick" x="34" y="140" text-anchor="end">1</text>
<text class="g-tick" x="34" y="60" text-anchor="end">2</text>
<text class="g-tick" x="40" y="236" text-anchor="middle">0</text>
<text class="g-tick" x="139.4" y="236" text-anchor="middle">1</text>
<text class="g-tick" x="238.9" y="236" text-anchor="middle">2</text>
<text class="g-tick" x="338.3" y="236" text-anchor="middle">3</text>
<text class="g-label" x="46" y="10">y</text>
<text class="g-label" x="388" y="254" text-anchor="end">x</text>
</svg>
<ul class="viz-legend">
<li><i class=""></i>b1 = (1, 0)</li>
<li><i class="s2"></i>b2 = (1, 1)</li>
<li><i class="ref"></i>b1 + 2·b2</li>
</ul>
<ol class="viz-notes">
<li><b>1</b><span>(3, 2) = 1·b1 + 2·b2. 계수 (1, 2)가 이 기저에서의 좌표다.</span></li>
</ol>
</div>
<details>
<summary>그래프 값을 표로 보기</summary>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th>단계</th><th>위치</th></tr></thead><tbody><tr><th>b1 한 번</th><td>(1, 0)</td></tr><tr><th>b2 한 번 더</th><td>(2, 1)</td></tr><tr><th>b2 또 한 번</th><td>(3, 2)</td></tr></tbody></table></div>
</details>
<figcaption>기저는 일차독립이면서 공간을 생성하는 벡터들이고, 그 개수가 차원이다. 같은 벡터도 기저를 바꾸면 좌표가 달라진다.</figcaption>
</figure>

### 내적공간, 그람-슈미트 정규직교화, 최소제곱법

<div class="callout callout--key" data-label="공식">

일차독립인 기저 $\{\mathbf{v}_1, \dots, \mathbf{v}_k\}$로부터 직교기저 $\{\mathbf{w}_1, \dots, \mathbf{w}_k\}$와 정규직교기저 $\{\mathbf{u}_1, \dots, \mathbf{u}_k\}$를 차례로 구성하는 절차가 <dfn>그람-슈미트(Gram-Schmidt) 과정</dfn>이다.

$$
\begin{aligned}
\mathbf{w}_1 &= \mathbf{v}_1, \qquad \mathbf{u}_1 = \frac{\mathbf{w}_1}{\|\mathbf{w}_1\|} \\
\mathbf{w}_j &= \mathbf{v}_j - \sum_{i=1}^{j-1} \frac{\langle \mathbf{v}_j, \mathbf{w}_i \rangle}{\langle \mathbf{w}_i, \mathbf{w}_i \rangle} \mathbf{w}_i \\
\mathbf{u}_j &= \frac{\mathbf{w}_j}{\|\mathbf{w}_j\|}
\end{aligned}
$$

</div>

해가 없는 과결정 연립방정식 $A\mathbf{x} = \mathbf{b}$에서 오차 노름 $\|A\mathbf{x} - \mathbf{b}\|_2$를 최소화하는 <dfn>최소제곱해 $\hat{\mathbf{x}}$</dfn>는 $\mathbf{b}$를 열공간 $\operatorname{Col}(A)$에 정사영하는 조건 $A^T(A\hat{\mathbf{x}} - \mathbf{b}) = \mathbf{0}$, 즉 <dfn>정규방정식(Normal Equation)</dfn>을 풀어 구한다.

정규방정식이 유도되는 이유는 기하로 읽으면 쉽다. $\mathbf{b}$에서 열공간 $\operatorname{Col}(A)$ 위의 가장 가까운 점 $A\hat{\mathbf{x}}$는 오차 $\mathbf{r} = \mathbf{b} - A\hat{\mathbf{x}}$가 열공간과 수직일 때이다.

수직이라는 것은 $A$의 모든 열과 내적이 $0$이라는 뜻이므로 $A^T\mathbf{r} = \mathbf{0}$이고, 이를 풀어 쓰면 $A^T A\hat{\mathbf{x}} = A^T\mathbf{b}$이다. $A$의 열이 일차독립이면 $A^T A$는 가역이어서 해가 유일하다.

직선 하나로의 정사영은 $\operatorname{proj}_{\mathbf{a}}\mathbf{b} = \dfrac{\mathbf{a} \cdot \mathbf{b}}{\mathbf{a} \cdot \mathbf{a}}\mathbf{a}$이다.

예를 들어 $\mathbf{b} = (2, 3)$을 $\mathbf{a} = (1, 1)$ 방향으로 정사영하면 $\dfrac{5}{2}(1, 1) = (2.5, 2.5)$이고 오차 $(-0.5, 0.5)$는 $\mathbf{a}$와 내적이 $0$이다.

<div class="callout callout--key" data-label="공식">

그람-슈미트로 얻은 정규직교기저를 열로 하는 행렬을 $Q$라 하면 $A = QR$ (여기서 $R$은 상삼각)이고 이것이 QR 분해이다. 이때 $Q^T Q = I$여서 정규방정식이 $R\hat{\mathbf{x}} = Q^T\mathbf{b}$로 단순해져 수치적으로 안정적이다.

$$
A^T A \hat{\mathbf{x}} = A^T \mathbf{b}
$$

</div>

<p class="source">근거: la-01, 차례 3.1~3.13절(벡터공간, 부분공간, 일차독립, 기저/차원, 해공간, 행/열공간, 기저변환, 정규직교화, 최소제곱법)</p>

## 풀이 예제

### 예제 1: 그람-슈미트 정규직교화

<div class="callout callout--ex" data-label="풀이">

$\mathbb{R}^3$의 두 벡터 $\mathbf{v}_1 = (1, 1, 0)^T$, $\mathbf{v}_2 = (2, 0, 1)^T$로 생성되는 부분공간의 <mark>정규직교기저</mark>를 구하자.

1. $\mathbf{w}_1 = \mathbf{v}_1 = (1, 1, 0)^T$, 노름 $\|\mathbf{w}_1\| = \sqrt{2} \Rightarrow \mathbf{u}_1 = \left(\frac{1}{\sqrt{2}}, \frac{1}{\sqrt{2}}, 0\right)^T$.
2. 내적 계산: $\langle \mathbf{v}_2, \mathbf{w}_1 \rangle = 2\cdot1 + 0\cdot1 + 1\cdot0 = 2$, $\langle \mathbf{w}_1, \mathbf{w}_1 \rangle = 2$.
3. 정사영 성분 제거:
   $$
   \mathbf{w}_2 = \mathbf{v}_2 - \frac{2}{2}\mathbf{w}_1 = \begin{pmatrix} 2 \\ 0 \\ 1 \end{pmatrix} - \begin{pmatrix} 1 \\ 1 \\ 0 \end{pmatrix} = \begin{pmatrix} 1 \\ -1 \\ 1 \end{pmatrix}
   $$
4. 정규화: $\|\mathbf{w}_2\| = \sqrt{1+1+1} = \sqrt{3} \Rightarrow \mathbf{u}_2 = \left(\frac{1}{\sqrt{3}}, -\frac{1}{\sqrt{3}}, \frac{1}{\sqrt{3}}\right)^T$.
5. 검산: $\langle \mathbf{u}_1, \mathbf{u}_2 \rangle = \frac{1-1+0}{\sqrt{6}} = 0$, $\|\mathbf{u}_1\| = \|\mathbf{u}_2\| = 1$로 정확하다.

</div>

### 예제 3: 세 기본 부분공간의 기저 구하기

<div class="callout callout--ex" data-label="풀이">

$A = \begin{pmatrix} 1 & 2 & 0 & 1 \\ 2 & 4 & 1 & 4 \\ 3 & 6 & 1 & 5 \end{pmatrix}$의 열공간, 행공간, 영공간의 기저와 차원을 구하자.

1. $R_2 \leftarrow R_2 - 2R_1$, $R_3 \leftarrow R_3 - 3R_1$: $\begin{pmatrix} 1 & 2 & 0 & 1 \\ 0 & 0 & 1 & 2 \\ 0 & 0 & 1 & 2 \end{pmatrix}$. $R_3 \leftarrow R_3 - R_2$로 영행이 생겨 RREF는 $\begin{pmatrix} 1 & 2 & 0 & 1 \\ 0 & 0 & 1 & 2 \\ 0 & 0 & 0 & 0 \end{pmatrix}$.
2. 피벗 열은 $1$열과 $3$열이므로 계수 $r = 2$.
3. 열공간 기저: 원래 $A$의 $1$열과 $3$열인 $(1, 2, 3)^T$, $(0, 1, 1)^T$. 차원 $2$.
4. 행공간 기저: RREF의 비영행 $(1, 2, 0, 1)$, $(0, 0, 1, 2)$. 차원 $2$.
5. 영공간: <mark>자유변수</mark> $x_2 = s$, $x_4 = t$로 두면 $x_1 = -2s - t$, $x_3 = -2t$이므로 $\mathbf{x} = s(-2, 1, 0, 0)^T + t(-1, 0, -2, 1)^T$. 차원 $2 = 4 - 2$로 계수-퇴화차수 정리가 맞다.
6. 검산: $A(-1, 0, -2, 1)^T$의 각 행은 $-1 + 0 + 0 + 1 = 0$, $-2 + 0 - 2 + 4 = 0$, $-3 + 0 - 2 + 5 = 0$이다.

</div>

### 예제 4: 세 벡터의 그람-슈미트

<div class="callout callout--ex" data-label="풀이">

$\mathbf{v}_1 = (1, 0, 1)^T$, $\mathbf{v}_2 = (1, 1, 0)^T$, $\mathbf{v}_3 = (0, 1, 1)^T$를 직교화하자.

1. $\mathbf{w}_1 = (1, 0, 1)^T$, $\langle \mathbf{w}_1, \mathbf{w}_1 \rangle = 2$.
2. $\langle \mathbf{v}_2, \mathbf{w}_1 \rangle = 1$이므로 $\mathbf{w}_2 = (1, 1, 0) - \tfrac{1}{2}(1, 0, 1) = (\tfrac{1}{2}, 1, -\tfrac{1}{2})$. $\langle \mathbf{w}_2, \mathbf{w}_2 \rangle = \tfrac{1}{4} + 1 + \tfrac{1}{4} = \tfrac{3}{2}$.
3. $\langle \mathbf{v}_3, \mathbf{w}_1 \rangle = 1$, $\langle \mathbf{v}_3, \mathbf{w}_2 \rangle = 0 + 1 - \tfrac{1}{2} = \tfrac{1}{2}$이므로
   $$
   \begin{aligned}
   \mathbf{w}_3 &= (0, 1, 1) - \tfrac{1}{2}(1, 0, 1) - \tfrac{1/2}{3/2}\left(\tfrac{1}{2}, 1, -\tfrac{1}{2}\right) \\
   &= \left(-\tfrac{2}{3}, \tfrac{2}{3}, \tfrac{2}{3}\right)
   \end{aligned}
   $$
4. 검산: $\langle \mathbf{w}_3, \mathbf{w}_1 \rangle = -\tfrac{2}{3} + \tfrac{2}{3} = 0$, $\langle \mathbf{w}_3, \mathbf{w}_2 \rangle = -\tfrac{1}{3} + \tfrac{2}{3} - \tfrac{1}{3} = 0$. 세 벡터가 서로 직교한다.

</div>

### 예제 5: 네 점에 대한 최소제곱 직선

<div class="callout callout--ex" data-label="풀이">

네 점 $(1, 2)$, $(2, 3)$, $(3, 5)$, $(4, 6)$에 직선 $y = c_0 + c_1 x$를 맞추자.

1. $A = \begin{pmatrix} 1 & 1 \\ 1 & 2 \\ 1 & 3 \\ 1 & 4 \end{pmatrix}$, $\mathbf{b} = (2, 3, 5, 6)^T$. $A^T A = \begin{pmatrix} 4 & 10 \\ 10 & 30 \end{pmatrix}$, $A^T\mathbf{b} = (16,\ 2 + 6 + 15 + 24)^T = (16, 47)^T$.
2. $\det(A^T A) = 120 - 100 = 20$. $\hat{\mathbf{c}} = \tfrac{1}{20}\begin{pmatrix} 30 & -10 \\ -10 & 4 \end{pmatrix}\begin{pmatrix} 16 \\ 47 \end{pmatrix} = \tfrac{1}{20}\begin{pmatrix} 480 - 470 \\ -160 + 188 \end{pmatrix} = \begin{pmatrix} 0.5 \\ 1.4 \end{pmatrix}$.
3. 직선 $y = 0.5 + 1.4x$. 적합값은 $1.9, 3.3, 4.7, 6.1$이고 잔차는 $0.1, -0.3, 0.3, -0.1$이다.
4. 직교 검산: 잔차의 합 $0.1 - 0.3 + 0.3 - 0.1 = 0$, $\sum x_i r_i = 0.1 - 0.6 + 0.9 - 0.4 = 0$으로 두 열과 모두 수직이다.

</div>

### 예제 2: 최소제곱법으로 어림직선 구하기

<div class="callout callout--ex" data-label="풀이">

세 점 $(0, 1)$, $(1, 3)$, $(2, 4)$에 가장 잘 맞는 직선 $y = c_0 + c_1 x$를 구하자.

1. 설계 행렬과 관측 벡터:
   $$
   A = \begin{pmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 2 \end{pmatrix}, \qquad \mathbf{b} = \begin{pmatrix} 1 \\ 3 \\ 4 \end{pmatrix}
   $$
2. 정규방정식 $A^T A \hat{\mathbf{c}} = A^T \mathbf{b}$:
   $$
   A^T A = \begin{pmatrix} 3 & 3 \\ 3 & 5 \end{pmatrix}, \qquad A^T \mathbf{b} = \begin{pmatrix} 8 \\ 11 \end{pmatrix}
   $$
3. 행렬식 $\det(A^T A) = 15 - 9 = 6$이므로:
   $$
   \begin{aligned}
   \hat{\mathbf{c}} &= \frac{1}{6}\begin{pmatrix} 5 & -3 \\ -3 & 3 \end{pmatrix}\begin{pmatrix} 8 \\ 11 \end{pmatrix} \\
   &= \frac{1}{6}\begin{pmatrix} 7 \\ 9 \end{pmatrix} = \begin{pmatrix} 7/6 \\ 3/2 \end{pmatrix}
   \end{aligned}
   $$
4. 따라서 어림직선은 $y = \frac{7}{6} + \frac{3}{2}x$다. (잔차 벡터 $\mathbf{r} = \mathbf{b} - A\hat{\mathbf{c}} = (-1/6, 2/6, -1/6)^T$는 $A$의 두 열과 모두 내적이 $0$임을 확인할 수 있다.)

</div>

<aside class="supplement">

보충 설명. 최소제곱해의 핵심 검산법은 잔차 $\mathbf{r} = \mathbf{b} - A\hat{\mathbf{x}}$가 $A$의 모든 열과 직교하는지($A^T \mathbf{r} = \mathbf{0}$) 확인하는 것이다. 위 예제에서 $(1,1,1)\cdot(-1,2,-1)/6 = 0$이고 $(0,1,2)\cdot(-1,2,-1)/6 = 0$으로 정확히 직교한다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>열공간</mark>의 기저를 RREF 열에서 고르는 실수**: 기본행연산은 행공간은 보존하지만 **열공간은 바꾼다**. 따라서 열공간의 기저는 RREF의 피벗 열 위치에 해당하는 **원래 행렬 $A$의 열들**을 가져와야 한다.
- **부분공간 판별에서 $\mathbf{0}$ 누락**: $x + y = 1$ 같은 평면은 원점 $(0, 0)$을 지나지 않으므로 부분공간이 아니다. 먼저 영벡터 포함 여부부터 확인한다.
- **정규직교화에서 $\mathbf{w}_i$ 대신 원래 $\mathbf{v}_i$에 정사영**: 그람-슈미트 식에서는 반드시 앞서 직교화해 둔 $\mathbf{w}_1, \dots, \mathbf{w}_{j-1}$(또는 $\mathbf{u}_1, \dots, \mathbf{u}_{j-1}$)에 대해 정사영을 빼야 한다.
- **기저변환 행렬 방향 반전**: $P_{\mathcal{C} \leftarrow \mathcal{B}}$의 열은 "$\mathcal{B}$의 기저벡터를 $\mathcal{C}$ 좌표로 쓴 것"이다. 표준기저 $\mathcal{E}$로 바꿀 때는 $P_{\mathcal{E} \leftarrow \mathcal{B}} = [\mathbf{b}_1 \dots \mathbf{b}_n]$이고, 반대 방향은 그 역행렬 $P_{\mathcal{B} \leftarrow \mathcal{E}} = P_{\mathcal{E} \leftarrow \mathcal{B}}^{-1}$이다.
- **열의 개수가 곧 차원이라는 오해**: $A$의 열이 $n$개라도 일차독립인 열의 개수(계수)가 열공간의 차원이다. 종속인 열은 기저에서 빼야 한다.
- **직교와 <mark>정규직교</mark> 혼동**: 직교는 서로 수직이고 정규직교는 수직이면서 길이가 모두 $1$이다. 그람-슈미트의 $\mathbf{w}_j$는 직교만 되어 있고 정규화 단계를 거쳐야 $\mathbf{u}_j$가 된다.
- **최소제곱에서 $A^T A$의 가역성 무시**: $A$의 열이 일차종속이면 $A^T A$가 가역이 아니라서 $\hat{\mathbf{x}}$가 유일하지 않다. 설계 행렬의 열 독립성을 먼저 확인한다.

</div>

<aside class="supplement">

**보충 설명.** 연습 포인트: (1) $3\times5$ 행렬의 행공간/열공간/영공간 기저와 차원 구하기, (2) 3개 벡터의 그람-슈미트 정규직교화, (3) 3~4개 데이터 점에 대한 최소제곱 어림직선 구하기를 검산과 함께 반복 연습한다.

</aside>

## 핵심 요약

- $m \times n$ 행렬 $A$에서 행공간과 열공간의 차원은 모두 $\operatorname{rank}(A)=r$이고 <mark>영공간</mark>의 차원은 $n - r$이며, 열공간 기저는 반드시 원래 행렬 $A$의 피벗 열에서 뽑는다.
- <mark>그람-슈미트</mark> 과정은 앞서 만든 직교벡터 위로의 정사영을 차례로 빼서 정규직교기저를 만든다.
- <mark>최소제곱해</mark>는 정규방정식 $A^T A \hat{\mathbf{x}} = A^T \mathbf{b}$의 해이며, 잔차는 열공간과 수직이다.
