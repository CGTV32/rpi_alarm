async function getWeatherData() {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=-38.048508&longitude=145.330424&current=temperature_2m,rain,wind_speed_10m,cloud_cover';

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();
        const temp = data.current.temperature_2m;
        const rain = data.current.rain;
        const wind = data.current.wind_speed_10m;
        const cloud = data.current.cloud_cover; // % 0-100
        return { temp, rain, wind, cloud };
    } catch (error) {
        console.error("Error fetching data:", error);
        throw error;
    }
}

// decide which icon to show based on rain, wind, and cloud cover
// tune these thresholds to taste

const now = new Date();
const time = now.toLocaleTimeString()

time_length = time.length;
am_pm = time.substring(time_length - 2, time_length)
function getWeatherIcon({ rain, wind, cloud }) {
    // rain takes priority over everything else
    if (rain >= 2.5) {
        return "rainy";
    }
    if (rain > 0) {
        return "lightrain";
    }

    // no rain — check wind next
    if (wind >= 25) {
        return "wind";
    }

    // no rain, not windy — fall back to cloud cover
    if (cloud >= 85) {
        return "two_clouds";
    }
    if (cloud >= 50) {
        return "cloudy";
    }
    if (cloud >= 20) {
        return "overcast";
    }


    if (time[0] >= 6 && am_pm === "pm") {
        return "moon";
    }

    return "sunny";
}

var audio = new Audio('audio/meow.wav');

const flashOverlay = document.getElementById("flash-overlay");

async function flashColors() {
    if (alarmGoing === true) {
        flashOverlay.style.opacity = "0.35";
        await delay(333);
        audio.play();
        flashOverlay.style.opacity = "0";
        await delay(333);
        audio.play();
    }
}

// get element for weather text
const weatherText = document.querySelector(".weather-text");

// get element for the weather img
const weatherImg = document.getElementById("weather-img");

// fetch weather data and update the weather text + icon
async function updateWeather() {
    try {
        const { temp, rain, wind, cloud } = await getWeatherData();
        weatherText.textContent = `${temp}°C`;

        const icon = getWeatherIcon({ rain, wind, cloud });
        // expects files named e.g. icons/sunny.png, icons/light-rain.png, etc.
        weatherImg.src = `icons/${icon}.png`;
        weatherImg.alt = icon;
    } catch (error) {
        weatherText.textContent = "Error fetching weather data";
    }
}
updateWeather();

// get element for typing result
const typingResult = document.getElementById("typing-result");

// get element for question text
const questionText = document.getElementById("math-question");

// get element for backspace key
const backspaceKey = document.getElementById("key-backspace");

// get element for time text
const timeText = document.querySelector(".time-text");

// get element for date text
const dateText = document.querySelector(".date-text");

// update time text every second
const updateTimeAndDate = () => {
    const dateObject = new Date();
    const time = dateObject.toLocaleTimeString();
    const date = dateObject.toDateString();
    timeText.textContent = time;
    dateText.textContent = date;
};
updateTimeAndDate();
setInterval(updateTimeAndDate, 1000);

// get elements for keypad buttons
const key_0 = document.getElementById("key0");
const key_1 = document.getElementById("key1");
const key_2 = document.getElementById("key2");
const key_3 = document.getElementById("key3");
const key_4 = document.getElementById("key4");
const key_5 = document.getElementById("key5");
const key_6 = document.getElementById("key6");
const key_7 = document.getElementById("key7");
const key_8 = document.getElementById("key8");
const key_9 = document.getElementById("key9");

const test = document.getElementById("test");

// get element for confirm key
const confirmKey = document.getElementById("confirm-key");

// create array of keypad elements
const keypadElements = [key_0, key_1, key_2, key_3, key_4, key_5, key_6, key_7, key_8, key_9];

