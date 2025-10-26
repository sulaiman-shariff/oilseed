import { writeJSON } from '../lib/storage';

// Generate seed data for the application

interface User {
  id: string;
  phone: string;
  name: string;
  role: 'farmer' | 'stakeholder';
  language: string;
}

interface Field {
  id: string;
  userId: string;
  name: string;
  variety: 'mustard' | 'soybean' | 'groundnut';
  sowDate: string;
  area: number;
  polygon: any;
  state: string;
  district: string;
  lat: number;
  lon: number;
}

interface SoilRecord {
  fieldId: string;
  n: number;
  p: number;
  k: number;
  ph: number;
  organic_c: number;
  source: string;
  ts: string;
}

interface MarketPrice {
  commodity: string;
  mandi: string;
  date: string;
  price: number;
}

// District coordinates (Rajasthan)
const districts = {
  Jaipur: { lat: 26.9124, lon: 75.7873 },
  Bundi: { lat: 25.4305, lon: 75.6499 },
  Kota: { lat: 25.2138, lon: 75.8648 }
};

// Generate random polygon around a center point
function generatePolygon(lat: number, lon: number, vertices: number = 5): any {
  const points = [];
  const radius = 0.01; // ~1km
  
  for (let i = 0; i < vertices; i++) {
    const angle = (i / vertices) * 2 * Math.PI;
    const r = radius * (0.8 + Math.random() * 0.4);
    points.push([
      lon + r * Math.cos(angle),
      lat + r * Math.sin(angle)
    ]);
  }
  
  // Close the polygon
  points.push(points[0]);
  
  return {
    type: 'Polygon',
    coordinates: [points]
  };
}

// Generate users
const users: User[] = [
  { id: '1', phone: '9876543210', name: 'Ramesh Kumar', role: 'farmer', language: 'hi' },
  { id: '2', phone: '9876543211', name: 'Priya Sharma', role: 'farmer', language: 'hi' },
  { id: '3', phone: '9876543212', name: 'Suresh Patel', role: 'farmer', language: 'gu' },
  { id: '4', phone: '9999999999', name: 'Dr. Anjali Verma', role: 'stakeholder', language: 'en' },
  { id: '5', phone: '9999999998', name: 'Rajesh Singh', role: 'stakeholder', language: 'en' }
];

// Generate fields
const fields: Field[] = [];
const varieties: ('mustard' | 'soybean' | 'groundnut')[] = ['mustard', 'soybean', 'groundnut'];
const districtNames = Object.keys(districts) as (keyof typeof districts)[];
let fieldId = 1;

for (let i = 0; i < 10; i++) {
  const userId = String((i % 3) + 1); // Assign to first 3 farmers
  const district = districtNames[i % 3];
  const coords = districts[district];
  const variety = varieties[i % 3];
  
  // Random sow date in Oct-Nov 2024
  const sowDate = new Date(2024, 9 + Math.floor(i / 5), 10 + (i * 3) % 20);
  
  fields.push({
    id: String(fieldId++),
    userId,
    name: `Field ${i + 1}`,
    variety,
    sowDate: sowDate.toISOString().split('T')[0],
    area: 2 + Math.random() * 8, // 2-10 hectares
    polygon: generatePolygon(coords.lat + (Math.random() - 0.5) * 0.1, coords.lon + (Math.random() - 0.5) * 0.1),
    state: 'Rajasthan',
    district,
    lat: coords.lat + (Math.random() - 0.5) * 0.1,
    lon: coords.lon + (Math.random() - 0.5) * 0.1
  });
}

// Generate soil records
const soilRecords: Record<string, SoilRecord> = {};

fields.forEach(field => {
  soilRecords[field.id] = {
    fieldId: field.id,
    n: 150 + Math.random() * 100, // 150-250 kg/ha
    p: 20 + Math.random() * 40, // 20-60 kg/ha
    k: 100 + Math.random() * 150, // 100-250 kg/ha
    ph: 6.0 + Math.random() * 2.0, // 6.0-8.0
    organic_c: 0.3 + Math.random() * 0.5, // 0.3-0.8%
    source: 'Soil Health Card',
    ts: new Date(2024, 2, 15).toISOString() // March 2024
  };
});

