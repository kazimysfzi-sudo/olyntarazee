import AuthNav from "@/components/AuthNav";
const quests = [
  {
    number: "01",
    icon: "B",
    name: "BRAIN QUEST",
    description: "Challenge your logic, solve puzzles and discover patterns.",
    color: "from-cyan-500/20 to-blue-500/5",
    tag: "THINK DIFFERENTLY",
  },
  {
    number: "02",
    icon: "K",
    name: "KNOWLEDGE QUEST",
    description: "Explore science, history, geography and the world around you.",
    color: "from-violet-500/20 to-blue-500/5",
    tag: "EXPLORE THE UNKNOWN",
  },
  {
    number: "03",
    icon: "C",
    name: "CREATIVE QUEST",
    description: "Unlock your imagination through original creative challenges.",
    color: "from-fuchsia-500/20 to-purple-500/5",
    tag: "CREATE YOUR WORLD",
  },
  {
    number: "04",
    icon: "S",
    name: "SKILL QUEST",
    description: "Test your speed, vocabulary, memory and abilities.",
    color: "from-amber-500/20 to-orange-500/5",
    tag: "LEVEL UP YOURSELF",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#080d18] text-white">
      <header className="relative z-10 border-b border-white/10 bg-[#080d18]/90">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <a href="#" className="text-2xl font-black tracking-[0.18em]">
            OLYN<span className="text-cyan-400">TARA</span>
          </a>

          <div className="hidden items-center gap-8 text-sm text-slate-300 md:flex">
            
          <a href="#quests" className="transition hover:text-cyan-400">Explore</a>
            <a href="#journey" className="transition hover:text-cyan-400">Quest Journey</a>
            <a href="#about" className="transition hover:text-cyan-400">About</a>
          </div>

          
          <AuthNav />
        </nav>
      </header>

      <section className="relative isolate px-6 py-28 text-center md:py-40">
        <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[450px] w-[450px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/10 blur-[120px]" />

        <div className="mx-auto max-w-4xl">
          <p className="mb-7 inline-flex rounded-full border border-cyan-400/20 bg-cyan-400/5 px-5 py-2 text-xs font-semibold tracking-[0.25em] text-cyan-300">
            THE NEXT LEVEL OF DISCOVERY
          </p>

          <h1 className="text-5xl font-black leading-[1.1] tracking-tight md:text-7xl lg:text-8xl">
            THE WORLD
            <br />
            IS YOUR <span className="text-cyan-400">QUEST.</span>
          </h1>

          <p className="mx-auto mt-8 max-w-2xl text-base leading-8 text-slate-400 md:text-lg">
            Discover challenges, solve puzzles, test your knowledge
            and unlock new achievements. Every quest takes you
            beyond ordinary.
          </p>

          <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
            
          <a
              href="#quests"
              className="rounded-full bg-cyan-400 px-8 py-4 font-bold text-slate-950 transition hover:bg-cyan-300"
            >
              Explore Quests
            </a>
            <a
              href="#journey"
              className="rounded-full border border-white/20 px-8 py-4 font-semibold transition hover:border-cyan-400 hover:text-cyan-300"
            >
              Discover Your Journey
            </a>
          </div>
        </div>

        <div className="mx-auto mt-20 grid max-w-3xl grid-cols-3 gap-4 border-t border-white/10 pt-8">
          <div>
            <p className="text-2xl font-bold text-cyan-300">&infin;</p>
            <p className="mt-2 text-xs tracking-wider text-slate-500">POSSIBILITIES</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-cyan-300">01</p>
            <p className="mt-2 text-xs tracking-wider text-slate-500">YOUR JOURNEY</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-cyan-300">05</p>
            <p className="mt-2 text-xs tracking-wider text-slate-500">QUEST WORLDS</p>
          </div>
        </div>
      </section>

      <section id="quests" className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-12">
          <p className="text-xs font-bold tracking-[0.3em] text-cyan-400">
            CHOOSE YOUR WORLD
          </p>
          <h2 className="mt-4 text-3xl font-bold md:text-5xl">
            Every mind has a quest.
          </h2>
          <p className="mt-4 max-w-xl text-slate-400">
            Four worlds. Different challenges. Endless opportunities to discover what you can do.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {quests.map((quest) => (
            <article
              key={quest.number}
              className={`group relative rounded-3xl border border-white/10 bg-gradient-to-br ${quest.color} p-7 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/40 md:p-9`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm tracking-widest text-slate-500">{quest.number} / 04</span>
              </div>
              <p className="mt-10 text-xs font-semibold tracking-[0.2em] text-cyan-300">
                {quest.tag}
              </p>
              <h3 className="mt-3 text-2xl font-bold">{quest.name}</h3>
              <p className="mt-4 max-w-sm leading-7 text-slate-400">
                {quest.description}
              </p>
              <a
                href={["/brain-quest", "/knowledge-quest", "/creative-quest", "/skill-quest"][Number(quest.number) - 1]}
                className="absolute inset-0 z-10 flex items-end p-7 text-sm font-semibold text-white transition group-hover:text-cyan-300 md:p-9"
              >
                Discover more
              </a>
            </article>
          ))}
        </div>
      </section>

      <section id="journey" className="px-6 py-24">
        <div className="mx-auto max-w-5xl rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-cyan-400/10 via-[#101a2c] to-[#080d18] p-9 text-center md:p-16">
          <p className="text-xs font-bold tracking-[0.3em] text-cyan-300">
            YOUR ADVENTURE AWAITS
          </p>
          <h2 className="mt-5 text-3xl font-black md:text-5xl">
            MORE THAN A CHALLENGE.
            <br />
            <span className="text-cyan-400">A JOURNEY.</span>
          </h2>
          <p className="mx-auto mt-6 max-w-xl leading-8 text-slate-400">
            Enter a world of connected challenges, uncover hidden clues
            and earn achievements as your journey unfolds.
          </p>
          
          <a
            href="#quests"
            className="mt-9 inline-block rounded-full bg-cyan-400 px-8 py-4 font-bold text-slate-950 transition hover:bg-cyan-300"
          >
            Explore the Worlds
          </a>
        </div>
      </section>

      <section id="about" className="border-t border-white/10 px-6 py-12 text-center">
        <p className="text-2xl font-black tracking-[0.2em]">
          OLYN<span className="text-cyan-400">TARA</span>
        </p>
        <div className="mx-auto mt-6 max-w-xl"><h3 className="font-bold text-white">ABOUT OLYNTARA</h3><p className="mt-3 text-sm leading-7 text-slate-400">OLYNTARA is a world of interactive experiences where entertainment, learning and skill development come together. Explore challenges, test your abilities and discover what you can achieve.</p></div>
        <p className="mt-3 text-xs tracking-[0.35em] text-slate-500">
          BEYOND ORDINARY.
        </p>
        <div className="mt-10"><h3 className="text-lg font-bold text-white">CUSTOMER SUPPORT</h3><p className="mt-3 text-sm text-slate-400">Need help or have a suggestion? Contact our support team.</p><a className="mt-4 inline-block text-cyan-300" href="mailto:olyntaraoffical@gmail.com">olyntaraoffical@gmail.com →</a></div>
        <div className="mx-auto mt-12 max-w-2xl text-left"><h3 className="text-center text-lg font-bold text-white">FREQUENTLY ASKED QUESTIONS</h3><details className="mt-5 border-b border-white/10 py-4"><summary className="cursor-pointer font-semibold text-slate-200">What is OLYNTARA?</summary><p className="mt-3 text-sm leading-7 text-slate-400">OLYNTARA is an interactive platform combining entertainment, learning and skill-based challenges.</p></details><details className="border-b border-white/10 py-4"><summary className="cursor-pointer font-semibold text-slate-200">What can I do on OLYNTARA?</summary><p className="mt-3 text-sm leading-7 text-slate-400">You can explore different quest worlds, solve challenges, test your knowledge and develop creative and practical skills.</p></details><details className="border-b border-white/10 py-4"><summary className="cursor-pointer font-semibold text-slate-200">How do I get started?</summary><p className="mt-3 text-sm leading-7 text-slate-400">Explore the available quests and create an account to get started with your OLYNTARA journey.</p></details><details className="border-b border-white/10 py-4"><summary className="cursor-pointer font-semibold text-slate-200">How can I contact OLYNTARA?</summary><p className="mt-3 text-sm leading-7 text-slate-400">You can reach our support team using the customer support email above.</p></details></div>
        <p className="mt-8 text-xs text-slate-600">
          &copy; 2026 OLYNTARA. The journey starts here.
        </p>
      </section>
    </main>
  );
}



