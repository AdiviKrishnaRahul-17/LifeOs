
/* =====================================================
   LIFEOS
   Personal Productivity & Life Management Application
   HTML + CSS + JavaScript + LocalStorage
===================================================== */


/* =====================================================
   1. APPLICATION DATA & STORAGE
===================================================== */

const STORAGE_KEY = "lifeos_data";

const defaultData = {
    tasks: [],
    habits: [],
    events: [],
    goals: [],
    notes: [],
    journal: [],
    theme: "light"
};

function loadData() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (!saved) return structuredClone(defaultData);

        const parsed = JSON.parse(saved);

        return {
            ...defaultData,
            ...parsed
        };
    } catch (error) {
        console.error("Could not load LifeOS data:", error);
        return structuredClone(defaultData);
    }
}

let data = loadData();

function saveData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        return true;
    } catch (error) {
        alert("Unable to save data. Please export a backup or free browser storage.");
        console.error(error);
        return false;
    }
}


/* =====================================================
   2. COMMON HELPER FUNCTIONS
===================================================== */

const $ = selector => document.querySelector(selector);

function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function today() {
    const date = new Date();
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset)
        .toISOString().slice(0, 10);
}

function formatDate(date) {
    if (!date) return "No date";

    return new Date(date + "T00:00:00").toLocaleDateString(
        "en-IN",
        { day: "numeric", month: "short", year: "numeric" }
    );
}

function makeId() {
    return crypto.randomUUID
        ? crypto.randomUUID()
        : Date.now().toString() + Math.random().toString(16).slice(2);
}

function emptyMessage(message) {
    return `<div class="empty">${escapeHTML(message)}</div>`;
}

function pageHeading(title, description) {
    return `
        <div class="page-heading">
            <p class="eyebrow">YOUR PERSONAL WORKSPACE</p>
            <h1>${escapeHTML(title)}</h1>
            <p>${escapeHTML(description)}</p>
        </div>
    `;
}

function commit() {
    saveData();
    renderPage();
}


/* =====================================================
   3. APPLICATION NAVIGATION
===================================================== */

let currentView = "dashboard";

const viewDescriptions = {
    dashboard: ["Overview", "A clear picture of your day."],
    tasks: ["My Tasks", "Plan your work and keep track of progress."],
    habits: ["Habits", "Build routines one day at a time."],
    calendar: ["Calendar", "Keep track of important dates and events."],
    goals: ["Goals", "Turn bigger ambitions into smaller milestones."],
    notes: ["Notes", "Keep your ideas and thoughts in one place."],
    journal: ["Journal", "A space for your daily reflections."],
    focus: ["Focus", "Make time for uninterrupted work."],
    analytics: ["Analytics", "Review your progress and activity."],
    settings: ["Settings", "Manage your preferences and personal data."]
};

function navigate(view) {
    if (!viewDescriptions[view]) return;

    currentView = view;

    document.querySelectorAll("[data-view]").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.view === view
        );
    });

    renderPage();
}

document.addEventListener("click", event => {
    const navigation = event.target.closest("[data-view]");

    if (navigation) {
        event.preventDefault();
        navigate(navigation.dataset.view);
    }
});


/* =====================================================
   4. PAGE RENDERING
===================================================== */

function renderPage() {
    const content = $("#appContent");

    if (!content) return;

    const views = {
        dashboard: renderDashboard,
        tasks: renderTasks,
        habits: renderHabits,
        calendar: renderCalendar,
        goals: renderGoals,
        notes: renderNotes,
        journal: renderJournal,
        focus: renderFocus,
        analytics: renderAnalytics,
        settings: renderSettings
    };

    content.innerHTML = views[currentView]();

    document.querySelectorAll("[data-view]").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.view === currentView
        );
    });
}


/* =====================================================
   5. DASHBOARD
===================================================== */

