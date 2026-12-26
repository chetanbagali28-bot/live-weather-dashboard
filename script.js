// Weatherly | Chetan Bagali (CB) — Open-Meteo API, no API key required.
const GEOCODING_URL='https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL='https://api.open-meteo.com/v1/forecast';
const LAST_CITY_KEY='weatherly-last-city';
const form=document.getElementById('form'), cityInput=document.getElementById('city');
const submitButton=document.getElementById('submit'), statusBox=document.getElementById('status');
const results=document.getElementById('results'), forecastBox=document.getElementById('forecast');

const weatherCodes={
  0:'Clear sky',1:'Mainly clear',2:'Partly cloudy',3:'Overcast',45:'Fog',48:'Rime fog',
  51:'Light drizzle',53:'Moderate drizzle',55:'Dense drizzle',56:'Freezing drizzle',57:'Dense freezing drizzle',
  61:'Slight rain',63:'Moderate rain',65:'Heavy rain',66:'Light freezing rain',67:'Heavy freezing rain',
  71:'Slight snowfall',73:'Moderate snowfall',75:'Heavy snowfall',77:'Snow grains',
  80:'Rain showers',81:'Moderate rain showers',82:'Heavy rain showers',85:'Snow showers',86:'Heavy snow showers',
  95:'Thunderstorm',96:'Thunderstorm with hail',99:'Thunderstorm with heavy hail'
};
function weatherLabel(code){return weatherCodes[code]||'Weather unavailable';}
function weatherIcon(code){
  const sun='<circle cx="32" cy="32" r="11" fill="currentColor"/><g stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M32 5v7M32 52v7M5 32h7M52 32h7M13 13l5 5M46 46l5 5M51 13l-5 5M18 46l-5 5"/></g>';
  const cloud='<path d="M18 46h29a11 11 0 0 0 0-22 16 16 0 0 0-31-2A12 12 0 0 0 18 46Z" fill="#dce8f8" stroke="currentColor" stroke-width="2.5"/>';
  const rain='<path d="M18 39h29a11 11 0 0 0 0-22 16 16 0 0 0-31-2A12 12 0 0 0 18 39Z" fill="#dce8f8" stroke="currentColor" stroke-width="2.5"/><g stroke="#70b9ef" stroke-width="3" stroke-linecap="round"><path d="m22 45-3 7M34 45l-3 7M46 45l-3 7"/></g>';
  const snow='<path d="M18 39h29a11 11 0 0 0 0-22 16 16 0 0 0-31-2A12 12 0 0 0 18 39Z" fill="#dce8f8" stroke="currentColor" stroke-width="2.5"/><g stroke="#70b9ef" stroke-width="2.5"><path d="M23 46v9m-4-4h8m11-5v9m-4-4h8"/></g>';
  const fog='<path d="M18 34h29a11 11 0 0 0 0-22 16 16 0 0 0-31-2A12 12 0 0 0 18 34Z" fill="#dce8f8" stroke="currentColor" stroke-width="2.5"/><g stroke="#a8bad1" stroke-width="3"><path d="M10 43h44M15 51h34"/></g>';
  const storm='<path d="M18 38h29a11 11 0 0 0 0-22 16 16 0 0 0-31-2A12 12 0 0 0 18 38Z" fill="#dce8f8" stroke="currentColor" stroke-width="2.5"/><path d="m34 38-9 13h8l-2 10 12-16h-8l4-7Z" fill="#f2bd4d"/>';
  let art=cloud;
  if(code===0||code===1)art=sun;
  else if(code===2)art=sun+cloud;
  else if([45,48].includes(code))art=fog;
  else if([71,73,75,77,85,86].includes(code))art=snow;
  else if([95,96,99].includes(code))art=storm;
  else if([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code))art=rain;
  return `<svg class="weather-svg" viewBox="0 0 64 64" role="img" aria-label="${weatherLabel(code)}">${art}</svg>`;
}
async function fetchJson(url,errorMessage){
  let response;
  try{response=await fetch(url);}catch(error){throw new Error('Network problem. Check your internet connection and try again.');}
  if(!response.ok)throw new Error(errorMessage);
  return response.json();
}
async function findCity(name){
  const url=`${GEOCODING_URL}?name=${encodeURIComponent(name)}&count=1&language=en&format=json`;
  const data=await fetchJson(url,'The city search service is not responding.');
  if(!data.results||!data.results.length)throw new Error('City not found. Check the spelling or try a nearby city.');
  const c=data.results[0];
  return {name:c.name,country:c.country||'',region:c.admin1||'',latitude:c.latitude,longitude:c.longitude};
}
async function getWeather(lat,lon){
  const params=new URLSearchParams({latitude:lat,longitude:lon,
    current:'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m',
    daily:'weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,precipitation_probability_max',
    forecast_days:'5',timezone:'auto'});
  const data=await fetchJson(`${FORECAST_URL}?${params}`,'Could not load the forecast. Please try again.');
  if(!data.current||!data.daily)throw new Error('Weather data is temporarily unavailable for this location.');
  return data;
}
function setStatus(message,type=''){statusBox.textContent=message;statusBox.className=`status ${type}`.trim();}
function rounded(value){return Number.isFinite(value)?Math.round(value):'—';}
function renderCurrent(city,data){
  const c=data.current,d=data.daily;
  document.getElementById('place').textContent=[city.name,city.region,city.country].filter(Boolean).join(', ');
  document.getElementById('date').textContent=new Date(c.time).toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'});
  document.getElementById('temp').textContent=rounded(c.temperature_2m);
  document.getElementById('description').textContent=weatherLabel(c.weather_code);
  document.getElementById('feels').textContent=`Feels like ${rounded(c.apparent_temperature)}°C`;
  document.getElementById('wind').textContent=`${rounded(c.wind_speed_10m)} km/h`;
  document.getElementById('humidity').textContent=`${rounded(c.relative_humidity_2m)}%`;
  document.getElementById('uv').textContent=rounded(d.uv_index_max?.[0]);
  document.getElementById('current-icon').innerHTML=weatherIcon(c.weather_code);
}
function makeForecastCard(dateString,code,max,min,rainChance){
  const card=document.createElement('article');card.className='day-card';
  const day=document.createElement('div');day.className='day';
  day.textContent=new Date(`${dateString}T12:00:00`).toLocaleDateString(undefined,{weekday:'short'});
  const icon=document.createElement('div');icon.className='day-icon';icon.innerHTML=weatherIcon(code);
  const condition=document.createElement('div');condition.className='condition';condition.textContent=weatherLabel(code);
  const temps=document.createElement('div');temps.className='temps';
  const high=document.createElement('span');high.textContent=`${rounded(max)}°`;
  const low=document.createElement('span');low.className='low';low.textContent=`${rounded(min)}°`;
  temps.append(high,low);card.append(day,icon,condition,temps);
  if(Number.isFinite(rainChance)){const rain=document.createElement('div');rain.className='rain';rain.textContent=`Rain ${Math.round(rainChance)}%`;card.append(rain);}
  return card;
}
function renderForecast(data){
  forecastBox.replaceChildren();const d=data.daily;
  d.time.forEach((date,i)=>forecastBox.append(makeForecastCard(date,d.weather_code[i],d.temperature_2m_max[i],d.temperature_2m_min[i],d.precipitation_probability_max?.[i])));
}
async function searchWeather(value){
  const name=value.trim();
  if(!name){results.hidden=true;setStatus('Please enter a city name before searching.','error');cityInput.focus();return;}
  if(name.length<2){setStatus('Enter at least two characters for a city name.','error');return;}
  submitButton.disabled=true;submitButton.querySelector('span').textContent='Loading...';
  results.hidden=true;setStatus(`Finding weather for ${name}...`);
  try{
    const city=await findCity(name);const weather=await getWeather(city.latitude,city.longitude);
    renderCurrent(city,weather);renderForecast(weather);results.hidden=false;
    setStatus(`Weather loaded successfully for ${city.name}.`,'success');
    localStorage.setItem(LAST_CITY_KEY,city.name);
  }catch(error){results.hidden=true;setStatus(error.message||'Something went wrong. Please try again.','error');}
  finally{submitButton.disabled=false;submitButton.querySelector('span').textContent='Search weather';}
}
form.addEventListener('submit',event=>{event.preventDefault();searchWeather(cityInput.value);});
const lastCity=localStorage.getItem(LAST_CITY_KEY);
if(lastCity){cityInput.value=lastCity;searchWeather(lastCity);}
