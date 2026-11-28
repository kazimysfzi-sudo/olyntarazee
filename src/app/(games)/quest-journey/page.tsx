"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import DailyChallenge from "@/components/DailyChallenge";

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
  const [answeredCorrectly, setAnsweredCorrectly] = useState(false);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [totalXp, setTotalXp] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadJourney() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;
        if (!user) throw new Error("Please sign in to continue your journey.");

        const [progressResult, profileResult] = await Promise.all([
          supabase
            .from("quest_journey_progress")
            .select("current_stage, completed")
            .eq("user_id", user.id)
            .maybeSingle(),

          supabase
            .from("profiles")
            .select("total_xp")
            .eq("id", user.id)
            .maybeSingle(),
        ]);

        if (progressResult.error) throw progressResult.error;
        if (profileResult.error) throw profileResult.error;

        if (!active) return;

        const completedStages = Math.min(
          stages.length,
          Math.max(0, Number(progressResult.data?.current_stage ?? 0))
        );

        setStage(completedStages);
        setFinished(
          Boolean(progressResult.data?.completed) ||
          completedStages >= stages.length
        );
        setTotalXp(Number(profileResult.data?.total_xp ?? 0));
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Could not load your journey."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadJourney();

    return () => {
      active = false;
    };
  }, []);

  const current = stages[Math.min(stage, stages.length - 1)];

  function checkAnswer() {
    if (!answer.trim() || !current) return;

    const normalized = answer.trim().toUpperCase().replace(/\s+/g, " ");

    if (normalized === current.answer) {
      setFeedback("Correct! Stage unlocked.");
      setAnsweredCorrectly(true);
    } else {
      setFeedback("Not quite. Try again or use the hint.");
      setAnsweredCorrectly(false);
    }
  }

  async function nextStage() {
    if (!answeredCorrectly || saving) return;

    setSaving(true);
    setError("");

    try {
      const stageNumber = stage + 1;

      const { error: rpcError } = await supabase.rpc(
        "submit_quest_journey_stage",
        { p_stage: stageNumber, p_answer: answer.trim() }
      );

      if (rpcError) throw rpcError;

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("total_xp")
          .eq("id", user.id)
          .maybeSingle();

        if (profileError) throw profileError;
        setTotalXp(Number(profile?.total_xp ?? totalXp));
      }

      setStage(stageNumber);

      if (stageNumber >= stages.length) {
        setFinished(true);
      }

      setAnswer("");
      setFeedback("");
      setAnsweredCorrectly(false);
      setShowHint(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not save your progress. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080D18] text-cyan-300">
        Loading your journey...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080D18] px-5 py-12 text-[#F4F7FB]">
      <DailyChallenge category="quest-journey" />

      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm text-cyan-300 hover:text-white">
          ? Back to Home
        </Link>

        <div className="mt-10 text-center">
          <p className="text-xs font-semibold tracking-[0.35em] text-cyan-300">
            OLYNTARA Â· QUEST JOURNEY
          </p>

          <h1 className="mt-4 text-4xl font-bold md:text-5xl">
            THE LOST CIPHER
          </h1>

          <p className="mt-4 text-slate-400">
            Enter the archive. Solve every stage. Unlock the mystery.
          </p>

          <div className="mx-auto mt-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/5 px-5 py-2 text-sm">
            <span className="text-cyan-300">?</span>
            <span>Total XP: {totalXp}</span>
          </div>
        </div>

        {error && (
          <div className="mt-8 rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {finished ? (
          <section className="mt-12 rounded-3xl border border-cyan-400/30 bg-[#101A2C] p-8 text-center md:p-12">
            <div className="text-5xl text-cyan-300">?</div>

            <h2 className="mt-5 text-3xl font-bold text-cyan-300">
              Archive Unlocked!
            </h2>

            <p className="mt-4 text-slate-300">
              You completed all five stages of The Lost Cipher.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white/5 p-5">
                <p className="text-sm text-slate-400">Stages completed</p>
                <p className="mt-2 text-2xl font-bold">5 / 5</p>
              </div>

              <div className="rounded-2xl bg-white/5 p-5">
                <p className="text-sm text-slate-400">Journey bonus</p>
                <p className="mt-2 text-2xl font-bold text-cyan-300">50 XP</p>
              </div>
            </div>

            <p className="mt-6 text-sm text-slate-400">
              Your journey completion has been saved.
            </p>

            <Link
              href="/"
              className="mt-8 inline-block rounded-xl bg-cyan-400 px-7 py-3 font-bold text-[#080D18] hover:bg-cyan-300"
            >
              Return Home
            </Link>
          </section>
        ) : (
          <section className="mt-12 rounded-3xl border border-white/10 bg-[#101A2C] p-6 md:p-9">
            <div className="flex items-center justify-between text-sm text-slate-400">
              <span>STAGE {stage + 1} OF {stages.length}</span>
              <span>
                {Math.round(((stage + 1) / stages.length) * 100)}%
              </span>
            </div>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-cyan-400 transition-all duration-500"
                style={{
                  width: `${((stage + 1) / stages.length) * 100}%`,
                }}
              />
            </div>

            <p className="mt-8 text-sm font-semibold tracking-widest text-cyan-300">
              {current.title.toUpperCase()}
            </p>

            <p className="mt-3 leading-relaxed text-slate-400">
              {current.story}
            </p>

            <h2 className="mt-8 text-xl font-semibold leading-relaxed md:text-2xl">
              {current.question}
            </h2>

            <input
              value={answer}
              onChange={(event) => {
                setAnswer(event.target.value);
                setFeedback("");
                setAnsweredCorrectly(false);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !answeredCorrectly) {
                  checkAnswer();
                }
              }}
              disabled={answeredCorrectly || saving}
              placeholder="Enter your answer..."
              className="mt-6 w-full rounded-xl border border-white/10 bg-[#080D18] px-4 py-4 text-white outline-none transition focus:border-cyan-400 disabled:opacity-60"
            />

            {feedback && (
              <p
                className={`mt-4 text-sm ${
                  answeredCorrectly ? "text-green-400" : "text-amber-300"
                }`}
              >
                {feedback}
              </p>
            )}

            {showHint && (
              <p className="mt-4 rounded-xl bg-white/5 p-4 text-sm text-slate-300">
                Hint: {current.hint}
              </p>
            )}

            <div className="mt-7 flex flex-wrap gap-3">
              {answeredCorrectly ? (
                <button
                  onClick={nextStage}
                  disabled={saving}
                  className="rounded-xl bg-cyan-400 px-6 py-3 font-bold text-[#080D18] hover:bg-cyan-300 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : stage === stages.length - 1
                      ? "Unlock Archive"
                      : "Continue - Earn 20 XP"}
                </button>
              ) : (
                <button
                  onClick={checkAnswer}
                  disabled={!answer.trim() || saving}
                  className="rounded-xl bg-cyan-400 px-6 py-3 font-bold text-[#080D18] hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Check Answer
                </button>
              )}

              <button
                onClick={() => setShowHint(!showHint)}
                disabled={answeredCorrectly || saving}
                className="rounded-xl border border-white/15 px-6 py-3 text-slate-300 hover:border-cyan-300 hover:text-white disabled:opacity-40"
              >
                {showHint ? "Hide Hint" : "Show Hint"}
              </button>
            </div>

            <p className="mt-7 text-xs leading-relaxed text-slate-500">
              Each completed stage earns 20 XP. Completing the final stage
              awards an additional 50 XP. Rewards are saved to your account.
            </p>
          </section>
        )}
      </div>
    </main>
  );
}
