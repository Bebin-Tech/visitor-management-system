from flask import Blueprint, jsonify
from models.models import Visitor, VisitorLog
from flask_jwt_extended import jwt_required
from datetime import datetime, date

stats_bp = Blueprint('stats', __name__)

@stats_bp.route('/summary', methods=['GET'])
@jwt_required()
def get_stats():
    total_visitors = Visitor.query.count()
    active_visitors = VisitorLog.query.filter_by(status='Inside').count()
    today_visitors = VisitorLog.query.filter(VisitorLog.check_in >= date.today()).count()

    return jsonify({
        "total": total_visitors,
        "active": active_visitors,
        "today": today_visitors
    })
