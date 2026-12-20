---
title: VAE
subject: deep-learning
order: 17
summary: 생성 모델과 잠재 변수, 오토인코더의 한계, 변분 하한(ELBO)의 유도, 재매개변수화와 KL 항의 닫힌 식을 계산과 함께 다룬다.
coverage: mixed
sources:
  - { id: dl-17, pages: "1-22" }
---

## 이 단원에서 배울 것

- <mark>판별</mark> 모델과 생성 모델의 차이, 잠재 변수 모델의 아이디어를 설명할 수 있다.
- <mark>일반</mark> 오토인코더가 새 데이터를 생성하지 못하는 이유와 VAE가 이를 해결하는 방식을 설명할 수 있다.
- ELBO를 <mark>처음부터</mark> 유도하고 재구성 항과 KL 항으로 나누며, 가우시안 KL을 손으로 계산할 수 있다.

## 핵심 개념: 압축한 코드에서 새 데이터 만들기

### 생성 모델과 오토인코더

생성 모델이 필요한 이유부터 생각해 보자. 데이터를 분류하는 것은 "경계를 긋는" 일이어서 데이터가 어떻게 생겼는지 몰라도 된다. 반면 새로운 얼굴 사진, 새로운 분자 구조, 새로운 음악을 만들려면 데이터 전체가 어떤 모양의 분포를 이루는지 알아야 한다. 이 분포를 직접 적는 것은 불가능하다.

예를 들어 $64\times64$ 흑백 이미지는 4096차원 공간에 놓이는데, 자연스러운 이미지는 이 공간의 극히 작은 일부에 모여 있다. 잠재 변수 모델은 "이 복잡한 이미지들을 몇십 개의 숫자($z$)로 설명할 수 있다"는 가정을 놓고, 그 숫자로부터 이미지를 만드는 법을 배운다.

판별 모델은 $p(y\mid x)$를 배워 경계를 긋고(이 이미지가 고양이인가), 생성 모델은 $p(x)$를 배워 데이터가 어떻게 생겼는지 모델링한다(존재하지 않는 고양이 이미지를 만든다). 실제 데이터 분포 $p_{\text{data}}(x)$는 모르고 직접 표본을 뽑을 방법도 없으므로, 모델 분포 $p_\theta(x)$를 학습해 근사한다.

잠재 변수 모델은 다루기 쉬운 분포에서 뽑은 $z\sim p(z)$를 신경망(생성기)이 $x$로 변환하게 한다.

오토인코더(AE)는 인코더 $f_\phi: x\mapsto z$가 짧은 코드로 압축하고 디코더 $g_\theta: z\mapsto\hat{x}$가 복원하며, 입력이 곧 정답이라 레이블이 필요 없다. 병목 $z$가 본질적 구조만 남기게 한다. 그러나 AE의 잠재 공간에는 구멍이 있다.

<div class="callout callout--def" data-label="정의">

<mark>**디코더**</mark>는 학습 이미지의 코드만 복원하도록 훈련되었으므로 임의의 $z$를 뽑으면 군집 사이의 공백에 떨어져 의미 없는 출력이 나올 수 있고, 어디서 뽑아야 하는지도 알려 주지 않는다.

</div>

| 구분 | 오토인코더(AE) | 변이형 오토인코더(VAE) |
|---|---|---|
| 인코더 출력 | 점 $z$ | 분포의 평균 $\mu$와 분산 $\sigma^2$ |
| 디코더 입력 | 인코더가 준 $z$ | 분포에서 뽑은 $z$ |
| 손실 | 재구성 오차 | 재구성 오차 + KL 항 |
| 잠재 공간 | 구멍이 있음 | 연속적이고 구멍이 적음 |
| 새 데이터 생성 | 부적합 | 가능($z\sim\mathcal{N}(0,I)$) |

<p class="source">근거: dl-17, 생성 모델과 잠재 변수 모델과 오토인코더 구간</p>

### VAE와 ELBO 유도

유도의 큰 흐름을 요약하면 이렇다. 우리가 키우고 싶은 것은 $\log p_\theta(x)$인데 직접 계산할 수 없다. 그래서 계산할 수 있는 하한(ELBO)을 키우고, 하한과 진짜 값의 간격이 인코더가 사후 분포를 얼마나 잘 흉내 내는지를 나타내는 KL 발산임을 보인다.

