---
title: 이차형식
subject: linear-algebra
order: 7
summary: 이차형식의 대칭행렬 표현, 주축 정리(직교대각화를 통한 교차항 제거), 정부호성(양정부호/음정부호/부정부호)과 실베스터 판정법, 다변수 극값과 이차곡선 표준형을 정리한다.
coverage: supplement
sources:
  - { id: la-01, pages: "267-288" }
---

## 이 단원에서 배울 것

- 다변수 이차 동차다항식을 실대칭행렬 $A$를 사용한 이차형식 $Q(\mathbf{x}) = \mathbf{x}^T A \mathbf{x}$로 유일하게 표현할 수 있다.
- 주축 정리(Principal Axes Theorem)에 따라 직교변환 $\mathbf{x} = Q\mathbf{y}$로 교차항($x_i x_j$)을 제거해 이차형식을 대각화할 수 있다.
- 고윳값 부호와 실베스터 판정법으로 이차형식의 정부호성을 판별하고, 다변수 함수의 극값 판정과 이차곡선(타원, 쌍곡선) 분류에 적용할 수 있다.

## 핵심 개념: 이차형식, 주축 정리, 정부호성과 기하 응용

<aside class="supplement">

**범위 안내.** 강의에서 어디까지 다뤘는지는 확인되지 않았다. 교재 7장 차례(`la-01`, 7.1~7.4절: 이차형식 기본개념, 이차형식의 대각화, 이차형식의 부호와 극값, 기하학 응용)에 맞춰 썼다.

</aside>

### 이차형식과 대칭행렬 표현

<dfn>이차형식(Quadratic Form)</dfn>은 모든 항의 차수가 2인 다항식이며, 대칭행렬 $A = [a_{ij}]$ ($A^T = A$)를 사용해 $Q(\mathbf{x}) = \mathbf{x}^T A \mathbf{x}$로 유일하게 나타낼 수 있다.

**왜 이차형식인가.** 일차식이 직선, 평면을 만든다면 이차식은 곡면(그릇 모양, 안장 모양)을 만든다. 거리 제곱, 에너지, 분산, 최소제곱 오차는 모두 이차형식이고, 함수의 극값 근처 모양도 헤세 행렬이 정하는 이차형식으로 근사된다.

이차식의 모양(올라가는 그릇인가, 내려가는 산인가, 안장인가)을 판단하는 일이 최적화의 핵심이고, 이는 곧 행렬의 고윳값 부호를 읽는 일이다. 교차항이 있는 이차식은 읽기 어렵지만 좌표축을 돌려 교차항을 없애면 "각 축으로 $\lambda_i y_i^2$"의 합이 되어 모양이 즉시 드러난다.

예를 들어 $Q(x, y) = x^2 + 6xy + 2y^2$은 $A = \begin{pmatrix} 1 & 3 \\ 3 & 2 \end{pmatrix}$이고 $Q(1, 1) = 9 > 0$, $Q(1, -1) = 1 - 6 + 2 = -3 < 0$로 부호가 섞이므로 부정부호이다. $\det A = 2 - 9 = -7 < 0$이라는 사실과 일치한다.

- 제곱항 $c_i x_i^2$의 계수 $c_i$는 대각성분 $a_{ii}$에 그대로 적는다.
- 교차항 $d_{ij} x_i x_j$ ($i \neq j$)의 계수 $d_{ij}$는 <dfn>반으로 나누어</dfn> $a_{ij} = a_{ji} = d_{ij}/2$로 대칭 배치한다.

$2 \times 2$ 대칭행렬 $\begin{pmatrix} a & b \\ b & c \end{pmatrix}$은 행렬식과 $a$의 부호만으로 분류된다.

| $\det = ac - b^2$ | $a$ | 분류 | 고윳값 |
|--------------------|-----|------|--------|
| $> 0$ | $> 0$ | 양정부호 | 둘 다 양수 |
| $> 0$ | $< 0$ | 음정부호 | 둘 다 음수 |
| $< 0$ | 임의 | 부정부호 | 부호가 반대 |
| $= 0$ | | 반정부호(퇴화) | 하나가 $0$ |

고윳값과 이차형식의 값은 <mark>레일리 몫</mark>으로 이어진다.

