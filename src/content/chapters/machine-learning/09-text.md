---
title: 텍스트 분석
subject: machine-learning
order: 9
summary: 텍스트 전처리(정규표현식, 토큰화, 어간 추출, 불용어, 한국어 형태소 분석, BPE), BoW와 TF-IDF, N-gram, 코사인 유사도와 Word2Vec 임베딩을 이해한다.
coverage: mixed
sources:
  - { id: ml-09, pages: "1-40" }
  - { id: ml-32 }
  - { id: ml-42, pages: "1-15" }
---

## 이 단원에서 배울 것

- <mark>텍스트 전처리</mark> 파이프라인(정규표현식 정제, 토큰화, 어간 추출, 불용어 제거, 한국어 KoNLPy 형태소 분석, BPE 서브워드)을 설명할 수 있다.
- Bag-of-Words(BoW) 문서-단어 행렬과 TF-IDF <mark>가중치 공식</mark>을 손으로 계산할 수 있다.
- N-gram의 <mark>역할</mark>, 문서 간 코사인 유사도 계산, 희소 원-핫 표현과 밀집 Word2Vec(CBOW) 임베딩의 차이를 이해한다.

## 핵심 개념

### 왜 텍스트를 그대로 모델에 넣을 수 없는가: 전처리와 토큰화(영어, 한국어, BPE)

영화 리뷰나 뉴스 기사 같은 자연어 텍스트는 길이가 제각각인 비정형 문자열이다. 머신러닝 모델은 오직 고정된 차원의 수치 벡터(행렬)만 계산할 수 있으므로, 텍스트에서 잡음을 걷어 내고 의미 단위로 쪼갠 뒤 숫자로 바꾸는 <mark>텍스트 전처리 파이프라인</mark>이 필수적이다.

1. <mark>정제(Cleaning)</mark>: 정규표현식(`re`)으로 `<br/>` 같은 HTML 태그, 특수문자·구두점, 숫자 잡음을 제거하고 영문은 대소문자 차이를 없애기 위해 소문자화한다.
2. <mark>토큰화(Tokenization)</mark>: 문장을 모델이 다룰 최소 의미 단위(<mark>토큰, Token</mark>)로 분할한다.
   - <dfn>영어</dfn>: 단어들이 공백으로 비교적 깔끔히 떨어져 공백·NLTK 기반 단어 토큰화가 잘 작동한다.
   - <dfn>한국어</dfn>: 명사·동사에 조사와 어미가 줄줄이 달라붙는 <dfn>교착어</dfn>다. 공백만으로 자르면 `"영화가"`, `"영화를"`, `"영화는"`, `"영화도"`가 전부 서로 다른 4개의 단어로 쪼개져 데이터 희소성이 폭증한다. 그래서 <dfn>KoNLPy</dfn>(예: `Okt`, `Komoran`, `Mecab`) 같은 <dfn>형태소 분석기</dfn>로 `"영화"(명사) + "가"(조사)`처럼 의미 단위로 분리한다.
3. <dfn>어간 추출(Stemming) 및 불용어(Stop-words) 제거</dfn>:
   - 어간 추출(예: Porter Stemmer)은 `running`, `runs`, `ran` 같은 활용형을 공통 뿌리 `run`으로 통합해 어휘 폭발을 줄인다(사전 기본형으로 바꾸는 표제어 추출 Lemmatization보다 빠르고 거칠다).
   - 불용어 제거는 `the`, `a`, `is`, `은/는/이/가`처럼 모든 문서에 너무 자주 나와 문서 구별에 도움이 안 되는 단어를 제거한다.
4. <dfn>서브워드 토큰화 (BPE, Byte Pair Encoding)</dfn>: 고정 단어 사전 방식의 가장 큰 골칫거리는 학습 때 못 본 신조어나 오타(<dfn>미등록어, OOV: Out-Of-Vocabulary</dfn>)를 전부 `<UNK>`로 날려 버린다는 점이다. 현대 LLM(GPT 등)이 채택한 <dfn>BPE</dfn>는 처음에 문자 단위로 시작한 뒤, 말뭉치에서 **가장 자주 나란히 등장하는 인접 기호 쌍을 반복적으로 하나의 새 토큰으로 병합**한다. 자주 쓰이는 단어는 통째로 하나의 토큰이 되고, 처음 보는 희귀 단어(`"unhappiness"`)는 익숙한 서브워드 조각(`"un" + "happi" + "ness"`)으로 분해되어 OOV 없이 처리된다.

