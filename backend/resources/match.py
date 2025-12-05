from flask_restful import Resource
from flask import request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, User, WasteListing, Match, Credit

class MatchList(Resource):
    @jwt_required()
    def get(self):
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        # Get matches based on user role
        if user.role == 'generator':
            matches = Match.query.filter_by(generator_id=current_user_id).all()
        elif user.role == 'farmer':
            matches = Match.query.filter_by(farmer_id=current_user_id).all()
        else:  # admin
            matches = Match.query.all()
        
        return {'matches': [match.to_dict() for match in matches]}, 200
    
    @jwt_required()
    def post(self):
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if user.role != 'farmer' and user.role != 'admin':
            return {'message': 'Only farmers can create matches'}, 403
        
        data = request.get_json()
        waste_id = data.get('waste_listing_id')
        
        waste_listing = WasteListing.query.get_or_404(waste_id)
        
        if waste_listing.status != 'available':
            return {'message': 'Waste listing is not available'}, 400
        
        match = Match(
            waste_listing_id=waste_id,
            generator_id=waste_listing.generator_id,
            farmer_id=current_user_id,
            status='pending'
        )
        
        waste_listing.status = 'matched'
        
        db.session.add(match)
        db.session.commit()
        
        return {'match': match.to_dict()}, 201

class MatchDetail(Resource):
    @jwt_required()
    def get(self, match_id):
        current_user_id = get_jwt_identity()
        match = Match.query.get_or_404(match_id)
        
        user = User.query.get(current_user_id)
        if user.role != 'admin' and match.generator_id != current_user_id and match.farmer_id != current_user_id:
            return {'message': 'Unauthorized'}, 403
        
        return {'match': match.to_dict()}, 200

class MatchAction(Resource):
    @jwt_required()
    def post(self, match_id):
        current_user_id = get_jwt_identity()
        match = Match.query.get_or_404(match_id)
        user = User.query.get(current_user_id)
        
        data = request.get_json()
        action = data.get('action')  # accept, reject, transit, deliver, complete
        
        # Authorization checks
        if action == 'accept' or action == 'reject':
            if match.generator_id != current_user_id and user.role != 'admin':
                return {'message': 'Unauthorized'}, 403
        elif action in ['transit', 'deliver', 'complete']:
            if match.farmer_id != current_user_id and user.role != 'admin':
                return {'message': 'Unauthorized'}, 403
        
        # Update match status
        status_map = {
            'accept': 'accepted',
            'reject': 'rejected',
            'transit': 'in_transit',
            'deliver': 'delivered',
            'complete': 'completed'
        }
        
        if action in status_map:
            match.status = status_map[action]
            
            # If completed, transfer credits and carbon credits
            if action == 'complete':
                credits = match.waste_listing.credits_offered
                carbon_credits = match.waste_listing.quantity_kg * 0.5  # 0.5 carbon credits per kg
                
                match.credits_transferred = credits
                match.carbon_credits = carbon_credits
                
                # Add credits to generator
                generator_credit = Credit(
                    user_id=match.generator_id,
                    amount=credits,
                    credit_type='earned',
                    description=f'Credits from waste match #{match.id}',
                    match_id=match.id
                )
                
                # Add carbon credits to both
                generator_carbon = Credit(
                    user_id=match.generator_id,
                    amount=carbon_credits,
                    credit_type='carbon',
                    description=f'Carbon credits from match #{match.id}',
                    match_id=match.id
                )
                
                farmer_carbon = Credit(
                    user_id=match.farmer_id,
                    amount=carbon_credits,
                    credit_type='carbon',
                    description=f'Carbon credits from match #{match.id}',
                    match_id=match.id
                )
                
                db.session.add(generator_credit)
                db.session.add(generator_carbon)
                db.session.add(farmer_carbon)
                
                match.waste_listing.status = 'collected'
            
            db.session.commit()
            
            return {'match': match.to_dict()}, 200
        
        return {'message': 'Invalid action'}, 400

