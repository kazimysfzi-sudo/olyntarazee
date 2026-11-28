"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import DailyChallenge from "@/components/DailyChallenge";

const wordBank = ["STAR", "TEAR", "TEARS", "RATE", "EAST", "EARS", "SEAT", "ART", "EAT", "TEA", "REST"];

const prompts = [
  "You wake up inside an abandoned space station. A mysterious message appears on the screen. What happens next?",
  "You discover a hidden door in your school. Where does it lead?",
  "You have 24 hours to help a small town solve a big problem. What do you do?",
];

type Activity = "words" | "story" | "ideas";

export default function CreativeQuestPage() {
  const [mode, setMode] = useState<Activity>("words");
  const [word, setWord] = useState("");
  const [found, setFound] = useState<string[]>([]);
  const [story, setStory] = useState("");
  const [ideas, setIdeas] = useState("");
  const [promptIndex, setPromptIndex] = useState(0);
  const [message, setMessage] = useState("");
  const [totalXp, setTotalXp] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<Record<Activity, boolean>>({
    words: false,
    story: false,
    ideas: false,
  });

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
      setSaved({
        words: window.localStorage.getItem("olyntara-creative-words") === "true",
        story: window.localStorage.getItem("olyntara-creative-story") === "true",
        ideas: window.localStorage.getItem("olyntara-creative-ideas") === "true",
      });
    }

    loadProfile();
  }, []);

  async function submitActivity(activity: Activity, submission: string) {
    if (saving) return;

    setSaving(true);
    setMessage("");

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setMessage("Please sign in to save your progress.");
        return;
      }

      const { data, error } = await supabase.rpc("submit_creative_quest", {
        p_activity: activity,
        p_submission: submission,
      });

      if (error) throw error;

      setSaved((previous) => ({ ...previous, [activity]: true }));
      window.localStorage.setItem(`olyntara-creative-${activity}`, "true");

      const { data: profile } = await supabase
        .from("profiles")
        .select("total_xp")
        .eq("id", user.id)
        .single();

      if (profile) setTotalXp(profile.total_xp ?? 0);

      if (data.already_completed) {
        setMessage(`This activity was already completed. Saved reward: ${data.xp_awarded} XP.`);
      } else {
        setMessage(`Completed successfully! You earned ${data.xp_awarded} XP.`);
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  function addWord() {
    const value = word.trim().toUpperCase();

    if (!value) return;

    if (saved.words) {
      setMessage("You have already submitted Word Builder.");
    } else if (!wordBank.includes(value)) {
      setMessage("That word is not in this challenge. Try another word.");
    } else if (found.includes(value)) {
      setMessage("You already found that word.");
    } else {
      setFound((previous) => [...previous, value]);
      setMessage("Great discovery! Word added.");
      setWord("");
    }
  }

  function changePrompt() {
    setPromptIndex((previous) => (previous + 1) % prompts.length);
    setStory("");
    setMessage("");
  }

  const ideaCount = new Set(
    ideas.split("\n").map((line) => line.trim().toLowerCase()).filter(Boolean)
  ).size;

  return (
    <main className="min-h-screen bg-[#080D18] px-5 py-8 text-[#F4F7FB]">
      <DailyChallenge category="creative-quest" />

      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm text-cyan-300 hover:text-white">
          Back to OLYNTARA
        </Link>

        <header className="mt-10">
          <p className="text-sm font-bold tracking-[0.3em] text-cyan-300">
            OLYNTARA / CREATIVE QUEST
          </p>
          <h1 className="mt-4 text-4xl font-black sm:text-5xl">
            CREATIVE QUEST
          </h1>
          <p className="mt-3 text-slate-400">
            Imagine more. Create something unexpected.
          </p>
          <div className="mt-5 inline-flex rounded-xl border border-cyan-300/20 bg-cyan-300/10 px-4 py-3 text-sm">
            <span className="text-slate-300">Your total XP:</span>
            <span className="ml-2 font-bold text-cyan-300">{totalXp} XP</span>
          </div>
        </header>

        <div className="mt-8 grid grid-cols-3 gap-2">
          {[
            ["words", "Word Builder"],
            ["story", "Story Lab"],
            ["ideas", "Idea Box"],
          ].map(([value, label]) => (
            <button
              key={value}
              onClick={() => {
                setMode(value as Activity);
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

        {mode === "words" && (
          <section className="mt-6 rounded-3xl border border-white/10 bg-[#101A2C] p-6 sm:p-8">
            <h2 className="text-2xl font-bold">Word Builder</h2>
            <p className="mt-2 text-slate-400">
              Make valid words from these letters. Each valid unique word earns 5 XP, up to 50 XP.
            </p>
            <div className="my-8 flex justify-center gap-2 sm:gap-4">
              {["A", "R", "T", "E", "S"].map((letter, index) => (
                <div key={index} className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-300/40 bg-[#080D18] text-xl font-black text-cyan-300 sm:h-16 sm:w-16 sm:text-2xl">
                  {letter}
                </div>
              ))}
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                addWord();
              }}
              className="flex gap-2"
            >
              <input
                value={word}
                onChange={(event) => setWord(event.target.value)}
                maxLength={5}
                disabled={saved.words}
                placeholder="Enter a word"
                className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#080D18] px-4 py-3 text-white outline-none focus:border-cyan-300 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={saved.words || saving}
                className="rounded-xl bg-cyan-300 px-5 font-bold text-[#080D18] disabled:opacity-40"
              >
                Add
              </button>
            </form>            <div className="mt-7 border-t border-white/10 pt-5">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Words discovered</span>
                <span className="font-bold text-cyan-300">{found.length}/{wordBank.length}</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {found.map((item) => (
                  <span key={item} className="rounded-lg bg-cyan-300/10 px-3 py-2 text-sm text-cyan-200">{item}</span>
                ))}
                {found.length === 0 && <p className="text-sm text-slate-500">Your discovered words will appear here.</p>}
              </div>
              <button
                onClick={() => submitActivity("words", found.join(","))}
                disabled={found.length < 3 || saving || saved.words}
                className="mt-6 w-full rounded-xl bg-cyan-300 px-5 py-3 font-bold text-[#080D18] disabled:opacity-40"
              >
                {saved.words ? "Words Submitted" : saving ? "Saving..." : "Submit Words for XP"}
              </button>
              <p className="mt-2 text-xs text-slate-500">{saved.words ? "You have already completed this activity." : "Find at least 3 valid words to submit."}</p>
            </div>
          </section>
        )}

        {mode === "story" && (
          <section className="mt-6 rounded-3xl border border-white/10 bg-[#101A2C] p-6 sm:p-8">
            <h2 className="text-2xl font-bold">Story Lab</h2>
            <p className="mt-5 leading-relaxed text-cyan-200">{prompts[promptIndex]}</p>
            <textarea
              value={story}
              onChange={(event) => setStory(event.target.value)}
              rows={7}
              maxLength={2000}
              
              placeholder="Write your story continuation..."
              className="mt-6 w-full rounded-xl border border-white/10 bg-[#080D18] p-4 text-white outline-none focus:border-cyan-300"
            />
            <div className="mt-2 flex justify-between text-xs text-slate-500">
              <span>Minimum 100 characters for 15 XP.</span>
              <span>{story.length}/2000</span>
            </div>
            <button
              onClick={() => submitActivity("story", story)}
              disabled={story.trim().length < 100 || saving}
              className="mt-5 w-full rounded-xl bg-cyan-300 px-5 py-3 font-bold text-[#080D18] disabled:opacity-40"
            >
              {saving ? "Saving..." : "Submit Story for 15 XP"}
            </button>
            <button
              onClick={changePrompt}
              
              className="mt-3 w-full rounded-xl border border-cyan-300/40 px-5 py-3 font-bold text-cyan-200 hover:bg-cyan-300/10 disabled:opacity-40"
            >
              Try Another Story
            </button>
          </section>
        )}

        {mode === "ideas" && (
          <section className="mt-6 rounded-3xl border border-white/10 bg-[#101A2C] p-6 sm:p-8">
            <h2 className="text-2xl font-bold">Think Outside the Box</h2>
            <p className="mt-4 leading-relaxed text-slate-300">
              Imagine an ordinary cardboard box. How many unusual and useful ways could you use it?
            </p>
            <textarea
              value={ideas}
              onChange={(event) => setIdeas(event.target.value)}
              rows={7}
              maxLength={2000}
              
              placeholder={"Write one idea per line...\nExample: Turn it into a mini garden."}
              className="mt-6 w-full rounded-xl border border-white/10 bg-[#080D18] p-4 text-white outline-none focus:border-cyan-300"
            />
            <p className="mt-2 text-right text-xs text-slate-500">{ideas.length}/2000</p>
            <p className="mt-4 text-sm text-slate-400">
              Different ideas: {ideaCount}. Submit at least 3 different ideas for 15 XP.
            </p>
            <button
              onClick={() => submitActivity("ideas", ideas)}
              disabled={ideaCount < 3 || saving}
              className="mt-5 w-full rounded-xl bg-cyan-300 px-5 py-3 font-bold text-[#080D18] disabled:opacity-40"
            >
              {saving ? "Saving..." : "Submit Ideas for 15 XP"}
            </button>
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
