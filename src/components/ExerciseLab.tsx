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
    <section className="border border-hairline bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-4 py-2">
        <div>
          <h2 className="section-label text-olive">Workouts · Frame-Aware Exercise Lab</h2>
          <p className="mt-0.5 text-xs text-olive">
            Lifts matched to your body type — the green note explains what each swap replaces and why it suits your frame.
          </p>
        </div>
        {isTall && <span className="stamp text-chartreuse">Tall-Safe Rated</span>}
      </div>

      <div className="flex flex-wrap gap-2 border-b border-hairline px-4 py-3">
        {AREA_FILTERS.map((o) => (
          <button
            key={o.value}
            onClick={() => setAreaFilter(o.value)}
            className={`border px-2.5 py-1.5 text-xs font-medium transition-colors ${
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
              {ex.isFrameOptimal && <span className="stamp text-chartreuse">Best for your frame</span>}
              {ex.isPriority && <span className="stamp text-vermilion">Your priority</span>}
            </div>

            <p className="mt-1 font-mono text-xs tabular-nums text-olive">
              {ex.sets} sets × {ex.reps} · rest {ex.restSeconds}s
            </p>

            {ex.isFrameOptimal && (
              <p className="copy mt-2 flex items-start gap-1.5 text-chartreuse">
                <ArrowRightLeft className="mt-1 h-3.5 w-3.5 shrink-0" />
                <span>
                  <span className="font-medium">Swaps out {ex.replacesExercise}.</span> {ex.biomechanicsNote}
                </span>
              </p>
            )}

            <p className="copy mt-1.5 flex items-start gap-1.5 text-olive">
              <Repeat className="mt-1 h-3.5 w-3.5 shrink-0" />
              <span>{ex.visualFrameImpact}</span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
