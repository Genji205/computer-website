<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { getProducts } from '../services/productService'
import ProductCard from './ProductCard.vue'

const route = useRoute()

const products = ref([])
const results = ref([])

const search = async () => {
  const keyword = route.query.q?.toLowerCase() || ''

  const res = await getProducts()
  products.value = res.data

  results.value = products.value.filter(p =>
    p.tensp.toLowerCase().includes(keyword) || 
    (p.mota && p.mota.toLowerCase().includes(keyword))
  )
}

onMounted(search)

// nếu search lần nữa không reload trang
watch(() => route.query.q, search)
</script>

<template>
  <div class="search-page">
    <div class="search-header">
      <h2>Kết quả tìm kiếm cho: "{{ route.query.q }}"</h2>
      <p>Tìm thấy {{ results.length }} sản phẩm</p>
    </div>

    <div v-if="results.length === 0" class="no-results">
      Không tìm thấy sản phẩm nào phù hợp với từ khóa của bạn.
    </div>

    <div class="grid" v-else>
      <ProductCard
        v-for="product in results"
        :key="product.id"
        :product="product"
      />
    </div>
  </div>
</template>

<style scoped>
.search-page {
  padding: 40px 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.search-header {
  text-align: center;
  margin-bottom: 40px;
}

.search-header h2 {
  color: #0f172a;
  font-size: 2rem;
  margin-bottom: 10px;
}

.search-header p {
  color: #64748b;
  font-size: 1.1rem;
}

.no-results {
  text-align: center;
  color: #64748b;
  font-size: 1.2rem;
  margin-top: 60px;
  padding: 40px;
  background: #f8fafc;
  border-radius: 12px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 30px;
}
</style>