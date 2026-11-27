"use client";

import { useState } from "react";

const stages = [
  {
    title: "The First Signal",
    story: "The archive has activated its first security signal.",
    question: "What number comes next: 2, 6, 18, 54, ?",
    answer: "162",
    hint: "Multiply each number by 3.",
  },
  {
    title: "The Hidden Message",
    story: "A coded message appears on the archive screen.",
    question: "Decode this Caesar cipher: KHOOR",
    answer: "HELLO",
    hint: "Each letter has been shifted 3 places forward.",
  },
  {
    title: "The Knowledge Gate",
    story: "A planetary guardian blocks the next entrance.",
    question: "Which planet has the most prominent ring system?",
    answer: "SATURN",
    hint: "It is the sixth planet from the Sun.",
  },
  {
    title: "The Logic Test",
    story: "The archive requires one final mathematical key.",
    question: "A number is doubled and 6 is added. The result is 20. What is the number?",
    answer: "7",
    hint: "Subtract 6 from 20, then divide by 2.",
  },
  {
    title: "Unlock the Archive",
    story: "The final lock is ready. Solve the last sequence.",
    question: "What number comes next: 1, 4, 9, 16, 25, ?",
    answer: "36",
    hint: "These are square numbers.",
  },
];

export default function QuestJourneyPage() {
  const [stage, setStage] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [finished, setFinished] = useState(false);

  const current = stages[stage];

  function checkAnswer() {
    if (answer.trim().toUpperCase() === current.answer) {
      setFeedback("Correct! Stage unlocked.");
    } else {
      setFeedback("Not quite. Try again or use the hint.");
    }
  }

  function nextStage() {
    if (stage === stages.length - 1) {
      setFinished(true);
    } else {
      setStage(stage + 1);
    }
    setAnswer("");
    setFeedback("");
    setShowHint(false);
  }

  function restart() {
    setStage(0);
    setAnswer("");
    setFeedback("");
    setShowHint(false);
    setFinished(false);
  }

  return (
    <main className="min-h-screen bg-[#080D18] px-5 py-12 text-[#F4F7FB]">
      <div className="mx-auto max-w-3xl">
        <a href="/" className="text-sm text-cyan-300 hover:text-white">
          ← Back to Home
        </a>

        <div className="mt-10 text-center">
          <p className="text-xs font-semibold tracking-[0.35em] text-cyan-300">
            OLYNTARA · QUEST JOURNEY
          </p>
          <h1 className="mt-4 text-4xl font-bold md:text-5xl">
            THE LOST CIPHER
          </h1>
          <p className="mt-4 text-slate-400">
            Enter the archive. Solve every stage. Unlock the mystery.
          </p>
        </div>

        {finished ? (
          <section className="mt-12 rounded-3xl border border-cyan-400/30 bg-[#101A2C] p-8 text-center">
            <div className="text-5xl">✦</div>
            <h2 className="mt-5 text-3xl font-bold text-cyan-300">
              Archive Unlocked!
            </h2>
            <p className="mt-4 text-slate-300">
              You completed all five stages of The Lost Cipher.
            </p>
            <p className="mt-3 text-sm text-slate-400">
              Journey complete · 5 of 5 stages
            </p>
            <button
              onClick={restart}
              className="mt-8 rounded-xl bg-cyan-400 px-7 py-3 font-bold text-[#080D18] hover:bg-cyan-300"
            >
              Play Again
            </button>
          </section>
        ) : (
          <section className="mt-12 rounded-3xl border border-white/10 bg-[#101A2C] p-6 md:p-9">
            <div className="flex items-center justify-between text-sm text-slate-400">
              <span>STAGE {stage + 1} OF {stages.length}</span>
              <span>{Math.round(((stage + 1) / stages.length) * 100)}%</span>
            </div>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-cyan-400 transition-all"
                style={{ width: `${((stage + 1) / stages.length) * 100}%` }}
              />
            </div>

            <p className="mt-8 text-sm font-semibold tracking-widest text-cyan-300">
              {current.title.toUpperCase()}
            </p>
            <p className="mt-3 text-slate-400">{current.story}</p>

            <h2 className="mt-8 text-xl font-semibold leading-relaxed md:text-2xl">
              {current.question}
            </h2>

            <input
              value={answer}
              onChange={(event) => {
                setAnswer(event.target.value);
                setFeedback("");
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" && feedback !== "Correct! Stage unlocked.") {
                  checkAnswer();
                }
              }}
              placeholder="Enter your answer..."
              className="mt-6 w-full rounded-xl border border-white/10 bg-[#080D18] px-4 py-4 text-white outline-none focus:border-cyan-400"
            />

            {feedback && (
              <p className={`mt-4 text-sm ${feedback.startsWith("Correct") ? "text-green-400" : "text-amber-300"}`}>
                {feedback}
              </p>
            )}

            {showHint && (
              <p className="mt-4 rounded-xl bg-white/5 p-4 text-sm text-slate-300">
                Hint: {current.hint}
              </p>
            )}

            <div className="mt-7 flex flex-wrap gap-3">
              {feedback === "Correct! Stage unlocked." ? (
                <button
                  onClick={nextStage}
                  className="rounded-xl bg-cyan-400 px-6 py-3 font-bold text-[#080D18] hover:bg-cyan-300"
                >
                  {stage === stages.length - 1 ? "Unlock Archive" : "Next Stage"}
                </button>
              ) : (
                <button
                  onClick={checkAnswer}
                  disabled={!answer.trim()}
                  className="rounded-xl bg-cyan-400 px-6 py-3 font-bold text-[#080D18] hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Check Answer
                </button>
              )}

              <button
                onClick={() => setShowHint(!showHint)}
                className="rounded-xl border border-white/15 px-6 py-3 text-slate-300 hover:border-cyan-300 hover:text-white"
              >
                {showHint ? "Hide Hint" : "Show Hint"}
              </button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
