import { formatCurrency } from '../utils/currency'

/**
 * Renders a primary package/departure price in its native currency.
 */
export default function InlineCurrencyPrice({
  amount,
  currency = 'INR',
  isBespoke = false,
  fallbackText = 'On Request',
  compact = false,
}) {
  const num = Number(amount)
  const hasPrice = !isBespoke && Number.isFinite(num) && num > 0
  if (!isBespoke && !hasPrice) {
    return <div className="min-h-[1.75rem]" aria-hidden="true" />
  }
  const primaryText = isBespoke
    ? fallbackText
    : formatCurrency(num, currency)

  return (
    <div className="flex flex-row items-baseline whitespace-nowrap tabular-nums">
      <span className={`${compact ? 'text-xl xl:text-[22px]' : 'text-2xl'} font-bold tracking-tight text-stone-900 leading-tight whitespace-nowrap shrink-0`}>
        {primaryText}
      </span>
    </div>
  )
}
