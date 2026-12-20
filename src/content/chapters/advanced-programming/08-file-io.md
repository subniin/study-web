---
title: 파일 입출력
subject: advanced-programming
order: 8
summary: fstream으로 텍스트 파일을 읽고 쓰는 방법, get과 put, 열기 실패 처리, 문자 변환으로 암호화하는 예제를 정리한다.
coverage: mixed
sources:
  - { id: ap-01 }
  - { id: ap-02, pages: "1-2" }
  - { id: ap-03 }
---

## 이 단원에서 배울 것

- `ifstream`, `ofstream`, `fstream`으로 파일을 열고 닫고 열기 실패를 검사할 수 있다.
- `>>`, `getline`, `get`, `put`으로 읽기와 쓰기를 구분해 쓸 수 있다.
- 문자 하나씩 읽어 값을 바꿔 다른 파일에 쓰는 변환 프로그램을 작성할 수 있다.

## 핵심 개념

### 파일 스트림

지금까지 사용한 `cin`과 `cout`은 프로그램이 실행되는 동안 키보드와 콘솔에만 연결되어 있어, 프로그램이 종료되면 모든 입력과 결과가 메모리에서 사라진다. 데이터를 디스크에 남기거나 큰 입력 파일을 다루려면 <mark>파일 입출력</mark>이 필요하다.

`<fstream>`은 `<iostream>`과 같은 <mark>스트림 상속</mark>이라, `cin`/`cout`에서 쓴 `<<`, `>>`, `getline`, 상태 검사를 파일 객체에도 그대로 쓴다.

<figure class="viz" data-viz="flow">
<p class="viz-title">그림. 파일 스트림 사용 순서</p>
<div class="viz-stage">
<ol class="viz-flow">
<li><b>열기</b><span>fstream</span></li>
<li><b>확인</b><span>is_open()</span></li>
<li><b>읽기, 쓰기</b><span>읽기, 쓰기</span></li>
<li><b>닫기</b><span>close()</span></li>
</ol>
</div>
<figcaption>열기에 실패하면 경로나 권한을 확인한다. 열기 성공 검사 없이 읽으면 아무것도 읽히지 않는다. 입출력은 ifstream과 ofstream으로 하고 읽기, 쓰기를 쓴다. 닫기는 소멸 시 자동으로도 된다. 입출력은 ifstream과 ofstream으로 하고 읽기, 쓰기를 쓴다. 닫기는 소멸 시 자동으로도 된다. 입출력은 ifstream과 ofstream으로 하고 &gt;&gt;, getline, &lt;&lt;를 쓴다. 닫기는 소멸 시 자동으로도 된다.</figcaption>
</figure>

세 가지 파일 스트림 클래스와 주요 열기 모드(`ios::openmode`)는 다음과 같다.

<div class="callout callout--key" data-label="핵심">

| 클래스 / 모드 | 역할 및 동작 | 기본 모드 및 주의점 |
|---|---|---|
| `ifstream` | 파일에서 <dfn>읽기(input)</dfn> 전용 | 기본 `ios::in`. 파일이 없으면 열기 실패(새로 만들지 않음) |
| `ofstream` | 파일에 쓰기(output) 전용 | 기본 `ios::out \| ios::trunc`. 파일이 없으면 만들고, 있으면 <mark>기존 내용을 지운다(trunc)</mark> |
| `fstream` | 읽기와 쓰기 <dfn>겸용</dfn> | 필요에 따라 `ios::in \| ios::out` 모드를 조합해 지정 |
| `ios::app` | 파일 끝에 <mark>이어 쓰기(append)</mark> | 기존 내용을 두고, 쓰기는 모두 맨 뒤에 붙는다 |
| `ios::binary` | <dfn>이진(binary)</dfn> 모드 | 줄 바꿈 문자 자동 변환(`\r\n` <-> `\n`) 없이 원시 바이트 그대로 처리 |

</div>

```cpp
#include <fstream>
#include <iostream>
using namespace std;

ifstream fin("in.txt");
ofstream fout("out.txt");
if (!fin || !fout) {
    cerr << "파일을 열 수 없습니다" << endl;
    return 1;
}
// 작업 수행 후 스코프 종료 시 소멸자가 자동으로 close() 호출
```

