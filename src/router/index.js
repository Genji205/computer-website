// Import các hàm tạo router của Vue Router
import { createRouter, createWebHistory } from 'vue-router'

// Import các component (mỗi component tương ứng 1 trang)
import HomeView from '../components/HomeCom.vue'
import ProductDetail from '../components/ProductDetail.vue'
import CategoryCom from '../components/CategoryCom.vue'
import CartView from '../components/CartModal.vue'
import CheckoutView from '../components/Checkout.vue'
import SearchCom from '../components/SearchCom.vue'
import ProductsCom from '../components/ProductsCom.vue'
import OrderHistory from '../components/OrderHistory.vue'

// ======================
// Khai báo danh sách route (định tuyến)
// ======================
const routes = [
  {
    path: '/',              // URL trang chủ
    component: HomeView     // Component sẽ được render
  },
  {
    path: '/product/:id',  // Route động (:id là tham số)
    component: ProductDetail
    // Ví dụ: /product/1 → id = 1
  },
  {
    path: '/category/:category',
    component: CategoryCom,
    props: true
  },
  {
    path: '/cart',         // URL giỏ hàng
    component: CartView,
    props: { fullPage: true }
  },
  {
    path: '/checkout',
    component: CheckoutView
  },
  {
    path: '/products',
    component: ProductsCom
  },
  {
    path: '/search',
    component: SearchCom
  },
  {
    path: '/orders',
    component: OrderHistory
  }
]


// ======================
// Tạo router
// ======================
export default createRouter({
  // Sử dụng history mode (URL đẹp, không có #)
  history: createWebHistory(),

  // Gán danh sách routes vào router
  routes
})