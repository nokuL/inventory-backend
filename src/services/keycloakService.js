const axios = require('axios');
const qs = require('querystring');

// Get admin token using client credentials (for backend operations)
async function getAdminToken() {
  try {
    const tokenUrl = `${process.env.KEYCLOAK_URL}/realms/${process.env.KEYCLOAK_REALM}/protocol/openid-connect/token`;
    
    const data = qs.stringify({
      grant_type: 'client_credentials',
      client_id: process.env.KEYCLOAK_CLIENT_ID,
      client_secret: process.env.KEYCLOAK_CLIENT_SECRET
    });

    const response = await axios.post(tokenUrl, data, {
      headers: { 
        'Content-Type': 'application/x-www-form-urlencoded' 
      }
    });
    
    return response.data.access_token;
  } catch (error) {
    console.error('Error getting admin token:', error.response?.data || error.message);
    throw new Error('Failed to get admin token from Keycloak');
  }
}

// Create user in Keycloak
async function createKeycloakUser(userData) {
  try {
    const adminToken = await getAdminToken();
    
    const keycloakUserData = {
      username: userData.username,
      email: userData.email,
      firstName: userData.firstName || '',
      lastName: userData.lastName || '',
      enabled: true,
      emailVerified: true,
      credentials: userData.password ? [{
        type: 'password',
        value: userData.password,
        temporary: false
      }] : []
    };
    
    const response = await axios.post(
      `${process.env.KEYCLOAK_URL}/admin/realms/${process.env.KEYCLOAK_REALM}/users`,
      keycloakUserData,
      {
        headers: {
          'Authorization': `Bearer ${adminToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    // Extract Keycloak user ID from Location header
    let keycloakUserId = null;
    if (response.headers.location) {
      const locationParts = response.headers.location.split('/');
      keycloakUserId = locationParts[locationParts.length - 1];
    }

    return {
      success: true,
      keycloakUserId: keycloakUserId
    };
  } catch (error) {
    console.error('Error creating Keycloak user:', error.response?.data || error.message);
    throw error;
  }
}

// Login user with username and password (for frontend authentication)
async function loginUser(username, password) {
  try {
    const tokenUrl = `${process.env.KEYCLOAK_URL}/realms/${process.env.KEYCLOAK_REALM}/protocol/openid-connect/token`;
    
    const data = qs.stringify({
      grant_type: 'password',
      client_id: process.env.KEYCLOAK_CLIENT_ID,
      client_secret: process.env.KEYCLOAK_CLIENT_SECRET,
      username: username,
      password: password
    });

    const response = await axios.post(tokenUrl, data, {
      headers: { 
        'Content-Type': 'application/x-www-form-urlencoded' 
      }
    });
    
    return response.data; // Returns access_token, refresh_token, expires_in, etc.
  } catch (error) {
    console.error('Error logging in user:', error.response?.data || error.message);
    throw new Error('Invalid credentials');
  }
}

// Refresh access token
async function refreshToken(refreshToken) {
  try {
    const tokenUrl = `${process.env.KEYCLOAK_URL}/realms/${process.env.KEYCLOAK_REALM}/protocol/openid-connect/token`;
    
    const data = qs.stringify({
      grant_type: 'refresh_token',
      client_id: process.env.KEYCLOAK_CLIENT_ID,
      client_secret: process.env.KEYCLOAK_CLIENT_SECRET,
      refresh_token: refreshToken
    });

    const response = await axios.post(tokenUrl, data, {
      headers: { 
        'Content-Type': 'application/x-www-form-urlencoded' 
      }
    });
    
    return response.data;
  } catch (error) {
    console.error('Error refreshing token:', error.response?.data || error.message);
    throw new Error('Invalid refresh token');
  }
}

// Verify access token
async function verifyToken(token) {
  try {
    const response = await axios.get(
      `${process.env.KEYCLOAK_URL}/realms/${process.env.KEYCLOAK_REALM}/protocol/openid-connect/userinfo`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    
    return response.data;
  } catch (error) {
    console.error('Error verifying token:', error.response?.data || error.message);
    throw new Error('Invalid token');
  }
}

// Get user by ID from Keycloak
async function getKeycloakUser(userId) {
  try {
    const adminToken = await getAdminToken();
    
    const response = await axios.get(
      `${process.env.KEYCLOAK_URL}/admin/realms/${process.env.KEYCLOAK_REALM}/users/${userId}`,
      {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      }
    );
    
    return response.data;
  } catch (error) {
    console.error('Error getting Keycloak user:', error.response?.data || error.message);
    throw error;
  }
}

// Update user in Keycloak
async function updateKeycloakUser(userId, userData) {
  try {
    const adminToken = await getAdminToken();
    
    await axios.put(
      `${process.env.KEYCLOAK_URL}/admin/realms/${process.env.KEYCLOAK_REALM}/users/${userId}`,
      userData,
      {
        headers: {
          'Authorization': `Bearer ${adminToken}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    return { success: true };
  } catch (error) {
    console.error('Error updating Keycloak user:', error.response?.data || error.message);
    throw error;
  }
}

// Delete user from Keycloak
async function deleteKeycloakUser(userId) {
  try {
    const adminToken = await getAdminToken();
    
    await axios.delete(
      `${process.env.KEYCLOAK_URL}/admin/realms/${process.env.KEYCLOAK_REALM}/users/${userId}`,
      {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      }
    );
    
    return { success: true };
  } catch (error) {
    console.error('Error deleting Keycloak user:', error.response?.data || error.message);
    throw error;
  }
}

module.exports = { 
  getAdminToken,
  createKeycloakUser,
  loginUser, 
  refreshToken,
  verifyToken,
  getKeycloakUser,
  updateKeycloakUser,
  deleteKeycloakUser
};