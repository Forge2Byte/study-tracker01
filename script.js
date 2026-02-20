// ==============================
// COUNTDOWN + LIVE CLOCK
// ==============================

// Target Date: 1 April 2026
const targetDate = new Date("April 1, 2026 00:00:00").getTime();

const daysLeftElement = document.getElementById("daysLeft");
const liveClockElement = document.getElementById("liveClock");

function updateCountdown() {

    const now = new Date().getTime();
    const difference = targetDate - now;

    if (difference <= 0) {
        daysLeftElement.innerText = "0 DAYS LEFT";
        return;
    }

    // Calculate days
    const days = Math.floor(difference / (1000 * 60 * 60 * 24));

    daysLeftElement.innerText = days + " DAYS LEFT";

    // Live Clock
   const nowDate = new Date();

let hours = nowDate.getHours();
const minutes = String(nowDate.getMinutes()).padStart(2, '0');
const seconds = String(nowDate.getSeconds()).padStart(2, '0');

let period = "AM";

if (hours >= 12) {
    period = "PM";
}

if (hours === 0) {
    hours = 12;
} else if (hours > 12) {
    hours = hours - 12;
}

hours = String(hours).padStart(2, '0');

liveClockElement.innerText = hours + ":" + minutes + ":" + seconds + " " + period;
}

// Update every second
setInterval(updateCountdown, 1000);

// Run immediately on load
updateCountdown();
// ==============================
// STUDY TIMER (STABLE VERSION)
// ==============================

const timerDisplay = document.getElementById("timerDisplay");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");
const endSessionBtn = document.getElementById("endSessionBtn");
const inputHours = document.getElementById("inputHours");
const inputMinutes = document.getElementById("inputMinutes");

let endTime = null;
let remainingTime = 0;
let initialDuration = 0;
let isRunning = false;

// LOAD STATE
function loadTimerState() {
    const saved = localStorage.getItem("studyTimer");

    if (!saved) return;

    const data = JSON.parse(saved);

    endTime = data.endTime;
    remainingTime = data.remainingTime;
    initialDuration = data.initialDuration;
    isRunning = data.isRunning;

    if (isRunning && endTime) {
        remainingTime = endTime - Date.now();

        if (remainingTime <= 0) {
            remainingTime = 0;
            isRunning = false;
        }
    }

    updateTimerDisplay();
}

// SAVE STATE
function saveTimerState() {
    localStorage.setItem("studyTimer", JSON.stringify({
        endTime,
        remainingTime,
        initialDuration,
        isRunning
    }));
}

// UPDATE DISPLAY
function updateTimerDisplay() {

    let total = remainingTime;

    if (isRunning && endTime) {
        total = endTime - Date.now();

        if (total <= 0) {
            total = 0;
            isRunning = false;
        }

        remainingTime = total;
        saveTimerState();
    }

    if (!total || total < 0) total = 0;

    const hours = Math.floor(total / (1000 * 60 * 60));
    const minutes = Math.floor((total % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((total % (1000 * 60)) / 1000);

    timerDisplay.innerText =
        String(hours).padStart(2, '0') + ":" +
        String(minutes).padStart(2, '0') + ":" +
        String(seconds).padStart(2, '0');
}

// START
startBtn.addEventListener("click", function () {

    if (isRunning) return;

    if (remainingTime === 0) {
        const h = parseInt(inputHours.value) || 0;
        const m = parseInt(inputMinutes.value) || 0;

        initialDuration = (h * 60 * 60 * 1000) + (m * 60 * 1000);
        remainingTime = initialDuration;
    }

    if (remainingTime <= 0) return;

    endTime = Date.now() + remainingTime;
    isRunning = true;
    saveTimerState();
});

// PAUSE
pauseBtn.addEventListener("click", function () {

    if (!isRunning) return;

    remainingTime = endTime - Date.now();
    isRunning = false;
    saveTimerState();
});

// RESET
resetBtn.addEventListener("click", function () {

    endTime = null;
    remainingTime = 0;
    initialDuration = 0;
    isRunning = false;

    inputHours.value = "";
    inputMinutes.value = "";

    saveTimerState();
    updateTimerDisplay();
});

setInterval(updateTimerDisplay, 1000);
loadTimerState();
// ==============================
// NOTES SYSTEM
// ==============================

const notesContainer = document.getElementById("notesContainer");

const startDate = new Date("February 21, 2026");
const endDate = new Date("April 9, 2026");

let studyLogs = JSON.parse(localStorage.getItem("studyLogs")) || {};

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return year + "-" + month + "-" + day;
}

function msToTime(ms) {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));

    return hours + "h " + minutes + "m";
}

