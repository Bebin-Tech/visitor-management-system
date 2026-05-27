from flask import Blueprint, request, jsonify, send_from_directory, current_app
from models.models import Visitor, VisitorLog, db
from flask_jwt_extended import jwt_required
from utils.helpers import generate_qr, save_base64_image
from datetime import datetime
import os

visitor_bp = Blueprint('visitor', __name__)

@visitor_bp.route('/', methods=['GET'])
@jwt_required()
def get_visitors():
    visitors = Visitor.query.all()
    output = []
    for visitor in visitors:
        current_log = VisitorLog.query.filter_by(visitor_id=visitor.id).order_by(VisitorLog.id.desc()).first()
        output.append({
            'id': visitor.id,
            'name': visitor.name,
            'phone': visitor.phone,
            'email': visitor.email,
            'status': current_log.status if current_log else 'N/A',
            'qr_code': visitor.qr_code_url,
            'photo': visitor.photo_url
        })
    return jsonify(output)

@visitor_bp.route('/add', methods=['POST'])
@jwt_required()
def add_visitor():
    try:
        data = request.form
        photo_data = data.get('photo') # Base64 string from webcam

        # Save base64 photo to file system instead of database string
        photo_filename = save_base64_image(photo_data, folder='photos')

        new_visitor = Visitor(
            name=data['name'],
            email=data.get('email'),
            phone=data['phone'],
            id_proof_type=data.get('id_proof_type'),
            id_proof_number=data.get('id_proof_number'),
            photo_url=photo_filename
        )
        db.session.add(new_visitor)
        db.session.flush() # Get ID

        # Generate QR Code filename
        qr_filename = generate_qr(f"VISITOR_ID:{new_visitor.id}")
        new_visitor.qr_code_url = qr_filename

        # Create initial log
        new_log = VisitorLog(
            visitor_id=new_visitor.id,
            host_name=data['host_name'],
            purpose=data['purpose']
        )
        db.session.add(new_log)
        db.session.commit()

        return jsonify({"msg": "Visitor added", "visitor_id": new_visitor.id}), 201
    except Exception as e:
        db.session.rollback()
        print(f"Error in add_visitor: {e}")
        return jsonify({"msg": "Error adding visitor", "error": str(e)}), 500

@visitor_bp.route('/photo/<int:id>', methods=['GET'])
def get_visitor_photo(id):
    visitor = Visitor.query.get_or_404(id)
    if visitor.photo_url:
        return send_from_directory(os.path.join(current_app.config['UPLOAD_FOLDER'], 'photos'), visitor.photo_url)
    return send_from_directory('static', 'default_user.png') # Fallback

@visitor_bp.route('/checkin/<int:id>', methods=['POST'])
@jwt_required()
def checkin(id):
    # Find existing inside log or create new one
    log = VisitorLog.query.filter_by(visitor_id=id, status='Inside').first()
    if not log:
        log = VisitorLog(visitor_id=id, status='Inside', host_name='Self Check-in', purpose='Visit')
        db.session.add(log)

    log.check_in = datetime.utcnow()
    db.session.commit()

    visitor = Visitor.query.get(id)
    return jsonify({
        "msg": "Checked in successfully",
        "check_in": log.check_in.strftime('%Y-%m-%d %H:%M:%S'),
        "visitor": {"name": visitor.name, "phone": visitor.phone}
    })

@visitor_bp.route('/checkout/<int:id>', methods=['POST'])
@jwt_required()
def checkout(id):
    # Find the active 'Inside' log for this visitor
    log = VisitorLog.query.filter_by(visitor_id=id, status='Inside').first()
    if log:
        log.check_out = datetime.utcnow()
        log.status = 'Checked Out'
        db.session.commit()

        visitor = Visitor.query.get(id)
        return jsonify({
            "msg": "Checked out successfully",
            "check_out": log.check_out.strftime('%Y-%m-%d %H:%M:%S'),
            "visitor": {"name": visitor.name, "phone": visitor.phone}
        })
    return jsonify({"msg": "Visitor not found or already checked out"}), 404

@visitor_bp.route('/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_visitor(id):
    visitor = Visitor.query.get_or_404(id)

    # Optional: Delete associated photo and QR code files from disk
    if visitor.photo_url:
        photo_path = os.path.join(current_app.config['UPLOAD_FOLDER'], 'photos', visitor.photo_url)
        if os.path.exists(photo_path):
            os.remove(photo_path)

    if visitor.qr_code_url:
        qr_path = os.path.join(current_app.config['UPLOAD_FOLDER'], 'qrcodes', visitor.qr_code_url)
        if os.path.exists(qr_path):
            os.remove(qr_path)

    db.session.delete(visitor)
    db.session.commit()
    return jsonify({"msg": "Visitor deleted successfully"}), 200
