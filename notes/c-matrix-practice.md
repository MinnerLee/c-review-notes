# C 语言二维数组与动态字符串实训

## 二维数组与动态字符串实训

整理自二维数组课程练习笔记。题号为该题集内的编号，遇到同号题时按题名辨认。题意为摘要，下面的手算均为讲义示例。

| 复习顺序 | 练习 | 方法 |
| --- | --- | --- |
| 先学输入和排序 | [7-14 定长字符串](#matrix-7-14)、[7-15 动态字符串](#matrix-7-15) | 从数组元素类型推导 qsort 比较器 |
| 再学坐标与窗口 | [7-13 九宫格](#matrix-7-13)、[7-16 求极值](#matrix-7-16)、[7-19 着陆区](#matrix-7-19) | 查表移动、严格更新、按行优先枚举 |
| 练边框与同步更新 | [7-17 螺旋](#matrix-7-17)、[7-18 生命游戏](#matrix-7-18)、[7-20 同心层](#matrix-7-20)、[7-21 密钥](#matrix-7-21) | 收缩边界、双缓冲、确定写入顺序 |
| 最后练多阶段模拟 | [7-22 航段](#matrix-7-22)、[7-23 增强器](#matrix-7-23)、[7-24 区间加法](#matrix-7-24)、[7-25 五点平滑](#matrix-7-25) | 访问、累加和后处理按阶段执行 |

[在自测中筛选本专题](../docs/exam.html?source=matrix-practice)

<a name="matrix-7-13"></a>

### 7-13 九宫格密码

- **题意** 在 3×3 九宫格点阵中，`(0, 0)` 到 `(2, 2)` 依次代表数字 `1` 到 `9`。第一行输入起点坐标 `(r, c)`，第二行输入长度最长为 `8` 的方向串（仅含 `'1'`–`'9'` 且不含 `'5'`，对应数字小键盘的 8 个方向：`1` 左下、`2` 下、`3` 右下、`4` 左、`6` 右、`7` 左上、`8` 上、`9` 右上）。输出该路径对应的密码数字串。
- **解法** 方向字符减 `'0'` 得到查表下标。每次先移动，再把当前格换成数字。
- **手算** 从 `(1,1)` 出发，方向串 `68` 先向右到 `(1,2)`，再向上到 `(0,2)`，输出 `563`。
- **检查** 行号向下增大。初始格也要输出。程序沿用附件示例的有效路径假设。方向串长为 `L`，时间 `O(L)`。

[在自测页做本题](../docs/exam.html?question=matrix-7-13)

```c
#include <stdio.h>

int main(void) {
    int r, c;
    scanf("%d %d", &r, &c);

    int dr[10] = {0,  1, 1, 1,  0, 0, 0, -1, -1, -1};
    int dc[10] = {0, -1, 0, 1, -1, 0, 1, -1,  0,  1};

    char s[15] = "";
    scanf("%8s", s);

    printf("%d", r * 3 + c + 1);
    for (int i = 0; s[i] != '\0'; i++) {
        int d = s[i] - '0';
        r += dr[d];
        c += dc[d];
        printf("%d", r * 3 + c + 1);
    }
    putchar('\n');

    return 0;
}
```

<a name="matrix-7-14"></a>

### 7-14 字符串排序（定长行）

- **题意** 输入若干行只包含大小写字母的字符串（个数不超过 `100`，长度不超过 `20`），以 `"end"` 结束。按字典序升序输出所有字符串（`"end"` 不输出），每行一个。
- **解法** 先数出哨兵前的有效行数，再按 `sizeof s[0]` 排整行。比较器收到的是一整行字符数组的地址，可以从首字节直接比较。
- **手算** 依次读入 `Zoo`、`ab`、`a`、`end`，输出 `Zoo`、`a`、`ab`，各占一行。
- **检查** `end` 按内容匹配并停止。`%20s` 对应最多 20 个正文字符。和下一题比较时，先写出 qsort 的元素类型。

[在自测页做本题](../docs/exam.html?question=matrix-7-14)

```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static int cmp(const void *a, const void *b) {
    return strcmp((const char *)a, (const char *)b);
}

int main(void) {
    char s[105][25];
    int n = 0;

    while (n < 100 && scanf("%20s", s[n]) == 1 && strcmp(s[n], "end") != 0) {
        n++;
    }

    qsort(s, n, sizeof(s[0]), cmp);

    for (int i = 0; i < n; i++) {
        printf("%s\n", s[i]);
    }

    return 0;
}
```

<a name="matrix-7-15"></a>

### 7-15 动态数组进阶

- **题意** 先输入正整数 `n`，再输入 `n` 行字符串。每行至少一个字符，正文少于 `1000` 字节，字符可以是大小写英文字母或空格。用缓冲数组先读入一行，再按实际长度独立分配内存，由动态指针数组保存地址，按 ASCII 字典序升序输出。
- **解法** 为 `n` 个 `char *` 格子申请一块连续空间。每读一行就按 `len + 1` 申请独立字符块，再使用 `char *const *` 读取比较器收到的格子。
- **手算** 输入正文 `b`、`a b`、`A`、`a`、`Ab`，顺序变为 `A`、`Ab`、`a`、`a b`、`b`。排序移动的是指针值。
- **检查** 如果缓冲区容量正好是 `1000`，读取最长的 `999` 字符后还要处理留在流里的换行。使用 `1002` 个字节也可以一次容纳 999 字符、CRLF 和结束符。

[在自测页做本题](../docs/exam.html?question=matrix-7-15)

**逐句精讲与完整 C11 程序** [两层内存图与完整代码](c-study-notes.md#pta-dynamic-strings) · [999 字符读入](c-study-notes.md#pta-dynamic-boundary) · [qsort 回调和 const](c-study-notes.md#pta-dynamic-qsort)

| 对照 | 7-14 定长行 | 7-15 指针格 |
| --- | --- | --- |
| 一个元素 | `char[25]` | `char *` |
| qsort 每次传入 | 整行的地址 | 指针格的地址 |
| 传给 strcmp | 从该行首字节开始 | 先解引用一次拿到字符串首地址 |
| 重排的数据 | 固定宽度的字符行 | 指针值 |

<a name="matrix-7-16"></a>

### 7-16 求极值

- **题意** 输入 n×n 整数矩阵（`1 <= n <= 10`），找出所有行最小值中的最大值，输出该值及其行、列下标（下标从 `0` 开始）。同行最小值重复取列下标最小者，最大行最小值重复取行下标最小者。
- **解法** 每行用严格 `<` 选最靠左的最小值，全局用严格 `>` 选最靠上的最佳行。
- **手算** 两行 `-3 -3` 和 `-3 0` 的行最小值相同，输出 `-3 0 0`。
- **检查** 每行第一项和第一行分别初始化比较状态，覆盖全负矩阵。遍历 `O(n²)`，额外空间 `O(1)`。

[在自测页做本题](../docs/exam.html?question=matrix-7-16)

```c
#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);

    int bestVal = 0, bestRow = 0, bestCol = 0;

    for (int i = 0; i < n; i++) {
        int rowMin = 0, minCol = 0;
        for (int j = 0; j < n; j++) {
            int x;
            scanf("%d", &x);
            if (j == 0 || x < rowMin) {
                rowMin = x;
                minCol = j;
            }
        }
        if (i == 0 || rowMin > bestVal) {
            bestVal = rowMin;
            bestRow = i;
            bestCol = minCol;
        }
    }

    printf("%d %d %d\n", bestVal, bestRow, bestCol);
    return 0;
}
```

<a name="matrix-7-17"></a>

### 7-17 打印方阵二（螺旋矩阵）

- **题意** 输入正整数 `n`（`0 < n < 10`），从左上角起按顺时针螺旋方式用 `1` 到 `n*n` 填充 n×n 矩阵并输出。每个整数占 2 位右对齐，两数间空 1 格，行末无空格。
- **解法** 用四个闭区间边界表示尚未填写的矩形。填完一边立刻收缩，对剩下的单行、单列或中心格做边界检查。
- **手算** `n = 3` 时各行是 `1 2 3`、`8 9 4`、`7 6 5`。输出每项占至少两列，两项之间再加一个空格。
- **检查** 填写和打印都为 `O(n²)`。最后一项直接换行。

[在自测页做本题](../docs/exam.html?question=matrix-7-17)

```c
#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);

    int a[15][15];
    int top = 0, bottom = n - 1, left = 0, right = n - 1;
    int num = 1;

    while (num <= n * n) {
        for (int j = left; j <= right; j++) a[top][j] = num++;
        top++;

        for (int i = top; i <= bottom; i++) a[i][right] = num++;
        right--;

        if (top <= bottom) {
            for (int j = right; j >= left; j--) a[bottom][j] = num++;
            bottom--;
        }

        if (left <= right) {
            for (int i = bottom; i >= top; i--) a[i][left] = num++;
            left++;
        }
    }

    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            printf("%2d%c", a[i][j], j == n - 1 ? '\n' : ' ');
        }
    }

    return 0;
}
```

<a name="matrix-7-18"></a>

### 7-18 细胞分裂与消亡（生命游戏）

- **题意** 输入 N×M 网格（`3 <= N, M <= 20`，`1` 存活、`0` 死亡）及演化轮数 `K`（`1 <= K <= 10`）。按康威生命游戏规则（活细胞周围 2 或 3 个活邻居继续存活，否则死亡；死细胞周围恰好 3 个活邻居复活）同步演化 `K` 轮，输出最终矩阵。
- **解法** 读 `cur` 计算八邻居，写 `nxt`，一轮结束才统一提交。外围补零，首尾行和列沿用同一计算。
- **手算** 3×3 网格的中间一行全为活细胞，其余全为死细胞。一轮之后，只有中间一列的三个细胞存活。
- **检查** 计完九宫格后扣掉自身。时间 `O(KNM)`，矩阵空间 `O(NM)`。

[在自测页做本题](../docs/exam.html?question=matrix-7-18)

```c
#include <stdio.h>

int main(void) {
    int N, M, K;
    scanf("%d %d %d", &N, &M, &K);

    int cur[25][25] = {0}, nxt[25][25] = {0};
    for (int i = 1; i <= N; i++) {
        for (int j = 1; j <= M; j++) {
            scanf("%d", &cur[i][j]);
        }
    }

    while (K--) {
        for (int i = 1; i <= N; i++) {
            for (int j = 1; j <= M; j++) {
                int cnt = -cur[i][j];
                for (int dr = -1; dr <= 1; dr++) {
                    for (int dc = -1; dc <= 1; dc++) {
                        cnt += cur[i + dr][j + dc];
                    }
                }
                nxt[i][j] = (cnt == 3) || (cur[i][j] == 1 && cnt == 2);
            }
        }
        for (int i = 1; i <= N; i++) {
            for (int j = 1; j <= M; j++) {
                cur[i][j] = nxt[i][j];
            }
        }
    }

    for (int i = 1; i <= N; i++) {
        for (int j = 1; j <= M; j++) {
            printf("%d%c", cur[i][j], j == M ? '\n' : ' ');
        }
    }

    return 0;
}
```

<a name="matrix-7-19"></a>

### 7-19 卫星着陆区的选址

- **题意** 输入 N×M 高程矩阵和着陆区边长 `K`（`1 <= K <= N, M <= 50`）。定义 K×K 子区域的平坦度为区域内最大值与最小值之差。设计函数 `int get_flatness(...)` 计算平坦度，找出平坦度最小的区域（相等优先行小、再列小），输出左上角行列下标（从 `0` 开始）与平坦度。
- **解法** 先枚举左上角，再在当前窗口中求最大减最小。同值时保留行优先遍历中先遇到的位置。
- **手算** 在 2×3 网格选 2×2 窗口时，只有 `(0,0)` 和 `(0,1)` 两个候选。`K = 1` 则每个窗口平坦度都是 0，选 `(0,0)`。
- **检查** 最后一个左上角是 `(N-K,M-K)`，循环包含等号。朴素复杂度 `O((N-K+1)(M-K+1)K²)`。参考函数采用附件中的 `int` 接口，平坦度须能用 `int` 表示。

[在自测页做本题](../docs/exam.html?question=matrix-7-19)

```c
#include <stdio.h>

int get_flatness(int a[][55], int r, int c, int k) {
    int mn = a[r][c], mx = a[r][c];
    for (int i = r; i < r + k; i++) {
        for (int j = c; j < c + k; j++) {
            if (a[i][j] < mn) mn = a[i][j];
            if (a[i][j] > mx) mx = a[i][j];
        }
    }
    return mx - mn;
}

int main(void) {
    int N, M, K;
    scanf("%d %d %d", &N, &M, &K);

    int a[55][55];
    for (int i = 0; i < N; i++) {
        for (int j = 0; j < M; j++) {
            scanf("%d", &a[i][j]);
        }
    }

    int bestR = 0, bestC = 0;
    int minFlat = get_flatness(a, 0, 0, K);

    for (int r = 0; r <= N - K; r++) {
        for (int c = 0; c <= M - K; c++) {
            int flat = get_flatness(a, r, c, K);
            if (flat < minFlat) {
                minFlat = flat;
                bestR = r;
                bestC = c;
            }
        }
    }

    printf("%d %d %d\n", bestR, bestC, minFlat);
    return 0;
}
```

<a name="matrix-7-20"></a>

### 7-20 矩阵的同心层独立旋转

- **题意** 输入偶数阶 N×N 方阵（`2 <= N <= 20`），最外层为第 `0` 层，共 `N / 2` 层。偶数层顺时针旋转 1 位，奇数层逆时针旋转 1 位。建议编写 `void rotate_layer(int *matrix, int n, int layer, int direction)` 实现单层旋转，输出变换后的矩阵。
- **解法** 边界由 `layer` 与 `N - 1 - layer` 决定。先保存一个角，再从空出来的位置依次挪动四条边。
- **手算** 2×2 的 `1 2 / 3 4` 顺移一位后变为 `3 1 / 4 2`。
- **检查** 一位旋转沿边框移动一格。按行展开时 `(i,j)` 对应 `i * n + j`。时间 `O(N²)`，旋转额外空间 `O(1)`。

[在自测页做本题](../docs/exam.html?question=matrix-7-20)

```c
#include <stdio.h>

void rotate_layer(int *matrix, int n, int layer, int direction) {
    int top = layer, bottom = n - 1 - layer;
    int left = layer, right = n - 1 - layer;
    int tmp = matrix[top * n + left];

    if (direction == 1) {
        for (int i = top; i < bottom; i++) matrix[i * n + left] = matrix[(i + 1) * n + left];
        for (int j = left; j < right; j++) matrix[bottom * n + j] = matrix[bottom * n + (j + 1)];
        for (int i = bottom; i > top; i--) matrix[i * n + right] = matrix[(i - 1) * n + right];
        for (int j = right; j > left + 1; j--) matrix[top * n + j] = matrix[top * n + (j - 1)];
        matrix[top * n + (left + 1)] = tmp;
    } else {
        for (int j = left; j < right; j++) matrix[top * n + j] = matrix[top * n + (j + 1)];
        for (int i = top; i < bottom; i++) matrix[i * n + right] = matrix[(i + 1) * n + right];
        for (int j = right; j > left; j--) matrix[bottom * n + j] = matrix[bottom * n + (j - 1)];
        for (int i = bottom; i > top + 1; i--) matrix[i * n + left] = matrix[(i - 1) * n + left];
        matrix[(top + 1) * n + left] = tmp;
    }
}

int main(void) {
    int N;
    scanf("%d", &N);

    int a[405];
    for (int i = 0; i < N * N; i++) {
        scanf("%d", &a[i]);
    }

    for (int layer = 0; layer < N / 2; layer++) {
        int dir = (layer % 2 == 0) ? 1 : -1;
        rotate_layer(a, N, layer, dir);
    }

    for (int i = 0; i < N; i++) {
        for (int j = 0; j < N; j++) {
            printf("%d%c", a[i * N + j], j == N - 1 ? '\n' : ' ');
        }
    }

    return 0;
}
```

<a name="matrix-7-21"></a>

### 7-21 基于密钥的矩阵扰动

- **题意** 输入 `N`（`2 <= N <= 20`）、长度为 `N` 的密钥字符串 `Key` 以及 N×N 矩阵。依次遍历 `i = 0 .. N-1`：若 `Key[i]` 的 ASCII 码为偶数，将第 `i` 行镜像翻转；若为奇数，将第 `i` 列镜像翻转。输出最终矩阵。
- **解法** 读完整密钥行。偶数字节翻转对应行，奇数字节翻转对应列，每次都在当前矩阵上执行。
- **手算** 2×2 的 `1 2 / 3 4` 配合密钥 `BA`，先翻第 0 行得到 `2 1 / 3 4`，再翻第 1 列得到 `2 4 / 3 1`。
- **检查** 行列相交，次序影响结果。密钥中的空格 ASCII 值 32，参与偶数分支。总时间 `O(N²)`。

[在自测页做本题](../docs/exam.html?question=matrix-7-21)

```c
#include <stdio.h>

int main(void) {
    int N;
    scanf("%d", &N);

    int ch;
    while ((ch = getchar()) != '\n' && ch != EOF) {}

    char key[105];
    fgets(key, sizeof(key), stdin);

    long long a[105][105];
    for (int i = 0; i < N; i++) {
        for (int j = 0; j < N; j++) {
            scanf("%lld", &a[i][j]);
        }
    }

    for (int i = 0; i < N; i++) {
        if (((unsigned char)key[i]) % 2 == 0) {
            for (int j = 0; j < N / 2; j++) {
                long long tmp = a[i][j];
                a[i][j] = a[i][N - 1 - j];
                a[i][N - 1 - j] = tmp;
            }
        } else {
            for (int j = 0; j < N / 2; j++) {
                long long tmp = a[j][i];
                a[j][i] = a[N - 1 - j][i];
                a[N - 1 - j][i] = tmp;
            }
        }
    }

    for (int i = 0; i < N; i++) {
        for (int j = 0; j < N; j++) {
            printf("%lld%c", a[i][j], j == N - 1 ? '\n' : ' ');
        }
    }

    return 0;
}
```

<a name="matrix-7-22"></a>

### 7-22 搜救无人机的信号覆盖评估

- **题意** 在 N×M 初始全 `0` 网格中（`3 <= N, M <= 20`），无人机依次经过 `K` 个航点（`2 <= K <= 10`）。每段航段按“先水平 `c1 -> c2`、再垂直 `r1 -> r2`”的 L 型路径移动，经过格点强度 `+1`（同段拐角只计一次，相邻航段连接点各计一次）。结束后对所有边缘格点做一次衰减（偶数减半、奇数减 `1`）。要求使用结构体存航点并实现 `void update_path(int *map, int m, int r1, int c1, int r2, int c2)`。 坐标从 0 开始，输入次序以本讲义参考程序为准。
- **解法** 同段先水平后垂直。水平段包含拐角，竖段从拐角下一格开始。完成所有航段后，统一遍历一次边缘。
- **手算** 从 `(1,0)` 经 `(1,1)` 到 `(2,1)`。`(1,1)` 是相邻两段的共有端点，计两次。边缘上只经历一次访问的格子衰减为 0。
- **检查** 本讲义坐标采用 0 基。单段访问 `|Δr| + |Δc| + 1` 个格子，矩阵处理 `O(NM)`，角格也只衰减一次。

[在自测页做本题](../docs/exam.html?question=matrix-7-22)

```c
#include <stdio.h>

typedef struct {
    int r;
    int c;
} Point;

void update_path(int *map, int m, int r1, int c1, int r2, int c2) {
    int stepC = (c2 >= c1) ? 1 : -1;
    for (int c = c1; ; c += stepC) {
        map[r1 * m + c]++;
        if (c == c2) break;
    }

    if (r1 != r2) {
        int stepR = (r2 > r1) ? 1 : -1;
        for (int r = r1 + stepR; ; r += stepR) {
            map[r * m + c2]++;
            if (r == r2) break;
        }
    }
}

int main(void) {
    int N, M, K;
    scanf("%d %d %d", &N, &M, &K);

    Point pts[15];
    for (int i = 0; i < K; i++) {
        scanf("%d %d", &pts[i].r, &pts[i].c);
    }

    int map[405] = {0};
    for (int i = 0; i < K - 1; i++) {
        update_path(map, M, pts[i].r, pts[i].c, pts[i + 1].r, pts[i + 1].c);
    }

    for (int i = 0; i < N; i++) {
        for (int j = 0; j < M; j++) {
            if (i == 0 || i == N - 1 || j == 0 || j == M - 1) {
                int idx = i * M + j;
                if (map[idx] % 2 == 0) {
                    map[idx] /= 2;
                } else {
                    map[idx] -= 1;
                }
            }
        }
    }

    for (int i = 0; i < N; i++) {
        for (int j = 0; j < M; j++) {
            printf("%d%c", map[i * M + j], j == M - 1 ? '\n' : ' ');
        }
    }

    return 0;
}
```

<a name="matrix-7-23"></a>

### 7-23 野外搜救任务2

- **题意** 在 7-22 的基础上新增 `S` 个信号增强器（`0 <= S <= 10`，参数 `br, bc, R, P`）：无人机每次经过 `(i, j)` 时，增量为 `1 + Σ(P_t)`（对所有曼哈顿距离 `|i - br| + |j - bc| <= R` 的增强器求和）。任务结束后先执行边缘衰减（阶段 A），再对每行求衰减后的行和 `sum(i)`：若 `sum(i)` 为素数，将该行循环右移 `(S + i) % M` 位（阶段 B）。 坐标从 0 开始，输入次序以本讲义参考程序为准。
- **解法** 访问增量按曼哈顿距离叠加增强器贡献。先衰减，再求行和，素数行按目标下标 `(j + shift) % M` 写入临时行。
- **手算** 如果 `S = 1`、第 1 行衰减后为 `0 2 1`，行和 3 为质数，右移 `(1 + 1) % 3 = 2` 后为 `2 1 0`。
- **检查** 本讲义坐标采用 0 基，输入顺序见代码。恰在半径上的格子计入。试除条件用 `d <= sum / d`，0 和 1 不属于素数。

[在自测页做本题](../docs/exam.html?question=matrix-7-23)

```c
#include <stdio.h>
#include <stdlib.h>

typedef struct {
    int r, c;
} Point;

typedef struct {
    int br, bc, R, P;
} Beacon;

int isPrime(long long x) {
    if (x < 2) return 0;
    for (long long i = 2; i <= x / i; i++) {
        if (x % i == 0) return 0;
    }
    return 1;
}

long long getGain(int r, int c, Beacon beacons[], int S) {
    long long gain = 1;
    for (int t = 0; t < S; t++) {
        if (abs(r - beacons[t].br) + abs(c - beacons[t].bc) <= beacons[t].R) {
            gain += beacons[t].P;
        }
    }
    return gain;
}

void update_path(long long map[][25], int r1, int c1, int r2, int c2, Beacon beacons[], int S) {
    int stepC = (c2 >= c1) ? 1 : -1;
    for (int c = c1; ; c += stepC) {
        map[r1][c] += getGain(r1, c, beacons, S);
        if (c == c2) break;
    }

    if (r1 != r2) {
        int stepR = (r2 > r1) ? 1 : -1;
        for (int r = r1 + stepR; ; r += stepR) {
            map[r][c2] += getGain(r, c2, beacons, S);
            if (r == r2) break;
        }
    }
}

int main(void) {
    int N, M, K, S;
    scanf("%d %d %d %d", &N, &M, &K, &S);

    Point pts[15];
    for (int i = 0; i < K; i++) {
        scanf("%d %d", &pts[i].r, &pts[i].c);
    }

    Beacon beacons[15];
    for (int i = 0; i < S; i++) {
        scanf("%d %d %d %d", &beacons[i].br, &beacons[i].bc, &beacons[i].R, &beacons[i].P);
    }

    long long map[25][25] = {0};
    for (int i = 0; i < K - 1; i++) {
        update_path(map, pts[i].r, pts[i].c, pts[i + 1].r, pts[i + 1].c, beacons, S);
    }

    for (int i = 0; i < N; i++) {
        for (int j = 0; j < M; j++) {
            if (i == 0 || i == N - 1 || j == 0 || j == M - 1) {
                if (map[i][j] % 2 == 0) {
                    map[i][j] /= 2;
                } else {
                    map[i][j] -= 1;
                }
            }
        }
    }

    for (int i = 0; i < N; i++) {
        long long sum = 0;
        for (int j = 0; j < M; j++) {
            sum += map[i][j];
        }
        int shift = (S + i) % M;
        if (isPrime(sum) && shift > 0) {
            long long tmp[25];
            for (int j = 0; j < M; j++) {
                tmp[(j + shift) % M] = map[i][j];
            }
            for (int j = 0; j < M; j++) {
                map[i][j] = tmp[j];
            }
        }
    }

    for (int i = 0; i < N; i++) {
        for (int j = 0; j < M; j++) {
            printf("%lld%c", map[i][j], j == M - 1 ? '\n' : ' ');
        }
    }

    return 0;
}
```

<a name="matrix-7-24"></a>

### 7-24 校园路灯亮度维护

- **题意** 在 N×M 初始全 `0` 网格中（`3 <= N, M <= 20`），依次执行 `Q` 条指令（`1 <= Q <= 30`）：`R r c1 c2 v`（行区间加 `v`）、`C c r1 r2 v`（列区间加 `v`）、`B r1 c1 r2 c2 v`（矩形区域加 `v`），区间端点可能逆序需自行交换。全部执行完毕后对边缘格点做一次衰减（偶减半、奇减 `1`），输出最终矩阵。 坐标从 0 开始，输入次序以本讲义参考程序为准。
- **解法** 两个端点先各自归一化，再遍历包含端点的区间。所有命令结束后才对边缘衰减。
- **手算** `R 1 2 0 3` 等同于把第 1 行的第 0 至第 2 列都加 3。3×3 网格中，这一行最终为 `2 3 2`。
- **检查** 本讲义坐标采用 0 基。`scanf(" %c", &op)` 先跳过分隔空白。逐格更新最坏时间 `O(QNM)`。

[在自测页做本题](../docs/exam.html?question=matrix-7-24)

```c
#include <stdio.h>

int main(void) {
    int N, M, Q;
    scanf("%d %d %d", &N, &M, &Q);

    long long a[25][25] = {0};

    while (Q--) {
        char op;
        scanf(" %c", &op);

        if (op == 'R') {
            int r, c1, c2, v;
            scanf("%d %d %d %d", &r, &c1, &c2, &v);
            if (c1 > c2) { int t = c1; c1 = c2; c2 = t; }
            for (int j = c1; j <= c2; j++) {
                a[r][j] += v;
            }
        } else if (op == 'C') {
            int c, r1, r2, v;
            scanf("%d %d %d %d", &c, &r1, &r2, &v);
            if (r1 > r2) { int t = r1; r1 = r2; r2 = t; }
            for (int i = r1; i <= r2; i++) {
                a[i][c] += v;
            }
        } else if (op == 'B') {
            int r1, c1, r2, c2, v;
            scanf("%d %d %d %d %d", &r1, &c1, &r2, &c2, &v);
            if (r1 > r2) { int t = r1; r1 = r2; r2 = t; }
            if (c1 > c2) { int t = c1; c1 = c2; c2 = t; }
            for (int i = r1; i <= r2; i++) {
                for (int j = c1; j <= c2; j++) {
                    a[i][j] += v;
                }
            }
        }
    }

    for (int i = 0; i < N; i++) {
        for (int j = 0; j < M; j++) {
            if (i == 0 || i == N - 1 || j == 0 || j == M - 1) {
                if (a[i][j] % 2 == 0) {
                    a[i][j] /= 2;
                } else {
                    a[i][j] -= 1;
                }
            }
        }
    }

    for (int i = 0; i < N; i++) {
        for (int j = 0; j < M; j++) {
            printf("%lld%c", a[i][j], j == M - 1 ? '\n' : ' ');
        }
    }

    return 0;
}
```

<a name="matrix-7-25"></a>

### 7-25 温室灌溉与渗流平滑

- **题意** 在 N×M 初始全 `0` 网格中（`3 <= N, M <= 20`），依次触发 `Q` 次喷灌事件（`0 <= Q <= 15`，参数 `r, c, d, a`），对满足曼哈顿距离 `|i - r| + |j - c| <= d` 的格点湿度增加 `a`。结束后先对边缘格点衰减（偶减半、奇减 `1`），再对所有内部格点（`1 <= i <= N-2, 1 <= j <= M-2`）基于衰减后的旧矩阵做一次五点均值向下取整平滑，边缘保持不变。 坐标从 0 开始，输入次序以本讲义参考程序为准。
- **解法** 先累加喷灌，再统一衰减边缘。所有内部位置从同一份衰减后的矩阵读取中心与上下左右五格。
- **手算** 在 3×3 网格，仅给中心增加 9。四个边缘邻居都是 0，中心变成 `floor(9 / 5) = 1`。
- **检查** 本讲义坐标采用 0 基。若五格总和为 `-1`，C 的 `/ 5` 得 0，数学向下取整得 -1。代码用余数补足这一步。时间 `O((Q+1)NM)`。

[在自测页做本题](../docs/exam.html?question=matrix-7-25)

```c
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int N, M, Q;
    scanf("%d %d %d", &N, &M, &Q);

    long long old[25][25] = {0}, nxt[25][25] = {0};

    while (Q--) {
        int r, c, d, val;
        scanf("%d %d %d %d", &r, &c, &d, &val);
        for (int i = 0; i < N; i++) {
            for (int j = 0; j < M; j++) {
                if (abs(i - r) + abs(j - c) <= d) {
                    old[i][j] += val;
                }
            }
        }
    }

    for (int i = 0; i < N; i++) {
        for (int j = 0; j < M; j++) {
            if (i == 0 || i == N - 1 || j == 0 || j == M - 1) {
                if (old[i][j] % 2 == 0) {
                    old[i][j] /= 2;
                } else {
                    old[i][j] -= 1;
                }
            }
            nxt[i][j] = old[i][j];
        }
    }

    for (int i = 1; i <= N - 2; i++) {
        for (int j = 1; j <= M - 2; j++) {
            long long sum = old[i][j] + old[i - 1][j] + old[i + 1][j]
                          + old[i][j - 1] + old[i][j + 1];
            nxt[i][j] = sum / 5 - (sum % 5 < 0);
        }
    }

    for (int i = 0; i < N; i++) {
        for (int j = 0; j < M; j++) {
            printf("%lld%c", nxt[i][j], j == M - 1 ? '\n' : ' ');
        }
    }

    return 0;
}
```
