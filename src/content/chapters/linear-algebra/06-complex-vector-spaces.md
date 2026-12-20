---
title: 복소벡터공간
subject: linear-algebra
order: 6
summary: 복소행렬의 켤레전치, 유니터리 공간과 복소 내적, 에르미트(Hermitian)와 유니터리(Unitary) 행렬, 그리고 대각화 불가능한 행렬을 위한 조르당(Jordan) 표준형을 정리한다.
coverage: supplement
sources:
  - { id: la-01, pages: "239-266" }
---

## 이 단원에서 배울 것

- 복소벡터공간 $\mathbb{C}^n$에서의 복소 내적과 노름, 켤레전치 행렬 $A^* = \overline{A}^T$의 연산 성질을 계산할 수 있다.
- 에르미트(Hermitian, $A^* = A$) 행렬과 유니터리(Unitary, $U^* U = I$) 행렬의 정의와 고윳값 성질을 실대칭/직교행렬과 대응시켜 설명할 수 있다.
- 대각화 불가능한 행렬에 대해 조르당 블록과 조르당 표준형(Jordan Canonical Form)의 구조를 결정할 수 있다.

## 핵심 개념: 유니터리 공간, 에르미트/유니터리 행렬, 조르당 표준형

<aside class="supplement">

**범위 안내.** 강의에서 어디까지 다뤘는지는 확인되지 않았다. 교재 6장 차례(`la-01`, 6.1~6.4절: 기본개념, Unitary 공간, Hermitian 행렬과 Unitary 행렬, Jordan 표준형)에 맞춰 썼다.

</aside>

### 복소 내적과 유니터리 공간

복소수 벡터 $\mathbf{u} = (u_1, \dots, u_n)^T$, $\mathbf{v} = (v_1, \dots, v_n)^T \in \mathbb{C}^n$에서 표준 <dfn>복소 내적(에르미트 내적)</dfn>은 한쪽 벡터에 켤레복소수를 취해 정의한다(그래야 노름 제곱 $\|\mathbf{u}\|^2 = \langle \mathbf{u}, \mathbf{u} \rangle = \sum |u_j|^2 \ge 0$이 항상 음이 아닌 실수가 된다).

**왜 복소수로 넘어가는가.** 실수 행렬이라도 고윳값이 복소수가 될 수 있다. 평면 $90^\circ$ 회전 $\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$는 특성방정식 $\lambda^2 + 1 = 0$에서 고윳값 $\pm i$를 갖고, 이 행렬은 실수 범위에서 대각화할 수 없지만 복소수에서는 대각화된다.

고윳값 $i$의 고유벡터는 $(1, -i)^T$이고 $\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}\begin{pmatrix} 1 \\ -i \end{pmatrix} = \begin{pmatrix} i \\ 1 \end{pmatrix} = i\begin{pmatrix} 1 \\ -i \end{pmatrix}$이다.

또 신호 처리의 푸리에 변환과 양자역학의 상태는 복소 벡터로 적힌다. 복소수로 확장할 때 내적을 그냥 $\sum u_j v_j$로 두면 $(i, 0)^T$의 "길이 제곱"이 $i^2 = -1$이 되어 길이가 음수가 되는 문제가 생긴다.

한쪽에 켤레를 취하는 것은 이 문제를 해결해 $\lvert z \rvert^2 = z\bar{z} \ge 0$이 되게 하는 장치이다.

켤레전치의 기본 규칙은 실수 전치와 비슷하지만 켤레가 붙는다.

| 규칙 | 식 |
|------|-----|
| 이중 켤레전치 | $(A^*)^* = A$ |
| 합 | $(A + B)^* = A^* + B^*$ |
| 스칼라배 | $(cA)^* = \bar{c}A^*$ |
| 곱 (순서 반대) | $(AB)^* = B^*A^*$ |
| 실수 행렬일 때 | $A^* = A^T$ |

<div class="callout callout--key" data-label="공식">

$$
\langle \mathbf{u}, \mathbf{v} \rangle = \sum_{j=1}^{n} u_j \overline{v_j} = \mathbf{v}^* \mathbf{u}
$$

</div>

