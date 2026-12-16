---
title: L17 VAE
subject: deep-learning
order: 17
summary: 생성 모델과 잠재 변수, 오토인코더의 한계, 변분 하한(ELBO)의 유도, 재매개변수화와 KL 항의 닫힌 식을 계산과 함께 다룬다.
coverage: mixed
sources:
  - { id: dl-17, pages: "1-22" }
---

## 이 단원에서 배울 것

- 판별 모델과 생성 모델의 차이, 잠재 변수 모델의 아이디어를 설명할 수 있다.
- 일반 오토인코더가 새 데이터를 생성하지 못하는 이유와 VAE가 이를 해결하는 방식을 설명할 수 있다.
- ELBO를 처음부터 유도하고 재구성 항과 KL 항으로 나누며, 가우시안 KL을 손으로 계산할 수 있다.

## 핵심 개념: 압축한 코드에서 새 데이터 만들기

### 생성 모델과 오토인코더

판별 모델은 $p(y\mid x)$를 배워 경계를 긋고(이 이미지가 고양이인가), 생성 모델은 $p(x)$를 배워 데이터가 어떻게 생겼는지 모델링한다(존재하지 않는 고양이 이미지를 만든다). 실제 데이터 분포 $p_{\text{data}}(x)$는 모르고 직접 표본을 뽑을 방법도 없으므로, 모델 분포 $p_\theta(x)$를 학습해 근사한다. 잠재 변수 모델은 다루기 쉬운 분포에서 뽑은 $z\sim p(z)$를 신경망(생성기)이 $x$로 변환하게 한다.

오토인코더(AE)는 인코더 $f_\phi: x\mapsto z$가 짧은 코드로 압축하고 디코더 $g_\theta: z\mapsto\hat{x}$가 복원하며, 입력이 곧 정답이라 레이블이 필요 없다. 병목 $z$가 본질적 구조만 남기게 한다. 그러나 AE의 잠재 공간에는 구멍이 있다. 디코더는 학습 이미지의 코드만 복원하도록 훈련되었으므로 임의의 $z$를 뽑으면 군집 사이의 공백에 떨어져 의미 없는 출력이 나올 수 있고, 어디서 뽑아야 하는지도 알려 주지 않는다.

<p class="source">근거: dl-17, 생성 모델과 잠재 변수 모델과 오토인코더 구간</p>

### VAE와 ELBO 유도

VAE는 인코더가 점이 아니라 분포 $q_\phi(z\mid x) = \mathcal{N}(\mu_\phi(x), \operatorname{diag}\sigma_\phi^2(x))$를 내놓고, 디코더도 분포 $p_\theta(x\mid z)$를 내놓는다. 학습 목표는 데이터의 로그 우도 $\log p_\theta(x)$를 크게 하는 것이다. 이는 $p_\theta(x) = \int p_\theta(x\mid z)p(z)\,dz$의 적분이라 직접 구할 수 없다. 사후 분포 $p_\theta(z\mid x) = p_\theta(x\mid z)p(z)/p_\theta(x)$도 분모 때문에 구할 수 없다(intractable).

그래서 인코더 $q_\phi(z\mid x)$로 사후 분포를 근사한다. $\log p_\theta(x)$는 $z$에 의존하지 않으므로 $q_\phi$ 아래의 기댓값으로 감싸도 같다.

$$
\log p_\theta(x) = \mathbb{E}_{q_\phi(z|x)}\left[\log \frac{p_\theta(x, z)}{p_\theta(z\mid x)}\right]
$$

분모에 $q_\phi$를 넣고 빼서 둘로 나눈다.

$$
\log p_\theta(x) = \mathbb{E}_{q_\phi}\left[\log\frac{p_\theta(x,z)}{q_\phi(z\mid x)}\right] + \mathbb{E}_{q_\phi}\left[\log\frac{q_\phi(z\mid x)}{p_\theta(z\mid x)}\right]
$$

둘째 항은 KL 발산 $D_{\mathrm{KL}}\left(q_\phi(z\mid x)\,\|\,p_\theta(z\mid x)\right)\ge 0$이다. 첫째 항이 ELBO(증거 하한)다.

