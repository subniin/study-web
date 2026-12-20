---
title: 선형변환
subject: linear-algebra
order: 4
summary: 선형변환의 정의와 핵(Kernel)/치역(Range), 차원 정리와 단사/전사/동형 판별, 표준행렬과 일반 기저에 대한 행렬표현 및 닮음 관계를 정리한다.
coverage: supplement
sources:
  - { id: la-01, pages: "175-204" }
---

## 이 단원에서 배울 것

- 두 벡터공간 사이의 사상 $T: V \to W$가 선형변환인지 판별하고 핵($\ker T$)과 치역($\operatorname{Im} T$)을 구할 수 있다.
- 선형변환의 차원 정리($\dim(\ker T) + \dim(\operatorname{Im} T) = \dim V$)를 이용해 단사, 전사, 동형 사상을 판정할 수 있다.
- $\mathbb{R}^n \to \mathbb{R}^m$ 선형변환의 표준행렬 $[T]$와 일반 기저에 대한 행렬표현 $[T]_{\mathcal{B}}$, 기저 변화에 따른 닮음($B = P^{-1}AP$)을 계산할 수 있다.

## 핵심 개념: 선형변환, 핵과 치역, 행렬표현

<aside class="supplement">

**범위 안내.** 강의에서 어디까지 다뤘는지는 확인되지 않았다. 교재 4장 차례(`la-01`, 4.1~4.3절: 기본개념, 선형변환의 성질, $\mathbb{R}^n$에서 $\mathbb{R}^m$으로의 선형변환)에 맞춰 썼다.

</aside>

### 선형변환과 핵/치역

벡터공간 $V$에서 $W$로의 함수 $T: V \to W$가 임의의 $\mathbf{u}, \mathbf{v} \in V$와 스칼라 $c$에 대해 다음 두 조건(가법성과 동차성)을 만족하면 <dfn>선형변환(linear transformation)</dfn>이다.

**왜 선형변환인가.** 선형변환은 "벡터의 덧셈과 상수배라는 공간의 구조를 깨뜨리지 않는 함수"이다. 이 제약 덕분에 기저벡터에서 $T$가 하는 일만 알면 모든 벡터에서 $T$가 하는 일이 결정된다. 그래서 입력이 아무리 많아도, 그 함수는 열벡터 몇 개, 곧 행렬 하나로 요약된다.

컴퓨터 그래픽스의 회전, 확대, 투영, 신경망의 한 층, 신호 처리의 필터가 모두 이 틀 안에 있다. 선형인지 빠르게 점검하는 법은 $T(\mathbf{0}) = \mathbf{0}$이 아니면 즉시 탈락이고, 통과하면 두 조건을 확인하는 것이다.

| 사상 $T$ | 선형? | 이유 |
|----------|-------|------|
| $T(x, y) = (x + y, x - y)$ | 예 | 각 성분이 $x, y$의 일차식 |
| $T(x, y) = (x + 1, y)$ | 아니오 | $T(\mathbf{0}) = (1, 0) \ne \mathbf{0}$ |
| $T(x, y) = (xy, x)$ | 아니오 | $T(2\mathbf{v}) \ne 2T(\mathbf{v})$ (곱항 때문) |
| $T(x, y) = (\lvert x \rvert, y)$ | 아니오 | $T(-\mathbf{e}_1) \ne -T(\mathbf{e}_1)$ |
| $T(p) = p'$ (다항식 미분) | 예 | 미분은 덧셈과 상수배를 보존 |
| $T(A) = A^T$ (행렬 전치) | 예 | $(A + B)^T = A^T + B^T$ |

<div class="callout callout--key" data-label="공식">

핵과 치역은 표준행렬의 영공간과 열공간과 같다. $\ker T = \operatorname{Null}(A)$이고 $\operatorname{Im} T = \operatorname{Col}(A)$이므로 앞 단원에서 배운 방법으로 모두 계산한다. 차원 정리는 곧 $\operatorname{rank}(A) + \operatorname{nullity}(A) = n$이다.

$$
T(\mathbf{u} + \mathbf{v}) = T(\mathbf{u}) + T(\mathbf{v}), \qquad T(c\mathbf{u}) = c T(\mathbf{u})
$$

</div>

선형변환은 항상 $T(\mathbf{0}_V) = \mathbf{0}_W$를 만족하며, 기저벡터들의 함숫값만 알면 전체 공간의 함숫값이 유일하게 결정된다.

