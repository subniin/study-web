---
title: 고윳값과 고유벡터
subject: linear-algebra
order: 5
summary: 특성방정식과 고윳값/고유벡터, 행렬의 대각화 조건, 실대칭행렬의 직교대각화(스펙트럼 정리), 그리고 행렬 거듭제곱 및 연립미분방정식 응용을 정리한다.
coverage: supplement
sources:
  - { id: la-01, pages: "205-238" }
---

## 이 단원에서 배울 것

- 특성방정식 $\det(A - \lambda I) = 0$을 풀어 고윳값(eigenvalue)과 각 고유공간(eigenspace)의 기저를 구할 수 있다.
- 대수적 중복도와 기하적 중복도를 비교해 대각화 가능성을 판정하고 $A = P D P^{-1}$로 대각화할 수 있다.
- 실대칭행렬을 직교행렬 $Q$로 직교대각화($A = Q D Q^T$)하고, 대각화를 이용해 행렬 거듭제곱 $A^k$를 효율적으로 계산할 수 있다.

## 핵심 개념: 고윳값, 대각화, 대칭행렬 직교대각화

<aside class="supplement">

**범위 안내.** 강의에서 어디까지 다뤘는지는 확인되지 않았다. 교재 5장 차례(`la-01`, 5.1~5.4절: 고윳값과 고유벡터, 행렬의 대각화, 대칭행렬의 대각화, 대각화의 응용)에 맞춰 썼다.

</aside>

### 고윳값과 고유벡터

$n \times n$ 행렬 $A$에 대해 <dfn>0이 아닌 벡터</dfn> $\mathbf{v} \neq \mathbf{0}$와 스칼라 $\lambda$가 다음을 만족할 때 $\lambda$를 <mark>고윳값</mark>, $\mathbf{v}$를 <mark>고유벡터</mark>라 한다.

**왜 고윳값인가.** 행렬은 대부분의 벡터를 회전시키고 늘리지만, 어떤 특별한 방향의 벡터는 방향을 유지한 채 길이만 $\lambda$배 늘어난다. 이 방향이 고유벡터이고 배율이 고윳값이다. 복잡한 변환을 이 방향들로 쪼개 보면 변환이 "각 방향으로 $\lambda_i$배"라는 단순한 일의 모음이 된다.

이 관점은 인구 변화, 마르코프 연쇄, 구조물의 진동수, 구글의 페이지랭크, 주성분 분석의 핵심이다. 고윳값의 부호와 크기는 변환의 성질을 알려 준다.

$\lvert \lambda \rvert > 1$이면 그 방향이 늘어나고, $\lvert \lambda \rvert < 1$이면 줄며, $\lambda < 0$이면 방향이 반전되고, $\lambda = 0$이면 그 방향이 사라진다(가역이 아님).

| 변환 ($\mathbb{R}^2$) | 고윳값 | 고유벡터의 의미 |
|-------------------------|--------|-------------------|
| $x$축 대칭 | $1, -1$ | $x$축 방향은 유지, $y$축 방향은 반전 |
| 확대 $k$배 | $k$ (중복도 $2$) | 모든 벡터가 고유벡터 |
| $90^\circ$ 회전 | 실수 고윳값 없음 | 방향이 유지되는 벡터가 없음 |
| 정사영 | $1, 0$ | 직선 위 벡터는 유지, 수직 방향은 소멸 |

<div class="callout callout--key" data-label="공식">

$$
A\mathbf{v} = \lambda \mathbf{v} \iff (A - \lambda I)\mathbf{v} = \mathbf{0}
$$

</div>

비자명해 $\mathbf{v} \neq \mathbf{0}$이 존재할 필요충분조건은 <mark>특성방정식</mark> $\det(A - \lambda I) = 0$이다. 핵심 검산 성질 두 가지는 항상 기억해 둔다.

고윳값을 구하는 절차를 한 번 정리하면 다음과 같다. (1) $\det(A - \lambda I) = 0$을 $\lambda$에 대한 $n$차 방정식으로 쓴다. (2) 근 $\lambda_i$를 구하고 대각합, 행렬식으로 검산한다.

(3) 각 $\lambda_i$에 대해 $(A - \lambda_i I)\mathbf{v} = \mathbf{0}$을 풀어 영공간의 기저를 구한다. 삼각행렬의 고윳값은 대각성분 그대로이다. 예를 들어 $\begin{pmatrix} 2 & 5 \\ 0 & 3 \end{pmatrix}$의 고윳값은 $2, 3$이다.

또한 <dfn>케일리-해밀턴 정리</dfn>에 따라 $A$는 자신의 특성방정식을 만족한다.

