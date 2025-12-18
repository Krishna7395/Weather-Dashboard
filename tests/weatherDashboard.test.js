/**
 * Unit Tests for Weather Dashboard
 * Uses Jest framework
 * 
 * Run tests with: npm test
 */

// Mock localStorage
const localStorageMock = (() => {
    let store = {};

    return {
        getItem: (key) => store[key] || null,
        setItem: (key, value) => {
            store[key] = value.toString();
        },
        removeItem: (key) => {
            delete store[key];
        },
        clear: () => {
            store = {};
        }
    };
})();

Object.defineProperty(window, 'localStorage', {
    value: localStorageMock
});

// Mock fetch
global.fetch = jest.fn();

// ==========================================
// TESTS FOR WeatherAPI
// ==========================================

describe('WeatherAPI', () => {
    beforeEach(() => {
        fetch.mockClear();
        localStorage.clear();
    });

    test('should initialize with correct properties', () => {
        expect(weatherAPI.useOpenMeteo).toBe(true);
        expect(weatherAPI.currentWeatherData).toBeNull();
        expect(weatherAPI.cacheExpiry).toBe(5 * 60 * 1000);
    });

    test('should transform Open-Meteo data correctly', () => {
        const mockData = {
            latitude: 40.7128,
            longitude: -74.0060,
            timezone: 'America/New_York',
            current: {
                temperature_2m: 20.5,
                apparent_temperature: 18.2,
                relative_humidity_2m: 65,
                weather_code: 0,
                wind_speed_10m: 15.5,
                pressure_msl: 1013.25,
                precipitation: 0
            },
            hourly: {
                time: [],
                temperature_2m: [],
                relative_humidity_2m: [],
                precipitation: [],
                wind_speed_10m: []
            },
            daily: {
                time: [],
                temperature_2m_max: [],
                temperature_2m_min: [],
                weather_code: [],
                precipitation_sum: [],
                wind_speed_10m_max: [],
                uv_index_max: []
            }
        };

        const transformed = weatherAPI.transformOpenMeteoData(mockData, 'Test City');

        expect(transformed.location.name).toBe('Test City');
        expect(transformed.location.latitude).toBe(40.7128);
        expect(transformed.current.temperature).toBe(20.5);
        expect(transformed.current.feelsLike).toBe(18.2);
        expect(transformed.current.humidity).toBe(65);
        expect(transformed.timestamp).toBeDefined();
    });

    test('should cache weather data correctly', () => {
        const mockWeatherData = {
            location: { name: 'Test' },
            current: { temperature: 20 },
            timestamp: new Date().toISOString()
        };

        weatherAPI.cacheData(mockWeatherData);

        const cached = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.weatherCache));
        expect(cached.data.location.name).toBe('Test');
    });

    test('should retrieve valid cached data', () => {
        const mockWeatherData = {
            location: { name: 'Test' },
            current: { temperature: 20 }
        };

        weatherAPI.cacheData(mockWeatherData);
        const retrieved = weatherAPI.getCachedData();

        expect(retrieved.location.name).toBe('Test');
    });

    test('should return null for expired cache', () => {
        const mockWeatherData = {
            location: { name: 'Test' },
            current: { temperature: 20 }
        };

        // Set cache with old timestamp
        const cacheObject = {
            data: mockWeatherData,
            timestamp: Date.now() - 10 * 60 * 1000 // 10 minutes ago
        };

        localStorage.setItem(CONFIG.STORAGE_KEYS.weatherCache, JSON.stringify(cacheObject));

        const retrieved = weatherAPI.getCachedData();
        expect(retrieved).toBeNull();
    });

    test('should format hourly data for charts', () => {
        const mockWeatherData = {
            hourly: {
                time: ['2024-01-01T00:00', '2024-01-01T01:00', '2024-01-01T02:00'],
                temperature: [20, 19, 18],
                humidity: [65, 70, 75],
                precipitation: [0, 0.5, 1],
                wind_speed: [10, 12, 15]
            }
        };

        weatherAPI.currentWeatherData = mockWeatherData;
        const chartData = weatherAPI.getHourlyChartData();

        expect(chartData.labels).toHaveLength(3);
        expect(chartData.temperature).toEqual([20, 19, 18]);
        expect(chartData.humidity).toEqual([65, 70, 75]);
    });
});

