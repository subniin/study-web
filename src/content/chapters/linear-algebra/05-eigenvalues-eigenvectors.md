---
title: 5 고윳값과 고유벡터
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

**범위 안내.** 본 단원은 강의 범위 미확인 상태에서 교재 5장 차례(`la-01`, 5.1~5.4절: 고윳값과 고유벡터, 행렬의 대각화, 대칭행렬의 대각화, 대각화의 응용)를 기준으로 작성했다.

</aside>

### 고윳값과 고유벡터

$n \times n$ 행렬 $A$에 대해 **0이 아닌 벡터** $\mathbf{v} \neq \mathbf{0}$와 스칼라 $\lambda$가 다음을 만족할 때 $\lambda$를 고윳값, $\mathbf{v}$를 고유벡터라 한다.

$$
A\mathbf{v} = \lambda \mathbf{v} \iff (A - \lambda I)\mathbf{v} = \mathbf{0}
$$

비자명해 $\mathbf{v} \neq \mathbf{0}$이 존재할 필요충분조건은 **특성방정식** $\det(A - \lambda I) = 0$이다. 핵심 검산 성질 두 가지는 항상 기억해 둔다.
- 모든 고윳값의 **합** = 대각합 $\operatorname{tr}(A) = \sum_{i=1}^n a_{ii}$.
- 모든 고윳값의 **곱** = 행렬식 $\det(A)$.

### 행렬의 대각화와 중복도

가역행렬 $P$와 대각행렬 $D$가 존재해 $P^{-1} A P = D$가 될 때 $A$를 **대각화 가능(diagonalizable)**이라 한다.
- **필요충분조건**: $A$가 일차독립인 고유벡터를 정확히 $n$개 가진다. 즉 모든 고윳값 $\lambda$에 대해 **기하적 중복도($\dim \ker(A - \lambda I)$) = 대수적 중복도(특성다항식의 근의 중복도)**여야 한다.
- **충분조건**: $n$개의 고윳값이 모두 서로 다르면 항상 대각화 가능하다.
- **응용**: $A = P D P^{-1}$이면 거듭제곱이 $A^k = P D^k P^{-1}$로 단순화되며, 대각행렬 $D^k$는 대각성분만 $k$제곱하면 된다. 연립미분방정식 $\mathbf{y}' = A\mathbf{y}$ 역시 $\mathbf{z} = P^{-1}\mathbf{y}$로 변수 변환하면 독립된 1차 방정식 $z_i' = \lambda_i z_i$로 분리된다.

![고유벡터 기하적 의미(Av = λv 방향 보존), 대각화 A = P D P^-1 및 대칭행렬 직교대각화](../../../assets/chapters/linear-algebra/05-eigenvalues-eigenvectors.svg)

### 실대칭행렬의 직교대각화 (스펙트럼 정리)

실수 대칭행렬($A^T = A$)은 매우 강력한 성질을 가진다.
1. 모든 고윳값이 **실수**다.
2. 서로 다른 고윳값에 대응하는 고유벡터들은 **자동으로 서로 직교**한다.
3. 중복 고윳값이 있더라도 항상 기하적 중복도와 대수적 중복도가 같으므로 **항상 직교대각화 가능**하다($Q^T Q = I$인 직교행렬 $Q$에 대해 $Q^T A Q = D$, 즉 $A = Q D Q^T$).

<p class="source">근거: la-01, 차례 5.1~5.4절(고윳값/고유벡터, 행렬의 대각화, 대칭행렬의 대각화, 대각화의 응용)</p>

## 풀이 예제

### 예제 1: $2 \times 2$ 행렬의 대각화와 $A^5$ 계산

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

### 예제 2: 실대칭행렬의 직교대각화

대칭행렬 $S = \begin{pmatrix} 2 & 2 \\ 2 & -1 \end{pmatrix}$을 직교대각화하자.

