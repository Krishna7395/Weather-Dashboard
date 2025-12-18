/**
 * Weather Dashboard - Main Application
 * Orchestrates all functionality and handles user interactions
 */

class WeatherDashboard {
    /**
     * Initialize the Weather Dashboard
     */
    constructor() {
        this.currentWeatherData = null;
        this.autoUpdateInterval = null;
        this.chartUpdateInterval = null;
        this.lastLocationKey = CONFIG.STORAGE_KEYS.lastLocation;
        
        this.init();
    }

    /**
     * Initialize the application
     */
    async init() {
        console.log('[Dashboard] Initializing Weather Dashboard...');
        console.log('[Dashboard] Global objects available:');
        console.log('  - CONFIG:', typeof CONFIG !== 'undefined');
        console.log('  - weatherAPI:', typeof weatherAPI !== 'undefined');
        console.log('  - uiManager:', typeof uiManager !== 'undefined');
        console.log('  - chartManager:', typeof chartManager !== 'undefined');
        
        try {
            // Set up event listeners
            console.log('[Dashboard] Setting up event listeners...');
            this.setupEventListeners();

            // Load user preferences
            console.log('[Dashboard] Loading user preferences...');
            this.loadUserPreferences();

            // Try to load last location
            console.log('[Dashboard] Loading last location...');
            await this.loadLastLocation();

            // Start auto-update
            console.log('[Dashboard] Starting auto-update...');
            this.startAutoUpdate();

            console.log('[Dashboard] ✓ Weather Dashboard initialized successfully');
        } catch (error) {
            console.error('[Dashboard] ✗ Error initializing dashboard:', error);
            console.error('[Dashboard] Error stack:', error.stack);
            uiManager.showError('Failed to initialize dashboard: ' + error.message);
        }
    }