파일 열기는 디스크와 운영체제가 개입하므로 파일 미존재, 경로 오타, 쓰기 권한 부족 등으로 언제든 실패할 수 있다. 스트림 객체는 조건식에서 `!fin`(또는 `!fin.is_open()`)으로 상태를 바로 확인할 수 있으므로 열자마자 실패 검사를 하는 것이 철칙이다.

참고로 오류 메시지는 표준 출력(`cout`)이 아니라 버퍼링 없이 즉시 출력되는 표준 오류 스트림(`cerr`)에 쓰는 것이 관례다. 또한 파일 스트림 역시 RAII 객체이므로 스코프를 벗어나면 소멸자가 버퍼를 비우고 파일을 자동으로 닫아 주지만, 같은 스트림 객체로 다른 파일을 다시 열려면 먼저 `fin.close()`를 호출해야 한다.

<p class="source">근거: ap-01, fstream 헤더 사용 출제 의도와 열기 실패 검사 코드 구간</p>

### 읽기와 쓰기 함수

파일에서 데이터를 읽고 쓰는 방식은 다루는 단위(토큰, 줄, 단일 문자)에 따라 명확히 구분된다.

| 작업 단위 | 읽기 함수 | 쓰기 함수 | 공백·줄 바꿈 처리 특성 |
|---|---|---|---|
| 토큰(단어/숫자) | `fin >> x` | `fout << x` | 공백·탭·줄 바꿈을 구분자로 건너뛰고 형식화 입출력 |
| 한 줄 | `getline(fin, line)` | `fout << line << '\n'` | 공백 포함 `'\n'`까지 읽고, `'\n'`은 소비하되 `line`에 미포함 |
| 단일 문자 | `fin.get(ch)` / `int c = fin.get()` | `fout.put(ch)` | <dfn>공백, 탭, 줄 바꿈까지 1바이트도 빠짐없이</dfn> 원형 그대로 처리 |

여기서 가장 중요한 패턴은 <dfn>반복문 종료 조건</dfn>이다. 초보자가 흔히 작성하는 `while (!fin.eof())`에는 구조적인 버그가 숨어 있다.

```cpp
// 잘못된 패턴: 마지막 문자가 두 번 처리됨!
char ch;
while (!fin.eof()) {
    fin.get(ch);
    fout.put(ch);   // EOF를 읽는 순간에도 이전 ch를 한 번 더 출력!
}

// 올바른 패턴: 읽기 연산의 성공 여부 자체를 조건으로 사용
char ch;
while (fin.get(ch)) {
    fout.put(ch);
}
```

<dfn>왜 `while (!fin.eof())`가 틀릴까?</dfn> 스트림의 <mark>eofbit</mark>는 "마지막 문자를 읽은 순간"이 아니라, 그 다음을 읽으려다 실패한 직후에 켜진다.

따라서 마지막 문자를 읽은 직후에는 아직 `eof()`가 `false`여서 루프에 한 번 더 진입하고, 그 안에서 `fin.get(ch)`가 실패해 `ch`가 바뀌지 않은 채 직전 문자가 중복 출력된다.

반면 `while (fin.get(ch))`나 `while (getline(fin, line))`은 읽기 함수가 돌려주는 스트림 참조의 성공 여부를 즉시 검사하므로, 파일 끝에 도달하는 순간 정확히 멈춘다.

<p class="source">근거: ap-01, get과 put 사용 평가 기준</p>

### 문자 변환과 암호화 예

파일의 공백, 줄 바꿈, 기호 구조를 그대로 유지하면서 문자 단위로 변환(예: 시저 암호화, 대소문자 변환)하려면 토큰 단위의 `>>`가 아니라 `fin.get(ch)`와 `fout.put(...)` 조합을 써야 한다. 컴퓨터 내부에서 `char`는 사실 1바이트 정수(아스키 코드: `'A'=65`, `'a'=97`, `'0'=48`)이므로 정수 덧셈·뺄셈으로 다른 문자로 옮길 수 있다.

```cpp
char ch;
while (fin.get(ch)) {
    fout.put(static_cast<char>(ch + 3));  // 모든 문자 코드에 3을 더함
}
```

