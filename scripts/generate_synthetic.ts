import { readJSON, writeJSON } from '../lib/storage';

// Generate synthetic NDVI time-series data for each field

interface Field {
  id: string;
  sowDate: string;
  variety: string;
}

interface NDVITimeSeries {
  fieldId: string;
  data: Array<{
    date: string;
    ndvi: number;
    daysAfterSowing: number;
  }>;
}

// Sigmoid growth function
function sigmoid(x: number, midpoint: number, steepness: number): number {
  return 1 / (1 + Math.exp(-steepness * (x - midpoint)));
}

// Generate NDVI curve for a field
function generateNDVICurve(field: Field, days: number = 90): NDVITimeSeries {
  const sowDate = new Date(field.sowDate);
  const data = [];
  
  // Variety-specific parameters
  const params: Record<string, { min: number; max: number; midpoint: number; steepness: number }> = {
    mustard: { min: 0.2, max: 0.8, midpoint: 35, steepness: 0.15 },
    soybean: { min: 0.25, max: 0.85, midpoint: 40, steepness: 0.12 },
    groundnut: { min: 0.2, max: 0.8, midpoint: 45, steepness: 0.1 }
  };
  
  const p = params[field.variety] || params.mustard;
  
  for (let day = 0; day < days; day++) {
    const date = new Date(sowDate);
    date.setDate(date.getDate() + day);
    
    // Base NDVI from sigmoid curve
    const baseNDVI = p.min + (p.max - p.min) * sigmoid(day, p.midpoint, p.steepness);
    
    // Add some noise (±5%)
    const noise = (Math.random() - 0.5) * 0.1;
    
    // Add seasonal variation (simulating weather effects)
    const seasonalVariation = Math.sin(day / 10) * 0.05;
    
    // Decline phase after maturity (after ~70 days)
    let declineFactor = 1.0;
    if (day > 70) {
      declineFactor = 1 - ((day - 70) / 40) * 0.3; // Gradual decline
    }
    
    const ndvi = Math.max(0.1, Math.min(0.95, (baseNDVI + noise + seasonalVariation) * declineFactor));
    
    data.push({
      date: date.toISOString().split('T')[0],
      ndvi: Number(ndvi.toFixed(3)),
      daysAfterSowing: day
    });
  }
  
  return {
    fieldId: field.id,
    data
  };
}

// Main function
async function generateAllNDVI() {
  console.log('Generating NDVI time-series data...');
  
  const fields = readJSON<Field[]>('fields.json');
  const ndviData: NDVITimeSeries[] = [];
  
  for (const field of fields) {
    const timeSeries = generateNDVICurve(field);
    ndviData.push(timeSeries);
    console.log(`✓ Generated NDVI data for field ${field.id}`);
  }
  
  writeJSON('ndvi_timeseries.json', ndviData);
  console.log(`\n✅ Generated NDVI data for ${ndviData.length} fields`);
}

generateAllNDVI().catch(console.error);

