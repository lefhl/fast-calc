export type StockLimit = { remaining: number; limit: number }
export type SeiseiStock = {
  total: StockLimit
  singles: StockLimit
  asparagus: StockLimit
}

export type StockGroup = 'singles' | 'doubles' | 'asparagus'

export const stockEndpoint = import.meta.env.VITE_SEISEI_STOCK_URL?.trim()
export const stockEnabled = Boolean(stockEndpoint)

function isStockLimit(value: unknown): value is StockLimit {
  if (!value || typeof value !== 'object') return false
  const { remaining, limit } = value as StockLimit
  return Number.isSafeInteger(limit) && limit > 0
    && Number.isSafeInteger(remaining) && remaining >= 0 && remaining <= limit
}

export async function fetchSeiseiStock(url: string): Promise<SeiseiStock> {
  const response = await fetch(url, {
    cache: 'no-store',
    credentials: 'omit',
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) throw new Error('Stock request failed')
  const data = await response.json()
  if (!isStockLimit(data?.total) || !isStockLimit(data.singles) || !isStockLimit(data.asparagus)) {
    throw new Error('Stock data is invalid')
  }
  return data
}

export function stockForGroup(stock: SeiseiStock, group: StockGroup): StockLimit {
  if (group === 'asparagus') return stock.asparagus
  if (group === 'doubles') {
    return {
      remaining: Math.floor(stock.total.remaining / 2),
      limit: Math.floor(stock.total.limit / 2),
    }
  }
  return {
    remaining: Math.min(stock.singles.remaining, stock.total.remaining),
    limit: Math.min(stock.singles.limit, stock.total.limit),
  }
}