여기서 $A^* = \overline{A}^T$(또는 $A^H$)는 행렬 $A$의 각 성분에 켤레를 취하고 전치한 <dfn>켤레전치(conjugate transpose)</dfn>다.

복소 내적은 켤레 대칭성 $\langle \mathbf{v}, \mathbf{u} \rangle = \overline{\langle \mathbf{u}, \mathbf{v} \rangle}$을 만족하며, 표준 복소 내적이 주어진 $\mathbb{C}^n$을 <dfn>유니터리 공간(Unitary space)</dfn>이라 한다.

### 에르미트 행렬과 유니터리 행렬

실수 공간의 대칭행렬과 직교행렬을 복소 공간으로 확장한 개념이다.

에르미트 행렬의 고윳값이 실수인 이유는 짧게 증명된다.

$A\mathbf{v} = \lambda\mathbf{v}$ ($\mathbf{v} \ne \mathbf{0}$)의 양변에 왼쪽에서 $\mathbf{v}^*$를 곱하면 $\mathbf{v}^*A\mathbf{v} = \lambda\mathbf{v}^*\mathbf{v} = \lambda\lVert\mathbf{v}\rVert^2$이다.

한편 $(\mathbf{v}^*A\mathbf{v})^* = \mathbf{v}^*A^*\mathbf{v} = \mathbf{v}^*A\mathbf{v}$이므로 이 수는 자기 켤레와 같은 실수이다. $\lVert\mathbf{v}\rVert^2 > 0$이므로 $\lambda$도 실수이다.

유니터리 행렬에서는 $U\mathbf{v} = \lambda\mathbf{v}$일 때 $\lVert U\mathbf{v} \rVert = \lVert \mathbf{v} \rVert$이므로 $\lvert\lambda\rvert\lVert\mathbf{v}\rVert = \lVert\mathbf{v}\rVert$, 곧 $\lvert\lambda\rvert = 1$이다.

유니터리 행렬의 예로 $U = \dfrac{1}{\sqrt{2}}\begin{pmatrix} 1 & i \\ i & 1 \end{pmatrix}$를 보자.

$U^* = \dfrac{1}{\sqrt{2}}\begin{pmatrix} 1 & -i \\ -i & 1 \end{pmatrix}$이고 $U^*U = \dfrac{1}{2}\begin{pmatrix} 1 + (-i)(i) & i - i \\ -i + i & (-i)(i) + 1 \end{pmatrix} = \dfrac{1}{2}\begin{pmatrix} 2 & 0 \\ 0 & 2 \end{pmatrix} = I$이다($(-i)(i) = -i^2 = 1$).

실수에서 직교행렬이 항상 유니터리이므로 회전 행렬 $\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$의 고윳값 $\pm i$도 $\lvert\lambda\rvert = 1$을 만족한다.

