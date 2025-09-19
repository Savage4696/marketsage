
'use server';

import { format, subDays, subWeeks, subMonths, subYears } from 'date-fns';
import type { Candle } from './finnhub-service';

// Define the structure of a single bar from the Polygon API response
type PolygonBar = {
    o: number; // Open price
    h: number; // High price
    l: number; // Low price
    c: number; // Close price
    v: number; // Volume
    t: number; // Timestamp (milliseconds)
};

// Define the structure of the Polygon API response for aggregates
type PolygonAggsResponse = {
    ticker?: string;
    queryCount?: number;
    resultsCount?: number;
    adjusted?: boolean;
    results?: PolygonBar[];
    status?: string;
    request_id?: string;
    count?: number;
    message?: string; // For errors
};

const POLYGON_BASE_URL = 'https://api.polygon.io/v2';

async function fetchFromPolygon(endpoint: string, params: Record<string, string>): Promise<any> {
    const apiKey = process.env.POLYGON_API_KEY;
    if (!apiKey) {
        throw new Error('Polygon.io API key is not configured.');
    }

    const url = new URL(`${POLYGON_BASE_URL}/${endpoint}`);
    // Polygon expects the API key as a query parameter
    params['apiKey'] = apiKey;
    url.search = new URLSearchParams(params).toString();
    
    // Dynamically import node-fetch
    const fetch = (await import('node-fetch')).default;

    try {
        const response = await fetch(url.toString(), {
             next: { revalidate: 60 } // Cache for 60 seconds
        });
        const data: PolygonAggsResponse = await response.json();

        if (!response.ok || data.status === 'ERROR') {
            const errorMsg = data.message || `API request failed with status ${response.status}`;
            console.error(`Polygon.io API request failed:`, errorMsg);
            throw new Error(`Polygon.io request failed: ${errorMsg}`);
        }
        
        return data;
    } catch (error) {
        console.error('Error fetching from Polygon.io API:', error);
        if (error instanceof Error) {
            throw error;
        }
        throw new Error('An unexpected error occurred while fetching from Polygon.io.');
    }
}

function getPolygonTimeframe(resolution: string): { timespan: string, multiplier: number } {
    const numericValue = parseInt(resolution.replace(/\D/g, '')) || 1;
    const unit = resolution.replace(/[0-9]/g, '');

    switch (unit) {
        case 'D': return { timespan: 'day', multiplier: numericValue };
        case 'W': return { timespan: 'week', multiplier: numericValue };
        case 'M': return { timespan: 'month', multiplier: numericValue };
        default: return { timespan: 'minute', multiplier: numericValue };
    }
}

export async function getHistoricalData(symbol: string, resolution: string, count: number): Promise<Candle> {
    const to = new Date();
    const { timespan, multiplier } = getPolygonTimeframe(resolution);
    
    // Estimate the 'from' date based on resolution and count
    let from: Date;
    switch(timespan) {
        case 'day': from = subDays(to, count * multiplier * 1.5); break; // Add buffer for non-trading days
        case 'week': from = subWeeks(to, count * multiplier * 1.5); break;
        case 'month': from = subMonths(to, count * multiplier * 1.5); break;
        case 'year': from = subYears(to, count * multiplier); break;
        default: // minute, hour
            from = subDays(to, Math.ceil((count * multiplier) / (24 * 60 / 1.5) )); // Rough estimation
            break;
    }

    const fromFormatted = format(from, 'yyyy-MM-dd');
    const toFormatted = format(to, 'yyyy-MM-dd');
    
    const endpoint = `/aggs/ticker/${symbol}/range/${multiplier}/${timespan}/${fromFormatted}/${toFormatted}`;
    
    const response: PolygonAggsResponse = await fetchFromPolygon(endpoint, {
        adjusted: 'true',
        sort: 'desc', // Get the most recent data first
        limit: count.toString(),
    });

    if (response.status !== 'OK' || !response.results || response.results.length === 0) {
        throw new Error(`Failed to retrieve historical data for ${symbol} from Polygon.io. The symbol may be invalid or no data exists for the given range.`);
    }
    
    // Polygon returns data sorted descending, so we reverse it to get chronological order
    const chronologicalResults = response.results.reverse();

    // Transform the data into the Candle format
    const candle: Candle = {
        o: chronologicalResults.map(bar => bar.o),
        h: chronologicalResults.map(bar => bar.h),
        l: chronologicalResults.map(bar => bar.l),
        c: chronologicalResults.map(bar => bar.c),
        v: chronologicalResults.map(bar => bar.v),
        t: chronologicalResults.map(bar => Math.floor(bar.t / 1000)), // Convert ms to seconds
        s: 'ok',
    };

    return candle;
}
