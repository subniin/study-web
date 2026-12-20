---
title: 초고속 매칭과 BWT
subject: algorithms
order: 10
summary: 참조 게놈에 짧은 읽기를 매핑하는 문제에서 비둘기집 원리와 인덱스로 시간을 줄이는 과정과 BWT의 기본 개념을 정리한다.
coverage: source
sources:
  - { id: algo-11, pages: "1-34" }
  - { id: algo-15 }
---

## 이 단원에서 배울 것

- 참조 서열에 읽기(read)를 허용 불일치 D개로 매핑하는 문제를 설명하고 단순 방법의 시간을 계산할 수 있다.
- 읽기를 D+1조각으로 나누면 적어도 한 조각이 완전 일치한다는 근거를 설명할 수 있다.
- 인덱스를 이용한 알고리즘의 시간을 구하고 BWT의 변환을 수행할 수 있다.

## 핵심 개념

### 문제 배경과 단순 방법의 벽: 왜 참조 게놈 매핑이 어려운가

현대 DNA 시퀀싱(NGS) 장비는 사람 유전체 전체(약 30억 염기쌍, $N \approx 3 \times 10^9$)를 처음부터 끝까지 한 번에 통째로 읽지 못한다. 대신 DNA를 무작위로 잘게 부순 뒤 길이 $L \approx 100 \sim 150$ 정도의 짧은 조각(<dfn>read</dfn>) 수억 개($M$)를 병렬로 읽어 낸다.

문제는 각 read가 원래 유전체의 어느 위치에서 잘려 나왔는지 모른다는 점이다.

다행히 인간끼리의 DNA 서열은 약 <dfn>99.9%가 동일</dfn>하다.

따라서 개인의 유전체를 처음부터 조립하는 대신, 이미 완성된 표준 <dfn>참조 게놈(Reference Genome, 길이 $N$)</dfn>의 어느 위치에 각 read가 들어맞는지 찾아 맞추는(<mark>**매핑, Mapping / Read Alignment**</mark>) 방식으로 변이(돌연변이, SNP)를 탐지한다.

이때 개인별 변이나 시퀀싱 장비의 오류를 고려해, read 하나당 최대 <dfn>$D$개의 불일치(mismatch)</dfn>까지는 허용하여 매칭한다.

각 기호를 정리하자.

- $N$: 참조 게놈 길이 (예: $3 \times 10^9$)
- $M$: 전체 read 개수 (예: $10^8 \sim 10^9$)
- $L$: read 하나의 길이 (예: $100$)
- $D$: 허용 최대 불일치 문자 개수 (예: $2 \sim 3$)
- $t$: 문자 1쌍을 비교하는 데 걸리는 시간

<div class="callout callout--key" data-label="공식">

가장 단순한 <dfn>직선적(Naive) 방법</dfn>은 read 1개를 참조 게놈의 모든 가능한 위치 $N$곳에 대어 보며 매번 $L$글자를 비교해 불일치 개수가 $D$ 이하인지 센다. 이를 $M$개의 read 모두에 반복하면 총 소요 시간은 다음과 같다.

$$T_{\text{naive}} = N \cdot M \cdot L \cdot t$$

</div>

여기서 주의할 점은 <dfn>허용 불일치 $D$는 곱해지지 않는다</dfn>는 사실이다(위치마다 어차피 $L$글자를 보며 틀린 개수만 세어 $D$와 비교할 뿐이다). 실제 인간 게놈 숫자를 대입하면 $3 \times 10^9 \times 10^9 \times 100 = 3 \times 10^{20}$번의 연산이 필요해, 현대 컴퓨터 한 대로 수천~수십만 년이 걸려 완전히 불가능하다.

<p class="source">근거: algo-11, 매핑 문제와 단순 알고리즘 구간. algo-15, 녹음 정리의 시간 계산 구간</p>

### 비둘기집 원리와 $k$-mer 인덱스: 후보 위치만 콕 집어 검사하기

단순 방법이 느린 이유는 **거의 모든 위치(99.9999% 이상)가 애초에 전혀 닮지 않은 엉뚱한 자리인데도 매번 끝까지 비교하기 때문**이다. 이를 돌파하기 위한 세 가지 핵심 관찰이 있다.

