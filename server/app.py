from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime
from models import User, Project, Task, Comment

app = Flask(__name__)
CORS(app)

# ============ БАЗА ДАНИХ В ПАМ'ЯТІ ============
users_db = []
projects_db = []
tasks_db = []
comments_db = []

next_user_id = 1
next_project_id = 1
next_task_id = 1
next_comment_id = 1

# ============ ТЕСТОВІ ДАНІ ============
def init_test_data():
    global users_db, projects_db, tasks_db, comments_db
    global next_user_id, next_project_id, next_task_id, next_comment_id
    
    # Додаємо користувачів (Христина - id=1, керівник)
    users_db = [
        User(1, 'kristina', 'kristina@example.com', 'Христина Дармопук'),
        User(2, 'maria', 'maria@example.com', 'Марія Шевченко'),
        User(3, 'ivan', 'ivan@example.com', 'Іван Коваленко'),
        User(4, 'olha', 'olha@example.com', 'Ольга Мельник')
    ]
    next_user_id = 5
    
    # Додаємо проєкти (Христина - керівник першого і третього проєкту)
    projects_db = [
        Project(1, 'Веб-застосунок TaskFlow', 'Розробка сучасного веб-застосунку для управління завданнями', 1),
        Project(2, 'Мобільний додаток', 'Створення мобільного додатку для iOS та Android', 2),
        Project(3, 'Система аналітики', 'Розробка системи збору та аналізу даних', 1)
    ]
    next_project_id = 4
    
    # Додаємо завдання (дати - травень 2026)
    tasks_db = [
        Task(1, 'Налаштування сервера', 'Встановити Flask та налаштувати API сервер', 1, 1, 'high', '2026-05-10'),
        Task(2, 'Розробка інтерфейсу', 'Створити HTML/CSS інтерфейс для клієнта', 1, 2, 'medium', '2026-05-15'),
        Task(3, 'Інтеграція API', 'Підключити клієнт до серверної частини', 1, 3, 'high', '2026-05-20'),
        Task(4, 'Тестування системи', 'Провести тестування системи', 1, 4, 'low', '2026-05-25'),
        Task(5, 'Дизайн макетів', 'Створити дизайн для мобільного додатку', 2, 2, 'high', '2026-05-12'),
        Task(6, 'Розробка API', 'Створити API для мобільного клієнта', 2, 1, 'medium', '2026-05-18'),
        Task(7, 'Написання документації', 'Підготувати технічну документацію', 1, 1, 'medium', '2026-05-22'),
        Task(8, 'Деплой на сервер', 'Розгорнути застосунок на продакшен', 1, 1, 'high', '2026-05-28'),
    ]
    next_task_id = 9
    
    # Прив'язуємо завдання до проєктів
    projects_db[0].tasks = [1, 2, 3, 4, 7, 8]
    projects_db[1].tasks = [5, 6]
    projects_db[2].tasks = []

init_test_data()

# ============ ДОПОМІЖНІ ФУНКЦІЇ ============
def find_user(user_id):
    return next((u for u in users_db if u.id == user_id), None)

def find_project(project_id):
    return next((p for p in projects_db if p.id == project_id), None)

def find_task(task_id):
    return next((t for t in tasks_db if t.id == task_id), None)

# ============ API ENDPOINTS ============

# ----- Користувачі -----
@app.route('/api/users', methods=['GET'])
def get_users():
    """Отримати всіх користувачів"""
    return jsonify([{
        'id': u.id,
        'username': u.username,
        'email': u.email,
        'full_name': u.full_name
    } for u in users_db])

@app.route('/api/users/<int:user_id>', methods=['GET'])
def get_user(user_id):
    """Отримати користувача за ID"""
    user = find_user(user_id)
    if not user:
        return jsonify({'error': 'Користувача не знайдено'}), 404
    return jsonify({
        'id': user.id,
        'username': user.username,
        'email': user.email,
        'full_name': user.full_name
    })

@app.route('/api/users', methods=['POST'])
def create_user():
    """Створити нового користувача"""
    data = request.json
    global next_user_id
    
    new_user = User(
        next_user_id,
        data.get('username'),
        data.get('email'),
        data.get('full_name')
    )
    users_db.append(new_user)
    next_user_id += 1
    
    return jsonify({
        'id': new_user.id,
        'message': 'Користувача створено'
    }), 201

# ----- Проєкти -----
@app.route('/api/projects', methods=['GET'])
def get_projects():
    """Отримати всі проєкти"""
    result = []
    for p in projects_db:
        result.append({
            'id': p.id,
            'name': p.name,
            'description': p.description,
            'owner_id': p.owner_id,
            'owner_name': find_user(p.owner_id).full_name if find_user(p.owner_id) else 'Невідомо',
            'created_at': p.created_at,
            'tasks_count': len(p.tasks),
            'members_count': len(p.members)
        })
    return jsonify(result)