단위벡터($\lVert\mathbf{x}\rVert = 1$)에서 $Q(\mathbf{x}) = \mathbf{x}^T A\mathbf{x}$의 최댓값은 가장 큰 고윳값 $\lambda_{\max}$, 최솟값은 가장 작은 고윳값 $\lambda_{\min}$이고 각각 대응하는 고유벡터에서 얻어진다.

예를 들어 $A = \begin{pmatrix} 5 & -2 \\ -2 & 5 \end{pmatrix}$에서 단위벡터 $\tfrac{1}{\sqrt{2}}(1, -1)$을 넣으면 $Q = \tfrac{1}{2}(5 + 4 + 5) = 7$로 $\lambda_{\max}$이다.

$(1, 0)$에서는 $Q = 5$로 $3$과 $7$ 사이에 놓인다. 이 성질이 주성분 분석(분산이 최대인 방향 찾기)의 수학적 바탕이다.

### <mark>주축 정리</mark> (Principal Axes Theorem)

<div class="callout callout--key" data-label="공식">

실대칭행렬 $A$는 직교행렬 $Q$로 $Q^T A Q = D = \operatorname{diag}(\lambda_1, \dots, \lambda_n)$로 직교대각화할 수 있다. 직교 좌표변환 $\mathbf{x} = Q\mathbf{y}$(기하학적으로는 좌표축 회전/대칭)를 적용하면 교차항이 완전히 사라진다.

$$
\begin{aligned}
Q(\mathbf{x}) &= \mathbf{x}^T A \mathbf{x} = \mathbf{y}^T (Q^T A Q)\mathbf{y} \\
&= \lambda_1 y_1^2 + \lambda_2 y_2^2 + \dots + \lambda_n y_n^2
\end{aligned}
$$

</div>

### 정부호성 분류와 판별법

0이 아닌 모든 $\mathbf{x} \neq \mathbf{0}$에 대해 $Q(\mathbf{x})$의 부호로 이차형식(및 대칭행렬 $A$)을 분류한다.

