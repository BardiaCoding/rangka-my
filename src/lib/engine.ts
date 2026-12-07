// src/lib/engine.ts — RANGKA // MY decision engine (per docs/02-domain-logic)
import type {
  BodyFrame,
  BulkGoal,
  DietaryPref,
  EquipmentAccess,
  FoodEnvironment,
  FrameExercise,
  GymFilter,
  GymVibeType,
  HydrationStatus,
  MalaysianFoodItem,
  MalaysianGymSpot,
  MealMode,
  PhysiqueArea,
  UserProfile,
} from '@/types';

// ── 1. Universal Physique & Macro Calculation ────────────────────────────

export function calcBmr(sex: UserProfile['sex'], weightKg: number, heightCm: number, age: number): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === 'MALE' ? base + 5 : base - 161;
}

export function calcTdee(bmr: number, activityMultiplier: number): number {
  return bmr * activityMultiplier;
}

export const ACTIVITY_MULTIPLIERS = {
  SEDENTARY_EXAM: 1.45, // exam season / sedentary
  CAMPUS_LIFTING: 1.62, // campus walking + lifting
} as const;

export function goalAdjustment(goal: BulkGoal): number {
  switch (goal) {
    case 'LEAN_BULK':
      return 420;
    case 'RECOMP':
      return 100;
    case 'MAINTAIN':
      return 0;
  }
}

export interface MacroTargets {
  bmr: number;
  tdee: number;
  targetKcal: number;
  proteinG: number;
  fatG: number;
  carbsG: number;
}

export function calcMacroTargets(
  sex: UserProfile['sex'],
  weightKg: number,
  heightCm: number,
  age: number,
  activityMultiplier: number,
  goal: BulkGoal,
): MacroTargets {
  const bmr = calcBmr(sex, weightKg, heightCm, age);
  const tdee = calcTdee(bmr, activityMultiplier);
  const targetKcal = Math.round(tdee + goalAdjustment(goal));
  const proteinG = Math.round(weightKg * 2.0);
  // Higher fat density keeps meal volume small for hardgainers
  const fatG = Math.round((targetKcal * 0.28) / 9);
  const carbsG = Math.round((targetKcal - proteinG * 4 - fatG * 9) / 4);
  return { bmr, tdee, targetKcal, proteinG, fatG, carbsG };
}

export function calcMacroTargetsFor(profile: UserProfile, activityMultiplier: number): MacroTargets {
  return calcMacroTargets(profile.sex, profile.weightKg, profile.heightCm, profile.age, activityMultiplier, profile.goal);
}

// ── 2. Normal Meal vs. Skipped-Meal Environment Engine ───────────────────

export interface MealEngineInput {
  currentEnvironment: FoodEnvironment;
  mealContext: MealMode;
  remainingKcal: number;
  remainingProtein: number;
  remainingBudgetRM: number;
  currentSatietyScore: number; // 0–100
  dietaryPref: DietaryPref;
  now?: Date; // injectable for tests; defaults to real clock
}

export interface ScoredFoodItem extends MalaysianFoodItem {
  score: number;
  isRescueItem: boolean;
}

/**
 * Auto-suggest rescue mode when the meal was skipped, satiety load is high,
 * or it's late (>= 20:30) with a large calorie debt still open.
 */
export function shouldRescue(input: MealEngineInput, now: Date = new Date()): boolean {
  if (input.mealContext === 'SKIPPED_MEAL_RESCUE') return true;
  if (input.currentSatietyScore >= 70) return true;
  const minutesOfDay = now.getHours() * 60 + now.getMinutes();
  const threshold = 20 * 60 + 30; // 20:30
  return minutesOfDay >= threshold && input.remainingKcal >= 600;
}

export function resolveMealMode(input: MealEngineInput, now: Date = new Date()): MealMode {
  return shouldRescue(input, now) ? 'SKIPPED_MEAL_RESCUE' : 'NORMAL_MEAL';
}

function dietaryMatches(itemDietary: DietaryPref[], pref: DietaryPref): boolean {
  if (pref === 'ALL') return true;
  return itemDietary.includes(pref) || itemDietary.includes('ALL');
}

export function scoreFoods(
  foods: MalaysianFoodItem[],
  input: MealEngineInput,
  now: Date = new Date(),
): { mode: MealMode; items: ScoredFoodItem[] } {
  const mode = resolveMealMode(input, now);

  // Hard filters: dietary preference, budget, and current environment
  let pool = foods.filter(
    (f) =>
      dietaryMatches(f.dietary, input.dietaryPref) &&
      f.priceRM <= input.remainingBudgetRM &&
      f.environment === input.currentEnvironment,
  );

  // Rescue: liquid / semi-solid / dense snacks only
  if (mode === 'SKIPPED_MEAL_RESCUE') {
    pool = pool.filter((f) => f.volumeScore <= 4);
  }

  const items: ScoredFoodItem[] = pool.map((f) => {
    let score: number;
    if (mode === 'SKIPPED_MEAL_RESCUE') {
      // Density over bulk: kcal per unit of volume, protein weighted heavily
      score = f.kcal / f.volumeScore + f.proteinG * 8;
    } else {
      // Value ranking: kcal-per-RM weighted with protein-per-RM
      score = (f.kcal / f.priceRM) * 0.6 + (f.proteinG / f.priceRM) * 12;
    }
    return { ...f, score, isRescueItem: mode === 'SKIPPED_MEAL_RESCUE' };
  });

  items.sort((a, b) => b.score - a.score);
  return { mode, items };
}

// ── 3. Malaysian Tropical Hydration & Appetite Buffer ────────────────────

export function calcBaseWaterMl(weightKg: number): number {
  return Math.round(weightKg * 38);
}