<figure class="viz" data-viz="graph">
<p class="viz-title">그림. 복소수 평면의 z = 3 + 2i와 켤레</p>
<div class="viz-stage viz-plot">
<svg viewBox="0 0 400 256" role="img" aria-labelledby="v1-t" aria-describedby="v1-d" focusable="false">
<title id="v1-t">z = 3 + 2i는 위쪽 점이고 켤레는 아래쪽 점</title>
<desc id="v1-d">복소수 3+2i는 실수축 3, 허수축 2인 점이다. 켤레 3−2i는 실수축을 기준으로 아래로 뒤집힌 점이다.</desc>
<line class="g-grid" x1="40" y1="182.7" x2="388" y2="182.7"/>
<line class="g-grid" x1="40" y1="116" x2="388" y2="116"/>
<line class="g-grid" x1="40" y1="49.3" x2="388" y2="49.3"/>
<polyline class="g-axis" points="40,16 40,216 388,216"/>
<polyline class="g-s1" points="40,116 301,49.3"/>
<polyline class="g-s2" points="40,116 301,182.7"/>
<g class="g-mark"><circle cx="301" cy="49.3" r="9"/><text x="301" y="49.3">1</text><circle cx="301" cy="182.7" r="9"/><text x="301" y="182.7">2</text></g>
<text class="g-tick" x="34" y="186.7" text-anchor="end">-2</text>
<text class="g-tick" x="34" y="120" text-anchor="end">0</text>
<text class="g-tick" x="34" y="53.3" text-anchor="end">2</text>
<text class="g-tick" x="40" y="236" text-anchor="middle">0</text>
<text class="g-tick" x="127" y="236" text-anchor="middle">1</text>
<text class="g-tick" x="214" y="236" text-anchor="middle">2</text>
<text class="g-tick" x="301" y="236" text-anchor="middle">3</text>
<text class="g-tick" x="388" y="236" text-anchor="middle">4</text>
<text class="g-label" x="46" y="10">허수부</text>
<text class="g-label" x="388" y="254" text-anchor="end">실수부</text>
</svg>
<ul class="viz-legend">
<li><i class=""></i>z = 3 + 2i</li>
<li><i class="s2"></i>켤레 z̄ = 3 − 2i</li>
</ul>
<ol class="viz-notes">
<li><b>1</b><span>z는 실수축 위로 2만큼 있다.</span></li>
<li><b>2</b><span>켤레는 실수축을 거울로 뒤집은 점이다.</span></li>
</ol>
</div>
<details>
<summary>그래프 값을 표로 보기</summary>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th>수</th><th>실수부</th><th>허수부</th></tr></thead><tbody><tr><th>z</th><td>3</td><td>2</td></tr><tr><th>켤레 z̄</th><td>3</td><td>−2</td></tr></tbody></table></div>
</details>
<figcaption>복소 공간에서는 전치 대신 켤레 전치(A*)를 쓴다. 복소 내적은 ⟨u, v⟩ = u*v이고, 에르미트 행렬은 A* = A, 유니터리 행렬은 A*A = I다.</figcaption>
</figure>

| 실수 공간 ($\mathbb{R}^n$) | 복소 공간 ($\mathbb{C}^n$) | 정의 | 고윳값 성질 |
|---|---|---|---|
| 대칭행렬 ($A^T = A$) | <dfn>에르미트 행렬 (Hermitian)</dfn> | $A^* = A$ | 모든 고윳값이 <dfn>실수</dfn>, 서로 다른 고윳값의 고유벡터는 직교 |
| 반대칭행렬 ($A^T = -A$) | <dfn>반에르미트 행렬</dfn> | $A^* = -A$ | 모든 고윳값이 <dfn>순허수 또는 0</dfn> |
| 직교행렬 ($Q^T Q = I$) | <dfn>유니터리 행렬 (Unitary)</dfn> | $U^* U = I$ ($U^{-1} = U^*$) | 모든 고윳값의 절댓값이 $\lvert\lambda\rvert = 1$, 내적과 노름 보존 |

특히 $A^* A = A A^*$를 만족하는 <dfn>정규행렬(Normal matrix)</dfn>(에르미트, 유니터리 행렬 포함)은 항상 유니터리 행렬 $U$에 의해 대각화($U^* A U = D$)할 수 있다.

### 조르당 표준형 (Jordan Canonical Form)

<div class="callout callout--key" data-label="공식">

대각화 불가능한 행렬도 복소수 체 $\mathbb{C}$ 위에서는 항상 <dfn>거의 대각행렬</dfn>인 <dfn>조르당 표준형 $J = P^{-1} A P$</dfn>으로 바꿀 수 있다. 크기 $m \times m$인 <dfn>조르당 블록 $J_m(\lambda)$</dfn>은 주대각선에 고윳값 $\lambda$, 주대각선 바로 위(초대각선)에 `1`, 나머지에 `0`을 둔 행렬이다.

$$
J_3(\lambda) = \begin{pmatrix} \lambda & 1 & 0 \\ 0 & \lambda & 1 \\ 0 & 0 & \lambda \end{pmatrix}
$$

</div>

- 특정 고윳값 $\lambda$에 해당하는 <dfn>조르당 블록의 총 개수</dfn> = 기하적 중복도 $\dim \ker(A - \lambda I)$.
- 해당 고윳값의 <dfn>모든 조르당 블록 크기의 합</dfn> = 대수적 중복도.
- 가장 큰 블록의 크기는 $(A - \lambda I)^k$의 계수 감소를 추적해 결정하며, 일반화 고유벡터 사슬 $(A - \lambda I)\mathbf{v}_k = \mathbf{v}_{k-1}$로 변환행렬 $P$를 구성한다.

