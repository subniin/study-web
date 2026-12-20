---
title: GAN과 Transformer
subject: machine-learning
order: 13
summary: AutoEncoder와 t-SNE 시각화, GAN의 생성자-판별자 적대적 학습, Seq2Seq와 Attention, Self-Attention과 Transformer, GPT의 자기회귀 생성을 이해한다.
coverage: mixed
sources:
  - { id: ml-13, pages: "1-44" }
  - { id: ml-38 }
---

## 이 단원에서 배울 것

- AutoEncoder의 인코더-잠재공간-디코더 구조와 비선형 차원 축소 시각화 도구인 t-SNE의 <mark>역할</mark>을 설명할 수 있다.
- <mark>판별</mark> 모델과 생성 모델의 차이, GAN의 생성자(G)와 판별자(D) 목적 함수 및 교대 학습 흐름을 이해한다.
- RNN 기반 Seq2Seq의 병목 현상과 어텐션(Attention), 그리고 순환 없이 병렬 처리하는 Self-Attention과 Transformer, GPT의 <mark>자기회귀 생성</mark>을 설명할 수 있다.

## 핵심 개념

### 비지도 표현 학습과 시각화: AutoEncoder와 t-SNE

지금까지 다룬 분류기들은 모두 "입력 $\mathbf{x}$가 주어졌을 때 정답 $y$가 무엇인가"를 맞히는 **판별 모델(Discriminative Model, $P(y \mid \mathbf{x})$)**이었다.

이제 시야를 넓혀 레이블 없이 데이터의 본질적 압축 표현을 배우거나, 아예 데이터 분포 $P(\mathbf{x})$ 자체를 학습해 **새로운 이미지와 문장을 창작하는 생성 모델(Generative Model)**의 핵심 구조들을 살펴본다.

1. <mark>AutoEncoder (오토인코더)</mark>:
   - 정답 레이블 없이 <dfn>자기 자신의 입력 $\mathbf{x}$를 타깃으로 삼아 복원</dfn>하는 비지도 신경망이다.
   - <mark>인코더(Encoder)</mark>가 고차원 입력 $\mathbf{x}$를 좁은 병목인 저차원 <dfn>잠재 벡터(Latent Vector) $\mathbf{z}$</dfn>로 압축하고, <mark>디코더(Decoder)</mark>가 $\mathbf{z}$로부터 원본에 가까운 $\hat{\mathbf{x}} \approx \mathbf{x}$를 복원하며 복원 오차 $\|\mathbf{x} - \hat{\mathbf{x}}\|^2$를 최소화한다.
   - 병목 $\mathbf{z}$의 차원이 입력보다 훨씬 작기 때문에 단순 항등 복사를 할 수 없고, 데이터의 핵심 구조만 압축해 담아내는 <mark>비선형 차원 축소(비선형 PCA의 일반화)</mark>와 노이즈 제거(Denoising)에 강력하다.
2. **t-SNE (t-Distributed Stochastic Neighbor Embedding)**:
   - 오토인코더나 신경망이 뽑아낸 128차원 잠재 벡터를 사람이 눈으로 확인하려면 2차원 평면에 그려야 한다.
   - 6장의 PCA는 선형 직교 투영만 가능해 비선형으로 꼬인 군집을 겹쳐 버리는 경우가 많다. <dfn>t-SNE</dfn>는 고차원 공간에서 이웃할 확률 분포(가우시안)와 2차원 지도에서 이웃할 확률 분포(꼬리가 두꺼운 스튜던트 t-분포) 사이의 <dfn>KL 발산을 최소화</dfn>해, <dfn>고차원에서 가깝던 점들이 2차원에서도 뭉쳐 보이도록</dfn> 군집 구조를 선명하게 시각화한다. (단, 새 테스트 점에 바로 곱할 투영 행렬 $\mathbf{W}$를 남기지 않는 <dfn>시각화 전용 비모수 기법</dfn>이다.)

<p class="source">근거: ml-13, 2-9쪽</p>

### GAN (Generative Adversarial Network): 위조범과 감별사의 적대적 게임

어떻게 신경망이 세상에 존재하지 않는 사실적인 사람 얼굴이나 풍경 사진을 그려 낼 수 있을까? 이안 굿펠로우가 제안한 <dfn>GAN</dfn>은 직접 복잡한 확률 밀도 $P(\mathbf{x})$의 수식을 적는 대신, <dfn>두 신경망을 서로 경쟁(적대적 학습)시키는 게임 이론 발상</dfn>으로 이 문제를 풀었다.

