---
title: Backpropagation
subject: deep-learning
order: 7
summary: 순전파로 중간값을 저장하고 역전파로 연쇄 법칙을 되짚어 모든 파라미터의 기울기를 구하는 과정을 손으로 따라간다.
coverage: mixed
sources:
  - { id: dl-07, pages: "1-30" }
  - { id: dl-27 }
  - { id: dl-19, pages: "1-7" }
---

## 이 단원에서 배울 것

- 순전파와 역전파의 역할을 구분하고, 역전파가 기울기를 효율적으로 구하는 이유를 <mark>설명할</mark> 수 있다.
- <mark>층별 역전파</mark> 식을 행렬 형태로 쓰고, 작은 스칼라 망에서 모든 기울기를 손으로 계산할 수 있다.
- <mark>활성화</mark> 함수를 바꾸면 역전파 식에서 무엇이 달라지는지 말할 수 있다.

## 핵심 개념: 지역 기울기를 곱해 거꾸로 전달하기

### 왜 역전파인가

역전파가 없다면 기울기를 어떻게 구했을까? 가장 단순한 방법은 수치 미분이다. 파라미터 하나를 아주 조금($\epsilon$) 바꿔 손실이 얼마나 변하는지 재는 것이다. 파라미터가 $P$개이면 순전파를 $P$번 더 해야 한다. 파라미터가 100만 개이면 한 번의 갱신을 위해 순전파를 100만 번 하는 셈이라 불가능하다.

<div class="callout callout--def" data-label="정의">

<mark>**역전파**</mark>는 순전파 한 번과 역전파 한 번, 즉 순전파의 두세 배 비용으로 모든 파라미터의 기울기를 한꺼번에 구한다. 이 효율 덕분에 수십억 파라미터 모델의 학습이 가능해졌다.

</div>

학습은 순전파로 손실을 계산하고, 역전파로 기울기를 구한 뒤, 파라미터를 갱신하는 순환이다. 파라미터 수가 수백만이면 파라미터마다 손실 전체를 따로 미분할 수 없다. 역전파는 큰 함수를 한꺼번에 미분하는 대신 각 노드의 지역 기울기를 구하고, 연쇄 법칙으로 출력에서 입력 쪽으로 곱해 나간다.

순전파에서 저장해 둔 중간값을 재사용하므로 같은 계산을 반복하지 않는다. 이 알고리즘은 1986년 럼멜하트, 힌턴, 윌리엄스가 정리해 널리 알려졌다.

계산 그래프로 예를 들면 $f(x,y,z) = (x+y)z$는 $q = x+y$, $f = qz$로 나뉜다.

순전파에서 $q$를 저장하고, 역전파에서 $\partial f/\partial q = z$, $\partial f/\partial z = q$, $\partial f/\partial x = \partial f/\partial q \cdot \partial q/\partial x = z$를 곱한다.

기본 연산 노드(게이트)가 기울기를 어떻게 흘려보내는지 알아 두면 복잡한 그래프도 읽을 수 있다.

| 노드 | 순전파 | 들어오는 기울기 $g$에 대한 역전파 |
|---|---|---|
| 덧셈 $q = x + y$ | 합 | 두 입력에 $g$를 그대로 복사 |
| 곱셈 $q = xy$ | 곱 | $x$에 $g\cdot y$, $y$에 $g\cdot x$ (서로 상대 값을 곱함) |
| ReLU $q = \max(0, x)$ | 최댓값 | $x > 0$이면 $g$를 통과, 아니면 0 |
| 복사(분기) | 한 값을 여러 곳에 사용 | 각 경로에서 오는 기울기를 모두 더함 |

마지막 줄이 특히 중요하다. 한 값이 두 곳에서 쓰이면 두 경로의 기울기를 합산한다. 이것이 여러 갈래가 합쳐지는 잔차 연결이나 가중치 공유(RNN, CNN)에서 기울기가 합산되는 이유다.

<p class="source">근거: dl-07, 역전파 알고리즘과 계산 그래프 구간</p>

### 층 <mark>단위</mark> 식

각 식이 왜 그런 모양인지 차원으로 확인해 보자. 층 $k$에서 $\boldsymbol{\Omega}_k \in \mathbb{R}^{D_{k+1}\times D_k}$이고 $\partial\ell/\partial\mathbf{f}_k \in \mathbb{R}^{D_{k+1}}$, $\mathbf{h}_k \in \mathbb{R}^{D_k}$이다.

