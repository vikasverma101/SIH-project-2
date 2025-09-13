# Digital Farm Management Portal - Backend Integration

## Overview
The frontend has been updated to integrate with a backend API instead of using localStorage. This provides proper authentication, data persistence, and scalability.

## Backend Setup

### 1. Install Dependencies
```bash
npm install express cors jsonwebtoken bcryptjs
npm install --save-dev nodemon
```

### 2. Start the Backend Server
```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

The server will run on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Data Management
- `GET /api/animals` - Get all animals
- `POST /api/animals` - Add new animal
- `GET /api/treatments` - Get all treatments
- `POST /api/treatments` - Add new treatment
- `GET /api/alerts` - Get all alerts
- `GET /api/dashboard/stats` - Get dashboard statistics

## Frontend Changes

### API Service
- Added `APIService` class for HTTP requests
- Automatic token management
- Error handling and fallback to localStorage
- Loading states and user feedback

### Authentication
- JWT token-based authentication
- Automatic token refresh
- Secure logout with token cleanup

### Data Operations
- All CRUD operations now use API calls
- Graceful fallback to localStorage if API fails
- Real-time error handling and user notifications

## Configuration

### Backend URL
Update the `API_CONFIG.baseURL` in `script.js`:
```javascript
const API_CONFIG = {
    baseURL: 'http://your-backend-url:port/api',
    // ...
};
```

### Environment Variables
For production, set these environment variables:
- `JWT_SECRET` - Secret key for JWT tokens
- `DATABASE_URL` - Database connection string
- `PORT` - Server port (default: 3000)

## Features

### Security
- JWT token authentication
- Password hashing with bcrypt
- CORS protection
- Input validation

### Error Handling
- Network error recovery
- Fallback to localStorage
- User-friendly error messages
- Loading states

### Scalability
- RESTful API design
- Stateless authentication
- Database-ready structure
- Modular code organization

## Testing

### Login Credentials (Demo)
- Username: `admin`, Role: `Admin`
- Username: `farmer1`, Role: `Farmer`
- Username: `vet1`, Role: `Veterinarian`
- Password: Any password (for demo purposes)

### API Testing
Use tools like Postman or curl to test endpoints:
```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"test","role":"Admin"}'

# Get animals (with token)
curl -X GET http://localhost:3000/api/animals \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Production Deployment

### Backend
1. Set up a production database (PostgreSQL, MongoDB, etc.)
2. Configure environment variables
3. Use PM2 or similar for process management
4. Set up SSL/HTTPS
5. Configure reverse proxy (nginx)

### Frontend
1. Update API base URL to production endpoint
2. Build and deploy to static hosting
3. Configure CORS on backend for production domain

## Fallback Mode
If the backend is unavailable, the frontend automatically falls back to localStorage mode, ensuring the application remains functional even without a backend connection.
