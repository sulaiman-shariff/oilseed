import { NextResponse } from 'next/server';
import { readJSON } from '@/lib/storage';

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
    const soilData = readJSON<Record<string, any>>('soil.json');
    const fieldsData = readJSON<any[]>('fields.json');
    
    const field = fieldsData.find(f => f.id === fieldId);
    if (!field) {
      return NextResponse.json(
        { error: 'Field not found' },
        { status: 404 }
      );
    }

    const fieldSoil = soilData[fieldId];
    if (!fieldSoil) {
      return NextResponse.json(
        { error: 'Soil data not found for this field' },
        { status: 404 }
      );
    }

    // Mock district-level baseline data
    const districtBaseline = {
      district: field.district,
      n: 180,
      p: 35,
      k: 150,
      ph: 7.2,
      organic_c: 0.45
    };

    return NextResponse.json({
      fieldData: fieldSoil,
      districtBaseline,
      interpretation: {
        n: fieldSoil.n < 150 ? 'Low' : fieldSoil.n < 200 ? 'Medium' : 'High',
        p: fieldSoil.p < 25 ? 'Low' : fieldSoil.p < 50 ? 'Medium' : 'High',
        k: fieldSoil.k < 120 ? 'Low' : fieldSoil.k < 200 ? 'Medium' : 'High',
        ph: fieldSoil.ph < 6.5 ? 'Acidic' : fieldSoil.ph > 7.5 ? 'Alkaline' : 'Neutral',
        organic_c: fieldSoil.organic_c < 0.4 ? 'Low' : fieldSoil.organic_c < 0.6 ? 'Medium' : 'High'
      },
      recommendations: generateSoilRecommendations(fieldSoil, field.variety)
    });
  } catch (error) {
    console.error('Soil API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

function generateSoilRecommendations(soil: any, variety: string): string[] {
  const recommendations = [];

  // Nitrogen recommendations
  if (soil.n < 150) {
    recommendations.push(`Apply ${80 - Math.floor(soil.n / 2)} kg/ha nitrogen in split doses`);
  }

  // Phosphorus recommendations
  if (soil.p < 25) {
    recommendations.push(`Apply ${40 - Math.floor(soil.p / 2)} kg/ha phosphorus before sowing`);
  }

  // Potassium recommendations
  if (soil.k < 120) {
    recommendations.push(`Apply ${60 - Math.floor(soil.k / 3)} kg/ha potassium`);
  }

  // pH recommendations
  if (soil.ph < 6.5) {
    recommendations.push('Apply lime to increase soil pH');
  } else if (soil.ph > 7.5) {
    recommendations.push('Apply gypsum to reduce soil alkalinity');
  }

  // Organic carbon recommendations
  if (soil.organic_c < 0.4) {
    recommendations.push('Incorporate farmyard manure or compost to improve organic matter');
  }

  return recommendations;
}

