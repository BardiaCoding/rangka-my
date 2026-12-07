import { useState } from 'react';
import { AlertTriangle, Plus, Printer, ReceiptText, Utensils } from 'lucide-react';
import type { FoodEnvironment, UserProfile } from '@/types';
import type { ScoredFoodItem } from '@/lib/engine';
import { scoreFoods } from '@/lib/engine';
import { MALAYSIAN_FOODS } from '@/data/malaysiaDatabase';

const ENV_OPTIONS: { value: FoodEnvironment; label: string }[] = [
  { value: 'MAMAK', label: 'Mamak' },
  { value: 'CAMPUS_CAFE', label: 'Campus Nasi Campur' },
  { value: 'CONVENIENCE_STORE', label: 'KK Mart / 7-Eleven' },
  { value: 'DORM_NO_COOK', label: 'Dorm No-Cook' },
  { value: 'GRABFOOD', label: 'GrabFood' },
];

function Receipt({ item }: { item: ScoredFoodItem }) {
  const macrosLine = `${item.kcal} kcal · P${item.proteinG} C${item.carbsG} F${item.fatG}`;
  return (
    <div className="border border-hairline bg-[#F2F0E9] p-4 font-mono text-charcoal">
      {/* Kopitiam receipt header */}
      <div className="border-b border-dashed border-charcoal/50 pb-2 text-center">
        <p className="text-[10px] uppercase tracking-widest">Rangka Cashier Order Ticket</p>
        <p className="mt-0.5 text-[10px] uppercase tracking-widest">
          {ENV_OPTIONS.find((e) => e.value === item.environment)?.label} · {new Date().toLocaleDateString('en-MY')}
        </p>
      </div>

      <div className="py-3">
        <p className="text-base font-bold leading-snug">{item.name}</p>
        <p className="mt-1 text-xs tabular-nums">RM {item.priceRM.toFixed(2)}</p>
        <p className="mt-0.5 text-[10px] tabular-nums">{macrosLine}</p>
        {item.isRescueItem && (
          <p className="mt-1 text-[10px] font-bold uppercase">** Liquid rescue · volume {item.volumeScore}/10 **</p>
        )}
      </div>

      <div className="border-y border-dashed border-charcoal/50 py-3">
        <p className="text-[10px] uppercase tracking-widest">Say this at the counter:</p>
        <p className="mt-1 text-sm font-bold leading-relaxed">{item.localOrderScript}</p>
        <p className="mt-1 text-[10px] italic">Pronounce: {item.pronunciationTip}</p>
      </div>

      <p className="pt-3 text-[10px] leading-relaxed">{item.whyItWorks}</p>
      <p className="mt-2 text-center text-[10px] uppercase tracking-widest">— Terima kasih · Thank you —</p>

      <button
        onClick={() => window.print()}
        className="no-print mt-4 flex w-full items-center justify-center gap-2 border border-charcoal py-2 text-[10px] uppercase tracking-widest hover:bg-charcoal hover:text-bone"
      >
        <Printer className="h-3.5 w-3.5" /> Print / Screenshot Ticket
      </button>
    </div>
  );
}

interface Props {
  profile: UserProfile;
  remainingKcal: number;
  remainingProtein: number;
  remainingBudgetRM: number;
  satietyScore: number;
  onLogFood: (food: { kcal: number; proteinG: number; priceRM: number; volumeScore: number }) => void;
}

