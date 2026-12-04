
// =====================================
// 1. SELECT HTML ELEMENTS
// =====================================

const taskForm = document.getElementById("taskForm");

const taskTitle = document.getElementById("taskTitle");
const taskSubject = document.getElementById("taskSubject");
const taskDate = document.getElementById("taskDate");

const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const remainingTasks = document.getElementById("remainingTasks");

const progressPercentage = document.getElementById("progressPercentage");
const plannerProgressFill = document.getElementById("plannerProgressFill");
const progressSummary = document.getElementById("progressSummary");

const tasksCount = document.getElementById("tasksCount");
const formMessage = document.getElementById("formMessage");

const filterButtons = document.querySelectorAll(".filter-btn");


// =====================================
// 2. LOCAL STORAGE
// =====================================

const STORAGE_KEY = "mindova-tasks";

function loadTasks() {

    try {
        const savedTasks = localStorage.getItem(STORAGE_KEY);

        const parsedTasks = savedTasks ? JSON.parse(savedTasks) : [];

        return Array.isArray(parsedTasks) ? parsedTasks : [];

    } catch (error) {

        console.error("Could not load tasks:", error);

        return [];

    }

}

let tasks = loadTasks();


// Save tasks in Local Storage
function saveTasks() {

    try {

        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));

    } catch (error) {

        console.error("Could not save tasks:", error);

        showMessage(
            "Could not save your task. Check your browser storage.",
            "تعذر حفظ المهمة. تحقق من مساحة التخزين في المتصفح.",
            true
        );

    }

}


// =====================================
// 3. CURRENT FILTER
// =====================================

let currentFilter = "all";


// =====================================
// 4. TRANSLATION HELPERS
// =====================================

function getText(english, arabic) {

    const isArabic = document.documentElement.lang === "ar";

    return isArabic ? arabic : english;

}


function getSubjectName(subject) {

    const subjects = {
        Mathematics: ["Mathematics", "رياضيات"],
        Programming: ["Programming", "برمجة"],
        Physics: ["Physics", "فيزياء"],
        English: ["English", "إنجليزي"],
        Other: ["Other", "أخرى"]
    };

    const names = subjects[subject] || [subject, subject];

    return getText(names[0], names[1]);

}


// =====================================
// 5. SHOW FORM MESSAGE
// =====================================

function showMessage(english, arabic, isError = false) {

    formMessage.textContent = getText(english, arabic);

    formMessage.style.color = isError ? "#D65E67" : "#4CA581";

}


// =====================================
// 6. ADD NEW TASK
// =====================================

taskForm.addEventListener("submit", (event) => {

    // Prevent page refresh
    event.preventDefault();

    const title = taskTitle.value.trim();
    const subject = taskSubject.value;
    const date = taskDate.value;

    // Validate task title and subject
    if (!title || !subject) {

        showMessage(
            "Please enter a task name and select a subject.",
            "من فضلك أدخل اسم المهمة واختر المادة.",
            true
        );

        return;

    }

    // Create a new task
    const newTask = {

        id: Date.now().toString() + Math.random().toString(36).slice(2),

        title: title,

        subject: subject,

        date: date,

        completed: false

    };

    // Add task to array
    tasks.push(newTask);

    // Save changes
    saveTasks();

    // Reset form fields
    taskForm.reset();

    showMessage(
        "Your task was added successfully!",
        "تمت إضافة المهمة بنجاح."
    );

    // Refresh task list and statistics
    renderTasks();

});


// =====================================
// 7. CREATE TASK ELEMENT
// =====================================

