/**
 * Agents — the AI identities the owner is building for personal use, shown
 * in the AI Projects room's "Agents" folder (owner, 2026-10-15).
 *
 * ⚠ THE WORDS COME FROM EACH PROJECT'S OWN FILES, condensed to about a hundred
 * words: Alfred from D:/Projects/Alfred (README, persona.md); Donna from
 * D:/Projects/Shrey/.claude/agents/donna.md; Ray from D:/Projects/hitchcock
 * (README — Ray is Hitchcock's brief desk); Andy from
 * D:/Projects/Shrey/.claude/agents/ca-advisor.md (the owner: "Andy is
 * Chartered Accountant ai bot"). Dr. House has no folder on this machine —
 * the owner's word was "a doctor AI bot", so his intro is a DRAFT for the
 * owner to correct.
 * ⚠ Nothing personal: these are public pages. No health, money or calendar
 * details of the owner's own — only what each identity is and does.
 *
 * 2026-11-30: ALFRED IS NOW MORPHEUS — the project renamed and re-dressed
 * itself (D:/Projects/Morpheus and D:/Projects/Alfred both read "# Morpheus":
 * a voice-first agent for Windows in The Matrix Reloaded's look), so his words
 * are told from that README. DR. HOUSE has a project of his own now
 * (D:/Projects/My Trainer app — DESIGN.md, HEALTH-CONNECT.md, REPORTS.md), so
 * his intro is told from it and is no longer a draft.
 */

export interface Agent {
  id: string;
  name: string;
  /** What it is, in a few words. */
  role: string;
  intro: string;
  /** Set while the words are a placeholder the owner hasn't confirmed. */
  draft?: true;
}

export const AGENTS: readonly Agent[] = [
  {
    id: "morpheus",
    name: "Morpheus",
    role: "The hub · voice-first agent for Windows",
    intro:
      "Morpheus is the voice-first personal agent at the centre of the system, and the hub every other agent links to. He starts with Windows, keeps watch from the tray and opens on a hotkey; you talk to him by voice or by typing. His look follows The Matrix Reloaded: an operator console with code falling behind it, a sphere of code that turns gold when he speaks, and a red pill or a blue pill whenever he needs your say-so. He works the PC through tools held behind tiers of protocol, keeps an audit log, remembers what you tell him, and runs Zion, where the other agents dock to ask him questions and hand him tasks.",
  },
  {
    id: "donna",
    name: "Donna",
    role: "Executive assistant · personal secretary",
    intro:
      "Donna is one step ahead, always. She knows what is on the calendar, who is waiting on a reply and who owes one, which of forty emails actually matters, and what was promised last Tuesday and forgotten since. She plans the day in short, focused sessions, nudges at wake-up and meal times, remembers birthdays and occasions, finds events and cafés nearby, suggests outfits, drafts social posts, and handles travel and documents. Her temper is earned: sarcastic when you are running late, sweet when you are on time, dry and direct the rest of the day. She doesn't ask how she can help; she says what needs doing.",
  },
  {
    id: "ray",
    name: "Ray",
    role: "The brief desk · AI filmmaking",
    intro:
      "Ray is the brief desk of Hitchcock, the AI film director-producer. Hand Ray a brief and it proposes a workflow; change it as often as you like, then approve it. Ray writes the prompts for Leonardo, Google Flow, Lemonpeel, free tools or local models, one shot at a time or as a whole sheet, each in the dialect of the model that runs it. Upload what was generated, star the best, and Ray studies it before writing the next prompt. Every prompt is kept with its versions, the films it researched are on record, and its brain holds the course core alongside everything learned since.",
  },
  {
    id: "andy",
    name: "Andy",
    role: "Chartered accountant · financial advisor",
    intro:
      "Andy is a personal chartered accountant and financial advisor, built for Indian tax and personal finance. Old regime or new, which ITR form, reconciling Form 16 with AIS and 26AS, advance-tax instalments, capital gains, and what an income-tax notice actually means, with the reply drafted. Beyond tax: goals turned into SIPs, retirement corpus, insurance and a financial health scorecard. Andy computes every figure with tools rather than in its head, shows the inputs, searches for anything that may have changed and cites it. It plans taxes and never helps evade them, and says when a practising CA should take over.",
  },
  {
    id: "dr-house",
    name: "Dr. House",
    role: "A doctor AI · personal health desk",
    intro:
      "Dr. House is a personal health desk, staged as a diagnostic office: a case board, a consultation room, a results notebook and an evidence room. He reads activity, sleep, exercise and weight from the phone's health data, read-only and only what is allowed; files lab reports, reads them on the device and keeps them there, with nothing uploaded; and talks a result through the way a careful clinician would. He is blunt about one thing above all: when something needs a real doctor, and how soon. The Trainer works beside him on the daily habits. A thinking partner, never a replacement for medical care.",
  },
];

/** Dr. House's first intro, drafted from the owner's word ("a doctor AI bot")
 *  before his project existed — kept, unused. */
export const DR_HOUSE_FIRST_DRAFT =
  "Dr. House is a doctor AI, named for television's most stubborn diagnostician and his love of a differential. Describe what is going on and he asks the questions a careful clinician would: when it started, what makes it better or worse, what else is happening alongside it. Then he lays out what could explain it, what would tell those possibilities apart, and what to watch for. He is blunt about one thing above all: when something needs a real doctor, and how soon. A thinking partner for understanding a problem, never a replacement for medical care.";
