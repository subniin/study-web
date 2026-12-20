---
title: 행렬과 연립방정식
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

**범위 안내.** 원본 자료에는 교재 차례(`la-01`)만 남아 있고, 강의에서 실제로 어디까지 다뤘는지는 확인되지 않았다. 교재 1장 차례(행렬연산, 연립일차방정식, Gauss-Jordan 소거법, 역행렬, 해와 행렬, LDU 분해)에 맞춰 해설과 예제를 새로 썼다.

</aside>

### 연립일차방정식과 Gauss-Jordan 소거법

$m$개의 식과 $n$개의 미지수를 가진 연립일차방정식은 계수행렬 $A \in \mathbb{R}^{m \times n}$, 미지수 벡터 $\mathbf{x} \in \mathbb{R}^n$, 상수 벡터 $\mathbf{b} \in \mathbb{R}^m$에 대해 $A\mathbf{x} = \mathbf{b}$로 쓴다.

이를 첨가행렬 $[A \mid \mathbf{b}]$로 적고 세 가지 <dfn>기본행연산(elementary row operations)</dfn>(두 행 교환, 한 행에 0이 아닌 상수배, 한 행의 상수배를 다른 행에 더하기)을 반복해도 해집합은 변하지 않는다.

**왜 연립일차방정식인가.** 회로의 전류 계산, 영양소 배합, 경제 모델, 이미지 처리, 머신러닝의 학습은 모두 "여러 조건을 동시에 만족하는 값을 찾는" 일차식의 모임으로 귀결된다. 이 문제를 보는 방법이 두 가지 있다. <dfn>행 그림</dfn>은 각 방정식을 직선(평면)으로 보고 그 교점을 찾는다.

<dfn>열 그림</dfn>은 $A\mathbf{x} = x_1\mathbf{a}_1 + \dots + x_n\mathbf{a}_n$처럼 $A$의 열벡터들을 어떻게 섞어야 $\mathbf{b}$가 되는지를 묻는다.

예를 들어 $A = \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$, $\mathbf{x} = (5, 6)^T$이면 $A\mathbf{x} = 5(1, 3)^T + 6(2, 4)^T = (17, 39)^T$이다.

열 그림에서 "$\mathbf{b}$가 $A$의 열들의 선형결합인가"가 해의 존재 조건이므로 이후 열공간, 계수의 개념이 자연스럽게 이어진다.

두 미지수 두 식에서 해의 모양은 기하로도 보인다. 두 직선이 한 점에서 만나면 유일해, 평행하면 해가 없고, 겹치면 무수히 많다. 예를 들어 $x + 2y = 3$, $2x + ay = 7$에서 둘째 식에서 첫 식의 $2$배를 빼면 $(a - 4)y = 1$이다.

$a \ne 4$이면 $y = 1/(a-4)$로 유일해, $a = 4$이면 $0 = 1$로 모순이어서 해가 없다. $a = 4$일 때 우변이 $6$이었다면 $0 = 0$이 되어 무수히 많은 해가 생긴다.

<figure class="viz" data-viz="steps">
<p class="viz-title">그림. x + y = 3, x − y = 1을 소거로 풀기</p>
<div class="viz-stage">
<ol class="viz-steps">
<li>
<h4>첨가행렬</h4>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th>x</th><th>y</th><th>b</th></tr></thead><tbody><tr><td>1</td><td>1</td><td>3</td></tr><tr><td>1</td><td>-1</td><td>1</td></tr></tbody></table></div>
<p>계수행렬 A와 우변 b를 붙인 [A | b]다.</p>
</li>
<li>
<h4>R2 ← R2 − R1</h4>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th>x</th><th>y</th><th>b</th></tr></thead><tbody><tr><td>1</td><td>1</td><td>3</td></tr><tr><td class="ok">0</td><td>-2</td><td>-2</td></tr></tbody></table></div>
<p>기본행연산(행 교환, 상수배, 행 덧셈)으로 아래쪽을 0으로 만든다.</p>
</li>
<li>
<h4>R2 ← R2 ÷ (−2)</h4>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th>x</th><th>y</th><th>b</th></tr></thead><tbody><tr><td>1</td><td>1</td><td>3</td></tr><tr><td>0</td><td class="ok">1</td><td>1</td></tr></tbody></table></div>
<p>두 번째 행의 선행 원소를 1로 만든다.</p>
</li>
<li>
<h4>R1 ← R1 − R2</h4>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th>x</th><th>y</th><th>b</th></tr></thead><tbody><tr><td class="ok">1</td><td>0</td><td>2</td></tr><tr><td>0</td><td class="ok">1</td><td>1</td></tr></tbody></table></div>
<p>기약 행 사다리꼴(RREF)이 되었다. x = 2, y = 1이다.</p>
</li>
</ol>
</div>
<figcaption>가우스-조단 소거는 RREF까지 가고, LU 분해는 소거 과정을 하삼각 L과 상삼각 U의 곱으로 저장해 우변이 바뀌어도 다시 푼다.</figcaption>
</figure>

