<template>
  <div class="container">
    <section class="category-banner">
      <div>
        <span class="eyebrow">Danh mục</span>
        <h1>{{ categoryLabel }}</h1>
        <p>Hiển thị các linh kiện phù hợp với danh mục này.</p>
      </div>
      <router-link to="/" class="back-link">Quay về trang chủ</router-link>
    </section>

    <div class="grid" v-if="products.length">
      <ProductCard
        v-for="product in products"
        :key="product.id"
        :product="product"
      />
    </div>

    <div class="empty-state" v-else>
      <h3>Chưa có sản phẩm phù hợp</h3>
      <p>Hiện chưa tìm thấy sản phẩm trong danh mục "{{ categoryParam }}".</p>
      <router-link to="/" class="button">Về trang chủ</router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue'
import { useRoute } from 'vue-router'
import ProductCard from './ProductCard.vue'
import { getProducts } from '../services/productService'

const route = useRoute()
const categoryParam = computed(() => String(route.params.category || '').toLowerCase())
const categoryLabel = computed(() => route.params.category || 'Không rõ')

const allProducts = ref([])
const products = ref([])

const categoryIdMap = {
  cpu: 1,
  ram: 2,
  'ổ cứng': 3,
  vga: 4,
  main: 5,
  'mainboard': 5,
  'nguồn': 6,
  case: 7,
  'tản': 10,
  pc: 11,
}

const categoryMatchers = {
  cpu: (p) => /\bcpu\b|\bintel\b|\bamd\b/.test(p.tensp.toLowerCase()) || /\bcpu\b/.test(p.mota.toLowerCase()),
  ram: (p) => /\bram\b/.test(p.tensp.toLowerCase()) || /\bram\b/.test(p.mota.toLowerCase()),
  'ổ cứng': (p) => /\bssd\b|\bhdd\b|\bổ cứng\b/.test(p.tensp.toLowerCase()) || /\bssd\b|\bhdd\b/.test(p.mota.toLowerCase()),
  vga: (p) => /\bvga\b|\bgeforce\b|\brtx\b|\bcard đồ họa\b/.test(p.tensp.toLowerCase()) || /\bvga\b|\bcard\b/.test(p.mota.toLowerCase()),
  'nguồn': (p) => /\bnguồn\b|\bpower\b/.test(p.tensp.toLowerCase()) || /\bnguồn\b/.test(p.mota.toLowerCase()),
  'tản': (p) => /\btản\b|\bcooler\b/.test(p.tensp.toLowerCase()) || /\btản\b/.test(p.mota.toLowerCase()),
  case: (p) => /\bvỏ\b|\bcase\b/.test(p.tensp.toLowerCase()) || /\bvỏ\b/.test(p.mota.toLowerCase()),
  'thẻ nhớ': (p) => /\bthẻ nhớ\b|\bsd\b|\bmicro sd\b/.test(p.tensp.toLowerCase()) || /\bthẻ nhớ\b/.test(p.mota.toLowerCase()),
  loa: (p) => /\bloa\b/.test(p.tensp.toLowerCase()) || /\bloa\b/.test(p.mota.toLowerCase()),
  micro: (p) => /\bmicro\b|\bmic\b/.test(p.tensp.toLowerCase()) || /\bmicro\b/.test(p.mota.toLowerCase()),
  webcam: (p) => /\bwebcam\b/.test(p.tensp.toLowerCase()) || /\bwebcam\b/.test(p.mota.toLowerCase()),
}

const applyCategoryFilter = () => {
  const category = categoryParam.value
  if (!category) {
    products.value = allProducts.value
    return
  }

  const categoryId = categoryIdMap[category]
  if (categoryId) {
    products.value = allProducts.value.filter((product) => product.category_id === categoryId)
    return
  }

  const matcher = categoryMatchers[category]
  products.value = allProducts.value.filter((product) => {
    if (matcher) {
      return matcher(product)
    }
    return (
      product.tensp.toLowerCase().includes(category) ||
      product.mota.toLowerCase().includes(category)
    )
  })
}

const loadProducts = async () => {
  try {
    const res = await getProducts()
    allProducts.value = res.data
    applyCategoryFilter()
  } catch (err) {
    console.error(err)
  }
}

onMounted(loadProducts)
watch(categoryParam, applyCategoryFilter)
</script>

<style>
.container {
  padding: 24px 40px 40px;
  max-width: 1320px;
  margin: 0 auto;
}

.category-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 28px 32px;
  background: #f8fafc;
  border-radius: 24px;
  margin-bottom: 28px;
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.08);
}

.category-banner .eyebrow {
  display: inline-block;
  text-transform: uppercase;
  letter-spacing: 0.24em;
  color: #0f172a;
  font-size: 0.82rem;
  font-weight: 700;
  margin-bottom: 10px;
}

.category-banner h1 {
  margin: 0;
  font-size: 2.1rem;
  color: #0f172a;
}

.category-banner p {
  margin: 0;
  color: #475569;
}

.back-link,
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px 24px;
  border-radius: 999px;
  background: #22c55e;
  color: #071014;
  font-weight: 700;
  text-decoration: none;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
}

.empty-state {
  padding: 40px;
  text-align: center;
  border-radius: 24px;
  background: #f8fafc;
  color: #475569;
}

.empty-state h3 {
  margin-bottom: 14px;
  color: #0f172a;
}

.empty-state p {
  margin-bottom: 20px;
}
</style>
