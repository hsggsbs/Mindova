
// =====================================
// 1. SELECT HTML ELEMENTS
// =====================================

const timerDisplay = document.getElementById("timerDisplay");

const timerRing = document.getElementById("timerRing");

const timerStatus = document.getElementById("timerStatus");

const timerSubtitle = document.getElementById("timerSubtitle");

const timerMessage = document.getElementById("timerMessage");

const startTimer = document.getElementById("startTimer");

const startButtonText = document.getElementById("startButtonText");

const pauseTimer = document.getElementById("pauseTimer");

const resetTimer = document.getElementById("resetTimer");

const completedSessions = document.getElementById("completedSessions");

const modeButtons = document.querySelectorAll(".timer-mode-btn");


// =====================================
// 2. TIMER SETTINGS
// =====================================

// All durations are measured in seconds.

const timerModes = {

    focus: {
        duration: 25 * 60,

        status: ["Focus Time", "وقت التركيز"],

        subtitle: [
            "Time to concentrate",
            "حان وقت التركيز"
        ]
    },

    break: {
        duration: 5 * 60,

        status: ["Short Break", "استراحة قصيرة"],

        subtitle: [
            "Relax and recharge",
            "استرخِ واستعد نشاطك"
        ]
    }

};


// =====================================
// 3. TIMER VARIABLES
// =====================================

let currentMode = "focus";

let timeLeft = timerModes[currentMode].duration;

let timerInterval = null;

let hasStarted = false;


// =====================================
// 4. COMPLETED SESSIONS STORAGE
// =====================================

const SESSIONS_KEY = "mindova-focus-sessions";

function loadCompletedSessions() {

    try {

        const savedSessions = localStorage.getItem(SESSIONS_KEY);

        const parsedSessions = Number(savedSessions);

        if (
            savedSessions === null ||
            !Number.isSafeInteger(parsedSessions) ||
            parsedSessions < 0
        ) {
            return 0;
        }

        return parsedSessions;

    } catch (error) {

        console.error("Could not load completed sessions:", error);

        return 0;

    }

}


let sessionCount = loadCompletedSessions();


// Save completed sessions
function saveCompletedSessions() {

    try {

        localStorage.setItem(
            SESSIONS_KEY,
            String(sessionCount)
        );

    } catch (error) {

        console.error("Could not save completed sessions:", error);

    }

}


// Update session counter
function updateSessionCount() {

    completedSessions.textContent = sessionCount;

}


// =====================================
// 5. TRANSLATION HELPER
// =====================================

function getText(english, arabic) {

    const isArabic = document.documentElement.lang === "ar";

    return isArabic ? arabic : english;

}


// =====================================
// 6. FORMAT TIMER DISPLAY
// =====================================

function formatTime(seconds) {

    const minutes = Math.floor(seconds / 60);

    const remainingSeconds = seconds % 60;

    const formattedMinutes = String(minutes).padStart(2, "0");

    const formattedSeconds = String(remainingSeconds).padStart(2, "0");

    return `${formattedMinutes}:${formattedSeconds}`;

}


// =====================================
// 7. TIMER MESSAGE
// =====================================

let messageEnglish =
    "Ready when you are. Start your focus session!";

let messageArabic =
    "أنت مستعد! ابدأ جلسة التركيز الخاصة بك.";


function setTimerMessage(english, arabic) {

    messageEnglish = english;

    messageArabic = arabic;

    timerMessage.textContent = getText(
        messageEnglish,
        messageArabic
    );

}


// =====================================
// 8. UPDATE TIMER DISPLAY
// =====================================

function updateTimerDisplay() {

    // Display minutes and seconds
    timerDisplay.textContent = formatTime(timeLeft);


    // Get current mode information
    const mode = timerModes[currentMode];


    // Update status and subtitle
    timerStatus.textContent = getText(
        mode.status[0],
        mode.status[1]
    );

    timerSubtitle.textContent = getText(
        mode.subtitle[0],
        mode.subtitle[1]
    );


    // Calculate remaining time percentage
    const progress = (timeLeft / mode.duration) * 100;


    // Update circular progress indicator
    timerRing.style.setProperty(
        "--progress",
        `${progress}%`
    );


    // Update session counter
    updateSessionCount();


    // Update control buttons
    updateTimerControls();

}


// =====================================
// 9. UPDATE TIMER CONTROLS
// =====================================