// ==========================================
// TESTS FOR WeatherAlerts
// ==========================================

describe('WeatherAlerts', () => {
    beforeEach(() => {
        localStorage.clear();
        weatherAlerts.clearAlerts();
    });

    test('should initialize with correct properties', () => {
        expect(weatherAlerts.enableNotifications).toBe(true);
        expect(weatherAlerts.alertThreshold).toBe('severe');
        expect(weatherAlerts.alerts).toEqual([]);
    });

    test('should save and load preferences', () => {
        weatherAlerts.enableNotifications = false;
        weatherAlerts.alertThreshold = 'moderate';
        weatherAlerts.savePreferences();

        // Clear and reload
        weatherAlerts.enableNotifications = true;
        weatherAlerts.loadPreferences();

        expect(weatherAlerts.enableNotifications).toBe(false);
        expect(weatherAlerts.alertThreshold).toBe('moderate');
    });

    test('should generate temperature alerts for extreme cold', () => {
        const mockWeatherData = {
            current: {
                temperature: -35,
                windSpeed: 20,
                pressure: 1000,
                precipitation: 0,
                humidity: 60,
                uvIndex: 0,
                weatherCode: 0,
                visibility: 10
            }
        };

        weatherAlerts.alertThreshold = 'extreme';
        const alerts = weatherAlerts.generateAlerts(mockWeatherData);

        expect(alerts.length).toBeGreaterThan(0);
        expect(alerts.some(a => a.type === 'extreme_cold')).toBe(true);
    });

    test('should generate temperature alerts for extreme heat', () => {
        const mockWeatherData = {
            current: {
                temperature: 50,
                windSpeed: 20,
                pressure: 1000,
                precipitation: 0,
                humidity: 60,
                uvIndex: 0,
                weatherCode: 0,
                visibility: 10
            }
        };

        weatherAlerts.alertThreshold = 'extreme';
        const alerts = weatherAlerts.generateAlerts(mockWeatherData);

        expect(alerts.length).toBeGreaterThan(0);
        expect(alerts.some(a => a.type === 'extreme_heat')).toBe(true);
    });

    test('should generate wind speed alerts', () => {
        const mockWeatherData = {
            current: {
                temperature: 20,
                windSpeed: 85,
                pressure: 1000,
                precipitation: 0,
                humidity: 60,
                uvIndex: 0,
                weatherCode: 0,
                visibility: 10
            }
        };

        weatherAlerts.alertThreshold = 'extreme';
        const alerts = weatherAlerts.generateAlerts(mockWeatherData);

        expect(alerts.some(a => a.type === 'extreme_wind')).toBe(true);
    });

    test('should format alerts correctly', () => {
        const mockAlert = {
            id: 'test_123',
            title: 'Test Alert',
            description: 'Test Description',
            severity: 'severe',
            type: 'test',
            timestamp: new Date()
        };

        const formatted = weatherAlerts.formatAlert(mockAlert);

        expect(formatted.title).toBe('Test Alert');
        expect(formatted.severity).toBe('severe');
        expect(formatted.className).toContain('alert-item');
    });

    test('should detect extreme alerts', () => {
        const extremeAlert = {
            type: 'test',
            severity: 'extreme',
            title: 'Extreme Alert',
            description: 'Test'
        };

        weatherAlerts.alerts = [extremeAlert];

        expect(weatherAlerts.hasExtremeAlerts()).toBe(true);
    });

    test('should get alert summary', () => {
        weatherAlerts.alerts = [
            { severity: 'extreme' },
            { severity: 'extreme' },
            { severity: 'severe' },
            { severity: 'moderate' }
        ];

        const summary = weatherAlerts.getAlertSummary();

        expect(summary.total).toBe(4);
        expect(summary.extreme).toBe(2);
        expect(summary.severe).toBe(1);
        expect(summary.moderate).toBe(1);
    });
});

// ==========================================
// TESTS FOR ChartManager
// ==========================================

