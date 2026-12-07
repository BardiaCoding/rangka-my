import { useState } from 'react';
import {
  ChevronDown,
  RotateCcw,
  Wallet,
  MapPin,
  Dumbbell,
  Utensils,
  Target,
} from 'lucide-react';
import type {
  BodyFrame,
  BulkGoal,
  CampusArea,
  DietaryPref,
  EquipmentAccess,
  PhysiqueArea,
  Sex,
  UserProfile,
} from '@/types';
import { ALEX_PRESET } from '@/data/presets';

const FRAME_OPTIONS: { value: BodyFrame; label: string }[] = [
  { value: 'TALL_LONG_LIMB', label: 'Tall & Long-Limbed' },
  { value: 'NARROW_FRAME', label: 'Narrow Clavicles / Skinny' },
  { value: 'SKINNY_FAT', label: 'Skinny-Fat' },
  { value: 'STANDARD', label: 'Average Starter' },
];

const AREA_OPTIONS: { value: CampusArea; label: string }[] = [
  { value: 'UM_KL', label: 'UM / Pantai Dalam' },
  { value: 'SUNWAY_SUBANG', label: 'Subang / Sunway' },
  { value: 'CYBERJAYA', label: 'Cyberjaya' },
  { value: 'SETAPAK', label: 'Setapak / Wangsa Maju' },
  { value: 'BUKIT_JALIL', label: 'Bukit Jalil' },
];

const GOAL_OPTIONS: { value: BulkGoal; label: string }[] = [
  { value: 'LEAN_BULK', label: 'Lean Bulk (+420 kcal)' },
  { value: 'RECOMP', label: 'Recomp (+100 kcal)' },
  { value: 'MAINTAIN', label: 'Maintain' },
];

const PRIORITY_OPTIONS: { value: PhysiqueArea; label: string }[] = [
  { value: 'V_TAPER_SHOULDERS', label: 'V-Taper Shoulders' },
  { value: 'UPPER_CHEST', label: 'Upper Chest' },
  { value: 'BACK_POSTURE', label: 'Back & Posture' },
  { value: 'ARMS', label: 'Arms' },
  { value: 'LEGS', label: 'Legs' },
];

const FIELD_CLASS =
  'w-full bg-charcoal border border-hairline px-3 py-2 text-sm text-bone font-mono tabular-nums focus:outline-none focus:border-chartreuse';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-olive">{label}</span>
      {children}
    </label>
  );
}

interface DrawerProps {
  open: boolean;
  draft: UserProfile;
  onChange: (p: UserProfile) => void;
  onClose: () => void;
}