1. 참조 게놈의 대부분의 위치는 해당 read와 일치하지 않는다.
2. 허용 불일치 $D$는 read 길이 $L$에 비해 아주 작다($D \ll L$).
3. 따라서 전체 read에는 최대 $D$개의 오타가 섞여 있더라도, **read의 일부분에는 오타가 단 하나도 없는 완전 일치 조각(seed)이 반드시 존재**한다.

이 3번 관찰을 수학적으로 보장하는 것이 <mark>**비둘기집 원리(Pigeonhole Principle)**</mark>다.

- 길이 $L$인 read를 겹치지 않게 정확히 <mark>**$D + 1$개의 조각**</mark>(각 조각 길이 $k = \lfloor L / (D + 1) \rfloor$)으로 나눈다.
- 불일치(비둘기)가 최대 $D$개이고 조각(비둘기집)이 $D + 1$개이므로, 불일치 $D$개를 아무리 고르게 흩뿌려 놓더라도 <dfn>최소 1개 이상의 조각은 불일치가 0개인 완전 일치 조각</dfn>이 될 수밖에 없다.

완전 일치(Exact Match)는 불일치를 허용하는 근사 매칭보다 훨씬 빠르게 찾을 수 있다. 미리 참조 게놈의 모든 길이 $k$짜리 부분 문자열(<dfn>$k$-mer</dfn>)이 어느 좌표에 등장하는지 사전(해시 테이블/정렬 배열)으로 정리한 <mark>**인덱스(Index)**</mark>를 <dfn>딱 한 번</dfn> 만들어 둔다.

<dfn>인덱스 기반 초고속 매핑 절차 (Seed-and-Extend)</dfn>

1. read 하나를 $D + 1$개의 조각(길이 $k$)으로 쪼갠다.
2. 어느 조각이 완전 일치 조각인지 미리 알 수 없으므로 <dfn>$D + 1$개 조각을 모두</dfn> 인덱스에서 조회한다.
3. 인덱스에서 반환된 <dfn>후보 위치들</dfn>에서만 원래 read 전체(길이 $L$)를 참조 게놈과 직접 대조해 총 불일치 수가 $D$ 이하인지 확인한다.

<dfn>인덱스 방법의 평균 시간 계산</dfn>
DNA 알파벳은 `A, C, G, T` <dfn>4글자</dfn>이므로 가능한 서로 다른 $k$-mer의 총 가짓수는 <dfn>$4^k$</dfn>개다.

<div class="callout callout--key" data-label="공식">

참조 게놈(길이 $N$)에 각 $k$-mer가 균등하게 분포한다고 가정하면, 인덱스 항목 하나에 평균적으로 들어 있는 후보 위치의 개수는 <dfn>$\frac{N}{4^k}$</dfn>개다. 따라서 전체 $M$개의 read를 매핑하는 평균 시간은 다음과 같다.

$$T_{\text{index}} \approx (D + 1) \times \left(\frac{N}{4^k}\right) \times L \times t \times M$$

</div>

단순 방법과 비교해 보면 분모에 <dfn>$4^k$</dfn>가 들어왔다는 것이 핵심이다. $k = 10$이면 $4^{10} \approx 10^6$, $k = 15$이면 $4^{15} \approx 10^9$배만큼 불필요한 비교가 증발한다. 비록 조각이 $D+1$개라 분자에 $(D+1)$이 곱해지지만, $4^k$의 지수적 절감이 $(D+1)$ 곱보다 훨씬 크다.

| 비교 항목 | 단순 방법 (Naive) | $k$-mer 인덱스 방법 (Seed-and-Extend) |
|---|---|---|
| 검사 대상 위치 수 (read당) | 참조 게놈 전체 $N$곳 | $(D + 1) \times \frac{N}{4^k}$ 곳 (후보 위치만) |
| 전체 매핑 시간 | $N \cdot M \cdot L \cdot t$ | $(D + 1) \cdot \frac{N}{4^k} \cdot L \cdot t \cdot M$ |
| 속도 향상 배율 | 기준 ($1\times$) | 약 $\frac{4^k}{D + 1}$ 배 가속 |
| 주요 한계 | 연산량 폭발로 현실적 불가 | 인덱스 테이블 자체의 메모리 크기가 수십 GB로 커질 수 있음 |

<p class="source">근거: algo-11, 비둘기집 원리와 인덱스 구간. algo-15, 인덱스 시간 계산과 시험 범위 구간</p>

### BWT(Burrows-Wheeler Transform): 압축과 초고속 인덱스의 결합

