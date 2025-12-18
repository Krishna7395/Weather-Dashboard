# Installation & Setup Checklist

## Pre-Installation
- [ ] Computer with Node.js 14+ installed
- [ ] npm or yarn package manager
- [ ] Modern web browser (Chrome, Firefox, Safari, Edge)
- [ ] Text editor or IDE (VS Code recommended)
- [ ] Internet connection

## Installation Steps

### Step 1: Project Setup
- [ ] Download or clone the weather-dashboard project
- [ ] Navigate to project directory: `cd weather Dashboard`
- [ ] Open terminal/command prompt in project folder

### Step 2: Dependencies
- [ ] Run: `npm install`
- [ ] Wait for all packages to install
- [ ] Verify no errors in console

### Step 3: Verify Installation
- [ ] Check `node_modules` folder exists
- [ ] Verify `package-lock.json` was created
- [ ] Run: `npm list chart.js` (should show version 4.4.0)

### Step 4: Configuration (Optional)
- [ ] Open `src/config.js`
- [ ] Review default configuration
- [ ] Update if needed:
  - [ ] Temperature units (metric/imperial)
  - [ ] API key (if using OpenWeatherMap)
  - [ ] Default location
  - [ ] Alert thresholds

### Step 5: Start Application
- [ ] Run: `npm start`
- [ ] Wait for server to start
- [ ] Browser should open automatically at `http://localhost:8080`
- [ ] Homepage loads with New York weather

## Verification Tests

### Visual Verification
- [ ] Header displays "Weather Dashboard"
- [ ] Current weather card shows:
  - [ ] Temperature display
  - [ ] Weather icon
  - [ ] Weather description
  - [ ] All 6 metrics (humidity, wind, etc.)
- [ ] Forecast cards display below
- [ ] Charts show data visualizations
- [ ] Alerts section is visible

### Functionality Verification
- [ ] Search functionality:
  - [ ] Type "London" → Search → Weather updates ✓
  - [ ] Type "40.7128,-74.0060" → Search → Works ✓
- [ ] Geolocation:
  - [ ] Click "📍 My Location" → Permission dialog appears ✓
  - [ ] Allow location → Weather updates ✓
- [ ] Alerts:
  - [ ] "Enable notifications" toggle works ✓
  - [ ] Alert threshold dropdown works ✓
- [ ] Charts:
  - [ ] All 4 charts display data ✓
  - [ ] Charts are responsive ✓
- [ ] Auto-refresh:
  - [ ] Last update time shows ✓
  - [ ] Weather updates after 10 minutes ✓

### Browser Console Verification
- [ ] Press F12 to open Developer Tools
- [ ] Go to Console tab
- [ ] Check for errors (should be none or minor warnings only)
- [ ] Look for success messages like:
  - [ ] "Weather Dashboard initialized successfully"
  - [ ] "Charts updated successfully"
  - [ ] "Weather displayed successfully"

## Running Tests

### Setup Tests
- [ ] Run: `npm test`
- [ ] Wait for test suite to complete
- [ ] All tests should pass (show "✓" marks)
- [ ] Verify test count (should be 30+ tests)

### Test Coverage
- [ ] Run: `npm run test:coverage`
- [ ] Review coverage report
- [ ] All major functions should have >80% coverage

## Responsive Design Verification

### Desktop (1200px+)
- [ ] Open developer tools (F12)
- [ ] Toggle device toolbar
- [ ] Select "Desktop"
- [ ] Verify layout looks good:
  - [ ] Search bar full width
  - [ ] Weather card properly formatted
  - [ ] 4 charts in 2x2 grid
  - [ ] Forecast cards in row

### Tablet (768px+)
- [ ] Select "iPad" or similar
- [ ] Verify responsive layout:
  - [ ] Components stack appropriately
  - [ ] Text remains readable
  - [ ] Touch targets are 48px+

### Mobile (480px+)
- [ ] Select "iPhone" or similar
- [ ] Verify mobile layout:
  - [ ] Single column layout
  - [ ] Full-width components
  - [ ] Touch-friendly buttons
  - [ ] Readable font sizes

### Extra Small (<480px)
- [ ] Manually resize to <360px width
- [ ] Verify usability:
  - [ ] No horizontal scroll
  - [ ] All text visible
  - [ ] Buttons still clickable

## Performance Verification

### Load Time
- [ ] Open DevTools → Network tab
- [ ] Hard refresh (Ctrl+Shift+R)
- [ ] Check metrics:
  - [ ] Page load: < 3 seconds
  - [ ] DOM content: < 2 seconds