function renderDashboard() {

    const completed = data.tasks.filter(task => task.completed).length;

    const pending = data.tasks.filter(task => !task.completed).length;

    const todayHabits = data.habits.filter(habit =>
        (habit.completedDates || []).includes(today())
    ).length;

    const todayEvents = data.events.filter(event =>
        event.date === today()
    );

    const rate = data.tasks.length
        ? Math.round(completed / data.tasks.length * 100)
        : 0;

    const greeting = new Date().getHours() < 12
        ? "Good morning."
        : new Date().getHours() < 17
        ? "Good afternoon."
        : "Good evening.";

    return `
        <div class="page-heading">
            <p class="eyebrow">YOUR PERSONAL WORKSPACE</p>
            <h1>${greeting}</h1>
            <p>Make today count, one step at a time.</p>
        </div>

        <div class="grid three">

            <div class="panel">
                <p class="stat-label">Total tasks</p>
                <div class="stat-number">${data.tasks.length}</div>
                <p class="muted">${pending} remaining</p>
            </div>

            <div class="panel">
                <p class="stat-label">Tasks completed</p>
                <div class="stat-number">${completed}</div>
                <p class="muted">${rate}% completion rate</p>
            </div>

            <div class="panel">
                <p class="stat-label">Habits completed today</p>
                <div class="stat-number">${todayHabits}/${data.habits.length}</div>
                <p class="muted">Daily consistency</p>
            </div>

        </div>

        <div class="grid" style="margin-top:20px">

            <div class="panel">
                <h3>Today's Tasks</h3>

                ${data.tasks.filter(task => !task.completed).slice(0, 5).map(task => `
                    <div class="list-item">
                        <div>
                            <div class="item-title">${escapeHTML(task.title)}</div>
                            <div class="item-meta">
                                ${escapeHTML(task.priority)} ·
                                ${formatDate(task.date)}
                            </div>
                        </div>

                        <button class="small-btn"
                            data-action="complete-task"
                            data-id="${escapeHTML(task.id)}">
                            Done
                        </button>
                    </div>
                `).join("") || emptyMessage("Nothing pending. Enjoy the breathing room.")}
                <button class="small-btn" data-view="tasks">View all tasks →</button>
            </div>

            <div class="panel">
                <h3>Today's Schedule</h3>

                ${todayEvents.map(event => `
                    <div class="list-item">
                        <div>
                            <div class="item-title">${escapeHTML(event.title)}</div>
                            <div class="item-meta">${escapeHTML(event.time || "Anytime")}</div>
                        </div>
                    </div>
                `).join("") || emptyMessage("No events scheduled for today.")}
                <button class="small-btn" data-view="calendar">Open calendar →</button>
            </div>

            <div class="panel">
                <h3>Daily Progress</h3>
                <div class="stat-number">${rate}%</div>
                <div class="progress-track">
                    <div class="progress-fill" style="width:${rate}%"></div>
                </div>
                <p class="muted" style="margin-top:12px">
                    Based on all your saved tasks.
                </p>
            </div>

            <div class="panel">
                <h3>My Goals</h3>
                ${data.goals.slice(0, 3).map(goal => `
                    <div class="list-item">
                        <div>
                            <div class="item-title">${escapeHTML(goal.title)}</div>
                            <div class="item-meta">${goal.progress}% complete</div>
                        </div>
                    </div>
                `).join("") || emptyMessage("Your goals will appear here.")}
                <button class="small-btn" data-view="goals">View goals →</button>
            </div>

        </div>
    `;
}


/* =====================================================
   6. TASK MANAGEMENT
===================================================== */

function renderTasks() {
    return `
        ${pageHeading("My Tasks", "Organize your work and keep track of what matters.")}

        <div class="panel">

            <form class="form" data-form="task">

                <div class="field">
                    <label>Task name</label>
                    <input name="title" placeholder="What needs to be done?" required maxlength="120">
                </div>

                <div class="form-row">

                    <div class="field">
                        <label>Priority</label>
                        <select name="priority">
                            <option>Low</option>
                            <option selected>Medium</option>
                            <option>High</option>
                        </select>
                    </div>

                    <div class="field">
                        <label>Due date</label>
                        <input type="date" name="date" value="${today()}">
                    </div>

                </div>

                <button class="primary-btn">Add Task</button>

            </form>

            <h3>Task List (${data.tasks.length})</h3>

            <div class="list">

                ${data.tasks.map(task => `
                    <div class="list-item">

                        <div>
                            <div class="item-title ${task.completed ? "completed" : ""}">
                                ${escapeHTML(task.title)}
                            </div>
                            <div class="item-meta">
                                ${escapeHTML(task.priority)} · ${formatDate(task.date)}
                                · ${task.completed ? "Completed" : "Pending"}
                            </div>
                        </div>

                        <div class="item-actions">

                            <button class="small-btn"
                                data-action="complete-task"
                                data-id="${escapeHTML(task.id)}">
                                ${task.completed ? "Undo" : "Done"}
                            </button>

                            <button class="small-btn"
                                data-action="edit-task"
                                data-id="${escapeHTML(task.id)}">
                                Edit
                            </button>

                            <button class="small-btn"
                                data-action="delete-task"
                                data-id="${escapeHTML(task.id)}">
                                Delete
                            </button>

                        </div>

                    </div>
                `).join("") || emptyMessage("No tasks yet. Add your first task above.")}

            </div>
        </div>
    `;
}

