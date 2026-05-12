document.addEventListener('DOMContentLoaded', () => {
    
    // Toast Notification System
    const showToast = (message, isError = false) => {
        const container = document.getElementById('toast-container');
        if (!container) return;
        
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.style.borderColor = isError ? 'var(--danger-color)' : 'var(--primary-color)';
        toast.innerText = message;
        
        container.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    };

    // Authentication Logic
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            
            try {
                const res = await fetch('/login', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({username, password})
                });
                const data = await res.json();
                if (res.ok) window.location.href = '/dashboard';
                else showToast(data.error, true);
            } catch (err) {
                showToast('Connection error', true);
            }
        });
    }

    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            
            try {
                const res = await fetch('/register', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({username, password})
                });
                const data = await res.json();
                if (res.ok) {
                    showToast('Registration successful! Please login.');
                    setTimeout(() => window.location.href = '/login', 1500);
                }
                else showToast(data.error, true);
            } catch (err) {
                showToast('Connection error', true);
            }
        });
    }

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            await fetch('/logout');
            window.location.href = '/login';
        });
    }

    // Dashboard Logic
    const taskList = document.getElementById('task-list');
    if (taskList) {
        // Socket.IO Setup
        const socket = io();

        socket.on('connect', () => {
            console.log('Connected to WebSocket');
            if (window.USER_ID) {
                socket.emit('join', {user_id: window.USER_ID});
            }
        });

        socket.on('task_added', (task) => {
            fetchTasks(); // Refetch to update analytics easily
            showToast('New task added!');
        });

        socket.on('task_updated', (task) => {
            fetchTasks();
        });

        socket.on('task_deleted', (data) => {
            fetchTasks();
            showToast('Task deleted');
        });

        const updateAnalytics = (stats) => {
            document.getElementById('stat-total').innerText = stats.total_tasks;
            document.getElementById('stat-completed').innerText = stats.completed_tasks;
            document.getElementById('stat-pending').innerText = stats.pending_tasks;
            document.getElementById('stat-percent').innerText = `${stats.completion_percentage}%`;
        };

        const renderTasks = (tasks) => {
            window.TASKS_DATA = tasks;
            taskList.innerHTML = '';
            if (tasks.length === 0) {
                taskList.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No tasks yet. Create one!</p>';
                return;
            }

            tasks.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));

            tasks.forEach(task => {
                const isCompleted = task.status === 'Completed';
                const el = document.createElement('div');
                el.className = `glass-panel task-item ${isCompleted ? 'status-completed' : ''}`;
                
                el.innerHTML = `
                    <div class="task-details">
                        <h4>${task.title}</h4>
                        ${task.description ? `<p>${task.description}</p>` : ''}
                        <div>
                            <span class="badge priority-${task.priority.toLowerCase()}">${task.priority}</span>
                            <span class="badge" style="background: rgba(255,255,255,0.1); margin-left: 0.5rem;">${task.status}</span>
                        </div>
                    </div>
                    <div class="task-actions">
                        ${!isCompleted ? `<button class="btn btn-primary" onclick="openEditModal(${task.id})" style="padding: 0.5rem 1rem; font-size: 0.8rem; background: var(--secondary-color);">✎ Edit</button>` : ''}
                        ${!isCompleted ? `<button class="btn btn-primary" onclick="updateTaskStatus(${task.id}, 'Completed')" style="padding: 0.5rem 1rem; font-size: 0.8rem;">✓ Done</button>` : ''}
                        <button class="btn btn-danger" onclick="deleteTask(${task.id})" style="padding: 0.5rem 1rem; font-size: 0.8rem;">✕ Delete</button>
                    </div>
                `;
                taskList.appendChild(el);
            });
        };

        const fetchTasks = async () => {
            try {
                const res = await fetch('/api/tasks');
                if (res.ok) {
                    const data = await res.json();
                    renderTasks(data.tasks);
                    updateAnalytics(data.analytics);
                }
            } catch (err) {
                console.error("Error fetching tasks", err);
            }
        };

        const addTaskForm = document.getElementById('add-task-form');
        addTaskForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const title = document.getElementById('title').value;
            const description = document.getElementById('description').value;
            const priority = document.getElementById('priority').value;

            try {
                const res = await fetch('/api/tasks', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({title, description, priority})
                });
                if (res.ok) {
                    addTaskForm.reset();
                    fetchTasks();
                } else {
                    const data = await res.json();
                    showToast(data.error, true);
                }
            } catch (err) {
                showToast('Failed to add task', true);
            }
        });

        // Edit Task Logic
        window.openEditModal = (id) => {
            const task = window.TASKS_DATA.find(t => t.id === id);
            if (!task) return;
            document.getElementById('edit-task-id').value = task.id;
            document.getElementById('edit-title').value = task.title;
            document.getElementById('edit-description').value = task.description || '';
            document.getElementById('edit-priority').value = task.priority;
            document.getElementById('edit-modal').style.display = 'flex';
        };

        const editTaskForm = document.getElementById('edit-task-form');
        if (editTaskForm) {
            editTaskForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const id = document.getElementById('edit-task-id').value;
                const title = document.getElementById('edit-title').value;
                const description = document.getElementById('edit-description').value;
                const priority = document.getElementById('edit-priority').value;

                try {
                    const res = await fetch(`/api/tasks/${id}`, {
                        method: 'PUT',
                        headers: {'Content-Type': 'application/json'},
                        body: JSON.stringify({title, description, priority})
                    });
                    if (res.ok) {
                        document.getElementById('edit-modal').style.display = 'none';
                        fetchTasks();
                        showToast('Task updated successfully');
                    } else {
                        const data = await res.json();
                        showToast(data.error, true);
                    }
                } catch (err) {
                    showToast('Failed to update task', true);
                }
            });
        }

        // Global functions for inline onclick handlers
        window.updateTaskStatus = async (id, status) => {
            await fetch(`/api/tasks/${id}`, {
                method: 'PUT',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({status})
            });
        };

        window.deleteTask = async (id) => {
            if(confirm('Are you sure you want to delete this task?')) {
                await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
            }
        };

        // Initial fetch
        fetchTasks();
    }
});
