---
title: 행렬
subject: discrete-math
order: 5
summary: 행렬의 기본 연산과 특수 행렬, 부울 행렬의 결합/교차/부울곱, 행렬식과 역행렬, 그리고 가우스-조단 소거법을 정리한다.
coverage: mixed
sources:
  - { id: dm-05, pages: "1-129" }
---

## 이 단원에서 배울 것

- 행렬의 덧셈, 스칼라곱, 행렬곱의 차원 조건과 특수 행렬(대각, 전치, 대칭)의 성질을 설명할 수 있다.
- 이산수학 관계와 그래프에 직결되는 부울 행렬(Boolean matrix)의 합($\lor$), 교차($\land$), 부울곱($\odot$)을 계산할 수 있다.
- 행렬식, 역행렬, 그리고 가우스-조단 소거법으로 연립일차방정식의 해와 역행렬을 구할 수 있다.

## 핵심 개념: 행렬 연산, 부울 행렬, 소거법

### 행렬의 기본 연산과 특수 행렬

$m \times n$ 행렬 $A = [a_{ij}]$는 $m$개의 행과 $n$개의 열로 이루어진 직사각형 수 배열이다.

**왜 행렬인가.** 연립방정식의 계수, 그래프의 연결 상태, 관계의 참거짓, 좌표 변환은 모두 "숫자를 격자 모양으로 늘어놓고 규칙에 따라 계산"하는 구조다. 행렬은 이 계산을 하나의 기호 $A\mathbf{x} = \mathbf{b}$로 묶어 말할 수 있게 해 준다. 이산수학에서는 특히 두 방향으로 쓰인다.

하나는 일반 행렬로 연립방정식과 역행렬을 푸는 것이고, 다른 하나는 $0$과 $1$만 있는 부울 행렬로 관계와 그래프의 경로를 계산하는 것이다.

- <dfn>덧셈과 뺄셈</dfn>: 크기가 같은 두 행렬에서 같은 위치의 성분끼리 연산한다.
- <dfn>행렬곱 $AB$</dfn>: $A$가 $m \times k$, $B$가 $k \times n$일 때만 정의되며 결과는 $m \times n$ 행렬 $C$다.

행렬곱의 원리는 "$A$의 $i$번째 행과 $B$의 $j$번째 열을 성분끼리 곱해 모두 더한 값이 $c_{ij}$"이다. 안쪽 차원 $k$가 같아야 행과 열의 길이가 맞아 대응이 되고, 그래서 $m \times k$와 $k \times n$일 때만 곱이 정의된다. 결과 행렬은 성분이 $mn$개이고 각 성분에 곱셈이 $k$번 들므로 곱셈 횟수는 총 $mkn$이다.

예를 들어 $A = \begin{pmatrix} 1 & 2 & 0 \\ 3 & -1 & 2 \end{pmatrix}$, $B = \begin{pmatrix} 2 & 1 \\ 0 & 3 \\ 1 & -1 \end{pmatrix}$이면 $AB$는 $2 \times 2$이고 성분은 다음과 같다.

- $c_{11} = 1 \cdot 2 + 2 \cdot 0 + 0 \cdot 1 = 2$
- $c_{12} = 1 \cdot 1 + 2 \cdot 3 + 0 \cdot (-1) = 7$
- $c_{21} = 3 \cdot 2 + (-1) \cdot 0 + 2 \cdot 1 = 8$
- $c_{22} = 3 \cdot 1 + (-1) \cdot 3 + 2 \cdot (-1) = -2$

따라서 $AB = \begin{pmatrix} 2 & 7 \\ 8 & -2 \end{pmatrix}$이고, $BA$는 $3 \times 3$이라 크기부터 다르다. 크기가 같은 정사각행렬이어도 교환법칙은 성립하지 않는다.

$A = \begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$, $B = \begin{pmatrix} 1 & 0 \\ 1 & 1 \end{pmatrix}$이면 $AB = \begin{pmatrix} 2 & 1 \\ 1 & 1 \end{pmatrix}$이지만 $BA = \begin{pmatrix} 1 & 1 \\ 1 & 2 \end{pmatrix}$이다.

  $$
  c_{ij} = \sum_{r=1}^{k} a_{ir} b_{rj}
  $$
  행렬곱은 결합법칙과 분배법칙은 성립하지만 <dfn>교환법칙($AB = BA$)은 일반적으로 성립하지 않는다</dfn>.

