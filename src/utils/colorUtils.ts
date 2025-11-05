// Convert hex color string to numeric color value for PixiJS
export function hexToNumber(hex: string): number {
  // Remove # if present
  const cleanHex = hex.replace('#', '');
  // Parse as integer with base 16
  return parseInt(cleanHex, 16);
}

