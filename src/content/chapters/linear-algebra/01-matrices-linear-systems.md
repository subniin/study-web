---
title: 1 행렬과 연립방정식
subject: linear-algebra
order: 1
summary: 행렬 연산과 특수 행렬, Gauss-Jordan 소거법과 기약행사다리꼴(RREF), 가역행렬 조건과 역행렬, 그리고 LU/LDU 분해를 정리한다.
coverage: supplement
sources:
  - { id: la-01, pages: "1-48" }
---

## 이 단원에서 배울 것

- 행렬의 곱셈, 전치, 대각/삼각행렬의 성질을 이해하고 연립일차방정식을 행렬 방정식 $A\mathbf{x} = \mathbf{b}$로 나타낼 수 있다.
- 기본행연산과 가우스-조단(Gauss-Jordan) 소거법으로 첨가행렬을 기약행사다리꼴(RREF)로 변환해 해의 존재성과 유일성을 판정할 수 있다.
- 가우스-조단 소거법으로 역행렬 $A^{-1}$을 구하고, 가역 정사각행렬을 하삼각, 대각, 상삼각 행렬의 곱 $A = LDU$로 분해할 수 있다.

## 핵심 개념: 소거법, 역행렬, LDU 분해

<aside class="supplement">

**범위 안내.** 본 과목은 원본 자료에 교재 차례(`la-01`)만 확인되어 실제 강의 진도 범위가 미확인 상태다. 교재 1장 차례(행렬연산, 연립일차방정식, Gauss-Jordan 소거법, 역행렬, 해와 행렬, LDU 분해)에 맞춰 독창적 해설과 새 예제로 구성했다.

</aside>

### 연립일차방정식과 Gauss-Jordan 소거법

$m$개의 식과 $n$개의 미지수를 가진 연립일차방정식은 계수행렬 $A \in \mathbb{R}^{m \times n}$, 미지수 벡터 $\mathbf{x} \in \mathbb{R}^n$, 상수 벡터 $\mathbf{b} \in \mathbb{R}^m$에 대해 $A\mathbf{x} = \mathbf{b}$로 쓴다. 이를 첨가행렬 $[A \mid \mathbf{b}]$로 적고 세 가지 **기본행연산(elementary row operations)**(두 행 교환, 한 행에 0이 아닌 상수배, 한 행의 상수배를 다른 행에 더하기)을 반복해도 해집합은 변하지 않는다.

![연립일차방정식 Ax=b의 Gauss-Jordan 소거법(RREF) 해 판별과 LU 분해 파이프라인](../../../assets/chapters/linear-algebra/01-matrices-linear-systems.svg)

- **기약행사다리꼴(RREF)**: (1) 영행은 맨 아래, (2) 각 비영행의 선도 성분(pivot)은 `1`, (3) 아래 행의 피벗은 위 행보다 오른쪽, (4) 피벗이 있는 열의 다른 성분은 모두 `0`.
- **해의 판별**: 계수행렬의 피벗 개수(계수, rank)를 $r$이라 하자.
  - 첨가열에 피벗이 생기면($0 = c,\ c \neq 0$ 형태): **해가 없다(불능)**.
  - 첨가열에 피벗이 없고 $r = n$(자유변수 0개): **유일한 해** 존재.
  - 첨가열에 피벗이 없고 $r < n$(자유변수 $n - r$개): **무수히 많은 해** 존재.

### 역행렬과 기본행렬

$n \times n$ 정사각행렬 $A$에 대해 $AB = BA = I_n$을 만족하는 $B$가 존재하면 $A$를 **가역행렬(invertible)**이라 하고 $B = A^{-1}$이라 쓴다. 모든 기본행연산은 단위행렬 $I_n$에 같은 연산을 적용한 **기본행렬(elementary matrix) $E$**를 왼쪽에 곱하는 것과 같다. 따라서 $E_k \cdots E_1 A = I_n$이면 $A^{-1} = E_k \cdots E_1$이며, 이는 $[A \mid I_n] \to [I_n \mid A^{-1}]$ 절차의 근거가 된다.

### LU 분해와 LDU 분해

행 교환 없이 가우스 소거법만으로 $A$를 상삼각행렬 $U$로 만들 수 있으면, 소거 시 사용한 승수(multiplier) $l_{ij}$를 대각선이 모두 1인 단위 하삼각행렬 $L$에 모아 $A = LU$로 분해한다. 나아가 $U$의 각 행을 피벗 $d_i$로 나누어 대각선이 1인 단위 상삼각행렬 $\tilde{U}$와 대각행렬 $D = \operatorname{diag}(d_1, \dots, d_n)$으로 분리하면 유일한 **LDU 분해**를 얻는다.

$$
A = L D \tilde{U}
$$

$A = LU$를 한 번 구해 두면 우변 $\mathbf{b}$가 여러 번 바뀌어도 $L\mathbf{y} = \mathbf{b}$(전진 대입)와 $U\mathbf{x} = \mathbf{y}$(후진 대입)만으로 매번 빠르게 해를 구할 수 있다.

<p class="source">근거: la-01, 차례 1.1~1.6절(행렬연산, 연립일차방정식, Gauss-Jordan 소거법, 역행렬, 해와 행렬, LDU 분해)</p>

## 풀이 예제

### 예제 1: 자유변수가 있는 연립일차방정식의 RREF 풀이

다음 연립일차방정식의 일반해를 구하자.

$$
\begin{aligned}
x_1 + 2x_2 - x_3 &= 3 \\
2x_1 + 4x_2 - x_3 &= 7 \\
-x_1 - 2x_2 + 2x_3 &= -2
\end{aligned}
$$

