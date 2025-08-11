'use client';
import React from "react";

type Clue = { nr:number; text:string; task?:string };

const THEMES = [
  { id: "pirates", label: "Piraten" },
  { id: "minecraft", label: "Minecraft" },
  { id: "detektive", label: "Detektive" },
  { id: "tiere", label: "Tiere" },
  { id: "starwars", label: "Weltraum/Star-Theme" },
] as const;

const AGE_BUCKETS = [
  { id: "5-7", label: "5–7 Jahre" },
  { id: "8-10", label: "8–10 Jahre" },
  { id: "11-13", label: "11–13 Jahre" },
] as const;

const RIDDLE_TEMPLATES: Record<string, string[]> = {
  base: [
    "Ich bin rund und gelb, hänge am Himmel und lache. Finde etwas, das mich spiegelt – dort wartet der nächste Hinweis.",
    "Ich bin der König des Gartens: groß, grün und voller Blätter. In meinem Schatten schläft ein Zettel.",
    "Ich trinke Regen aus der Rinne – suche die Stelle, wo das Wasser landet.",
    "Wo Dinge kalt bleiben, ist heute heiß was los. Schau, wo es Eis gäbe – falls es eins gäbe.",
    "Ich habe viele Zähne, aber esse nie. Wenn du mich drehst, öffne ich ein Tor.",
    "Hier sitzen Gäste gern. Unter mir ist etwas versteckt. Doch Vorsicht: kitzel mich nicht an den Beinen!",
    "Ich bin voller Löcher, doch halte ich dicht. Such mich dort, wo man Blumen gießt.",
    "Ich sorge für Tempo mit zwei Rädern. Unter meinem Sitz wartet ein Tipp.",
  ],
  pirates: [
    "Arrr! Folge der Karte zum größten Fass im Hafen (Garten). Dort liegt ein Flaschenpost-Hinweis!",
    "Nur wer die schwarze Flagge findet, darf weiter. Schau dort, wo Stoff im Wind weht.",
    "Der Schatzkapitän versteckt Hinweise in Truhen. Finde etwas, das man auf- und zuschließen kann.",
  ],
  minecraft: [
    "Baue deinen Weg: Erde, Holz, Stein – wo stapeln sich Blöcke im echten Leben?",
    "Creeper mögen es dunkel. Suche dort, wo die Sonne kaum hinkommt.",
    "Diamanten! Schau, wo etwas glitzert oder spiegelt.",
  ],
  detektive: [
    "Fallakte 001: Der Täter floh, ließ aber Spuren am Eingang zurück. Prüfe die Türschwelle.",
    "Löse das Rätsel: ROT + BLAU = ? Finde den Ort, der diese Farbe zeigt.",
    "Tatwaffe? Vielleicht Wasser! Durchsuche alles, womit man gießt.",
  ],
  tiere: [
    "Ich summe und liebe Blumen. Finde meinen Lieblingsplatz.",
    "Ich belle manchmal, selbst aus Metall. Suche, wo ein Hund wohnen könnte.",
    "Ich hocke still und springe weit. Finde etwas, das wie ein Frosch aussieht.",
  ],
  starwars: [
    "Die Macht ist stark an einem Ort mit langen Stäben (wie Lichtschwerter). Wo könnten sie stehen?",
    "Ein Droide piept, wenn es kalt ist. Suche dort, wo es brummt und kühlt.",
    "Meister Yoda versteckt Hinweise im Grün. Suche den weisesten Baum.",
  ],
};

const TASK_TEMPLATES = [
  "Mini-Challenge: Hüpfe 10x wie ein Frosch, dann bekommt ihr den nächsten Hinweis!",
  "Team-Power: Alle sagen gleichzeitig einen Piraten-Schlachtruf.",
  "Rechenblitz: 7 + 6 = ? Sagt die Antwort laut – dann weiter!",
  "Mutprobe: Einer geht rückwärts 5 Schritte, ohne zu stolpern.",
  "Geschick: Wer schafft 5 Seilsprünge am Stück?",
];

function seededRandom(seed: string) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6D2B79F5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rng: () => number, arr: T[], n: number): T[] {
  const pool = [...arr];
  const out: T[] = [];
  for (let i = 0; i < n && pool.length; i++) {
    const idx = Math.floor(rng() * pool.length);
    out.push(pool.splice(idx, 1)[0]);
  }
  return out;
}

function generateClues(opts: {
  seed: string;
  theme: string;
  count: number;
  age: string;
  addTasks: boolean;
}): Clue[] {
  const rng = seededRandom(opts.seed);
  const base = [...RIDDLE_TEMPLATES.base];
  const themed = RIDDLE_TEMPLATES[opts.theme as keyof typeof RIDDLE_TEMPLATES] || [];
  const pickedBase = pick(rng, base, Math.max(0, opts.count - Math.min(themed.length, 3)));
  const pickedThemed = pick(rng, themed, Math.min(themed.length, 3, opts.count));
  const tasks = opts.addTasks ? pick(rng, TASK_TEMPLATES, Math.min(TASK_TEMPLATES.length, opts.count)) : [];
  const clues = [...pickedThemed, ...pickedBase].slice(0, opts.count).map((text, i) => ({
    nr: i + 1,
    text,
    task: opts.addTasks ? tasks[i % Math.max(1,tasks.length)] : undefined,
  }));
  return clues;
}