- <dfn>핵(Kernel / 영공간)</dfn>: $\ker(T) = \{\mathbf{v} \in V \mid T(\mathbf{v}) = \mathbf{0}_W\}$ ($V$의 부분공간).
- <dfn>치역(Range / Image)</dfn>: $\operatorname{Im}(T) = \{T(\mathbf{v}) \mid \mathbf{v} \in V\}$ ($W$의 부분공간).

### 차원 정리와 단사/전사/동형

유한차원 벡터공간 $V$에서 정의된 선형변환 $T: V \to W$는 <dfn>차원 정리(Rank-Nullity Theorem)</dfn>를 만족한다.

<figure class="viz" data-viz="graph">
<p class="viz-title">그림. 전단 T(x) = [[1, 1], [0, 1]]x가 정사각형을 기울이는 모습</p>
<div class="viz-stage viz-plot">
<svg viewBox="0 0 400 256" role="img" aria-labelledby="v1-t" aria-describedby="v1-d" focusable="false">
<title id="v1-t">단위 정사각형이 평행사변형으로 기울어진다</title>
<desc id="v1-d">단위 정사각형의 꼭짓점 (0,0), (1,0), (1,1), (0,1)이 (0,0), (1,0), (2,1), (1,1)로 옮겨진다. 아래 변은 그대로고 윗변이 오른쪽으로 밀려 평행사변형이 되며 넓이는 같다.</desc>
<line class="g-grid" x1="40" y1="216" x2="388" y2="216"/>
<line class="g-grid" x1="40" y1="73.1" x2="388" y2="73.1"/>
<polyline class="g-axis" points="40,16 40,216 388,216"/>
<polyline class="g-ref" points="40,216 185,216 185,73.1 40,73.1 40,216"/>
<polyline class="g-s1" points="40,216 185,216 330,73.1 185,73.1 40,216"/>
<text class="g-tick" x="34" y="220" text-anchor="end">0</text>
<text class="g-tick" x="34" y="77.1" text-anchor="end">1</text>
<text class="g-tick" x="40" y="236" text-anchor="middle">0</text>
<text class="g-tick" x="185" y="236" text-anchor="middle">1</text>
<text class="g-tick" x="330" y="236" text-anchor="middle">2</text>
<text class="g-label" x="46" y="10">y</text>
<text class="g-label" x="388" y="254" text-anchor="end">x</text>
</svg>
<ul class="viz-legend">
<li><i class="ref"></i>원래</li>
<li><i class=""></i>T 적용 후</li>
</ul>
</div>
<details>
<summary>그래프 값을 표로 보기</summary>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th>꼭짓점</th><th>(0,0)</th><th>(1,0)</th><th>(1,1)</th><th>(0,1)</th></tr></thead><tbody><tr><th>T 적용 후</th><td>(0,0)</td><td>(1,0)</td><td>(2,1)</td><td>(1,1)</td></tr></tbody></table></div>
</details>
<figcaption>표준행렬의 j열은 T(e_j)다. 직선과 원점은 직선과 원점으로 가므로 선형이다. 정의역의 차원은 dim Ker T + dim Im T(차원 정리)다.</figcaption>
</figure>

<div class="callout callout--key" data-label="공식">

$$
\dim(\ker T) + \dim(\operatorname{Im} T) = \dim(V)
$$

</div>

- <dfn>단사(일대일) 판별</dfn>: $T$가 단사일 필요충분조건은 <dfn>$\ker(T) = \{\mathbf{0}\}$</dfn> (즉 $\dim(\ker T) = 0$)이다.
- <dfn>전사 판별</dfn>: $T$가 전사일 필요충분조건은 <dfn>$\dim(\operatorname{Im} T) = \dim(W)$</dfn>이다.
- <dfn>동형사상(Isomorphism)</dfn>: 단사이면서 전사인 선형변환. 특히 $\dim(V) = \dim(W) < \infty$이면 "단사 $\Leftrightarrow$ 전사 $\Leftrightarrow$ 전단사(동형)"가 모두 동치다.

### 표준행렬과 기저에 대한 행렬표현

선형변환 $T: \mathbb{R}^n \to \mathbb{R}^m$는 표준기저 $\mathbf{e}_1, \dots, \mathbf{e}_n$의 상을 열벡터로 나열한 $m \times n$ <mark>표준행렬</mark> $A = \begin{bmatrix} T(\mathbf{e}_1) & \cdots & T(\mathbf{e}_n) \end{bmatrix}$에 의해 $T(\mathbf{x}) = A\mathbf{x}$로 유일하게 표현된다.

