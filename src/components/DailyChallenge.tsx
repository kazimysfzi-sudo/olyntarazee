"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type DailyActivity = {
  id: string;
  category: string;
  content: {
    question: string;
    options: string[];
    explanation?: string;
  };
  xp_reward: number;
  completed: boolean;
};

type DailyResponse = {
  local_date: string;
  country_code: string;
  timezone: string;
  activities: DailyActivity[];
};

export default function DailyChallenge({
  category,
}: {
  category: string;
}) {
  const [activity, setActivity] = useState<DailyActivity | null>(null);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [date, setDate] = useState("");

  useEffect(() => {
    async function loadDailyActivity() {
      const { data, error } = await supabase.rpc("get_daily_activities");

      if (error) {
        setMessage(error.message);
        setLoading(false);
        return;
      }

      const result = data as DailyResponse;
      setDate(result.local_date);

      const found = result.activities?.find(
        (item) => item.category === category
      );

      setActivity(found ?? null);
      setLoading(false);
    }

    void loadDailyActivity();
  }, [category]);

  async function completeActivity() {
    if (!activity || !selected || saving || activity.completed) return;

    setSaving(true);
    setMessage("");

    const { data, error } = await supabase.rpc("complete_daily_activity", {
      p_activity_id: activity.id,
      p_answer: selected,
    });

    if (error) {
      setMessage(error.message);
      setSaving(false);
      return;
    }

    const result = data as {
      success: boolean;
      already_completed: boolean;
      xp_awarded: number;
    };

    if (result.already_completed) {
      setMessage("You have already earned XP for this activity.");
      setActivity({ ...activity, completed: true });
    } else {
      setMessage(`Correct answer! You earned ${result.xp_awarded} XP.`);
      setActivity({ ...activity, completed: true });
    }

    setSaving(false);
  }

  return (
    <section className="mb-8 rounded-3xl border border-cyan-300/20 bg-[#101A2C] p-6 sm:p-8">
      <p className="text-xs font-bold tracking-[0.25em] text-cyan-300">
        OLYNTARA DAILY CHALLENGE
      </p>

      <h2 className="mt-3 text-2xl font-bold text-white">
        Your daily challenge
      </h2>

      {loading ? (
        <p className="mt-5 text-slate-400">Loading today&apos;s challenge...</p>
      ) : !activity ? (
        <p className="mt-5 text-slate-400">
          No daily challenge is available for this category today.
        </p>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="text-slate-400">{date}</span>
            <span className="rounded-full bg-cyan-300/10 px-3 py-2 text-cyan-300">
              {activity.xp_reward} XP
            </span>
          </div>

          <h3 className="mt-6 text-lg font-semibold leading-relaxed text-white">
            {activity.content.question}
          </h3>

          <div className="mt-5 grid gap-3">
            {activity.content.options?.map((option, index) => (
              <button
                key={option}
                disabled={activity.completed || saving}
                onClick={() => setSelected(option)}
                className={`rounded-xl border p-4 text-left transition ${
                  selected === option
                    ? "border-cyan-300 bg-cyan-300/10 text-cyan-200"
                    : "border-white/10 bg-white/5 text-white hover:border-cyan-300/50"
                } disabled:cursor-not-allowed disabled:opacity-70`}
              >
                <span className="mr-3 text-cyan-300">
                  {String.fromCharCode(65 + index)}.
                </span>
                {option}
              </button>
            ))}
          </div>

          {activity.completed ? (
            <p className="mt-5 font-semibold text-green-400">
              Daily challenge completed.
            </p>
          ) : (
            <button
              onClick={completeActivity}
              disabled={!selected || saving}
              className="mt-6 w-full rounded-xl bg-cyan-300 px-5 py-4 font-bold text-[#080D18] hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {saving ? "Checking answer..." : "Submit Daily Challenge"}
            </button>
          )}
        </>
      )}

      {message && (
        <p className="mt-4 text-sm text-cyan-300" aria-live="polite">
          {message}
        </p>
      )}
    </section>
  );
}

