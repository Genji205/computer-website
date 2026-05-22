<template>
  <div class="detail-container" v-if="product">
    <div class="detail">
      <!-- Ảnh -->
      <div class="image-box">
        <div v-if="hasDiscount" class="discount-badge-detail">
          -{{ discountPercent }}%
        </div>
        <img :src="product.hinh" />
      </div>

      <!-- Thông tin -->
      <div class="info">
        <h1>{{ product.tensp }}</h1>

        <div class="price-container-detail">
          <p class="price">{{ formatPrice(currentPrice) }}</p>
          <p v-if="hasDiscount" class="original-price-detail"><del>{{ formatPrice(product.giagoc) }}</del></p>
        </div>

        <div class="stock-info">
          Tình trạng: 
          <span :class="{'out-of-stock': product.tonkho === 0, 'in-stock': product.tonkho > 0}">
            {{ product.tonkho === 0 ? 'Hết hàng' : `Còn ${product.tonkho} sản phẩm` }}
          </span>
        </div>

        <p class="desc">{{ product.mota }}</p>

        <div class="actions">
          <button 
            class="buy" 
            @click="buyNow"
            :disabled="product.tonkho === 0"
            :class="{ 'disabled-btn': product.tonkho === 0 }"
          >
            {{ product.tonkho === 0 ? 'Hết hàng' : 'Mua ngay' }}
          </button>
          <button 
            class="add" 
            @click="addToCart"
            :disabled="product.tonkho === 0"
            :class="{ 'disabled-btn': product.tonkho === 0 }"
          >
            {{ product.tonkho === 0 ? 'Hết hàng' : 'Thêm vào giỏ hàng' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Thông số kỹ thuật -->
    <div class="specs-section" v-if="product.thongso && Object.keys(product.thongso).length > 0">
      <h2>Thông số kỹ thuật</h2>
      <table class="specs-table">
        <tbody>
          <tr v-for="(value, key) in product.thongso" :key="key">
            <td class="spec-label">{{ key }}</td>
            <td class="spec-value">{{ value }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <HoaDonComponent
      v-if="showBill"
      :cart-items="billItems"
      :user="currentUser"
      @close="showBill = false"
      @paid="onPaid"
    />
    <InvoiceExportModal
      v-if="showInvoice"
      :order-data="orderData"
      @close="showInvoice = false"
    />
  </div>
</template>

<script setup>
// Import ref (biến reactive) và lifecycle onMounted
import { ref, computed, onMounted } from 'vue'

// Import để lấy thông tin route (URL hiện tại)
import { useRoute } from 'vue-router'

// Import axios để gọi API
import axios from 'axios'

// Import Pinia store quản lý giỏ hàng
import { useCartStore } from '../stores/cartStore'
import { useAuthStore } from '../stores/authStore'
import HoaDonComponent from './HoaDonComponent.vue'
import InvoiceExportModal from './InvoiceExportModal.vue'


// Lấy thông tin route (ví dụ: /product/1 → id = 1)
const route = useRoute()

// Khởi tạo store giỏ hàng
const cart = useCartStore()
const authStore = useAuthStore()

import { useToastStore } from '../stores/toastStore'
const toast = useToastStore()

const showBill = ref(false)
const showInvoice = ref(false)
const orderData = ref(null)
const currentUser = computed(() => authStore.user || {})


// Tạo biến reactive để lưu thông tin sản phẩm
// Ban đầu là null (chưa có dữ liệu)
const product = ref(null)

const isPromoUpcoming = computed(() => {
  return new Date() < new Date('2026-04-30T00:00:00')
})

const isPromoActive = computed(() => {
  const now = new Date()
  const startDate = new Date('2026-04-30T00:00:00')
  const endDate = new Date('2026-05-03T23:59:59')
  return now >= startDate && now <= endDate
})

const isPromoProduct = computed(() => {
  return product.value && product.value.giagoc && product.value.giagoc > product.value.gia
})

const hasDiscount = computed(() => {
  return isPromoProduct.value && isPromoActive.value
})



const currentPrice = computed(() => {
  if (!product.value) return 0
  if (!isPromoActive.value && product.value.giagoc) {
    return product.value.giagoc
  }
  return product.value.gia
})

const discountPercent = computed(() => {
  if (!hasDiscount.value || !product.value) return 0
  return Math.round(((product.value.giagoc - product.value.gia) / product.value.giagoc) * 100)
})


// Lifecycle: chạy khi component được mount (render xong)
onMounted(async () => {
  // Gọi API lấy chi tiết sản phẩm theo id trên URL
  const res = await axios.get(
    `http://localhost:3000/products/${route.params.id}`
  )

  // Gán dữ liệu trả về vào product
  // Vì là ref nên phải dùng .value
  product.value = res.data
})


// ======================
// Hàm mua ngay và hiện hóa đơn ngay trên trang
// ======================
function buyNow() {
  if (!product.value || product.value.tonkho === 0) return
  showBill.value = true
}

// ======================
// Hàm thêm sản phẩm vào giỏ hàng
// ======================
function addToCart() {
  if (!product.value || product.value.tonkho === 0) return
  
  const productToAdd = { ...product.value }
  productToAdd.gia = currentPrice.value

  // Gửi sản phẩm hiện tại vào store
  cart.addToCart(productToAdd)
  toast.success('Đã thêm sản phẩm vào giỏ hàng!')
}


// ======================
// Hàm format tiền Việt Nam
// ======================
function formatPrice(price) {
  // Format số theo chuẩn Việt Nam + thêm "đ"
  return new Intl.NumberFormat('vi-VN').format(price) + 'đ'
}

const billItems = computed(() => {
  if (!product.value) return []
  return [{
    id: product.value.id,
    isTemp: true,
    tensp: product.value.tensp,
    gia: currentPrice.value,
    hinh: product.value.hinh,
    quantity: 1,
    tonkho: product.value.tonkho
  }]
})

function onPaid(data) {
  showBill.value = false
  orderData.value = data
  showInvoice.value = true
}

</script>

<style>
/* 👇 container căn giữa */
.detail-container {
  display: flex;
  justify-content: center;
  padding: 40px 0;
}

/* 👇 layout chính */
.detail {
  display: flex;
  gap: 50px;

  max-width: 1000px;
  width: 100%;

  background: transparent;   /* 👈 bỏ nền */
  padding: 0;                /* 👈 bỏ khoảng trắng */
  border-radius: 0;          /* 👈 bỏ bo góc */
  box-shadow: none;          /* 👈 bỏ shadow */
  color: #111;
}

/* 👇 khung ảnh */
.image-box {
  position: relative;
  width: 300px;
  height: 300px;

  display: flex;
  align-items: center;
  justify-content: center;
}

.image-box img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.discount-badge-detail {
  position: absolute;
  top: 10px;
  left: 10px;
  background: #e11d48;
  color: white;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 1rem;
  font-weight: bold;
  z-index: 10;
  box-shadow: 0 4px 12px rgba(225, 29, 72, 0.3);
}

/* 👇 info */
.info {
  max-width: 500px;
  color: #111;
}

.info h1 {
  margin: 0;
  color: #111;
  font-size: 32px;
  line-height: 1.2;
}

.price-container-detail {
  display: flex;
  align-items: center;
  gap: 15px;
  margin: 12px 0 8px;
}

.price-container-detail .price {
  margin: 0;
  color: red;
  font-weight: bold;
  font-size: 22px;
}

.original-price-detail {
  color: #94a3b8;
  font-size: 1.1rem;
  text-decoration: line-through;
  margin: 0;
}

.upcoming-price-container-detail {
  padding: 15px 20px;
  background: #fff1f2;
  border-radius: 12px;
  border: 1px dashed #fda4af;
  margin: 15px 0;
  display: inline-block;
}

.upcoming-price-label-detail {
  font-size: 1rem;
  color: #e11d48;
  margin-bottom: 8px;
  font-weight: 600;
  margin-top: 0;
}

.upcoming-price-detail {
  font-size: 2rem;
  font-weight: 800;
  color: #e11d48;
  margin: 0;
}

.stock-info {
  font-size: 1rem;
  color: #64748b;
  margin-bottom: 15px;
}

.stock-info .in-stock {
  color: #16a34a;
  font-weight: bold;
}

.stock-info .out-of-stock {
  color: #e11d48;
  font-weight: bold;
}

.desc {
  margin-top: 10px;
  line-height: 1.7;
  color: #444;
}

/* 👇 button */
button {
  margin-top: 20px;
  background: #22c55e;
  color: white;
  padding: 10px 15px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

button:hover:not(.disabled-btn) {
  background: #16a34a;
}

.disabled-btn {
  background: #94a3b8 !important;
  color: #f8fafc !important;
  cursor: not-allowed !important;
}

.actions {
  display: flex;
  gap: 15px;
  margin-top: 20px;
}

.actions button {
  padding: 10px 15px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: bold;
}

/* thêm */
.add {
  background: #22c55e;
  color: white;
}

/* mua ngay */
.buy {
  background: #f97316; /* cam giống Shopee */
  color: white;
}

/* Thông số kỹ thuật */
.specs-section {
  max-width: 1000px;
  width: 100%;
  margin: 40px auto 0;
  padding: 30px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
}

.specs-section h2 {
  font-size: 1.5rem;
  margin-bottom: 20px;
  color: #0f172a;
}

.specs-table {
  width: 100%;
  border-collapse: collapse;
}

.specs-table td {
  padding: 14px 20px;
  border-bottom: 1px solid #e2e8f0;
}

.specs-table tr:last-child td {
  border-bottom: none;
}

.spec-label {
  width: 30%;
  background: #f8fafc;
  font-weight: 600;
  color: #475569;
}

.spec-value {
  color: #0f172a;
}
</style>