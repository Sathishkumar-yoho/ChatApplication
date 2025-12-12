require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());

const authRoutes = require('./routes/auth');
const usersRoutes = require('./routes/users');
const chatsRoutes = require('./routes/chats');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/chat_app';

connectDB(MONGO_URI)
  .then(() => {
    app.use('/api/auth', authRoutes);
    app.use('/api/users', usersRoutes);
    app.use('/api/chats', chatsRoutes);
    app.use("/api/chats", chatsRoutes);

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('Failed to connect to DB - exiting', err);
    process.exit(1);
  });