합성변환 $S \circ T$의 표준행렬은 행렬곱 $[S][T]$다.

평면 $\mathbb{R}^2$에서 자주 쓰는 변환의 표준행렬을 외워 두면 합성 계산이 빨라진다.

| 변환 | 표준행렬 | $\det$ | 가역? |
|------|----------|--------|-------|
| 반시계 회전 $\theta$ | $\begin{pmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{pmatrix}$ | $1$ | 예 (역은 $-\theta$ 회전) |
| $x$축 대칭 | $\begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}$ | $-1$ | 예 (자기 자신) |
| 직선 $y = x$ 대칭 | $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$ | $-1$ | 예 |
| 확대 $k$배 | $\begin{pmatrix} k & 0 \\ 0 & k \end{pmatrix}$ | $k^2$ | $k \ne 0$이면 예 |
| 전단(shear) | $\begin{pmatrix} 1 & k \\ 0 & 1 \end{pmatrix}$ | $1$ | 예 |
| $x$축으로 정사영 | $\begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix}$ | $0$ | 아니오 |

행렬식의 의미는 넓이 배율이다. 회전과 전단은 넓이를 바꾸지 않고($\det = 1$), 대칭은 방향을 뒤집으며($\det = -1$), 정사영은 평면을 직선으로 눌러 넓이를 $0$으로 만든다. 정사영이 가역이 아닌 이유가 기하로 보인다.

<div class="callout callout--key" data-label="공식">

선형연산자 $T: V \to V$에 대해 기저 $\mathcal{B}$와 $\mathcal{C}$에 대한 행렬표현을 각각 $[T]_{\mathcal{B}}$, $[T]_{\mathcal{C}}$라 하면, 기저변환 행렬 $P = P_{\mathcal{B} \leftarrow \mathcal{C}}$에 대해 두 행렬은 <dfn>닮음(similar)</dfn> 관계를 만족한다.

$$
[T]_{\mathcal{C}} = P^{-1} [T]_{\mathcal{B}} P
$$

</div>

닮은 두 행렬은 행렬식, 대각합(trace), 계수(rank), 특성다항식, 고윳값이 모두 같다.

닮음 변환의 의미를 구체적으로 보자. $T(x, y) = (3x + y, x + 3y)$의 표준행렬은 $A = \begin{pmatrix} 3 & 1 \\ 1 & 3 \end{pmatrix}$이다. 기저를 $\mathcal{B} = \{(1, 1)^T, (1, -1)^T\}$로 바꾸면 다음과 같다.

$$
\begin{aligned}
T(1, 1) &= (4, 4) = 4(1, 1) + 0(1, -1) \\
T(1, -1) &= (2, -2) = 0(1, 1) + 2(1, -1)
\end{aligned}
$$

각 기저벡터의 상을 $\mathcal{B}$ 좌표로 쓴 열을 모으면 $[T]_{\mathcal{B}} = \begin{pmatrix} 4 & 0 \\ 0 & 2 \end{pmatrix}$로 대각행렬이 된다.

$P = \begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}$이면 $P^{-1}AP = \tfrac{1}{2}\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}\begin{pmatrix} 4 & 2 \\ 4 & -2 \end{pmatrix} = \begin{pmatrix} 4 & 0 \\ 0 & 2 \end{pmatrix}$으로 확인된다.

같은 변환이지만 기저를 잘 고르면 행렬이 간단해지고, 그 최선의 기저가 다음 단원의 고유벡터이다.

<p class="source">근거: la-01, 차례 4.1~4.3절(선형변환 기본개념, 성질, 행렬표현)</p>

## 풀이 예제

### 예제 1: 표준행렬, 핵과 치역, 단사/전사 판별

<div class="callout callout--ex" data-label="풀이">

선형변환 $T: \mathbb{R}^3 \to \mathbb{R}^2$가 $T(x, y, z) = (x + 2y - z,\ 2x + 4y + z)$로 주어졌다.

1. 표준행렬:
   - $T(\mathbf{e}_1) = (1, 2)^T$, $T(\mathbf{e}_2) = (2, 4)^T$, $T(\mathbf{e}_3) = (-1, 1)^T$.
   - 따라서 $A = \begin{pmatrix} 1 & 2 & -1 \\ 2 & 4 & 1 \end{pmatrix}$.
