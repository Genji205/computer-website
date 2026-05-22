<template>
  <div class="card" @click="goDetail">
    <div class="card-image">
      <div v-if="hasDiscount" class="discount-badge">
        -{{ discountPercent }}%
      </div>
      <img :src="product.hinh" alt="{{ product.tensp }}" />
    </div>

    <div class="card-content">
      <h3>{{ product.tensp }}</h3>
      <div class="price-container" v-if="!isUpcomingSale">
        <p class="price">{{ formatPrice(product.gia) }}</p>
        <p v-if="hasDiscount" class="original-price"><del>{{ formatPrice(product.giagoc) }}</del></p>
      </div>
      <div class="upcoming-price-container" v-else>
        <p class="upcoming-price-label">Giá sắp mở bán:</p>
        <p class="upcoming-price">{{ formatHiddenPrice(product.gia) }}</p>
      </div>
      <div class="card-actions" v-if="!isUpcomingSale">
        <button 
          class="btn-add" 
          :class="{ 'disabled-btn': product.tonkho === 0 }"
          :disabled="product.tonkho === 0"
          @click.stop="add"
        >
          {{ product.tonkho === 0 ? 'Hết hàng' : 'Thêm vào giỏ' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
/* eslint-disable no-undef */
// Tắt cảnh báo ESLint (tránh lỗi khi dùng macro như defineProps)


// Import router để điều hướng giữa các trang
import { useRouter } from 'vue-router'

// Import Pinia store quản lý giỏ hàng
import { useCartStore } from '../stores/cartStore'


// Nhận dữ liệu từ component cha truyền xuống (props)
// 'product' là object chứa thông tin sản phẩm
const props = defineProps(['product'])


// Khởi tạo router để dùng điều hướng
const router = useRouter()

// Khởi tạo store giỏ hàng (global state)
const cart = useCartStore()

import { computed } from 'vue'
import { useToastStore } from '../stores/toastStore'

const toast = useToastStore()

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
  return props.product.giagoc && props.product.giagoc > props.product.gia
})

const hasDiscount = computed(() => {
  return isPromoProduct.value && (isPromoActive.value || isPromoUpcoming.value)
})

const isUpcomingSale = computed(() => {
  return isPromoProduct.value && isPromoUpcoming.value
})

const discountPercent = computed(() => {
  if (!hasDiscount.value) return 0
  return Math.round(((props.product.giagoc - props.product.gia) / props.product.giagoc) * 100)
})


// ======================
// Hàm chuyển sang trang chi tiết sản phẩm
// ======================
function goDetail() {
  // Điều hướng đến URL dạng: /product/:id
  router.push(`/product/${props.product.id}`)
}


// ======================
// Hàm thêm sản phẩm vào giỏ hàng
// ======================
function add() {
  if (isUpcomingSale.value || props.product.tonkho === 0) return

  // Gọi function trong Pinia store
  // Truyền sản phẩm hiện tại vào giỏ hàng
  cart.addToCart(props.product)
  toast.success('Đã thêm sản phẩm vào giỏ hàng!')
}


// ======================
// Hàm format tiền Việt Nam
// ======================
function formatPrice(price) {
  // Format số theo chuẩn Việt Nam + thêm "đ"
  return new Intl.NumberFormat('vi-VN').format(price) + 'đ'
}

// ======================
// Hàm format ẩn giá (Ẩn từ hàng nghìn trở về trước)
// ======================
function formatHiddenPrice(gia) {
  const giaParts = new Intl.NumberFormat('vi-VN').format(gia).split('.')
  
  const resultParts = giaParts.map((part, index) => {
    // Nếu là cụm cuối cùng (hàng trăm, chục, đơn vị) thì giữ nguyên
    if (index === giaParts.length - 1) {
      return part
    }
    // Các cụm còn lại đổi thành X
    return 'X'.repeat(part.length)
  })
  
  return resultParts.join('.') + 'đ'
}

</script>

<style>
.card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 420px;
  background: #ffffff;
  border-radius: 18px;
  padding: 16px;
  box-shadow: 0 18px 35px rgba(15, 23, 42, 0.08);
  transition: transform 0.25s ease, box-shadow 0.25s ease;
  cursor: pointer;
}

.card:hover {
  transform: translateY(-5px);
  box-shadow: 0 28px 60px rgba(15, 23, 42, 0.15);
}

.card-image {
  position: relative;
  width: 100%;
  height: 220px;
  background: #f8fafc;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  margin-bottom: 18px;
}

.discount-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  background: #e11d48;
  color: white;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: bold;
  z-index: 10;
  box-shadow: 0 4px 12px rgba(225, 29, 72, 0.3);
}

.price-container {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
  min-height: 24px;
}

.original-price {
  color: #94a3b8;
  font-size: 0.9rem;
  text-decoration: line-through;
  margin: 0;
}

.upcoming-price-container {
  text-align: center;
  margin-top: auto;
  padding: 10px 0;
  background: #fff1f2;
  border-radius: 12px;
  border: 1px dashed #fda4af;
}

.upcoming-price-label {
  font-size: 0.85rem;
  color: #e11d48;
  margin-bottom: 4px;
  font-weight: 600;
}

.upcoming-price {
  font-size: 1.4rem;
  font-weight: 800;
  color: #e11d48;
  margin: 0;
}

.card-image img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.card-content {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.card-content h3 {
  font-size: 1rem;
  line-height: 1.4;
  min-height: 4.2rem;
  color: #0f172a;
}

.price {
  color: #e11d48;
  font-size: 1.2rem;
  font-weight: 800;
}

.card-actions {
  display: flex;
  gap: 10px;
  margin-top: auto;
}

.card-actions button {
  flex: 1;
  border: none;
  border-radius: 12px;
  padding: 12px 16px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.15s ease, opacity 0.15s ease;
}

.btn-add {
  background: #22c55e;
  color: #071014;
}

.card-actions button:hover:not(.disabled-btn) {
  opacity: 0.95;
  transform: translateY(-1px);
}

.disabled-btn {
  background: #94a3b8 !important;
  color: #f8fafc !important;
  cursor: not-allowed !important;
}
</style>