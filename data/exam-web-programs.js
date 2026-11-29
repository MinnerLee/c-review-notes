'use strict';

const cycloneWordProgram = String.raw`#include <stdio.h>
#include <string.h>

int isCycloneWord(char *word) {
    size_t length = strlen(word);
    int previous = 0;
    for (size_t i = 0; i < length; ++i) {
        size_t index = i % 2 == 0 ? i / 2 : length - 1 - i / 2;
        unsigned char current = (unsigned char)word[index];
        if (i != 0 && current < previous) return 0;
        previous = current;
    }
    return 1;
}

int main(void) {
    int tests;
    char word[31];
    if (scanf("%d", &tests) != 1) return 0;
    while (tests-- > 0 && scanf("%30s", word) == 1) {
        puts(isCycloneWord(word) ? "YES" : "NO");
    }
    return 0;
}`;

const aboveAverageProgram = String.raw`#include <stdio.h>

int getBigNumbers(int numbers[], int bigNumbers[], int size) {
    long long sum = 0;
    for (int i = 0; i < size; ++i) sum += numbers[i];
    int count = 0;
    for (int i = 0; i < size; ++i) {
        if ((long long)numbers[i] * size > sum) bigNumbers[count++] = numbers[i];
    }
    return count;
}

int main(void) {
    int n, numbers[100], bigNumbers[100];
    if (scanf("%d", &n) != 1 || n < 1 || n > 100) return 0;
    for (int i = 0; i < n; ++i) scanf("%d", &numbers[i]);
    int count = getBigNumbers(numbers, bigNumbers, n);
    for (int i = 0; i < count; ++i) {
        printf("%d%c", bigNumbers[i], i + 1 == count ? '\n' : ' ');
    }
    return 0;
}`;

const matrixAdditionProgram = String.raw`#include <stdio.h>
#define MAX_COL 10
#define MAX_ROW 10

void matrixInput(int matrix[][MAX_COL], int rows, int cols) {
    for (int r = 0; r < rows; ++r) {
        for (int c = 0; c < cols; ++c) scanf("%d", &matrix[r][c]);
    }
}

void matrixAddition(int matrix1[][MAX_COL], int matrix2[][MAX_COL],
                    int result[][MAX_COL], int rows, int cols) {
    for (int r = 0; r < rows; ++r) {
        for (int c = 0; c < cols; ++c) result[r][c] = matrix1[r][c] + matrix2[r][c];
    }
}

void matrixOutput(int matrix[][MAX_COL], int rows, int cols) {
    for (int r = 0; r < rows; ++r) {
        for (int c = 0; c < cols; ++c) {
            printf("%d%c", matrix[r][c], c + 1 == cols ? '\n' : ' ');
        }
    }
}

int main(void) {
    int a[MAX_ROW][MAX_COL], b[MAX_ROW][MAX_COL], sum[MAX_ROW][MAX_COL];
    int rows, cols;
    if (scanf("%d%d", &rows, &cols) != 2) return 0;
    matrixInput(a, rows, cols);
    matrixInput(b, rows, cols);
    matrixAddition(a, b, sum, rows, cols);
    matrixOutput(sum, rows, cols);
    return 0;
}`;

const dailyStarProgram = String.raw`#include <stdio.h>
#include <stdlib.h>

typedef struct Time { int hour, minute, second; } TIME;
typedef struct student { int id; TIME start, end; } STUDENT;

STUDENT *Create(int size) {
    return malloc((size_t)size * sizeof(STUDENT));
}

static int seconds(TIME time) {
    return time.hour * 3600 + time.minute * 60 + time.second;
}

static int duration(STUDENT student) {
    return seconds(student.end) - seconds(student.start);
}

void Sort(STUDENT *p, int n) {
    for (int i = 1; i < n; ++i) {
        STUDENT current = p[i];
        int j = i;
        while (j > 0 && duration(p[j - 1]) < duration(current)) {
            p[j] = p[j - 1];
            --j;
        }
        p[j] = current;
    }
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1 || n <= 0) return 0;
    STUDENT *students = Create(n);
    if (!students) return 1;
    for (int i = 0; i < n; ++i) {
        STUDENT *s = &students[i];
        scanf("%d%d%d%d%d%d%d", &s->id, &s->start.hour, &s->start.minute,
              &s->start.second, &s->end.hour, &s->end.minute, &s->end.second);
    }
    Sort(students, n);
    for (int i = 0; i < n; ++i) printf("%d\n", students[i].id);
    free(students);
    return 0;
}`;

