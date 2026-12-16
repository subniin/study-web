---
title: 2 명제와 논리
subject: discrete-math
order: 2
summary: 명제와 논리 연산자, 조건명제와 역/이/대우, 진리표와 동치법칙, 술어 논리의 한정자 부정, 그리고 유효 추론 규칙을 정리한다.
coverage: mixed
sources:
  - { id: dm-02, pages: "1-83" }
---

## 이 단원에서 배울 것

- 논리 연산자($\neg, \land, \lor, \oplus, \to, \leftrightarrow$)의 진리표를 작성하고 연산자 우선순위를 적용할 수 있다.
- 논리적 동치법칙(드모르간 법칙, 조건명제 변환 등)으로 합성명제를 간소화하고 항진/모순 명제를 판별할 수 있다.
- 전체한정자($\forall$)와 존재한정자($\exists$)가 포함된 명제를 부정하고, 논리적 추론 규칙으로 논증의 유효성을 검증할 수 있다.

## 핵심 개념: 명제 논리, 동치법칙, 한정자와 추론

### 명제와 논리 연산자

**명제(proposition)**는 참($T$) 또는 거짓($F$)을 명확히 판별할 수 있는 문장이다. 변수를 포함해 값에 따라 진릿값이 달라지는 식 $P(x)$는 **명제함수(술어, predicate)**다.

주요 논리 연산자의 우선순위는 높은 순으로 $\neg > \land > \lor > \to > \leftrightarrow$이다.

- **조건명제 $p \to q$**: $p$가 참이고 $q$가 거짓일 때만 거짓($F$)이다. 가정이 거짓($p=F$)이면 결론과 무관하게 항상 참($T$)이다(공허한 참).
- **역, 이, 대우**: 원래 명제 $p \to q$에 대해 역은 $q \to p$, 이는 $\neg p \to \neg q$, **대우(contrapositive)**는 $\neg q \to \neg p$다. 원래 명제는 항상 대우와 논리적으로 동치이며, 역과 이가 서로 동치다.
- **항진명제(tautology)**는 모든 경우 참, **모순명제(contradiction)**는 모든 경우 거짓, 둘 다 아니면 **사건명제(contingency)**다.

<p class="source">근거: dm-02, 2.1 명제, 2.2 논리 연산자, 2.3 조건명제, 2.4 연산자 우선순위와 합성명제 구간</p>

### 주요 논리적 동치법칙

두 합성명제 $P, Q$가 모든 진릿값 조합에서 같은 결과를 내면 **논리적 동치($P \equiv Q$)**라 한다.

![명제 논리 연산자(∧, ∨, →, ↔) 진리표, 조건명제 동치(~p∨q) 및 한정자(∀, ∃) 부정 규칙](../../../assets/chapters/discrete-math/02-propositional-logic.svg)

$$
\begin{aligned}
p \to q &\equiv \neg p \lor q \\
\neg(p \land q) &\equiv \neg p \lor \neg q \qquad (\text{드모르간 법칙}) \\
\neg(p \lor q) &\equiv \neg p \land \neg q \\
p \leftrightarrow q &\equiv (p \to q) \land (q \to p) \\
p \lor (q \land r) &\equiv (p \lor q) \land (p \lor r) \qquad (\text{분배법칙})
\end{aligned}
$$

<p class="source">근거: dm-02, 2.5 논리적 동치와 동치법칙 구간</p>

### 한정자(Quantifiers)와 부정

명제함수 $P(x)$에 한정자를 붙이면 진릿값이 결정되는 명제가 된다.

- **전체한정자 $\forall x\, P(x)$**: 정의역의 모든 $x$에 대해 $P(x)$가 참. 반례가 하나라도 있으면 거짓이다.
- **존재한정자 $\exists x\, P(x)$**: $P(x)$가 참이 되는 $x$가 적어도 하나 존재.

한정자의 부정 규칙은 드모르간 법칙의 확장이다.

$$
\neg(\forall x\, P(x)) \equiv \exists x\, (\neg P(x)), \qquad \neg(\exists x\, P(x)) \equiv \forall x\, (\neg P(x))
$$

### 추론과 유효성

전제 $p_1, p_2, \dots, p_n$으로부터 결론 $q$를 이끌어내는 추론이 **유효추론(valid argument)**이려면 $(p_1 \land p_2 \land \dots \land p_n) \to q$가 항진명제여야 한다.

