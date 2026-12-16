---
title: 7 이차형식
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

**범위 안내.** 본 단원은 강의 범위 미확인 상태에서 교재 7장 차례(`la-01`, 7.1~7.4절: 이차형식 기본개념, 이차형식의 대각화, 이차형식의 부호와 극값, 기하학에 대한 응용)를 기준으로 작성했다.

</aside>

### 이차형식과 대칭행렬 표현

**이차형식(Quadratic Form)**은 모든 항의 차수가 2인 다항식이며, 대칭행렬 $A = [a_{ij}]$ ($A^T = A$)를 사용해 $Q(\mathbf{x}) = \mathbf{x}^T A \mathbf{x}$로 유일하게 나타낼 수 있다.
- 제곱항 $c_i x_i^2$의 계수 $c_i$는 대각성분 $a_{ii}$에 그대로 적는다.
- 교차항 $d_{ij} x_i x_j$ ($i \neq j$)의 계수 $d_{ij}$는 **반으로 나누어** $a_{ij} = a_{ji} = d_{ij}/2$로 대칭 배치한다.

### 주축 정리 (Principal Axes Theorem)

실대칭행렬 $A$는 직교행렬 $Q$로 $Q^T A Q = D = \operatorname{diag}(\lambda_1, \dots, \lambda_n)$로 직교대각화할 수 있다. 직교 좌표변환 $\mathbf{x} = Q\mathbf{y}$(기하학적으로는 좌표축 회전/대칭)를 적용하면 교차항이 완전히 사라진다.

$$
\begin{aligned}
Q(\mathbf{x}) &= \mathbf{x}^T A \mathbf{x} = \mathbf{y}^T (Q^T A Q)\mathbf{y} \\
&= \lambda_1 y_1^2 + \lambda_2 y_2^2 + \dots + \lambda_n y_n^2
\end{aligned}
$$

### 정부호성 분류와 판별법

0이 아닌 모든 $\mathbf{x} \neq \mathbf{0}$에 대해 $Q(\mathbf{x})$의 부호로 이차형식(및 대칭행렬 $A$)을 분류한다.

![이차형식 Q(x) = x^T A x 의 주축 정리 직교 변환과 고윳값/선행주부분행렬식 정부호성 판별](../../../assets/chapters/linear-algebra/07-quadratic-forms.svg)

| 분류 | 부호 조건 ($\forall \mathbf{x} \neq \mathbf{0}$) | 고윳값 조건 |
|---|---|---|
| 양정부호 (Positive Definite) | $Q(\mathbf{x}) > 0$ | 모든 $\lambda_i > 0$ |
| 양반정부호 (Positive Semidefinite) | $Q(\mathbf{x}) \ge 0$ | 모든 $\lambda_i \ge 0$ |
| 음정부호 (Negative Definite) | $Q(\mathbf{x}) < 0$ | 모든 $\lambda_i < 0$ |
| 음반정부호 (Negative Semidefinite) | $Q(\mathbf{x}) \le 0$ | 모든 $\lambda_i \le 0$ |
| 부정부호 (Indefinite) | 양수와 음수 둘 다 가능 | 양수 고윳값과 음수 고윳값이 공존 |

