import { useState } from 'react';
import { MapPin, MessageCircle, ShieldCheck, TriangleAlert } from 'lucide-react';
import type { UserProfile } from '@/types';
import { GYM_DISCLAIMER, GYM_VIBE_LABELS, scoreGyms } from '@/lib/engine';
import { MALAYSIAN_GYMS } from '@/data/malaysiaDatabase';

const VIBE_PLAIN: Record<string, string> = {
  NO_EGO_IRON: 'Serious, beginner-friendly',
  CAMPUS_PRACTICAL: 'Cheap & convenient',
  SHOW_OFF_CROWDED: 'Crowded & pricey',
};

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
    <section className="border border-hairline bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-4 py-2">
        <div>
          <h2 className="section-label text-olive">Gyms Near You</h2>
          <p className="mt-0.5 text-xs text-olive">
            Honest local picks around your campus — vibe, waiting times, and real student prices.
          </p>
        </div>
        <button
          onClick={() => setSeriousOnly(!seriousOnly)}
          className={`flex items-center gap-1.5 border px-2.5 py-1.5 text-xs font-medium transition-colors ${
            seriousOnly
              ? 'border-chartreuse bg-chartreuse text-charcoal'
              : 'border-hairline text-olive hover:border-chartreuse hover:text-chartreuse'
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          {seriousOnly ? 'Showing serious gyms only' : 'Hide show-off / crowded gyms'}
        </button>
      </div>

      <ul className="divide-y divide-hairline">
        {gyms.length === 0 && (
          <li className="px-4 py-6 text-center text-sm text-olive">
            No serious-lifting gyms curated for this area yet — switch the filter off to see all spots.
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

            <p className="mt-1 text-xs text-olive">
              {gym.neighborhood} · {VIBE_PLAIN[gym.vibeType]}
            </p>

            <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { term: 'Equipment crowdedness', helper: 'higher = easier to get a rack', val: gym.rackToCrowdRatio.toFixed(2) },
                { term: 'Peak wait', helper: 'busiest hour queue', val: `${gym.peakWaitMins}m` },
                { term: 'Walk-in price', helper: 'per visit', val: `RM${gym.walkInRM}` },
                { term: 'Student price', helper: 'per month', val: `RM${gym.monthlyStudentRM}` },
              ].map((m) => (
                <div key={m.term} className="border border-hairline bg-charcoal px-2 py-1.5">
                  <dt className="text-[11px] font-medium leading-tight text-bone">{m.term}</dt>
                  <dd className="text-[10px] leading-tight text-olive">{m.helper}</dd>
                  <dd className="mt-0.5 font-mono text-sm tabular-nums text-chartreuse">{m.val}</dd>
                </div>
              ))}
            </dl>

            <p className="copy mt-2 flex items-start gap-1.5 text-olive">
              {gym.vibeType === 'SHOW_OFF_CROWDED' ? (
                <TriangleAlert className="mt-1 h-3.5 w-3.5 shrink-0 text-vermilion" />
              ) : (
                <ShieldCheck className="mt-1 h-3.5 w-3.5 shrink-0 text-chartreuse" />
              )}
              <span>{gym.beginnerSafetyNote}</span>
            </p>
            <p className="copy mt-1 text-bone">{gym.verdict}</p>

            <button
              onClick={() => whatsappCheckIn(gym.name, gym.neighborhood)}
              className="no-print mt-2.5 flex items-center gap-1.5 border border-chartreuse px-3 py-2 text-xs font-medium text-chartreuse hover:bg-chartreuse hover:text-charcoal"
            >
              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp Check-In
            </button>
          </li>
        ))}
      </ul>

      <p className="border-t border-hairline px-4 py-2 text-[11px] leading-relaxed text-olive">{GYM_DISCLAIMER}</p>
    </section>
  );
}
