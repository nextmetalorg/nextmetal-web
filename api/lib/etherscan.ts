const DATA_SOURCE = (process.env.VITE_DATA_SOURCE || 'SEPOLIA').toUpperCase();
const CHAIN_ID = DATA_SOURCE === 'MAINNET' ? 1 : 11155111;
const BASE_URL =
  CHAIN_ID === 1
    ? 'https://api.etherscan.io/api'
    : 'https://api-sepolia.etherscan.io/api';
const API_KEY = process.env.ETHERSCAN_API_KEY || '';

export async function etherscanGet<T>(params: Record<string, string | number | undefined>): Promise<T> {
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined) search.set(k, String(v));
  }
  if (API_KEY) search.set('apikey', API_KEY);
  const url = `${BASE_URL}?${search.toString()}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`etherscan error ${res.status}`);
  }
  return res.json() as Promise<T>;
}