- <dfn>기약행사다리꼴(RREF)</dfn>: (1) 영행은 맨 아래, (2) 각 비영행의 선도 성분(pivot)은 `1`, (3) 아래 행의 피벗은 위 행보다 오른쪽, (4) 피벗이 있는 열의 다른 성분은 모두 `0`.

계수(rank) $r$와 행의 수 $m$, 열의 수 $n$의 관계가 해의 구조를 결정한다.

| 조건 | 의미 | $A\mathbf{x} = \mathbf{b}$의 해 |
|------|------|--------------------------------|
| $r = m$ (행 완전 계수) | 모든 행에 피벗 | 모든 $\mathbf{b}$에 대해 해가 존재 |
| $r = n$ (열 완전 계수) | 모든 열에 피벗, 자유변수 없음 | 해가 있다면 유일 |
| $r = m = n$ | 정사각, 가역 | 모든 $\mathbf{b}$에 대해 유일해 |
| $r < m$ | 영행 존재 | 일부 $\mathbf{b}$에서 해가 없음 |
| $r < n$ | 자유변수 존재 | 해가 있으면 무수히 많음 |

소거법의 계산량도 알아 두자. 가우스 소거와 후진 대입은 $n \times n$ 계에서 곱셈이 대략 $n^3/3$번이고, 가우스-조단은 약 $n^3/2$번이다. $n = 100$이면 약 $33$만 번과 $50$만 번이다. 손계산에서는 분수를 피하도록 행 교환과 정수배를 적절히 쓰는 것이 실수를 줄인다.

- <dfn>해의 판별</dfn>: 계수행렬의 피벗 개수(계수, rank)를 $r$이라 하자.
  - 첨가열에 피벗이 생기면($0 = c,\ c \neq 0$ 형태): <dfn>해가 없다(불능)</dfn>.
  - 첨가열에 피벗이 없고 $r = n$(자유변수 0개): <dfn>유일한 해</dfn> 존재.
  - 첨가열에 피벗이 없고 $r < n$(자유변수 $n - r$개): <dfn>무수히 많은 해</dfn> 존재.

### 역행렬과 기본행렬

$n \times n$ 정사각행렬 $A$에 대해 $AB = BA = I_n$을 만족하는 $B$가 존재하면 $A$를 <dfn>가역행렬(invertible)</dfn>이라 하고 $B = A^{-1}$이라 쓴다.

모든 기본행연산은 단위행렬 $I_n$에 같은 연산을 적용한 <dfn>기본행렬(elementary matrix) $E$</dfn>를 왼쪽에 곱하는 것과 같다. 따라서 $E_k \cdots E_1 A = I_n$이면 $A^{-1} = E_k \cdots E_1$이며, 이는 $[A \mid I_n] \to [I_n \mid A^{-1}]$ 절차의 근거가 된다.

기본행렬의 예를 들어 보자.

$R_2 \leftarrow R_2 - 3R_1$에 해당하는 $2 \times 2$ 기본행렬은 $E = \begin{pmatrix} 1 & 0 \\ -3 & 1 \end{pmatrix}$이고 그 역행렬은 되돌리는 연산 $R_2 \leftarrow R_2 + 3R_1$에 해당하는 $E^{-1} = \begin{pmatrix} 1 & 0 \\ 3 & 1 \end{pmatrix}$이다.

이 사실이 LU 분해에서 승수의 부호가 $+$로 나타나는 이유이다. 역행렬의 기본 성질은 다음과 같다.

| 성질 | 식 |
|------|-----|
| 유일성 | 역행렬이 있으면 오직 하나 |
| 곱의 역 | $(AB)^{-1} = B^{-1}A^{-1}$ (순서 반대) |
| 전치와의 관계 | $(A^T)^{-1} = (A^{-1})^T$ |
| $2 \times 2$ 공식 | $\begin{pmatrix} a & b \\ c & d \end{pmatrix}^{-1} = \dfrac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}$ |
| 가역 조건 | RREF가 $I_n$, 계수 $= n$, $A\mathbf{x} = \mathbf{0}$의 해가 자명해뿐 |

$(AB)^{-1} = B^{-1}A^{-1}$인 이유는 양말을 신고 신발을 신으면 벗을 때는 신발부터 벗는 순서와 같다. $(AB)(B^{-1}A^{-1}) = A(BB^{-1})A^{-1} = AA^{-1} = I$로 확인된다.

### LU 분해와 LDU 분해

