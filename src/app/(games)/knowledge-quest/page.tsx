"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import DailyChallenge from "@/components/DailyChallenge";

const questions = [
  {
    question: "What is the capital of Japan?",
    options: ["Beijing", "Tokyo", "Seoul", "Bangkok"],
    answer: "Tokyo",
    explanation: "Tokyo is the capital and largest city of Japan.",
  },
  {
    question: "Which is the largest ocean on Earth?",
    options: ["Atlantic", "Indian", "Pacific", "Arctic"],
    answer: "Pacific",
    explanation: "The Pacific Ocean is the largest and deepest ocean.",
  },
  {
    question: "Which planet is known as the Red Planet?",
    options: ["Venus", "Mars", "Jupiter", "Mercury"],
    answer: "Mars",
    explanation: "Iron oxide on its surface gives Mars its reddish appearance.",
  },
  {
    question: "What is the chemical symbol for water?",
    options: ["CO2", "O2", "H2O", "NaCl"],
    answer: "H2O",
    explanation: "A water molecule contains two hydrogen atoms and one oxygen atom.",
  },
  {
    question: "Which gas do plants absorb during photosynthesis?",
    options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Hydrogen"],
    answer: "Carbon dioxide",
    explanation: "Plants use carbon dioxide, water and light to make food.",
  },
  {
    question: "What is the largest continent?",
    options: ["Africa", "Europe", "Asia", "North America"],
    answer: "Asia",
    explanation: "Asia is the largest continent by both area and population.",
  },
  {
    question: "In which year did World War II end?",
    options: ["1939", "1942", "1945", "1950"],
    answer: "1945",
    explanation: "World War II ended in 1945.",
  },
  {
    question: "What is the highest mountain above sea level?",
    options: ["K2", "Mount Everest", "Kangchenjunga", "Lhotse"],
    answer: "Mount Everest",
    explanation: "Mount Everest reaches approximately 8,849 metres above sea level.",
  },
  {
    question: "Who developed the theory of relativity?",
    options: ["Isaac Newton", "Galileo Galilei", "Albert Einstein", "Nikola Tesla"],
    answer: "Albert Einstein",
    explanation: "Albert Einstein published his special theory of relativity in 1905.",
  },
  {
    question: "What is the currency of the United Kingdom?",
    options: ["Euro", "Dollar", "Pound sterling", "Franc"],
    answer: "Pound sterling",
    explanation: "The official currency of the United Kingdom is the pound sterling.",
  },
];

