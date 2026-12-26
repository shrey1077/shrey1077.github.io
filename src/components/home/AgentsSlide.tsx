"use client";

/**
 * AgentsSlide — AI Agents, the right side's second slide (owner, 2026-10-26:
 * "it should show a clickable workflow tree, with connections to each other,
 * and displaying hierarchy. Suggest more required agents to completely finish
 * my personalized AI automation system").
 *
 *   Alfred ─┬─ Donna                 ┌──────────────────────┐
 *           ├─ Andy ──── Ledger·     │ the agent picked:    │
 *           ├─ Dr. House ─ Trainer   │ its role, what it    │
 *           ├─ Hitchcock ┬ Ray       │ does, who it reports │
 *           │      ┊     ├ EditMAX   │ to, who reports to   │
 *           │      ┊     └ Render·   │ it, who it works     │
 *           ├─ Market Guru ┬ Social· │ with                 │
 *           │              └ Merch·  └──────────────────────┘
 *           ├─ Brand Desk·  ├─ Archivist·  └─ Sentinel·
 *
 * The tree reads left to right, the hub first: each agent is a pill in the
 * column of its depth, at the middle of the rows its own agents take, and a
 * line runs to it from the agent it reports to. A dashed pill is a SUGGESTED
 * agent — what the system still lacks (agentSystem.ts says which, and why);
 * a dotted one is a draft. Picking an agent lights its line back to Alfred,
 * the line flowing, and fills the card beside the tree. The one cross-link —
 * Market Guru sells what Hitchcock makes — is a dashed line between them.
 * On a portrait screen the card stands under the tree.
 *
 * PRIVATE since 2026-11-02 (owner: the agents "should be password protected
 * with shrey107 as password" — the whole slide, as a simple gate): until the
 * password is given the window holds a lock, and nothing of the system shows.
 * Only the password's SHA-256 is in the code, never the word; once given it
 * holds for the browser session (sessionStorage). A simple gate by the
 * owner's choice: the agents' words still ship with the page, for anyone who
 * reads its code.
 *
 * PUBLIC AGAIN since 2026-11-30 (owner: "list our agents too, with proper
 * explanations… only the icon and explanation/idea behind it" — "everything
 * public, but no access to actual agents, tree shud be visible"): PRIVATE is
 * false, so the lock is never shown (it is kept, with the password's hash, to
 * turn back on). The window opens on THE LIST — every built agent, its icon,
 * name, post, who it reports to, and the idea behind it, one under another on
 * a phone and two across where there is room — and the switch above it turns
 * to THE TREE, as before. Nothing links to an agent itself: the words only.
 */

import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { PixelButton } from "@/components/home/PixelButton";
import { RAINBOW } from "@/components/home/MoodField";
import { NearContext } from "@/components/home/nearness";
import { AGENT_ICONS, AGENT_SYSTEM, type AgentStatus, type SystemAgent } from "@/constants/agentSystem";
import { typeVoiceClass } from "@/constants/typography";
import { SlideMessage } from "@/components/home/SlideMessage";

/** The password gate. Off: the agents are public (see the header). */
const PRIVATE = false;

const META = `${typeVoiceClass("logic", "meta")} text-[0.55rem] tracking-[0.26em] tall-screen:text-[0.75rem] tall-screen:tracking-[0.1em] phone-side:text-[0.78rem] phone-side:tracking-[0.12em] text-neutral-500`;
/** A pill's width, and where each depth's column starts, in % of the tree —
 *  wider on a narrow screen, where the names need it. */