- <dfn>특수 행렬</dfn>: 주대각선 외 성분이 모두 0이면 <dfn>대각행렬</dfn>, 대각성분이 모두 1인 대각행렬이 <mark>**단위행렬($I_n$)**</mark>, 행과 열을 바꾼 것이 <dfn>전치행렬($A^T$)</dfn>이며 $A^T = A$이면 <mark>**대칭행렬**</mark>이다. $(AB)^T = B^T A^T$에 주의한다.

<p class="source">근거: dm-05, 5.1 행렬의 개념, 5.2 행렬 연산, 5.3.1 대각행렬, 5.3.2 전치행렬과 대칭행렬 구간</p>

### 부울 행렬 (Boolean Matrix)

성분이 $0$과 $1$로만 이루어진 행렬을 <mark>**부울 행렬**</mark>(또는 영일 행렬)이라 한다. 크기가 같은 두 부울 행렬 $A, B$에 대해 원소별 논리합(join, $A \lor B$)과 논리곱(meet, $A \land B$)을 정의한다.

<figure class="viz" data-viz="steps">
<p class="viz-title">그림. 부울 곱 A ⊙ B</p>
<div class="viz-stage">
<ol class="viz-steps">
<li>
<h4>두 부울 행렬</h4>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><caption>A</caption><thead><tr><th>A</th><th>c1</th><th>c2</th></tr></thead><tbody><tr><td>r1</td><td>1</td><td>0</td></tr><tr><td>r2</td><td>1</td><td>1</td></tr></tbody></table></div><div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><caption>B</caption><thead><tr><th>B</th><th>c1</th><th>c2</th></tr></thead><tbody><tr><td>r1</td><td>0</td><td>1</td></tr><tr><td>r2</td><td>1</td><td>1</td></tr></tbody></table></div>
<p>원소가 0과 1뿐인 행렬이다.</p>
</li>
<li>
<h4>행과 열을 겹쳐 본다</h4>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><caption>결과</caption><thead><tr><th>A ⊙ B</th><th>c1</th><th>c2</th></tr></thead><tbody><tr><td>r1</td><td>0</td><td class="ok">1</td></tr><tr><td>r2</td><td class="ok">1</td><td class="ok">1</td></tr></tbody></table></div>
<p>(i, j)는 A의 i행과 B의 j열이 같은 자리에서 모두 1인 곳이 하나라도 있으면 1이다(곱은 AND, 합은 OR).</p>
</li>
</ol>
</div>
<figcaption>부울 행렬은 관계와 그래프의 도달성을 나타낸다. 실수 행렬은 역행렬을 가우스-조단으로 구한다.</figcaption>
</figure>

<div class="callout callout--key" data-label="공식">

$m \times k$ 부울 행렬 $A$와 $k \times n$ 부울 행렬 $B$의 <mark>**부울곱(Boolean product)**</mark> $C = A \odot B$는 일반 행렬곱에서 덧셈을 $\lor$로, 곱셈을 $\land$로 바꾼 연산이다.

$$
c_{ij} = (a_{i1} \land b_{1j}) \lor (a_{i2} \land b_{2j}) \lor \dots \lor (a_{ik} \land b_{kj})
$$

</div>

즉 $a_{ir} = 1$이고 $b_{rj} = 1$인 중간 인덱스 $r$이 하나라도 있으면 $c_{ij} = 1$, 없으면 $0$이다. 부울곱은 6장 관계의 합성과 추이 폐포 계산에 그대로 사용된다.

부울곱은 "경로가 있는가"를 묻는 계산이다. 그래프의 인접 행렬 $A$에서 $a_{ij} = 1$은 $i$에서 $j$로 가는 간선이 있다는 뜻이고, $(A \odot A)_{ij} = 1$은 $i$에서 $r$을 거쳐 $j$로 가는 길이 2인 경로가 있다는 뜻이다. 같은 방식으로 $A^{[k]}$는 길이가 정확히 $k$인 경로의 존재를 나타낸다.

<div class="callout callout--key" data-label="공식">

정점 $1 \to 2 \to 3 \to 1$이 이어진 순환 그래프를 예로 들면 다음과 같다.

$$
\begin{aligned}
A = \begin{pmatrix} 0 & 1 & 0 \\ 0 & 0 & 1 \\ 1 & 0 & 0 \end{pmatrix}, \quad
A^{[2]} = \begin{pmatrix} 0 & 0 & 1 \\ 1 & 0 & 0 \\ 0 & 1 & 0 \end{pmatrix}, \quad
A^{[3]} = I_3
\end{aligned}
$$

</div>

