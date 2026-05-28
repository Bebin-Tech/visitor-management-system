from flask import Flask, send_from_directory
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from config.config import Config
from models.models import db
import os

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    CORS(app)
    JWTManager(app)
    db.init_app(app)

    # Register Blueprints
    from routes.auth_routes import auth_bp
    from routes.visitor_routes import visitor_bp
    from routes.stats_routes import stats_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(visitor_bp, url_prefix='/api/visitors')
    app.register_blueprint(stats_bp, url_prefix='/api/stats')

    # Serve uploads
    @app.route('/uploads/<path:filename>')
    def uploaded_file(filename):
        return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

    with app.app_context():
        db.create_all()

        # Seed default Roles and Admin User for SQLite
        from models.models import Role, User
        if not Role.query.first():
            admin_role = Role(name='Admin')
            db.session.add(admin_role)
            db.session.add(Role(name='Receptionist'))
            db.session.add(Role(name='Security'))
            db.session.commit()

            if not User.query.filter_by(username='admin').first():
                from werkzeug.security import generate_password_hash
                admin_user = User(
                    username='admin',
                    email='admin@example.com',
                    password=generate_password_hash('admin123'),
                    role_id=admin_role.id
                )
                db.session.add(admin_user)
                db.session.commit()

        # Ensure upload directories exist
        os.makedirs(os.path.join(app.config['UPLOAD_FOLDER'], 'photos'), exist_ok=True)
        os.makedirs(os.path.join(app.config['UPLOAD_FOLDER'], 'qrcodes'), exist_ok=True)

    return app

app = create_app()

if __name__ == '__main__':
    app.run(debug=True, port=5000)
