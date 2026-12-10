require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const postRoutes = require('./routes/post');

const app = express();

app.use(cors({
     origin: process.env.FRONTEND_URL 
}));
app.use(express.json());

app.use('/uploads', 
    express.static(path.join(__dirname, '../uploads'))
);

app.use('/api/posts', postRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(400).json({ message: err.message || 'Something went wrong' });
});

app.listen(process.env.PORT || 5000, () => console.log('API running'));