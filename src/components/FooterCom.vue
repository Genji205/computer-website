<template>
  <footer class="footer">
    <div class="footer-container">
      <div class="footer-brand">
        <div class="brand-title">
          <span class="brand-icon">🖥️</span>
          <div>
            <h3>PC Store</h3>
            <p>Chuyên cung cấp linh kiện máy tính chính hãng, bảo hành uy tín.</p>
          </div>
        </div>
        <p class="brand-description">
          Từ bo mạch chủ, card đồ họa đến bàn phím cơ và phụ kiện gaming, chúng tôi mang đến giải pháp hoàn hảo cho mọi cấu hình.
        </p>
        <div class="brand-meta">
          <span>Giờ mở cửa: 8:00 - 20:00</span>
          <span>Địa chỉ: 123 Lê Lợi, Quận 1, TP.HCM</span>
        </div>
      </div>

      <div class="col">
        <h4>Liên kết nhanh</h4>
        <a href="#home">Trang chủ</a>
        <a href="#products">Sản phẩm</a>
        <a href="#cart">Giỏ hàng</a>
        <a href="#about">Về chúng tôi</a>
      </div>

      <div class="col">
        <h4>Dịch vụ</h4>
        <a href="#support">Hỗ trợ kỹ thuật</a>
        <a href="#warranty">Chính sách bảo hành</a>
        <a href="#shipping">Giao hàng nhanh</a>
        <a href="#payment">Thanh toán an toàn</a>
      </div>

      <div class="col">
        <h4>Liên hệ</h4>
        <p><strong>Email:</strong> pcstore@gmail.com</p>
        <p><strong>Hotline:</strong> 0123 456 789</p>
        <div class="social-links">
          <a href="#">Facebook</a>
          <a href="#">Instagram</a>
          <a href="#">YouTube</a>
        </div>
      </div>
    </div>

    <div class="bottom">
      <div class="copyright">
        © 2026 PC Store. All rights reserved.
      </div>
      <div class="payment-note">
        Thanh toán an toàn với Visa, Mastercard, Momo.
      </div>
    </div>
  </footer>
</template>

<style>
.footer {
  background: linear-gradient(180deg, #09101f 0%, #050814 100%);
  color: #ecf0ff;
  margin-top: 50px;
  border-top: 4px solid #1f2937;
}

.footer-container {
  display: grid;
  grid-template-columns: minmax(200px, 1.5fr) repeat(3, minmax(160px, 1fr));
  gap: 32px;
  max-width: 1320px;
  width: min(1320px, 100%);
  margin: 0 auto;
  padding: 48px 40px 24px;
}

.footer-brand {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.brand-title {
  display: flex;
  align-items: center;
  gap: 14px;
}

.brand-icon {
  display: inline-flex;
  width: 44px;
  height: 44px;
  justify-content: center;
  align-items: center;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  font-size: 1.25rem;
}

.footer-brand h3,
.col h4 {
  margin: 0 0 12px;
  font-size: 1.1rem;
  letter-spacing: 0.02em;
}

.footer-brand p,
.col p,
.col a,
.brand-meta span {
  margin: 0;
  color: #cbd5e1;
  line-height: 1.75;
}

.brand-description {
  max-width: 380px;
}

.brand-meta {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 0.95rem;
}

.col {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.col a {
  color: #cbd5e1;
  text-decoration: none;
  transition: color 0.2s ease, transform 0.2s ease;
}

.col a:hover {
  color: #7dd3fc;
  transform: translateX(2px);
}

.col p strong {
  color: #ffffff;
}

.social-links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 6px;
}

.social-links a {
  display: inline-flex;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 999px;
  font-size: 0.95rem;
  color: #e2e8f0;
}

.social-links a:hover {
  background: rgba(125, 211, 252, 0.15);
  color: #7dd3fc;
}

.bottom {
  max-width: 1320px;
  width: min(1320px, 100%);
  margin: 0 auto;
  padding: 18px 40px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  border-top: 1px solid rgba(148, 163, 184, 0.12);
}

.bottom div {
  font-size: 0.95rem;
  color: #94a3b8;
}

.payment-note {
  text-align: right;
}

@media (max-width: 900px) {
  .footer-container {
    grid-template-columns: 1fr 1fr;
    padding: 36px 24px 20px;
  }

  .footer-brand {
    grid-column: span 2;
  }

  .bottom {
    flex-direction: column;
    align-items: flex-start;
    text-align: left;
  }

  .payment-note {
    text-align: left;
  }
}

@media (max-width: 620px) {
  .footer-container {
    grid-template-columns: 1fr;
  }

  .footer-brand {
    max-width: 100%;
  }
}
</style>