앞 예제의 $A = \begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix}$에서 $A^2 - 7A + 10I = \begin{pmatrix} 18 & 7 \\ 14 & 11 \end{pmatrix} - \begin{pmatrix} 28 & 7 \\ 14 & 21 \end{pmatrix} + \begin{pmatrix} 10 & 0 \\ 0 & 10 \end{pmatrix} = O$이다.

- 모든 고윳값의 **합** = 대각합 $\operatorname{tr}(A) = \sum_{i=1}^n a_{ii}$.
- 모든 고윳값의 **곱** = 행렬식 $\det(A)$.

### 행렬의 대각화와 중복도

가역행렬 $P$와 대각행렬 $D$가 존재해 $P^{-1} A P = D$가 될 때 $A$를 <dfn>대각화 가능(diagonalizable)</dfn>이라 한다.

- <dfn>필요충분조건</dfn>: $A$가 일차독립인 고유벡터를 정확히 $n$개 가진다. 즉 모든 고윳값 $\lambda$에 대해 **기하적 중복도($\dim \ker(A - \lambda I)$) = 대수적 중복도(특성다항식의 근의 중복도)**여야 한다.
- <dfn>충분조건</dfn>: $n$개의 고윳값이 모두 서로 다르면 항상 대각화 가능하다.
- <dfn>응용</dfn>: $A = P D P^{-1}$이면 거듭제곱이 $A^k = P D^k P^{-1}$로 단순화되며, 대각행렬 $D^k$는 대각성분만 $k$제곱하면 된다. 연립미분방정식 $\mathbf{y}' = A\mathbf{y}$ 역시 $\mathbf{z} = P^{-1}\mathbf{y}$로 변수 변환하면 독립된 1차 방정식 $z_i' = \lambda_i z_i$로 분리된다.

대각화가 거듭제곱을 쉽게 하는 이유는 $A^k = (PDP^{-1})(PDP^{-1})\cdots(PDP^{-1}) = PD^kP^{-1}$처럼 가운데의 $P^{-1}P$가 모두 $I$로 사라지기 때문이다. 이 원리가 장기 거동을 알려 준다.

예를 들어 두 지역 사이의 이동을 나타내는 열 합이 $1$인 행렬 $A = \begin{pmatrix} 0.9 & 0.5 \\ 0.1 & 0.5 \end{pmatrix}$를 보자.

대각합 $1.4$, 행렬식 $0.45 - 0.05 = 0.4$이므로 특성방정식 $\lambda^2 - 1.4\lambda + 0.4 = (\lambda - 1)(\lambda - 0.4) = 0$에서 고윳값은 $1$, $0.4$이다. $\lambda = 1$의 고유벡터는 $(5, 1)^T$, $\lambda = 0.4$는 $(1, -1)^T$이다.

$A^k\mathbf{x}_0$에서 $0.4^k$ 성분은 빠르게 사라지고 $1^k$ 성분만 남아 상태가 $(5, 1)$ 방향, 비율 $5 : 1$ (곧 $\tfrac{5}{6}$, $\tfrac{1}{6}$)로 수렴한다. 이것이 정상상태이다.

대각화 가능성 판정을 표로 정리하면 다음과 같다.

| 상황 | 대수적 중복도 | 기하적 중복도 | 대각화 |
|------|----------------|----------------|--------|
| $n$개의 서로 다른 고윳값 | 모두 $1$ | 모두 $1$ | 가능 |
| $I_2$ | $\lambda = 1$이 $2$ | $2$ | 가능 |
| $\begin{pmatrix} 2 & 1 \\ 0 & 2 \end{pmatrix}$ | $\lambda = 2$가 $2$ | $1$ ($A - 2I$의 계수 $1$) | 불가능 |
| 실대칭행렬 | 항상 같음 | 항상 같음 | 항상 가능(직교) |

예를 들어 $A = \begin{pmatrix} 3 & 1 \\ 0 & 2 \end{pmatrix}$이면 $v = (1, -1)$에 대해 $Av = (2, -2) = 2v$이므로 $v$는 고윳값 $2$의 고유벡터다. 다른 고윳값은 $3$이고 고유벡터는 $(1, 0)$이다.