- <dfn>생성자(Generator, $G$, 위조지폐범 역할)</dfn>: 단순한 무작위 잡음 벡터 $\mathbf{z} \sim p_{\mathbf{z}}$를 받아 진짜 데이터처럼 보이는 가짜 샘플 $G(\mathbf{z})$를 생성한다. 목표는 판별자 $D$를 감쪽같이 속여 $D(G(\mathbf{z})) \to 1$로 만드는 것이다.
- <dfn>판별자(Discriminator, $D$, 경찰 감별사 역할)</dfn>: 입력 샘플이 실제 데이터셋에서 온 진짜 $\mathbf{x}$이면 `1`, 생성자가 만든 가짜 $G(\mathbf{z})$이면 `0`을 출력하는 이진 분류기다.

<figure class="viz" data-viz="cmp">
<p class="viz-title">그림. 세 가지 현대 모델</p>
<div class="viz-stage">
<div class="viz-tables" tabindex="0" role="region" aria-label="비교표, 가로로 움직여 볼 수 있음"><table class="viz-table viz-compare"><thead><tr><th scope="col">AutoEncoder</th><th scope="col">GAN</th><th scope="col">Transformer / GPT</th></tr></thead><tbody><tr><td>인코더가 z로 압축, 디코더가 복원</td><td>생성자와 판별자가 경쟁</td><td>어텐션으로 모든 토큰을 연결</td></tr><tr><td>차원 축소, 잡음 제거, 이상 탐지</td><td>진짜 같은 가짜를 만든다</td><td>GPT는 다음 토큰을 예측하는 디코더</td></tr></tbody></table></div>
</div>
<figcaption>t-SNE는 고차원 데이터를 2차원으로 펼쳐 시각화한다.</figcaption>
</figure>

<div class="callout callout--key" data-label="공식">

두 신경망은 하나의 가치 함수 $V(D, G)$를 두고 정반대 방향으로 싸우는 <dfn>최소최대(Minimax) 게임</dfn>을 벌인다.

$$
\begin{aligned}
\min_{G}\max_{D}\ V(D, G) &= \mathbb{E}_{\mathbf{x}\sim p_{\text{data}}}[\log D(\mathbf{x})] \\
&\quad + \mathbb{E}_{\mathbf{z}\sim p_{\mathbf{z}}}[\log(1 - D(G(\mathbf{z})))]
\end{aligned}
$$

</div>

- <dfn>$D$의 목표 ($\max_D V$)</dfn>: 진짜에는 $D(\mathbf{x}) \to 1$ ($\log 1 = 0$), 가짜에는 $D(G(\mathbf{z})) \to 0$ ($\log(1-0) = 0$)으로 $V$를 최댓값 `0`에 가깝게 키운다.
- <dfn>$G$의 목표 ($\min_G V$)</dfn>: 첫 항은 $G$와 무관하므로 둘째 항에서 $D(G(\mathbf{z})) \to 1$이 되도록 만들어 $\log(1 - D(G(\mathbf{z}))) \to -\infty$로 $V$를 최대한 낮춘다.
- <dfn>교대 학습과 내쉬 평형</dfn>: $G$를 고정하고 $D$를 갱신 $\to$ $D$를 고정하고 $G$를 갱신하는 과정을 반복하면, 이상적 평형점에서 생성 분포가 실제 분포와 완벽히 일치($p_g = p_{\text{data}}$)하고 판별자는 동전 던지기처럼 구별하지 못해 <dfn>$D(\mathbf{x}) = D(G(\mathbf{z})) = 0.5$</dfn>에 도달한다.

<p class="source">근거: ml-13, 10-18쪽. ml-38, 14주차 실습</p>

### Seq2Seq의 병목에서 Attention, Transformer, 그리고 GPT까지

12장의 RNN/LSTM이 현대 거대 언어 모델(LLM)의 <dfn>Transformer</dfn>로 대체된 역사적 인과관계를 3단계로 이해하면 전체 아키텍처가 한 번에 꿰인다.

