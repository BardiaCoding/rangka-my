import { useState } from 'react';
import { ArrowRightLeft, Dumbbell, Repeat } from 'lucide-react';
import type { PhysiqueArea, UserProfile } from '@/types';
import { scoreExercises } from '@/lib/engine';
import { FRAME_EXERCISES } from '@/data/malaysiaDatabase';

const AREA_FILTERS: { value: PhysiqueArea | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'V_TAPER_SHOULDERS', label: 'V-Taper' },
  { value: 'UPPER_CHEST', label: 'Upper Chest' },
  { value: 'BACK_POSTURE', label: 'Back & Posture' },
  { value: 'ARMS', label: 'Arms' },
  { value: 'LEGS', label: 'Legs' },
];

interface Props {
  profile: UserProfile;
}

export default function ExerciseLab({ profile }: Props) {
  const [areaFilter, setAreaFilter] = useState<PhysiqueArea | 'ALL'>('ALL');

  const scored = scoreExercises(FRAME_EXERCISES, profile.bodyFrame, profile.heightCm, profile.physiquePriorities, profile.equipment);
  const visible = areaFilter === 'ALL' ? scored : scored.filter((ex) => ex.targetArea === areaFilter);
  const isTall = profile.bodyFrame === 'TALL_LONG_LIMB' || profile.heightCm >= 180;

  return (
    <section className="border border-hairline bg-stone">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-4 py-2">
        <h2 className="font-mono text-[10px] uppercase tracking-widest text-olive">FRAME-AWARE EXERCISE LAB</h2>
        {isTall && <span className="stamp text-chartreuse">Tall-Safe Rated</span>}
      </div>

      <div className="flex flex-wrap gap-2 border-b border-hairline px-4 py-3">
        {AREA_FILTERS.map((o) => (
          <button
            key={o.value}
            onClick={() => setAreaFilter(o.value)}
            className={`border px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-widest transition-colors ${
              areaFilter === o.value
                ? 'border-chartreuse bg-chartreuse text-charcoal'
                : 'border-hairline text-olive hover:border-olive hover:text-bone'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>

      <ul className="divide-y divide-hairline">
        {visible.map((ex) => (
          <li key={ex.id} className="px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <Dumbbell className="h-4 w-4 shrink-0 text-olive" />
              <span className="font-display text-sm font-bold text-bone">{ex.name}</span>
              {ex.isFrameOptimal && <span className="stamp text-chartreuse">Frame-Optimal</span>}
              {ex.isPriority && <span className="stamp text-vermilion">Priority</span>}
            </div>

            <p className="mt-1 font-mono text-[10px] tabular-nums text-olive">
              {ex.sets} SETS × {ex.reps} · REST {ex.restSeconds}S
            </p>

            {ex.isFrameOptimal && (
              <p className="mt-2 flex items-start gap-1.5 font-mono text-[11px] leading-relaxed text-chartreuse">
                <ArrowRightLeft className="mt-0.5 h-3 w-3 shrink-0" />
                <span>
                  Replaces <span className="text-olive">{ex.replacesExercise}</span> — {ex.biomechanicsNote}
                </span>
              </p>
            )}

            <p className="mt-1.5 flex items-start gap-1.5 text-xs text-olive">
              <Repeat className="mt-0.5 h-3 w-3 shrink-0" />
              <span>{ex.visualFrameImpact}</span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