KL은 항상 0 이상이므로 ELBO는 반드시 $\log p_\theta(x)$ 이하다. ELBO를 키우는 일이 곧 우도를 키우면서 인코더의 근사를 개선하는 일이 되는 것이 변분 추론의 묘미다.

재구성 항과 KL 항의 균형은 두 가지 요구 사이의 줄다리기다. 재구성 항은 "정보를 최대한 잠재 코드에 담아라", KL 항은 "코드의 분포를 단순한 $\mathcal{N}(0,I)$에 가깝게 유지하라"는 요구다. KL이 지나치게 강하면 $q_\phi$가 항상 사전 분포와 같아져(사후 붕괴) 코드가 입력 정보를 담지 못하고, 약하면 AE처럼 구멍이 생긴다.

VAE는 인코더가 점이 아니라 분포 $q_\phi(z\mid x) = \mathcal{N}(\mu_\phi(x), \operatorname{diag}\sigma_\phi^2(x))$를 내놓고, 디코더도 분포 $p_\theta(x\mid z)$를 내놓는다. 학습 목표는 데이터의 로그 우도 $\log p_\theta(x)$를 크게 하는 것이다.

이는 $p_\theta(x) = \int p_\theta(x\mid z)p(z)\,dz$의 적분이라 직접 구할 수 없다. 사후 분포 $p_\theta(z\mid x) = p_\theta(x\mid z)p(z)/p_\theta(x)$도 분모 때문에 구할 수 없다(intractable).

<div class="callout callout--key" data-label="공식">

그래서 인코더 $q_\phi(z\mid x)$로 사후 분포를 근사한다. $\log p_\theta(x)$는 $z$에 의존하지 않으므로 $q_\phi$ 아래의 기댓값으로 감싸도 같다.

$$
\log p_\theta(x) = \mathbb{E}_{q_\phi(z|x)}\left[\log \frac{p_\theta(x, z)}{p_\theta(z\mid x)}\right]
$$

</div>

<div class="callout callout--key" data-label="공식">

분모에 $q_\phi$를 넣고 빼서 둘로 나눈다.

$$
\log p_\theta(x) = \mathbb{E}_{q_\phi}\left[\log\frac{p_\theta(x,z)}{q_\phi(z\mid x)}\right] + \mathbb{E}_{q_\phi}\left[\log\frac{q_\phi(z\mid x)}{p_\theta(z\mid x)}\right]
$$

</div>

둘째 항은 KL 발산 $D_{\mathrm{KL}}\left(q_\phi(z\mid x)\,\|\,p_\theta(z\mid x)\right)\ge 0$이다. 첫째 항이 ELBO(증거 하한)다.

$$
\log p_\theta(x) = \underbrace{\mathbb{E}_{q_\phi}\left[\log\frac{p_\theta(x,z)}{q_\phi(z\mid x)}\right]}_{\text{ELBO}} + D_{\mathrm{KL}}\left(q_\phi(z\mid x)\,\|\,p_\theta(z\mid x)\right) \ \ge\ \text{ELBO}
$$

<div class="callout callout--key" data-label="공식">

ELBO를 키우면 두 가지 일이 동시에 일어난다. 인코더 $\phi$ 쪽에서는 KL 간격이 줄어 $q_\phi$가 진짜 사후 분포에 가까워지고, 디코더 $\theta$ 쪽에서는 하한이 올라가며 우도가 커진다. 결합 확률 $p_\theta(x,z) = p_\theta(x\mid z)p(z)$를 대입하면 실제로 계산하는 형태가 나온다.

$$
\text{ELBO} = \underbrace{\mathbb{E}_{q_\phi(z|x)}\left[\log p_\theta(x\mid z)\right]}_{\text{재구성 항}} - \underbrace{D_{\mathrm{KL}}\left(q_\phi(z\mid x)\,\|\,p(z)\right)}_{\text{사전 분포 정합 항}}
$$

</div>

