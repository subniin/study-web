---
title: 14 GAN과 Transformer
subject: machine-learning
order: 13
summary: AutoEncoder와 t-SNE 시각화, GAN의 생성자-판별자 적대적 학습, Seq2Seq와 Attention, Self-Attention과 Transformer, GPT의 자기회귀 생성을 이해한다.
coverage: mixed
sources:
  - { id: ml-13, pages: "1-44" }
  - { id: ml-38 }
---

## 이 단원에서 배울 것

- AutoEncoder의 인코더-잠재공간-디코더 구조와 비선형 차원 축소 시각화 도구인 t-SNE의 역할을 설명할 수 있다.
- 판별 모델과 생성 모델의 차이, GAN의 생성자(G)와 판별자(D) 목적 함수 및 교대 학습 흐름을 이해한다.
- RNN 기반 Seq2Seq의 병목 현상과 어텐션(Attention), 그리고 순환 없이 병렬 처리하는 Self-Attention과 Transformer, GPT의 자기회귀 생성을 설명할 수 있다.

## 핵심 개념

### AutoEncoder와 t-SNE

**AutoEncoder(오토인코더)**는 레이블 없이 입력 $\mathbf{x}$를 저차원 병목 **잠재 벡터(Latent Vector) $\mathbf{z}$**로 압축하는 **인코더(Encoder)**와, $\mathbf{z}$로부터 원본 $\hat{\mathbf{x}} \approx \mathbf{x}$를 복원하는 **디코더(Decoder)**로 구성된 비지도 신경망이다. 복원 오차 $\|\mathbf{x} - \hat{\mathbf{x}}\|^2$를 최소화하며 데이터의 압축 표현을 학습한다.

고차원 잠재 벡터를 2차원 평면에 시각화할 때 PCA는 선형 투영만 가능하지만, **t-SNE**는 고차원 공간에서 가까운 점 쌍이 2차원에서도 가깝게 유지되도록 비선형 확률 분포(KL 발산 최소화)로 매핑해 군집 구조를 선명하게 보여 준다.

<p class="source">근거: ml-13, 2-9쪽</p>

### GAN (Generative Adversarial Network)

조건부 확률 $P(y \mid \mathbf{x})$로 결정 경계를 학습하는 **판별 모델(Discriminative Model)**과 달리, 데이터 분포 $P(\mathbf{x})$ 자체를 학습해 진짜 같은 새 샘플을 만들어 내는 모델이 **생성 모델(Generative Model)**이다.

![AutoEncoder/t-SNE 비지도 표현, GAN 적대적 학습 목적 함수 및 Transformer/GPT 생성 아키텍처 비교](../../../assets/chapters/machine-learning/13-gan-transformer.svg)

**GAN**은 두 신경망이 경쟁하는 최소최대(Minimax) 게임으로 학습한다.
- **생성자(Generator, $G$)**: 무작위 잡음 $\mathbf{z}$를 입력받아 진짜 같은 가짜 데이터 $G(\mathbf{z})$를 생성한다. $D(G(\mathbf{z}))$가 `1`에 가까워지도록(판별자를 속이도록) 학습한다.
- **판별자(Discriminator, $D$)**: 입력이 실제 데이터 $\mathbf{x}$이면 `1`, 가짜 $G(\mathbf{z})$이면 `0`으로 분류한다.

$$
\begin{aligned}
\min_{G}\max_{D}\ V(D, G) &= \mathbb{E}_{\mathbf{x}\sim p_{\text{data}}}[\log D(\mathbf{x})] \\
&\quad + \mathbb{E}_{\mathbf{z}\sim p_{\mathbf{z}}}[\log(1 - D(G(\mathbf{z})))]
\end{aligned}
$$

학습은 $G$를 고정하고 $D$를 1단계 갱신한 뒤, $D$를 고정하고 $G$를 1단계 갱신하는 교대 절차로 진행되며, 이상적 평형점에서 $G$가 실제 분포를 복제하면 판별자는 구별하지 못해 $D(\mathbf{x}) = 0.5$가 된다.

<p class="source">근거: ml-13, 10-18쪽. ml-38, 14주차 실습</p>

### Seq2Seq, Attention, Transformer, 그리고 GPT

기계 번역처럼 가변 길이 시퀀스를 받아 가변 길이 시퀀스를 출력하는 **Seq2Seq** 모델은 인코더 RNN의 마지막 은닉 상태 벡터 하나에 입력 문장 전체를 압축해야 하므로 문장이 길어지면 정보가 손실되는 **병목(Bottleneck) 문제**가 생긴다.

