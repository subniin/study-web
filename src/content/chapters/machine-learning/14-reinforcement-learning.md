---
title: 강화학습
subject: machine-learning
order: 14
summary: MDP의 정의와 정책 및 가치 함수, 벨만 최적 방정식과 Value Iteration 손계산, 모델 프리 Q-Learning과 탐험-활용, DQN과 Policy Gradient(REINFORCE)를 이해한다.
coverage: mixed
sources:
  - { id: ml-14, pages: "1-41" }
  - { id: ml-41 }
---

## 이 단원에서 배울 것

- 강화학습의 <mark>핵심</mark> 구성 요소와 마르코프 결정 과정(MDP: $\mathcal{S}, \mathcal{A}, \mathcal{P}, \mathcal{R}, \gamma$)을 형식적으로 정의할 수 있다.
- 벨만 <mark>최적 방정식</mark>을 이용한 Value Iteration으로 작은 격자 세계의 최적 상태 가치 $V^*(s)$와 최적 정책 $\pi^*(s)$를 손으로 계산할 수 있다.
- 모델 <mark>프리</mark> Q-Learning의 TD 갱신식과 $\varepsilon$-탐욕 정책(탐험 vs 활용)을 여러 에피소드 전이에 걸쳐 단계별로 추적할 수 있다.
- 대규모 상태 공간의 DQN과 연속 행동 공간의 Policy Gradient(REINFORCE)의 <mark>역할</mark>을 구분할 수 있다.

## 핵심 개념

### 왜 강화학습이 지도 학습과 근본적으로 다른가: MDP와 벨만 최적 방정식

지도 학습에서는 매 입력마다 "이 사진은 고양이야"라고 정답 레이블을 즉각 알려 주는 친절한 선생님이 있다.

하지만 바둑을 두거나 로봇이 걷는 문제에서는 매 수마다 "이게 정답이다"라고 알려 줄 수 없고, 수십~수백 번의 행동을 이어 간 끝에서야 "이겼다(+1) / 졌다(-1)"는 <mark>지연된 보상(Delayed Reward)</mark>만 주어진다. 또한 지금 내린 행동 하나가 미래에 마주할 상태 자체를 바꿔 버린다.

<dfn>강화학습(Reinforcement Learning)</dfn>은 <mark>에이전트(Agent)</mark>가 <mark>환경(Environment)</mark>과 순차적으로 상호작용하며 현재 상태 $s_t$에서 행동 $a_t$를 선택한다.

보상 $r_{t+1}$과 다음 상태 $s_{t+1}$을 받아 **장기 누적 할인 보상(Return) $G_t = \sum_{k=0}^{\infty} \gamma^k r_{t+k+1}$의 기댓값을 최대화**하는 의사결정 전략을 스스로 학습하는 패러다임이다.

<figure class="viz" data-viz="flow">
<p class="viz-title">그림. 에이전트와 환경의 루프</p>
<div class="viz-stage">
<ol class="viz-flow">
<li><b>에이전트</b><span>정책 π, ε-greedy</span></li>
<li><b>행동 aₜ</b><span>환경에 전달</span></li>
<li><b>환경</b><span>전이 P(s′|s,a)</span></li>
<li><b>상태 s′, 보상 R</b><span>에이전트에 되돌림</span></li>
</ol>
</div>
<figcaption>에이전트는 누적 보상을 최대로 하는 정책을 배운다. Q-Learning은 행동 가치를, Policy Gradient는 정책을 직접 학습한다.</figcaption>
</figure>

이 순차 의사결정 문제를 수학적으로 엄밀하게 정식화한 틀이 **MDP (Markov Decision Process, 마르코프 결정 과정)** 5튜플 $(\mathcal{S}, \mathcal{A}, \mathcal{P}, \mathcal{R}, \gamma)$다.

