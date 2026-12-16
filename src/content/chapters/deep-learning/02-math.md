---
title: L02 수학 기초
subject: deep-learning
order: 2
summary: 텐서와 행렬 곱, 기울기, 확률의 기본 규칙, 엔트로피를 딥러닝 계산에 필요한 만큼 정리한다.
coverage: mixed
sources:
  - { id: dl-02, pages: "1-22" }
  - { id: dl-22, pages: "1-2" }
  - { id: dl-24, pages: "1-8" }
---

## 이 단원에서 배울 것

- 스칼라, 벡터, 행렬, 텐서의 차원과 내적, 노름, 행렬 곱을 계산할 수 있다.
- 다변수 함수의 기울기가 가리키는 방향을 이해하고 경사 하강 한 걸음을 손으로 계산할 수 있다.
- 주변화, 조건부 확률, 베이즈 규칙, 엔트로피를 사용해 간단한 확률 문제를 풀 수 있다.

## 핵심 개념: 데이터를 표현하고 오차를 따라 내려가기

딥러닝의 수학은 세 가지 질문에 대응한다. 입력과 가중치를 어떻게 적을까(선형대수), 오차가 줄어드는 방향을 어떻게 찾을까(미분), 불확실한 관측을 어떻게 다룰까(확률)이다.

### 텐서와 연산

- 스칼라는 0차원 수 $x \in \mathbb{R}$, 벡터는 1차원 배열 $\mathbf{x} \in \mathbb{R}^n$, 행렬은 2차원 배열 $\mathbf{A} \in \mathbb{R}^{m \times n}$이다. 차원이 더 높은 배열은 모두 텐서라 부르고, PyTorch의 `torch.tensor`가 이 모두를 한 자료형으로 다룬다.
- 노름은 벡터의 크기를 재는 도구다. $\ell_1$은 절댓값의 합, $\ell_2$는 제곱합의 제곱근, $\ell_\infty$는 가장 큰 성분의 절댓값이다.

![딥러닝 수학 기초: 텐서 차원(스칼라~4D), 내적/코사인 유사도, 기울기(Gradient)와 교차 엔트로피](../../../assets/chapters/deep-learning/02-math.svg)

$$
\|\mathbf{x}\|_1 = \sum_i |x_i|, \qquad \|\mathbf{x}\|_2 = \sqrt{\sum_i x_i^2}, \qquad \|\mathbf{x}\|_\infty = \max_i |x_i|
$$

- 내적 $\mathbf{x}^\top \mathbf{y} = \sum_i x_i y_i = \|\mathbf{x}\|\|\mathbf{y}\|\cos\theta$는 두 벡터가 얼마나 같은 방향인지 나타낸다. 내적이 0이면 직교한다.
- 행렬 곱 $(\mathbf{A}\mathbf{B})_{ij} = \sum_k a_{ik} b_{kj}$는 안쪽 차원이 같아야 한다. $\mathbf{A} \in \mathbb{R}^{m \times k}$, $\mathbf{B} \in \mathbb{R}^{k \times n}$이면 결과는 $\mathbb{R}^{m \times n}$이다. 뉴런 $m$개짜리 층이 입력 $\mathbf{x} \in \mathbb{R}^k$를 처리하는 계산이 바로 $\mathbf{y} = \mathbf{W}\mathbf{x}$이며, $\mathbf{W} \in \mathbb{R}^{m \times k}$이다.

<p class="source">근거: dl-02, 텐서와 벡터와 행렬 연산 구간</p>

### 기울기와 최적화

스칼라 함수 $f:\mathbb{R}^n \to \mathbb{R}$의 기울기(gradient)는 각 변수에 대한 편미분을 모은 벡터다.

$$
\nabla f(\mathbf{x}) = \left(\frac{\partial f}{\partial x_1}, \dots, \frac{\partial f}{\partial x_n}\right)^\top
$$

기울기는 함수가 가장 가파르게 증가하는 방향을 가리키므로, 값을 줄이려면 반대로 움직인다. 이것이 경사 하강이다.

$$
\mathbf{x} \leftarrow \mathbf{x} - \eta \nabla f(\mathbf{x})
$$

$f:\mathbb{R}^n \to \mathbb{R}$이면 $\nabla f$는 $\mathbb{R}^n \to \mathbb{R}^n$으로 가는 함수라는 점에 주의한다. 자주 쓰는 공식은 $\nabla_{\mathbf{x}}(\mathbf{b}^\top \mathbf{x}) = \mathbf{b}$, $\nabla_{\mathbf{x}}(\mathbf{x}^\top \mathbf{A}\mathbf{x}) = (\mathbf{A}+\mathbf{A}^\top)\mathbf{x}$이다. 합성 함수는 연쇄 법칙 $\frac{dz}{dx} = \frac{dz}{dy}\frac{dy}{dx}$로 미분하며, 이 규칙이 7단원 역전파의 뼈대다.

<p class="source">근거: dl-02, 행렬 미분과 기울기 구간. dl-22, 과제 1 이차 함수 최적화 유형</p>

### 확률과 정보 이론

- 주변화: $P(A) = \sum_B P(A, B)$. 결합 확률을 다른 변수에 대해 모두 더하면 한 변수의 확률이 된다.
- 조건부 확률: $P(A \mid B) = P(A,B)/P(B)$.
- 베이즈 규칙: $P(A \mid B) = \dfrac{P(B \mid A)P(A)}{P(B)}$. 분모 $P(B)$는 주변화로 구한다.
- 기댓값은 확률로 가중한 평균이고, 엔트로피 $H(p) = -\sum_x p(x)\log p(x)$는 분포의 불확실성이다. 로그의 밑이 2이면 단위는 비트다.

