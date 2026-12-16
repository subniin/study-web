---
title: 3 벡터공간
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

**범위 안내.** 본 단원은 강의 범위 미확인 상태에서 교재 3장 차례(`la-01`, 3.1~3.13절: 공간벡터, 내적/외적, 벡터공간, 부분공간, 일차독립, 기저/차원, 해공간, 행/열공간, 기저변환, 내적공간, 정규직교화, 최소제곱법)를 기준으로 작성했다.

</aside>

### 벡터공간, 부분공간, 기저와 차원

**벡터공간 $V$**는 벡터 덧셈과 스칼라곱의 10가지 공리를 만족하는 집합이다. 공집합이 아닌 부분집합 $W \subseteq V$가 **부분공간(subspace)**이 되려면 $\mathbf{0} \in W$이고 임의의 $\mathbf{u}, \mathbf{v} \in W$와 스칼라 $c$에 대해 $\mathbf{u}+\mathbf{v} \in W$, $c\mathbf{u} \in W$(선형결합에 닫힘)를 만족해야 한다.

- **일차독립(Linear Independence)**: $c_1\mathbf{v}_1 + \dots + c_k\mathbf{v}_k = \mathbf{0}$의 유일한 해가 $c_1 = \dots = c_k = 0$일 때 일차독립이다.
- **기저(Basis)와 차원(Dimension)**: 일차독립이면서 공간 $V$ 전체를 생성(span)하는 집합이 기저이며, 기저의 원소 개수가 **차원 $\dim(V)$**이다.
- **행공간, 열공간, 영공간**: $m \times n$ 행렬 $A$의 계수(피벗 수)를 $r = \operatorname{rank}(A)$라 하면:
  $$
  \dim(\operatorname{Row}(A)) = \dim(\operatorname{Col}(A)) = r, \qquad \dim(\operatorname{Null}(A)) = n - r
  $$
  이것이 **계수-퇴화차수 정리** $\operatorname{rank}(A) + \operatorname{nullity}(A) = n$이다.

### 좌표벡터와 기저변환

순서기저 $\mathcal{B} = \{\mathbf{b}_1, \dots, \mathbf{b}_n\}$에 대해 $\mathbf{v} = c_1\mathbf{b}_1 + \dots + c_n\mathbf{b}_n$이면 $[\mathbf{v}]_{\mathcal{B}} = (c_1, \dots, c_n)^T$가 좌표벡터다. 기저 $\mathcal{B}$에서 기저 $\mathcal{C}$로의 **전이행렬(기저변환 행렬)** $P_{\mathcal{C} \leftarrow \mathcal{B}} = \begin{bmatrix} [\mathbf{b}_1]_{\mathcal{C}} & \cdots & [\mathbf{b}_n]_{\mathcal{C}} \end{bmatrix}$은 $[\mathbf{v}]_{\mathcal{C}} = P_{\mathcal{C} \leftarrow \mathcal{B}} [\mathbf{v}]_{\mathcal{B}}$를 만족한다.

### 내적공간, 그람-슈미트 정규직교화, 최소제곱법

일차독립인 기저 $\{\mathbf{v}_1, \dots, \mathbf{v}_k\}$로부터 직교기저 $\{\mathbf{w}_1, \dots, \mathbf{w}_k\}$와 정규직교기저 $\{\mathbf{u}_1, \dots, \mathbf{u}_k\}$를 차례로 구성하는 절차가 **그람-슈미트(Gram-Schmidt) 과정**이다.

![벡터공간 기저·차원, 그람-슈미트(Gram-Schmidt) 직교 투영 과정 및 최소제곱법 정규방정식](../../../assets/chapters/linear-algebra/03-vector-spaces.svg)

$$
\begin{aligned}
\mathbf{w}_1 &= \mathbf{v}_1, \qquad \mathbf{u}_1 = \frac{\mathbf{w}_1}{\|\mathbf{w}_1\|} \\
\mathbf{w}_j &= \mathbf{v}_j - \sum_{i=1}^{j-1} \frac{\langle \mathbf{v}_j, \mathbf{w}_i \rangle}{\langle \mathbf{w}_i, \mathbf{w}_i \rangle} \mathbf{w}_i \\
\mathbf{u}_j &= \frac{\mathbf{w}_j}{\|\mathbf{w}_j\|}
\end{aligned}
$$

해가 없는 과결정 연립방정식 $A\mathbf{x} = \mathbf{b}$에서 오차 노름 $\|A\mathbf{x} - \mathbf{b}\|_2$를 최소화하는 **최소제곱해 $\hat{\mathbf{x}}$**는 $\mathbf{b}$를 열공간 $\operatorname{Col}(A)$에 정사영하는 조건 $A^T(A\hat{\mathbf{x}} - \mathbf{b}) = \mathbf{0}$, 즉 **정규방정식(Normal Equation)**을 풀어 구한다.

$$
A^T A \hat{\mathbf{x}} = A^T \mathbf{b}
$$

<p class="source">근거: la-01, 차례 3.1~3.13절(벡터공간, 부분공간, 일차독립, 기저/차원, 해공간, 행/열공간, 기저변환, 정규직교화, 최소제곱법)</p>

