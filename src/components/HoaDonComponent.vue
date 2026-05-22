<template>
  <div class="hoadon-overlay">
    <div class="hoadon-modal" ref="invoiceRef">
      <div class="hoadon-header">
        <h2>Hóa đơn thanh toán</h2>
        <button class="close-btn" @click="onClose">✕</button>
      </div>

      <form class="customer-form" @submit.prevent="onPay">
        <label>
          Họ tên khách hàng
          <input v-model="customer.name" type="text" :readonly="!!user.name" required />
        </label>

        <label>
          Email
          <input v-model="customer.email" type="email" :readonly="!!user.email" required />
        </label>

        <label>
          Số điện thoại
          <input v-model="customer.phone" type="tel" required />
        </label>

        <label>
          Địa chỉ
          <input v-model="customer.address" type="text" required />
        </label>
      </form>

      <div class="cart-summary">
        <h3>Danh sách sản phẩm</h3>
        <table>
          <thead>
            <tr>
              <th>Sản phẩm</th>
              <th>Số lượng</th>
              <th>Đơn giá</th>
              <th>Thành tiền</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in cartItems" :key="item.id">
              <td>{{ item.tensp || item.name }}</td>
              <td>{{ item.quantity }}</td>
              <td>{{ formatPrice(item.gia || item.price) }}</td>
              <td>{{ formatPrice((item.gia || item.price) * item.quantity) }}</td>
            </tr>
          </tbody>
        </table>
        <div class="total-row">Tổng tiền: <strong>{{ formatPrice(totalPrice) }}</strong></div>
      </div>

      <div class="payment-method">
        <h3>Chọn phương thức</h3>
        <label>
          <input type="radio" value="cash" v-model="paymentMethod" /> Tiền mặt
        </label>
        <label>
          <input type="radio" value="bank" v-model="paymentMethod" /> Chuyển khoản
        </label>
      </div>

      <div v-if="paymentMethod === 'bank'" class="qr-code">
        <p>Quét mã QR để thanh toán</p>
        <img :src="qrImage" alt="QR ngân hàng" />
        <p class="qr-amount">Số tiền cần chuyển: <strong>{{ formatPrice(totalPrice) }}</strong></p>
        <div v-if="paymentSuccess" class="success-message">Thanh toán thành công! Đang đóng...</div>
      </div>

      <div class="actions">
        <button class="secondary" type="button" @click="onClose" :disabled="isProcessing">Hủy</button>
        <button class="primary" type="button" @click="onPay" :disabled="isProcessing">
          {{ isProcessing ? 'Đang xử lý...' : 'Xác nhận thanh toán' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, defineEmits, defineProps, ref, watch } from 'vue'
import { useCartStore } from '../stores/cartStore'
import { useToastStore } from '../stores/toastStore'

const toast = useToastStore()

const props = defineProps({
  cartItems: {
    type: Array,
    required: true
  },
  user: {
    type: Object,
    default: () => ({})
  }
})
const emit = defineEmits(['close', 'paid'])

const cart = useCartStore()
const user = computed(() => props.user || {})
const customer = ref({
  name: user.value.name || '',
  email: user.value.email || '',
  phone: user.value.phone || '',
  address: user.value.address || ''
})
const paymentMethod = ref('')
const paymentSuccess = ref(false)
const isProcessing = ref(false)

const totalPrice = computed(() => {
  return props.cartItems.reduce((sum, item) => {
    return sum + ((item.gia || item.price) || 0) * (item.quantity || 1)
  }, 0)
})

const qrImage = computed(() => {
  const bank = 'MB'
  const accountNo = '1133669988'
  const accountName = 'PC STORE'
  const addInfo = 'Thanh toan don hang PC STORE'
  const amount = totalPrice.value
  
  // Tạo link mã QR động từ VietQR API
  return `https://img.vietqr.io/image/VCB-1041233770-compact.png`
})

watch(
  () => props.user,
  (newUser) => {
    const safeUser = newUser || {}
    customer.value = {
      user_id: Number(safeUser.id || 1),
      name: safeUser.name || '',
      email: safeUser.email || '',
      phone: safeUser.phone || '',
      address: safeUser.address || ''
    }
  },
  { immediate: true }
)

function formatPrice(price) {
  return new Intl.NumberFormat('vi-VN').format(price) + 'đ'
}

function onClose() {
  emit('close')
}

async function onPay() {
  if (isProcessing.value) return

  if (!paymentMethod.value) {
    toast.error('Vui lòng chọn phương thức thanh toán')
    return
  }

  if (!customer.value.name || !customer.value.email || !customer.value.phone || !customer.value.address) {
    toast.error('Vui lòng điền đầy đủ thông tin khách hàng')
    return
  }

  isProcessing.value = true

  if (paymentMethod.value === 'bank') {
    paymentSuccess.value = true
    // Giả lập thời gian chờ người dùng chuyển khoản và hệ thống xác nhận (3 giây)
    setTimeout(async () => {
      paymentSuccess.value = false
      
      // Chụp lại thông tin trước khi checkout (vì checkout sẽ xóa giỏ hàng)
      const orderInfo = {
        customer: { ...customer.value },
        items: [...props.cartItems],
        total: totalPrice.value,
        paymentMethod: paymentMethod.value
      }

      const success = await cart.checkout(customer.value, paymentMethod.value, props.cartItems)
      isProcessing.value = false
      if (success) {
        toast.success('Thanh toán thành công! Chuẩn bị xuất hóa đơn.')
        emit('paid', orderInfo)
      } else {
        toast.error('Có lỗi xảy ra khi thanh toán. Vui lòng thử lại.')
      }
    }, 3000)
    return
  }

  // Tiền mặt
  const orderInfo = {
    customer: { ...customer.value },
    items: [...props.cartItems],
    total: totalPrice.value,
    paymentMethod: paymentMethod.value
  }

  const success = await cart.checkout(customer.value, paymentMethod.value, props.cartItems)
  isProcessing.value = false
  if (success) {
    toast.success('Thanh toán thành công! Chuẩn bị xuất hóa đơn.')
    emit('paid', orderInfo)
  } else {
    toast.error('Có lỗi xảy ra khi thanh toán. Vui lòng thử lại.')
  }
}
</script>

<style scoped>
.hoadon-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow-y: auto;
  z-index: 1200;
}

