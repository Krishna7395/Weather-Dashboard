/**
 * UI Manager
 * Handles all DOM manipulation and UI updates
 */

class UIManager {
    /**
     * Initialize UI Manager
     */
    constructor() {
        this.cache = {};
        this.cacheElements();
    }

    /**
     * Cache DOM elements for better performance
     */
    cacheElements() {
        this.cache = {
            // Weather elements
            currentWeatherContainer: document.getElementById('currentWeatherContainer'),
            weatherContent: document.getElementById('weatherContent'),
            loadingSpinner: document.getElementById('loadingSpinner'),
            locationName: document.getElementById('locationName'),
            dateTime: document.getElementById('dateTime'),
            weatherIcon: document.getElementById('weatherIcon'),
            currentTemp: document.getElementById('currentTemp'),
            weatherDescription: document.getElementById('weatherDescription'),
            feelsLike: document.getElementById('feelsLike'),
            humidity: document.getElementById('humidity'),
            windSpeed: document.getElementById('windSpeed'),
            pressure: document.getElementById('pressure'),
            visibility: document.getElementById('visibility'),
            uvIndex: document.getElementById('uvIndex'),
            precipitation: document.getElementById('precipitation'),

            // Search elements
            locationInput: document.getElementById('locationInput'),
            searchBtn: document.getElementById('searchBtn'),
            geolocationBtn: document.getElementById('geolocationBtn'),
            alertContainer: document.getElementById('alertContainer'),

            // Forecast elements
            forecastContainer: document.getElementById('forecastContainer'),

            // Alerts elements
            weatherAlertsContainer: document.getElementById('weatherAlertsContainer'),
            alertToggle: document.getElementById('alertToggle'),
            alertThreshold: document.getElementById('alertThreshold'),

            // Update info
            lastUpdate: document.getElementById('lastUpdate')
        };
    }

    /**
     * Display current weather data
     * @param {Object} weatherData - Current weather data
     */
    displayWeatherData(weatherData) {
        if (!weatherData) {
            this.showError('No weather data available');
            return;
        }

        try {
            const current = weatherData.current;
            const location = weatherData.location;

            // Update location and time
            this.cache.locationName.textContent = location.name || 'Unknown Location';
            this.cache.dateTime.textContent = weatherData.formattedDate || this.getFormattedDate();

            // Update temperature
            this.cache.currentTemp.textContent = Math.round(current.temperature);
            this.cache.feelsLike.textContent = `Feels like ${Math.round(current.feelsLike)}°C`;

            // Update weather description and icon
            this.cache.weatherDescription.textContent = current.description || 'Unknown';
            this.cache.weatherIcon.src = current.iconUrl || '';
            this.cache.weatherIcon.alt = current.description || 'Weather icon';

            // Update weather details
            this.cache.humidity.textContent = `${current.humidity || '--'}%`;
            this.cache.windSpeed.textContent = `${(current.windSpeed || 0).toFixed(1)} km/h`;
            this.cache.pressure.textContent = `${current.pressure || '--'} hPa`;
            this.cache.visibility.textContent = `${(current.visibility || 10).toFixed(1)} km`;
            this.cache.uvIndex.textContent = `${(current.uvIndex || 0).toFixed(1)}`;
            this.cache.precipitation.textContent = `${(current.precipitation || 0).toFixed(1)} mm`;

            // Show content and hide spinner
            this.cache.loadingSpinner.style.display = 'none';
            this.cache.weatherContent.style.display = 'block';

            // Update last update time
            this.updateLastUpdateTime();

            console.log('Weather data displayed successfully');
        } catch (error) {
            console.error('Error displaying weather data:', error);
            this.showError('Error displaying weather data');
        }
    }

