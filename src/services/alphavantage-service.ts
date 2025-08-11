
'use server';

import type { CompanyOverview, Earnings, IncomeStatement, EconomicData } from '@/lib/types';

const ALPHA_VANTAGE_BASE_URL = 'https://www.alphavantage.co/query';

async function fetchFromAlphaVantage(params: Record<string, string>): Promise<any> {
    const apiKey = process.env.ALPHA_VANTAGE_API_KEY;

    if (!apiKey || apiKey === '') {
        console.warn('Alpha Vantage API key is not configured. Returning mock data. Please add ALPHA_VANTAGE_API_KEY to your .env file.');
        return getMockData(params.function || '');
    }
    
    if (apiKey === '0WLWJMW1YXYX6HQI' || apiKey === 'demo') {
        return getMockData(params.function || '', params);
    }

    const url = new URL(ALPHA_VANTAGE_BASE_URL);
    url.search = new URLSearchParams({ ...params, apikey: apiKey }).toString();

    try {
        const response = await fetch(url.toString(), {
            next: { revalidate: 3600 } // Cache for 1 hour
        });
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error(`Alpha Vantage API request failed with status: ${response.status}`, errorText);
            throw new Error(`Alpha Vantage API request failed. Check your API key and usage limits.`);
        }

        const data = await response.json();
        
        if (data.Information || data.Note) {
            const message = data.Information || data.Note;
            console.warn('Alpha Vantage API usage message:', message);
            throw new Error('Could not fetch data from Alpha Vantage. Your API usage limit may have been reached or the key is invalid.');
        }

        if (Object.keys(data).length === 0) {
            throw new Error('No data returned from Alpha Vantage. The symbol might be invalid or the API is unavailable.');
        }

        return data;

    } catch (error) {
        console.error('Error fetching from Alpha Vantage API:', error);
        if (error instanceof Error) {
            throw error;
        }
        throw new Error('An unexpected error occurred while fetching from Alpha Vantage.');
    }
}

export async function getCompanyOverview(symbol: string): Promise<CompanyOverview> {
    return fetchFromAlphaVantage({ function: 'OVERVIEW', symbol });
}

export async function getLatestEarnings(symbol: string): Promise<Earnings> {
    return fetchFromAlphaVantage({ function: 'EARNINGS', symbol });
}

export async function getIncomeStatement(symbol: string): Promise<IncomeStatement> {
    return fetchFromAlphaVantage({ function: 'INCOME_STATEMENT', symbol });
}

export async function getRealGDP(): Promise<EconomicData> {
    return fetchFromAlphaVantage({ function: 'REAL_GDP', interval: 'annual' });
}

export async function getRealCPI(): Promise<EconomicData> {
    return fetchFromAlphaVantage({ function: 'CPI', interval: 'semiannual' });
}

export async function getForexDaily(from_symbol: string, to_symbol: string) {
    const data = await fetchFromAlphaVantage({ function: 'CURRENCY_EXCHANGE_RATE', from_currency: from_symbol, to_currency: to_symbol });
    // The relevant data is in a specific key, extract it.
    return data['Realtime Currency Exchange Rate'];
}


// Provides mock data for development when the API key is set to 'demo' or not provided.
function getMockData(functionName: string, params: Record<string, string> = {}) {
    if (functionName === 'OVERVIEW') return mockOverview;
    if (functionName === 'EARNINGS') return mockEarnings;
    if (functionName === 'INCOME_STATEMENT') return mockIncomeStatement;
    if (functionName === 'REAL_GDP') return mockGdp;
    if (functionName === 'CPI') return mockCpi;
    if (functionName === 'CURRENCY_EXCHANGE_RATE') {
        return { 
            'Realtime Currency Exchange Rate': {
                '1. From_Currency Code': params.from_currency,
                '2. From_Currency Name': `Mock ${params.from_currency}`,
                '3. To_Currency Code': params.to_currency,
                '4. To_Currency Name': `Mock ${params.to_currency}`,
                '5. Exchange Rate': (1 + (Math.random() - 0.5) * 0.1).toFixed(4),
                '6. Last Refreshed': new Date().toISOString(),
                '7. Time Zone': 'UTC',
                '8. Bid Price': (1 + (Math.random() - 0.5) * 0.1).toFixed(4),
                '9. Ask Price': (1 + (Math.random() - 0.5) * 0.1).toFixed(4),
            }
        };
    }
    return {};
}

const mockOverview: CompanyOverview = {
    "Symbol": "IBM",
    "AssetType": "Common Stock",
    "Name": "International Business Machines Corp",
    "Description": "International Business Machines Corporation (IBM) is an American multinational technology company headquartered in Armonk, New York, with operations in over 170 countries.",
    "CIK": "51143",
    "Exchange": "NYSE",
    "Currency": "USD",
    "Country": "USA",
    "Sector": "TECHNOLOGY",
    "Industry": "COMPUTER & OFFICE EQUIPMENT",
    "Address": "1 NEW ORCHARD ROAD, ARMONK, NY, 10504",
    "FiscalYearEnd": "December",
    "LatestQuarter": "2024-03-31",
    "MarketCapitalization": "158650149000",
    "EBITDA": "14028000000",
    "PERatio": "19.54",
    "PEGRatio": "1.348",
    "BookValue": "24.24",
    "DividendPerShare": "6.61",
    "DividendYield": "0.0385",
    "EPS": "8.78",
    "RevenuePerShareTTM": "67.76",
    "ProfitMargin": "0.129",
    "OperatingMarginTTM": "0.14",
    "ReturnOnAssetsTTM": "0.0573",
    "ReturnOnEquityTTM": "0.38",
    "RevenueTTM": "62070000000",
    "GrossProfitTTM": "33486000000",
    "DilutedEPSTTM": "8.78",
    "QuarterlyEarningsGrowthYOY": "0.7",
    "QuarterlyRevenueGrowthYOY": "0.015",
    "AnalystTargetPrice": "184.25",
    "TrailingPE": "19.54",
    "ForwardPE": "16.75",
    "PriceToSalesRatioTTM": "2.58",
    "PriceToBookRatio": "6.86",
    "EVToRevenue": "3.12",
    "EVToEBITDA": "9.9",
    "Beta": "0.743",
    "52WeekHigh": "199.18",
    "52WeekLow": "130.6",
    "50DayMovingAverage": "168.12",
    "200DayMovingAverage": "173.81",
    "SharesOutstanding": "917056000",
    "DividendDate": "2024-06-10",
    "ExDividendDate": "2024-05-09"
};

const mockEarnings: Earnings = {
    "symbol": "IBM",
    "annualEarnings": [{ "fiscalDateEnding": "2023-12-31", "reportedEPS": "8.15" }],
    "quarterlyEarnings": [{ "fiscalDateEnding": "2024-03-31", "reportedDate": "2024-04-24", "reportedEPS": "1.68", "estimatedEPS": "1.59", "surprise": "0.09", "surprisePercentage": "5.6604" }],
};

const mockIncomeStatement: IncomeStatement = {
    "symbol": "IBM",
    "annualReports": [{}],
    "quarterlyReports": [{}],
};

const mockGdp: EconomicData = {
    "name": "Real Gross Domestic Product",
    "interval": "annual",
    "unit": "billions of dollars",
    "data": [{ "date": "2023-01-01", "value": "22560.47" }]
};

const mockCpi: EconomicData = {
    "name": "Consumer Price Index for all Urban Consumers",
    "interval": "semiannual",
    "unit": "index 1982-1984=100",
    "data": [{ "date": "2024-01-01", "value": "311.12" }]
};
