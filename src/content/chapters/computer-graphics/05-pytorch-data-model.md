---
title: PyTorch 데이터와 모델
subject: computer-graphics
order: 5
summary: PyTorch의 커스텀 Dataset과 DataLoader 파이프라인, CNN 모델 정의와 view 평탄화, 학습 및 평가 루프와 과적합 해석을 정리한다.
coverage: mixed
sources:
  - { id: cg-04, pages: "10-42" }
  - { id: cg-10 }
  - { id: cg-11, pages: "1-3" }
---

## 이 단원에서 배울 것

- PyTorch에서 `Dataset` 하위 클래스(`__init__`, `__len__`, `__getitem__`)와 `DataLoader`를 구성하는 파이프라인을 작성할 수 있다.
- `nn.Module`로 CNN을 정의하고 합성곱 출력(4D 텐서)을 `view` 또는 `flatten`으로 2D 텐서로 바꿔 완전 연결 층에 연결할 수 있다.
- PyTorch 학습 루프(`zero_grad`, `backward`, `step`)와 평가 루프(`model.eval()`, `torch.no_grad()`)의 정확한 순서를 설명할 수 있다.

## 핵심 개념: PyTorch 데이터 파이프라인과 학습 루프

### 4D 텐서 평탄화와 `x.view(-1, ...)`

PyTorch의 `nn.Conv2d`와 `nn.MaxPool2d`는 `(배치 크기 N, 채널 C, 높이 H, 너비 W)` 형태의 4차원 텐서를 다룬다. 반면 `nn.Linear`(완전 연결 층)는 `(N, 특징 수)` 형태의 2차원 텐서만 받는다.

**왜 이런 구조인가.** 데이터가 수십만 장이면 한꺼번에 메모리에 올릴 수 없고, 한 장씩 학습하면 GPU가 놀아 느리다. 그래서 필요할 때만 한 장을 읽는 `Dataset`(무엇을 어떻게 읽는가)과 그것을 묶어 <mark>미니배치</mark>로 공급하는 `DataLoader`(어떤 순서와 묶음으로)를 분리한다.

한 <mark>에폭</mark>은 전체 데이터를 한 번 훑는 단위이고 반복(iteration)은 배치 하나를 처리하는 단위이다. 데이터가 $50{,}000$장, 배치 크기가 $64$이면 에폭당 반복은 $\lceil 50000/64 \rceil = 782$번이고 마지막 배치는 $50000 - 781 \times 64 = 16$장이다.

`drop_last=True`를 주면 부족한 마지막 배치를 버려 $781$번이 된다.

텐서 형상 규칙을 표로 정리한다.

<div class="callout callout--key" data-label="핵심">

| 단계 | 형상 | 비고 |
|------|------|------|
| 이미지 한 장 | `(C, H, W)` | `ToTensor`가 `HWC`를 `CHW`로 바꾸고 $[0, 1]$로 스케일 |
| 배치 | `(N, C, H, W)` | `DataLoader`가 쌓음 |
| 합성곱 출력 | `(N, C_out, H', W')` | 필터 개수가 채널 수 |
| 평탄화 후 | `(N, C*H*W)` | `nn.Linear` 입력 |
| 손실의 입력 | 로짓 `(N, K)`, 라벨 `(N,)` 정수 | 라벨은 원-핫이 아니라 클래스 번호 |

</div>

따라서 합성곱 블록 끝에서 `x = x.view(x.size(0), -1)` 또는 `x = x.view(-1, C * H * W)`를 호출해 각 이미지를 1차원 벡터로 펼쳐야 한다. 여기서 `-1`은 전체 원소 수에 맞춰 배치 차원을 PyTorch가 자동으로 추론하라는 뜻이다.

예를 들어 출력이 `(32, 64, 8, 8)`이면 `x.view(-1, 64 * 8 * 8)`은 `(32, 4096)`이 된다.

`view`는 메모리에 연속으로 놓인 텐서의 모양만 바꾸고 데이터를 복사하지 않는다. 연속이 아닌 텐서(`transpose` 직후 등)에는 `view`가 오류를 내므로 `reshape`나 `.contiguous().view(...)`를 쓴다. `nn.Flatten()`을 층으로 넣어 `Sequential` 안에서 같은 일을 하는 방법도 있다.

평탄화 크기를 직접 계산하지 않고 더미 입력 `torch.zeros(1, 3, 32, 32)`을 특징 추출 부분에 통과시켜 출력 `numel()`을 읽으면 `Linear` 입력 차원 실수를 막는다.

<p class="source">근거: cg-04, 10-15쪽(Flatten 및 x.view tensor 동작)</p>

### Dataset과 DataLoader

PyTorch에서 데이터를 모델에 공급하는 표준 구조는 두 단계로 나뉜다.