const WIDE = { w: 28.5, cols: [0, 35.75, 71.5] };
const NARROW = { w: 31.5, cols: [0, 34.25, 68.5] };
const STATUS: Record<AgentStatus, string> = { active: "Active", draft: "Draft", suggested: "Suggested" };
/** The password's SHA-256 (the word itself is not kept here). */
const PASS_SHA256 = "194c2467008aafe3e76c4bcc6b1b876452c22180d3de8c84a1385fd945662ac3";
/** Unlocked for the rest of the browser session. */
const UNLOCK_KEY = "agents-unlocked";

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** The window, locked: a padlock, a word on why, and the way in. */
function AgentsLock({ onOpen }: { onOpen: () => void }) {
  const [value, setValue] = useState("");
  const [wrong, setWrong] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || !value) return;
    setBusy(true);
    const ok = (await sha256(value.trim())) === PASS_SHA256;
    setBusy(false);
    if (!ok) {
      setWrong(true);
      setValue("");
      return;
    }
    try {
      sessionStorage.setItem(UNLOCK_KEY, "1");
    } catch {
      // No storage (a private window): open for this visit only.
    }
    onOpen();
  };
  return (
    <div className="grid min-h-0 flex-1 place-items-center rounded-2xl bg-white p-6 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.35)] ring-1 ring-neutral-900/[0.08]">
      <form onSubmit={submit} className="flex w-full max-w-sm flex-col items-center gap-3 text-center">
        <svg aria-hidden viewBox="0 0 48 48" className="size-14">
          <path d="M15 21v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#171717" strokeWidth="3.2" strokeLinecap="round" />
          <rect x="9" y="21" width="30" height="22" rx="5" fill="#171717" />
          {[0, 1, 2, 3].map((k) => (
            <rect key={k} x={14 + k * 5.5} y="35" width="3.6" height="3.6" fill={RAINBOW[(k * 2) % RAINBOW.length]} />
          ))}
          <rect x="22.5" y="26" width="3" height="6" rx="1.5" fill="#fff" />
        </svg>
        <p className="face-creative text-[clamp(1.3rem,2.6vw,2rem)] font-bold leading-none text-neutral-900">Private</p>
        <p className="font-helv text-[0.86rem] leading-snug text-neutral-600">The agent system is private. Enter the password to see it.</p>
        <div className="mt-1 flex w-full gap-2">
          <label htmlFor="agents-pass" className="sr-only">
            Password
          </label>
          <input
            id="agents-pass"
            type="password"
            autoComplete="off"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setWrong(false);
            }}
            aria-invalid={wrong}
            aria-describedby="agents-pass-msg"
            placeholder="Password"
            className="font-helv min-w-0 flex-1 rounded-full border border-neutral-900/25 bg-white px-4 py-2.5 text-[0.9rem] text-neutral-900 outline-none transition-colors focus:border-neutral-900 focus-visible:ring-2 focus-visible:ring-neutral-900/30"
          />
          <button
            type="submit"
            disabled={busy || !value}
            className="face-creative rounded-full bg-neutral-950 px-5 text-[0.86rem] font-bold text-white outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-neutral-900/40 disabled:opacity-40"
          >
            Unlock
          </button>
        </div>
        <p id="agents-pass-msg" aria-live="polite" className="font-helv h-4 text-[0.78rem] text-[#c0392b]">
          {wrong ? "That's not it. Try again." : ""}
        </p>
      </form>
    </div>
  );
}

interface Placed extends SystemAgent {
  depth: number;
  /** The pill's centre, in % of the tree's height. */
  y: number;
  x: number;
  kids: string[];
}

/** Each agent's place: leaves one row each, in order; a parent at the middle
 *  of its own. */
