from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from models import db, Task
import analytics

tasks_bp = Blueprint('tasks', __name__)

@tasks_bp.route('/tasks', methods=['GET'])
@login_required
def get_tasks():
    tasks = current_user.tasks.all()
    tasks_data = [task.to_dict() for task in tasks]
    
    # Calculate analytics
    stats = analytics.calculate_task_analytics(tasks_data)
    
    return jsonify({
        'tasks': tasks_data,
        'analytics': stats
    }), 200

@tasks_bp.route('/tasks', methods=['POST'])
@login_required
def add_task():
    data = request.get_json()
    title = data.get('title')
    description = data.get('description', '')
    priority = data.get('priority', 'Medium')
    
    if not title:
        return jsonify({'error': 'Title is required'}), 400
        
    new_task = Task(
        title=title,
        description=description,
        priority=priority,
        author=current_user
    )
    db.session.add(new_task)
    db.session.commit()
    
    # Import socketio here to avoid circular imports
    from app import socketio
    socketio.emit('task_added', new_task.to_dict(), room=str(current_user.id))
    
    return jsonify(new_task.to_dict()), 201

@tasks_bp.route('/tasks/<int:task_id>', methods=['PUT'])
@login_required
def update_task(task_id):
    task = Task.query.get_or_404(task_id)
    if task.user_id != current_user.id:
        return jsonify({'error': 'Unauthorized'}), 403
        
    data = request.get_json()
    task.title = data.get('title', task.title)
    task.description = data.get('description', task.description)
    task.priority = data.get('priority', task.priority)
    task.status = data.get('status', task.status)
    
    db.session.commit()
    
    from app import socketio
    socketio.emit('task_updated', task.to_dict(), room=str(current_user.id))
    
    return jsonify(task.to_dict()), 200

@tasks_bp.route('/tasks/<int:task_id>', methods=['DELETE'])
@login_required
def delete_task(task_id):
    task = Task.query.get_or_404(task_id)
    if task.user_id != current_user.id:
        return jsonify({'error': 'Unauthorized'}), 403
        
    db.session.delete(task)
    db.session.commit()
    
    from app import socketio
    socketio.emit('task_deleted', {'id': task_id}, room=str(current_user.id))
    
    return jsonify({'message': 'Task deleted successfully'}), 200