// create equation
equationList = [];
for (let i = 0; i < 3; i++) {
    num1 = Math.floor(Math.random() * 1000);
    num2 = Math.floor(Math.random() * 1000);
    operators = ["+", "-"];
    operator = operators[Math.floor(Math.random() * operators.length)];
    equation = num1 + " " + operator + " " + num2;
    equationList.push(equation);
}

// add event listeners to keypad buttons
key_0.addEventListener("click", function () {
    typingResult.textContent += "0";
});
key_1.addEventListener("click", function () {
    typingResult.textContent += "1";
});
key_2.addEventListener("click", function () {
    typingResult.textContent += "2";
});
key_3.addEventListener("click", function () {
    typingResult.textContent += "3";
});
key_4.addEventListener("click", function () {
    typingResult.textContent += "4";
});
key_5.addEventListener("click", function () {
    typingResult.textContent += "5";
});
key_6.addEventListener("click", function () {
    typingResult.textContent += "6";
});
key_7.addEventListener("click", function () {
    typingResult.textContent += "7";
});
key_8.addEventListener("click", function () {
    typingResult.textContent += "8";
});
key_9.addEventListener("click", function () {
    typingResult.textContent += "9";
});

test.addEventListener("click", function () {
    const now = new Date();
    let nowStr = now.toLocaleTimeString();
    alarmStart = nowStr.slice(0, nowStr.indexOf(":") + 3);
});

//
// add 
//
backspaceKey.addEventListener("click", function () {
    if (typingResult.textContent.at(-1) == "-") {
        return; // prevent backspace from removing the negative sign
    }
    typingResult.textContent = typingResult.textContent.slice(0, -1);
});
confirmKey.addEventListener("click", function () {
    userAnswer = typingResult.textContent;
    if (userAnswer[0] == "0") { // remove leading zero if present
        userAnswer = userAnswer.slice(1);
    }
    if (userAnswer == equationAnswer) {
        console.log(num_correct, userAnswer, equationAnswer);
        alert("Correct!");
        num_correct++;
        displayEquation();

    }

    else {
        alert("Incorrect. Try again.");
        num_correct = 0;

        equationList = [];
        for (let i = 0; i < 3; i++) {
            num1 = Math.floor(Math.random() * 100);
            num2 = Math.floor(Math.random() * 100);
            operators = ["+", "-"];
            operator = operators[Math.floor(Math.random() * operators.length)];
            equation = num1 + " " + operator + " " + num2;
            equationList.push(equation);
        }

        displayEquation();
    }
});

var num_correct = 0;

function displayEquation() {
    if (num_correct == 3) {
        alert("Congratulations! You've solved all the equations!");
        alarmGoing = false;
        alarmDismissed = true; // prevent the alarm from re-arming this minute
        num_correct = 0;
        equationList = [];
        for (let i = 0; i < 3; i++) {
            num1 = Math.floor(Math.random() * 1000);
            num2 = Math.floor(Math.random() * 1000);
            operators = ["+", "-"];
            operator = operators[Math.floor(Math.random() * operators.length)];
            equation = num1 + " " + operator + " " + num2;
            equationList.push(equation);
        }

    }
    current_equation = equationList[num_correct];
    questionText.textContent = current_equation;
    equationAnswer = eval(current_equation);

    if (equationAnswer < 0) {
        typingResult.textContent = "-";
    }
    else {
        typingResult.textContent = "";
    }
}

displayEquation();


//
// swipe detection for page navigation (touch + mouse)
//
const pageWrapper = document.querySelector(".page-wrapper");

let startX = 0;
let endX = 0;
let isDragging = false;

// touch events (phones/tablets)
pageWrapper.addEventListener("touchstart", (e) => {
    startX = e.changedTouches[0].screenX;
});

pageWrapper.addEventListener("touchend", (e) => {
    endX = e.changedTouches[0].screenX;
    handleSwipe();
});

// mouse events (desktop testing)
pageWrapper.addEventListener("mousedown", (e) => {
    startX = e.screenX;
    isDragging = true;
});