<figure class="viz" data-viz="graph">
<p class="viz-title">그림. A = [[3, 1], [0, 2]]에서 고유벡터는 방향이 그대로</p>
<div class="viz-stage viz-plot">
<svg viewBox="0 0 400 256" role="img" aria-labelledby="v1-t" aria-describedby="v1-d" focusable="false">
<title id="v1-t">v = (1, -1)은 A를 곱해도 같은 방향으로 2배가 된다</title>
<desc id="v1-d">v=(1,-1)에 A를 곱하면 (2,-2)로, 같은 직선 위에서 길이만 2배가 된다. 그래서 v는 고윳값 2의 고유벡터다.</desc>
<line class="g-grid" x1="40" y1="182.7" x2="388" y2="182.7"/>
<line class="g-grid" x1="40" y1="99.3" x2="388" y2="99.3"/>
<line class="g-grid" x1="40" y1="16" x2="388" y2="16"/>
<polyline class="g-axis" points="40,16 40,216 388,216"/>
<polyline class="g-s1" points="40,16 185,99.3"/>
<polyline class="g-s2" points="40,16 330,182.7"/>
<g class="g-mark"><circle cx="185" cy="99.3" r="9"/><text x="185" y="99.3">1</text><circle cx="330" cy="182.7" r="9"/><text x="330" y="182.7">2</text></g>
<text class="g-tick" x="34" y="186.7" text-anchor="end">-2</text>
<text class="g-tick" x="34" y="103.3" text-anchor="end">-1</text>
<text class="g-tick" x="34" y="20" text-anchor="end">0</text>
<text class="g-tick" x="40" y="236" text-anchor="middle">0</text>
<text class="g-tick" x="185" y="236" text-anchor="middle">1</text>
<text class="g-tick" x="330" y="236" text-anchor="middle">2</text>
<text class="g-label" x="46" y="10">y</text>
<text class="g-label" x="388" y="254" text-anchor="end">x</text>
</svg>
<ul class="viz-legend">
<li><i class=""></i>v = (1, −1)</li>
<li><i class="s2"></i>Av = (2, −2) = 2v</li>
</ul>
<ol class="viz-notes">
<li><b>1</b><span>v에서 Av로 길이만 2배, 방향은 같다. λ = 2.</span></li>
<li><b>2</b><span>다른 고윳값은 3이고 고유벡터는 (1, 0)이다.</span></li>
</ol>
</div>
<details>
<summary>그래프 값을 표로 보기</summary>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th>벡터</th><th>끝점</th></tr></thead><tbody><tr><th>v</th><td>(1, −1)</td></tr><tr><th>Av</th><td>(2, −2)</td></tr></tbody></table></div>
</details>
<figcaption>Av = λv. 특성방정식 det(A − λI) = 0의 근이 고윳값이다. 고유벡터가 충분하면 A = PDP⁻¹로 대각화한다.</figcaption>
</figure>

### 실대칭행렬의 직교대각화 (<mark>스펙트럼 정리</mark>)

실수 대칭행렬($A^T = A$)에는 다음 성질이 항상 성립한다.

1. 모든 고윳값이 <dfn>실수</dfn>다.
2. 서로 다른 고윳값에 대응하는 고유벡터들은 <dfn>자동으로 서로 직교</dfn>한다.
3. 중복 고윳값이 있더라도 항상 기하적 중복도와 대수적 중복도가 같으므로 <dfn>항상 직교대각화 가능</dfn>하다($Q^T Q = I$인 직교행렬 $Q$에 대해 $Q^T A Q = D$, 즉 $A = Q D Q^T$).

<p class="source">근거: la-01, 차례 5.1~5.4절(고윳값/고유벡터, 행렬의 대각화, 대칭행렬의 대각화, 대각화의 응용)</p>

## 풀이 예제

### 예제 1: $2 \times 2$ 행렬의 대각화와 $A^5$ 계산

<div class="callout callout--ex" data-label="풀이">

$A = \begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix}$을 대각화하고 $A^5$을 구하자.

1. 특성방정식:
   $$
   \det(A - \lambda I) = (4 - \lambda)(3 - \lambda) - 2 = \lambda^2 - 7\lambda + 10 = (\lambda - 5)(\lambda - 2) = 0
   $$
   고윳값은 $\lambda_1 = 5$, $\lambda_2 = 2$다. (검산: 합 $5+2 = 7 = \operatorname{tr}(A)$, 곱 $5\cdot2 = 10 = \det(A)$)
2. 고유벡터:
   - $\lambda_1 = 5$: $(A - 5I)\mathbf{v} = \begin{pmatrix} -1 & 1 \\ 2 & -2 \end{pmatrix}\mathbf{v} = \mathbf{0} \Rightarrow \mathbf{v}_1 = \begin{pmatrix} 1 \\ 1 \end{pmatrix}$.
   - $\lambda_2 = 2$: $(A - 2I)\mathbf{v} = \begin{pmatrix} 2 & 1 \\ 2 & 1 \end{pmatrix}\mathbf{v} = \mathbf{0} \Rightarrow \mathbf{v}_2 = \begin{pmatrix} 1 \\ -2 \end{pmatrix}$.
