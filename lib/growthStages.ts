export type GrowthStage = 'vegetative' | 'flowering' | 'podFill' | 'maturity';
export type Variety = 'mustard' | 'soybean' | 'groundnut';

export interface StageInfo {
  stage: GrowthStage;
  daysAfterSowing: number;
  daysInStage: number;
  recommendations: string[];
}

// Growth stage durations (days)
const STAGE_DURATIONS: Record<Variety, Record<GrowthStage, number>> = {
  mustard: {
    vegetative: 30,
    flowering: 30,
    podFill: 30,
    maturity: 20
  },
  soybean: {
    vegetative: 40,
    flowering: 30,
    podFill: 30,
    maturity: 20
  },
  groundnut: {
    vegetative: 35,
    flowering: 30,
    podFill: 45,
    maturity: 20
  }
};

// Stage-specific recommendations
const STAGE_RECOMMENDATIONS: Record<GrowthStage, Record<string, string[]>> = {
  vegetative: {
    general: [
      'Ensure adequate nitrogen availability',
      'Maintain soil moisture at 70-80% field capacity',
      'Monitor for early pest infestation'
    ],
    mustard: ['Apply first split of nitrogen'],
    soybean: ['Ensure good nodulation for nitrogen fixation'],
    groundnut: ['Earth up around plants for peg penetration']
  },
  flowering: {
    general: [
      'Critical period - avoid water stress',
      'Apply phosphorus for flower development',
      'Monitor temperature stress (>35°C harmful)'
    ],
    mustard: ['Apply second split of nitrogen', 'Ensure adequate boron'],
    soybean: ['Maintain consistent moisture', 'Monitor for pod borer'],
    groundnut: ['Ensure calcium availability', 'Gypsum application recommended']
  },
  podFill: {
    general: [
      'Maintain adequate soil moisture',
      'Apply potassium for pod development',
      'Monitor for late-season pests'
    ],
    mustard: ['Avoid water logging', 'Monitor for aphids'],
    soybean: ['Ensure adequate water for seed filling'],
    groundnut: ['Critical water requirement period', 'Monitor for leaf spot diseases']
  },
  maturity: {
    general: [
      'Reduce irrigation gradually',
      'Monitor for harvest readiness',
      'Plan harvest timing based on weather'
    ],
    mustard: ['Harvest when 75% pods turn brown'],
    soybean: ['Harvest when leaves drop and pods rattle'],
    groundnut: ['Check pod maturity by sampling', 'Harvest in dry weather']
  }
};

export function getCurrentGrowthStage(sowDate: string, variety: Variety): StageInfo {
  const sow = new Date(sowDate);
  const now = new Date();
  const daysAfterSowing = Math.floor((now.getTime() - sow.getTime()) / (1000 * 60 * 60 * 24));
  
  const durations = STAGE_DURATIONS[variety];
  let cumulativeDays = 0;
  let currentStage: GrowthStage = 'vegetative';
  let daysInStage = daysAfterSowing;
  
  for (const [stage, duration] of Object.entries(durations) as [GrowthStage, number][]) {
    if (daysAfterSowing < cumulativeDays + duration) {
      currentStage = stage;
      daysInStage = daysAfterSowing - cumulativeDays;
      break;
    }
    cumulativeDays += duration;
  }
  
  // Get recommendations
  const generalRecs = STAGE_RECOMMENDATIONS[currentStage].general;
  const varietyRecs = STAGE_RECOMMENDATIONS[currentStage][variety] || [];
  const recommendations = [...generalRecs, ...varietyRecs];
  
  return {
    stage: currentStage,
    daysAfterSowing,
    daysInStage,
    recommendations
  };
}

export function getOptimalNDVI(stage: GrowthStage, variety: Variety): number {
  // Optimal NDVI values by growth stage
  const optimalValues: Record<Variety, Record<GrowthStage, number>> = {
    mustard: {
      vegetative: 0.6,
      flowering: 0.75,
      podFill: 0.8,
      maturity: 0.65
    },
    soybean: {
      vegetative: 0.65,
      flowering: 0.8,
      podFill: 0.85,
      maturity: 0.7
    },
    groundnut: {
      vegetative: 0.6,
      flowering: 0.75,
      podFill: 0.8,
      maturity: 0.65
    }
  };
  
  return optimalValues[variety][stage];
}

