from flask import Flask
from flask_cors import CORS
from flask_restful import Api
from flask_jwt_extended import JWTManager
from dotenv import load_dotenv
import os

load_dotenv()

app = Flask(__name__)
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'your-secret-key-change-in-production')
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'jwt-secret-key-change-in-production')
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = False
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'sqlite:///gogreen.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

CORS(app, resources={r"/*": {"origins": "*"}})
jwt = JWTManager(app)
api = Api(app)

from models import db
from resources.auth import Register, Login
from resources.waste import WasteList, WasteDetail
from resources.match import MatchList, MatchDetail, MatchAction
from resources.credits import CreditsBalance, CreditsTransaction
from resources.dashboard import DashboardStats, AdminDashboard

db.init_app(app)

with app.app_context():
    db.create_all()

# Auth routes
api.add_resource(Register, '/api/auth/register')
api.add_resource(Login, '/api/auth/login')

# Waste routes
api.add_resource(WasteList, '/api/waste')
api.add_resource(WasteDetail, '/api/waste/<int:waste_id>')

# Match routes
api.add_resource(MatchList, '/api/matches')
api.add_resource(MatchDetail, '/api/matches/<int:match_id>')
api.add_resource(MatchAction, '/api/matches/<int:match_id>/action')

# Credits routes
api.add_resource(CreditsBalance, '/api/credits/balance')
api.add_resource(CreditsTransaction, '/api/credits/transactions')

# Dashboard routes
api.add_resource(DashboardStats, '/api/dashboard/stats')
api.add_resource(AdminDashboard, '/api/admin/dashboard')

if __name__ == '__main__':
    app.run(debug=True, port=5000)

