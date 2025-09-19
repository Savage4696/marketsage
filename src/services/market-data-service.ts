
'use server';

import { getHistoricalData as getFinnhubHistoricalData, getLatestPrice as getFinnhubLatestPrice } from './finnhub-service';
import { getCompanyOverview as getAlphaVantageCompanyOverview } from './alphavantage-service'; // Alpha Vantage doesn't have a simple price/historical API like finnhub
import { getHistoricalData as getPolygonHistoricalData } from './polygon-service';
import type { Candle } from './finnhub-service';

/**
 * This service acts as a smart aggregator for market data, providing a resilient and consistent interface for the AI flows.
 * It will try to fetch data from the primary provider (Finnhub) first, and if that fails, it will fall back to a secondary provider.
 */

/**
 * Gets the latest price for a symbol. It currently uses Finnhub as the primary source.
 * @param symbol The financial symbol (e.g., "NASDAQ:AAPL").
 * @returns The latest price as a number.
 */
export async function getLatestPrice(symbol: string): Promise<number> {
    // For now, we'll just use Finnhub. This could be expanded with fallbacks.
    try {
        return await getFinnhubLatestPrice(symbol);
    } catch (error) {
        console.error(`market-data-service: Failed to get latest price for ${symbol} from Finnhub.`, error);
        // We could add another provider here as a fallback in the future.
        throw new Error(`Failed to retrieve real-time price data for symbol: ${symbol}.`);
    }
}

/**
 * Gets historical candle data for a symbol.
 * It tries providers in a specific order: Polygon.io -> Finnhub -> Alpha Vantage.
 * @param symbol The financial symbol (e.g., "NASDAQ:AAPL").
 * @param resolution The chart resolution (e.g., "D", "60").
 * @param count The number of candles to fetch.
 * @returns Historical data in the Finnhub Candle format.
 */
export async function getHistoricalData(symbol: string, resolution: string, count: number): Promise<Candle> {
    // 1. Try Primary Provider: Polygon.io
    try {
        console.log(`Attempting to fetch historical data for ${symbol} from Polygon.io...`);
        const polygonData = await getPolygonHistoricalData(symbol, resolution, count);
        console.log(`Successfully fetched data from Polygon.io for ${symbol}.`);
        return polygonData;
    } catch (polygonError) {
        console.warn(`Polygon.io failed for ${symbol}:`, polygonError instanceof Error ? polygonError.message : polygonError);
        console.log(`Falling back to Finnhub for ${symbol}...`);

        // 2. Try Secondary Provider: Finnhub
        try {
            console.log(`Attempting to fetch historical data for ${symbol} from Finnhub...`);
            const finnhubData = await getFinnhubHistoricalData(symbol, resolution, count);
            console.log(`Successfully fetched data from Finnhub for ${symbol}.`);
            return finnhubData;
        } catch (finnhubError) {
            console.warn(`Finnhub also failed for ${symbol}:`, finnhubError instanceof Error ? finnhubError.message : finnhubError);
            console.log(`Falling back to Alpha Vantage for ${symbol}...`);

            // 3. Try Final Fallback: Alpha Vantage (Note: Less ideal for candle data)
            try {
                // Alpha Vantage's primary historical data function is based on daily series.
                // We'll throw an error for now, as AV is not a direct replacement for this specific function.
                // A more complex implementation could map AV's daily data to the Candle format if needed.
                throw new Error('Alpha Vantage fallback for granular historical data is not yet implemented.');

            } catch (alphaVantageError) {
                console.error(`Alpha Vantage also failed for ${symbol}:`, alphaVantageError instanceof Error ? alphaVantageError.message : alphaVantageError);
                throw new Error(`Failed to fetch historical data from all providers for symbol: ${symbol}.`);
            }
        }
    }
}
