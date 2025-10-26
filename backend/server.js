const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/campaigns', require('./routes/campaigns'));
app.use('/api/members', require('./routes/members'));

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Crowdfunding DAO API is running' });
});

// Error handling middleware
app.use((error, req, res, next) => {
    console.error(error.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
    console.log(`Crowdfunding DAO backend running on port ${PORT}`);
});