// Generate market prices (last 90 days)
const marketPrices: Record<string, MarketPrice[]> = {
  mustard: [],
  soybean: [],
  groundnut: []
};

const mandis = ['Jaipur Mandi', 'Bundi Mandi', 'Kota Mandi'];
const basePrices = { mustard: 5500, soybean: 4200, groundnut: 5800 };

Object.keys(basePrices).forEach(commodity => {
  mandis.forEach(mandi => {
    const basePrice = basePrices[commodity as keyof typeof basePrices];
    
    for (let day = 90; day >= 0; day--) {
      const date = new Date();
      date.setDate(date.getDate() - day);
      
      // Add seasonal trend and random variation
      const seasonalFactor = 1 + Math.sin(day / 30) * 0.1;
      const randomFactor = 1 + (Math.random() - 0.5) * 0.05;
      const price = Math.round(basePrice * seasonalFactor * randomFactor);
      
      marketPrices[commodity].push({
        commodity,
        mandi,
        date: date.toISOString().split('T')[0],
        price
      });
    }
  });
});

// Generate testimonials
const testimonials = [
  {
    id: 1,
    farmerName: 'Ramesh Kumar',
    location: 'Jaipur, Rajasthan',
    crop: 'Mustard',
    beforeYield: 800,
    afterYield: 1080,
    improvement: 35,
    revenueGain: 8400,
    advisory: 'Followed irrigation schedule and top-dressed nitrogen',
    season: 'Rabi 2024',
    testimonial: 'The app\'s recommendations helped me increase my yield significantly'
  },
  {
    id: 2,
    farmerName: 'Suresh Patel',
    location: 'Bundi, Rajasthan',
    crop: 'Soybean',
    beforeYield: 1200,
    afterYield: 1680,
    improvement: 40,
    revenueGain: 12000,
    advisory: 'Applied phosphorus during flowering stage',
    season: 'Kharif 2024',
    testimonial: 'Weather alerts saved my crop from heat stress'
  },
  {
    id: 3,
    farmerName: 'Priya Sharma',
    location: 'Kota, Rajasthan',
    crop: 'Groundnut',
    beforeYield: 1500,
    afterYield: 1950,
    improvement: 30,
    revenueGain: 15000,
    advisory: 'Timely pest scouting and calcium application',
    season: 'Kharif 2024',
    testimonial: 'Market price forecasts helped me sell at the right time'
  },
  {
    id: 4,
    farmerName: 'Mohan Lal',
    location: 'Jaipur, Rajasthan',
    crop: 'Mustard',
    beforeYield: 900,
    afterYield: 1260,
    improvement: 40,
    revenueGain: 10800,
    advisory: 'Soil health recommendations improved crop vigor',
    season: 'Rabi 2024',
    testimonial: 'Satellite imagery helped identify problem areas early'
  },
  {
    id: 5,
    farmerName: 'Lakshmi Devi',
    location: 'Bundi, Rajasthan',
    crop: 'Soybean',
    beforeYield: 1100,
    afterYield: 1540,
    improvement: 40,
    revenueGain: 11000,
    advisory: 'Irrigation timing based on soil moisture sensors',
    season: 'Kharif 2024',
    testimonial: 'Real-time sensor data prevented water stress'
  },
  {
    id: 6,
    farmerName: 'Vijay Singh',
    location: 'Kota, Rajasthan',
    crop: 'Groundnut',
    beforeYield: 1600,
    afterYield: 2080,
    improvement: 30,
    revenueGain: 16000,
    advisory: 'Followed growth stage-specific recommendations',
    season: 'Kharif 2024',
    testimonial: 'Government scheme information was very helpful'
  },
  {
    id: 7,
    farmerName: 'Anita Kumari',
    location: 'Jaipur, Rajasthan',
    crop: 'Mustard',
    beforeYield: 850,
    afterYield: 1190,
    improvement: 40,
    revenueGain: 10200,
    advisory: 'Pest management based on weather forecasts',
    season: 'Rabi 2024',
    testimonial: 'Advisory in Hindi made it easy to understand'
  },
  {
    id: 8,
    farmerName: 'Ravi Sharma',
    location: 'Bundi, Rajasthan',
    crop: 'Soybean',
    beforeYield: 1300,
    afterYield: 1690,
    improvement: 30,
    revenueGain: 9750,
    advisory: 'Optimized fertilizer application based on soil test',
    season: 'Kharif 2024',
    testimonial: 'Saved money on unnecessary fertilizer'
  },
  {
    id: 9,
    farmerName: 'Geeta Devi',
    location: 'Kota, Rajasthan',
    crop: 'Groundnut',
    beforeYield: 1400,
    afterYield: 1890,
    improvement: 35,
    revenueGain: 16380,
    advisory: 'Harvest timing based on weather and market prices',
    season: 'Kharif 2024',
    testimonial: 'Got better price by timing my harvest correctly'
  },
  {
    id: 10,
    farmerName: 'Dinesh Kumar',
    location: 'Jaipur, Rajasthan',
    crop: 'Mustard',
    beforeYield: 750,
    afterYield: 1050,
    improvement: 40,
    revenueGain: 9000,
    advisory: 'Improved soil health with organic carbon management',
    season: 'Rabi 2024',
    testimonial: 'Long-term soil improvement recommendations are excellent'
  }
];