$k$-mer 인덱스나 접미사 트리(Suffix Tree)는 검색은 빠르지만, 인간 게놈($N = 3 \times 10^9$)을 통째로 인덱싱하면 포인터와 테이블 크기가 수십 GB에 달해 일반 PC 메모리(RAM)에 올리기 어렵다.

이 메모리 문제를 혁신적으로 해결해 현대 유전체 매퍼(Bowtie, BWA 등)의 표준이 된 변환이 <dfn>BWT(Burrows-Wheeler Transform)</dfn>다.

<dfn>BWT 변환 절차</dfn>

1. 문자열 $T$ 끝에 사전순으로 어떤 문자보다도 앞서는 특수 종료 기호 <dfn>`#`</dfn>(또는 `$`)을 붙인다.
2. 문자열의 모든 순환 회전(cyclic rotation, 길이 $n$이면 $n$개)을 생성해 $n \times n$ 행렬로 만든다.
3. 행렬의 모든 행을 <dfn>사전순으로 정렬</dfn>한다.
4. 정렬된 행렬의 <dfn>맨 마지막 열(Last Column, `L`)</dfn>을 위에서 아래로 읽은 문자열이 바로 `BWT(T)`다.

<dfn>왜 BWT가 마법처럼 동작할까?</dfn>

- <dfn>뛰어난 압축률</dfn>: 정렬된 행렬에서 비슷한 접두부(예: 영어의 `"he"`, `"ing"`, DNA의 반복 모티프)로 시작하는 행들이 이웃하게 모인다. 각 행의 마지막 열은 원래 문자열에서 그 접두부의 <dfn>바로 앞 글자</dfn>이므로, 같은 문맥 앞에 자주 오는 글자(예: `"he"` 앞의 `'t'`)들이 마지막 열에 연속으로 뭉치게 되어 Run-Length Encoding(RLE) 같은 압축에 매우 유리해진다.
- <dfn>완벽한 가역성(원본 복원 가능)</dfn>: 마지막 열 `L`만 있으면 첫 번째 열 `F`(단지 `L`을 사전순 정렬한 것!)를 즉시 복원할 수 있다. 이때 **`L`에서 $k$번째로 등장하는 문자 `c`는 `F`에서 $k$번째로 등장하는 문자 `c`와 원본 문자열에서 정확히 같은 위치의 글자**라는 <dfn>LF-Mapping(Last-to-First) 성질</dfn>이 성립한다. 이를 따라 `#`부터 거꾸로 점프하면 원본 문자열을 손실 없이 복원할 수 있으며, FM-Index와 결합하면 불과 몇 GB 메모리 안에서 패턴 길이 $O(m)$만에 초고속 매칭이 가능하다.

수업에서는 앞선 <dfn>인덱스 방식까지를 시험 범위</dfn>(교안 17쪽 부근)로 두고, BWT는 기말 대체 프로젝트 설명에서 다루는 흐름으로 진행되었다.

<figure class="viz" data-viz="steps">
<p class="viz-title">그림. banana#의 BWT 만들기</p>
<div class="viz-stage">
<ol class="viz-steps">
<li>
<h4>모든 회전</h4>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th>회전</th></tr></thead><tbody><tr><td>banana#</td></tr><tr><td>anana#b</td></tr><tr><td>nana#ba</td></tr><tr><td>ana#ban</td></tr><tr><td>na#bana</td></tr><tr><td>a#banan</td></tr><tr><td>#banana</td></tr></tbody></table></div>
<p>문자열 끝에 #을 붙이고 한 글자씩 돌린 문자열을 모두 만든다.</p>
</li>
<li>
<h4>사전순 정렬</h4>
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th>F</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>L</th></tr></thead><tbody><tr><td>#</td><td>b</td><td>a</td><td>n</td><td>a</td><td>n</td><td class="ok">a</td></tr><tr><td>a</td><td>#</td><td>b</td><td>a</td><td>n</td><td>a</td><td class="ok">n</td></tr><tr><td>a</td><td>n</td><td>a</td><td>#</td><td>b</td><td>a</td><td class="ok">n</td></tr><tr><td>a</td><td>n</td><td>a</td><td>n</td><td>a</td><td>#</td><td class="ok">b</td></tr><tr><td>b</td><td>a</td><td>n</td><td>a</td><td>n</td><td>a</td><td class="ok">#</td></tr><tr><td>n</td><td>a</td><td>#</td><td>b</td><td>a</td><td>n</td><td class="ok">a</td></tr><tr><td>n</td><td>a</td><td>n</td><td>a</td><td>#</td><td>b</td><td class="ok">a</td></tr></tbody></table></div>
<p>정렬한 행의 맨 앞 열이 F, 맨 뒤 열이 L이다.</p>
</li>
<li>
<h4>마지막 열</h4>
<ol class="viz-flow"><li><b>L</b><span>annb#aa</span></li></ol>
<p>L 열을 읽으면 BWT 결과 annb#aa가 되고, 같은 글자가 뭉쳐 압축이 잘된다.</p>
</li>
</ol>
</div>
<figcaption>LF-mapping으로 L의 글자와 F의 같은 글자를 이어 BWT에서 원문을 복원하고 패턴을 찾는다.</figcaption>
</figure>