export default function MealEngine({
  profile,
  remainingKcal,
  remainingProtein,
  remainingBudgetRM,
  satietyScore,
  onLogFood,
}: Props) {
  const [environment, setEnvironment] = useState<FoodEnvironment>('MAMAK');
  const [manualRescue, setManualRescue] = useState(false);
  const [receiptItem, setReceiptItem] = useState<ScoredFoodItem | null>(null);
  const [justLogged, setJustLogged] = useState<string | null>(null);

  const { mode, items } = scoreFoods(MALAYSIAN_FOODS, {
    currentEnvironment: environment,
    mealContext: manualRescue ? 'SKIPPED_MEAL_RESCUE' : 'NORMAL_MEAL',
    remainingKcal,
    remainingProtein,
    remainingBudgetRM,
    currentSatietyScore: satietyScore,
    dietaryPref: profile.dietaryPref,
  });
  const isRescue = mode === 'SKIPPED_MEAL_RESCUE';

  const handleLog = (item: ScoredFoodItem) => {
    onLogFood({
      kcal: item.kcal,
      proteinG: item.proteinG,
      priceRM: item.priceRM,
      volumeScore: item.volumeScore,
    });
    setJustLogged(item.id);
    setTimeout(() => setJustLogged((cur) => (cur === item.id ? null : cur)), 1600);
  };

  return (
    <section className="border border-hairline bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-4 py-2">
        <div>
          <h2 className="section-label text-olive">Fuel &amp; Rescue</h2>
          <p className="mt-0.5 text-xs text-olive">
            Pick where you are right now, then tap “+ Log” on what you actually ate or drank.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isRescue && (
            <>
              <span className="stamp text-vermilion">Liquid Rescue</span>
              <AlertTriangle className="h-4 w-4 text-vermilion" />
            </>
          )}
          {!isRescue && <span className="stamp text-chartreuse">Standard Meal</span>}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-hairline px-4 py-3">
        <Utensils className="h-4 w-4 text-olive" />
        {ENV_OPTIONS.map((o) => (
          <button
            key={o.value}
            onClick={() => setEnvironment(o.value)}
            className={`border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              environment === o.value
                ? 'border-chartreuse bg-chartreuse text-charcoal'
                : 'border-hairline text-olive hover:border-olive hover:text-bone'
            }`}
          >
            {o.label}
          </button>
        ))}
        <button
          onClick={() => setManualRescue(!manualRescue)}
          className={`ml-auto border px-2.5 py-1.5 text-xs font-medium transition-colors ${
            manualRescue
              ? 'border-vermilion bg-vermilion text-bone'
              : 'border-hairline text-olive hover:border-vermilion hover:text-vermilion'
          }`}
        >
          Skipped a meal? Rescue Mode
        </button>
      </div>

      <p className="border-b border-hairline bg-charcoal px-4 py-2 text-xs text-olive">
        {isRescue
          ? 'You skipped a meal or feel very full — showing only easy-to-eat, calorie-dense drinks and snacks.'
          : `You have RM${remainingBudgetRM.toFixed(2)} left today · ${remainingKcal.toLocaleString()} kcal and ${remainingProtein}g protein still open.`}
      </p>

      <ul className="divide-y divide-hairline">
        {items.length === 0 && (
          <li className="px-4 py-6 text-center text-sm text-olive">
            Nothing fits your remaining budget here — try another location or raise your daily budget.
          </li>
        )}
        {items.slice(0, 6).map((item, rank) => (
          <li key={item.id} className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] tabular-nums text-olive">#{String(rank + 1).padStart(2, '0')}</span>
                <span className="font-display text-sm font-bold text-bone">{item.name}</span>
                {item.dietary.includes('HALAL') && <span className="stamp shrink-0 text-chartreuse">Halal</span>}
              </div>
              <p className="mt-1 font-mono text-xs tabular-nums text-olive">
                RM{item.priceRM.toFixed(2)} · {item.kcal} kcal · {item.proteinG}g protein · volume {item.volumeScore}/10
              </p>
              <p className="copy mt-1 line-clamp-2 text-olive">{item.whyItWorks}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                onClick={() => handleLog(item)}
                className={`flex items-center gap-1 border px-3 py-2 text-sm font-semibold transition-colors ${
                  justLogged === item.id
                    ? 'border-vermilion bg-vermilion text-bone'
                    : 'border-chartreuse bg-chartreuse/10 text-chartreuse hover:bg-chartreuse hover:text-charcoal'
                }`}
              >
                {justLogged === item.id ? (
                  '✓ Logged'
                ) : (
                  <>
                    <Plus className="h-4 w-4" aria-hidden /> Log (+{item.kcal.toLocaleString()} kcal)
                  </>
                )}
              </button>
              <button
                onClick={() => setReceiptItem(item)}
                className="no-print flex items-center gap-1.5 border border-hairline px-3 py-2 text-xs font-medium text-bone hover:border-chartreuse hover:text-chartreuse"
              >
                <ReceiptText className="h-3.5 w-3.5" /> Order Script
              </button>
            </div>
          </li>
        ))}
      </ul>

      {receiptItem && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4">
          <button aria-label="Close receipt" onClick={() => setReceiptItem(null)} className="absolute inset-0 bg-black/70" />
          <div className="relative w-full max-w-sm">
            <Receipt item={receiptItem} />
            <button
              onClick={() => setReceiptItem(null)}
              className="mt-3 w-full border border-hairline py-2 text-xs font-medium text-olive hover:text-bone"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
