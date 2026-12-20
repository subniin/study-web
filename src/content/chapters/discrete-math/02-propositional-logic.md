---
title: 명제와 논리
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

<div class="callout callout--def" data-label="정의">

<mark>**명제(proposition)**</mark>는 참($T$) 또는 거짓($F$)을 명확히 판별할 수 있는 문장이다. 변수를 포함해 값에 따라 진릿값이 달라지는 식 $P(x)$는 <dfn>명제함수(술어, predicate)</dfn>다.

</div>

**왜 논리를 배우는가.** 일상 언어는 모호하다. "비가 오면 우산을 가져간다"에서 비가 안 오는 날 우산을 가져가도 거짓말이 아니다. 프로그램의 조건문, 데이터베이스 질의, 디지털 회로, 수학 증명은 모두 이런 모호함 없이 참과 거짓을 판정해야 한다.

명제 논리는 문장을 참 또는 거짓 하나의 값을 갖는 기호로 바꾸고, 그 값을 계산하는 규칙(진리표)을 정해 문장의 구조만으로 판단하게 해 준다. "$x > 3$" 같은 식은 $x$를 알기 전에는 참거짓이 정해지지 않으므로 명제가 아니라 명제함수이고, "이 문장은 거짓이다"처럼 스스로를 가리켜 판정할 수 없는 문장도 명제가 아니다.

주요 논리 연산자의 우선순위는 높은 순으로 $\neg > \land > \lor > \to > \leftrightarrow$이다.

연산자 여섯 개의 진리표를 한 표에 모아 두면 모든 계산의 기준이 된다.

| $p$ | $q$ | $\neg p$ | $p \land q$ | $p \lor q$ | $p \oplus q$ | $p \to q$ | $p \leftrightarrow q$ |
|-----|-----|----------|-------------|------------|--------------|-----------|-----------------------|
| T | T | F | T | T | F | T | T |
| T | F | F | F | T | T | F | F |
| F | T | T | F | T | T | T | F |
| F | F | T | F | F | F | T | T |

$\oplus$(배타적 논리합)은 "둘 중 정확히 하나만 참"이다. 일상의 "또는"이 어느 쪽 뜻인지는 문맥마다 다르지만, 논리의 $\lor$는 둘 다 참이어도 참인 포함적 논리합이다.

- <dfn>조건명제 $p \to q$</dfn>: $p$가 참이고 $q$가 거짓일 때만 거짓($F$)이다. 가정이 거짓($p=F$)이면 결론과 무관하게 항상 참($T$)이다(공허한 참).

$p \to q$를 약속으로 읽으면 마지막 두 행이 이해된다. "시험에 합격하면(p) 선물을 준다(q)"라는 약속은 합격했는데 선물이 없을 때만 깨진다. 불합격(p가 거짓)이면 선물을 주든 말든 약속을 어긴 것이 아니므로 참이다. 조건명제를 읽는 방법은 여러 가지인데 모두 같은 뜻이다.

| 표현 | 의미 |
|------|------|
| $p$이면 $q$이다 | 기본 형태 |
| $p$는 $q$이기 위한 충분조건 | $p$가 참이면 $q$ 보장 |
| $q$는 $p$이기 위한 필요조건 | $q$가 거짓이면 $p$도 거짓 |
| $p$ 오직 $q$일 때만 | $p \to q$ (주의: "$q$이면 $p$"가 아님) |
| $q$ 만일 $p$이면 | $p \to q$ |

대우만 원래 명제와 동치이고 역과 이는 동치가 아니라는 점은 예시로 확인한다. "$x > 2$이면 $x^2 > 4$"는 참이다. 그 역 "$x^2 > 4$이면 $x > 2$"는 $x = -3$이 반례이므로 거짓이다. 대우 "$x^2 \le 4$이면 $x \le 2$"는 참이다.

- <dfn>역, 이, 대우</dfn>: 원래 명제 $p \to q$에 대해 역은 $q \to p$, 이는 $\neg p \to \neg q$, <mark>**대우(contrapositive)**</mark>는 $\neg q \to \neg p$다. 원래 명제는 항상 대우와 논리적으로 동치이며, 역과 이가 서로 동치다.
- <mark>**항진명제(tautology)**</mark>는 모든 경우 참, <dfn>모순명제(contradiction)</dfn>는 모든 경우 거짓, 둘 다 아니면 <dfn>사건명제(contingency)</dfn>다.

<p class="source">근거: dm-02, 2.1 명제, 2.2 논리 연산자, 2.3 조건명제, 2.4 연산자 우선순위와 합성명제 구간</p>

### 주요 논리적 동치법칙

