# Quick Start Guide - Oilseed Advisor

## 🚀 Start the Application

### Clean Start (If facing issues)
```powershell
# Kill all Node processes
Get-Process node | Stop-Process -Force

# Remove lock file
Remove-Item ".next\dev\lock" -Force -ErrorAction SilentlyContinue

# Start dev server
npm run dev
```

### Normal Start
```bash
npm run dev
```

## 📍 Access URLs

The application will start on one of these ports (whichever is available):
- http://localhost:3000
- http://localhost:3001
- http://localhost:3002
- http://localhost:3003

**Check the terminal output to see which port is being used!**

## 🎫 Test Credentials

### For Farmers
- **Phone**: 9876543210
- **Phone**: 9876543211
- **Phone**: 9876543212

### For Stakeholders
- **Phone**: 9999999999
- **Phone**: 9999999998

## ✅ Verify Everything is Working

### 1. Landing Page
- Go to the root URL
- Should see hero section with 2 login buttons
- Click "Login as Farmer" or "Login as Stakeholder"

### 2. Farmer Login
1. Enter phone: `9876543210`
2. Click Login
3. You should see your field list
4. Click any field card
5. You should see:
   - Interactive map with field boundary
   - Real-time sensor chart (green line streaming)
   - Yield forecast with recommendations
   - Weather forecast
   - Soil health metrics
   - Government schemes section

### 3. Stakeholder Login
1. Enter phone: `9999999999`
2. Click Login
3. Select a zone (Jaipur, Bundi, or Kota)
4. You should see:
   - Aggregate statistics
   - Zone map with color-coded fields
   - Market trends chart
   - Fields table with health status

## 🔧 Troubleshooting

### Port Already in Use
```powershell
# Find and kill the process
Get-NetTCPConnection -LocalPort 3000 | Select-Object OwningProcess
Stop-Process -Id <PID> -Force

# Or use all available ports
npx kill-port 3000 3001 3002 3003
```

### Lock File Error
```powershell
# Remove lock and restart
Remove-Item ".next\dev\lock" -Force
npm run dev
```

### Clear Everything and Rebuild
```powershell
# Clean start
Remove-Item -Recurse -Force .next
Remove-Item ".next\dev\lock" -Force -ErrorAction SilentlyContinue
Get-Process node | Stop-Process -Force
npm run dev
```

## 📊 Application Status

✅ **All Components Built**
- FieldCard, FieldMapClient, SensorChart
- AdvisoryCard, GovernmentCard
- ZoneMap, MarketTrendsChart

✅ **All APIs Working**
- Weather, Satellite, Soil, Market
- Forecast, Sensor (SSE), Fields, Zones
- Government, Testimonials

✅ **All Pages Working**
- Landing page
- Farmer dashboard
- Field detail (with maps & charts)
- Stakeholder dashboard
- Impact metrics

## 🎯 Features You Can Test

1. **Interactive Maps** - Click on field cards, see Leaflet maps
2. **Real-Time Charts** - Sensor data streams every 2 seconds
3. **Yield Forecasting** - Multi-factor AI predictions
4. **Weather Forecasts** - 7-day Open-Meteo data
5. **Market Intelligence** - Price trends and forecasts
6. **Government Schemes** - PM-KISAN status, subsidies
7. **Zone Analytics** - Stakeholder view with aggregated data

## 🚨 Common Issues

### Can't access localhost
- Check terminal for the actual port number
- Try http://127.0.0.1:<port> instead of localhost

### Sensor chart not showing
- Wait a few seconds for SSE connection
- Should see "Connected" status in green

### Maps not rendering
- Check browser console for errors
- Ensure Leaflet CSS is loading

### Build errors
- Run: `npm run build` to see exact error
- Check TypeScript errors in VS Code

## ✅ Success Indicators

When everything works, you should see:
- ✓ Green "Connected" on sensor chart
- ✓ Map shows field boundaries
- ✓ Charts display data immediately
- ✓ No errors in browser console
- ✓ All API calls return 200 status

**Your Oilseed Advisor is ready! 🌾**