**어텐션(Attention)**은 디코더의 각 시점 $t$가 인코더의 모든 은닉 상태 $\mathbf{h}_1, \dots, \mathbf{h}_T$와 유사도 점수를 계산해 소프트맥스 가중치로 합친 **문맥 벡터(Context Vector)**를 동적으로 참조하게 해 병목을 해결한다.

**Transformer**는 RNN의 순환 구조를 완전히 제거하고 **Self-Attention**과 **Multi-Head Attention**만으로 인코더와 디코더 블록을 쌓은 아키텍처다.

$$
\operatorname{Attention}(\mathbf{Q}, \mathbf{K}, \mathbf{V}) = \operatorname{softmax}\!\left(\frac{\mathbf{Q}\mathbf{K}^\top}{\sqrt{d_k}}\right)\mathbf{V}
$$

- **병렬 학습**: 순환 의존이 없어 문장 전체 토큰을 GPU에서 한 번에 행렬 곱으로 처리한다.
- **Multi-Head Attention**: 여러 개의 어텐션 헤드가 서로 다른 부분 공간에서 문법, 지시 관계 등 다양한 의존성을 동시에 포착한다.
- **위치 인코딩(Positional Encoding)**: 순환이 없어 어순을 모르므로 위치 정보를 임베딩에 더해 준다.

**GPT (Generative Pre-trained Transformer)**는 Transformer의 **디코더 블록**만 쌓아 대규모 텍스트에서 "이전 토큰들을 보고 다음 토큰 예측"하는 비지도 **자기회귀(Autoregressive) 사전 학습(Pre-training)**을 수행한 뒤, 필요에 따라 지도 **미세 조정(Fine-tuning)**이나 프롬프트로 활용한다. 추론 시에는 예측한 토큰을 다시 입력 뒤에 붙여 한 토큰씩 이어 쓰며, 온도(Temperature)나 확률 샘플링으로 생성의 다양성을 조절한다.

<p class="source">근거: ml-13, 19-44쪽</p>

<aside class="supplement">

**보충 설명 (딥러닝입문 연계).** 이 단원의 Seq2Seq, 스케일 내적 어텐션 손계산, 인과 마스크, BERT vs GPT 비교, GAN과 Diffusion의 상세 수식은 `딥러닝입문` 탭에서 더욱 심도 있게 다룬다. 심화 내용은 [딥러닝입문 L15 Seq2Seq](../../deep-learning/15-seq2seq/), [딥러닝입문 L16 Transformer](../../deep-learning/16-transformer/), [딥러닝입문 L18 GAN과 Diffusion](../../deep-learning/18-gan-diffusion/)을 참고할 수 있다.

</aside>

## 풀이 예제

### 예제 1: GAN 목적 함수 수치 계산과 판별자/생성자 목표 확인

어떤 시점에 판별자 $D$가 실제 이미지 $\mathbf{x}$에 대해 $D(\mathbf{x}) = 0.8$, 생성된 가짜 이미지 $G(\mathbf{z})$에 대해 $D(G(\mathbf{z})) = 0.2$를 출력했다. ($\ln 0.8 \approx -0.223$, $\ln 0.2 \approx -1.609$)

1. **현재 GAN 가치 함수 $V(D, G)$ 계산**:
   $$
   V = \ln D(\mathbf{x}) + \ln\bigl(1 - D(G(\mathbf{z}))\bigr) = \ln(0.8) + \ln(0.8) \approx -0.446
   $$
   $D$가 진짜(0.8)와 가짜(0.2)를 잘 구분하고 있으므로 $V$가 최댓값 `0`에 꽤 가깝다.
2. **만약 생성자 $G$가 실력이 늘어 판별자를 완전히 속여 $D(G(\mathbf{z})) = 0.9$가 되면**:
   $$
   V = \ln(0.8) + \ln(1 - 0.9) = \ln(0.8) + \ln(0.1) \approx -0.223 - 2.303 = -2.526
   $$
   $V$가 크게 **작아졌다**. 즉 $D$는 $V$를 키우려 하고, $G$는 $V$를 작게 만들려 하는 Minimax 게임 구조가 수치로 확인된다.
3. **이상적 평형점**($D(\mathbf{x}) = D(G(\mathbf{z})) = 0.5$): $V = \ln 0.5 + \ln 0.5 = -\ln 4 \approx -1.386$.

### 예제 2: 2토큰 스케일 내적 Self-Attention과 온도(Temperature) 샘플링