function addTask(form) {
    const values = new FormData(form);

    data.tasks.unshift({
        id: makeId(),
        title: values.get("title").trim(),
        priority: values.get("priority"),
        date: values.get("date"),
        completed: false,
        createdAt: new Date().toISOString()
    });

    commit();
}

function completeTask(id) {
    const task = data.tasks.find(item => item.id === id);
    if (!task) return;

    task.completed = !task.completed;
    commit();
}

function editTask(id) {
    const task = data.tasks.find(item => item.id === id);
    if (!task) return;

    const title = prompt("Edit task name:", task.title);

    if (title === null) return;

    if (!title.trim()) {
        alert("Task name cannot be empty.");
        return;
    }

    task.title = title.trim();
    commit();
}

function deleteTask(id) {
    if (!confirm("Delete this task?")) return;

    data.tasks = data.tasks.filter(task => task.id !== id);
    commit();
}


/* =====================================================
   7. HABIT TRACKER
===================================================== */

function renderHabits() {

    const completed = data.habits.filter(habit =>
        (habit.completedDates || []).includes(today())
    ).length;

    return `
        ${pageHeading("Habits", "Small routines can make a meaningful difference.")}

        <div class="panel">

            <form class="form" data-form="habit">

                <div class="field">
                    <label>New habit</label>
                    <input name="title" placeholder="Example: Read for 20 minutes" required maxlength="100">
                </div>

                <button class="primary-btn">Add Habit</button>

            </form>

            <h3>Today's Habits · ${completed}/${data.habits.length}</h3>

            <div class="progress-track">
                <div class="progress-fill" style="width:${data.habits.length ? completed / data.habits.length * 100 : 0}%"></div>
            </div>

            <div class="list" style="margin-top:15px">

                ${data.habits.map(habit => {
                    const dates = habit.completedDates || [];
                    const done = dates.includes(today());

                    return `
                        <div class="list-item">

                            <div>
                                <div class="item-title">${escapeHTML(habit.title)}</div>
                                <div class="item-meta">
                                    ${dates.length} recorded completions
                                </div>
                            </div>

                            <div class="item-actions">

                                <button class="small-btn"
                                    data-action="toggle-habit"
                                    data-id="${escapeHTML(habit.id)}">
                                    ${done ? "Completed ✓" : "Mark done"}
                                </button>

                                <button class="small-btn"
                                    data-action="delete-habit"
                                    data-id="${escapeHTML(habit.id)}">
                                    Delete
                                </button>

                            </div>

                        </div>
                    `;
                }).join("") || emptyMessage("Start with one small habit.")}

            </div>

        </div>
    `;
}

function toggleHabit(id) {
    const habit = data.habits.find(item => item.id === id);
    if (!habit) return;

    habit.completedDates = habit.completedDates || [];

    if (habit.completedDates.includes(today())) {
        habit.completedDates = habit.completedDates.filter(date => date !== today());
    } else {
        habit.completedDates.push(today());
    }

    commit();
}


/* =====================================================
   8. CALENDAR AND EVENTS
===================================================== */

function renderCalendar() {

    const events = [...data.events].sort((a, b) =>
        (a.date + a.time).localeCompare(b.date + b.time)
    );

    return `
        ${pageHeading("Calendar", "Keep important events and activities organized.")}

        <div class="panel">

            <form class="form" data-form="event">

                <div class="field">
                    <label>Event title</label>
                    <input name="title" placeholder="Example: Project submission" required maxlength="120">
                </div>

                <div class="form-row">

                    <div class="field">
                        <label>Date</label>
                        <input type="date" name="date" value="${today()}" required>
                    </div>

                    <div class="field">
                        <label>Time</label>
                        <input type="time" name="time">
                    </div>

                </div>

                <button class="primary-btn">Add Event</button>

            </form>

            <h3>Upcoming Events</h3>

            <div class="list">

                ${events.map(event => `
                    <div class="list-item">

                        <div>
                            <div class="item-title">${escapeHTML(event.title)}</div>
                            <div class="item-meta">
                                ${formatDate(event.date)} · ${escapeHTML(event.time || "Anytime")}
                            </div>
                        </div>

                        <button class="small-btn"
                            data-action="delete-event"
                            data-id="${escapeHTML(event.id)}">
                            Delete
                        </button>

                    </div>
                `).join("") || emptyMessage("No events added yet.")}

            </div>

        </div>
    `;
}


