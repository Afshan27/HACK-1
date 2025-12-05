# Quick Start Guide

Get the GO Green platform running in 5 minutes!

## Prerequisites

- Python 3.8+ installed
- Node.js 16+ and npm installed

## Step 1: Backend Setup

```bash
# Navigate to backend
cd backend

# Create virtual environment (optional but recommended)
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the server
python app.py
```

The backend should now be running on `http://localhost:5000`

## Step 2: Frontend Setup

Open a new terminal window:

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend should now be running on `http://localhost:3000`

## Step 3: Test the Application

1. Open your browser and go to `http://localhost:3000`
2. Click "Sign Up" to create an account
3. Choose your role (Generator or Farmer)
4. Start using the platform!

## Creating Test Users

### Generator Account
- Username: `generator1`
- Email: `generator@test.com`
- Password: `password123`
- Role: `generator`

### Farmer Account
- Username: `farmer1`
- Email: `farmer@test.com`
- Password: `password123`
- Role: `farmer`

### Admin Account
You can create an admin account by:
1. Registering normally
2. Manually updating the database to set role to 'admin'

Or modify the registration to allow admin signup (for development only).

## Troubleshooting

### Backend won't start
- Make sure port 5000 is not in use
- Check that all dependencies are installed
- Verify Python version is 3.8+

### Frontend won't start
- Make sure port 3000 is not in use
- Run `npm install` again
- Clear node_modules and reinstall if needed

### API calls failing
- Ensure backend is running on port 5000
- Check browser console for CORS errors
- Verify the proxy configuration in `vite.config.js`

## Next Steps

- Create waste listings (as Generator)
- Search and request matches (as Farmer)
- Track matches in the Match Center
- View credits and achievements
- Explore admin dashboard (admin role)

Enjoy using GO Green! 🌱

