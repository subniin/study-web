---
title: 10 텍스트 분석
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

- 텍스트 전처리 파이프라인(정규표현식 정제, 토큰화, 어간 추출, 불용어 제거, 한국어 KoNLPy 형태소 분석, BPE 서브워드)을 설명할 수 있다.
- Bag-of-Words(BoW) 문서-단어 행렬과 TF-IDF 가중치 공식을 손으로 계산할 수 있다.
- N-gram의 역할, 문서 간 코사인 유사도 계산, 희소 원-핫 표현과 밀집 Word2Vec(CBOW) 임베딩의 차이를 이해한다.

## 핵심 개념

### 텍스트 전처리와 토큰화(영어, 한국어, BPE)

머신러닝 모델은 문자열을 직접 입력받지 못하므로 텍스트를 수치 벡터로 변환해야 한다. 전처리 파이프라인은 다음 순서로 진행된다.

1. **정제(Cleaning)**: 정규표현식(`re`)으로 HTML 태그, 구두점, 불필요한 기호를 제거하고 영문은 소문자화한다.
2. **토큰화(Tokenization)**: 문장을 단어 등 처리 단위(토큰)로 나눈다. 영어는 공백과 NLTK 기반 단어 토큰화를 주로 쓰지만, 한국어는 교착어(조사/어미 결합)이므로 **KoNLPy**(예: `Okt`)로 **형태소 분석**을 수행해 의미 단위로 쪼갠다.
3. **어간 추출(Stemming) 및 불용어(Stop-words) 제거**: `running`, `runs`를 어간 `run`으로 통합하고, `the`, `is`, `은/는/이/가`처럼 문맥 구별력이 낮은 고빈도 불용어를 제거한다.
4. **서브워드 토큰화 (BPE, Byte Pair Encoding)**: 고정 단어 사전의 미등록어(OOV) 문제를 해결하기 위해, 말뭉치에서 **가장 자주 연속 등장하는 문자/부분문자 쌍을 반복적으로 병합**해 서브워드 사전을 만든다.

<p class="source">근거: ml-09, 2-15쪽. ml-32, 10주차 텍스트 전처리 실습</p>

### Bag-of-Words, TF-IDF, N-gram

- **Bag-of-Words (BoW)**: 단어의 **순서를 무시하고** 각 문서에 어휘 사전의 단어가 몇 번 등장했는지 세어 **문서-단어 행렬(Document-Term Matrix, DTM)**을 만든다(`CountVectorizer`).
- **TF-IDF (Term Frequency - Inverse Document Frequency)**: 모든 문서에 흔하게 나오는 단어의 가중치를 낮추고, 특정 문서에 집중 등장하는 핵심 단어의 가중치를 높인다. 문서 $d$의 단어 $t$에 대해:

![텍스트 분석 파이프라인: 토큰화(BPE) -> TF-IDF 가중치 -> Word2Vec 밀집 임베딩 및 코사인 유사도](../../../assets/chapters/machine-learning/09-text.svg)

  $$
  \begin{aligned}
  \text{idf}(t) &= \ln\frac{N}{\text{df}(t)} \quad \text{또는 (스무딩)}\quad \ln\frac{1 + N}{1 + \text{df}(t)} + 1 \\
  \text{tf-idf}(t, d) &= \text{tf}(t, d) \times \text{idf}(t)
  \end{aligned}
  $$
  여기서 $N$은 전체 문서 수, $\text{df}(t)$는 단어 $t$가 등장한 문서 수다. `TfidfVectorizer`는 추가로 각 문서 벡터를 L2 정규화해 문서 길이 차이를 보정한다.
- **N-gram**: BoW가 단어 순서를 잃어 `"not good"`과 `"good"`을 구분하지 못하는 한계를 보완하기 위해 연속된 $N$개 단어 묶음(예: bigram `"not good"`)을 하나의 특성으로 포함한다.

감성 분석(예: 영화 리뷰 긍정/부정 분류)에서는 텍스트를 TF-IDF 벡터로 바꾼 뒤 로지스틱 회귀나 선형 SVM에 넣어 높은 성능을 얻는다.

<p class="source">근거: ml-09, 16-29쪽</p>

### 코사인 유사도와 Word2Vec 임베딩