function updateTimerControls() {

    const isRunning = timerInterval !== null;

    startTimer.disabled = isRunning;

    pauseTimer.disabled = !isRunning;


    // Show Start or Resume
    startButtonText.textContent = isRunning
        ? getText("Running", "جاري التشغيل")
        : getText(
            hasStarted ? "Resume" : "Start",
            hasStarted ? "استكمال" : "ابدأ"
        );

}


// =====================================
// 10. START TIMER
// =====================================

function startPomodoro() {

    // Prevent multiple timers from running
    if (timerInterval !== null) {
        return;
    }

    hasStarted = true;

    setTimerMessage(
        "Stay focused. You've got this!",
        "حافظ على تركيزك. أنت تستطيع!"
    );

    // Start countdown
    timerInterval = setInterval(() => {

        if (timeLeft > 0) {

            timeLeft--;

            updateTimerDisplay();

        }

        // Check whether timer has finished
        if (timeLeft === 0) {

            finishPomodoro();

        }

    }, 1000);


    updateTimerControls();

}


// =====================================
// 11. PAUSE TIMER
// =====================================

function pausePomodoro() {

    if (timerInterval === null) {
        return;
    }

    clearInterval(timerInterval);

    timerInterval = null;

    setTimerMessage(
        "Timer paused. Take your time!",
        "تم إيقاف المؤقت مؤقتًا."
    );

    updateTimerControls();

}


// =====================================
// 12. RESET TIMER
// =====================================

function resetPomodoro() {

    // Stop the current timer
    clearInterval(timerInterval);

    timerInterval = null;

    // Restore the original duration
    timeLeft = timerModes[currentMode].duration;

    hasStarted = false;

    setTimerMessage(
        "Timer reset. Ready for a fresh start!",
        "تمت إعادة ضبط المؤقت. ابدأ من جديد!"
    );

    updateTimerDisplay();

}


// =====================================
// 13. FINISH TIMER
// =====================================

function finishPomodoro() {

    // Stop countdown
    clearInterval(timerInterval);

    timerInterval = null;

    hasStarted = false;


    // Check which session finished
    if (currentMode === "focus") {

        // Increase completed focus sessions
        sessionCount++;

        saveCompletedSessions();

        // Switch to the break mode
        switchMode("break");

        setTimerMessage(
            "Great work! Your focus session is complete. Time for a break!",
            "أحسنت! انتهت جلسة التركيز. حان وقت الاستراحة!"
        );

    } else {

        // Break session finished
        switchMode("focus");

        setTimerMessage(
            "Break completed! You're ready for another focus session.",
            "انتهت الاستراحة! أنت مستعد لجلسة تركيز جديدة."
        );

    }

}


// =====================================
// 14. SWITCH TIMER MODE
// =====================================

function switchMode(mode) {

    // Stop any active timer
    clearInterval(timerInterval);

    timerInterval = null;

    // Set the new mode
    currentMode = mode;

    // Reset time
    timeLeft = timerModes[currentMode].duration;

    hasStarted = false;


    // Update active mode button
    modeButtons.forEach((button) => {

        const isActive = button.dataset.mode === currentMode;

        button.classList.toggle("active", isActive);

        button.setAttribute(
            "aria-pressed",
            String(isActive)
        );

    });


    // Refresh the interface
    updateTimerDisplay();

}


// =====================================
// 15. MODE BUTTON EVENTS
// =====================================

modeButtons.forEach((button) => {

    button.addEventListener("click", () => {

        const selectedMode = button.dataset.mode;

        // Switch to selected mode
        switchMode(selectedMode);

        setTimerMessage(
            "Ready when you are. Start your session!",
            "أنت مستعد! ابدأ جلستك الآن."
        );

    });

});


// =====================================
// 16. TIMER BUTTON EVENTS
// =====================================

startTimer.addEventListener("click", startPomodoro);

pauseTimer.addEventListener("click", pausePomodoro);

resetTimer.addEventListener("click", () => {

    resetPomodoro();

});


// =====================================
// 17. LANGUAGE CHANGE
// =====================================

document.addEventListener("languageChanged", () => {

    // Refresh dynamically generated text
    updateTimerDisplay();

    timerMessage.textContent = getText(
        messageEnglish,
        messageArabic
    );

});


// =====================================
// 18. INITIAL DISPLAY
// =====================================

updateTimerDisplay();
