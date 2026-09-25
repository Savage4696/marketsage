'use server';

export type AnkrTokenPrice = {
  symbol: string;
  usdPrice: number;
  blockchain: string;
};

export type AnkrAccountBalance = {
  totalBalanceUsd: string;
  assets: Array<{
    blockchain: string;
    tokenName: string;
    tokenSymbol: string;
    tokenDecimals: number;
    balance: string;
    balanceUsd: string;
    tokenPrice: string;
    thumbnail?: string;
  }>;
};

const ANKR_API_URL = 'https://rpc.ankr.com/multichain';

export async function fetchAnkrMultichain(method: string, params: Record<string, unknown>) {
  const apiKey = process.env.ANKR_API_KEY;
  const endpoint = apiKey ? `${ANKR_API_URL}/${apiKey}` : ANKR_API_URL;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id: 1,
        jsonrpc: '2.0',
        method,
        params,
      }),
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      throw new Error(`Ankr RPC request failed with status ${response.status}`);
    }

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error.message || 'Ankr RPC returned an error');
    }
    return data.result;
  } catch (err) {
    console.error(`[Ankr Service] Error calling ${method}:`, err);
    return null;
  }
}

const symbolChainMap: Record<string, string> = {
  ETH: 'eth',
  WETH: 'eth',
  BNB: 'bsc',
  MATIC: 'polygon',
  POL: 'polygon',
  AVAX: 'avalanche',
  FTM: 'fantom',
  BTC: 'eth',
};


export async function getAnkrTokenPrice(symbol: string, blockchain?: string): Promise<number | null> {
  const chain = blockchain || symbolChainMap[symbol.toUpperCase()] || 'eth';
  const result = await fetchAnkrMultichain('ankr_getTokenPrice', {
    blockchain: chain,
    symbol: symbol.toUpperCase(),
  });

  if (result && result.usdPrice) {
    return parseFloat(result.usdPrice);
  }
  return null;
}


export async function getAnkrAccountBalance(walletAddress: string): Promise<AnkrAccountBalance | null> {
  if (!walletAddress || !walletAddress.startsWith('0x')) {
    return null;
  }

  const result = await fetchAnkrMultichain('ankr_getAccountBalance', {
    walletAddress,
    blockchain: ['eth', 'bsc', 'polygon', 'arbitrum', 'avalanche'],
  });

  if (!result) return null;

  return {
    totalBalanceUsd: result.totalBalanceUsd || '0',
    assets: (result.assets || []).map((asset: any) => ({
      blockchain: asset.blockchain,
      tokenName: asset.tokenName || asset.tokenSymbol,
      tokenSymbol: asset.tokenSymbol,
      tokenDecimals: asset.tokenDecimals,
      balance: asset.balance,
      balanceUsd: asset.balanceUsd,
      tokenPrice: asset.tokenPrice,
      thumbnail: asset.thumbnail,
    })),
  };
}
