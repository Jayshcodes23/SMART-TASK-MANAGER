from .auth import auth_bp
from .tasks_api import tasks_bp
from .views import views_bp

def register_routes(app):
    app.register_blueprint(auth_bp)
    app.register_blueprint(tasks_bp, url_prefix='/api')
    app.register_blueprint(views_bp)