$A^{[2]}$의 $(1,3)$ 성분이 $1$인 것은 $1 \to 2 \to 3$ 경로 때문이고, $A^{[3]} = I_3$은 세 걸음 만에 제자리로 돌아온다는 뜻이다. 또한 $A \lor A^{[2]} \lor A^{[3]}$를 계산하면 길이 3 이하의 경로로 도달 가능한 모든 쌍을 얻는다.

| 연산 | 일반 행렬 | 부울 행렬 |
|------|-----------|-----------|
| 덧셈 | $a + b$ | $a \lor b$ |
| 곱셈 | $a \times b$ | $a \land b$ |
| 곱 결과의 범위 | 모든 실수 | $0$ 또는 $1$ |
| 대표 용도 | 연립방정식, 변환 | 관계 합성, 경로 존재 |

<p class="source">근거: dm-05, 5.3.3 부울행렬 구간</p>

### 행렬식, 역행렬, 가우스-조단 소거법

- <mark>**행렬식(Determinant)**</mark>: $2 \times 2$ 행렬 $\begin{pmatrix} a & b \\ c & d \end{pmatrix}$의 행렬식은 $ad - bc$다. $3 \times 3$ 이상은 특정 행이나 열을 따라 <dfn>여인수 전개(cofactor expansion)</dfn>로 계산한다. $\det(A) \neq 0$일 때만 역행렬 $A^{-1}$이 존재한다.

2차에서는 역행렬 공식이 직접 나온다. $\det(A) = ad - bc \ne 0$이면 $A^{-1} = \dfrac{1}{ad - bc} \begin{pmatrix} d & -b \\ -c & a \end{pmatrix}$이다.

3차 이상의 여인수 전개는 한 행(열)을 골라 "성분 $\times$ 부호 $(-1)^{i+j}$ $\times$ 그 성분의 행과 열을 지운 작은 행렬식"을 모두 더한다. 0이 많은 행을 고르면 계산이 줄어든다.

<div class="callout callout--key" data-label="공식">

예를 들어 $M = \begin{pmatrix} 2 & 0 & 1 \\ 1 & 3 & 2 \\ 0 & 1 & 1 \end{pmatrix}$을 첫 행으로 전개하면 다음과 같다.

$$
\begin{aligned}
\det M &= 2 \begin{vmatrix} 3 & 2 \\ 1 & 1 \end{vmatrix} - 0 \begin{vmatrix} 1 & 2 \\ 0 & 1 \end{vmatrix} + 1 \begin{vmatrix} 1 & 3 \\ 0 & 1 \end{vmatrix} \\
&= 2(3 - 2) - 0 + 1(1 - 0) = 3
\end{aligned}
$$

</div>

$\det M = 3 \ne 0$이므로 역행렬이 존재한다. 행렬식이 $0$이면 행(또는 열)들이 서로 종속이라 소거 과정에서 영행이 생기고, 방정식의 해가 없거나 무수히 많다.

- <dfn>가우스 소거법과 가우스-조단 소거법</dfn>: 연립일차방정식 $A\mathbf{x} = \mathbf{b}$를 첨가행렬 $[A \mid \mathbf{b}]$로 쓰고 기본행연산(행 교환, 0이 아닌 상수배, 한 행의 배수를 다른 행에 더하기)을 적용한다.

소거법이 왜 해를 보존하는지가 중요하다. 세 가지 기본행연산은 각각 되돌릴 수 있고(교환은 다시 교환, 상수배는 역수배, 더하기는 빼기), 어느 것도 방정식의 해집합을 바꾸지 않는다. 그래서 연산을 거듭해 쉬운 꼴(기약행사다리꼴)로 만든 뒤 읽은 해가 원래 방정식의 해와 같다. 역행렬도 같은 원리다.

$A$를 $I$로 바꾸는 행연산열 $E_1, E_2, \dots$이 있다면 같은 연산을 $I$에 적용한 결과가 $A^{-1}$이다.

해의 개수는 기약행사다리꼴의 모양으로 판정한다.

| 소거 결과 | 해 | 예 |
|-----------|----|----|
| 모든 변수에 선도 1이 있고 모순 행 없음 | 유일해 | $x + y = 3$, $x - y = 1$ ($x=2$, $y=1$) |
| 선도 1 없는 변수(자유변수) 존재, 모순 행 없음 | 무수히 많은 해 | $x + y = 2$, $2x + 2y = 4$ |
| 모순 행 $[0\ 0 \mid c]$ ($c \ne 0$) | 해 없음 | $x + y = 2$, $2x + 2y = 5$ |

  - <dfn>가우스 소거법</dfn>: 행사다리꼴(REF)로 만든 뒤 후진 대입으로 해를 구한다.
  - <dfn>가우스-조단 소거법</dfn>: 기약행사다리꼴(RREF)까지 진행해 해를 바로 읽는다. $[A \mid I_n]$에 가우스-조단 소거법을 적용해 $[I_n \mid A^{-1}]$을 만들면 역행렬을 구할 수 있다.