function place(agents: readonly SystemAgent[], COL_X: number[]): { nodes: Map<string, Placed>; rows: number } {
  const kids = new Map<string, string[]>();
  for (const a of agents) if (a.parent) kids.set(a.parent, [...(kids.get(a.parent) ?? []), a.id]);
  const root = agents.find((a) => !a.parent)!;
  const rowOf = new Map<string, number>();
  const depthOf = new Map<string, number>();
  let next = 0;
  const walk = (id: string, d: number): number => {
    depthOf.set(id, d);
    const ks = kids.get(id) ?? [];
    if (d > 0 && ks.length === 0) {
      rowOf.set(id, next++);
      return rowOf.get(id)!;
    }
    const rs = ks.map((k) => walk(k, d + 1));
    const r = rs.length ? (Math.min(...rs) + Math.max(...rs)) / 2 : next++;
    rowOf.set(id, r);
    return r;
  };
  walk(root.id, 0);
  const rows = next;
  const nodes = new Map<string, Placed>();
  for (const a of agents) {
    const d = depthOf.get(a.id) ?? 0;
    nodes.set(a.id, { ...a, depth: d, x: COL_X[Math.min(d, COL_X.length - 1)], y: ((rowOf.get(a.id)! + 0.5) / rows) * 100, kids: kids.get(a.id) ?? [] });
  }
  return { nodes, rows };
}

/** The line from a parent's right edge to a child's left, an S between. */
function link(p: Placed, c: Placed, NODE_W: number) {
  const x1 = p.x + NODE_W;
  const x2 = c.x;
  const mx = (x1 + x2) / 2;
  return `M${x1} ${p.y} C${mx} ${p.y} ${mx} ${c.y} ${x2} ${c.y}`;
}

/** Inside AI Agents & Apps (AgentsAppsSlide, 2026-11-17) the slide takes that
 *  slide's title, its tabs beside the key, and — on the Apps tab — the apps'
 *  window in place of the agents'. On its own, as it was. */