    /**
     * Display 5-day forecast
     * @param {Array} forecastData - Forecast data array
     */
    displayForecast(forecastData) {
        if (!forecastData || forecastData.length === 0) {
            this.cache.forecastContainer.innerHTML = '<p>No forecast data available</p>';
            return;
        }

        try {
            let html = '';

            // Get first 5 days
            const limit = Math.min(5, forecastData.time ? forecastData.time.length : forecastData.length);

            for (let i = 0; i < limit; i++) {
                let date, maxTemp, minTemp, description, iconUrl, precipitation;

                // Handle different data formats
                if (forecastData.time) {
                    // Open-Meteo format
                    date = new Date(forecastData.time[i]);
                    maxTemp = forecastData.maxTemp[i];
                    minTemp = forecastData.minTemp[i];
                    description = this.getWeatherDescription(forecastData.weatherCode[i]);
                    iconUrl = this.getWeatherIconUrl(forecastData.weatherCode[i]);
                    precipitation = forecastData.precipitation[i] || 0;
                } else {
                    // OpenWeatherMap format
                    date = new Date(forecastData[i].time);
                    maxTemp = forecastData[i].maxTemp;
                    minTemp = forecastData[i].minTemp;
                    description = forecastData[i].description;
                    iconUrl = forecastData[i].iconUrl || '';
                    precipitation = forecastData[i].precipitation || 0;
                }

                const dateStr = date.toLocaleDateString('en-US', { 
                    weekday: 'short', 
                    month: 'short', 
                    day: 'numeric' 
                });

                html += `
                    <div class="forecast-card">
                        <div class="forecast-date">${dateStr}</div>
                        <img src="${iconUrl}" alt="${description}" class="forecast-icon">
                        <div class="forecast-temp">
                            <span class="forecast-max">${Math.round(maxTemp)}°</span>
                            <span class="forecast-min">${Math.round(minTemp)}°</span>
                        </div>
                        <div class="forecast-description">${description}</div>
                        <div class="forecast-rain">🌧️ ${Math.round(precipitation)} mm</div>
                    </div>
                `;
            }

            this.cache.forecastContainer.innerHTML = html;
            console.log('Forecast displayed successfully');
        } catch (error) {
            console.error('Error displaying forecast:', error);
            this.cache.forecastContainer.innerHTML = '<p>Error loading forecast</p>';
        }
    }

    /**
     * Display weather alerts
     * @param {Array} alerts - Array of alert objects
     */
    displayAlerts(alerts) {
        if (!alerts || alerts.length === 0) {
            this.cache.weatherAlertsContainer.innerHTML = '<p class="no-alerts">No active weather alerts</p>';
            return;
        }

        try {
            let html = '';

            alerts.forEach(alert => {
                const formatted = weatherAlerts.formatAlert(alert);
                html += `
                    <div class="alert-item ${formatted.severity}">
                        <div class="alert-title">${formatted.title}</div>
                        <div class="alert-description">${formatted.description}</div>
                        <div class="alert-time">${formatted.timestamp}</div>
                    </div>
                `;
            });

            this.cache.weatherAlertsContainer.innerHTML = html;
            console.log(`Displayed ${alerts.length} alerts`);
        } catch (error) {
            console.error('Error displaying alerts:', error);
        }
    }

    /**
     * Show alert message (info/error/success)
     * @param {string} message - Alert message
     * @param {string} type - Alert type: 'success', 'error', 'warning'
     * @param {number} duration - Duration in milliseconds
     */
    showAlert(message, type = 'info', duration = 3000) {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert-message alert-${type === 'info' ? 'success' : type}`;
        alertDiv.textContent = message;

        this.cache.alertContainer.appendChild(alertDiv);

        // Auto-remove after duration
        if (duration > 0) {
            setTimeout(() => {
                alertDiv.remove();
            }, duration);
        }

        return alertDiv;
    }

    /**
     * Show error message
     * @param {string} message - Error message
     */
    showError(message) {
        console.error(message);
        this.showAlert(message, 'error', 4000);
        this.cache.loadingSpinner.style.display = 'none';
    }

    /**
     * Show loading state
     */
    showLoading() {
        this.cache.loadingSpinner.style.display = 'flex';
        this.cache.weatherContent.style.display = 'none';
    }

    /**
     * Update last update time
     */
    updateLastUpdateTime() {
        const now = new Date();
        const timeStr = now.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit',
            second: '2-digit'
        });
        this.cache.lastUpdate.textContent = timeStr;
    }

    /**
     * Format date to readable string
     * @returns {string} Formatted date
     */
    getFormattedDate() {
        const now = new Date();
        return now.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    /**
     * Get weather description from weather code
     * @param {number} code - Weather code
     * @returns {string} Weather description
     */
    getWeatherDescription(code) {
        const descriptions = {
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
        return descriptions[code] || 'Unknown';
    }

    /**
     * Get weather icon URL from weather code
     * @param {number} code - Weather code
     * @returns {string} Icon URL
     */
    getWeatherIconUrl(code) {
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
    }

    /**
     * Enable/disable search buttons
     * @param {boolean} enabled - Enable or disable
     */
    setSearchEnabled(enabled) {
        this.cache.searchBtn.disabled = !enabled;
        this.cache.geolocationBtn.disabled = !enabled;
    }

    /**
     * Get search input value
     * @returns {string} Input value
     */
    getSearchInput() {
        return this.cache.locationInput.value.trim();
    }

    /**
     * Clear search input
     */
    clearSearchInput() {
        this.cache.locationInput.value = '';
    }

    /**
     * Set focus on search input
     */
    focusSearchInput() {
        this.cache.locationInput.focus();
    }
}

// Create global instance
const uiManager = new UIManager();