<aside class="supplement">

**보충 설명.** 기말고사가 없고 프로젝트로 대체되며 중간고사는 실습을 직접 풀 수 있는 수준이라는 안내가 녹음 정리(algo-15)에 있다. 이 안내는 2026년 가을 학기 수업 기준이다. BWT 역변환은 정렬된 첫 열과 마지막 열의 대응(LF 대응)을 따라 한 글자씩 복원한다.

</aside>

## 풀이 예제

### 예제 1: 단순 방법과 인덱스 방법의 연산량 수치 비교

<div class="callout callout--ex" data-label="풀이">

$N = 4^{10} = 1{,}048{,}576$, $M = 1{,}000{,}000$ ($10^6$), $L = 30$, 허용 불일치 $D = 2$이다. 비교 1회를 1단위($t = 1$)로 세자.

1. 단순 방법 연산 수:
   $$N \cdot M \cdot L = 1{,}048{,}576 \times 10^6 \times 30 \approx 3.15 \times 10^{13} \text{ 회}$$
2. <mark>인덱스 분할 설계</mark>:
   - 조각 수: $D + 1 = 2 + 1 = 3$개.
   - 각 조각 길이: $k = L / (D + 1) = 30 / 3 = 10$.
   - $k$-mer 한 항목당 평균 후보 위치 수: $\frac{N}{4^k} = \frac{4^{10}}{4^{10}} = 1$곳.
3. 인덱스 방법 연산 수:
   $$(D + 1) \times \frac{N}{4^k} \times L \times M = 3 \times 1 \times 30 \times 10^6 = 9 \times 10^7 \text{ 회}$$
4. 성능 향상 배율:
   $$\frac{3.15 \times 10^{13}}{9 \times 10^7} = \frac{4^{10}}{3} = \frac{1{,}048{,}576}{3} \approx 3.5 \times 10^5 \text{ 배}$$
   동일한 정확도를 유지하면서도 약 35만 배 빨라진다.

</div>

### 예제 2: 비둘기집 원리의 경계 확인 ($D$개 vs $D+1$개)

<div class="callout callout--ex" data-label="풀이">

길이 $L = 12$인 read를 허용 불일치 $D = 2$에 맞춰 $D + 1 = 3$조각(각 4글자: `[0..3]`, `[4..7]`, `[8..11]`)으로 나누자.

1. 불일치가 2개(위치 `1`과 `6`)인 경우:
   - 조각 1 `[0..3]`: 위치 1에 불일치 1개 (불일치).
   - 조각 2 `[4..7]`: 위치 6에 불일치 1개 (불일치).
   - 조각 3 `[8..11]`: 불일치 0개 (<mark>완전 일치!</mark>). 인덱스에서 조각 3을 찾으면 반드시 진짜 위치가 후보로 올라온다.
2. 만약 조각을 $D = 2$개(`[0..5]`, `[6..11]`)로만 나누었다면?:
   - 불일치 2개가 위치 `1`과 `6`에 하나씩 들어가 두 조각 모두 불일치가 발생하므로, 인덱스에서 진짜 위치를 영영 놓치게 된다(<mark>거짓 음성, False Negative</mark>).
3. 불일치가 3개($> D$)인 경우:
   - 세 조각에 하나씩 들어가 모든 조각이 깨질 수 있으므로, $D + 1$분할은 정확히 "불일치가 $D$개 이하일 때" 최소 1조각 완전 일치를 보장하는 필요충분 조건이다.

</div>

### 예제 3: BWT 변환 단계별 추적

<div class="callout callout--ex" data-label="풀이">

문자열 `T = "banana#"` (`#`가 사전순 최우선: `# < a < b < n`).

