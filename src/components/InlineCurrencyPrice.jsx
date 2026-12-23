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
  compact = false,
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
    <div className={`flex flex-row items-baseline whitespace-nowrap tabular-nums ${compact ? 'gap-1.5' : 'gap-2'}`}>
      <span className={`${compact ? 'text-xl xl:text-[22px]' : 'text-2xl'} font-bold tracking-tight text-stone-900 leading-tight whitespace-nowrap shrink-0`}>
        {primaryText}
      </span>
      {eqItems.length > 0 && (
        <span className={`inline-flex flex-row items-baseline ${compact ? 'gap-1 text-[11px]' : 'gap-1.5 text-xs'} font-medium text-neutral-500 leading-normal whitespace-nowrap shrink-0`}>
          {eqItems.map((item) => (
            <span key={item.currency} className={`inline-flex items-baseline ${compact ? 'gap-1' : 'gap-1.5'} whitespace-nowrap`}>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap">{item.formatted}</span>
            </span>
          ))}
        </span>
      )}
    </div>
  )
}
