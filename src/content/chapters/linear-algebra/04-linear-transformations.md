---
title: 4 선형변환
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

**범위 안내.** 본 단원은 강의 범위 미확인 상태에서 교재 4장 차례(`la-01`, 4.1~4.3절: 기본개념, 선형변환의 성질, $\mathbb{R}^n$에서 $\mathbb{R}^m$으로의 선형변환)를 기준으로 작성했다.

</aside>

### 선형변환과 핵/치역

벡터공간 $V$에서 $W$로의 함수 $T: V \to W$가 임의의 $\mathbf{u}, \mathbf{v} \in V$와 스칼라 $c$에 대해 다음 두 조건(가법성과 동차성)을 만족하면 **선형변환(linear transformation)**이다.

$$
T(\mathbf{u} + \mathbf{v}) = T(\mathbf{u}) + T(\mathbf{v}), \qquad T(c\mathbf{u}) = c T(\mathbf{u})
$$

선형변환은 항상 $T(\mathbf{0}_V) = \mathbf{0}_W$를 만족하며, 기저벡터들의 함숫값만 알면 전체 공간의 함숫값이 유일하게 결정된다.

- **핵(Kernel / 영공간)**: $\ker(T) = \{\mathbf{v} \in V \mid T(\mathbf{v}) = \mathbf{0}_W\}$ ($V$의 부분공간).
- **치역(Range / Image)**: $\operatorname{Im}(T) = \{T(\mathbf{v}) \mid \mathbf{v} \in V\}$ ($W$의 부분공간).

### 차원 정리와 단사/전사/동형

유한차원 벡터공간 $V$에서 정의된 선형변환 $T: V \to W$는 **차원 정리(Rank-Nullity Theorem)**를 만족한다.

![선형변환 T: V -> W의 핵(Ker T), 치역(Im T) 및 차원 정리 dim(Ker) + dim(Im) = dim(V)](../../../assets/chapters/linear-algebra/04-linear-transformations.svg)

$$
\dim(\ker T) + \dim(\operatorname{Im} T) = \dim(V)
$$

- **단사(일대일) 판별**: $T$가 단사일 필요충분조건은 **$\ker(T) = \{\mathbf{0}\}$** (즉 $\dim(\ker T) = 0$)이다.
- **전사 판별**: $T$가 전사일 필요충분조건은 **$\dim(\operatorname{Im} T) = \dim(W)$**이다.
- **동형사상(Isomorphism)**: 단사이면서 전사인 선형변환. 특히 $\dim(V) = \dim(W) < \infty$이면 "단사 $\Leftrightarrow$ 전사 $\Leftrightarrow$ 전단사(동형)"가 모두 동치다.

### 표준행렬과 기저에 대한 행렬표현

선형변환 $T: \mathbb{R}^n \to \mathbb{R}^m$는 표준기저 $\mathbf{e}_1, \dots, \mathbf{e}_n$의 상을 열벡터로 나열한 $m \times n$ **표준행렬** $A = \begin{bmatrix} T(\mathbf{e}_1) & \cdots & T(\mathbf{e}_n) \end{bmatrix}$에 의해 $T(\mathbf{x}) = A\mathbf{x}$로 유일하게 표현된다. 합성변환 $S \circ T$의 표준행렬은 행렬곱 $[S][T]$다.

선형연산자 $T: V \to V$에 대해 기저 $\mathcal{B}$와 $\mathcal{C}$에 대한 행렬표현을 각각 $[T]_{\mathcal{B}}$, $[T]_{\mathcal{C}}$라 하면, 기저변환 행렬 $P = P_{\mathcal{B} \leftarrow \mathcal{C}}$에 대해 두 행렬은 **닮음(similar)** 관계를 만족한다.

$$
[T]_{\mathcal{C}} = P^{-1} [T]_{\mathcal{B}} P
$$

닮은 두 행렬은 행렬식, 대각합(trace), 계수(rank), 특성다항식, 고윳값이 모두 같다.

<p class="source">근거: la-01, 차례 4.1~4.3절(선형변환 기본개념, 성질, 행렬표현)</p>

## 풀이 예제

### 예제 1: 표준행렬, 핵과 치역, 단사/전사 판별