// Generate government schemes
const schemes = [
  {
    id: 'pm-kisan',
    name: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
    description: 'Income support of ₹6,000 per year to all farmer families',
    eligibility: 'All landholding farmer families',
    benefits: '₹2,000 per installment, 3 times a year',
    applicationProcess: 'Online through PM-KISAN portal or CSC',
    contactInfo: 'pmkisan-ict@gov.in, 155261'
  },
  {
    id: 'pmfby',
    name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    description: 'Crop insurance scheme providing financial support to farmers',
    eligibility: 'All farmers including sharecroppers and tenant farmers',
    benefits: 'Coverage against crop loss due to natural calamities',
    applicationProcess: 'Through banks, CSCs, or insurance company agents',
    contactInfo: 'pmfby@gov.in, 1800-180-1551'
  },
  {
    id: 'nom',
    name: 'National Oilseeds Mission',
    description: 'Increase production and productivity of oilseeds',
    eligibility: 'Farmers growing oilseed crops',
    benefits: 'Subsidy on seeds, equipment, and technical support',
    applicationProcess: 'Through state agriculture department',
    contactInfo: 'Contact district agriculture office'
  },
  {
    id: 'pm-kusum',
    name: 'PM-KUSUM',
    description: 'Solar pump and grid-connected solar power for farmers',
    eligibility: 'All farmers',
    benefits: 'Subsidy on solar pumps and panels',
    applicationProcess: 'Through state nodal agency',
    contactInfo: 'Contact state renewable energy department'
  },
  {
    id: 'kcc',
    name: 'Kisan Credit Card (KCC)',
    description: 'Credit facility for farmers at subsidized interest rates',
    eligibility: 'All farmers with land records',
    benefits: 'Credit up to ₹3 lakh at 4% interest',
    applicationProcess: 'Through banks',
    contactInfo: 'Visit nearest bank branch'
  },
  {
    id: 'shc',
    name: 'Soil Health Card Scheme',
    description: 'Free soil testing and health card for farmers',
    eligibility: 'All farmers',
    benefits: 'Soil test report with fertilizer recommendations',
    applicationProcess: 'Through agriculture department or soil testing labs',
    contactInfo: 'Contact district agriculture office'
  }
];

// Write all data to JSON files
console.log('Seeding data...');

writeJSON('users.json', users);
console.log(`✓ Created ${users.length} users`);

writeJSON('fields.json', fields);
console.log(`✓ Created ${fields.length} fields`);

writeJSON('soil.json', soilRecords);
console.log(`✓ Created ${Object.keys(soilRecords).length} soil records`);

writeJSON('market.json', marketPrices);
console.log(`✓ Created market prices for ${Object.keys(marketPrices).length} commodities`);

writeJSON('testimonials.json', testimonials);
console.log(`✓ Created ${testimonials.length} testimonials`);

writeJSON('schemes.json', schemes);
console.log(`✓ Created ${schemes.length} government schemes`);

console.log('\n✅ Seed data created successfully!');

