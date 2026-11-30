import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useRef, useState, type ReactNode } from "react";

import { understandCareText } from "@/lib/care-ai.functions";
import { directoryService, stopsAfterDangerSigns, understandText, type Understanding } from "@/lib/care-flow";
import { CONFIG, MESSAGES, decide, type CareRoute, type DecideInput, type DecideResult } from "@/lib/routingEngine.js";
import { AREAS, DIRECTORY_LABEL, findPlace } from "@/lib/sampleDirectory.js";

export const Route = createFileRoute("/find-care")({
  head: () => ({
    meta: [
      { title: "Where should I go for care? · Ward12" },
      { name: "description", content: "Prototype guide to self-care, pharmacy, clinic or emergency care." },
      { property: "og:title", content: "Where should I go for care? · Ward12" },
      { property: "og:description", content: "Prototype guide to self-care, pharmacy, clinic or emergency care." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FindCare,
});

// Everything below lives in React memory only: no storage, cookies or analytics.
type StepId =
  | "fever" | "dangerSigns" | "ageYears" | "pregnantOrBreastfeeding" | "durationDays"
  | "worsening" | "existingConditions" | "recentSurgeryOrOtherInjury" | "severity" | "pharmacistAvailable";
const STEPS: StepId[] = [
  "fever", "dangerSigns", "ageYears", "pregnantOrBreastfeeding", "durationDays",
  "worsening", "existingConditions", "recentSurgeryOrOtherInjury", "severity", "pharmacistAvailable",
];

const EXISTING_LABELS: Record<string, string> = {
  diabetes: "Diabetes",
  hiv: "HIV",
  sickle_cell_disease: "Sickle cell disease",
  immune_suppression: "Weakened immune system",
  other_long_term_condition: "Another long-term condition",
};

const ROUTE_STYLE: Record<CareRoute, { title: string; card: string }> = {
  emergency: { title: "Emergency care", card: "border-red-700 bg-red-50 text-red-950" },
  clinic: { title: "Clinic", card: "border-orange-600 bg-orange-50 text-orange-950" },
  pharmacy: { title: "Pharmacy", card: "border-teal-600 bg-teal-50 text-teal-950" },
  self_care: { title: "Self-care", card: "border-green-700 bg-green-50 text-green-950" },
};

type Answers = Omit<DecideInput, "conditionId" | "freeText" | "aiSuggestedRoute">;

function FindCare() {
  const callAi = useServerFn(understandCareText);
  const [screen, setScreen] = useState<"start" | "questions" | "result">("start");
  const [text, setText] = useState("");
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [history, setHistory] = useState<number[]>([]);
  const [result, setResult] = useState<{ decision: DecideResult; conditionId: string | null } | null>(null);
  const [deciding, setDeciding] = useState(false);
  const understanding = useRef<Promise<Understanding> | null>(null);

  const start = () => {
    const t = text.trim();
    understanding.current = understandText(t, (data) => callAi({ data: { text: data } }));
    setScreen("questions");
  };

  const finish = async (final: Answers) => {
    setDeciding(true);
    const u = (await understanding.current) ?? { conditionId: null, aiSuggestedRoute: null };
    const decision = decide({ ...final, conditionId: u.conditionId, aiSuggestedRoute: u.aiSuggestedRoute, freeText: text.trim() });
    setResult({ decision, conditionId: u.conditionId });
    setDeciding(false);
    setScreen("result");
  };

  const answer = (patch: Answers) => {
    const next = { ...answers, ...patch };
    setAnswers(next);
    const id = STEPS[stepIndex];
    if ((id === "dangerSigns" && stopsAfterDangerSigns(next)) || stepIndex === STEPS.length - 1) {
      void finish(next);
      return;
    }
    setHistory((h) => [...h, stepIndex]);
    setStepIndex(stepIndex + 1);
  };

  const back = () => {
    if (!history.length) {
      setScreen("start");
      return;
    }
    setStepIndex(history[history.length - 1] ?? 0);
    setHistory((h) => h.slice(0, -1));
  };

  const reset = () => {
    setText("");
    setAnswers({});
    setHistory([]);
    setStepIndex(0);
    setResult(null);
    understanding.current = null;
    setScreen("start");
  };

  return (
    <div className="flex min-h-[70vh] flex-col">
      <div role="alert" className="bg-red-700 px-4 py-3 text-center text-base font-semibold text-white">
        {MESSAGES.emergencyBanner}
      </div>
      <section className="mx-auto w-full max-w-2xl flex-1 px-4 py-8">
        {screen === "start" && <StartScreen text={text} setText={setText} onStart={start} />}
        {screen === "questions" && (
          <QuestionScreen
            step={STEPS[stepIndex] ?? "fever"}
            index={stepIndex}
            answers={answers}
            busy={deciding}
            onAnswer={answer}
            onBack={back}
          />
        )}
        {screen === "result" && result && (
          <ResultScreen decision={result.decision} conditionId={result.conditionId} onReset={reset} />
        )}
      </section>
      <footer className="border-t border-border px-4 py-4 text-center text-sm text-muted-foreground">
        {MESSAGES.disclaimer}
      </footer>
    </div>
  );
}

function StartScreen({ text, setText, onStart }: { text: string; setText: (t: string) => void; onStart: () => void }) {
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-semibold tracking-tight">Where should I go for care?</h1>
      <div className="space-y-2">
        <label htmlFor="problem" className="block text-lg font-medium">
          Describe the problem in your own words
        </label>
        <textarea
          id="problem"
          value={text}
          maxLength={300}
          rows={5}
          onChange={(e) => setText(e.target.value.slice(0, 300))}
          className="w-full rounded-lg border border-input bg-background p-3 text-base focus-visible:outline-2 focus-visible:outline-ring"
          autoComplete="off"
        />
        <p className="text-right text-sm text-muted-foreground">{text.length}/300</p>
        <p className="text-sm font-medium">Do not enter your name or contact details.</p>
        <p className="text-sm text-muted-foreground">
          Your text is sent to an AI service to help understand it. Do not enter personal details.
        </p>
      </div>
      <BigButton onClick={onStart} disabled={!text.trim()} primary>
        Start
      </BigButton>
    </div>
  );
}

function BigButton({ children, onClick, disabled, primary, pressed }: {
  children: ReactNode; onClick: () => void; disabled?: boolean; primary?: boolean; pressed?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
      className={`min-h-14 w-full rounded-xl border-2 px-5 py-3 text-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50 ${
        primary
          ? "border-primary bg-primary text-center text-primary-foreground hover:bg-primary/90"
          : pressed
            ? "border-primary bg-secondary text-left"
            : "border-border bg-card text-left hover:bg-accent"
      }`}
    >
      {children}
    </button>
  );
}

function QuestionScreen({ step, index, answers, busy, onAnswer, onBack }: {
  step: StepId; index: number; answers: Answers; busy: boolean;
  onAnswer: (p: Answers) => void; onBack: () => void;
}) {
  const pct = Math.round(((index + 1) / STEPS.length) * 100);
  return (
    <div className="space-y-6">
      <div>
        <div className="mb-2 flex justify-between text-sm text-muted-foreground">
          <span>Question {index + 1} of {STEPS.length}</span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progress">
          <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>
      <fieldset disabled={busy} className="space-y-3">
        <Question key={step} step={step} answers={answers} onAnswer={onAnswer} />
      </fieldset>
      {busy && <p className="text-muted-foreground">Working out your result…</p>}
      <button type="button" onClick={onBack} disabled={busy} className="min-h-12 rounded-lg px-4 text-base font-medium underline-offset-4 hover:underline">
        ← Back
      </button>
    </div>
  );
}

function Heading({ children }: { children: ReactNode }) {
  return <legend className="mb-4 text-2xl font-semibold tracking-tight">{children}</legend>;
}

function Choice<T>({ title, options, onPick }: { title: string; options: [string, T][]; onPick: (v: T) => void }) {
  return (
    <>
      <Heading>{title}</Heading>
      {options.map(([label, v]) => (
        <BigButton key={label} onClick={() => onPick(v)}>{label}</BigButton>
      ))}
    </>
  );
}

function MultiChoice({ title, options, noneLabel, initial, onDone }: {
  title: string; options: [string, string][]; noneLabel: string; initial: string[] | undefined; onDone: (v: string[]) => void;
}) {
  const [picked, setPicked] = useState<string[]>(initial ?? []);
  const [none, setNone] = useState(initial !== undefined && initial.length === 0);
  const toggle = (k: string) => {
    setNone(false);
    setPicked((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]));
  };
  return (
    <>
      <Heading>{title}</Heading>
      {options.map(([key, label]) => (
        <BigButton key={key} pressed={picked.includes(key)} onClick={() => toggle(key)}>
          {picked.includes(key) ? "✓ " : ""}{label}
        </BigButton>
      ))}
      <BigButton pressed={none} onClick={() => { setPicked([]); setNone(true); }}>
        {none ? "✓ " : ""}{noneLabel}
      </BigButton>
      <BigButton primary disabled={!none && picked.length === 0} onClick={() => onDone(none ? [] : picked)}>
        Next
      </BigButton>
    </>
  );
}

function NumberQ({ title, max, initial, onDone }: { title: string; max: number; initial: number | null | undefined; onDone: (n: number) => void }) {
  const [v, setV] = useState(initial != null ? String(initial) : "");
  const n = Number(v);
  const valid = v.trim() !== "" && Number.isFinite(n) && n >= 0 && n <= max;
  return (
    <>
      <Heading>{title}</Heading>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        max={max}
        value={v}
        aria-label={title}
        onChange={(e) => setV(e.target.value)}
        className="min-h-14 w-full rounded-xl border-2 border-input bg-background px-4 text-xl focus-visible:outline-2 focus-visible:outline-ring"
      />
      <BigButton primary disabled={!valid} onClick={() => onDone(n)}>Next</BigButton>
    </>
  );
}

function Question({ step, answers, onAnswer }: { step: StepId; answers: Answers; onAnswer: (p: Answers) => void }) {
  const yesNo: [string, boolean][] = [["Yes", true], ["No", false]];
  switch (step) {
    case "fever":
      return <Choice title="Fever, hot body, chills or shivering?" options={yesNo} onPick={(v) => onAnswer({ fever: v })} />;
    case "dangerSigns":
      return (
        <MultiChoice
          title="Any danger signs?"
          options={Object.entries(CONFIG.dangerSigns)}
          noneLabel="None of these"
          initial={answers.dangerSigns}
          onDone={(v) => onAnswer({ dangerSigns: v })}
        />
      );
    case "ageYears":
      return <NumberQ title="Age in years" max={120} initial={answers.ageYears} onDone={(n) => onAnswer({ ageYears: n })} />;
    case "pregnantOrBreastfeeding":
      return (
        <Choice
          title="Pregnant or breastfeeding?"
          options={[["Yes", true], ["No", false], ["Not applicable", false]]}
          onPick={(v) => onAnswer({ pregnantOrBreastfeeding: v })}
        />
      );
    case "durationDays":
      return <NumberQ title="How many days have symptoms lasted?" max={365} initial={answers.durationDays} onDone={(n) => onAnswer({ durationDays: n })} />;
    case "worsening":
      return <Choice title="Getting worse?" options={yesNo} onPick={(v) => onAnswer({ worsening: v })} />;
    case "existingConditions":
      return (
        <MultiChoice
          title="Any of: diabetes, HIV, sickle cell disease, weakened immune system, another long-term condition?"
          options={CONFIG.existingConditions.map((k) => [k, EXISTING_LABELS[k] ?? k])}
          noneLabel="None"
          initial={answers.existingConditions}
          onDone={(v) => onAnswer({ existingConditions: v })}
        />
      );
    case "recentSurgeryOrOtherInjury":
      return <Choice title="Recent surgery or another injury?" options={yesNo} onPick={(v) => onAnswer({ recentSurgeryOrOtherInjury: v })} />;
    case "severity":
      return (
        <Choice
          title="How bad is it?"
          options={[["Mild", "mild"], ["Moderate", "moderate"], ["Severe", "severe"]] as [string, "mild" | "moderate" | "severe"][]}
          onPick={(v) => onAnswer({ severity: v })}
        />
      );
    case "pharmacistAvailable":
      return (
        <Choice
          title="Is a qualified pharmacist or health worker available near you?"
          options={[["Yes", true], ["No", false], ["Not sure", null]] as [string, boolean | null][]}
          onPick={(v) => onAnswer({ pharmacistAvailable: v })}
        />
      );
  }
}

function ResultScreen({ decision, conditionId, onReset }: { decision: DecideResult; conditionId: string | null; onReset: () => void }) {
  const style = ROUTE_STYLE[decision.route];
  return (
    <div className="space-y-6">
      <article className={`space-y-4 rounded-2xl border-4 p-6 ${style.card}`}>
        <h1 className="text-3xl font-bold tracking-tight">{style.title}</h1>
        {decision.condition && <p className="text-base font-medium">{decision.condition}</p>}
        {decision.messages.map((m) => (
          <p key={m} className="text-lg leading-relaxed">{m}</p>
        ))}
        {decision.advice && (
          <div>
            <h2 className="text-xl font-semibold">What can help</h2>
            <p className="mt-1 text-lg leading-relaxed">{decision.advice}</p>
          </div>
        )}
        <p className="font-semibold">{decision.emergencyBanner}</p>
        <p className="text-sm">{decision.disclaimer}</p>
      </article>
      {decision.route !== "self_care" && (
        <PlaceFinder route={decision.route} service={directoryService(decision.route, conditionId, decision.reasons)} />
      )}
      <BigButton primary onClick={onReset}>Start again</BigButton>
    </div>
  );
}

function PlaceFinder({ route, service }: { route: CareRoute; service: string | undefined }) {
  const [area, setArea] = useState(AREAS[0] ?? "");
  const place = findPlace(route, area, service);
  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-5">
      <label htmlFor="area" className="block text-lg font-medium">Your area</label>
      <select
        id="area"
        value={area}
        onChange={(e) => setArea(e.target.value)}
        className="min-h-12 w-full rounded-lg border border-input bg-background px-3 text-base"
      >
        {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
      </select>
      {place && (
        <div className="space-y-1">
          <div className="flex flex-wrap items-baseline gap-2">
            <p className="text-lg font-semibold">{place.name}</p>
            <span className="rounded-md bg-warning px-2 py-0.5 text-xs font-medium text-warning-foreground">{DIRECTORY_LABEL}</span>
          </div>
          <p>Area: {place.area}</p>
          <p>Hours: {place.hours}</p>
          <p>Services: {place.services.join(", ")}</p>
        </div>
      )}
    </div>
  );
}