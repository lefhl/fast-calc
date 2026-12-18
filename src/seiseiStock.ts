export type StockLimit = { remaining: number; limit: number }
export type SeiseiStock = {
  total: StockLimit
  classic: StockLimit
  asparagus: StockLimit
}

export type StockGroup = 'classic' | 'classicDouble' | 'smoked' | 'smokedDouble' | 'asparagus'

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
  // The deployed Apps Script uses the original JSON key for the classic limit.
  const classic = data?.singles
  if (!isStockLimit(data?.total) || !isStockLimit(classic) || !isStockLimit(data.asparagus)) {
    throw new Error('Stock data is invalid')
  }
  return { total: data.total, classic, asparagus: data.asparagus }
}

export function usesClassicLimit(group: StockGroup | undefined) {
  return group === 'classic' || group === 'classicDouble'
}

export function unitsPerPack(group: StockGroup) {
  return group === 'classicDouble' || group === 'smokedDouble' ? 2 : 1
}

export function stockForGroup(stock: SeiseiStock, group: StockGroup): StockLimit {
  if (group === 'asparagus') return stock.asparagus

  const { total, classic } = stock
  const units = unitsPerPack(group)
  const remaining = usesClassicLimit(group) ? Math.min(total.remaining, classic.remaining) : total.remaining
  const limit = usesClassicLimit(group) ? Math.min(total.limit, classic.limit) : total.limit
  return { remaining: Math.floor(remaining / units), limit: Math.floor(limit / units) }
}
