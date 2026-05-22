<template>
  <div class="order-history-container">
    <h1>Lịch sử đơn hàng</h1>
    
    <div v-if="loading" class="loading">Đang tải dữ liệu...</div>
    <div v-else-if="orders.length === 0" class="empty">
      <p>Bạn chưa có đơn hàng nào.</p>
      <router-link to="/products" class="btn-shop">Mua sắm ngay</router-link>
    </div>
    
    <div v-else class="orders-list">
      <div v-for="order in sortedOrders" :key="order.id" class="order-card">
        <div class="order-header">
          <div>
            <span class="order-id">Mã đơn: #{{ order.id }}</span>
            <span class="order-date">{{ formatDate(order.ngayhd) }}</span>
          </div>
          <span :class="['status', statusClass(order.trangthai)]">{{ order.trangthai }}</span>
        </div>
        
        <div class="order-body">
          <div class="customer-info">
            <p><strong>Người nhận:</strong> {{ order.customer_name }}</p>
            <p><strong>SĐT:</strong> {{ order.customer_phone }}</p>
            <p><strong>Địa chỉ:</strong> {{ order.customer_address }}</p>
            <p><strong>Phương thức:</strong> {{ order.payment_method === 'bank' ? 'Chuyển khoản' : 'Tiền mặt' }}</p>
          </div>
          
          <div class="order-total">
            <p>Tổng tiền</p>
            <p class="total-amount">{{ formatPrice(order.total) }}</p>
          </div>
        </div>
        
        <div class="order-footer">
          <button class="btn-view" @click="viewInvoice(order)">Xem hóa đơn</button>
        </div>
      </div>
    </div>
    
    <InvoiceExportModal
      v-if="showInvoice"
      :order-data="selectedOrder"
      @close="showInvoice = false"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import axios from 'axios'
import { useAuthStore } from '../stores/authStore'
import InvoiceExportModal from './InvoiceExportModal.vue'

const authStore = useAuthStore()
const route = useRoute()
const orders = ref([])
const loading = ref(true)

const showInvoice = ref(false)
const selectedOrder = ref(null)

const fetchOrders = async () => {
  if (!authStore.user) {
    loading.value = false
    return
  }
  
  loading.value = true
  try {
    // Lấy user_id, nếu user cũ chưa có id trong localstorage thì mặc định là 1
    const userId = Number(authStore.user.id || 1)
    
    // Chỉ lấy các đơn hàng của user đang đăng nhập
    const res = await axios.get(`http://localhost:3000/orders?user_id=${userId}`, {
      headers: { 'Cache-Control': 'no-cache' }
    })
    orders.value = res.data
  } catch (error) {
    console.error('Lỗi khi lấy đơn hàng:', error)
  } finally {
    loading.value = false
  }
}

onMounted(fetchOrders)

// Refresh orders if route changes or if auth state updates
watch(
  () => route.fullPath,
  () => {
    if (route.path === '/orders') {
      fetchOrders()
    }
  }
)

watch(
  () => authStore.user,
  (user) => {
    if (route.path === '/orders' && user) {
      fetchOrders()
    }
  }
)

const sortedOrders = computed(() => {
  return [...orders.value].sort((a, b) => new Date(b.ngayhd) - new Date(a.ngayhd))
})

function formatPrice(price) {
  return new Intl.NumberFormat('vi-VN').format(price) + 'đ'
}

function formatDate(dateString) {
  const d = new Date(dateString)
  if (isNaN(d.getTime())) return dateString
  return d.toLocaleDateString('vi-VN') + ' ' + d.toLocaleTimeString('vi-VN')
}

function statusClass(status) {
  if (status === 'Đã thanh toán') return 'status-success'
  if (status === 'Đang xử lý') return 'status-warning'
  if (status === 'Đã hủy') return 'status-danger'
  return 'status-default'
}

async function viewInvoice(order) {
  // Lấy chi tiết đơn hàng
  try {
    const res = await axios.get(`http://localhost:3000/order_details?order_id=${order.id}`)
    const items = await Promise.all(res.data.map(async (d) => {
      let product = d.product
      if (!product) {
        const productId = d.product_id || d.productId
        if (productId) {
          try {
            const prodRes = await axios.get(`http://localhost:3000/products/${productId}`)
            product = prodRes.data
          } catch (err) {
            console.warn('Không thể tải sản phẩm cho hóa đơn:', productId, err)
          }
        }
      }

      return {
        tensp: product?.tensp || product?.name || d.product_name || d.name || 'Sản phẩm',
        quantity: d.soluong || d.quantity || 1,
        price: d.price ?? product?.gia ?? 0
      }
    }))
    
    selectedOrder.value = {
      customer: {
        name: order.customer_name,
        phone: order.customer_phone,
        email: order.customer_email,
        address: order.customer_address
      },
      items: items,
      total: order.total,
      paymentMethod: order.payment_method
    }
    showInvoice.value = true
  } catch (e) {
    console.error('Lỗi lấy chi tiết đơn', e)
  }
}
</script>

<style scoped>
.order-history-container {
  max-width: 900px;
  margin: 40px auto;
  padding: 0 20px;
}

h1 {
  font-size: 2rem;
  color: #0f172a;
  margin-bottom: 30px;
}

.empty {
  text-align: center;
  padding: 50px 0;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.05);
}

.btn-shop {
  display: inline-block;
  margin-top: 15px;
  padding: 10px 20px;
  background: #2563eb;
  color: white;
  text-decoration: none;
  border-radius: 8px;
  font-weight: bold;
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.order-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.05);
  border: 1px solid #f1f5f9;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 16px;
  margin-bottom: 16px;
}

.order-id {
  font-weight: bold;
  font-size: 1.1rem;
  margin-right: 15px;
}

.order-date {
  color: #64748b;
  font-size: 0.9rem;
}

.status {
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: bold;
}

.status-success { background: #dcfce7; color: #166534; }
.status-warning { background: #fef08a; color: #854d0e; }
.status-danger { background: #fee2e2; color: #991b1b; }
.status-default { background: #f1f5f9; color: #475569; }

.order-body {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}

.customer-info p {
  margin: 5px 0;
  color: #334155;
}

.order-total {
  text-align: right;
}

.total-amount {
  font-size: 1.5rem;
  font-weight: bold;
  color: #e11d48;
  margin-top: 5px;
}

.order-footer {
  display: flex;
  justify-content: flex-end;
}

.btn-view {
  background: #2563eb;
  border: 1px solid #2563eb;
  color: white;
  padding: 10px 18px;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 700;
  transition: transform 0.2s, background 0.2s;
}

.btn-view:hover {
  background: #1d4ed8;
  transform: translateY(-1px);
}
</style>