1. 특성방정식: $(2-\lambda)(-1-\lambda) - 4 = \lambda^2 - \lambda - 6 = (\lambda - 3)(\lambda + 2) = 0 \Rightarrow \lambda_1 = 3, \lambda_2 = -2$.
2. 고유벡터:
   - $\lambda_1 = 3$: $\begin{pmatrix} -1 & 2 \\ 2 & -4 \end{pmatrix}\mathbf{v} = \mathbf{0} \Rightarrow \mathbf{v}_1 = (2, 1)^T$, 정규화 $\mathbf{q}_1 = \frac{1}{\sqrt{5}}(2, 1)^T$.
   - $\lambda_2 = -2$: $\begin{pmatrix} 4 & 2 \\ 2 & 1 \end{pmatrix}\mathbf{v} = \mathbf{0} \Rightarrow \mathbf{v}_2 = (-1, 2)^T$, 정규화 $\mathbf{q}_2 = \frac{1}{\sqrt{5}}(-1, 2)^T$.
3. 내적 확인: $\mathbf{q}_1^T \mathbf{q}_2 = (-2+2)/5 = 0$으로 직교한다. 따라서 $Q = \frac{1}{\sqrt{5}}\begin{pmatrix} 2 & -1 \\ 1 & 2 \end{pmatrix}$, $D = \begin{pmatrix} 3 & 0 \\ 0 & -2 \end{pmatrix}$이며 $Q^T S Q = D$가 성립한다.

<aside class="supplement">

**보충 설명.** $3 \times 3$ 대칭행렬에서 2중근 고윳값이 나오면, 그 2차원 고유공간 안에서 구한 두 고유벡터가 서로 직교하지 않을 수 있다. 이때는 그 고유공간 내부에서 그람-슈미트 정규직교화를 한 번 적용한 뒤 $Q$의 열로 넣으면 완벽한 직교행렬 $Q$를 얻는다.

</aside>

## 자주 틀리는 부분

- **고유벡터로 영벡터 $\mathbf{0}$을 허용하는 실수**: 정의상 고유벡터는 반드시 $\mathbf{v} \neq \mathbf{0}$이어야 한다(단, 고윳값 $\lambda = 0$은 허용되며 이는 $\det(A) = 0$과 동치다).
- **$P$의 열 순서와 $D$의 대각성분 순서 불일치**: $P = [\mathbf{v}_1 \ \mathbf{v}_2]$로 두었으면 $D$의 $(1,1)$ 성분은 $\mathbf{v}_1$의 고윳값 $\lambda_1$, $(2,2)$ 성분은 $\mathbf{v}_2$의 고윳값 $\lambda_2$여야 한다.
- **중근이 있으면 무조건 대각화 불가능하다는 오해**: 단위행렬 $I_2$는 $\lambda = 1$이 2중근이지만 기하적 중복도도 2이므로 이미 대각행렬이다. 반면 $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$은 대수적 중복도 2, 기하적 중복도 1이라 대각화 불가능하다.
- **직교대각화에서 정규화 누락**: 대칭행렬의 고유벡터들이 서로 직교하더라도 길이를 1로 나누어 **정규직교**로 만들지 않으면 $Q^T = Q^{-1}$이 성립하지 않는다.

<aside class="supplement">

**보충 설명.** 연습 포인트: (1) 고윳값 합=대각합, 곱=행렬식으로 매번 특성방정식 검산, (2) 중복 고윳값이 있는 $3\times3$ 행렬의 대각화 가능성 판정, (3) 대칭행렬 직교대각화와 $A^k = P D^k P^{-1}$ 계산을 반복 연습한다.

</aside>

## 핵심 요약

- 고윳값은 $\det(A - \lambda I) = 0$의 해이며 합은 $\operatorname{tr}(A)$, 곱은 $\det(A)$와 같다.
- 대각화($A = PDP^{-1}$)의 필요충분조건은 모든 고윳값에서 기하적 중복도가 대수적 중복도와 같아 일차독립 고유벡터가 $n$개 존재하는 것이다.
- 실대칭행렬은 항상 실수 고윳값을 가지며 직교행렬 $Q$로 직교대각화($A = QDQ^T$)할 수 있다.

