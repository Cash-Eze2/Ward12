import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Check, ChevronRight, Home, Lock, MapPin, Pill, RotateCcw, Siren, Sparkles, Stethoscope } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";

import { understandCareText } from "@/lib/care-ai.functions";
import { directoryService, stopsAfterDangerSigns, understandText, type Understanding } from "@/lib/care-flow";
import { CONFIG, MESSAGES, decide, type CareRoute, type DecideInput, type DecideResult } from "@/lib/routingEngine.js";
import { NearbyFinder } from "@/components/NearbyFinder";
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

const ROUTE_STYLE: Record<CareRoute, { title: string; blurb: string; icon: typeof Home; text: string; bg: string; border: string }> = {
  emergency: { title: "Emergency care", blurb: "Go now", icon: Siren, text: "text-route-emergency", bg: "bg-route-emergency/10", border: "border-route-emergency" },
  clinic: { title: "Clinic", blurb: "See a health worker", icon: Stethoscope, text: "text-route-clinic", bg: "bg-route-clinic/10", border: "border-route-clinic" },
  pharmacy: { title: "Pharmacy", blurb: "Ask a pharmacist", icon: Pill, text: "text-route-pharmacy", bg: "bg-route-pharmacy/10", border: "border-route-pharmacy" },
  self_care: { title: "Self-care", blurb: "Look after yourself at home", icon: Home, text: "text-route-self-care", bg: "bg-route-self-care/10", border: "border-route-self-care" },
};
const ROUTE_ORDER: CareRoute[] = ["self_care", "pharmacy", "clinic", "emergency"];

type Answers = Omit<DecideInput, "conditionId" | "freeText" | "aiSuggestedRoute">;

