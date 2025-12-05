# GO Green Frontend

React frontend application for the GO Green platform.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

3. Build for production:
```bash
npm run build
```

## Project Structure

- `src/components/` - Reusable components (Navbar, ProtectedRoute)
- `src/pages/` - Page components (Home, Generator, Farmer, etc.)
- `src/context/` - React context providers (AuthContext)
- `src/services/` - API service functions

## Features

- Responsive design with TailwindCSS
- Smooth animations with Framer Motion
- Protected routes based on user roles
- Real-time data visualization with Recharts
- JWT authentication

## Environment

The frontend proxies API requests to `http://localhost:5000` (configured in `vite.config.js`).