@app.route('/api/projects/<int:project_id>', methods=['GET'])
def get_project(project_id):
    """Отримати детальну інформацію про проєкт"""
    project = find_project(project_id)
    if not project:
        return jsonify({'error': 'Проєкт не знайдено'}), 404
    
    members = [find_user(m) for m in project.members if find_user(m)]
    
    return jsonify({
        'id': project.id,
        'name': project.name,
        'description': project.description,
        'owner_id': project.owner_id,
        'owner_name': find_user(project.owner_id).full_name if find_user(project.owner_id) else 'Невідомо',
        'created_at': project.created_at,
        'members': [{'id': m.id, 'full_name': m.full_name, 'email': m.email} for m in members],
        'tasks_count': len(project.tasks)
    })

@app.route('/api/projects', methods=['POST'])
def create_project():
    """Створити новий проєкт"""
    data = request.json
    global next_project_id
    
    new_project = Project(
        next_project_id,
        data.get('name'),
        data.get('description', ''),
        data.get('owner_id', 1)
    )
    projects_db.append(new_project)
    next_project_id += 1
    
    return jsonify({
        'id': new_project.id,
        'message': 'Проєкт успішно створено'
    }), 201

@app.route('/api/projects/<int:project_id>', methods=['PUT'])
def update_project(project_id):
    """Оновити інформацію про проєкт"""
    project = find_project(project_id)
    if not project:
        return jsonify({'error': 'Проєкт не знайдено'}), 404
    
    data = request.json
    if 'name' in data:
        project.name = data['name']
    if 'description' in data:
        project.description = data['description']
    
    return jsonify({'message': 'Проєкт оновлено'})

@app.route('/api/projects/<int:project_id>', methods=['DELETE'])
def delete_project(project_id):
    """Видалити проєкт"""
    global projects_db, tasks_db
    project = find_project(project_id)
    if not project:
        return jsonify({'error': 'Проєкт не знайдено'}), 404
    
    tasks_db = [t for t in tasks_db if t.project_id != project_id]
    projects_db = [p for p in projects_db if p.id != project_id]
    
    return jsonify({'message': 'Проєкт видалено'})

@app.route('/api/projects/<int:project_id>/members', methods=['POST'])
def add_member(project_id):
    """Додати учасника до проєкту"""
    project = find_project(project_id)
    if not project:
        return jsonify({'error': 'Проєкт не знайдено'}), 404
    
    data = request.json
    user_id = data.get('user_id')
    user = find_user(user_id)
    
    if not user:
        return jsonify({'error': 'Користувача не знайдено'}), 404
    
    if user_id not in project.members:
        project.members.append(user_id)
    
    return jsonify({'message': f'Користувача {user.full_name} додано до проєкту'})

# ----- Завдання -----
@app.route('/api/projects/<int:project_id>/tasks', methods=['GET'])
def get_project_tasks(project_id):
    """Отримати всі завдання проєкту"""
    project = find_project(project_id)
    if not project:
        return jsonify({'error': 'Проєкт не знайдено'}), 404
    
    project_tasks = [t for t in tasks_db if t.id in project.tasks]
    
    result = []
    for task in project_tasks:
        assigned_user = find_user(task.assigned_to_id)
        result.append({
            'id': task.id,
            'title': task.title,
            'description': task.description,
            'status': task.status,
            'status_text': Task.STATUSES.get(task.status, task.status),
            'priority': task.priority,
            'priority_text': Task.PRIORITIES.get(task.priority, task.priority),
            'assigned_to_id': task.assigned_to_id,
            'assigned_to_name': assigned_user.full_name if assigned_user else 'Не призначено',
            'due_date': task.due_date,
            'created_at': task.created_at,
            'comments_count': len([c for c in comments_db if c.task_id == task.id])
        })
    
    return jsonify(result)

@app.route('/api/tasks/<int:task_id>', methods=['GET'])
def get_task(task_id):
    """Отримати деталі завдання"""
    task = find_task(task_id)
    if not task:
        return jsonify({'error': 'Завдання не знайдено'}), 404
    
    assigned_user = find_user(task.assigned_to_id)
    task_comments = [c for c in comments_db if c.task_id == task_id]
    
    return jsonify({
        'id': task.id,
        'title': task.title,
        'description': task.description,
        'project_id': task.project_id,
        'status': task.status,
        'priority': task.priority,
        'assigned_to_id': task.assigned_to_id,
        'assigned_to_name': assigned_user.full_name if assigned_user else 'Не призначено',
        'due_date': task.due_date,
        'created_at': task.created_at,
        'comments': [{
            'id': c.id,
            'user_name': find_user(c.user_id).full_name if find_user(c.user_id) else 'Невідомо',
            'content': c.content,
            'created_at': c.created_at
        } for c in task_comments]
    })

