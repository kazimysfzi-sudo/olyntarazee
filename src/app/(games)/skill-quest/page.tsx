"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import DailyChallenge from "@/components/DailyChallenge";

const passage = "Great ideas begin with curiosity. Keep learning, keep exploring, and never stop challenging yourself.";

export default function SkillQuestPage() {
  const [mode, setMode] = useState("typing");
  const [typed, setTyped] = useState("");
  const [typingStarted, setTypingStarted] = useState(false);
  const [typingTime, setTypingTime] = useState(30);
  const [typingDone, setTypingDone] = useState(false);
  const [totalXp, setTotalXp] = useState(0);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const typingSaved = useRef(false);
  const reactionSaved = useRef(false);
  const memorySaved = useRef(false);

  const [reactionState, setReactionState] = useState("ready");
  const [reactionTime, setReactionTime] = useState<number | null>(null);
  const reactionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const signalTime = useRef(0);

  const [sequence, setSequence] = useState<number[]>([]);
  const [showSequence, setShowSequence] = useState(false);
  const [memoryInput, setMemoryInput] = useState("");
  const [memoryLevel, setMemoryLevel] = useState(3);
  const [memoryMessage, setMemoryMessage] = useState("");

  async function saveSkill(
    activity: "typing" | "reaction" | "memory",
    metric: number,
    accuracy: number | null = null
  ) {
    setSaving(true);
    setMessage("");

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setMessage("Please sign in to save your XP.");
        return;
      }

      const { data, error } = await supabase.rpc("submit_skill_quest", {
        p_activity_type: activity,
        p_metric_value: metric,
        p_accuracy: accuracy,
      });

      if (error) throw error;

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("total_xp")
        .eq("id", user.id)
        .single();

      if (profileError) throw profileError;

      if (profile) setTotalXp(profile.total_xp ?? 0);

      const earned = Number(data ?? 0);

      setMessage(
        earned > 0
          ? `Success! You earned ${earned} XP.`
          : "Result saved. No additional XP was awarded."
      );
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not save your result."
      );
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("profiles")
        .select("total_xp")
        .eq("id", user.id)
        .single();

      if (data) setTotalXp(data.total_xp ?? 0);
    }

    loadProfile();
  }, []);

  useEffect(() => {
    if (!typingStarted || typingDone || typingTime <= 0) return;

    const timer = setInterval(() => {
      setTypingTime((previous) => {
        if (previous <= 1) {
          setTypingDone(true);
          return 0;
        }
        return previous - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [typingStarted, typingDone]);

  useEffect(() => {
    if (!typingDone || typingSaved.current) return;

    typingSaved.current = true;
    const correct = typed.split("").filter(
      (character, index) => character === passage[index]
    ).length;
    const finalWpm = Math.round(correct / 5 / 0.5);
    const finalAccuracy = typed.length
      ? Math.round((correct / typed.length) * 100)
      : 0;

    saveSkill("typing", finalWpm, finalAccuracy);
  }, [typingDone]);

  useEffect(() => {
    return () => {
      if (reactionTimer.current) clearTimeout(reactionTimer.current);
    };
  }, []);

  const correctCharacters = typed.split("").filter(
    (character, index) => character === passage[index]
  ).length;

  const accuracy = typed.length
    ? Math.round((correctCharacters / typed.length) * 100)
    : 100;

  const wpm = Math.round(
    correctCharacters / 5 / Math.max((30 - typingTime) / 60, 1 / 60)
  );

  function resetTyping() {
    typingSaved.current = false;
    setTyped("");
    setTypingStarted(false);
    setTypingTime(30);
    setTypingDone(false);
    setMessage("");
  }

  function startReaction() {
    if (reactionTimer.current) clearTimeout(reactionTimer.current);

    reactionSaved.current = false;
    setReactionState("waiting");
    setReactionTime(null);
    setMessage("");

    const delay = 2000 + Math.random() * 4000;

    reactionTimer.current = setTimeout(() => {
      signalTime.current = performance.now();
      setReactionState("go");
    }, delay);
  }

  async function clickReaction() {
    if (reactionState === "waiting") {
      if (reactionTimer.current) clearTimeout(reactionTimer.current);
      setReactionState("false");
      return;
    }

    if (reactionState === "go") {
      const result = Math.round(performance.now() - signalTime.current);
      setReactionTime(result);
      setReactionState("done");

      if (!reactionSaved.current) {
        reactionSaved.current = true;
        await saveSkill("reaction", result);
      }
    }
  }

  function startMemory() {
    memorySaved.current = false;

    const numbers = Array.from(
      { length: memoryLevel },
      () => Math.floor(Math.random() * 9) + 1
    );

    setSequence(numbers);
    setMemoryInput("");
    setMemoryMessage("");
    setMessage("");
    setShowSequence(true);

    setTimeout(() => setShowSequence(false), 2500 + memoryLevel * 300);
  }

  async function checkMemory() {
    if (!memoryInput.trim() || sequence.length === 0) return;

    if (memoryInput.replace(/\s/g, "") === sequence.join("")) {
      setMemoryMessage("Correct! Excellent memory.");

      if (!memorySaved.current) {
        memorySaved.current = true;
        await saveSkill("memory", sequence.length);
      }

      setMemoryLevel((previous) => Math.min(previous + 1, 10));
    } else {
      setMemoryMessage("Not quite. Try the sequence again.");
      setMemoryLevel(3);
    }
  }

  return (
    <main className="min-h-screen bg-[#080D18] px-5 py-8 text-[#F4F7FB]">
      <DailyChallenge category="skill-quest" />

      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm text-cyan-300 hover:text-white">
          Back to OLYNTARA
        </Link>

        <header className="mt-10">
          <p className="text-sm font-bold tracking-[0.3em] text-cyan-300">
            OLYNTARA / SKILL QUEST
          </p>
          <h1 className="mt-4 text-4xl font-black sm:text-5xl">SKILL QUEST</h1>
          <p className="mt-3 text-slate-400">
            Test your speed. Sharpen your focus. Challenge your memory.
          </p>

          <div className="mt-5 inline-flex rounded-xl border border-cyan-300/20 bg-cyan-300/10 px-4 py-3 text-sm">
            <span className="text-slate-300">Your total XP:</span>
            <span className="ml-2 font-bold text-cyan-300">{totalXp} XP</span>
          </div>
        </header>

        <div className="mt-8 grid grid-cols-3 gap-2">
          {[
            ["typing", "Typing Test"],
            ["reaction", "Reaction Test"],
            ["memory", "Memory Test"],
          ].map(([value, label]) => (
            <button
              key={value}
              onClick={() => {
                setMode(value);
                setMessage("");
              }}
              className={`rounded-xl border px-2 py-3 text-xs font-bold sm:text-sm ${
                mode === value
                  ? "border-cyan-300 bg-cyan-300/10 text-cyan-200"
                  : "border-white/10 bg-[#101A2C] text-slate-400"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {mode === "typing" && (
          <section className="mt-6 rounded-3xl border border-white/10 bg-[#101A2C] p-6 sm:p-8">
            <h2 className="text-2xl font-bold">Typing Speed Test</h2>
            <p className="mt-3 leading-relaxed text-slate-300">{passage}</p>

            <textarea
              value={typed}
              onChange={(event) => {
                if (typingDone) return;
                if (!typingStarted) setTypingStarted(true);
                setTyped(event.target.value.slice(0, passage.length));
              }}
              disabled={typingDone}
              rows={4}
              placeholder="Start typing the passage here..."
              className="mt-6 w-full rounded-xl border border-white/10 bg-[#080D18] p-4 text-white outline-none focus:border-cyan-300 disabled:opacity-60"
            />

            <div className="mt-6 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-[#080D18] p-4">
                <p className="text-2xl font-black text-cyan-300">{wpm}</p>
                <p className="mt-1 text-xs text-slate-400">WPM</p>
              </div>
              <div className="rounded-xl bg-[#080D18] p-4">
                <p className="text-2xl font-black text-cyan-300">{accuracy}%</p>
                <p className="mt-1 text-xs text-slate-400">Accuracy</p>
              </div>
              <div className="rounded-xl bg-[#080D18] p-4">
                <p className="text-2xl font-black text-cyan-300">{typingTime}s</p>
                <p className="mt-1 text-xs text-slate-400">Time left</p>
              </div>
            </div>

            {typingDone && (
              <p className="mt-5 text-center font-bold text-green-300">
                Test complete! Your speed was {wpm} WPM.
              </p>
            )}

            <button
              onClick={resetTyping}
              disabled={saving}
              className="mt-6 w-full rounded-xl bg-cyan-300 px-6 py-4 font-bold text-[#080D18] hover:bg-cyan-200 disabled:opacity-40"
            >
              Restart Test
            </button>
          </section>
        )}

        {mode === "reaction" && (
          <section className="mt-6 rounded-3xl border border-white/10 bg-[#101A2C] p-6 sm:p-8">
            <h2 className="text-2xl font-bold">Reaction Test</h2>
            <p className="mt-3 text-slate-400">
              Wait for the signal, then click as quickly as possible.
            </p>

            <button
              onClick={
                reactionState === "ready" || reactionState === "done" || reactionState === "false"
                  ? startReaction
                  : clickReaction
              }
              disabled={saving}
              className={`mt-8 flex min-h-64 w-full flex-col items-center justify-center rounded-2xl p-8 text-center text-2xl font-black transition ${
                reactionState === "go"
                  ? "bg-green-500 text-white"
                  : reactionState === "waiting"
                    ? "bg-red-500 text-white"
                    : "bg-[#080D18] text-cyan-300"
              }`}
            >
              {reactionState === "ready" && "START TEST"}
              {reactionState === "waiting" && "WAIT FOR GREEN..."}
              {reactionState === "go" && "CLICK NOW!"}
              {reactionState === "false" && "TOO EARLY! TRY AGAIN"}
              {reactionState === "done" && `${reactionTime} ms`}
            </button>

            {reactionState === "done" && (
              <p className="mt-5 text-center text-slate-300">
                Your reaction time: {reactionTime} milliseconds.
              </p>
            )}
            <p className="mt-4 text-center text-xs text-slate-500">
              Tap the coloured area when the signal changes.
            </p>
          </section>
        )}

        {mode === "memory" && (
          <section className="mt-6 rounded-3xl border border-white/10 bg-[#101A2C] p-6 sm:p-8">
            <h2 className="text-2xl font-bold">Memory Challenge</h2>
            <p className="mt-3 text-slate-400">
              Memorize the numbers, then enter them in the same order.
            </p>

            <div className="mt-8 flex min-h-40 items-center justify-center rounded-2xl bg-[#080D18]">
              {showSequence ? (
                <p className="text-4xl font-black tracking-[0.3em] text-cyan-300">
                  {sequence.join(" ")}
                </p>
              ) : (
                <p className="text-slate-500">Your sequence will appear here.</p>
              )}
            </div>

            <p className="mt-5 text-center text-sm text-slate-400">
              Current level: {memoryLevel}
            </p>

            <button
              onClick={startMemory}
              disabled={saving}
              className="mt-5 w-full rounded-xl border border-cyan-300/40 px-5 py-3 font-bold text-cyan-200 hover:bg-cyan-300/10 disabled:opacity-40"
            >
              Show Number Sequence
            </button>

            <input
              value={memoryInput}
              onChange={(event) => setMemoryInput(event.target.value.replace(/[^0-9]/g, ""))}
              disabled={showSequence || sequence.length === 0 || saving}
              placeholder="Enter the numbers in order"
              className="mt-5 w-full rounded-xl border border-white/10 bg-[#080D18] px-4 py-4 text-center text-xl tracking-widest text-white outline-none focus:border-cyan-300 disabled:opacity-50"
            />

            <button
              onClick={checkMemory}
              disabled={showSequence || sequence.length === 0 || !memoryInput || saving}
              className="mt-4 w-full rounded-xl bg-cyan-300 px-6 py-4 font-bold text-[#080D18] hover:bg-cyan-200 disabled:opacity-40"
            >
              Check Sequence
            </button>

            {memoryMessage && (
              <p className="mt-4 text-center text-sm text-cyan-200">
                {memoryMessage}
              </p>
            )}
          </section>
        )}

        {message && (
          <p className="mt-5 rounded-xl border border-cyan-300/20 bg-cyan-300/10 p-4 text-sm text-cyan-200">
            {message}
          </p>
        )}

        <Link href="/" className="mt-8 block text-center text-sm text-cyan-300 hover:text-white">
          Return to OLYNTARA
        </Link>
      </div>
    </main>
  );
}
