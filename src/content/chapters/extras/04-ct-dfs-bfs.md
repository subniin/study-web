---
title: "코딩 테스트: DFS/BFS"
subject: extras
order: 4
summary: 스택, 큐, 재귀의 쓰임과 인접 리스트 그래프 탐색, 격자 영역 개수 세기와 BFS 최단 거리를 정리한다.
coverage: mixed
sources:
  - { id: ext-01 }
---

## 이 단원에서 배울 것

- 스택, 큐, 재귀 함수의 동작 방식과 파이썬 구현(`list`, `deque`)을 설명할 수 있다.
- 그래프를 인접 리스트로 저장하고 DFS와 BFS의 방문 순서를 구할 수 있다.
- 격자에서 연결된 영역의 개수 세기와 BFS 최단 거리 문제를 풀 수 있다.

## 핵심 개념

### 자료구조 준비

- 스택(LIFO): 파이썬 리스트의 `append`, `pop`. 재귀 함수는 호출 스택을 쓰는 스택 구조다.
- 큐(FIFO): `collections.deque`의 `append`, `popleft`.
- 그래프: 노드와 간선. 인접 리스트(`graph[u]`에 이웃 목록)가 메모리와 속도 면에서 일반적이다. 노드 번호가 1부터면 크기를 `N + 1`로 만든다.

```python
n = 5
graph = [[] for _ in range(n + 1)]
for u, v in [(1, 2), (1, 3), (2, 4), (3, 4), (4, 5)]:
    graph[u].append(v)
    graph[v].append(u)               # 무방향이면 양쪽에 저장
```

<p class="source">근거: ext-01, 스택, 큐, 재귀 함수와 그래프 표현 단원</p>

### DFS

DFS는 한 경로를 끝까지 들어간 뒤 돌아와 다른 경로를 본다. 방문 여부를 기록하는 `visited`가 핵심이다.

```python
def dfs(u, graph, visited):
    visited[u] = True
    print(u, end=' ')
    for v in sorted(graph[u]):        # 번호 작은 이웃부터
        if not visited[v]:
            dfs(v, graph, visited)
```

시간은 인접 리스트에서 `O(V + E)`이다. 깊이가 큰 그래프는 재귀 한도를 넘을 수 있으므로 명시적 스택으로 바꾸거나 `sys.setrecursionlimit`을 키운다.

### BFS

BFS는 시작점에서 가까운 노드부터 방문한다. 큐에서 꺼낸 노드의 방문하지 않은 이웃을 큐에 넣는다. 가중치가 없는(또는 모두 같은) 그래프에서 최소 간선 수를 구한다.

```python
from collections import deque

def bfs(start, graph):
    dist = {start: 0}
    q = deque([start])
    while q:
        u = q.popleft()
        for v in sorted(graph[u]):
            if v not in dist:          # 방문 표시를 큐에 넣을 때 한다
                dist[v] = dist[u] + 1
                q.append(v)
    return dist
```

방문 표시를 큐에 넣는 시점에 해야 같은 노드가 중복으로 큐에 들어가지 않는다. 시간은 `O(V + E)`이다.

<p class="source">근거: ext-01, DFS와 BFS 알고리즘 동작과 구현 단원</p>

### 격자 문제

격자를 그래프로 보면 칸이 노드, 상하좌우로 인접한 칸이 간선이다. 연결된 영역의 개수는 방문하지 않은 해당 칸을 만날 때마다 DFS나 BFS로 영역을 모두 지우고 카운트를 1 늘리는 방식이다. 최단 거리는 BFS로 `dist` 배열을 채운다.

![코딩 테스트 DFS(재귀·스택, 연결요소/백트래킹) vs BFS(큐, 최단거리/레벨) 템플릿 비교](../../../assets/chapters/extras/04-ct-dfs-bfs.svg)

```python
def count_regions(g):                 # g는 '#'과 '.'의 문자열 리스트
    n, m = len(g), len(g[0])
    seen = [[False] * m for _ in range(n)]
    def dfs(r, c):
        if not (0 <= r < n and 0 <= c < m): return
        if seen[r][c] or g[r][c] != '#': return
        seen[r][c] = True
        for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):
            dfs(r + dr, c + dc)
    cnt = 0
    for r in range(n):
        for c in range(m):
            if g[r][c] == '#' and not seen[r][c]:
                dfs(r, c); cnt += 1
    return cnt
```

<p class="source">근거: ext-01, 격자 형태의 DFS와 BFS 활용 문제 유형</p>

<aside class="supplement">

**보충 설명.** 아래 예제의 그래프와 격자는 모두 새로 만들었다.

</aside>

## 풀이 예제

### 예제 1: 방문 순서

간선 `1-2, 1-3, 2-4, 3-4, 4-5`, 시작 1, 번호 작은 이웃부터이다.

1. DFS: 1 -> 2 -> 4(2의 이웃 1, 4 중 4) -> 3(4의 이웃 2, 3, 5 중 3) -> 5. 순서 `1 2 4 3 5`.
2. BFS: 1, 이웃 2와 3, 그다음 4, 그다음 5. 순서 `1 2 3 4 5`. 거리는 1:0, 2:1, 3:1, 4:2, 5:3이다.

### 예제 2: 영역 개수

```
##..#
#...#
..#..
```

연결된 `#` 영역은 왼쪽 위 3칸, 오른쪽 위 2칸, 가운데 아래 1칸으로 3개이다.

### 예제 3: 미로 최단 거리

```
S.#
..#
#.E
```

`S`(0,0)에서 `E`(2,2)까지 상하좌우, 벽 `#` 통과 불가이다. BFS 거리는 `(0,0)=0`, `(0,1)=1`, `(1,0)=1`, `(1,1)=2`, `(2,1)=3`, `(2,2)=4`이므로 최단 거리는 4이다.

<aside class="supplement">

**보충 설명.** 위 예제의 수치와 문장은 모두 새로 만든 것이다.

</aside>

## 자주 틀리는 부분

- **방문 표시 시점**: BFS는 큐에 넣을 때 표시하지 않으면 중복 삽입으로 느려지거나 거리가 틀린다.
- **무방향 간선 한쪽만 저장**: 양쪽에 추가해야 한다.
- **격자 범위 검사 누락**: 상하좌우 이웃 계산 직후 범위부터 확인한다.
- **재귀 깊이 제한**: 노드가 많으면 DFS 재귀가 한도를 넘는다.
- **`list.pop(0)`을 큐로 사용**: `O(N)`이라 느리다. `deque`를 쓴다.

<aside class="supplement">

**보충 설명.** 최단 거리가 필요하면 BFS, 모든 경로나 연결 요소 탐색이면 DFS가 보통 자연스럽다. 가중치가 다른 그래프는 다익스트라(8단원)를 쓴다.

</aside>

## 핵심 요약

- DFS는 스택(재귀), BFS는 큐를 쓰며 둘 다 인접 리스트에서 `O(V + E)`이다.
- 격자는 칸을 노드로 보고 영역 개수는 DFS, 최단 거리는 BFS로 구한다.
- `visited` 표시 시점과 범위 검사가 정확성의 핵심이다.

