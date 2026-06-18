const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', require('./routes/auth'));

// Base Route
app.get('/', (req, res) => {
  res.json({ message: 'Authentication API is running...' });
});

// Port
const PORT = process.env.PORT || 5000;

// MongoDB Connection with in-memory fallback
let mongoServer;

async function connectDB() {
  let mongoUri = process.env.MONGO_URI;

  try {
    if (!mongoUri) {
      console.log('--------------------------------------------------');
      console.log('No MONGO_URI detected in .env file.');
      console.log('Initializing in-memory MongoDB database...');
      console.log('Note: This might take a moment on the first start.');
      
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongoServer = await MongoMemoryServer.create();
      mongoUri = mongoServer.getUri();
      
      console.log(`In-memory MongoDB database running at: ${mongoUri}`);
      console.log('--------------------------------------------------');
    }

    await mongoose.connect(mongoUri);
    console.log('MongoDB Connected successfully!');
    
    // Start Express server after DB connection is successful
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      console.log(`Endpoints available at http://localhost:${PORT}/api/auth`);
    });

  } catch (error) {
    console.error('Database connection error:', error.message);
    process.exit(1);
  }
}

connectDB();

// Handle graceful shutdown for memory server
process.on('SIGINT', async () => {
  if (mongoServer) {
    await mongoose.disconnect();
    await mongoServer.stop();
    console.log('In-memory MongoDB database stopped.');
  }
  process.exit(0);
});