1. 7가지 순환 회전 생성:
   `banana#`, `anana#b`, `nana#ba`, `ana#ban`, `na#bana`, `a#banan`, `#banana`
2. 사전순 정렬 (첫 열 `F`와 마지막 열 `L` 확인):
   | 정렬 순번 | 첫 글자 (`F`) | 중간 문자열 | 마지막 글자 (`L` = BWT) |
   |---|---|---|---|
   | 0 | `#` | `banan` | `a` |
   | 1 | `a` | `#bana` | `n` |
   | 2 | `a` | `na#ba` | `n` |
   | 3 | `a` | `nana#` | `b` |
   | 4 | `b` | `anana` | `#` |
   | 5 | `n` | `a#ban` | `a` |
   | 6 | `n` | `ana#b` | `a` |
3. 결과: 마지막 열 `L`을 위에서 아래로 읽으면 `annb#aa`다. 원래 `"banana#"`에서는 흩어져 있던 `n` 두 개(`nn`)와 `a` 두 개(`aa`)가 이웃하게 뭉쳐 압축 효율이 높아졌음을 확인할 수 있다.

</div>

<p class="source">근거: algo-11, algo-15, 매핑과 BWT 구간. 수치와 문자열은 새로 설정</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **조각 개수를 $D$개로 착각**: 불일치가 최대 $D$개일 때 그 불일치를 모두 피한 조각이 최소 1개 있으려면 조각 수는 반드시 <mark>**$D + 1$개**</mark>여야 한다. $D$개로 나누면 모든 조각에 불일치가 1개씩 들어가 매칭에 실패한다.
- **단순 방법 시간식에 $D$를 곱함**: 단순 방법은 위치마다 $L$글자를 비교하면서 틀린 글자 수를 세어 $D$와 비교할 뿐이므로 시간은 $N \cdot M \cdot L \cdot t$다. 반면 인덱스 방법에서는 $D+1$개 조각을 모두 조회해야 하므로 $(D + 1)$이 곱해진다.
- **인덱스 구축 비용을 read마다 반복 계산함**: 참조 게놈 인덱스는 수억 개의 read를 매핑하기 전에 <mark>**딱 한 번**</mark> 구축해 두고 모든 read에 재사용하므로, 구축 비용에는 read 수 $M$이 곱해지지 않는다.
- **조각 길이 $k$와 트레이드오프 오해**: 허용 불일치 $D$가 커지면 조각 수 $D+1$이 늘어나 각 조각의 길이 $k = L/(D+1)$가 짧아진다. $k$가 짧아지면 $4^k$가 급격히 작아져 후보 위치 수 $N / 4^k$가 폭발하므로, $D$가 너무 크면 이 단순 $k$-mer 분할 방식의 가속 효과가 급감한다.
- **BWT에서 첫 열을 읽거나 `#` 순서를 틀림**: BWT 출력은 정렬 행렬의 첫 열이 아니라 <mark>**마지막 열(Last Column)**</mark>이다. 또한 종료 문자 `#`(또는 `$`)는 사전순에서 모든 알파벳보다 **가장 앞**에 둔다.

</div>

<aside class="supplement">

**보충 설명.** 연습 포인트: 시간 계산 문제는 (1) 곱해지는 변수를 모두 적고 (2) 항목당 평균 위치 수 N / 4^k를 먼저 구한 뒤 (3) 전체에 조각 수와 read 수를 곱한다. 숫자는 지수 표기로 정리한다.

</aside>

## 핵심 요약

- 참조 게놈 매핑의 단순 방법은 $N \cdot M \cdot L \cdot t$로 현실적으로 불가능하며, 허용 불일치 $D$는 단순 시간식에 곱해지지 않는다.
- read를 $D + 1$조각(길이 $k = L/(D+1)$)으로 나누면 비둘기집 원리에 따르면 최소 1조각이 완전 일치하며, $k$-mer 인덱스로 후보 위치($N / 4^k$)만 검사해 전체 시간을 $(D+1)\cdot(N/4^k)\cdot L\cdot t\cdot M$으로 크게 줄인다.
- BWT는 종료 문자 `#`을 붙인 문자열의 모든 순환 회전을 사전순 정렬한 뒤 마지막 열을 읽는 가역 변환으로, 같은 문맥 앞 글자들을 모아 높은 압축률과 저메모리 초고속 인덱싱을 가능하게 한다.
