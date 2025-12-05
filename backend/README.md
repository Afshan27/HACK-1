# GO Green Backend

Flask REST API backend for the GO Green platform.

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Create `.env` file (optional):
```env
SECRET_KEY=your-secret-key
JWT_SECRET_KEY=your-jwt-secret
DATABASE_URL=sqlite:///gogreen.db
```

3. Run the server:
```bash
python app.py
```

## API Documentation

All endpoints require JWT authentication (except register/login).

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Waste Listings
- `GET /api/waste` - List waste (role-filtered)
- `POST /api/waste` - Create listing
- `GET /api/waste/<id>` - Get listing
- `PUT /api/waste/<id>` - Update listing
- `DELETE /api/waste/<id>` - Delete listing

### Matches
- `GET /api/matches` - List matches
- `POST /api/matches` - Create match
- `GET /api/matches/<id>` - Get match
- `POST /api/matches/<id>/action` - Update match status

### Credits
- `GET /api/credits/balance` - Get balance
- `GET /api/credits/transactions` - Get transactions

### Dashboard
- `GET /api/dashboard/stats` - Role-specific stats
- `GET /api/admin/dashboard` - Admin analytics

## Database Models

- **User**: Users with roles (generator, farmer, admin)
- **WasteListing**: Food waste listings with nutrient data
- **Match**: Connections between generators and farmers
- **Credit**: Credit transactions and carbon credits

