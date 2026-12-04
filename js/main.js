
// =========================
// 1. LANGUAGE TOGGLE
// =========================

const languageToggle = document.getElementById("languageToggle");

function changeLanguage(language) {

    const isArabic = language === "ar";

    // Change page language and direction
    document.documentElement.lang = language;
    document.documentElement.dir = isArabic ? "rtl" : "ltr";

    // Update all translated elements
    const translatedElements = document.querySelectorAll("[data-en][data-ar]");

    translatedElements.forEach((element) => {
        element.textContent = isArabic
            ? element.dataset.ar
            : element.dataset.en;
    });
// Translate input placeholders
document.querySelectorAll(
    "[data-placeholder-en][data-placeholder-ar]"
).forEach((element) => {

    element.placeholder = isArabic
        ? element.dataset.placeholderAr
        : element.dataset.placeholderEn;

});

// Notify other scripts that language has changed
document.dispatchEvent(new Event("languageChanged"));
    // Update language button
    languageToggle.textContent = isArabic ? "English" : "العربية";

    // Save selected language
    localStorage.setItem("mindova-language", language);
}


// Load saved language or use English
const savedLanguage = localStorage.getItem("mindova-language") || "en";

changeLanguage(savedLanguage);


// Switch language when button is clicked
languageToggle.addEventListener("click", () => {

    const currentLanguage = document.documentElement.lang;

    const newLanguage = currentLanguage === "en" ? "ar" : "en";

    changeLanguage(newLanguage);

});


// =========================
// 2. MOBILE NAVIGATION
// =========================

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {

    const isOpen = navLinks.classList.toggle("open");

    // Update accessibility state
    menuToggle.setAttribute("aria-expanded", isOpen);

    // Update button symbol
    menuToggle.textContent = isOpen ? "✕" : "☰";

});


// Close menu after clicking a navigation link
const navigationLinks = document.querySelectorAll(".nav-link");

navigationLinks.forEach((link) => {

    link.addEventListener("click", () => {

        navLinks.classList.remove("open");

        menuToggle.setAttribute("aria-expanded", "false");

        menuToggle.textContent = "☰";

    });

});


// =========================
// 3. FOOTER YEAR
// =========================

const currentYear = document.getElementById("currentYear");

currentYear.textContent = new Date().getFullYear();