재구성 항은 복원된 $\hat{x}$가 원본과 비슷하도록, KL 항은 인코더 분포가 사전 분포 $p(z)=\mathcal{N}(0, I)$에 가까워 잠재 공간이 연속적이고 구멍이 없게 한다. <mark>손실</mark>은 ELBO의 음수다. 생성할 때는 $z\sim\mathcal{N}(0,I)$를 뽑아 디코더에 통과시킨다.

<p class="source">근거: dl-17, VAE와 ELBO와 재구성 및 정규화 항 구간</p>

### KL의 닫힌 식과 재매개변수화

재매개변수화가 필요한 이유를 구체적으로 보자. $z$를 $\mathcal{N}(\mu, \sigma^2)$에서 "뽑는" 연산은 난수 추첨이어서 $\mu$를 조금 바꿨을 때 결과가 어떻게 달라지는지 정의되지 않는다(미분 불가).

반면 $z = \mu + \sigma\epsilon$는 $\epsilon$을 먼저 뽑아 고정해 두면 $\mu$, $\sigma$에 대한 평범한 함수이므로 $\partial z/\partial\mu = 1$, $\partial z/\partial\sigma = \epsilon$으로 기울기가 흐른다. 난수 추첨을 계산 그래프의 바깥(입력)으로 옮긴 것이다.

| $\mu$ | $\sigma^2$ | KL $=\tfrac12(\mu^2 + \sigma^2 - \ln\sigma^2 - 1)$ | 해석 |
|---|---|---|---|
| 0 | 1 | 0 | 사전 분포와 같음 |
| 1 | 1 | 0.5 | 평균만 이동 |
| 0 | 0.5 | $\tfrac12(0.5 + 0.693 - 1) \approx 0.097$ | 분산이 줄어 좁아짐 |
| 0 | 0.01 | $\tfrac12(0.01 + 4.605 - 1) \approx 1.81$ | 매우 뾰족해 사전과 크게 다름 |
| 3 | 1 | 4.5 | 평균이 멀리 이동 |

인코더가 대각 가우시안이고 사전 분포가 표준 정규이면 KL이 닫힌 식을 가진다.

<figure class="viz" data-viz="flow">
<p class="viz-title">그림. VAE의 구조</p>
<div class="viz-stage">
<ol class="viz-flow">
<li><b>인코더</b><span>μ, log σ²</span></li>
<li><b>재매개변수화</b><span>z = μ + σ ⊙ ε</span></li>
<li><b>디코더</b><span>p(x|z) → x̂</span></li>
</ol>
</div>
<figcaption>ε ~ N(0, I)를 밖에서 뽑아 두면 z가 μ와 σ의 함수가 되어 역전파가 이어진다. 목적 함수 ELBO = 복원 항 − KL 항이다. 인코더는 q(z|x)의 μ와 log σ²를 출력한다.</figcaption>
</figure>

$$
D_{\mathrm{KL}}\left(\mathcal{N}(\mu,\sigma^2)\,\|\,\mathcal{N}(0,1)\right) = \frac{1}{2}\left(\mu^2 + \sigma^2 - \ln\sigma^2 - 1\right)
$$

잠재 차원마다 계산해 더한다. $\mu=0$, $\sigma=1$일 때 0이다. 재구성 항의 기댓값은 표본으로 근사하는데, $z$를 $q_\phi$에서 뽑는 연산은 미분이 안 된다. 그래서 $z = \mu_\phi(x) + \sigma_\phi(x)\odot\epsilon$, $\epsilon\sim\mathcal{N}(0,I)$로 쓴다.

무작위성이 $\epsilon$으로 빠져 $\mu$와 $\sigma$로 역전파할 수 있다. 디코더가 분산 고정 가우시안이면 재구성 항은 MSE에 비례하는 값이고, 베르누이이면 BCE다.

```python
import torch

def reparameterize(mu, logvar):
    eps = torch.randn_like(mu)
    return mu + torch.exp(0.5 * logvar) * eps

def kl_standard_normal(mu, logvar):
    return 0.5 * torch.sum(mu.pow(2) + logvar.exp() - logvar - 1, dim=-1)
```

<aside class="supplement">

