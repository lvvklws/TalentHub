require('dotenv').config(); 
const express = require('express');
const cors = require('cors');
const path = require('path');

const authRouter = require('./routes/authRoutes');
const portfolioRouter = require('./routes/portfolioRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

const corsOptions = {
  origin: ['http://localhost:5173'], // адрес фронтенда
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
};

app.use(cors(corsOptions));

app.use(express.json());

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api/auth', authRouter);
app.use('/api/portfolio', portfolioRouter);

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});