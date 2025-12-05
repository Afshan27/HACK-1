from flask_restful import Resource
from flask import request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, User, Credit
from sqlalchemy import func

class CreditsBalance(Resource):
    @jwt_required()
    def get(self):
        current_user_id = get_jwt_identity()
        
        # Calculate total balance
        earned = db.session.query(func.sum(Credit.amount)).filter(
            Credit.user_id == current_user_id,
            Credit.credit_type == 'earned'
        ).scalar() or 0
        
        spent = db.session.query(func.sum(Credit.amount)).filter(
            Credit.user_id == current_user_id,
            Credit.credit_type == 'spent'
        ).scalar() or 0
        
        carbon = db.session.query(func.sum(Credit.amount)).filter(
            Credit.user_id == current_user_id,
            Credit.credit_type == 'carbon'
        ).scalar() or 0
        
        balance = earned - spent
        
        return {
            'balance': balance,
            'earned': earned,
            'spent': spent,
            'carbon_credits': carbon
        }, 200

class CreditsTransaction(Resource):
    @jwt_required()
    def get(self):
        current_user_id = get_jwt_identity()
        credits = Credit.query.filter_by(user_id=current_user_id).order_by(Credit.created_at.desc()).limit(50).all()
        
        return {'transactions': [credit.to_dict() for credit in credits]}, 200

