import prisma from '../src/config/prisma.js';
import { openTableSession, ServiceError } from '../src/services/sessionService.js';

// Setup basic assertion helper
function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

async function runTests() {
  console.log('🧪 Starting Session Service Unit Tests...');

  // Save original methods
  const originalFindUnique = prisma.table.findUnique;
  const originalTransaction = prisma.$transaction;

  try {
    /* ------------------------------------------------------------- */
    /* Test Case 1: Successfully open table session                  */
    /* ------------------------------------------------------------- */
    console.log('\nTest Case 1: Open table successfully');
    
    // Mock prisma.table.findUnique
    prisma.table.findUnique = async ({ where }) => {
      assert(where.id === 'table-1', 'Should query correct table ID');
      return { id: 'table-1', number: 1, seats: 4, status: 'AVAILABLE' };
    };

    // Mock prisma.$transaction
    prisma.$transaction = async (callback) => {
      // Create mock transaction object tx
      const tx = {
        table: {
          findUnique: async ({ where }) => {
            assert(where.id === 'table-1', 'Transaction findUnique query ID');
            return { id: 'table-1', number: 1, seats: 4, status: 'AVAILABLE' };
          },
          update: async ({ where, data }) => {
            assert(where.id === 'table-1', 'Transaction update table ID');
            assert(data.status === 'OCCUPIED', 'Table status should be updated to OCCUPIED');
            return { id: 'table-1', number: 1, status: 'OCCUPIED' };
          }
        },
        orderSession: {
          create: async ({ data }) => {
            assert(data.tableId === 'table-1', 'Session table ID matches');
            assert(data.status === 'ACTIVE', 'Session should be created as ACTIVE');
            assert(typeof data.token === 'string' && data.token.length === 64, 'Token should be 64 char hex string');
            return {
              id: 'session-uuid',
              tableId: data.tableId,
              token: data.token,
              status: data.status,
              openedAt: new Date()
            };
          }
        }
      };
      return await callback(tx);
    };

    const result = await openTableSession('table-1');
    
    assert(result.session.id === 'session-uuid', 'Session ID should match');
    assert(result.session.tableNumber === 1, 'Table number should be 1');
    assert(result.session.status === 'ACTIVE', 'Session status should be ACTIVE');
    assert(result.session.token.length === 64, 'Token length should be 64 characters');
    assert(result.qrCode.startsWith('data:image/png;base64,'), 'QR Code should be Base64 PNG image');
    assert(result.dynamicUrl.includes(`/menu?session=${result.session.token}`), 'Dynamic URL contains token');
    console.log('✅ Test Case 1 Passed!');

    /* ------------------------------------------------------------- */
    /* Test Case 2: Table is already occupied (Conflict)             */
    /* ------------------------------------------------------------- */
    console.log('\nTest Case 2: Attempt to open occupied table');

    prisma.table.findUnique = async ({ where }) => {
      return { id: 'table-1', number: 1, seats: 4, status: 'OCCUPIED' };
    };

    try {
      await openTableSession('table-1');
      assert(false, 'Should have thrown a conflict error');
    } catch (error) {
      assert(error instanceof ServiceError, 'Should throw ServiceError');
      assert(error.statusCode === 409, 'Status code should be 409');
      assert(error.message.includes('already occupied'), 'Error message should complain about occupied status');
      console.log('✅ Test Case 2 Passed!');
    }

    /* ------------------------------------------------------------- */
    /* Test Case 3: Table not found (404)                            */
    /* ------------------------------------------------------------- */
    console.log('\nTest Case 3: Table not found');

    prisma.table.findUnique = async () => {
      return null;
    };

    try {
      await openTableSession('non-existent-table-id');
      assert(false, 'Should have thrown a 404 error');
    } catch (error) {
      assert(error instanceof ServiceError, 'Should throw ServiceError');
      assert(error.statusCode === 404, 'Status code should be 404');
      assert(error.message.includes('not found'), 'Error message should be Table not found');
      console.log('✅ Test Case 3 Passed!');
    }

    console.log('\n🎉 All unit tests completed successfully!');

  } finally {
    // Restore original methods
    prisma.table.findUnique = originalFindUnique;
    prisma.$transaction = originalTransaction;
  }
}

runTests().catch(err => {
  console.error('❌ Tests failed with error:', err);
  process.exit(1);
});
