import api from './api'

// lấy giỏ hàng
export const getCart = () => {
  return api.get('/cart')
}

// thêm vào giỏ
export const addToCartAPI = (item) => {
  return api.post('/cart', item)
}

// xóa
export const removeCart = (id) => {
  return api.delete(`/cart/${id}`)
}