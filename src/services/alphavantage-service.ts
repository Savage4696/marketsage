
'use server';

import type { CompanyOverview, Earnings, IncomeStatement, EconomicData } from '@/lib/types';

const ALPHA_VANTAGE_BASE_URL = 'https://www.alphavantage.co/query';

async function fetchFromAlphaVantage(params: Record<string, string>): Promise<any> {
    const apiKey = process.env.ALPHA_VANTAGE_API_KEY;

    if (!apiKey || apiKey === '') {
        console.warn('Alpha Vantage API key is not configured. Please add ALPHA_VANTAGE_API_KEY to your .env file.');
        throw new Error('Alpha Vantage API key not configured.');
    }
    
    // The free tier has a limit of 25 requests per day. Return mock data if key is 'demo'.
    if (apiKey === 'demo') {
        return getMockData(params.function || '');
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
            console.warn('Alpha Vantage API rate limit likely reached:', message);
            throw new Error('Could not fetch data from Alpha Vantage. API usage limit may have been reached.');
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

// Provides mock data for development when the API key is set to 'demo'
function getMockData(functionName: string) {
    if (functionName === 'OVERVIEW') return mockOverview;
    if (functionName === 'EARNINGS') return mockEarnings;
    if (functionName === 'INCOME_STATEMENT') return mockIncomeStatement;
    if (functionName === 'REAL_GDP') return mockGdp;
    if (functionName === 'CPI') return mockCpi;
    return {};
}

const mockOverview = {
    "Symbol": "IBM",
    "AssetType": "Common Stock",
    "Name": "International Business Machines Corporation",
    "Description": "International Business Machines Corporation (IBM) is an American multinational technology company headquartered in Armonk, New York, with operations in over 170 countries.",
    "MarketCapitalization": "170B",
    "PERatio": "20.5",
    "EPS": "8.50",
    "ProfitMargin": "0.10",
    "QuarterlyRevenueGrowthYOY": "0.03",
};

const mockEarnings = {
    "symbol": "IBM",
    "annualEarnings": [{ "fiscalDateEnding": "2023-12-31", "reportedEPS": "8.15" }],
    "quarterlyEarnings": [{ "fiscalDateEnding": "2024-03-31", "reportedEPS": "1.68", "surprisePercentage": "5" }],
};

const mockIncomeStatement = {
    "symbol": "IBM",
    "annualReports": [{}],
    "quarterlyReports": [{}],
};

const mockGdp = {
    "name": "Real Gross Domestic Product",
    "interval": "annual",
    "unit": "billions of dollars",
    "data": [{ "date": "2023-01-01", "value": "21060.47" }]
};

const mockCpi = {
    "name": "Consumer Price Index",
    "interval": "semiannual",
    "unit": "index 1982-1984=100",
    "data": [{ "date": "2024-01-01", "value": "311.12" }]
};