두 합성명제 $P, Q$가 모든 진릿값 조합에서 같은 결과를 내면 <mark>**논리적 동치($P \equiv Q$)**</mark>라 한다.

동치를 확인하는 가장 확실한 방법은 진리표 비교다. $p \to q \equiv \neg p \lor q$는 다음과 같이 확인된다.

| $p$ | $q$ | $p \to q$ | $\neg p$ | $\neg p \lor q$ |
|-----|-----|-----------|----------|-----------------|
| T | T | T | F | T |
| T | F | F | F | F |
| F | T | T | T | T |
| F | F | T | T | T |

두 열이 모든 행에서 같으므로 동치이다. 변수가 $n$개이면 진리표의 행이 $2^n$개라 변수가 많으면 불편하므로, 아래의 기본 법칙들을 알고 식을 변형하는 방법을 함께 쓴다.

| 법칙 | $\land$ 형태 | $\lor$ 형태 |
|------|--------------|-------------|
| 항등 | $p \land T \equiv p$ | $p \lor F \equiv p$ |
| 지배 | $p \land F \equiv F$ | $p \lor T \equiv T$ |
| 멱등 | $p \land p \equiv p$ | $p \lor p \equiv p$ |
| 보수 | $p \land \neg p \equiv F$ | $p \lor \neg p \equiv T$ |
| 흡수 | $p \land (p \lor q) \equiv p$ | $p \lor (p \land q) \equiv p$ |
| 이중부정 | $\neg(\neg p) \equiv p$ | |

드모르간 법칙은 "부정이 괄호를 통과하면 $\land$와 $\lor$가 서로 바뀐다"로 외운다. 의미로도 이해할 수 있다. "(A이고 B)가 아니다"는 "A가 아니거나 B가 아니다"이다.

<figure class="viz" data-viz="table">
<p class="viz-title">그림. 핵심 연산의 진리표 (T 참, F 거짓)</p>
<div class="viz-stage">
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th>p</th><th>q</th><th>p → q</th><th>p ↔ q</th><th>p ⊕ q</th></tr></thead><tbody><tr><td>T</td><td>T</td><td>T</td><td>T</td><td>F</td></tr><tr><td>T</td><td>F</td><td>F</td><td>F</td><td>T</td></tr><tr><td>F</td><td>T</td><td>T</td><td>F</td><td>T</td></tr><tr><td>F</td><td>F</td><td>T</td><td>T</td><td>F</td></tr></tbody></table></div>
</div>
<figcaption>p → q는 p가 참이고 q가 거짓일 때만 거짓이다. p → q ≡ ¬p ∨ q ≡ ¬q → ¬p(대우)다.</figcaption>
</figure>

<div class="callout callout--key" data-label="공식">

$$
\begin{aligned}
p \to q &\equiv \neg p \lor q \\
\neg(p \land q) &\equiv \neg p \lor \neg q \qquad (\text{드모르간 법칙}) \\
\neg(p \lor q) &\equiv \neg p \land \neg q \\
p \leftrightarrow q &\equiv (p \to q) \land (q \to p) \\
p \lor (q \land r) &\equiv (p \lor q) \land (p \lor r) \qquad (\text{분배법칙})
\end{aligned}
$$

</div>

<p class="source">근거: dm-02, 2.5 논리적 동치와 동치법칙 구간</p>

### 한정자(Quantifiers)와 부정

명제함수 $P(x)$에 한정자를 붙이면 진릿값이 결정되는 명제가 된다.

- <mark>**전체한정자 $\forall x\, P(x)$**</mark>: 정의역의 모든 $x$에 대해 $P(x)$가 참. 반례가 하나라도 있으면 거짓이다.
- <dfn>존재한정자 $\exists x\, P(x)$</dfn>: $P(x)$가 참이 되는 $x$가 적어도 하나 존재.

정의역을 바꾸면 같은 식도 진릿값이 달라진다는 점을 늘 먼저 확인한다. $P(x)$: $x^2 = 2$일 때 정의역이 실수이면 $\exists x\, P(x)$는 참($x = \sqrt{2}$)이지만 정의역이 정수이면 거짓이다. 한정자의 부정을 일상어로 읽으면 쉽다.

"모든 학생이 합격했다"의 부정은 "합격하지 못한 학생이 적어도 한 명 있다"이고, "불합격한 학생이 있다"의 부정은 "모든 학생이 합격했다"이다. 유한한 정의역 $\{a_1, \dots, a_n\}$에서 $\forall$는 $\land$의 반복, $\exists$는 $\lor$의 반복이므로 한정자의 부정이 드모르간 법칙과 같은 모양인 것은 우연이 아니다.