2. RREF 계산:
   - $R_2 \leftarrow R_2 - 2R_1$: $\begin{pmatrix} 1 & 2 & -1 \\ 0 & 0 & 3 \end{pmatrix} \to \begin{pmatrix} 1 & 2 & 0 \\ 0 & 0 & 1 \end{pmatrix}$.
3. 핵(Kernel): $x + 2y = 0, z = 0$이므로 $y = t$라 두면 $\ker(T) = \operatorname{span}\{(-2, 1, 0)^T\}$, $\dim(\ker T) = 1$.
4. 치역(Range): 피벗이 2개이므로 $\dim(\operatorname{Im} T) = 2 = \dim(\mathbb{R}^2)$, 즉 $\operatorname{Im}(T) = \mathbb{R}^2$.
5. 판정: $\dim(\ker T) = 1 \neq 0$이므로 <mark>단사</mark>는 아니며, 치역이 $\mathbb{R}^2$ 전체이므로 <mark>전사</mark>다. 차원 정리 검산: $1 + 2 = 3 = \dim(\mathbb{R}^3)$.

</div>

### 예제 2: 평면 회전 및 대칭 변환의 합성 행렬

<div class="callout callout--ex" data-label="풀이">

$\mathbb{R}^2$에서 원점 중심 반시계 방향 $90^\circ$ 회전($T_1$)을 먼저 적용한 뒤 $x$축 대칭($T_2$)을 적용하는 합성변환 $T_2 \circ T_1$의 표준행렬을 구하자.

1. $90^\circ$ 회전 행렬: $R_{90^\circ} = \begin{pmatrix} \cos 90^\circ & -\sin 90^\circ \\ \sin 90^\circ & \cos 90^\circ \end{pmatrix} = \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$.
2. $x$축 대칭 행렬: $S_x = \begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}$.
3. 합성 순서($T_1$ 먼저, $T_2$ 나중)에 맞춰 왼쪽에 $S_x$를 곱한다:
   $$
   \begin{aligned}
   [T_2 \circ T_1] &= S_x R_{90^\circ} \\
   &= \begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix} = \begin{pmatrix} 0 & -1 \\ -1 & 0 \end{pmatrix}
   \end{aligned}
   $$
   검산: 점 $(2, 1)$을 $90^\circ$ 회전하면 $(-1, 2)$, 이를 $x$축 대칭하면 $(-1, -2)$다. 행렬곱 $\begin{pmatrix} 0 & -1 \\ -1 & 0 \end{pmatrix}\begin{pmatrix} 2 \\ 1 \end{pmatrix} = \begin{pmatrix} -1 \\ -2 \end{pmatrix}$와 일치한다(직선 $y = -x$ 대칭).

</div>

### 예제 3: 직선으로의 정사영 변환

<div class="callout callout--ex" data-label="풀이">

직선 $y = x$로의 정사영 $T$의 표준행렬과 핵, 치역을 구하자. 직선의 방향벡터는 $\mathbf{u} = (1, 1)^T$이다.

1. 정사영 공식 $T(\mathbf{x}) = \dfrac{\mathbf{u} \cdot \mathbf{x}}{\mathbf{u} \cdot \mathbf{u}}\mathbf{u} = \dfrac{x + y}{2}(1, 1)$이다.
2. $T(\mathbf{e}_1) = (\tfrac{1}{2}, \tfrac{1}{2})$, $T(\mathbf{e}_2) = (\tfrac{1}{2}, \tfrac{1}{2})$이므로 $A = \tfrac{1}{2}\begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}$.
3. 핵은 $x + y = 0$인 점들, 곧 $\ker T = \operatorname{span}\{(1, -1)\}$이고 치역은 직선 $y = x$ 자체, $\operatorname{Im} T = \operatorname{span}\{(1, 1)\}$.
4. 차원 정리: $1 + 1 = 2$. 핵이 $\{\mathbf{0}\}$이 아니므로 단사가 아니고, 치역이 $\mathbb{R}^2$ 전체가 아니므로 전사도 아니다. $A^2 = A$인 것도 확인되는데, 정사영을 두 번 해도 한 번 한 것과 같기 때문이다.

</div>

### 예제 4: 다항식 미분의 행렬표현

<div class="callout callout--ex" data-label="풀이">