/* =====================================================
   9. GOAL MANAGEMENT
===================================================== */

function renderGoals() {
    return `
        ${pageHeading("Goals", "Keep your long-term plans moving forward.")}

        <div class="panel">

            <form class="form" data-form="goal">

                <div class="field">
                    <label>Goal title</label>
                    <input name="title" placeholder="Example: Complete my portfolio" required maxlength="120">
                </div>

                <div class="field">
                    <label>Target date</label>
                    <input type="date" name="date">
                </div>

                <button class="primary-btn">Create Goal</button>

            </form>

            <h3>My Goals</h3>

            <div class="list">

                ${data.goals.map(goal => `
                    <div class="list-item">

                        <div style="flex:1">

                            <div class="item-title">${escapeHTML(goal.title)}</div>

                            <div class="item-meta">
                                Target: ${formatDate(goal.date)}
                                · ${goal.progress}% complete
                            </div>

                            <div class="progress-track">
                                <div class="progress-fill" style="width:${goal.progress}%"></div>
                            </div>

                        </div>

                        <div class="item-actions">

                            <button class="small-btn"
                                data-action="progress-goal"
                                data-id="${escapeHTML(goal.id)}">
                                Update
                            </button>

                            <button class="small-btn"
                                data-action="delete-goal"
                                data-id="${escapeHTML(goal.id)}">
                                Delete
                            </button>

                        </div>

                    </div>
                `).join("") || emptyMessage("Create your first goal.")}

            </div>

        </div>
    `;
}


/* =====================================================
   10. NOTES MANAGEMENT
===================================================== */

function renderNotes() {
    return `
        ${pageHeading("Notes", "Save ideas, reminders and useful information.")}

        <div class="panel">

            <form class="form" data-form="note">

                <div class="field">
                    <label>Note title</label>
                    <input name="title" placeholder="Give your note a title" required maxlength="120">
                </div>

                <div class="field">
                    <label>Content</label>
                    <textarea name="content" placeholder="Write your thoughts here..." required></textarea>
                </div>

                <button class="primary-btn">Save Note</button>

            </form>

            <h3>Saved Notes</h3>

            <div class="list">

                ${data.notes.map(note => `
                    <div class="list-item">

                        <div>
                            <div class="item-title">${escapeHTML(note.title)}</div>
                            <div class="item-meta">
                                ${escapeHTML(note.content).slice(0, 100)}
                            </div>
                        </div>

                        <div class="item-actions">

                            <button class="small-btn"
                                data-action="edit-note"
                                data-id="${escapeHTML(note.id)}">
                                Edit
                            </button>

                            <button class="small-btn"
                                data-action="delete-note"
                                data-id="${escapeHTML(note.id)}">
                                Delete
                            </button>

                        </div>

                    </div>
                `).join("") || emptyMessage("Your saved notes will appear here.")}

            </div>

        </div>
    `;
}


/* =====================================================
   11. DAILY JOURNAL
===================================================== */

function renderJournal() {
    return `
        ${pageHeading("Journal", "A personal space to record your day.")}

        <div class="panel">

            <form class="form" data-form="journal">

                <div class="field">
                    <label>Today's reflection</label>
                    <textarea name="content" placeholder="What happened today? What did you learn?" required></textarea>
                </div>

                <button class="primary-btn">Save Entry</button>

            </form>

            <h3>Previous Entries</h3>

            <div class="list">

                ${[...data.journal].reverse().map(entry => `
                    <div class="list-item">

                        <div>
                            <div class="item-title">${formatDate(entry.date)}</div>
                            <div class="item-meta">
                                ${escapeHTML(entry.content).slice(0, 160)}
                            </div>
                        </div>

                        <button class="small-btn"
                            data-action="delete-journal"
                            data-id="${escapeHTML(entry.id)}">
                            Delete
                        </button>

                    </div>
                `).join("") || emptyMessage("Your journal entries will appear here.")}

            </div>

        </div>
    `;
}


