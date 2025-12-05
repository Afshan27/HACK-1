from flask_restful import Resource
from flask import request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, User, WasteListing

class WasteList(Resource):
    @jwt_required()
    def get(self):
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        # If farmer or admin, show all available waste
        # If generator, show only their waste
        if user.role == 'generator':
            listings = WasteListing.query.filter_by(generator_id=current_user_id).all()
        else:
            status_filter = request.args.get('status', 'available')
            listings = WasteListing.query.filter_by(status=status_filter).all()
        
        return {'listings': [listing.to_dict() for listing in listings]}, 200
    
    @jwt_required()
    def post(self):
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if user.role != 'generator' and user.role != 'admin':
            return {'message': 'Only generators can create waste listings'}, 403
        
        data = request.get_json()
        
        listing = WasteListing(
            generator_id=current_user_id,
            title=data.get('title'),
            description=data.get('description'),
            waste_type=data.get('waste_type', 'organic'),
            quantity_kg=data.get('quantity_kg', 0),
            location=data.get('location'),
            latitude=data.get('latitude'),
            longitude=data.get('longitude'),
            nitrogen_percent=data.get('nitrogen_percent', 0),
            phosphorus_percent=data.get('phosphorus_percent', 0),
            potassium_percent=data.get('potassium_percent', 0),
            credits_offered=data.get('credits_offered', 0)
        )
        
        db.session.add(listing)
        db.session.commit()
        
        return {'listing': listing.to_dict()}, 201

class WasteDetail(Resource):
    @jwt_required()
    def get(self, waste_id):
        listing = WasteListing.query.get_or_404(waste_id)
        return {'listing': listing.to_dict()}, 200
    
    @jwt_required()
    def put(self, waste_id):
        current_user_id = get_jwt_identity()
        listing = WasteListing.query.get_or_404(waste_id)
        
        if listing.generator_id != current_user_id:
            user = User.query.get(current_user_id)
            if user.role != 'admin':
                return {'message': 'Unauthorized'}, 403
        
        data = request.get_json()
        
        if 'title' in data:
            listing.title = data['title']
        if 'description' in data:
            listing.description = data['description']
        if 'waste_type' in data:
            listing.waste_type = data['waste_type']
        if 'quantity_kg' in data:
            listing.quantity_kg = data['quantity_kg']
        if 'location' in data:
            listing.location = data['location']
        if 'status' in data:
            listing.status = data['status']
        if 'nitrogen_percent' in data:
            listing.nitrogen_percent = data['nitrogen_percent']
        if 'phosphorus_percent' in data:
            listing.phosphorus_percent = data['phosphorus_percent']
        if 'potassium_percent' in data:
            listing.potassium_percent = data['potassium_percent']
        
        db.session.commit()
        
        return {'listing': listing.to_dict()}, 200
    
    @jwt_required()
    def delete(self, waste_id):
        current_user_id = get_jwt_identity()
        listing = WasteListing.query.get_or_404(waste_id)
        
        if listing.generator_id != current_user_id:
            user = User.query.get(current_user_id)
            if user.role != 'admin':
                return {'message': 'Unauthorized'}, 403
        
        db.session.delete(listing)
        db.session.commit()
        
        return {'message': 'Listing deleted'}, 200