$P_2$(차수 $2$ 이하 다항식)에서 미분 $D(a + bx + cx^2) = b + 2cx$를 기저 $\{1, x, x^2\}$로 표현하자.

1. $D(1) = 0$이므로 좌표 $(0, 0, 0)$. $D(x) = 1$이므로 $(1, 0, 0)$. $D(x^2) = 2x$이므로 $(0, 2, 0)$.
2. 이를 열로 놓으면 $[D] = \begin{pmatrix} 0 & 1 & 0 \\ 0 & 0 & 2 \\ 0 & 0 & 0 \end{pmatrix}$이다.
3. 핵은 상수 다항식(차원 $1$), 치역은 $\{b + 2cx\}$인 $P_1$(차원 $2$). $1 + 2 = 3 = \dim P_2$이다.
4. $D$는 $P_2$에서 $P_2$로 가는 연산자로 보면 전사가 아니다($x^2$ 항을 만들 수 없음). 모든 상수 다항식이 $0$으로 가므로 단사도 아니다.

</div>

<aside class="supplement">

보충 설명. 다항식 공간 $P_2$나 행렬 공간 $M_{2\times2}$ 위의 미분/적분/전치 연산도 모두 선형변환이다. 유한차원 공간이라면 기저를 고정해 좌표벡터로 바꾸면 항상 $\mathbb{R}^n \to \mathbb{R}^m$ 행렬 곱셈 문제로 환원된다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **평행이동을 선형변환으로 착각**: $T(\mathbf{x}) = \mathbf{x} + \mathbf{b}$ ($\mathbf{b} \neq \mathbf{0}$)는 $T(\mathbf{0}) = \mathbf{b} \neq \mathbf{0}$이므로 선형변환이 아니다(<mark>아핀 변환</mark>이다).
- **표준행렬 작성 시 행과 열 전치 실수**: $T(\mathbf{e}_j)$는 표준행렬의 $j$번째 **열**에 적어야 한다. 행에 적으면 전치행렬이 되어 틀린다.
- **합성변환의 행렬곱 순서 혼동**: $T_1$을 먼저 적용하고 $T_2$를 나중에 적용하는 변환 $(T_2 \circ T_1)(\mathbf{x}) = T_2(T_1(\mathbf{x}))$의 행렬은 $[T_1][T_2]$가 아니라 **$[T_2][T_1]$**이다.
- **차원 정리 우변을 공역 차원으로 착각**: $\dim(\ker T) + \dim(\operatorname{Im} T)$는 항상 공역 $\dim(W)$가 아니라 **<mark>정의역</mark> $\dim(V)$**와 같다.
- **핵과 치역을 같은 공간에서 찾기**: 핵은 정의역 $V$의 부분공간이고 치역은 공역 $W$의 부분공간이다. 표준행렬로는 핵이 $\mathbb{R}^n$의 벡터, 치역이 $\mathbb{R}^m$의 벡터이다.
- **회전 행렬의 방향**: $\begin{pmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{pmatrix}$는 반시계 방향이다. 부호 위치를 바꾸면 시계 방향이 된다.
- **닮은 행렬이면 같은 행렬이라는 착각**: 닮은 행렬은 같은 변환의 다른 기저 표현이므로 고윳값, 행렬식, 대각합은 같지만 성분은 다르다.

</div>

<aside class="supplement">

**보충 설명.** 연습 포인트: (1) 선형변환 여부 판정(특히 $T(\mathbf{0}) = \mathbf{0}$ 빠른 점검), (2) 표준행렬을 구해 $\ker T$와 $\operatorname{Im} T$의 기저 구하기, (3) 회전/대칭/정사영 변환의 합성 행렬 구하기를 익혀 둔다.

</aside>

## 핵심 요약

- 선형변환은 덧셈과 스칼라곱을 보존하며, $\mathbb{R}^n \to \mathbb{R}^m$ 변환은 표준기저의 상을 열로 모은 <mark>표준행렬</mark> $A$로 유일하게 표현된다.
- 차원 정리 $\dim(\ker T) + \dim(\operatorname{Im} T) = \dim V$에서 $\ker T = \{\mathbf{0}\}$이면 <mark>단사</mark>, $\dim(\operatorname{Im} T) = \dim W$이면 전사다.
- 같은 선형연산자를 서로 다른 기저로 적으면 <mark>닮음</mark> 관계($P^{-1}AP$)가 된다.