/* =====================================================
   12. FOCUS TIMER
===================================================== */

let timerInterval = null;
let remainingSeconds = 25 * 60;
let focusMode = "Focus";

function renderFocus() {
    return `
        ${pageHeading("Focus", "Give one task your full attention.")}

        <div class="panel timer">

            <h3 id="timerMode">${focusMode} Session</h3>

            <div class="timer-number" id="timerDisplay">
                ${formatTimer(remainingSeconds)}
            </div>

            <div class="timer-controls">

                <button class="primary-btn" id="timerStart">
                    Start
                </button>

                <button class="secondary-btn" id="timerPause">
                    Pause
                </button>

                <button class="secondary-btn" id="timerReset">
                    Reset
                </button>

            </div>

            <div style="margin-top:25px" class="timer-controls">

                <button class="small-btn" data-action="focus-mode" data-mode="Focus">
                    25 min Focus
                </button>

                <button class="small-btn" data-action="focus-mode" data-mode="Short Break">
                    5 min Break
                </button>

                <button class="small-btn" data-action="focus-mode" data-mode="Long Break">
                    15 min Break
                </button>

            </div>

            <p class="muted" style="margin-top:20px">
                Completed sessions: ${data.focusSessions || 0}
            </p>

        </div>
    `;
}

function formatTimer(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return String(minutes).padStart(2, "0") + ":" +
        String(remaining).padStart(2, "0");
}

function updateTimerDisplay() {
    const display = $("#timerDisplay");
    if (display) display.textContent = formatTimer(remainingSeconds);
}

function startTimer() {
    if (timerInterval) return;

    if (remainingSeconds <= 0) return;

    timerInterval = setInterval(() => {

        remainingSeconds--;

        updateTimerDisplay();

        if (remainingSeconds <= 0) {
            pauseTimer();

            if (focusMode === "Focus") {
                data.focusSessions = (data.focusSessions || 0) + 1;
                saveData();
            }

            alert(focusMode + " session completed!");
            renderPage();
        }

    }, 1000);
}

function pauseTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
}

function resetTimer() {
    pauseTimer();

    const durations = {
        "Focus": 25,
        "Short Break": 5,
        "Long Break": 15
    };

    remainingSeconds = durations[focusMode] * 60;
    updateTimerDisplay();
}

function changeFocusMode(mode) {
    pauseTimer();
    focusMode = mode;
    resetTimer();
    renderPage();
}


/* =====================================================
   13. ANALYTICS
===================================================== */

function renderAnalytics() {

    const completed = data.tasks.filter(task => task.completed).length;

    const pending = data.tasks.length - completed;

    const rate = data.tasks.length
        ? Math.round(completed / data.tasks.length * 100)
        : 0;

    const days = [];

    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);

        const key = date.toLocaleDateString("en-CA");

        const count = data.tasks.filter(task =>
            task.completedAt && task.completedAt.startsWith(key)
        ).length;

        days.push({
            label: date.toLocaleDateString("en", { weekday: "short" }),
            count
        });
    }

    const maximum = Math.max(...days.map(day => day.count), 1);

    return `
        ${pageHeading("Analytics", "A simple look at your recorded activity.")}

        <div class="grid three">

            <div class="panel">
                <p class="stat-label">Completed tasks</p>
                <div class="stat-number">${completed}</div>
            </div>

            <div class="panel">
                <p class="stat-label">Pending tasks</p>
                <div class="stat-number">${pending}</div>
            </div>

            <div class="panel">
                <p class="stat-label">Completion rate</p>
                <div class="stat-number">${rate}%</div>
            </div>

        </div>

        <div class="grid" style="margin-top:20px">

            <div class="panel">
                <h3>Task Completion</h3>

                <div class="progress-track">
                    <div class="progress-fill" style="width:${rate}%"></div>
                </div>

                <p class="muted" style="margin-top:12px">
                    ${completed} of ${data.tasks.length} tasks completed.
                </p>
            </div>

            <div class="panel">
                <h3>Weekly Activity</h3>

                <div class="chart-bars">

                    ${days.map(day => `
                        <div class="chart-column">
                            <div class="chart-bar"
                                title="${day.count} tasks"
                                style="height:${Math.max(day.count / maximum * 100, 2)}%">
                            </div>
                            <span>${day.label}</span>
                        </div>
                    `).join("")}

                </div>

                <p class="muted" style="margin-top:15px">
                    Tasks marked complete during the last seven days.
                </p>
            </div>

        </div>

        <div class="panel" style="margin-top:20px">
            <h3>Other Activity</h3>
            <p class="muted">
                Habits: ${data.habits.length} ·
                Goals: ${data.goals.length} ·
                Notes: ${data.notes.length} ·
                Focus sessions: ${data.focusSessions || 0}
            </p>
        </div>
    `;
}