@app.route('/api/projects/<int:project_id>/tasks', methods=['POST'])
def create_task(project_id):
    """Створити нове завдання в проєкті"""
    project = find_project(project_id)
    if not project:
        return jsonify({'error': 'Проєкт не знайдено'}), 404
    
    data = request.json
    global next_task_id
    
    new_task = Task(
        next_task_id,
        data.get('title'),
        data.get('description', ''),
        project_id,
        data.get('assigned_to_id', 1),
        data.get('priority', 'medium'),
        data.get('due_date')
    )
    
    tasks_db.append(new_task)
    project.tasks.append(next_task_id)
    next_task_id += 1
    
    return jsonify({
        'id': new_task.id,
        'message': 'Завдання створено'
    }), 201

@app.route('/api/tasks/<int:task_id>', methods=['PUT'])
def update_task(task_id):
    """Оновити завдання"""
    task = find_task(task_id)
    if not task:
        return jsonify({'error': 'Завдання не знайдено'}), 404
    
    data = request.json
    if 'title' in data:
        task.title = data['title']
    if 'description' in data:
        task.description = data['description']
    if 'status' in data:
        task.status = data['status']
    if 'priority' in data:
        task.priority = data['priority']
    if 'assigned_to_id' in data:
        task.assigned_to_id = data['assigned_to_id']
    if 'due_date' in data:
        task.due_date = data['due_date']
    
    return jsonify({'message': 'Завдання оновлено'})

@app.route('/api/tasks/<int:task_id>', methods=['DELETE'])
def delete_task(task_id):
    """Видалити завдання"""
    global tasks_db, projects_db
    task = find_task(task_id)
    if not task:
        return jsonify({'error': 'Завдання не знайдено'}), 404
    
    project = find_project(task.project_id)
    if project and task_id in project.tasks:
        project.tasks.remove(task_id)
    
    global comments_db
    comments_db = [c for c in comments_db if c.task_id != task_id]
    tasks_db = [t for t in tasks_db if t.id != task_id]
    
    return jsonify({'message': 'Завдання видалено'})

# ----- Коментарі -----
@app.route('/api/tasks/<int:task_id>/comments', methods=['POST'])
def add_comment(task_id):
    """Додати коментар до завдання"""
    task = find_task(task_id)
    if not task:
        return jsonify({'error': 'Завдання не знайдено'}), 404
    
    data = request.json
    global next_comment_id
    
    new_comment = Comment(
        next_comment_id,
        task_id,
        data.get('user_id', 1),
        data.get('content')
    )
    comments_db.append(new_comment)
    next_comment_id += 1
    
    return jsonify({
        'id': new_comment.id,
        'message': 'Коментар додано'
    }), 201

# ----- Статистика -----
@app.route('/api/stats', methods=['GET'])
def get_stats():
    """Отримати загальну статистику системи"""
    total_tasks = len(tasks_db)
    completed_tasks = len([t for t in tasks_db if t.status == 'completed'])
    in_progress_tasks = len([t for t in tasks_db if t.status == 'in_progress'])
    pending_tasks = len([t for t in tasks_db if t.status == 'pending'])
    
    high_priority = len([t for t in tasks_db if t.priority == 'high'])
    medium_priority = len([t for t in tasks_db if t.priority == 'medium'])
    low_priority = len([t for t in tasks_db if t.priority == 'low'])
    
    return jsonify({
        'total_projects': len(projects_db),
        'total_tasks': total_tasks,
        'completed_tasks': completed_tasks,
        'in_progress_tasks': in_progress_tasks,
        'pending_tasks': pending_tasks,
        'completion_rate': round((completed_tasks / total_tasks * 100) if total_tasks > 0 else 0),
        'high_priority_tasks': high_priority,
        'medium_priority_tasks': medium_priority,
        'low_priority_tasks': low_priority,
        'total_users': len(users_db)
    })

@app.route('/api/my-tasks/<int:user_id>', methods=['GET'])
def get_user_tasks(user_id):
    """Отримати завдання користувача"""
    user_tasks = [t for t in tasks_db if t.assigned_to_id == user_id]
    
    return jsonify([{
        'id': t.id,
        'title': t.title,
        'project_name': find_project(t.project_id).name if find_project(t.project_id) else 'Невідомо',
        'status': t.status,
        'priority': t.priority,
        'due_date': t.due_date
    } for t in user_tasks])

# ============ ЗАПУСК СЕРВЕРА ============
if __name__ == '__main__':
    app.run(debug=True, host='localhost', port=5000)