- <dfn>$\mathcal{S}$</dfn>: 상태 공간 (에이전트가 놓일 수 있는 모든 상황의 집합).
- <dfn>$\mathcal{A}$</dfn>: 행동 공간 (에이전트가 취할 수 있는 모든 선택의 집합).
- <dfn>$\mathcal{P}(s' \mid s, a)$</dfn>: 상태 전이 확률. <mark>마르코프 성질(Markov Property)</mark>에 따라 미래 상태 $s'$의 확률은 과거의 긴 이력이 아니라 <dfn>오직 현재 상태 $s$와 현재 행동 $a$에만</dfn> 의존한다.
- <dfn>$\mathcal{R}(s, a, s')$</dfn>: 상태 $s$에서 행동 $a$를 해 $s'$로 이동할 때 환경이 주는 즉시 보상.
- <dfn>$\gamma \in [0, 1]$</dfn>: <dfn>할인율(Discount Factor)</dfn>. 먼 미래의 보상보다 당장의 보상을 얼마나 더 가치 있게 볼지 결정하며, 무한 에피소드에서 누적 보상이 무한대로 발산하지 않도록 수렴을 보장한다($\gamma \to 0$: 근시안적, $\gamma \to 1$: 장기적 안목).

에이전트의 행동 규칙을 <dfn>정책(Policy) $\pi(s)$</dfn>라 하고, 정책 $\pi$를 따를 때 상태 $s$에서 앞으로 기대되는 누적 보상을 **상태 가치 함수(State-Value Function) $V^\pi(s)$**라 한다.

<div class="callout callout--key" data-label="공식">

모든 가능한 정책 중 가장 높은 가치를 주는 최적 정책 $\pi^*$의 가치 함수 $V^*(s)$는 "현재 상태의 최적 가치 = (지금 받는 즉시 보상 + 한 걸음 뒤 다음 상태의 최적 가치 할인값)의 기댓값 중 최선의 행동 선택"이라는 재귀 방정식, 즉 <dfn>벨만 최적 방정식(Bellman Optimality Equation)</dfn>을 만족한다.

$$
\begin{aligned}
V^*(s) = \max_{a \in \mathcal{A}} \sum_{s' \in \mathcal{S}} &\mathcal{P}(s' \mid s, a) \\
&\times \Bigl[\mathcal{R}(s, a, s') + \gamma V^*(s')\Bigr]
\end{aligned}
$$

</div>

환경의 전이 확률 $\mathcal{P}$와 보상 $\mathcal{R}$을 완벽히 알고 있는 <dfn>모델 기반(Model-Based)</dfn> 계획 문제에서는, 모든 상태의 초기 가치를 $V_0(s) = 0$으로 두고 위 벨만 방정식을 반복 대입하는 <dfn>가치 반복(Value Iteration)</dfn>으로 $V^*(s)$로 수렴시킨 뒤, 각 상태에서 기대 가치를 최대화하는 행동을 뽑아 최적 정책 $\pi^*(s)$를 구한다.

<p class="source">근거: ml-14, 19-29쪽</p>

### 모델 프리 Q-Learning, 탐험-활용 딜레마, DQN과 Policy Gradient

현실의 게임이나 로봇 제어에서는 환경의 정확한 전이 확률 $\mathcal{P}$와 보상 모델 $\mathcal{R}$을 미리 알 수 없다. 환경 모델 없이 직접 부딪히며 얻은 실제 경험 전이 4튜플 $(s, a, r, s')$만으로 최적 행동을 학습하는 방식을 <dfn>모델 프리(Model-Free)</dfn> 강화학습이라 한다.

<div class="callout callout--key" data-label="공식">

이때 $V(s)$만 알면 전이 확률 $\mathcal{P}$ 없이는 어느 행동이 좋은지 고를 수 없으므로, **"상태 $s$에서 행동 $a$를 취한 뒤 이후 최적 행동을 이어갈 때의 기대 누적 보상"**인 <dfn>상태-행동 가치 함수 $Q(s, a)$</dfn>를 직접 추정한다. 그 대표 알고리즘이 <dfn>Q-Learning</dfn>이다.

$$
Q(s, a) \leftarrow (1 - \alpha)\, Q(s, a) + \alpha\Bigl[r + \gamma \max_{a' \in \mathcal{A}} Q(s', a')\Bigr]
$$

</div>

- <dfn>직관적 해석</dfn>: 기존 추정치 $Q(s, a)$와 방금 관측한 경험으로 만든 새 목표치(<dfn>TD Target</dfn>: $r + \gamma \max_{a'} Q(s', a')$)의 가중 평균으로 값을 조금씩 업데이트한다. 둘의 차이 $\delta = r + \gamma \max_{a'} Q(s', a') - Q(s, a)$를 <dfn>시간차 오차(TD Error)</dfn>라 한다.
- <dfn>Off-Policy 특성</dfn>: 실제로 다음 상태에서 탐험 때문에 무작위 행동을 하더라도, 업데이트 목표에는 항상 다음 상태의 <dfn>최대 Q값($\max_{a'} Q(s', a')$)</dfn>을 사용하므로 행동 정책과 학습 목표 정책이 분리된 <dfn>Off-Policy</dfn> 알고리즘이다.

**탐험(Exploration) vs 활용(Exploitation) 딜레마와 $\varepsilon$-탐욕 정책**
단골 맛집(지금까지 아는 최선)만 가면(<dfn>활용</dfn>) 바로 옆 골목의 훨씬 맛있는 새 식당을 평생 모르고(<dfn>탐험</dfn> 부족), 반대로 매번 처음 보는 식당만 가면 맛없는 집에서 손해를 본다.

**$\varepsilon$-탐욕($\varepsilon$-greedy) 정책**은 확률 $\varepsilon$로 무작위 행동을 시도해 미지의 경로를 <dfn>탐험</dfn>하고, 확률 $1 - \varepsilon$로 현재 가장 높은 $\arg\max_a Q(s, a)$를 선택해 지식을 <dfn>활용</dfn>한다(보통 학습 초기에는 $\varepsilon$를 크게 두고 후반으로 갈수록 서서히 줄인다).

<dfn>표 기반 Q-Learning의 한계를 넘는 심층 강화학습 두 축</dfn>

| 알고리즘 | 해결하려는 한계 | 핵심 작동 원리 | 적합한 문제 영역 |
|---|---|---|---|
| <dfn>Value Iteration</dfn> | 모델 기반 계획 | 전이 확률 $\mathcal{P}$와 보상 $\mathcal{R}$을 이용해 벨만 방정식 반복 | 소규모 이산 상태·행동 + 환경 모델 완벽 인지 |
| <dfn>Tabular Q-Learning</dfn> | 환경 모델($\mathcal{P}, \mathcal{R}$) 미지 | 경험 $(s, a, r, s')$로 $Q(s, a)$ 테이블을 TD 갱신 | 소규모 이산 상태·행동 + 모델 프리 |
| <dfn>DQN (Deep Q-Network)</dfn> | <dfn>상태 공간 폭발</dfn> (예: 게임 화면 픽셀) | 테이블 대신 심층 신경망으로 $Q_\theta(s, a)$를 근사 (Experience Replay + Target Network로 학습 안정화) | 고차원 상태 + <dfn>이산 행동 공간</dfn> (Atari 게임 등) |
| <dfn>Policy Gradient (REINFORCE)</dfn> | <dfn>연속·초대규모 행동 공간</dfn> ($\max_a Q$ 계산 불가) | Q함수 대신 정책 $\pi_\theta(a \mid s)$ 자체를 신경망으로 직접 모델링해 기대 보상 $J(\theta)$를 경사 상승법으로 최대화 | 로봇 관절 토크·자율주행 조향각 등 <dfn>연속 행동 공간</dfn> 및 확률적 정책 |

<p class="source">근거: ml-14, 30-41쪽. ml-41, 4차 과제 범위</p>

<aside class="supplement">

**보충 설명 (15주차 교안 전반부 VAE/Diffusion 연계).** 원본 `15. Reinforcement Learning` 교안(`ml-14`)의 1~18쪽에는 14장 생성 모델의 연장선으로 <dfn>VAE(변분 오토인코더, Reparameterization Trick)</dfn>와 **Diffusion Model(정방향 노이즈 추가 및 역방향 노이즈 예측 $\epsilon_\theta(x_t, t)$, CLIP, DALL-E 2)**의 핵심 개요가 함께 수록되어 있다.

VAE의 ELBO 유도와 Diffusion 수식 심화는 [딥러닝입문 17장 VAE](../../deep-learning/17-vae/)와 [딥러닝입문 18장 GAN과 Diffusion](../../deep-learning/18-gan-diffusion/)에서 자세히 확인할 수 있다.

</aside>

## 풀이 예제

### 예제 1: <mark>확률적</mark> 1<mark>차원</mark> MDP의 Value Iteration 2<mark>회차 완전</mark> <mark>손계산</mark>

<div class="callout callout--ex" data-label="풀이">

상태 $S_0, S_1, S_2$ ($S_2$는 목표 종료 상태, $V(S_2) = 0$ 고정), 할인율 $\gamma = 0.9$, 행동 `Right`와 `Stay`.

- `Right`: 확률 `0.8`로 오른쪽 칸 이동(보상: $S_2$ 도착 시 `+10`, 그 외 `-1`), 확률 `0.2`로 미끄러져 제자리 유지(보상 `-1`).
- `Stay`: 확률 `1.0`으로 제자리 유지(보상 `0`).
초기 $V_0 = (0,\ 0,\ 0)$.

1. 1회차 ($V_1$ 계산, 직전 $V_0 = (0, 0, 0)$ 대입):
   - $S_1$에서:
     - `Right`: $0.8(10 + 0.9 \cdot 0) + 0.2(-1 + 0.9 \cdot 0) = 8.0 - 0.2 = \mathbf{7.8}$.
     - `Stay`: $1.0(0 + 0.9 \cdot 0) = 0$.
     - $\therefore V_1(S_1) = \max(7.8, 0) = \mathbf{7.8}$ (`Right`).
   - $S_0$에서:
     - `Right`: $0.8(-1 + 0.9 \cdot 0) + 0.2(-1 + 0.9 \cdot 0) = -1.0$.
     - `Stay`: $0$.
     - $\therefore V_1(S_0) = \max(-1.0, 0) = \mathbf{0.0}$ (`Stay`, 아직 $S_2$의 큰 보상이 $S_0$까지 전해지지 않았다!).
2. 2회차 ($V_2$ 계산, 직전 $V_1 = (0.0,\ 7.8,\ 0)$ 대입):
   - $S_1$에서:
     - `Right`: $0.8(10 + 0.9 \cdot 0) + 0.2(-1 + 0.9 \cdot 7.8) = 8.0 + 0.2(6.02) = 8.0 + 1.204 = \mathbf{9.204}$.
     - `Stay`: $0 + 0.9(7.8) = 7.02$.
     - $\therefore V_2(S_1) = \mathbf{9.204}$ (`Right`).
   - $S_0$에서:
     - `Right`: $0.8(-1 + 0.9 \cdot 7.8) + 0.2(-1 + 0.9 \cdot 0) = 0.8(6.02) - 0.2 = 4.816 - 0.2 = \mathbf{4.616}$.
     - `Stay`: $0$.
     - $\therefore V_2(S_0) = \mathbf{4.616}$ (`Right`!).
   - 2회차 만에 $S_2$의 `+10` 보상 정보가 $S_1$을 거쳐 $S_0$까지 역전파되어, 이제 $S_0$에서도 당장 `-1` 손해를 감수하고 `Right`로 나아가는 최적 정책이 도출되었다.

</div>

### 예제 2: 모델 프리 Q-Learning 다중 전이 손계산

<div class="callout callout--ex" data-label="풀이">

상태 $A, B, G$ (목표 종료 상태 $G$에서는 $Q(G, \cdot) = 0$ 고정), 행동 `R`(오른쪽), `L`(왼쪽), $\alpha = 0.5$, $\gamma = 0.8$, 초기 Q-테이블 전부 `0`.

| 단계 | 관측 전이 $(s, a, r, s')$ | $\max_{a'} Q(s', a')$ | TD Target $r + \gamma \max Q$ | 갱신된 $Q(s, a) = 0.5 Q + 0.5 \text{Target}$ |
|---|---|---|---|---|
| 1 | $(A, R, 0, B)$ | $\max(0, 0) = 0$ | $0 + 0.8(0) = 0$ | $Q(A, R) = 0.5(0) + 0.5(0) = \mathbf{0.0}$ |
| 2 | $(B, R, +10, G)$ | 종료 상태 $= 0$ | $10 + 0.8(0) = 10$ | $Q(B, R) = 0.5(0) + 0.5(10) = \mathbf{5.0}$ |
| 3 | $(A, R, 0, B)$ (2번째 에피소드) | $\max(5.0, 0) = \mathbf{5.0}$ | $0 + 0.8(5.0) = 4.0$ | $Q(A, R) = 0.5(0) + 0.5(4.0) = \mathbf{2.0}$ |
| 4 | $(B, R, +10, G)$ | 종료 상태 $= 0$ | $10 + 0 = 10$ | $Q(B, R) = 0.5(5.0) + 0.5(10) = \mathbf{7.5}$ |

에피소드를 반복할수록 종료 상태의 `+10` 보상이 한 칸씩 앞쪽으로 전파되어 궁극적으로 $Q(B, R) \to 10$, $Q(A, R) \to 0.8 \times 10 = 8$로 정확히 수렴한다.

</div>

<p class="source">근거: ml-14, 24-35쪽. MDP 전이 확률과 Q-Learning 에피소드는 기말 범위 보충 손계산용으로 새로 구성</p>

<aside class="supplement">

보충 설명.

연습 포인트: 기말 범위 강화학습 계산 문제에서는 (1) 종료 상태 $s'$의 미래 가치 $V(s')$ 또는 $\max_{a'} Q(s', a')$는 `0`으로 둔다는 점, (2) Value Iteration은 전이 확률 $\mathcal{P}$의 가중 평균을 구한 뒤 행동에 대해 $\max$를 취한다는 점, (3) Q-Learning 갱신식에서 이전 값에 $(1-\alpha)$, 새 목표에 $\alpha$가 곱해진다는 점을 반드시 검산한다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **Value Iteration과 Q-Learning의 모델 필요 <mark>여부 혼동</mark>**: Value Iteration은 전이 확률 $\mathcal{P}$와 보상 $\mathcal{R}$을 모두 아는 **<mark>모델 기반(Model-Based)</mark>** 계획 기법이고, Q-Learning은 모델 없이 실제 경험 $(s, a, r, s')$만으로 학습하는 **<mark>모델 프리(Model-Free)</mark>** 기법이다.
- **$\varepsilon$-greedy에서 $\varepsilon = 0$과 $\varepsilon = 1$의 뜻 <mark>혼동</mark>**: 표준 정의에서 $\varepsilon$은 **탐험(무작위 행동) 확률**이다. $\varepsilon = 0$은 100% 탐욕적 활용, $\varepsilon = 1$은 100% 무작위 탐험이다(문제에 따라 표기를 반대로 정의한 경우가 없는지 지문을 꼭 확인한다).
- **무한 수평선 MDP에서 할인율 $\gamma = 1$ 사용**: 종료 상태가 없는 무한 에피소드에서는 $\gamma = 1$일 때 누적 보상이 무한대로 발산하므로 반드시 $0 \le \gamma < 1$을 써야 가치 함수가 유한하게 수렴한다.
- **연속 행동 공간에 기본 DQN을 그대로 적용하려 함**: 기본 DQN은 이산 행동 개수만큼 출력 뉴런을 두고 $\max_a Q(s, a)$를 취하는 구조다. 연속 행동(예: 조향각 $-30^\circ \sim +30^\circ$)에는 정책 $\pi_\theta(a \mid s)$를 직접 출력·최적화하는 **Policy Gradient**(또는 Actor-Critic) 계열을 써야 한다.

</div>

<aside class="supplement">

**보충 설명.** REINFORCE(Monte Carlo Policy Gradient)는 한 에피소드가 끝날 때까지 기다려 얻은 전체 누적 보상 $G_t$를 가중치로 삼아 $\theta \leftarrow \theta + \alpha G_t \nabla_\theta \ln \pi_\theta(a_t \mid s_t)$로 갱신한다.

보상이 컸던 행동의 로그 확률은 높이고, 보상이 작았거나 음수였던 행동의 확률은 낮추는 직관적 원리다.

</aside>

## 핵심 요약

- <mark>강화학습</mark>은 MDP $(\mathcal{S}, \mathcal{A}, \mathcal{P}, \mathcal{R}, \gamma)$ 위에서 지연된 보상을 포함한 장기 누적 할인 보상의 기댓값을 최대화하는 정책을 학습한다.
- <mark>환경</mark> 모델($\mathcal{P}, \mathcal{R}$)을 알 때는 벨만 최적 방정식 기반 Value Iteration으로 $V^*(s)$를 계산하고, 모를 때는 모델 프리 Off-Policy Q-Learning으로 $(s, a, r, s')$ 전이에서 $Q(s, a)$를 TD 갱신한다.
- $\varepsilon$-greedy 정책은 확률 $\varepsilon$의 탐험과 확률 $1-\varepsilon$의 활용 <mark>사이 균형</mark>을 맞춘다.
- <mark>대규모 상태</mark> 공간에는 신경망 근사 DQN을, 연속·대규모 행동 공간에는 정책을 직접 최적화하는 Policy Gradient(REINFORCE)를 사용한다.