<figure class="viz" data-viz="graph">
<p class="viz-title">그림. Q(x, y) = 2x² + y²의 등고선</p>
<div class="viz-stage viz-plot">
<svg viewBox="0 0 400 256" role="img" aria-labelledby="v1-t" aria-describedby="v1-d" focusable="false">
<title id="v1-t">Q가 1과 2인 두 타원</title>
<desc id="v1-d">Q=2x²+y²가 1인 점은 안쪽 타원이고, 2인 점은 바깥쪽 타원이다. x축 방향의 반지름이 더 짧다. 교차항이 없어 타원의 축이 좌표축과 나란하다.</desc>
<line class="g-grid" x1="40" y1="178.5" x2="388" y2="178.5"/>
<line class="g-grid" x1="40" y1="116" x2="388" y2="116"/>
<line class="g-grid" x1="40" y1="53.5" x2="388" y2="53.5"/>
<polyline class="g-axis" points="40,16 40,216 388,216"/>
<polyline class="g-s1" points="291.2,116 290.1,109.8 289,102.9 286.9,96.6 284.7,90.4 280.3,84.8 276,79.1 271.6,74.1 265.1,69.8 259.7,65.4 252.1,61.6 245.5,59.1 237.9,56.6 230.3,54.8 221.6,54.1 214,53.5 206.4,54.1 197.7,54.8 190.1,56.6 182.5,59.1 175.9,61.6 168.3,65.4 162.9,69.8 156.4,74.1 152,79.1 147.7,84.8 143.3,90.4 141.1,96.6 139,102.9 137.9,109.8 136.8,116 137.9,122.3 139,129.1 141.1,135.4 143.3,141.6 147.7,147.3 152,152.9 156.4,157.9 162.9,162.3 168.3,166.6 175.9,170.4 182.5,172.9 190.1,175.4 197.7,177.3 206.4,177.9 214,178.5 221.6,177.9 230.3,177.3 237.9,175.4 245.5,172.9 252.1,170.4 259.7,166.6 265.1,162.3 271.6,157.9 276,152.9 280.3,147.3 284.7,141.6 286.9,135.4 289,129.1 290.1,122.3 291.2,116"/>
<polyline class="g-s2" points="322.8,116 321.7,106.6 320.6,97.9 317.3,88.5 313,79.8 308.6,71.6 302.1,64.1 294.5,56.6 286.9,50.4 278.2,44.8 268.4,39.7 258.6,35.4 247.7,32.3 236.8,29.8 224.9,27.9 214,27.9 203.1,27.9 191.2,29.8 180.3,32.3 169.4,35.4 159.6,39.7 149.8,44.8 141.1,50.4 133.5,56.6 125.9,64.1 119.4,71.6 115,79.8 110.7,88.5 107.4,97.9 106.3,106.6 105.3,116 106.3,125.4 107.4,134.1 110.7,143.5 115,152.3 119.4,160.4 125.9,167.9 133.5,175.4 141.1,181.6 149.8,187.3 159.6,192.3 169.4,196.6 180.3,199.8 191.2,202.3 203.1,204.1 214,204.1 224.9,204.1 236.8,202.3 247.7,199.8 258.6,196.6 268.4,192.3 278.2,187.3 286.9,181.6 294.5,175.4 302.1,167.9 308.6,160.4 313,152.3 317.3,143.5 320.6,134.1 321.7,125.4 322.8,116"/>
<text class="g-tick" x="34" y="182.5" text-anchor="end">-1</text>
<text class="g-tick" x="34" y="120" text-anchor="end">0</text>
<text class="g-tick" x="34" y="57.5" text-anchor="end">1</text>
<text class="g-tick" x="105.3" y="236" text-anchor="middle">-1</text>
<text class="g-tick" x="214" y="236" text-anchor="middle">0</text>
<text class="g-tick" x="322.8" y="236" text-anchor="middle">1</text>
<text class="g-label" x="46" y="10">y</text>
<text class="g-label" x="388" y="254" text-anchor="end">x</text>
</svg>
<ul class="viz-legend">
<li><i class=""></i>Q = 1</li>
<li><i class="s2"></i>Q = 2</li>
</ul>
</div>
<details>
<summary>그래프 값을 표로 보기</summary>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th>등고선</th><th>x 방향 반지름</th><th>y 방향 반지름</th></tr></thead><tbody><tr><th>Q = 1</th><td>0.71</td><td>1</td></tr><tr><th>Q = 2</th><td>1</td><td>1.41</td></tr></tbody></table></div>
</details>
<figcaption>Q = xᵀAx에서 A = diag(2, 1)이고 고윳값이 모두 양수라서 양의 정부호이며 등고선이 타원이다. 교차항 xy가 있으면 주축 정리로 회전해 없앤다.</figcaption>
</figure>

| 분류 | 부호 조건 ($\forall \mathbf{x} \neq \mathbf{0}$) | 고윳값 조건 |
|---|---|---|
| 양정부호 (Positive Definite) | $Q(\mathbf{x}) > 0$ | 모든 $\lambda_i > 0$ |
| 양반정부호 (Positive Semidefinite) | $Q(\mathbf{x}) \ge 0$ | 모든 $\lambda_i \ge 0$ |
| 음정부호 (Negative Definite) | $Q(\mathbf{x}) < 0$ | 모든 $\lambda_i < 0$ |
| 음반정부호 (Negative Semidefinite) | $Q(\mathbf{x}) \le 0$ | 모든 $\lambda_i \le 0$ |
| 부정부호 (Indefinite) | 양수와 음수 둘 다 가능 | 양수 고윳값과 음수 고윳값이 공존 |

