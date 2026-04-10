/**
 * Returns the currency symbol for a given currency code.
 * Uses Intl.NumberFormat to avoid hardcoded mappings.
 */
export const getCurrencySymbol = (currencyCode: string): string => {
  if (!currencyCode) return '$';
  try {
    const formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });

    const parts = formatter.formatToParts(0);
    const symbolPart = parts.find(p => p.type === 'currency');
    return symbolPart ? symbolPart.value : currencyCode;
  } catch (error) {
    console.error(`Error getting currency symbol for ${currencyCode}:`, error);
    return currencyCode;
  }
};

/**
 * Formats a number as currency with a given code.
 */
export const formatCurrency = (amount: number, currencyCode: string = 'USD', locale: string = 'en-US'): string => {
  if (isNaN(amount)) return '0.00';
  
  try {
    const formatter = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    return formatter.formatToParts(amount || 0).map((part, index, arr) => {
      if (part.type === 'currency') {
        const isFirst = index === 0;
        const isLast = index === arr.length - 1;
        if (isFirst) return part.value + ' ';
        if (isLast) return ' ' + part.value;
        return part.value;
      }
      return part.value;
    }).join('');
  } catch (error) {
    console.error(`Error formatting currency for ${currencyCode}:`, error);
    return currencyCode + " " + (amount || 0).toLocaleString(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
};
