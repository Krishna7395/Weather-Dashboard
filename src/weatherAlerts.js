/**
 * Weather Alerts System
 * Handles location-based weather alerts and notifications
 */

class WeatherAlerts {
    /**
     * Initialize Weather Alerts System
     */
    constructor() {
        this.alerts = [];
        this.enableNotifications = true;
        this.alertThreshold = 'severe';
        this.loadPreferences();
    }

    /**
     * Load user preferences from local storage
     */
    loadPreferences() {
        try {
            const prefs = localStorage.getItem(CONFIG.STORAGE_KEYS.userPreferences);
            if (prefs) {
                const parsed = JSON.parse(prefs);
                this.enableNotifications = parsed.enableNotifications ?? true;
                this.alertThreshold = parsed.alertThreshold ?? 'severe';
            }
        } catch (error) {
            console.warn('Error loading preferences:', error);
        }
    }

    /**
     * Save user preferences to local storage
     */
    savePreferences() {
        try {
            const prefs = {
                enableNotifications: this.enableNotifications,
                alertThreshold: this.alertThreshold
            };
            localStorage.setItem(CONFIG.STORAGE_KEYS.userPreferences, JSON.stringify(prefs));
        } catch (error) {
            console.warn('Error saving preferences:', error);
        }
    }

    /**
     * Check weather conditions and generate alerts
     * @param {Object} weatherData - Current weather data
     * @returns {Array} Array of active alerts
     */
    generateAlerts(weatherData) {
        if (!weatherData) {
            return [];
        }

        this.alerts = [];
        const current = weatherData.current;
        const thresholds = CONFIG.ALERT_THRESHOLDS[this.alertThreshold];

        // Temperature alerts
        if (current.temperature < thresholds.tempLow) {
            this.addAlert({
                type: 'extreme_cold',
                severity: 'extreme',
                title: '❄️ Extreme Cold Warning',
                description: `Temperature has dropped to ${current.temperature}°C. Take precautions against frostbite and hypothermia.`,
                temperature: current.temperature
            });
        } else if (current.temperature < thresholds.tempLow + 5) {
            this.addAlert({
                type: 'cold_warning',
                severity: 'severe',
                title: '🥶 Cold Weather Warning',
                description: `Temperature is ${current.temperature}°C. Dress warmly and limit outdoor exposure.`,
                temperature: current.temperature
            });
        }

        if (current.temperature > thresholds.tempHigh) {
            this.addAlert({
                type: 'extreme_heat',
                severity: 'extreme',
                title: '🔥 Extreme Heat Warning',
                description: `Temperature reached ${current.temperature}°C. Stay hydrated and avoid outdoor activities.`,
                temperature: current.temperature
            });
        } else if (current.temperature > thresholds.tempHigh - 5) {
            this.addAlert({
                type: 'heat_warning',
                severity: 'severe',
                title: '☀️ High Temperature Warning',
                description: `Temperature is ${current.temperature}°C. Take precautions against heat exhaustion.`,
                temperature: current.temperature
            });
        }

        // Wind speed alerts
        if (current.windSpeed > thresholds.windSpeed) {
            this.addAlert({
                type: 'extreme_wind',
                severity: 'extreme',
                title: '💨 Extreme Wind Warning',
                description: `Wind speed reached ${current.windSpeed} km/h. Stay indoors and secure loose objects.`,
                windSpeed: current.windSpeed
            });
        } else if (current.windSpeed > thresholds.windSpeed * 0.8) {
            this.addAlert({
                type: 'wind_warning',
                severity: 'severe',
                title: '🌪️ High Wind Warning',
                description: `Wind speed is ${current.windSpeed} km/h. Exercise caution outdoors.`,
                windSpeed: current.windSpeed
            });
        }

        // Pressure alerts (sudden drops can indicate storms)
        if (current.pressure < thresholds.pressure) {
            this.addAlert({
                type: 'low_pressure',
                severity: 'severe',
                title: '⚠️ Low Pressure Alert',
                description: `Atmospheric pressure is ${current.pressure} hPa. Stormy weather may be approaching.`,
                pressure: current.pressure
            });
        }

        // Precipitation alerts
        if (current.precipitation > 10) {
            this.addAlert({
                type: 'heavy_rain',
                severity: 'severe',
                title: '🌧️ Heavy Rainfall Alert',
                description: `Heavy rain detected (${current.precipitation} mm/h). Flooding risk possible. Avoid flooded areas.`,
                precipitation: current.precipitation
            });
        } else if (current.precipitation > 5) {
            this.addAlert({
                type: 'moderate_rain',
                severity: 'moderate',
                title: '🌧️ Moderate Rain',
                description: `Moderate rainfall (${current.precipitation} mm/h). Use umbrella and be careful while driving.`,
                precipitation: current.precipitation
            });
        }

        // Weather condition based alerts
        const weatherCode = current.weatherCode;
        if (weatherCode >= 80 && weatherCode <= 82) {
            this.addAlert({
                type: 'thunderstorm',
                severity: 'severe',
                title: '⛈️ Thunderstorm Warning',
                description: 'Thunderstorms in progress. Stay indoors and avoid using electrical devices.',
                weatherCode: weatherCode
            });
        } else if (weatherCode >= 95 && weatherCode <= 99) {
            this.addAlert({
                type: 'severe_thunderstorm',
                severity: 'extreme',
                title: '⛈️ Severe Thunderstorm Warning',
                description: 'Severe thunderstorm with possible hail. Seek immediate shelter.',
                weatherCode: weatherCode
            });
        }

        // UV Index alerts
        if (current.uvIndex >= 11) {
            this.addAlert({
                type: 'extreme_uv',
                severity: 'extreme',
                title: '☀️ Extreme UV Index',
                description: `UV Index is extremely high (${current.uvIndex}). Avoid sun exposure and use strong sunscreen.`,
                uvIndex: current.uvIndex
            });
        } else if (current.uvIndex >= 8) {
            this.addAlert({
                type: 'high_uv',
                severity: 'severe',
                title: '☀️ High UV Index',
                description: `UV Index is high (${current.uvIndex}). Use sunscreen and protective clothing.`,
                uvIndex: current.uvIndex
            });
        }

        // Visibility alerts
        const visibility = weatherData.current.visibility || 10;
        if (visibility < 1) {
            this.addAlert({
                type: 'fog_warning',
                severity: 'severe',
                title: '🌫️ Dense Fog Warning',
                description: `Visibility is severely limited (${visibility} km). Drive carefully with lights on.`,
                visibility: visibility
            });
        }

        // Filter alerts by enabled status
        if (!this.enableNotifications) {
            this.alerts = [];
        }

        return this.alerts;
    }