이 단순 이동 방식을 실제 프로그램에 적용할 때 따져 봐야 할 설계 선택지가 두 가지 있다.

1. <dfn>전체 문자 이동 vs 알파벳 순환 이동</dfn>:
   - 모든 문자에 `+3`을 더하면 공백(`32 -> 35`, `'#'`)이나 줄 바꿈(`10 -> 13`)까지 바뀌어 줄 구조가 달라진다. 줄 형태를 보존하려면 `if (ch != '\n' && ch != '\r')`처럼 제어 문자를 제외한다.
   - 영문 알파벳만 유지하며 순환시키려면 `0~25` 상대 오프셋으로 바꾼 뒤 나머지 연산을 적용한다. 소문자는 `(ch - 'a' + k) % 26 + 'a'`, 대문자는 `(ch - 'A' + k) % 26 + 'A'`다.
2. <dfn>복호화 시 음수 나머지 주의</dfn>:
   - C++에서 `-2 % 26`은 `24`가 아니라 `-2`다. 키 `k`만큼 되돌릴 때는 `(ch - 'a' - k + 26) % 26 + 'a'`처럼 `+ 26`으로 <mark>음수 나머지</mark>를 막는다. `k`가 26보다 클 수 있으면 먼저 `k %= 26`을 한다.

<p class="source">근거: ap-01, 아스키 코드 값을 바꿔 파일에 저장하는 암호화 문제 구조</p>

<aside class="supplement">

**보충 설명.** 과제는 입력 파일의 모든 문자 코드에 일정한 값을 더해 새 파일에 쓰는 문제다. 아래 예제는 값을 다르게 하고 추가 조건을 붙인 새 문제다.

</aside>

## 풀이 예제

### 예제 1: 줄 수, 단어 수, 글자 수 세기

<div class="callout callout--ex" data-label="풀이">

텍스트 파일 `doc.txt`를 읽어 줄 수와 줄 바꿈을 제외한 총 글자 수를 계산해 보자.

```cpp
#include <fstream>
#include <iostream>
#include <string>
using namespace std;

int main() {
    ifstream fin("doc.txt");
    if (!fin) {
        cerr << "doc.txt 열기 실패\n";
        return 1;
    }
    string line;
    int lines = 0;
    size_t chars = 0;
    while (getline(fin, line)) {
        lines++;
        chars += line.size();
    }
    cout << lines << " " << chars << '\n';
    return 0;
}
```

- 파일 내용이 첫 줄 `ab`, 둘째 줄 `cde`라고 하자.
- 1회차 `getline`: `line = "ab"` (`lines = 1`, `chars = 2`). 끝의 `'\n'`은 `line`에 들어가지 않는다.
- 2회차 `getline`: `line = "cde"` (`lines = 2`, `chars = 5`).
- 3회차 `getline`: 파일 끝(EOF)에 도달해 실패 → 루프 즉시 종료.
- 출력은 `2 5`다.

</div>

### 예제 2: 대소문자 보존 시저 암호화 및 복호화

<div class="callout callout--ex" data-label="풀이">

알파벳 대·소문자만 각각 5칸씩 순환 이동하고, 공백·숫자·줄 바꿈은 그대로 두는 변환기다.

```cpp
#include <fstream>
#include <iostream>
using namespace std;

char shiftChar(char ch, int key) {
    int k = ((key % 26) + 26) % 26;  // 음수 키(복호화)도 0~25로 정규화
    if (ch >= 'a' && ch <= 'z') return static_cast<char>((ch - 'a' + k) % 26 + 'a');
    if (ch >= 'A' && ch <= 'Z') return static_cast<char>((ch - 'A' + k) % 26 + 'A');
    return ch;
}

int main() {
    ifstream fin("plain.txt");
    ofstream fout("cipher.txt");
    if (!fin || !fout) return 1;

    char ch;
    while (fin.get(ch)) {
        fout.put(shiftChar(ch, 5));
    }
    return 0;
}
```

입력 `"Hello, xyz 123!"`을 추적해 보자.