**보충 설명.** 이 단원의 ELBO 유도는 두 줄짜리 요약이 아니라 단계별로 풀어 썼다. 구현에서는 분산 대신 로그 분산 $\ln\sigma^2$를 출력하게 해 양수 제약을 피한다. 위 코드의 `logvar`가 그것이다. KL 항에 계수 $\beta$를 곱해 재구성과 정규화의 균형을 조절하는 변형이 $\beta$-VAE다.

</aside>

## 풀이 예제

### 예제 1: <mark>가우시안</mark> KL과 <mark>재매개변수화</mark>

<div class="callout callout--ex" data-label="풀이">

인코더 출력이 $\mu = (0.5, -1)$, 분산 $\sigma^2 = (0.25, 2)$인 2차원 잠재 변수이다.

1. 첫째 차원: $\frac12(0.25 + 0.25 - \ln0.25 - 1) = \frac12(0.5 + 1.386 - 1) \approx 0.443$.
2. 둘째 차원: $\frac12(1 + 2 - \ln2 - 1) = \frac12(2 - 0.693) \approx 0.653$.
3. 합: $D_{\mathrm{KL}} \approx 1.097$. 인코더가 사전 분포에서 벗어난 정도를 뜻한다.
4. 재매개변수화: $\sigma = (0.5, 1.414)$, $\epsilon = (0.4, -0.5)$이면 $z = (0.5 + 0.5\cdot0.4,\ -1 + 1.414\cdot(-0.5)) = (0.7,\ -1.707)$.

</div>

### 예제 2: <mark>손실 합산</mark>과 ELBO <mark>부등식</mark>

<div class="callout callout--ex" data-label="풀이">

1. 디코더가 분산 $0.5$인 가우시안이고 원본이 $x = (1, 0)$, 복원이 $\hat{x} = (0.8, 0.3)$이면 음의 재구성 항은 $\frac{\|x - \hat{x}\|^2}{2\cdot0.5} = 0.04 + 0.09 = 0.13$이다(상수항 제외).
2. 예제 1의 KL을 더하면 한 표본의 손실은 $0.13 + 1.097 = 1.227$이다. 같은 $\hat{x}$에서 KL이 $0.2$로 줄면 $0.33$으로 작아지지만 사전 분포에 지나치게 붙으면 재구성이 나빠지는 트레이드오프가 있다.
3. 어떤 $x$에서 $\log p_\theta(x) = -2.0$이고 $D_{\mathrm{KL}}(q\,\|\,p_\theta(z\mid x)) = 0.3$이면 ELBO는 $-2.0 - 0.3 = -2.3$이다. ELBO는 항상 로그 우도 이하이고, 인코더가 사후 분포를 정확히 맞출 때만 같아진다.

</div>

### 예제 3: AE와 VAE의 생성 비교

<div class="callout callout--ex" data-label="풀이">

1. 잠재 차원이 2인 AE의 학습 이미지 코드가 두 군집으로 모여 있으면 두 군집 사이 $z$에서 디코더의 출력은 학습 때 본 적 없는 흐릿하거나 이상한 이미지가 되기 쉽다.
2. VAE는 KL 항이 모든 인코더 분포를 $\mathcal{N}(0,I)$ 근처로 끌고, 분포이므로 코드가 퍼져 군집이 겹친다. $z\sim\mathcal{N}(0,I)$에서 뽑은 점이 학습된 영역에 있을 가능성이 높다.
3. 인코더의 마지막 층 출력 차원은 잠재 차원 $d$에 대해 $\mu$와 $\ln\sigma^2$ 둘이므로 $2d$이다.

</div>

### 예제 4: 재구성 항이 BCE인 경우

<div class="callout callout--ex" data-label="풀이">

픽셀 값이 $0$ 또는 $1$인 이진 이미지에서 디코더가 픽셀마다 베르누이 확률을 낸다. 원본 $x = (1, 0)$, 디코더 출력 $\hat{p} = (0.8, 0.3)$이다.

1. 첫 픽셀($x=1$): $-\ln0.8 = 0.223$.
2. 둘째 픽셀($x=0$): $-\ln(1 - 0.3) = -\ln0.7 = 0.357$.
3. 재구성 손실(음의 재구성 항): $0.223 + 0.357 = 0.580$.
4. 예제 1의 KL $1.097$을 더하면 한 표본의 손실은 $1.677$이다.
5. $\beta$-VAE에서 $\beta = 4$로 KL을 4배 가중하면 $0.580 + 4\cdot1.097 = 4.968$이다. KL 비중이 커지므로 인코더 분포가 사전 분포 쪽으로 강하게 당겨진다.