1. **Self-Attention 계산**: $d_k = 4$ ($\sqrt{d_k} = 2$), 두 토큰의 질의/키/값 행렬이 $\mathbf{Q} = \mathbf{K} = \begin{pmatrix} 2 & 0 & 0 & 0 \\ 0 & 2 & 0 & 0 \end{pmatrix}$, $\mathbf{V} = \begin{pmatrix} 1 & 3 \\ 5 & 1 \end{pmatrix}$이다.
   - 점수 행렬: $\frac{\mathbf{Q}\mathbf{K}^\top}{\sqrt{4}} = \frac{1}{2}\begin{pmatrix} 4 & 0 \\ 0 & 4 \end{pmatrix} = \begin{pmatrix} 2 & 0 \\ 0 & 2 \end{pmatrix}$.
   - 행별 소프트맥스 ($e^2 \approx 7.389$, $e^0 = 1$, 합 $8.389$): 첫 행 $(0.881, 0.119)$, 둘째 행 $(0.119, 0.881)$.
   - 어텐션 출력:
     - 토큰 1: $0.881(1, 3) + 0.119(5, 1) \approx (1.476,\ 2.762)$.
     - 토큰 2: $0.119(1, 3) + 0.881(5, 1) \approx (4.524,\ 1.238)$.
2. **자기회귀 생성의 온도(Temperature) $T$ 효과**: 다음 토큰 로짓이 $(2, 1)$일 때 $\operatorname{softmax}(\mathbf{z}/T)$를 계산하면:
   - $T = 1$: $(e^2, e^1) / (e^2 + e^1) \approx (0.731,\ 0.269)$.
   - $T = 0.5$ (낮은 온도): 로짓 $(4, 2)$ -> $(0.881,\ 0.119)$로 분포가 뾰족해져 보수적/결정적 문장을 생성한다.
   - $T = 2.0$ (높은 온도): 로짓 $(1, 0.5)$ -> $(0.622,\ 0.378)$로 분포가 평평해져 더 다양하고 창의적인(때로는 불안정한) 토큰을 뽑는다.

<p class="source">근거: ml-13, 12쪽, 30-31쪽, 43-44쪽. 모든 수치 예제는 기말 연습용으로 새로 구성</p>

<aside class="supplement">

**보충 설명.** 연습 포인트: 기말 범위 GAN/Transformer에서는 (1) GAN의 $G$와 $D$가 각각 최소화/최대화하는 항의 역할, (2) RNN 기반 Seq2Seq 대비 Transformer의 장점(병렬화, 장기 의존성 직접 연결)과 위치 인코딩 필요성, (3) GPT의 사전 학습(비지도 다음 토큰 예측)과 자기회귀 생성 원리를 정확히 서술할 수 있어야 한다.

</aside>

## 자주 틀리는 부분

- **AutoEncoder의 목표를 분류 정확도로 착각**: 기본 오토인코더는 정답 레이블 없이 입력 $\mathbf{x}$ 자체를 타깃으로 삼아 복원 오차를 줄이는 **비지도 학습** 모델이다.
- **GAN 학습에서 $D$와 $G$를 한 번에 같이 미분해 동시 갱신한다고 오해**: $D$ 갱신 시 $G$를 고정하고, $G$ 갱신 시 $D$의 가중치를 고정해 교대로 학습해야 안정적으로 수렴한다(실무에서는 초기 $G$의 기울기 소실을 막기 위해 $\min \log(1-D(G(\mathbf{z})))$ 대신 $\max \log D(G(\mathbf{z}))$를 자주 쓴다).
- **GPT가 양방향 인코더 모델이라고 착각**: GPT는 Transformer의 **디코더 전용(단방향 마스크 셀프 어텐션)** 자기회귀 모델이다. 양방향 인코더 전용은 BERT다.
- **t-SNE를 새 테스트 데이터의 실시간 변환기로 사용**: t-SNE는 학습된 투영 행렬 $\mathbf{W}$를 남기는 PCA와 달리 주어진 데이터셋의 2D 좌표 자체를 최적화하는 **시각화 전용** 기법이다.

<aside class="supplement">

**보충 설명.** GAN 학습의 대표적 실패 현상 중 하나는 생성자가 다양한 데이터를 만들지 못하고 판별자를 속이기 쉬운 한두 가지 패턴만 반복 생성하는 **모드 붕괴(Mode Collapse)**다.

</aside>

## 핵심 요약

- AutoEncoder는 입력을 저차원 잠재 공간으로 압축 후 복원하는 비지도 모델이며, t-SNE는 고차원 임베딩의 국소 이웃 구조를 보존해 2D로 시각화한다.
- GAN은 생성자($G$)와 판별자($D$)의 적대적 최소최대 게임으로 실제 분포를 모사하는 생성 모델이다.
- Transformer는 순환 없이 스케일 내적 Self-Attention과 Multi-Head Attention, 위치 인코딩으로 병렬 학습과 장거리 의존성 처리를 달성한다.
- GPT는 디코더 기반 자기회귀 언어 모델로 대규모 비지도 사전 학습 후 미세 조정이나 프롬프트로 활용한다.