1. 가중치 기울기: $(D_{k+1}\times1)(1\times D_k) = D_{k+1}\times D_k$로 $\boldsymbol{\Omega}_k$와 같은 모양이다. 원소로는 $\partial\ell/\partial\Omega_{ij} = (\partial\ell/\partial f_i)\,h_j$이며, "출력 $i$가 틀린 정도 곱하기 입력 $j$의 크기"로 읽는다.
2. 이전 층으로 보내는 기울기: $\boldsymbol{\Omega}_k^\top\,\partial\ell/\partial\mathbf{f}_k$는 $(D_k\times D_{k+1})(D_{k+1}) = D_k$다. 순전파에서 $\boldsymbol{\Omega}_k$로 보낸 신호를 같은 가중치로 거꾸로 모으는 것이다.
3. 그다음 $a'$를 원소별로 곱해 활성화 함수의 접힘을 반영한다.

층별 선형 결합을 $\mathbf{f}_k = \boldsymbol{\beta}_k + \boldsymbol{\Omega}_k\mathbf{h}_k$, 활성화 $\mathbf{h}_{k+1} = a[\mathbf{f}_k]$라 하고 손실을 $\ell$이라 하자.

마지막 층에서 시작해 $\partial \ell/\partial \mathbf{f}_K$를 구한 다음 $k = K, K-1, \dots, 0$ 순으로 다음 세 식을 쓴다.

<figure class="viz" data-viz="steps">
<p class="viz-title">그림. 역전파: 저장하고 거슬러 올라간다</p>
<div class="viz-stage">
<ol class="viz-steps">
<li>
<h4>순전파와 캐시</h4>
<ol class="viz-flow"><li><b>z = Wx + b</b></li><li><b>h = a(z)</b><span>z, h 저장</span></li><li><b>ŷ</b></li></ol>
<p>층마다 계산하면서 중간값 z와 h를 저장해 둔다.</p>
</li>
<li>
<h4>손실</h4>
<ol class="viz-flow"><li><b>L(y, ŷ)</b><span>스칼라</span></li><li><b>∂L/∂ŷ</b><span>역전파의 시작</span></li></ol>
<p>출력과 정답으로 손실 L을 구하고, ŷ에 대한 미분에서 출발한다.</p>
</li>
<li>
<h4>연쇄 법칙으로 거슬러</h4>
<ol class="viz-flow"><li><b>∂L/∂z</b></li><li><b>∂L/∂W, ∂L/∂b</b></li><li><b>∂L/∂h (이전 층)</b></li></ol>
<p>뒤층에서 앞층으로, 층마다 저장한 값으로 기울기를 구한다.</p>
</li>
</ol>
</div>
<figcaption>순전파 값을 저장하는 만큼 메모리를 쓰고, 그 대가로 모든 파라미터의 기울기를 한 번의 역방향 계산으로 얻는다.</figcaption>
</figure>

<div class="callout callout--key" data-label="공식">

$$
\frac{\partial \ell}{\partial \boldsymbol{\beta}_k} = \frac{\partial \ell}{\partial \mathbf{f}_k}, \qquad
\frac{\partial \ell}{\partial \boldsymbol{\Omega}_k} = \frac{\partial \ell}{\partial \mathbf{f}_k}\,\mathbf{h}_k^\top
$$

</div>

<div class="callout callout--key" data-label="공식">

$$
\frac{\partial \ell}{\partial \mathbf{f}_{k-1}} = a'[\mathbf{f}_{k-1}] \odot \left( \boldsymbol{\Omega}_k^\top \frac{\partial \ell}{\partial \mathbf{f}_k} \right)
$$

</div>

ReLU에서는 $a'[f] = \mathbb{1}[f > 0]$이므로 기울기가 켜진 유닛으로만 흐른다. 가중치 기울기가 이전 층 활성값 $\mathbf{h}_k$를 필요로 하기 때문에 순전파 값을 메모리에 저장해야 한다. 이 구조에서 활성화 함수를 다른 함수로 바꾸면 $a'$ 항만 바뀌고 나머지 식은 그대로다.

### <mark>자동 미분</mark>

PyTorch에서는 순전파 중 연산 그래프가 기록되고 `loss.backward()`가 위 식을 자동으로 적용한다.

```python
import torch

x = torch.tensor(2.0)
w1 = torch.tensor(0.5, requires_grad=True)
b1 = torch.tensor(-0.5, requires_grad=True)
w2 = torch.tensor(1.5, requires_grad=True)
b2 = torch.tensor(0.2, requires_grad=True)

h = torch.relu(w1 * x + b1)
loss = (w2 * h + b2 - 2.0) ** 2
loss.backward()
print(w1.grad.item(), w2.grad.item())  # -6.3 -1.05
```

<p class="source">근거: dl-07, 층별 역전파 구간. dl-27, 손실 함수와 역전파 실습 코드의 구조</p>

<aside class="supplement">

