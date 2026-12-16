---
title: 6 복소벡터공간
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

**범위 안내.** 본 단원은 강의 범위 미확인 상태에서 교재 6장 차례(`la-01`, 6.1~6.4절: 기본개념, Unitary 공간, Hermitian 행렬과 Unitary 행렬, Jordan 표준형)를 기준으로 작성했다.

</aside>

### 복소 내적과 유니터리 공간

복소수 벡터 $\mathbf{u} = (u_1, \dots, u_n)^T$, $\mathbf{v} = (v_1, \dots, v_n)^T \in \mathbb{C}^n$에서 표준 **복소 내적(에르미트 내적)**은 한쪽 벡터에 켤레복소수를 취해 정의한다(그래야 노름 제곱 $\|\mathbf{u}\|^2 = \langle \mathbf{u}, \mathbf{u} \rangle = \sum |u_j|^2 \ge 0$이 항상 음이 아닌 실수가 된다).

$$
\langle \mathbf{u}, \mathbf{v} \rangle = \sum_{j=1}^{n} u_j \overline{v_j} = \mathbf{v}^* \mathbf{u}
$$

여기서 $A^* = \overline{A}^T$(또는 $A^H$)는 행렬 $A$의 각 성분에 켤레를 취하고 전치한 **켤레전치(conjugate transpose)**다. 복소 내적은 켤레 대칭성 $\langle \mathbf{v}, \mathbf{u} \rangle = \overline{\langle \mathbf{u}, \mathbf{v} \rangle}$을 만족하며, 표준 복소 내적이 부여된 $\mathbb{C}^n$을 **유니터리 공간(Unitary space)**이라 한다.

### 에르미트 행렬과 유니터리 행렬

실수 공간의 대칭행렬과 직교행렬을 복소 공간으로 확장한 개념이다.

![실수 벡터공간 vs 복소 벡터공간(켤레 전치 A*, 에르미트, 유니터리 행렬) 및 조르당 표준형 비교](../../../assets/chapters/linear-algebra/06-complex-vector-spaces.svg)

| 실수 공간 ($\mathbb{R}^n$) | 복소 공간 ($\mathbb{C}^n$) | 정의 | 고윳값 성질 |
|---|---|---|---|
| 대칭행렬 ($A^T = A$) | **에르미트 행렬 (Hermitian)** | $A^* = A$ | 모든 고윳값이 **실수**, 서로 다른 고윳값의 고유벡터는 직교 |
| 반대칭행렬 ($A^T = -A$) | **반에르미트 행렬** | $A^* = -A$ | 모든 고윳값이 **순허수 또는 0** |
| 직교행렬 ($Q^T Q = I$) | **유니터리 행렬 (Unitary)** | $U^* U = I$ ($U^{-1} = U^*$) | 모든 고윳값의 절댓값이 $\lvert\lambda\rvert = 1$, 내적과 노름 보존 |

특히 $A^* A = A A^*$를 만족하는 **정규행렬(Normal matrix)**(에르미트, 유니터리 행렬 포함)은 항상 유니터리 행렬 $U$에 의해 대각화($U^* A U = D$)할 수 있다.

### 조르당 표준형 (Jordan Canonical Form)

대각화 불가능한 행렬도 복소수 체 $\mathbb{C}$ 위에서는 항상 **거의 대각행렬**인 **조르당 표준형 $J = P^{-1} A P$**으로 변환할 수 있다. 크기 $m \times m$인 **조르당 블록 $J_m(\lambda)$**은 주대각선에 고윳값 $\lambda$, 주대각선 바로 위(초대각선)에 `1`, 나머지에 `0`을 둔 행렬이다.

$$
J_3(\lambda) = \begin{pmatrix} \lambda & 1 & 0 \\ 0 & \lambda & 1 \\ 0 & 0 & \lambda \end{pmatrix}
$$

- 특정 고윳값 $\lambda$에 해당하는 **조르당 블록의 총 개수** = 기하적 중복도 $\dim \ker(A - \lambda I)$.
- 해당 고윳값의 **모든 조르당 블록 크기의 합** = 대수적 중복도.
- 가장 큰 블록의 크기는 $(A - \lambda I)^k$의 계수 감소를 추적해 결정하며, 일반화 고유벡터 사슬 $(A - \lambda I)\mathbf{v}_k = \mathbf{v}_{k-1}$로 변환행렬 $P$를 구성한다.

<p class="source">근거: la-01, 차례 6.1~6.4절(복소벡터공간 기본개념, Unitary 공간, Hermitian/Unitary 행렬, Jordan 표준형)</p>

## 풀이 예제

### 예제 1: 복소 내적과 에르미트 행렬의 고윳값

1. $\mathbf{u} = (1 + i,\ 2)^T$, $\mathbf{v} = (i,\ 1 - i)^T \in \mathbb{C}^2$의 내적과 노름:
   - $\langle \mathbf{u}, \mathbf{v} \rangle = (1+i)\overline{i} + 2\overline{(1-i)} = (1+i)(-i) + 2(1+i) = (1 - i) + (2 + 2i) = 3 + i$.
   - $\|\mathbf{u}\| = \sqrt{|1+i|^2 + |2|^2} = \sqrt{2 + 4} = \sqrt{6}$.
