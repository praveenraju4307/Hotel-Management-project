import QRCode from 'qrcode';

/**
 * Construct URL that phone cameras will open when scanning the table QR
 */
export function getTableQRUrl(tableNumber, token) {
  const origin = typeof window !== 'undefined' && window.location.origin 
    ? window.location.origin 
    : 'http://localhost:5173';
  const cleanTable = String(tableNumber || 'Table 01').trim();
  const tokenParam = token ? `&token=${encodeURIComponent(token)}` : '';
  return `${origin}/?table=${encodeURIComponent(cleanTable)}${tokenParam}`;
}

/**
 * Generate QR code as Base64 Data URL (PNG)
 */
export async function generateQRCodeDataUrl(text, options = {}) {
  try {
    const dataUrl = await QRCode.toDataURL(text, {
      width: options.width || 320,
      margin: options.margin || 2,
      color: {
        dark: options.darkColor || '#1c1917', // stone-900 dark
        light: options.lightColor || '#ffffff',
      },
      errorCorrectionLevel: options.errorCorrectionLevel || 'M',
    });
    return dataUrl;
  } catch (err) {
    console.error('Failed to generate QR Code:', err);
    return null;
  }
}

/**
 * Generate a specific Table's QR Code Data URL
 */
export async function generateTableQRDataUrl(tableNumber, token, options = {}) {
  const url = getTableQRUrl(tableNumber, token);
  const dataUrl = await generateQRCodeDataUrl(url, options);
  return { dataUrl, url };
}

/**
 * Generate a UPI Payment QR code
 */
export async function generateUPIQRCodeDataUrl(amount, upiId = 'swagatamheritage@upi', businessName = 'The Grand Maharaja Heritage') {
  const upiUrl = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(businessName)}&am=${encodeURIComponent(amount)}&cu=INR&tn=${encodeURIComponent('Restaurant Bill Payment')}`;
  return generateQRCodeDataUrl(upiUrl, {
    width: 280,
    margin: 2,
    darkColor: '#1c1917',
    lightColor: '#ffffff'
  });
}

/**
 * Download a data URL image to local computer
 */
export function downloadImage(dataUrl, filename = 'table-qr.png') {
  if (!dataUrl) return;
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
