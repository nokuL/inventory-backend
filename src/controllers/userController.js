const { User } = require('../db');
const { createKeycloakUser } = require('../services/keycloakService');

async function createUser(req, res) {
  try {
    const { username, email, password, firstName, lastName } = req.body;

    // Validate input
    if (!username || !email || !password) {
      return res.status(400).json({ 
        error: 'Username, email, and password are required' 
      });
    }

    // Create user in Keycloak
    const keycloakResult = await createKeycloakUser({
      username,
      email,
      password,
      firstName,
      lastName
    });

    // Save user to local database
    const newUser = await User.create({
      username: username,
      email: email,
      firstName: firstName || null,
      lastName: lastName || null,
      keycloakId: keycloakResult.keycloakUserId
    });
    
    res.status(201).json({ 
      message: 'User created successfully',
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        keycloakId: keycloakResult.keycloakUserId
      }
    });

  } catch (error) {
    console.error('Error creating user:', error.response?.data || error.message);
    
    // Handle specific Keycloak errors
    if (error.response?.status === 409) {
      return res.status(409).json({ 
        error: 'User already exists in Keycloak' 
      });
    }
    
    if (error.response?.status === 401) {
      return res.status(500).json({ 
        error: 'Failed to authenticate with Keycloak. Check service configuration.' 
      });
    }
    
    res.status(500).json({ 
      error: 'User creation failed',
      details: error.response?.data || error.message
    });
  }
}

async function getUsers(req, res) {
  try {
    const users = await User.findAll({
      attributes: ['id', 'username', 'email', 'firstName', 'lastName', 'keycloakId', 'createdAt']
    });
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
}

module.exports = { createUser, getUsers };