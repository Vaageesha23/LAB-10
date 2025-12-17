// DOM Elements
const taskInput = document.getElementById('taskInput');
const prioritySelect = document.getElementById('prioritySelect');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const filterButtons = document.querySelectorAll('.filter-btn');
const loadTipBtn = document.getElementById('loadTipBtn');
const apiResult = document.getElementById('apiResult');
const message = document.getElementById('message');
const loading = document.getElementById('loading');
const errorMsg = document.getElementById('errorMsg');
const taskCount = document.getElementById('taskCount');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

// Utility Functions
function showMessage(text, type = 'success') {
    message.textContent = text;
    message.className = `message ${type}`;
    message.style.display = 'block';
    setTimeout(() => {
        message.style.display = 'none';
    }, 3000);
}

function updateTaskCount() {
    const count = tasks.length;
    taskCount.textContent = `${count} ${count === 1 ? 'task' : 'tasks'}`;
}

// Storage Functions
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function savePreferences() {
    localStorage.setItem('taskFilter', currentFilter);
}

// Render Tasks
function renderTasks(filter = 'all') {
    taskList.innerHTML = '';
    currentFilter = filter;

    const filteredTasks = tasks.filter(task => filter === 'all' || task.priority === filter);
    
    filteredTasks.forEach((task) => {
        const li = document.createElement('li');
        li.className = `task-item ${task.priority}`;
        li.innerHTML = `
            <div class="task-content">
                <span>${task.text}</span>
                <span class="task-priority priority-${task.priority}">${task.priority.toUpperCase()}</span>
            </div>
            <button class="delete-btn">Delete</button>
        `;

        li.querySelector('.delete-btn').addEventListener('click', () => {
            tasks = tasks.filter(t => t.id !== task.id);
            saveTasks();
            updateTaskCount();
            renderTasks(currentFilter);
            showMessage('Task deleted successfully!');
        });

        taskList.appendChild(li);
    });
    
    updateTaskCount();
    savePreferences();
}

// Add Task
async function addTask() {
    const taskText = taskInput.value.trim();
    if (!taskText) {
        showMessage('Please enter a task description!', 'error');
        return;
    }

    const task = {
        id: Date.now(),
        text: taskText,
        priority: prioritySelect.value,
        createdAt: new Date().toISOString()
    };

    tasks.unshift(task);
    taskInput.value = '';
    saveTasks();
    renderTasks(currentFilter);
    showMessage('Task added successfully!');
}

// Filter Tasks
filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderTasks(btn.dataset.filter);
    });
});

// API Functions
async function fetchDailyTip() {
    loading.style.display = 'block';
    errorMsg.style.display = 'none';
    apiResult.textContent = '';

    try {
        const response = await fetch('https://api.adviceslip.com/advice');
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        apiResult.textContent = `"${data.slip.advice}"`;
        
    } catch (error) {
        console.error('API Error:', error);
        errorMsg.textContent = '⚠️ Unable to load daily tip. Please try again.';
        errorMsg.style.display = 'block';
    } finally {
        loading.style.display = 'none';
    }
}

// Event Listeners
addTaskBtn.addEventListener('click', addTask);

taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

loadTipBtn.addEventListener('click', fetchDailyTip);

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Load saved preferences
    const savedFilter = localStorage.getItem('taskFilter') || 'all';
    document.querySelector(`[data-filter="${savedFilter}"]`).classList.add('active');
    
    renderTasks(savedFilter);
    
    // Load initial tip
    fetchDailyTip();
});
