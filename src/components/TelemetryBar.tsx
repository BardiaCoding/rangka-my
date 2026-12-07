import { Clock, Droplets, Flame, Gauge, Beef } from 'lucide-react';
import type { HydrationPlan, MacroTargets } from '@/lib/engine';

/** Segmented bar — filled segments use `color`, remainder stays hairline-dark. */
export function SegmentedBar({ pct, color, segments = 20 }: { pct: number; color: string; segments?: number }) {
  const filled = Math.round(Math.min(100, Math.max(0, pct)) / 100 * segments);
  return (
    <div className="segmented-bar" style={{ color }}>
      {Array.from({ length: segments }, (_, i) => (
        <span key={i} className={i < filled ? 'filled' : ''} />
      ))}
    </div>
  );
}

interface Props {
  macros: MacroTargets;
  consumedKcal: number;
  consumedProtein: number;
  hydration: HydrationPlan;
  waterConsumedMl: number;
  satietyScore: number;
}

export default function TelemetryBar({
  macros,
  consumedKcal,
  consumedProtein,
  hydration,
  waterConsumedMl,
  satietyScore,
}: Props) {
  const kcalRemaining = Math.max(0, macros.targetKcal - consumedKcal);
  const proteinRemaining = Math.max(0, macros.proteinG - consumedProtein);
  const waterRemaining = Math.max(0, hydration.totalWaterTargetMl - waterConsumedMl);
  const kcalPct = (consumedKcal / macros.targetKcal) * 100;
  const proteinPct = (consumedProtein / macros.proteinG) * 100;
  const waterPct = (waterConsumedMl / hydration.totalWaterTargetMl) * 100;
  const deficit = consumedKcal < macros.targetKcal * 0.7;

  const satietyColor = satietyScore >= 70 ? '#E84A27' : satietyScore >= 40 ? '#B8E62E' : '#8C8E84';

  return (
    <section className="border border-hairline bg-surface">
      <div className="flex items-center justify-between border-b border-hairline px-4 py-2">
        <h2 className="section-label text-olive">Today’s Numbers</h2>
        {deficit && <span className="stamp text-vermilion">Deficit Alert</span>}
        {!deficit && kcalPct >= 100 && <span className="stamp text-chartreuse">Surplus</span>}
      </div>

      <div className="grid gap-px bg-hairline sm:grid-cols-3">
        {/* Kcal */}
        <div className="bg-surface p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-sm font-medium text-bone">
              <Flame className="h-4 w-4 text-vermilion" /> Calories eaten
            </span>
            <span className="font-mono text-xs tabular-nums text-bone">
              {consumedKcal.toLocaleString()} <span className="text-olive">/ {macros.targetKcal.toLocaleString()}</span>
            </span>
          </div>
          <SegmentedBar pct={kcalPct} color={deficit ? '#E84A27' : '#B8E62E'} />
          <p className="mt-2 text-xs text-olive">
            <span className="font-mono tabular-nums">{kcalRemaining.toLocaleString()}</span> kcal still to eat today
          </p>
        </div>

        {/* Protein */}
        <div className="bg-surface p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-sm font-medium text-bone">
              <Beef className="h-4 w-4 text-chartreuse" /> Protein
            </span>
            <span className="font-mono text-xs tabular-nums text-bone">
              {consumedProtein} <span className="text-olive">/ {macros.proteinG}g</span>
            </span>
          </div>
          <SegmentedBar pct={proteinPct} color="#B8E62E" />
          <p className="mt-2 text-xs text-olive">
            <span className="font-mono tabular-nums">{proteinRemaining}</span>g still to eat
          </p>
        </div>

        {/* Water */}
        <div className="bg-surface p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-sm font-medium text-bone">
              <Droplets className="h-4 w-4 text-blueprint" /> Water
            </span>
            <span className="font-mono text-xs tabular-nums text-bone">
              {waterConsumedMl.toLocaleString()} <span className="text-olive">/ {hydration.totalWaterTargetMl.toLocaleString()}ml</span>
            </span>
          </div>
          <SegmentedBar pct={waterPct} color="#3B82F6" />
          <p className="mt-2 text-xs text-olive">
            {hydration.climateBonusMl > 0 && (
              <>
                Includes a climate bonus of <span className="font-mono tabular-nums">{hydration.climateBonusMl}</span> ml
                {' · '}
              </>
            )}
            <span className="font-mono tabular-nums">{waterRemaining.toLocaleString()}</span> ml left
          </p>
        </div>
      </div>

      <div className="grid gap-px border-t border-hairline bg-hairline sm:grid-cols-2">
        {/* Fullness meter */}
        <div className="flex items-center gap-4 bg-surface px-4 py-3">
          <Gauge className={`h-5 w-5 shrink-0 ${satietyScore >= 70 ? 'text-vermilion' : 'text-olive'}`} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-bone">Fullness Meter</span>
              <span className="font-mono text-xs tabular-nums text-bone">{satietyScore}/100</span>
            </div>
            <p className="text-xs text-olive">How full your stomach feels</p>
            <div className="mt-1.5">
              <SegmentedBar pct={satietyScore} color={satietyColor} segments={16} />
            </div>
          </div>
          {satietyScore >= 70 && <span className="stamp shrink-0 text-vermilion">Rescue Mode</span>}
        </div>

        {/* Before-meal water rule */}
        <div className="flex items-center gap-4 bg-surface px-4 py-3">
          <Clock
            className={`h-5 w-5 shrink-0 ${hydration.status === 'PRE_MEAL_BUFFER' ? 'text-vermilion' : 'text-blueprint'}`}
          />
          <div className="min-w-0 flex-1">
            <span className="text-sm font-medium text-bone">Before-Meal Water Rule</span>
            <p className="text-xs leading-relaxed text-olive">
              {hydration.status === 'PRE_MEAL_BUFFER'
                ? "Don't fill up on water right before eating — sip at most 150 ml until your meal."
                : 'No meal coming up soon — drink freely.'}
            </p>
          </div>
          {hydration.status === 'PRE_MEAL_BUFFER' && (
            <span className="stamp shrink-0 text-vermilion">150ml Cap</span>
          )}
        </div>
      </div>
    </section>
  );
}