export default function KnowledgeQuestPage() {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState("");
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<string[]>(Array(10).fill(""));
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [totalXp, setTotalXp] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [alreadyPlayed, setAlreadyPlayed] = useState(false);

  const question = questions[current];

  useEffect(() => {
    async function loadProgress() {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("total_xp")
        .eq("id", user.id)
        .maybeSingle();

      setTotalXp(profile?.total_xp ?? 0);

      const { data: attempt } = await supabase
        .from("knowledge_quest_attempts")
        .select("score")
        .eq("user_id", user.id)
        .maybeSingle();

      if (attempt) {
        setScore(attempt.score);
        setAlreadyPlayed(true);
        setFinished(true);
      }

      setLoading(false);
    }

    loadProgress();
  }, []);

  function checkAnswer() {
    if (!selected || answered || alreadyPlayed) return;

    const updatedAnswers = [...answers];
    updatedAnswers[current] = selected;
    setAnswers(updatedAnswers);
    setAnswered(true);

    if (selected === question.answer) {
      setScore((previous) => previous + 1);
    }
  }

  async function finishGame() {
    if (saving || alreadyPlayed || answers.some((answer) => !answer)) return;

    setSaving(true);
    setErrorMessage("");

    const { data, error } = await supabase.rpc("submit_knowledge_quest", {
      p_answers: answers,
    });

    if (error) {
      setErrorMessage(error.message);
      setSaving(false);
      return;
    }

    const result = data as {
      score: number;
      xp_awarded: number;
      already_completed: boolean;
    };

    setScore(result.score);

    if (!result.already_completed) {
      setTotalXp((previous) => previous + result.xp_awarded);
    }

    setAlreadyPlayed(true);
    setFinished(true);
    setSaving(false);
  }

  async function nextQuestion() {
    if (current === questions.length - 1) {
      await finishGame();
      return;
    }

    setCurrent((previous) => previous + 1);
    setSelected("");
    setAnswered(false);
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080D18] text-cyan-300">
        Loading Knowledge Quest...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080D18] px-5 py-8 text-[#F4F7FB]">
      <DailyChallenge category="knowledge-quest" />

      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm text-cyan-300 hover:text-white">
          Back to OLYNTARA
        </Link>

        <div className="mt-10">
          <p className="text-sm font-bold tracking-[0.3em] text-cyan-300">
            OLYNTARA / KNOWLEDGE QUEST
          </p>
          <h1 className="mt-4 text-4xl font-black sm:text-5xl">
            KNOWLEDGE QUEST
          </h1>
          <p className="mt-3 text-slate-400">
            Test what you know. Discover what you do not.
          </p>
        </div>

        {finished ? (
          <section className="mt-10 rounded-3xl border border-cyan-400/20 bg-[#101A2C] p-8 text-center">
            <p className="text-sm font-bold tracking-widest text-cyan-300">
              QUEST COMPLETE
            </p>
            <h2 className="mt-5 text-3xl font-black">Your Results</h2>
            <p className="mt-6 text-6xl font-black text-cyan-300">
              {score}/10
            </p>
            <p className="mt-3 text-slate-400">
              You answered {score} out of 10 questions correctly.
            </p>
            <p className="mt-4 text-xl font-bold text-cyan-300">
              +{score * 50} XP
            </p>
            <p className="mt-2 text-sm text-slate-400">
              Your total XP: {totalXp}
            </p>
            <p className="mt-5 text-xs text-slate-500">
              {alreadyPlayed
                ? "Your Knowledge Quest completion is saved to your account."
                : "Your progress has been saved."}
            </p>
            <Link
              href="/profile"
              className="mt-8 block w-full rounded-xl bg-cyan-300 px-6 py-4 font-bold text-[#080D18] transition hover:bg-cyan-200"
            >
              View My Profile
            </Link>
            <Link
              href="/"
              className="mt-4 block text-sm text-cyan-300 hover:text-white"
            >
              Return Home
            </Link>
          </section>
        ) : (
          <section className="mt-10 rounded-3xl border border-white/10 bg-[#101A2C] p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-slate-400">
                QUESTION {current + 1} OF {questions.length}
              </span>
              <span className="text-sm font-bold text-cyan-300">
                SCORE: {score}
              </span>
            </div>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-cyan-300 transition-all"
                style={{ width: `${((current + 1) / questions.length) * 100}%` }}
              />
            </div>

            <h2 className="mt-9 text-2xl font-bold leading-relaxed">
              {question.question}
            </h2>

            <div className="mt-7 grid gap-3">
              {question.options.map((option, index) => {
                const correct = answered && option === question.answer;
                const wrong = answered && option === selected && !correct;

                return (
                  <button
                    key={option}
                    onClick={() => !answered && setSelected(option)}
                    disabled={answered}
                    className={`rounded-xl border p-4 text-left transition ${
                      correct
                        ? "border-green-400 bg-green-400/10 text-green-300"
                        : wrong
                          ? "border-red-400 bg-red-400/10 text-red-300"
                          : selected === option
                            ? "border-cyan-300 bg-cyan-300/10 text-cyan-200"
                            : "border-white/10 bg-[#080D18] hover:border-cyan-400/50"
                    }`}
                  >
                    <span className="mr-3 text-sm text-slate-500">
                      {String.fromCharCode(65 + index)}.
                    </span>
                    {option}
                  </button>
                );
              })}
            </div>

            {answered && (
              <div className="mt-6 rounded-xl border border-white/10 bg-[#080D18] p-5">
                <p className={`font-bold ${
                  selected === question.answer ? "text-green-300" : "text-red-300"
                }`}>
                  {selected === question.answer ? "Correct answer!" : "Not quite!"}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {question.explanation}
                </p>
              </div>
            )}

            {errorMessage && (
              <p className="mt-5 text-sm text-red-300">{errorMessage}</p>
            )}

            {!answered ? (
              <button
                onClick={checkAnswer}
                disabled={!selected}
                className="mt-8 w-full rounded-xl bg-cyan-300 px-6 py-4 font-bold text-[#080D18] transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Check Answer
              </button>
            ) : (
              <button
                onClick={nextQuestion}
                disabled={saving}
                className="mt-8 w-full rounded-xl bg-cyan-300 px-6 py-4 font-bold text-[#080D18] transition hover:bg-cyan-200 disabled:opacity-50"
              >
                {saving
                  ? "Saving Your XP..."
                  : current === questions.length - 1
                    ? "Complete Quest"
                    : "Next Question"}
              </button>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
