
// =====================================
// 1. SELECT HTML ELEMENTS
// =====================================

const feedbackForm = document.getElementById("feedbackForm");

const starButtons = document.querySelectorAll(".star-btn");

const ratingDescription = document.getElementById("ratingDescription");

const easeRating = document.getElementById("easeRating");

const favoritePage = document.getElementById("favoritePage");

const userFeedback = document.getElementById("userFeedback");

const feedbackFormMessage = document.getElementById("feedbackFormMessage");

const feedbackSuccess = document.getElementById("feedbackSuccess");

const submitAnother = document.getElementById("submitAnother");


// =====================================
// 2. RATING VARIABLES
// =====================================

let selectedRating = 0;

const ratingLabels = {

    1: ["Very poor", "سيئ جدًا"],

    2: ["Poor", "سيئ"],

    3: ["Average", "متوسط"],

    4: ["Good", "جيد"],

    5: ["Excellent", "ممتاز"]

};


// =====================================
// 3. TRANSLATION HELPER
// =====================================

function getText(english, arabic) {

    const isArabic = document.documentElement.lang === "ar";

    return isArabic ? arabic : english;

}


// =====================================
// 4. UPDATE STAR RATING
// =====================================

function updateRating() {

    starButtons.forEach((button) => {

        const rating = Number(button.dataset.rating);

        // Highlight selected stars
        const isSelected = rating <= selectedRating;

        button.classList.toggle("active", isSelected);

        button.setAttribute(
            "aria-pressed",
            String(rating === selectedRating)
        );


        // Update accessible button labels
        button.setAttribute(
            "aria-label",
            getText(
                `${rating} ${rating === 1 ? "star" : "stars"}`,
                `${rating} ${rating === 1 ? "نجمة" : "نجوم"}`
            )
        );

    });


    // Update rating description
    if (selectedRating === 0) {

        ratingDescription.textContent = getText(
            "Select your rating",
            "اختر تقييمك"
        );

    } else {

        const label = ratingLabels[selectedRating];

        ratingDescription.textContent = getText(
            label[0],
            label[1]
        );

    }

}


// =====================================
// 5. HANDLE STAR CLICKS
// =====================================

starButtons.forEach((button) => {

    button.addEventListener("click", () => {

        selectedRating = Number(button.dataset.rating);

        updateRating();

        // Clear previous validation message
        feedbackFormMessage.textContent = "";

    });

});


// =====================================
// 6. FEEDBACK STORAGE
// =====================================

const FEEDBACK_KEY = "mindova-feedback";


function loadFeedback() {

    try {

        const savedFeedback = localStorage.getItem(FEEDBACK_KEY);

        const parsedFeedback = savedFeedback
            ? JSON.parse(savedFeedback)
            : [];

        return Array.isArray(parsedFeedback)
            ? parsedFeedback
            : [];

    } catch (error) {

        console.error("Could not load feedback:", error);

        return [];

    }

}


let feedbackEntries = loadFeedback();


// =====================================
// 7. SHOW FORM MESSAGE
// =====================================

function showFeedbackMessage(english, arabic) {

    feedbackFormMessage.textContent = getText(
        english,
        arabic
    );

}


// =====================================
// 8. HANDLE FORM SUBMISSION
// =====================================

feedbackForm.addEventListener("submit", (event) => {

    // Prevent page refresh
    event.preventDefault();


    // Check star rating
    if (selectedRating === 0) {

        showFeedbackMessage(
            "Please select a star rating.",
            "من فضلك اختر تقييمًا بالنجوم."
        );

        starButtons[0].focus();

        return;

    }


    // Validate required select fields
    if (!feedbackForm.checkValidity()) {

        feedbackForm.reportValidity();

        showFeedbackMessage(
            "Please answer the required questions.",
            "من فضلك أجب عن الأسئلة المطلوبة."
        );

        return;

    }


    // Create feedback object
    const newFeedback = {

        id: Date.now().toString(),

        rating: selectedRating,

        easeOfUse: easeRating.value,

        favoritePage: favoritePage.value,

        comment: userFeedback.value.trim(),

        date: new Date().toISOString()

    };


    // Add feedback to the array
    feedbackEntries.push(newFeedback);


    // Save feedback in Local Storage
    try {

        localStorage.setItem(
            FEEDBACK_KEY,
            JSON.stringify(feedbackEntries)
        );

    } catch (error) {

        console.error("Could not save feedback:", error);

        feedbackEntries.pop();

        showFeedbackMessage(
            "Could not save your feedback. Please check browser storage.",
            "تعذر حفظ التقييم. تحقق من مساحة التخزين في المتصفح."
        );

        return;

    }


    // Reset form inputs
    feedbackForm.reset();

    selectedRating = 0;

    updateRating();


    // Hide form and show success message
    feedbackForm.hidden = true;

    feedbackSuccess.hidden = false;

    feedbackFormMessage.textContent = "";

});


// =====================================
// 9. SUBMIT ANOTHER RESPONSE
// =====================================

submitAnother.addEventListener("click", () => {

    // Hide success message
    feedbackSuccess.hidden = true;

    // Show feedback form
    feedbackForm.hidden = false;

    // Reset rating
    selectedRating = 0;

    updateRating();

    // Clear any old message
    feedbackFormMessage.textContent = "";

});


// =====================================
// 10. LANGUAGE CHANGE
// =====================================

document.addEventListener("languageChanged", () => {

    // Refresh rating descriptions and labels
    updateRating();

});


// =====================================
// 11. INITIAL DISPLAY
// =====================================

updateRating();
