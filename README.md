# Oilseed Advisor - Smart Farming Platform

AI-powered agricultural advisory platform for oilseed farmers with real-time monitoring, satellite imagery, and market intelligence.

## Features

### For Farmers
- 🌾 **Field Management**: Add and monitor multiple fields with crop variety and sowing dates
- 🌤️ **Weather Forecasts**: 7-day weather predictions from Open-Meteo
- 🛰️ **Satellite Imagery**: Sentinel-2 satellite images and NDVI analysis
- 🌱 **Soil Health**: NPK levels and fertilizer recommendations
- 📊 **Yield Forecasting**: AI-powered yield predictions with confidence intervals
- 💰 **Market Prices**: Real-time mandi prices with 30-day forecasts
- 📡 **Sensor Monitoring**: Simulated real-time soil moisture and temperature
- 🏛️ **Government Schemes**: PM-KISAN, PMFBY, and other schemes information
- 🌍 **Multilingual**: Hindi, English, Marathi, Gujarati, and Punjabi

### For Stakeholders
- 📊 **Zone Analysis**: Aggregate statistics across districts
- 🗺️ **Field Mapping**: View all fields color-coded by health
- 📈 **Market Trends**: Price trends across multiple commodities
- 🎯 **Impact Metrics**: Platform performance and success stories
- 📋 **Field Reports**: Detailed field-level data and predictions

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Maps**: React-Leaflet + Leaflet
- **Charts**: Chart.js + react-chartjs-2
- **Data Fetching**: SWR
- **Storage**: JSON files (local development)

## External APIs

- **Weather**: Open-Meteo (free, no API key)
- **Agro Data**: NASA POWER API
- **Satellite**: Earth-Search STAC (Sentinel-2)
- **Soil & Market**: Mock data from data.gov.in structure

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
\`\`\`bash
git clone <repository-url>
cd oilseed
\`\`\`

2. Install dependencies:
\`\`\`bash
npm install
\`\`\`

3. Generate seed data:
\`\`\`bash
npm run seed
npm run generate-ndvi
\`\`\`

4. Run the development server:
\`\`\`bash
npm run dev
\`\`\`

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Test Credentials

### Farmer Accounts
- **Phone**: 9876543210 (Ramesh Kumar - Hindi)
- **Phone**: 9876543211 (Priya Sharma - Hindi)
- **Phone**: 9876543212 (Suresh Patel - Gujarati)

### Stakeholder Accounts
- **Phone**: 9999999999 (Dr. Anjali Verma)
- **Phone**: 9999999998 (Rajesh Singh)

## Project Structure

\`\`\`
/app
  /api                    # API routes
    /weather             # Open-Meteo integration
    /satellite/search    # STAC search
    /forecast_simple     # Yield prediction
    /sensor/[fieldId]    # SSE sensor stream
    /fields              # Field CRUD
    /zones               # Zone aggregation
    /government          # Schemes data
    /soil                # Soil health
    /market              # Market prices
  /farmer                # Farmer dashboard
  /stakeholder           # Stakeholder dashboard
/components
  /farmer                # Farmer-specific components
  /stakeholder           # Stakeholder components
  /shared                # Reusable components
/lib
  /storage.ts            # JSON file utilities
  /cache.ts              # In-memory cache
  /mockAuth.ts           # Authentication
  /soilAnalysis.ts       # Soil health calculator
  /weatherAnalysis.ts    # Weather stress assessment
  /marketAnalysis.ts     # Market forecasting
  /growthStages.ts       # Growth stage logic
  /translations.ts       # i18n utilities
/data                    # JSON data files
/scripts
  /seed_data.ts          # Generate seed data
  /generate_synthetic.ts # NDVI time-series generator
/translations            # Language files
\`\`\`

## API Endpoints

### Weather
- `GET /api/weather?lat=&lon=&days=7` - Weather forecast

### Satellite
- `POST /api/satellite/search` - STAC search for Sentinel-2 images
  - Body: `{ bbox: [minx, miny, maxx, maxy], start, end }`

### Soil
- `GET /api/soil?fieldId=` - Soil health data

### Market
- `GET /api/market?commodity=&mandi=&days=30&forecast=true` - Market prices

### Forecast
- `GET /api/forecast_simple?fieldId=` - Yield prediction

### Sensor
- `GET /api/sensor/[fieldId]` - SSE stream (real-time sensor data)

### Fields
- `GET /api/fields?userId=` - List fields
- `POST /api/fields` - Create field
- `PUT /api/fields` - Update field
- `DELETE /api/fields?id=` - Delete field

### Zones
- `GET /api/zones?zone=` - Zone aggregation

### Government
- `GET /api/government?userId=` - Government schemes data

## Enhanced Features

### Rule-Based AI Logic
- **Multi-factor yield prediction**: NDVI (40%), Soil Health (30%), Weather (30%)
- **Growth stage-specific recommendations**: Vegetative, Flowering, Pod Fill, Maturity
- **Confidence intervals**: Based on factor variance
- **Weather stress assessment**: Heat stress, rainfall deficit, drought risk
- **Soil health scoring**: NPK sufficiency ratios, pH impact, organic carbon

### Market Intelligence
- **30-day price forecasting**: Moving average + seasonal adjustment
- **Supply impact analysis**: Bumper crop vs shortage scenarios
- **Optimal selling window**: Best 7-day period to sell
- **Nearby mandi comparison**: Price and distance
- **Trend analysis**: Bullish, bearish, or stable

### Success Stories
- 10 farmer testimonials with before/after yield data
- Revenue impact calculations
- Advisory type that led to success
- Filter by crop and district

### Government Integration
- PM-KISAN payment status and history
- Soil Health Card information
- PMFBY crop insurance details
- Subsidy calculator
- DBT history

## Future Enhancements

- [ ] Real database (PostgreSQL with PostGIS)
- [ ] Real authentication (NextAuth.js)
- [ ] Machine learning models for yield prediction
- [ ] Real IoT sensor integration
- [ ] Mobile app (React Native)
- [ ] Voice interface for advisories
- [ ] WhatsApp bot integration
- [ ] Offline mode support
- [ ] Export reports (PDF)
- [ ] Community forum

## License

MIT

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.

## Support

For support, email support@oilseedadvisor.com or join our Slack channel.