    /**
     * Add an alert to the alerts array
     * @param {Object} alert - Alert object
     */
    addAlert(alert) {
        // Ensure alert has required timestamp
        alert.timestamp = new Date();
        alert.id = `${alert.type}_${Date.now()}`;
        
        // Only add if not already present
        const exists = this.alerts.some(a => a.type === alert.type);
        if (!exists) {
            this.alerts.push(alert);
        }
    }

    /**
     * Clear all alerts
     */
    clearAlerts() {
        this.alerts = [];
    }

    /**
     * Get alerts by severity
     * @param {string} severity - Alert severity level
     * @returns {Array} Filtered alerts
     */
    getAlertsBySeverity(severity) {
        return this.alerts.filter(alert => alert.severity === severity);
    }

    /**
     * Request browser notification permission
     * @returns {Promise<boolean>} Permission status
     */
    async requestNotificationPermission() {
        if (!('Notification' in window)) {
            console.log('Notifications not supported');
            return false;
        }

        if (Notification.permission === 'granted') {
            return true;
        }

        if (Notification.permission !== 'denied') {
            try {
                const permission = await Notification.requestPermission();
                return permission === 'granted';
            } catch (error) {
                console.error('Error requesting notification permission:', error);
                return false;
            }
        }

        return false;
    }

    /**
     * Send browser notification for severe alerts
     * @param {Object} alert - Alert object
     */
    async sendNotification(alert) {
        if (!this.enableNotifications || !('Notification' in window)) {
            return;
        }

        if (Notification.permission !== 'granted') {
            const granted = await this.requestNotificationPermission();
            if (!granted) return;
        }

        const notification = new Notification(alert.title, {
            body: alert.description,
            icon: '/assets/weather-alert-icon.png',
            badge: '/assets/weather-alert-badge.png',
            tag: alert.id,
            requireInteraction: alert.severity === 'extreme'
        });

        // Auto-close notification after 10 seconds (if not extreme)
        if (alert.severity !== 'extreme') {
            setTimeout(() => notification.close(), 10000);
        }

        // Log notification click
        notification.addEventListener('click', () => {
            window.focus();
            notification.close();
        });
    }

    /**
     * Format alert for display
     * @param {Object} alert - Alert object
     * @returns {Object} Formatted alert
     */
    formatAlert(alert) {
        return {
            id: alert.id,
            title: alert.title,
            description: alert.description,
            severity: alert.severity,
            type: alert.type,
            timestamp: alert.timestamp.toLocaleTimeString(),
            className: `alert-item ${alert.severity}`
        };
    }

    /**
     * Get all active alerts
     * @returns {Array} Array of alerts
     */
    getAllAlerts() {
        return this.alerts;
    }

    /**
     * Check if there are any extreme alerts
     * @returns {boolean} True if extreme alerts exist
     */
    hasExtremeAlerts() {
        return this.alerts.some(alert => alert.severity === 'extreme');
    }

    /**
     * Get summary of alerts
     * @returns {Object} Alert summary
     */
    getAlertSummary() {
        return {
            total: this.alerts.length,
            extreme: this.alerts.filter(a => a.severity === 'extreme').length,
            severe: this.alerts.filter(a => a.severity === 'severe').length,
            moderate: this.alerts.filter(a => a.severity === 'moderate').length
        };
    }
}

// Create global instance
const weatherAlerts = new WeatherAlerts();
