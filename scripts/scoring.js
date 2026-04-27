function calculateRiasecScores(questions, answers) {
  const totals = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  const counts = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };

  questions.forEach((question, index) => {
    const value = Number(answers[index] || 0);
    totals[question.type] += value;
    counts[question.type] += 5;
  });

  const percentages = Object.keys(totals).reduce((acc, key) => {
    acc[key] = counts[key] ? Math.round((totals[key] / counts[key]) * 100) : 0;
    return acc;
  }, {});

  const ranked = Object.entries(percentages).sort((a, b) => b[1] - a[1]);
  return { totals, percentages, ranked };
}