선형변환 $T: \mathbb{R}^3 \to \mathbb{R}^2$가 $T(x, y, z) = (x + 2y - z,\ 2x + 4y + z)$로 주어졌다.

1. **표준행렬**:
   - $T(\mathbf{e}_1) = (1, 2)^T$, $T(\mathbf{e}_2) = (2, 4)^T$, $T(\mathbf{e}_3) = (-1, 1)^T$.
   - 따라서 $A = \begin{pmatrix} 1 & 2 & -1 \\ 2 & 4 & 1 \end{pmatrix}$.
2. **RREF 계산**:
   - $R_2 \leftarrow R_2 - 2R_1$: $\begin{pmatrix} 1 & 2 & -1 \\ 0 & 0 & 3 \end{pmatrix} \to \begin{pmatrix} 1 & 2 & 0 \\ 0 & 0 & 1 \end{pmatrix}$.
3. **핵(Kernel)**: $x + 2y = 0, z = 0$이므로 $y = t$라 두면 $\ker(T) = \operatorname{span}\{(-2, 1, 0)^T\}$, $\dim(\ker T) = 1$.
4. **치역(Range)**: 피벗이 2개이므로 $\dim(\operatorname{Im} T) = 2 = \dim(\mathbb{R}^2)$, 즉 $\operatorname{Im}(T) = \mathbb{R}^2$.
5. **판정**: $\dim(\ker T) = 1 \neq 0$이므로 **단사는 아니며**, 치역이 $\mathbb{R}^2$ 전체이므로 **전사**다. 차원 정리 검산: $1 + 2 = 3 = \dim(\mathbb{R}^3)$.

### 예제 2: 평면 회전 및 대칭 변환의 합성 행렬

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

<aside class="supplement">

**보충 설명.** 다항식 공간 $P_2$나 행렬 공간 $M_{2\times2}$ 위의 미분/적분/전치 연산도 모두 선형변환이다. 유한차원 공간이라면 기저를 고정해 좌표벡터로 바꾸면 항상 $\mathbb{R}^n \to \mathbb{R}^m$ 행렬 곱셈 문제로 환원된다.

</aside>

## 자주 틀리는 부분

- **평행이동을 선형변환으로 착각**: $T(\mathbf{x}) = \mathbf{x} + \mathbf{b}$ ($\mathbf{b} \neq \mathbf{0}$)는 $T(\mathbf{0}) = \mathbf{b} \neq \mathbf{0}$이므로 선형변환이 아니다(아핀 변환이다).
- **표준행렬 작성 시 행과 열 전치 실수**: $T(\mathbf{e}_j)$는 표준행렬의 $j$번째 **열**에 적어야 한다. 행에 적으면 전치행렬이 되어 틀린다.
- **합성변환의 행렬곱 순서 혼동**: $T_1$을 먼저 적용하고 $T_2$를 나중에 적용하는 변환 $(T_2 \circ T_1)(\mathbf{x}) = T_2(T_1(\mathbf{x}))$의 행렬은 $[T_1][T_2]$가 아니라 **$[T_2][T_1]$**이다.
- **차원 정리 우변을 공역 차원으로 착각**: $\dim(\ker T) + \dim(\operatorname{Im} T)$는 항상 공역 $\dim(W)$가 아니라 **정의역 $\dim(V)$**와 같다.

<aside class="supplement">

**보충 설명.** 연습 포인트: (1) 선형변환 여부 판정(특히 $T(\mathbf{0}) = \mathbf{0}$ 빠른 점검), (2) 표준행렬을 구해 $\ker T$와 $\operatorname{Im} T$의 기저 구하기, (3) 회전/대칭/정사영 변환의 합성 행렬 구하기를 익혀 둔다.

</aside>

## 핵심 요약

- 선형변환은 덧셈과 스칼라곱을 보존하며, $\mathbb{R}^n \to \mathbb{R}^m$ 변환은 표준기저의 상을 열로 모은 표준행렬 $A$로 유일하게 표현된다.
- 차원 정리 $\dim(\ker T) + \dim(\operatorname{Im} T) = \dim V$에 의해 $\ker T = \{\mathbf{0}\}$이면 단사, $\dim(\operatorname{Im} T) = \dim W$이면 전사다.
- 같은 선형연산자의 서로 다른 기저에 대한 행렬표현은 닮음 관계($P^{-1}AP$)를 만족한다.

