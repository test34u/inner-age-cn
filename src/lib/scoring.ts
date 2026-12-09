import {
  AXES,
  BANDS,
  QUESTIONS,
  QUESTIONS_PER_AXIS,
  QUESTION_WEIGHTS,
  type AxisKey,
  type OptionValue,
  type Question,
} from "../data/questions";

export const MIN_AGE = 8;
export const MAX_AGE = 88;
export const MAX_AXIS_SCORE = QUESTION_WEIGHTS.reduce((sum, weight) => sum + weight, 0) * 4;
export const MAX_TOTAL_SCORE = MAX_AXIS_SCORE * AXES.length;

export type AxisResult = {
  key: AxisKey;
  name: string;
  description: string;
  young: string;
  old: string;
  score: number;
  age: number;
};

export type QuizResult = {
  score: number;
  age: number;
  band: (typeof BANDS)[number];
  axes: AxisResult[];
  youngest: AxisResult;
  oldest: AxisResult;
};

export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

function hasAxisRun(questions: Question[], runLength: number): boolean {
  let currentRun = 1;
  for (let index = 1; index < questions.length; index += 1) {
    currentRun = questions[index].axis === questions[index - 1].axis ? currentRun + 1 : 1;
    if (currentRun >= runLength) return true;
  }
  return false;
}

export function createQuiz(
  bank: Question[] = QUESTIONS,
  random: () => number = Math.random,
  excludedIds: ReadonlySet<number> = new Set(),
): Question[] {
  const selected: Question[] = [];

  for (const axis of AXES) {
    for (const weight of QUESTION_WEIGHTS) {
      const candidates = bank.filter((question) => question.axis === axis.key && question.weight === weight);
      const fresh = shuffle(candidates.filter((question) => !excludedIds.has(question.id)), random);
      const previous = shuffle(candidates.filter((question) => excludedIds.has(question.id)), random);
      const question = [...fresh, ...previous][0];
      if (!question) throw new Error(`题库缺少 ${axis.key} 维度、权重 ${weight} 的题目`);
      selected.push(question);
    }
  }

  let ordered = shuffle(selected, random);
  for (let attempt = 0; attempt < 20 && hasAxisRun(ordered, 3); attempt += 1) {
    ordered = shuffle(selected, random);
  }

  return ordered.map((question) => ({
    ...question,
    options: shuffle(question.options, random),
  }));
}

function scoreToAge(score: number, maximum: number): number {
  const ratio = Math.min(1, Math.max(0, score / maximum));
  return Math.round(MIN_AGE + (MAX_AGE - MIN_AGE) * ratio);
}

export function calculateResult(
  questions: Question[],
  answers: readonly (OptionValue | undefined)[],
): QuizResult {
  if (questions.length !== AXES.length * QUESTIONS_PER_AXIS || answers.some((answer) => answer === undefined)) {
    throw new Error("请完成全部题目后再生成结果");
  }

  const scores = Object.fromEntries(AXES.map((axis) => [axis.key, 0])) as Record<AxisKey, number>;
  let totalScore = 0;

  questions.forEach((question, index) => {
    const value = answers[index];
    if (value === undefined) return;
    const weightedScore = value * question.weight;
    scores[question.axis] += weightedScore;
    totalScore += weightedScore;
  });

  const age = scoreToAge(totalScore, MAX_TOTAL_SCORE);
  const axes = AXES.map((axis) => ({
    key: axis.key,
    name: axis.name,
    description: axis.description,
    young: axis.young,
    old: axis.old,
    score: scores[axis.key],
    age: scoreToAge(scores[axis.key], MAX_AXIS_SCORE),
  }));
  const band = [...BANDS].reverse().find((item) => age >= item.min) ?? BANDS[0];
  const youngest = axes.reduce((result, axis) => (axis.age < result.age ? axis : result), axes[0]);
  const oldest = axes.reduce((result, axis) => (axis.age > result.age ? axis : result), axes[0]);

  return { score: totalScore, age, band, axes, youngest, oldest };
}

export function compareActualAge(mentalAge: number, actualAge?: number): string | null {
  if (!actualAge || !Number.isInteger(actualAge) || actualAge < 6 || actualAge > 120) return null;
  const difference = mentalAge - actualAge;
  const absolute = Math.abs(difference);

  if (difference === 0) return "和实际年龄正好相同，里外同步得很默契。";
  if (Math.abs(difference) <= 3) return `和实际年龄只差 ${absolute} 岁，基本处于同一时区。`;
  if (difference >= 30) return `比实际年龄大 ${absolute} 岁，你的内心已经提前喝过几轮茶了。`;
  if (difference >= 10) return `比实际年龄大 ${absolute} 岁，初次见面容易被当成靠谱前辈。`;
  if (difference > 0) return `比实际年龄大 ${absolute} 岁，比身份证上的自己多了一点从容。`;
  if (difference <= -30) return `比实际年龄小 ${absolute} 岁，心里那台玩具车至今电量充足。`;
  if (difference <= -10) return `比实际年龄小 ${absolute} 岁，内心还留着很长的暑假。`;
  return `比实际年龄小 ${absolute} 岁，今天的你也比昨天多了一点少年感。`;
}
