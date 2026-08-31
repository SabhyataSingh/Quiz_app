// Fisher-Yates shuffle — same algorithm the original vanilla-JS app used.
// Never mutates the input array.
export function shuffleArray(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Shuffles a question's options while keeping track of which shuffled
// index is the correct answer (mirrors render() in the original script.js).
export function shuffleQuestionOptions(question) {
  const originalCorrectText = question.options[question.correctAnswer];
  const shuffledOptions = shuffleArray(question.options);
  const shuffledCorrectIndex = shuffledOptions.indexOf(originalCorrectText);
  return { shuffledOptions, shuffledCorrectIndex };
}
