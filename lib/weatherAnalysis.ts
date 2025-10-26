export interface WeatherData {
  date: string;
  temp_max: number;
  temp_min: number;
  precipitation: number;
}

export interface Field {
  sowDate: string;
  variety: 'mustard' | 'soybean' | 'groundnut';
}

export interface WeatherStressResult {
  score: number; // 0-1 (1 = no stress)
  heatStressDays: number;
  rainfallDeficit: number; // mm
  droughtRisk: 'low' | 'medium' | 'high';
  consecutiveDryDays: number;
}

// Crop water requirements (mm/day) by growth stage
const WATER_REQUIREMENTS = {
  mustard: { vegetative: 3, flowering: 5, podFill: 4, maturity: 2 },
  soybean: { vegetative: 4, flowering: 6, podFill: 5, maturity: 2 },
  groundnut: { vegetative: 4, flowering: 6, podFill: 7, maturity: 3 }
};

function getCurrentGrowthStage(sowDate: string, variety: string): string {
  const sow = new Date(sowDate);
  const now = new Date();
  const daysAfterSowing = Math.floor((now.getTime() - sow.getTime()) / (1000 * 60 * 60 * 24));
  
  // Simplified growth stage calculation
  if (variety === 'mustard') {
    if (daysAfterSowing < 30) return 'vegetative';
    if (daysAfterSowing < 60) return 'flowering';
    if (daysAfterSowing < 90) return 'podFill';
    return 'maturity';
  } else if (variety === 'soybean') {
    if (daysAfterSowing < 40) return 'vegetative';
    if (daysAfterSowing < 70) return 'flowering';
    if (daysAfterSowing < 100) return 'podFill';
    return 'maturity';
  } else { // groundnut
    if (daysAfterSowing < 35) return 'vegetative';
    if (daysAfterSowing < 65) return 'flowering';
    if (daysAfterSowing < 110) return 'podFill';
    return 'maturity';
  }
}

export function assessWeatherStress(weather: WeatherData[], field: Field): WeatherStressResult {
  const growthStage = getCurrentGrowthStage(field.sowDate, field.variety) as keyof typeof WATER_REQUIREMENTS.mustard;
  const waterReq = WATER_REQUIREMENTS[field.variety][growthStage];
  
  // Count heat stress days (>35°C during flowering is critical)
  let heatStressDays = 0;
  const isFlowering = growthStage === 'flowering';
  
  for (const day of weather) {
    if (day.temp_max > 35) {
      heatStressDays++;
    }
  }
  
  // Calculate rainfall deficit
  const totalRainfall = weather.reduce((sum, day) => sum + day.precipitation, 0);
  const requiredRainfall = waterReq * weather.length;
  const rainfallDeficit = Math.max(0, requiredRainfall - totalRainfall);
  
  // Count consecutive dry days
  let maxConsecutiveDry = 0;
  let currentConsecutiveDry = 0;
  
  for (const day of weather) {
    if (day.precipitation < 2) { // <2mm is considered dry
      currentConsecutiveDry++;
      maxConsecutiveDry = Math.max(maxConsecutiveDry, currentConsecutiveDry);
    } else {
      currentConsecutiveDry = 0;
    }
  }
  
  // Determine drought risk
  let droughtRisk: 'low' | 'medium' | 'high' = 'low';
  if (maxConsecutiveDry > 14) {
    droughtRisk = 'high';
  } else if (maxConsecutiveDry > 7) {
    droughtRisk = 'medium';
  }
  
  // Calculate stress score
  let score = 1.0;
  
  // Heat stress impact (5% per day during flowering, 2% otherwise)
  if (isFlowering) {
    score -= heatStressDays * 0.05;
  } else {
    score -= heatStressDays * 0.02;
  }
  
  // Rainfall deficit impact
  const deficitRatio = rainfallDeficit / requiredRainfall;
  score -= deficitRatio * 0.3;
  
  // Drought risk impact
  if (droughtRisk === 'high') {
    score -= 0.2;
  } else if (droughtRisk === 'medium') {
    score -= 0.1;
  }
  
  score = Math.max(score, 0);
  
  return {
    score,
    heatStressDays,
    rainfallDeficit,
    droughtRisk,
    consecutiveDryDays: maxConsecutiveDry
  };
}