한정자가 둘 이상일 때의 읽는 방법은 아래 표와 같다. 정의역은 실수 전체이다.

| 식 | 의미 | 진릿값 |
|----|------|--------|
| $\forall x\, \exists y\, (x + y = 0)$ | 모든 $x$에 대해 합이 0인 $y$가 있다 | 참 ($y = -x$) |
| $\exists y\, \forall x\, (x + y = 0)$ | 모든 $x$에 공통인 하나의 $y$가 있다 | 거짓 |
| $\forall x\, \exists y\, (y > x)$ | 어떤 수보다도 큰 수가 있다 | 참 |
| $\exists y\, \forall x\, (y > x)$ | 모든 수보다 큰 수가 있다 | 거짓 |

<div class="callout callout--key" data-label="공식">

한정자의 부정 규칙은 드모르간 법칙의 확장이다.

$$
\neg(\forall x\, P(x)) \equiv \exists x\, (\neg P(x)), \qquad \neg(\exists x\, P(x)) \equiv \forall x\, (\neg P(x))
$$

</div>

### 추론과 유효성

전제 $p_1, p_2, \dots, p_n$으로부터 결론 $q$를 이끌어내는 추론이 <dfn>유효추론(valid argument)</dfn>이려면 $(p_1 \land p_2 \land \dots \land p_n) \to q$가 항진명제여야 한다.

추론 규칙은 전부 "$(\text{전제들}) \to \text{결론}$이 항진명제"라는 사실의 모음이다. 예를 들어 긍정논법은 $(p \land (p \to q)) \to q$가 항진명제라는 뜻이다. 반대 방향의 흔한 오류는 전제가 모두 참이어도 결론이 거짓이 되는 경우가 하나라도 있는지 찾아서 판별한다. 그런 경우를 반례 행이라고 부르고, 반례 행이 없을 때만 유효하다.

| 오류 | 형태 | 반례 행 |
|------|------|---------|
| 후건 긍정 | $p \to q$, $q$ 이므로 $p$ | $p=F$, $q=T$ |
| 전건 부정 | $p \to q$, $\neg p$ 이므로 $\neg q$ | $p=F$, $q=T$ |
| 선언 긍정 | $p \lor q$, $p$ 이므로 $\neg q$ | $p=T$, $q=T$ |

일상 논증으로 옮기면 "비가 오면 땅이 젖는다. 땅이 젖었다. 따라서 비가 왔다"가 후건 긍정의 오류다. 스프링클러 때문에 땅이 젖었을 수 있기 때문이다.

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

<div class="callout callout--ex" data-label="풀이">

명제 $\neg(p \to (q \land r))$을 $\land, \lor, \neg$만 사용한 간결한 식으로 바꾸자.

$$
\begin{aligned}
\neg(p \to (q \land r)) &\equiv \neg(\neg p \lor (q \land r)) && (\text{조건명제 변환}) \\
&\equiv \neg(\neg p) \land \neg(q \land r) && (\text{드모르간 법칙}) \\
&\equiv p \land (\neg q \lor \neg r) && (\text{이중부정, 드모르간})
\end{aligned}
$$

해석하면 "조건 $p \to (q \land r)$이 거짓이다"는 것은 "가정 $p$는 참이면서 동시에 $q$나 $r$ 중 적어도 하나가 거짓이다"와 같다.

</div>

### 예제 2: 추론의 유효성 증명

<div class="callout callout--ex" data-label="풀이">

다음 전제들로부터 결론 $\neg r$이 유효하게 도출됨을 보이자.

- 전제 1: $p \to q$
- 전제 2: $r \to \neg q$
- 전제 3: $p$

추론 단계:

1. 전제 1($p \to q$)과 전제 3($p$)에 <mark>긍정논법</mark>(Modus Ponens)을 적용하면 $q$를 얻는다.
2. $q \equiv \neg(\neg q)$와 전제 2($r \to \neg q$)에 <mark>부정논법</mark>(Modus Tollens)을 적용하면 $\neg r$을 얻는다.

따라서 이 논증은 유효추론이다.

</div>

### 예제 3: 가언 삼단논법이 항진명제임을 확인

<div class="callout callout--ex" data-label="풀이">

$((p \to q) \land (q \to r)) \to (p \to r)$이 <mark>항진명제</mark>임을 진리표 없이 보이자. 거짓이 되는 경우가 없음을 보이면 충분하다.

1. 전체가 거짓이려면 앞 부분이 참이고 $p \to r$이 거짓이어야 한다. $p \to r$이 거짓이면 $p = T$, $r = F$이다.
2. $p = T$이고 $p \to q$가 참이므로 $q = T$여야 한다.
3. 그러면 $q \to r$은 $T \to F$이므로 거짓이다. 앞 부분이 거짓이 되어 1의 요구와 모순이다.
4. 거짓이 되는 경우가 없으므로 항진명제이다.