- `'H'`(7) + 5 = 12 → `'M'`, `'e'` → `'j'`, `'l'` → `'q'`, `'o'` → `'t'`.
- `'x'`(23) + 5 = 28 → `28 % 26 = 2` → `'c'`, `'y'` → `'d'`, `'z'` → `'e'`.
- `','`, 공백, `'1'`, `'2'`, `'3'`, `'!'`는 알파벳 범위 밖이므로 원형 유지.
- 결과: `"Mjqqt, cde 123!"`. 같은 `shiftChar(ch, -5)`를 호출하면 `((-5 % 26) + 26) % 26 = 21`이 되어 정확히 원문으로 복호화된다.

</div>

### 예제 3: 로그 파일 이어 쓰기 (`ios::app`)

<div class="callout callout--ex" data-label="풀이">

```cpp
ofstream log("log.txt", ios::app);
if (!log) {
    cerr << "로그 파일 열기 실패\n";
    return 1;
}
log << "[INFO] 작업 완료\n";
```

- 프로그램을 3번 실행하면 `log.txt` 안에 `[INFO] 작업 완료`가 3줄 누적된다.
- 만약 `ios::app` 없이 `ofstream log("log.txt");`로 열었다면 매 실행마다 기존 파일 내용이 먼저 비워져(truncate) 마지막 1줄만 남는다.

</div>

<p class="source">근거: ap-01, 입력 파일을 읽어 변환 후 다른 파일에 쓰는 유형</p>

## 자주 틀리는 부분

<div class="callout callout--warn" data-label="주의">

- **열기 실패 무시 및 상대 경로 착각**: `if (!fin)` 검사를 생략하면 파일이 없어도 프로그램이 오류 없이 빈 결과를 내고 끝나 버린다. 또한 `"in.txt"` 같은 상대 경로는 소스 파일 위치가 아니라 **프로그램이 실행되는 현재 작업 디렉터리(working directory)** 기준이라는 점을 확인해야 한다.
- **`while (!fin.eof())`**: 마지막 읽기가 실패하기 전까지 `eof()`가 거짓이라, 마지막 데이터가 한 번 더 처리된다. 조건은 <mark>읽기 연산의 성공</mark>으로 쓴다. 항상 `while (fin.get(ch))`, `while (getline(fin, line))`, `while (fin >> x)` 형태로 작성한다.
- **`ofstream`의 기본 덮어쓰기**: 기본 모드가 `ios::trunc`이므로 기존 데이터 뒤에 붙이려면 반드시 `ios::app`을 지정한다.
- **`char` 오버플로와 부호 문제**: `signed char` 범위는 `-128 ~ 127`이다. 아스키 코드 125(`'}'`)에 5를 더하면 `130`이 아니라 음수로 래핑될 수 있다. 알파벳 변환은 나머지 연산을 쓰고, 원시 바이트 처리나 `EOF(-1)` 비교가 필요할 때는 `int c = fin.get();`처럼 `int`로 받아야 `EOF`와 유효 바이트 `0xFF`가 충돌하지 않는다.
- **같은 파일로 입출력 동시 열기**: `ifstream fin("data.txt"); ofstream fout("data.txt");`처럼 같은 파일을 동시에 열면 `fout`이 열리는 순간 `data.txt`의 내용이 0바이트로 지워져 `fin`이 아무것도 읽지 못한다. 항상 다른 출력 파일(`out.txt`)에 쓴 뒤 필요하면 파일 이름을 교체한다.

</div>

<aside class="supplement">

**보충 설명.** 이진 파일은 `ios::binary`로 열고 `read`와 `write`로 바이트 덩어리를 다룬다. 텍스트 모드에서는 운영체제에 따라 줄 바꿈이 변환될 수 있다.

</aside>

## 핵심 요약

- `<fstream>`의 `ifstream`, `ofstream`, `fstream`으로 파일을 다루며, 열기 직후 `if (!fin)`으로 실패 여부를 반드시 확인하고 이어 쓰기는 `ios::app`을 사용한다.
- 읽기 단위에 따라 `>>`(토큰), `getline`(한 줄), `get`/`put`(공백과 줄 바꿈까지 한 글자)을 가른다. 반복 조건은 `!eof()`가 아니라 <mark>읽기가 성공했는지</mark>로 쓴다.
- 문자 암호화·변환은 `while (fin.get(ch))`로 읽어 아스키 코드 연산이나 모듈러 순환을 적용한 뒤 `fout.put(...)`으로 새 파일에 기록한다.
