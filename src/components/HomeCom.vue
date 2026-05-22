<template>
  <div class="container">
    <section class="hero-section">
      <div class="hero-copy">
        <span class="eyebrow">PC STORE</span>
        <h1>Thiết kế máy tính gaming & workstation chuyên nghiệp</h1>
        <p>Chọn linh kiện chính hãng, giá tốt, giao hàng nhanh toàn quốc. Đã có sẵn cấu hình phù hợp cho game, đồ họa, lập trình và render.</p>
        <div class="hero-actions">
          <button @click="goToProducts">Xem sản phẩm</button>
        </div>
      </div>
      <div class="hero-image">
        <img src="@/assets/images/cpu1.jpg" alt="PC setup" />
      </div>
    </section>

    <!-- Khuyến mãi tuần này -->
    <section class="promo-section" ref="promoSection" v-if="promoProducts.length > 0 && promoStatus !== 'ended'">
      <div class="promo-header">
        <div class="promo-title">
          <span class="flash-icon">⚡</span>
          <h2>Siêu Sale Đại Lễ 30/4 - Săn Deal Sốc</h2>
        </div>
        <div class="countdown" v-if="promoStatus === 'upcoming'">
          <span>Bắt đầu sau:</span>
          <div class="time-box">{{ String(countdown.days).padStart(2, '0') }}</div> ngày
          <div class="time-box">{{ String(countdown.hours).padStart(2, '0') }}</div>:
          <div class="time-box">{{ String(countdown.minutes).padStart(2, '0') }}</div>:
          <div class="time-box">{{ String(countdown.seconds).padStart(2, '0') }}</div>
        </div>
        <div class="countdown" v-else-if="promoStatus === 'active'">
          <span>Đang diễn ra! Kết thúc sau:</span>
          <div class="time-box">{{ String(countdown.days).padStart(2, '0') }}</div> ngày
          <div class="time-box">{{ String(countdown.hours).padStart(2, '0') }}</div>:
          <div class="time-box">{{ String(countdown.minutes).padStart(2, '0') }}</div>:
          <div class="time-box">{{ String(countdown.seconds).padStart(2, '0') }}</div>
        </div>
      </div>
      
      <div class="grid promo-grid">
        <PromoProductCard
          v-for="p in promoProducts.slice(0, 4)"
          :key="p.id"
          :product="p"
        />
      </div>
    </section>

    <section class="feature-row">
      <div class="feature-card">
        <strong>Miễn phí lắp ráp</strong>
        <p>Miễn phí lắp ráp & kiểm tra máy trước khi giao.</p>
      </div>
      <div class="feature-card">
        <strong>Bảo hành chính hãng</strong>
        <p>Đổi trả trong 7 ngày, bảo hành lên đến 36 tháng.</p>
      </div>
      <div class="feature-card">
        <strong>Gửi nhanh 1-2 ngày</strong>
        <p>Giao hàng hỏa tốc toàn quốc, hỗ trợ COD tại nhà.</p>
      </div>
    </section>

    <div class="products-header" ref="productsSection">
      <div>
        <span class="section-label">Sản phẩm nổi bật</span>
        <h2>Các linh kiện được ưa chuộng nhất</h2>
      </div>
      <p>Tham khảo bộ sưu tập linh kiện mới nhất cho máy tính chơi game, dựng hình và văn phòng.</p>
    </div>

    <div class="grid">
      <ProductCard
        v-for="p in products.slice(0, 4)"
        :key="p.id"
        :product="p"
      />
    </div>
  </div>
</template>

<script setup>
// Import ref (tạo biến reactive) và lifecycle onMounted
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

// Import hàm gọi API lấy danh sách sản phẩm
import { getProducts } from '../services/productService'

// Import component con
import ProductCard from './ProductCard.vue'
import PromoProductCard from './PromoProductCard.vue'


// Tạo biến reactive để lưu danh sách sản phẩm
// ref([]) = khởi tạo là mảng rỗng
const products = ref([])
const productsSection = ref(null)
const promoSection = ref(null)
const router = useRouter()

const promoProducts = computed(() => {
  return products.value.filter(p => p.giagoc && p.giagoc > p.gia)
})

const countdown = ref({ days: 0, hours: 0, minutes: 0, seconds: 0 })
const promoStatus = ref('upcoming') // 'upcoming', 'active', 'ended'
let timerInterval = null

const calculateCountdown = () => {
  const now = new Date()
  
  // Thời gian bắt đầu: 00:00:00 ngày 30/04/2026
  const startDate = new Date('2026-04-30T00:00:00')
  // Thời gian kết thúc: 23:59:59 ngày 03/05/2026
  const endDate = new Date('2026-05-03T23:59:59')

  if (now < startDate) {
    // Chưa tới ngày KM -> đếm ngược đến ngày bắt đầu
    promoStatus.value = 'upcoming'
    const diff = startDate.getTime() - now.getTime()
    updateCountdownValues(diff)
  } else if (now >= startDate && now <= endDate) {
    // Đang trong thời gian KM -> đếm ngược đến lúc kết thúc
    promoStatus.value = 'active'
    const diff = endDate.getTime() - now.getTime()
    updateCountdownValues(diff)
  } else {
    // Đã kết thúc
    promoStatus.value = 'ended'
    if (timerInterval) clearInterval(timerInterval)
  }
}