<p class="source">근거: dl-02, 확률과 정보 이론 구간</p>

<aside class="supplement">

**보충 설명.** 기울기 공식 $\nabla(\mathbf{x}^\top\mathbf{A}\mathbf{x}) = (\mathbf{A}+\mathbf{A}^\top)\mathbf{x}$는 $\mathbf{A}$가 대칭이면 $2\mathbf{A}\mathbf{x}$로 줄어든다. 손계산에서는 공식을 외우기보다 식을 $x_1, x_2$로 모두 전개해서 편미분하는 편이 실수가 적다.

</aside>

## 풀이 예제

### 예제 1: 내적, 노름, 각도

$\mathbf{u} = (1, -2, 4)^\top$, $\mathbf{v} = (3, 0, -1)^\top$이다.

1. 내적: $1\cdot 3 + (-2)\cdot 0 + 4\cdot(-1) = -1$.
2. 노름: $\|\mathbf{u}\|_2 = \sqrt{1+4+16} = \sqrt{21}$, $\|\mathbf{v}\|_2 = \sqrt{9+0+1} = \sqrt{10}$.
3. 코사인: $\cos\theta = \dfrac{-1}{\sqrt{21}\sqrt{10}} = \dfrac{-1}{\sqrt{210}} \approx -0.069$. 내적이 음수이므로 두 벡터 사이 각은 $90^\circ$보다 조금 크다.

### 예제 2: 이차 함수의 경사 하강 한 걸음

$f(x_1, x_2) = x_1^2 + x_1 x_2 + 2x_2^2 - 3x_1$이고 시작점은 $(2, 1)$, 학습률 $\eta = 0.1$이다.

1. 편미분: $\partial f/\partial x_1 = 2x_1 + x_2 - 3$, $\partial f/\partial x_2 = x_1 + 4x_2$.
2. $(2,1)$에서의 기울기: $(4+1-3,\ 2+4) = (2, 6)$.
3. 갱신: $(2 - 0.1\cdot 2,\ 1 - 0.1\cdot 6) = (1.8, 0.4)$.
4. 확인: $f(2,1) = 4+2+2-6 = 2$이고 $f(1.8, 0.4) = 3.24 + 0.72 + 0.32 - 5.4 = -1.12$이므로 값이 줄었다.

### 예제 3: 베이즈 규칙과 엔트로피

어떤 질환의 유병률이 2%이고, 검사는 환자를 90% 확률로 양성으로, 정상인을 5% 확률로 양성으로 판정한다.

1. 양성 확률(주변화): $P(+) = 0.9\cdot 0.02 + 0.05\cdot 0.98 = 0.018 + 0.049 = 0.067$.
2. 양성일 때 환자일 확률: $P(\text{환자}\mid +) = 0.018/0.067 \approx 0.269$. 검사가 정확해 보여도 유병률이 낮으면 양성의 약 73%는 정상인이다.
3. 분포 $p = (0.5, 0.25, 0.25)$의 엔트로피(밑 2): $-(0.5\log_2 0.5 + 2\cdot 0.25\log_2 0.25) = 0.5 + 1.0 = 1.5$비트.

<p class="source">근거: dl-02, 연습 문제 유형. dl-24, 과제 1 풀이의 계산 절차</p>

<aside class="supplement">

**보충 설명.** 위 수치는 모두 새로 만든 값이다. 예제 3은 교안의 주변화 규칙과 베이즈 규칙을 한 문제로 합친 보충 문제다.

</aside>

## 자주 틀리는 부분

- **기울기 방향**: 기울기는 함수가 증가하는 방향이다. 손실을 줄이려면 $-\nabla f$로 움직인다. 부호를 빼먹는 실수가 가장 흔하다.
- **행렬 곱의 차원**: $\mathbf{A}\mathbf{B}$가 정의되는 조건은 $\mathbf{A}$의 열 수와 $\mathbf{B}$의 행 수가 같은 것이다. 순서를 바꾸면 결과도, 정의 여부도 달라진다.
- **주변 확률과 조건부 확률 혼동**: $P(A,B)/P(B)$는 주변 확률이 아니라 $P(A \mid B)$이다.
- **기울기 정의역**: $f:\mathbb{R}^M \to \mathbb{R}$의 기울기는 $\mathbb{R}^M \to \mathbb{R}^M$ 함수다. 스칼라가 아니다.

<aside class="supplement">

**보충 설명.** 노름 표기에서 첨자가 없는 $\|\mathbf{x}\|$는 보통 $\ell_2$ 노름을 뜻한다. 정규화 단원에서 $\ell_1$과 $\ell_2$를 구분해 쓰므로 첨자를 확인하는 습관을 들인다.

</aside>

## 핵심 요약

- 층 하나의 계산은 $\mathbf{y} = \mathbf{W}\mathbf{x}$ 꼴의 행렬 곱이며, 차원 맞추기가 첫 번째 검산이다.
- 기울기는 가장 가파른 증가 방향이므로 학습은 $\mathbf{x} \leftarrow \mathbf{x} - \eta\nabla f$로 진행한다.
- 주변화와 베이즈 규칙으로 확률을 계산하고, 엔트로피로 분포의 불확실성을 잰다.

