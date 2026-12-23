
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const recentSearchesEl = document.getElementById('recentSearches');
const messageBox = document.getElementById('messageBox');
const weatherCard = document.getElementById('weatherCard');

const cityNameEl = document.getElementById('cityName');
const countryNameEl = document.getElementById('countryName');
const weatherIconEl = document.getElementById('weatherIcon');
const temperatureEl = document.getElementById('temperature');
const weatherDescEl = document.getElementById('weatherDesc');
const humidityEl = document.getElementById('humidity');
const windSpeedEl = document.getElementById('windSpeed');
const feelsLikeEl = document.getElementById('feelsLike');

const STORAGE_KEY = 'recent_weather_cities';


function getSavedCities() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
}


function saveCity(city) {
    let cities = getSavedCities();
    cities = cities.filter(item => item.toLowerCase() !== city.toLowerCase());
    cities.unshift(city);
    if (cities.length > 5) cities.pop();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cities));
    renderRecentSearches();
}


function renderRecentSearches() {
    const cities = getSavedCities();
    recentSearchesEl.innerHTML = '';

    cities.forEach(city => {
        const btn = document.createElement('button');
        btn.className = 'recent-chip';
        btn.textContent = city;
        btn.addEventListener('click', () => {
            cityInput.value = city;
            fetchWeather(city);
        });
        recentSearchesEl.appendChild(btn);
    });
}


function getWeatherInfo(code) {
    if (code === 0) return { desc: 'سماء صافية', icon: '☀️' };
    if (code <= 3) return { desc: 'غائم جزئياً', icon: '⛅' };
    if (code <= 48) return { desc: 'ضبابي', icon: '🌫️' };
    if (code <= 67) return { desc: 'ماطر', icon: '🌧️' };
    if (code <= 77) return { desc: 'مثلج', icon: '❄️' };
    if (code <= 82) return { desc: 'زخات مطر', icon: '🌦️' };
    return { desc: 'عواصف رعدية', icon: '⛈️' };
}


function showMessage(text, isError = false) {
    weatherCard.classList.add('hidden');
    messageBox.textContent = text;
    messageBox.classList.remove('hidden', 'error');
    if (isError) messageBox.classList.add('error');
}


async function fetchWeather(city) {
    const cleanCity = city.trim();
    if (!cleanCity) return;

    showMessage('جاري جلب بيانات الطقس...');

    try {
      
        const geoRes = await fetch(`https://open-meteo.com{encodeURIComponent(cleanCity)}&count=1&language=ar`);
        const geoData = await geoRes.json();

        if (!geoData.results || geoData.results.length === 0) {
            showMessage('لم يتم العثور على المدينة. تأكد من كتابة الاسم بشكل صحيح.', true);
            return;
        }

        const place = geoData.results[0];

       
        const weatherRes = await fetch(
            `https://open-meteo.com{place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m`
        );
        const weatherData = await weatherRes.json();
        const current = weatherData.current;

        const info = getWeatherInfo(current.weather_code);
        cityNameEl.textContent = place.name;
        countryNameEl.textContent = place.country || '';
        weatherIconEl.textContent = info.icon;
        temperatureEl.textContent = Math.round(current.temperature_2m);
        weatherDescEl.textContent = info.desc;
        humidityEl.textContent = `${current.relative_humidity_2m}%`;
        windSpeedEl.textContent = `${current.wind_speed_10m} كم/س`;
        feelsLikeEl.textContent = `${Math.round(current.apparent_temperature)}°C`;

        messageBox.classList.add('hidden');
        weatherCard.classList.remove('hidden');

        saveCity(place.name);
    } catch (error) {
        showMessage('حدث خطأ أثناء الاتصال بالخادم. تحقق من اتصال الإنترنت.', true);
    }
}


searchBtn.addEventListener('click', () => fetchWeather(cityInput.value));

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        fetchWeather(cityInput.value);
    }
});

renderRecentSearches();
