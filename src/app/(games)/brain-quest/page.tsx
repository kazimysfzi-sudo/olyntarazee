"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import DailyChallenge from "@/components/DailyChallenge";

const questions = [
  {
    question: "The more you take, the more you leave behind. What am I?",
    options: ["A shadow", "Footsteps", "A candle", "A mirror"],
    answer: "Footsteps",
    explanation: "Every step you take leaves a footprint behind.",
  },
  {
    question: "What has keys but cannot open locks?",
    options: ["A piano", "A treasure chest", "A door", "A map"],
    answer: "A piano",
    explanation: "A piano has musical keys, not door keys.",
  },
  {
    question: "What gets wetter as it dries?",
    options: ["The sun", "A towel", "A cloud", "A sponge"],
    answer: "A towel",
    explanation: "A towel absorbs water while drying something.",
  },
  {
    question: "What has one eye but cannot see?",
    options: ["A needle", "A storm", "A camera", "A statue"],
    answer: "A needle",
    explanation: "The hole in a needle is called its eye.",
  },
  {
    question: "What has a neck but no head?",
    options: ["A giraffe", "A bottle", "A shirt", "A tree"],
    answer: "A bottle",
    explanation: "A bottle has a neck but no head.",
  },
  {
    question: "What can travel around the world while staying in one corner?",
    options: ["A plane", "A stamp", "The wind", "A satellite"],
    answer: "A stamp",
    explanation: "A stamp stays in the corner of an envelope.",
  },
  {
    question: "What has many teeth but cannot bite?",
    options: ["A shark", "A comb", "A crocodile", "A zipper"],
    answer: "A comb",
    explanation: "A comb has teeth used to arrange hair.",
  },
  {
    question: "What goes up but never comes down?",
    options: ["A balloon", "Your age", "Smoke", "An elevator"],
    answer: "Your age",
    explanation: "Your age increases as time passes.",
  },
  {
    question: "What has hands but cannot clap?",
    options: ["A robot", "A clock", "A statue", "A puppet"],
    answer: "A clock",
    explanation: "A clock has hour and minute hands.",
  },
  {
    question: "What has cities but no houses, forests but no trees, and rivers but no water?",
    options: ["A painting", "A map", "A dream", "A photograph"],
    answer: "A map",
    explanation: "A map represents places without containing them.",
  },
];