블록 구조를 결정하는 요령을 표로 정리한다. 대수적 중복도가 $4$인 고윳값 $\lambda$에 대해 $N = A - \lambda I$라 하면 가능한 조르당 블록 구성과 $N$의 거듭제곱 계수는 다음과 같다.

| 블록 크기 구성 | 블록 수 (기하적 중복도) | $\operatorname{rank}(N)$ | $\operatorname{rank}(N^2)$ | $\operatorname{rank}(N^3)$ |
|------------------|--------------------------|---------------------------|-----------------------------|-----------------------------|
| $(1, 1, 1, 1)$ | 4 | 0 | 0 | 0 |
| $(2, 1, 1)$ | 3 | 1 | 0 | 0 |
| $(2, 2)$ | 2 | 2 | 0 | 0 |
| $(3, 1)$ | 2 | 2 | 1 | 0 |
| $(4)$ | 1 | 3 | 2 | 1 |

$(2, 2)$와 $(3, 1)$은 기하적 중복도가 같아 $\operatorname{rank}(N)$만으로는 구별되지 않고 $\operatorname{rank}(N^2)$로 가려진다. 조르당 블록의 거듭제곱은 이항계수가 나타나는 모양이다.

$J_2(\lambda)^k = \begin{pmatrix} \lambda^k & k\lambda^{k-1} \\ 0 & \lambda^k \end{pmatrix}$이므로 행렬 거듭제곱과 미분방정식의 해에 $k\lambda^{k-1}$ 또는 $te^{\lambda t}$ 항이 나타나는 것이 대각화 불가능한 행렬의 특징이다.

<p class="source">근거: la-01, 차례 6.1~6.4절(복소벡터공간 기본개념, Unitary 공간, Hermitian/Unitary 행렬, Jordan 표준형)</p>

## 풀이 예제

### 예제 1: 복소 내적과 에르미트 행렬의 고윳값

<div class="callout callout--ex" data-label="풀이">

1. $\mathbf{u} = (1 + i,\ 2)^T$, $\mathbf{v} = (i,\ 1 - i)^T \in \mathbb{C}^2$의 내적과 노름:
   - $\langle \mathbf{u}, \mathbf{v} \rangle = (1+i)\overline{i} + 2\overline{(1-i)} = (1+i)(-i) + 2(1+i) = (1 - i) + (2 + 2i) = 3 + i$.
   - $\|\mathbf{u}\| = \sqrt{|1+i|^2 + |2|^2} = \sqrt{2 + 4} = \sqrt{6}$.
2. 에르미트 행렬 $H = \begin{pmatrix} 2 & 1 - i \\ 1 + i & 3 \end{pmatrix}$ 확인과 고윳값:
   - $H^* = \begin{pmatrix} \overline{2} & \overline{1+i} \\ \overline{1-i} & \overline{3} \end{pmatrix} = \begin{pmatrix} 2 & 1-i \\ 1+i & 3 \end{pmatrix} = H$ (에르미트 행렬!).
   - 특성방정식: $(2-\lambda)(3-\lambda) - (1-i)(1+i) = \lambda^2 - 5\lambda + 6 - 2 = \lambda^2 - 5\lambda + 4 = (\lambda - 4)(\lambda - 1) = 0$.
   - 고윳값 $\lambda_1 = 4, \lambda_2 = 1$이 모두 실수임을 확인했다.

</div>

### 예제 3: 에르미트 행렬의 유니터리 대각화

<div class="callout callout--ex" data-label="풀이">

예제 1의 $H = \begin{pmatrix} 2 & 1 - i \\ 1 + i & 3 \end{pmatrix}$의 고유벡터를 구해 서로 직교함을 확인하자.

