import crypto from 'crypto';
import prisma from '../config/prisma.js';
import { generateQRCodeBase64 } from '../utils/qrcode.js';

/**
 * Custom error class for API client errors.
 */
export class ServiceError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'ServiceError';
  }
}

/**
 * Opens a new dining session for a table.
 * 
 * @param {string} tableId - The unique identifier of the table.
 * @returns {Promise<{session: object, qrCode: string}>} Details of the opened session and the Base64 QR Code image.
 */
export async function openTableSession(tableId) {
  // 1. Fetch table and verify existence
  const table = await prisma.table.findUnique({
    where: { id: tableId },
  });

  if (!table) {
    throw new ServiceError('Table not found', 404);
  }

  // 2. Check if table is occupied
  if (table.status === 'OCCUPIED') {
    throw new ServiceError(`Table ${table.number} is already occupied by an active session`, 409);
  }

  // 3. Generate a cryptographically secure session token
  // 32 bytes yields a 64-character hex string (high entropy, guess-resistant)
  const sessionToken = crypto.randomBytes(32).toString('hex');

  // 4. Perform transaction: Create session and update table status to OCCUPIED
  const session = await prisma.$transaction(async (tx) => {
    // Double check status inside transaction to prevent race conditions
    const currentTable = await tx.table.findUnique({
      where: { id: tableId },
    });

    if (currentTable.status === 'OCCUPIED') {
      throw new ServiceError(`Table ${currentTable.number} is already occupied`, 409);
    }

    // Create the session
    const newSession = await tx.orderSession.create({
      data: {
        tableId: tableId,
        token: sessionToken,
        status: 'ACTIVE',
      },
    });

    // Update the table status
    await tx.table.update({
      where: { id: tableId },
      data: { status: 'OCCUPIED' },
    });

    return newSession;
  });

  // 5. Generate dynamic ordering URL
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  const dynamicUrl = `${frontendUrl}/menu?session=${sessionToken}`;

  // 6. Generate QR code Base64 image
  const qrCodeImage = await generateQRCodeBase64(dynamicUrl);

  // 7. Return session info and the Base64 image
  return {
    session: {
      id: session.id,
      tableId: session.tableId,
      tableNumber: table.number,
      token: session.token,
      status: session.status,
      openedAt: session.openedAt,
    },
    qrCode: qrCodeImage,
    dynamicUrl: dynamicUrl,
  };
}
