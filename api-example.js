// Example Backend API Implementation (Node.js/Express)
// This is a reference implementation for your backend

const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = 3000;
const JWT_SECRET = 'your-secret-key'; // Use environment variable in production

// Middleware
app.use(cors());
app.use(express.json());

// Mock database (replace with real database)
let users = [
    { id: 1, username: 'admin', password: '$2a$10$hash', role: 'Admin' },
    { id: 2, username: 'farmer1', password: '$2a$10$hash', role: 'Farmer' },
    { id: 3, username: 'vet1', password: '$2a$10$hash', role: 'Veterinarian' }
];

let animals = [
    { id: 1, aId: 'COW-101', species: 'Cattle', breed: 'Holstein', age: '3y', vaccination: 'FMD up-to-date', notes: 'Healthy' },
    { id: 2, aId: 'GOAT-22', species: 'Goat', breed: 'Boer', age: '2y', vaccination: 'CDT due', notes: 'Monitor weight' }
];

let treatments = [
    { id: 1, animalId: 'COW-101', drugName: 'Oxytetracycline', dose: '10 mg/kg', frequency: 'Daily', reason: 'Mastitis', date: '2024-01-15' },
    { id: 2, animalId: 'GOAT-22', drugName: 'Penicillin', dose: '5 mg/kg', frequency: 'BID', reason: 'Infection', date: '2024-01-10' }
];

let alerts = [
    { id: 1, type: 'withdrawal', severity: 'high', message: '⚠ Withdrawal period not complete for Animal 102', date: new Date().toISOString() },
    { id: 2, type: 'mrl', severity: 'medium', message: '⚠ MRL exceeded in last lab test for Animal 204', date: new Date().toISOString() }
];

// Authentication middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ success: false, message: 'Access token required' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ success: false, message: 'Invalid token' });
        }
        req.user = user;
        next();
    });
};

// Routes

// Authentication
app.post('/api/auth/login', async(req, res) => {
    try {
        const { username, password, role } = req.body;

        // Find user (in real app, check database)
        const user = users.find(u => u.username === username && u.role === role);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // In real app, verify password with bcrypt
        // const validPassword = await bcrypt.compare(password, user.password);
        // For demo, accept any password
        const validPassword = true;

        if (!validPassword) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Generate JWT token
        const token = jwt.sign({ userId: user.id, username: user.username, role: user.role },
            JWT_SECRET, { expiresIn: '24h' }
        );

        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                username: user.username,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

app.post('/api/auth/logout', authenticateToken, (req, res) => {
    // In real app, you might blacklist the token
    res.json({ success: true, message: 'Logged out successfully' });
});

// Animals
app.get('/api/animals', authenticateToken, (req, res) => {
    res.json({ success: true, data: animals });
});

app.post('/api/animals', authenticateToken, (req, res) => {
    try {
        const newAnimal = {
            id: animals.length + 1,
            ...req.body,
            createdAt: new Date().toISOString()
        };
        animals.unshift(newAnimal);
        res.json({ success: true, data: newAnimal });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to add animal' });
    }
});

// Treatments
app.get('/api/treatments', authenticateToken, (req, res) => {
    res.json({ success: true, data: treatments });
});

app.post('/api/treatments', authenticateToken, (req, res) => {
    try {
        const newTreatment = {
            id: treatments.length + 1,
            ...req.body,
            createdAt: new Date().toISOString()
        };
        treatments.unshift(newTreatment);
        res.json({ success: true, data: newTreatment });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to add treatment' });
    }
});

// Alerts
app.get('/api/alerts', authenticateToken, (req, res) => {
    res.json({ success: true, data: alerts });
});

// Dashboard stats
app.get('/api/dashboard/stats', authenticateToken, (req, res) => {
    const stats = {
        totalAnimals: animals.length,
        totalTreatments: treatments.length,
        activeAlerts: alerts.length,
        mrlViolations: alerts.filter(a => a.type === 'mrl').length
    };
    res.json({ success: true, data: stats });
});

// Error handling
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: 'Something went wrong!'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log('API endpoints:');
    console.log('POST /api/auth/login');
    console.log('POST /api/auth/logout');
    console.log('GET  /api/animals');
    console.log('POST /api/animals');
    console.log('GET  /api/treatments');
    console.log('POST /api/treatments');
    console.log('GET  /api/alerts');
    console.log('GET  /api/dashboard/stats');
});

module.exports = app;