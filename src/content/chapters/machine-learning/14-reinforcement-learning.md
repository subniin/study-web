---
title: 15 강화학습
subject: machine-learning
order: 14
summary: MDP의 정의와 정책 및 가치 함수, 벨만 최적 방정식과 Value Iteration 손계산, 모델 프리 Q-Learning과 탐험-활용, DQN과 Policy Gradient(REINFORCE)를 이해한다.
coverage: mixed
sources:
  - { id: ml-14, pages: "1-41" }
  - { id: ml-41 }
---

## 이 단원에서 배울 것

- 강화학습의 핵심 구성 요소와 마르코프 결정 과정(MDP: $\mathcal{S}, \mathcal{A}, \mathcal{P}, \mathcal{R}, \gamma$)을 형식적으로 정의할 수 있다.
- 벨만 최적 방정식을 이용한 Value Iteration으로 작은 격자 세계의 최적 상태 가치 $V^*(s)$와 최적 정책 $\pi^*(s)$를 손으로 계산할 수 있다.
- 모델 프리 Q-Learning의 TD 갱신식과 $\varepsilon$-탐욕 정책(탐험 vs 활용)을 여러 에피소드 전이에 걸쳐 단계별로 추적할 수 있다.
- 대규모 상태 공간의 DQN과 연속 행동 공간의 Policy Gradient(REINFORCE)의 역할을 구분할 수 있다.

## 핵심 개념

### 강화학습과 MDP (Markov Decision Process)

지도 학습은 정답 레이블을, 비지도 학습은 숨은 구조를 찾지만, **강화학습(Reinforcement Learning)**은 **에이전트(Agent)**가 **환경(Environment)**과 순차적으로 상호작용하며 상태 $s_t$에서 행동 $a_t$를 선택하고 보상 $r_{t+1}$과 다음 상태 $s_{t+1}$을 받아 **장기 누적 할인 보상(Return) $G_t = \sum_{k=0}^{\infty} \gamma^k r_{t+k+1}$의 기댓값을 최대화**하는 법을 배운다.

![강화학습 에이전트-환경 MDP 상호작용 순환(상태 S, 행동 A, 보상 R)과 Q-Learning 벨만 갱신식](../../../assets/chapters/machine-learning/14-reinforcement-learning.svg)

