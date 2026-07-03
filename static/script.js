"use strict";

/* -------------------------------------------------------------------- */
/* Weather                                                               */
/* -------------------------------------------------------------------- */

const WEATHER_URL =
    "https://api.open-meteo.com/v1/forecast?latitude=-38.048508&longitude=145.330424&current=temperature_2m,rain,wind_speed_10m,cloud_cover";

async function getWeatherData() {
    const response = await fetch(WEATHER_URL);
    if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
    }
    const { current } = await response.json();
    return {
        temp: current.temperature_2m,
        rain: current.rain,
        wind: current.wind_speed_10m,
        cloud: current.cloud_cover, // % 0-100
    };
}

// decide which icon to show based on rain, wind, cloud cover, and time of day
// tune these thresholds to taste
function getWeatherIcon({ rain, wind, cloud }, hour) {
    if (rain >= 2.5) return "rainy";
    if (rain > 0) return "lightrain";
    if (wind >= 25) return "wind";
    if (cloud >= 85) return "two_clouds";
    if (cloud >= 50) return "cloudy";
    if (cloud >= 20) return "overcast";
    // no precipitation/wind/cloud signal — fall back to day/night
    return hour >= 18 || hour < 6 ? "moon" : "sunny";
}

const weatherText = document.querySelector(".weather-text");
const weatherImg = document.getElementById("weather-img");

async function updateWeather() {
    try {
        const weather = await getWeatherData();
        weatherText.textContent = `${weather.temp}°C`;
        const icon = getWeatherIcon(weather, new Date().getHours());
        weatherImg.src = `icons/${icon}.png`;
        weatherImg.alt = icon;
    } catch (error) {
        console.error("Error fetching weather data:", error);
        weatherText.textContent = "Error fetching weather data";
    }
}
updateWeather();

/* -------------------------------------------------------------------- */
/* Alarm flash + sound                                                  */
/* -------------------------------------------------------------------- */

const audio = new Audio("audio/meow.wav");
const flashOverlay = document.getElementById("flash-overlay");

function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function flashColors() {
    while (alarmGoing) {
        flashOverlay.style.opacity = "0.35";
        await delay(333);
        audio.play();
        flashOverlay.style.opacity = "0";
        await delay(333);
        audio.play();
    }
}

/* -------------------------------------------------------------------- */
/* Clock / date                                                         */
/* -------------------------------------------------------------------- */

const timeText = document.querySelector(".time-text");
const dateText = document.querySelector(".date-text");

// returns "H:MM" (matches the old `slice(0, indexOf(":") + 3)` truncation)
function shortTime(date) {
    const str = date.toLocaleTimeString();
    return str.slice(0, str.indexOf(":") + 3);
}

let alarmStart = null; // no alarm armed until the user picks a time (or hits test)
let alarmGoing = false;
let alarmDismissed = false;

function tick() {
    const now = new Date();
    timeText.textContent = now.toLocaleTimeString();
    dateText.textContent = now.toDateString();

    const currentTime = shortTime(now);
    if (alarmStart !== null && currentTime === alarmStart) {
        if (!alarmDismissed && !alarmGoing) {
            // only kick off one flashing/meowing loop per alarm — not one per tick
            alarmGoing = true;
            flashColors();
        }
    } else {
        alarmDismissed = false; // reset once the clock moves past the alarm minute
    }
}
tick();
setInterval(tick, 1000);

/* -------------------------------------------------------------------- */
/* Math-typing keypad                                                   */
/* -------------------------------------------------------------------- */

const typingResult = document.getElementById("typing-result");
const questionText = document.getElementById("math-question");
const keypad = document.querySelector(".num-key-container");
const confirmKey = document.getElementById("confirm-key");
const testKey = document.getElementById("test");

let equations = [];
let equationIndex = 0;

function makeEquations(count, max) {
    const ops = ["+", "-"];
    const list = [];
    for (let i = 0; i < count; i++) {
        const a = Math.floor(Math.random() * max);
        const b = Math.floor(Math.random() * max);
        const op = ops[Math.floor(Math.random() * ops.length)];
        const answer = op === "+" ? a + b : a - b;
        list.push({ text: `${a} ${op} ${b}`, answer });
    }
    return list;
}

function renderEquation() {
    const { text, answer } = equations[equationIndex];
    questionText.textContent = text;
    typingResult.textContent = answer < 0 ? "-" : "";
}

function newRound(count, max) {
    equations = makeEquations(count, max);
    equationIndex = 0;
    renderEquation();
}

// single delegated listener instead of 10 separate ones
keypad.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    if (button.id === "key-backspace") {
        if (typingResult.textContent.at(-1) === "-") return; // keep the sign
        typingResult.textContent = typingResult.textContent.slice(0, -1);
        return;
    }

    if (/^key[0-9]$/.test(button.id)) {
        typingResult.textContent += button.id.slice(3);
    }
});

testKey.addEventListener("click", () => {
    // fire the alarm right now, regardless of any previous dismissal
    alarmStart = shortTime(new Date());
    alarmDismissed = false;
    if (!alarmGoing) {
        alarmGoing = true;
        flashColors();
    }
});

confirmKey.addEventListener("click", () => {
    let userAnswer = typingResult.textContent;
    if (userAnswer[0] === "0") userAnswer = userAnswer.slice(1); // drop leading zero

    if (Number(userAnswer) === equations[equationIndex].answer) {
        equationIndex++;
        if (equationIndex >= equations.length) {
            alert("Congratulations! You've solved all the equations!");
            alarmGoing = false;
            alarmDismissed = true; // prevent the alarm from re-arming this minute
            newRound(3, 1000);
        } else {
            renderEquation();
        }
    } else {
        alert("Incorrect. Try again.");
        newRound(3, 100);
    }
});

newRound(3, 1000);

/* -------------------------------------------------------------------- */
/* Swipe navigation between pages                                       */
/* -------------------------------------------------------------------- */

const pageWrapper = document.querySelector(".page-wrapper");
const SWIPE_THRESHOLD = 100;
let startX = 0;
let isDragging = false;

function handleSwipe(diff) {
    if (diff > SWIPE_THRESHOLD) {
        pageWrapper.classList.add("show-page-two");
    } else if (diff < -SWIPE_THRESHOLD) {
        pageWrapper.classList.remove("show-page-two");
    }
}

pageWrapper.addEventListener("touchstart", (e) => {
    startX = e.changedTouches[0].screenX;
});
pageWrapper.addEventListener("touchend", (e) => {
    handleSwipe(startX - e.changedTouches[0].screenX);
});

pageWrapper.addEventListener("mousedown", (e) => {
    startX = e.screenX;
    isDragging = true;
});
pageWrapper.addEventListener("mouseup", (e) => {
    if (!isDragging) return;
    isDragging = false;
    handleSwipe(startX - e.screenX);
});
pageWrapper.addEventListener("mouseleave", () => {
    isDragging = false;
});

/* -------------------------------------------------------------------- */
/* Alarm time selector                                                  */
/* -------------------------------------------------------------------- */

const timeOptions = document.querySelectorAll(".time-option");

function selectOption(selected) {
    timeOptions.forEach((opt) => {
        const isSelected = opt === selected;
        opt.style.backgroundColor = isSelected ? "var(--purple-deep)" : "var(--cream)";
        opt.style.color = isSelected ? "var(--cream)" : "var(--ink)";
    });
    alarmStart = selected.textContent;
}

timeOptions.forEach((opt) => {
    opt.addEventListener("click", () => selectOption(opt));
});