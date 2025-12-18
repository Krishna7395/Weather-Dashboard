/**
 * Weather API Service
 * Handles all API calls to weather services
 * Supports both OpenWeatherMap and Open-Meteo APIs
 */

class WeatherAPI {
    /**
     * Initialize Weather API Service
     */
    constructor() {
        this.useOpenMeteo = true; // Set to false if using OpenWeatherMap
        this.currentWeatherData = null;
        this.forecastData = null;
        this.cacheExpiry = 5 * 60 * 1000; // 5 minutes cache
    }

    /**
     * Safe fetch with CORS proxy fallback and better error handling
     * @param {string} url - URL to fetch
     * @returns {Promise<Response>} Fetch response
     */
    async safeFetch(url) {
        console.log('[SafeFetch] Attempting fetch from:', url);
        
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout
            
            const response = await fetch(url, {
                signal: controller.signal,
                headers: {
                    'Accept': 'application/json'
                }
            });
            
            clearTimeout(timeoutId);
            console.log('[SafeFetch] Response received:', response.status);
            return response;
        } catch (error) {
            console.error('[SafeFetch] Direct fetch failed:', error.message);
            
            // If it's a CORS error or network error, try with CORS proxy
            if (CONFIG.USE_CORS_PROXY && error.name !== 'AbortError') {
                console.log('[SafeFetch] Trying with CORS proxy...');
                try {
                    const proxyUrl = CONFIG.CORS_PROXY_URL + url;
                    console.log('[SafeFetch] Proxy URL:', proxyUrl);
                    
                    const controller = new AbortController();
                    const timeoutId = setTimeout(() => controller.abort(), 15000);
                    
                    const response = await fetch(proxyUrl, {
                        signal: controller.signal,
                        headers: {
                            'Accept': 'application/json'
                        }
                    });
                    
                    clearTimeout(timeoutId);
                    console.log('[SafeFetch] Proxy response:', response.status);
                    return response;
                } catch (proxyError) {
                    console.error('[SafeFetch] Proxy fetch also failed:', proxyError.message);
                    throw proxyError;
                }
            }
            
            throw error;
        }
    }

    /**
     * Get current weather and forecast using Open-Meteo (free, no API key required)
     * @param {number} latitude - Location latitude
     * @param {number} longitude - Location longitude
     * @param {string} locationName - Location name for display
     * @returns {Promise<Object>} Weather data
     */
    async getWeatherOpenMeteo(latitude, longitude, locationName = '') {
        try {
            // Use local proxy if available, otherwise use direct API
            const baseUrl = CONFIG.USE_LOCAL_PROXY ? CONFIG.LOCAL_PROXY_BASE_URL : CONFIG.OPEN_METEO_BASE_URL;
            const url = new URL(`${baseUrl}/forecast`);
            
            // Set parameters
            url.searchParams.append('latitude', latitude);
            url.searchParams.append('longitude', longitude);
            url.searchParams.append('current', 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,weather_description,wind_speed_10m,pressure_msl,precipitation');
            url.searchParams.append('hourly', 'temperature_2m,relative_humidity_2m,precipitation_probability,wind_speed_10m,precipitation');
            url.searchParams.append('daily', 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,uv_index_max');
            url.searchParams.append('timezone', 'auto');
            url.searchParams.append('temperature_unit', 'celsius');

            console.log('[WeatherAPI] Using', CONFIG.USE_LOCAL_PROXY ? 'LOCAL PROXY' : 'DIRECT API');
            console.log('[WeatherAPI] Fetching from:', url.toString());
            
            const response = await this.safeFetch(url.toString());
            
            console.log('[WeatherAPI] Response status:', response.status);
            console.log('[WeatherAPI] Response OK:', response.ok);
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error('[WeatherAPI] Error response:', errorText);
                throw new Error(`Weather API error: ${response.status} - ${errorText}`);
            }

            const data = await response.json();
            console.log('[WeatherAPI] Data received:', data);
            
            // Transform Open-Meteo data to our format
            const transformedData = this.transformOpenMeteoData(data, locationName, latitude, longitude);
            console.log('[WeatherAPI] Transformed data:', transformedData);
            
            this.currentWeatherData = transformedData;
            this.cacheData(transformedData);
            
            return transformedData;

        } catch (error) {
            console.error('[WeatherAPI] Error fetching weather from Open-Meteo:', error);
            console.error('[WeatherAPI] Error message:', error.message);
            console.error('[WeatherAPI] Error type:', error.constructor.name);
            throw error;
        }
    }

    /**
     * Get weather using OpenWeatherMap API (requires API key)
     * @param {number} latitude - Location latitude
     * @param {number} longitude - Location longitude
     * @param {string} locationName - Location name
     * @returns {Promise<Object>} Weather data
     */
    async getWeatherOpenWeatherMap(latitude, longitude, locationName = '') {
        try {
            if (!CONFIG.WEATHER_API_KEY || CONFIG.WEATHER_API_KEY === 'YOUR_OPENWEATHER_API_KEY_HERE') {
                throw new Error('OpenWeatherMap API key not configured. Using Open-Meteo instead.');
            }

            const url = `${CONFIG.WEATHER_API_ONE_CALL}?lat=${latitude}&lon=${longitude}&units=${CONFIG.UNITS}&appid=${CONFIG.WEATHER_API_KEY}&exclude=minutely`;

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(`Weather API error: ${response.status}`);
            }

            const data = await response.json();
            const transformedData = this.transformOpenWeatherData(data, locationName);
            
            this.currentWeatherData = transformedData;
            this.cacheData(transformedData);
            
            return transformedData;

        } catch (error) {
            console.error('Error fetching weather from OpenWeatherMap:', error);
            throw error;
        }
    }

    /**
     * Get weather by city name (geocoding)
     * @param {string} cityName - City name
     * @returns {Promise<Object>} Weather data
     */
    async getWeatherByCity(cityName) {
        try {
            // First, get coordinates from city name using geocoding
            const coordinates = await this.geocodeCity(cityName);
            
            if (!coordinates) {
                throw new Error(`City "${cityName}" not found`);
            }

            // Then get weather for those coordinates
            return await this.getWeatherOpenMeteo(coordinates.lat, coordinates.lng, coordinates.name);

        } catch (error) {
            console.error('Error fetching weather by city:', error);
            throw error;
        }
    }

    /**
     * Geocode city name to coordinates using Open-Meteo Geocoding API
     * @param {string} cityName - City name to geocode
     * @returns {Promise<Object>} Coordinates and location info
     */
    async geocodeCity(cityName) {
        try {
            // Use local proxy for geocoding as well
            const baseUrl = CONFIG.USE_LOCAL_PROXY 
                ? CONFIG.LOCAL_PROXY_BASE_URL 
                : 'https://geocoding-api.open-meteo.com/v1';
            
            const url = new URL(`${baseUrl}/search`);
            url.searchParams.append('name', cityName);
            url.searchParams.append('count', '1');
            url.searchParams.append('language', 'en');
            url.searchParams.append('format', 'json');

            console.log('[Geocoding] Searching for city:', cityName);
            console.log('[Geocoding] Using', CONFIG.USE_LOCAL_PROXY ? 'LOCAL PROXY' : 'DIRECT API');
            console.log('[Geocoding] Request URL:', url.toString());
            console.log('[Geocoding] Request URL:', url.toString());
            
            const response = await this.safeFetch(url.toString());
            
            console.log('[Geocoding] Response status:', response.status);
            console.log('[Geocoding] Response OK:', response.ok);
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error('[Geocoding] API error response:', errorText);
                throw new Error(`Geocoding API error: ${response.status} - ${errorText}`);
            }
            
            const data = await response.json();
            console.log('[Geocoding] Results received:', data);

            if (!data.results || data.results.length === 0) {
                console.warn('[Geocoding] No results found for:', cityName);
                return null;
            }

            const result = data.results[0];
            const name = `${result.name}${result.admin1 ? ', ' + result.admin1 : ''}${result.country ? ', ' + result.country : ''}`;

            console.log('[Geocoding] ✓ Found location:', name, '(' + result.latitude + ',' + result.longitude + ')');
            
            return {
                lat: result.latitude,
                lng: result.longitude,
                name: name,
                timezone: result.timezone
            };

        } catch (error) {
            console.error('[Geocoding] ✗ Error geocoding city:', error);
            console.error('[Geocoding] Error message:', error.message);
            throw error;
        }
    }

    /**
     * Get coordinates from user's current position
     * @returns {Promise<Object>} Current location coordinates
     */
    async getCurrentPosition() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation is not supported by your browser'));
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    resolve({
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    });
                },
                (error) => {
                    reject(new Error(`Geolocation error: ${error.message}`));
                },
                {
                    timeout: CONFIG.GEOLOCATION_TIMEOUT,
                    enableHighAccuracy: true
                }
            );
        });
    }

    /**
     * Transform Open-Meteo API response to standardized format
     * @param {Object} data - Raw API response
     * @param {string} locationName - Location name
     * @param {number} lat - Latitude
     * @param {number} lng - Longitude
     * @returns {Object} Transformed weather data
     */
    transformOpenMeteoData(data, locationName = '', lat = 0, lng = 0) {
        const current = data.current;
        const daily = data.daily;
        const hourly = data.hourly;

        // Weather code to description mapping
        const weatherDescriptions = {
            0: 'Clear sky',
            1: 'Mainly clear',
            2: 'Partly cloudy',
            3: 'Overcast',
            45: 'Foggy',
            48: 'Depositing rime fog',
            51: 'Light drizzle',
            53: 'Moderate drizzle',
            55: 'Dense drizzle',
            61: 'Slight rain',
            63: 'Moderate rain',
            65: 'Heavy rain',
            71: 'Slight snow',
            73: 'Moderate snow',
            75: 'Heavy snow',
            77: 'Snow grains',
            80: 'Slight rain showers',
            81: 'Moderate rain showers',
            82: 'Violent rain showers',
            85: 'Slight snow showers',
            86: 'Heavy snow showers',
            95: 'Thunderstorm',
            96: 'Thunderstorm with slight hail',
            99: 'Thunderstorm with heavy hail'
        };

        const weatherIcons = {
            0: '☀️',
            1: '🌤️',
            2: '⛅',
            3: '☁️',
            45: '🌫️',
            48: '🌫️',
            51: '🌧️',
            53: '🌧️',
            55: '🌧️',
            61: '🌧️',
            63: '🌧️',
            65: '⛈️',
            71: '🌨️',
            73: '🌨️',
            75: '🌨️',
            77: '🌨️',
            80: '🌦️',
            81: '🌦️',
            82: '⛈️',
            85: '🌨️',
            86: '🌨️',
            95: '⛈️',
            96: '⛈️',
            99: '⛈️'
        };

        // Get weather icon URL from open weather icons
        const getWeatherIconUrl = (code) => {
            const iconMap = {
                0: '01d', 1: '02d', 2: '03d', 3: '04d',
                45: '50d', 48: '50d',
                51: '09d', 53: '09d', 55: '09d',
                61: '10d', 63: '10d', 65: '10d',
                71: '13d', 73: '13d', 75: '13d', 77: '13d',
                80: '10d', 81: '10d', 82: '10d',
                85: '13d', 86: '13d',
                95: '11d', 96: '11d', 99: '11d'
            };
            const icon = iconMap[code] || '01d';
            return `https://openweathermap.org/img/wn/${icon}@4x.png`;
        };

        // Format date and time
        const now = new Date();
        const formattedDate = now.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        return {
            location: {
                name: locationName,
                latitude: lat || data.latitude,
                longitude: lng || data.longitude,
                timezone: data.timezone
            },
            current: {
                temperature: current.temperature_2m,
                feelsLike: current.apparent_temperature,
                description: weatherDescriptions[current.weather_code] || 'Unknown',
                icon: weatherIcons[current.weather_code] || '❓',
                iconUrl: getWeatherIconUrl(current.weather_code),
                humidity: current.relative_humidity_2m,
                windSpeed: current.wind_speed_10m,
                pressure: current.pressure_msl,
                precipitation: current.precipitation || 0,
                weatherCode: current.weather_code
            },
            hourly: {
                time: hourly.time,
                temperature: hourly.temperature_2m,
                humidity: hourly.relative_humidity_2m,
                precipitation: hourly.precipitation,
                precipitationProbability: hourly.precipitation_probability,
                windSpeed: hourly.wind_speed_10m
            },
            daily: {
                time: daily.time,
                maxTemp: daily.temperature_2m_max,
                minTemp: daily.temperature_2m_min,
                weatherCode: daily.weather_code,
                precipitation: daily.precipitation_sum,
                windSpeed: daily.wind_speed_10m_max,
                uvIndex: daily.uv_index_max
            },
            timestamp: new Date().toISOString(),
            formattedDate: formattedDate
        };
    }

    /**
     * Transform OpenWeatherMap API response to standardized format
     * @param {Object} data - Raw API response
     * @param {string} locationName - Location name
     * @returns {Object} Transformed weather data
     */
    transformOpenWeatherData(data, locationName = '') {
        const current = data.current;
        const daily = data.daily;
        const hourly = data.hourly;

        // Format date and time
        const now = new Date();
        const formattedDate = now.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        const getWeatherIcon = (code) => {
            const icons = {
                800: '☀️', 801: '🌤️', 802: '⛅', 803: '☁️', 804: '☁️',
                500: '🌧️', 501: '🌧️', 502: '⛈️',
                600: '🌨️', 601: '🌨️', 602: '🌨️',
                200: '⛈️', 201: '⛈️', 202: '⛈️'
            };
            const mainCode = Math.floor(code / 100) * 100;
            return icons[code] || icons[mainCode] || '❓';
        };

        return {
            location: {
                name: locationName,
                latitude: data.lat,
                longitude: data.lon,
                timezone: data.timezone
            },
            current: {
                temperature: current.temp,
                feelsLike: current.feels_like,
                description: current.weather[0].main,
                icon: getWeatherIcon(current.weather[0].id),
                iconUrl: `https://openweathermap.org/img/wn/${current.weather[0].icon}@4x.png`,
                humidity: current.humidity,
                windSpeed: current.wind_speed,
                pressure: current.pressure,
                precipitation: current.rain?.['1h'] || 0,
                uv: current.uvi
            },
            hourly: hourly.slice(0, 24).map(h => ({
                time: new Date(h.dt * 1000),
                temperature: h.temp,
                humidity: h.humidity,
                precipitation: h.rain?.['1h'] || 0,
                windSpeed: h.wind_speed
            })),
            daily: daily.slice(1, 6).map(d => ({
                time: new Date(d.dt * 1000),
                maxTemp: d.temp.max,
                minTemp: d.temp.min,
                description: d.weather[0].main,
                icon: getWeatherIcon(d.weather[0].id),
                precipitation: d.rain || 0,
                windSpeed: d.wind_speed,
                humidity: d.humidity,
                uvIndex: d.uvi
            })),
            alerts: data.alerts || [],
            timestamp: new Date().toISOString(),
            formattedDate: formattedDate
        };
    }

    /**
     * Cache weather data in local storage
     * @param {Object} data - Weather data to cache
     */
    cacheData(data) {
        try {
            const cacheObject = {
                data: data,
                timestamp: Date.now()
            };
            localStorage.setItem(CONFIG.STORAGE_KEYS.weatherCache, JSON.stringify(cacheObject));
        } catch (error) {
            console.warn('Could not cache weather data:', error);
        }
    }

    /**
     * Get cached weather data if valid
     * @returns {Object|null} Cached weather data or null
     */
    getCachedData() {
        try {
            const cached = localStorage.getItem(CONFIG.STORAGE_KEYS.weatherCache);
            if (!cached) return null;

            const cacheObject = JSON.parse(cached);
            const age = Date.now() - cacheObject.timestamp;

            if (age < this.cacheExpiry) {
                return cacheObject.data;
            }

            localStorage.removeItem(CONFIG.STORAGE_KEYS.weatherCache);
            return null;

        } catch (error) {
            console.warn('Could not retrieve cached data:', error);
            return null;
        }
    }

    /**
     * Get 24-hour hourly data for charts
     * @returns {Object} Formatted hourly data for the last 24 hours
     */
    getHourlyChartData() {
        if (!this.currentWeatherData) return null;

        const hourly = this.currentWeatherData.hourly;
        const limit = Math.min(24, hourly.time.length);

        return {
            labels: hourly.time.slice(0, limit).map((time, i) => {
                const date = new Date(time);
                return date.getHours() + ':00';
            }),
            temperature: hourly.temperature.slice(0, limit),
            humidity: hourly.humidity.slice(0, limit),
            precipitation: hourly.precipitation.slice(0, limit),
            windSpeed: hourly.wind_speed.slice(0, limit)
        };
    }

    /**
     * Get 5-day forecast data
     * @returns {Array} Daily forecast data
     */
    getDailyForecast() {
        if (!this.currentWeatherData) return [];
        return this.currentWeatherData.daily || [];
    }
}

// Create global instance
const weatherAPI = new WeatherAPI();
