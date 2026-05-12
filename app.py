import os
from flask import Flask
from flask_login import LoginManager
from flask_socketio import SocketIO
from config import Config
from models import db, User, Task
from routes import register_routes
from flask_admin import Admin
from flask_admin.contrib.sqla import ModelView

# Initialize Flask and SocketIO
app = Flask(__name__)
app.config.from_object(Config)

# Initialize Database
db.init_app(app)

# Initialize Login Manager
login_manager = LoginManager()
login_manager.login_view = 'views.login'
login_manager.init_app(app)

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))

# Initialize SocketIO
socketio = SocketIO(app, cors_allowed_origins="*")

# Register Blueprints
register_routes(app)

# Create database tables if they don't exist
with app.app_context():
    db.create_all()

# Initialize Admin
admin = Admin(app, name='Smart Task Manager Admin')
admin.add_view(ModelView(User, db.session))
admin.add_view(ModelView(Task, db.session))

# SocketIO Events
from flask_socketio import join_room

@socketio.on('connect')
def handle_connect():
    print('Client connected')

@socketio.on('join')
def on_join(data):
    room = data.get('user_id')
    if room:
        join_room(str(room))
        print(f"Client joined room {room}")

@socketio.on('disconnect')
def handle_disconnect():
    print('Client disconnected')

if __name__ == '__main__':
    # Run the application with SocketIO
    socketio.run(app, debug=True, host='0.0.0.0', port=5000)