**보충 설명.** 위 행렬 식에서 $\odot$는 원소별 곱이다. 벡터 식을 전개한 스칼라 식과 모양을 맞춰 보면 $\partial\ell/\partial\boldsymbol{\Omega}_k$의 크기가 $\boldsymbol{\Omega}_k$와 같은지 검산할 수 있다.

</aside>

## 풀이 예제

### 예제 1: <mark>스칼라</mark> 망의 모든 기울기

<div class="callout callout--ex" data-label="풀이">

망 $z = w_1 x + b_1$, $h = \operatorname{ReLU}(z)$, $\hat{y} = w_2 h + b_2$, 손실 $\ell = (\hat{y} - y)^2$이다. $x = 2$, $y = 2$, $w_1 = 0.5$, $b_1 = -0.5$, $w_2 = 1.5$, $b_2 = 0.2$이다.

순전파:

1. $z = 0.5\cdot 2 - 0.5 = 0.5$, $h = 0.5$.
2. $\hat{y} = 1.5\cdot 0.5 + 0.2 = 0.95$, $\ell = (0.95 - 2)^2 = 1.1025$.

역전파:

3. $\partial\ell/\partial\hat{y} = 2(\hat{y} - y) = -2.1$.
4. $\partial\ell/\partial w_2 = -2.1\cdot h = -1.05$, $\partial\ell/\partial b_2 = -2.1$.
5. $\partial\ell/\partial h = -2.1\cdot w_2 = -3.15$.
6. $z = 0.5 > 0$이므로 ReLU 기울기는 1이고 $\partial\ell/\partial z = -3.15$.
7. $\partial\ell/\partial w_1 = -3.15\cdot x = -6.3$, $\partial\ell/\partial b_1 = -3.15$.

갱신($\eta = 0.02$): $w_1 = 0.626$, $b_1 = -0.437$, $w_2 = 1.521$, $b_2 = 0.242$. 새 순전파는 $z = 0.815$, $\hat{y} = 1.4816$, $\ell \approx 0.2687$로 처음의 $1.1025$보다 줄었다.

</div>

### 예제 2: <mark>활성화</mark> 함수를 Leaky ReLU로 바꾸기

<div class="callout callout--ex" data-label="풀이">

같은 구조에서 $b_1 = -1.5$, $y = 1$로 바꾸고 활성화를 Leaky ReLU($z>0$이면 $z$, 아니면 $0.1z$)로 한다.

1. $z = 0.5\cdot 2 - 1.5 = -0.5$, $h = 0.1\cdot(-0.5) = -0.05$.
2. $\hat{y} = 1.5\cdot(-0.05) + 0.2 = 0.125$, $\ell = (0.125 - 1)^2 = 0.7656$.
3. $\partial\ell/\partial\hat{y} = -1.75$, $\partial\ell/\partial w_2 = -1.75\cdot(-0.05) = 0.0875$, $\partial\ell/\partial b_2 = -1.75$.
4. $\partial\ell/\partial h = -1.75\cdot 1.5 = -2.625$. 음수 구간의 기울기는 $0.1$이므로 $\partial\ell/\partial z = -0.2625$.
5. $\partial\ell/\partial w_1 = -0.2625\cdot 2 = -0.525$, $\partial\ell/\partial b_1 = -0.2625$.

같은 상황에서 ReLU였다면 $z<0$이라 $\partial\ell/\partial z = 0$이 되어 $w_1$, $b_1$이 갱신되지 않는다. Leaky ReLU와 ELU는 음수 영역에도 작은 기울기를 흘려 죽은 뉴런 문제를 줄인다. ELU의 도함수는 $z<0$에서 $\alpha e^{z}$이다.

</div>

### 예제 3: 시그모이드의 기울기 <mark>소실</mark>

<div class="callout callout--ex" data-label="풀이">

시그모이드의 도함수는 $\sigma(1-\sigma) \le 0.25$이다. 층 10개를 지나며 활성화 도함수만 곱해도 $0.25^{10} \approx 9.5\times 10^{-7}$ 이하로 줄어, 입력에 가까운 층은 거의 갱신되지 않는다.

</div>

### 예제 4: 계산 그래프에서 <mark>게이트별 역전파</mark>

<div class="callout callout--ex" data-label="풀이">

$f(x,y,z) = (x+y)z$에서 $x = -2$, $y = 5$, $z = -4$일 때 모든 기울기를 구한다.

1. 순전파: $q = x + y = 3$, $f = qz = 3\cdot(-4) = -12$.
2. 출력의 기울기 $\partial f/\partial f = 1$에서 시작한다.
3. 곱셈 게이트: $\partial f/\partial q = z = -4$, $\partial f/\partial z = q = 3$.
4. 덧셈 게이트: 들어온 $-4$를 그대로 복사해 $\partial f/\partial x = -4$, $\partial f/\partial y = -4$.
5. 해석: $z$가 음수이므로 $x$나 $y$를 키우면 $f$는 줄어든다. 각 기울기의 부호가 직관과 맞는다.