1. <dfn>RNN 기반 Seq2Seq의 두 가지 병목</dfn>:
   - 기계 번역처럼 가변 길이 문장을 받아 가변 길이 문장을 내는 <dfn>Seq2Seq</dfn>는 인코더 RNN이 입력 문장을 끝까지 읽은 뒤 <dfn>단 하나의 고정 길이 마지막 은닉 벡터</dfn>에 문장 전체 의미를 압축해 디코더에 넘긴다. 문장이 50단어, 100단어로 길어지면 앞부분 정보가 짓눌려 소실되는 <dfn>정보 병목(Information Bottleneck)</dfn>이 심각하다.
   - 또한 RNN은 $t-1$ 시점이 끝나야 $t$ 시점을 계산하는 순차 의존 때문에 GPU에서 문장 전체를 <dfn>병렬 학습할 수 없다</dfn>.
2. <dfn>Attention(어텐션)의 등장</dfn>:
   - 디코더가 번역 단어를 하나 생성할 때마다 고정 벡터 하나만 보지 않고, **인코더의 모든 시점 은닉 상태 $\mathbf{h}_1, \dots, \mathbf{h}_T$를 직접 들여다보며 현재 번역에 가장 관련 높은 단어들에 높은 소프트맥스 가중치를 주어 가중합(문맥 벡터)**을 만든다. 이로써 정보 병목이 해소되었다.
3. **Transformer ("Attention Is All You Need")**:
   - 아예 <dfn>RNN 순환 구조를 통째로 버리고</dfn>, 문장 안의 모든 토큰이 서로를 직접 참조하는 <dfn>Self-Attention</dfn>과 <dfn>Multi-Head Attention</dfn>만으로 인코더와 디코더 블록을 쌓았다.
   $$
   \operatorname{Attention}(\mathbf{Q}, \mathbf{K}, \mathbf{V}) = \operatorname{softmax}\!\left(\frac{\mathbf{Q}\mathbf{K}^\top}{\sqrt{d_k}}\right)\mathbf{V}
   $$
   - **Query($\mathbf{Q}$), Key($\mathbf{K}$), Value($\mathbf{V}$)**: 각 토큰이 "내가 찾고 싶은 정보(Q)"를 다른 모든 토큰의 "색인 표지(K)"와 내적해 유사도를 구하고, $d_k$가 클 때 내적 값이 커져 소프트맥스가 포화되는 것을 막기 위해 <dfn>$\sqrt{d_k}$로 나눈(Scaling)</dfn> 뒤, 확률 가중치로 "실제 정보(V)"를 가중합한다.
   - <dfn>병렬 학습 + 직접 장거리 연결</dfn>: 모든 토큰 쌍이 거리 `1`로 직접 연결되어 기울기 소실이 사라지고, 문장 전체가 거대한 행렬 곱 한 번으로 GPU에서 병렬 처리된다.
   - <dfn>Multi-Head Attention</dfn>: 어텐션을 여러 개의 헤드로 나누어 병렬 실행함으로써, 한 헤드는 주어-동사 호응을, 다른 헤드는 대명사 지시 관계를 동시에 포착한다.
   - <dfn>위치 인코딩(Positional Encoding)</dfn>: 순환이 없어 토큰 순서를 구별하지 못하므로, 각 토큰의 위치 정보를 사인/코사인 함수나 학습 벡터로 임베딩에 더해 준다.

| 모델 계열 | Transformer 사용 블록 | 어텐션 방향 | 사전 학습 방식 및 대표 용도 |
|---|---|---|---|
| <dfn>BERT</dfn> | 인코더 전용 | 양방향 (문장 앞뒤 모두 참조) | 빈칸 맞추기(MLM) $\to$ 문장 분류·질의응답 등 이해 과제 |
| <dfn>GPT</dfn> | <dfn>디코더 전용</dfn> | <dfn>단방향 (인과 마스크: 미래 토큰 차단)</dfn> | <dfn>비지도 다음 토큰 예측(자기회귀 사전 학습)</dfn> $\to$ 문장 생성, 미세 조정, 프롬프트 기반 범용 LLM |

<dfn>GPT의 자기회귀(Autoregressive) 생성</dfn>: 추론 시 프롬프트 토큰들을 넣어 다음 토큰 확률 분포를 얻은 뒤 1개를 뽑고, 그 뽑힌 토큰을 다시 입력 맨 뒤에 붙여 다음 토큰을 예측하는 과정을 종료 토큰이 나올 때까지 반복한다.

이때 로짓을 <dfn>온도(Temperature) $T$</dfn>로 나누어(`softmax(z / T)`) 생성의 보수성($T < 1$)과 창의성/다양성($T > 1$)을 조절한다.