export function AgentsSlide({
  reduceMotion,
  title = "AI Agents",
  meta = "AI Design · 02 / 04",
  tabs,
  swap,
}: {
  reduceMotion: boolean;
  title?: string;
  meta?: string;
  tabs?: React.ReactNode;
  swap?: React.ReactNode;
}) {
  const narrow = useMediaQuery("(max-width: 639px)");
  const { w: NODE_W, cols } = narrow ? NARROW : WIDE;
  const { nodes, rows } = useMemo(() => place(AGENT_SYSTEM, cols), [cols]);
  const [pick, setPick] = useState("morpheus");
  const [view, setView] = useState<"list" | "tree">("list");
  const [unlockedHere, setUnlocked] = useState(false);
  const unlocked = !PRIVATE || unlockedHere;
  useEffect(() => {
    let had = false;
    try {
      had = sessionStorage.getItem(UNLOCK_KEY) === "1";
    } catch {
      // No storage: locked.
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once, after hydration, so the page built ahead of time (locked) matches
    if (had) setUnlocked(true);
  }, []);
  const picked = nodes.get(pick)!;
  // The line back to the hub, lit.
  const lit = useMemo(() => {
    const s = new Set<string>();
    for (let n: Placed | undefined = picked; n; n = n.parent ? nodes.get(n.parent) : undefined) s.add(n.id);
    return s;
  }, [picked, nodes]);
  const all = [...nodes.values()];
  // The list: the built agents, in the tree's own order (each after the one
  // it reports to), the hub first.
  const listed = useMemo(() => {
    const out: Placed[] = [];
    const walk = (id: string) => {
      const n = nodes.get(id)!;
      if (n.status !== "suggested") out.push(n);
      n.kids.forEach(walk);
    };
    walk(AGENT_SYSTEM.find((a) => !a.parent)!.id);
    return out;
  }, [nodes]);
  const counts ={ active: all.filter((a) => a.status !== "suggested").length, suggested: all.filter((a) => a.status === "suggested").length };
  const crossLinks = all.flatMap((a) => (a.links ?? []).map((l) => ({ from: a, to: nodes.get(l.to)!, label: l.label })));

  // The card scrolls by itself where its words outrun it (a small phone).
  const treeRef = useRef<HTMLDivElement>(null);
  const [treeScrolls, setTreeScrolls] = useState(false);
  useEffect(() => {
    const el = treeRef.current;
    if (!el) return;
    const look = () => setTreeScrolls(el.scrollHeight > el.clientHeight + 1);
    look();
    const ro = new ResizeObserver(look);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, [rows, narrow, unlocked, view]);
  const cardRef = useRef<HTMLElement>(null);
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    el.scrollTop = 0;
    const look = () => setScrolls(el.scrollHeight > el.clientHeight + 1);
    look();
    const ro = new ResizeObserver(look);
    ro.observe(el);
    return () => ro.disconnect();
  }, [pick, unlocked, view]);

  const parent = picked.parent ? nodes.get(picked.parent) : undefined;
  const works = [
    ...(picked.links ?? []).map((l) => ({ id: l.to, label: l.label })),
    ...crossLinks.filter((c) => c.to.id === picked.id).map((c) => ({ id: c.from.id, label: c.label })),
  ];

  return (
    <section aria-label={title} data-side="creative" className="absolute inset-0 overflow-hidden">
      <div className="slide-frame phone-top absolute inset-0 flex flex-col">
        {/* Held upright on a phone (2026-12-02), the title by the sections
            button and the tabs on a row of their own under it — beside it,
            they broke the title in three. */}
        <div className="mb-3 flex shrink-0 items-end justify-between gap-4 phone-side:mb-2 phone-side:pr-[9rem] max-sm:portrait:flex-col max-sm:portrait:items-stretch max-sm:portrait:gap-2 [@media(max-height:31.25rem)]:sr-only">
          <div className="menu-clear">
            <p className={META}>{meta}</p>
            <div className="phone-side:flex phone-side:items-baseline phone-side:gap-4">
              <h2 className="face-creative mt-1.5 text-[clamp(1.6rem,3.6vw,3.4rem)] font-bold leading-none text-neutral-900 phone-side:whitespace-nowrap">{title}</h2>
              <SlideMessage id="ai-agents-apps" size="text-[clamp(1.35rem,2.1vw,2.2rem)] phone-side:whitespace-nowrap phone-side:text-[1.25rem]" className="mt-2 phone-up:-mr-14" />
            </div>
          </div>
          <div className="flex flex-col items-end gap-2 max-sm:portrait:items-start">
          {tabs}
          {/* The key — once open, and on the agents. */}
          <ul className={`flex flex-wrap items-center justify-end gap-x-4 gap-y-1 max-sm:hidden ${unlocked && !swap ? "" : "invisible"}`}>
            <li className={`${META} flex items-center gap-1.5`}>
              <span aria-hidden className="block h-2.5 w-5 rounded-full bg-neutral-900" /> {counts.active} built
            </li>
            <li className={`${META} flex items-center gap-1.5`}>
              <span aria-hidden className="block h-2.5 w-5 rounded-full border border-dashed border-neutral-500" /> {counts.suggested} suggested
            </li>
          </ul>
          </div>
        </div>

        {swap ?? (unlocked ? (
        <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-hidden rounded-2xl bg-white p-3 phone-up:p-2 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.35)] ring-1 ring-neutral-900/[0.08] sm:p-5 [@media(max-height:31.25rem)]:gap-1.5 [@media(max-height:31.25rem)]:p-2.5">
          <ViewSwitch view={view} onView={setView} />
          {view === "list" ? (
            <AgentList
              agents={listed}
              nameOf={(id) => nodes.get(id)?.name}
              onTree={(id) => {
                setPick(id);
                setView("tree");
              }}
            />
          ) : (
        <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1.75fr)_minmax(0,1fr)] gap-3 overflow-hidden landscape:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] landscape:grid-rows-1 landscape:gap-6">
          {/* ── The tree. */}
          {/* The rows keep a least height (more on a phone, where a post
              takes two lines), and the tree scrolls in its own window only
              where they need more than there is — a short screen — and the
              wheel goes on to the slides at its end (OWN_SCROLL). */}
          <div ref={treeRef} data-own-scroll={(OWN_SCROLL && treeScrolls) || undefined} className="relative min-h-0 overflow-y-auto overscroll-contain pr-px">
          <div role="group" aria-label="The agent system, as a tree" className="relative h-full" style={{ minHeight: `${rows * (narrow ? 2.35 : 1.6)}rem` }}>
            <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
              {all.filter((n) => n.parent).map((n) => {
                const p = nodes.get(n.parent!)!;
                const on = lit.has(n.id);
                return (
                  <path
                    key={n.id}
                    d={link(p, n, NODE_W)}
                    fill="none"
                    vectorEffect="non-scaling-stroke"
                    className={on && !reduceMotion ? "agent-flow" : undefined}
                    stroke={on ? "#171717" : n.status === "suggested" ? "#c4c4c8" : "#a3a3a8"}
                    strokeWidth={on ? 2 : 1.2}
                    strokeDasharray={on ? "6 5" : n.status === "suggested" ? "3 4" : undefined}
                  />
                );
              })}
              {/* Works-with: a dashed bracket between the two, on their right. */}
              {crossLinks.map(({ from, to }) => {
                const x = from.x + NODE_W + 2;
                return (
                  <path
                    key={`${from.id}-${to.id}`}
                    d={`M${from.x + NODE_W} ${from.y} C${x + 3} ${from.y} ${x + 3} ${to.y} ${to.x + NODE_W} ${to.y}`}
                    fill="none"
                    vectorEffect="non-scaling-stroke"
                    stroke={RAINBOW[2]}
                    strokeWidth={1.4}
                    strokeDasharray="2 3"
                  />
                );
              })}
            </svg>
            {all.map((n) => {
              const on = n.id === pick;
              const path = lit.has(n.id);
              const ring =
                n.status === "suggested" ? "border border-dashed border-neutral-400" : n.status === "draft" ? "border border-dotted border-neutral-500" : "border border-neutral-900/80";
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setPick(n.id)}
                  aria-pressed={on}
                  aria-label={`${n.position}${n.status === "suggested" ? " (suggested)" : ""}`}
                  className={`absolute flex -translate-y-1/2 items-center gap-1.5 overflow-hidden rounded-full px-[clamp(0.4rem,0.9vw,0.8rem)] py-[clamp(0.2rem,0.6vh,0.4rem)] text-left max-sm:justify-center max-sm:px-1 outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-neutral-900/40 ${ring} ${
                    on ? "!border-neutral-950 bg-neutral-950 text-white" : path ? "bg-neutral-100 text-neutral-900" : n.status === "suggested" ? "bg-white text-neutral-500 hover:text-neutral-900" : "bg-white text-neutral-900 hover:bg-neutral-100"
                  }`}
                  style={{ left: `${n.x}%`, top: `${n.y}%`, width: `${NODE_W}%` }}
                >
                  <span
                    aria-hidden
                    className={`block size-[0.5em] shrink-0 max-sm:hidden ${n.status === "suggested" ? "rounded-full border border-current" : ""}`}
                    style={n.status === "suggested" ? undefined : { backgroundColor: RAINBOW[(all.indexOf(n) * 2) % RAINBOW.length] }}
                  />
                  <span className={`face-creative line-clamp-2 font-bold leading-[1.08] max-sm:text-center max-sm:leading-[1.05] ${n.depth === 0 ? "text-[clamp(0.8rem,1.35vw,1.1rem)]" : "text-[clamp(0.62rem,0.95vw,0.84rem)] max-sm:text-[0.72rem]"}`}>
                    {n.status === "suggested" && <span aria-hidden className="max-sm:hidden">+ </span>}
                    {n.position}
                  </span>
                </button>
              );
            })}
          </div>
          </div>

          {/* ── The agent picked. */}
          <article
            ref={cardRef}
            data-own-scroll={(OWN_SCROLL && scrolls) || undefined}
            aria-live="polite"
            className="flex min-h-0 flex-col gap-2 overflow-y-auto overscroll-contain border-t border-neutral-900/10 pt-3 landscape:border-l landscape:border-t-0 landscape:pl-6 landscape:pt-0 [@media(max-height:42rem)]:gap-1"
          >
            <div className="flex flex-wrap items-center gap-2">
              <p className={META}>{picked.position}</p>
              <span
                className={`${META} rounded-full px-2 py-0.5 !tracking-[0.18em] ${
                  picked.status === "suggested" ? "border border-dashed border-neutral-400" : picked.status === "draft" ? "border border-dotted border-neutral-500" : "bg-neutral-900 !text-white"
                }`}
              >
                {STATUS[picked.status]}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <AgentIcon agent={picked} className="size-9 sm:size-11 [@media(max-height:42rem)]:size-8" />
              <h3 className="face-creative text-[clamp(1.4rem,3vw,2.6rem)] font-bold leading-none text-neutral-900 [@media(max-height:42rem)]:text-[1.25rem]">{picked.name}</h3>
            </div>
            <p className="font-helv -mt-0.5 text-[0.78rem] text-neutral-500">{picked.role}</p>
            <p className="font-helv text-[clamp(0.74rem,1.1vw,0.92rem)] leading-snug text-neutral-700 landscape:leading-relaxed [@media(max-height:42rem)]:text-[0.75rem] [@media(max-height:42rem)]:leading-[1.35]">
              {picked.text}
            </p>
            <dl className="mt-1 grid grid-cols-[auto_1fr] items-baseline gap-x-3 gap-y-1.5">
              {parent && (
                <>
                  <dt className={META}>Reports to</dt>
                  <dd>
                    <Chip agent={parent} onPick={setPick} />
                  </dd>
                </>
              )}
              {picked.kids.length > 0 && (
                <>
                  <dt className={META}>Runs</dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {picked.kids.map((k) => (
                      <Chip key={k} agent={nodes.get(k)!} onPick={setPick} />
                    ))}
                  </dd>
                </>
              )}
              {works.length > 0 && (
                <>
                  <dt className={META}>Works with</dt>
                  <dd className="flex flex-wrap items-center gap-1.5">
                    {works.map((w) => (
                      <span key={w.id} className="flex items-center gap-2">
                        <Chip agent={nodes.get(w.id)!} onPick={setPick} />
                        <span className="font-helv text-[0.7rem] text-neutral-500">{w.label}</span>
                      </span>
                    ))}
                  </dd>
                </>
              )}
            </dl>
          </article>
        </div>
          )}
        </div>
        ) : (
          <AgentsLock onOpen={() => setUnlocked(true)} />
        ))}
      </div>
      <div className="slide-corner-left absolute z-10">
        <PixelButton side="creative">The system — in development</PixelButton>
      </div>
    </section>
  );
}