1. $\lambda = 4$: $H - 4I = \begin{pmatrix} -2 & 1 - i \\ 1 + i & -1 \end{pmatrix}$. 첫 행에서 $-2a + (1 - i)b = 0$이므로 $b = 2$로 잡으면 $a = 1 - i$. 고유벡터 $\mathbf{v}_1 = (1 - i,\ 2)^T$. 둘째 행 검산: $(1 + i)(1 - i) - 2 = 2 - 2 = 0$.
2. $\lambda = 1$: $H - I = \begin{pmatrix} 1 & 1 - i \\ 1 + i & 2 \end{pmatrix}$. 첫 행에서 $a = -(1 - i)b$이므로 $b = 1$일 때 $\mathbf{v}_2 = (-1 + i,\ 1)^T$. 둘째 행 검산: $(1 + i)(-1 + i) + 2 = (-1 + i - i + i^2) + 2 = -2 + 2 = 0$.
3. 복소 내적: $\langle \mathbf{v}_1, \mathbf{v}_2 \rangle = (1 - i)\overline{(-1 + i)} + 2 \cdot \bar{1} = (1 - i)(-1 - i) + 2 = (-1 - i + i + i^2) + 2 = -2 + 2 = 0$. 서로 다른 고윳값의 고유벡터가 직교한다.
4. 정규화: $\lVert\mathbf{v}_1\rVert^2 = 2 + 4 = 6$, $\lVert\mathbf{v}_2\rVert^2 = 2 + 1 = 3$이므로 $U = \begin{pmatrix} \tfrac{\mathbf{v}_1}{\sqrt{6}} & \tfrac{\mathbf{v}_2}{\sqrt{3}} \end{pmatrix}$이면 $U^*HU = \operatorname{diag}(4, 1)$.

</div>

### 예제 4: 조르당 사슬로 변환행렬 구하기

<div class="callout callout--ex" data-label="풀이">

$A = \begin{pmatrix} 3 & 1 \\ -1 & 1 \end{pmatrix}$의 조르당 표준형과 변환행렬 $P$를 구하자.

1. 특성방정식 $\lambda^2 - 4\lambda + 4 = (\lambda - 2)^2$이므로 $\lambda = 2$가 중근(대수적 중복도 $2$).
2. $A - 2I = \begin{pmatrix} 1 & 1 \\ -1 & -1 \end{pmatrix}$의 계수가 $1$이므로 <mark>기하적 중복도</mark> $1$이고, <mark>조르당 블록</mark>은 크기 $2$인 하나 $J_2(2)$이다.
3. 고유벡터 $\mathbf{v} = (1, -1)^T$ ($(A - 2I)\mathbf{v} = \mathbf{0}$ 확인). 일반화 고유벡터 $\mathbf{w}$는 $(A - 2I)\mathbf{w} = \mathbf{v}$를 만족해야 한다. $\mathbf{w} = (1, 0)^T$이면 $(A - 2I)\mathbf{w} = (1, -1)^T = \mathbf{v}$.
4. $P = \begin{pmatrix} \mathbf{v} & \mathbf{w} \end{pmatrix} = \begin{pmatrix} 1 & 1 \\ -1 & 0 \end{pmatrix}$이면 $A\mathbf{v} = 2\mathbf{v}$, $A\mathbf{w} = \mathbf{v} + 2\mathbf{w}$이므로 $P^{-1}AP = \begin{pmatrix} 2 & 1 \\ 0 & 2 \end{pmatrix}$이다.

</div>

### 예제 2: $3 \times 3$ 행렬의 조르당 표준형 결정

<div class="callout callout--ex" data-label="풀이">

행렬 $A = \begin{pmatrix} 2 & 1 & 0 \\ 0 & 2 & 0 \\ 0 & 0 & 2 \end{pmatrix}$과 $B = \begin{pmatrix} 2 & 1 & 0 \\ 0 & 2 & 1 \\ 0 & 0 & 2 \end{pmatrix}$의 조르당 구조를 비교하자.

1. 두 행렬 모두 특성방정식이 $(2 - \lambda)^3 = 0$이므로 $\lambda = 2$의 대수적 중복도는 $3$이다.
2. 행렬 $A$: $A - 2I = \begin{pmatrix} 0 & 1 & 0 \\ 0 & 0 & 0 \\ 0 & 0 & 0 \end{pmatrix}$의 계수가 1이므로 기하적 중복도 $= 3 - 1 = 2$.
   - 따라서 조르당 블록이 2개이며 크기의 합이 3이 되어야 하므로 크기 $2$ 블록 1개 + 크기 $1$ 블록 1개다: $J_A = \operatorname{diag}(J_2(2), J_1(2)) = A$.