<p class="source">근거: ml-13, 19-44쪽</p>

<aside class="supplement">

**보충 설명 (딥러닝입문 연계).** 이 단원의 Seq2Seq, 스케일 내적 어텐션 손계산, 인과 마스크, BERT vs GPT 비교, GAN과 Diffusion의 상세 수식은 `딥러닝입문` 탭에서 더욱 심도 있게 다룬다.

심화 내용은 [딥러닝입문 15장 Seq2Seq](../../deep-learning/15-seq2seq/), [딥러닝입문 16장 Transformer](../../deep-learning/16-transformer/), [딥러닝입문 18장 GAN과 Diffusion](../../deep-learning/18-gan-diffusion/)을 참고할 수 있다.

</aside>

## 풀이 예제

### 예제 1: GAN 목적 함수 $V(D, G)$ 수치 변화로 Minimax 구조 확인

<div class="callout callout--ex" data-label="풀이">

실제 이미지에 대한 판별자 출력이 $D(\mathbf{x}) = 0.8$이고, 초기 생성자의 가짜 이미지에 대한 출력이 $D(G(\mathbf{z})) = 0.2$다. ($\ln 0.8 \approx -0.223$, $\ln 0.1 \approx -2.303$, $\ln 0.5 \approx -0.693$)

1. 판별자 $D$가 잘 구분하는 현재 시점:
   $$V(D, G) = \ln(0.8) + \ln(1 - 0.2) = \ln(0.8) + \ln(0.8) \approx \mathbf{-0.446}$$
   $D$가 진짜(`0.8`)와 가짜(`0.2`)를 잘 가려내고 있어 $V$가 최댓값 `0`에 가깝다.
2. 생성자 $G$가 실력이 늘어 $D$를 완벽히 속였을 때 ($D(G(\mathbf{z})) = 0.9$):
   $$V(D, G) = \ln(0.8) + \ln(1 - 0.9) = \ln(0.8) + \ln(0.1) \approx -0.223 - 2.303 = \mathbf{-2.526}$$
   $V$가 `-0.446`에서 `-2.526`으로 크게 <mark>감소</mark>했다. 즉 $D$는 $V$를 키우려 하고($\max_D$), $G$는 $V$를 작게 만들려 하는($\min_G$) 적대적 Minimax 구조가 수치로 증명된다.
3. 이론적 내쉬 평형점 ($D(\mathbf{x}) = D(G(\mathbf{z})) = 0.5$):
   $$V^* = \ln(0.5) + \ln(0.5) = -\ln 4 \approx \mathbf{-1.386}$$

</div>

### 예제 2: 2토큰 Scaled Dot-Product Self-Attention과 온도 $T$ 샘플링

<div class="callout callout--ex" data-label="풀이">

<mark>1) Self-Attention 손계산</mark>: $d_k = 4$ ($\sqrt{d_k} = 2$),

$$\mathbf{Q} = \mathbf{K} = \begin{pmatrix} 2 & 0 & 0 & 0 \\ 0 & 2 & 0 & 0 \end{pmatrix}, \qquad \mathbf{V} = \begin{pmatrix} 1 & 3 \\ 5 & 1 \end{pmatrix}$$

- <mark>스케일된 유사도 점수 행렬</mark>: $\frac{\mathbf{Q}\mathbf{K}^\top}{\sqrt{4}} = \frac{1}{2}\begin{pmatrix} 4 & 0 \\ 0 & 4 \end{pmatrix} = \begin{pmatrix} 2 & 0 \\ 0 & 2 \end{pmatrix}$.
- 행별 소프트맥스 어텐션 가중치 ($e^2 \approx 7.389$, $e^0 = 1$, 합 $8.389$):
  - 토큰 1 가중치: $(7.389/8.389,\ 1/8.389) \approx (0.881,\ 0.119)$.
  - 토큰 2 가중치: $(0.119,\ 0.881)$.
- 최종 문맥 벡터 출력 ($\text{Weights} \times \mathbf{V}$):
  - 토큰 1: $0.881(1, 3) + 0.119(5, 1) \approx \mathbf{(1.476,\ 2.762)}$.
  - 토큰 2: $0.119(1, 3) + 0.881(5, 1) \approx \mathbf{(4.524,\ 1.238)}$.