pageWrapper.addEventListener("mouseup", (e) => {
    if (!isDragging) return;
    endX = e.screenX;
    isDragging = false;
    handleSwipe();
});

// optional: cancel drag if mouse leaves the wrapper while held down
pageWrapper.addEventListener("mouseleave", () => {
    isDragging = false;
});

function handleSwipe() {
    const swipeThreshold = 100; // minimum distance in pixels for a swipe to be registered
    const diff = startX - endX;

    if (diff > swipeThreshold) {
        pageWrapper.classList.add("show-page-two");
    } else if (diff < -swipeThreshold) {
        pageWrapper.classList.remove("show-page-two");
    }
}

//
// alarm time selector
//

let alarmStart

const opt1Element = document.getElementById("opt1");
const opt2Element = document.getElementById("opt2");
const opt3Element = document.getElementById("opt3");
const opt4Element = document.getElementById("opt4");

opt1Element.addEventListener("click", () => {
    alarmStart = opt1Element.textContent;
    opt1Element.style.backgroundColor = "var(--purple-deep)";
    opt1Element.style.color = "var(--cream)";
    opt2Element.style.backgroundColor = "var(--cream)";
    opt2Element.style.color = "var(--ink)"
    opt3Element.style.backgroundColor = "var(--cream)";
    opt3Element.style.color = "var(--ink)"
    opt4Element.style.backgroundColor = "var(--cream)";
    opt4Element.style.color = "var(--ink)"
});

opt2Element.addEventListener("click", () => {
    alarmStart = opt2Element.textContent;
    opt1Element.style.backgroundColor = "var(--cream)";
    opt1Element.style.color = "var(--ink)";
    opt2Element.style.backgroundColor = "var(--purple-deep)";
    opt2Element.style.color = "var(--cream)"
    opt3Element.style.backgroundColor = "var(--cream)";
    opt3Element.style.color = "var(--ink)"
    opt4Element.style.backgroundColor = "var(--cream)";
    opt4Element.style.color = "var(--ink)"
});

opt3Element.addEventListener("click", () => {
    alarmStart = opt3Element.textContent;
    opt1Element.style.backgroundColor = "var(--cream)";
    opt1Element.style.color = "var(--ink)"
    opt2Element.style.backgroundColor = "var(--cream)";
    opt2Element.style.color = "var(--ink)"
    opt3Element.style.backgroundColor = "var(--purple-deep)";
    opt3Element.style.color = "var(--cream)"
    opt4Element.style.backgroundColor = "var(--cream)";
    opt4Element.style.color = "var(--ink)"
});

opt4Element.addEventListener("click", () => {
    alarmStart = opt4Element.textContent;
    opt1Element.style.backgroundColor = "var(--cream)";
    opt1Element.style.color = "var(--ink)";
    opt2Element.style.backgroundColor = "var(--cream)";
    opt2Element.style.color = "var(--ink)"
    opt3Element.style.backgroundColor = "var(--cream)";
    opt3Element.style.color = "var(--ink)"
    opt4Element.style.backgroundColor = "var(--purple-deep)";
    opt4Element.style.color = "var(--cream)"
});

let alarmTime = new Date()
alarmTime = alarmTime.toLocaleTimeString()
let colonIndex = alarmTime.indexOf(":")
alarmTime = alarmTime.slice(0, colonIndex + 3)

alarmGoing = false

let alarmDismissed = false;

setInterval(() => {
    const now = new Date();
    let nowStr = now.toLocaleTimeString();
    let currentTime = nowStr.slice(0, nowStr.indexOf(":") + 3);

    if (currentTime === alarmStart) {
        if (!alarmDismissed) {
            alarmGoing = true;
            flashColors();
        }
    } else {
        alarmDismissed = false; // reset once the clock moves past the alarm minute
    }
}, 1000);

function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}