function FindCare() {
  const callAi = useServerFn(understandCareText);
  const [screen, setScreen] = useState<"start" | "questions" | "result">("start");
  const [text, setText] = useState("");
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [history, setHistory] = useState<number[]>([]);
  const [result, setResult] = useState<{ decision: DecideResult; conditionId: string | null; area: string | null } | null>(null);
  const [deciding, setDeciding] = useState(false);
  const understanding = useRef<Promise<Understanding> | null>(null);

  const start = () => {
    const t = text.trim();
    understanding.current = understandText(t, (data) => callAi({ data: { text: data } }));
    setScreen("questions");
  };

  const finish = async (final: Answers) => {
    setDeciding(true);
    const u = (await understanding.current) ?? { conditionId: null, aiSuggestedRoute: null, area: null };
    const decision = decide({ ...final, conditionId: u.conditionId, aiSuggestedRoute: u.aiSuggestedRoute, freeText: text.trim() });
    setResult({ decision, conditionId: u.conditionId, area: u.area });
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
      <div role="alert" className="flex items-center justify-center gap-2 bg-destructive px-4 py-3 text-center text-base font-semibold text-destructive-foreground">
        <Siren className="h-5 w-5 shrink-0" aria-hidden="true" />
        {MESSAGES.emergencyBanner}
      </div>
      <section className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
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
          <ResultScreen decision={result.decision} conditionId={result.conditionId} area={result.area} onReset={reset} />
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
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Prototype care signposting
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Where should I go for care?</h1>
        <p className="max-w-2xl text-base text-muted-foreground">
          Tell us what is wrong, answer up to ten quick questions, and get pointed to the right place: self-care, a pharmacy, a clinic or emergency care.
        </p>
      </header>

      <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <label htmlFor="problem" className="block text-lg font-semibold">
          Describe the problem in your own words
        </label>
        <p className="mt-1 text-sm text-muted-foreground">For example: "sore throat and runny nose since yesterday".</p>
        <textarea
          id="problem"
          value={text}
          maxLength={300}
          rows={5}
          onChange={(e) => setText(e.target.value.slice(0, 300))}
          className="mt-3 w-full resize-none rounded-lg border border-input bg-background p-4 text-base focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-ring"
          autoComplete="off"
        />
        <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <p className="flex min-w-0 gap-2 text-sm text-muted-foreground">
            <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              <span className="font-medium text-foreground">Do not enter your name or contact details.</span>{" "}
              Your text is sent to an AI service to help understand it. Do not enter personal details.
            </span>
          </p>
          <p className="text-sm tabular-nums text-muted-foreground">{text.length}/300</p>
        </div>
        <div className="mt-5">
          <BigButton onClick={onStart} disabled={!text.trim()} primary>
            Start
          </BigButton>
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Where you might be pointed</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {ROUTE_ORDER.map((r) => {
            const st = ROUTE_STYLE[r];
            const Icon = st.icon;
            return (
              <li key={r} className={`rounded-xl border border-border border-t-4 bg-card p-4 ${st.border}`}>
                <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${st.bg} ${st.text}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-3 font-semibold">{st.title}</p>
                <p className="text-sm text-muted-foreground">{st.blurb}</p>
              </li>
            );
          })}
        </ul>
      </div>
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
      className={`group flex min-h-14 w-full items-center gap-3 rounded-xl border-2 px-5 py-3 text-lg font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 ${
        primary
          ? "justify-center border-primary bg-primary text-primary-foreground shadow-sm hover:bg-primary/90"
          : pressed
            ? "border-primary bg-primary/5 text-left"
            : "border-border bg-card text-left hover:border-primary/40 hover:bg-accent"
      }`}
    >
      <span className="min-w-0 flex-1">{children}</span>
      {!primary && pressed === undefined && (
        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      )}
      {!primary && pressed !== undefined && (
        <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 ${pressed ? "border-primary bg-primary text-primary-foreground" : "border-input"}`}>
          {pressed && <Check className="h-4 w-4" aria-hidden="true" />}
        </span>
      )}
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
        <div className="mb-2 flex justify-between text-sm">
          <span className="font-medium">Question {index + 1} of {STEPS.length}</span>
          <span className="tabular-nums text-muted-foreground">{pct}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progress">
          <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>
      <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <fieldset disabled={busy} className="space-y-3">
          <Question key={step} step={step} answers={answers} onAnswer={onAnswer} />
        </fieldset>
      </div>
      {busy && <p role="status" className="animate-pulse text-muted-foreground">Working out your result…</p>}
      <button type="button" onClick={onBack} disabled={busy} className="inline-flex min-h-12 items-center gap-2 rounded-lg px-4 text-base font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
      </button>
    </div>
  );
}

function Heading({ children }: { children: ReactNode }) {
  return <legend className="mb-5 text-2xl font-semibold tracking-tight">{children}</legend>;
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
          {label}
        </BigButton>
      ))}
      <BigButton pressed={none} onClick={() => { setPicked([]); setNone(true); }}>
        {noneLabel}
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

function ResultScreen({ decision, conditionId, area, onReset }: { decision: DecideResult; conditionId: string | null; area: string | null; onReset: () => void }) {
  const style = ROUTE_STYLE[decision.route];
  return (
    <div className="space-y-6">
      <article className={`overflow-hidden rounded-xl border border-border border-t-8 bg-card shadow-sm ${style.border}`}>
        <div className={`flex items-center gap-4 p-6 ${style.bg}`}>
          <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-card ${style.text}`}>
            <style.icon className="h-7 w-7" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-medium text-muted-foreground">Our suggestion</p>
            <h1 className="text-3xl font-bold tracking-tight">{style.title}</h1>
            {decision.condition && <p className="text-base font-medium">{decision.condition}</p>}
          </div>
        </div>
        <div className="space-y-4 p-6">
        {decision.messages.map((m) => (
          <p key={m} className="text-lg leading-relaxed">{m}</p>
        ))}
        {decision.advice && (
          <div>
            <h2 className="text-xl font-semibold">What can help</h2>
            <p className="mt-1 rounded-lg border border-border/60 bg-muted/30 p-4 text-lg leading-relaxed">{decision.advice}</p>
          </div>
        )}
        <p className="flex gap-2 rounded-lg bg-destructive/10 p-3 font-semibold text-destructive">
          <Siren className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          {decision.emergencyBanner}
        </p>
        <p className="text-sm text-muted-foreground">{decision.disclaimer}</p>
        </div>
      </article>
      {decision.route !== "self_care" && <NearbyFinder kind={decision.route} />}
      {decision.route !== "self_care" && (
        <PlaceFinder route={decision.route} detectedArea={area} service={directoryService(decision.route, conditionId, decision.reasons)} />
      )}
      <BigButton primary onClick={onReset}><span className="inline-flex items-center gap-2"><RotateCcw className="h-5 w-5" aria-hidden="true" />Start again</span></BigButton>
    </div>
  );
}

function PlaceFinder({ route, service, detectedArea }: { route: CareRoute; service: string | undefined; detectedArea: string | null }) {
  const [area, setArea] = useState(detectedArea ?? AREAS[0] ?? "");
  const place = findPlace(route, area, service);
  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-6 shadow-sm">
      <label htmlFor="area" className="flex items-center gap-2 text-lg font-semibold"><MapPin className="h-5 w-5 text-primary" aria-hidden="true" />Your area</label>
      <select
        id="area"
        value={area}
        onChange={(e) => setArea(e.target.value)}
        className="min-h-12 w-full rounded-lg border border-input bg-background px-3 text-base"
      >
        {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
      </select>
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Sparkles className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        {detectedArea && area === detectedArea
          ? `Area picked from your description: ${detectedArea}. Change it above if that is wrong.`
          : `Tip: mention your area (${AREAS.join(", ")}) in your description and we'll pick it for you.`}
      </p>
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