이 순차 의사결정 문제를 수학적으로 모델링한 것이 **MDP** $(\mathcal{S}, \mathcal{A}, \mathcal{P}, \mathcal{R}, \gamma)$다.
- $\mathcal{S}$: 상태 공간, $\mathcal{A}$: 행동 공간.
- $\mathcal{P}(s' \mid s, a)$: 상태 $s$에서 행동 $a$를 했을 때 $s'$로 전이할 확률(마르코프 성질: 미래는 과거 이력이 아니라 현재 상태에만 의존).
- $\mathcal{R}(s, a, s')$: 전이 시 받는 즉시 보상.
- $\gamma \in [0, 1]$: 할인율(Discount Factor). $\gamma$가 0에 가까우면 즉각적 보상을 중시하고, 1에 가까우면 먼 미래의 보상을 중시한다.

**정책(Policy) $\pi(s)$**는 각 상태에서 어떤 행동을 취할지 정하는 함수다. 정책 $\pi$를 따랐을 때 상태 $s$에서 기대되는 누적 보상이 **상태 가치 함수 $V^\pi(s)$**이며, 최적 정책 $\pi^*$의 가치 함수 $V^*(s)$는 **벨만 최적 방정식(Bellman Optimality Equation)**을 만족한다.

$$
\begin{aligned}
V^*(s) = \max_{a \in \mathcal{A}} \sum_{s' \in \mathcal{S}} &\mathcal{P}(s' \mid s, a) \\
&\times \Bigl[\mathcal{R}(s, a, s') + \gamma V^*(s')\Bigr]
\end{aligned}
$$

환경의 전이 확률 $\mathcal{P}$와 보상 $\mathcal{R}$을 모두 아는 **모델 기반(Model-Based)** 상황에서는 초기 $V_0(s) = 0$에서 시작해 위 식을 반복 대입하는 **가치 반복(Value Iteration)**으로 $V^*(s)$를 구하고, 각 상태에서 기대 가치를 최대화하는 행동을 골라 최적 정책 $\pi^*(s)$를 얻는다.

<p class="source">근거: ml-14, 19-29쪽</p>

### 모델 프리 Q-Learning, DQN, Policy Gradient

현실 문제에서는 환경의 전이 확률 $\mathcal{P}$와 보상 모델 $\mathcal{R}$을 미리 알 수 없다. 환경 모델 없이 직접 시행착오 전이 $(s, a, r, s')$를 경험하며 **상태-행동 가치 함수 $Q(s, a)$**("상태 $s$에서 행동 $a$를 취한 뒤 최적 행동으로 이어갈 때의 기대 누적 보상")를 추정하는 대표 **모델 프리(Model-Free)** 알고리즘이 **Q-Learning**이다.

$$
Q(s, a) \leftarrow (1 - \alpha)\, Q(s, a) + \alpha\Bigl[r + \gamma \max_{a' \in \mathcal{A}} Q(s', a')\Bigr]
$$

여기서 $\alpha \in (0, 1]$는 학습률이고, $r + \gamma \max_{a'} Q(s', a') - Q(s, a)$가 시간차 오차(TD Error)다. Q-Learning은 다음 상태에서 현재 행동 정책이 무엇이든 **최대 Q값($\max_{a'}$)**을 목표로 삼는 **Off-Policy** 알고리즘이다.

에이전트가 이미 아는 적당한 경로만 반복(**활용, Exploitation**)하면 더 큰 보상을 주는 숨은 경로를 영원히 찾지 못한다. 반대로 무작위 행동(**탐험, Exploration**)만 하면 좋은 보상을 못 모은다. 이를 균형 있게 조절하는 대표 정책이 **$\varepsilon$-탐욕($\varepsilon$-greedy)** 정책이다. 확률 $\varepsilon$로 무작위 행동을 탐험하고, 확률 $1-\varepsilon$로 현재 $\arg\max_a Q(s, a)$를 선택한다.

상태 공간이 게임 화면 픽셀처럼 방대하면 Q-테이블을 메모리에 담을 수 없으므로, 신경망으로 $Q_\theta(s, a)$를 근사하는 **DQN(Deep Q-Network)**을 사용한다(Atari 게임 등). 더 나아가 로봇 관절 각도처럼 행동 공간이 매우 크거나 연속적이면 $\max_a Q(s, a)$ 계산이 어려워지므로, 정책 $\pi_\theta(a \mid s)$ 자체를 파라미터화해 기대 누적 보상 $J(\theta) = \mathbb{E}_{\pi_\theta}[R]$을 직접 경사 상승법으로 키우는 **Policy Gradient(대표 알고리즘: REINFORCE)**를 사용한다.

<p class="source">근거: ml-14, 30-41쪽. ml-41, 4차 과제 범위</p>

<aside class="supplement">

**보충 설명 (15주차 교안 전반부 VAE/Diffusion 연계).** 원본 `15. Reinforcement Learning` 교안(`ml-14`)의 1~18쪽에는 14단원 생성 모델의 연장선으로 **VAE(변분 오토인코더, Reparameterization Trick)**와 **Diffusion Model(정방향 노이즈 추가 및 역방향 노이즈 예측 $\epsilon_\theta(x_t, t)$, CLIP, DALL-E 2)**의 핵심 개요가 함께 수록되어 있다. VAE의 ELBO 유도와 Diffusion 수식 심화는 [딥러닝입문 L17 VAE](../../deep-learning/17-vae/)와 [딥러닝입문 L18 GAN과 Diffusion](../../deep-learning/18-gan-diffusion/)에서 자세히 확인할 수 있다.

</aside>

## 풀이 예제

### 예제 1: 1차원 확률적 MDP의 Value Iteration 2단계 손계산

상태가 3개 $S_0, S_1, S_2$이고 $S_2$는 목표 종료 상태($V(S_2) = 0$ 고정)다. 할인율 $\gamma = 0.9$, 행동은 `Right`와 `Stay` 두 가지다.
- `Right` 실행 시: 확률 `0.8`로 오른쪽 칸으로 이동(보상: $S_2$ 도착 시 `+10`, 그 외 `-1`), 확률 `0.2`로 제자리에 머묾(보상 `-1`).
- `Stay` 실행 시: 확률 `1.0`으로 제자리에 머묾(보상 `0`).

초기 $V_0(S_0) = 0,\ V_0(S_1) = 0,\ V_0(S_2) = 0$에서 Value Iteration을 2회 수행하자.

1. **1회차 ($V_1$ 계산)**:
   - **$S_1$에서**:
     - `Right`: $0.8 \times (10 + 0.9 \cdot 0) + 0.2 \times (-1 + 0.9 \cdot 0) = 8.0 - 0.2 = 7.8$.
     - `Stay`: $1.0 \times (0 + 0.9 \cdot 0) = 0$.
     - $\therefore V_1(S_1) = \max(7.8, 0) = 7.8$ (`Right` 선택).
   - **$S_0$에서**:
     - `Right`: $0.8 \times (-1 + 0.9 \cdot 0) + 0.2 \times (-1 + 0.9 \cdot 0) = -1.0$.
     - `Stay`: $0$.
     - $\therefore V_1(S_0) = \max(-1.0, 0) = 0.0$ (`Stay` 선택).
2. **2회차 ($V_2$ 계산, $V_1 = (0.0,\ 7.8,\ 0)$ 사용)**:
   - **$S_1$에서**:
     - `Right`: $0.8 \times (10 + 0.9 \cdot 0) + 0.2 \times (-1 + 0.9 \cdot 7.8) = 8.0 + 0.2(6.02) = 8.0 + 1.204 = 9.204$.
     - `Stay`: $0 + 0.9 \cdot 7.8 = 7.02$.
     - $\therefore V_2(S_1) = 9.204$ (`Right`).
   - **$S_0$에서**:
     - `Right`: $0.8 \times (-1 + 0.9 \cdot 7.8) + 0.2 \times (-1 + 0.9 \cdot 0) = 0.8(6.02) - 0.2 = 4.816 - 0.2 = 4.616$.
     - `Stay`: $0$.
     - $\therefore V_2(S_0) = 4.616$ (`Right`).

2회차 만에 목표 상태 $S_2$의 보상이 $S_1$을 거쳐 $S_0$까지 역전파되어, 이제 $S_0$에서도 `Stay` 대신 `Right`가 최적 행동으로 바뀌었다.

### 예제 2: Q-Learning 다중 전이 손계산

3개 상태 $A, B, G$(목표 종료 상태, $Q(G, \cdot) = 0$ 고정)에서 행동은 `R`(오른쪽)과 `L`(왼쪽)이다. 학습률 $\alpha = 0.5$, 할인율 $\gamma = 0.8$이고 초기 Q-테이블은 모두 `0`이다. 다음 세 전이가 순서대로 관측되었다.

1. **전이 1**: $(s=A, a=R, r=0, s'=B)$
   - $\max_{a'} Q(B, a') = \max(0, 0) = 0$.
   - $Q(A, R) \leftarrow 0.5(0) + 0.5\bigl[0 + 0.8(0)\bigr] = 0$.
2. **전이 2**: $(s=B, a=R, r=+10, s'=G)$
   - $G$는 종료 상태이므로 $\max_{a'} Q(G, a') = 0$.
   - $Q(B, R) \leftarrow 0.5(0) + 0.5\bigl[10 + 0.8(0)\bigr] = 5.0$.
3. **전이 3 (다음 에피소드)**: $(s=A, a=R, r=0, s'=B)$
   - 이제 $\max_{a'} Q(B, a') = \max(Q(B, R)=5.0,\ Q(B, L)=0) = 5.0$이다!
   - $Q(A, R) \leftarrow 0.5(0) + 0.5\bigl[0 + 0.8(5.0)\bigr] = 0.5(4.0) = 2.0$.
4. **전이 4**: $(s=B, a=R, r=+10, s'=G)$
   - $Q(B, R) \leftarrow 0.5(5.0) + 0.5\bigl[10 + 0\bigr] = 2.5 + 5.0 = 7.5$.

이처럼 Q-Learning은 전이 확률을 몰라도 에피소드를 반복하며 종료 상태의 보상을 한 칸씩 앞쪽 상태로 전파해 최종적으로 $Q(B, R) \to 10$, $Q(A, R) \to 0.8 \times 10 = 8$로 수렴한다.

<p class="source">근거: ml-14, 24-35쪽. MDP 전이 확률과 Q-Learning 에피소드는 기말 범위 보충 손계산용으로 새로 구성</p>

<aside class="supplement">

**보충 설명.** 연습 포인트: 기말 범위 강화학습 계산 문제에서는 (1) 종료 상태 $s'$의 미래 가치 $V(s')$ 또는 $\max_{a'} Q(s', a')$는 `0`으로 둔다는 점, (2) Value Iteration은 **전이 확률 $\mathcal{P}$의 가중 평균**을 구한 뒤 행동에 대해 $\max$를 취한다는 점, (3) Q-Learning 갱신식에서 이전 값에 $(1-\alpha)$, 새 목표에 $\alpha$가 곱해진다는 점을 반드시 검산한다.

</aside>

## 자주 틀리는 부분

- **Value Iteration과 Q-Learning의 모델 필요 여부 혼동**: Value Iteration은 전이 확률 $\mathcal{P}$와 보상 함수 $\mathcal{R}$을 모두 알아야 하는 **모델 기반** 기법이고, Q-Learning은 샘플 전이 $(s, a, r, s')$만으로 학습하는 **모델 프리** 기법이다.
- **$\varepsilon$-greedy에서 $\varepsilon = 0$과 $\varepsilon = 1$의 의미 혼동**: $\varepsilon$은 **탐험(무작위 행동) 확률**이다. $\varepsilon = 0$이면 탐험 없이 100% 탐욕적 활용만 하고, $\varepsilon = 1$이면 100% 무작위 행동만 한다(강의 예제에 따라 탐욕 확률을 $1-\varepsilon$이 아닌 반대로 표기하는 경우가 있으니 표기 정의를 꼭 확인한다).
- **할인율 $\gamma = 1$을 무한 수평선 문제에 적용**: 종료 상태가 없는 무한 에피소드에서 $\gamma = 1$이면 누적 보상이 무한대로 발산하므로 보통 $\gamma < 1$(예: `0.9` 또는 `0.99`)을 쓴다.
- **연속 행동 공간에 기본 DQN을 그대로 적용하려 시도**: 기본 DQN은 이산 행동 각각에 대해 Q값을 출력한 뒤 $\max_a$를 고르는 구조이므로 연속 행동 공간에는 **Policy Gradient** 계열(또는 Actor-Critic)이 적합하다.

<aside class="supplement">

**보충 설명.** REINFORCE(Monte Carlo Policy Gradient)는 한 에피소드가 끝날 때까지 기다려 얻은 전체 누적 보상 $G_t$를 가중치로 삼아 $\theta \leftarrow \theta + \alpha G_t \nabla_\theta \ln \pi_\theta(a_t \mid s_t)$로 갱신한다. 보상이 컸던 행동의 로그 확률은 높이고, 보상이 작았거나 음수였던 행동의 확률은 낮추는 직관적 원리다.

</aside>

## 핵심 요약

- 강화학습은 MDP $(\mathcal{S}, \mathcal{A}, \mathcal{P}, \mathcal{R}, \gamma)$ 위에서 장기 누적 할인 보상을 최대화하는 정책을 학습한다.
- 환경 모델을 알 때는 벨만 최적 방정식 기반 Value Iteration으로 $V^*(s)$를 계산하고, 모를 때는 모델 프리 Q-Learning으로 $(s, a, r, s')$ 전이에서 $Q(s, a)$를 점진 갱신한다.
- $\varepsilon$-greedy 정책은 탐험(무작위 시도)과 활용(최적 Q 선택) 사이의 균형을 맞춘다.
- 대규모 상태 공간에는 신경망으로 Q를 근사하는 DQN을, 연속/대규모 행동 공간에는 정책을 직접 최적화하는 Policy Gradient(REINFORCE)를 사용한다.

