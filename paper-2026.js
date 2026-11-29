'use strict';

const paperEscape = value => value.replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const paperParagraphs = value => value.split('\n').map(line => '<p>' + paperEscape(line) + '</p>').join('');
const paperCode = value => '<pre><code>' + paperEscape(value) + '</code></pre>';
const optionLetters = 'ABCD';

function paperQuestionMarkup(question) {
  const { id, title, score, stem, input, output, questionCode, choices, signature, judge,
    samples, limits, tasks, instruction, correct, answer, code } = question;
  const points = score ?? (choices ? 2 : null);
  const head = '<h3>' + id + ' ' + paperEscape(title) + (points ? ' <span>（' + points + ' 分）</span>' : '') + '</h3>';
  const format = (label, value) => value ? '<h4>' + label + '</h4>' + paperParagraphs(value) : '';
  const options = choices ? '<ol class="paper-options" type="A">' +
    choices.map(choice => '<li>' + paperEscape(choice) + '</li>').join('') + '</ol>' : '';
  const samplesMarkup = samples?.map(([sampleInput, sampleOutput], index) =>
    '<div class="paper-sample"><div><h4>样例 ' + (index + 1) + ' 输入</h4>' + paperCode(sampleInput) +
    '</div><div><h4>样例 ' + (index + 1) + ' 输出</h4>' + paperCode(sampleOutput) + '</div></div>').join('') ?? '';
  const tasksMarkup = tasks ? '<h4>问题</h4><ol>' + tasks.map(task => '<li>' + paperEscape(task) + '</li>').join('') +
    '</ol><p>' + paperEscape(instruction) + '</p>' : '';
  const answerHeading = '参考答案' + (choices ? ' · ' + optionLetters[correct] + '（' + paperEscape(choices[correct]) + '）' : '');
  return '<article class="paper-question" id="q-' + id + '">' + head + paperParagraphs(stem) +
    (questionCode ? paperCode(questionCode) : '') + options + format('输入格式', input) + format('输出格式', output) +
    (signature ? '<h4>函数接口</h4>' + paperCode(signature) : '') +
    (judge ? '<h4>评测程序示例</h4>' + paperCode(judge) : '') + samplesMarkup +
    (limits ? '<p class="paper-limits">' + paperEscape(limits) + '</p>' : '') + tasksMarkup +
    '<details class="paper-answer"><summary>' + answerHeading + '</summary>' +
    paperParagraphs(answer) + (code ? paperCode(code) : '') + '</details></article>';
}

document.getElementById('paper-title').textContent = autumn2026Paper.title;
document.getElementById('paper-subtitle').textContent = autumn2026Paper.subtitle;
document.getElementById('paper-nav').innerHTML = autumn2026Paper.sections.map(({ title, questions }, index) =>
  '<a href="#section-' + index + '">' + title + '（' + questions.length + '）</a>').join('') +
  '<a href="exam.html?source=mid26">自测这套卷</a>' +
  '<button type="button" class="button" id="paper-toggle" aria-pressed="false">展开全部答案</button>';
document.getElementById('paper-questions').innerHTML = autumn2026Paper.sections.map(({ title, questions }, index) =>
  '<section id="section-' + index + '"><h2>' + title + '</h2>' +
  questions.map(paperQuestionMarkup).join('') + '</section>').join('');

const paperAnswers = [...document.querySelectorAll('.paper-answer')];
const paperToggle = document.getElementById('paper-toggle');
const updatePaperToggle = () => {
  const allOpen = paperAnswers.every(answer => answer.open);
  paperToggle.setAttribute('aria-pressed', String(allOpen));
  paperToggle.textContent = allOpen ? '收起全部答案' : '展开全部答案';
};
for (const answer of paperAnswers) {
  const summary = answer.querySelector('summary');
  const fullLabel = summary.textContent;
  const label = document.createElement('span');
  label.className = 'paper-answer-reveal';
  label.textContent = fullLabel;
  const prompt = document.createElement('span');
  prompt.className = 'paper-answer-prompt';
  prompt.textContent = '查看参考答案';
  summary.replaceChildren(prompt, label);
  answer.addEventListener('toggle', updatePaperToggle);
}
paperToggle.addEventListener('click', () => {
  const open = !paperAnswers.every(answer => answer.open);
  paperAnswers.forEach(answer => { answer.open = open; });
  updatePaperToggle();
});

let beforePrintState = [];
window.addEventListener('beforeprint', () => {
  beforePrintState = paperAnswers.map(answer => answer.open);
  paperAnswers.forEach(answer => { answer.open = true; });
});
window.addEventListener('afterprint', () => {
  paperAnswers.forEach((answer, index) => { answer.open = beforePrintState[index]; });
});
if (new URLSearchParams(location.search).has('print')) {
  paperAnswers.forEach(answer => { answer.open = true; });
}
if (location.hash && /^#[\w-]+$/.test(location.hash)) {
  document.querySelector(location.hash)?.scrollIntoView({ block: 'start' });
}
mountTheme();
