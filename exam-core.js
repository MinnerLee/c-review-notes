'use strict';

function loadExamCore() {
  try {
    const bytes = Uint8Array.from(atob(examCoreWasm), character => character.charCodeAt(0));
    return new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports;
  } catch {
    return null;
  }
}

const examCore = loadExamCore();
const examTextEncoder = new TextEncoder();

function examAnswersMatch(response, expected, normalize = false) {
  if (normalize) {
    // Keep the browser's NFKC and case conversion, including contextual Unicode rules.
    const canonicalize = value => value.trim().normalize('NFKC').replace(/[ \t]+/g, '').toLowerCase();
    response = canonicalize(response);
    expected = canonicalize(expected);
  }
  if (!examCore) {
    const clean = value => value.replace(/−/g, '-');
    return normalize ? clean(response) === clean(expected) : response === expected;
  }
  const left = examTextEncoder.encode(response);
  const right = examTextEncoder.encode(expected);
  const length = left.length + right.length;
  const offset = examCore.prepare_exchange(length);
  const buffer = new Uint8Array(examCore.memory.buffer, offset, length);
  buffer.set(left);
  buffer.set(right, left.length);
  return Boolean(examCore.matches_answer(left.length, normalize));
}

function shuffleExamQuestions(questions) {
  if (examCore) {
    const randomWord = () => Math.floor(Math.random() * 0x100000000);
    const offset = examCore.shuffled_indices(questions.length, randomWord(), randomWord());
    const indices = new DataView(examCore.memory.buffer, offset, questions.length * 4);
    return Array.from(questions, (_, i) => questions[indices.getUint32(i * 4, true)]);
  }
  const shuffled = [...questions];
  for (let i = 0; i < shuffled.length; ++i) {
    const j = i + Math.floor(Math.random() * (shuffled.length - i));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