행 교환 없이 가우스 소거법만으로 $A$를 상삼각행렬 $U$로 만들 수 있으면, 소거 시 사용한 승수(multiplier) $l_{ij}$를 대각선이 모두 1인 단위 하삼각행렬 $L$에 모아 $A = LU$로 분해한다.

<div class="callout callout--key" data-label="공식">

나아가 $U$의 각 행을 피벗 $d_i$로 나누어 대각선이 1인 단위 상삼각행렬 $\tilde{U}$와 대각행렬 $D = \operatorname{diag}(d_1, \dots, d_n)$으로 분리하면 유일한 <mark>LDU 분해</mark>를 얻는다.

$$
A = L D \tilde{U}
$$

</div>

$A = LU$를 한 번 구해 두면 우변 $\mathbf{b}$가 여러 번 바뀌어도 $L\mathbf{y} = \mathbf{b}$(전진 대입)와 $U\mathbf{x} = \mathbf{y}$(후진 대입)만으로 매번 빠르게 해를 구할 수 있다.

LU 분해가 실용적인 이유는 비용 구조에 있다. 분해 자체는 $O(n^3)$이지만 한 번만 하면 되고, 우변이 바뀔 때마다 전진 대입과 후진 대입의 $O(n^2)$만 든다. 같은 계수행렬에 우변이 $k$개이면 처음부터 소거를 $k$번 하는 $O(kn^3)$ 대신 $O(n^3 + kn^2)$로 풀 수 있다.

역행렬을 구해 곱하는 방법은 수치적으로도 덜 안정적이어서 $A^{-1}$ 자체가 필요하지 않다면 LU로 푸는 것이 일반적이다. 소거 중 피벗이 $0$이거나 매우 작으면 행을 교환하는 <dfn>부분 피벗팅</dfn>을 쓰고, 그 결과가 $PA = LU$이다.

<p class="source">근거: la-01, 차례 1.1~1.6절(행렬연산, 연립일차방정식, Gauss-Jordan 소거법, 역행렬, 해와 행렬, LDU 분해)</p>

## 풀이 예제

### 예제 1: 자유변수가 있는 연립일차방정식의 RREF 풀이

<div class="callout callout--ex" data-label="풀이">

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
4. <mark>피벗</mark> 변수는 $x_1, x_3$이고 <mark>자유변수</mark>는 $x_2 = t \in \mathbb{R}$이다. 따라서 일반해는:
   $$
   \mathbf{x} = \begin{pmatrix} 4 - 2t \\ t \\ 1 \end{pmatrix} = \begin{pmatrix} 4 \\ 0 \\ 1 \end{pmatrix} + t\begin{pmatrix} -2 \\ 1 \\ 0 \end{pmatrix}
   $$
   검산: $t=1$일 때 $(2, 1, 1)$을 대입하면 $2+2-1=3$, $4+4-1=7$, $-2-2+2=-2$로 모두 일치한다.

</div>

### 예제 2: $3 \times 3$ 행렬의 $LDU$ 분해

<div class="callout callout--ex" data-label="풀이">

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

</div>

### 예제 3: LU 분해로 연립방정식 풀기

<div class="callout callout--ex" data-label="풀이">

예제 2의 $A$에 대해 $\mathbf{b} = (4, 14, 10)^T$인 $A\mathbf{x} = \mathbf{b}$를 $L$과 $U$로 푼다.

1. 전진 대입 $L\mathbf{y} = \mathbf{b}$: $y_1 = 4$. $2y_1 + y_2 = 14$에서 $y_2 = 6$. $-y_1 + 2y_2 + y_3 = 10$에서 $-4 + 12 + y_3 = 10$이므로 $y_3 = 2$.
2. 후진 대입 $U\mathbf{x} = \mathbf{y}$: $2x_3 = 2$에서 $x_3 = 1$. $3x_2 + 3x_3 = 6$에서 $x_2 = 1$. $2x_1 + 4x_2 - 2x_3 = 4$에서 $2x_1 + 4 - 2 = 4$이므로 $x_1 = 1$.
3. 해 $\mathbf{x} = (1, 1, 1)^T$. 원래 식에 대입하면 $2 + 4 - 2 = 4$, $4 + 11 - 1 = 14$, $-2 + 2 + 10 = 10$으로 일치한다.

</div>

### 예제 4: 가우스-조단으로 $2 \times 2$ 역행렬

<div class="callout callout--ex" data-label="풀이">

$A = \begin{pmatrix} 2 & 1 \\ 5 & 3 \end{pmatrix}$의 역행렬을 $[A \mid I]$로 구하자.

