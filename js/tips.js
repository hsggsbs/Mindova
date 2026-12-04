
// =====================================
// 1. SELECT ELEMENTSa
// =====================================

const searchInput = document.getElementById("tipsSearch");

const tipCards = document.querySelectorAll(".tip-card");

const filterButtons = document.querySelectorAll(".tips-filter-btn");

const emptyState = document.getElementById("tipsEmptyState");

const tipsTotal = document.getElementById("tipsTotal");


// =====================================
// 2. CURRENT CATEGORY
// =====================================

let selectedCategory = "all";


// =====================================
// 3. FILTER AND SEARCH TIPS
// =====================================

function updateTips() {

    // Get search value
    const searchValue = searchInput.value.trim().toLowerCase();

    let visibleCount = 0;


    tipCards.forEach((card) => {

        // Check selected category
        const matchesCategory =
            selectedCategory === "all" ||
            card.dataset.category === selectedCategory;


        // Search in English and Arabic
        const searchEnglish = card.dataset.searchEn.toLowerCase();

        const searchArabic = card.dataset.searchAr.toLowerCase();

        const matchesSearch =
            searchValue === "" ||
            searchEnglish.includes(searchValue) ||
            searchArabic.includes(searchValue);


        // Show or hide the card
        const isVisible = matchesCategory && matchesSearch;

        card.hidden = !isVisible;

        if (isVisible) {

            visibleCount++;

        }

    });


    // Update the number of visible tips
    const isArabic = document.documentElement.lang === "ar";

    tipsTotal.textContent = isArabic
        ? `${visibleCount} نصائح`
        : `${visibleCount} tips`;


    // Show empty state if no cards match
    emptyState.hidden = visibleCount !== 0;

}


// =====================================
// 4. CATEGORY BUTTONS
// =====================================

filterButtons.forEach((button) => {

    button.addEventListener("click", () => {

        // Get selected category
        selectedCategory = button.dataset.category;


        // Remove active class from all buttons
        filterButtons.forEach((filter) => {

            filter.classList.remove("active");

        });


        // Activate clicked button
        button.classList.add("active");


        // Update visible cards
        updateTips();

    });

});


// =====================================
// 5. SEARCH INPUT
// =====================================

searchInput.addEventListener("input", () => {

    updateTips();

});


// =====================================
// 6. LANGUAGE CHANGE
// =====================================

document.addEventListener("languageChanged", () => {

    updateTips();

});


// =====================================
// 7. INITIAL DISPLAY
// =====================================

updateTips();
