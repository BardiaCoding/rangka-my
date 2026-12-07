// Seed data: Alex preset (186cm / 60kg international student) per docs/01-product-spec
import type { UserProfile } from '@/types';

export const ALEX_PRESET: UserProfile = {
  name: 'Alex',
  sex: 'MALE',
  age: 21,
  heightCm: 186,
  weightKg: 60,
  targetWeightKg: 68,
  bodyFrame: 'TALL_LONG_LIMB',
  goal: 'LEAN_BULK',
  dietaryPref: 'HALAL',
  dailyBudgetRM: 25,
  equipment: 'CAMPUS_GYM',
  campusArea: 'UM_KL',
  physiquePriorities: ['V_TAPER_SHOULDERS', 'BACK_POSTURE'],
  outdoorWalkMins: 35,
  acDormHours: 8,
  nextMealTime: '19:30',
};
