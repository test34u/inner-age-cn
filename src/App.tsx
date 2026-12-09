import {
  ArrowRight,
  CalendarRange,
  Check,
  ChevronLeft,
  Clock3,
  Compass,
  Download,
  HandHeart,
  Heart,
  Layers3,
  Link2,
  LockKeyhole,
  RotateCcw,
  Share2,
  ShieldCheck,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { AXES, type AxisKey, type OptionValue, type Question } from "./data/questions";
import { calculateResult, compareActualAge, createQuiz } from "./lib/scoring";
import { downloadResultCard } from "./lib/shareCard";

type Phase = "intro" | "quiz" | "result";

const axisIcons = {
  emotion: Heart,
  foresight: CalendarRange,
  duty: HandHeart,
  distance: UsersRound,
  curiosity: Compass,
} satisfies Record<AxisKey, typeof Heart>;

function Brand() {
  return (
    <div className="brand" aria-label="心里几岁">
      <span className="brand-mark" aria-hidden="true"><span /><span /></span>
      <span>心里几岁</span>
      <span className="brand-tag">大陆生活版</span>
    </div>
  );
}

function AxisIcon({ axis, size = 22 }: { axis: AxisKey; size?: number }) {
  const Icon = axisIcons[axis];
  return <Icon size={size} strokeWidth={1.8} aria-hidden="true" />;
}

export default function App() {
  const [phase, setPhase] = useState<Phase>("intro");
  const [nickname, setNickname] = useState("");
  const [actualAge, setActualAge] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<(OptionValue | undefined)[]>([]);
  const [current, setCurrent] = useState(0);
  const [notice, setNotice] = useState("");

  const result = useMemo(
    () => (phase === "result" ? calculateResult(questions, answers) : null),
    [phase, questions, answers],
  );

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 2400);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    document.title = phase === "result" && result
      ? `我的内心年龄是 ${result.age} 岁｜心里几岁`
      : "心里几岁｜大陆生活版心理年龄测试";
  }, [phase, result]);

  const beginQuiz = (avoidPrevious = false) => {
    const excluded = avoidPrevious ? new Set(questions.map((question) => question.id)) : new Set<number>();
    const nextQuestions = createQuiz(undefined, Math.random, excluded);
    setQuestions(nextQuestions);
    setAnswers(Array(nextQuestions.length).fill(undefined));
    setCurrent(0);
    setPhase("quiz");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleStart = (event: FormEvent) => {
    event.preventDefault();
    beginQuiz();
  };

  const handleAnswer = (value: OptionValue) => {
    const nextAnswers = [...answers];
    nextAnswers[current] = value;
    setAnswers(nextAnswers);
    if (current === questions.length - 1) {
      setPhase("result");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setCurrent((index) => index + 1);
    }
  };

  const goHome = () => {
    setPhase("intro");
    setQuestions([]);
    setAnswers([]);
    setCurrent(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setNotice("链接已复制，可以发给朋友了");
    } catch {
      setNotice("复制失败，请手动复制地址栏链接");
    }
  };

  const shareResult = async () => {
    if (!result) return;
    const text = `我的内心年龄是 ${result.age} 岁，属于「${result.band.name}」。你测出来会是几岁？`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "心里几岁", text, url: window.location.href });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${window.location.href}`);
      setNotice("分享文案和链接已复制");
    } catch {
      setNotice("分享失败，请复制地址栏链接");
    }
  };

  const saveCard = () => {
    if (!result) return;
    try {
      downloadResultCard(result, nickname.trim());
      setNotice("结果卡已开始下载");
    } catch {
      setNotice("当前浏览器无法生成图片，请截图保存");
    }
  };

  return (
    <div className={`app phase-${phase}`}>
      <header className="site-header">
        <button className="brand-button" onClick={goHome} aria-label="返回首页"><Brand /></button>
        {phase === "intro" ? (
          <div className="header-note"><span className="status-dot" /> 无需注册 · 本地计算</div>
        ) : (
          <button className="text-button" onClick={goHome}>结束测试</button>
        )}
      </header>

      <main>
        {phase === "intro" && (
          <>
            <section className="hero section-shell">
              <div className="hero-copy">
                <div className="eyebrow"><Sparkles size={16} /> 一份不太严肃的内心观察</div>
                <h1>你的内心，<br />今年<span>几岁？</span></h1>
                <p className="hero-lead">从外卖迟到、微信回复到周末安排，<br className="desktop-break" />用 20 个熟悉的生活瞬间，看看你的心里住着哪个年纪。</p>
                <div className="hero-stats" aria-label="测试信息">
                  <span><Layers3 size={17} /> 60 题生活题库</span>
                  <span><Clock3 size={17} /> 约 3 分钟</span>
                  <span><ShieldCheck size={17} /> 答案不上传</span>
                </div>
              </div>

              <div className="start-wrap">
                <div className="orbit orbit-one" aria-hidden="true" />
                <div className="orbit orbit-two" aria-hidden="true" />
                <form className="start-card" onSubmit={handleStart}>
                  <div className="paper-clip" aria-hidden="true" />
                  <div className="start-card-top">
                    <span>内心年龄观测单</span>
                    <span className="form-number">NO. 06020</span>
                  </div>
                  <div className="mystery-age" aria-hidden="true">
                    <span>?</span><small>岁</small>
                    <div className="age-stamp">等待<br />观察</div>
                  </div>
                  <label className="field-label">
                    <span>怎么称呼你 <small>选填</small></span>
                    <input
                      value={nickname}
                      onChange={(event) => setNickname(event.target.value)}
                      placeholder="给自己起个称呼"
                      maxLength={12}
                      autoComplete="nickname"
                    />
                  </label>
                  <label className="field-label">
                    <span>实际年龄 <small>选填，用于比较年龄差</small></span>
                    <input
                      type="number"
                      min="6"
                      max="120"
                      inputMode="numeric"
                      value={actualAge}
                      onChange={(event) => setActualAge(event.target.value)}
                      placeholder="不填也能直接测"
                    />
                  </label>
                  <button className="primary-button start-button" type="submit">
                    开始探索 <ArrowRight size={20} />
                  </button>
                  <p className="form-footnote"><LockKeyhole size={13} /> 没有标准答案，凭第一反应选择就好</p>
                </form>
              </div>
            </section>

            <section className="dimensions section-shell">
              <div className="section-heading">
                <div><span className="section-kicker">FIVE LITTLE CLUES</span><h2>五个维度，拼出你的内心年纪</h2></div>
                <p>年龄不是成绩单。<br />年轻有年轻的明亮，成熟有成熟的松弛。</p>
              </div>
              <div className="dimension-grid">
                {AXES.map((axis, index) => (
                  <article className={`dimension-card dimension-${axis.key}`} key={axis.key}>
                    <div className="dimension-top"><span className="dimension-icon"><AxisIcon axis={axis.key} /></span><span>0{index + 1}</span></div>
                    <h3>{axis.name}</h3>
                    <p>{axis.description}</p>
                    <span className="dimension-line" />
                  </article>
                ))}
              </div>
            </section>

            <section className="how-it-works section-shell">
              <div className="method-card">
                <div className="method-title"><span className="section-kicker">HOW IT WORKS</span><h2>不是算命，是一次生活选择练习</h2></div>
                <div className="method-steps">
                  <div><span>01</span><h3>随机抽 20 题</h3><p>每个维度 12 题，按不同权重抽 4 题，选项顺序也会打乱。</p></div>
                  <div><span>02</span><h3>按真实反应作答</h3><p>每题四个生活选择，没有道德标准，也不需要猜测出题意图。</p></div>
                  <div><span>03</span><h3>得到五项报告</h3><p>查看总体内心年龄、五个分项年龄，以及与实际年龄的差距。</p></div>
                </div>
                <div className="method-note"><ShieldCheck size={20} /><p><strong>仅供娱乐与自我观察。</strong>本测试不是医学或专业心理评估，结果高低没有好坏。昵称、年龄和答案均在你的浏览器内处理。</p></div>
              </div>
            </section>

            <section className="faq section-shell">
              <div className="section-heading"><div><span className="section-kicker">A FEW QUESTIONS</span><h2>开始之前，你可能还想知道</h2></div></div>
              <div className="faq-list">
                <details><summary>为什么每次题目不一样？<span>+</span></summary><p>题库共有 60 题，分为 5 个维度。每轮会从每个维度按 4 种权重各抽 1 题，因此既能保证维度完整，也能减少重复测试的熟悉感。</p></details>
                <details><summary>内心年龄越小或越大越好吗？<span>+</span></summary><p>都不是。年轻可能代表坦率、好奇和轻盈，成熟可能代表稳定、规划和边界感。结果更适合当作聊天话题，而不是评价自己或他人的尺子。</p></details>
                <details><summary>我的答案和实际年龄会被保存吗？<span>+</span></summary><p>不会上传。计分和结果卡都在你的设备上生成，刷新或关闭页面后，当前作答记录即会消失。</p></details>
              </div>
            </section>
          </>
        )}

        {phase === "quiz" && questions.length > 0 && (
          <section className="quiz-shell section-shell">
            <div className="quiz-meta">
              <span>QUESTION {String(current + 1).padStart(2, "0")}</span>
              <span>{questions[current].scene}</span>
            </div>
            <div className="progress-track" role="progressbar" aria-label="答题进度" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={current + 1}>
              <span style={{ width: `${((current + 1) / questions.length) * 100}%` }} />
            </div>
            <div className="progress-caption"><span>{current + 1} / {questions.length}</span><span>已完成 {Math.round((current / questions.length) * 100)}%</span></div>

            <article className="question-card" key={questions[current].id}>
              <div className={`question-axis axis-${questions[current].axis}`}><AxisIcon axis={questions[current].axis} size={18} /> {AXES.find((axis) => axis.key === questions[current].axis)?.name}</div>
              <h1>{questions[current].title}</h1>
              <p className="question-hint">如果是我，我更可能会——</p>
              <div className="option-list">
                {questions[current].options.map((option, index) => (
                  <button
                    className={`option-button ${answers[current] === option.value ? "was-selected" : ""}`}
                    key={option.text}
                    onClick={() => handleAnswer(option.value)}
                  >
                    <span className="option-letter">{String.fromCharCode(65 + index)}</span>
                    <span>{option.text}</span>
                    <ArrowRight className="option-arrow" size={19} />
                  </button>
                ))}
              </div>
            </article>
            <div className="quiz-footer">
              <button className="back-button" disabled={current === 0} onClick={() => setCurrent((index) => Math.max(0, index - 1))}><ChevronLeft size={18} /> 上一题</button>
              <span>凭直觉作答，不必寻找“成熟”的选项</span>
            </div>
          </section>
        )}

        {phase === "result" && result && (
          <section className="result-shell section-shell">
            <div className="result-overline"><span className="status-dot" /> 内心年龄观察报告{nickname.trim() ? ` · ${nickname.trim()}` : ""}</div>
            <div className="result-hero">
              <div className="age-panel">
                <div className="result-rings" aria-hidden="true"><span /><span /><span /></div>
                <p>你的内心年龄</p>
                <div className="result-age"><strong>{result.age}</strong><span>岁</span></div>
                <div className="result-band">{result.band.name}</div>
                <span className="certified-stamp">观察<br />完成</span>
              </div>
              <div className="result-summary">
                <span className="section-kicker">YOUR INNER AGE</span>
                <h1>{result.band.headline}</h1>
                <p>{result.band.comment}</p>
                {compareActualAge(result.age, actualAge ? Number(actualAge) : undefined) && (
                  <div className="age-comparison"><Sparkles size={17} />{compareActualAge(result.age, Number(actualAge))}</div>
                )}
              </div>
            </div>

            <div className="result-grid">
              <article className="report-card axes-report">
                <div className="report-heading"><div><span className="section-kicker">FIVE DIMENSIONS</span><h2>你的内心，不止一个年纪</h2></div><span className="score-pill">{result.score} / 600</span></div>
                <div className="axis-results">
                  {result.axes.map((axis) => (
                    <div className="axis-result" key={axis.key}>
                      <div className="axis-result-label"><span className={`mini-axis-icon axis-${axis.key}`}><AxisIcon axis={axis.key} size={18} /></span><strong>{axis.name}</strong><span>{axis.age} 岁</span></div>
                      <div className="axis-bar"><span className={`bar-${axis.key}`} style={{ width: `${Math.max(4, ((axis.age - 8) / 80) * 100)}%` }} /></div>
                    </div>
                  ))}
                </div>
                <div className="spread-note">
                  <div><span>最年轻的一面</span><strong>{result.youngest.name} · {result.youngest.age} 岁</strong><p>{result.youngest.age <= 22 ? result.youngest.young : "这一面比其他方面更轻快，也更容易给自己留出余地。"}</p></div>
                  <div><span>最成熟的一面</span><strong>{result.oldest.name} · {result.oldest.age} 岁</strong><p>{result.oldest.age >= 28 ? result.oldest.old : "这一面比其他方面更沉稳，是你生活里的小小压舱石。"}</p></div>
                </div>
              </article>

              <aside className="report-card everyday-card">
                <span className="section-kicker">SOUNDS LIKE YOU</span>
                <h2>这些瞬间，可能有点眼熟</h2>
                <ul>{result.band.facts.map((fact) => <li key={fact}><Check size={17} />{fact}</li>)}</ul>
                <div className="result-disclaimer">年龄只是比喻。你不需要变成某种“正确”的样子。</div>
              </aside>
            </div>

            <div className="result-actions">
              <button className="primary-button" onClick={saveCard}><Download size={19} /> 保存结果卡</button>
              <button className="secondary-button" onClick={shareResult}><Share2 size={19} /> 分享给朋友</button>
              <button className="secondary-button" onClick={copyLink}><Link2 size={19} /> 复制链接</button>
            </div>
            <button className="retake-button" onClick={() => beginQuiz(true)}><RotateCcw size={18} /> 换 20 题再观察一次 <ArrowRight size={18} /></button>
            <p className="result-method">本轮从 60 题中均衡抽取 20 题 · 题目与选项随机排序 · 仅供娱乐</p>
          </section>
        )}
      </main>

      <footer className="site-footer section-shell">
        <Brand />
        <p>把年龄当作一个有趣的比喻，而不是生活的标准答案。</p>
        <span>© 2026 心里几岁</span>
      </footer>

      {notice && <div className="toast" role="status"><Check size={17} />{notice}</div>}
    </div>
  );
}
