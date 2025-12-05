// --- REGISTRO DEL SERVICE WORKER ---
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(reg => console.log('SW registrado'))
            .catch(err => console.log('SW falló', err));
    });
}

// --- LÓGICA DE LOGIN (index.html) ---
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const user = document.getElementById('username').value;
        localStorage.setItem('pwaUser', user);
        window.location.href = 'dashboard.html';
    });

    // Si ya está logueado, ir directo al dashboard
    if (localStorage.getItem('pwaUser')) {
        window.location.href = 'dashboard.html';
    }
}

// --- LÓGICA DEL DASHBOARD (dashboard.html) ---
if (window.location.pathname.includes('dashboard.html')) {
    const userDisplay = document.getElementById('userDisplay');
    const logoutBtn = document.getElementById('logoutBtn');
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskList = document.getElementById('taskList');

    // Verificar sesión
    const user = localStorage.getItem('pwaUser');
    if (!user) window.location.href = 'index.html';
    else userDisplay.textContent = user;

    // Logout
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('pwaUser');
        window.location.href = 'index.html';
    });

    // Cargar Tareas
    loadTasks();

    // Agregar Tarea
    addTaskBtn.addEventListener('click', () => {
        if (taskInput.value.trim() !== "") {
            addTask(taskInput.value);
            taskInput.value = "";
        }
    });

    function addTask(text) {
        const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        tasks.push(text);
        localStorage.setItem('tasks', JSON.stringify(tasks));
        loadTasks();
    }

    function loadTasks() {
        taskList.innerHTML = "";
        const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        tasks.forEach((task, index) => {
            const li = document.createElement('li');
            li.innerHTML = `${task} <button onclick="deleteTask(${index})" style="color:red; margin-left:10px;">X</button>`;
            taskList.appendChild(li);
        });
    }

    // Hacer accesible la función delete globalmente
    window.deleteTask = function (index) {
        const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        tasks.splice(index, 1);
        localStorage.setItem('tasks', JSON.stringify(tasks));
        loadTasks();
    }
}

// --- LÓGICA DE INSTALACIÓN ---
let deferredPrompt;
const installContainer = document.getElementById('installContainer');
const installBtn = document.getElementById('installBtn');

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (installContainer) installContainer.style.display = 'block';
});

if (installBtn) {
    installBtn.addEventListener('click', () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            deferredPrompt.userChoice.then((choice) => {
                if (choice.outcome === 'accepted') {
                    installContainer.style.display = 'none';
                }
                deferredPrompt = null;
            });
        }
    });
}