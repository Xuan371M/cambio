export type Currency = {
  code: string
  name: string
  symbol: string
  decimals: number
}

export const CURRENCIES: Currency[] = [
  { code: 'USD', name: 'US Dollar', symbol: '$', decimals: 2 },
  { code: 'EUR', name: 'Euro', symbol: 'EUR', decimals: 2 },
  { code: 'GBP', name: 'British Pound', symbol: 'GBP', decimals: 2 },
  { code: 'JPY', name: 'Japanese Yen', symbol: 'JPY', decimals: 0 },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', decimals: 2 },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'CA$', decimals: 2 },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', decimals: 2 },
  { code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$', decimals: 2 },
  { code: 'CNY', name: 'Chinese Yuan', symbol: 'CNY', decimals: 2 },
  { code: 'HKD', name: 'Hong Kong Dollar', symbol: 'HK$', decimals: 2 },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', decimals: 2 },
  { code: 'INR', name: 'Indian Rupee', symbol: 'INR', decimals: 2 },
  { code: 'KRW', name: 'South Korean Won', symbol: 'KRW', decimals: 0 },
  { code: 'THB', name: 'Thai Baht', symbol: 'THB', decimals: 2 },
  { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp', decimals: 0 },
  { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM', decimals: 2 },
  { code: 'PHP', name: 'Philippine Peso', symbol: 'PHP', decimals: 2 },
  { code: 'VND', name: 'Vietnamese Dong', symbol: 'VND', decimals: 0 },
  { code: 'TWD', name: 'Taiwan Dollar', symbol: 'NT$', decimals: 2 },
  { code: 'AED', name: 'UAE Dirham', symbol: 'AED', decimals: 2 },
  { code: 'SAR', name: 'Saudi Riyal', symbol: 'SAR', decimals: 2 },
  { code: 'QAR', name: 'Qatari Riyal', symbol: 'QAR', decimals: 2 },
  { code: 'KWD', name: 'Kuwaiti Dinar', symbol: 'KWD', decimals: 3 },
  { code: 'BHD', name: 'Bahraini Dinar', symbol: 'BHD', decimals: 3 },
  { code: 'OMR', name: 'Omani Rial', symbol: 'OMR', decimals: 3 },
  { code: 'JOD', name: 'Jordanian Dinar', symbol: 'JOD', decimals: 3 },
  { code: 'ILS', name: 'Israeli Shekel', symbol: 'ILS', decimals: 2 },
  { code: 'TRY', name: 'Turkish Lira', symbol: 'TRY', decimals: 2 },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R', decimals: 2 },
  { code: 'EGP', name: 'Egyptian Pound', symbol: 'EGP', decimals: 2 },
  { code: 'MAD', name: 'Moroccan Dirham', symbol: 'MAD', decimals: 2 },
  { code: 'NGN', name: 'Nigerian Naira', symbol: 'NGN', decimals: 2 },
  { code: 'KES', name: 'Kenyan Shilling', symbol: 'KES', decimals: 2 },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', decimals: 2 },
  { code: 'MXN', name: 'Mexican Peso', symbol: 'MX$', decimals: 2 },
  { code: 'ARS', name: 'Argentine Peso', symbol: 'ARS', decimals: 2 },
  { code: 'CLP', name: 'Chilean Peso', symbol: 'CLP', decimals: 0 },
  { code: 'COP', name: 'Colombian Peso', symbol: 'COP', decimals: 2 },
  { code: 'PEN', name: 'Peruvian Sol', symbol: 'PEN', decimals: 2 },
  { code: 'SEK', name: 'Swedish Krona', symbol: 'SEK', decimals: 2 },
  { code: 'NOK', name: 'Norwegian Krone', symbol: 'NOK', decimals: 2 },
  { code: 'DKK', name: 'Danish Krone', symbol: 'DKK', decimals: 2 },
  { code: 'PLN', name: 'Polish Zloty', symbol: 'PLN', decimals: 2 },
  { code: 'CZK', name: 'Czech Koruna', symbol: 'CZK', decimals: 2 },
  { code: 'HUF', name: 'Hungarian Forint', symbol: 'HUF', decimals: 2 },
  { code: 'RON', name: 'Romanian Leu', symbol: 'RON', decimals: 2 },
  { code: 'ISK', name: 'Icelandic Krona', symbol: 'ISK', decimals: 0 },
]

const CURRENCY_BY_CODE: Record<string, Currency> = CURRENCIES.reduce(
  (map, currency) => {
    map[currency.code] = currency
    return map
  },
  {} as Record<string, Currency>,
)

export function findCurrency(code: string): Currency | undefined {
  return CURRENCY_BY_CODE[code]
}

export function currencyDecimals(code: string): number {
  const currency = CURRENCY_BY_CODE[code]
  return currency === undefined ? 2 : currency.decimals
}

export function isKnownCurrency(code: string): boolean {
  return CURRENCY_BY_CODE[code] !== undefined
}
