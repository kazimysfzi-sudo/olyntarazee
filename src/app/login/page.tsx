"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage(error.message);
    } else {
      window.location.href = "/";
    }

    setLoading(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080D18] px-5 py-12 text-white">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#101A2C] p-8 shadow-2xl">
        <Link href="/" className="text-2xl font-black tracking-widest text-cyan-300">
          OLYNTARA
        </Link>

        <p className="mt-2 text-sm tracking-[0.25em] text-slate-400">
          BEYOND ORDINARY.
        </p>

        <h1 className="mt-10 text-3xl font-bold">Welcome back</h1>
        <p className="mt-2 text-slate-400">
          Continue your journey beyond ordinary.
        </p>

        <form onSubmit={handleLogin} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm text-slate-300">Gmail address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@gmail.com"
              className="w-full rounded-xl border border-white/10 bg-[#080D18] px-4 py-3 outline-none focus:border-cyan-300"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
              className="w-full rounded-xl border border-white/10 bg-[#080D18] px-4 py-3 outline-none focus:border-cyan-300"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-cyan-300 px-5 py-3 font-bold text-[#080D18] transition hover:bg-cyan-200 disabled:opacity-50"
          >
            {loading ? "Signing in..." : "SIGN IN"}
          </button>
        </form>

        {message && (
          <p aria-live="polite" className="mt-5 rounded-xl bg-white/5 p-4 text-sm text-rose-300">
            {message}
          </p>
        )}

        <p className="mt-7 text-center text-sm text-slate-400">
          New to OLYNTARA?{" "}
          <Link href="/signup" className="font-semibold text-cyan-300">
            Create account
          </Link>
        </p>
      </div>
    </main>
  );
}