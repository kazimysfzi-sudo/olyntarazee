"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function AuthNav() {
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setLoggedIn(!!data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => setLoggedIn(!!session)
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  return (
    <Link
      href={loggedIn ? "/profile" : "/login"}
      aria-label={loggedIn ? "My Profile" : "Sign In"}
      title={loggedIn ? "My Profile" : "Sign In"}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-cyan-400/30 bg-white/[0.04] text-slate-300 shadow-lg shadow-cyan-950/20 transition hover:border-cyan-400 hover:bg-cyan-400/10 hover:text-cyan-300"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5 20c.7-3.3 3.3-5 7-5s6.3 1.7 7 5" strokeLinecap="round" />
      </svg>
    </Link>
  );
}
