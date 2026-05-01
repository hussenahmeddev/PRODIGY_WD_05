const apiKey = "4a30c9c83c380cbbda14db9632b101fe";
const weatherEl = document.getElementById("weather");
const errorEl = document.getElementById("error");
const iconEl = document.getElementById("icon");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const cityInput = document.getElementById("city");

cityInput.addEventListener("keypress", function (event) {
  if (event.key === "Enter") {
    event.preventDefault();
    getWeather();
  }
});

function setLoading(isLoading) {
  if (isLoading) {
    searchBtn.disabled = true;
    locationBtn.disabled = true;
    searchBtn.textContent = "Searching...";
    searchBtn.style.opacity = "0.7";
  } else {
    searchBtn.disabled = false;
    locationBtn.disabled = false;
    searchBtn.textContent = "Search";
    searchBtn.style.opacity = "1";
  }
}

async function getWeather() {
  const city = document.getElementById("city").value.trim();
  clearMessages();

  if (!city) {
    showError("Please enter a city name.");
    return;
  }

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;
  await fetchWeather(url);
}

function getWeatherByLocation() {
  clearMessages();

  if (!navigator.geolocation) {
    showError("Geolocation is not supported by your browser.");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const { latitude, longitude } = position.coords;
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`;
      await fetchWeather(url);
    },
    () => {
      showError("Unable to get your location. Please allow location access.");
    },
  );
}

async function fetchWeather(url) {
  setLoading(true);
  try {
    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      const message = data.message || "Unable to fetch weather data.";
      showError(message.charAt(0).toUpperCase() + message.slice(1));
      return;
    }

    showWeather(data);
  } catch (error) {
    showError(`Error fetching data: ${error.message}`);
  } finally {
    setLoading(false);
  }
}

function showWeather(data) {
  document.getElementById("cityName").innerText =
    `${data.name}, ${data.sys.country}`;
  document.getElementById("temp").innerText = `${Math.round(data.main.temp)}°C`;
  document.getElementById("desc").innerText =
    data.weather[0].description.replace(/\b\w/g, (l) => l.toUpperCase());
  document.getElementById("humidity").innerText =
    `Humidity: ${data.main.humidity}%`;
  document.getElementById("wind").innerText =
    `Wind: ${Math.round(data.wind.speed)} m/s`;

  const iconCode = data.weather[0].icon;
  iconEl.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  iconEl.hidden = false;

  weatherEl.hidden = false;
}

function showError(message) {
  errorEl.textContent = message;
  errorEl.hidden = false;
  weatherEl.hidden = true;
}

function clearMessages() {
  errorEl.hidden = true;
  weatherEl.hidden = true;
  iconEl.hidden = true;
  errorEl.textContent = "";
}
