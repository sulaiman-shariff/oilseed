import { NextResponse } from 'next/server';
import { readJSON } from '@/lib/storage';
import { calculateSoilHealth } from '@/lib/soilAnalysis';
import { assessWeatherStress } from '@/lib/weatherAnalysis';
import { getCurrentGrowthStage, getOptimalNDVI } from '@/lib/growthStages';

const BASE_YIELDS = {
  mustard: 1200,
  soybean: 1800,
  groundnut: 2200
};

export async function GET(request: Request) {
  const url = new URL(request.url);
  const fieldId = url.searchParams.get('fieldId');

  if (!fieldId) {
    return NextResponse.json(
      { error: 'fieldId parameter is required' },
      { status: 400 }
    );
  }

  try {
    // Load field data
    const fields = readJSON<any[]>('fields.json');
    const field = fields.find(f => f.id === fieldId);
    
    if (!field) {
      return NextResponse.json(
        { error: 'Field not found' },
        { status: 404 }
      );
    }

    // Load soil data
    const soilData = readJSON<Record<string, any>>('soil.json');
    const soil = soilData[fieldId];

    // Load NDVI data
    const ndviData = readJSON<any[]>('ndvi_timeseries.json');
    const fieldNDVI = ndviData.find(n => n.fieldId === fieldId);

    // Get current growth stage
    const stageInfo = getCurrentGrowthStage(field.sowDate, field.variety);
    const optimalNDVI = getOptimalNDVI(stageInfo.stage, field.variety);

    // Calculate NDVI score
    let ndviScore = 0.7; // Default
    if (fieldNDVI && fieldNDVI.data.length > 0) {
      const latestNDVI = fieldNDVI.data[fieldNDVI.data.length - 1].ndvi;
      ndviScore = Math.min(latestNDVI / optimalNDVI, 1.0);
    }

    // Calculate soil health score
    let soilScore = 0.7; // Default
    if (soil) {
      const soilHealth = calculateSoilHealth(soil, field.variety);
      soilScore = soilHealth.score;
    }

    // Fetch weather data and calculate weather stress
    let weatherScore = 0.8; // Default (assume moderate conditions)
    try {
      const weatherResponse = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/weather?lat=${field.lat}&lon=${field.lon}&days=14`
      );
      
      if (weatherResponse.ok) {
        const weatherData = await weatherResponse.json();
        const weatherStress = assessWeatherStress(weatherData.daily, field);
        weatherScore = weatherStress.score;
      }
    } catch (error) {
      console.error('Failed to fetch weather for forecast:', error);
    }

    // Calculate weighted prediction
    const baseYield = BASE_YIELDS[field.variety as keyof typeof BASE_YIELDS] || 1500;
    const predictedYield = Math.round(
      baseYield * (ndviScore * 0.4 + soilScore * 0.3 + weatherScore * 0.3)
    );

    const potentialYield = Math.round(baseYield * 1.2); // 120% of base is potential
    const percentOfPotential = Math.round((predictedYield / potentialYield) * 100);

    // Calculate confidence based on variance
    const scores = [ndviScore, soilScore, weatherScore];
    const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
    const variance = scores.reduce((sum, score) => sum + Math.pow(score - mean, 2), 0) / scores.length;
    const confidenceValue = Math.min(1 - variance, 0.95);
    
    let confidence: 'high' | 'medium' | 'low' = 'medium';
    if (confidenceValue > 0.8) confidence = 'high';
    if (confidenceValue < 0.6) confidence = 'low';

    // Confidence interval (±10% for high, ±20% for medium, ±30% for low)
    const intervalPercent = confidence === 'high' ? 0.1 : confidence === 'medium' ? 0.2 : 0.3;
    const confidenceInterval = {
      lower: Math.round(predictedYield * (1 - intervalPercent)),
      upper: Math.round(predictedYield * (1 + intervalPercent))
    };

    // Generate recommendations
    const recommendations = generateRecommendations(
      ndviScore,
      soilScore,
      weatherScore,
      soil,
      stageInfo.stage,
      field.variety
    );

    return NextResponse.json({
      fieldId,
      variety: field.variety,
      baseYieldKgPerHa: baseYield,
      predictedYieldKgPerHa: predictedYield,
      potentialYieldKgPerHa: potentialYield,
      percentOfPotential,
      confidence,
      confidenceInterval,
      factors: {
        ndvi: Number(ndviScore.toFixed(2)),
        soil: Number(soilScore.toFixed(2)),
        weather: Number(weatherScore.toFixed(2))
      },
      growthStage: stageInfo.stage,
      daysAfterSowing: stageInfo.daysAfterSowing,
      recommendations
    });
  } catch (error) {
    console.error('Forecast API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

function generateRecommendations(
  ndviScore: number,
  soilScore: number,
  weatherScore: number,
  soil: any,
  growthStage: string,
  variety: string
): Array<{ action: string; reason: string; priority: 'high' | 'medium' | 'low' }> {
  const recommendations = [];

  // NDVI-based recommendations
  if (ndviScore < 0.6) {
    recommendations.push({
      action: 'Scout for pests and diseases',
      reason: 'NDVI indicates crop stress or poor growth',
      priority: 'high' as const
    });
  }

  // Soil-based recommendations
  if (soil) {
    if (soil.n < 150) {
      recommendations.push({
        action: 'Apply nitrogen top dressing',
        reason: `Soil nitrogen is low (${Math.round(soil.n)} kg/ha)`,
        priority: 'high' as const
      });
    }

    if (soil.p < 25 && growthStage === 'flowering') {
      recommendations.push({
        action: 'Apply phosphorus fertilizer',
        reason: 'Low phosphorus during critical flowering stage',
        priority: 'high' as const
      });
    }

    if (soil.k < 120 && growthStage === 'podFill') {
      recommendations.push({
        action: 'Apply potassium fertilizer',
        reason: 'Potassium critical for pod development',
        priority: 'high' as const
      });
    }
  }

  // Weather-based recommendations
  if (weatherScore < 0.7) {
    recommendations.push({
      action: 'Increase irrigation frequency',
      reason: 'Weather stress detected (heat or drought)',
      priority: 'high' as const
    });
  }

  // Growth stage-specific recommendations
  if (growthStage === 'flowering') {
    recommendations.push({
      action: 'Ensure adequate moisture',
      reason: 'Critical flowering stage - avoid water stress',
      priority: 'high' as const
    });
  }

  if (growthStage === 'maturity' && ndviScore > 0.7) {
    recommendations.push({
      action: 'Plan harvest timing',
      reason: 'Crop approaching maturity - monitor weather for harvest',
      priority: 'medium' as const
    });
  }

  // Variety-specific recommendations
  if (variety === 'groundnut' && growthStage === 'podFill') {
    recommendations.push({
      action: 'Apply gypsum if not done',
      reason: 'Calcium critical for groundnut pod filling',
      priority: 'medium' as const
    });
  }

  // Sort by priority and return top 5
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  return recommendations
    .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])
    .slice(0, 5);
}