</div>

### 예제 4: 한정자 부정

<div class="callout callout--ex" data-label="풀이">

"모든 실수 $x$에 대해 $x > 0$이면 $x^2 > x$이다"를 기호로 쓰고 부정하자.

1. 기호: $\forall x\, ((x > 0) \to (x^2 > x))$.
2. 부정: $\exists x\, \neg((x > 0) \to (x^2 > x))$. 조건명제의 부정은 $p \land \neg q$이므로 $\exists x\, ((x > 0) \land (x^2 \le x))$.
3. 이런 $x$를 찾으면 원래 명제가 거짓이다. $x = 1$이면 $x > 0$이고 $x^2 = 1 \le 1$이므로 반례가 된다. 또 $x = 0.5$에서도 $x^2 = 0.25 \le 0.5$이다.
4. 따라서 원래 명제는 거짓이다. 정의역이 $x > 1$로 제한되었다면 참이 된다는 점도 확인하자.

</div>

### 예제 5: 진리표로 합성명제 분류

<div class="callout callout--ex" data-label="풀이">

$(p \lor q) \land (\neg p \lor \neg q)$의 진릿값을 구하자.

1. $(T,T)$: $T \land F = F$. $(T,F)$: $T \land T = T$. $(F,T)$: $T \land T = T$. $(F,F)$: $F \land T = F$.
2. 값이 $F, T, T, F$로 섞여 있으므로 <mark>사건명제</mark>이다. 이 식은 $p \oplus q$와 같은 진리표이다. 즉 "둘 중 정확히 하나만 참"을 $\land$, $\lor$, $\neg$만으로 표현한 식이다.

</div>

<p class="source">근거: dm-02, 2.5 동치법칙 및 2.6 논리적 추론법칙의 전개 절차를 바탕으로 새 명제로 구성</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- <mark>**조건명제의 부정 오해**</mark>: $\neg(p \to q)$를 $p \to \neg q$로 잘못 적는 실수가 매우 흔하다. 올바른 부정은 $p \land \neg q$다.
- <mark>**결론 긍정의 오류(후건 긍정의 오류)**</mark>: $p \to q$와 $q$가 참이라고 해서 $p$가 참인 것은 아니다. 이는 대표적인 허위추론이다.
- <mark>**전건 부정의 오류**</mark>: $p \to q$와 $\neg p$가 참이어도 $\neg q$가 도출되지 않는다. $p=F, q=T$일 때 전제는 모두 참이지만 결론 $\neg q$는 거짓이다.
- **한정자 부정 시 내부 조건명제 누락**: $\forall x\,(P(x) \to Q(x))$를 부정하면 $\exists x\,(P(x) \land \neg Q(x))$가 된다. 조건 기호 $\to$가 그대로 남지 않는다.
- **연산자 우선순위 착각**: $p \lor q \land r$은 $(p \lor q) \land r$이 아니라 $p \lor (q \land r)$이다. 괄호가 없으면 $\land$가 먼저 묶인다. 시험에서는 괄호를 직접 쳐서 의도를 분명히 한다.
- **다중 한정자의 순서 교환**: $\forall x\, \exists y$와 $\exists y\, \forall x$는 일반적으로 같지 않다. 앞 한정자가 정한 변수에 뒤 변수가 의존할 수 있는지가 달라진다.
- <mark>**공허한 참을 거짓으로 판단**</mark>: 가정이 거짓인 조건명제와 정의역이 공집합인 $\forall$ 명제는 참이다. 예를 들어 "모든 1000살 먹은 학생은 수학을 잘한다"는 참이다.

</div>

<aside class="supplement">

**보충 설명.** 연습 포인트: $\neg(p \to q) \equiv p \land \neg q$와 한정자 부정 규칙을 결합해 "모든 $x$가 조건 $A$를 만족하면 $B$다"의 부정이 "조건 $A$를 만족하면서 $B$가 아닌 $x$가 존재한다"임을 바로 적을 수 있도록 익혀 둔다.

</aside>

## 핵심 요약

- 조건명제 $p \to q$는 $\neg p \lor q$와 대우 $\neg q \to \neg p$에 논리적 동치이며, 그 부정은 $p \land \neg q$다.
- 한정자 부정 시 $\forall$과 $\exists$가 서로 바뀌고 안쪽 술어에 부정이 붙는다.
- 유효추론은 모든 전제가 참일 때 결론이 반드시 참이 되는 논증이며, 긍정논법, 부정논법, 삼단논법으로 검증한다.
