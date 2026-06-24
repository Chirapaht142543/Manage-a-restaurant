import jwt from 'jsonwebtoken';
import { authenticateJWT, authorizeRoles } from '../src/middlewares/authMiddleware.js';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretrestaurantkey';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

async function runTests() {
  console.log('🧪 Starting RBAC Middleware Unit Tests...');

  // Mock Request, Response, Next
  const createMockRes = () => {
    const res = {
      statusCode: 200,
      jsonPayload: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(data) {
        this.jsonPayload = data;
        return this;
      }
    };
    return res;
  };

  /* ------------------------------------------------------------- */
  /* Test Case 1: authenticateJWT with no header should fail (401) */
  /* ------------------------------------------------------------- */
  console.log('\nTest Case 1: No auth header');
  const req1 = { headers: {} };
  const res1 = createMockRes();
  let nextCalled1 = false;

  authenticateJWT(req1, res1, () => { nextCalled1 = true; });

  assert(!nextCalled1, 'next() should not be called');
  assert(res1.statusCode === 401, 'Response status should be 401');
  assert(res1.jsonPayload.success === false, 'success should be false');
  assert(res1.jsonPayload.error.includes('No authentication token'), 'Should complain about missing token');
  console.log('✅ Test Case 1 Passed!');

  /* ------------------------------------------------------------- */
  /* Test Case 2: authenticateJWT with invalid token should fail (401) */
  /* ------------------------------------------------------------- */
  console.log('\nTest Case 2: Invalid token format');
  const req2 = { headers: { authorization: 'Bearer invalid-token-value' } };
  const res2 = createMockRes();
  let nextCalled2 = false;

  authenticateJWT(req2, res2, () => { nextCalled2 = true; });

  assert(!nextCalled2, 'next() should not be called');
  assert(res2.statusCode === 401, 'Response status should be 401');
  assert(res2.jsonPayload.error.includes('Invalid or expired'), 'Should complain about invalid token');
  console.log('✅ Test Case 2 Passed!');

  /* ------------------------------------------------------------- */
  /* Test Case 3: authenticateJWT with valid token should succeed  */
  /* ------------------------------------------------------------- */
  console.log('\nTest Case 3: Valid JWT token');
  const payload = { id: 'u-1', username: 'staff1', role: 'STAFF', name: 'Somsri' };
  const token = jwt.sign(payload, JWT_SECRET);

  const req3 = { headers: { authorization: `Bearer ${token}` } };
  const res3 = createMockRes();
  let nextCalled3 = false;

  authenticateJWT(req3, res3, () => { nextCalled3 = true; });

  assert(nextCalled3, 'next() should be called');
  assert(req3.user !== undefined, 'req.user should be populated');
  assert(req3.user.username === 'staff1', 'req.user details should match payload');
  assert(req3.user.role === 'STAFF', 'role should match');
  console.log('✅ Test Case 3 Passed!');

  /* ------------------------------------------------------------- */
  /* Test Case 4: authorizeRoles - access denied for wrong role (403) */
  /* ------------------------------------------------------------- */
  console.log('\nTest Case 4: Role access denied (403)');
  const req4 = { user: { role: 'STAFF' } };
  const res4 = createMockRes();
  let nextCalled4 = false;

  const middleware4 = authorizeRoles('OWNER');
  middleware4(req4, res4, () => { nextCalled4 = true; });

  assert(!nextCalled4, 'next() should not be called for incorrect role');
  assert(res4.statusCode === 403, 'Should return 403 Forbidden');
  assert(res4.jsonPayload.error.includes('Access forbidden'), 'Should show role forbidden message');
  console.log('✅ Test Case 4 Passed!');

  /* ------------------------------------------------------------- */
  /* Test Case 5: authorizeRoles - access granted for matching role */
  /* ------------------------------------------------------------- */
  console.log('\nTest Case 5: Role access granted');
  const req5 = { user: { role: 'OWNER' } };
  const res5 = createMockRes();
  let nextCalled5 = false;

  const middleware5 = authorizeRoles('OWNER', 'STAFF');
  middleware5(req5, res5, () => { nextCalled5 = true; });

  assert(nextCalled5, 'next() should be called when role matches');
  console.log('✅ Test Case 5 Passed!');

  console.log('\n🎉 All RBAC Middleware tests passed successfully!');
}

runTests().catch(err => {
  console.error('❌ Tests failed:', err);
  process.exit(1);
});