<dfn>실베스터 판정법(Sylvester's Criterion)</dfn>: $A$의 왼쪽 위부터 크기 $1\times1, 2\times2, \dots, n\times n$ 부분행렬의 행렬식(선행 주부분행렬식, leading principal minors)을 $\Delta_1, \Delta_2, \dots, \Delta_n$이라 하자.

$2 \times 2$ 예로 판정법을 확인해 보자. $\begin{pmatrix} 2 & 1 \\ 1 & 3 \end{pmatrix}$은 $\Delta_1 = 2 > 0$, $\Delta_2 = 6 - 1 = 5 > 0$이므로 양정부호이다.

$\begin{pmatrix} -2 & 1 \\ 1 & -3 \end{pmatrix}$은 $\Delta_1 = -2 < 0$, $\Delta_2 = 6 - 1 = 5 > 0$으로 부호가 교대하므로 음정부호이다.

한편 어떤 행렬이든 $A^TA$의 형태이면 $\mathbf{x}^T A^T A\mathbf{x} = \lVert A\mathbf{x} \rVert^2 \ge 0$이므로 항상 양반정부호이고, $A$의 열이 일차독립일 때 양정부호이다.

예를 들어 $A = \begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}$이면 $A^TA = \begin{pmatrix} 2 & 2 \\ 2 & 2 \end{pmatrix}$이고 $Q(x, y) = 2x^2 + 4xy + 2y^2 = 2(x + y)^2$로 $x + y = 0$인 모든 점에서 $0$이어서 양정부호가 아니라 양반정부호이다.

공분산 행렬과 최소제곱의 $A^TA$가 항상 반정부호인 이유이다.

- <dfn>양정부호 $\iff$ 모든 $\Delta_k > 0$</dfn> ($\Delta_1 > 0, \Delta_2 > 0, \dots, \Delta_n > 0$).
- <dfn>음정부호 $\iff$ $(-1)^k \Delta_k > 0$</dfn> ($\Delta_1 < 0, \Delta_2 > 0, \Delta_3 < 0, \dots$ 교대 부호).

### 극값과 이차곡선 응용

- <dfn>다변수 극값 판정</dfn>: 임계점($\nabla f = \mathbf{0}$)에서 <mark>헤세 행렬</mark>(Hessian) $H$가 양정부호이면 <dfn>극소</dfn>, 음정부호이면 <dfn>극대</dfn>, 부정부호이면 <dfn>안장점(saddle point)</dfn>이다.

극값 판정의 근거는 테일러 전개이다.

임계점 $\mathbf{x}_0$에서 $\nabla f = \mathbf{0}$이므로 $f(\mathbf{x}_0 + \mathbf{h}) \approx f(\mathbf{x}_0) + \tfrac{1}{2}\mathbf{h}^T H \mathbf{h}$이고, 이차형식 $\mathbf{h}^T H\mathbf{h}$의 부호가 주변의 오르내림을 결정한다.

예로 $f(x, y) = x^3 - 3x + y^2$의 임계점은 $f_x = 3x^2 - 3 = 0$, $f_y = 2y = 0$에서 $(1, 0)$, $(-1, 0)$이다. 헤세 행렬은 $H = \begin{pmatrix} 6x & 0 \\ 0 & 2 \end{pmatrix}$이다.

| 임계점 | $H$ | 고윳값 | 판정 | 함숫값 |
|--------|-----|--------|------|--------|
| $(1, 0)$ | $\operatorname{diag}(6, 2)$ | $6, 2$ (모두 양수) | 극소 | $-2$ |
| $(-1, 0)$ | $\operatorname{diag}(-6, 2)$ | $-6, 2$ (부호 혼재) | 안장점 | $2$ |

$H$가 반정부호(고윳값 $0$ 포함)이면 이 방법만으로는 판정할 수 없고 고차 항을 봐야 한다.

- **이차곡선 $a x_1^2 + 2b x_1 x_2 + c x_2^2 = k$ ($k > 0$)**: 주축 정리로 $\lambda_1 y_1^2 + \lambda_2 y_2^2 = k$로 바꿀 때 $\lambda_1, \lambda_2 > 0$이면 <dfn>타원</dfn>, 부호가 반대($\lambda_1 \lambda_2 < 0$)이면 <dfn>쌍곡선</dfn>, 하나가 $0$이면 평행 직선 쌍 또는 포물선(일차항 존재 시)이다.

<p class="source">근거: la-01, 차례 7.1~7.4절(이차형식 기본개념, 대각화, 부호와 극값, 기하학 응용)</p>

## 풀이 예제

### 예제 1: 이차형식의 대각화와 이차곡선 식별

<div class="callout callout--ex" data-label="풀이">

이차곡선 $5x_1^2 - 4x_1 x_2 + 5x_2^2 = 18$의 교차항을 제거하고 도형을 식별하자.