<p class="source">근거: ml-09, 2-15쪽. ml-32, 10주차 텍스트 전처리 실습</p>

### 문서의 수치화: Bag-of-Words, TF-IDF, N-gram

토큰화된 문서를 고정 길이 수치 벡터로 바꾸는 고전적·실무적 핵심 기법 세 가지를 살펴보자.

1. <dfn>Bag-of-Words (BoW)와 문서-단어 행렬(DTM)</dfn>:
   - 문장의 <dfn>단어 순서를 완전히 무시하고</dfn> 주머니(Bag)에 단어들을 쏟아부은 뒤, 어휘 사전의 각 단어가 문서 $d$에 <dfn>몇 번 등장했는지(빈도, TF)</dfn>만 세어 행렬로 만든다(`CountVectorizer`).
   - <dfn>한계 1 (흔한 단어의 과대평가)</dfn>: `"영화"`, `"정말"`, `"있다"`처럼 모든 리뷰에 자주 나오는 단어가 큰 숫자를 차지해 정작 중요한 핵심어(`"명작"`, `"지루함"`)가 묻힌다.
   - <dfn>한계 2 (어순 상실)</dfn>: `"not good"`과 `"good"`의 단어 구성이 거의 같아 부정의 뉘앙스를 놓친다.
2. **TF-IDF (Term Frequency - Inverse Document Frequency)**:
   - BoW의 한계 1을 해결한다. 아이디어는 직관적이다: **"이 문서 안에 자주 나오면서(TF 큼), 동시에 전체 문서 집합에서는 드물게 나오는 희소한 단어(DF 작음 $\implies$ IDF 큼)일수록 이 문서를 대표하는 핵심 키워드다."**

<figure class="viz" data-viz="flow">
<p class="viz-title">그림. 텍스트를 숫자로</p>
<div class="viz-stage">
<ol class="viz-flow">
<li><b>토큰화</b><span>형태소, 서브워드 BPE</span></li>
<li><b>희소 표현</b><span>BoW, TF-IDF</span></li>
<li><b>밀집 임베딩</b><span>Word2Vec</span></li>
</ol>
</div>
<figcaption>BPE는 단어를 더 작은 조각으로 나눠 사전에 없는 단어(OOV)를 다룬다.</figcaption>
</figure>

<figure class="viz" data-viz="table">
<p class="viz-title">그림. TF-IDF 계산 예 (문서 2개)</p>
<div class="viz-stage">
<div class="viz-tables" tabindex="0" role="region" aria-label="표, 가로로 움직여 볼 수 있음"><table class="viz-table"><thead><tr><th>단어</th><th>TF (D1)</th><th>DF</th><th>IDF = ln(N/DF)</th><th>TF-IDF</th></tr></thead><tbody><tr><td>나는</td><td>0.33</td><td>2</td><td>0</td><td>0</td></tr><tr><td>밥을</td><td>0.33</td><td>1</td><td>0.69</td><td>0.23</td></tr><tr><td>먹는다</td><td>0.33</td><td>1</td><td>0.69</td><td>0.23</td></tr></tbody></table></div>
</div>
<figcaption>D1 = "나는 밥을 먹는다", D2 = "나는 책을 읽는다"이고 N = 2다. 모든 문서에 나오는 단어는 IDF가 0이라 구별하는 힘이 없다.</figcaption>
</figure>

<div class="callout callout--key" data-label="공식">

   $$
   \begin{aligned}
   \text{idf}(t) &= \ln\frac{N}{\text{df}(t)} \quad \text{또는 (스무딩)}\quad \ln\frac{1 + N}{1 + \text{df}(t)} + 1 \\
   \text{tf-idf}(t, d) &= \text{tf}(t, d) \times \text{idf}(t)
   \end{aligned}
   $$

</div>

   - $N$: 전체 문서 수, $\text{df}(t)$: 단어 $t$가 최소 1회 등장한 문서 수.
   - 만약 단어 $t$가 모든 문서에 다 나오면 $\text{df}(t) = N \implies \ln(N/N) = \ln 1 = \mathbf{0}$이 되어 자연스럽게 가중치가 0으로 사라진다. Scikit-learn의 `TfidfVectorizer`는 여기에 각 문서 벡터를 L2 정규화(`norm="l2"`)해 긴 문서와 짧은 문서의 길이 차이까지 보정한다.
