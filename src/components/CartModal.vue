<template>
  <div v-if="isRendered">
    <div v-if="isFullPage" class="cart-page">
      <div class="cart-modal">
        <div class="cart-header">
          <h1>Giỏ hàng</h1>
          <button @click="closeModal" class="close-btn">✕</button>
        </div>

        <div v-for="item in displayItems" :key="item.id" class="item">
          <img :src="item.hinh || 'https://via.placeholder.com/80'" />

          <div class="info">
            <h3>{{ item.tensp }}</h3>
            <p>{{ formatPrice(item.gia * item.quantity) }}</p>
          </div>

          <div class="quantity">
            <button class="plus" @click="increase(item)">+</button>
            <span>{{ item.quantity }}</span>
            <button class="minus" @click="decrease(item)">-</button>
          </div>
        </div>

        <div class="total">
          Tổng tiền: <span>{{ formatPrice(totalPrice) }}</span>
        </div>
      </div>
    </div>

    <div v-else class="cart-modal-overlay" @click="closeModal">
      <div class="cart-modal" @click.stop>
        <div class="cart-header">
          <h1>Giỏ hàng</h1>
          <button @click="closeModal" class="close-btn">✕</button>
        </div>

        <div v-for="item in displayItems" :key="item.id" class="item">
          <img :src="item.hinh || 'https://via.placeholder.com/80'" />

          <div class="info">
            <h3>{{ item.tensp }}</h3>
            <p>{{ formatPrice(item.gia * item.quantity) }}</p>
          </div>

          <div class="quantity">
            <button class="plus" @click="increase(item)">+</button>
            <span>{{ item.quantity }}</span>
            <button class="minus" @click="decrease(item)">-</button>
          </div>
        </div>

        <div class="total">
          Tổng tiền: <span>{{ formatPrice(totalPrice) }}</span>
        </div>

        <div class="view-detail-row">
          <button class="view-details" :disabled="!hasItems" @click="viewCartDetail">Thanh toán</button>
        </div>
      </div>
    </div>

    <HoaDonComponent
      v-if="showBill"
      :cart-items="displayItems"
      :user="authStore.user"
      @close="showBill = false"
      @paid="handlePaid"
    />

    <InvoiceExportModal
      v-if="showInvoice"
      :order-data="orderData"
      @close="handleCloseInvoice"
    />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cartStore'
import { useAuthStore } from '../stores/authStore'
import HoaDonComponent from './HoaDonComponent.vue'
import InvoiceExportModal from './InvoiceExportModal.vue'
import { useToastStore } from '../stores/toastStore'

const toast = useToastStore()

const props = defineProps({
  isVisible: Boolean,
  cartItems: Array,
  fullPage: Boolean
})

const emit = defineEmits(['close', 'increase', 'decrease'])
const router = useRouter()
const cart = useCartStore()
const authStore = useAuthStore()
const showBill = ref(false)
const showInvoice = ref(false)
const orderData = ref(null)

const isFullPage = computed(() => props.fullPage === true)
const isRendered = computed(() => isFullPage.value || props.isVisible)
const displayItems = computed(() => {
  return Array.isArray(props.cartItems) ? props.cartItems : cart.cartItems
})

const closeModal = () => {
  if (isFullPage.value) {
    router.push('/')
  } else {
    emit('close')
  }
}

const hasItems = computed(() => Array.isArray(displayItems.value) && displayItems.value.length > 0)

const viewCartDetail = () => {
  if (!hasItems.value) {
    toast.error('Giỏ hàng trống. Vui lòng thêm sản phẩm trước khi thanh toán.')
    return
  }

  showBill.value = true
}

const handlePaid = (data) => {
  showBill.value = false
  orderData.value = data
  showInvoice.value = true
}

const handleCloseInvoice = () => {
  showInvoice.value = false
  emit('close')
}

const increase = (item) => {
  emit('increase', item)
}

const decrease = (item) => {
  emit('decrease', item)
}

// format tiền
function formatPrice(price) {
  return new Intl.NumberFormat('vi-VN').format(price) + 'đ'
}

const totalPrice = computed(() => {
  if (!Array.isArray(displayItems.value)) return 0

  return displayItems.value.reduce((total, item) => {
    return total + (item.gia || 0) * (item.quantity || 1)
  }, 0)
})

onMounted(() => {
  if (isFullPage.value) {
    cart.fetchCart()
  }
})
</script>

<style>
.cart-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.cart-modal {
  background: white;
  color: #111;
  border-radius: 8px;
  padding: 20px;
  max-width: 600px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
}

.view-detail-row {
  margin-top: 20px;
  text-align: right;
}

.view-details {
  background: #22c55e;
  color: white;
  padding: 12px 18px;
  border-radius: 10px;
  border: none;
  cursor: pointer;
  transition: background 0.2s ease;
}

.view-details:hover:not(:disabled) {
  background: #16a34a;
}

.view-details:disabled {
  background: #94a3b8;
  cursor: not-allowed;
}

.cart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.close-btn {
  background: rgba(255, 255, 255, 0.9);
  border: none;
  color: #111;
  font-size: 22px;
  cursor: pointer;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
}

.close-btn:hover {
  background: #f8fafc;
}

.item {
  display: flex;
  align-items: center;
  gap: 20px;
  justify-content: space-between;
  margin-bottom: 15px;
}

.item img {
  width: 80px;
}

.info {
  flex: 1;
}

button {
  border: none;
  cursor: pointer;
}

.quantity {
  display: flex;
  align-items: center;
  gap: 8px;
}

.quantity button,
.quantity span {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  border-radius: 8px;
}

.quantity span {
  line-height: 1;
}

.quantity button:hover {
  transform: scale(1.1);
}

.plus {
  background: #38bdf8;
  color: white;
}

.minus {
  background: #22c55e;
  color: white;
}

.total {
  margin-top: 20px;
  font-size: 22px;
  font-weight: bold;
  text-align: right;
}

.total span {
  color: red;
}

.view-detail-row {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.view-details {
  background: #0ea5e9;
  color: white;
  padding: 10px 18px;
  border-radius: 8px;
  cursor: pointer;
  border: none;
  font-weight: 600;
}

.cart-page {
  padding: 40px 20px;
}
</style>