export default function Page() {
  const [title, setTitle] = React.useState("Die Jagd nach den Geschenken");
  const [theme, setTheme] = React.useState<string>(THEMES[0].id);
  const [age, setAge] = React.useState<string>(AGE_BUCKETS[0].id);
  const [count, setCount] = React.useState<number>(8);
  const [duration, setDuration] = React.useState<number>(30);
  const [seed, setSeed] = React.useState<string>(() => new Date().toISOString().slice(0,10));
  const [addTasks, setAddTasks] = React.useState<boolean>(true);
  const [notes, setNotes] = React.useState<string>("");

  const clues = React.useMemo(() => generateClues({ seed, theme, count, age, addTasks }), [seed, theme, count, age, addTasks]);

  const handleShuffle = () => setSeed(Math.random().toString(36).slice(2));
  const handlePrint = () => window.print();

  return (
    <div className="min-h-screen p-6 md:p-10">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Schnitzeljagd-Generator</h1>
          <div className="flex gap-2">
            <button onClick={handleShuffle} className="rounded-2xl border px-3 py-2 text-sm hover:bg-gray-50">Neu würfeln</button>
            <button onClick={handlePrint} className="rounded-2xl bg-black text-white px-3 py-2 text-sm hover:opacity-90">Drucken / PDF</button>
          </div>
        </header>

        <section className="rounded-2xl shadow-sm border bg-white">
          <div className="p-4 border-b">
            <h2 className="font-semibold">Einstellungen</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4 p-4">
            <div className="space-y-2">
              <label className="text-sm">Titel</label>
              <input value={title} onChange={e=>setTitle(e.target.value)} className="w-full rounded-md border px-3 py-2" />
            </div>
            <div className="space-y-2">
              <label className="text-sm">Thema</label>
              <select value={theme} onChange={e=>setTheme(e.target.value)} className="w-full rounded-md border px-3 py-2">
                {THEMES.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm">Alter</label>
              <select value={age} onChange={e=>setAge(e.target.value)} className="w-full rounded-md border px-3 py-2">
                {AGE_BUCKETS.map(a => <option key={a.id} value={a.id}>{a.label}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm">Anzahl Hinweise</label>
              <input type="number" min={4} max={20} value={count} onChange={e=>setCount(parseInt(e.target.value||"8",10))} className="w-full rounded-md border px-3 py-2" />
            </div>
            <div className="space-y-2">
              <label className="text-sm">Dauer (Minuten)</label>
              <input type="number" min={10} max={180} value={duration} onChange={e=>setDuration(parseInt(e.target.value||"30",10))} className="w-full rounded-md border px-3 py-2" />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <label className="text-sm font-medium">Mini-Aufgaben einbauen</label>
                <p className="text-xs text-gray-500">für Bewegung & Teamwork</p>
              </div>
              <input type="checkbox" checked={addTasks} onChange={e=>setAddTasks(e.target.checked)} />
            </div>
            <div className="space-y-2 md:col-span-3">
              <label className="text-sm">Notizen (Start/Ende, Orte, Sicherheits-Hinweise)</label>
              <textarea rows={3} value={notes} onChange={e=>setNotes(e.target.value)} className="w-full rounded-md border px-3 py-2" placeholder="z.B. Start im Garten, Ende 600m weiter, Feldwege dazwischen…" />
            </div>
          </div>
        </section>

        <section className="rounded-2xl shadow-sm border bg-white print:shadow-none">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="font-semibold">Dein Plan</h2>
            <span className="text-xs text-gray-400">Seed: {seed.slice(0,8)}</span>
          </div>
          <div className="p-4 space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-white/70 border">
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="text-sm text-gray-600">Thema: {THEMES.find(t=>t.id===theme)?.label} · Alter: {AGE_BUCKETS.find(a=>a.id===age)?.label} · Dauer: {duration} Min</p>
                {notes && <p className="mt-2 text-sm whitespace-pre-wrap">{notes}</p>}
              </div>
              <div className="p-4 rounded-xl bg-white/70 border">
                <h4 className="font-medium mb-2">Tipps für den Ablauf</h4>
                <ul className="list-disc pl-5 space-y-1 text-sm">
                  <li>Verstecke Hinweise abwechselnd sichtbar und knifflig.</li>
                  <li>Plane 2–4 Minuten pro Hinweis + Wegzeiten.</li>
                  <li>Baue 1–2 Trinkpausen ein (Sommer!).</li>
                  <li>Letzten Hinweis beim Schatz/Versteck platzieren.</li>
                </ul>
              </div>
            </div>

            <ol className="space-y-3">
              {clues.map(c => (
                <li key={c.nr} className="p-4 bg-white rounded-xl border">
                  <span className="text-sm font-semibold uppercase tracking-wide text-gray-600">Hinweis {c.nr}</span>
                  <p className="mt-2 text-base leading-relaxed">{c.text}</p>
                  {c.task && <p className="mt-2 text-sm text-gray-700"><span className="font-medium">Zusatz-Aufgabe:</span> {c.task}</p>}
                </li>
              ))}
            </ol>

            <div className="pt-2 flex gap-2 print:hidden">
              <button onClick={handleShuffle} className="rounded-2xl border px-3 py-2 text-sm hover:bg-gray-50">Neue Ideen</button>
              <button onClick={handlePrint} className="rounded-2xl bg-black text-white px-3 py-2 text-sm hover:opacity-90">Drucken / PDF</button>
            </div>
          </div>
        </section>

        <footer className="text-center text-xs text-gray-400 pt-6">
          <p>🎯 MVP – Idee für Pro: QR-Codes, hübscher PDF-Export, eigene Rätsel & Mehrsprachigkeit.</p>
        </footer>
      </div>
    </div>
  );
}