/** An agent's icon — fetched once its room is near (they are small: the
 *  drawn ones under 1 KB, the others about 6 KB). */
function AgentIcon({ agent, className }: { agent: SystemAgent; className: string }) {
  const near = useContext(NearContext);
  if (!agent.icon) return null;
  if (!near) return <span aria-hidden className={`block shrink-0 rounded-[22%] bg-neutral-900/10 ${className}`} />;
  // eslint-disable-next-line @next/next/no-img-element -- an SVG or a 192 px icon, shown at 36–56 px
  return <img src={`${AGENT_ICONS}/${agent.icon}`} alt="" width={56} height={56} className={`block shrink-0 rounded-[22%] ${className}`} />;
}

/** List or tree. */
function ViewSwitch({ view, onView }: { view: "list" | "tree"; onView: (v: "list" | "tree") => void }) {
  const VIEWS = [
    ["list", "All agents"],
    ["tree", "System tree"],
  ] as const;
  return (
    <div role="tablist" aria-label="Show the agents as" className="flex shrink-0 items-center gap-1 self-start rounded-full bg-neutral-100 p-1">
      {VIEWS.map(([id, label]) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={view === id}
          onClick={() => onView(id)}
          className={`face-creative rounded-full px-3 py-1 text-[0.74rem] tall-screen:py-2 tall-screen:text-[0.8rem] font-bold leading-tight outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-neutral-900/40 ${
            view === id ? "bg-neutral-950 text-white" : "text-neutral-700 hover:text-neutral-950"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/** A list or card that outruns its window kept the wheel and the finger to
 *  itself (`data-own-scroll`) until 2026-12-02 (owner: "now that we have hard
 *  scroll active, disable the scroll lock in rounded boxes that we did for
 *  zabraku, abs and others"). Now it scrolls to its end and the page goes on
 *  from there (Flythrough, canScrollInside). True brings the lock back. */
const OWN_SCROLL = false;

/** Every built agent: its icon, name, post, who it reports to, and the idea
 *  behind it — one under another on a phone, two across where there is room.
 *  The list scrolls in its own window (data-own-scroll) when it outruns it. */
function AgentList({ agents, nameOf, onTree }: { agents: readonly Placed[]; nameOf: (id: string) => string | undefined; onTree: (id: string) => void }) {
  const ref = useRef<HTMLUListElement>(null);
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const look = () => setScrolls(el.scrollHeight > el.clientHeight + 1);
    look();
    const ro = new ResizeObserver(look);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <ul
      ref={ref}
      role="tabpanel"
      aria-label="All agents"
      data-own-scroll={(OWN_SCROLL && scrolls) || undefined}
      className="grid min-h-0 flex-1 auto-rows-min grid-cols-1 gap-2.5 overflow-y-auto overscroll-contain pr-0.5 md:grid-cols-2 [@media(min-aspect-ratio:19/10)]:grid-cols-2"
    >
      {agents.map((a) => (
        <li key={a.id} className="flex gap-3 rounded-xl bg-neutral-50 p-3 ring-1 phone-up:gap-2.5 phone-up:p-2.5 ring-neutral-900/[0.06]">
          <AgentIcon agent={a} className="size-12 sm:size-14" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <h3 className="face-creative text-[1.05rem] font-bold leading-tight text-neutral-900">{a.name}</h3>
              <p className={META}>{a.position}</p>
            </div>
            <p className="font-helv mt-0.5 text-[0.72rem] tall-screen:text-[0.78rem] phone-side:text-[0.78rem] leading-snug text-neutral-500">
              {a.role}
              {a.parent ? ` · reports to ${nameOf(a.parent)}` : ""}
            </p>
            <p className="font-helv mt-1.5 text-[0.8rem] tall-screen:text-[0.84rem] leading-snug text-neutral-700">{a.text}</p>
            <button
              type="button"
              onClick={() => onTree(a.id)}
              className="face-creative mt-1.5 rounded text-[0.72rem] tall-screen:py-1.5 tall-screen:text-[0.78rem] phone-side:text-[0.78rem] font-bold text-neutral-900 underline decoration-neutral-900/30 underline-offset-2 outline-none hover:decoration-neutral-900 focus-visible:ring-2 focus-visible:ring-neutral-900/40"
            >
              Where it sits in the system →
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** An agent named in the card, a way to it. */
function Chip({ agent, onPick }: { agent: SystemAgent; onPick: (id: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onPick(agent.id)}
      className={`face-creative rounded-full px-2.5 py-0.5 text-[0.74rem] font-bold text-neutral-900 outline-none transition-colors hover:bg-neutral-900 hover:text-white focus-visible:ring-2 focus-visible:ring-neutral-900/40 ${
        agent.status === "suggested" ? "border border-dashed border-neutral-400" : "border border-neutral-900/40"
      }`}
    >
      {agent.position}
    </button>
  );
}
