"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const levelRequirements = [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200];

function getLevelInfo(xp: number) {
  let levelIndex = 0;

  for (let i = 0; i < levelRequirements.length; i++) {
    if (xp >= levelRequirements[i]) levelIndex = i;
  }

  const currentLevel = levelIndex + 1;
  const currentLevelXP = levelRequirements[levelIndex];
  const nextLevelXP = levelRequirements[levelIndex + 1];

  if (nextLevelXP === undefined) {
    return {
      level: currentLevel,
      progress: 100,
      remaining: 0,
      nextLevelXP: null,
    };
  }

  const progress = Math.min(
    100,
    ((xp - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100
  );

  return {
    level: currentLevel,
    progress,
    remaining: nextLevelXP - xp,
    nextLevelXP,
  };
}

export default function ProfilePage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [totalXp, setTotalXp] = useState(0);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      setEmail(user.email ?? "");

      const { data, error } = await supabase
        .from("profiles")
        .select("username, total_xp")
        .eq("id", user.id)
        .maybeSingle();

      if (error) {
        setMessage("Could not load profile: " + error.message);
      }

      const savedUsername =
        data?.username ?? user.user_metadata?.username ?? "";

      setUsername(savedUsername);
      setTotalXp(data?.total_xp ?? 0);
      setIsEditing(!savedUsername);
      setLoading(false);
    }

    loadProfile();
  }, [router]);

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleanUsername = username.trim();

    if (!/^[A-Za-z0-9_]{3,20}$/.test(cleanUsername)) {
      setMessage("Username must be 3-20 characters using letters, numbers or underscores.");
      return;
    }

    setSaving(true);
    setMessage("");

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/login");
      return;
    }

    const { error } = await supabase
      .from("profiles")
      .upsert(
        { id: user.id, username: cleanUsername },
        { onConflict: "id" }
      );

    if (error) {
      setMessage(
        error.code === "23505"
          ? "This username is already taken. Choose another."
          : error.message
      );
    } else {
      await supabase.auth.updateUser({
        data: { username: cleanUsername },
      });
      setUsername(cleanUsername);
      setIsEditing(false);
      setMessage("Username saved successfully!");
    }

    setSaving(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  const levelInfo = getLevelInfo(totalXp);

  return (
    <main className="min-h-screen bg-[#080D18] px-5 py-12 text-white">
      <div className="mx-auto max-w-3xl">
        <p className="text-sm font-semibold tracking-[0.3em] text-cyan-400">
          OLYNTARA
        </p>

        <h1 className="mt-5 text-4xl font-black">My Profile</h1>
        <p className="mt-2 text-slate-400">
          Your journey. Your progress. Your achievements.
        </p>

        <section className="mt-8 grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-cyan-400/20 bg-[#101A2C] p-6">
            <p className="text-sm font-medium tracking-wider text-slate-400">
              TOTAL EXPERIENCE
            </p>
            <p className="mt-3 text-4xl font-black text-cyan-300">
              {loading ? "..." : totalXp.toLocaleString()} XP
            </p>
            <p className="mt-2 text-sm text-slate-400">
              Experience earned from your quests
            </p>
          </div>

          <div className="rounded-2xl border border-amber-300/20 bg-[#101A2C] p-6">
            <p className="text-sm font-medium tracking-wider text-slate-400">
              CURRENT LEVEL
            </p>
            <p className="mt-3 text-4xl font-black text-amber-300">
              {loading ? "..." : `LEVEL ${levelInfo.level}`}
            </p>
            <p className="mt-2 text-sm text-slate-400">
              Keep completing quests to level up
            </p>
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-white/10 bg-[#101A2C] p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-lg font-bold">Level Progress</p>
              <p className="mt-1 text-sm text-slate-400">
                {loading
                  ? "Loading progress..."
                  : levelInfo.nextLevelXP === null
                    ? "Maximum displayed level reached!"
                    : `${levelInfo.remaining} XP needed for Level ${levelInfo.level + 1}`}
              </p>
            </div>
            <span className="text-xl font-bold text-cyan-300">
              {loading ? "..." : `${Math.round(levelInfo.progress)}%`}
            </span>
          </div>

          <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-700"
              style={{ width: loading ? "0%" : `${levelInfo.progress}%` }}
            />
          </div>

          <div className="mt-3 flex justify-between text-xs text-slate-500">
            <span>Level {levelInfo.level}</span>
            <span>
              {levelInfo.nextLevelXP === null
                ? "Level 10"
                : `Level ${levelInfo.level + 1}`}
            </span>
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-white/10 bg-[#101A2C] p-6">
          <p className="mb-3 text-sm text-slate-400">YOUR USERNAME</p>

          {loading ? (
            <p className="text-slate-400">Loading...</p>
          ) : isEditing ? (
            <form onSubmit={handleSave}>
              <input
                type="text"
                required
                minLength={3}
                maxLength={20}
                pattern="[A-Za-z0-9_]+"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose your username"
                className="w-full rounded-xl border border-white/10 bg-[#080D18] px-4 py-3 text-white outline-none focus:border-cyan-300"
              />

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-cyan-300 px-6 py-3 font-bold text-[#080D18] hover:bg-cyan-200 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Username"}
                </button>

                {username && (
                  <button
                    type="button"
                    onClick={() => {
                      setMessage("");
                      setIsEditing(false);
                    }}
                    className="rounded-full border border-white/20 px-6 py-3 text-white"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          ) : (
            <div className="flex items-center gap-3">
              <p className="text-xl font-semibold">{username}</p>
              <button
                type="button"
                aria-label="Edit username"
                title="Edit username"
                onClick={() => {
                  setMessage("");
                  setIsEditing(true);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-cyan-400/30 text-cyan-300 transition hover:bg-cyan-400/10"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
                </svg>
              </button>
            </div>
          )}

          {message && (
            <p aria-live="polite" className="mt-4 text-sm text-cyan-200">
              {message}
            </p>
          )}

          <div className="mt-7 border-t border-white/10 pt-5">
            <p className="text-sm text-slate-400">Account Email</p>
            <p className="mt-2 break-all">{email || "Loading..."}</p>
          </div>
        </section>

        <button
          onClick={handleLogout}
          className="mt-7 rounded-full border border-cyan-400/40 px-6 py-3 text-cyan-300 transition hover:bg-cyan-400/10"
        >
          Log Out
        </button>
      </div>
    </main>
  );
}