<p class="source">근거: dm-05, 5.4 행렬식, 5.5 역행렬, 5.6 행렬과 연립일차방정식 구간</p>

<aside class="supplement">

**보충 설명.** 부울 행렬 $A$의 $k$제곱 $A^{[k]} = A \odot A \odot \dots \odot A$는 일반 행렬곱 $A^k$을 계산한 뒤 0보다 큰 모든 성분을 1로 치환한 결과와 동일하다. 손계산할 때 이 성질을 검산 도구로 쓰면 실수를 줄일 수 있다.

</aside>

## 풀이 예제

### 예제 1: 부울 행렬의 부울곱 계산

<div class="callout callout--ex" data-label="풀이">

두 부울 행렬 $A, B$의 <mark>부울곱</mark> $A \odot B$를 구하자.

$$
A = \begin{pmatrix} 1 & 0 & 1 \\ 0 & 1 & 0 \end{pmatrix}, \qquad
B = \begin{pmatrix} 0 & 1 \\ 1 & 1 \\ 1 & 0 \end{pmatrix}
$$

- $(1,1)$ 성분: $(1 \land 0) \lor (0 \land 1) \lor (1 \land 1) = 0 \lor 0 \lor 1 = 1$
- $(1,2)$ 성분: $(1 \land 1) \lor (0 \land 1) \lor (1 \land 0) = 1 \lor 0 \lor 0 = 1$
- $(2,1)$ 성분: $(0 \land 0) \lor (1 \land 1) \lor (0 \land 1) = 0 \lor 1 \lor 0 = 1$
- $(2,2)$ 성분: $(0 \land 1) \lor (1 \land 1) \lor (0 \land 0) = 0 \lor 1 \lor 0 = 1$

따라서 $A \odot B = \begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}$이다. (참고로 일반 행렬곱이면 $AB = \begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}$이고, 양수 성분을 1로 바꾸면 일치한다.)

</div>

### 예제 2: 가우스-조단 소거법으로 역행렬 구하기

<div class="callout callout--ex" data-label="풀이">

$A = \begin{pmatrix} 1 & 2 \\ 3 & 5 \end{pmatrix}$의 역행렬을 $[A \mid I_2]$로 구하자.

1. 시작: $\left(\begin{array}{cc|cc} 1 & 2 & 1 & 0 \\ 3 & 5 & 0 & 1 \end{array}\right)$
2. $R_2 \leftarrow R_2 - 3R_1$: $\left(\begin{array}{cc|cc} 1 & 2 & 1 & 0 \\ 0 & -1 & -3 & 1 \end{array}\right)$
3. $R_2 \leftarrow -R_2$: $\left(\begin{array}{cc|cc} 1 & 2 & 1 & 0 \\ 0 & 1 & 3 & -1 \end{array}\right)$
4. $R_1 \leftarrow R_1 - 2R_2$: $\left(\begin{array}{cc|cc} 1 & 0 & -5 & 2 \\ 0 & 1 & 3 & -1 \end{array}\right)$

따라서 $A^{-1} = \begin{pmatrix} -5 & 2 \\ 3 & -1 \end{pmatrix}$이다. 검산: $\det(A) = 5 - 6 = -1$이고 $A A^{-1} = \begin{pmatrix} -5+6 & 2-2 \\ -15+15 & 6-5 \end{pmatrix} = I_2$로 정확하다.

</div>

### 예제 3: 가우스 소거법으로 연립방정식 풀기

<div class="callout callout--ex" data-label="풀이">

다음 연립방정식을 풀자.

$$
\begin{aligned}
x + 2y + z &= 8 \\
2x + y - z &= 1 \\
x - y + 2z &= 5
\end{aligned}
$$

1. 첨가행렬 $\left(\begin{array}{ccc|c} 1 & 2 & 1 & 8 \\ 2 & 1 & -1 & 1 \\ 1 & -1 & 2 & 5 \end{array}\right)$.
2. $R_2 \leftarrow R_2 - 2R_1$, $R_3 \leftarrow R_3 - R_1$: 2행 $(0, -3, -3 \mid -15)$, 3행 $(0, -3, 1 \mid -3)$.
3. $R_2 \leftarrow -\tfrac{1}{3} R_2$: 2행 $(0, 1, 1 \mid 5)$.
4. $R_3 \leftarrow R_3 + 3R_2$: 3행 $(0, 0, 4 \mid 12)$. 따라서 $z = 3$.
5. <mark>후진 대입</mark>: $y = 5 - z = 2$, $x = 8 - 2y - z = 8 - 4 - 3 = 1$.
6. 검산: $1 + 4 + 3 = 8$, $2 + 2 - 3 = 1$, $1 - 2 + 6 = 5$로 세 식 모두 성립한다.

