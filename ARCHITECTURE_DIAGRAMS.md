# Weather Dashboard - Visual Guides

## 🎨 Project Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     WEATHER DASHBOARD APP                       │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │                    USER INTERFACE                          │ │
│  │  (HTML5 Structure + CSS3 Styling + Responsive Design)    │ │
│  │                                                            │ │
│  │  ┌──────────────────────────────────────────────────────┐ │ │
│  │  │ 🔍 Search Bar (City/Coords/Location)                │ │ │
│  │  ├──────────────────────────────────────────────────────┤ │ │
│  │  │ 🌡️  Current Weather Card                             │ │ │
│  │  │   - Temperature, Description, Icon                   │ │ │
│  │  │   - 6 Metrics (Humidity, Wind, Pressure, etc.)      │ │ │
│  │  ├──────────────────────────────────────────────────────┤ │ │
│  │  │ 📊 Charts Section (4 interactive charts)             │ │ │
│  │  │   - Temperature, Humidity, Wind, Precipitation      │ │ │
│  │  ├──────────────────────────────────────────────────────┤ │ │
│  │  │ 📅 5-Day Forecast Cards                              │ │ │
│  │  │   - Max/Min Temps, Conditions, Precipitation        │ │ │
│  │  ├──────────────────────────────────────────────────────┤ │ │
│  │  │ ⚠️  Alert Section                                    │ │ │
│  │  │   - Active Warnings with Severity Levels            │ │ │
│  │  └──────────────────────────────────────────────────────┘ │ │
│  └────────────────────────────────────────────────────────────┘ │
│                           ↓↑                                    │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │              APPLICATION LOGIC (JavaScript)               │ │
│  │                                                            │ │
│  │  ┌─────────────────────────────────────────────────────┐ │ │
│  │  │ WeatherDashboard (Main Controller/Orchestrator)    │ │ │
│  │  │  - Manages user interactions                        │ │ │
│  │  │  - Coordinates all modules                          │ │ │
│  │  │  - Handles auto-refresh & caching                  │ │ │
│  │  └─────────────────────────────────────────────────────┘ │ │
│  │     ↙  ↓  ↓  ↘                                              │ │
│  │  ┌──────────┐  ┌──────────┐  ┌─────────┐  ┌──────────┐   │ │
│  │  │WeatherAPI│  │Alerts    │  │Charts   │  │UI Manager│   │ │
│  │  │          │  │System    │  │Manager  │  │          │   │ │
│  │  │- Fetch   │  │- Generate│  │- Create │  │- Display │   │ │
│  │  │  data    │  │  alerts  │  │  charts │  │  updates │   │ │
│  │  │- Cache   │  │- Notify  │  │- Update │  │- Format  │   │ │
│  │  │- Parse   │  │- Settings│  │  visuals│  │- Events  │   │ │
│  │  └──────────┘  └──────────┘  └─────────┘  └──────────┘   │ │
│  │         ↓             ↓            ↓             ↓         │ │
│  │      config.js      config.js   config.js    config.js    │ │
│  │   (constants)    (thresholds)  (colors)   (storage keys)  │ │
│  └────────────────────────────────────────────────────────────┘ │
│                           ↓↑                                    │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │           EXTERNAL DATA SOURCES & APIs                    │ │
│  │                                                            │ │
│  │  ┌──────────────────────┐  ┌──────────────────────────┐  │ │
│  │  │   Open-Meteo API     │  │   Browser APIs           │  │ │
│  │  │  (Weather Data)      │  │  - Geolocation          │  │ │
│  │  │  - Current weather   │  │  - Notifications        │  │ │
│  │  │  - Hourly forecast   │  │  - LocalStorage         │  │ │
│  │  │  - Daily forecast    │  │  - Fetch API            │  │ │
│  │  │  - Geocoding         │  │                         │  │ │
│  │  └──────────────────────┘  └──────────────────────────┘  │ │
│  │                                                            │ │
│  │  ┌────────────────────────────────────────────────────┐  │ │
│  │  │  OpenWeatherMap API (Alternative)                 │  │ │
│  │  │  - Optional setup with API key                    │  │ │
│  │  └────────────────────────────────────────────────────┘  │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

## 🗂️ Module Dependency Graph

