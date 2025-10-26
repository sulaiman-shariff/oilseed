# Getting Started with Oilseed Advisor

## 🎉 Your Application is Ready!

The Oilseed Advisor platform has been successfully implemented and is running on your local machine.

## 🚀 Quick Start

### 1. Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

### 2. Test Credentials

#### Farmer Accounts
- **Phone**: `9876543210` (Ramesh Kumar - Hindi)
- **Phone**: `9876543211` (Priya Sharma - Hindi)  
- **Phone**: `9876543212` (Suresh Patel - Gujarati)

#### Stakeholder Accounts
- **Phone**: `9999999999` (Dr. Anjali Verma - English)
- **Phone**: `9999999998` (Rajesh Singh - English)

## 📱 User Flows

### For Farmers

1. **Login**: Click "Login as Farmer" on the landing page
2. **Enter Phone**: Use one of the farmer test credentials
3. **View Fields**: See your field list with health indicators
4. **Field Details**: Click on any field to see:
   - Yield forecast with confidence levels
   - Weather forecast (7 days)
   - Soil health metrics
   - Priority recommendations
   - Growth stage information

### For Stakeholders

1. **Login**: Click "Login as Stakeholder" on the landing page
2. **Enter Phone**: Use one of the stakeholder test credentials
3. **Zone Analysis**: 
   - Select a zone (Jaipur, Bundi, or Kota)
   - View aggregate statistics
   - See health distribution
   - Browse field table
4. **Impact Metrics**: Click "Impact Metrics" to see:
   - Platform performance
   - Success rates by advisory type
   - Farmer testimonials

## 🔧 Development Commands

```bash
# Start development server (already running)
npm run dev

# Generate new seed data
npm run seed

# Generate NDVI time-series
npm run generate-ndvi

# Build for production
npm run build

# Start production server
npm start
```

## 📊 Available Data

The application comes pre-seeded with:
- **10 fields** across 3 districts (Jaipur, Bundi, Kota)
- **3 varieties**: Mustard, Soybean, Groundnut
- **90 days** of market price data
- **Soil health** records for all fields
- **NDVI time-series** (60-90 days per field)
- **10 success stories** from farmers
- **6 government schemes**

## 🌐 API Endpoints

All APIs are accessible at `http://localhost:3000/api/`:

### External Data
- `GET /api/weather?lat=26.9124&lon=75.7873&days=7`
- `GET /api/power?lat=26.9124&lon=75.7873&start=2024-01-01&end=2024-01-31`
- `POST /api/satellite/search` (body: `{bbox: [...], start, end}`)

### Field Data
- `GET /api/fields?userId=1`
- `GET /api/soil?fieldId=1`
- `GET /api/forecast_simple?fieldId=1`
- `GET /api/sensor/1` (SSE stream)

### Market & Analysis
- `GET /api/market?commodity=mustard&forecast=true`
- `GET /api/zones?zone=Jaipur`
- `GET /api/government?userId=1`

## 🎨 Features Implemented

### ✅ Fully Functional
- Mock authentication for both user types
- Field management (view, basic CRUD APIs)
- Yield forecasting with multi-factor analysis
- Weather integration (Open-Meteo)
- Soil health analysis with recommendations
- Market price forecasting
- Government schemes information
- Success stories and impact metrics
- Zone-wise analytics for stakeholders
- Responsive UI with Tailwind CSS

### ⚠️ APIs Ready, UI Pending
- Satellite imagery (STAC API working, viewer not built)
- Real-time sensor charts (SSE working, Chart.js not integrated)
- Interactive maps (field data ready, Leaflet not integrated)
- NDVI time-series charts (data ready, charts not built)
- Market trend charts (forecasting working, charts not built)

## 🔍 Exploring the Code

### Key Directories
```
/app/api/          - All API route handlers
/app/farmer/       - Farmer dashboard pages
/app/stakeholder/  - Stakeholder dashboard pages
/lib/              - Utility functions and analysis logic
/data/             - JSON data files
/scripts/          - Data generation scripts
/translations/     - Language files
```

### Important Files
- `lib/storage.ts` - JSON file operations
- `lib/soilAnalysis.ts` - Soil health calculations
- `lib/weatherAnalysis.ts` - Weather stress assessment
- `lib/marketAnalysis.ts` - Price forecasting
- `lib/growthStages.ts` - Growth stage logic

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Kill the process on port 3000
npx kill-port 3000

# Start again
npm run dev
```

### Data Not Loading
```bash
# Regenerate seed data
npm run seed
npm run generate-ndvi
```

### API Errors
- Check that the dev server is running
- Verify data files exist in `/data` directory
- Check browser console for error messages

## 📚 Next Steps

### To Add Charts (Chart.js)
1. Create `components/shared/TimeSeriesChart.tsx`
2. Use `react-chartjs-2` for rendering
3. Integrate in field detail page for NDVI and sensor data

### To Add Maps (Leaflet)
1. Create `components/farmer/FieldMapClient.tsx`
2. Use `react-leaflet` for map rendering
3. Add `leaflet-draw` for polygon editing
4. Import Leaflet CSS in layout

### To Add Real Database
1. Set up PostgreSQL with PostGIS
2. Create migration scripts
3. Replace `lib/storage.ts` with database queries
4. Update all API routes

### To Deploy
1. Push code to GitHub
2. Connect to Vercel
3. Set up Supabase for database
4. Configure environment variables
5. Deploy!

## 💡 Tips

- **Caching**: External APIs are cached (30 min for weather, 6 hours for satellite)
- **Mock Auth**: User data is stored in localStorage
- **Data Persistence**: JSON files persist between restarts
- **Seed Data**: Run seed scripts anytime to reset data

## 📖 Documentation

- `README.md` - Complete project documentation
- `IMPLEMENTATION_STATUS.md` - Detailed feature status
- `GETTING_STARTED.md` - This file

## 🎯 Key Achievements

✅ **Complete Backend**: All API routes functional
✅ **Dual Dashboards**: Farmer and stakeholder views
✅ **Enhanced Forecasting**: Multi-factor yield prediction
✅ **Market Intelligence**: 30-day price forecasting
✅ **Real API Integration**: Open-Meteo, NASA POWER, STAC
✅ **Multilingual**: 5 language translations ready
✅ **Success Metrics**: Impact tracking and testimonials

## 🚀 Ready to Explore!

Your Oilseed Advisor platform is live and ready to use. Start by logging in as a farmer to see field-level insights, or as a stakeholder to view zone-wide analytics.

**Have fun exploring! 🌾**