/* =====================================================
   14. SETTINGS AND THEME
===================================================== */

function renderSettings() {
    return `
        ${pageHeading("Settings", "Manage your LifeOS preferences and data.")}

        <div class="grid">

            <div class="panel">
                <h3>Appearance</h3>

                <p class="muted">Current theme: ${data.theme}</p>

                <button class="secondary-btn" id="settingsTheme"
                    style="margin-top:15px">
                    Change Theme
                </button>
            </div>

            <div class="panel">
                <h3>Data Backup</h3>

                <p class="muted">
                    Export your data to keep a personal backup.
                </p>

                <button class="primary-btn" id="exportData"
                    style="margin-top:15px">
                    Export Data
                </button>
            </div>

            <div class="panel">
                <h3>Restore Backup</h3>

                <p class="muted">
                    Restore a previously exported LifeOS JSON file.
                </p>

                <input type="file" id="importFile" accept=".json,application/json"
                    style="margin-top:15px">

            </div>

            <div class="panel">
                <h3>Application Information</h3>

                <p class="muted">
                    LifeOS Personal Edition<br><br>
                    Built with HTML, CSS, JavaScript and LocalStorage.
                </p>
            </div>

        </div>

        <div class="panel" style="margin-top:20px">
            <h3>Reset Application Data</h3>

            <p class="muted">
                This permanently removes your saved LifeOS data from this browser.
                Export a backup first if you need it.
            </p>

            <button class="danger-btn" id="clearData"
                style="margin-top:15px">
                Clear All Data
            </button>
        </div>
    `;
}

function applyTheme() {
    document.body.classList.toggle("dark", data.theme === "dark");
}

function toggleTheme() {
    data.theme = data.theme === "dark" ? "light" : "dark";
    saveData();
    applyTheme();
    renderPage();
}


/* =====================================================
   15. DATA EXPORT AND IMPORT
===================================================== */