1. 대칭행렬 작성: 교차항 계수 $-4$를 반으로 나누어 $A = \begin{pmatrix} 5 & -2 \\ -2 & 5 \end{pmatrix}$.
2. 고윳값 구하기: $(5-\lambda)^2 - 4 = 0 \Rightarrow (5-\lambda) = \pm 2 \Rightarrow \lambda_1 = 7$, $\lambda_2 = 3$.
3. 정규직교 고유벡터:
   - $\lambda_1 = 7$: $\mathbf{q}_1 = \frac{1}{\sqrt{2}}(1, -1)^T$
   - $\lambda_2 = 3$: $\mathbf{q}_2 = \frac{1}{\sqrt{2}}(1, 1)^T$
   (행렬식 $+1$인 순수 회전이 되도록 $\det(Q) = +1$을 맞추면 $Q = \frac{1}{\sqrt{2}}\begin{pmatrix} 1 & 1 \\ -1 & 1 \end{pmatrix}$, 즉 $-45^\circ$ 회전이다.)
4. 새 좌표계 방정식: $7y_1^2 + 3y_2^2 = 18 \iff \dfrac{y_1^2}{18/7} + \dfrac{y_2^2}{6} = 1$.
5. 두 고윳값이 모두 양수이므로 <mark>양정부호</mark>이며, 도형은 $45^\circ$ 회전된 <mark>타원</mark>이다.

</div>

### 예제 2: 실베스터 판정법으로 $3 \times 3$ 행렬의 정부호성 판별

<div class="callout callout--ex" data-label="풀이">

대칭행렬 $B = \begin{pmatrix} 2 & -1 & 0 \\ -1 & 2 & -1 \\ 0 & -1 & 2 \end{pmatrix}$의 정부호성을 고윳값 계산 없이 실베스터 판정법으로 판별하자.

1. $\Delta_1 = 2 > 0$
2. $\Delta_2 = \det\begin{pmatrix} 2 & -1 \\ -1 & 2 \end{pmatrix} = 4 - 1 = 3 > 0$
3. $\Delta_3 = \det(B) = 2(4-1) - (-1)(-2-0) = 6 - 2 = 4 > 0$

모든 선행 주부분행렬식이 양수이므로 $B$는 양정부호(positive definite)다.

</div>

### 예제 3: 교차항이 있는 이차식의 정부호 판별

<div class="callout callout--ex" data-label="풀이">

$Q(x, y, z) = x^2 + 2y^2 + 3z^2 + 2xy + 2yz$가 양정부호인지 판별하자.

1. 대칭행렬: $A = \begin{pmatrix} 1 & 1 & 0 \\ 1 & 2 & 1 \\ 0 & 1 & 3 \end{pmatrix}$. 교차항 $2xy$의 계수 $2$를 반으로 나눈 $1$이 $a_{12} = a_{21}$에 들어간다.
2. $\Delta_1 = 1 > 0$. $\Delta_2 = 2 - 1 = 1 > 0$. $\Delta_3 = 1(6 - 1) - 1(3 - 0) + 0 = 5 - 3 = 2 > 0$.
3. 세 값이 모두 양수이므로 양정부호이다. $Q(\mathbf{x}) = 0$이면 $\mathbf{x} = \mathbf{0}$뿐이다.
4. 완전제곱으로 확인하면 $Q = (x + y)^2 + (y + z)^2 + 2z^2$이다. 각 항이 $0$ 이상이고 모두 $0$이려면 $z = 0$, $y = 0$, $x = 0$이므로 맞다.

</div>

### 예제 4: 이차곡선의 종류와 축의 길이

<div class="callout callout--ex" data-label="풀이">

$x_1^2 + 6x_1 x_2 + 2x_2^2 = 1$의 도형을 식별하자.

