// Форма слова по числу (Я6): plural(5, ["вопрос", "вопроса", "вопросов"]) → «вопросов»
export function plural(n: number, [one, few, many]: [string, string, string]) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b > 1 && b < 5) return few;
  if (b === 1) return one;
  return many;
}

export const questionsWord = (n: number) => `${n} ${plural(n, ["вопрос", "вопроса", "вопросов"])}`;
