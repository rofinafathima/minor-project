const BASE_URL = window.location.port === "5500" ? "http://127.0.0.1:5000" : "";
const TASK_API = `${BASE_URL}/api/tasks`;
const AUTH_API = `${BASE_URL}/api/auth`;

let currentUser = localStorage.getItem("username");
let allTasks = [];

// Navigation Functions
function showTaskManagement(e) {
    if (e) e.preventDefault();
    if (currentUser) {
        document.getElementById("authContainer").style.display = "none";
        document.getElementById("appContainer").style.display = "block";
        document.getElementById("navbar").classList.add("show");
        loadTasks();
    } else {
        alert("Please login to access Task Management");
        showLogin();
    }
}

// Auth Functions
function showSignup(e) {
    if (e) e.preventDefault();
    document.getElementById("authContainer").style.display = "block";
    document.getElementById("appContainer").style.display = "none";
    document.getElementById("navbar").classList.remove("show");
    document.getElementById("loginForm").style.display = "none";
    document.getElementById("signupForm").style.display = "block";
}

function showLogin(e) {
    if (e) e.preventDefault();
    document.getElementById("authContainer").style.display = "block";
    document.getElementById("appContainer").style.display = "none";
    document.getElementById("navbar").classList.remove("show");
    document.getElementById("signupForm").style.display = "none";
    document.getElementById("loginForm").style.display = "block";
}

async function signup() {
    const user = document.getElementById("signupUser").value;
    const pass = document.getElementById("signupPass").value;

    try {
        const res = await fetch(`${AUTH_API}/signup`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: user, password: pass })
        });

        if (res.ok) {
            alert("Signup successful! Please login.");
            showLogin();
        } else {
            const data = await res.json();
            alert(data.message);
        }
    } catch (err) {
        console.error("Signup error:", err);
        alert("Signup failed.");
    }
}

async function login() {
    const user = document.getElementById("loginUser").value;
    const pass = document.getElementById("loginPass").value;

    try {
        const res = await fetch(`${AUTH_API}/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: user, password: pass })
        });

        if (res.ok) {
            const data = await res.json();
            localStorage.setItem("username", data.username);
            currentUser = data.username;
            document.getElementById("authContainer").style.display = "none";
            document.getElementById("appContainer").style.display = "block";
            document.getElementById("navbar").classList.add("show");
            document.getElementById("displayUsername").innerText = currentUser;
            loadTasks();
        } else {
            const data = await res.json();
            alert(data.message);
        }
    } catch (err) {
        console.error("Login error:", err);
        alert("Login failed.");
    }
}

function logout() {
    localStorage.removeItem("username");
    currentUser = null;
    showLogin();
}

// App Initialization
function initApp() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById("taskDate").value = today;

    if (currentUser) {
        document.getElementById("authContainer").style.display = "none";
        document.getElementById("appContainer").style.display = "block";
        document.getElementById("navbar").classList.add("show");
        document.getElementById("displayUsername").innerText = currentUser;
        loadTasks();
    } else {
        showLogin();
    }
}

// Task Functions
async function loadTasks() {
    const res = await fetch(`${TASK_API}?username=${currentUser}`);
    allTasks = await res.json();
    renderTasks();
    updateDailyReport();
}

function renderTasks() {
    const activeList = document.getElementById("activeTaskList");
    const completedList = document.getElementById("completedTaskList");
    
    activeList.innerHTML = "";
    completedList.innerHTML = "";

    if (allTasks.length === 0) {
        activeList.innerHTML = "<li style='text-align: center; color: var(--text-muted); padding: 20px;'>No tasks found.</li>";
        completedList.innerHTML = "<li style='text-align: center; color: var(--text-muted); padding: 20px;'>No completed tasks.</li>";
        return;
    }

    allTasks.forEach(task => {
        const li = document.createElement("li");
        if (task.completed) li.classList.add("completed-task");

        li.innerHTML = `
            <div class="task-content" onclick="toggleTask('${task._id}', ${task.completed})">
                <div class="checkbox">
                    <i class="ph-bold ph-check"></i>
                </div>
                <span class="task-text">${task.title}</span>
            </div>
            <button class="btn-delete" onclick="deleteTask(event, '${task._id}')">
                <i class="ph ph-trash"></i>
            </button>
        `;

        if (task.completed) {
            completedList.appendChild(li);
        } else {
            activeList.appendChild(li);
        }
    });
}

async function addTask() {
    const input = document.getElementById("taskInput");
    const dateInput = document.getElementById("taskDate");
    if (!input.value.trim()) return;

    await fetch(TASK_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
            title: input.value, 
            username: currentUser,
            date: dateInput.value || new Date().toISOString()
        })
    });

    input.value = "";
    loadTasks();
}

async function deleteTask(e, id) {
    if (e) e.stopPropagation();
    await fetch(`${TASK_API}/${id}`, { method: "DELETE" });
    loadTasks();
}

async function toggleTask(id, status) {
    await fetch(`${TASK_API}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !status })
    });
    loadTasks();
}

// Daily Report Logic
function updateDailyReport() {
    const selectedDate = document.getElementById("taskDate").value;
    const reportContent = document.getElementById("dailyReportContent");

    if (!selectedDate) {
        reportContent.innerHTML = `<p class="no-data">Select a date to view report</p>`;
        return;
    }

    // Filter tasks by date (ignoring time)
    const filteredTasks = allTasks.filter(task => {
        const taskDate = new Date(task.date).toISOString().split('T')[0];
        return taskDate === selectedDate;
    });

    const total = filteredTasks.length;
    const completed = filteredTasks.filter(t => t.completed).length;
    const pending = total - completed;

    reportContent.innerHTML = `
        <div class="report-date">${new Date(selectedDate).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
        <div class="stat-item">
            <span class="stat-label">Total Tasks</span>
            <span class="stat-value">${total}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">Completed</span>
            <span class="stat-value completed">${completed}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">Pending</span>
            <span class="stat-value pending">${pending}</span>
        </div>
        ${total === 0 ? '<p style="margin-top:10px; font-size: 0.8rem; color: var(--text-muted);">No tasks for this date.</p>' : ''}
    `;
}

// Event Listeners
document.addEventListener("DOMContentLoaded", () => {
    initApp();
    
    document.getElementById("taskInput").addEventListener("keypress", (e) => {
        if (e.key === "Enter") addTask();
    });

    document.getElementById("taskDate").addEventListener("change", updateDailyReport);
});