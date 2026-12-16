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

따라서 합성곱 블록 끝에서 `x = x.view(x.size(0), -1)` 또는 `x = x.view(-1, C * H * W)`를 호출해 각 이미지를 1차원 벡터로 펼쳐야 한다. 여기서 `-1`은 전체 원소 수에 맞춰 배치 차원을 PyTorch가 자동으로 추론하라는 뜻이다. 예를 들어 출력이 `(32, 64, 8, 8)`이면 `x.view(-1, 64 * 8 * 8)`은 `(32, 4096)`이 된다.

<p class="source">근거: cg-04, 10-15쪽(Flatten 및 x.view tensor 동작)</p>

### Dataset과 DataLoader

PyTorch에서 데이터를 모델에 공급하는 표준 구조는 두 단계로 나뉜다.

1. **Dataset**: 내장 데이터셋(`torchvision.datasets`)을 쓰거나, `torch.utils.data.Dataset`을 상속해 커스텀 클래스를 만든다. 커스텀 `Dataset`은 세 메서드를 반드시 구현해야 한다.
   - `__init__`: 이미지 경로 목록, 라벨, 전처리 변환(`transform`)을 초기화한다.
   - `__len__`: 전체 데이터 샘플 개수를 반환한다.
   - `__getitem__(idx)`: 인덱스 `idx`에 해당하는 `(이미지 텐서, 라벨)` 한 쌍을 불러와 전처리 후 반환한다.
2. **DataLoader**: `Dataset`을 감싸 미니배치 묶기(`batch_size`), 에폭마다 순서 섞기(`shuffle=True`), 병렬 로딩(`num_workers`)을 자동 처리한다.

<p class="source">근거: cg-04, 21-39쪽(Built-in/Custom Dataset, 3개 필수 메서드, DataLoader Pipeline)</p>

### 모델 정의, 학습 루프, 평가 루프

모델은 `nn.Module`을 상속해 `__init__`에서 층을 선언하고 `forward`에서 순전파 경로를 정의한다. 학습과 평가의 표준 흐름은 다음과 같다.

![PyTorch Dataset -> DataLoader -> nn.Module -> 5단계 학습 루프(zero_grad, forward, loss, backward, step)](../../../assets/chapters/computer-graphics/05-pytorch-data-model.svg)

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

학습 1스텝은 반드시 **기울기 초기화 -> 순전파 -> 손실 계산 -> 역전파 -> 가중치 갱신** 순서로 진행한다.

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

**보충 설명.** `nn.CrossEntropyLoss()`는 내부에서 `LogSoftmax`와 `NLLLoss`를 함께 수행하므로, 모델의 `forward` 마지막에 `Softmax`를 중복으로 넣지 않고 원시 점수(logits)를 그대로 반환해야 한다.

</aside>

## 풀이 예제

### 예제 1: 텐서 형상 확인(더미 입력 테스트)

입력 이미지 크기가 $32 \times 32 \times 3$이고 배치 크기가 $16$일 때, 위 `SmallCNN`을 통과하는 텐서 형상을 단계별로 추적해 보자.

1. 입력: `(16, 3, 32, 32)`
2. 첫 `Conv2d(3, 32, 3, padding=1)` + `ReLU`: 크기 유지, 채널 32 $\Rightarrow$ `(16, 32, 32, 32)`
3. 첫 `MaxPool2d(2, 2)`: 가로세로 절반 $\Rightarrow$ `(16, 32, 16, 16)`
4. 둘째 `Conv2d(32, 64, 3, padding=1)` + `ReLU`: 크기 유지, 채널 64 $\Rightarrow$ `(16, 64, 16, 16)`
5. 둘째 `MaxPool2d(2, 2)`: 가로세로 절반 $\Rightarrow$ `(16, 64, 8, 8)`
6. `x.view(x.size(0), -1)`: `64 * 8 * 8 = 4096` $\Rightarrow$ `(16, 4096)`
7. `nn.Linear(4096, 10)`: 최종 로짓 `(16, 10)`.

이처럼 `torch.randn(16, 3, 32, 32)` 같은 더미 텐서를 모델에 넣어 출력 형상을 먼저 검증하면 `Linear` 입력 차원 불일치 오류를 즉시 잡을 수 있다.

### 예제 2: 커스텀 Dataset과 학습 곡선 진단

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

학습 20에폭 후 훈련 정확도가 98%에 도달했는데 검증 정확도가 82%에서 정체되었다면 **과적합(overfitting)** 신호다. 이때는 데이터 증강(좌우 반전, 랜덤 크롭), 드롭아웃(Dropout), 가중치 감쇠(weight decay), 학습률 스케줄러(LR scheduler)를 조합해 일반화 격차를 줄인다.

<p class="source">근거: cg-04, 11쪽(테스트 블록), 28-38쪽(Custom Dataset). cg-11, 2-3쪽(과적합 분석 및 개선 방안)</p>

## 자주 틀리는 부분

- **`optimizer.zero_grad()` 누락**: PyTorch는 기본적으로 `.grad`에 기울기를 **누적**한다. 매 배치마다 초기화하지 않으면 이전 배치 기울기가 계속 더해져 학습이 발산한다.
- **`model.eval()`과 `torch.no_grad()` 혼동**: `model.eval()`은 Dropout과 BatchNorm의 동작 모드만 바꾸고 기울기 계산은 끄지 않는다. 반대로 `torch.no_grad()`는 자동 미분만 끄고 Dropout은 끄지 않는다. 평가 시 둘 다 함께 써야 한다.
- **`CrossEntropyLoss` 앞에 `Softmax` 추가**: `nn.CrossEntropyLoss`가 이미 내부에 `LogSoftmax`를 포함하므로, 모델 끝에 `Softmax`를 넣으면 이중 정규화가 되어 학습이 심각하게 저하된다.
- **테스트 DataLoader에 `shuffle=True` 습관화**: 평가 시 순서를 섞어도 평균 정확도는 같지만, 예측 결과와 원본 파일명이나 혼동 행렬을 대조할 때 순서가 꼬이므로 테스트 `DataLoader`는 `shuffle=False`로 둔다.

<aside class="supplement">

**보충 설명.** 연습 포인트: 커스텀 `Dataset`의 3대 메서드 이름(`__init__`, `__len__`, `__getitem__`), `x.view(-1, ...)`의 `-1` 의미, 그리고 학습 루프 5단계(`zero_grad -> forward -> loss -> backward -> step`)의 순서를 코드 없이도 쓸 수 있게 익혀 둔다.

</aside>

## 핵심 요약

- 합성곱 층 출력 `(N, C, H, W)`는 완전 연결 층에 넣기 전 `view(x.size(0), -1)`로 `(N, C*H*W)`로 평탄화해야 한다.
- 커스텀 `Dataset`은 `__init__`, `__len__`, `__getitem__`을 구현하고, `DataLoader`가 배치 구성과 셔플을 담당한다.
- 학습 루프는 `zero_grad -> forward -> loss -> backward -> step` 순서를 지키며, 평가 시 `model.eval()`과 `torch.no_grad()`를 함께 사용한다.

