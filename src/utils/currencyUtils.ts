export interface CurrencyInfo {
  name: string;
  symbol: string;
}

export const CURRENCIES_DATA: Record<string, CurrencyInfo> = {
  "AED": { "name": "UAE Dirham", "symbol": "د.إ" },
  "AFN": { "name": "Afghan Afghani", "symbol": "؋" },
  "ALL": { "name": "Albanian Lek", "symbol": "L" },
  "AMD": { "name": "Armenian Dram", "symbol": "֏" },
  "ANG": { "name": "Netherlands Antillean Guilder", "symbol": "ƒ" },
  "AOA": { "name": "Angolan Kwanza", "symbol": "Kz" },
  "ARS": { "name": "Argentine Peso", "symbol": "$" },
  "AUD": { "name": "Australian Dollar", "symbol": "$" },
  "AWG": { "name": "Aruban Florin", "symbol": "ƒ" },
  "AZN": { "name": "Azerbaijani Manat", "symbol": "₼" },
  "BAM": { "name": "Convertible Mark", "symbol": "KM" },
  "BBD": { "name": "Barbadian Dollar", "symbol": "$" },
  "BDT": { "name": "Bangladeshi Taka", "symbol": "৳" },
  "BGN": { "name": "Bulgarian Lev", "symbol": "лв" },
  "BHD": { "name": "Bahraini Dinar", "symbol": ".د.ب" },
  "BIF": { "name": "Burundian Franc", "symbol": "FBu" },
  "BMD": { "name": "Bermudian Dollar", "symbol": "$" },
  "BND": { "name": "Brunei Dollar", "symbol": "$" },
  "BOB": { "name": "Bolivian Boliviano", "symbol": "Bs." },
  "BOV": { "name": "Bolivian Mvdol", "symbol": "BOV" },
  "BRL": { "name": "Brazilian Real", "symbol": "R$" },
  "BSD": { "name": "Bahamian Dollar", "symbol": "$" },
  "BTN": { "name": "Bhutanese Ngultrum", "symbol": "Nu." },
  "BWP": { "name": "Botswana Pula", "symbol": "P" },
  "BYN": { "name": "Belarusian Ruble", "symbol": "Br" },
  "BZD": { "name": "Belize Dollar", "symbol": "$" },
  "CAD": { "name": "Canadian Dollar", "symbol": "$" },
  "CDF": { "name": "Congolese Franc", "symbol": "FC" },
  "CHF": { "name": "Swiss Franc", "symbol": "CHF" },
  "CLP": { "name": "Chilean Peso", "symbol": "$" },
  "CNY": { "name": "Chinese Yuan", "symbol": "¥" },
  "COP": { "name": "Colombian Peso", "symbol": "$" },
  "CRC": { "name": "Costa Rican Colón", "symbol": "₡" },
  "CUC": { "name": "Cuban Convertible Peso", "symbol": "$" },
  "CUP": { "name": "Cuban Peso", "symbol": "$" },
  "CVE": { "name": "Cape Verde Escudo", "symbol": "$" },
  "CZK": { "name": "Czech Koruna", "symbol": "Kč" },
  "DJF": { "name": "Djiboutian Franc", "symbol": "Fdj" },
  "DKK": { "name": "Danish Krone", "symbol": "kr" },
  "DOP": { "name": "Dominican Peso", "symbol": "RD$" },
  "DZD": { "name": "Algerian Dinar", "symbol": "دج" },
  "EGP": { "name": "Egyptian Pound", "symbol": "£" },
  "ERN": { "name": "Eritrean Nakfa", "symbol": "Nfk" },
  "ETB": { "name": "Ethiopian Birr", "symbol": "Br" },
  "EUR": { "name": "Euro", "symbol": "€" },
  "FJD": { "name": "Fijian Dollar", "symbol": "$" },
  "FKP": { "name": "Falkland Islands Pound", "symbol": "£" },
  "GBP": { "name": "Pound Sterling", "symbol": "£" },
  "GEL": { "name": "Georgian Lari", "symbol": "₾" },
  "GHS": { "name": "Ghanaian Cedi", "symbol": "₵" },
  "GIP": { "name": "Gibraltar Pound", "symbol": "£" },
  "GMD": { "name": "Gambian Dalasi", "symbol": "D" },
  "GNF": { "name": "Guinean Franc", "symbol": "FG" },
  "GTQ": { "name": "Guatemalan Quetzal", "symbol": "Q" },
  "GYD": { "name": "Guyanese Dollar", "symbol": "$" },
  "HKD": { "name": "Hong Kong Dollar", "symbol": "$" },
  "HNL": { "name": "Honduran Lempira", "symbol": "L" },
  "HTG": { "name": "Haitian Gourde", "symbol": "G" },
  "HUF": { "name": "Hungarian Forint", "symbol": "Ft" },
  "IDR": { "name": "Indonesian Rupiah", "symbol": "Rp" },
  "ILS": { "name": "Israeli New Shekel", "symbol": "₪" },
  "INR": { "name": "Indian Rupee", "symbol": "₹" },
  "IQD": { "name": "Iraqi Dinar", "symbol": "ع.د" },
  "IRR": { "name": "Iranian Rial", "symbol": "﷼" },
  "ISK": { "name": "Icelandic Krona", "symbol": "kr" },
  "JMD": { "name": "Jamaican Dollar", "symbol": "$" },
  "JOD": { "name": "Jordanian Dinar", "symbol": "د.ا" },
  "JPY": { "name": "Japanese Yen", "symbol": "¥" },
  "KES": { "name": "Kenyan Shilling", "symbol": "KSh" },
  "KGS": { "name": "Kyrgyzstani Som", "symbol": "сом" },
  "KHR": { "name": "Cambodian Riel", "symbol": "៛" },
  "KMF": { "name": "Comorian Franc", "symbol": "CF" },
  "KPW": { "name": "North Korean Won", "symbol": "₩" },
  "KRW": { "name": "South Korean Won", "symbol": "₩" },
  "KWD": { "name": "Kuwaiti Dinar", "symbol": "د.ك" },
  "KYD": { "name": "Cayman Islands Dollar", "symbol": "$" },
  "KZT": { "name": "Kazakhstani Tenge", "symbol": "₸" },
  "LAK": { "name": "Lao Kip", "symbol": "₭" },
  "LBP": { "name": "Lebanese Pound", "symbol": "£" },
  "LKR": { "name": "Sri Lankan Rupee", "symbol": "Rs" },
  "LRD": { "name": "Liberian Dollar", "symbol": "$" },
  "LSL": { "name": "Lesotho Loti", "symbol": "L" },
  "LYD": { "name": "Libyan Dinar", "symbol": "ل.د" },
  "MAD": { "name": "Moroccan Dirham", "symbol": "د.م." },
  "MDL": { "name": "Moldovan Leu", "symbol": "L" },
  "MGA": { "name": "Malagasy Ariary", "symbol": "Ar" },
  "MKD": { "name": "Macedonian Denar", "symbol": "ден" },
  "MMK": { "name": "Myanmar Kyat", "symbol": "Ks" },
  "MNT": { "name": "Mongolian Tögrög", "symbol": "₮" },
  "MOP": { "name": "Macanese Pataca", "symbol": "MOP$" },
  "MRU": { "name": "Mauritanian Ouguiya", "symbol": "UM" },
  "MUR": { "name": "Mauritian Rupee", "symbol": "₨" },
  "MVR": { "name": "Maldivian Rufiyaa", "symbol": "Rf" },
  "MWK": { "name": "Malawian Kwacha", "symbol": "MK" },
  "MXN": { "name": "Mexican Peso", "symbol": "$" },
  "MXV": { "name": "Mexican UDI", "symbol": "UDI" },
  "MYR": { "name": "Malaysian Ringgit", "symbol": "RM" },
  "MZN": { "name": "Mozambican Metical", "symbol": "MT" },
  "NAD": { "name": "Namibian Dollar", "symbol": "$" },
  "NGN": { "name": "Nigerian Naira", "symbol": "₦" },
  "NIO": { "name": "Nicaraguan Córdoba", "symbol": "C$" },
  "NOK": { "name": "Norwegian Krone", "symbol": "kr" },
  "NPR": { "name": "Nepalese Rupee", "symbol": "₨" },
  "NZD": { "name": "New Zealand Dollar", "symbol": "$" },
  "OMR": { "name": "Omani Rial", "symbol": "ر.ع." },
  "PAB": { "name": "Panamanian Balboa", "symbol": "B/." },
  "PEN": { "name": "Peruvian Sol", "symbol": "S/" },
  "PGK": { "name": "Papua New Guinean Kina", "symbol": "K" },
  "PHP": { "name": "Philippine Peso", "symbol": "₱" },
  "PKR": { "name": "Pakistani Rupee", "symbol": "₨" },
  "PLN": { "name": "Polish Zloty", "symbol": "zł" },
  "PYG": { "name": "Paraguayan Guarani", "symbol": "₲" },
  "QAR": { "name": "Qatari Riyal", "symbol": "ر.ق" },
  "RON": { "name": "Romanian Leu", "symbol": "lei" },
  "RSD": { "name": "Serbian Dinar", "symbol": "дин." },
  "RUB": { "name": "Russian Ruble", "symbol": "₽" },
  "RWF": { "name": "Rwandan Franc", "symbol": "FRw" },
  "SAR": { "name": "Saudi Riyal", "symbol": "﷼" },
  "SBD": { "name": "Solomon Islands Dollar", "symbol": "$" },
  "SCR": { "name": "Seychellois Rupee", "symbol": "₨" },
  "SDG": { "name": "Sudanese Pound", "symbol": "£" },
  "SEK": { "name": "Swedish Krona", "symbol": "kr" },
  "SGD": { "name": "Singapore Dollar", "symbol": "$" },
  "SHP": { "name": "Saint Helena Pound", "symbol": "£" },
  "SLE": { "name": "Sierra Leone Leone", "symbol": "Le" },
  "SOS": { "name": "Somali Shilling", "symbol": "Sh" },
  "SRD": { "name": "Surinamese Dollar", "symbol": "$" },
  "SSP": { "name": "South Sudanese Pound", "symbol": "£" },
  "STN": { "name": "São Tomé and Príncipe Dobra", "symbol": "Db" },
  "SYP": { "name": "Syrian Pound", "symbol": "£" },
  "SZL": { "name": "Eswatini Lilangeni", "symbol": "L" },
  "THB": { "name": "Thai Baht", "symbol": "฿" },
  "TJS": { "name": "Tajikistani Somoni", "symbol": "ЅМ" },
  "TMT": { "name": "Turkmenistani Manat", "symbol": "m" },
  "TND": { "name": "Tunisian Dinar", "symbol": "د.ت" },
  "TOP": { "name": "Tongan Paʻanga", "symbol": "T$" },
  "TRY": { "name": "Turkish Lira", "symbol": "₺" },
  "TTD": { "name": "Trinidad and Tobago Dollar", "symbol": "TT$" },
  "TWD": { "name": "New Taiwan Dollar", "symbol": "NT$" },
  "TZS": { "name": "Tanzanian Shilling", "symbol": "TSh" },
  "UAH": { "name": "Ukrainian Hryvnia", "symbol": "₴" },
  "UGX": { "name": "Ugandan Shilling", "symbol": "USh" },
  "USD": { "name": "United States Dollar", "symbol": "$" },
  "UYU": { "name": "Uruguayan Peso", "symbol": "$U" },
  "UZS": { "name": "Uzbekistani Som", "symbol": "so'm" },
  "VES": { "name": "Venezuelan Bolívar", "symbol": "Bs." },
  "VND": { "name": "Vietnamese Dong", "symbol": "₫" },
  "VUV": { "name": "Vanuatu Vatu", "symbol": "VT" },
  "WST": { "name": "Samoan Tala", "symbol": "T" },
  "XAF": { "name": "CFA Franc BEAC", "symbol": "FCFA" },
  "XAG": { "name": "Silver (troy ounce)", "symbol": "XAG" },
  "XAU": { "name": "Gold (troy ounce)", "symbol": "XAU" },
  "XCD": { "name": "East Caribbean Dollar", "symbol": "$" },
  "XDR": { "name": "Special Drawing Rights", "symbol": "SDR" },
  "XOF": { "name": "CFA Franc BCEAO", "symbol": "CFA" },
  "XPF": { "name": "CFP Franc", "symbol": "₣" },
  "YER": { "name": "Yemeni Rial", "symbol": "﷼" },
  "ZAR": { "name": "South African Rand", "symbol": "R" },
  "ZMW": { "name": "Zambian Kwacha", "symbol": "ZK" },
  "ZWL": { "name": "Zimbabwean Dollar", "symbol": "Z$" },
};

/**
 * Returns the currency symbol for a given currency code from CURRENCIES_DATA.
 * Falls back to Intl.NumberFormat, then the code itself.
 */
export const getCurrencySymbol = (currencyCode: string): string => {
  if (!currencyCode) return '$';
  const code = currencyCode.toUpperCase();
  if (CURRENCIES_DATA[code]) return CURRENCIES_DATA[code].symbol;
  try {
    const formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: code,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
    const symbolPart = formatter.formatToParts(0).find(p => p.type === 'currency');
    return symbolPart ? symbolPart.value : currencyCode;
  } catch {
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
        // Use our project's custom symbol mapping for consistency with currency_settings
        const symbol = getCurrencySymbol(currencyCode);
        const isFirst = index === 0;
        const isLast = index === arr.length - 1;
        if (isFirst) return symbol + ' ';
        if (isLast) return ' ' + symbol;
        return symbol;
      }
      return part.value;
    }).join('');
  } catch (error) {
    console.error(`Error formatting currency for ${currencyCode}:`, error);
    const symbol = getCurrencySymbol(currencyCode);
    return symbol + " " + (amount || 0).toLocaleString(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
};
