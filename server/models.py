from datetime import datetime

class User:
    """Модель користувача системи"""
    def __init__(self, id, username, email, full_name):
        self.id = id
        self.username = username
        self.email = email
        self.full_name = full_name
        self.created_at = datetime.now().isoformat()

class Project:
    """Модель проєкту"""
    def __init__(self, id, name, description, owner_id):
        self.id = id
        self.name = name
        self.description = description
        self.owner_id = owner_id
        self.created_at = datetime.now().isoformat()
        self.tasks = []  # Список ID завдань
        self.members = [owner_id]  # Список ID учасників

class Task:
    """Модель завдання"""
    STATUSES = {
        'pending': 'Очікує',
        'in_progress': 'В роботі',
        'review': 'На перевірці',
        'completed': 'Виконано'
    }
    
    PRIORITIES = {
        'low': 'Низький',
        'medium': 'Середній',
        'high': 'Високий'
    }
    
    def __init__(self, id, title, description, project_id, assigned_to_id, 
                 priority='medium', due_date=None):
        self.id = id
        self.title = title
        self.description = description
        self.project_id = project_id
        self.assigned_to_id = assigned_to_id
        self.status = 'pending'
        self.priority = priority
        self.due_date = due_date or (datetime.now().date().isoformat())
        self.created_at = datetime.now().isoformat()
        self.comments = []  # Список коментарів

class Comment:
    """Модель коментаря до завдання"""
    def __init__(self, id, task_id, user_id, content):
        self.id = id
        self.task_id = task_id
        self.user_id = user_id
        self.content = content
        self.created_at = datetime.now().isoformat()