function createTaskElement(task) {

    // Create task container
    const taskElement = document.createElement("article");

    taskElement.className = "task-item-card";

    if (task.completed) {

        taskElement.classList.add("is-completed");

    }


    // Create checkbox
    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";

    checkbox.className = "task-checkbox";

    checkbox.checked = task.completed;

    checkbox.setAttribute(
        "aria-label",
        getText("Mark task as completed", "تحديد المهمة كمكتملة")
    );


    // Update task status
    checkbox.addEventListener("change", () => {

        task.completed = checkbox.checked;

        saveTasks();

        renderTasks();

    });


    // Create task details container
    const details = document.createElement("div");

    details.className = "task-details";


    // Task title
    const title = document.createElement("h3");

    title.textContent = task.title;


    // Task information
    const meta = document.createElement("div");

    meta.className = "task-meta";


    // Subject
    const subject = document.createElement("span");

    subject.className = "task-subject";

    subject.textContent = getSubjectName(task.subject);


    // Due date
    const date = document.createElement("span");

    date.className = "task-date";

    if (task.date) {

        const formattedDate = new Date(
            `${task.date}T00:00:00`
        ).toLocaleDateString(
            document.documentElement.lang === "ar" ? "ar-EG" : "en-US"
        );

        date.textContent = "◷ " + formattedDate;

    } else {

        date.textContent = getText(
            "No due date",
            "بدون موعد نهائي"
        );

    }


    meta.append(subject, date);

    details.append(title, meta);


    // Create delete button
    const deleteButton = document.createElement("button");

    deleteButton.type = "button";

    deleteButton.className = "delete-task-btn";

    deleteButton.textContent = "×";

    deleteButton.setAttribute(
        "aria-label",
        getText("Delete task", "حذف المهمة")
    );

    deleteButton.title = getText("Delete task", "حذف المهمة");


    // Delete task
    deleteButton.addEventListener("click", () => {

        tasks = tasks.filter((item) => item.id !== task.id);

        saveTasks();

        renderTasks();

    });


    // Combine all elements
    taskElement.append(checkbox, details, deleteButton);

    return taskElement;

}


// =====================================
// 8. RENDER TASKS
// =====================================

function renderTasks() {

    // Get filtered tasks
    let filteredTasks = tasks;

    if (currentFilter === "active") {

        filteredTasks = tasks.filter(
            (task) => !task.completed
        );

    } else if (currentFilter === "completed") {

        filteredTasks = tasks.filter(
            (task) => task.completed
        );

    }


    // Remove previous task elements
    taskList.querySelectorAll(".task-item-card").forEach(
        (element) => element.remove()
    );


    // Empty state
    if (filteredTasks.length === 0) {

        emptyState.hidden = false;

        const heading = emptyState.querySelector("h3");

        const description = emptyState.querySelector("p");

        if (tasks.length === 0) {

            heading.textContent = getText(
                "No tasks yet",
                "لا توجد مهام حتى الآن"
            );

            description.textContent = getText(
                "Add your first study task and start organizing your day.",
                "أضف أول مهمة دراسية وابدأ في تنظيم يومك."
            );

        } else {

            heading.textContent = getText(
                "No tasks found",
                "لا توجد مهام هنا"
            );

            description.textContent = getText(
                "There are no tasks in this category.",
                "لا توجد مهام في هذا التصنيف."
            );

        }

    } else {

        emptyState.hidden = true;

        // Display filtered tasks
        filteredTasks.forEach((task) => {

            const taskElement = createTaskElement(task);

            taskList.appendChild(taskElement);

        });

    }


    // Update statistics
    updateStatistics();

}


// =====================================
// 9. UPDATE STATISTICS
// =====================================

function updateStatistics() {

    const total = tasks.length;

    const completed = tasks.filter(
        (task) => task.completed
    ).length;

    const remaining = total - completed;


    // Calculate completion percentage
    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);


    // Update statistics cards
    totalTasks.textContent = total;

    completedTasks.textContent = completed;

    remainingTasks.textContent = remaining;


    // Update progress
    progressPercentage.textContent = `${percentage}%`;

    plannerProgressFill.style.width = `${percentage}%`;


    // Update progress summary
    progressSummary.textContent = getText(
        `${completed} of ${total} tasks completed`,
        `أنجزت ${completed} من ${total} مهام`
    );


    // Update task count
    tasksCount.textContent = getText(
        `${total} tasks`,
        `${total} مهام`
    );

}


// =====================================
// 10. FILTER TASKS
// =====================================

filterButtons.forEach((button) => {

    button.addEventListener("click", () => {

        // Change current filter
        currentFilter = button.dataset.filter;

        // Update active button
        filterButtons.forEach((filter) => {

            filter.classList.remove("active");

        });

        button.classList.add("active");

        // Render filtered tasks
        renderTasks();

    });

});


// =====================================
// 11. UPDATE DYNAMIC CONTENT ON LANGUAGE CHANGE
// =====================================

document.addEventListener("languageChanged", () => {

    renderTasks();

    // Clear old form message
    formMessage.textContent = "";

});


// =====================================
// 12. INITIAL RENDER
// =====================================

renderTasks();
