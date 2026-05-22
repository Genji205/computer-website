import { defineStore } from 'pinia'
import axios from 'axios'

const API = 'http://localhost:3000/cart'

export const useCartStore = defineStore('cart', {
  state: () => ({
    cartItems: []
  }),

  actions: {
    async fetchCart() {
      const res = await axios.get(API)
      this.cartItems = res.data
    },

    async addToCart(product) {
      try {
        // 🔍 kiểm tra sản phẩm đã có chưa
        const existItem = this.cartItems.find(
          item => item.product_id === product.id
        )

        if (!existItem) {
          // ➕ thêm mới
          const cartItem = {
            product_id: product.id,
            tensp: product.tensp,
            gia: product.gia,
            hinh: product.hinh,
            quantity: 1
          }

          await axios.post(API, cartItem)
        } else {
          // 🔄 tăng số lượng
          existItem.quantity += 1

          await axios.put(`${API}/${existItem.id}`, existItem)
        }

        // 🔄 reload lại giỏ hàng
        await this.fetchCart()

      } catch (error) {
        console.error('Lỗi thêm giỏ hàng:', error)
      }
    },

    async removeItem(item) {
      try {
        // nếu số lượng > 1 → giảm 1
        if (item.quantity > 1) {
          item.quantity -= 1

          await axios.put(
            `http://localhost:3000/cart/${item.id}`,
            item
          )
        } else {
          // nếu chỉ còn 1 → xóa luôn
          await axios.delete(
            `http://localhost:3000/cart/${item.id}`
          )
        }

        // cập nhật lại giỏ hàng
        await this.fetchCart()

      } catch (error) {
        console.error('Lỗi khi xóa sản phẩm:', error)
      }
    },

    async checkout(customerInfo, paymentMethod, itemsToCheckout) {
      try {
        if (!itemsToCheckout || itemsToCheckout.length === 0) return false;

        // 1. Tạo đơn hàng
        const orderData = {
          user_id: Number(customerInfo.user_id || 1),
          customer_name: customerInfo.name,
          customer_phone: customerInfo.phone,
          customer_email: customerInfo.email,
          customer_address: customerInfo.address,
          total: itemsToCheckout.reduce((sum, item) => sum + (item.gia || item.price) * item.quantity, 0),
          trangthai: 'Đã thanh toán',
          ngayhd: new Date().toISOString(),
          payment_method: paymentMethod
        }
        
        const orderRes = await axios.post('http://localhost:3000/orders', orderData)
        const orderId = orderRes.data.id

        // 2. Thêm chi tiết đơn hàng, trừ tồn kho và xóa giỏ hàng
        for (const item of itemsToCheckout) {
          // Chi tiết đơn
          await axios.post('http://localhost:3000/order_details', {
            order_id: orderId,
            product_id: item.product_id || item.id, // Fallback nếu từ Mua ngay
            soluong: item.quantity,
            price: item.gia || item.price
          })

          // Lấy tồn kho hiện tại từ db để trừ cho chính xác
          const productId = item.product_id || item.id
          try {
            const prodRes = await axios.get(`http://localhost:3000/products/${productId}`)
            const currentTonKho = prodRes.data.tonkho || 0
            const newTonKho = currentTonKho - item.quantity
            
            await axios.patch(`http://localhost:3000/products/${productId}`, {
              tonkho: newTonKho >= 0 ? newTonKho : 0
            })
          } catch (e) {
            console.error('Lỗi khi cập nhật tồn kho cho sản phẩm', productId, e)
          }

          // Xóa khỏi giỏ hàng DB nếu là item trong giỏ (không phải temp)
          if (item.id && !item.isTemp) {
            try {
              await axios.delete(`http://localhost:3000/cart/${item.id}`)
            } catch (e) {
              console.log('Bỏ qua xóa item temp', e)
            }
          }
        }

        // 3. Xóa giỏ hàng local nếu thanh toán nguyên giỏ
        await this.fetchCart()
        return true
      } catch (error) {
        console.error('Lỗi khi thanh toán:', error)
        return false
      }
    }
  }
})