1. 첨가행렬: $\left(\begin{array}{ccc|c} 1 & 2 & -1 & 3 \\ 2 & 4 & -1 & 7 \\ -1 & -2 & 2 & -2 \end{array}\right)$
2. $R_2 \leftarrow R_2 - 2R_1$, $R_3 \leftarrow R_3 + R_1$:
   $\left(\begin{array}{ccc|c} 1 & 2 & -1 & 3 \\ 0 & 0 & 1 & 1 \\ 0 & 0 & 1 & 1 \end{array}\right)$
3. $R_3 \leftarrow R_3 - R_2$, $R_1 \leftarrow R_1 + R_2$:
   $\left(\begin{array}{ccc|c} 1 & 2 & 0 & 4 \\ 0 & 0 & 1 & 1 \\ 0 & 0 & 0 & 0 \end{array}\right)$
4. 피벗 변수는 $x_1, x_3$이고 자유변수는 $x_2 = t \in \mathbb{R}$이다. 따라서 일반해는:
   $$
   \mathbf{x} = \begin{pmatrix} 4 - 2t \\ t \\ 1 \end{pmatrix} = \begin{pmatrix} 4 \\ 0 \\ 1 \end{pmatrix} + t\begin{pmatrix} -2 \\ 1 \\ 0 \end{pmatrix}
   $$
   검산: $t=1$일 때 $(2, 1, 1)$을 대입하면 $2+2-1=3$, $4+4-1=7$, $-2-2+2=-2$로 모두 일치한다.

### 예제 2: $3 \times 3$ 행렬의 $LDU$ 분해

$A = \begin{pmatrix} 2 & 4 & -2 \\ 4 & 11 & -1 \\ -2 & 2 & 10 \end{pmatrix}$를 $LDU$ 분해하자.

1. $R_2 \leftarrow R_2 - 2R_1$ ($l_{21} = 2$), $R_3 \leftarrow R_3 - (-1)R_1$ ($l_{31} = -1$):
   $$
   \begin{pmatrix} 2 & 4 & -2 \\ 0 & 3 & 3 \\ 0 & 6 & 8 \end{pmatrix}
   $$
2. $R_3 \leftarrow R_3 - 2R_2$ ($l_{32} = 2$):
   $$
   U = \begin{pmatrix} 2 & 4 & -2 \\ 0 & 3 & 3 \\ 0 & 0 & 2 \end{pmatrix}, \qquad
   L = \begin{pmatrix} 1 & 0 & 0 \\ 2 & 1 & 0 \\ -1 & 2 & 1 \end{pmatrix}
   $$
3. $U$의 피벗 $(2, 3, 2)$를 대각행렬 $D$로 뽑아내면:
   $$
   D = \begin{pmatrix} 2 & 0 & 0 \\ 0 & 3 & 0 \\ 0 & 0 & 2 \end{pmatrix}, \qquad
   \tilde{U} = \begin{pmatrix} 1 & 2 & -1 \\ 0 & 1 & 1 \\ 0 & 0 & 1 \end{pmatrix}
   $$
4. 검산: $L(D\tilde{U}) = LU$의 3행 3열은 $(-1)(-2) + 2(3) + 1(2) = 2 + 6 + 2 = 10$ 등 모든 9개 성분이 원래 $A$와 일치한다.

<aside class="supplement">

**보충 설명.** 위 두 예제는 독창적으로 구성하고 모든 성분을 재검산한 풀이다. $LDU$ 분해에서 $A$가 대칭행렬이면 반드시 $\tilde{U} = L^T$가 성립하므로 $A = LDL^T$로 깔끔하게 인수분해된다.

</aside>

## 자주 틀리는 부분

- **동차방정식 $A\mathbf{x} = \mathbf{0}$의 해 존재성 오해**: 동차방정식은 항상 자명해 $\mathbf{x} = \mathbf{0}$을 가지므로 절대 불능(해 없음)이 될 수 없다. 미지수 개수 $n$이 식 개수 $m$보다 크면($n > m$) 자유변수가 적어도 하나 생기므로 반드시 비자명해가 무수히 많다.
- **$L$ 행렬 승수의 부호 착각**: $R_i \leftarrow R_i - m R_j$로 소거했을 때 $L$의 $(i, j)$ 위치에 들어가는 값은 $-m$이 아니라 **$+m$**이다(원래 행을 복원하려면 $+m R_j$를 다시 더해야 하기 때문이다).
- **행 교환 필요 시 순수 $LU$ 불가**: 피벗 위치에 $0$이 나타나 행 교환이 필요하면 치환행렬 $P$를 포함한 $PA = LU$ 형태로 분해해야 한다.
- **가역성과 RREF의 관계**: $n \times n$ 행렬 $A$가 가역일 필요충분조건은 $A$의 RREF가 $I_n$인 것이다.

<aside class="supplement">

**보충 설명.** 연습 포인트: (1) 첨가행렬 RREF에서 자유변수를 매개변수로 표현하는 절차, (2) $[A \mid I_3] \to [I_3 \mid A^{-1}]$ 계산, (3) $A = LU$ 및 $A = LDU$ 분해 후 전진/후진 대입 풀이를 직접 손으로 검산해 둔다.

</aside>

## 핵심 요약

- 연립일차방정식 $A\mathbf{x}=\mathbf{b}$는 첨가행렬의 기약행사다리꼴(RREF)에서 피벗 위치와 자유변수 개수로 해의 유일성/무한성/불능을 판정한다.
- $n \times n$ 행렬 $A$는 기본행렬의 곱으로 표현될 때 가역이며, $[A \mid I_n]$의 가우스-조단 소거로 $A^{-1}$을 구한다.
- 행 교환 없이 소거 가능한 가역행렬은 $A = LDU$로 유일하게 분해되어 다중 우변 $\mathbf{b}$ 풀이를 크게 가속한다.

