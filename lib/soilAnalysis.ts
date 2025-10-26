export interface SoilData {
  n: number; // Nitrogen kg/ha
  p: number; // Phosphorus kg/ha
  k: number; // Potassium kg/ha
  ph: number;
  organic_c: number; // Organic carbon %
}

export interface SoilHealthResult {
  score: number; // 0-1
  nSufficiency: number;
  pSufficiency: number;
  kSufficiency: number;
  phPenalty: number;
  organicCBonus: number;
  deficiencies: Array<{ nutrient: string; severity: 'severe' | 'moderate' | 'adequate' }>;
}

// Variety-specific NPK requirements (kg/ha)
const VARIETY_REQUIREMENTS = {
  mustard: { n: 80, p: 40, k: 20 },
  soybean: { n: 30, p: 60, k: 40 }, // N-fixing crop
  groundnut: { n: 25, p: 50, k: 75 }
};

export function calculateSoilHealth(soil: SoilData, variety: 'mustard' | 'soybean' | 'groundnut'): SoilHealthResult {
  const requirements = VARIETY_REQUIREMENTS[variety];
  
  // Calculate sufficiency ratios (0-1, capped at 1)
  const nSufficiency = Math.min(soil.n / requirements.n, 1.0);
  const pSufficiency = Math.min(soil.p / requirements.p, 1.0);
  const kSufficiency = Math.min(soil.k / requirements.k, 1.0);
  
  // pH penalty: optimal 6.5-7.5
  let phPenalty = 1.0;
  if (soil.ph < 6.5) {
    phPenalty = 0.8 - (6.5 - soil.ph) * 0.1; // Acidic penalty
  } else if (soil.ph > 7.5) {
    phPenalty = 0.9 - (soil.ph - 7.5) * 0.05; // Alkaline penalty
  }
  phPenalty = Math.max(phPenalty, 0.5); // Min 0.5
  
  // Organic carbon bonus: >0.5% is good
  const organicCBonus = soil.organic_c > 0.5 ? 1.1 : 1.0;
  
  // Composite score with weights
  const baseScore = (
    nSufficiency * 0.4 +
    pSufficiency * 0.3 +
    kSufficiency * 0.2 +
    phPenalty * 0.1
  );
  
  const score = Math.min(baseScore * organicCBonus, 1.0);
  
  // Identify deficiencies
  const deficiencies = [];
  
  if (nSufficiency < 0.5) {
    deficiencies.push({ nutrient: 'Nitrogen', severity: 'severe' as const });
  } else if (nSufficiency < 0.75) {
    deficiencies.push({ nutrient: 'Nitrogen', severity: 'moderate' as const });
  } else {
    deficiencies.push({ nutrient: 'Nitrogen', severity: 'adequate' as const });
  }
  
  if (pSufficiency < 0.5) {
    deficiencies.push({ nutrient: 'Phosphorus', severity: 'severe' as const });
  } else if (pSufficiency < 0.75) {
    deficiencies.push({ nutrient: 'Phosphorus', severity: 'moderate' as const });
  } else {
    deficiencies.push({ nutrient: 'Phosphorus', severity: 'adequate' as const });
  }
  
  if (kSufficiency < 0.5) {
    deficiencies.push({ nutrient: 'Potassium', severity: 'severe' as const });
  } else if (kSufficiency < 0.75) {
    deficiencies.push({ nutrient: 'Potassium', severity: 'moderate' as const });
  } else {
    deficiencies.push({ nutrient: 'Potassium', severity: 'adequate' as const });
  }
  
  return {
    score,
    nSufficiency,
    pSufficiency,
    kSufficiency,
    phPenalty,
    organicCBonus,
    deficiencies
  };
}