고차원 희소 텍스트 벡터 두 개 $\mathbf{u}, \mathbf{v}$ 사이의 유사도를 잴 때는 문서 길이(벡터 크기)의 영향을 배제하고 방향만 비교하는 **코사인 유사도(Cosine Similarity)**를 사용한다.

$$
\cos(\mathbf{u}, \mathbf{v}) = \frac{\mathbf{u} \cdot \mathbf{v}}{\|\mathbf{u}\|\,\|\mathbf{v}\|}
$$

원-핫 인코딩이나 BoW는 차원이 어휘 크기 $V$(수만~수십만)만큼 크고 대부분이 `0`인 **희소 벡터(Sparse Vector)**이며, 서로 다른 단어 벡터의 내적이 항상 `0`이어서 `"강아지"`와 `"고양이"`의 의미적 유사성을 표현하지 못한다.

**단어 임베딩(Word Embedding)**은 단어를 저차원(예: 100~300차원) **밀집 실수 벡터(Dense Vector)**로 매핑해 비슷한 문맥에 등장하는 단어들이 벡터 공간에서 가까이 놓이게 한다. 대표 모델 **Word2Vec**은 분포 가설("주변 문맥이 비슷한 단어는 의미도 비슷하다")을 바탕으로 두 가지 구조로 학습한다.

- **CBOW (Continuous Bag-of-Words)**: 주변 문맥 단어들로부터 **중심 단어**를 예측한다.
- **Skip-gram**: 중심 단어로부터 **주변 문맥 단어들**을 예측한다.

학습된 Word2Vec 벡터는 $\mathbf{v}_{\text{king}} - \mathbf{v}_{\text{man}} + \mathbf{v}_{\text{woman}} \approx \mathbf{v}_{\text{queen}}$ 같은 의미 유추 연산과 유사 단어 검색(`gensim`)을 가능하게 한다.

<p class="source">근거: ml-09, 30-40쪽. ml-42, 텍스트 분석 과제 범위</p>

<aside class="supplement">

**보충 설명.** TF-IDF 공식의 IDF 부분은 문헌과 라이브러리마다 로그 밑($\log_{10}$ vs $\ln$)과 분모 0 방지 스무딩(`+1`)이 조금씩 다르다. 계산 문제를 풀 때는 문제에서 제시한 IDF 정의를 먼저 확인하고, 별도 명시가 없으면 기본 식 $\text{tf} \times \log(N / \text{df})$ 또는 Scikit-learn 스무딩 식 중 어느 기준을 썼는지 명시해 계산한다.

</aside>

## 풀이 예제

### 예제 1: TF-IDF 가중치와 코사인 유사도 손계산

전체 문서 $N = 100$개 중에서 단어 `"ai"`는 `10`개 문서에, 단어 `"the"`는 `100`개 문서에 등장한다. 문서 $D_1$에 `"ai"`가 3번, `"the"`가 5번 나왔을 때 기본 $\log_{10}$ 기준의 TF-IDF를 구하자.

1. $\text{idf}(\text{"ai"}) = \log_{10}(100 / 10) = \log_{10}(10) = 1.0 \implies \text{tf-idf}(\text{"ai"}, D_1) = 3 \times 1.0 = 3.0$.
2. $\text{idf}(\text{"the"}) = \log_{10}(100 / 100) = \log_{10}(1) = 0.0 \implies \text{tf-idf}(\text{"the"}, D_1) = 5 \times 0.0 = 0.0$.
   모든 문서에 빠짐없이 나오는 `"the"`는 등장 빈도가 5로 높아도 구별력이 없어 가중치가 0이 된다.
3. **코사인 유사도**: 두 문서의 특성 벡터가 $\mathbf{u} = (3, 4, 0)$, $\mathbf{v} = (6, 8, 0)$, $\mathbf{w} = (0, 0, 5)$일 때:
   - $\cos(\mathbf{u}, \mathbf{v}) = \frac{3\cdot 6 + 4\cdot 8 + 0}{\sqrt{25}\sqrt{100}} = \frac{50}{5 \times 10} = 1.0$. (길이는 2배지만 단어 구성 비율이 완전히 같아 유사도 1.0!)
   - $\cos(\mathbf{u}, \mathbf{w}) = \frac{0}{5 \times 5} = 0.0$. (겹치는 단어가 전혀 없어 직교, 유사도 0.0.)

