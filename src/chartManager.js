/**
 * Chart Manager
 * Manages all Chart.js instances and data visualization
 */

class ChartManager {
    /**
     * Initialize Chart Manager
     */
    constructor() {
        this.charts = {};
        this.chartConfigs = this.getChartConfigs();
    }

    /**
     * Get chart configuration templates
     * @returns {Object} Chart configurations
     */
    getChartConfigs() {
        return {
            temperature: {
                type: 'line',
                data: {
                    labels: [],
                    datasets: [{
                        label: 'Temperature (°C)',
                        data: [],
                        borderColor: CONFIG.CHART_COLORS.primary,
                        backgroundColor: CONFIG.CHART_COLORS.primary_bg,
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 5,
                        pointBackgroundColor: CONFIG.CHART_COLORS.primary,
                        pointBorderColor: '#fff',
                        pointBorderWidth: 2,
                        pointHoverRadius: 7
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top',
                            labels: {
                                padding: 15,
                                font: { size: 12, weight: 'bold' },
                                color: '#2c3e50'
                            }
                        },
                        tooltip: {
                            backgroundColor: 'rgba(0, 0, 0, 0.7)',
                            padding: 12,
                            titleFont: { size: 14, weight: 'bold' },
                            bodyFont: { size: 12 },
                            borderColor: CONFIG.CHART_COLORS.primary,
                            borderWidth: 1,
                            displayColors: true,
                            callbacks: {
                                label: function(context) {
                                    return `${context.dataset.label}: ${context.parsed.y.toFixed(1)}°C`;
                                }
                            }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: false,
                            ticks: {
                                callback: function(value) {
                                    return value + '°C';
                                },
                                font: { size: 11 },
                                color: '#7f8c8d'
                            },
                            grid: {
                                color: 'rgba(0, 0, 0, 0.05)',
                                drawBorder: false
                            }
                        },
                        x: {
                            ticks: {
                                font: { size: 11 },
                                color: '#7f8c8d'
                            },
                            grid: {
                                display: false,
                                drawBorder: false
                            }
                        }
                    }
                }
            },

            humidity: {
                type: 'bar',
                data: {
                    labels: [],
                    datasets: [
                        {
                            label: 'Humidity (%)',
                            data: [],
                            backgroundColor: CONFIG.CHART_COLORS.secondary,
                            borderColor: CONFIG.CHART_COLORS.secondary,
                            borderWidth: 2,
                            borderRadius: 5,
                            yAxisID: 'y'
                        },
                        {
                            label: 'Pressure (hPa)',
                            data: [],
                            borderColor: CONFIG.CHART_COLORS.warning,
                            backgroundColor: CONFIG.CHART_COLORS.warning_bg,
                            borderWidth: 3,
                            fill: false,
                            tension: 0.4,
                            type: 'line',
                            yAxisID: 'y1',
                            pointRadius: 4,
                            pointBackgroundColor: CONFIG.CHART_COLORS.warning
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    interaction: {
                        mode: 'index',
                        intersect: false,
                    },
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top',
                            labels: {
                                padding: 15,
                                font: { size: 12, weight: 'bold' },
                                color: '#2c3e50',
                                usePointStyle: true
                            }
                        },
                        tooltip: {
                            backgroundColor: 'rgba(0, 0, 0, 0.7)',
                            padding: 12,
                            titleFont: { size: 14, weight: 'bold' },
                            bodyFont: { size: 12 },
                            displayColors: true
                        }
                    },
                    scales: {
                        y: {
                            type: 'linear',
                            display: true,
                            position: 'left',
                            ticks: {
                                callback: function(value) {
                                    return value + '%';
                                },
                                font: { size: 11 },
                                color: '#7f8c8d'
                            },
                            grid: {
                                color: 'rgba(0, 0, 0, 0.05)',
                                drawBorder: false
                            }
                        },
                        y1: {
                            type: 'linear',
                            display: true,
                            position: 'right',
                            ticks: {
                                callback: function(value) {
                                    return value + ' hPa';
                                },
                                font: { size: 11 },
                                color: '#7f8c8d'
                            },
                            grid: {
                                drawOnChartArea: false,
                                drawBorder: false
                            }
                        },
                        x: {
                            ticks: {
                                font: { size: 11 },
                                color: '#7f8c8d'
                            },
                            grid: {
                                display: false,
                                drawBorder: false
                            }
                        }
                    }
                }
            },

            wind: {
                type: 'bar',
                data: {
                    labels: [],
                    datasets: [{
                        label: 'Wind Speed (km/h)',
                        data: [],
                        backgroundColor: CONFIG.CHART_COLORS.danger,
                        borderColor: CONFIG.CHART_COLORS.danger,
                        borderWidth: 2,
                        borderRadius: 5
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top',
                            labels: {
                                padding: 15,
                                font: { size: 12, weight: 'bold' },
                                color: '#2c3e50'
                            }
                        },
                        tooltip: {
                            backgroundColor: 'rgba(0, 0, 0, 0.7)',
                            padding: 12,
                            titleFont: { size: 14, weight: 'bold' },
                            bodyFont: { size: 12 },
                            callbacks: {
                                label: function(context) {
                                    return `${context.dataset.label}: ${context.parsed.y.toFixed(1)} km/h`;
                                }
                            }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                callback: function(value) {
                                    return value + ' km/h';
                                },
                                font: { size: 11 },
                                color: '#7f8c8d'
                            },
                            grid: {
                                color: 'rgba(0, 0, 0, 0.05)',
                                drawBorder: false
                            }
                        },
                        x: {
                            ticks: {
                                font: { size: 11 },
                                color: '#7f8c8d'
                            },
                            grid: {
                                display: false,
                                drawBorder: false
                            }
                        }
                    }
                }
            },

            precipitation: {
                type: 'bar',
                data: {
                    labels: [],
                    datasets: [{
                        label: 'Precipitation (mm)',
                        data: [],
                        backgroundColor: CONFIG.CHART_COLORS.primary,
                        borderColor: CONFIG.CHART_COLORS.primary,
                        borderWidth: 2,
                        borderRadius: 5
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top',
                            labels: {
                                padding: 15,
                                font: { size: 12, weight: 'bold' },
                                color: '#2c3e50'
                            }
                        },
                        tooltip: {
                            backgroundColor: 'rgba(0, 0, 0, 0.7)',
                            padding: 12,
                            titleFont: { size: 14, weight: 'bold' },
                            bodyFont: { size: 12 },
                            callbacks: {
                                label: function(context) {
                                    return `${context.dataset.label}: ${context.parsed.y.toFixed(1)} mm`;
                                }
                            }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                callback: function(value) {
                                    return value + ' mm';
                                },
                                font: { size: 11 },
                                color: '#7f8c8d'
                            },
                            grid: {
                                color: 'rgba(0, 0, 0, 0.05)',
                                drawBorder: false
                            }
                        },
                        x: {
                            ticks: {
                                font: { size: 11 },
                                color: '#7f8c8d'
                            },
                            grid: {
                                display: false,
                                drawBorder: false
                            }
                        }
                    }
                }
            }
        };
    }

    /**
     * Initialize and create a chart
     * @param {string} chartId - Chart canvas ID
     * @param {string} chartType - Type of chart to create
     * @returns {Chart} Chart.js instance
     */
    createChart(chartId, chartType) {
        const canvas = document.getElementById(chartId);
        if (!canvas) {
            console.error(`Canvas element with ID "${chartId}" not found`);
            return null;
        }

        // Destroy existing chart if it exists
        if (this.charts[chartId]) {
            this.charts[chartId].destroy();
        }

        const config = JSON.parse(JSON.stringify(this.chartConfigs[chartType]));
        const ctx = canvas.getContext('2d');

        this.charts[chartId] = new Chart(ctx, config);
        return this.charts[chartId];
    }

    /**
     * Update temperature chart with hourly data
     * @param {Array} labels - Time labels
     * @param {Array} data - Temperature data
     */
    updateTemperatureChart(labels, data) {
        const chartId = 'temperatureChart';
        
        if (!this.charts[chartId]) {
            this.createChart(chartId, 'temperature');
        }

        const chart = this.charts[chartId];
        chart.data.labels = labels;
        chart.data.datasets[0].data = data;
        chart.update('none'); // Update without animation for performance
    }

    /**
     * Update humidity and pressure chart
     * @param {Array} labels - Time labels
     * @param {Array} humidityData - Humidity data
     * @param {Array} pressureData - Pressure data
     */
    updateHumidityChart(labels, humidityData, pressureData) {
        const chartId = 'humidityChart';
        
        if (!this.charts[chartId]) {
            this.createChart(chartId, 'humidity');
        }

        const chart = this.charts[chartId];
        chart.data.labels = labels;
        chart.data.datasets[0].data = humidityData;
        chart.data.datasets[1].data = pressureData;
        chart.update('none');
    }

    /**
     * Update wind speed chart
     * @param {Array} labels - Time labels
     * @param {Array} data - Wind speed data
     */
    updateWindChart(labels, data) {
        const chartId = 'windChart';
        
        if (!this.charts[chartId]) {
            this.createChart(chartId, 'wind');
        }

        const chart = this.charts[chartId];
        chart.data.labels = labels;
        chart.data.datasets[0].data = data;
        chart.update('none');
    }

    /**
     * Update precipitation chart with 5-day forecast
     * @param {Array} labels - Day labels
     * @param {Array} data - Precipitation data
     */
    updatePrecipitationChart(labels, data) {
        const chartId = 'precipitationChart';
        
        if (!this.charts[chartId]) {
            this.createChart(chartId, 'precipitation');
        }

        const chart = this.charts[chartId];
        chart.data.labels = labels;
        chart.data.datasets[0].data = data;
        chart.update('none');
    }

    /**
     * Update all charts with weather data
     * @param {Object} weatherData - Complete weather data
     */
    updateAllCharts(weatherData) {
        if (!weatherData) {
            console.error('No weather data provided for chart update');
            return;
        }

        try {
            const hourlyData = weatherAPI.getHourlyChartData();
            
            if (hourlyData) {
                // Update temperature chart
                this.updateTemperatureChart(hourlyData.labels, hourlyData.temperature);

                // Update humidity chart
                this.updateHumidityChart(hourlyData.labels, hourlyData.humidity, 
                    // Calculate average pressure for hourly (placeholder)
                    hourlyData.temperature.map(() => weatherData.current.pressure));

                // Update wind chart
                this.updateWindChart(hourlyData.labels, hourlyData.windSpeed);
            }

            // Update precipitation chart with daily forecast
            const dailyData = weatherAPI.getDailyForecast();
            if (dailyData && dailyData.length > 0) {
                const labels = dailyData.time.slice(0, 5).map(date => {
                    const d = new Date(date);
                    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
                });
                const precipitation = dailyData.precipitation.slice(0, 5);
                this.updatePrecipitationChart(labels, precipitation);
            }

            console.log('Charts updated successfully');
        } catch (error) {
            console.error('Error updating charts:', error);
        }
    }

    /**
     * Destroy all charts
     */
    destroyAllCharts() {
        Object.keys(this.charts).forEach(chartId => {
            if (this.charts[chartId]) {
                this.charts[chartId].destroy();
                delete this.charts[chartId];
            }
        });
    }

    /**
     * Get chart instance by ID
     * @param {string} chartId - Chart ID
     * @returns {Chart} Chart instance
     */
    getChart(chartId) {
        return this.charts[chartId] || null;
    }
}

// Create global instance
const chartManager = new ChartManager();
