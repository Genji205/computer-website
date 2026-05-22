<template>
  <div v-if="show" class="modal-overlay" @click="closeModal">
    <div class="modal-content" @click.stop>
      <button class="close-btn" @click="closeModal">✕</button>
      <h2>Đăng nhập</h2>

      <div class="alert" v-if="errorMessage">{{ errorMessage }}</div>

      <form @submit.prevent="handleLogin" class="auth-form">
        <label>
          Email
          <input v-model="form.email" type="email" required />
        </label>

        <label>
          Mật khẩu
          <input v-model="form.password" type="password" required />
        </label>

        <button class="primary-btn" type="submit">Đăng nhập</button>
      </form>

      <p class="switch-line">
        Chưa có tài khoản?
        <button class="link-btn" type="button" @click="switchToRegister">
          Đăng ký ngay
        </button>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { defineProps, defineEmits } from 'vue'
import { useAuthStore } from '../stores/authStore'

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  }
})
const emit = defineEmits(['close', 'switchToRegister'])
const authStore = useAuthStore()

const form = ref({
  email: '',
  password: ''
})
const errorMessage = ref('')

function closeModal() {
  errorMessage.value = ''
  form.value = { email: '', password: '' }
  emit('close')
}

async function handleLogin() {
  errorMessage.value = ''

  if (!form.value.email || !form.value.password) {
    errorMessage.value = 'Vui lòng nhập email và mật khẩu.'
    return
  }

  try {
    await authStore.login(form.value)
    closeModal()
    alert('Đăng nhập thành công')
  } catch (error) {
    errorMessage.value = error.message || 'Đăng nhập thất bại'
  }
}

function switchToRegister() {
  errorMessage.value = ''
  emit('switchToRegister')
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1100;
}

.modal-content {
  width: min(420px, 95%);
  background: #fff;
  color: #111;
  border-radius: 18px;
  padding: 28px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.18);
  position: relative;
}

.close-btn {
  position: absolute;
  top: 16px;
  right: 16px;
  border: none;
  background: rgba(255, 255, 255, 0.9);
  color: #111;
  font-size: 20px;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
  z-index: 20;
}

.close-btn:hover {
  background: #f8fafc;
}

h2 {
  margin: 0 0 18px;
  font-size: 24px;
  color: #0f172a;
}

.alert {
  background: #fee2e2;
  color: #9b1c1c;
  border-radius: 12px;
  padding: 12px 14px;
  margin-bottom: 18px;
}

.auth-form {
  display: grid;
  gap: 14px;
  max-width: 360px;
  margin: 0 auto;
}

.auth-form label {
  display: grid;
  gap: 8px;
  font-weight: 600;
}

.auth-form input {
  width: 100%;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid #d1d5db;
  outline: none;
  box-sizing: border-box;
}

.primary-btn {
  width: 100%;
  padding: 12px 16px;
  border: none;
  border-radius: 12px;
  background: #16a34a;
  color: white;
  cursor: pointer;
  font-weight: 700;
}

.switch-line {
  margin-top: 18px;
  font-size: 14px;
}

.link-btn {
  border: none;
  background: none;
  color: #2563eb;
  cursor: pointer;
  font-weight: 700;
}
</style>
