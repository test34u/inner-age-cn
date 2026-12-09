import { describe, expect, it } from "vitest";
import { AXES, QUESTIONS, QUESTION_WEIGHTS } from "../data/questions";
import {
  calculateResult,
  compareActualAge,
  createQuiz,
  MAX_AXIS_SCORE,
  MAX_TOTAL_SCORE,
} from "./scoring";

describe("题库", () => {
  it("包含 60 题，每个维度 12 题，每种权重 3 题", () => {
    expect(QUESTIONS).toHaveLength(60);
    for (const axis of AXES) {
      const axisQuestions = QUESTIONS.filter((question) => question.axis === axis.key);
      expect(axisQuestions).toHaveLength(12);
      for (const weight of QUESTION_WEIGHTS) {
        expect(axisQuestions.filter((question) => question.weight === weight)).toHaveLength(3);
      }
    }
  });

  it("所有题目都有四个合法选项和独立编号", () => {
    expect(new Set(QUESTIONS.map((question) => question.id)).size).toBe(60);
    for (const question of QUESTIONS) {
      expect(question.options).toHaveLength(4);
      expect(question.options.map((option) => option.value).sort()).toEqual([0, 1, 3, 4]);
    }
  });
});

describe("抽题", () => {
  it("每次抽取 20 题，每个维度覆盖四种权重", () => {
    const quiz = createQuiz();
    expect(quiz).toHaveLength(20);
    for (const axis of AXES) {
      const selected = quiz.filter((question) => question.axis === axis.key);
      expect(selected).toHaveLength(4);
      expect(new Set(selected.map((question) => question.weight))).toEqual(new Set(QUESTION_WEIGHTS));
    }
  });

  it("重测优先避开上一轮题目", () => {
    const first = createQuiz();
    const second = createQuiz(QUESTIONS, Math.random, new Set(first.map((question) => question.id)));
    const repeated = second.filter((question) => first.some((item) => item.id === question.id));
    expect(repeated).toHaveLength(0);
  });
});

describe("计分", () => {
  it("最低和最高答案分别映射到 8 岁和 88 岁", () => {
    const quiz = createQuiz();
    const lowest = calculateResult(quiz, quiz.map(() => 0));
    const highest = calculateResult(quiz, quiz.map(() => 4));
    expect(lowest.score).toBe(0);
    expect(lowest.age).toBe(8);
    expect(highest.score).toBe(MAX_TOTAL_SCORE);
    expect(highest.age).toBe(88);
    expect(highest.axes.every((axis) => axis.score === MAX_AXIS_SCORE && axis.age === 88)).toBe(true);
  });

  it("未完成作答时不会生成结果", () => {
    const quiz = createQuiz();
    expect(() => calculateResult(quiz, Array(20).fill(undefined))).toThrow("请完成全部题目");
  });

  it("实际年龄比较只在有效范围内显示", () => {
    expect(compareActualAge(30, 30)).toContain("正好相同");
    expect(compareActualAge(40, 30)).toContain("大 10 岁");
    expect(compareActualAge(20, 30)).toContain("小 10 岁");
    expect(compareActualAge(30, 121)).toBeNull();
  });
});
