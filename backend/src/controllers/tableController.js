import { openTableSession, ServiceError } from '../services/sessionService.js';

/**
 * Controller to handle opening a table session.
 * POST /api/tables/:tableId/open
 */
export async function openTable(req, res, next) {
  const { tableId } = req.params;

  // Basic validation of parameter
  if (!tableId) {
    return res.status(400).json({
      success: false,
      error: 'tableId parameter is required'
    });
  }

  try {
    const result = await openTableSession(tableId);

    return res.status(201).json({
      success: true,
      message: 'Table opened successfully',
      data: result
    });
  } catch (error) {
    // If it's a known service error, pass it to next middleware or handle directly
    if (error instanceof ServiceError) {
      return res.status(error.statusCode).json({
        success: false,
        error: error.message
      });
    }

    // Pass unexpected errors to express error handling middleware
    next(error);
  }
}
