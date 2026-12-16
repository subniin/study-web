---
title: C++ 입출력과 제어문
subject: advanced-programming
order: 1
summary: cin과 cout을 이용한 표준 입출력, C 문자열 비교, 조건문과 반복문을 새 예제로 정리한다.
coverage: mixed
sources:
  - { id: ap-08 }
---

## 이 단원에서 배울 것

- `cout`, `cin`, `endl`과 `using namespace std;`의 의미를 설명할 수 있다.
- `if`, `switch`, `for`, `while`, `do-while`과 `break`, `continue`를 상황에 맞게 고를 수 있다.
- C 문자열(`char` 배열)을 `strcmp`로 비교하고 입력 오류를 처리하는 반복 입력 프로그램을 작성할 수 있다.

## 핵심 개념

### 표준 입출력

C++의 입출력은 스트림이다. `<iostream>`을 포함하면 표준 출력 `cout`, 표준 입력 `cin`을 쓴다.

![C++ 표준 입출력 스트림(cin/cout) 파이프라인과 제어문(if/switch/for/while) 및 C 문자열 비교 주의점](../../../assets/chapters/advanced-programming/01-cpp-io-control.svg)

```cpp
#include <iostream>
using namespace std;

int main() {
    int age;
    cout << "나이를 입력하세요: ";
    cin >> age;
    cout << "내년에는 " << age + 1 << "살입니다." << endl;
    return 0;
}
```

- `<<`는 값을 스트림으로 보내는 삽입 연산자이고 `>>`는 스트림에서 값을 꺼내는 추출 연산자다. 연달아 이어 쓸 수 있다.
- `endl`은 줄 바꿈 후 버퍼를 비운다. 줄 바꿈만 필요하면 `'\n'`이 가볍다.
- `cin >> x`는 공백, 탭, 줄 바꿈을 구분자로 건너뛰고 읽는다. 형식이 맞지 않으면 스트림이 실패 상태가 되어 이후 입력이 모두 무시된다.
- `using namespace std;`는 표준 이름을 `std::` 없이 쓰게 한다. 큰 프로젝트의 헤더에서는 이름 충돌 위험 때문에 피한다.

<p class="source">근거: ap-08, 표준 입출력 연습 과제의 출제 의도</p>

### 제어문

- 조건문: `if / else if / else`, 정수 값 분기는 `switch`(각 `case` 끝에 `break`).
- 반복문: 횟수를 알면 `for`, 조건만 알면 `while`, 최소 한 번 실행하려면 `do-while`.
- `break`는 가장 안쪽 반복이나 `switch`를 끝내고 `continue`는 현재 반복의 나머지를 건너뛴다.

```cpp
int n, sum = 0;
cin >> n;
for (int i = 1; i <= n; i++) {
    if (i % 3 == 0) continue;   // 3의 배수는 건너뜀
    sum += i;
}
```

<p class="source">근거: ap-08, 조건문과 반복문 사용 평가 기준</p>

### C 문자열 비교

`char` 배열 문자열은 `==`로 비교하면 내용이 아니라 주소를 비교한다. `<cstring>`의 `strcmp(a, b)`를 쓰며 같으면 0을 돌려준다.

```cpp
#include <cstring>
char cmd[50];
cin >> cmd;
if (strcmp(cmd, "stop") == 0) { /* 같은 문자열 */ }
```

배열 크기를 넘는 입력은 버퍼 오버런이므로 `cin >> setw(50) >> cmd` 처럼 폭을 제한하거나 `string` 클래스를 쓰는 편이 안전하다(다음 단원).

<p class="source">근거: ap-08, strcmp 사용 평가 기준</p>

<aside class="supplement">

**보충 설명.** 아래 예제는 새로 만든 문제다. 과제는 특정 문자열을 입력할 때까지 반복하는 구조를 평가하며, 여기서는 그 구조만 다른 주제로 옮겼다.

</aside>

## 풀이 예제

### 예제 1: 입력이 올 때까지 반복

"quit"을 입력하면 끝나고, 그 전에는 입력 횟수를 센다.

```cpp
#include <iostream>
#include <cstring>
using namespace std;

int main() {
    char word[50];
    int count = 0;
    while (true) {
        cout << "단어: ";
        cin >> word;
        if (strcmp(word, "quit") == 0) break;
        count++;
    }
    cout << "입력한 단어는 " << count << "개" << endl;
    return 0;
}
```

`apple`, `kiwi`, `quit`을 입력하면 마지막 `quit`은 세지 않고 `2개`를 출력한다.

### 예제 2: 구구단 일부

```cpp
for (int i = 1; i <= 9; i++) {
    if (i == 5) continue;
    cout << 7 << " x " << i << " = " << 7 * i << '\n';
}
```

`i == 5`일 때는 `7 x 5 = 35` 줄만 건너뛰고 나머지 8줄을 출력한다.

### 예제 3: 입력 범위 검사

```cpp
int n;
cin >> n;
if (n < 1 || n > 10) { cout << "입력 오류" << endl; return 1; }
```

`n`이 0, 11, -3이면 오류를 출력하고 종료하며 5이면 통과한다.

<p class="source">근거: ap-08, 입력 조건 검사와 반복 입력 유형</p>

## 자주 틀리는 부분

- **`switch`의 `break` 누락**: 다음 `case`까지 계속 실행(fall-through)된다.
- **`=`와 `==` 혼동**: `if (x = 3)`은 대입이라 항상 참이다.
- **`char` 배열 `==` 비교**: 내용이 같아도 거짓이다. `strcmp`를 쓴다.
- **`cin` 실패 후 재사용**: 숫자 자리에 문자를 넣으면 실패 상태가 되고 버퍼에 남은 입력이 다음 읽기를 막는다. `cin.clear()`와 `cin.ignore()`가 필요하다.
- **정수 나눗셈**: `7 / 2`는 3이다. 실수로 나누려면 피연산자 하나를 `double`로 만든다.

<aside class="supplement">

**보충 설명.** `cin >> n` 직후 `getline`을 쓰면 남아 있는 줄 바꿈을 먼저 읽어 빈 줄이 입력된다. 그 사이에 `cin.ignore()`를 넣는다.

</aside>

## 핵심 요약

- `cout <<`와 `cin >>`로 스트림 입출력을 하며 입력 실패 시 스트림 상태를 확인한다.
- 횟수가 정해지면 `for`, 조건 기반이면 `while`, 최소 한 번은 `do-while`을 쓴다.
- C 문자열은 `strcmp`로 비교하고 길이 제한을 신경 쓴다.

