"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function SignupPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [country, setCountry] = useState("PK");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const timezone =
      Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Karachi";

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username: username.trim(),
          country_code: country,
          user_timezone: timezone,
        },
      },
    });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Account created! Please check your email to verify your account.");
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

        <h1 className="mt-10 text-3xl font-bold">Create your account</h1>
        <p className="mt-2 text-slate-400">
          Begin your journey beyond ordinary.
        </p>

        <form onSubmit={handleSignup} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm text-slate-300">Choose a username</label>
            <input
              type="text"
              required
              minLength={3}
              maxLength={20}
              pattern="[A-Za-z0-9_]+"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="YourUsername"
              title="Use 3-20 letters, numbers or underscores."
              className="w-full rounded-xl border border-white/10 bg-[#080D18] px-4 py-3 outline-none focus:border-cyan-300"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">Country</label>
            <select
              required
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#080D18] px-4 py-3 text-white outline-none focus:border-cyan-300"
            >
              <option value="PK">Pakistan</option>
              <option value="US">United States</option>
              <option value="GB">United Kingdom</option>
              <option value="CA">Canada</option>
              <option value="AU">Australia</option>
              <option value="IN">India</option>
              <option value="AE">United Arab Emirates</option>
              <option value="SA">Saudi Arabia</option>
              <option value="TR">Türkiye</option>
              <option value="DE">Germany</option>
              <option value="FR">France</option>
              <option value="OTHER">Other country</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">Email address</label>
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
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full rounded-xl border border-white/10 bg-[#080D18] px-4 py-3 outline-none focus:border-cyan-300"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-cyan-300 px-5 py-3 font-bold text-[#080D18] transition hover:bg-cyan-200 disabled:opacity-50"
          >
            {loading ? "Creating account..." : "CREATE ACCOUNT"}
          </button>
        </form>

        {message && (
          <p aria-live="polite" className="mt-5 rounded-xl bg-white/5 p-4 text-sm text-cyan-200">
            {message}
          </p>
        )}

        <p className="mt-7 text-center text-sm text-slate-400">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-cyan-300">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