**실베스터 판정법(Sylvester's Criterion)**: $A$의 왼쪽 위부터 크기 $1\times1, 2\times2, \dots, n\times n$ 부분행렬의 행렬식(선행 주부분행렬식, leading principal minors)을 $\Delta_1, \Delta_2, \dots, \Delta_n$이라 하자.
- **양정부호 $\iff$ 모든 $\Delta_k > 0$** ($\Delta_1 > 0, \Delta_2 > 0, \dots, \Delta_n > 0$).
- **음정부호 $\iff$ $(-1)^k \Delta_k > 0$** ($\Delta_1 < 0, \Delta_2 > 0, \Delta_3 < 0, \dots$ 교대 부호).

### 극값과 이차곡선 응용

- **다변수 극값 판정**: 임계점($\nabla f = \mathbf{0}$)에서 헤세 행렬(Hessian) $H$가 양정부호이면 **극소**, 음정부호이면 **극대**, 부정부호이면 **안장점(saddle point)**이다.
- **이차곡선 $a x_1^2 + 2b x_1 x_2 + c x_2^2 = k$ ($k > 0$)**: 주축 정리로 $\lambda_1 y_1^2 + \lambda_2 y_2^2 = k$로 바꿀 때 $\lambda_1, \lambda_2 > 0$이면 **타원**, 부호가 반대($\lambda_1 \lambda_2 < 0$)이면 **쌍곡선**, 하나가 $0$이면 평행 직선 쌍 또는 포물선(일차항 존재 시)이다.

<p class="source">근거: la-01, 차례 7.1~7.4절(이차형식 기본개념, 대각화, 부호와 극값, 기하학 응용)</p>

## 풀이 예제

### 예제 1: 이차형식의 대각화와 이차곡선 식별

이차곡선 $5x_1^2 - 4x_1 x_2 + 5x_2^2 = 18$의 교차항을 제거하고 도형을 식별하자.

1. 대칭행렬 작성: 교차항 계수 $-4$를 반으로 나누어 $A = \begin{pmatrix} 5 & -2 \\ -2 & 5 \end{pmatrix}$.
2. 고윳값 구하기: $(5-\lambda)^2 - 4 = 0 \Rightarrow (5-\lambda) = \pm 2 \Rightarrow \lambda_1 = 7$, $\lambda_2 = 3$.
3. 정규직교 고유벡터:
   - $\lambda_1 = 7$: $\mathbf{q}_1 = \frac{1}{\sqrt{2}}(1, -1)^T$
   - $\lambda_2 = 3$: $\mathbf{q}_2 = \frac{1}{\sqrt{2}}(1, 1)^T$
   (행렬식 $+1$인 순수 회전이 되도록 $\det(Q) = +1$을 맞추면 $Q = \frac{1}{\sqrt{2}}\begin{pmatrix} 1 & 1 \\ -1 & 1 \end{pmatrix}$, 즉 $-45^\circ$ 회전이다.)
4. 새 좌표계 방정식: $7y_1^2 + 3y_2^2 = 18 \iff \dfrac{y_1^2}{18/7} + \dfrac{y_2^2}{6} = 1$.
5. 두 고윳값이 모두 양수이므로 **양정부호**이며, 도형은 $45^\circ$ 회전된 **타원**이다.

### 예제 2: 실베스터 판정법으로 $3 \times 3$ 행렬의 정부호성 판별

대칭행렬 $B = \begin{pmatrix} 2 & -1 & 0 \\ -1 & 2 & -1 \\ 0 & -1 & 2 \end{pmatrix}$의 정부호성을 고윳값 계산 없이 실베스터 판정법으로 판별하자.

1. $\Delta_1 = 2 > 0$
2. $\Delta_2 = \det\begin{pmatrix} 2 & -1 \\ -1 & 2 \end{pmatrix} = 4 - 1 = 3 > 0$
3. $\Delta_3 = \det(B) = 2(4-1) - (-1)(-2-0) = 6 - 2 = 4 > 0$

모든 선행 주부분행렬식이 양수이므로 $B$는 **양정부호(positive definite)**다.

<aside class="supplement">

**보충 설명.** 실베스터 판정법은 양정부호와 음정부호 판별에는 매우 빠르지만, **양반정부호(PSD)**를 판별할 때는 선행 주부분행렬식만 $\ge 0$인지 보는 것으로는 부족하고 **모든** 주부분행렬식이 $\ge 0$이어야 한다. 예를 들어 $\operatorname{diag}(0, -1)$은 $\Delta_1 = 0, \Delta_2 = 0$이지만 음반정부호다.

</aside>

## 자주 틀리는 부분

- **교차항 계수를 반으로 나누지 않는 실수**: $x_1^2 + 6x_1 x_2 + 2x_2^2$의 대칭행렬 비대각 성분은 $6$이 아니라 **$3$**이다($3x_1x_2 + 3x_2x_1 = 6x_1x_2$).
- **음정부호의 실베스터 부호 착각**: 음정부호는 $\Delta_1, \Delta_2, \Delta_3$이 모두 음수인 것이 아니라 **$-, +, -, +$ 교대 부호**다(예: $-I_2$는 $\Delta_1 = -1 < 0$, $\Delta_2 = +1 > 0$).
- **직교행렬 $Q$의 행렬식 부호**: 좌표축의 순수 회전으로 이차곡선을 그리려면 $\det(Q) = +1$이어야 한다. 만약 $\det(Q) = -1$이면 고유벡터 하나의 부호를 뒤집어(예: $\mathbf{q}_2 \to -\mathbf{q}_2$) $\det(Q) = +1$로 맞춘다.
- **반정부호에서 $\Delta_k \ge 0$ 오용**: 선행 주부분행렬식 조건은 엄격한 정부호(PD/ND)에만 바로 적용한다.

<aside class="supplement">

**보충 설명.** 연습 포인트: (1) 이차식을 대칭행렬 $A$로 변환하고 주축 정리로 표준형 구하기, (2) 실베스터 판정법으로 양정부호/음정부호 판별하기, (3) 2변수 함수의 헤세 행렬을 구해 임계점의 극대/극소/안장점 판정하기를 연습한다.

</aside>

## 핵심 요약

- 모든 이차형식은 교차항 계수를 반분해 대칭행렬 $A$로 $Q(\mathbf{x}) = \mathbf{x}^T A \mathbf{x}$로 표현되며, 주축 정리($\mathbf{x} = Q\mathbf{y}$)로 교차항이 없는 $\sum \lambda_i y_i^2$ 형태로 대각화된다.
- 양정부호는 모든 고윳값 $> 0$ (실베스터: 모든 $\Delta_k > 0$), 음정부호는 모든 고윳값 $< 0$ (실베스터: $(-1)^k \Delta_k > 0$)이다.
- 정부호성은 다변수 함수 헤세 행렬의 극값 판정과 이차곡선(타원, 쌍곡선)의 기하학적 분류에 직접 쓰인다.

