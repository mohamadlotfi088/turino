// One price format for the whole site: $240,000
export function formatPrice(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "$0";
  return `$${number.toLocaleString("en-US")}`;
}