const webExamPrograms = {
  'byr24mid-b4': String.raw`#include <stdio.h>

int isLeapYear(int year) {
    return year % 400 == 0 || (year % 4 == 0 && year % 100 != 0);
}

int gcd(int a, int b) {
    while (b != 0) {
        int remainder = a % b;
        a = b;
        b = remainder;
    }
    return a;
}

int main(void) {
    int count, a, b;
    if (scanf("%d", &count) != 1) return 0;
    while (count-- > 0 && scanf("%d%d", &a, &b) == 2) {
        if (isLeapYear(a) && isLeapYear(b)) printf("%d\n", gcd(a, b));
        else puts("no");
    }
    return 0;
}`,

  'byr25mid-b4': String.raw`#include <stdio.h>

int isPalindrome(int n) {
    int reverse = 0;
    for (int rest = n; rest > 0; rest /= 10) {
        reverse = reverse * 10 + rest % 10;
    }
    return reverse == n;
}

int sumPalindrome(int x, int y) {
    int sum = x + y;
    return isPalindrome(x) && isPalindrome(y) && isPalindrome(sum) ? sum : -1;
}

int main(void) {
    int tests, x, y;
    if (scanf("%d", &tests) != 1) return 0;
    while (tests-- > 0 && scanf("%d%d", &x, &y) == 2) {
        int result = sumPalindrome(x, y);
        if (result == -1) puts("invalid");
        else printf("%d\n", result);
    }
    return 0;
}`,

  'byr25mid-c1': String.raw`#include <stdio.h>

int isOddEvenEqualed(int n) {
    int sums[2] = { 0, 0 };
    for (int group = 0; n > 0; n /= 10, group ^= 1) {
        sums[group] += n % 10;
    }
    return sums[0] == sums[1];
}

int main(void) {
    int tests, n;
    if (scanf("%d", &tests) != 1) return 0;
    while (tests-- > 0 && scanf("%d", &n) == 1) {
        puts(isOddEvenEqualed(n) ? "YES" : "NO");
    }
    return 0;
}`,

  'byr25mid-c2': String.raw`#include <stdio.h>

static int sumDigits(int n) {
    int sum = 0;
    for (; n > 0; n /= 10) sum += n % 10;
    return sum;
}

int isSumOfDigitsEqualed(int n) {
    int expected = sumDigits(n), factorSum = 0;
    for (int d = 2; d <= n / d; ++d) {
        while (n % d == 0) {
            factorSum += sumDigits(d);
            n /= d;
        }
    }
    if (n > 1) factorSum += sumDigits(n);
    return factorSum == expected;
}

int main(void) {
    int tests, n;
    if (scanf("%d", &tests) != 1) return 0;
    while (tests-- > 0 && scanf("%d", &n) == 1) {
        puts(isSumOfDigitsEqualed(n) ? "YES" : "NO");
    }
    return 0;
}`,

  'byr25mid-d1': String.raw`#include <stdio.h>

int main(void) {
    long long n;
    if (scanf("%lld", &n) != 1) return 0;

    const long long period = 83LL * 89 * 97;
    long long solution = 2;
    while (solution % 89 != 3 || solution % 97 != 2) {
        solution += 83;
    }
    if (n >= solution) solution += ((n - solution) / period + 1) * period;
    printf("%lld\n", solution);
    return 0;
}`,

  'byr25mid-d2': String.raw`#include <stdio.h>

static int gcd(int a, int b) {
    while (b != 0) {
        int remainder = a % b;
        a = b;
        b = remainder;
    }
    return a;
}

int main(void) {
    int tests;
    if (scanf("%d", &tests) != 1) return 0;
    for (int i = 0; i < tests; ++i) {
        int count = 0, a, b;
        while (scanf("%d%d", &a, &b) == 2 && (a != 0 || b != 0)) {
            if (gcd(a, b) > 100) ++count;
        }
        printf("%d\n", count);
    }
    return 0;
}`,

  'byr25mid-d3': String.raw`#include <stdio.h>

int main(void) {
    int tests;
    if (scanf("%d", &tests) != 1) return 0;
    while (tests-- > 0) {
        int n, largest, second = 0, foundSecond = 0;
        if (scanf("%d%d", &n, &largest) != 2) return 0;
        for (int i = 1; i < n; ++i) {
            int value;
            if (scanf("%d", &value) != 1) return 0;
            if (value > largest) {
                second = largest;
                largest = value;
                foundSecond = 1;
            } else if (value < largest && (!foundSecond || value > second)) {
                second = value;
                foundSecond = 1;
            }
        }
        if (foundSecond) printf("%d %d\n", largest, second);
    }
    return 0;
}`,

  'byr24final-avg': aboveAverageProgram,
  'byr24net-avg': aboveAverageProgram,
  'byr24final-matrix': matrixAdditionProgram,
  'byr24net-matrix': matrixAdditionProgram,
  'byr24final-word': cycloneWordProgram,
  'byr24net-word': cycloneWordProgram,
  'byr24final-daily': dailyStarProgram,
  'byr24net-daily': dailyStarProgram,

  'byr24final-yearly': String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>

enum { MAX_STUDENTS = 5999, LINE_CAPACITY = 10002 };
typedef struct { long offset; char excellent[11]; } Record;

static FILE *spool;
static int readFailed;
static char leftLine[LINE_CAPACITY], rightLine[LINE_CAPACITY];

static int readBadges(long offset, char line[]) {
    return fseek(spool, offset, SEEK_SET) == 0 && fgets(line, LINE_CAPACITY, spool);
}

static int compare(const void *p, const void *q) {
    const Record *a = p, *b = q;
    int order = strcmp(b->excellent, a->excellent);
    if (order != 0) return order;

    if (!readBadges(a->offset, leftLine) || !readBadges(b->offset, rightLine)) {
        readFailed = 1;
        return 0;
    }
    return strcmp(rightLine, leftLine);
}

int main(void) {
    static Record records[MAX_STUDENTS];
    static char line[LINE_CAPACITY];
    int n;
    if (scanf("%d", &n) != 1 || n < 1 || n > MAX_STUDENTS) return 0;
    int ch;
    while ((ch = getchar()) != '\n' && ch != EOF) {}

    spool = tmpfile();
    if (!spool) return 1;
    for (int i = 0; i < n; ++i) {
        if (!fgets(line, sizeof line, stdin)) {
            fclose(spool);
            return 1;
        }
        line[strcspn(line, "\r\n")] = '\0';
        int length = 0;
        for (size_t j = 0; line[j] && length < 10; ++j) {
            if (line[j] >= 'A' && line[j] <= 'E') {
                records[i].excellent[length++] = line[j];
            }
        }
        records[i].excellent[length] = '\0';
        records[i].offset = ftell(spool);
        if (records[i].offset < 0 || fprintf(spool, "%s\n", line) < 0) {
            fclose(spool);
            return 1;
        }
    }

    qsort(records, (size_t)n, sizeof records[0], compare);
    if (readFailed) {
        fclose(spool);
        return 1;
    }
    for (int i = 0; i < n; ++i) {
        if (!readBadges(records[i].offset, line)) {
            fclose(spool);
            return 1;
        }
        fputs(line, stdout);
    }
    return fclose(spool) != 0;
}`,

  'byr24net-contacts': String.raw`#include <stdio.h>
#include <stdlib.h>

typedef struct con {
    int xh;
    char name[20], tel[20];
    struct con *next;
} con;

static void freeList(con *head) {
    while (head) {
        con *next = head->next;
        free(head);
        head = next;
    }
}

con *creatList(void) {
    int n;
    if (scanf("%d", &n) != 1) return NULL;
    con *head = NULL;
    for (int i = 0; i < n; ++i) {
        con *node = malloc(sizeof *node);
        if (!node || scanf("%d%19s%19s", &node->xh, node->name, node->tel) != 3) {
            free(node);
            freeList(head);
            return NULL;
        }
        node->next = head;
        head = node;
    }
    return head;
}

int main(void) {
    con *head = creatList();
    for (con *p = head; p; p = p->next) printf("%d %s %s\n", p->xh, p->name, p->tel);
    freeList(head);
    return 0;
}`,

  'byr25com-discount': String.raw`#include <stdio.h>

int main(void) {
    long long total = 0;
    for (int i = 0; i < 4; ++i) {
        int price;
        if (scanf("%d", &price) != 1) return 0;
        total += price;
    }
    if (total >= 300) total -= 100;
    else if (total >= 200) total -= 75;
    else if (total >= 100) total -= 30;
    printf("%lld\n", total);
    return 0;
}`,

  'byr25com-case': codingExercises.find(({ id }) => id === 'invert-case').code.trim(),

  'byr25com-volley': String.raw`#include <stdio.h>

int main(void) {
    int games, total = 0;
    if (scanf("%d", &games) != 1) return 0;
    while (games-- > 0) {
        int won, lost;
        if (scanf("%d%d", &won, &lost) != 2) return 0;
        if (won == 3) total += lost == 2 ? 2 : 3;
        else if (won == 2 && lost == 3) ++total;
    }
    printf("%d\n", total);
    return 0;
}`,

  'byr25com-goldbach': String.raw`#include <stdio.h>

static int isPrime(int n) {
    if (n < 2) return 0;
    for (int d = 2; d <= n / d; ++d) {
        if (n % d == 0) return 0;
    }
    return 1;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int p = 2; p <= n / 2; ++p) {
        if (isPrime(p) && isPrime(n - p)) printf("%d and %d\n", p, n - p);
    }
    return 0;
}`,

  'byr25com-singer': String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct {
    char name[21];
    int votes[6];
    long long score;
} Singer;

static int compare(const void *left, const void *right) {
    const Singer *a = left, *b = right;
    return (a->score < b->score) - (a->score > b->score);
}

int main(void) {
    const int weights[] = { 7, 4, 2, 400, 200, 100 };
    Singer singers[10];
    int n;
    if (scanf("%d", &n) != 1 || n < 1 || n > 10) return 0;
    char line[128];
    fgets(line, sizeof line, stdin);

    for (int i = 0; i < n; ++i) {
        if (!fgets(line, sizeof line, stdin)) return 0;
        Singer *s = &singers[i];
        char *end = line + strcspn(line, "\r\n");
        *end = '\0';
        /* Read the last six fields, leaving the name at the start. */
        for (int j = 5; j >= 0; --j) {
            while (end > line && end[-1] == ' ') --end;
            *end = '\0';
            char *start = end;
            while (start > line && start[-1] != ' ') --start;
            if (start == end) return 0;
            s->votes[j] = (int)strtol(start, NULL, 10);
            end = start;
        }
        while (end > line && end[-1] == ' ') --end;
        *end = '\0';
        if (strlen(line) >= sizeof s->name) return 0;
        strcpy(s->name, line);
        s->score = 0;
        for (int j = 0; j < 6; ++j) s->score += (long long)s->votes[j] * weights[j];
    }

    qsort(singers, (size_t)n, sizeof singers[0], compare);
    for (int i = 0; i < n; ++i) {
        const Singer *s = &singers[i];
        printf("%s", s->name);
        for (int j = 0; j < 6; ++j) printf(" %d", s->votes[j]);
        putchar('\n');
    }
    return 0;
}`
};
