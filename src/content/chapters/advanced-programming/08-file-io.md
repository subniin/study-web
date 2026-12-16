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

`<fstream>`을 포함하면 파일 입출력도 `cin`과 `cout`처럼 스트림으로 한다.

![C++ fstream 파일 스트림(ifstream, ofstream) 열기·검사·읽기/쓰기·닫기 파이프라인](../../../assets/chapters/advanced-programming/08-file-io.svg)

- `ifstream`: 읽기 전용. `ofstream`: 쓰기 전용(기존 내용을 지움). `fstream`: 읽기와 쓰기 겸용.
- 열기 모드: `ios::app`(끝에 이어 쓰기), `ios::binary`(이진), `ios::in`, `ios::out`를 `|`로 합친다.
- 스트림은 객체가 소멸될 때 자동으로 닫히지만 `close()`로 명시해도 된다.

```cpp
#include <fstream>
ifstream fin("in.txt");
ofstream fout("out.txt");
if (!fin || !fout) {
    cerr << "파일을 열 수 없습니다" << endl;
    return 1;
}
```

파일이 없거나 권한이 없으면 열기에 실패하므로 반드시 검사한다. 스트림 객체를 조건식에 쓰면 정상 상태일 때만 참이다.

<p class="source">근거: ap-01, fstream 헤더 사용 출제 의도와 열기 실패 검사 코드 구간</p>

### 읽기와 쓰기 함수

- `fin >> x`: 공백 단위로 읽는다. `getline(fin, line)`은 한 줄을 읽는다.
- `fin.get(ch)` 또는 `int c = fin.get()`: 공백과 줄 바꿈을 포함해 문자 하나를 읽는다. 파일 끝이면 `EOF`이다.
- `fout.put(ch)`: 문자 하나를 쓴다. `fout << x`로 서식 출력도 된다.
- 읽기 반복: `while (fin.get(ch)) { ... }` 또는 `while (getline(fin, line))`처럼 읽기 연산의 성공 여부를 조건으로 쓴다. `while (!fin.eof())`는 마지막에 한 번 더 도는 오류를 낳는다.

<p class="source">근거: ap-01, get과 put 사용 평가 기준</p>

### 문자 변환과 암호화 예

각 문자에 일정한 값을 더해 다른 문자로 바꾸는 시저 방식의 암호화는 문자를 읽어 코드 값을 바꾼 뒤 쓰는 구조다.

```cpp
char ch;
while (fin.get(ch)) {
    fout.put(ch + 3);       // 문자 코드에 3을 더함
}
```

복호화는 같은 값을 빼면 된다. 줄 바꿈 문자도 변환되므로 필요하면 `if (ch != '\n')` 조건으로 제외한다. 글자를 알파벳 안에서만 돌리려면 `(ch - 'a' + k) % 26 + 'a'`를 쓴다.

<p class="source">근거: ap-01, 아스키 코드 값을 바꿔 파일에 저장하는 암호화 문제 구조</p>

<aside class="supplement">

**보충 설명.** 과제는 입력 파일의 모든 문자 코드에 일정한 값을 더해 새 파일에 쓰는 문제다. 아래 예제는 값을 다르게 하고 추가 조건을 붙인 새 문제다.

</aside>

## 풀이 예제

### 예제 1: 줄 수와 글자 수 세기

```cpp
ifstream fin("doc.txt");
string line;
int lines = 0, chars = 0;
while (getline(fin, line)) {
    lines++;
    chars += line.size();
}
cout << lines << " " << chars;
```

파일 내용이 `ab` 줄과 `cde` 줄 두 줄이면 `2 5`가 출력된다. 줄 바꿈 문자는 `getline`이 읽고 버리므로 글자 수에 포함되지 않는다.

### 예제 2: 알파벳 시저 암호

```cpp
char ch;
while (fin.get(ch)) {
    if (ch >= 'a' && ch <= 'z') ch = (ch - 'a' + 5) % 26 + 'a';
    fout.put(ch);
}
```

`xyz`는 `x -> c`, `y -> d`, `z -> e`가 되어 `cde`로 변환되며 알파벳 밖의 문자는 그대로 유지된다.

### 예제 3: 이어 쓰기

`ofstream log("log.txt", ios::app);`으로 열면 실행할 때마다 기존 내용 뒤에 줄이 추가된다. 모드를 주지 않으면 열 때마다 파일이 비워진다.

<p class="source">근거: ap-01, 입력 파일을 읽어 변환 후 다른 파일에 쓰는 유형</p>

## 자주 틀리는 부분

- **열기 실패 무시**: 경로나 파일명이 틀려도 프로그램이 조용히 아무것도 안 한다. 실행 디렉터리 기준 상대 경로라는 점도 확인한다.
- **`eof()` 반복 조건**: 읽기 시도 후에야 참이 되므로 마지막에 쓰레기 값을 한 번 더 처리한다.
- **`ofstream`의 덮어쓰기**: 기본 모드는 기존 내용을 삭제한다. 이어 쓰기는 `ios::app`.
- **`char`에 더하기**: 값이 범위를 넘으면 의도치 않은 문자가 나온다. 필요하면 나머지 연산으로 돌린다.
- **같은 파일을 읽고 쓰기**: 입력과 출력 파일을 같은 이름으로 열면 입력이 지워진다.

<aside class="supplement">

**보충 설명.** 이진 파일은 `ios::binary`로 열고 `read`와 `write`로 바이트 덩어리를 다룬다. 텍스트 모드에서는 운영체제에 따라 줄 바꿈이 변환될 수 있다.

</aside>

## 핵심 요약

- 파일 스트림은 `ifstream`, `ofstream`, `fstream`이며 열기 실패를 항상 검사한다.
- 읽기는 `>>`, `getline`, `get`을, 쓰기는 `<<`, `put`을 상황에 맞게 쓰고 반복 조건은 읽기 성공 여부로 쓴다.
- 문자 단위 변환은 `get`으로 읽어 코드를 바꾼 뒤 `put`으로 쓰는 구조다.

