/** Thin wrapper so components never import shared/utils/money directly. */
export function useMoney() {
  return { formatMoney, toDisplayTaka, fromDisplayTaka }
}