3. 대각화: $P = \begin{pmatrix} 1 & 1 \\ 1 & -2 \end{pmatrix}$, $D = \begin{pmatrix} 5 & 0 \\ 0 & 2 \end{pmatrix}$, $P^{-1} = \frac{1}{-3}\begin{pmatrix} -2 & -1 \\ -1 & 1 \end{pmatrix} = \frac{1}{3}\begin{pmatrix} 2 & 1 \\ 1 & -1 \end{pmatrix}$.
4. $A^5 = P D^5 P^{-1}$ ($5^5 = 3125$, $2^5 = 32$):
   $$
   \begin{aligned}
   A^5 &= \frac{1}{3}\begin{pmatrix} 1 & 1 \\ 1 & -2 \end{pmatrix}\begin{pmatrix} 3125 & 0 \\ 0 & 32 \end{pmatrix}\begin{pmatrix} 2 & 1 \\ 1 & -1 \end{pmatrix} \\
   &= \frac{1}{3}\begin{pmatrix} 6282 & 3093 \\ 6186 & 3189 \end{pmatrix}
   = \begin{pmatrix} 2094 & 1031 \\ 2062 & 1063 \end{pmatrix}
   \end{aligned}
   $$
   (검산: 대각합 $2094 + 1063 = 3157 = 3125 + 32$로 정확하다!)

</div>

### 예제 2: 실대칭행렬의 직교대각화

<div class="callout callout--ex" data-label="풀이">

대칭행렬 $S = \begin{pmatrix} 2 & 2 \\ 2 & -1 \end{pmatrix}$을 직교대각화하자.

1. 특성방정식: $(2-\lambda)(-1-\lambda) - 4 = \lambda^2 - \lambda - 6 = (\lambda - 3)(\lambda + 2) = 0 \Rightarrow \lambda_1 = 3, \lambda_2 = -2$.
2. 고유벡터:
   - $\lambda_1 = 3$: $\begin{pmatrix} -1 & 2 \\ 2 & -4 \end{pmatrix}\mathbf{v} = \mathbf{0} \Rightarrow \mathbf{v}_1 = (2, 1)^T$, <mark>정규화</mark> $\mathbf{q}_1 = \frac{1}{\sqrt{5}}(2, 1)^T$.
   - $\lambda_2 = -2$: $\begin{pmatrix} 4 & 2 \\ 2 & 1 \end{pmatrix}\mathbf{v} = \mathbf{0} \Rightarrow \mathbf{v}_2 = (-1, 2)^T$, 정규화 $\mathbf{q}_2 = \frac{1}{\sqrt{5}}(-1, 2)^T$.
3. 내적 확인: $\mathbf{q}_1^T \mathbf{q}_2 = (-2+2)/5 = 0$으로 직교한다. 따라서 $Q = \frac{1}{\sqrt{5}}\begin{pmatrix} 2 & -1 \\ 1 & 2 \end{pmatrix}$, $D = \begin{pmatrix} 3 & 0 \\ 0 & -2 \end{pmatrix}$이며 $Q^T S Q = D$가 성립한다.

</div>

### 예제 3: 중복 고윳값이 있는 대칭행렬

<div class="callout callout--ex" data-label="풀이">

$S = \begin{pmatrix} 2 & 0 & 0 \\ 0 & 3 & 1 \\ 0 & 1 & 3 \end{pmatrix}$을 대각화하자.

1. 블록 구조 덕분에 $\det(S - \lambda I) = (2 - \lambda)\left[(3 - \lambda)^2 - 1\right] = (2 - \lambda)(\lambda - 2)(\lambda - 4)$이다. 고윳값은 $2$(<mark>대수적 중복도</mark> $2$)와 $4$이다. 대각합 $8 = 2 + 2 + 4$로 검산된다.
2. $\lambda = 4$: $(S - 4I)\mathbf{v} = \mathbf{0}$에서 $-2v_1 = 0$, $-v_2 + v_3 = 0$이므로 $\mathbf{v} = (0, 1, 1)^T$.
3. $\lambda = 2$: $v_2 + v_3 = 0$이고 $v_1$은 자유이므로 영공간의 기저는 $(1, 0, 0)^T$, $(0, 1, -1)^T$. 기하적 중복도 $2$로 대수적 중복도와 같아 대각화 가능하다.
4. 세 벡터가 서로 직교한다: $(1, 0, 0) \cdot (0, 1, -1) = 0$, $(0, 1, 1) \cdot (0, 1, -1) = 0$. 정규화하면 $Q = \begin{pmatrix} 1 & 0 & 0 \\ 0 & \tfrac{1}{\sqrt{2}} & \tfrac{1}{\sqrt{2}} \\ 0 & -\tfrac{1}{\sqrt{2}} & \tfrac{1}{\sqrt{2}} \end{pmatrix}$ ($\lambda = 2, 2, 4$ 순서)이다.

