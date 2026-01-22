const API_KEY = 'c448dbc7d020e23544c3d6ec2fa0fec3';
const BASE_URL = 'https://api.openweathermap.org/data/2.5/forecast';

class WeatherApp {
    constructor() {
        this.cityInput = document.getElementById('cityInput');
        this.getWeatherBtn = document.getElementById('getWeatherBtn');
        this.weatherContainer = document.getElementById('weatherContainer');
        this.rainWarning = document.getElementById('rainWarning');
        this.loading = document.getElementById('loading');
        this.error = document.getElementById('error');
        
        this.initEventListeners();
        this.getWeather(); // Load default weather on page load
    }
    
    initEventListeners() {
        this.getWeatherBtn.addEventListener('click', () => this.getWeather());
        this.cityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.getWeather();
            }
        });
    }
    
    async getWeather() {
        const city = this.cityInput.value.trim();
        if (!city) {
            this.showError('Please enter a city name');
            return;
        }
        
        this.showLoading();
        
        try {
            const response = await fetch(`${BASE_URL}?q=${city}&appid=${API_KEY}&units=metric`);
            
            if (!response.ok) {
                throw new Error('City not found');
            }
            
            const data = await response.json();
            this.displayWeather(data);
        } catch (error) {
            this.showError('Error fetching weather data. Please check the city name and try again.');
        }
    }
    
    displayWeather(data) {
        this.hideAll();
        
        // Get next 3 days of weather (taking one forecast per day around noon)
        const forecasts = this.getNext3Days(data.list);
        let hasRain = false;
        
        this.weatherContainer.innerHTML = '';
        
        forecasts.forEach((forecast, index) => {
            const weatherCard = this.createWeatherCard(forecast, index);
            this.weatherContainer.appendChild(weatherCard);
            
            // Check if it's going to rain
            if (this.isRainy(forecast.weather[0].main)) {
                hasRain = true;
            }
        });
        
        // Show rain warning if any day has rain
        if (hasRain) {
            this.rainWarning.classList.remove('hidden');
        }
        
        this.weatherContainer.classList.remove('hidden');
    }
    
    getNext3Days(forecastList) {
        const dailyForecasts = [];
        const today = new Date();
        
        // Group forecasts by date and take the one closest to noon (12:00)
        const forecastsByDate = {};
        
        forecastList.forEach(forecast => {
            const date = new Date(forecast.dt * 1000);
            const dateKey = date.toDateString();
            
            if (!forecastsByDate[dateKey]) {
                forecastsByDate[dateKey] = [];
            }
            forecastsByDate[dateKey].push(forecast);
        });
        
        // Get next 3 days starting from tomorrow
        const dates = Object.keys(forecastsByDate).slice(0, 3);
        
        dates.forEach(dateKey => {
            const dayForecasts = forecastsByDate[dateKey];
            // Find forecast closest to noon (12:00)
            const noonForecast = dayForecasts.reduce((closest, current) => {
                const currentHour = new Date(current.dt * 1000).getHours();
                const closestHour = new Date(closest.dt * 1000).getHours();
                
                return Math.abs(currentHour - 12) < Math.abs(closestHour - 12) ? current : closest;
            });
            
            dailyForecasts.push(noonForecast);
        });
        
        return dailyForecasts;
    }
    
    createWeatherCard(forecast, index) {
        const card = document.createElement('div');
        const date = new Date(forecast.dt * 1000);
        const isRainy = this.isRainy(forecast.weather[0].main);
        
        card.className = `weather-card ${isRainy ? 'rainy' : ''}`;
        
        const dayNames = ['Today', 'Tomorrow', 'Day After'];
        const dayName = index < dayNames.length ? dayNames[index] : date.toLocaleDateString('en-US', { weekday: 'long' });
        
        card.innerHTML = `
            <div class="date">${dayName}</div>
            <div class="date">${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
            <div class="temperature">${Math.round(forecast.main.temp)}°C</div>
            <div class="description">${forecast.weather[0].description}</div>
            <div class="details">
                <span>Feels like: ${Math.round(forecast.main.feels_like)}°C</span>
                <span>Humidity: ${forecast.main.humidity}%</span>
            </div>
            ${isRainy ? '<div style="font-size: 2em; margin-top: 10px;">🌧️</div>' : this.getWeatherIcon(forecast.weather[0].main)}
        `;
        
        return card;
    }
    
    isRainy(weatherMain) {
        const rainyConditions = ['Rain', 'Drizzle', 'Thunderstorm'];
        return rainyConditions.includes(weatherMain);
    }
    
    getWeatherIcon(weatherMain) {
        const icons = {
            'Clear': '☀️',
            'Clouds': '☁️',
            'Rain': '🌧️',
            'Drizzle': '🌦️',
            'Thunderstorm': '⛈️',
            'Snow': '❄️',
            'Mist': '🌫️',
            'Fog': '🌫️'
        };
        
        return `<div style="font-size: 2em; margin-top: 10px;">${icons[weatherMain] || '🌤️'}</div>`;
    }
    
    showLoading() {
        this.hideAll();
        this.loading.classList.remove('hidden');
    }
    
    showError(message) {
        this.hideAll();
        this.error.textContent = message;
        this.error.classList.remove('hidden');
    }
    
    hideAll() {
        this.loading.classList.add('hidden');
        this.error.classList.add('hidden');
        this.weatherContainer.classList.add('hidden');
        this.rainWarning.classList.add('hidden');
    }
}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new WeatherApp();
});