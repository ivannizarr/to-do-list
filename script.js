const TodoApp = (() => {
    let tasks = [];
    let currentFilter = 'all';
    let taskIdCounter = 0;

    const elements = {
        taskForm: null,
        taskInput: null,
        prioritySelect: null,
        dueDateInput: null,
        todoList: null,
        doneList: null,
        todoCount: null,
        doneCount: null,
        clearTasksButton: null,
        filterButtons: null,
        currentDay: null,
        currentDate: null,
        currentTime: null
    };

    const init = () => {
        cacheElements();
        loadFromLocalStorage();
        attachEventListeners();
        updateDateTime();
        setInterval(updateDateTime, 1000);
        render();
    };

    const cacheElements = () => {
        elements.taskForm = document.getElementById('taskForm');
        elements.taskInput = document.getElementById('taskInput');
        elements.prioritySelect = document.getElementById('prioritySelect');
        elements.dueDateInput = document.getElementById('dueDateInput');
        elements.todoList = document.getElementById('todoList');
        elements.doneList = document.getElementById('doneList');
        elements.todoCount = document.getElementById('todoCount');
        elements.doneCount = document.getElementById('doneCount');
        elements.clearTasksButton = document.getElementById('clearTasksButton');
        elements.filterButtons = document.querySelectorAll('.button-filter');
        elements.currentDay = document.getElementById('currentDay');
        elements.currentDate = document.getElementById('currentDate');
        elements.currentTime = document.getElementById('currentTime');
    };

    const attachEventListeners = () => {
        elements.taskForm.addEventListener('submit', handleFormSubmit);
        elements.filterButtons.forEach(btn => {
            btn.addEventListener('click', handleFilterClick);
        });
        if (elements.clearTasksButton) {
            elements.clearTasksButton.addEventListener('click', handleClearTasks);
        }
    };

    const updateDateTime = () => {
        const now = new Date();
        const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

        elements.currentDay.textContent = days[now.getDay()];
        elements.currentDate.textContent = `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
        elements.currentTime.textContent = now.toLocaleTimeString('id-ID', { 
            hour: '2-digit', 
            minute: '2-digit',
            second: '2-digit'
        });
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        
        const taskText = elements.taskInput.value.trim();
        const priority = elements.prioritySelect.value;
        const dueDate = elements.dueDateInput.value;
        
        if (!taskText) return;
        
        const newTask = {
            id: ++taskIdCounter,
            text: taskText,
            priority: priority,
            dueDate: dueDate,
            createdAt: new Date().toISOString(),
            isDone: false
        };
        
        tasks.push(newTask);
        saveToLocalStorage();
        
        elements.taskForm.reset();
        render();
    };

    const handleToggleTask = (taskId) => {
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            task.isDone = !task.isDone;
            saveToLocalStorage();
            render();
        }
    };

    const handleDeleteTask = (taskId) => {
        tasks = tasks.filter(t => t.id !== taskId);
        saveToLocalStorage();
        render();
    };

    const handleClearTasks = () => {
        if (!tasks.length) return;

        const shouldClear = confirm('Apakah Anda yakin ingin menghapus semua tugas?');
        if (!shouldClear) return;

        tasks = [];
        taskIdCounter = 0;
        saveToLocalStorage();
        render();
    };

    const handleFilterClick = (e) => {
        elements.filterButtons.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.dataset.filter;
        render();
    };

    const isOverdue = (task) => {
        if (!task.dueDate || task.isDone) return false;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const dueDate = new Date(task.dueDate);
        return dueDate < today;
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const options = { 
            day: 'numeric', 
            month: 'short', 
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return date.toLocaleDateString('id-ID', options);
    };

    const formatDueDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const options = { 
            day: 'numeric', 
            month: 'short', 
            year: 'numeric'
        };
        return date.toLocaleDateString('id-ID', options);
    };

    const createTaskElement = (task) => {
        const li = document.createElement('li');
        li.className = `task-item ${task.isDone ? 'task-item--done' : ''}`;
        li.dataset.priority = task.priority;
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-item__checkbox';
        checkbox.checked = task.isDone;
        checkbox.addEventListener('change', () => handleToggleTask(task.id));
        checkbox.setAttribute('aria-label', `Tandai tugas "${task.text}" sebagai ${task.isDone ? 'belum selesai' : 'selesai'}`);
        
        const content = document.createElement('div');
        content.className = 'task-item__content';
        
        const text = document.createElement('p');
        text.className = 'task-item__text';
        text.textContent = task.text;
        
        const meta = document.createElement('div');
        meta.className = 'task-item__meta';
        
        const priorityBadge = document.createElement('span');
        priorityBadge.className = `priority-badge priority-badge--${task.priority}`;
        priorityBadge.textContent = task.priority.charAt(0).toUpperCase() + task.priority.slice(1);
        
        const dateSpan = document.createElement('span');
        dateSpan.className = 'task-item__date';
        dateSpan.textContent = `Dibuat: ${formatDate(task.createdAt)}`;
        
        meta.appendChild(priorityBadge);
        meta.appendChild(dateSpan);
        
        if (task.dueDate) {
            const dueDateSpan = document.createElement('span');
            dueDateSpan.className = 'task-item__date';
            dueDateSpan.textContent = `Jatuh tempo: ${formatDueDate(task.dueDate)}`;
            meta.appendChild(dueDateSpan);
        }
        
        if (isOverdue(task)) {
            const overdueBadge = document.createElement('span');
            overdueBadge.className = 'overdue-badge';
            overdueBadge.textContent = 'Overdue';
            meta.appendChild(overdueBadge);
        }
        
        content.appendChild(text);
        content.appendChild(meta);
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'task-item__delete';
        deleteBtn.textContent = 'Hapus';
        deleteBtn.addEventListener('click', () => handleDeleteTask(task.id));
        deleteBtn.setAttribute('aria-label', `Hapus tugas "${task.text}"`);
        
        li.appendChild(checkbox);
        li.appendChild(content);
        li.appendChild(deleteBtn);
        
        return li;
    };

    const filterTasks = (taskList) => {
        if (currentFilter === 'all') return taskList;
        return taskList.filter(task => task.priority === currentFilter);
    };

    const render = () => {
        const todoTasks = filterTasks(tasks.filter(t => !t.isDone));
        const doneTasks = filterTasks(tasks.filter(t => t.isDone));
        
        elements.todoList.innerHTML = '';
        elements.doneList.innerHTML = '';
        
        if (todoTasks.length === 0) {
            const emptyState = document.createElement('li');
            emptyState.className = 'empty-state';
            emptyState.textContent = 'Belum ada tugas yang harus dikerjakan';
            elements.todoList.appendChild(emptyState);
        } else {
            todoTasks.forEach(task => {
                elements.todoList.appendChild(createTaskElement(task));
            });
        }
        
        if (doneTasks.length === 0) {
            const emptyState = document.createElement('li');
            emptyState.className = 'empty-state';
            emptyState.textContent = 'Belum ada tugas yang selesai';
            elements.doneList.appendChild(emptyState);
        } else {
            doneTasks.forEach(task => {
                elements.doneList.appendChild(createTaskElement(task));
            });
        }
        
        const allTodoTasks = tasks.filter(t => !t.isDone);
        const allDoneTasks = tasks.filter(t => t.isDone);
        elements.todoCount.textContent = allTodoTasks.length;
        elements.doneCount.textContent = allDoneTasks.length;

        if (elements.clearTasksButton) {
            elements.clearTasksButton.disabled = tasks.length === 0;
        }
    };

    const saveToLocalStorage = () => {
        localStorage.setItem('todoAppTasks', JSON.stringify(tasks));
        localStorage.setItem('todoAppCounter', taskIdCounter.toString());
    };

    const loadFromLocalStorage = () => {
        const savedTasks = localStorage.getItem('todoAppTasks');
        const savedCounter = localStorage.getItem('todoAppCounter');
        
        if (savedTasks) {
            try {
                tasks = JSON.parse(savedTasks);
            } catch (e) {
                console.error('Error loading tasks:', e);
                tasks = [];
            }
        }
        
        if (savedCounter) {
            taskIdCounter = parseInt(savedCounter, 10) || 0;
        }
    };

    return {
        init
    };
})();

document.addEventListener('DOMContentLoaded', TodoApp.init);