const updateCountdownValues = (diffMs) => {
  countdown.value = {
    days: Math.floor(diffMs / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diffMs / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diffMs / 1000 / 60) % 60),
    seconds: Math.floor((diffMs / 1000) % 60)
  }
}

const goToProducts = () => {
  router.push('/products')
}

const scrollToPromo = () => {
  if (promoSection.value) {
    promoSection.value.scrollIntoView({ behavior: 'smooth' })
  }
}


// Lifecycle: chạy khi component được render xong
onMounted(async () => {
  try {
    const res = await getProducts()
    products.value = res.data
  } catch (err) {
    console.error(err)
  }

  calculateCountdown()
  timerInterval = setInterval(calculateCountdown, 1000)
})

onUnmounted(() => {
  if (timerInterval) clearInterval(timerInterval)
})
</script>

<style>
.container {
  padding: 24px 40px 40px;
  max-width: 1320px;
  margin: 0 auto;
}

.hero-section {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 32px;
  align-items: center;
  background: linear-gradient(135deg, #0f172a 0%, #111827 100%);
  padding: 42px;
  border-radius: 28px;
  box-shadow: 0 28px 80px rgba(15, 23, 42, 0.15);
  margin-bottom: 32px;
}

.hero-copy {
  color: #f8fafc;
}

.eyebrow {
  display: inline-block;
  text-transform: uppercase;
  letter-spacing: 0.24em;
  color: #22c55e;
  font-size: 0.85rem;
  margin-bottom: 18px;
}

.hero-section h1 {
  font-size: clamp(2.25rem, 3vw, 3.8rem);
  line-height: 1.02;
  margin-bottom: 18px;
  max-width: 680px;
}

.hero-section p {
  font-size: 1rem;
  color: #cbd5e1;
  max-width: 620px;
  margin-bottom: 26px;
}

.hero-actions {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
}

.hero-actions button {
  border: none;
  border-radius: 999px;
  padding: 14px 26px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.hero-actions button:hover {
  transform: translateY(-2px);
}

.hero-actions button:first-child {
  background: #22c55e;
  color: #071014;
}

.hero-actions button.secondary {
  background: rgba(255, 255, 255, 0.08);
  color: #f8fafc;
}

/* --- Promo Section --- */
.promo-section {
  background: linear-gradient(135deg, #ef4444 0%, #b91c1c 100%);
  border-radius: 24px;
  padding: 32px 40px;
  margin-bottom: 40px;
  box-shadow: 0 20px 40px rgba(225, 29, 72, 0.2);
  color: white;
}

.promo-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 20px;
}

.promo-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.flash-icon {
  font-size: 2rem;
  animation: flash 1s infinite alternate;
}

@keyframes flash {
  from { opacity: 1; text-shadow: 0 0 10px #fde047; }
  to { opacity: 0.5; text-shadow: none; }
}

.promo-title h2 {
  font-size: 2rem;
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.countdown {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: bold;
  font-size: 1.1rem;
}

.time-box {
  background: #0f172a;
  color: #fde047;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 1.2rem;
  min-width: 44px;
  text-align: center;
  box-shadow: inset 0 2px 4px rgba(0,0,0,0.5);
}

.promo-grid {
  gap: 20px;
}

.hero-image {
  display: flex;
  justify-content: center;
}

.hero-image img {
  width: 100%;
  max-width: 520px;
  border-radius: 24px;
  box-shadow: 0 26px 60px rgba(15, 23, 42, 0.18);
}

.feature-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  margin-bottom: 32px;
}

.feature-card {
  padding: 22px;
  background: #ffffff;
  border-radius: 18px;
  box-shadow: 0 18px 35px rgba(15, 23, 42, 0.06);
}

.feature-card strong {
  display: block;
  margin-bottom: 10px;
  font-size: 1rem;
  color: #0f172a;
}

.feature-card p {
  color: #475569;
  line-height: 1.6;
}

.products-header {
  display: grid;
  gap: 10px;
  margin-bottom: 22px;
}

.section-label {
  display: inline-flex;
  align-items: center;
  padding: 8px 16px;
  background: #e2e8f0;
  border-radius: 999px;
  font-size: 0.85rem;
  color: #0f172a;
  font-weight: 700;
}

.products-header h2 {
  font-size: 2rem;
  margin: 0;
  color: #0f172a;
}

.products-header p {
  color: #64748b;
  max-width: 720px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
}

@media (max-width: 980px) {
  .hero-section {
    grid-template-columns: 1fr;
    text-align: center;
  }

  .hero-actions {
    justify-content: center;
  }
}

@media (max-width: 720px) {
  .feature-row {
    grid-template-columns: 1fr;
  }
}

</style>