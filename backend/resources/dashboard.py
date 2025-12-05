from flask_restful import Resource
from flask import request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, User, WasteListing, Match, Credit
from sqlalchemy import func
from datetime import datetime, timedelta

class DashboardStats(Resource):
    @jwt_required()
    def get(self):
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if user.role == 'generator':
            # Generator stats
            active_listings = WasteListing.query.filter_by(
                generator_id=current_user_id,
                status='available'
            ).count()
            
            total_processed = WasteListing.query.filter_by(
                generator_id=current_user_id,
                status='collected'
            ).count()
            
            earnings_result = db.session.query(func.sum(Credit.amount)).filter(
                Credit.user_id == current_user_id,
                Credit.credit_type == 'earned'
            ).scalar() or 0
            
            carbon_result = db.session.query(func.sum(Credit.amount)).filter(
                Credit.user_id == current_user_id,
                Credit.credit_type == 'carbon'
            ).scalar() or 0
            
            return {
                'active_listings': active_listings,
                'total_processed': total_processed,
                'earnings': earnings_result,
                'carbon_credits': carbon_result
            }, 200
        
        elif user.role == 'farmer':
            # Farmer stats
            available_now = WasteListing.query.filter_by(status='available').count()
            
            nutrients_collected = db.session.query(func.sum(WasteListing.quantity_kg)).filter(
                Match.farmer_id == current_user_id,
                Match.status == 'completed',
                Match.waste_listing_id == WasteListing.id
            ).scalar() or 0
            
            wallet_result = db.session.query(func.sum(Credit.amount)).filter(
                Credit.user_id == current_user_id,
                Credit.credit_type.in_(['earned', 'carbon'])
            ).scalar() or 0
            
            credits_result = db.session.query(func.sum(Credit.amount)).filter(
                Credit.user_id == current_user_id,
                Credit.credit_type == 'carbon'
            ).scalar() or 0
            
            return {
                'available_now': available_now,
                'nutrients_collected': nutrients_collected,
                'wallet_balance': wallet_result,
                'credits': credits_result
            }, 200
        
        return {'message': 'Invalid role'}, 400

class AdminDashboard(Resource):
    @jwt_required()
    def get(self):
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if user.role != 'admin':
            return {'message': 'Unauthorized'}, 403
        
        # Total waste
        total_waste = db.session.query(func.sum(WasteListing.quantity_kg)).scalar() or 0
        
        # Total carbon credits
        total_carbon = db.session.query(func.sum(Credit.amount)).filter(
            Credit.credit_type == 'carbon'
        ).scalar() or 0
        
        # Active generators and farmers
        active_generators = User.query.filter_by(role='generator').count()
        active_farmers = User.query.filter_by(role='farmer').count()
        
        # Monthly trends (last 6 months)
        monthly_data = []
        for i in range(6):
            month_start = datetime.now() - timedelta(days=30 * (i + 1))
            month_end = datetime.now() - timedelta(days=30 * i)
            
            waste_count = WasteListing.query.filter(
                WasteListing.created_at >= month_start,
                WasteListing.created_at < month_end
            ).count()
            
            monthly_data.append({
                'month': month_start.strftime('%b %Y'),
                'waste': waste_count
            })
        
        monthly_data.reverse()
        
        # Waste distribution by type
        waste_by_type = db.session.query(
            WasteListing.waste_type,
            func.sum(WasteListing.quantity_kg)
        ).group_by(WasteListing.waste_type).all()
        
        waste_distribution = [{'type': w[0], 'quantity': w[1]} for w in waste_by_type]
        
        # Recent activity
        recent_matches = Match.query.order_by(Match.created_at.desc()).limit(10).all()
        recent_activity = [match.to_dict() for match in recent_matches]
        
        return {
            'total_waste': total_waste,
            'total_carbon_credits': total_carbon,
            'active_generators': active_generators,
            'active_farmers': active_farmers,
            'monthly_trends': monthly_data,
            'waste_distribution': waste_distribution,
            'recent_activity': recent_activity
        }, 200

