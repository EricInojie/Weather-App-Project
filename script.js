const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");

const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const uvIndex = document.getElementById("uvIndex");

const forecastContainer =
document.getElementById("forecastContainer");

const errorMessage =
document.getElementById("errorMessage");

const loading =
document.getElementById("loading");


/**
 * Converts weather codes to readable text
 */
function getWeatherDescription(code){

    const weatherCodes = {

        0:"Clear Sky",
        1:"Mainly Clear",
        2:"Partly Cloudy",
        3:"Overcast",

        45:"Fog",
        48:"Rime Fog",

        51:"Light Drizzle",
        53:"Moderate Drizzle",
        55:"Dense Drizzle",

        61:"Slight Rain",
        63:"Moderate Rain",
        65:"Heavy Rain",

        71:"Snow",
        80:"Rain Showers",
        95:"Thunderstorm"

    };

    return weatherCodes[code] || "Unknown";
}


/**
 * Returns weather icon
 */
function getWeatherIcon(code){

    if(code === 0) return "☀️";

    if(code <= 3) return "⛅";

    if(code >= 61) return "🌧️";

    if(code >= 71) return "❄️";

    return "☁️";
}


/**
 * Gets city coordinates
 */
async function getCoordinates(city){

    const url =
`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=en&format=json`;

    const response = await fetch(url);

    const data = await response.json();

    if(!data.results){
        throw new Error("City not found");
    }

    return data.results[0];
}


/**
 * Fetch weather data using coordinates
 */
async function getWeather(lat, lon){

    const url =
`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,uv_index&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto`;

    const response = await fetch(url);

    return await response.json();
}


/**
 * Displays current weather
 */
function displayCurrentWeather(location, weather){

    cityName.textContent =
`${location.name}, ${location.country}`;

    temperature.textContent =
`${Math.round(weather.current.temperature_2m)}°C`;

    description.textContent =
getWeatherDescription(weather.current.weather_code);

    humidity.textContent =
`${weather.current.relative_humidity_2m}%`;

    windSpeed.textContent =
`${weather.current.wind_speed_10m} km/h`;

    uvIndex.textContent =
weather.current.uv_index;
}


/**
 * Displays 5-day forecast
 */
function displayForecast(weather){

    forecastContainer.innerHTML = "";

    for(let i = 0; i < 5; i++){

        const date =
new Date(weather.daily.time[i]);

        const day =
date.toLocaleDateString("en-US", {
weekday:"long"
});

        const forecast =
`
<div class="forecast-item">

    <strong>${day}</strong>

    <span>
        ${getWeatherIcon(
            weather.daily.weather_code[i]
        )}
    </span>

    <span>
        ${Math.round(
            weather.daily.temperature_2m_max[i]
        )}°
        /
        ${Math.round(
            weather.daily.temperature_2m_min[i]
        )}°
    </span>

</div>
`;

        forecastContainer.innerHTML += forecast;
    }
}


/**
 * Searches city weather
 */
async function searchWeather(){

    const city = cityInput.value.trim();

    if(!city) return;

    errorMessage.textContent = "";

    loading.classList.remove("hidden");

    try{

        const location =
await getCoordinates(city);

        const weather =
await getWeather(
            location.latitude,
            location.longitude
        );

        displayCurrentWeather(
            location,
            weather
        );

        displayForecast(weather);

    }catch(error){

        errorMessage.textContent =
"City not found. Please try again.";

    }finally{

        loading.classList.add("hidden");
    }
}


searchBtn.addEventListener(
    "click",
    searchWeather
);

cityInput.addEventListener(
    "keypress",
    (event)=>{

        if(event.key === "Enter"){
            searchWeather();
        }
    }
);


/* Load Lagos by default */
window.addEventListener(
    "load",
    ()=>{

        cityInput.value = "Lagos";

        searchWeather();
    }
);