```
┌─────────────────────────────────────────────────────────┐
│                    index.html                           │
│              (Loads all modules)                        │
└────────────────────┬────────────────────────────────────┘
                     │
        ┌────────────┼────────────┬────────────┐
        ↓            ↓            ↓            ↓
    ┌────────┐  ┌────────┐  ┌────────┐  ┌────────┐
    │config.js│  │weatherAPI│  │chartsManager│  │app.js│
    └────────┘  │          │  │             │  └──┬───┘
         ↑       │- Fetches │  │- visualizes │     │
    Uses config  │- parses  │  │  data      │     │
                 │- caches  │  └────────────┘     │
                 └────┬─────┘         ↑           │
                      │               │           │
    ┌────────────┬────┴──────┬────────┴────┐     │
    ↓            ↓           ↓             │     │
┌────────┐  ┌────────┐  ┌────────┐  ┌─────────┐
│weatherAlerts│  │ui.js     │  │styles.css│  │tests/  │
│            │  │          │  │         │  │        │
│- Generate  │  │- Display │  │- Styling│  │- Verify│
│- Notify    │  │- Updates │  │- Layout │  │- Tests │
└────────────┘  └──────────┘  └─────────┘  └────────┘
```

## 🔄 Data Flow Diagram

```
USER ACTION (Search/Location)
        ↓
┌──────────────────────────┐
│  WeatherDashboard.js     │
│  (Event Handler)         │
└────────────┬─────────────┘
             ↓
    ┌────────────────────┐
    │  API Call          │
    │  (weatherAPI.js)   │
    └────────┬───────────┘
             ↓
    ┌────────────────────┐
    │ Parse & Transform  │
    │ API Response       │
    └────────┬───────────┘
             ↓
    ┌────────────────────┐
    │ Cache Data         │
    │ (localStorage)     │
    └────────┬───────────┘
             ↓
    ┌────────────────────┐
    │ Generate Alerts    │
    │ (weatherAlerts.js) │
    └────────┬───────────┘
             ├─────────────────────┐
             ↓                     ↓
    ┌────────────────┐  ┌──────────────────┐
    │ Update Charts  │  │ Send Notification│
    │(chartMgr.js)   │  │ (if critical)    │
    └────────┬───────┘  └──────────────────┘
             ↓
    ┌────────────────────┐
    │ Update UI Display  │
    │ (ui.js)           │
    └────────┬───────────┘
             ↓
    USER SEES RESULT
```

## 📊 Alert Severity Flow

```
┌─────────────────────────────────────────────┐
│  Weather Data from API                      │
└────────────────┬────────────────────────────┘
                 ↓
         ┌───────────────┐
         │ Check Alert   │
         │ Thresholds    │
         └───────┬───────┘
                 ↓
        ┌────────────────┐
        │ Severity Level │
        └────┬───┬───┬───┘
            /   |   |   \
           /    |   |    \
    ┌─────┴┐  ┌┴──┴┐  ┌──┴───┐
    │Moderate│  │Severe│  │Extreme│
    └──┬────┘  └──┬───┘  └───┬──┘
       │          │           │
       ↓          ↓           ↓
    Display    Display+   Display+
    In UI      Notify    Urgent
               (if on)    Notify
                          
       All connected to alert system
       which manages thresholds from config.js
```

## 🎨 Responsive Design Breakpoints

```
┌────────────────────────────────────────────────────────┐
│  Desktop (1200px+)                                     │
│  ┌──────────────────────────────────────────────────┐ │
│  │                                                  │ │
│  │  [Search]           [🔍 My Location]           │ │
│  │                                                  │ │
│  │  ┌────────────────────────────────────────────┐ │ │
│  │  │        Current Weather Card                │ │ │
│  │  │  [Large Temp] [Icon] [Description]        │ │ │
│  │  │  [6 Metrics in Grid]                       │ │ │
│  │  └────────────────────────────────────────────┘ │ │
│  │                                                  │ │
│  │  ┌────────┐  ┌────────┐  ┌────────┐  ┌────────┐ │
│  │  │ Chart  │  │ Chart  │  │ Chart  │  │ Chart  │ │
│  │  └────────┘  └────────┘  └────────┘  └────────┘ │
│  │                                                  │ │
│  │  ┌──┐ ┌──┐ ┌──┐ ┌──┐ ┌──┐                     │ │
│  │  │  │ │  │ │  │ │  │ │  │ (Forecast Cards)   │ │
│  │  └──┘ └──┘ └──┘ └──┘ └──┘                     │ │
│  └──────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────┘

┌──────────────────────┐
│  Tablet (768-1199px) │
│ ┌──────────────────┐ │
│ │[Search] [My Loc] │ │
│ │                  │ │
│ │ [Weather Card]   │ │
│ │                  │ │
│ │ ┌────────────┐   │ │
│ │ │  Chart     │   │ │
│ │ ├────────────┤   │ │
│ │ │  Chart     │   │ │
│ │ ├────────────┤   │ │
│ │ │  Chart     │   │ │
│ │ ├────────────┤   │ │
│ │ │  Chart     │   │ │
│ │ └────────────┘   │ │
│ │                  │ │
│ │ ┌──┐ ┌──┐ ┌──┐  │ │
│ │ │  │ │  │ │  │  │ │
│ │ └──┘ └──┘ └──┘  │ │
│ └──────────────────┘ │
└──────────────────────┘

┌──────────────┐
│ Mobile       │
│ (480-767px)  │
│ ┌──────────┐ │
│ │[Search]  │ │
│ │[My Loc]  │ │
│ │          │ │
│ │[Weather] │ │
│ │          │ │
│ │ [Chart]  │ │
│ │ [Chart]  │ │
│ │ [Chart]  │ │
│ │ [Chart]  │ │
│ │          │ │
│ │ [F-Card] │ │
│ │ [F-Card] │ │
│ │ [F-Card] │ │
│ │ [F-Card] │ │
│ │ [F-Card] │ │
│ └──────────┘ │
└──────────────┘

┌──────────────────┐
│ Extra Small      │
│ (<480px)         │
│ ┌──────────────┐ │
│ │[Search]      │ │
│ │[My Location] │ │
│ │              │ │
│ │  [Weather]   │ │
│ │              │ │
│ │ [Chart]      │ │
│ │ [Chart]      │ │
│ │ [Chart]      │ │
│ │ [Chart]      │ │
│ │ [Forecast]   │ │
│ │ [Forecast]   │ │
│ │ [Forecast]   │ │
│ │ [Forecast]   │ │
│ │ [Forecast]   │ │
│ │ [Alerts]     │ │
│ └──────────────┘ │
└──────────────────┘
```

