/**
 * verify.js
 * Programmatic verification script for the Authentication APIs.
 * This runs test cases for:
 * 1. Registering a new user
 * 2. Attempting duplicate registration (should fail)
 * 3. Logging in with valid credentials
 * 4. Attempting login with invalid credentials (should fail)
 * 5. Requesting protected user profile data
 * 6. Requesting protected dashboard statistics
 */

const API_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log('==================================================');
  console.log('🛡️  ShieldAuth API Integration Test Suite');
  console.log('==================================================');

  const testUser = {
    username: `testuser_${Math.floor(Math.random() * 10000)}`,
    email: `test_${Math.floor(Math.random() * 10000)}@shieldauth.test`,
    password: 'securePassword123'
  };

  let jwtToken = '';

  // 1. Register Test
  try {
    console.log(`\n[Test 1] Registering user: ${testUser.username}...`);
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testUser)
    });
    
    const data = await res.json();
    if (res.status === 201 && data.token) {
      console.log('✅ PASS: Registration successful!');
      console.log(`   Token generated: ${data.token.substring(0, 30)}...`);
    } else {
      console.log(`❌ FAIL: Registration status ${res.status}. Error:`, data.message);
      process.exit(1);
    }
  } catch (err) {
    console.log('❌ FAIL: Registration connection error:', err.message);
    process.exit(1);
  }

  // 2. Duplicate Registration Test
  try {
    console.log('\n[Test 2] Registering duplicate user (should fail)...');
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testUser)
    });
    
    const data = await res.json();
    if (res.status === 400) {
      console.log('✅ PASS: Duplicate registration correctly blocked. Msg:', data.message);
    } else {
      console.log(`❌ FAIL: Duplicate registration allowed or wrong status ${res.status}`);
      process.exit(1);
    }
  } catch (err) {
    console.log('❌ FAIL: Duplicate registration connection error:', err.message);
    process.exit(1);
  }

  // 3. Invalid Login Test
  try {
    console.log('\n[Test 3] Logging in with invalid password (should fail)...');
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testUser.email,
        password: 'wrongPassword'
      })
    });
    
    const data = await res.json();
    if (res.status === 400) {
      console.log('✅ PASS: Login with invalid password blocked. Msg:', data.message);
    } else {
      console.log(`❌ FAIL: Login allowed or wrong status ${res.status}`);
      process.exit(1);
    }
  } catch (err) {
    console.log('❌ FAIL: Invalid login connection error:', err.message);
    process.exit(1);
  }

  // 4. Valid Login Test
  try {
    console.log('\n[Test 4] Logging in with valid credentials...');
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testUser.email,
        password: testUser.password
      })
    });
    
    const data = await res.json();
    if (res.status === 200 && data.token) {
      jwtToken = data.token;
      console.log('✅ PASS: Login successful!');
      console.log(`   Token verified: ${jwtToken.substring(0, 30)}...`);
    } else {
      console.log(`❌ FAIL: Login status ${res.status}. Error:`, data.message);
      process.exit(1);
    }
  } catch (err) {
    console.log('❌ FAIL: Login connection error:', err.message);
    process.exit(1);
  }

  // 5. Protected Profile Test
  try {
    console.log('\n[Test 5] Fetching protected user profile data...');
    const res = await fetch(`${API_URL}/auth/me`, {
      method: 'GET',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${jwtToken}`
      }
    });
    
    const data = await res.json();
    if (res.status === 200 && data.email === testUser.email) {
      console.log(`✅ PASS: Profile fetched! Verified Username: ${data.username}`);
    } else {
      console.log(`❌ FAIL: Protected profile status ${res.status}. Error:`, data);
      process.exit(1);
    }
  } catch (err) {
    console.log('❌ FAIL: Protected profile connection error:', err.message);
    process.exit(1);
  }

  // 6. Protected Stats Test
  try {
    console.log('\n[Test 6] Fetching protected dashboard metrics...');
    const res = await fetch(`${API_URL}/dashboard/stats`, {
      method: 'GET',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${jwtToken}`
      }
    });
    
    const data = await res.json();
    if (res.status === 200 && data.systemMetrics) {
      console.log('✅ PASS: Protected stats verified!');
      console.log(`   Registered Accounts in database: ${data.userCount}`);
      console.log(`   Server Heap Memory: ${data.systemMetrics.memoryUsage}`);
    } else {
      console.log(`❌ FAIL: Protected stats status ${res.status}. Error:`, data);
      process.exit(1);
    }
  } catch (err) {
    console.log('❌ FAIL: Protected stats connection error:', err.message);
    process.exit(1);
  }

  console.log('\n==================================================');
  console.log('🎉 ALL TESTS PASSED SUCCESSFULLY! API is 100% operational.');
  console.log('==================================================\n');
}

// Add a slight delay to ensure server has booted if called concurrently
setTimeout(() => {
  runTests();
}, 2000);
