import QRCode from 'qrcode';

/**
 * Generates a Base64-encoded PNG data URL from a given URL string.
 * @param {string} url - The URL to encode inside the QR Code.
 * @returns {Promise<string>} The Base64 data URL (e.g. "data:image/png;base64,...").
 */
export async function generateQRCodeBase64(url) {
  try {
    // Generate QR code as Data URL (Base64 PNG image)
    const base64Image = await QRCode.toDataURL(url, {
      errorCorrectionLevel: 'H', // High error correction level for reliable scanning in restaurant environments
      margin: 2,
      width: 300,
      color: {
        dark: '#000000',  // Black dots
        light: '#FFFFFF'  // White background
      }
    });
    return base64Image;
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw new Error('Failed to generate QR code image');
  }
}
