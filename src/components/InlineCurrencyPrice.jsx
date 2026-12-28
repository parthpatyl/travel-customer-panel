import { formatCurrency, getDiscountInfo } from '../utils/currency'

/**
 * Renders a primary package/departure price in its native currency,
 * with optional strikethrough compare-at price and discount % badge.
 */
export default function InlineCurrencyPrice({
  amount,
  compareAtPrice,
  currency = 'INR',
  isBespoke = false,
  fallbackText = 'Price on Request',
  compact = false,
}) {
  const num = Number(amount)
  const hasPrice = !isBespoke && Number.isFinite(num) && num > 0
  if (!isBespoke && !hasPrice) {
    return (
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 tabular-nums">
        <span className="text-base font-semibold tracking-tight text-stone-700 leading-tight">
          {fallbackText}
        </span>
      </div>
    )
  }
  const primaryText = isBespoke
    ? fallbackText
    : formatCurrency(num, currency)

  const discount = !isBespoke ? getDiscountInfo(num, compareAtPrice) : { hasDiscount: false }

  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 tabular-nums">
      <span className={`${compact ? 'text-xl xl:text-[22px]' : 'text-2xl'} font-bold tracking-tight text-stone-900 leading-tight whitespace-nowrap shrink-0`}>
        {primaryText}
      </span>
      {discount.hasDiscount && (
        <span className="inline-flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-stone-400 line-through whitespace-nowrap">
            {formatCurrency(discount.compareAtPrice, currency)}
          </span>
          <span className="px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold tracking-wide whitespace-nowrap">
            {discount.discountPercent}% OFF
          </span>
        </span>
      )}
    </div>
  )
}