1. <mark>**Dataset**</mark>: 내장 데이터셋(`torchvision.datasets`)을 쓰거나, `torch.utils.data.Dataset`을 상속해 커스텀 클래스를 만든다. 커스텀 `Dataset`은 세 메서드를 반드시 구현해야 한다.
   - `__init__`: 이미지 경로 목록, 라벨, 전처리 변환(`transform`)을 초기화한다.
   - `__len__`: 전체 데이터 샘플 개수를 반환한다.
   - `__getitem__(idx)`: 인덱스 `idx`에 해당하는 `(이미지 텐서, 라벨)` 한 쌍을 불러와 전처리 후 반환한다.
2. <mark>**DataLoader**</mark>: `Dataset`을 감싸 미니배치 묶기(`batch_size`), 에폭마다 순서 섞기(`shuffle=True`), 병렬 로딩(`num_workers`)을 자동 처리한다.

<p class="source">근거: cg-04, 21-39쪽(Built-in/Custom Dataset, 3개 필수 메서드, DataLoader Pipeline)</p>

### 모델 정의, 학습 루프, 평가 루프

모델은 `nn.Module`을 상속해 `__init__`에서 층을 선언하고 `forward`에서 순전파 경로를 정의한다. 학습과 평가의 표준 흐름은 다음과 같다.

<figure class="viz" data-viz="flow">
<p class="viz-title">그림. PyTorch 학습 루프</p>
<div class="viz-stage">
<ol class="viz-flow">
<li><b>DataLoader</b><span>배치, 셔플</span></li>
<li><b>forward</b><span>모델 통과</span></li>
<li><b>loss</b><span>손실 계산</span></li>
<li><b>backward</b><span>기울기 계산</span></li>
<li><b>step</b><span>가중치 갱신</span></li>
</ol>
</div>
<figcaption>반복마다 optimizer.zero_grad()로 기울기를 비운다. 이미지는 (B, C, H, W) 텐서로 다루고, 완전연결층 앞에서는 x.view(B, -1)로 편다.</figcaption>
</figure>

```python
import torch
import torch.nn as nn

class SmallCNN(nn.Module):
    def __init__(self, num_classes=10):
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv2d(3, 32, kernel_size=3, padding=1),
            nn.ReLU(),
            nn.MaxPool2d(2, 2),          # 32x32 -> 16x16
            nn.Conv2d(32, 64, kernel_size=3, padding=1),
            nn.ReLU(),
            nn.MaxPool2d(2, 2),          # 16x16 -> 8x8
        )
        self.classifier = nn.Linear(64 * 8 * 8, num_classes)

    def forward(self, x):
        x = self.features(x)
        x = x.view(x.size(0), -1)        # (N, 64, 8, 8) -> (N, 4096)
        return self.classifier(x)
```

학습 1스텝은 반드시 <dfn>기울기 초기화 → 순전파 → 손실 계산 → 역전파 → 가중치 갱신</dfn> 순서로 진행한다.

각 줄이 하는 일을 의미로 읽어 두자. `zero_grad`는 이전 배치의 기울기를 지운다. 순전파는 계산 그래프를 만든다. 손실은 정답과의 차이를 숫자 하나로 만든다. `backward`는 그래프를 거슬러 올라가며 모든 파라미터의 $\partial L/\partial w$를 `.grad`에 채운다.

`step`은 옵티마이저 규칙(가장 단순한 SGD는 $w \leftarrow w - \eta \cdot \partial L/\partial w$)으로 파라미터를 바꾼다. 순서가 바뀌면 안 되는 이유는 `step`이 가장 최근 `backward`의 기울기를 쓰기 때문이다.

평가 루프에서 정확도를 세는 형태는 다음과 같다.

```python
model.eval()
correct = total = 0
with torch.no_grad():
    for images, labels in test_loader:
        outputs = model(images)
        preds = outputs.argmax(dim=1)          # 가장 큰 로짓의 클래스
        correct += (preds == labels).sum().item()
        total += labels.size(0)
print(correct / total)
```

| 호출 | 하는 일 | 빠뜨리면 |
|------|---------|----------|
| `model.train()` | Dropout과 BatchNorm을 학습 모드로 | 학습 중 정규화가 동작하지 않음 |
| `model.eval()` | Dropout을 끄고 BN이 저장된 통계 사용 | 평가 결과가 흔들림 |
| `torch.no_grad()` | 기울기 추적 중단 | 메모리 낭비, 속도 저하 |
| `optimizer.zero_grad()` | `.grad` 초기화 | 기울기가 누적되어 발산 |