2) 온도(Temperature) $T$에 따른 GPT 다음 토큰 확률 분포 변화 (원시 로짓 $\mathbf{z} = (2, 1)$):

- $T = 1.0$ (기본): $\operatorname{softmax}(2, 1) \approx \mathbf{(0.731,\ 0.269)}$.
- $T = 0.5$ (낮은 온도): $\operatorname{softmax}(4, 2) \approx \mathbf{(0.881,\ 0.119)}$ $\to$ 1등 토큰 확률이 쏠려 보수적·결정적 출력.
- $T = 2.0$ (높은 온도): $\operatorname{softmax}(1, 0.5) \approx \mathbf{(0.622,\ 0.378)}$ $\to$ 분포가 평평해져 다양하고 창의적인(때로는 불안정한) 토큰 선택.

</div>

<p class="source">근거: ml-13, 12쪽, 30-31쪽, 43-44쪽. 모든 수치 예제는 기말 연습용으로 새로 구성</p>

<aside class="supplement">

보충 설명. 연습 포인트: 기말 범위 GAN/Transformer에서는 (1) GAN의 $G$와 $D$가 각각 최소화/최대화하는 항의 역할, (2) RNN 기반 Seq2Seq 대비 Transformer의 장점(병렬화, 장기 의존성 직접 연결)과 위치 인코딩 필요성, (3) GPT의 사전 학습(비지도 다음 토큰 예측)과 자기회귀 생성 원리를 정확히 서술할 수 있어야 한다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **AutoEncoder를 지도 학습 분류기로 <mark>오해</mark>**: 기본 AutoEncoder는 클래스 레이블 $y$ 없이 입력 $\mathbf{x}$ 자체를 복원 타깃으로 삼는 **<mark>비지도 학습</mark>** 모델이다.
- **GAN에서 $D$와 $G$를 한 번에 <mark>같이</mark> 갱신한다고 오해**: $D$를 갱신할 때는 $G$를 고정하고, $G$를 갱신할 때는 $D$를 고정해 **<mark>교대로</mark>** 학습한다. 또한 학습 초기 $D$가 너무 강해 $D(G(\mathbf{z})) \approx 0$일 때 $\log(1-D(G(\mathbf{z})))$의 기울기가 0에 가까워지는 문제를 피하기 위해 실무에서는 $G$의 목적을 $\max \log D(G(\mathbf{z}))$로 대체한다.
- **GPT와 BERT의 Transformer 블록 혼동**: **GPT는 디코더 전용(단방향 마스크, 생성 특화)**이고, **BERT는 인코더 전용(양방향, 이해 특화)**이다.
- **t-SNE를 PCA처럼 테스트 데이터 실시간 변환기로 쓰려 함**: PCA는 학습된 투영 행렬 $\mathbf{W}$를 새 데이터에 곱할 수 있지만, t-SNE는 주어진 데이터셋의 2D 좌표 자체를 반복 최적화하는 **시각화 전용** 기법이다.

</div>

<aside class="supplement">

**보충 설명.** GAN 학습의 대표적 실패 현상 중 하나는 생성자가 다양한 데이터를 만들지 못하고 판별자를 속이기 쉬운 한두 가지 패턴만 반복 생성하는 **모드 붕괴(Mode Collapse)**다.

</aside>

## 핵심 요약

- AutoEncoder는 인코더-병목 잠재 벡터-디코더 구조로 복원 오차를 최소화하는 비지도 표현 학습 모델이며, t-SNE는 고차원 이웃 <mark>확률 구조</mark>를 보존해 2D로 시각화한다.
- GAN은 <mark>생성자</mark>($G$)와 판별자($D$)의 적대적 Minimax 게임으로 교대 학습하며, 이상적 평형에서 $D = 0.5$에 도달한다.
- Transformer는 RNN 순환을 없애고 스케일 내적 Self-Attention($\operatorname{softmax}(\mathbf{Q}\mathbf{K}^\top/\sqrt{d_k})\mathbf{V}$), Multi-Head Attention, 위치 인코딩으로 병렬 학습과 직접 <mark>장거리 의존성</mark>을 구현한다.
- GPT는 Transformer 디코더 기반의 자기회귀 언어 모델로 대규모 비지도 다음 토큰 예측으로 사전 학습한 뒤 미세 조정이나 프롬프트로 활용하며, 온도 $T$로 <mark>생성 다양성</mark>을 조절한다.