3. <dfn>N-gram</dfn>:
   - BoW의 한계 2(어순 상실)를 보완하기 위해 단어 1개(Unigram) 대신 연속된 $N$개 단어 묶음(예: Bigram `"not good"`, `"very bad"`)을 하나의 특성으로 추가한다(`ngram_range=(1, 2)`). 단, $N$이 커지면 조합 수가 폭발해 특성 차원이 급격히 늘어난다.

실무 감성 분석(예: 영화 리뷰 긍정/부정 분류)에서는 TF-IDF + Bigram 벡터에 로지스틱 회귀나 선형 SVM만 붙여도 매우 빠르고 강력한 기준선(Baseline) 성능을 얻을 수 있다.

<p class="source">근거: ml-09, 16-29쪽</p>

### 코사인 유사도와 밀집 임베딩(Word2Vec)

<dfn>1. 왜 텍스트 유사도에 유클리드 거리 대신 코사인 유사도를 쓰는가</dfn>
문서 A와, 문서 A의 내용을 그대로 두 번 복사해 붙여 길이를 2배로 늘린 문서 B를 비교해 보자. 두 문서는 다루는 주제가 100% 같지만, 단어 빈도 벡터가 $\mathbf{v}_B = 2\mathbf{v}_A$이므로 두 벡터 사이의 유클리드 거리는 매우 멀게 나온다.

<div class="callout callout--key" data-label="공식">

<dfn>코사인 유사도(Cosine Similarity)</dfn>는 두 벡터의 크기(문서 길이)를 분모로 나누어 제거하고 <dfn>오직 두 벡터가 가리키는 방향(각도 $\theta$)만</dfn> 비교한다.

$$
\cos(\mathbf{u}, \mathbf{v}) = \frac{\mathbf{u} \cdot \mathbf{v}}{\|\mathbf{u}\|\,\|\mathbf{v}\|}
$$

</div>

TF-IDF처럼 모든 성분이 음이 아닌 텍스트 벡터에서는 값이 `[0, 1]` 범위이며, 방향이 완전히 같으면 `1.0`, 공통 단어가 하나도 없어 직교하면 `0.0`이다.

**2. 희소 표현(One-Hot / BoW)에서 밀집 임베딩(Word2Vec)으로의 도약**

원-핫 인코딩이나 BoW는 두 가지 근본 한계가 있다: (1) 차원이 어휘 사전 크기 $V$(수만~수십만)만큼 거대하고 99.9%가 `0`인 <dfn>희소 벡터(Sparse Vector)</dfn>이며, (2) 모든 서로 다른 단어 원-핫 벡터끼리 내적이 항상 `0`이어서 `"강아지"`와 `"고양이"`가 `"강아지"`와 `"자동차"`보다 의미적으로 훨씬 가깝다는 사실을 전혀 표현하지 못한다.

<dfn>단어 임베딩(Word Embedding)</dfn>은 단어를 저차원(보통 100~300차원)의 꽉 찬 실수 <dfn>밀집 벡터(Dense Vector)</dfn>로 매핑해 의미가 비슷한 단어가 벡터 공간에서 이웃하도록 학습한다.

대표 모델 <dfn>Word2Vec</dfn>은 언어학의 **분포 가설("비슷한 주변 문맥에 자주 등장하는 단어들은 의미도 비슷하다")**에 기반한 두 가지 얕은 신경망 구조를 사용한다.

| 표현 / 모델 | 차원과 성격 | 학습 방식 / 특징 | 의미 유사도 표현 |
|---|---|---|---|
| <dfn>One-Hot / BoW</dfn> | $V$차원 (수만~수십만), 희소(0 다수) | 단순 출현 표시 / 빈도 집계 | 불가 (서로 다른 단어 내적 = 0) |
| <dfn>Word2Vec (CBOW)</dfn> | 저차원(100~300), 밀집 실수 | <dfn>주변 문맥 단어들 $\to$ 중심 단어</dfn> 예측 (학습 빠름, 빈도 높은 단어 유리) | 가능 (코사인 유사도 높음) |
| <dfn>Word2Vec (Skip-gram)</dfn> | 저차원(100~300), 밀집 실수 | <dfn>중심 단어 $\to$ 주변 문맥 단어들</dfn> 예측 (희귀 단어 표현에 유리) | 가능 ($\mathbf{v}_{\text{king}} - \mathbf{v}_{\text{man}} + \mathbf{v}_{\text{woman}} \approx \mathbf{v}_{\text{queen}}$) |

<p class="source">근거: ml-09, 30-40쪽. ml-42, 텍스트 분석 과제 범위</p>