## 풀이 예제

### 예제 1: 그람-슈미트 정규직교화

$\mathbb{R}^3$의 두 벡터 $\mathbf{v}_1 = (1, 1, 0)^T$, $\mathbf{v}_2 = (2, 0, 1)^T$로 생성되는 부분공간의 정규직교기저를 구하자.

1. $\mathbf{w}_1 = \mathbf{v}_1 = (1, 1, 0)^T$, 노름 $\|\mathbf{w}_1\| = \sqrt{2} \Rightarrow \mathbf{u}_1 = \left(\frac{1}{\sqrt{2}}, \frac{1}{\sqrt{2}}, 0\right)^T$.
2. 내적 계산: $\langle \mathbf{v}_2, \mathbf{w}_1 \rangle = 2\cdot1 + 0\cdot1 + 1\cdot0 = 2$, $\langle \mathbf{w}_1, \mathbf{w}_1 \rangle = 2$.
3. 정사영 성분 제거:
   $$
   \mathbf{w}_2 = \mathbf{v}_2 - \frac{2}{2}\mathbf{w}_1 = \begin{pmatrix} 2 \\ 0 \\ 1 \end{pmatrix} - \begin{pmatrix} 1 \\ 1 \\ 0 \end{pmatrix} = \begin{pmatrix} 1 \\ -1 \\ 1 \end{pmatrix}
   $$
4. 정규화: $\|\mathbf{w}_2\| = \sqrt{1+1+1} = \sqrt{3} \Rightarrow \mathbf{u}_2 = \left(\frac{1}{\sqrt{3}}, -\frac{1}{\sqrt{3}}, \frac{1}{\sqrt{3}}\right)^T$.
5. 검산: $\langle \mathbf{u}_1, \mathbf{u}_2 \rangle = \frac{1-1+0}{\sqrt{6}} = 0$, $\|\mathbf{u}_1\| = \|\mathbf{u}_2\| = 1$로 정확하다.

### 예제 2: 최소제곱법으로 어림직선 구하기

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

<aside class="supplement">

**보충 설명.** 최소제곱해의 핵심 검산법은 잔차 $\mathbf{r} = \mathbf{b} - A\hat{\mathbf{x}}$가 $A$의 모든 열과 직교하는지($A^T \mathbf{r} = \mathbf{0}$) 확인하는 것이다. 위 예제에서 $(1,1,1)\cdot(-1,2,-1)/6 = 0$이고 $(0,1,2)\cdot(-1,2,-1)/6 = 0$으로 정확히 직교한다.

</aside>

## 자주 틀리는 부분

- **열공간의 기저를 RREF 열에서 고르는 실수**: 기본행연산은 행공간은 보존하지만 **열공간은 바꾼다**. 따라서 열공간의 기저는 RREF의 피벗 열 위치에 해당하는 **원래 행렬 $A$의 열들**을 가져와야 한다.
- **부분공간 판별에서 $\mathbf{0}$ 누락**: $x + y = 1$ 같은 평면은 원점 $(0, 0)$을 지나지 않으므로 부분공간이 아니다. 먼저 영벡터 포함 여부부터 확인한다.
- **정규직교화에서 $\mathbf{w}_i$ 대신 원래 $\mathbf{v}_i$에 정사영**: 그람-슈미트 식에서는 반드시 앞서 직교화해 둔 $\mathbf{w}_1, \dots, \mathbf{w}_{j-1}$(또는 $\mathbf{u}_1, \dots, \mathbf{u}_{j-1}$)에 대해 정사영을 빼야 한다.
- **기저변환 행렬 방향 반전**: $P_{\mathcal{C} \leftarrow \mathcal{B}}$의 열은 "$\mathcal{B}$의 기저벡터를 $\mathcal{C}$ 좌표로 쓴 것"이다. 표준기저 $\mathcal{E}$로 바꿀 때는 $P_{\mathcal{E} \leftarrow \mathcal{B}} = [\mathbf{b}_1 \dots \mathbf{b}_n]$이고, 반대 방향은 그 역행렬 $P_{\mathcal{B} \leftarrow \mathcal{E}} = P_{\mathcal{E} \leftarrow \mathcal{B}}^{-1}$이다.

<aside class="supplement">

**보충 설명.** 연습 포인트: (1) $3\times5$ 행렬의 행공간/열공간/영공간 기저와 차원 구하기, (2) 3개 벡터의 그람-슈미트 정규직교화, (3) 3~4개 데이터 점에 대한 최소제곱 어림직선 구하기를 검산과 함께 반복 연습한다.

</aside>

## 핵심 요약

- $m \times n$ 행렬 $A$에서 행공간과 열공간의 차원은 모두 $\operatorname{rank}(A)=r$이고 영공간의 차원은 $n - r$이며, 열공간 기저는 반드시 원래 행렬 $A$의 피벗 열에서 뽑는다.
- 그람-슈미트 과정은 이전 직교벡터들로의 정사영을 차례로 빼서 정규직교기저를 구성한다.
- 최소제곱해는 정규방정식 $A^T A \hat{\mathbf{x}} = A^T \mathbf{b}$의 해이며, 잔차가 열공간에 직교한다.