export default function BrainQuestPage() {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState("");
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [totalXp, setTotalXp] = useState(0);
  const [answers, setAnswers] = useState<string[]>(Array(10).fill(""));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [alreadyPlayed, setAlreadyPlayed] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const question = questions[current];
  const finished = current >= questions.length;

  useEffect(() => {
    async function loadProgress() {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) return;

      const { data: profile } = await supabase
        .from("profiles")
        .select("total_xp")
        .eq("id", user.id)
        .maybeSingle();

      setTotalXp(profile?.total_xp ?? 0);

      const { data: attempt } = await supabase
        .from("brain_quest_attempts")
        .select("score, xp_awarded")
        .eq("user_id", user.id)
        .maybeSingle();

      if (attempt) {
        setScore(attempt.score);
        setAlreadyPlayed(true);
        setSaved(true);
        setCurrent(questions.length);
      }

      setLoading(false);
    }

    loadProgress();
  }, []);

  function submitAnswer() {
    if (!selected || answered || alreadyPlayed) return;

    const updatedAnswers = [...answers];
    updatedAnswers[current] = selected;
    setAnswers(updatedAnswers);
    setAnswered(true);
  }

  async function finishGame() {
    if (saving || saved || answers.some((answer) => !answer)) return;

    setSaving(true);
    setErrorMessage("");

    const { data, error } = await supabase.rpc("submit_brain_quest", {
      p_answers: answers,
    });

    if (error) {
      if (error.code === "23505") {
        setErrorMessage("This account has already completed Brain Quest.");
      } else {
        setErrorMessage(error.message);
      }
      setSaving(false);
      return;
    }

    const result = data as { score: number; xp_awarded: number };

    setScore(result.score);
    setTotalXp((previous) => previous + result.xp_awarded);
    setSaved(true);
    setCurrent(questions.length);
    setSaving(false);
  }

  function nextQuestion() {
    if (current === questions.length - 1) {
      void finishGame();
      return;
    }

    setCurrent((previous) => previous + 1);
    setSelected("");
    setAnswered(false);
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080D18] text-cyan-300">
        Loading Brain Quest...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080D18] px-5 py-8 text-[#F4F7FB]">
      <DailyChallenge category="brain-quest" />

      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm text-cyan-300 hover:text-white">
          Back to OLYNTARA
        </Link>

        <div className="mt-10 rounded-3xl border border-white/10 bg-[#101A2C] p-6 sm:p-10">
          <p className="text-sm font-semibold tracking-[0.25em] text-cyan-300">
            OLYNTARA - BRAIN QUEST
          </p>

          {finished ? (
            <div className="py-10 text-center">
              <div className="text-6xl">QUEST</div>
              <h1 className="mt-6 text-4xl font-black">QUEST COMPLETE!</h1>
              <p className="mt-4 text-slate-400">
                {alreadyPlayed
                  ? "This account has already completed Brain Quest."
                  : "Your result has been saved to your account."}
              </p>

              <div className="mt-8 rounded-2xl bg-[#080D18] p-8">
                <p className="text-sm text-slate-400">YOUR FINAL SCORE</p>
                <p className="mt-2 text-5xl font-black text-cyan-300">
                  {score} / 10
                </p>
                <p className="mt-4 text-sm text-slate-400">XP EARNED</p>
                <p className="mt-1 text-3xl font-bold text-white">
                  {score * 50} XP
                </p>
              </div>

              <p className="mt-6 text-sm text-cyan-300">
                Your account total: {totalXp} XP
              </p>

              <Link
                href="/profile"
                className="mt-8 inline-block w-full rounded-xl bg-cyan-300 px-6 py-4 font-bold text-[#080D18] hover:bg-cyan-200"
              >
                View My Profile
              </Link>
            </div>
          ) : (
            <>
              <h1 className="mt-5 text-4xl font-bold sm:text-5xl">
                Think beyond ordinary.
              </h1>
              <p className="mt-3 text-slate-400">
                Ten riddles. One mind. How far can you go?
              </p>

              <div className="mt-9 flex items-center justify-between text-sm">
                <span className="text-slate-400">
                  QUESTION {current + 1} / {questions.length}
                </span>
                <span className="rounded-full bg-cyan-400/10 px-4 py-2 text-cyan-300">
                  SCORE: {answers.filter((answer, index) => answer === questions[index].answer).length * 50} XP
                </span>
              </div>

              <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-cyan-300 transition-all duration-300"
                  style={{ width: `${(current / questions.length) * 100}%` }}
                />
              </div>

              <div className="mt-7 rounded-2xl bg-[#080D18] p-6">
                <h2 className="text-xl font-semibold leading-relaxed sm:text-2xl">
                  {question.question}
                </h2>
              </div>

              <div className="mt-7 grid gap-3">
                {question.options.map((option, index) => (
                  <button
                    key={option}
                    disabled={answered}
                    onClick={() => setSelected(option)}
                    className={`rounded-xl border p-4 text-left transition ${
                      answered && option === question.answer
                        ? "border-green-400 bg-green-400/10 text-green-300"
                        : selected === option
                          ? "border-cyan-300 bg-cyan-300/10 text-cyan-200"
                          : "border-white/10 bg-white/5 hover:border-cyan-300/50"
                    }`}
                  >
                    <span className="mr-3 text-cyan-300">
                      {String.fromCharCode(65 + index)}.
                    </span>
                    {option}
                  </button>
                ))}
              </div>

              {answered && (
                <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-5">
                  <h3 className={`text-lg font-bold ${
                    selected === question.answer ? "text-green-400" : "text-amber-300"
                  }`}>
                    {selected === question.answer ? "Correct! +50 XP" : "Not quite!"}
                  </h3>
                  <p className="mt-2 text-sm text-slate-300">
                    {question.explanation}
                  </p>
                </div>
              )}

              {errorMessage && (
                <p className="mt-5 text-sm text-amber-300" aria-live="polite">
                  {errorMessage}
                </p>
              )}

              {!answered ? (
                <button
                  onClick={submitAnswer}
                  disabled={!selected}
                  className="mt-7 w-full rounded-xl bg-cyan-300 px-6 py-4 font-bold text-[#080D18] hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Submit Answer
                </button>
              ) : (
                <button
                  onClick={nextQuestion}
                  disabled={saving}
                  className="mt-7 w-full rounded-xl bg-cyan-300 px-6 py-4 font-bold text-[#080D18] hover:bg-cyan-200 disabled:opacity-50"
                >
                  {saving
                    ? "Saving Result..."
                    : current === questions.length - 1
                      ? "Finish Quest & Save Result"
                      : "Next Question"}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
