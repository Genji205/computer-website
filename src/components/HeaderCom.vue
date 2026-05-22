<template>
  <!-- HEADER TRÊN -->
  <header class="header">
    <div class="header-container">
      <div class="header-left">
        <div class="header-top-row">
          <router-link to="/" class="logo">
            PC STORE
          </router-link>
        <button class="category-toggle" @click="showCategoryMenu = !showCategoryMenu">
          Danh mục sản phẩm
          <span class="arrow">{{ showCategoryMenu ? '▲' : '▼' }}</span>
        </button>
      </div>
      

      <div class="category-dropdown" v-if="showCategoryMenu">
        <div
          class="category-group"
          v-for="group in categoryGroups"
          :key="group.label"
        >
          <button class="group-label" @click="toggleGroup(group.label)">
            {{ group.label }}
            <span class="arrow">{{ openGroup === group.label ? '−' : '+' }}</span>
          </button>
          <div class="group-items" v-if="openGroup === group.label">
            <button
              v-for="item in group.items"
              :key="item"
              class="group-item"
              @click="goToCategory(item)"
            >
              {{ item }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="search-box">
      <div class="search-input-wrapper">
        <i class="search-icon fas fa-search"></i>
        <input
          v-model="keyword"
          @input="onSearchInput"
          @focus="onInputFocus"
          @blur="onInputBlur"
          @keyup.enter="handleSearch"
          type="text"
          placeholder="Tìm kiếm CPU, VGA, Mainboard..."
        />
        <div v-if="showSuggestions" class="search-dropdown">
          <button
            class="suggestion-item"
            v-for="item in filteredSuggestions"
            :key="item.id"
            @mousedown.prevent="selectSuggestion(item)"
          >
            <span>{{ item.tensp }}</span>
            <span class="suggestion-price">{{ formatPrice(item.gia) }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Auth + Cart -->
    <nav class="header-actions">
      <div v-if="!isAuthenticated" class="auth-buttons">
        <button class="btn-login" @click="showLogin = true">Đăng nhập</button>
        <button class="btn-register" @click="showRegister = true">Đăng ký</button>
      </div>
      <div v-else class="user-info">
        <span>Xin chào, {{ user.name }}</span>
        <router-link to="/orders" class="btn-orders">Đơn hàng</router-link>
        <button class="btn-logout" @click="logout">Đăng xuất</button>
      </div>

      <button @click="toggleCartModal" class="cart-btn">
        🛒
        <span class="badge">{{ cart.cartItems.length }}</span>
      </button>
    </nav>
    </div>
  </header>

  <!-- Cart Modal -->
  <CartModal 
    :is-visible="isCartModalVisible"
    :cart-items="cart.cartItems"
    @close="closeCartModal"
    @increase="handleIncrease"
    @decrease="handleDecrease"
  />

  <LoginModal
    :show="showLogin"
    @close="showLogin = false"
    @switchToRegister="switchToRegister"
  />

  <RegisterModal
    :show="showRegister"
    @close="showRegister = false"
    @switchToLogin="switchToLogin"
  />
</template>

<script setup>
import { useCartStore } from '../stores/cartStore'
import { useAuthStore } from '../stores/authStore'
import { useRouter } from 'vue-router'
import { ref, computed, onMounted, watch } from 'vue'
import { getProducts } from '../services/productService'
import CartModal from './CartModal.vue'
import LoginModal from './LoginModal.vue'
import RegisterModal from './RegisterModal.vue'

const keyword = ref('')
const isCartModalVisible = ref(false)
const showLogin = ref(false)
const showRegister = ref(false)
const showCategoryMenu = ref(false)
const openGroup = ref('')
const allProducts = ref([])
const showSuggestions = ref(false)

const authStore = useAuthStore()
const cart = useCartStore()
const user = computed(() => authStore.user || {})
const isAuthenticated = computed(() => !!authStore.user)

const handleSearch = () => {
  if (!keyword.value.trim()) return

  showSuggestions.value = false
  router.push(`/search?q=${encodeURIComponent(keyword.value)}`)
}

const filteredSuggestions = computed(() => {
  const query = keyword.value.trim().toLowerCase()
  if (!query) return []

  return allProducts.value
    .filter(p => p.tensp.toLowerCase().includes(query))
    .slice(0, 6)
})

const onSearchInput = () => {
  showSuggestions.value = keyword.value.trim().length > 0 && filteredSuggestions.value.length > 0
}

const onInputFocus = () => {
  showSuggestions.value = filteredSuggestions.value.length > 0
}

const onInputBlur = () => {
  setTimeout(() => {
    showSuggestions.value = false
  }, 100)
}

const selectSuggestion = (product) => {
  keyword.value = product.tensp
  showSuggestions.value = false
  router.push(`/product/${product.id}`)
}

const router = useRouter()

const categoryGroups = [
  {
    label: 'Laptop',
    items: ['Laptop', 'Laptop Gaming', 'PC']
  },
  {
    label: 'Linh kiện cơ bản',
    items: ['Main', 'CPU', 'VGA', 'Case', 'Nguồn', 'Tản']
  },
  {
    label: 'Lưu trữ & bộ nhớ',
    items: ['Ổ cứng', 'RAM', 'Thẻ nhớ']
  },
  {
    label: 'Ngoại vi',
    items: ['Loa', 'Micro', 'Webcam']
  }
]

const goToCategory = (category) => {
  showCategoryMenu.value = false
  openGroup.value = ''
  router.push(`/category/${encodeURIComponent(category)}`)
}

const toggleGroup = (label) => {
  openGroup.value = openGroup.value === label ? '' : label
}

const toggleCartModal = () => {
  isCartModalVisible.value = !isCartModalVisible.value
  if (isCartModalVisible.value) {
    cart.fetchCart() // Đảm bảo data giỏ hàng mới nhất khi mở modal
  }
}

const formatPrice = (price) => {
  return price?.toLocaleString('vi-VN') + ' đ'
}

const closeCartModal = () => {
  isCartModalVisible.value = false
}

const logout = () => {
  authStore.logout()
  showLogin.value = false
  showRegister.value = false
}

const switchToRegister = () => {
  showLogin.value = false
  showRegister.value = true
}

const switchToLogin = () => {
  showRegister.value = false
  showLogin.value = true
}

const handleIncrease = async (item) => {
  await cart.addToCart({ id: item.product_id, tensp: item.tensp, gia: item.gia, hinh: item.hinh })
}

const handleDecrease = async (item) => {
  await cart.removeItem(item)
}

onMounted(async () => {
  authStore.restoreSession()

  try {
    const res = await getProducts()
    allProducts.value = res.data
  } catch (error) {
    console.error('Không tải được danh sách sản phẩm gợi ý:', error)
  }
})
</script>

<style>
.header {
  position: sticky;
  top: 0;
  z-index: 1000;
  background: #060b17;
  padding: 12px 0;
  min-height: 84px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.header-container {
  width: min(1320px, 100%);
  margin: 0 auto;
  padding: 0 40px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
}

.logo {
  font-size: 1.3rem;
  font-weight: 800;
  letter-spacing: 0.26em;
  color: #22c55e;
  text-decoration: none;
}

.logo:hover {
  color: #86efac;
}

.header-left {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.header-top-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.brand-note {
  color: #8fa3b1;
  font-size: 0.78rem;
  line-height: 1.3;
}

.category-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  
  background: rgba(255, 255, 255, 0.07);
  color: #f8fafc;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 14px;
  padding: 8px 14px;
  font-size: 0.84rem;
  cursor: pointer;
  min-width: 160px;
  transition: background 0.2s ease, border-color 0.2s ease;
}

.category-toggle:hover {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(34, 197, 94, 0.3);
}

.category-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  width: 320px;
  z-index: 1100;
  background: #0f172a;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  box-shadow: 0 18px 36px rgba(0, 0, 0, 0.22);
  padding: 12px;
}

.category-bar {
  display: none;
}

.search-box {
  display: flex;
  align-items: center;
  width: min(420px, 100%);
  gap: 10px;
  height: 46px;
  align-self: center;
  margin-top: 0;
}

.search-input-wrapper {
  flex: 1;
  min-width: 0;
  height: 100%;
  display: flex;
  align-items: center;
  position: relative;
}

.search-input-wrapper .search-icon {
  position: absolute;
  left: 16px;
  color: rgba(248, 250, 252, 0.65);
  font-size: 0.95rem;
  pointer-events: none;
}

.search-input-wrapper input {
  width: 100%;
  height: 100%;
  padding: 0 18px 0 44px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.94);
  color: #f8fafc;
  font-size: 0.95rem;
  line-height: 46px;
  outline: none;
  transition: border-color 0.2s ease, background 0.2s ease;
  box-sizing: border-box;
}

.search-input-wrapper input:focus {
  border-color: rgba(34, 197, 94, 0.9);
  background: rgba(15, 23, 42, 1);
}

.search-dropdown {
  position: absolute;
  top: calc(100% + 10px);
  left: 0;
  right: 0;
  background: #0f172a;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.18);
  overflow: hidden;
  z-index: 1200;
}

.suggestion-item {
  display: flex;
  justify-content: space-between;
  width: 100%;
  padding: 12px 16px;
  background: transparent;
  color: #f8fafc;
  border: none;
  text-align: left;
  cursor: pointer;
  font-size: 0.95rem;
  transition: background 0.15s ease;
}

.suggestion-item:hover {
  background: rgba(255, 255, 255, 0.06);
}

.suggestion-price {
  opacity: 0.7;
  font-size: 0.8rem;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.category-bar {
  padding: 10px 40px 16px;
  background: #0b1122;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.category-toggle {
  width: 100%;
  text-align: left;
  background: #111827;
  color: #f8fafc;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 12px 16px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  justify-content: space-between;
  align-items: center;
}

.category-dropdown {
  margin-top: 12px;
  display: grid;
  gap: 10px;
}

.category-group {
  background: #111827;
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 14px;
  overflow: hidden;
}

.group-label {
  width: 100%;
  background: transparent;
  color: #f8fafc;
  border: none;
  padding: 14px 16px;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.group-items {
  display: grid;
  gap: 2px;
  padding: 8px 0 4px;
}

.group-item {
  background: #0f172a;
  border: none;
  color: #cbd5e1;
  text-align: left;
  padding: 10px 18px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.group-item:hover {
  background: #172135;
  color: #ffffff;
}

.arrow {
  margin-left: -20px;
  font-size: 0.9rem;
}

.auth-buttons {
  display: flex;
  gap: 10px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #f8fafc;
}

.btn-login,
.btn-register,
.btn-logout,
.cart-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 46px;
  padding: 0 18px;
  border-radius: 999px;
  cursor: pointer;
  transition: transform 0.15s ease, background 0.15s ease;
}

.btn-login,
.btn-logout {
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: #f8fafc;
}

.btn-register {
  background: #22c55e;
  border-color: transparent;
  color: #071014;
}

.btn-login:hover,
.btn-register:hover,
.btn-logout:hover,
.cart-btn:hover {
  transform: translateY(-1px);
  background: rgba(255, 255, 255, 0.14);
}

.cart-btn {
  gap: 8px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: white;
  font-weight: 700;
}

.badge {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  min-width: 22px;
  height: 22px;
  padding: 0 8px;
  border-radius: 999px;
  background: #ef4444;
  color: white;
  font-size: 0.8rem;
}

.category-bar {
  background: #0b1120;
  padding: 12px 36px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}

.category-menu {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}

.category-menu span {
  color: #cbd5e1;
  background: rgba(255, 255, 255, 0.06);
  padding: 10px 18px;
  border-radius: 999px;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
  white-space: nowrap;
  font-size: 0.95rem;
}

.category-menu span:hover {
  background: #22c55e;
  color: #071014;
}

.btn-orders {
  color: #f8fafc;
  background: transparent;
  text-decoration: none;
  font-weight: bold;
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.2s;
}

.btn-orders:hover {
  background: rgba(255, 255, 255, 0.1);
}

</style>