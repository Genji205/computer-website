<template>
  <div class="invoice-overlay">
    <div class="invoice-modal">
      <div class="invoice-actions">
        <h2>Hoàn tất đơn hàng</h2>
        <div>
          <button class="secondary" type="button" @click="exportPdf">Xuất PDF</button>
          <button class="primary" type="button" @click="onClose">Đóng</button>
        </div>
      </div>

      <div class="pdf-container" ref="pdfTemplateRef">
        <div class="pdf-header">
          <div class="pdf-company">
            <h2>PC STORE</h2>
            <p>Địa chỉ: 123 Đường Công Nghệ, Quận 1, TP.HCM</p>
            <p>Điện thoại: 0123.456.789 | Email: lienhe@pcstore.vn</p>
          </div>
          <div class="pdf-title">
            <h1>HÓA ĐƠN BÁN HÀNG</h1>
            <p>Mã HĐ: HD{{ orderData.orderId || Date.now().toString().slice(-6) }}</p>
            <p>Ngày: {{ new Date().toLocaleDateString('vi-VN') }}</p>
          </div>
        </div>

        <div class="pdf-customer">
          <p><strong>Khách hàng:</strong> {{ orderData.customer.name || 'Khách lẻ' }}</p>
          <p><strong>Điện thoại:</strong> {{ orderData.customer.phone }}</p>
          <p><strong>Email:</strong> {{ orderData.customer.email }}</p>
          <p><strong>Địa chỉ:</strong> {{ orderData.customer.address }}</p>
        </div>

        <table class="pdf-table">
          <thead>
            <tr>
              <th>STT</th>
              <th>Sản phẩm</th>
              <th>SL</th>
              <th>Đơn giá</th>
              <th>Thành tiền</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in orderData.items" :key="index">
              <td>{{ index + 1 }}</td>
              <td>{{ item.tensp || item.name || item.product_name || 'Sản phẩm' }}</td>
              <td>{{ item.quantity }}</td>
              <td>{{ formatPrice(item.gia || item.price) }}</td>
              <td>{{ formatPrice((item.gia || item.price) * item.quantity) }}</td>
            </tr>
          </tbody>
        </table>

        <div class="pdf-total">
          <p><strong>Tổng tiền thanh toán:</strong> <span class="total-amount">{{ formatPrice(orderData.total) }}</span></p>
        </div>

        <div class="pdf-signatures">
          <div class="sig-box">
            <p><strong>Người mua hàng</strong></p>
            <p class="sig-note">(Ký, ghi rõ họ tên)</p>
          </div>
          <div class="sig-box">
            <p><strong>Người bán hàng</strong></p>
            <p class="sig-note">(Ký, ghi rõ họ tên)</p>
            <div class="stamp">PC STORE</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, defineProps, defineEmits } from 'vue'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

const props = defineProps({
  orderData: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close'])
const pdfTemplateRef = ref(null)

function formatPrice(price) {
  return new Intl.NumberFormat('vi-VN').format(price) + 'đ'
}

async function exportPdf() {
  if (!pdfTemplateRef.value) {
    alert('Không tìm thấy nội dung hóa đơn để xuất PDF.')
    return
  }

  try {
    const canvas = await html2canvas(pdfTemplateRef.value, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff'
    })

    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF('p', 'mm', 'a4')
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const imgProps = pdf.getImageProperties(imgData)
    const pdfWidth = pageWidth
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width
    let heightLeft = pdfHeight
    let position = 0

    pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight)
    heightLeft -= pageHeight

    while (heightLeft > 0) {
      position = heightLeft - pdfHeight
      pdf.addPage()
      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight)
      heightLeft -= pageHeight
    }

    const fileName = `HoaDon-${new Date().toISOString().slice(0, 10)}.pdf`
    pdf.save(fileName)
  } catch (error) {
    console.error(error)
    alert('Không thể xuất file PDF. Vui lòng thử lại.')
  }
}

function onClose() {
  emit('close')
}
</script>

<style scoped>
.invoice-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1300;
  padding: 20px;
}

.invoice-modal {
  background: #f1f5f9;
  width: 100%;
  max-width: 860px;
  max-height: 95vh;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
}

.invoice-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 30px;
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
}

.invoice-actions h2 {
  margin: 0;
  font-size: 1.25rem;
  color: #0f172a;
}

.invoice-actions button {
  margin-left: 10px;
}

.primary,
.secondary {
  border: none;
  padding: 10px 16px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
}

.primary {
  background: #16a34a;
  color: white;
}

.secondary {
  background: #e5e7eb;
  color: #111;
}

/* Container hóa đơn có thể scroll và giống tờ giấy thật */
.pdf-container {
  flex: 1;
  overflow-y: auto;
  background: white;
  margin: 20px auto;
  width: 800px;
  max-width: 100%;
  padding: 40px;
  box-sizing: border-box;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  color: #000;
  font-family: Arial, sans-serif;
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
  padding-bottom: 40px;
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