1. 행렬 $A = \begin{pmatrix} 1 & 3 \\ 3 & 2 \end{pmatrix}$, 대각합 $3$, 행렬식 $-7$이므로 특성방정식 $\lambda^2 - 3\lambda - 7 = 0$이고 $\lambda = \dfrac{3 \pm \sqrt{37}}{2}$, 약 $4.54$와 $-1.54$이다.
2. 고윳값의 부호가 반대($\lambda_1\lambda_2 = \det A = -7 < 0$)이므로 쌍곡선이다.
3. 주축 좌표에서 $4.54y_1^2 - 1.54y_2^2 = 1$이고 꼭짓점은 $y_1$축 위에서 $y_1 = \pm 1/\sqrt{4.54} \approx \pm 0.47$이다.
4. 만약 우변이 $-1$이었다면 같은 식이 $y_2$축 위에 꼭짓점을 갖는 쌍곡선이 된다. 타원이면 $\lambda_i > 0$일 때 반축의 길이가 $\sqrt{k/\lambda_i}$이므로 고윳값이 클수록 그 방향의 축이 짧다.

</div>

<aside class="supplement">

보충 설명. 실베스터 판정법은 양정부호와 음정부호 판별에는 매우 빠르지만, 양반정부호(PSD)를 판별할 때는 선행 주부분행렬식만 $\ge 0$인지 보는 것으로는 부족하고 모든 주부분행렬식이 $\ge 0$이어야 한다. 예를 들어 $\operatorname{diag}(0, -1)$은 $\Delta_1 = 0, \Delta_2 = 0$이지만 음반정부호다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **교차항 계수를 반으로 나누지 않는 실수**: $x_1^2 + 6x_1 x_2 + 2x_2^2$의 대칭행렬 비대각 성분은 $6$이 아니라 **$3$**이다($3x_1x_2 + 3x_2x_1 = 6x_1x_2$).
- **음정부호의 실베스터 부호 착각**: 음정부호는 $\Delta_1, \Delta_2, \Delta_3$이 모두 음수인 것이 아니라 **$-, +, -, +$ 교대 부호**다(예: $-I_2$는 $\Delta_1 = -1 < 0$, $\Delta_2 = +1 > 0$).
- **직교행렬 $Q$의 행렬식 부호**: 좌표축의 순수 회전으로 이차곡선을 그리려면 $\det(Q) = +1$이어야 한다. 만약 $\det(Q) = -1$이면 고유벡터 하나의 부호를 뒤집어(예: $\mathbf{q}_2 \to -\mathbf{q}_2$) $\det(Q) = +1$로 맞춘다.
- **반정부호에서 $\Delta_k \ge 0$ 오용**: 선행 주부분행렬식 조건은 엄격한 정부호(PD/ND)에만 바로 적용한다.
- **정부호와 고윳값 부호의 연결 누락**: 대칭행렬 $A$의 모든 고윳값이 양수일 때만 양정부호이다. 대각성분이 모두 양수라는 조건만으로는 부족하다. $\begin{pmatrix} 1 & 3 \\ 3 & 1 \end{pmatrix}$은 대각성분이 양수지만 고윳값이 $4$, $-2$로 <mark>부정부호</mark>이다.
- **헤세 행렬 사용 조건**: 판정 전에 반드시 $\nabla f = \mathbf{0}$인 <mark>임계점</mark>인지 확인한다. 임계점이 아닌 점에서 헤세 행렬로 극값을 논할 수 없다.

</div>

<aside class="supplement">

**보충 설명.** 연습 포인트: (1) 이차식을 대칭행렬 $A$로 변환하고 주축 정리로 표준형 구하기, (2) 실베스터 판정법으로 양정부호/음정부호 판별하기, (3) 2변수 함수의 헤세 행렬을 구해 임계점의 극대/극소/안장점 판정하기를 연습한다.

</aside>

## 핵심 요약

- 모든 이차형식은 교차항 계수를 반으로 나눈 대칭행렬 $A$로 $Q(\mathbf{x}) = \mathbf{x}^T A \mathbf{x}$가 되고, <mark>주축 정리</mark>($\mathbf{x} = Q\mathbf{y}$)로 교차항 없는 $\sum \lambda_i y_i^2$로 대각화된다.
- <mark>양정부호</mark>는 모든 고윳값 $> 0$ (실베스터: 모든 $\Delta_k > 0$), 음정부호는 모든 고윳값 $< 0$ (실베스터: $(-1)^k \Delta_k > 0$)이다.
- 정부호성은 다변수 함수의 <mark>헤세 행렬</mark>로 극값을 판정하고, 이차곡선(타원, 쌍곡선)을 분류하는 데 바로 쓰인다.