$$
\log p_\theta(x) = \underbrace{\mathbb{E}_{q_\phi}\left[\log\frac{p_\theta(x,z)}{q_\phi(z\mid x)}\right]}_{\text{ELBO}} + D_{\mathrm{KL}}\left(q_\phi(z\mid x)\,\|\,p_\theta(z\mid x)\right) \ \ge\ \text{ELBO}
$$

ELBO를 키우면 두 가지 일이 동시에 일어난다. 인코더 $\phi$ 쪽에서는 KL 간격이 줄어 $q_\phi$가 진짜 사후 분포에 가까워지고, 디코더 $\theta$ 쪽에서는 하한이 올라가며 우도가 커진다. 결합 확률 $p_\theta(x,z) = p_\theta(x\mid z)p(z)$를 대입하면 실제로 계산하는 형태가 나온다.

$$
\text{ELBO} = \underbrace{\mathbb{E}_{q_\phi(z|x)}\left[\log p_\theta(x\mid z)\right]}_{\text{재구성 항}} - \underbrace{D_{\mathrm{KL}}\left(q_\phi(z\mid x)\,\|\,p(z)\right)}_{\text{사전 분포 정합 항}}
$$

재구성 항은 복원된 $\hat{x}$가 원본과 비슷하도록, KL 항은 인코더 분포가 사전 분포 $p(z)=\mathcal{N}(0, I)$에 가까워 잠재 공간이 연속적이고 구멍이 없게 한다. 손실은 ELBO의 음수다. 생성할 때는 $z\sim\mathcal{N}(0,I)$를 뽑아 디코더에 통과시킨다.

<p class="source">근거: dl-17, VAE와 ELBO와 재구성 및 정규화 항 구간</p>

### KL의 닫힌 식과 재매개변수화

인코더가 대각 가우시안이고 사전 분포가 표준 정규이면 KL이 닫힌 식을 가진다.

![VAE(Variational Autoencoder) 인코더(μ, σ), 재매개변수화 트릭(z = μ + σ⊙ε), 디코더 및 ELBO 손실 구조](../../../assets/chapters/deep-learning/17-vae.svg)

$$
D_{\mathrm{KL}}\left(\mathcal{N}(\mu,\sigma^2)\,\|\,\mathcal{N}(0,1)\right) = \frac{1}{2}\left(\mu^2 + \sigma^2 - \ln\sigma^2 - 1\right)
$$

잠재 차원마다 계산해 더한다. $\mu=0$, $\sigma=1$일 때 0이다. 재구성 항의 기댓값은 표본으로 근사하는데, $z$를 $q_\phi$에서 뽑는 연산은 미분이 안 된다. 그래서 $z = \mu_\phi(x) + \sigma_\phi(x)\odot\epsilon$, $\epsilon\sim\mathcal{N}(0,I)$로 쓴다. 무작위성이 $\epsilon$으로 빠져 $\mu$와 $\sigma$로 역전파할 수 있다. 디코더가 분산 고정 가우시안이면 재구성 항은 MSE에 비례하는 값이고, 베르누이이면 BCE다.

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

### 예제 1: 가우시안 KL과 재매개변수화

인코더 출력이 $\mu = (0.5, -1)$, 분산 $\sigma^2 = (0.25, 2)$인 2차원 잠재 변수이다.

1. 첫째 차원: $\frac12(0.25 + 0.25 - \ln0.25 - 1) = \frac12(0.5 + 1.386 - 1) \approx 0.443$.
2. 둘째 차원: $\frac12(1 + 2 - \ln2 - 1) = \frac12(2 - 0.693) \approx 0.653$.
3. 합: $D_{\mathrm{KL}} \approx 1.097$. 인코더가 사전 분포에서 벗어난 정도를 뜻한다.
4. 재매개변수화: $\sigma = (0.5, 1.414)$, $\epsilon = (0.4, -0.5)$이면 $z = (0.5 + 0.5\cdot0.4,\ -1 + 1.414\cdot(-0.5)) = (0.7,\ -1.707)$.

### 예제 2: 손실 합산과 ELBO 부등식

