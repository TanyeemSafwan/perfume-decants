<script setup lang="ts">
const config = useRuntimeConfig().public
const year = new Date().getFullYear()
</script>

<template>
  <footer class="mt-auto border-t border-line bg-surface">
    <div class="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-[2fr_1fr_1fr] sm:px-6">
      <div>
        <p class="font-display text-2xl">{{ config.storeName }}</p>
        <p class="mt-3 max-w-xs text-sm text-mute">Authentic perfume decants, measured by the ml. Cash on Delivery across Bangladesh.</p>
        <a :href="`tel:${config.storePhone}`" class="mt-4 inline-block text-sm hover:text-gold">{{ config.storePhone }}</a>
      </div>
      <div>
        <h2 class="text-sm font-semibold">Shop</h2>
        <ul class="mt-3 space-y-2 text-sm text-mute-strong">
          <li><NuxtLink to="/perfumes" class="hover:text-ink">All perfumes</NuxtLink></li>
          <li><NuxtLink to="/order" class="hover:text-ink">Quick order</NuxtLink></li>
          <li><NuxtLink to="/track" class="hover:text-ink">Track an order</NuxtLink></li>
        </ul>
      </div>
      <div>
        <h2 class="text-sm font-semibold">Help</h2>
        <ul class="mt-3 space-y-2 text-sm text-mute-strong">
          <li><NuxtLink to="/p/about" class="hover:text-ink">About us</NuxtLink></li>
          <li><NuxtLink to="/p/faq" class="hover:text-ink">FAQ</NuxtLink></li>
          <li><NuxtLink to="/p/returns" class="hover:text-ink">Returns policy</NuxtLink></li>
          <li><NuxtLink to="/p/privacy" class="hover:text-ink">Privacy policy</NuxtLink></li>
          <li><NuxtLink to="/p/contact" class="hover:text-ink">Contact</NuxtLink></li>
        </ul>
      </div>
    </div>
    <div class="mx-auto max-w-6xl border-t border-line px-4 py-5 pb-24 text-xs text-mute sm:px-6 sm:pb-5">
      <p>&copy; {{ year }} {{ config.storeName }} · Photos: <a href="https://commons.wikimedia.org" target="_blank" rel="noopener" class="underline">Wikimedia Commons</a> (bottle by Santeri Viinamäki, CC BY-SA 4.0)</p>
    </div>
  </footer>
</template>