function CustomizeDrawer({ open, draft, onChange, onClose }: DrawerProps) {
  if (!open) return null;
  const set = <K extends keyof UserProfile>(key: K, value: UserProfile[K]) =>
    onChange({ ...draft, [key]: value });

  const togglePriority = (area: PhysiqueArea) => {
    const has = draft.physiquePriorities.includes(area);
    set('physiquePriorities', has ? draft.physiquePriorities.filter((a) => a !== area) : [...draft.physiquePriorities, area]);
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end">
      <button aria-label="Close drawer" onClick={onClose} className="absolute inset-0 bg-black/70" />
      <aside className="relative flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-hairline bg-stone p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold tracking-tight text-bone">CUSTOMIZE MY PHYSIQUE</h2>
          <button onClick={onClose} aria-label="Close" className="p-1 text-olive hover:text-bone">
            <ChevronDown className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Name">
            <input className={FIELD_CLASS} value={draft.name} onChange={(e) => set('name', e.target.value)} />
          </Field>
          <Field label="Sex">
            <select className={FIELD_CLASS} value={draft.sex} onChange={(e) => set('sex', e.target.value as Sex)}>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
            </select>
          </Field>
          <Field label="Age">
            <input type="number" min={13} max={90} className={FIELD_CLASS} value={draft.age} onChange={(e) => set('age', Number(e.target.value))} />
          </Field>
          <Field label="Height (cm)">
            <input type="number" min={120} max={230} className={FIELD_CLASS} value={draft.heightCm} onChange={(e) => set('heightCm', Number(e.target.value))} />
          </Field>
          <Field label="Weight (kg)">
            <input type="number" min={30} max={200} className={FIELD_CLASS} value={draft.weightKg} onChange={(e) => set('weightKg', Number(e.target.value))} />
          </Field>
          <Field label="Target (kg)">
            <input type="number" min={30} max={200} className={FIELD_CLASS} value={draft.targetWeightKg} onChange={(e) => set('targetWeightKg', Number(e.target.value))} />
          </Field>
        </div>

        <div className="mt-3 space-y-3">
          <Field label="Body Frame">
            <select className={FIELD_CLASS} value={draft.bodyFrame} onChange={(e) => set('bodyFrame', e.target.value as BodyFrame)}>
              {FRAME_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Goal">
            <select className={FIELD_CLASS} value={draft.goal} onChange={(e) => set('goal', e.target.value as BulkGoal)}>
              {GOAL_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Dietary">
              <select className={FIELD_CLASS} value={draft.dietaryPref} onChange={(e) => set('dietaryPref', e.target.value as DietaryPref)}>
                <option value="HALAL">Halal</option>
                <option value="NO_PORK">No Pork</option>
                <option value="VEGETARIAN">Vegetarian</option>
                <option value="ALL">All</option>
              </select>
            </Field>
            <Field label="Daily Budget (RM)">
              <input type="number" min={5} max={100} className={FIELD_CLASS} value={draft.dailyBudgetRM} onChange={(e) => set('dailyBudgetRM', Number(e.target.value))} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Equipment">
              <select className={FIELD_CLASS} value={draft.equipment} onChange={(e) => set('equipment', e.target.value as EquipmentAccess)}>
                <option value="FULL_GYM">Full Gym</option>
                <option value="CAMPUS_GYM">Campus Gym</option>
                <option value="DUMBBELLS_ONLY">Dumbbells Only</option>
              </select>
            </Field>
            <Field label="Campus Area">
              <select className={FIELD_CLASS} value={draft.campusArea} onChange={(e) => set('campusArea', e.target.value as CampusArea)}>
                {AREA_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Outdoor Walk (min/day)">
              <input type="number" min={0} max={300} className={FIELD_CLASS} value={draft.outdoorWalkMins} onChange={(e) => set('outdoorWalkMins', Number(e.target.value))} />
            </Field>
            <Field label="AC Dorm (hours/day)">
              <input type="number" min={0} max={24} className={FIELD_CLASS} value={draft.acDormHours} onChange={(e) => set('acDormHours', Number(e.target.value))} />
            </Field>
          </div>
          <Field label="Next Meal Time (24h)">
            <input type="time" className={FIELD_CLASS} value={draft.nextMealTime} onChange={(e) => set('nextMealTime', e.target.value)} />
          </Field>

          <div>
            <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-olive">Physique Priorities</span>
            <div className="flex flex-wrap gap-2">
              {PRIORITY_OPTIONS.map((o) => {
                const active = draft.physiquePriorities.includes(o.value);
                return (
                  <button
                    key={o.value}
                    onClick={() => togglePriority(o.value)}
                    className={`stamp ${active ? 'bg-chartreuse text-charcoal' : 'text-olive'}`}
                  >
                    {o.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="mt-6 w-full border border-chartreuse bg-chartreuse py-3 font-mono text-xs uppercase tracking-widest text-charcoal hover:opacity-90"
        >
          Apply & Close
        </button>
      </aside>
    </div>
  );
}

interface Props {
  profile: UserProfile;
  onChange: (p: UserProfile) => void;
}

export default function ProfileHeader({ profile, onChange }: Props) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draft, setDraft] = useState<UserProfile>(profile);
  const isAlex = profile.name === ALEX_PRESET.name && profile.heightCm === ALEX_PRESET.heightCm;

  const openDrawer = () => {
    setDraft(profile);
    setDrawerOpen(true);
  };

  const frameLabel = FRAME_OPTIONS.find((o) => o.value === profile.bodyFrame)?.label ?? profile.bodyFrame;
  const areaLabel = AREA_OPTIONS.find((o) => o.value === profile.campusArea)?.label ?? profile.campusArea;

  return (
    <header className="border border-hairline bg-stone">
      <div className="flex items-start justify-between gap-3 p-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-olive">OPERATOR PROFILE</p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-bone">
            {profile.name.toUpperCase()} <span className="text-olive">//</span>{' '}
            <span className="font-mono tabular-nums text-chartreuse">
              {profile.heightCm}cm · {profile.weightKg}kg
            </span>
          </h1>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="stamp text-bone">{frameLabel}</span>
            {profile.heightCm >= 180 && <span className="stamp text-chartreuse">TALL-SAFE</span>}
            <span className="stamp text-olive">{profile.goal.replace('_', ' ')}</span>
          </div>
        </div>
        <button
          onClick={openDrawer}
          className="no-print shrink-0 border border-hairline bg-charcoal px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-chartreuse hover:border-chartreuse"
        >
          Customize My Physique
        </button>
      </div>

      <dl className="grid grid-cols-2 gap-px border-t border-hairline bg-hairline sm:grid-cols-4">
        {[
          { icon: <MapPin className="h-3.5 w-3.5" />, term: 'Area', val: areaLabel },
          { icon: <Wallet className="h-3.5 w-3.5" />, term: 'Budget', val: `RM${profile.dailyBudgetRM}/day` },
          { icon: <Dumbbell className="h-3.5 w-3.5" />, term: 'Equip', val: profile.equipment.replace(/_/g, ' ') },
          { icon: <Utensils className="h-3.5 w-3.5" />, term: 'Diet', val: profile.dietaryPref },
        ].map((m) => (
          <div key={m.term} className="bg-stone px-3 py-2">
            <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-olive">
              {m.icon} {m.term}
            </dt>
            <dd className="mt-0.5 truncate font-mono text-xs text-bone">{m.val}</dd>
          </div>
        ))}
      </dl>

      <div className="flex items-center justify-between border-t border-hairline px-4 py-2">
        <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-olive">
          <Target className="h-3.5 w-3.5" /> Target {profile.targetWeightKg}kg · Next meal {profile.nextMealTime}
        </span>
        {!isAlex && (
          <button
            onClick={() => onChange(ALEX_PRESET)}
            className="no-print flex items-center gap-1 font-mono text-[10px] uppercase tracking-widest text-vermilion hover:opacity-80"
          >
            <RotateCcw className="h-3 w-3" /> Reset Alex
          </button>
        )}
      </div>

      <CustomizeDrawer
        open={drawerOpen}
        draft={draft}
        onChange={setDraft}
        onClose={() => {
          onChange(draft);
          setDrawerOpen(false);
        }}
      />
    </header>
  );
}
