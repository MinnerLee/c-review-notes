'use strict';

function examPaperPrompt(question) {
  const format = (label, value) => value ? '<p><strong>' + label + '</strong>　' + htmlEscape(value) + '</p>' : '';
  return (question.questionCode ? codeBlock(question.questionCode) : '') +
    format('输入格式', question.input) + format('输出格式', question.output) +
    (question.signature ? '<p><strong>函数接口</strong></p>' + codeBlock(question.signature) : '') +
    (question.judge ? '<details><summary>评测程序示例</summary>' + codeBlock(question.judge) + '</details>' : '') +
    (question.samples?.map(([input, output], index) => '<div class="exam-case">' +
      '<div><strong>样例 ' + (index + 1) + ' 输入</strong>' + tree(input) + '</div>' +
      '<div><strong>样例 ' + (index + 1) + ' 输出</strong>' + tree(output) + '</div></div>').join('') ?? '') +
    (question.tasks ? '<ol>' + question.tasks.map(task => '<li>' + htmlEscape(task) + '</li>').join('') + '</ol>' : '') +
    format('答题要求', question.instruction) + format('限制', question.limits);
}

function completeExerciseCode(exercise) {
  if (!exercise.driver) return exercise.code.trim();
  const headers = exercise.driver.match(/^#include[^\n]*/gm) ?? [];
  const driver = exercise.driver.replace(/^#include[^\n]*/gm, '').trim();
  return ['#include <stdio.h>', ...headers, '', exercise.code.trim(), '', driver].join('\n');
}

function codingExerciseMarkup(exercise) {
  const [sampleInput] = exercise.cases[0];
  const sample = (value) => '<pre class="tree">' + htmlEscape(value || '（空行）') + '</pre>';
  const cases = exercise.cases.map(([input, output], index) => `
    <div class="exam-case"><div><strong>样例 ${index + 1} 输入</strong>${sample(input)}</div>
    <div><strong>预期输出</strong>${sample(output)}</div></div>`).join('');
  return `<p class="exam-type">${exercise.type}</p>
    <p>${htmlEscape(exercise.prompt)}</p>
    ${exercise.signature ? codeBlock(exercise.signature) : ''}
    <div class="sample-check" data-sample="${exercise.id}">
      <p><strong>先推一遍样例输出</strong></p>${sample(sampleInput)}
      <label>你的输出<textarea rows="3" spellcheck="false"></textarea></label>
      <button class="button sample-compare" type="button">核对输出</button>
      <p class="feedback" role="status" hidden></p>
    </div>
    <details><summary>提示</summary><p>${htmlEscape(exercise.hint)}</p></details>
    <details><summary>样例与边界检查</summary>${cases}</details>
    <details><summary>推导和完整 C11 代码</summary>
      <ol>${exercise.steps.map((step) => '<li>' + htmlEscape(step) + '</li>').join('')}</ol>
      ${exercise.driver ? '<p>以下代码可直接编译。本地用 main 验证函数，评测平台已给 main 时只填写所要求的函数及辅助函数。</p>' : ''}
      ${codeBlock(completeExerciseCode(exercise))}
    </details>
    <p class="exam-reference">对应回忆卷 · ${examReferences(exercise.source)}</p>`;
}

function mountSampleChecks(root) {
  const normalize = (value) => value.replace(/\r\n?/g, '\n').replace(/\n$/, '');
  root.addEventListener('click', (event) => {
    const button = event.target.closest('.sample-compare');
    if (!button) return;
    const card = button.closest('[data-sample]');
    const exercise = codingExercises.find(({ id }) => id === card.dataset.sample);
    const correct = normalize(card.querySelector('textarea').value) === normalize(exercise.cases[0][1]);
    const feedback = card.querySelector('.feedback');
    feedback.hidden = false;
    feedback.dataset.correct = String(correct);
    feedback.textContent = correct ? '样例输出一致。' : '输出有差异。核对每行的数值、空格和顺序，也可以展开样例对照。';
  });
}

const examChapter = {
  id: 'exam', title: '期中与期末复习', summary: '按历年回忆卷梳理考点，练单选、填空、简答、函数题和编程题。',
  sections: [
    lesson('review', '考点与练习入口', `
      <p>考试自测页收录历年试卷题目、BYR Docs 回忆卷题意及同考点练习。可按当前复习范围选做。</p>
      <ul class="exam-jump">
        <li><a href="#exam/number-systems">计算机基础与补码</a></li>
        <li><a href="#exam/memory-and-types">期末 C11 易错点</a></li>
        <li><a href="#exam/quiz">单选与填空自测</a></li>
        <li><a href="#exam/short-answers">简答得分点</a></li>
        <li><a href="#exam/coding">算法设计与机试</a></li>
      </ul>
      <p>期中重点练表达式、数位处理、函数调用和算法描述。结构化程序通常由顺序、选择、循环组成。全加器的和是 <code>A XOR B XOR Cin</code>，至少两个输入为 1 时产生进位。期末在基础上再练二维数组、结构体、指针、生存期和排序。</p>
      <table><thead><tr><th scope="col">回忆卷</th><th scope="col">复习时优先练</th></tr></thead><tbody>
        <tr><td>${examReferences('mid')}</td><td>表达式判读、数位累积、函数调用顺序、回文算法拆分。</td></tr>
        <tr><td>${examReferences('cs')}</td><td>字符串边界、数组指针和动态内存，练函数接口与二维窗口。</td></tr>
        <tr><td>${examReferences('com')}</td><td>机试输入输出、分档优惠、整行字符处理、质数配对和排名。</td></tr>
        <tr><td>${examReferences('ee')}</td><td>数制补码、计算机组成、操作系统和网络基础。</td></tr>
        <tr><td>${examReferences('old')}</td><td>输出数组、按行处理矩阵、记录筛选和多关键字排序。</td></tr>
      </tbody></table>`),
    ...examReviewSections,
    lesson('quiz', '单选与填空自测', '<p>按题型或知识块找题，支持目录勾选、随机抽题、逐题核对和模拟交卷。</p><a class="button primary" href="exam.html">进入考试自测</a>'),
    lesson('short-answers', '简答题与得分点', `
      <p>先写出定义、推导或声明，再展开逐项核对。</p>
      ${courseShortAnswers.map(([topic, question, points, diagram]) => {
        const [, label, destination] = examTopics.find(([id]) => id === topic);
        return `<details><summary>${htmlEscape(question)}</summary>
          ${diagram ? tree(diagram) : ''}<ol>${points.map((point) => '<li>' + htmlEscape(point) + '</li>').join('')}</ol>
          <p class="exam-reference">自编题 · <a href="index.html${destination}">复习${label}</a></p></details>`;
      }).join('')}
      ${extraShortAnswers.map(([source, question, points, diagram]) => `<details><summary>${htmlEscape(question)}</summary>
        ${diagram ? tree(diagram) : ''}<ol>${points.map((point) => '<li>' + htmlEscape(point) + '</li>').join('')}</ol>
        <p class="exam-reference">对应回忆卷 · ${examReferences(source)}</p></details>`).join('')}
      ${shortAnswers.map(([question, answer]) => '<details><summary>' + htmlEscape(question) +
        '</summary><p>' + htmlEscape(answer) + '</p></details>').join('')}`),
    lesson('coding', '算法设计与机试练习目录', `
      <p>按题型选择。先自己写接口、推样例，再打开提示和参考实现。<a href="#exam/algorithm-plan">查看算法推导步骤</a></p>
      <ul>${codingExercises.map((exercise) => `<li><a href="#exam/${exercise.id}">${exercise.title}</a> <span class="exam-type">${exercise.type}</span></li>`).join('')}</ul>`),
    ...codingExercises.map((exercise) => lesson(exercise.id, exercise.title, codingExerciseMarkup(exercise)))
  ]
};