</div>

### 예제 4: 대각화 불가능한 행렬 확인

<div class="callout callout--ex" data-label="풀이">

$A = \begin{pmatrix} 2 & 1 \\ 0 & 2 \end{pmatrix}$는 대각화 가능한가?

1. 삼각행렬이므로 고윳값은 $2$ 하나, 대수적 중복도 $2$.
2. $A - 2I = \begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}$의 계수는 $1$이므로 영공간의 차원은 $2 - 1 = 1$, 기하적 중복도 $1$이다.
3. 일차독립인 고유벡터가 $(1, 0)^T$ 하나뿐이어서 $2$개를 모을 수 없으므로 대각화할 수 없다. 이런 행렬을 결함이 있다고 말한다.

</div>

<aside class="supplement">

보충 설명. $3 \times 3$ 대칭행렬에서 2중근 고윳값이 나오면, 그 2차원 고유공간 안에서 구한 두 고유벡터가 서로 직교하지 않을 수 있다. 이때는 그 고유공간 내부에서 그람-슈미트 정규직교화를 한 번 적용한 뒤 $Q$의 열로 넣으면 완벽한 직교행렬 $Q$를 얻는다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **고유벡터로 영벡터 $\mathbf{0}$을 허용하는 실수**: 정의상 고유벡터는 반드시 $\mathbf{v} \neq \mathbf{0}$이어야 한다(단, 고윳값 $\lambda = 0$은 허용되며 이는 $\det(A) = 0$과 동치다).
- **$P$의 열 순서와 $D$의 대각성분 순서 불일치**: $P = [\mathbf{v}_1 \ \mathbf{v}_2]$로 두었으면 $D$의 $(1,1)$ 성분은 $\mathbf{v}_1$의 고윳값 $\lambda_1$, $(2,2)$ 성분은 $\mathbf{v}_2$의 고윳값 $\lambda_2$여야 한다.
- **중근이 있으면 무조건 대각화 불가능하다는 오해**: 단위행렬 $I_2$는 $\lambda = 1$이 2중근이지만 기하적 중복도도 2이므로 이미 대각행렬이다. 반면 $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$은 대수적 중복도 2, <mark>기하적 중복도</mark> 1이라 대각화 불가능하다.
- **직교대각화에서 정규화 누락**: 대칭행렬의 고유벡터들이 서로 직교하더라도 길이를 1로 나누어 **<mark>정규직교</mark>**로 만들지 않으면 $Q^T = Q^{-1}$이 성립하지 않는다.
- **고윳값 개수의 착각**: $n \times n$ 행렬의 특성방정식은 $n$차이므로 중복을 포함해 근이 $n$개(복소수 포함)이다. 실수 근만 세면 개수가 모자랄 수 있다.
- **고유벡터의 스칼라배 구분**: $(2, 1)^T$와 $(4, 2)^T$는 같은 고유공간에 속하는 같은 방향이다. 서로 다른 고유벡터로 세지 않는다.
- **고윳값이 서로 다르면 직교라는 오해**: 서로 다른 고윳값의 고유벡터가 항상 직교하는 것은 대칭행렬일 때만이다. 일반 행렬에서는 일차독립일 뿐이다.

</div>

<aside class="supplement">

**보충 설명.** 연습 포인트: (1) 고윳값 합=대각합, 곱=행렬식으로 매번 특성방정식 검산, (2) 중복 고윳값이 있는 $3\times3$ 행렬의 대각화 가능성 판정, (3) 대칭행렬 직교대각화와 $A^k = P D^k P^{-1}$ 계산을 반복 연습한다.

</aside>

## 핵심 요약

- <mark>고윳값</mark>은 $\det(A - \lambda I) = 0$의 해이며 합은 $\operatorname{tr}(A)$, 곱은 $\det(A)$와 같다.
- 대각화($A = PDP^{-1}$)가 되려면 모든 고윳값에서 <mark>기하적 중복도</mark>가 대수적 중복도와 같아, 일차독립인 고유벡터가 $n$개 있어야 한다.
- 실대칭행렬은 항상 실수 고윳값을 가지며 직교행렬 $Q$로 <mark>직교대각화</mark>($A = QDQ^T$)할 수 있다.
