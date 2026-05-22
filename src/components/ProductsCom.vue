<template>
  <div class="products-page">
    <div class="products-header">
      <div>
        <span class="section-label">Toàn bộ sản phẩm</span>
        <h2>Danh sách linh kiện</h2>
      </div>
      <p>Khám phá toàn bộ sản phẩm hiện có, bao gồm CPU, VGA, mainboard, RAM, SSD và nhiều phụ kiện khác.</p>
    </div>

    <div class="grid">
      <ProductCard
        v-for="product in products"
        :key="product.id"
        :product="product"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getProducts } from '../services/productService'
import ProductCard from './ProductCard.vue'

const products = ref([])

onMounted(async () => {
  try {
    const res = await getProducts()
    products.value = res.data
  } catch (err) {
    console.error(err)
  }
})
</script>

<style>
.products-page {
  padding: 24px 40px 40px;
  max-width: 1320px;
  margin: 0 auto;
}

.products-header {
  display: grid;
  gap: 10px;
  margin-bottom: 28px;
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

@media (max-width: 720px) {
  .products-page {
    padding: 20px 18px 30px;
  }
}
</style>
