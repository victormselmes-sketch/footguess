
import React, { useEffect, useState } from "react";

type Lang = "fr" | "en";

type CareerRow = {
  years: string;
  club: string;
  loan?: boolean;
  apps?: string | null;
  goals?: string | null;
};

type Player = {
  title: string;
  displayName: string;
  image?: string | null;
  nationality?: string | null;
  birthYear?: string | null;
  position?: string | null;
  pageUrl: string;
  career: CareerRow[];
};

const LOCAL_KEY = "fg_game_stats_v1";

function stripDiacritics(input: string) {
  return input.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function normalizeName(input: string) {
  return stripDiacritics(input)
    .replace(/[^a-z'\-\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function levenshtein(a: string, b: string) {
  const m = a.length, n = b.length;
  const dp: number[] = new Array(n + 1);
  for (let j = 0; j <= n; j++) dp[j] = j;
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

function guessMatches(guess: string, fullName: string) {
  const g = normalizeName(guess);
  const f = normalizeName(fullName);
  if (!g || g.length < 2) return false;
  if (f.includes(g) || g.includes(f)) return true;

  const gParts = g.split(" ");
  const fParts = f.split(" ");
  const gLast = gParts[gParts.length - 1];
  const fLast = fParts[fParts.length - 1];

  if (gLast && fLast) {
    const dist = levenshtein(gLast, fLast);
    if (gLast === fLast || dist <= Math.max(1, Math.floor(fLast.length / 5))) {
      if (gParts.length > 1 && fParts.length > 1) {
        return gParts[0][0] === fParts[0][0] || levenshtein(gParts[0], fParts[0]) <= 1;
      }
      return true;
    }
  }

  const d = levenshtein(g, f);
  return d <= Math.max(2, Math.floor(f.length / 8));
}

function pretty(num: number) {
  return new Intl.NumberFormat("fr-FR").format(num);
}

const DEMO_PLAYERS: Player[] = [
  {
    title: "Zinedine_Zidane",
    displayName: "Zinédine Zidane",
    image: null,
    nationality: "France",
    birthYear: "1972",
    position: "Milieu offensif",
    pageUrl: "https://fr.wikipedia.org/wiki/Zin%C3%A9dine_Zidane",
    career: [
      { years: "1989–1992", club: "AS Cannes" },
      { years: "1992–1996", club: "Girondins de Bordeaux" },
      { years: "1996–2001", club: "Juventus" },
      { years: "2001–2006", club: "Real Madrid" },
    ],
  },
  {
    title: "Lionel_Messi",
    displayName: "Lionel Messi",
    image: null,
    nationality: "Argentine",
    birthYear: "1987",
    position: "Attaquant",
    pageUrl: "https://fr.wikipedia.org/wiki/Lionel_Messi",
    career: [
      { years: "2004–2021", club: "FC Barcelone" },
      { years: "2021–2023", club: "Paris Saint‑Germain" },
      { years: "2023–", club: "Inter Miami" },
    ],
  },
  {
    title: "Cristiano_Ronaldo",
    displayName: "Cristiano Ronaldo",
    image: null,
    nationality: "Portugal",
    birthYear: "1985",
    position: "Attaquant",
    pageUrl: "https://fr.wikipedia.org/wiki/Cristiano_Ronaldo",
    career: [
      { years: "2002–2003", club: "Sporting CP" },
      { years: "2003–2009", club: "Manchester United" },
      { years: "2009–2018", club: "Real Madrid" },
      { years: "2018–2021", club: "Juventus" },
      { years: "2021–2022", club: "Manchester United" },
      { years: "2023–", club: "Al‑Nassr" },
    ],
  },
  {
    title: "Kylian_Mbappe",
    displayName: "Kylian Mbappé",
    image: null,
    nationality: "France",
    birthYear: "1998",
    position: "Attaquant",
    pageUrl: "https://fr.wikipedia.org/wiki/Kylian_Mbapp%C3%A9",
    career: [
      { years: "2015–2018", club: "AS Monaco" },
      { years: "2017–2024", club: "Paris Saint‑Germain" },
      { years: "2024–", club: "Real Madrid" },
    ],
  },
  {
    title: "Zlatan_Ibrahimovic",
    displayName: "Zlatan Ibrahimović",
    image: null,
    nationality: "Suède",
    birthYear: "1981",
    position: "Attaquant",
    pageUrl: "https://fr.wikipedia.org/wiki/Zlatan_Ibrahimovi%C4%87",
    career: [
      { years: "1999–2001", club: "Malmö FF" },
      { years: "2001–2004", club: "Ajax" },
      { years: "2004–2006", club: "Juventus" },
      { years: "2006–2009", club: "Inter Milan" },
      { years: "2009–2011", club: "FC Barcelone" },
      { years: "2010–2012", club: "AC Milan" },
      { years: "2012–2016", club: "Paris Saint‑Germain" },
      { years: "2016–2018", club: "Manchester United" },
      { years: "2018–2019", club: "LA Galaxy" },
      { years: "2020–2023", club: "AC Milan" },
    ],
  },
  {
    title: "Neymar",
    displayName: "Neymar",
    image: null,
    nationality: "Brésil",
    birthYear: "1992",
    position: "Attaquant",
    pageUrl: "https://fr.wikipedia.org/wiki/Neymar",
    career: [
      { years: "2009–2013", club: "Santos" },
      { years: "2013–2017", club: "FC Barcelone" },
      { years: "2017–2023", club: "Paris Saint‑Germain" },
      { years: "2023–", club: "Al‑Hilal" },
    ],
  },
  {
    title: "Karim_Benzema",
    displayName: "Karim Benzema",
    image: null,
    nationality: "France",
    birthYear: "1987",
    position: "Avant‑centre",
    pageUrl: "https://fr.wikipedia.org/wiki/Karim_Benzema",
    career: [
      { years: "2005–2009", club: "Olympique Lyonnais" },
      { years: "2009–2023", club: "Real Madrid" },
      { years: "2023–", club: "Al‑Ittihad" },
    ],
  },
  {
    title: "Robert_Lewandowski",
    displayName: "Robert Lewandowski",
    image: null,
    nationality: "Pologne",
    birthYear: "1988",
    position: "Avant‑centre",
    pageUrl: "https://fr.wikipedia.org/wiki/Robert_Lewandowski",
    career: [
      { years: "2006–2008", club: "Znicz Pruszków" },
      { years: "2008–2010", club: "Lech Poznań" },
      { years: "2010–2014", club: "Borussia Dortmund" },
      { years: "2014–2022", club: "Bayern Munich" },
      { years: "2022–", club: "FC Barcelone" },
    ],
  },
  {
    title: "Luka_Modric",
    displayName: "Luka Modrić",
    image: null,
    nationality: "Croatie",
    birthYear: "1985",
    position: "Milieu de terrain",
    pageUrl: "https://fr.wikipedia.org/wiki/Luka_Modri%C4%87",
    career: [
      { years: "2003–2008", club: "Dinamo Zagreb" },
      { years: "2008–2012", club: "Tottenham Hotspur" },
      { years: "2012–", club: "Real Madrid" },
    ],
  },
  {
    title: "Erling_Haaland",
    displayName: "Erling Haaland",
    image: null,
    nationality: "Norvège",
    birthYear: "2000",
    position: "Avant‑centre",
    pageUrl: "https://fr.wikipedia.org/wiki/Erling_Haaland",
    career: [
      { years: "2016–2019", club: "Molde FK" },
      { years: "2019–2020", club: "Red Bull Salzbourg" },
      { years: "2020–2022", club: "Borussia Dortmund" },
      { years: "2022–", club: "Manchester City" },
    ],
  },
];

const DEMO_NAMES = DEMO_PLAYERS.map(p => p.displayName);

async function fetchRandomFootballerTitle(lang: Lang, maxTries = 15): Promise<string | null> {
  const base = lang === "fr" ? "https://fr.wikipedia.org" : "https://en.wikipedia.org";
  for (let i = 0; i < maxTries; i++) {
    const url = `${base}/w/api.php?action=query&generator=random&grnnamespace=0&grnlimit=1&prop=categories&format=json&origin=*`;
    const r = await fetch(url);
    if (!r.ok) continue;
    const j = await r.json();
    if (!j?.query?.pages) continue;
    const page = Object.values(j.query.pages)[0] as any;
    const title = page.title as string;
    const cats: any[] = page.categories || [];
    const joined = cats.map((c: any) => (c.title || "").toLowerCase()).join(" ");
    const ok = /footballer|footballeur|joueur de football|fussballspieler|calciatore/.test(joined);
    if (ok) return title;
  }
  return null;
}

async function fetchPageHtml(lang: Lang, title: string): Promise<string | null> {
  const base = lang === "fr" ? "https://fr.wikipedia.org" : "https://en.wikipedia.org";
  const url = `${base}/w/api.php?action=parse&page=${encodeURIComponent(title)}&prop=text|images|categories|properties|links|externallinks&formatversion=2&format=json&origin=*`;
  const r = await fetch(url);
  if (!r.ok) return null;
  const j = await r.json();
  const html = j?.parse?.text as string | undefined;
  return html || null;
}

function extractText(el: Element | null | undefined): string {
  if (!el) return "";
  const clone = el.cloneNode(true) as Element;
  clone.querySelectorAll("sup, span.reference").forEach(n => n.remove());
  return (clone.textContent || "").replace(/\s+/g, " ").trim();
}

function cleanCellText(t: string) {
  return t
    .replace(/\[[^\]]*\]/g, "")
    .replace(/\(on loan\)/i, "")
    .replace(/→/g, "→ ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseInfobox(html: string, lang: Lang): Player | null {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const infobox = doc.querySelector("table.infobox") as HTMLTableElement | null;
  if (!infobox) return null;

  const pageTitle = extractText(doc.querySelector("title")) || "";

  let displayName = extractText(
    infobox.querySelector("tr th.fn") ||
    infobox.querySelector("th.summary") ||
    infobox.querySelector("caption")
  );
  if (!displayName) displayName = pageTitle.split("-")[0]?.trim() || "";

  const imgEl = infobox.querySelector("img") as HTMLImageElement | null;
  let image: string | null = null;
  if (imgEl) {
    const raw = imgEl.getAttribute("src") || imgEl.getAttribute("data-src") || "";
    if (raw.startsWith("//")) image = "https:" + raw;
    else if (raw) image = raw;
    else image = imgEl.src || null;
  }

  let nationality: string | null = null;
  let position: string | null = null;
  let birthYear: string | null = null;

  const rows = Array.from(infobox.querySelectorAll(":scope > tbody > tr, :scope > tr"));
  for (const tr of rows) {
    const th = tr.querySelector("th");
    const td = tr.querySelector("td");
    if (!td) continue;
    const label = (extractText(th) || "").toLowerCase();
    const val = extractText(td);
    if (!label && /born|naissance/i.test(val)) {
      const y = val.match(/(19|20)\d{2}/);
      if (y) birthYear = y[0];
    }
    if (/born|nais|date of birth|born/i.test(label)) {
      const y = val.match(/(19|20)\d{2}/);
      if (y) birthYear = y[0];
    }
    if (/position|poste/i.test(label)) position = val;
    if (/nationality|nationalit|citizenship|pays/i.test(label)) nationality = val;
  }

  const career: CareerRow[] = [];
  const headerCandidates = rows.filter(tr => /senior career|parcours|carri[eé]re/i.test(extractText(tr.querySelector("th"))));
  let careerRoot: Element | null = null;
  if (headerCandidates.length) {
    const hdr = headerCandidates[0];
    careerRoot = hdr.querySelector("table") || hdr.nextElementSibling?.querySelector?.("table") || hdr.nextElementSibling || null;
  }
  const candidates: Element[] = [];
  if (careerRoot) {
    candidates.push(...Array.from(careerRoot.querySelectorAll("tr")));
  } else if (infobox) {
    candidates.push(...Array.from(infobox.querySelectorAll("tr")));
  }

  for (const tr of candidates) {
    const tds = Array.from(tr.querySelectorAll("td"));
    if (tds.length < 2) continue;
    const years = cleanCellText(extractText(tds[0]));
    const clubRaw = cleanCellText(extractText(tds[1]));
    if (!/^(?:\d{4}|\d{4}\s?[–-]\s?\d{2,4}|\d{4}–)$/.test(years)) continue;
    if (!clubRaw) continue;
    const loan = /→/.test(clubRaw) || /(loan|prêt)/i.test(clubRaw);
    const club = clubRaw.replace(/^[^A-Za-zÀ-ÿ]*→\s?/, "").trim();

    let apps: string | null = null;
    let goals: string | null = null;
    if (tds[2]) {
      const txt = cleanCellText(extractText(tds[2]));
      const m = txt.match(/(\d+)\s*\(?(\d+)\)?/);
      if (m) {
        apps = m[1];
        goals = m[2] || null;
      } else if (/^\d+$/.test(txt)) {
        apps = txt;
      }
    }
    if (tds[3] && !goals) {
      const txt = cleanCellText(extractText(tds[3]));
      if (/^\d+$/.test(txt)) goals = txt;
    }

    const key = `${years}__${club}`;
    if (!career.find(r => `${r.years}__${r.club}` === key)) {
      career.push({ years, club, loan, apps, goals });
    }
  }

  if (career.length < 3) return null;

  const canonicalLink = (doc.querySelector("link[rel='canonical']") as HTMLLinkElement | null)?.href || "";
  return {
    title: pageTitle || "",
    displayName: displayName || pageTitle || "",
    image: image || null,
    nationality: nationality || null,
    birthYear: birthYear || null,
    position: position || null,
    pageUrl: canonicalLink,
    career,
  };
}

async function fetchRandomPlayer(lang: Lang): Promise<Player | null> {
  const title = await fetchRandomFootballerTitle(lang);
  if (!title) return null;
  const html = await fetchPageHtml(lang, title);
  if (!html) return null;
  const parsed = parseInfobox(html, lang);
  return parsed;
}

function StatBox({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-center">
      <div className="text-xs uppercase tracking-wider opacity-70">{label}</div>
      <div className="text-2xl font-semibold">{value}</div>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block rounded-full border border-white/10 bg-white/10 px-2 py-1 text-xs uppercase tracking-wide">
      {children}
    </span>
  );
}

function PrimaryButton(
  { children, onClick, disabled }: { children: React.ReactNode; onClick?: () => void; disabled?: boolean },
) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="rounded-2xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-900/30 transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {children}
    </button>
  );
}

function GhostButton(
  { children, onClick, disabled }: { children: React.ReactNode; onClick?: () => void; disabled?: boolean },
) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {children}
    </button>
  );
}

