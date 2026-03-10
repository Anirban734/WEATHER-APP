const cityInput = document.querySelector('.input_text');
const searchButton = document.querySelector('.search_icon');

const weatherInfoSection = document.querySelector('.weather_info');
const notFoundSection = document.querySelector('.not_found_message');
const searchCitySection = document.querySelector('.search_city_message');

const positionOfLocation = document.querySelector('.location_pos');
const currentDate = document.querySelector('.current_date.regular_txt');
const humidity_txt = document.querySelector('.regular_txt-humidity');
const wind_txt = document.querySelector('.regular_txt_wind');
const current_condition = document.querySelector('.condition_text');
const forecastItems = document.querySelectorAll('.forecast-item');
const apiKeys = '11bbf1281141bd59e8931cb4ea971c93';



searchButton.addEventListener('click', () => {
  if (cityInput.value.trim() !== '') {
    updateWeatherInfo(cityInput.value);
    cityInput.value = '';
    cityInput.blur();
  }
});

cityInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && cityInput.value.trim() !== '') {
    updateWeatherInfo(cityInput.value);
    cityInput.value = '';
    cityInput.blur();
  }
});



async function getfetchData(city, endPoint) {
  const apiurl = `https://api.openweathermap.org/data/2.5/${endPoint}?q=${city}&appid=${apiKeys}&units=metric`;
  const response = await fetch(apiurl);
  return response.json();
}



async function updateWeatherInfo(city) {
  const weather_Data = await getfetchData(city, 'weather');

  if (weather_Data.cod !== 200) {
    showDisplaySection(notFoundSection);
    return;
  }

  const {
    name,
    main: { temp, humidity },
    weather: [{ main }],
    wind: { speed },
    dt,
    timezone
  } = weather_Data;

  
  positionOfLocation.textContent = name;

  
  current_condition.textContent = Math.round(temp) + '°C';

 
  humidity_txt.textContent =  humidity + '%';
  wind_txt.textContent = speed + ' km/h';

  
  const localTime = new Date(dt * 1000);
  const options = { weekday: 'short', day: '2-digit', month: 'short' };
  currentDate.textContent = localTime.toLocaleDateString('en-IN', options);

  showDisplaySection(weatherInfoSection);

  updateForecast(city);
}

async function updateForecast(city) {
  const forecastData = await getfetchData(city, 'forecast');

  if (forecastData.cod !== "200") return;

  
  const dailyForecast = forecastData.list.filter(item =>
    item.dt_txt.includes('12:00:00')
  );

  forecastItems.forEach((item, index) => {
    const data = dailyForecast[index];
    if (!data) return;

    const date = new Date((data.dt + forecastData.city.timezone) * 1000);
    const formattedDate = date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short'
    });

    const temp = Math.round(data.main.temp);
    const iconCode = data.weather[0].icon;
    const iconURL = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

    item.querySelector('.forecast_date_container').textContent = formattedDate;
    item.querySelector('.forecast_item_temp').textContent = temp + '°C';
    item.querySelector('.forecast_item_image').src = iconURL;
  });
}

function showDisplaySection(sectionToShow) {
  [weatherInfoSection, searchCitySection, notFoundSection]
    .forEach(sec => sec.style.display = 'none');

  sectionToShow.style.display = 'block';
}
