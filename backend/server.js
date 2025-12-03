const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Import routes
const usersRouter = require('./routes/users');
const listingsRouter = require('./routes/listings');
const transactionsRouter = require('./routes/transactions');

// Use routes
app.use('/api/users', usersRouter);
app.use('/api/listings', listingsRouter);
app.use('/api/transactions', transactionsRouter);

// Root endpoint
app.get('/', (req, res) => {
  res.json({ message: 'P2P Energy Trading Platform API' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
