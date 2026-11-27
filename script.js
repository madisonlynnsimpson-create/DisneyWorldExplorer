let rides = [];
let favorites = [];



const rideList = document.getElementById("ride-list");
const favoritesList = document.getElementById("favorites-list");
const searchInput = document.getElementById("search");
const parkFilter = document.getElementById("park-filter");



try {
favorites = JSON.parse(localStorage.getItem("favorites")) || [];

if (!Array.isArray(favorites)) {
favorites = [];
}
} catch (error) {
favorites = [];
}


async function loadRides() {
rideList.textContent = "Loading attractions...";

try {
const response = await fetch("rides.json");

if (!response.ok) {
throw new Error("Unable to load attractions.");
}

rides = await response.json();

filterRides();
displayFavorites();

} catch (error) {
rideList.textContent = "Unable to load attractions. Please try again.";
console.error(error);
}
}


function createRideCard(ride) {
const card = document.createElement("article");
card.className = "ride-card";

const name = document.createElement("h3");
name.textContent = ride.name;

const park = document.createElement("p");
park.textContent = ride.park;

const link = document.createElement("a");
link.href = ride.url;
link.textContent = "View Attraction Details";
link.target = "_blank";
link.rel = "noopener noreferrer";



const button = document.createElement("button");
button.type = "button";


if (favorites.includes(ride.id)) {
button.textContent = "♥ Remove Favorite";
} else {
button.textContent = "♡ Add to Favorites";
}


button.addEventListener("click", function () {
toggleFavorite(ride.id);
});


card.appendChild(name);
card.appendChild(park);

    
if (ride.note) {
const note = document.createElement("p");
note.className = "ride-note";
note.textContent = ride.note;
card.appendChild(note);
}

card.appendChild(link);
card.appendChild(button);


return card;
}



function displayRides(filteredRides) {
rideList.innerHTML = "";

if (filteredRides.length === 0) {
rideList.textContent = "No attractions found.";
return;
}


filteredRides.forEach(function (ride) {
rideList.appendChild(createRideCard(ride));
});
}


function filterRides() {
const searchText = searchInput.value.toLowerCase().trim();
const selectedPark = parkFilter.value;

const filteredRides = rides.filter(function (ride) {
const matchesSearch = ride.name.toLowerCase().includes(searchText);

const matchesPark =
selectedPark === "all" || ride.park === selectedPark;

return matchesSearch && matchesPark;
});

displayRides(filteredRides);
}



function toggleFavorite(id) {
if (favorites.includes(id)) {
favorites = favorites.filter(function (favoriteId) {
return favoriteId !== id;
});
} else {
favorites.push(id);
}


try {
localStorage.setItem("favorites", JSON.stringify(favorites));
} catch (error) {
console.error("Unable to save favorites:", error);
}


filterRides();
displayFavorites();
}


function displayFavorites() {
favoritesList.innerHTML = "";


const favoriteRides = rides.filter(function (ride) {
return favorites.includes(ride.id);
});


if (favoriteRides.length === 0) {
favoritesList.textContent = "No favorites added yet.";
return;
}


favoriteRides.forEach(function (ride) {
favoritesList.appendChild(createRideCard(ride));
});
}



searchInput.addEventListener("input", filterRides);
parkFilter.addEventListener("change", filterRides);


loadRides();



function getWeatherDescription(code) {

if (code === 0) {
return "Clear skies";
} else if (code === 1 || code === 2) {

return "Partly cloudy";
} else if (code === 3) {

return "Overcast";
} else if (code === 45 || code === 48) {
return "Foggy";

} else if (code >= 51 && code <= 57) {
return "Drizzle";
} else if (code >= 61 && code <= 67) {

return "Rainy";
} else if (code >= 71 && code <= 77) {
return "Snow";

} else if (code >= 80 && code <= 82) {
return "Rain showers";
} else if (code === 85 || code === 86) {

return "Snow showers";
} else if (code >= 95) {
return "Thunderstorms";

} else {
return "Unknown conditions";
}
}


async function loadWeather() {
const weatherInfo = document.getElementById("weather-info");

weatherInfo.textContent = "Loading Orlando weather...";

const apiURL = "https://api.open-meteo.com/v1/forecast?latitude=28.5383&longitude=-81.3792&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America%2FNew_York";

try {
const response = await fetch(apiURL);

if (!response.ok) {
throw new Error("Weather data unavailable.");
}

const data = await response.json();
const weather = data.current;

const description = getWeatherDescription(weather.weather_code);

weatherInfo.innerHTML = `
<span class="weather-temp">
${Math.round(weather.temperature_2m)}°F

</span>
<span class="weather-condition">
${description}
</span>

<span>Feels Like: ${Math.round(weather.apparent_temperature)}°F</span>

<span>Humidity: ${weather.relative_humidity_2m}%</span>

<span>Wind Speed: ${weather.wind_speed_10m} mph</span>

<small>
Weather data provided by

<a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">
Open-Meteo

</a>
</small>

`;

} catch (error) {
weatherInfo.textContent = "Unable to load weather. Please try again later.";
console.error(error);
}
}

loadWeather();
