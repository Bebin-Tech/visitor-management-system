from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from models.models import User, Role, db
from werkzeug.security import check_password_hash, generate_password_hash

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')

    user = User.query.filter_by(username=username).first()

    # For demo purposes, we check plain password if hash check fails (not for production)
    if user and (check_password_hash(user.password, password) or user.password == password):
        # Use string identity for better compatibility
        access_token = create_access_token(identity=user.username)
        return jsonify(access_token=access_token, role=user.role.name if user.role else 'User', username=user.username), 200

    return jsonify({"msg": "Bad username or password"}), 401

@auth_bp.route('/roles', methods=['GET'])
@jwt_required()
def get_roles():
    roles = Role.query.all()
    return jsonify([{"id": r.id, "name": r.name} for r in roles])

@auth_bp.route('/users', methods=['GET'])
@jwt_required()
def get_users():
    # Admin only check
    admin_user = User.query.filter_by(username=get_jwt_identity()).first()
    if not admin_user or admin_user.role.name != 'Admin':
        return jsonify({"msg": "Admin privilege required"}), 403

    users = User.query.all()
    return jsonify([{
        "id": u.id,
        "username": u.username,
        "email": u.email,
        "role": u.role.name if u.role else 'N/A'
    } for u in users])

@auth_bp.route('/users/create', methods=['POST'])
@jwt_required()
def create_manage_user():
    # Admin only check
    admin_user = User.query.filter_by(username=get_jwt_identity()).first()
    if not admin_user or admin_user.role.name != 'Admin':
        return jsonify({"msg": "Admin privilege required"}), 403

    data = request.get_json()

    if User.query.filter_by(username=data['username']).first():
        return jsonify({"msg": "Username already exists"}), 400

    hashed_pw = generate_password_hash(data['password'])
    new_user = User(
        username=data['username'],
        email=data['email'],
        password=hashed_pw,
        role_id=data.get('role_id')
    )
    db.session.add(new_user)
    db.session.commit()
    return jsonify({"msg": "User created successfully"}), 201

@auth_bp.route('/users/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_user(id):
    admin_user = User.query.filter_by(username=get_jwt_identity()).first()
    if not admin_user or admin_user.role.name != 'Admin':
        return jsonify({"msg": "Admin privilege required"}), 403

    user = User.query.get_or_404(id)
    if user.username == admin_user.username:
        return jsonify({"msg": "Cannot delete your own admin account"}), 400

    db.session.delete(user)
    db.session.commit()
    return jsonify({"msg": "User deleted successfully"}), 200
