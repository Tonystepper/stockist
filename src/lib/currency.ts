/**
 * Currency utility functions for Kenya Shillings (KES)
 */

export const CURRENCY_SYMBOL = 'KES'
export const CURRENCY_CODE = 'KES'

/**
 * Format a number as Kenya Shillings currency
 * @param amount - The amount to format
 * @param showDecimals - Whether to show decimal places (default: true)
 * @returns Formatted currency string
 */
export function formatCurrency(amount: number | undefined | null, showDecimals: boolean = true): string {
  // Handle undefined, null, or invalid amounts
  const safeAmount = amount ?? 0;
  
  if (showDecimals) {
    return `KES ${safeAmount.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  } else {
    return `KES ${safeAmount.toLocaleString('en-KE', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
  }
}

/**
 * Format currency with custom formatting options
 * @param amount - The amount to format
 * @param options - Formatting options
 * @returns Formatted currency string
 */
export function formatCurrencyCustom(
  amount: number, 
  options: {
    showSymbol?: boolean
    showDecimals?: boolean
    compact?: boolean
  } = {}
): string {
  const { showSymbol = true, showDecimals = true, compact = false } = options
  
  let formatted: string
  
  if (compact && amount >= 1000000) {
    // Format millions
    formatted = (amount / 1000000).toFixed(1) + 'M'
  } else if (compact && amount >= 1000) {
    // Format thousands
    formatted = (amount / 1000).toFixed(1) + 'K'
  } else {
    // Regular formatting
    if (showDecimals) {
      formatted = amount.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    } else {
      formatted = amount.toLocaleString('en-KE', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
    }
  }
  
  return showSymbol ? `KES ${formatted}` : formatted
}

/**
 * Parse a currency string back to a number
 * @param currencyString - String like "KES 1,234.56"
 * @returns Parsed number or NaN if invalid
 */
export function parseCurrency(currencyString: string): number {
  const cleaned = currencyString.replace(/KES\s?|,/g, '')
  return parseFloat(cleaned)
}

/**
 * Convert USD to KES (mock conversion for demo purposes)
 * In a real app, this would use live exchange rates
 * @param usdAmount - Amount in USD
 * @returns Amount in KES
 */
export function convertUsdToKes(usdAmount: number): number {
  // Using approximate exchange rate: 1 USD = 130 KES
  return usdAmount * 130
}