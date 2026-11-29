'use strict';

select('exam-intro').textContent = '按题型和知识块找题，勾选组卷，或从筛选结果中随机抽题。';
mountTheme();
mountQuiz();
document.getElementById('exam-quiz').addEventListener('click', async event => {
  const button = event.target.closest('.copy-code');
  if (!button) return;
  const code = button.closest('.code-block').querySelector('code').textContent;
  try {
    await navigator.clipboard.writeText(code);
    button.textContent = '已复制';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(button.closest('.code-block').querySelector('code'));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    button.textContent = '代码已选中';
  }
  setTimeout(() => { button.textContent = '复制'; }, 1600);
});
