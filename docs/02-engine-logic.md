# Domain Logic & Decision Engine (`src/lib/engine.ts`)

## 1. Universal Physique & Macro Calculation
- **BMR (Mifflin-St Jeor):**
  - Male: `(10 * weightKg) + (6.25 * heightCm) - (5 * age) + 5`
  - Female: `(10 * weightKg) + (6.25 * heightCm) - (5 * age) - 161`
- **Frame & Goal Multiplier:**
  - `TDEE = BMR * activityMultiplier` (`1.45` exam/sedentary, `1.62` campus walking + lifting).
  - Goal adjustment:
    - `LEAN_BULK` (e.g., 60kg -> 68kg): `TargetKcal = round(TDEE + 420)`
    - `RECOMP` (skinny-fat): `TargetKcal = round(TDEE + 100)`
    - `MAINTAIN`: `TargetKcal = round(TDEE)`
- **Macros:**
  - `ProteinG = round(weightKg * 2.0)`
  - `FatG = round((TargetKcal * 0.28) / 9)` (higher fat density keeps meal volume small for hardgainers)
  - `CarbsG = round((TargetKcal - ProteinG * 4 - FatG * 9) / 4)`

## 2. Normal Meal vs. Skipped-Meal Environment Engine
- Inputs: `currentEnvironment`, `mealContext` (`NORMAL_MEAL` | `SKIPPED_MEAL_RESCUE`), `remainingKcal`, `remainingProtein`, `remainingBudgetRM`, `currentSatietyScore` (`0–100`), `dietaryPref`.
- **Skipped-Meal / High-Fullness Detection:**
  - Automatically suggests `SKIPPED_MEAL_RESCUE` mode if `mealContext === 'SKIPPED_MEAL_RESCUE'` OR `currentSatietyScore >= 70` OR current hour >= `20:30` with `remainingKcal >= 600`.
- **Scoring Formula:**
  - Filter by `dietaryPref` and `priceRM <= remainingBudgetRM`.
  - If `SKIPPED_MEAL_RESCUE`: filter `volumeScore <= 4` (liquid/semi-solid/dense snacks only) and rank by `(kcal / volumeScore) + (proteinG * 8)`.
  - If `NORMAL_MEAL`: rank by `(kcal / priceRM) * 0.6 + (proteinG / priceRM) * 12`.

## 3. Malaysian Tropical Hydration & Appetite Buffer
- `BaseWaterMl = round(weightKg * 38)`
- `ClimateBonusMl = (outdoorWalkMins * 12) + (acDormHours * 25) + (isTrainingDay ? 650 : 0)`
- `TotalWaterTargetMl = BaseWaterMl + ClimateBonusMl`
- **Appetite-Protection Rule:** If user is within `35 minutes` before a planned meal, status = `PRE_MEAL_BUFFER` ("Cap intake at 150ml sips — preserve gastric space for calories"). Otherwise `OPEN_HYDRATION_WINDOW`.

## 4. Frame-Aware Exercise Swapper
- Takes `bodyFrame` (`TALL_LONG_LIMB`, `NARROW_FRAME`, `SKINNY_FAT`, `STANDARD`), `physiquePriorities[]`, and `equipment`.
- Filters exercises matching `equipment` and prioritizes `physiquePriorities`.
- For `TALL_LONG_LIMB` (`heightCm >= 180`), highlights `tallFrameRating === 'OPTIMAL'`, displays the exercise it replaces (e.g., *Replaces Flat Barbell Bench*), and shows lever-arm biomechanical reasoning.

## 5. Location-Based Gym Vibe & Environment Scorer
- Filters curated Malaysian gyms by `userArea` (`UM_KL`, `SUNWAY_SUBANG`, `CYBERJAYA`, `SETAPAK`, `BUKIT_JALIL`).
- Filter toggle: `ALL_GYMS` vs. `SERIOUS_LIFTING_ONLY` (excludes `SHOW_OFF_CROWDED` gyms).
- Displays transparent metrics: `Rack-to-Crowd Ratio`, `Peak Hour Wait`, `Walk-In / Student Price (RM)`, `Vibe Tag` (`NO_EGO_IRON` | `CAMPUS_PRACTICAL` | `INFLUENCER_PEAK_CROWD`), and honest disclaimer noting curated local benchmark data.