    /**
     * Set up event listeners
     */
    setupEventListeners() {
        // Search button
        uiManager.cache.searchBtn.addEventListener('click', () => this.handleSearch());

        // Enter key on input
        uiManager.cache.locationInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSearch();
            }
        });

        // Geolocation button
        uiManager.cache.geolocationBtn.addEventListener('click', () => this.handleGeolocation());

        // Alert toggle
        uiManager.cache.alertToggle.addEventListener('change', (e) => {
            weatherAlerts.enableNotifications = e.target.checked;
            weatherAlerts.savePreferences();
            this.updateAlerts();
        });

        // Alert threshold selector
        uiManager.cache.alertThreshold.addEventListener('change', (e) => {
            weatherAlerts.alertThreshold = e.target.value;
            weatherAlerts.savePreferences();
            this.updateAlerts();
        });

        // Prevent form submission
        document.addEventListener('submit', (e) => e.preventDefault());

        console.log('Event listeners set up');
    }

    /**
     * Load user preferences
     */
    loadUserPreferences() {
        uiManager.cache.alertToggle.checked = weatherAlerts.enableNotifications;
        uiManager.cache.alertThreshold.value = weatherAlerts.alertThreshold;
    }

    /**
     * Load last searched location
     */
    async loadLastLocation() {
        try {
            const lastLocation = localStorage.getItem(this.lastLocationKey);
            if (lastLocation) {
                const location = JSON.parse(lastLocation);
                console.log('Loading last location:', location);
                await this.fetchWeatherByCoordinates(location.lat, location.lng, location.name);
            } else {
                // Load default location if no last location
                console.log('No last location found, loading default:', CONFIG.DEFAULT_LOCATION.name);
                await this.fetchWeatherByCity(CONFIG.DEFAULT_LOCATION.name);
            }
        } catch (error) {
            console.error('Error loading last location:', error);
            // Fallback to default location
            try {
                console.log('Attempting fallback to default location...');
                await this.fetchWeatherByCity(CONFIG.DEFAULT_LOCATION.name);
            } catch (e) {
                console.error('Failed to load default location:', e);
                uiManager.showError('Unable to load weather data. Check your internet connection and try searching for a city.');
                // Show a helpful message
                uiManager.showAlert('⚠️ API Error: ' + (e.message || 'Unknown error'), 'error', 5000);
            }
        }
    }

    /**
     * Handle search button click
     */
    async handleSearch() {
        const searchInput = uiManager.getSearchInput();
        
        if (!searchInput) {
            uiManager.showAlert('Please enter a city name or coordinates', 'warning');
            return;
        }

        // Check if input is coordinates (lat,lng)
        const coordsMatch = searchInput.match(/^(-?\d+\.?\d*),\s*(-?\d+\.?\d*)$/);
        
        uiManager.showLoading();
        uiManager.setSearchEnabled(false);

        try {
            if (coordsMatch) {
                const lat = parseFloat(coordsMatch[1]);
                const lng = parseFloat(coordsMatch[2]);
                console.log('[App] Fetching weather by coordinates:', lat, lng);
                await this.fetchWeatherByCoordinates(lat, lng);
            } else {
                console.log('[App] Fetching weather for city:', searchInput);
                await this.fetchWeatherByCity(searchInput);
            }
            
            uiManager.showAlert(`✓ Weather updated for ${searchInput}`, 'success');
            uiManager.clearSearchInput();
        } catch (error) {
            console.error('[App] Search error:', error);
            console.error('[App] Error message:', error.message);
            console.error('[App] Error stack:', error.stack);
            uiManager.showError(`Could not find weather for "${searchInput}" - ${error.message}`);
            uiManager.showAlert('⚠️ Error: ' + (error.message || 'Failed to fetch weather'), 'error', 5000);
        } finally {
            uiManager.setSearchEnabled(true);
        }
    }        } finally {
            uiManager.setSearchEnabled(true);
        }
    }

    /**
     * Handle geolocation button click
     */
    async handleGeolocation() {
        uiManager.showLoading();
        uiManager.setSearchEnabled(false);

        try {
            uiManager.showAlert('Getting your location...', 'success', 2000);
            const position = await weatherAPI.getCurrentPosition();
            
            // Reverse geocode to get location name
            const geocoded = await weatherAPI.geocodeCity(
                `${position.lat},${position.lng}`
            );
            
            await this.fetchWeatherByCoordinates(
                position.lat, 
                position.lng, 
                geocoded?.name || 'Your Location'
            );
            
            uiManager.showAlert('✓ Using your current location', 'success');
        } catch (error) {
            console.error('Geolocation error:', error);
            uiManager.showError(`Geolocation failed: ${error.message}`);
        } finally {
            uiManager.setSearchEnabled(true);
        }
    }

    /**
     * Fetch weather by city name
     * @param {string} cityName - City name to search
     */
    async fetchWeatherByCity(cityName) {
        try {
            console.log('Fetching weather for city:', cityName);
            const weatherData = await weatherAPI.getWeatherByCity(cityName);
            this.displayWeather(weatherData);
        } catch (error) {
            throw new Error(`Failed to fetch weather for ${cityName}: ${error.message}`);
        }
    }

    /**
     * Fetch weather by coordinates
     * @param {number} lat - Latitude
     * @param {number} lng - Longitude
     * @param {string} locationName - Location name for display
     */
    async fetchWeatherByCoordinates(lat, lng, locationName = '') {
        try {
            console.log('Fetching weather for coordinates:', lat, lng);
            const weatherData = await weatherAPI.getWeatherOpenMeteo(lat, lng, locationName);
            this.displayWeather(weatherData);
        } catch (error) {
            throw new Error(`Failed to fetch weather: ${error.message}`);
        }
    }

    /**
     * Display weather data and update UI
     * @param {Object} weatherData - Weather data object
     */
    displayWeather(weatherData) {
        try {
            // Store current weather data
            this.currentWeatherData = weatherData;

            // Save location to local storage
            this.saveLastLocation(weatherData.location);

            // Display current weather
            uiManager.displayWeatherData(weatherData);

            // Display forecast
            const forecastData = weatherAPI.getDailyForecast();
            uiManager.displayForecast(forecastData);

            // Update alerts
            this.updateAlerts();

            // Update charts
            this.updateCharts();

            console.log('Weather display complete');
        } catch (error) {
            console.error('Error displaying weather:', error);
            uiManager.showError('Error displaying weather data');
        }
    }

    /**
     * Update alerts based on current weather
     */
    updateAlerts() {
        try {
            if (!this.currentWeatherData) return;

            // Generate alerts
            const alerts = weatherAlerts.generateAlerts(this.currentWeatherData);

            // Display alerts in UI
            uiManager.displayAlerts(alerts);

            // Send notifications for severe/extreme alerts
            alerts.forEach(alert => {
                if (alert.severity === 'severe' || alert.severity === 'extreme') {
                    weatherAlerts.sendNotification(alert);
                }
            });

            console.log(`Generated ${alerts.length} alerts`);
        } catch (error) {
            console.error('Error updating alerts:', error);
        }
    }

    /**
     * Update all charts with current weather data
     */
    updateCharts() {
        try {
            if (!this.currentWeatherData) return;
            chartManager.updateAllCharts(this.currentWeatherData);
        } catch (error) {
            console.error('Error updating charts:', error);
        }
    }

    /**
     * Save last location to local storage
     * @param {Object} location - Location object
     */
    saveLastLocation(location) {
        try {
            const locationData = {
                name: location.name,
                lat: location.latitude,
                lng: location.longitude,
                timestamp: new Date().toISOString()
            };
            localStorage.setItem(this.lastLocationKey, JSON.stringify(locationData));
            console.log('Location saved:', location.name);
        } catch (error) {
            console.warn('Error saving location:', error);
        }
    }

    /**
     * Start auto-update of weather data
     */
    startAutoUpdate() {
        // Clear existing intervals if any
        if (this.autoUpdateInterval) {
            clearInterval(this.autoUpdateInterval);
        }
        if (this.chartUpdateInterval) {
            clearInterval(this.chartUpdateInterval);
        }

        // Auto-update weather every 10 minutes
        this.autoUpdateInterval = setInterval(() => {
            if (this.currentWeatherData) {
                const location = this.currentWeatherData.location;
                console.log('Auto-updating weather for:', location.name);
                
                this.fetchWeatherByCoordinates(
                    location.latitude, 
                    location.longitude, 
                    location.name
                ).catch(error => {
                    console.error('Auto-update failed:', error);
                });
            }
        }, CONFIG.AUTO_UPDATE_INTERVAL);

        // Update charts every 30 minutes
        this.chartUpdateInterval = setInterval(() => {
            this.updateCharts();
        }, CONFIG.CHART_UPDATE_INTERVAL);

        console.log('Auto-update started');
    }

    /**
     * Stop auto-update
     */
    stopAutoUpdate() {
        if (this.autoUpdateInterval) {
            clearInterval(this.autoUpdateInterval);
            this.autoUpdateInterval = null;
        }
        if (this.chartUpdateInterval) {
            clearInterval(this.chartUpdateInterval);
            this.chartUpdateInterval = null;
        }
        console.log('Auto-update stopped');
    }

    /**
     * Refresh weather data manually
     */
    async refreshWeather() {
        if (this.currentWeatherData) {
            const location = this.currentWeatherData.location;
            try {
                await this.fetchWeatherByCoordinates(
                    location.latitude, 
                    location.longitude, 
                    location.name
                );
                uiManager.showAlert('✓ Weather data refreshed', 'success');
            } catch (error) {
                uiManager.showError('Failed to refresh weather');
            }
        }
    }

    /**
     * Destroy dashboard and clean up
     */
    destroy() {
        this.stopAutoUpdate();
        chartManager.destroyAllCharts();
        console.log('Weather Dashboard destroyed');
    }
}

// Initialize dashboard when DOM is ready
let weatherDashboard;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        weatherDashboard = new WeatherDashboard();
    });
} else {
    weatherDashboard = new WeatherDashboard();
}

// Clean up on page unload
window.addEventListener('beforeunload', () => {
    if (weatherDashboard) {
        weatherDashboard.destroy();
    }
});