.hoadon-modal {
  width: 95%;
  max-width: 760px;
  max-height: 90vh;
  overflow-y: auto;
  background: #fff;
  color: #111;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.15);
}

.hoadon-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;
}

.hoadon-header h2 {
  margin: 0;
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

.customer-form {
  display: grid;
  gap: 12px;
  margin-bottom: 20px;
}

.customer-form label {
  display: grid;
  gap: 8px;
  font-weight: 600;
}

.customer-form input {
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
}

.customer-form input[readonly] {
  background: #f5f5f5;
  color: #4b5563;
}

.cart-summary {
  margin-bottom: 20px;
}

.cart-summary table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.cart-summary th,
.cart-summary td {
  padding: 10px;
  border: 1px solid #e5e7eb;
  text-align: left;
  word-break: break-word;
}

.total-row {
  margin-top: 12px;
  text-align: right;
  font-size: 16px;
  font-weight: 700;
}

.payment-method {
  display: flex;
  gap: 20px;
  align-items: center;
  margin-bottom: 18px;
}

.payment-method label {
  display: flex;
  gap: 8px;
  align-items: center;
  font-weight: 500;
}

.qr-code {
  display: grid;
  gap: 10px;
  text-align: center;
  justify-items: center;
  margin-bottom: 20px;
}

.qr-code img {
  width: 240px;
  height: 240px;
  object-fit: contain;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}

.qr-amount {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #111;
}

.success-message {
  margin: 0;
  color: #157f20;
  background: #d1fae5;
  border: 1px solid #86efac;
  padding: 10px 14px;
  border-radius: 10px;
  width: 100%;
  max-width: 320px;
  text-align: center;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.primary,
.secondary {
  border: none;
  padding: 12px 18px;
  border-radius: 10px;
  cursor: pointer;
}

.primary {
  background: #16a34a;
  color: white;
}

.secondary {
  background: #e5e7eb;
}

/* --- Styles cho PDF Template --- */
.pdf-template {
  position: absolute;
  top: 0;
  left: 0;
  width: 800px;
  background: white;
  color: #000;
  padding: 40px;
  font-family: Arial, sans-serif;
  box-sizing: border-box;
  opacity: 0;
  pointer-events: none;
  z-index: -1000;
}

.pdf-header {
  display: flex;
  justify-content: space-between;
  border-bottom: 2px solid #000;
  padding-bottom: 20px;
  margin-bottom: 20px;
}

.pdf-company h2 {
  margin: 0 0 5px 0;
  color: #e11d48;
}

.pdf-company p {
  margin: 2px 0;
  font-size: 14px;
}

.pdf-title {
  text-align: right;
}

.pdf-title h1 {
  margin: 0 0 5px 0;
  font-size: 24px;
}

.pdf-title p {
  margin: 2px 0;
  font-size: 14px;
  color: #555;
}

.pdf-customer {
  margin-bottom: 20px;
  line-height: 1.5;
}

.pdf-customer p {
  margin: 4px 0;
  font-size: 15px;
}

.pdf-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 20px;
}

.pdf-table th, .pdf-table td {
  border: 1px solid #000;
  padding: 10px;
  text-align: left;
  font-size: 14px;
}

.pdf-table th {
  background: #f0f0f0;
  font-weight: bold;
}

.pdf-total {
  text-align: right;
  font-size: 18px;
  margin-bottom: 40px;
}

.total-amount {
  color: #e11d48;
  font-weight: bold;
}

.pdf-signatures {
  display: flex;
  justify-content: space-around;
  margin-top: 30px;
}

.sig-box {
  text-align: center;
}

.sig-note {
  font-size: 12px;
  font-style: italic;
  color: #666;
}

.stamp {
  margin-top: 60px;
  font-weight: bold;
  color: #e11d48;
  border: 2px dashed #e11d48;
  display: inline-block;
  padding: 10px 20px;
  transform: rotate(-10deg);
  opacity: 0.5;
}
</style>