<aside class="supplement">

**보충 설명.** TF-IDF 공식의 IDF 부분은 문헌과 라이브러리마다 로그 밑($\log_{10}$ vs $\ln$)과 분모 0 방지 스무딩(`+1`)이 조금씩 다르다.

계산 문제를 풀 때는 문제에서 제시한 IDF 정의를 먼저 확인하고, 별도 명시가 없으면 기본 식 $\text{tf} \times \log(N / \text{df})$ 또는 Scikit-learn 스무딩 식 중 어느 기준을 썼는지 명시해 계산한다.

</aside>

## 풀이 예제

### 예제 1: TF-IDF 가중치와 코사인 유사도 손계산

<div class="callout callout--ex" data-label="풀이">

전체 문서 $N = 100$개 중 `"ai"`는 `10`개 문서에, `"the"`는 `100`개 문서 전부에 등장한다. 문서 $D_1$에 `"ai"`가 3회, `"the"`가 5회 나왔을 때 기본 $\log_{10}$ 기준 TF-IDF를 구하자.

1. `"ai"`: $\text{idf}(\text{"ai"}) = \log_{10}(100 / 10) = \log_{10}(10) = 1.0 \implies \text{tf-idf} = 3 \times 1.0 = \mathbf{3.0}$.
2. `"the"`: $\text{idf}(\text{"the"}) = \log_{10}(100 / 100) = \log_{10}(1) = 0.0 \implies \text{tf-idf} = 5 \times 0.0 = \mathbf{0.0}$.
   - 문서 $D_1$에서 `"the"`가 `"ai"`보다 더 많이 나왔음에도 모든 문서에 공통 등장하므로 변별력이 0이 되어 걸러진다.
3. <mark>코사인 유사도 vs 유클리드 거리 비교</mark>: 세 문서 벡터 $\mathbf{u} = (3, 4, 0)$, $\mathbf{v} = (6, 8, 0)$, $\mathbf{w} = (0, 0, 5)$ ($\|\mathbf{u}\|=5, \|\mathbf{v}\|=10, \|\mathbf{w}\|=5$).
   - $\cos(\mathbf{u}, \mathbf{v}) = \frac{3\cdot 6 + 4\cdot 8 + 0}{5 \times 10} = \frac{50}{50} = \mathbf{1.0}$. ($\mathbf{v} = 2\mathbf{u}$로 유클리드 거리는 `5`지만 주제 비율이 완전히 같아 코사인 유사도는 최고치 `1.0`!)
   - $\cos(\mathbf{u}, \mathbf{w}) = \frac{0}{5 \times 5} = \mathbf{0.0}$ (공통 단어가 없어 완전히 직교).

</div>

### 예제 2: BPE(Byte Pair Encoding) 병합 2단계 손추적

<div class="callout callout--ex" data-label="풀이">

말뭉치 단어 빈도: `"low": 5`, `"lower": 2`, `"newest": 6`. 단어 끝 경계 기호 `_`를 붙여 문자 단위로 초기화한다.

- `l o w _` (5회), `l o w e r _` (2회), `n e w e s t _` (6회).

1. <mark>1단계: 모든 인접 쌍 빈도 집계</mark>:
   - `(l, o)`: $5 + 2 = \mathbf{7}$, `(o, w)`: $5 + 2 = \mathbf{7}$, `(w, _)`: $5$, `(w, e)`: $2+6 = 8$! (잠깐, 검산해 보자. `"lower"`에 `w e`가 2회, `"newest"`에 `w e`가 6회 있으므로 `(w, e)`는 $2 + 6 = 8$회, `(e, s)`, `(s, t)`, `(t, _)`는 각 6회다!)
   - <mark>정밀 집계 확인</mark>:
     - `"low"`(5): `(l,o):5, (o,w):5, (w,_):5`
     - `"lower"`(2): `(l,o):2, (o,w):2, (w,e):2, (e,r):2, (r,_):2`
     - `"newest"`(6): `(n,e):6, (e,w):6, (w,e):6, (e,s):6, (s,t):6, (t,_):6`
     - 합계: `(w, e)` = 8회 (최다!), `(l, o)` = 7회, `(o, w)` = 7회, `(n, e)` = 6회, `(e, w)` = 6회, `(e, s)` = 6회, `(s, t)` = 6회, `(t, _)` = 6회.
   - 따라서 1단계에서 최다 쌍 `(w, e)`를 `we`로 병합하면: `l o w _` (5), `l o we r _` (2), `n e we s t _` (6).