3. 행렬 $B$: $B - 2I$의 계수가 2이므로 기하적 중복도 $= 3 - 2 = 1$.
   - 따라서 조르당 블록이 1개(크기 $3$)다: $J_B = J_3(2) = B$.

</div>

<aside class="supplement">

보충 설명. $4 \times 4$ 행렬에서 $\lambda$의 대수적 중복도가 4이고 기하적 중복도가 2이면 가능한 블록 분할이 $(3, 1)$과 $(2, 2)$ 두 가지다.

이때는 $(A - \lambda I)^2$의 영공간 차원을 추가로 구하면 $(2, 2)$에서는 $(A - \lambda I)^2 = 0$(영공간 차원 4)이지만 $(3, 1)$에서는 영공간 차원이 3이 되어 유일하게 구별된다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **복소 내적에서 켤레 누락**: $\mathbf{u} = (i, 0)^T$에 켤레 없이 $\sum u_j^2$을 계산하면 $i^2 = -1 < 0$이 되어 노름이 허수가 된다. 반드시 $\langle \mathbf{u}, \mathbf{v} \rangle = \sum u_j \overline{v_j}$(또는 교재에 따라 $\sum \overline{u_j} v_j$)로 한쪽에 켤레를 취한다.
- **에르미트 행렬의 대각성분**: $A^* = A$이면 주대각선 성분은 $\overline{a_{ii}} = a_{ii}$여야 하므로 **대각성분은 반드시 실수**다. 대각선에 허수가 있으면 에르미트 행렬이 아니다.
- **유니터리 행렬의 역행렬**: $U^{-1} = U^T$가 아니라 **$U^{-1} = U^* = \overline{U}^T$**다.
- **조르당 블록의 1 위치**: `1`은 주대각선 바로 아래가 아니라 **바로 위(<mark>초대각선</mark>)**에 놓이며(하삼각 규약을 쓰는 예외적 문헌을 제외하고 표준 표기는 상삼각), 블록 개수는 기하적 중복도와 같다.
- **복소 고유벡터의 정규화에서 절댓값 대신 제곱**: 노름 제곱은 각 성분의 $\lvert z \rvert^2 = a^2 + b^2$의 합이다. $z^2$을 쓰면 허수가 섞여 틀린다.
- **정규행렬과 에르미트의 구분**: 모든 에르미트 행렬은 <mark>정규행렬</mark>이지만 역은 아니다. 유니터리 행렬도 정규행렬이지만 고윳값이 실수일 필요는 없다.
- **일반화 고유벡터의 선택**: $(A - \lambda I)\mathbf{w} = \mathbf{v}$의 해는 $\mathbf{v}$의 배수만큼 자유로이 다를 수 있으나, 일반화 고유벡터가 $\mathbf{v}$와 일차독립이 되도록 골라야 $P$가 가역이 된다.

</div>

<aside class="supplement">

**보충 설명.** 연습 포인트: (1) 복소 벡터 2개의 내적과 노름/직교성 판별, (2) $2\times2$ 에르미트 행렬의 유니터리 대각화($U^* H U = D$), (3) 대수적/기하적 중복도와 $(A-\lambda I)^2$ 계수로 $3\times3$, $4\times4$ 조르당 표준형 결정하기를 연습한다.

</aside>

## 핵심 요약

- 복소벡터공간 $\mathbb{C}^n$의 내적은 $\langle \mathbf{u}, \mathbf{v} \rangle = \mathbf{v}^* \mathbf{u}$이며, <mark>켤레전치</mark> $A^* = \overline{A}^T$가 실수 전치 $A^T$를 대신한다.
- <mark>에르미트 행렬</mark>($A^*=A$)은 고윳값이 모두 실수이고, 유니터리 행렬($U^*U=I$)은 노름을 지키며 $|\lambda|=1$이다.
- 모든 복소 정사각행렬은 <mark>조르당 표준형</mark>과 닮고, 각 고윳값의 조르당 블록 개수는 기하적 중복도와 같다.
