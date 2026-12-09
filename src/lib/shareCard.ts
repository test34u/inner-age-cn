import type { QuizResult } from "./scoring";

const WIDTH = 1080;
const HEIGHT = 1350;

function roundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
}

function wrapLines(context: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const character of text) {
    if (line && context.measureText(line + character).width > maxWidth) {
      lines.push(line);
      line = character;
    } else {
      line += character;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawWrappedText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 4,
) {
  const lines = wrapLines(context, text, maxWidth).slice(0, maxLines);
  lines.forEach((line, index) => context.fillText(line, x, y + index * lineHeight));
  return y + lines.length * lineHeight;
}

export function downloadResultCard(result: QuizResult, nickname: string) {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("当前浏览器不支持生成图片");

  context.fillStyle = "#f5f1e8";
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.strokeStyle = "rgba(40, 88, 71, 0.08)";
  context.lineWidth = 1;
  for (let x = 40; x < WIDTH; x += 48) {
    for (let y = 40; y < HEIGHT; y += 48) {
      context.beginPath();
      context.arc(x, y, 1.5, 0, Math.PI * 2);
      context.stroke();
    }
  }

  context.fillStyle = "#285847";
  roundedRect(context, 70, 58, 56, 56, 17);
  context.fill();
  context.strokeStyle = "#f6c85f";
  context.lineWidth = 4;
  context.beginPath();
  context.arc(98, 86, 14, 0.2, Math.PI * 1.75);
  context.stroke();
  context.beginPath();
  context.arc(98, 86, 7, 0.2, Math.PI * 1.75);
  context.stroke();

  context.fillStyle = "#20372f";
  context.font = '700 30px "PingFang SC", "Microsoft YaHei", sans-serif';
  context.fillText("心里几岁", 146, 96);
  context.fillStyle = "#728078";
  context.font = '400 20px "PingFang SC", "Microsoft YaHei", sans-serif';
  context.textAlign = "right";
  context.fillText("大陆生活版 · 内心年龄观察报告", 1008, 94);
  context.textAlign = "left";

  context.fillStyle = "#728078";
  context.font = '500 24px "PingFang SC", "Microsoft YaHei", sans-serif';
  context.fillText(nickname ? `${nickname} 的内心年龄是` : "你的内心年龄是", 76, 205);

  context.fillStyle = "#20372f";
  context.font = '800 260px "Arial Rounded MT Bold", "PingFang SC", sans-serif';
  context.fillText(String(result.age), 65, 455);
  const ageWidth = context.measureText(String(result.age)).width;
  context.font = '700 54px "PingFang SC", "Microsoft YaHei", sans-serif';
  context.fillText("岁", 85 + ageWidth, 444);

  context.fillStyle = "#ee7c57";
  roundedRect(context, 690, 260, 315, 86, 43);
  context.fill();
  context.fillStyle = "#fffaf2";
  context.font = '700 34px "PingFang SC", "Microsoft YaHei", sans-serif';
  context.textAlign = "center";
  context.fillText(result.band.name, 847, 316);
  context.textAlign = "left";

  context.fillStyle = "#20372f";
  context.font = '700 39px "PingFang SC", "Microsoft YaHei", sans-serif';
  const headlineBottom = drawWrappedText(context, result.band.headline, 76, 525, 925, 56, 2);
  context.fillStyle = "#5d6c64";
  context.font = '400 25px "PingFang SC", "Microsoft YaHei", sans-serif';
  drawWrappedText(context, result.band.comment, 76, headlineBottom + 32, 920, 42, 3);

  context.fillStyle = "#fffdf8";
  roundedRect(context, 66, 760, 948, 394, 30);
  context.fill();
  context.strokeStyle = "#dedfd5";
  context.lineWidth = 2;
  context.stroke();

  context.fillStyle = "#20372f";
  context.font = '700 27px "PingFang SC", "Microsoft YaHei", sans-serif';
  context.fillText("五项内心年龄", 104, 815);
  context.fillStyle = "#8a948e";
  context.font = '400 19px "PingFang SC", "Microsoft YaHei", sans-serif';
  context.textAlign = "right";
  context.fillText(`综合观察分 ${result.score} / 600`, 970, 813);
  context.textAlign = "left";

  result.axes.forEach((axis, index) => {
    const y = 867 + index * 53;
    context.fillStyle = "#56675f";
    context.font = '500 23px "PingFang SC", "Microsoft YaHei", sans-serif';
    context.fillText(axis.name, 105, y + 8);
    context.fillStyle = "#e6e8df";
    roundedRect(context, 280, y - 7, 555, 18, 9);
    context.fill();
    context.fillStyle = index % 2 === 0 ? "#285847" : "#ee7c57";
    roundedRect(context, 280, y - 7, Math.max(18, ((axis.age - 8) / 80) * 555), 18, 9);
    context.fill();
    context.fillStyle = "#20372f";
    context.font = '700 23px "PingFang SC", "Microsoft YaHei", sans-serif';
    context.textAlign = "right";
    context.fillText(`${axis.age} 岁`, 966, y + 8);
    context.textAlign = "left";
  });

  context.fillStyle = "#285847";
  context.font = '600 22px "PingFang SC", "Microsoft YaHei", sans-serif';
  context.fillText("年龄没有好坏，每种节奏都有自己的可爱。", 76, 1232);
  context.fillStyle = "#8a948e";
  context.font = '400 19px "PingFang SC", "Microsoft YaHei", sans-serif';
  context.fillText("本结果仅供娱乐与自我观察，不构成专业心理评估。", 76, 1276);
  context.textAlign = "right";
  context.fillText(window.location.host, 1005, 1276);
  context.textAlign = "left";

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `心里几岁-${result.age}岁.png`;
    link.click();
    URL.revokeObjectURL(url);
  }, "image/png");
}
