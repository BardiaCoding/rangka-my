// src/types/index.ts — RANGKA // MY domain schemas (per docs/03-data-schemas)

export type Sex = 'MALE' | 'FEMALE';
export type BodyFrame = 'TALL_LONG_LIMB' | 'NARROW_FRAME' | 'SKINNY_FAT' | 'STANDARD';
export type BulkGoal = 'LEAN_BULK' | 'RECOMP' | 'MAINTAIN';
export type DietaryPref = 'HALAL' | 'NO_PORK' | 'VEGETARIAN' | 'ALL';
export type FoodEnvironment = 'MAMAK' | 'CAMPUS_CAFE' | 'CONVENIENCE_STORE' | 'DORM_NO_COOK' | 'GRABFOOD';
export type MealMode = 'NORMAL_MEAL' | 'SKIPPED_MEAL_RESCUE';
export type PhysiqueArea = 'V_TAPER_SHOULDERS' | 'UPPER_CHEST' | 'BACK_POSTURE' | 'ARMS' | 'LEGS';
export type EquipmentAccess = 'FULL_GYM' | 'CAMPUS_GYM' | 'DUMBBELLS_ONLY';
export type CampusArea = 'UM_KL' | 'SUNWAY_SUBANG' | 'CYBERJAYA' | 'SETAPAK' | 'BUKIT_JALIL';
export type GymVibeType = 'NO_EGO_IRON' | 'CAMPUS_PRACTICAL' | 'SHOW_OFF_CROWDED';
export type GymFilter = 'ALL_GYMS' | 'SERIOUS_LIFTING_ONLY';
export type HydrationStatus = 'PRE_MEAL_BUFFER' | 'OPEN_HYDRATION_WINDOW';

export interface UserProfile {
  name: string;
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  targetWeightKg: number;
  bodyFrame: BodyFrame;
  goal: BulkGoal;
  dietaryPref: DietaryPref;
  dailyBudgetRM: number;
  equipment: EquipmentAccess;
  campusArea: CampusArea;
  physiquePriorities: PhysiqueArea[];
  outdoorWalkMins: number;
  acDormHours: number;
  nextMealTime: string; // "HH:MM" 24h local
}

export interface MalaysianFoodItem {
  id: string;
  name: string;
  localOrderScript: string;
  pronunciationTip: string;
  environment: FoodEnvironment;
  suitableModes: MealMode[];
  dietary: DietaryPref[];
  priceRM: number;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  volumeScore: number; // 1 (liquid/easy) to 10 (heavy solid)
  whyItWorks: string;
}

export interface FrameExercise {
  id: string;
  name: string;
  targetArea: PhysiqueArea;
  equipment: EquipmentAccess[];
  sets: number;
  reps: string;
  restSeconds: number;
  optimalForFrames: BodyFrame[];
  replacesExercise: string;
  biomechanicsNote: string;
  visualFrameImpact: string;
  cues: string[];
}

export interface MalaysianGymSpot {
  id: string;
  name: string;
  area: CampusArea;
  neighborhood: string;
  vibeType: GymVibeType;
  vibeLabel: string;
  walkInRM: number;
  monthlyStudentRM: number;
  peakWaitMins: number;
  equipmentScore: number; // 1-10
  beginnerSafetyNote: string;
  verdict: string;
}