1. $R_1 \leftarrow \tfrac{1}{2}R_1$: $\left(\begin{array}{cc|cc} 1 & 0.5 & 0.5 & 0 \\ 5 & 3 & 0 & 1 \end{array}\right)$.
2. $R_2 \leftarrow R_2 - 5R_1$: $\left(\begin{array}{cc|cc} 1 & 0.5 & 0.5 & 0 \\ 0 & 0.5 & -2.5 & 1 \end{array}\right)$.
3. $R_2 \leftarrow 2R_2$: $\left(\begin{array}{cc|cc} 1 & 0.5 & 0.5 & 0 \\ 0 & 1 & -5 & 2 \end{array}\right)$.
4. $R_1 \leftarrow R_1 - 0.5R_2$: $\left(\begin{array}{cc|cc} 1 & 0 & 3 & -1 \\ 0 & 1 & -5 & 2 \end{array}\right)$.
5. $A^{-1} = \begin{pmatrix} 3 & -1 \\ -5 & 2 \end{pmatrix}$. 공식으로도 $\det A = 6 - 5 = 1$이고 $\dfrac{1}{1}\begin{pmatrix} 3 & -1 \\ -5 & 2 \end{pmatrix}$로 같다. 검산: $\begin{pmatrix} 2 & 1 \\ 5 & 3 \end{pmatrix}\begin{pmatrix} 3 & -1 \\ -5 & 2 \end{pmatrix} = \begin{pmatrix} 6 - 5 & -2 + 2 \\ 15 - 15 & -5 + 6 \end{pmatrix} = I_2$.

</div>

<aside class="supplement">

보충 설명. 위 두 예제는 독창적으로 구성하고 모든 성분을 재검산한 풀이다. $LDU$ 분해에서 $A$가 대칭행렬이면 반드시 $\tilde{U} = L^T$가 성립하므로 $A = LDL^T$로 깔끔하게 인수분해된다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **동차방정식 $A\mathbf{x} = \mathbf{0}$의 해 존재성 오해**: 동차방정식은 항상 <mark>자명해</mark> $\mathbf{x} = \mathbf{0}$을 가지므로 절대 불능(해 없음)이 될 수 없다. 미지수 개수 $n$이 식 개수 $m$보다 크면($n > m$) 자유변수가 적어도 하나 생기므로 반드시 비자명해가 무수히 많다.
- **$L$ 행렬 <mark>승수</mark>의 부호 착각**: $R_i \leftarrow R_i - m R_j$로 소거했을 때 $L$의 $(i, j)$ 위치에 들어가는 값은 $-m$이 아니라 **$+m$**이다(원래 행을 복원하려면 $+m R_j$를 다시 더해야 하기 때문이다).
- **행 교환 필요 시 순수 $LU$ 불가**: 피벗 위치에 $0$이 나타나 행 교환이 필요하면 치환행렬 $P$를 포함한 $PA = LU$ 형태로 분해해야 한다.
- **가역성과 RREF의 관계**: $n \times n$ 행렬 $A$가 가역일 필요충분조건은 $A$의 RREF가 $I_n$인 것이다.
- **자유변수를 $0$으로 두고 일반해라고 쓰기**: 자유변수를 $0$으로 둔 해는 특수해 하나일 뿐이다. 일반해는 특수해에 동차 해공간의 모든 원소를 더한 $\mathbf{x}_p + t_1\mathbf{v}_1 + \dots$ 꼴이다.
- **행 교환 후 $L$ 구성**: 소거 중 행 교환이 있었다면 그 행을 따라 $L$의 앞선 승수도 같이 교환해야 한다. 순서를 무시하고 모으면 $PA = LU$가 성립하지 않는다.
- **$AB = AC$에서 $B = C$로 단정**: $A$가 가역이 아니면 양변에서 $A$를 약분할 수 없다. 행렬에는 <mark>영인자</mark>가 있다.

</div>

<aside class="supplement">

**보충 설명.** 연습 포인트: (1) 첨가행렬 RREF에서 자유변수를 매개변수로 표현하는 절차, (2) $[A \mid I_3] \to [I_3 \mid A^{-1}]$ 계산, (3) $A = LU$ 및 $A = LDU$ 분해 후 전진/후진 대입 풀이를 직접 손으로 검산해 둔다.

</aside>

## 핵심 요약

- 연립일차방정식 $A\mathbf{x}=\mathbf{b}$는 첨가행렬의 <mark>기약행사다리꼴</mark>(RREF)에서 피벗 위치와 자유변수 개수로 해가 하나인지, 무수히 많은지, 없는지 판정한다.
- $n \times n$ 행렬 $A$가 기본행렬의 곱으로 쓰이면 <mark>가역</mark>이며, $[A \mid I_n]$을 가우스-조단 소거하면 $A^{-1}$이 나온다.
- 행 교환 없이 소거할 수 있는 가역행렬은 $A = LDU$로 유일하게 분해되고, 우변 $\mathbf{b}$가 여러 개여도 빠르게 풀 수 있다.