</div>

### 예제 5: 잠재 공간 보간

<div class="callout callout--ex" data-label="풀이">

학습된 VAE에서 두 이미지의 잠재 평균이 $\mu_A = (1, 2)$, $\mu_B = (-1, 0)$이다. 그 사이의 점을 디코딩해 이미지가 부드럽게 변하는지 본다.

1. 선형 보간: $z(\lambda) = (1-\lambda)\mu_A + \lambda\mu_B$. $\lambda = 0.5$이면 $z = (0, 1)$.
2. $\lambda = 0.25$이면 $z = (0.5, 1.5)$, $\lambda = 0.75$이면 $z = (-0.5, 0.5)$.
3. VAE의 잠재 공간은 KL 항 때문에 연속적이므로 이 중간 점들도 의미 있는 이미지(두 이미지의 혼합처럼 보임)로 디코딩된다.
4. 일반 AE에서는 군집 사이가 비어 있으면 중간 점이 의미 없는 이미지가 되기도 한다. 이것이 VAE를 생성에 쓰는 근거를 직접 볼 수 있는 실험이다.

</div>

<p class="source">근거: dl-17, ELBO 유도와 KL 항과 재구성 항 구간. 값은 모두 새로 구성</p>

<aside class="supplement">

보충 설명. 예제의 분산 $0.5$와 값들은 계산 연습을 위한 가정이다. 연습 포인트: ELBO가 로그 우도의 하한인 이유와 두 항의 역할을 말로 쓰고, 유도 순서(기댓값으로 감싸기, 분모에 $q$ 넣고 빼기, KL 분리)를 백지에 재현해 본다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **<mark>ELBO 부등호 방향</mark>**: ELBO는 $\log p_\theta(x)$의 하한이다. 간격이 KL이므로 $\text{ELBO}\le\log p_\theta(x)$이다.
- **<mark>KL의 방향</mark>**: ELBO의 KL 항은 $q_\phi\,\|\,p(z)$이다. 순서를 바꾸면 값이 달라진다.
- **<mark>사후 분포 계산 가능 여부</mark>**: 분모 $p_\theta(x)$ 때문에 정확한 사후 분포는 구할 수 없고, 그래서 변분 근사가 필요하다.
- **<mark>재매개변수화의 이유</mark>**: 표본 추출은 미분되지 않으므로 무작위성을 $\epsilon$으로 분리한다.
- **생성 시 인코더 사용 오해**: 생성은 사전 분포에서 $z$를 뽑아 디코더만 쓴다. 인코더는 학습과 인코딩에 쓴다.
- **KL 항 제거의 결과**: KL 항 없이 재구성만 최소화하면 일반 AE와 같아져 잠재 공간에 구멍이 생긴다.
- **분산과 로그 분산의 혼동**: 인코더가 $\ln\sigma^2$를 출력하면 분산은 $\exp$, 표준편차는 $\exp(0.5\,\mathrm{logvar})$로 변환해 쓴다.

</div>

<aside class="supplement">

**보충 설명.** VAE가 만드는 이미지가 흐릿한 경향은 흔히 보고되며 가우시안 가정과 평균 복원 성질에서 온다고 설명한다. 이 점이 GAN이나 확산 모델이 등장한 배경 중 하나다.

</aside>

## 핵심 요약

- <mark>생성</mark> 모델은 $p(x)$를 배우고, 일반 AE는 잠재 공간에 구멍이 있어 생성에 부적합하다.
- ELBO $= \mathbb{E}_{q}[\log p_\theta(x\mid z)] - D_{\mathrm{KL}}(q_\phi(z\mid x)\,\|\,p(z))$이며 $\log p_\theta(x)$의 하한이고 간격은 <mark>근사 사후</mark> 분포와의 KL이다.
- <mark>재매개변수화</mark> $z = \mu + \sigma\odot\epsilon$로 역전파하고, 생성은 $z\sim\mathcal{N}(0,I)$를 디코더에 넣는다.