| 규칙 이름 | 전제 | 결론 |
|---|---|---|
| 긍정논법 (Modus Ponens) | $p$, $p \to q$ | $q$ |
| 부정논법 (Modus Tollens) | $\neg q$, $p \to q$ | $\neg p$ |
| 가언 삼단논법 | $p \to q$, $q \to r$ | $p \to r$ |
| 선언 삼단논법 | $p \lor q$, $\neg p$ | $q$ |
| 대우/분해/결합 | $p \land q$ | $p$ (단순화) |

<p class="source">근거: dm-02, 2.6 명제함수와 한정자 및 추론법칙 구간</p>

<aside class="supplement">

**보충 설명.** 다중 한정자에서는 순서가 의미를 바꾼다. $\forall x\, \exists y\, (x + y = 0)$은 정수에서 참이지만($y = -x$ 선택), $\exists y\, \forall x\, (x + y = 0)$은 모든 $x$에 공통으로 작동하는 하나의 $y$가 없으므로 거짓이다.

</aside>

## 풀이 예제

### 예제 1: 동치법칙으로 조건명제의 부정 간소화

명제 $\neg(p \to (q \land r))$을 $\land, \lor, \neg$만 사용한 간결한 식으로 바꾸자.

$$
\begin{aligned}
\neg(p \to (q \land r)) &\equiv \neg(\neg p \lor (q \land r)) && (\text{조건명제 변환}) \\
&\equiv \neg(\neg p) \land \neg(q \land r) && (\text{드모르간 법칙}) \\
&\equiv p \land (\neg q \lor \neg r) && (\text{이중부정, 드모르간})
\end{aligned}
$$

해석하면 "조건 $p \to (q \land r)$이 거짓이다"는 것은 "가정 $p$는 참이면서 동시에 $q$나 $r$ 중 적어도 하나가 거짓이다"와 같다.

### 예제 2: 추론의 유효성 증명

다음 전제들로부터 결론 $\neg r$이 유효하게 도출됨을 보이자.

- 전제 1: $p \to q$
- 전제 2: $r \to \neg q$
- 전제 3: $p$

추론 단계:
1. 전제 1($p \to q$)과 전제 3($p$)에 긍정논법(Modus Ponens)을 적용하면 $q$를 얻는다.
2. $q \equiv \neg(\neg q)$와 전제 2($r \to \neg q$)에 부정논법(Modus Tollens)을 적용하면 $\neg r$을 얻는다.

따라서 이 논증은 유효추론이다.

<p class="source">근거: dm-02, 2.5 동치법칙 및 2.6 논리적 추론법칙의 전개 절차를 바탕으로 새 명제로 구성</p>

## 자주 틀리는 부분

- **조건명제의 부정 오해**: $\neg(p \to q)$를 $p \to \neg q$로 잘못 적는 실수가 매우 흔하다. 올바른 부정은 $p \land \neg q$다.
- **결론 긍정의 오류(후건 긍정의 오류)**: $p \to q$와 $q$가 참이라고 해서 $p$가 참인 것은 아니다. 이는 대표적인 허위추론이다.
- **전건 부정의 오류**: $p \to q$와 $\neg p$가 참이어도 $\neg q$가 도출되지 않는다. $p=F, q=T$일 때 전제는 모두 참이지만 결론 $\neg q$는 거짓이다.
- **한정자 부정 시 내부 조건명제 누락**: $\forall x\,(P(x) \to Q(x))$를 부정하면 $\exists x\,(P(x) \land \neg Q(x))$가 된다. 조건 기호 $\to$가 그대로 남지 않는다.

<aside class="supplement">

**보충 설명.** 연습 포인트: $\neg(p \to q) \equiv p \land \neg q$와 한정자 부정 규칙을 결합해 "모든 $x$가 조건 $A$를 만족하면 $B$다"의 부정이 "조건 $A$를 만족하면서 $B$가 아닌 $x$가 존재한다"임을 바로 적을 수 있도록 익혀 둔다.

</aside>

## 핵심 요약

- 조건명제 $p \to q$는 $\neg p \lor q$와 대우 $\neg q \to \neg p$에 논리적 동치이며, 그 부정은 $p \land \neg q$다.
- 한정자 부정 시 $\forall$과 $\exists$가 서로 바뀌고 안쪽 술어에 부정이 붙는다.
- 유효추론은 모든 전제가 참일 때 결론이 반드시 참이 되는 논증이며, 긍정논법, 부정논법, 삼단논법으로 검증한다.