export default function App() {
  const [lang, setLang] = useState<Lang>("fr");
  const [useDemo, setUseDemo] = useState(false);
  const [mode, setMode] = useState<"free" | "mcq">("free");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [player, setPlayer] = useState<Player | null>(null);
  const [guess, setGuess] = useState("");
  const [result, setResult] = useState<"correct" | "wrong" | null>(null);
  const [reveals, setReveals] = useState({ nat: false, pos: false, by: false, img: false });
  const [options, setOptions] = useState<string[]>([]);
  const [timer, setTimer] = useState(0);
  const [tickOn, setTickOn] = useState(false);
  const [stats, setStats] = useState(() => {
    try {
      const s = localStorage.getItem(LOCAL_KEY);
      if (s) return JSON.parse(s);
    } catch {}
    return { played: 0, correct: 0, streak: 0, bestStreak: 0 };
  });

  useEffect(() => {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    if (!tickOn) return;
    const id = setInterval(() => setTimer(t => t + 1), 1000);
    return () => clearInterval(id);
  }, [tickOn]);

  function resetRound() {
    setGuess("");
    setResult(null);
    setReveals({ nat: false, pos: false, by: false, img: false });
    setTimer(0);
    setTickOn(true);
    setOptions([]);
  }

  async function loadRandom() {
    setLoading(true);
    setError(null);
    setPlayer(null);
    resetRound();

    try {
      let p: Player | null = null;
      if (useDemo) {
        p = DEMO_PLAYERS[Math.floor(Math.random() * DEMO_PLAYERS.length)];
      } else {
        for (let i = 0; i < 10; i++) {
          const candidate = await fetchRandomPlayer(lang);
          if (candidate && candidate.career.length >= 3) {
            p = candidate;
            break;
          }
        }
        if (!p) {
          p = DEMO_PLAYERS[Math.floor(Math.random() * DEMO_PLAYERS.length)];
        }
      }
      setPlayer(p);

      if (p && mode === "mcq") {
        const distractors: string[] = [];
        const pool = new Set<string>(DEMO_NAMES);
        pool.delete(p.displayName);
        const arr = Array.from(pool);
        while (distractors.length < 3 && arr.length) {
          const idx = Math.floor(Math.random() * arr.length);
          const name = arr.splice(idx, 1)[0];
          if (!name) break;
          distractors.push(name);
        }
        const mix = [p.displayName, ...distractors].sort(() => Math.random() - 0.5);
        setOptions(mix);
      }
    } catch (e: any) {
      setError(e?.message || "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }

  function onGiveUp() {
    setTickOn(false);
    setResult("wrong");
    setStats((s: any) => ({ ...s, played: s.played + 1, streak: 0 }));
  }

  function onSubmitGuess(name?: string) {
    if (!player || result) return;
    const ok = guessMatches(name ?? guess, player.displayName);
    setTickOn(false);
    if (ok) {
      setResult("correct");
      setStats((s: any) => ({
        played: s.played + 1,
        correct: s.correct + 1,
        streak: s.streak + 1,
        bestStreak: Math.max(s.bestStreak, s.streak + 1),
      }));
    } else {
      setResult("wrong");
      setStats((s: any) => ({ ...s, played: s.played + 1, streak: 0 }));
    }
  }

  function reveal(kind: "nat" | "pos" | "by" | "img") {
    setReveals(r => ({ ...r, [kind]: true }));
  }

  function copyCareer() {
    if (!player) return;
    const lines = player.career.map(r => `${r.years} – ${r.club}${r.loan ? " (prêt)" : ""}`);
    const txt = `Parcours mystère\n\n${lines.join("\n")}\n\n(Devine le joueur !)\n`;
    navigator.clipboard.writeText(txt).catch(() => {});
  }

  const seconds = timer % 60;
  const minutes = Math.floor(timer / 60);

  return (
    <div className="min-h-dvh bg-gradient-to-b from-slate-900 to-slate-950 text-slate-100">
      <div className="mx-auto max-w-5xl p-4 md:p-8">
        <header className="mb-6 flex flex-col items-start justify-between gap-4 md:mb-8 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-black tracking-tight md:text-3xl">
              🎯 Parcours de Footballeur
            </h1>
            <p className="mt-1 max-w-prose text-sm opacity-80">
              Devine le joueur à partir de son parcours de clubs. Source : Wikipedia (client‑only). Basculer en « Mode Démo » en cas d’échec de parsing.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              className="rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm"
              value={lang}
              onChange={e => setLang(e.target.value as Lang)}
              title="Langue des pages Wikipedia"
            >
              <option value="fr">FR</option>
              <option value="en">EN</option>
            </select>
            <select
              className="rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm"
              value={mode}
              onChange={e => setMode(e.target.value as "free" | "mcq")}
              title="Mode de jeu"
            >
              <option value="free">Saisie libre</option>
              <option value="mcq">QCM (4 choix)</option>
            </select>
            <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm">
              <input type="checkbox" checked={useDemo} onChange={e => setUseDemo(e.target.checked)} />
              Mode Démo
            </label>
            <PrimaryButton onClick={loadRandom} disabled={loading}>
              {loading ? "Chargement…" : "Joueur au hasard"}
            </PrimaryButton>
          </div>
        </header>

        <section className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatBox label="Temps" value={`${minutes}:${seconds.toString().padStart(2, "0")}`} />
          <StatBox label="Parties" value={pretty(stats.played)} />
          <StatBox label="Bonnes réponses" value={pretty(stats.correct)} />
          <StatBox label="Série max" value={pretty(stats.bestStreak)} />
        </section>

        {error && (
          <div className="mb-4 rounded-xl border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-100">
            ⚠️ {error}
          </div>
        )}

        {!player && (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
            <p className="opacity-80">Appuie sur « Joueur au hasard » pour commencer.</p>
          </div>
        )}

        {player && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="md:col-span-2">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-lg font-semibold">Parcours</h2>
                  <div className="flex items-center gap-2">
                    <GhostButton onClick={copyCareer}>Copier le parcours</GhostButton>
                    {player.pageUrl && (
                      <a
                        href={player.pageUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm hover:bg-white/10"
                      >
                        Ouvrir sur Wikipedia ↗
                      </a>
                    )}
                  </div>
                </div>
                <table className="w-full text-left text-sm">
                  <thead className="text-xs uppercase opacity-70">
                    <tr>
                      <th className="py-2">Saisons</th>
                      <th>Club</th>
                      <th className="text-right">Matchs</th>
                      <th className="text-right">Buts</th>
                    </tr>
                  </thead>
                  <tbody>
                    {player.career.map((row, idx) => (
                      <tr key={idx} className="border-t border-white/10">
                        <td className="py-2 align-top opacity-80">{row.years}</td>
                        <td className="py-2 align-top">
                          {row.club}
                          {row.loan && <span className="ml-2 text-xs opacity-60">(prêt)</span>}
                        </td>
                        <td className="py-2 text-right align-top opacity-80">{row.apps ?? "—"}</td>
                        <td className="py-2 text-right align-top opacity-80">{row.goals ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Badge>🧩 Indices</Badge>
                <GhostButton onClick={() => reveal("nat")} disabled={reveals.nat}>
                  Nationalité
                </GhostButton>
                <GhostButton onClick={() => reveal("pos")} disabled={reveals.pos}>
                  Poste
                </GhostButton>
                <GhostButton onClick={() => reveal("by")} disabled={reveals.by}>
                  Année de naissance
                </GhostButton>
                <GhostButton onClick={() => reveal("img")} disabled={reveals.img}>
                  Photo
                </GhostButton>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
                {reveals.nat && (
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm">
                    <div className="text-xs uppercase opacity-70">Nationalité</div>
                    <div className="text-base">{player.nationality ?? "(inconnue)"}{" "}</div>
                  </div>
                )}
                {reveals.pos && (
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm">
                    <div className="text-xs uppercase opacity-70">Poste</div>
                    <div className="text-base">{player.position ?? "(inconnu)"}{" "}</div>
                  </div>
                )}
                {reveals.by && (
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm">
                    <div className="text-xs uppercase opacity-70">Année de naissance</div>
                    <div className="text-base">{player.birthYear ?? "(inconnue)"}{" "}</div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <h3 className="mb-2 text-lg font-semibold">Ta réponse</h3>

                {mode === "free" && (
                  <form
                    onSubmit={e => {
                      e.preventDefault();
                      onSubmitGuess();
                    }}
                    className="flex gap-2"
                  >
                    <input
                      className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500/60"
                      placeholder="Nom du joueur…"
                      value={guess}
                      onChange={e => setGuess(e.target.value)}
                      disabled={!player || !!result}
                    />
                    <PrimaryButton disabled={!player || !!result}>Valider</PrimaryButton>
                  </form>
                )}

                {mode === "mcq" && (
                  <div className="grid grid-cols-1 gap-2">
                    {options.map((opt, i) => (
                      <button
                        key={i}
                        onClick={() => onSubmitGuess(opt)}
                        disabled={!!result}
                        className="rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-left text-sm hover:bg-white/20 disabled:opacity-60"
                      >
                        {String.fromCharCode(65 + i)}. {opt}
                      </button>
                    ))}
                  </div>
                )}

                <div className="mt-3 flex items-center justify-between">
                  <GhostButton onClick={onGiveUp} disabled={!player || !!result}>
                    Abandonner
                  </GhostButton>
                  <div className="text-sm opacity-80">
                    {result === "correct" && <span className="text-emerald-300">✅ Bravo !</span>}
                    {result === "wrong" && (
                      <span>
                        ❌ Mauvaise réponse. C’était <span className="font-semibold">{player.displayName}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <h3 className="mb-2 text-lg font-semibold">Portrait</h3>
                <div className="aspect-[4/3] overflow-hidden rounded-xl border border-white/10 bg-black/30">
                  {!reveals.img && (
                    <div className="flex h-full items-center justify-center text-sm opacity-70">
                      Photo masquée — utilise l’indice « Photo »
                    </div>
                  )}
                  {reveals.img && player.image && (
                    <img src={player.image} alt="portrait" className="h-full w-full object-cover" />
                  )}
                  {reveals.img && !player.image && (
                    <div className="flex h-full items-center justify-center text-sm opacity-70">
                      Image indisponible
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
                <h3 className="mb-2 text-lg font-semibold">Astuces</h3>
                <ul className="list-disc space-y-1 pl-5 opacity-80">
                  <li>Tu peux coller le parcours dans WhatsApp/Signal avec « Copier le parcours ».</li>
                  <li>Le moteur accepte les fautes mineures, accents et le nom seul.</li>
                  <li>Si Wikipedia répond mal, passe en <b>Mode Démo</b> pour jouer immédiatement.</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        <footer className="mt-10 text-center text-xs opacity-60">
          Fait avec ♥ — Wikipedia® est une marque déposée de la Wikimedia Foundation. Cette app n’est ni affiliée ni approuvée par Wikipedia.
        </footer>
      </div>
    </div>
  );
}
