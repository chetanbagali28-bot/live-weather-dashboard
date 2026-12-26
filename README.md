# Live Weather Dashboard with Fetch API

**Project 04 | Full Stack Web Development**  
**Created by: Chetan Bagali (CB)**

A responsive weather website that searches for a city, fetches live conditions and renders a five-day forecast with the free Open-Meteo APIs.

## Features
- City search with input validation.
- `fetch()` and `async/await` for Geocoding and Forecast APIs.
- Current temperature, feels-like temperature, condition, humidity, wind speed and UV index.
- Five-day forecast with weather condition, daily high/low and rain probability.
- Weather-code mapping based on Open-Meteo weather codes.
- Loading, success, empty input, city-not-found and network error states.
- Search button disabled during requests and restored in `finally`.
- Last searched city stored in `localStorage` and restored on next visit.
- Responsive mobile and desktop layout.
- Dynamic DOM creation; user-entered city text is displayed with `textContent`.
- No API key, npm install or build step required.

## Run locally
1. Extract the ZIP.
2. Open this folder in VS Code.
3. Start `index.html` using the Live Server extension.
4. Search for Pune, Mumbai, London, Tokyo or another city.
5. Open browser DevTools → Network to inspect the API requests.

## Files
- `index.html` — page structure and result containers.
- `styles.css` — responsive layout, visual design, hover and reduced-motion styles.
- `script.js` — API calls, weather-code mapping, validation, error handling and DOM rendering.

## APIs
- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast`
- Documentation: https://open-meteo.com/en/docs

## Error handling note for submission
The app validates input before making requests. It checks `response.ok` before parsing JSON. Network failures, unsuccessful API responses and cities with no search results are caught and shown as friendly status messages. The search button is disabled during loading and re-enabled in a `finally` block whether the request succeeds or fails.

## Publish with GitHub Pages
Push the files to a GitHub repository, open **Settings → Pages**, select the deployment branch and root folder, then save. The published page requires an internet connection to retrieve weather data.
