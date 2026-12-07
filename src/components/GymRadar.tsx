import { useState } from 'react';
import { MapPin, MessageCircle, ShieldCheck, TriangleAlert } from 'lucide-react';
import type { UserProfile } from '@/types';
import { GYM_DISCLAIMER, GYM_VIBE_LABELS, scoreGyms } from '@/lib/engine';
import { MALAYSIAN_GYMS } from '@/data/malaysiaDatabase';

interface Props {
  profile: UserProfile;
}

export default function GymRadar({ profile }: Props) {
  const [seriousOnly, setSeriousOnly] = useState(false);

  const gyms = scoreGyms(MALAYSIAN_GYMS, profile.campusArea, seriousOnly ? 'SERIOUS_LIFTING_ONLY' : 'ALL_GYMS');

  const whatsappCheckIn = (gymName: string, neighborhood: string) => {
    const msg = `Hi! I'd like to check in at ${gymName} (${neighborhood}) today. Do you have walk-in slots available, and what's the current student rate? Sent via RANGKA // MY.`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  };

  return (
    <section className="border border-hairline bg-stone">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-4 py-2">
        <h2 className="font-mono text-[10px] uppercase tracking-widest text-olive">LOCATION GYM RADAR</h2>
        <button
          onClick={() => setSeriousOnly(!seriousOnly)}
          className={`flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest transition-colors ${
            seriousOnly
              ? 'border-chartreuse bg-chartreuse text-charcoal'
              : 'border-hairline text-olive hover:border-chartreuse hover:text-chartreuse'
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          {seriousOnly ? 'Showing Serious Iron Only' : 'Hide Show-Off / Crowded Gyms'}
        </button>
      </div>

      <ul className="divide-y divide-hairline">
        {gyms.length === 0 && (
          <li className="px-4 py-6 text-center font-mono text-xs text-olive">
            No serious-lifting gyms curated for this area yet — switch the toggle off to see all spots.
          </li>
        )}
        {gyms.map((gym) => (
          <li key={gym.id} className="px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-olive" />
              <span className="font-display text-sm font-bold text-bone">{gym.name}</span>
              <span
                className={`stamp shrink-0 ${
                  gym.vibeType === 'NO_EGO_IRON'
                    ? 'text-chartreuse'
                    : gym.vibeType === 'CAMPUS_PRACTICAL'
                      ? 'text-bone'
                      : 'text-vermilion'
                }`}
              >
                {GYM_VIBE_LABELS[gym.vibeType]}
              </span>
            </div>

            <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-olive">
              {gym.neighborhood} · {gym.vibeLabel}
            </p>

            <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { term: 'Rack/Crowd', val: gym.rackToCrowdRatio.toFixed(2) },
                { term: 'Peak Wait', val: `${gym.peakWaitMins}m` },
                { term: 'Walk-In', val: `RM${gym.walkInRM}` },
                { term: 'Student/Mo', val: `RM${gym.monthlyStudentRM}` },
              ].map((m) => (
                <div key={m.term} className="border border-hairline bg-charcoal px-2 py-1.5">
                  <dt className="font-mono text-[9px] uppercase tracking-widest text-olive">{m.term}</dt>
                  <dd className="font-mono text-xs tabular-nums text-bone">{m.val}</dd>
                </div>
              ))}
            </dl>

            <p className="mt-2 flex items-start gap-1.5 text-xs text-olive">
              {gym.vibeType === 'SHOW_OFF_CROWDED' ? (
                <TriangleAlert className="mt-0.5 h-3 w-3 shrink-0 text-vermilion" />
              ) : (
                <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0 text-chartreuse" />
              )}
              <span>{gym.beginnerSafetyNote}</span>
            </p>
            <p className="mt-1 text-xs font-medium text-bone">{gym.verdict}</p>

            <button
              onClick={() => whatsappCheckIn(gym.name, gym.neighborhood)}
              className="no-print mt-2.5 flex items-center gap-1.5 border border-chartreuse px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-chartreuse hover:bg-chartreuse hover:text-charcoal"
            >
              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp Check-In
            </button>
          </li>
        ))}
      </ul>

      <p className="border-t border-hairline px-4 py-2 font-mono text-[9px] uppercase leading-relaxed tracking-widest text-olive">
        {GYM_DISCLAIMER}
      </p>
    </section>
  );
}
