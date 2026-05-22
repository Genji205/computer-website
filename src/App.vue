<template>
  <div class="app">
    <HeaderCom />

    <main class="content">
      <router-view :key="$route.fullPath" />
    </main>

    <FooterCom />
    <ToastNotification />
  </div>
</template>

<script setup>
import HeaderCom from './components/HeaderCom.vue'
import FooterCom from './components/FooterCom.vue'
import ToastNotification from './components/ToastNotification.vue'
import { onMounted } from 'vue'
import { useCartStore } from './stores/cartStore'

const cart = useCartStore()

onMounted(() => {
  cart.fetchCart()   // 🔥 load lại giỏ hàng khi reload
})
</script>

<style>
html,
body {
  margin: 0;
  padding: 0;
  min-height: 100%;
  background: #f8fafc;
  color: #0f172a;
  box-sizing: border-box;
}

*,
*::before,
*::after {
  box-sizing: inherit;
}

#app {
  min-height: 100vh;
}

.app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.content {
  flex: 1;
}
</style>