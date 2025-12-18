# API Reference & Integration Guide

## Table of Contents
1. [Open-Meteo API](#open-meteo-api)
2. [OpenWeatherMap API](#openweathermap-api)
3. [WeatherAPI Class Reference](#weatherapi-class-reference)
4. [Response Data Structure](#response-data-structure)
5. [Error Handling](#error-handling)

---

## Open-Meteo API

### Overview
Free weather API with global coverage. No API key required.

**Website**: https://open-meteo.com

### Endpoints Used

#### 1. Weather Forecast Endpoint
```
GET https://api.open-meteo.com/v1/forecast
```

**Parameters**:
```
latitude        (float)   : Location latitude (-90 to 90)
longitude       (float)   : Location longitude (-180 to 180)
current         (string)  : Current weather variables
hourly          (string)  : Hourly forecast variables
daily           (string)  : Daily forecast variables
timezone        (string)  : Timezone (auto-detected)
temperature_unit (string) : celsius or fahrenheit
```

**Example Request**:
```javascript
const url = new URL('https://api.open-meteo.com/v1/forecast');
url.searchParams.append('latitude', 40.7128);
url.searchParams.append('longitude', -74.0060);
url.searchParams.append('current', 'temperature_2m,humidity');
url.searchParams.append('daily', 'temperature_2m_max,temperature_2m_min');

const response = await fetch(url.toString());
const data = await response.json();
```

**Current Variables Retrieved**:
```javascript
{
  "temperature_2m": 20.5,              // Temperature (°C)
  "apparent_temperature": 18.2,        // Feels-like temperature
  "relative_humidity_2m": 65,          // Humidity (%)
  "weather_code": 0,                   // Weather condition code
  "wind_speed_10m": 15.5,             // Wind speed (km/h)
  "pressure_msl": 1013.25,            // Atmospheric pressure (hPa)
  "precipitation": 0.5                // Precipitation (mm)
}
```

**Hourly Variables Retrieved**:
```javascript
{
  "time": ["2024-01-01T00:00", ...],   // Times
  "temperature_2m": [20, 19, 18, ...], // Temperatures
  "relative_humidity_2m": [65, 70, ...], // Humidity
  "precipitation": [0, 0.5, 1, ...],   // Precipitation
  "wind_speed_10m": [10, 12, 15, ...]  // Wind speed
}
```

**Daily Variables Retrieved**:
```javascript
{
  "time": ["2024-01-01", "2024-01-02", ...], // Dates
  "temperature_2m_max": [25, 24, ...],       // Max temp
  "temperature_2m_min": [15, 14, ...],       // Min temp
  "weather_code": [0, 3, 61, ...],          // Weather codes
  "precipitation_sum": [0, 2, 10, ...],     // Total precipitation
  "wind_speed_10m_max": [20, 25, ...],      // Max wind speed
  "uv_index_max": [6, 5, ...]               // UV index
}
```

#### 2. Geocoding Endpoint
```
GET https://geocoding-api.open-meteo.com/v1/search
```

**Parameters**:
```
name     (string) : City name or location
count    (int)    : Number of results (default: 10)
language (string) : Result language (default: en)
format   (string) : Response format (json)
```

**Example Request**:
```javascript
const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
url.searchParams.append('name', 'London');
url.searchParams.append('count', 1);
url.searchParams.append('format', 'json');

const response = await fetch(url.toString());
const data = await response.json();

// Returns:
// {
//   "results": [{
//     "name": "London",
//     "latitude": 51.5085,
//     "longitude": -0.1257,
//     "country": "United Kingdom",
//     "admin1": "England"
//   }]
// }
```

### Weather Code Reference

```javascript
// Weather code mappings (WMO codes)
0   = Clear sky
1   = Mainly clear
2   = Partly cloudy
3   = Overcast
45  = Foggy
48  = Depositing rime fog
51  = Light drizzle
53  = Moderate drizzle
55  = Dense drizzle
61  = Slight rain
63  = Moderate rain
65  = Heavy rain
71  = Slight snow
73  = Moderate snow
75  = Heavy snow
77  = Snow grains
80  = Slight rain showers
81  = Moderate rain showers
82  = Violent rain showers
85  = Slight snow showers
86  = Heavy snow showers
95  = Thunderstorm
96  = Thunderstorm with slight hail
99  = Thunderstorm with heavy hail
```

### Rate Limits
- **Free Tier**: 10,000 requests/day
- **No Authentication**: No API key needed
- **Response Time**: < 500ms typical

---

## OpenWeatherMap API

### Overview
Professional weather service with detailed data. Requires API key.

**Website**: https://openweathermap.org

### Setup
1. Sign up at https://openweathermap.org/api
2. Get API key from account dashboard
3. Add to `src/config.js`:
   ```javascript
   WEATHER_API_KEY: 'your_actual_api_key_here'
   ```

### Endpoint Used
```
GET https://api.openweathermap.org/data/2.5/onecall
```

**Parameters**:
```
lat      (float)  : Latitude
lon      (float)  : Longitude
units    (string) : metric or imperial
appid    (string) : Your API key
exclude  (string) : Data to exclude (minutely)
```

**Example Request**:
```javascript
const url = `https://api.openweathermap.org/data/2.5/onecall?
  lat=40.7128&
  lon=-74.0060&
  units=metric&
  appid=YOUR_API_KEY&
  exclude=minutely`;

const response = await fetch(url);
const data = await response.json();
```

**Response Structure**:
```javascript
{
  "lat": 40.7128,
  "lon": -74.0060,
  "timezone": "America/New_York",
  "current": {
    "temp": 20.5,
    "feels_like": 18.2,
    "humidity": 65,
    "pressure": 1013,
    "wind_speed": 15.5,
    "weather": [{
      "id": 800,
      "main": "Clear",
      "description": "clear sky"
    }]
  },
  "hourly": [...],  // 48 hours of data
  "daily": [...]    // 7 days forecast
}
```

### Rate Limits
- **Free Tier**: 60 calls/minute, 1,000,000/month
- **Requires API Key**: Must be registered
- **Response Time**: < 2 seconds typical

---

## WeatherAPI Class Reference

### Constructor
```javascript
const weatherAPI = new WeatherAPI();
```

### Methods

#### getWeatherOpenMeteo(latitude, longitude, locationName)
Fetch weather from Open-Meteo API.

```javascript
const weatherData = await weatherAPI.getWeatherOpenMeteo(
  40.7128,        // latitude
  -74.0060,       // longitude
  'New York'      // location name
);

// Returns: {
//   location: { name, latitude, longitude },
//   current: { temperature, feelsLike, description, ... },
//   hourly: { time, temperature, humidity, ... },
//   daily: { time, maxTemp, minTemp, ... },
//   timestamp: ISO string
// }
```

#### getWeatherByCity(cityName)
Search weather by city name (includes geocoding).

```javascript
const weatherData = await weatherAPI.getWeatherByCity('London');

// Performs:
// 1. Geocoding: Convert 'London' to coordinates
// 2. API Call: Get weather for those coordinates
```

#### geocodeCity(cityName)
Convert city name to coordinates.

```javascript
const coords = await weatherAPI.geocodeCity('Paris');

// Returns: {
//   lat: 48.8566,
//   lng: 2.3522,
//   name: 'Paris, France',
//   timezone: 'Europe/Paris'
// }
```

#### getCurrentPosition()
Get user's current location via Geolocation API.

```javascript
const position = await weatherAPI.getCurrentPosition();

// Returns: {
//   lat: 40.7128,
//   lng: -74.0060
// }

// Throws: GeolocationError if:
// - User denies permission
// - Not using HTTPS
// - Timeout exceeded
```

#### getHourlyChartData()
Format hourly data for charts.

```javascript
const chartData = weatherAPI.getHourlyChartData();

// Returns: {
//   labels: ['0:00', '1:00', '2:00', ...],
//   temperature: [20, 19, 18, ...],
//   humidity: [65, 70, 75, ...],
//   precipitation: [0, 0.5, 1, ...],
//   windSpeed: [10, 12, 15, ...]
// }
```

#### getDailyForecast()
Get 5-day daily forecast data.

```javascript
const forecast = weatherAPI.getDailyForecast();

// Returns array of daily objects:
// [{
//   time: date string,
//   maxTemp: number,
//   minTemp: number,
//   weatherCode: number,
//   precipitation: number,
//   windSpeed: number,
//   uvIndex: number
// }]
```

#### cacheData(data)
Cache weather data in localStorage (5 min expiry).

```javascript
weatherAPI.cacheData(weatherData);
// Stored in: localStorage.weatherDashboard_cache
```

#### getCachedData()
Retrieve valid cached weather data.

```javascript
const cachedData = weatherAPI.getCachedData();

// Returns: cached data or null if expired
```

---

## Response Data Structure

### Normalized Weather Object
All APIs are transformed to this structure:

```javascript
{
  // Location Information
  location: {
    name: "New York",
    latitude: 40.7128,
    longitude: -74.0060,
    timezone: "America/New_York"
  },

  // Current Weather
  current: {
    temperature: 20.5,           // °C
    feelsLike: 18.2,             // °C
    description: "Clear sky",
    icon: "☀️",
    iconUrl: "https://...",
    humidity: 65,                // %
    windSpeed: 15.5,             // km/h
    pressure: 1013.25,           // hPa
    precipitation: 0.5,          // mm
    visibility: 10,              // km
    uvIndex: 6.5,
    weatherCode: 0               // WMO code
  },

  // Hourly Data (24 hours)
  hourly: {
    time: ["2024-01-01T00:00", ...],
    temperature: [20, 19, 18, ...],
    humidity: [65, 70, 75, ...],
    precipitation: [0, 0.5, 1, ...],
    precipitationProbability: [0, 25, 50, ...],
    windSpeed: [10, 12, 15, ...]
  },

  // Daily Data (5+ days)
  daily: {
    time: ["2024-01-01", "2024-01-02", ...],
    maxTemp: [25, 24, ...],
    minTemp: [15, 14, ...],
    weatherCode: [0, 3, 61, ...],
    precipitation: [0, 2, 10, ...],
    windSpeed: [20, 25, ...],
    uvIndex: [6, 5, ...]
  },

  // Metadata
  timestamp: "2024-01-01T12:00:00Z",
  formattedDate: "Monday, January 1, 2024, 12:00 PM"
}
```

---

## Error Handling

### Common Errors

#### Network Errors
```javascript
try {
  const data = await weatherAPI.getWeatherByCity('London');
} catch (error) {
  console.error('Network error:', error.message);
  // Show user: "Unable to fetch weather data"
}
```

#### Invalid Location
```javascript
try {
  const data = await weatherAPI.getWeatherByCity('XyZzZ123');
} catch (error) {
  // Error: 'City "XyZzZ123" not found'
  // Show user: "Location not found. Try another city."
}
```

#### Geolocation Denied
```javascript
try {
  const position = await weatherAPI.getCurrentPosition();
} catch (error) {
  console.error('Geolocation error:', error.message);
  // Possible messages:
  // - "User denied permission"
  // - "Network error"
  // - "Timeout"
}
```

#### Cache Expired
```javascript
let data = weatherAPI.getCachedData();
if (!data) {
  // Cache expired or not found
  data = await weatherAPI.getWeatherByCity('London');
}
```

### Error Recovery

```javascript
// Automatic fallback chain
async function getWeather(location) {
  try {
    // Try to fetch fresh data
    return await weatherAPI.getWeatherByCity(location);
  } catch (error) {
    // Fallback to cache if available
    const cached = weatherAPI.getCachedData();
    if (cached) {
      console.warn('Using cached data:', error.message);
      return cached;
    }
    // Final fallback to default location
    return await weatherAPI.getWeatherByCity('New York');
  }
}
```

---

## Integration Examples

### Example 1: Search by City
```javascript
// User enters "Tokyo" in search box
const searchText = document.getElementById('locationInput').value;

try {
  const weatherData = await weatherAPI.getWeatherByCity(searchText);
  uiManager.displayWeatherData(weatherData);
  uiManager.showAlert('Weather updated for ' + searchText, 'success');
} catch (error) {
  uiManager.showError('Could not find weather for ' + searchText);
}
```

### Example 2: Use Current Location
```javascript
// User clicks "My Location" button
try {
  const position = await weatherAPI.getCurrentPosition();
  const weatherData = await weatherAPI.getWeatherOpenMeteo(
    position.lat,
    position.lng,
    'Your Location'
  );
  uiManager.displayWeatherData(weatherData);
} catch (error) {
  uiManager.showError('Geolocation failed: ' + error.message);
}
```

### Example 3: Auto-Refresh with Cache
```javascript
// Auto-update every 10 minutes
setInterval(async () => {
  try {
    const weatherData = await weatherAPI.getWeatherByCity('London');
    updateUI(weatherData);
  } catch (error) {
    // Use cache if API fails
    const cached = weatherAPI.getCachedData();
    if (cached) {
      updateUI(cached);
    }
  }
}, 10 * 60 * 1000);
```

### Example 4: Chart Data Extraction
```javascript
// Update charts with latest data
const hourlyData = weatherAPI.getHourlyChartData();
const dailyData = weatherAPI.getDailyForecast();

chartManager.updateTemperatureChart(
  hourlyData.labels,
  hourlyData.temperature
);

chartManager.updatePrecipitationChart(
  dailyData.time,
  dailyData.precipitation
);
```

---

## Performance Considerations

### Optimization Tips
1. **Cache aggressively**: Use 5-min cache to reduce API calls
2. **Batch requests**: Combine location search with weather fetch
3. **Lazy load charts**: Initialize only when visible
4. **Limit hourly data**: Use only last 24 hours for charts
5. **Pagination**: Load 5-day forecast initially

### API Call Optimization
```javascript
// ❌ Inefficient: Multiple calls
const city = await geocodeCity('London');
const weather = await getWeatherByCity('London');

// ✅ Efficient: One call
const weather = await getWeatherByCity('London');
// Includes geocoding automatically
```

---

## Switching APIs

### From Open-Meteo to OpenWeatherMap

**1. Configure API Key**:
```javascript
// src/config.js
WEATHER_API_KEY: 'your_openweathermap_key'
```

**2. Modify weatherAPI.js**:
```javascript
// Change to use OpenWeatherMap
const useOpenMeteo = false;  // Set to false
```

**3. Update getWeather() call**:
```javascript
// Instead of:
const data = await weatherAPI.getWeatherOpenMeteo(...);

// Use:
const data = await weatherAPI.getWeatherOpenWeatherMap(...);
```

---

**API Documentation Updated**: December 2024
