const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const auth = require('../middleware/auth');
const User = require('../models/User');

// @route    POST api/auth/register
// @desc     Register user
// @access   Public
router.post('/auth/register', async (req, res) => {
  const { username, email, password } = req.body;

  // Simple validation
  if (!username || !email || !password) {
    return res.status(400).json({ message: 'Please enter all fields' });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }

  try {
    // Check for existing user by email
    let userByEmail = await User.findOne({ email });
    if (userByEmail) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Check for existing user by username
    let userByUsername = await User.findOne({ username });
    if (userByUsername) {
      return res.status(400).json({ message: 'Username is already taken' });
    }

    // Create user instance
    const newUser = new User({
      username,
      email,
      password
    });

    // Hash password
    const salt = await bcrypt.genSalt(10);
    newUser.password = await bcrypt.hash(password, salt);

    // Save to database
    await newUser.save();

    // Create token payload
    const payload = {
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email
      }
    };

    // Sign JWT token
    jwt.sign(
      payload,
      process.env.JWT_SECRET || 'super_secret_auth_token_key_change_me_in_production',
      { expiresIn: '24h' },
      (err, token) => {
        if (err) throw err;
        res.status(201).json({
          token,
          user: {
            id: newUser.id,
            username: newUser.username,
            email: newUser.email
          }
        });
      }
    );
  } catch (err) {
    console.error('Registration Error:', err.message);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// @route    POST api/auth/login
// @desc     Authenticate user & get token
// @access   Public
router.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;

  // Simple validation
  if (!email || !password) {
    return res.status(400).json({ message: 'Please enter all fields' });
  }

  try {
    // Check for user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Validate password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Create token payload
    const payload = {
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    };

    // Sign JWT token
    jwt.sign(
      payload,
      process.env.JWT_SECRET || 'super_secret_auth_token_key_change_me_in_production',
      { expiresIn: '24h' },
      (err, token) => {
        if (err) throw err;
        res.json({
          token,
          user: {
            id: user.id,
            username: user.username,
            email: user.email
          }
        });
      }
    );
  } catch (err) {
    console.error('Login Error:', err.message);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// @route    GET api/auth/me
// @desc     Get user data
// @access   Private
router.get('/auth/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route    GET api/dashboard/stats
// @desc     Get mock user analytics stats
// @access   Private
router.get('/dashboard/stats', auth, async (req, res) => {
  try {
    // Provide some premium visual mock statistics for the front-end dashboard
    const stats = {
      userCount: await User.countDocuments(),
      sessionSecurityScore: 98,
      activeSessions: 1,
      apiCallsToday: Math.floor(Math.random() * 50) + 12,
      lastLogins: [
        { id: 1, ip: '127.0.0.1', device: 'Chrome / Windows', status: 'Success', time: 'Just now' },
        { id: 2, ip: '127.0.0.1', device: 'Chrome / Windows', status: 'Success', time: '2 hours ago' },
        { id: 3, ip: '192.168.1.104', device: 'Safari / iPhone', status: 'Success', time: '1 day ago' },
      ],
      systemMetrics: {
        cpuUsage: '1.2%',
        memoryUsage: `${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB`,
        dbStatus: 'Connected'
      }
    };
    res.json(stats);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