1. 디코더가 분산 $0.5$인 가우시안이고 원본이 $x = (1, 0)$, 복원이 $\hat{x} = (0.8, 0.3)$이면 음의 재구성 항은 $\frac{\|x - \hat{x}\|^2}{2\cdot0.5} = 0.04 + 0.09 = 0.13$이다(상수항 제외).
2. 예제 1의 KL을 더하면 한 표본의 손실은 $0.13 + 1.097 = 1.227$이다. 같은 $\hat{x}$에서 KL이 $0.2$로 줄면 $0.33$으로 작아지지만 사전 분포에 지나치게 붙으면 재구성이 나빠지는 트레이드오프가 있다.
3. 어떤 $x$에서 $\log p_\theta(x) = -2.0$이고 $D_{\mathrm{KL}}(q\,\|\,p_\theta(z\mid x)) = 0.3$이면 ELBO는 $-2.0 - 0.3 = -2.3$이다. ELBO는 항상 로그 우도 이하이고, 인코더가 사후 분포를 정확히 맞출 때만 같아진다.

### 예제 3: AE와 VAE의 생성 비교

1. 잠재 차원이 2인 AE의 학습 이미지 코드가 두 군집으로 모여 있으면 두 군집 사이 $z$에서 디코더의 출력은 학습 때 본 적 없는 흐릿하거나 이상한 이미지가 되기 쉽다.
2. VAE는 KL 항이 모든 인코더 분포를 $\mathcal{N}(0,I)$ 근처로 끌고, 분포이므로 코드가 퍼져 군집이 겹친다. $z\sim\mathcal{N}(0,I)$에서 뽑은 점이 학습된 영역에 있을 가능성이 높다.
3. 인코더의 마지막 층 출력 차원은 잠재 차원 $d$에 대해 $\mu$와 $\ln\sigma^2$ 둘이므로 $2d$이다.

<p class="source">근거: dl-17, ELBO 유도와 KL 항과 재구성 항 구간. 값은 모두 새로 구성</p>

<aside class="supplement">

**보충 설명.** 예제의 분산 $0.5$와 값들은 계산 연습을 위한 가정이다. 연습 포인트: ELBO가 로그 우도의 하한인 이유와 두 항의 역할을 말로 쓰고, 유도 순서(기댓값으로 감싸기, 분모에 $q$ 넣고 빼기, KL 분리)를 백지에 재현해 본다.

</aside>

## 자주 틀리는 부분

- **ELBO 부등호 방향**: ELBO는 $\log p_\theta(x)$의 하한이다. 간격이 KL이므로 $\text{ELBO}\le\log p_\theta(x)$이다.
- **KL의 방향**: ELBO의 KL 항은 $q_\phi\,\|\,p(z)$이다. 순서를 바꾸면 값이 달라진다.
- **사후 분포 계산 가능 여부**: 분모 $p_\theta(x)$ 때문에 정확한 사후 분포는 구할 수 없고, 그래서 변분 근사가 필요하다.
- **재매개변수화의 이유**: 표본 추출은 미분되지 않으므로 무작위성을 $\epsilon$으로 분리한다.
- **생성 시 인코더 사용 오해**: 생성은 사전 분포에서 $z$를 뽑아 디코더만 쓴다. 인코더는 학습과 인코딩에 쓴다.

<aside class="supplement">

**보충 설명.** VAE가 만드는 이미지가 흐릿한 경향은 흔히 보고되며 가우시안 가정과 평균 복원 성질에서 온다고 설명한다. 이 점이 GAN이나 확산 모델이 등장한 배경 중 하나다.

</aside>

## 핵심 요약

- 생성 모델은 $p(x)$를 배우고, 일반 AE는 잠재 공간에 구멍이 있어 생성에 부적합하다.
- ELBO $= \mathbb{E}_{q}[\log p_\theta(x\mid z)] - D_{\mathrm{KL}}(q_\phi(z\mid x)\,\|\,p(z))$이며 $\log p_\theta(x)$의 하한이고 간격은 근사 사후 분포와의 KL이다.
- 재매개변수화 $z = \mu + \sigma\odot\epsilon$로 역전파하고, 생성은 $z\sim\mathcal{N}(0,I)$를 디코더에 넣는다.