describe('ChartManager', () => {
    test('should initialize with chart configs', () => {
        expect(chartManager.chartConfigs).toBeDefined();
        expect(chartManager.chartConfigs.temperature).toBeDefined();
        expect(chartManager.chartConfigs.humidity).toBeDefined();
        expect(chartManager.chartConfigs.wind).toBeDefined();
        expect(chartManager.chartConfigs.precipitation).toBeDefined();
    });

    test('should have correct temperature chart config', () => {
        const config = chartManager.chartConfigs.temperature;

        expect(config.type).toBe('line');
        expect(config.data.datasets).toHaveLength(1);
        expect(config.data.datasets[0].label).toBe('Temperature (°C)');
    });

    test('should have correct humidity chart config', () => {
        const config = chartManager.chartConfigs.humidity;

        expect(config.type).toBe('bar');
        expect(config.data.datasets).toHaveLength(2);
    });

    test('should have correct wind chart config', () => {
        const config = chartManager.chartConfigs.wind;

        expect(config.type).toBe('bar');
        expect(config.data.datasets[0].label).toContain('Wind Speed');
    });

    test('should have correct precipitation chart config', () => {
        const config = chartManager.chartConfigs.precipitation;

        expect(config.type).toBe('bar');
        expect(config.data.datasets[0].label).toContain('Precipitation');
    });
});

// ==========================================
// TESTS FOR UIManager
// ==========================================

describe('UIManager', () => {
    test('should cache DOM elements', () => {
        expect(uiManager.cache.searchBtn).toBeDefined();
        expect(uiManager.cache.locationInput).toBeDefined();
        expect(uiManager.cache.currentTemp).toBeDefined();
    });

    test('should format date correctly', () => {
        const formatted = uiManager.getFormattedDate();

        expect(typeof formatted).toBe('string');
        expect(formatted.length).toBeGreaterThan(0);
    });

    test('should get weather description from code', () => {
        const desc0 = uiManager.getWeatherDescription(0);
        expect(desc0).toBe('Clear sky');

        const desc65 = uiManager.getWeatherDescription(65);
        expect(desc65).toBe('Heavy rain');

        const desc95 = uiManager.getWeatherDescription(95);
        expect(desc95).toBe('Thunderstorm');
    });

    test('should get weather icon URL', () => {
        const url = uiManager.getWeatherIconUrl(0);

        expect(url).toContain('openweathermap.org');
        expect(url).toContain('wn');
        expect(url).toContain('@4x.png');
    });

    test('should get and clear search input', () => {
        uiManager.cache.locationInput.value = 'Test City';
        expect(uiManager.getSearchInput()).toBe('Test City');

        uiManager.clearSearchInput();
        expect(uiManager.getSearchInput()).toBe('');
    });

    test('should enable/disable search buttons', () => {
        uiManager.setSearchEnabled(false);
        expect(uiManager.cache.searchBtn.disabled).toBe(true);
        expect(uiManager.cache.geolocationBtn.disabled).toBe(true);

        uiManager.setSearchEnabled(true);
        expect(uiManager.cache.searchBtn.disabled).toBe(false);
        expect(uiManager.cache.geolocationBtn.disabled).toBe(false);
    });

    test('should update last update time', () => {
        uiManager.updateLastUpdateTime();
        const time = uiManager.cache.lastUpdate.textContent;

        expect(time).toBeTruthy();
        expect(time).not.toBe('--:--');
    });
});

// ==========================================
// TESTS FOR CONFIG
// ==========================================

describe('CONFIG', () => {
    test('should have required configuration keys', () => {
        expect(CONFIG.UNITS).toBe('metric');
        expect(CONFIG.AUTO_UPDATE_INTERVAL).toBe(10 * 60 * 1000);
        expect(CONFIG.STORAGE_KEYS).toBeDefined();
    });

    test('should have alert thresholds defined', () => {
        expect(CONFIG.ALERT_THRESHOLDS.moderate).toBeDefined();
        expect(CONFIG.ALERT_THRESHOLDS.severe).toBeDefined();
        expect(CONFIG.ALERT_THRESHOLDS.extreme).toBeDefined();
    });

    test('should have chart colors defined', () => {
        expect(CONFIG.CHART_COLORS.primary).toBeDefined();
        expect(CONFIG.CHART_COLORS.secondary).toBeDefined();
        expect(CONFIG.CHART_COLORS.danger).toBeDefined();
    });

    test('should have default location', () => {
        expect(CONFIG.DEFAULT_LOCATION.name).toBe('New York');
        expect(CONFIG.DEFAULT_LOCATION.lat).toBe(40.7128);
        expect(CONFIG.DEFAULT_LOCATION.lng).toBe(-74.0060);
    });
});