## 🔑 Key File Relationships

```
CONFIG (source of truth)
    ├─ API keys & URLs
    ├─ Temperature units
    ├─ Alert thresholds
    ├─ Chart colors
    ├─ Storage keys
    └─ Update intervals
    
    ↓ Used by all modules ↓
    
├─ WeatherAPI: Uses API keys, cache keys
├─ AlertsSystem: Uses thresholds
├─ ChartManager: Uses colors
├─ UIManager: Uses storage keys
└─ App: Uses intervals, keys

WEATHERAPI (data source)
    ├─ Fetches from Open-Meteo
    ├─ Caches in localStorage
    ├─ Parses responses
    └─ Provides normalized data
    
    ↓ Consumed by ↓
    
├─ App: Gets weather for display
├─ Charts: Gets data to visualize
├─ Alerts: Gets data to check
└─ UI: Displays data

ALERTS (derived data)
    ├─ Analyzes weather data
    ├─ Creates alerts array
    └─ Sends notifications
    
    ↓ Consumed by ↓
    
├─ App: Manages alert system
├─ UI: Displays alerts
└─ User: Sees warnings

CHARTS (visualization)
    ├─ Gets hourly data from API
    ├─ Gets daily forecast from API
    └─ Creates visualizations
    
    ↓ Consumed by ↓
    
└─ UI: Displays to user

UI (presentation)
    ├─ Displays all data
    ├─ Handles user input
    ├─ Shows loading states
    └─ Manages user interactions
    
    ↓ Used by ↓
    
└─ App: Main controller
```

## 📈 Data Transformation Pipeline

```
Open-Meteo API
     ↓
[Current, Hourly, Daily data]
     ↓
weatherAPI.transformOpenMeteoData()
     ↓
Normalized Weather Object
     ├─ location
     ├─ current
     ├─ hourly
     ├─ daily
     └─ timestamp
     ↓
[Cached in localStorage]
     ↓
Consumed by:
├─ uiManager.displayWeatherData()
├─ chartManager.updateAllCharts()
├─ weatherAlerts.generateAlerts()
└─ weatherAPI.getHourlyChartData()
     ↓
Display to User
```

## ✅ Feature Checklist with Implementation

```
✓ Real-time Weather
  ├─ weatherAPI.js (fetching)
  ├─ ui.js (displaying)
  └─ config.js (settings)

✓ Charts & Visualization
  ├─ chartManager.js (creation)
  ├─ styles.css (styling)
  └─ index.html (layout)

✓ Forecasts
  ├─ weatherAPI.js (fetching)
  ├─ ui.js (displaying)
  └─ styles.css (cards)

✓ Location Search
  ├─ weatherAPI.js (geocoding)
  ├─ app.js (handling)
  └─ ui.js (input/display)

✓ Weather Alerts
  ├─ weatherAlerts.js (generation)
  ├─ config.js (thresholds)
  ├─ ui.js (display)
  └─ app.js (management)

✓ Auto-Refresh
  ├─ app.js (scheduling)
  ├─ weatherAPI.js (fetching)
  └─ config.js (interval)

✓ Responsive Design
  ├─ styles.css (media queries)
  ├─ index.html (semantic)
  └─ Verified on all breakpoints

✓ Testing
  ├─ weatherDashboard.test.js (tests)
  ├─ All modules covered
  └─ 30+ test cases
```

---

These diagrams help visualize how all the pieces work together to create the complete Weather Dashboard application.