### API Performance
- [ ] DevTools → Network tab
- [ ] Filter by "fetch/XHR"
- [ ] Check API calls:
  - [ ] open-meteo API response: < 2 sec
  - [ ] No failed requests

### Chart Performance
- [ ] Open DevTools → Performance tab
- [ ] Record while scrolling to charts
- [ ] Check FPS (should be 60 FPS)
- [ ] No janky animations

## Features Verification

### Search Features
- [ ] City search (e.g., "Tokyo")
- [ ] Coordinate search (e.g., "35.6762,139.6503")
- [ ] Current location search
- [ ] Search history (last location remembered)

### Weather Display
- [ ] Current temperature shown
- [ ] Feels-like temperature shown
- [ ] All 6 metrics displayed:
  - [ ] Humidity
  - [ ] Wind Speed
  - [ ] Pressure
  - [ ] Visibility
  - [ ] UV Index
  - [ ] Precipitation

### Charts
- [ ] Temperature chart displays
- [ ] Humidity chart displays
- [ ] Wind speed chart displays
- [ ] Precipitation chart displays
- [ ] Charts are responsive

### Forecast
- [ ] 5-day forecast cards visible
- [ ] Each card shows:
  - [ ] Date
  - [ ] Max/min temperatures
  - [ ] Weather description
  - [ ] Precipitation amount

### Alerts
- [ ] Alert system initializes
- [ ] Can enable/disable notifications
- [ ] Can change alert severity level
- [ ] Preferences are saved

## Common Issues & Fixes

### "Module not found" Error
```
Solution: Run npm install again
```
- [ ] Delete `node_modules` folder
- [ ] Delete `package-lock.json`
- [ ] Run: `npm install`
- [ ] Try again

### Charts Not Showing
```
Solution: Check Chart.js is loaded
```
- [ ] Open DevTools → Network tab
- [ ] Look for "chart.js" file in requests
- [ ] Should show status 200
- [ ] If missing, run: `npm install chart.js`

### Geolocation Not Working
```
Solution: Check browser permissions
```
- [ ] Click lock icon in address bar
- [ ] Find "Location"
- [ ] Change to "Allow"
- [ ] Reload page and try again

### Weather Data Not Updating
```
Solution: Check API connection
```
- [ ] Open DevTools → Network tab
- [ ] Search for a city
- [ ] Look for open-meteo API call
- [ ] Check response status (should be 200)

## Post-Installation

### Recommended Next Steps
1. [ ] Read QUICKSTART.md for basic usage
2. [ ] Review README.md for detailed features
3. [ ] Check API_REFERENCE.md for API details
4. [ ] Explore code in `src/` folder
5. [ ] Modify configuration to your preference
6. [ ] Try different locations

### Optional Enhancements
- [ ] Set up OpenWeatherMap API (see config.js)
- [ ] Customize alert thresholds
- [ ] Modify color scheme in styles.css
- [ ] Add more cities to default search
- [ ] Extend with additional features

### Development Tips
- [ ] Keep DevTools open for debugging
- [ ] Check console logs for insights
- [ ] Use `npm test` for code validation
- [ ] Modify config.js for quick changes
- [ ] Use browser DevTools for styling changes

## Success Criteria

Your installation is successful if:

✅ **All of the following are true:**
- [ ] Project installs without errors
- [ ] `npm start` launches the application
- [ ] Browser opens to http://localhost:8080
- [ ] Weather data loads for default location
- [ ] Search functionality works
- [ ] All charts display correctly
- [ ] Responsive design works on all device sizes
- [ ] `npm test` runs all tests successfully
- [ ] No critical errors in console
- [ ] Auto-refresh works (shows updated time)

## Getting Help

### Troubleshooting Resources
1. **QUICKSTART.md**: Quick fixes for common issues
2. **README.md**: Comprehensive documentation
3. **API_REFERENCE.md**: API integration details
4. **Browser Console**: Press F12 for error messages
5. **Network Tab**: Check API calls and responses

### Next Steps If Issues Occur
1. Check console for error messages
2. Review troubleshooting section
3. Clear cache: `localStorage.clear()`
4. Hard refresh: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
5. Restart npm: `npm start`

## Sign-Off Checklist

Once everything is verified, check off:
- [ ] Installation complete without errors
- [ ] Application loads and displays correctly
- [ ] All features tested and working
- [ ] Responsive design verified
- [ ] Performance acceptable
- [ ] Tests all passing
- [ ] Documentation reviewed
- [ ] Ready to use/deploy

---

**Congratulations! Your Weather Dashboard is ready to use! 🎉**

For any questions or issues, refer to the documentation files included with the project.

**Last Updated**: December 2024
