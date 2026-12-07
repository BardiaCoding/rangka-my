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
    <section className="border border-hairline bg-stone">
      <div className="flex items-center justify-between border-b border-hairline px-4 py-2">
        <h2 className="font-mono text-[10px] uppercase tracking-widest text-olive">DAILY TELEMETRY COMMAND BAR</h2>
        {deficit && <span className="stamp text-vermilion">DEFICIT ALERT</span>}
        {!deficit && kcalPct >= 100 && <span className="stamp text-chartreuse">SURPLUS</span>}
      </div>

      <div className="grid gap-px bg-hairline sm:grid-cols-3">
        {/* Kcal */}
        <div className="bg-stone p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-olive">
              <Flame className="h-3.5 w-3.5 text-vermilion" /> Kcal
            </span>
            <span className="font-mono text-xs tabular-nums text-bone">
              {consumedKcal.toLocaleString()} <span className="text-olive">/ {macros.targetKcal.toLocaleString()}</span>
            </span>
          </div>
          <SegmentedBar pct={kcalPct} color={deficit ? '#E84A27' : '#B8E62E'} />
          <p className="mt-2 font-mono text-[10px] tabular-nums text-olive">
            {kcalRemaining > 0 ? `${kcalRemaining.toLocaleString()} KCAL REMAINING` : 'TARGET HIT'}
          </p>
        </div>

        {/* Protein */}
        <div className="bg-stone p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-olive">
              <Beef className="h-3.5 w-3.5 text-chartreuse" /> Protein
            </span>
            <span className="font-mono text-xs tabular-nums text-bone">
              {consumedProtein} <span className="text-olive">/ {macros.proteinG}g</span>
            </span>
          </div>
          <SegmentedBar pct={proteinPct} color="#B8E62E" />
          <p className="mt-2 font-mono text-[10px] tabular-nums text-olive">
            {proteinRemaining > 0 ? `${proteinRemaining}G REMAINING` : 'TARGET HIT'}
          </p>
        </div>

        {/* Water */}
        <div className="bg-stone p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-olive">
              <Droplets className="h-3.5 w-3.5 text-blueprint" /> Water
            </span>
            <span className="font-mono text-xs tabular-nums text-bone">
              {waterConsumedMl.toLocaleString()} <span className="text-olive">/ {hydration.totalWaterTargetMl.toLocaleString()}ml</span>
            </span>
          </div>
          <SegmentedBar pct={waterPct} color="#3B82F6" />
          <p className="mt-2 font-mono text-[10px] tabular-nums text-olive">
            {hydration.climateBonusMl > 0
              ? `BASE ${hydration.baseWaterMl}ML + CLIMATE BONUS ${hydration.climateBonusMl}ML`
              : 'BASE TARGET'}
            {waterRemaining > 0 ? ` · ${waterRemaining.toLocaleString()}ML LEFT` : ' · TARGET HIT'}
          </p>
        </div>
      </div>

      <div className="grid gap-px border-t border-hairline bg-hairline sm:grid-cols-2">
        {/* Satiety gauge */}
        <div className="flex items-center gap-4 bg-stone px-4 py-3">
          <Gauge className={`h-5 w-5 shrink-0 ${satietyScore >= 70 ? 'text-vermilion' : 'text-olive'}`} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-widest text-olive">Stomach Satiety Load</span>
              <span className="font-mono text-xs tabular-nums text-bone">{satietyScore}/100</span>
            </div>
            <div className="mt-1.5">
              <SegmentedBar pct={satietyScore} color={satietyColor} segments={16} />
            </div>
          </div>
          {satietyScore >= 70 && <span className="stamp shrink-0 text-vermilion">RESCUE MODE</span>}
        </div>

        {/* Pre-meal buffer */}
        <div className="flex items-center gap-4 bg-stone px-4 py-3">
          <Clock
            className={`h-5 w-5 shrink-0 ${hydration.status === 'PRE_MEAL_BUFFER' ? 'text-vermilion' : 'text-blueprint'}`}
          />
          <div className="min-w-0 flex-1">
            <span className="font-mono text-[10px] uppercase tracking-widest text-olive">
              {hydration.status === 'PRE_MEAL_BUFFER' ? 'PRE-MEAL SIP BUFFER' : 'OPEN HYDRATION WINDOW'}
            </span>
            <p className="mt-0.5 truncate font-mono text-xs text-bone">{hydration.message}</p>
          </div>
          {hydration.status === 'PRE_MEAL_BUFFER' && (
            <span className="stamp shrink-0 text-vermilion">150ML CAP</span>
          )}
        </div>
      </div>
    </section>
  );
}