</div>

### 예제 4: 부울 행렬로 관계의 합성

<div class="callout callout--ex" data-label="풀이">

집합 $\{1, 2, 3\}$ 위에서 $R$의 행렬이 $M_R = \begin{pmatrix} 1 & 1 & 0 \\ 0 & 0 & 1 \\ 0 & 0 & 0 \end{pmatrix}$이다. $R$을 두 번 거친 관계를 구하자.

1. $M_R \odot M_R$의 첫 행: $M_R$의 첫 행 $(1, 1, 0)$에서 $1$인 위치는 $1, 2$이므로 $M_R$의 1행과 2행을 $\lor$한다. $(1,1,0) \lor (0,0,1) = (1,1,1)$.
2. 둘째 행 $(0, 0, 1)$은 3행 $(0,0,0)$을 고르므로 결과는 $(0,0,0)$. 셋째 행은 $(0,0,0)$이다.
3. $M_R \odot M_R = \begin{pmatrix} 1 & 1 & 1 \\ 0 & 0 & 0 \\ 0 & 0 & 0 \end{pmatrix}$. 해석: $1 R 1 R 1$, $1 R 1 R 2$, $1 R 2 R 3$ 때문에 $1$에서 두 걸음 만에 $1, 2, 3$ 모두에 닿는다.

</div>

<p class="source">근거: dm-05, 5.3.3 부울행렬과 5.6.4 가우스-조단 역행렬 절차를 바탕으로 새 행렬로 구성</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- <mark>**부울곱에서 성분값이 2 이상 나오는 실수**</mark>: 부울곱의 결과는 반드시 $0$ 또는 $1$만 나온다. $1 \lor 1 = 1$이지 $2$가 아니다.
- **역행렬/전치의 곱 순서 뒤집기 누락**: $(AB)^T = B^T A^T$, $(AB)^{-1} = B^{-1} A^{-1}$처럼 곱셈 순서가 반대로 바뀐다.
- **여인수 부호 $(-1)^{i+j}$ 누락**: $3 \times 3$ 행렬식 전개 시 $(1,2)$ 위치와 $(2,1)$ 위치 등은 부호가 음수($-$)임을 잊기 쉽다.
- **기본행연산 중 0 곱하기**: 한 행에 $0$을 곱하면 방정식 정보가 소실되므로 기본행연산은 반드시 $0$이 아닌 상수배만 허용된다.
- **행렬곱의 크기 확인 생략**: $A$가 $2 \times 3$, $B$가 $2 \times 3$이면 $AB$는 정의되지 않는다. 계산 전에 안쪽 두 차원이 같은지 먼저 본다.
- <mark>**교환법칙 가정**</mark>: $(A + B)^2 = A^2 + 2AB + B^2$는 $AB = BA$일 때만 성립한다. 일반적으로는 $A^2 + AB + BA + B^2$이다.
- <mark>**소거 후 해를 읽을 때 자유변수 무시**</mark>: 영행이 생겼다고 해가 없는 것은 아니다. 모순 행 $[0\ 0 \mid c]$가 있어야 해가 없고, $[0\ 0 \mid 0]$이면 자유변수가 있는 무수한 해다.

</div>

<aside class="supplement">

**보충 설명.** 연습 포인트: $3 \times 3$ 부울 행렬의 부울곱 $A \odot B$ 계산과, $[A \mid I]$에 가우스-조단 소거법을 적용해 $3 \times 3$ 역행렬을 구한 뒤 $AA^{-1}=I$로 검산하는 절차를 익혀 둔다.

</aside>

## 핵심 요약

- 행렬곱은 안쪽 차원이 같아야 정의되며 교환법칙이 성립하지 않고, $(AB)^T = B^T A^T$다.
- 부울 행렬의 부울곱 $A \odot B$는 덧셈을 $\lor$, 곱셈을 $\land$로 바꾼 연산으로 관계 합성과 그래프 경로 탐색에 쓰인다.
- $\det(A) \neq 0$이면 역행렬이 존재하며, $[A \mid I_n]$에 가우스-조단 소거법을 적용해 $[I_n \mid A^{-1}]$을 구한다.
