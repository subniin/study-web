---
title: L07 Backpropagation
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

- 순전파와 역전파의 역할을 구분하고, 역전파가 기울기를 효율적으로 구하는 이유를 설명할 수 있다.
- 층별 역전파 식을 행렬 형태로 쓰고, 작은 스칼라 망에서 모든 기울기를 손으로 계산할 수 있다.
- 활성화 함수를 바꾸면 역전파 식에서 무엇이 달라지는지 말할 수 있다.

## 핵심 개념: 지역 기울기를 곱해 거꾸로 전달하기

### 왜 역전파인가

학습은 순전파로 손실을 계산하고, 역전파로 기울기를 구한 뒤, 파라미터를 갱신하는 순환이다. 파라미터 수가 수백만이면 파라미터마다 손실 전체를 따로 미분할 수 없다. 역전파는 큰 함수를 한꺼번에 미분하는 대신 각 노드의 지역 기울기를 구하고, 연쇄 법칙으로 출력에서 입력 쪽으로 곱해 나간다. 순전파에서 저장해 둔 중간값을 재사용하므로 같은 계산을 반복하지 않는다. 이 알고리즘은 1986년 럼멜하트, 힌턴, 윌리엄스가 정리해 널리 알려졌다.

계산 그래프로 예를 들면 $f(x,y,z) = (x+y)z$는 $q = x+y$, $f = qz$로 나뉜다. 순전파에서 $q$를 저장하고, 역전파에서 $\partial f/\partial q = z$, $\partial f/\partial z = q$, $\partial f/\partial x = \partial f/\partial q \cdot \partial q/\partial x = z$를 곱한다.

<p class="source">근거: dl-07, 역전파 알고리즘과 계산 그래프 구간</p>

### 층 단위 식

층별 선형 결합을 $\mathbf{f}_k = \boldsymbol{\beta}_k + \boldsymbol{\Omega}_k\mathbf{h}_k$, 활성화 $\mathbf{h}_{k+1} = a[\mathbf{f}_k]$라 하고 손실을 $\ell$이라 하자. 마지막 층에서 시작해 $\partial \ell/\partial \mathbf{f}_K$를 구한 다음 $k = K, K-1, \dots, 0$ 순으로 다음 세 식을 쓴다.

![역전파(Backpropagation) 순전파 캐시 저장과 연쇄 법칙 기반 역방향 기울기 전파 흐름](../../../assets/chapters/deep-learning/07-backprop.svg)

$$
\frac{\partial \ell}{\partial \boldsymbol{\beta}_k} = \frac{\partial \ell}{\partial \mathbf{f}_k}, \qquad
\frac{\partial \ell}{\partial \boldsymbol{\Omega}_k} = \frac{\partial \ell}{\partial \mathbf{f}_k}\,\mathbf{h}_k^\top
$$

$$
\frac{\partial \ell}{\partial \mathbf{f}_{k-1}} = a'[\mathbf{f}_{k-1}] \odot \left( \boldsymbol{\Omega}_k^\top \frac{\partial \ell}{\partial \mathbf{f}_k} \right)
$$

ReLU에서는 $a'[f] = \mathbb{1}[f > 0]$이므로 기울기가 켜진 유닛으로만 흐른다. 가중치 기울기가 이전 층 활성값 $\mathbf{h}_k$를 필요로 하기 때문에 순전파 값을 메모리에 저장해야 한다. 이 구조에서 활성화 함수를 다른 함수로 바꾸면 $a'$ 항만 바뀌고 나머지 식은 그대로다.

### 자동 미분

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

### 예제 1: 스칼라 망의 모든 기울기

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

### 예제 2: 활성화 함수를 Leaky ReLU로 바꾸기

같은 구조에서 $b_1 = -1.5$, $y = 1$로 바꾸고 활성화를 Leaky ReLU($z>0$이면 $z$, 아니면 $0.1z$)로 한다.

1. $z = 0.5\cdot 2 - 1.5 = -0.5$, $h = 0.1\cdot(-0.5) = -0.05$.
2. $\hat{y} = 1.5\cdot(-0.05) + 0.2 = 0.125$, $\ell = (0.125 - 1)^2 = 0.7656$.
3. $\partial\ell/\partial\hat{y} = -1.75$, $\partial\ell/\partial w_2 = -1.75\cdot(-0.05) = 0.0875$, $\partial\ell/\partial b_2 = -1.75$.
4. $\partial\ell/\partial h = -1.75\cdot 1.5 = -2.625$. 음수 구간의 기울기는 $0.1$이므로 $\partial\ell/\partial z = -0.2625$.
5. $\partial\ell/\partial w_1 = -0.2625\cdot 2 = -0.525$, $\partial\ell/\partial b_1 = -0.2625$.

같은 상황에서 ReLU였다면 $z<0$이라 $\partial\ell/\partial z = 0$이 되어 $w_1$, $b_1$이 갱신되지 않는다. Leaky ReLU와 ELU는 음수 영역에도 작은 기울기를 흘려 죽은 뉴런 문제를 줄인다. ELU의 도함수는 $z<0$에서 $\alpha e^{z}$이다.

### 예제 3: 시그모이드의 기울기 소실

시그모이드의 도함수는 $\sigma(1-\sigma) \le 0.25$이다. 층 10개를 지나며 활성화 도함수만 곱해도 $0.25^{10} \approx 9.5\times 10^{-7}$ 이하로 줄어, 입력에 가까운 층은 거의 갱신되지 않는다.

<p class="source">근거: dl-07, 작은 예제로 보는 역전파 구간. dl-19, 2025-2학기 중간고사의 활성화 함수를 바꾸는 역전파 유도 유형을 새 값으로 재구성</p>

<aside class="supplement">

**보충 설명.** 손계산 검산법: 계산한 기울기 방향으로 아주 작은 $\eta$만큼 움직였을 때 손실이 줄어드는지 확인한다. 예제 1의 갱신이 그 검산이다.

</aside>

## 자주 틀리는 부분

- **순서**: 역전파는 출력층에서 입력층 쪽으로 진행한다. 순서를 거꾸로 하면 이미 계산한 값을 재사용할 수 없다.
- **활성화 도함수 누락**: $\boldsymbol{\Omega}_k^\top \partial\ell/\partial\mathbf{f}_k$만 쓰고 $a'$를 곱하지 않는 실수가 많다.
- **저장값 없이 계산**: $\partial\ell/\partial\boldsymbol{\Omega}_k$에는 순전파 활성값이 필요하다. 어떤 값을 저장해야 하는지 말할 수 있어야 한다.
- **ReLU 경계**: $z=0$에서는 미분이 정의되지 않으므로 구현은 0 또는 1 중 하나로 약속한다.

<aside class="supplement">

**보충 설명.** 활성화를 바꾸는 문제는 풀이 틀이 같다. 바꾸는 것은 $a'$ 하나이므로 식 전체를 새로 유도하지 말고 달라지는 항만 서술한다.

</aside>

## 핵심 요약

- 역전파는 출력에서 입력으로 연쇄 법칙을 적용해 모든 기울기를 한 번의 역방향 계산으로 구한다.
- $\partial\ell/\partial\mathbf{f}_{k-1} = a'[\mathbf{f}_{k-1}]\odot(\boldsymbol{\Omega}_k^\top\partial\ell/\partial\mathbf{f}_k)$, $\partial\ell/\partial\boldsymbol{\Omega}_k = (\partial\ell/\partial\mathbf{f}_k)\mathbf{h}_k^\top$이다.
- 활성화 함수를 바꾸면 달라지는 것은 도함수 항 $a'$뿐이다.

