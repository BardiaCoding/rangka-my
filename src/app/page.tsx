import { useMemo, useState } from 'react';
import ProfileHeader from '@/components/ProfileHeader';
import TelemetryBar from '@/components/TelemetryBar';
import MealEngine from '@/components/MealEngine';
import ExerciseLab from '@/components/ExerciseLab';
import GymRadar from '@/components/GymRadar';
import { ALEX_PRESET } from '@/data/presets';
import type { UserProfile } from '@/types';
import { ACTIVITY_MULTIPLIERS, calcHydrationPlan, calcMacroTargetsFor } from '@/lib/engine';

const JUMP_PILLS = [
  { href: '#fuel', label: '1. Fuel & Rescue' },
  { href: '#workouts', label: '2. Workouts' },
  { href: '#gyms', label: '3. Gyms' },
];

export default function Page() {
  const [profile, setProfile] = useState<UserProfile>(ALEX_PRESET);
  const [consumedKcal, setConsumedKcal] = useState(0);
  const [consumedProtein, setConsumedProtein] = useState(0);
  const [waterConsumedMl, setWaterConsumedMl] = useState(0);
  const [spentRM, setSpentRM] = useState(0);
  const [satietyScore, setSatietyScore] = useState(35);
  const [isTrainingDay, setIsTrainingDay] = useState(true);

  const macros = useMemo(() => calcMacroTargetsFor(profile, ACTIVITY_MULTIPLIERS.CAMPUS_LIFTING), [profile]);
  const hydration = useMemo(() => calcHydrationPlan(profile, isTrainingDay), [profile, isTrainingDay]);

  // Log a recommended item: kcal + protein in, RM spent, and satiety rises with
  // the item's volume score (a liquid rescue barely moves the gauge; a full tray does).
  const handleLogFood = (food: { kcal: number; proteinG: number; priceRM: number; volumeScore: number }) => {
    setConsumedKcal((k) => k + food.kcal);
    setConsumedProtein((p) => p + food.proteinG);
    setSpentRM((rm) => rm + food.priceRM);
    setSatietyScore((s) => Math.min(100, Math.round(s + food.volumeScore * 7)));
  };

  const resetDay = () => {
    setConsumedKcal(0);
    setConsumedProtein(0);
    setWaterConsumedMl(0);
    setSpentRM(0);
    setSatietyScore(35);
  };

  return (
    <main className="mx-auto min-h-screen max-w-3xl space-y-4 p-3 md:space-y-5 md:p-6">
      <ProfileHeader profile={profile} onChange={(p) => { setProfile(p); resetDay(); }} />

      {/* 3-step how-to + section jump pills */}
      <nav aria-label="How to use" className="no-print space-y-2">
        <p className="copy text-olive">
          <span className="font-medium text-bone">How it works, in 3 steps:</span>{' '}
          <span className="tabular-nums">1</span> Set your stats &amp; goals in the profile above →{' '}
          <span className="tabular-nums">2</span> Tap “+ Log” on food or water, or use Rescue Mode when you’ve skipped a
          meal → <span className="tabular-nums">3</span> Pick tall-safe lifts and check local gyms below.
        </p>
        <div className="flex flex-wrap gap-2">
          {JUMP_PILLS.map((p) => (
            <a
              key={p.href}
              href={p.href}
              className="border border-hairline bg-surface px-3 py-1.5 text-sm font-medium text-bone hover:border-chartreuse hover:text-chartreuse"
            >
              {p.label}
            </a>
          ))}
        </div>
      </nav>

      <TelemetryBar
        macros={macros}
        consumedKcal={consumedKcal}
        consumedProtein={consumedProtein}
        hydration={hydration}
        waterConsumedMl={waterConsumedMl}
        satietyScore={satietyScore}
      />

      {/* Manual telemetry overrides — the demo levers behind the segmented bars */}
      <section className="no-print border border-hairline bg-surface px-4 py-3">
        <p className="section-label text-olive">Manual Log Adjustments</p>
        <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <label className="block">
            <span className="mb-1 block text-xs text-olive">Eaten (kcal)</span>
            <input
              type="number"
              min={0}
              value={consumedKcal}
              onChange={(e) => setConsumedKcal(Math.max(0, Number(e.target.value)))}
              className="w-full border border-hairline bg-charcoal px-2 py-1.5 font-mono text-xs tabular-nums text-bone focus:outline-none focus:border-chartreuse"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-olive">Protein (g)</span>
            <input
              type="number"
              min={0}
              value={consumedProtein}
              onChange={(e) => setConsumedProtein(Math.max(0, Number(e.target.value)))}
              className="w-full border border-hairline bg-charcoal px-2 py-1.5 font-mono text-xs tabular-nums text-bone focus:outline-none focus:border-chartreuse"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-olive">Water (ml)</span>
            <input
              type="number"
              min={0}
              value={waterConsumedMl}
              onChange={(e) => setWaterConsumedMl(Math.max(0, Number(e.target.value)))}
              className="w-full border border-hairline bg-charcoal px-2 py-1.5 font-mono text-xs tabular-nums text-bone focus:outline-none focus:border-chartreuse"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-olive">Fullness (0–100)</span>
            <input
              type="number"
              min={0}
              max={100}
              value={satietyScore}
              onChange={(e) => setSatietyScore(Math.min(100, Math.max(0, Number(e.target.value))))}
              className="w-full border border-hairline bg-charcoal px-2 py-1.5 font-mono text-xs tabular-nums text-bone focus:outline-none focus:border-chartreuse"
            />
          </label>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            onClick={() => setIsTrainingDay(!isTrainingDay)}
            className={`stamp ${isTrainingDay ? 'bg-chartreuse text-charcoal' : 'text-olive'}`}
          >
            {isTrainingDay ? 'Training Day +650ml' : 'Rest Day'}
          </button>
          <button onClick={resetDay} className="stamp text-olive">
            Reset Day
          </button>
        </div>
      </section>

      <div id="fuel" className="scroll-mt-4">
        <MealEngine
          profile={profile}
          remainingKcal={Math.max(0, macros.targetKcal - consumedKcal)}
          remainingProtein={Math.max(0, macros.proteinG - consumedProtein)}
          remainingBudgetRM={Math.max(0, profile.dailyBudgetRM - spentRM)}
          satietyScore={satietyScore}
          onLogFood={handleLogFood}
        />
      </div>

      <div id="workouts" className="scroll-mt-4">
        <ExerciseLab profile={profile} />
      </div>

      <div id="gyms" className="scroll-mt-4">
        <GymRadar profile={profile} />
      </div>

      <footer className="pb-6 pt-2 text-center text-xs text-olive">
        RANGKA // MY · Physique, Fuel &amp; Gym Telemetry · Curated local benchmarks, not medical advice
      </footer>
    </main>
  );
}
