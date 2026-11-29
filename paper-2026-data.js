'use strict';

const autumn2026Paper = {
  title: '2026–2027 学年第一学期期中',
  sourceTitle: '26–27 上 · 期中（计导 304–306 班）',
  subtitle: '计导 304–306 班 · 期中考试与第二次机考',
  sections: [
    { title: '单选题', questions: [
      {
        id: '2-1', topic: 'computer', title: '程序设计语言',
        stem: '以下关于程序设计语言的描述，正确的是（ ）。',
        choices: [
          '机器语言不是计算机唯一可直接运行的语言，且它的移植性不好。',
          '符号语言的大部分指令和机器语言一一对应，因此它也可以被计算机直接运行，且移植性不好。',
          '使用第四代语言时，用户通常只需说明功能需求，不必详细描述算法步骤。',
          '与机器语言、符号语言相比，高级语言易学、易懂、易查错，因此同一算法用高级语言编写时运行效率一定更高。'
        ],
        correct: 2,
        answer: '机器指令可以由对应的处理器直接执行。汇编语言需要汇编，高级语言的运行效率取决于实现、编译优化和硬件。在题目的语言分类里，第四代语言通常让用户描述需要完成什么。'
      },
      {
        id: '2-2', topic: 'language', title: '判断 C 语句错误',
        stem: '下面四段代码中，有几段达不到括号所述目的？',
        questionCode: String.raw`(1) #define PI 3.14;     （定义宏 PI 为 3.14）
(2) if (ch = '\n')       （判断 ch 是否为换行符）
(3) fun(double);        （声明返回类型为 void、含一个 double 参数的函数）
(4) if (|num| < 1e-6)   （判断 num 的绝对值是否小于 1e-6）`,
        choices: ['1', '2', '3', '4'],
        correct: 3,
        answer: '四段都有问题。(1) 分号会进入宏替换文本，应写 #define PI 3.14。(2) = 表示赋值，比较应写 ch == \'\\n\'。(3) 原型要写明返回类型，即 void fun(double);。(4) C 的绝对值没有竖线语法，浮点数可在包含 <math.h> 后用 fabs(num)。'
      },
      {
        id: '2-3', topic: 'language', title: '不同进制的数值比较',
        stem: '下列四个数中，有几个与 (61)₉ 的值相等？(110111)₂、(76)₇、(3C)₁₄、(37)₁₆。括号右下角表示进制，例如 (23)₈ 表示八进制数 23。',
        choices: ['1', '2', '3', '4'],
        correct: 1,
        answer: '(61)₉ = 6 × 9 + 1 = 55。(110111)₂ = 32 + 16 + 4 + 2 + 1 = 55，(37)₁₆ = 3 × 16 + 7 = 55。(3C)₁₄ = 3 × 14 + 12 = 54。七进制只使用 0～6，(76)₇ 不是合法写法。'
      },
      {
        id: '2-4', topic: 'language', title: '短路求值',
        stem: '设 x = 0，下列哪个表达式能够正常求值，且值为假？',
        choices: ['10 / x > 2 && x != 0', 'x != 0 || 10 / x > 2', 'x == 0 || 10 / x > 2', 'x != 0 && 10 / x > 2'],
        correct: 3,
        answer: 'D 的左侧为假，&& 跳过右侧，整个表达式为假。C 左侧为真，|| 跳过右侧，结果为真。A 和 B 都会计算 10 / x，整数除以零的行为未定义。'
      },
      {
        id: '2-5', topic: 'algorithms', title: '算法的性质',
        stem: '下面关于算法的叙述，错误的是（ ）。',
        choices: [
          '自然语言不能描述算法，因为自然语言的二义性无法保证算法的确定性。',
          '算法可以没有输入，但至少要有一个输出。',
          '计算机算法与具体的程序设计语言无关，但其操作步骤需要考虑计算机的能力范围。',
          '算法的流程结构不必一定是单入单出的。'
        ],
        correct: 0,
        answer: '自然语言可以描述算法，前提是把操作、条件和顺序写得明确可执行。单入口、单出口是结构化程序设计中常见的约束，不能据此限定所有算法的描述。'
      },
      {
        id: '2-6', topic: 'computer', title: '按字节编址',
        stem: '主存按字节编址，如果地址用 4 位十六进制数表示，那么最大可寻址的存储容量是多少字节？',
        choices: ['64', '64K', '64M', '64G'],
        correct: 1,
        answer: '地址范围是 0000～FFFF，共 16⁴ = 65 536 个地址。每个地址对应 1 字节，所以容量为 65 536 字节，即 64 KiB。'
      },
      {
        id: '2-7', topic: 'memory', title: 'C 函数的声明与调用',
        stem: '下列有关标准 C 语言函数的叙述，正确的是（ ）。',
        choices: [
          '实参与形参的数据类型必须保持一致。',
          '按照栈区的特性，先调用函数的活动记录一定比后调用函数的活动记录先进栈且后出栈。',
          '函数体内不能定义函数，但可以声明多个函数。',
          'C 语言采用值传递，因此无法实现引用传递的效果。'
        ],
        correct: 2,
        answer: '标准 C 允许在函数体内声明其他函数。调用原型可见的函数时，可按规则将实参转换为形参类型。两次顺序调用可以先完成第一次再进入第二次。传入地址时，函数通过指针写入调用者的对象，实参指针仍按值传递。'
      },
      {
        id: '2-8', topic: 'language', title: '恰有一个数为零',
        stem: '设 a、b、c 均为整数，以下哪个表达式可以判断它们当中恰有一个等于 0？',
        choices: ['a == 0 && b == 0 && c == 0', 'a == 0 || b == 0 || c == 0', '(a + b + c) == 2', '(!a + !b + !c) == 1'],
        correct: 3,
        answer: '整数 x 为 0 时 !x 等于 1，其余情况等于 0。因此三项之和恰好是零元素的个数。'
      },
      {
        id: '2-9', topic: 'language', title: '逗号表达式与 switch',
        stem: '设 x = 1、y = 2，执行下列代码后，y 的值是多少？',
        questionCode: `switch (x, y) {
    case 1: y += 2;
    case 2: y *= 3;
    case 3: y += 4; break;
    default: y = 0;
}`,
        choices: ['0', '6', '10', '16'],
        correct: 2,
        answer: '逗号表达式的值取最后一项 y，即 2。从 case 2 开始，y *= 3 得到 6。该分支后没有 break，接着执行 case 3 的 y += 4，结果为 10。'
      },
      {
        id: '2-10', topic: 'algorithms', title: '计算机组成与程序设计',
        stem: '判断以下四个叙述，有几个不正确？\n（1）冯·诺依曼计算机由输入设备、输出设备、内存、外存和 CPU 五个部件组成。\n（2）按照结构化程序设计的基本原则，应减少在循环中使用 break。\n（3）按照子程序设计原则，一个函数实现的功能应尽可能多。\n（4）只要解空间的取值范围有界，就可以采用穷举算法求解。',
        choices: ['1', '2', '3', '4'],
        correct: 1,
        answer: '按课内有限离散候选的语境，参考答案为 B。（1）经典五部件为运算器、控制器、存储器、输入设备、输出设备。（2）是结构化设计中减少额外出口的常见建议。（3）函数宜职责集中。（4）穷举需要能够逐个列出有限候选并判断。在有限整数范围内可以这样做。若把“有界”按一般数学含义理解，有界实数区间也含无穷多个数，此时（4）也不成立，结果为 C。'
      }
    ] },
    { title: '函数题', questions: [
      {
        id: '6-1', topic: 'algorithms', title: '整数重组二', score: 100,
        stem: '给定正整数 n 和两个各有 2n 位十进制数字的正整数 a、b。用 a 的后 n 位作为结果的前 n 位，用 b 的前 n 位作为结果的后 n 位。编写函数返回重组所得的整数。',
        input: '一行包含三个以空格分隔的整数 n、a、b。输入保证合法，输入和结果均在 int 的表示范围内。',
        output: '输出一行，为重组得到的整数。按整数输出省略前导零。',
        signature: 'int integerConcatenation(int a, int b, int n);',
        judge: String.raw`#include <stdio.h>

int integerConcatenation(int a, int b, int n);

int main(void) {
    int n, a, b;
    scanf("%d%d%d", &n, &a, &b);
    printf("%d\n", integerConcatenation(a, b, n));
    return 0;
}

/* 在这里填写答案 */`,
        samples: [['2 1234 9876', '3498'], ['2 1203 9876', '398']],
        limits: '代码 16 KB，时间 400 ms，内存 64 MB。',
        answer: '令 base = 10ⁿ。a % base 取 a 的后 n 位，b / base 取 b 的前 n 位。前一部分乘 base 腾出 n 个数位，再加后一部分。下面的代码可独立运行。函数题提交时填写 integerConcatenation。',
        code: String.raw`#include <stdio.h>

int integerConcatenation(int a, int b, int n) {
    int base = 1;
    for (int i = 0; i < n; ++i) {
        base *= 10;
    }
    return (a % base) * base + b / base;
}

int main(void) {
    int n, a, b;
    if (scanf("%d%d%d", &n, &a, &b) == 3) {
        printf("%d\n", integerConcatenation(a, b, n));
    }
    return 0;
}`
      },
      {
        id: '6-2', topic: 'algorithms', title: '分数加法', score: 100,
        stem: '输入两个正分数，编写函数计算它们的和，按最简分数形式输出。输入的两个分数均已约至最简，且均小于 1。',
        input: '一行包含四个以空格分隔的正整数，依次是第一个分数的分子、分母，第二个分数的分子、分母。输入合法，四个整数和两分母的最小公倍数均在 long long 的表示范围内。',
        output: '输出一行，格式为「分子/分母」。结果大于或等于 1 时仍按最简分数输出。由函数直接完成输出。',
        signature: 'void fractionAddition(long long numeratorA, long long denominatorA,\n                      long long numeratorB, long long denominatorB);',
        judge: String.raw`#include <stdio.h>

void fractionAddition(long long numeratorA, long long denominatorA,
                      long long numeratorB, long long denominatorB);

int main(void) {
    long long numeratorA, denominatorA, numeratorB, denominatorB;
    scanf("%lld%lld%lld%lld", &numeratorA, &denominatorA,
          &numeratorB, &denominatorB);
    fractionAddition(numeratorA, denominatorA, numeratorB, denominatorB);
    return 0;
}

/* 在这里填写答案 */`,
        samples: [['1 4 1 6', '5/12']],
        limits: '代码 16 KB，时间 400 ms，内存 64 MB。',
        answer: '用 d₁ / gcd(d₁, d₂) × d₂ 求最小公倍数 L，先除后乘可避免直接相乘越界。两个通分后的分子分别小于 L，但它们的和可能超过 LLONG_MAX。这里用 unsigned long long 保存和，再用分子与分母的最大公约数约分。函数题提交时填写 gcd 和 fractionAddition。',
        code: String.raw`#include <stdio.h>

static unsigned long long gcd(unsigned long long a, unsigned long long b) {
    while (b != 0) {
        unsigned long long remainder = a % b;
        a = b;
        b = remainder;
    }
    return a;
}

void fractionAddition(long long numeratorA, long long denominatorA,
                      long long numeratorB, long long denominatorB) {
    unsigned long long d1 = (unsigned long long)denominatorA;
    unsigned long long d2 = (unsigned long long)denominatorB;
    unsigned long long denominator = d1 / gcd(d1, d2) * d2;
    unsigned long long numerator =
        (unsigned long long)numeratorA * (denominator / d1)
        + (unsigned long long)numeratorB * (denominator / d2);
    unsigned long long divisor = gcd(numerator, denominator);
    printf("%llu/%llu\n", numerator / divisor, denominator / divisor);
}

int main(void) {
    long long n1, d1, n2, d2;
    if (scanf("%lld%lld%lld%lld", &n1, &d1, &n2, &d2) == 4) {
        fractionAddition(n1, d1, n2, d2);
    }
    return 0;
}`
      }
    ] },
    { title: '编程题', questions: [
      {
        id: '7-1', topic: 'algorithms', title: '李白买酒', score: 100,
        stem: '李白是唐代诗人，字太白，号青莲居士，后世称诗仙。题目引用民间流传的一首李白买酒的打油诗。\n李白街上走，提壶去买酒。遇店加一倍，见花喝一斗。三遇店和花，喝光壶中酒。借问此壶中，原有多少酒。\n诗中，李白遇店就把壶里的酒增加一倍，见花就喝掉一斗。每次都是先遇店再遇花，且遇到店一定遇到花。三次遇店和三次见花后酒恰好喝完，对应的初始酒量为 7/8 斗。\n现在给出最后剩下的酒量和遇店、见花的次数，求起初壶中有多少斗酒。',
        input: '一行两个以空格分隔的整数，依次为最后剩下的酒量和组数，均大于 0 且小于 10⁸。保证起初的酒量为大于 0 且小于 10⁸ 的整数。',
        output: '一行一个整数，为起初的酒量，单位为斗。',
        samples: [['9 3', '2']],
        limits: '代码 16 KB，时间 400 ms，内存 64 MB，栈 8192 KB。',
        answer: '正推一组是 x → 2x − 1，倒推一步是 x → (x + 1) / 2。题目保证整数解，途中各步都能整除。一旦倒推到 1，继续倒推仍为 1，可以提前结束。样例倒推 9 → 5 → 3 → 2。',
        code: String.raw`#include <stdio.h>

int main(void) {
    int amount, groups;
    if (scanf("%d%d", &amount, &groups) != 2) {
        return 0;
    }

    while (groups > 0 && amount > 1) {
        amount = (amount + 1) / 2;
        --groups;
    }

    printf("%d\n", amount);
    return 0;
}`
      },
      {
        id: '7-2', topic: 'algorithms', title: '数字长度之和', score: 100,
        stem: '对每组非负整数，求所有整数的十进制长度之和。例如 37 的长度是 2，0 的长度是 1。每组用 −1 标记结束。',
        input: '第一行为组数 n，0 < n ≤ 10。随后 n 行，每行包含若干以空格分隔的非负 int 整数，以 −1 结束。',
        output: '共 n 行。每行输出该组所有非负整数的长度之和，结束标记 −1 不计入。',
        samples: [[`2
37 54 18 92 39 40057181 8 84 75 15 33 83 85 8551151 81 33 89 -1
17 19 60 77 2 68510387 38 63 92 15232343 91 94 11 -1`, '44\n37']],
        limits: '代码 16 KB，时间 400 ms，内存 64 MB，栈 8192 KB。',
        answer: '每读到一个数就反复整除 10，每次加 1。用 do…while 至少计一次，0 的长度就能正确计为 1。读到 −1 后输出这组结果。',
        code: String.raw`#include <stdio.h>

int main(void) {
    int groups;
    if (scanf("%d", &groups) != 1) {
        return 0;
    }

    for (int i = 0; i < groups; ++i) {
        long long total = 0;
        int value;
        while (scanf("%d", &value) == 1 && value != -1) {
            do {
                ++total;
                value /= 10;
            } while (value != 0);
        }
        printf("%lld\n", total);
    }

    return 0;
}`
      },
      {
        id: '7-3', topic: 'algorithms', title: '复杂的密码锁', score: 100,
        stem: '密室逃脱游戏里的密码锁有三个转轮，每个转轮上的数字为 0～9。锁配有一个目标密码和两张牌，牌上数字分别为 k 和 N。\n如果当前状态为 (x, y, z)，一次变换后得到 (y, z, (y + k) mod 10)。原中间数字移到左侧，原右侧数字移到中间，新右侧数字为原中间数字加 k 后除以 10 的余数。若连续变换 N 次后的状态等于目标密码，则能够开锁。给定 k、N 和目标密码，找出所有可以开锁的初始状态。',
        input: '一行包含用空格分隔的 5 个整数，依次为 k、N 和目标密码的三位数字。输入合法，五个数均在 0～9 之间。',
        output: '输出若干行，每行包含用空格分隔的三个整数 a b c，代表一种初始状态。按字典序从小到大输出，先比较 a，a 相同则比较 b，b 相同则比较 c。保证有解。',
        samples: [['7 5 3 4 0', Array.from({ length: 10 }, (_, i) => i + ' 9 0').join('\n')]],
        limits: '代码 16 KB，时间 400 ms，内存 64 MB，栈 8192 KB。',
        answer: '按 000～999 枚举，一共 1000 个初态。每轮先保存由旧 y 计算出的新末位，再依次更新三位。N = 0 时循环不执行，仅目标本身符合条件。按整数递增枚举，拆出的数字三元组正好按字典序排列。',
        code: String.raw`#include <stdio.h>

int main(void) {
    int k, n, targetX, targetY, targetZ;
    if (scanf("%d%d%d%d%d", &k, &n, &targetX, &targetY, &targetZ) != 5) {
        return 0;
    }

    for (int initial = 0; initial < 1000; ++initial) {
        int a = initial / 100;
        int b = initial / 10 % 10;
        int c = initial % 10;
        int x = a, y = b, z = c;

        for (int step = 0; step < n; ++step) {
            int nextZ = (y + k) % 10;
            x = y;
            y = z;
            z = nextZ;
        }

        if (x == targetX && y == targetY && z == targetZ) {
            printf("%d %d %d\n", a, b, c);
        }
    }

    return 0;
}`
      }
    ] },
    { title: '主观题', questions: [
      {
        id: '8-1', topic: 'language', title: '简答题 1', score: 10,
        stem: '数据类型包含哪三个要素？请从这三个要素说明为什么 C 语言在定义变量时需要给出它的数据类型。',
        answer: '（1）取值集合或范围。类型说明变量可以表示哪些值，例如无符号整数表示非负整数。\n（2）表示和存储方式。类型让编译器确定对象需要的存储空间和对齐，以及如何解释其中的位。\n（3）允许的操作及其规则。编译器依此检查表达式、应用类型转换并选择相应的运算。例如整数除法与浮点除法按不同规则计算。'
      },
      {
        id: '8-2', topic: 'language', title: '简答题 2', score: 8,
        stem: '已知变量定义 char a, b; 和函数原型 void fun(char);。执行 fun(a + b) 时是否发生数据类型转换？如果没有，说明理由；如果有，描述发生了哪些转换。该调用可能存在什么问题？',
        answer: '发生转换。假设 a、b 已初始化。在常见 C 实现上，a、b 先经整数提升变成 int，按 int 相加。函数原型的形参是 char，所以相加结果再按赋值规则转换为 char 后传入。\n若和超出 char 的范围，传入的值可能改变。无符号 char 按其范围取模，有符号 char 的越界转换结果由实现定义，也可能引发实现定义的信号。若 a、b 存的是数字字符，要取数值应分别减去字符 \'0\'。严格来说，若 int 无法表示 char 的所有值，则整数提升得到 unsigned int。'
      },
      {
        id: '8-3', topic: 'memory', title: '简答题 3', score: 12,
        stem: '“栈区”存取数据的特性是什么？为什么这种特性有利于 C 语言函数的嵌套调用？\n假设一个程序有 a、b、c、d 四个函数，a 依次调用 b 和 c，b 调用 d，则调用关系写作 a→bc，b→d。另一个程序有 a、b、c、d、e、f 六个函数，每个函数恰好被调用一次。已知调用顺序为 abfced、返回顺序为 fcbdea，请按上述格式给出函数调用关系。',
        answer: '栈按后进先出工作。典型实现中，进入函数时压入保存返回位置等信息的栈帧，返回时弹出栈顶的栈帧。被调用者先结束，调用者保留自己的执行状态并在此后继续运行。\n调用关系为 a→be，b→fc，e→d。先进入 a、b、f，f 返回后进入 c，c、b 依次返回。再进入 e、d，最后 d、e、a 依次返回。'
      },
      {
        id: '8-4', topic: 'algorithms', title: '算法设计题', score: 50,
        stem: '151 既是质数又是回文数（从左到右与从右到左读起来一样），所以 151 是回文质数。请写程序找出区间 [a, b] 内的所有回文质数，其中 5 ≤ a ≤ b ≤ 100000。',
        input: '一行两个以空格分隔的整数，依次为 a 和 b。',
        output: '每个回文质数输出一行，从小到大输出。测试用例保证输入合法，且至少存在一个回文质数。',
        samples: [['100 200', '101\n131\n151\n181\n191']],
        tasks: [
          '设计函数 isPalindrome，判断一个正整数是否为回文数。给出函数原型，并解释参数及返回值的含义。',
          '设计函数 isPrime，判断一个正整数是否为质数。给出函数原型，并解释参数及返回值的含义。',
          '用伪代码或 C 语言代码描述函数 isPalindrome 的算法实现。',
          '用伪代码或 C 语言代码描述函数 isPrime 的算法实现。',
          '用伪代码或 C 语言代码描述 main 函数的算法实现。main 函数需要调用上述设计的子函数。'
        ],
        instruction: '答题时先写出每个问题的编号。',
        answer: '1. int isPalindrome(int n); 参数 n 是待判断的正整数。十进制表示为回文则返回 1，否则返回 0。\n2. int isPrime(int n); 参数 n 是待判断的正整数。是质数则返回 1，否则返回 0。\n3. 逐位取末位并反转，得到的数和原数相同即为回文。\n4. 小于 2 的数直接排除。试除到 √n，若发现因子则返回 0，否则返回 1。代码用 d ≤ n / d 表示试除上界。\n5. 从 a 到 b 枚举，依次判断回文和质数，满足两个条件就单独输出一行。以下完整程序按第 3～5 问标注。',
        code: String.raw`#include <stdio.h>

/* 第 3 问 */
int isPalindrome(int n) {
    long long reversed = 0;
    for (int remaining = n; remaining > 0; remaining /= 10) {
        reversed = reversed * 10 + remaining % 10;
    }
    return reversed == n;
}

/* 第 4 问 */
int isPrime(int n) {
    if (n < 2) {
        return 0;
    }
    for (int d = 2; d <= n / d; ++d) {
        if (n % d == 0) {
            return 0;
        }
    }
    return 1;
}

/* 第 5 问 */
int main(void) {
    int a, b;
    if (scanf("%d%d", &a, &b) != 2) {
        return 0;
    }
    for (int n = a; n <= b; ++n) {
        if (isPalindrome(n) && isPrime(n)) {
            printf("%d\n", n);
        }
    }
    return 0;
}`
      }
    ] }
  ]
};
