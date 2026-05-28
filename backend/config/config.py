import os
from datetime import timedelta
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'super-secret-key')

    # Path for the database file
    # On Render, we'll use /backend/data/visitor_db.sqlite if the 'data' directory exists
    # Locally, it will still be in the backend folder
    db_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'visitor_db.sqlite')
    persistent_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'data', 'visitor_db.sqlite')

    if os.path.exists(os.path.dirname(persistent_path)):
        db_uri = 'sqlite:///' + persistent_path
    else:
        db_uri = 'sqlite:///' + db_path

    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL', db_uri)
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'jwt-secret-key')
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=24)
    UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'uploads')
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16MB max upload