2. 에르미트 행렬 $H = \begin{pmatrix} 2 & 1 - i \\ 1 + i & 3 \end{pmatrix}$ 확인과 고윳값:
   - $H^* = \begin{pmatrix} \overline{2} & \overline{1+i} \\ \overline{1-i} & \overline{3} \end{pmatrix} = \begin{pmatrix} 2 & 1-i \\ 1+i & 3 \end{pmatrix} = H$ (에르미트 행렬!).
   - 특성방정식: $(2-\lambda)(3-\lambda) - (1-i)(1+i) = \lambda^2 - 5\lambda + 6 - 2 = \lambda^2 - 5\lambda + 4 = (\lambda - 4)(\lambda - 1) = 0$.
   - 고윳값 $\lambda_1 = 4, \lambda_2 = 1$이 모두 실수임을 확인했다.

### 예제 2: $3 \times 3$ 행렬의 조르당 표준형 결정

행렬 $A = \begin{pmatrix} 2 & 1 & 0 \\ 0 & 2 & 0 \\ 0 & 0 & 2 \end{pmatrix}$과 $B = \begin{pmatrix} 2 & 1 & 0 \\ 0 & 2 & 1 \\ 0 & 0 & 2 \end{pmatrix}$의 조르당 구조를 비교하자.

1. 두 행렬 모두 특성방정식이 $(2 - \lambda)^3 = 0$이므로 $\lambda = 2$의 대수적 중복도는 $3$이다.
2. 행렬 $A$: $A - 2I = \begin{pmatrix} 0 & 1 & 0 \\ 0 & 0 & 0 \\ 0 & 0 & 0 \end{pmatrix}$의 계수가 1이므로 기하적 중복도 $= 3 - 1 = 2$.
   - 따라서 조르당 블록이 **2개**이며 크기의 합이 3이 되어야 하므로 크기 $2$ 블록 1개 + 크기 $1$ 블록 1개다: $J_A = \operatorname{diag}(J_2(2), J_1(2)) = A$.
3. 행렬 $B$: $B - 2I$의 계수가 2이므로 기하적 중복도 $= 3 - 2 = 1$.
   - 따라서 조르당 블록이 **1개**(크기 $3$)다: $J_B = J_3(2) = B$.

<aside class="supplement">

**보충 설명.** $4 \times 4$ 행렬에서 $\lambda$의 대수적 중복도가 4이고 기하적 중복도가 2이면 가능한 블록 분할이 $(3, 1)$과 $(2, 2)$ 두 가지다. 이때는 $(A - \lambda I)^2$의 영공간 차원을 추가로 구하면 $(2, 2)$에서는 $(A - \lambda I)^2 = 0$(영공간 차원 4)이지만 $(3, 1)$에서는 영공간 차원이 3이 되어 유일하게 구별된다.

</aside>

## 자주 틀리는 부분

- **복소 내적에서 켤레 누락**: $\mathbf{u} = (i, 0)^T$에 켤레 없이 $\sum u_j^2$을 계산하면 $i^2 = -1 < 0$이 되어 노름이 허수가 된다. 반드시 $\langle \mathbf{u}, \mathbf{v} \rangle = \sum u_j \overline{v_j}$(또는 교재에 따라 $\sum \overline{u_j} v_j$)로 한쪽에 켤레를 취한다.
- **에르미트 행렬의 대각성분**: $A^* = A$이면 주대각선 성분은 $\overline{a_{ii}} = a_{ii}$여야 하므로 **대각성분은 반드시 실수**다. 대각선에 허수가 있으면 에르미트 행렬이 아니다.
- **유니터리 행렬의 역행렬**: $U^{-1} = U^T$가 아니라 **$U^{-1} = U^* = \overline{U}^T$**다.
- **조르당 블록의 1 위치**: `1`은 주대각선 바로 아래가 아니라 **바로 위(초대각선)**에 놓이며(하삼각 규약을 쓰는 예외적 문헌을 제외하고 표준 표기는 상삼각), 블록 개수는 기하적 중복도와 같다.

<aside class="supplement">

**보충 설명.** 연습 포인트: (1) 복소 벡터 2개의 내적과 노름/직교성 판별, (2) $2\times2$ 에르미트 행렬의 유니터리 대각화($U^* H U = D$), (3) 대수적/기하적 중복도와 $(A-\lambda I)^2$ 계수로 $3\times3$, $4\times4$ 조르당 표준형 결정하기를 연습한다.

</aside>

## 핵심 요약

- 복소벡터공간 $\mathbb{C}^n$의 내적은 $\langle \mathbf{u}, \mathbf{v} \rangle = \mathbf{v}^* \mathbf{u}$이며, 켤레전치 $A^* = \overline{A}^T$가 실수 전치 $A^T$의 역할을 대체한다.
- 에르미트 행렬($A^*=A$)은 모든 고윳값이 실수이고, 유니터리 행렬($U^*U=I$)은 노름을 보존하며 $|\lambda|=1$이다.
- 모든 복소 정사각행렬은 조르당 표준형과 닮으며, 각 고윳값의 조르당 블록 개수는 기하적 중복도와 같다.