</div>

### 예제 5: 수치 미분으로 기울기 검증하기

<div class="callout callout--ex" data-label="풀이">

예제 1의 $\partial\ell/\partial w_2 = -1.05$를 중심 차분이 아닌 단순 차분으로 확인한다.

1. $w_2$를 $0.001$ 키운다: $w_2 = 1.501$.
2. 새 예측: $\hat{y} = 1.501\cdot0.5 + 0.2 = 0.9505$, 새 손실 $(0.9505 - 2)^2 = 1.0495^2 \approx 1.101450$.
3. 차이: $(1.101450 - 1.1025)/0.001 = -1.05$.
4. 해석적 기울기 $-1.05$와 일치한다. 이런 "기울기 검사"는 역전파를 직접 구현할 때 오류를 찾는 표준 방법이다. 허용 오차는 상대 오차 $10^{-5}$ 안팎을 쓴다.

</div>

### 예제 6: 한 값이 두 곳에서 쓰일 때

<div class="callout callout--ex" data-label="풀이">

$f = w\cdot x + w\cdot y$에서 $w = 3$, $x = 2$, $y = 5$이다. 순전파에서 $w$가 두 곱셈에 모두 쓰인다.

1. 순전파: $f = 6 + 15 = 21$.
2. 두 경로의 기울기: 첫째 곱에서 $\partial f/\partial w = x = 2$, 둘째 곱에서 $y = 5$.
3. 합산: 총 $\partial f/\partial w = 2 + 5 = 7$. 식 $f = w(x+y)$를 정리해 미분해도 $x + y = 7$로 같다.
4. 같은 파라미터를 여러 위치에서 쓰는 합성곱과 순환 신경망의 기울기가 모든 위치의 합이 되는 이유다.

</div>

<p class="source">근거: dl-07, 작은 예제로 보는 역전파 구간. dl-19, 2025-2학기 중간고사의 활성화 함수를 바꾸는 역전파 유도 유형을 새 값으로 재구성</p>

<aside class="supplement">

보충 설명. 손계산 검산법: 계산한 기울기 방향으로 아주 작은 $\eta$만큼 움직였을 때 손실이 줄어드는지 확인한다. 예제 1의 갱신이 그 검산이다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>순서</mark>**: 역전파는 출력층에서 입력층 쪽으로 진행한다. 순서를 거꾸로 하면 이미 계산한 값을 재사용할 수 없다.
- **<mark>활성화 도함수 누락</mark>**: $\boldsymbol{\Omega}_k^\top \partial\ell/\partial\mathbf{f}_k$만 쓰고 $a'$를 곱하지 않는 실수가 많다.
- **<mark>저장값 없이 계산</mark>**: $\partial\ell/\partial\boldsymbol{\Omega}_k$에는 순전파 활성값이 필요하다. 어떤 값을 저장해야 하는지 말할 수 있어야 한다.
- **<mark>ReLU 경계</mark>**: $z=0$에서는 미분이 정의되지 않으므로 구현은 0 또는 1 중 하나로 약속한다.
- **분기 지점의 기울기**: 한 값이 여러 곳에서 쓰이면 기울기를 평균이 아니라 합한다.
- **역전파를 "오차를 거꾸로 흘려보내는 것"으로만 이해**: 정확히는 손실의 각 값에 대한 민감도(편미분)를 연쇄 법칙으로 곱해 전파하는 것이다. 값이 아니라 기울기가 흐른다.

</div>

<aside class="supplement">

**보충 설명.** 활성화를 바꾸는 문제는 풀이 틀이 같다. 바꾸는 것은 $a'$ 하나이므로 식 전체를 새로 유도하지 말고 달라지는 항만 서술한다.

</aside>

## 핵심 요약

- 역전파는 출력에서 입력으로 <mark>연쇄 법칙</mark>을 적용해 모든 기울기를 한 번의 역방향 계산으로 구한다.
- $\partial\ell/\partial\mathbf{f}_{k-1} = a'[\mathbf{f}_{k-1}]\odot(\boldsymbol{\Omega}_k^\top\partial\ell/\partial\mathbf{f}_k)$, $\partial\ell/\partial\boldsymbol{\Omega}_k = (\partial\ell/\partial\mathbf{f}_k)\mathbf{h}_k^\top$이다.
- <mark>활성화</mark> 함수를 바꾸면 달라지는 것은 도함수 항 $a'$뿐이다.