function generateDateCards() {

    let current = new Date(startDate);

    while (current <= endDate) {

        const dateKey = formatDate(current);

        if (!studyLogs[dateKey]) {
            studyLogs[dateKey] = {
                total: 0,
                note: ""
            };
        }

        const card = document.createElement("div");
        card.className = "card";

        const dateTitle = document.createElement("h3");
        dateTitle.innerText = current.toDateString();

        const timeDisplay = document.createElement("p");
        timeDisplay.id = "time-" + dateKey;
        timeDisplay.innerText = "Studied: " + msToTime(studyLogs[dateKey].total);

        const textarea = document.createElement("textarea");
        textarea.value = studyLogs[dateKey].note;
        textarea.placeholder = "Write notes...";
        textarea.style.width = "100%";
        textarea.style.marginTop = "10px";

        textarea.addEventListener("input", function() {
            studyLogs[dateKey].note = textarea.value;
            localStorage.setItem("studyLogs", JSON.stringify(studyLogs));
        });

        card.appendChild(dateTitle);
        card.appendChild(timeDisplay);
        card.appendChild(textarea);

        notesContainer.appendChild(card);

        current.setDate(current.getDate() + 1);
    }

    localStorage.setItem("studyLogs", JSON.stringify(studyLogs));
}

generateDateCards();
endSessionBtn.addEventListener("click", function () {

    if (initialDuration <= 0) return;

    let studiedTime;

    if (isRunning && endTime) {
        studiedTime = initialDuration - (endTime - Date.now());
    } else {
        studiedTime = initialDuration - remainingTime;
    }

    if (studiedTime < 0) studiedTime = 0;

    const todayKey = formatDate(new Date());

    // Make sure today exists
    if (!studyLogs[todayKey]) {
        studyLogs[todayKey] = { total: 0, note: "" };
    }

    // Add studied time
    studyLogs[todayKey].total += studiedTime;

    // Save to localStorage
    localStorage.setItem("studyLogs", JSON.stringify(studyLogs));

    // Regenerate notes UI
    generateDateCards();

    // 🔥 HARD RESET TIMER
    isRunning = false;
    endTime = null;
    remainingTime = 0;
    initialDuration = 0;

    inputHours.value = "";
    inputMinutes.value = "";

    timerDisplay.innerText = "00:00:00";
});

// ==============================
// STEP 5 - FULLSCREEN MODE
// ==============================

const fullscreenBtn = document.getElementById("fullscreenBtn");
const timerSection = document.querySelector(".timer-section");
const countdownSection = document.querySelector(".countdown-section");
const notesSection = document.querySelector(".notes-section");

let isFullscreen = false;

fullscreenBtn.addEventListener("click", function () {

    if (!isFullscreen) {
        timerSection.classList.add("fullscreen-mode");
document.body.style.overflow = "hidden";
        countdownSection.classList.add("hidden-section");
        notesSection.classList.add("hidden-section");
        fullscreenBtn.innerText = "Exit Fullscreen";
        isFullscreen = true;
    } else {
        exitFullscreenMode();
    }
});

function exitFullscreenMode() {
    document.body.style.overflow = "auto";
    timerSection.classList.remove("fullscreen-mode");
    countdownSection.classList.remove("hidden-section");
    notesSection.classList.remove("hidden-section");
    fullscreenBtn.innerText = "Fullscreen";
    isFullscreen = false;
}

// ESC key exits fullscreen
document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && isFullscreen) {
        exitFullscreenMode();
    }
});