```python
model.train()
for images, labels in train_loader:
    optimizer.zero_grad()       # 이전 배치의 기울기 누적 제거
    outputs = model(images)     # 순전파 (로짓 출력)
    loss = criterion(outputs, labels)
    loss.backward()             # 역전파로 각 파라미터의 .grad 계산
    optimizer.step()            # 옵티마이저가 파라미터 갱신
```

평가 시에는 `model.eval()`로 드롭아웃을 끄고 배치 정규화가 이동 평균을 쓰게 전환한 뒤, `with torch.no_grad():` 블록 안에서 실행해 기울기 추적 메모리를 절약한다.

<p class="source">근거: cg-04, 40-42쪽(Model Definition, Training Loop, Evaluation and Testing). cg-10 및 cg-11(SimpleCNN 구조와 학습 곡선 분석)</p>

<aside class="supplement">

**보충 설명.** `nn.CrossEntropyLoss()`는 내부에서 `LogSoftmax`와 `NLLLoss`를 함께 계산하므로, 모델의 `forward` 마지막에 `Softmax`를 중복으로 넣지 않고 원시 점수(logits)를 그대로 반환해야 한다.

</aside>

## 풀이 예제

### 예제 1: 텐서 형상 확인(더미 입력 테스트)

<div class="callout callout--ex" data-label="풀이">

입력 이미지 크기가 $32 \times 32 \times 3$이고 배치 크기가 $16$일 때, 위 `SmallCNN`을 통과하는 텐서 형상을 단계별로 추적해 보자.

1. 입력: `(16, 3, 32, 32)`
2. 첫 `Conv2d(3, 32, 3, padding=1)` + `ReLU`: 크기 유지, 채널 32 $\Rightarrow$ `(16, 32, 32, 32)`
3. 첫 `MaxPool2d(2, 2)`: 가로세로 절반 $\Rightarrow$ `(16, 32, 16, 16)`
4. 둘째 `Conv2d(32, 64, 3, padding=1)` + `ReLU`: 크기 유지, 채널 64 $\Rightarrow$ `(16, 64, 16, 16)`
5. 둘째 `MaxPool2d(2, 2)`: 가로세로 절반 $\Rightarrow$ `(16, 64, 8, 8)`
6. `x.view(x.size(0), -1)`: `64 * 8 * 8 = 4096` $\Rightarrow$ `(16, 4096)`
7. `nn.Linear(4096, 10)`: 최종 로짓 `(16, 10)`.

이처럼 `torch.randn(16, 3, 32, 32)` 같은 더미 텐서를 모델에 넣어 출력 형상을 먼저 <mark>검증</mark>하면 `Linear` 입력 차원 불일치 오류를 즉시 잡을 수 있다.

</div>

### 예제 2: 커스텀 Dataset과 학습 곡선 진단

<div class="callout callout--ex" data-label="풀이">

이미지 경로 리스트 `paths`와 정수 라벨 리스트 `labels`가 있을 때 커스텀 `Dataset`의 뼈대와 학습 곡선 해석을 정리하자.

```python
from torch.utils.data import Dataset, DataLoader

class ImageListDataset(Dataset):
    def __init__(self, paths, labels, transform=None):
        self.paths = paths
        self.labels = labels
        self.transform = transform

    def __len__(self):
        return len(self.paths)

    def __getitem__(self, idx):
        img = load_image(self.paths[idx])
        if self.transform:
            img = self.transform(img)
        return img, self.labels[idx]
```

학습 20에폭 후 훈련 정확도가 98%에 도달했는데 검증 정확도가 82%에서 정체되었다면 <mark>**과적합(overfitting)**</mark> 신호다. 이때는 데이터 증강(좌우 반전, 랜덤 크롭), 드롭아웃(Dropout), 가중치 감쇠(weight decay), <mark>학습률</mark> 스케줄러(LR scheduler)를 조합해 일반화 격차를 줄인다.

</div>

### 예제 3: `SmallCNN`의 파라미터 수

<div class="callout callout--ex" data-label="풀이">

`SmallCNN`의 학습 파라미터를 층별로 세어 보자.

1. `Conv2d(3, 32, 3)`: $(3 \cdot 3 \cdot 3 + 1) \cdot 32 = 28 \cdot 32 = 896$.
2. `Conv2d(32, 64, 3)`: $(3 \cdot 3 \cdot 32 + 1) \cdot 64 = 289 \cdot 64 = 18{,}496$.
3. `Linear(4096, 10)`: $(4096 + 1) \cdot 10 = 40{,}970$.
4. 총합 $896 + 18{,}496 + 40{,}970 = 60{,}362$개. ReLU와 풀링은 파라미터가 없다.
5. PyTorch에서는 `sum(p.numel() for p in model.parameters())`로 같은 값을 확인할 수 있다.

</div>

### 예제 4: `zero_grad`를 빼먹었을 때의 수치 추적

