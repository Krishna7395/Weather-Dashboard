# Quick Start Guide - Weather Dashboard

## ⚡ 5-Minute Setup

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Start the Application
```bash
npm start
```

This will:
- Start a local server on port 8080
- Open the dashboard in your default browser
- Load default weather for New York

### Step 3: Start Using!
- Type a city name to search
- Click "📍 My Location" for your current weather
- View charts and forecasts
- Check weather alerts

## 🎯 Basic Features at a Glance

| Feature | How to Use |
|---------|-----------|
| **Search** | Type city name + Press Enter or click Search |
| **Coordinates** | Enter as: `40.7128,-74.0060` then search |
| **Location** | Click 📍 button for automatic location |
| **Charts** | Scroll down to see hourly/daily trends |
| **Alerts** | Check "Enable notifications" toggle |
| **Refresh** | Wait 10 min or search new location |

## 📊 Understanding the Dashboard

### Current Weather Section
- Large temperature display
- Weather description and icon
- 6 weather metrics (humidity, wind, pressure, etc.)

### Charts (Scroll Down)
- **Temperature**: 24-hour trend
- **Humidity/Pressure**: Dual-axis chart
- **Wind Speed**: Hourly forecast
- **Precipitation**: 5-day prediction

### Forecast Cards
- Next 5 days
- Max/min temperatures
- Weather conditions
- Rainfall prediction

### Alerts Section
- Active weather warnings
- Customizable severity levels
- Browser notifications

## 🔧 Quick Configuration

### Change Temperature Unit
Edit `src/config.js`:
```javascript
UNITS: 'imperial'  // For Fahrenheit
```

### Disable Auto-Refresh
Edit `src/config.js`:
```javascript
AUTO_UPDATE_INTERVAL: 0  // Disable auto-update
```

### Change Alert Sensitivity
In the app:
- Open "Alert Settings"
- Select: Moderate / Severe / Extreme
- Preferences save automatically

## 🧪 Running Tests

```bash
# Run all tests
npm test

# Watch mode (auto-rerun on changes)
npm run test:watch

# Coverage report
npm run test:coverage
```

## 🌐 API Information

**Default API**: Open-Meteo (Free, No key needed)
- Global weather data
- Hourly and daily forecasts
- No API key required
- 10,000 requests/day free limit

**Alternative**: OpenWeatherMap (Optional)
- Requires API key from openweathermap.org
- More detailed data
- Edit `src/config.js` to use

## 📱 Device Support

✓ Desktop (1200px+)
✓ Tablet (768px+)
✓ Mobile (480px+)
✓ Extra Small (<480px)

All with touch-friendly interface

## 🐛 Troubleshooting

### Dashboard won't load?
```bash
# Clear cache and reload
npm start

# Or manually in browser:
F12 → Console → localStorage.clear()
```

### Geolocation not working?
- Allow location permission
- Must be HTTPS (or localhost)
- Try city search instead

### Charts not showing?
- Clear cache: `localStorage.clear()`
- Check browser console: `F12`
- Reload page: `F5`

## 📚 Full Documentation

See `README.md` for:
- Complete feature list
- Architecture overview
- API integration details
- Performance optimization
- Advanced configuration
- Contributing guidelines

## 💡 Pro Tips

1. **Bookmark locations**: Auto-saved in browser
2. **Pin frequently-used cities**: Use search history
3. **Check alerts before travel**: Review weather warnings
4. **Monitor trends**: Use charts for planning
5. **Grant notifications**: Better awareness of alerts

## 🚀 Next Steps

1. Explore the dashboard UI
2. Try different locations
3. Check the charts
4. Review alert system
5. Read full README.md for advanced features

## 📞 Support

- **Issues?** Check browser console (F12)
- **Questions?** See README.md documentation
- **Bugs?** Open GitHub issue with details

---

**Happy Weather Tracking! 🌤️**

Version 1.0.0 | Last Updated: December 2024
