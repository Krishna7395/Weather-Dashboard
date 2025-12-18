/**
 * Configuration File
 * Contains API keys, endpoints, and application settings
 */

// Weather API Configuration (using OpenWeatherMap API)
const CONFIG = {
    // You can get a free API key from https://openweathermap.org/api
    WEATHER_API_KEY: 'YOUR_OPENWEATHER_API_KEY_HERE',
    
    // API Endpoints
    WEATHER_API_BASE_URL: 'https://api.openweathermap.org/data/2.5',
    WEATHER_API_ONE_CALL: 'https://api.openweathermap.org/data/2.5/onecall',
    
    // Alternative: Using free Open-Meteo API via LOCAL PROXY (bypasses CORS!)
    // Set USE_LOCAL_PROXY to true to use the local proxy server
    USE_LOCAL_PROXY: false, // IMPORTANT: Set to true to bypass CORS issues!
    LOCAL_PROXY_BASE_URL: 'http://localhost:3001',
    
    // Direct API URL (used if USE_LOCAL_PROXY is false)
    OPEN_METEO_BASE_URL: 'https://api.open-meteo.com/v1',
    
    // CORS Proxy (if needed) - Set USE_CORS_PROXY to true if you get CORS errors
    USE_CORS_PROXY: true,
    CORS_PROXY_URL: 'https://cors-anywhere.herokuapp.com/',
    
    // Temperature units
    UNITS: 'metric', // 'metric' for Celsius, 'imperial' for Fahrenheit
    TEMPERATURE_UNIT: '°C',
    
    // Update intervals (in milliseconds)
    AUTO_UPDATE_INTERVAL: 10 * 60 * 1000, // 10 minutes
    CHART_UPDATE_INTERVAL: 30 * 60 * 1000, // 30 minutes
    
    // Geolocation settings
    GEOLOCATION_TIMEOUT: 10000, // 10 seconds
    
    // Alert thresholds
    ALERT_THRESHOLDS: {
        moderate: {
            tempLow: -10,
            tempHigh: 35,
            windSpeed: 40,
            pressure: 950
        },
        severe: {
            tempLow: -20,
            tempHigh: 40,
            windSpeed: 60,
            pressure: 950
        },
        extreme: {
            tempLow: -30,
            tempHigh: 45,
            windSpeed: 80,
            pressure: 920
        }
    },
    
    // Chart colors
    CHART_COLORS: {
        primary: 'rgba(52, 152, 219, 1)',
        primary_bg: 'rgba(52, 152, 219, 0.1)',
        secondary: 'rgba(46, 204, 113, 1)',
        secondary_bg: 'rgba(46, 204, 113, 0.1)',
        danger: 'rgba(231, 76, 60, 1)',
        danger_bg: 'rgba(231, 76, 60, 0.1)',
        warning: 'rgba(241, 196, 15, 1)',
        warning_bg: 'rgba(241, 196, 15, 0.1)',
    },
    
    // Local storage keys
    STORAGE_KEYS: {
        lastLocation: 'weatherDashboard_lastLocation',
        savedLocations: 'weatherDashboard_savedLocations',
        userPreferences: 'weatherDashboard_preferences',
        weatherCache: 'weatherDashboard_cache',
    },
    
    // Default location (fallback)
    DEFAULT_LOCATION: {
        name: 'New York',
        lat: 40.7128,
        lng: -74.0060,
    }
};

// Export for use in modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}
