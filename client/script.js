// ============ КОНФІГУРАЦІЯ ============
const API_URL = 'http://localhost:5000/api';
let currentUserId = 1; // Христина - id=1
let currentProjectId = null;

// ============ ІНІЦІАЛІЗАЦІЯ ============
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initModals();
    loadDashboard();
    loadProjects();
    loadTeam();
    loadMyTasks();
});

// ============ НАВІГАЦІЯ ============
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.dataset.page;
            
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            
            document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
            document.getElementById(`${page}-page`).classList.add('active');
            
            if (page === 'dashboard') loadDashboard();
            else if (page === 'projects') loadProjects();
            else if (page === 'my-tasks') loadMyTasks();
            else if (page === 'team') loadTeam();
        });
    });
}

// ============ МОДАЛЬНІ ВІКНА ============
function initModals() {
    // Закриття модальних вікон
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', () => {
            document.querySelectorAll('.modal').forEach(modal => {
                modal.style.display = 'none';
            });
        });
    });
    
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
    
    // Модальне вікно для проєкту
    document.getElementById('showAddProjectModal')?.addEventListener('click', () => {
        document.getElementById('projectModalTitle').textContent = 'Створити новий проєкт';
        document.getElementById('projectForm').reset();
        loadProjectOwners();
        document.getElementById('projectModal').style.display = 'block';
    });
    
    // Форма проєкту
    document.getElementById('projectForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('projectName').value;
        const description = document.getElementById('projectDescription').value;
        const owner_id = parseInt(document.getElementById('projectOwner')?.value || currentUserId);
        
        try {
            const response = await fetch(`${API_URL}/projects`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, description, owner_id })
            });
            
            if (response.ok) {
                document.getElementById('projectModal').style.display = 'none';
                loadProjects();
                loadDashboard();
                showNotification('Проєкт успішно створено!', 'success');
            }
        } catch (error) {
            console.error('Помилка:', error);
            showNotification('Помилка створення проєкту', 'error');
        }
    });
    
    // Форма користувача (ПРАЦЮЄ! Можна додавати користувачів)
    document.getElementById('userForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const fullName = document.getElementById('userFullName').value;
        const username = document.getElementById('userUsername').value;
        const email = document.getElementById('userEmail').value;
        
        try {
            const response = await fetch(`${API_URL}/users`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    username: username,
                    email: email,
                    full_name: fullName 
                })
            });
            
            if (response.ok) {
                document.getElementById('userModal').style.display = 'none';
                loadTeam();
                loadUsersForSelect();
                loadProjectOwners();
                loadDashboard();
                showNotification('Користувача додано!', 'success');
            } else {
                showNotification('Помилка додавання користувача', 'error');
            }
        } catch (error) {
            console.error('Помилка:', error);
            showNotification('Помилка сервера', 'error');
        }
    });
    
    document.getElementById('showAddUserModal')?.addEventListener('click', () => {
        document.getElementById('userForm').reset();
        document.getElementById('userModal').style.display = 'block';
    });
    
    // Форма завдання
    document.getElementById('taskForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const projectId = document.getElementById('taskProjectId').value;
        const taskData = {
            title: document.getElementById('taskTitle').value,
            description: document.getElementById('taskDescription').value,
            assigned_to_id: parseInt(document.getElementById('taskAssignedTo').value),
            priority: document.getElementById('taskPriority').value,
            due_date: document.getElementById('taskDueDate').value
        };
        
        try {
            const response = await fetch(`${API_URL}/projects/${projectId}/tasks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(taskData)
            });
            
            if (response.ok) {
                document.getElementById('taskModal').style.display = 'none';
                if (currentProjectId) {
                    loadProjectDetails(currentProjectId);
                }
                loadDashboard();
                loadMyTasks();
                showNotification('Завдання створено!', 'success');
            }
        } catch (error) {
            console.error('Помилка:', error);
            showNotification('Помилка створення завдання', 'error');
        }
    });
    
    // Фільтри для моїх завдань
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.dataset.filter;
            loadMyTasks(filter);
        });
    });
}

// ============ ДАШБОРД ============
async function loadDashboard() {
    try {
        const statsResponse = await fetch(`${API_URL}/stats`);
        const stats = await statsResponse.json();
        
        const userResponse = await fetch(`${API_URL}/users/${currentUserId}`);
        const user = await userResponse.json();
        document.getElementById('welcomeUser').textContent = user.full_name?.split(' ')[0] || 'Христина';
        document.getElementById('userName').textContent = user.full_name || 'Христина Петренко';
        document.getElementById('userAvatar').textContent = (user.full_name?.[0] || 'Х')[0];
        
        const statsGrid = document.getElementById('statsGrid');
        statsGrid.innerHTML = `
            <div class="stat-card">
                <div class="stat-icon">📁</div>
                <div class="stat-value">${stats.total_projects}</div>
                <div class="stat-label">Активних проєктів</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">✅</div>
                <div class="stat-value">${stats.total_tasks}</div>
                <div class="stat-label">Всього завдань</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">✔️</div>
                <div class="stat-value">${stats.completed_tasks}</div>
                <div class="stat-label">Виконано</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">📊</div>
                <div class="stat-value">${stats.completion_rate}%</div>
                <div class="stat-label">Прогрес</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">👥</div>
                <div class="stat-value">${stats.total_users}</div>
                <div class="stat-label">Учасників</div>
            </div>
        `;
        
        const statusBars = document.getElementById('statusBars');
        const total = stats.total_tasks;
        statusBars.innerHTML = `
            <div class="status-item">
                <span class="status-label">⏳ Очікує</span>
                <div class="status-bar-container">
                    <div class="status-bar" style="width: ${(stats.pending_tasks / total * 100) || 0}%">
                        ${stats.pending_tasks}
                    </div>
                </div>
            </div>
            <div class="status-item">
                <span class="status-label">🔄 В роботі</span>
                <div class="status-bar-container">
                    <div class="status-bar" style="width: ${(stats.in_progress_tasks / total * 100) || 0}%">
                        ${stats.in_progress_tasks}
                    </div>
                </div>
            </div>
            <div class="status-item">
                <span class="status-label">✅ Виконано</span>
                <div class="status-bar-container">
                    <div class="status-bar" style="width: ${(stats.completed_tasks / total * 100) || 0}%">
                        ${stats.completed_tasks}
                    </div>
                </div>
            </div>
        `;
        
        const priorityStats = document.getElementById('priorityStats');
        priorityStats.innerHTML = `
            <div class="priority-item">
                <span class="priority-label">🔴 Високий</span>
                <div class="status-bar-container">
                    <div class="status-bar" style="width: ${(stats.high_priority_tasks / total * 100) || 0}%">
                        ${stats.high_priority_tasks}
                    </div>
                </div>
            </div>
            <div class="priority-item">
                <span class="priority-label">🟡 Середній</span>
                <div class="status-bar-container">
                    <div class="status-bar" style="width: ${(stats.medium_priority_tasks / total * 100) || 0}%">
                        ${stats.medium_priority_tasks}
                    </div>
                </div>
            </div>
            <div class="priority-item">
                <span class="priority-label">🟢 Низький</span>
                <div class="status-bar-container">
                    <div class="status-bar" style="width: ${(stats.low_priority_tasks / total * 100) || 0}%">
                        ${stats.low_priority_tasks}
                    </div>
                </div>
            </div>
        `;
        
        await loadRecentTasks();
    } catch (error) {
        console.error('Помилка завантаження дашборду:', error);
    }
}

async function loadRecentTasks() {
    try {
        const response = await fetch(`${API_URL}/my-tasks/${currentUserId}`);
        const tasks = await response.json();
        const recentTasks = tasks.slice(0, 5);
        
        const recentTasksList = document.getElementById('recentTasksList');
        if (recentTasks.length === 0) {
            recentTasksList.innerHTML = '<p style="text-align:center;color:#999;">Немає активних завдань</p>';
            return;
        }
        
        recentTasksList.innerHTML = recentTasks.map(task => `
            <div class="task-card priority-${task.priority}" onclick="viewTaskDetails(${task.id})">
                <div class="task-info">
                    <div class="task-title">${escapeHtml(task.title)}</div>
                    <div class="task-meta">
                        <span>📁 ${escapeHtml(task.project_name)}</span>
                        <span>📅 ${task.due_date || 'Не вказано'}</span>
                    </div>
                </div>
                <div class="task-status-badge status-${task.status}">
                    ${getStatusText(task.status)}
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Помилка:', error);
    }
}

// ============ ПРОЄКТИ ============
async function loadProjects() {
    try {
        const response = await fetch(`${API_URL}/projects`);
        const projects = await response.json();
        
        const projectsGrid = document.getElementById('projectsGrid');
        if (projects.length === 0) {
            projectsGrid.innerHTML = '<p style="text-align:center;color:#999;">Немає проєктів. Створіть перший!</p>';
            return;
        }
        
        projectsGrid.innerHTML = projects.map(project => `
            <div class="project-card" onclick="showProjectTasks(${project.id})">
                <div class="project-header">
                    <div>
                        <div class="project-name">${escapeHtml(project.name)}</div>
                        <div class="project-owner">👤 ${escapeHtml(project.owner_name)}</div>
                    </div>
                </div>
                <div class="project-description">
                    ${escapeHtml(project.description.substring(0, 100))}${project.description.length > 100 ? '...' : ''}
                </div>
                <div class="project-stats">
                    <div class="project-stat">📋 ${project.tasks_count} завдань</div>
                    <div class="project-stat">👥 ${project.members_count} учасників</div>
                </div>
                <div class="project-actions">
                    <button class="btn btn-secondary" onclick="event.stopPropagation(); editProject(${project.id})">✏ Редагувати</button>
                    <button class="btn btn-danger" onclick="event.stopPropagation(); deleteProject(${project.id})">🗑 Видалити</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Помилка завантаження проєктів:', error);
    }
}

async function showProjectTasks(projectId) {
    currentProjectId = projectId;
    await loadProjectDetails(projectId);
    document.querySelector('[data-page="projects"]').click();
    
    setTimeout(() => {
        const projectDetails = document.getElementById('projectDetailsSection');
        if (projectDetails) {
            projectDetails.scrollIntoView({ behavior: 'smooth' });
        }
    }, 100);
}

async function loadProjectDetails(projectId) {
    try {
        const response = await fetch(`${API_URL}/projects/${projectId}`);
        const project = await response.json();
        
        const tasksResponse = await fetch(`${API_URL}/projects/${projectId}/tasks`);
        const tasks = await tasksResponse.json();
        
        const projectsGrid = document.getElementById('projectsGrid');
        const detailsHTML = `
            <div id="projectDetailsSection" class="project-details">
                <div class="details-header">
                    <button class="btn btn-secondary" onclick="closeProjectDetails()">← Назад</button>
                    <h2>${escapeHtml(project.name)}</h2>
                    <button class="btn btn-primary" onclick="showAddTaskModal(${projectId})">+ Додати завдання</button>
                </div>
                <div class="details-content">
                    <p><strong>Опис:</strong> ${escapeHtml(project.description)}</p>
                    <p><strong>Керівник:</strong> ${escapeHtml(project.owner_name)}</p>
                    <p><strong>Створено:</strong> ${new Date(project.created_at).toLocaleDateString()}</p>
                </div>
                <h3>Завдання проєкту (${tasks.length})</h3>
                <div class="tasks-list">
                    ${tasks.length === 0 ? '<p>Немає завдань</p>' : tasks.map(task => `
                        <div class="task-card priority-${task.priority}" onclick="viewTaskDetails(${task.id})">
                            <div class="task-info">
                                <div class="task-title">${escapeHtml(task.title)}</div>
                                <div class="task-meta">
                                    <span>👤 ${escapeHtml(task.assigned_to_name)}</span>
                                    <span>📅 ${task.due_date || 'Не вказано'}</span>
                                    <span>🎯 ${task.priority_text}</span>
                                </div>
                            </div>
                            <div class="task-status-badge status-${task.status}">
                                ${task.status_text}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        projectsGrid.insertAdjacentHTML('beforebegin', detailsHTML);
        projectsGrid.style.display = 'none';
    } catch (error) {
        console.error('Помилка:', error);
    }
}

function closeProjectDetails() {
    const detailsSection = document.getElementById('projectDetailsSection');
    if (detailsSection) {
        detailsSection.remove();
    }
    document.getElementById('projectsGrid').style.display = 'grid';
}

function showAddTaskModal(projectId) {
    document.getElementById('taskProjectId').value = projectId;
    document.getElementById('taskModalTitle').textContent = 'Створити завдання';
    document.getElementById('taskForm').reset();
    loadUsersForSelect();
    document.getElementById('taskModal').style.display = 'block';
}

async function editProject(projectId) {
    try {
        const response = await fetch(`${API_URL}/projects/${projectId}`);
        const project = await response.json();
        
        document.getElementById('projectModalTitle').textContent = 'Редагувати проєкт';
        document.getElementById('projectName').value = project.name;
        document.getElementById('projectDescription').value = project.description;
        await loadProjectOwners();
        document.getElementById('projectOwner').value = project.owner_id;
        
        const form = document.getElementById('projectForm');
        const originalSubmit = form.onsubmit;
        form.onsubmit = async (e) => {
            e.preventDefault();
            await updateProject(projectId);
        };
        
        document.getElementById('projectModal').style.display = 'block';
        form.onsubmit = originalSubmit;
    } catch (error) {
        console.error('Помилка:', error);
    }
}

async function updateProject(projectId) {
    const name = document.getElementById('projectName').value;
    const description = document.getElementById('projectDescription').value;
    
    try {
        const response = await fetch(`${API_URL}/projects/${projectId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, description })
        });
        
        if (response.ok) {
            document.getElementById('projectModal').style.display = 'none';
            loadProjects();
            loadDashboard();
            showNotification('Проєкт оновлено!', 'success');
        }
    } catch (error) {
        console.error('Помилка:', error);
        showNotification('Помилка оновлення', 'error');
    }
}

async function deleteProject(projectId) {
    if (confirm('Ви впевнені, що хочете видалити цей проєкт?')) {
        try {
            const response = await fetch(`${API_URL}/projects/${projectId}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                if (currentProjectId === projectId) {
                    closeProjectDetails();
                    currentProjectId = null;
                }
                loadProjects();
                loadDashboard();
                showNotification('Проєкт видалено', 'success');
            }
        } catch (error) {
            console.error('Помилка:', error);
            showNotification('Помилка видалення', 'error');
        }
    }
}

// ============ МОЇ ЗАВДАННЯ ============
async function loadMyTasks(filter = 'all') {
    try {
        const response = await fetch(`${API_URL}/my-tasks/${currentUserId}`);
        let tasks = await response.json();
        
        if (filter !== 'all') {
            tasks = tasks.filter(task => task.status === filter);
        }
        
        const myTasksList = document.getElementById('myTasksList');
        if (tasks.length === 0) {
            myTasksList.innerHTML = '<p style="text-align:center;color:#999;">Немає завдань</p>';
            return;
        }
        
        myTasksList.innerHTML = tasks.map(task => `
            <div class="task-card priority-${task.priority}" onclick="viewTaskDetails(${task.id})">
                <div class="task-info">
                    <div class="task-title">${escapeHtml(task.title)}</div>
                    <div class="task-meta">
                        <span>📁 ${escapeHtml(task.project_name)}</span>
                        <span>📅 ${task.due_date || 'Не вказано'}</span>
                    </div>
                </div>
                <div class="task-status-badge status-${task.status}">
                    ${getStatusText(task.status)}
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Помилка:', error);
    }
}

// ============ КОМАНДА ============
async function loadTeam() {
    try {
        const response = await fetch(`${API_URL}/users`);
        const users = await response.json();
        
        const teamList = document.getElementById('teamMembersList');
        teamList.innerHTML = users.map(user => `
            <div class="team-card">
                <div class="team-avatar">${user.full_name?.[0] || 'U'}</div>
                <div class="team-name">${escapeHtml(user.full_name)}</div>
                <div class="team-email">${escapeHtml(user.email)}</div>
                <div class="team-username">@${escapeHtml(user.username)}</div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Помилка:', error);
    }
}

// ============ ДЕТАЛІ ЗАВДАННЯ ============
async function viewTaskDetails(taskId) {
    try {
        const response = await fetch(`${API_URL}/tasks/${taskId}`);
        const task = await response.json();
        
        const modalContent = document.getElementById('taskDetailContent');
        modalContent.innerHTML = `
            <div class="task-detail">
                <h2>${escapeHtml(task.title)}</h2>
                <div class="task-detail-meta">
                    <span class="task-status-badge status-${task.status}">${getStatusText(task.status)}</span>
                    <span class="priority-badge">${getPriorityText(task.priority)}</span>
                </div>
                <div class="detail-section">
                    <h4>📝 Опис</h4>
                    <p>${escapeHtml(task.description || 'Опис відсутній')}</p>
                </div>
                <div class="detail-section">
                    <h4>👤 Виконавець</h4>
                    <p>${escapeHtml(task.assigned_to_name)}</p>
                </div>
                <div class="detail-section">
                    <h4>📅 Дата виконання</h4>
                    <p>${task.due_date || 'Не вказано'}</p>
                </div>
                <div class="detail-section">
                    <h4>📅 Створено</h4>
                    <p>${new Date(task.created_at).toLocaleString()}</p>
                </div>
                ${task.comments && task.comments.length > 0 ? `
                <div class="detail-section">
                    <h4>💬 Коментарі (${task.comments.length})</h4>
                    ${task.comments.map(comment => `
                        <div class="comment">
                            <strong>${escapeHtml(comment.user_name)}</strong>
                            <small>${new Date(comment.created_at).toLocaleString()}</small>
                            <p>${escapeHtml(comment.content)}</p>
                        </div>
                    `).join('')}
                </div>
                ` : ''}
                <div class="task-actions">
                    <button class="btn btn-secondary" onclick="updateTaskStatus(${task.id}, 'in_progress')">🔄 В роботу</button>
                    <button class="btn btn-success" onclick="updateTaskStatus(${task.id}, 'completed')">✅ Завершити</button>
                </div>
            </div>
        `;
        
        document.getElementById('taskDetailModal').style.display = 'block';
    } catch (error) {
        console.error('Помилка:', error);
        showNotification('Помилка завантаження деталей завдання', 'error');
    }
}

async function updateTaskStatus(taskId, status) {
    try {
        const response = await fetch(`${API_URL}/tasks/${taskId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        
        if (response.ok) {
            document.getElementById('taskDetailModal').style.display = 'none';
            loadDashboard();
            if (currentProjectId) {
                loadProjectDetails(currentProjectId);
            }
            loadMyTasks();
            showNotification('Статус завдання оновлено!', 'success');
        }
    } catch (error) {
        console.error('Помилка:', error);
        showNotification('Помилка оновлення статусу', 'error');
    }
}

// ============ ДОПОМІЖНІ ФУНКЦІЇ ============
async function loadUsersForSelect() {
    try {
        const response = await fetch(`${API_URL}/users`);
        const users = await response.json();
        const select = document.getElementById('taskAssignedTo');
        if (select) {
            select.innerHTML = users.map(user => `
                <option value="${user.id}">${escapeHtml(user.full_name)}</option>
            `).join('');
        }
    } catch (error) {
        console.error('Помилка:', error);
    }
}

async function loadProjectOwners() {
    try {
        const response = await fetch(`${API_URL}/users`);
        const users = await response.json();
        const select = document.getElementById('projectOwner');
        if (select) {
            select.innerHTML = users.map(user => `
                <option value="${user.id}">${escapeHtml(user.full_name)}</option>
            `).join('');
        }
    } catch (error) {
        console.error('Помилка:', error);
    }
}

function getStatusText(status) {
    const statuses = {
        'pending': '⏳ Очікує',
        'in_progress': '🔄 В роботі',
        'completed': '✅ Виконано',
        'review': '📝 На перевірці'
    };
    return statuses[status] || status;
}

function getPriorityText(priority) {
    const priorities = {
        'low': '🟢 Низький',
        'medium': '🟡 Середній',
        'high': '🔴 Високий'
    };
    return priorities[priority] || priority;
}

function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 12px 24px;
        background: ${type === 'success' ? '#2ecc71' : type === 'error' ? '#e74c3c' : '#3498db'};
        color: white;
        border-radius: 10px;
        z-index: 2000;
        animation: slideIn 0.3s;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Глобальні функції для HTML
window.showProjectTasks = showProjectTasks;
window.closeProjectDetails = closeProjectDetails;
window.showAddTaskModal = showAddTaskModal;
window.editProject = editProject;
window.deleteProject = deleteProject;
window.viewTaskDetails = viewTaskDetails;
window.updateTaskStatus = updateTaskStatus;