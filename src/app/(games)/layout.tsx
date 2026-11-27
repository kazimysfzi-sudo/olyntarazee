"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function GamesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;

      if (data.session) {
        setAuthorized(true);
      } else {
        router.replace("/login");
      }

      setChecking(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!active) return;

        if (session) {
          setAuthorized(true);
        } else {
          setAuthorized(false);
          router.replace("/login");
        }
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [router]);

  if (checking || !authorized) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080D18] text-cyan-300">
        Checking your account...
      </main>
    );
  }

  return <>{children}</>;
}