function exportData() {

    const backup = {
        application: "LifeOS",
        version: 1,
        exportedAt: new Date().toISOString(),
        data: data
    };

    const file = new Blob(
        [JSON.stringify(backup, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(file);

    const link = document.createElement("a");

    link.href = url;
    link.download = "lifeos-backup.json";
    link.click();

    URL.revokeObjectURL(url);
}

async function importData(file) {
    if (!file) return;

    try {
        const text = await file.text();
        const backup = JSON.parse(text);

        const imported = backup.data;

        const validCollections = [
            "tasks", "habits", "events",
            "goals", "notes", "journal"
        ];

        if (
            backup.application !== "LifeOS" ||
            !imported ||
            !validCollections.every(key => Array.isArray(imported[key]))
        ) {
            throw new Error("Invalid LifeOS backup file.");
        }

        if (!confirm("Replace your current LifeOS data with this backup?")) {
            return;
        }

        data = {
            ...defaultData,
            ...imported
        };

        saveData();
        applyTheme();
        renderPage();

        alert("Backup restored successfully!");

    } catch (error) {
        alert("Unable to restore backup. Please select a valid LifeOS JSON file.");
        console.error(error);
    }
}


/* =====================================================
   16. FORM SUBMISSION HANDLING
===================================================== */

document.addEventListener("submit", event => {

    const form = event.target.closest("[data-form]");

    if (!form) return;

    event.preventDefault();

    const values = new FormData(form);

    switch (form.dataset.form) {

        case "task":
            addTask(form);
            break;

        case "habit":
            data.habits.push({
                id: makeId(),
                title: values.get("title").trim(),
                completedDates: []
            });
            commit();
            break;

        case "event":
            data.events.push({
                id: makeId(),
                title: values.get("title").trim(),
                date: values.get("date"),
                time: values.get("time")
            });
            commit();
            break;

        case "goal":
            data.goals.push({
                id: makeId(),
                title: values.get("title").trim(),
                date: values.get("date"),
                progress: 0
            });
            commit();
            break;

        case "note":
            data.notes.unshift({
                id: makeId(),
                title: values.get("title").trim(),
                content: values.get("content").trim(),
                createdAt: new Date().toISOString()
            });
            commit();
            break;

        case "journal":
            data.journal.push({
                id: makeId(),
                date: today(),
                content: values.get("content").trim()
            });
            commit();
            break;
    }
});


/* =====================================================
   17. BUTTON AND ACTION HANDLING
===================================================== */

document.addEventListener("click", event => {

    const actionButton = event.target.closest("[data-action]");

    if (actionButton) {

        const action = actionButton.dataset.action;
        const id = actionButton.dataset.id;

        switch (action) {

            case "complete-task": {
                const task = data.tasks.find(item => item.id === id);
                if (!task) break;

                task.completed = !task.completed;
                task.completedAt = task.completed
                    ? new Date().toISOString()
                    : null;

                commit();
                break;
            }

            case "edit-task":
                editTask(id);
                break;

            case "delete-task":
                deleteTask(id);
                break;

            case "toggle-habit":
                toggleHabit(id);
                break;

            case "delete-habit":
                if (confirm("Delete this habit?")) {
                    data.habits = data.habits.filter(item => item.id !== id);
                    commit();
                }
                break;

            case "delete-event":
                if (confirm("Delete this event?")) {
                    data.events = data.events.filter(item => item.id !== id);
                    commit();
                }
                break;

            case "progress-goal": {
                const goal = data.goals.find(item => item.id === id);
                if (!goal) break;

                const progress = prompt("Enter goal progress (0–100):", goal.progress);

                if (progress === null || progress.trim() === "") break;

                const number = Number(progress);

                if (!Number.isInteger(number) || number < 0 || number > 100) {
                    alert("Enter a whole number between 0 and 100.");
                    break;
                }

                goal.progress = number;
                commit();
                break;
            }

            case "delete-goal":
                if (confirm("Delete this goal?")) {
                    data.goals = data.goals.filter(item => item.id !== id);
                    commit();
                }
                break;

            case "edit-note": {
                const note = data.notes.find(item => item.id === id);
                if (!note) break;

                const title = prompt("Edit note title:", note.title);
                if (title === null || !title.trim()) break;

                const content = prompt("Edit note content:", note.content);
                if (content === null || !content.trim()) break;

                note.title = title.trim();
                note.content = content.trim();
                commit();
                break;
            }

            case "delete-note":
                if (confirm("Delete this note?")) {
                    data.notes = data.notes.filter(item => item.id !== id);
                    commit();
                }
                break;

            case "delete-journal":
                if (confirm("Delete this journal entry?")) {
                    data.journal = data.journal.filter(item => item.id !== id);
                    commit();
                }
                break;

            case "focus-mode":
                changeFocusMode(actionButton.dataset.mode);
                break;
        }
    }

    if (event.target.id === "timerStart") startTimer();
    if (event.target.id === "timerPause") pauseTimer();
    if (event.target.id === "timerReset") resetTimer();

    if (event.target.id === "exportData") exportData();

    if (event.target.id === "settingsTheme") toggleTheme();

    if (event.target.id === "clearData") {
        if (confirm("This will permanently delete all LifeOS data. Continue?")) {
            pauseTimer();
            data = structuredClone(defaultData);
            saveData();
            applyTheme();
            renderPage();
        }
    }
});


/* =====================================================
   18. QUICK ADD TASK
===================================================== */

$("#quickAdd").addEventListener("click", () => {
    navigate("tasks");

    setTimeout(() => {
        const input = document.querySelector('[data-form="task"] input[name="title"]');
        if (input) input.focus();
    }, 0);
});


/* =====================================================
   19. THEME AND BACKUP EVENT LISTENERS
===================================================== */

$("#themeButton").addEventListener("click", toggleTheme);

document.addEventListener("change", event => {
    if (event.target.id === "importFile") {
        importData(event.target.files[0]);
        event.target.value = "";
    }
});


/* =====================================================
   20. APPLICATION INITIALIZATION
===================================================== */

function initializeLifeOS() {

    const date = new Date();

    $("#headerDate").textContent = date.toLocaleDateString(
        "en-IN",
        {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );

    applyTheme();

    renderPage();

    console.log("LifeOS initialized successfully.");
}

initializeLifeOS();

/* =============== END OF LIFEOS ================= */
