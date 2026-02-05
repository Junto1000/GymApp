/**
 * Calculate Basal Metabolic Rate (BMR) using Mifflin-St Jeor Equation
 * @param {number} weight - Weight in kg
 * @param {number} height - Height in cm
 * @param {number} age - Age in years
 * @param {string} sex - 'male' or 'female'
 * @returns {number} BMR in calories/day
 */
export function calculateBMR(weight, height, age, sex) {
  if (!weight || !height || !age || !sex) {
    throw new Error('Missing required parameters for BMR calculation');
  }

  // Mifflin-St Jeor Equation
  // Men: BMR = (10 × weight in kg) + (6.25 × height in cm) - (5 × age in years) + 5
  // Women: BMR = (10 × weight in kg) + (6.25 × height in cm) - (5 × age in years) - 161
  
  const baseBMR = (10 * weight) + (6.25 * height) - (5 * age);
  
  if (sex === 'male') {
    return Math.round(baseBMR + 5);
  } else {
    return Math.round(baseBMR - 161);
  }
}

/**
 * Calculate daily calorie needs based on activity level
 * @param {number} bmr - Basal Metabolic Rate
 * @param {string} activityLevel - Activity level (sedentary, light, moderate, active, very_active)
 * @returns {number} Daily calorie needs
 */
export function calculateDailyCalories(bmr, activityLevel = 'moderate') {
  const activityMultipliers = {
    sedentary: 1.2,      // Little or no exercise
    light: 1.375,        // Light exercise 1-3 days/week
    moderate: 1.55,      // Moderate exercise 3-5 days/week
    active: 1.725,       // Heavy exercise 6-7 days/week
    very_active: 1.9     // Very heavy exercise, physical job
  };
  
  const multiplier = activityMultipliers[activityLevel] || activityMultipliers.moderate;
  return Math.round(bmr * multiplier);
}

/**
 * Calculate calories burned during workout
 * Enhanced formula considering multiple factors
 * @param {number} avgHeartRate - Average heart rate during workout
 * @param {number} steps - Total steps
 * @param {number} durationMinutes - Duration in minutes
 * @param {number} weight - User weight in kg
 * @param {number} height - User height in cm
 * @param {number} age - User age
 * @param {string} sex - 'male' or 'female'
 * @returns {number} Calories burned
 */
export function calculateWorkoutCalories(avgHeartRate, steps, durationMinutes, weight, height, age, sex) {
  // If user data is not available, use simplified formula
  if (!weight || !age || !sex) {
    return calculateSimpleCalories(avgHeartRate, steps, durationMinutes);
  }

  // Heart Rate-based calories (using improved formula)
  // Calories/minute = ((Age × 0.074) - (Weight × 0.05741) + (Heart Rate × 0.4472) - 20.4022) / 4.184
  const genderFactor = sex === 'male' ? 1 : 0.9;
  
  const caloriesPerMinute = (
    (age * 0.074) - 
    (weight * 0.05741) + 
    (avgHeartRate * 0.4472) - 
    20.4022
  ) / 4.184;
  
  const hrCalories = Math.max(0, caloriesPerMinute * durationMinutes * genderFactor);

  // Step-based calories
  // Average: 0.04-0.05 calories per step, adjusted by weight
  const weightFactor = weight / 70; // Normalized to 70kg
  const stepCalories = steps * 0.04 * weightFactor;

  // Combine both methods with weighted average
  // Heart rate is more accurate for intensity, steps for volume
  const totalCalories = (hrCalories * 0.6) + (stepCalories * 0.4);
  
  return Math.round(totalCalories);
}

/**
 * Simple calorie calculation when user data is not available
 * @param {number} avgHeartRate - Average heart rate
 * @param {number} steps - Total steps
 * @param {number} durationMinutes - Duration in minutes
 * @returns {number} Estimated calories
 */
function calculateSimpleCalories(avgHeartRate, steps, durationMinutes) {
  // Basic formula
  const hrCalories = (avgHeartRate * 0.1) * durationMinutes;
  const stepCalories = steps * 0.04;
  
  return Math.round(hrCalories + stepCalories);
}

/**
 * Calculate recommended calorie deficit for weight loss
 * @param {number} dailyCalories - Daily calorie needs
 * @param {string} goal - 'maintain', 'lose', 'gain'
 * @param {string} pace - 'slow', 'moderate', 'fast'
 * @returns {object} Calorie recommendations
 */
export function calculateCalorieGoal(dailyCalories, goal = 'maintain', pace = 'moderate') {
  const deficits = {
    slow: 250,
    moderate: 500,
    fast: 750
  };
  
  let targetCalories = dailyCalories;
  let weeklyWeightChange = 0;
  
  if (goal === 'lose') {
    targetCalories = dailyCalories - deficits[pace];
    weeklyWeightChange = -(deficits[pace] * 7) / 7700; // 7700 cal = 1kg
  } else if (goal === 'gain') {
    targetCalories = dailyCalories + deficits[pace];
    weeklyWeightChange = (deficits[pace] * 7) / 7700;
  }
  
  return {
    dailyCalories: Math.round(targetCalories),
    weeklyWeightChange: Math.round(weeklyWeightChange * 100) / 100,
    deficit: goal === 'lose' ? deficits[pace] : (goal === 'gain' ? -deficits[pace] : 0)
  };
}

/**
 * Calculate macronutrient distribution
 * @param {number} dailyCalories - Daily calorie target
 * @param {string} goal - 'maintain', 'lose', 'gain'
 * @returns {object} Macro distribution in grams
 */
export function calculateMacros(dailyCalories, goal = 'maintain') {
  // Standard distributions based on goal
  const distributions = {
    maintain: { protein: 0.3, carbs: 0.4, fat: 0.3 },
    lose: { protein: 0.35, carbs: 0.35, fat: 0.3 },
    gain: { protein: 0.3, carbs: 0.45, fat: 0.25 }
  };
  
  const dist = distributions[goal] || distributions.maintain;
  
  // Calories per gram: Protein = 4, Carbs = 4, Fat = 9
  return {
    protein: Math.round((dailyCalories * dist.protein) / 4),
    carbs: Math.round((dailyCalories * dist.carbs) / 4),
    fat: Math.round((dailyCalories * dist.fat) / 9)
  };
}