export function calcClimateBonusMl(outdoorWalkMins: number, acDormHours: number, isTrainingDay: boolean): number {
  return outdoorWalkMins * 12 + acDormHours * 25 + (isTrainingDay ? 650 : 0);
}

export function calcTotalWaterTargetMl(weightKg: number, outdoorWalkMins: number, acDormHours: number, isTrainingDay: boolean): number {
  return calcBaseWaterMl(weightKg) + calcClimateBonusMl(outdoorWalkMins, acDormHours, isTrainingDay);
}

function parseHhMm(hhMm: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhMm.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}

/**
 * Appetite-protection rule: within 35 minutes of the planned meal, cap
 * sips so water doesn't displace calories. Otherwise the window is open.
 */
export function getHydrationStatus(nextMealTime: string, now: Date = new Date()): {
  status: HydrationStatus;
  minutesUntilMeal: number;
  message: string;
} {
  const mealMins = parseHhMm(nextMealTime);
  if (mealMins === null) {
    return { status: 'OPEN_HYDRATION_WINDOW', minutesUntilMeal: Infinity, message: 'No planned meal time set — sip freely.' };
  }
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const minutesUntilMeal = mealMins - nowMins;
  if (minutesUntilMeal >= 0 && minutesUntilMeal <= 35) {
    return {
      status: 'PRE_MEAL_BUFFER',
      minutesUntilMeal,
      message: 'Cap intake at 150ml sips — preserve gastric space for calories.',
    };
  }
  return { status: 'OPEN_HYDRATION_WINDOW', minutesUntilMeal, message: 'Open hydration window — sip freely.' };
}

export interface HydrationPlan {
  baseWaterMl: number;
  climateBonusMl: number;
  totalWaterTargetMl: number;
  status: HydrationStatus;
  message: string;
  minutesUntilMeal: number;
}

export function calcHydrationPlan(profile: UserProfile, isTrainingDay: boolean, now: Date = new Date()): HydrationPlan {
  const baseWaterMl = calcBaseWaterMl(profile.weightKg);
  const climateBonusMl = calcClimateBonusMl(profile.outdoorWalkMins, profile.acDormHours, isTrainingDay);
  const totalWaterTargetMl = baseWaterMl + climateBonusMl;
  const buffer = getHydrationStatus(profile.nextMealTime, now);
  return {
    baseWaterMl,
    climateBonusMl,
    totalWaterTargetMl,
    status: buffer.status,
    message: buffer.message,
    minutesUntilMeal: buffer.minutesUntilMeal,
  };
}

// ── 4. Frame-Aware Exercise Swapper ──────────────────────────────────────

export interface ScoredExercise extends FrameExercise {
  isPriority: boolean;
  isFrameOptimal: boolean;
}

export function scoreExercises(
  exercises: FrameExercise[],
  bodyFrame: BodyFrame,
  heightCm: number,
  physiquePriorities: PhysiqueArea[],
  equipment: EquipmentAccess,
): ScoredExercise[] {
  // Filter by accessible equipment
  const pool = exercises.filter((ex) => ex.equipment.includes(equipment));

  const isTall = bodyFrame === 'TALL_LONG_LIMB' || heightCm >= 180;

  const scored = pool.map((ex) => ({
    ...ex,
    isPriority: physiquePriorities.includes(ex.targetArea),
    isFrameOptimal: ex.optimalForFrames.includes(bodyFrame),
  }));

  // Prioritize user's aesthetic targets, then frame-optimal lifts, then order
  scored.sort((a, b) => {
    if (a.isPriority !== b.isPriority) return a.isPriority ? -1 : 1;
    if (a.isFrameOptimal !== b.isFrameOptimal) return a.isFrameOptimal ? -1 : 1;
    return 0;
  });

  // For tall lifters, surface only true tall-safe picks as frame-optimal
  if (isTall) {
    return scored.map((ex) => ({ ...ex, isFrameOptimal: ex.optimalForFrames.includes('TALL_LONG_LIMB') }));
  }
  return scored;
}

// ── 5. Location-Based Gym Vibe & Environment Scorer ──────────────────────

export interface ScoredGymSpot extends MalaysianGymSpot {
  rackToCrowdRatio: number; // equipmentScore / peak wait, higher = more rack access
  isBeginnerFriendly: boolean;
}

export function scoreGyms(
  gyms: MalaysianGymSpot[],
  userArea: UserProfile['campusArea'],
  filter: GymFilter,
): ScoredGymSpot[] {
  let pool = gyms.filter((g) => g.area === userArea);

  // Serious-lifting toggle excludes influencer/peak-crowd spots
  if (filter === 'SERIOUS_LIFTING_ONLY') {
    pool = pool.filter((g) => g.vibeType !== 'SHOW_OFF_CROWDED');
  }

  return pool
    .map((g) => ({
      ...g,
      rackToCrowdRatio: g.peakWaitMins > 0 ? Number((g.equipmentScore / g.peakWaitMins).toFixed(2)) : g.equipmentScore,
      isBeginnerFriendly: g.vibeType !== 'SHOW_OFF_CROWDED' && g.equipmentScore >= 6,
    }))
    .sort((a, b) => b.rackToCrowdRatio - a.rackToCrowdRatio);
}

export const GYM_VIBE_LABELS: Record<GymVibeType, string> = {
  NO_EGO_IRON: 'LOW-EGO GYM',
  CAMPUS_PRACTICAL: 'CAMPUS PRACTICAL',
  SHOW_OFF_CROWDED: 'INFLUENCER PEAK-CROWD',
};

export const GYM_DISCLAIMER =
  'Curated local benchmark data — hours, pricing, and peak waits are field estimates and may shift by semester. Verify walk-in rates at the counter.';
