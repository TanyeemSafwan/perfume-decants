const isOpen = ref(false)

/** Singleton open/close state for the cart sheet, shared between the header's cart icon and any page that wants to open it. */
export function useCartSheetState() {
  return {
    isOpen,
    open: () => { isOpen.value = true },
    close: () => { isOpen.value = false },
  }
}