### 예제 2: BPE(Byte Pair Encoding) 병합 2단계 추적

초기 어휘와 단어 빈도가 `"low": 5`, `"lower": 2`, `"newest": 6`이라 하고 끝 기호 `_`를 붙여 문자 단위로 쪼갠다:
- `l o w _` (5회)
- `l o w e r _` (2회)
- `n e w e s t _` (6회)

1. **1단계 인접 쌍 빈도 집계**:
   - `(e, s)`: 6회, `(s, t)`: 6회, `(t, _)`: 6회
   - `(l, o)`: $5+2 = 7$회, `(o, w)`: $5+2 = 7$회
   - 최다 빈도 쌍 `(l, o)`(7회)를 `lo`로 병합 -> `lo w _` (5), `lo w e r _` (2), `n e w e s t _` (6).
2. **2단계 인접 쌍 빈도 집계**:
   - `(lo, w)`: $5+2 = 7$회 (최다) -> `low`로 병합 -> `low _` (5), `low e r _` (2), `n e w e s t _` (6).
3. 이런 병합을 목표 어휘 크기만큼 반복하면 자주 나오는 단어는 통째로, 드문 단어(`lowest`)는 알고 있는 서브워드(`low` + `est`)로 쪼개져 미등록어(OOV) 없이 처리할 수 있다.

<p class="source">근거: ml-09, 14-20쪽 및 30-33쪽. 문서 빈도와 단어 집합은 기말 연습용으로 새로 구성</p>

<aside class="supplement">

**보충 설명.** 연습 포인트: 기말 범위 텍스트 분석에서는 (1) 모든 문서에 등장하는 단어의 IDF가 0에 가까워지는 원리, (2) 문서 길이가 달라도 코사인 유사도가 1이 되는 이유(유클리드 거리와의 차이), (3) 원-핫 벡터와 Word2Vec 밀집 임베딩의 차이를 명확히 설명할 수 있어야 한다.

</aside>

## 자주 틀리는 부분

- **문서 길이가 다른 두 문서 비교에 유클리드 거리 사용**: 똑같은 내용을 두 번 복사해 붙인 문서는 원래 문서와 유클리드 거리가 매우 멀지만, **코사인 유사도는 `1.0`**으로 동일 주제로 올바르게 판별한다.
- **BoW가 어순을 보존한다고 착각**: `"dog bites man"`과 `"man bites dog"`은 유니그램 BoW 벡터가 완전히 동일하다. 어순 정보를 일부 넣으려면 N-gram이나 순차 신경망(RNN/Transformer)이 필요하다.
- **CBOW와 Skip-gram 방향 혼동**: **CBOW**는 주변 문맥(Context) -> 중심 단어(Center) 예측이고, **Skip-gram**은 중심 단어 -> 주변 문맥 예측이다.
- **테스트 텍스트에 `TfidfVectorizer().fit_transform()`을 다시 호출**: 전처리 스케일러와 마찬가지로 어휘 사전과 IDF는 반드시 **훈련 문서에서만 `fit`**하고, 테스트 문서에는 `transform()`만 호출해야 한다.

<aside class="supplement">

**보충 설명.** 한국어 텍스트에 공백 기준 토큰화만 쓰면 `"영화가"`, `"영화를"`, `"영화는"`이 전부 서로 다른 단어로 쪼개져 희소성이 심해진다. 형태소 분석기(KoNLPy)나 BPE/WordPiece 같은 서브워드 토크나이저를 쓰는 이유가 바로 여기에 있다.

</aside>

## 핵심 요약

- 텍스트 전처리는 정제, 토큰화(영어 단어/한국어 형태소/BPE 서브워드), 어간 추출, 불용어 제거 순으로 진행해 모델 입력을 만든다.
- BoW는 빈도 행렬(DTM)을 만들고, TF-IDF는 전체 문서에 흔한 단어의 비중을 낮춰 핵심 단어에 높은 가중치를 부여한다.
- 코사인 유사도는 문서 길이 차이를 제거하고 벡터 각도만으로 문서 유사성을 측정한다.
- Word2Vec(CBOW, Skip-gram)은 희소 원-핫 표현의 한계를 넘어 의미적 유사성이 반영된 저차원 밀집 임베딩을 학습한다.

