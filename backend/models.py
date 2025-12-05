from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False)  # generator, farmer, admin
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    waste_listings = db.relationship('WasteListing', backref='generator', lazy=True)
    matches_as_generator = db.relationship('Match', foreign_keys='Match.generator_id', backref='generator_user', lazy=True)
    matches_as_farmer = db.relationship('Match', foreign_keys='Match.farmer_id', backref='farmer_user', lazy=True)
    credits = db.relationship('Credit', backref='user', lazy=True)
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    
    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'role': self.role,
            'created_at': self.created_at.isoformat()
        }

class WasteListing(db.Model):
    __tablename__ = 'waste_listings'
    
    id = db.Column(db.Integer, primary_key=True)
    generator_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    waste_type = db.Column(db.String(50), nullable=False)  # organic, vegetable, fruit, etc.
    quantity_kg = db.Column(db.Float, nullable=False)
    location = db.Column(db.String(200), nullable=False)
    latitude = db.Column(db.Float)
    longitude = db.Column(db.Float)
    nitrogen_percent = db.Column(db.Float, default=0.0)
    phosphorus_percent = db.Column(db.Float, default=0.0)
    potassium_percent = db.Column(db.Float, default=0.0)
    status = db.Column(db.String(20), default='available')  # available, matched, collected
    credits_offered = db.Column(db.Float, default=0.0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    matches = db.relationship('Match', backref='waste_listing', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'generator_id': self.generator_id,
            'generator': self.generator.to_dict() if self.generator else None,
            'title': self.title,
            'description': self.description,
            'waste_type': self.waste_type,
            'quantity_kg': self.quantity_kg,
            'location': self.location,
            'latitude': self.latitude,
            'longitude': self.longitude,
            'nitrogen_percent': self.nitrogen_percent,
            'phosphorus_percent': self.phosphorus_percent,
            'potassium_percent': self.potassium_percent,
            'status': self.status,
            'credits_offered': self.credits_offered,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }

class Match(db.Model):
    __tablename__ = 'matches'
    
    id = db.Column(db.Integer, primary_key=True)
    waste_listing_id = db.Column(db.Integer, db.ForeignKey('waste_listings.id'), nullable=False)
    generator_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    farmer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    status = db.Column(db.String(20), default='pending')  # pending, accepted, in_transit, delivered, completed
    credits_transferred = db.Column(db.Float, default=0.0)
    carbon_credits = db.Column(db.Float, default=0.0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'waste_listing_id': self.waste_listing_id,
            'waste_listing': self.waste_listing.to_dict() if self.waste_listing else None,
            'generator_id': self.generator_id,
            'generator': self.generator_user.to_dict() if self.generator_user else None,
            'farmer_id': self.farmer_id,
            'farmer': self.farmer_user.to_dict() if self.farmer_user else None,
            'status': self.status,
            'credits_transferred': self.credits_transferred,
            'carbon_credits': self.carbon_credits,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }

class Credit(db.Model):
    __tablename__ = 'credits'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    credit_type = db.Column(db.String(20), nullable=False)  # earned, spent, carbon
    description = db.Column(db.String(200))
    match_id = db.Column(db.Integer, db.ForeignKey('matches.id'), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'amount': self.amount,
            'credit_type': self.credit_type,
            'description': self.description,
            'match_id': self.match_id,
            'created_at': self.created_at.isoformat()
        }

