<template>
  <div class="checkout-page">
    <h1>Thanh toán</h1>

    <div v-if="items.length === 0" class="empty-cart">
      <p>Giỏ hàng trống. Vui lòng thêm sản phẩm trước khi thanh toán.</p>
    </div>

    <div v-else class="checkout-content">
      <div class="item" v-for="item in items" :key="item.id">
        <img :src="item.hinh || 'https://via.placeholder.com/80'" alt="" />
        <div class="info">
          <h3>{{ item.tensp }}</h3>
          <p>Số lượng: {{ item.quantity }}</p>
          <p>Giá: {{ formatPrice(item.gia * item.quantity) }}</p>
        </div>
      </div>

      <div class="checkout-total">
        <span>Tổng thanh toán:</span>
        <strong>{{ formatPrice(totalPrice) }}</strong>
      </div>

      <button class="pay-btn" @click="showBill = true">Thanh toán</button>
    </div>

    <HoaDonComponent
      v-if="showBill"
      :cart-items="items"
      :user="currentUser"
      @close="showBill = false"
      @paid="onPaid"
    />
  </div>
</template>

<script setup>
import { computed, ref, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useCartStore } from '../stores/cartStore'
import { useAuthStore } from '../stores/authStore'
import { getProductById } from '../services/productService'
import HoaDonComponent from './HoaDonComponent.vue'

const cart = useCartStore()
const authStore = useAuthStore()
const route = useRoute()
const router = useRouter()
const showBill = ref(route.query.showBill === '1' || route.query.showBill === 'true')
const checkoutProduct = ref(null)
const currentUser = computed(() => authStore.user || {})

const items = computed(() => {
  if (route.query.productId && checkoutProduct.value) {
    return [{
      id: checkoutProduct.value.id,
      tensp: checkoutProduct.value.tensp,
      gia: checkoutProduct.value.gia,
      hinh: checkoutProduct.value.hinh,
      quantity: 1
    }]
  }
  return cart.cartItems || []
})
const totalPrice = computed(() => {
  return items.value.reduce((sum, item) => sum + (item.gia || 0) * (item.quantity || 1), 0)
})

function formatPrice(price) {
  return new Intl.NumberFormat('vi-VN').format(price) + 'đ'
}

async function loadDirectProduct() {
  const productId = route.query.productId
  if (!productId) {
    checkoutProduct.value = null
    return
  }

  try {
    const res = await getProductById(productId)
    checkoutProduct.value = res.data || null
  } catch (error) {
    console.error('Không thể tải sản phẩm trực tiếp:', error)
    checkoutProduct.value = null
  }
}

watch(
  () => route.query.productId,
  () => {
    loadDirectProduct()
  },
  { immediate: true }
)

watch(
  () => route.query.showBill,
  (newValue) => {
    showBill.value = newValue === '1' || newValue === 'true'
  }
)

function onPaid() {
  showBill.value = false
  alert('Thanh toán đã được hoàn tất. Cảm ơn bạn!')
  // Redirect to order history and force refresh
  router.push({ path: '/orders', query: { refresh: Date.now() } })
}
</script>

<style scoped>
.checkout-page {
  padding: 24px;
}

.checkout-page h1 {
  margin-bottom: 20px;
}

.empty-cart {
  padding: 20px;
  background: #fff7e6;
  border: 1px solid #ffd591;
  border-radius: 8px;
}

.checkout-content {
  display: grid;
  gap: 16px;
}

.item {
  display: grid;
  grid-template-columns: 80px 1fr;
  gap: 16px;
  align-items: center;
  padding: 16px;
  border: 1px solid #eee;
  border-radius: 8px;
}

.item img {
  width: 80px;
  border-radius: 8px;
}

.checkout-total {
  display: flex;
  justify-content: space-between;
  padding: 16px;
  background: #f6ffed;
  border: 1px solid #b7eb8f;
  border-radius: 8px;
  font-size: 18px;
}

.pay-btn {
  background: #38a169;
  color: white;
  border: none;
  padding: 12px 20px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 16px;
}

.pay-btn:hover {
  background: #2f855a;
}
</style>
