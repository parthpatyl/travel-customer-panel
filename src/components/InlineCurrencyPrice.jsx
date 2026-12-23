import { formatCurrency, getEquivalentPrices } from '../utils/currency'

/**
 * Renders a primary package/departure price alongside inline converted
 * currency equivalents on a shared horizontal baseline.
 */
export default function InlineCurrencyPrice({
  amount,
  currency = 'INR',
  settings = {},
  isBespoke = false,
  fallbackText = 'On Request',
}) {
  const num = Number(amount)
  const hasPrice = !isBespoke && Number.isFinite(num) && num > 0
  const primaryText = isBespoke
    ? fallbackText
    : hasPrice
      ? formatCurrency(num, currency)
      : fallbackText
  const eqItems = hasPrice ? getEquivalentPrices(num, currency, settings) : []

  return (
    <div className="flex flex-row items-baseline gap-2 whitespace-nowrap tabular-nums overflow-x-auto no-scrollbar">
      <span className="text-2xl font-bold tracking-tight text-stone-900 leading-none whitespace-nowrap shrink-0">
        {primaryText}
      </span>
      {eqItems.length > 0 && (
        <span className="inline-flex flex-row items-baseline gap-1.5 text-xs font-medium text-neutral-500 leading-none whitespace-nowrap shrink-0">
          {eqItems.map((item, idx) => (
            <span key={item.currency} className="inline-flex items-baseline gap-1.5 whitespace-nowrap">
              {idx > 0 && <span aria-hidden="true">·</span>}
              <span className="whitespace-nowrap">
                {idx === 0 ? `≈ ${item.formatted}` : item.formatted}
              </span>
            </span>
          ))}
        </span>
      )}
    </div>
  )
}