2. 2단계: 갱신된 쌍 빈도 집계:
   - 이제 `(l, o)`: $5 + 2 = \mathbf{7}$회 (최다!), `(e, we)`: 6회, `(we, s)`: 6회, `(s, t)`: 6회, `(t, _)`: 6회, `(o, w)`: 5회.
   - `(l, o)`를 `lo`로 병합 $\to$ `lo w _` (5), `lo we r _` (2), `n e we s t _` (6).
3. 이처럼 매 단계마다 현재 토큰화된 말뭉치에서 모든 인접 쌍의 빈도를 빠짐없이 합산해 최다 쌍을 병합하면, 자주 등장하는 어근과 접사가 자동으로 서브워드 어휘에 등록되어 미등록어(OOV) 문제를 해결한다.

</div>

<p class="source">근거: ml-09, 14-20쪽 및 30-33쪽. 문서 빈도와 단어 집합은 기말 연습용으로 새로 구성</p>

<aside class="supplement">

보충 설명. 연습 포인트: 기말 범위 텍스트 분석에서는 (1) 모든 문서에 등장하는 단어의 IDF가 0에 가까워지는 원리, (2) 문서 길이가 달라도 코사인 유사도가 1이 되는 이유(유클리드 거리와의 차이), (3) 원-핫 벡터와 Word2Vec 밀집 임베딩의 차이를 명확히 설명할 수 있어야 한다.

</aside>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **문서 길이가 다른 <mark>텍스트</mark> 비교에 유클리드 거리 사용**: 문서 내용 비율이 같아도 길이가 2배면 유클리드 거리가 크게 벌어진다. 텍스트 유사도는 길이 영향을 제거한 **<mark>코사인 유사도</mark>**가 표준이다.
- **<mark>BoW가 어순을 반영한다고 착각</mark>**: `"dog bites man"`과 `"man bites dog"`은 Unigram BoW 벡터가 100% 똑같다. 어순을 부분적으로나마 반영하려면 Bigram/Trigram 같은 **N-gram**을 쓰거나 순차 신경망(RNN/Transformer)을 써야 한다.
- **CBOW와 Skip-gram의 <mark>입출력 방향</mark> 뒤바뀜**: **CBOW** = 주변 문맥(Context) 입력 $\to$ 중심 단어 출력, **Skip-gram** = 중심 단어 입력 $\to$ 주변 문맥 출력. ("Skip-gram은 중심 하나에서 주변 여러 개로 뻗어 나간다"고 기억하면 정확하다.)
- **테스트 문서에도 `TfidfVectorizer().fit_transform()`을 다시 호출**: 테스트 문서로 어휘 사전과 IDF를 새로 학습하면 훈련과 열 차원이 어긋나고 데이터 누수가 발생한다. 반드시 훈련 문서에 `fit_transform`, 테스트 문서에는 **`transform`만** 호출해야 한다.

</div>

<aside class="supplement">

**보충 설명.** 한국어 텍스트에 공백 기준 토큰화만 쓰면 `"영화가"`, `"영화를"`, `"영화는"`이 전부 서로 다른 단어로 쪼개져 희소성이 심해진다. 형태소 분석기(KoNLPy)나 BPE/WordPiece 같은 서브워드 토크나이저를 쓰는 이유가 바로 여기에 있다.

</aside>

## 핵심 요약

- <mark>텍스트</mark> 전처리는 정제(정규표현식), 토큰화(영어 단어 / 한국어 KoNLPy 형태소 / OOV 해결용 BPE 서브워드), 어간 추출, 불용어 제거 순으로 진행된다.
- BoW는 어순을 무시한 빈도 행렬(DTM)을 만들며, TF-IDF는 모든 문서에 흔한 단어의 가중치를 IDF로 낮춰 핵심어를 강조하고, N-gram은 인접 단어 묶음으로 <mark>지역 어순</mark>을 보완한다.
- 코사인 유사도 $\frac{\mathbf{u}\cdot\mathbf{v}}{\|\mathbf{u}\|\|\mathbf{v}\|}$는 문서 길이 차이를 배제하고 방향만으로 <mark>주제 유사성</mark>을 측정한다.
- Word2Vec(CBOW, Skip-gram)은 희소 원-핫 벡터의 한계를 넘어 분포 가설을 바탕으로 의미 유사도와 벡터 유추 연산이 가능한 저차원 <mark>밀집 임베딩</mark>을 학습한다.