<div class="callout callout--ex" data-label="풀이">

단일 파라미터 $w = 1.0$, 손실 $L = 2w$($\partial L / \partial w = 2$), 학습률 $0.1$로 두 번 갱신한다.

1. 올바른 학습: 첫 스텝 $w = 1.0 - 0.1 \cdot 2 = 0.8$. 기울기를 초기화하고 둘째 스텝 $w = 0.8 - 0.1 \cdot 2 = 0.6$.
2. `zero_grad`를 빼면: 첫 스텝의 `.grad = 2`로 $w = 0.8$. 둘째 `backward`는 기울기를 덮어쓰지 않고 더하므로 `.grad = 2 + 2 = 4`이고 $w = 0.8 - 0.1 \cdot 4 = 0.4$.
3. 같은 두 스텝인데 $0.6$과 $0.4$로 달라졌다. 스텝이 늘어날수록 누적된 기울기가 점점 커져 학습이 불안정해진다.

</div>

### 예제 5: 반복 횟수와 학습 곡선 해석

<div class="callout callout--ex" data-label="풀이">

훈련 데이터 $50{,}000$장, 배치 $128$, $20$에폭을 학습한다.

1. 에폭당 반복 수는 $\lceil 50000/128 \rceil = 391$번이다($390 \times 128 = 49{,}920$, 마지막 배치 $80$장).
2. 전체 반복은 $391 \times 20 = 7{,}820$번의 `step`이다.
3. 에폭마다 검증 정확도를 기록해 훈련 정확도가 계속 오르는데 검증 정확도가 내려가기 시작하는 에폭이 과적합의 시작이다. 그 직전 가중치를 저장하는 조기 종료(early stopping)를 쓸 수 있다.

</div>

<p class="source">근거: cg-04, 11쪽(테스트 블록), 28-38쪽(Custom Dataset). cg-11, 2-3쪽(과적합 분석 및 개선 방안)</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- <mark>**`optimizer.zero_grad()` 누락**</mark>: PyTorch는 기본적으로 `.grad`에 기울기를 <mark>**누적**</mark>한다. 매 배치마다 초기화하지 않으면 이전 배치 기울기가 계속 더해져 학습이 발산한다.
- <mark>**`model.eval()`과 `torch.no_grad()` 혼동**</mark>: `model.eval()`은 Dropout과 BatchNorm의 동작 모드만 바꾸고 기울기 계산은 끄지 않는다. 반대로 `torch.no_grad()`는 자동 미분만 끄고 Dropout은 끄지 않는다. 평가 시 둘 다 함께 써야 한다.
- **`CrossEntropyLoss` 앞에 `Softmax` 추가**: `nn.CrossEntropyLoss`가 이미 내부에 `LogSoftmax`를 포함하므로, 모델 끝에 `Softmax`를 넣으면 이중 정규화가 되어 학습이 심각하게 저하된다.
- **테스트 DataLoader에 `shuffle=True` 습관화**: 평가 시 순서를 섞어도 평균 정확도는 같지만, 예측 결과와 원본 파일명이나 혼동 행렬을 대조할 때 순서가 꼬이므로 테스트 `DataLoader`는 `shuffle=False`로 둔다.
- **라벨 자료형 불일치**: `CrossEntropyLoss`의 라벨은 정수(`torch.long`) 클래스 번호여야 한다. 실수형이나 원-핫 벡터를 넣으면 오류가 나거나 의도와 다른 계산이 된다.
- **`Linear` 입력 차원 계산 오류**: 평탄화 크기는 `C * H * W`이다. 풀링과 합성곱으로 줄어든 최종 `H`, `W`로 계산해야 한다. 더미 입력으로 한 번 통과시켜 확인한다.

</div>

<aside class="supplement">

**보충 설명.** 연습 포인트: 커스텀 `Dataset`의 3대 메서드 이름(`__init__`, `__len__`, `__getitem__`), `x.view(-1, ...)`의 `-1` 의미, 그리고 학습 루프 5단계(`zero_grad -> forward -> loss -> backward -> step`)의 순서를 코드 없이도 쓸 수 있게 익혀 둔다.

</aside>

## 핵심 요약

- 합성곱 층 출력 `(N, C, H, W)`는 완전 연결 층에 넣기 전 `view(x.size(0), -1)`로 `(N, C*H*W)`로 평탄화해야 한다.
- 커스텀 `Dataset`은 `__init__`, `__len__`, `__getitem__`을 구현하고, `DataLoader`가 배치 구성과 셔플을 담당한다.
- 학습 루프는 `zero_grad -> forward -> loss -> backward -> step` 순서를 지키며, 평가 시 `model.eval()`과 `torch.no_grad()`를 함께 사용한다.
