function laySanPhamTheoQuery() {
  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get("id"));
  return KHO_SAN_PHAM.find((item) => item.id === id) || KHO_SAN_PHAM[0];
}

function renderChiTietSanPham() {
  const sp = laySanPhamTheoQuery();
  const container = document.getElementById("detailContainer");
  const bcName = document.getElementById("bcName");
  if (!sp || !container) return;

  document.title = `${sp.ten} — VIBE.TECH`;
  if (bcName) bcName.textContent = sp.ten;

  const dangSoSanh = danhSachSoSanh.includes(sp.id);

  container.innerHTML = `
    <div class="detail-stage">
      ${anhSanPham(sp)}
    </div>
    <div>
      <div class="product-top" style="margin-bottom:10px;">
        <span class="tag-badge">${sp.nhan}</span>
        <span class="product-spec">★ ${sp.danhGia} • ${sp.luotQuanTam} lượt quan tâm</span>
      </div>
      <div class="product-brand">${sp.thuongHieu} • ${sp.danhMuc}</div>
      <h1 style="font-size:1.85rem;margin:6px 0 10px;">${sp.ten}</h1>
      <p style="color:var(--text-muted);">${sp.moTaChiTiet}</p>
      <div class="price-ref" style="font-size:1.35rem;margin-top:14px;">Giá tham khảo: ${dinhDangVND(sp.giaThamKhao)}</div>

      <ul class="spec-list">
        ${sp.thongSoChiTiet.map((s) => `<li><i class="fa-solid fa-circle-check"></i><span>${s}</span></li>`).join("")}
      </ul>

      <div>
        <strong style="font-size:0.9rem;">Màu sắc giới thiệu:</strong>
        <div class="color-pills">
          ${sp.mauSac.map((m, idx) => `<button type="button" class="color-pill ${idx === 0 ? "active" : ""}">${m}</button>`).join("")}
        </div>
      </div>

      <div class="detail-actions">
        <button class="btn btn-primary" onclick="batTatSoSanh(${sp.id}); renderChiTietSanPham();">
          <i class="fa-solid fa-scale-balanced"></i>
          <span>${dangSoSanh ? "Đang có trong so sánh" : "Thêm vào so sánh"}</span>
        </button>
        <a href="lien-he.html?san-pham=${encodeURIComponent(sp.ten)}" class="btn btn-ghost">
          <i class="fa-regular fa-message"></i>
          <span>Hỏi tư vấn mẫu này</span>
        </a>
      </div>
    </div>
  `;

  container.querySelectorAll(".color-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      container.querySelectorAll(".color-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
    });
  });

  const related = KHO_SAN_PHAM.filter((item) => item.danhMuc === sp.danhMuc && item.id !== sp.id).slice(0, 4);
  const relGrid = document.getElementById("relatedGrid");
  if (relGrid) {
    relGrid.innerHTML = related
      .map(
        (item) => `
        <article class="product-card glass">
          <div class="product-top">
            <span class="tag-badge">${item.nhan}</span>
            <span class="product-spec">★ ${item.danhGia}</span>
          </div>
          <a href="chi-tiet-san-pham.html?id=${item.id}" class="product-visual">
            ${anhSanPham(item)}
          </a>
          <div>
            <div class="product-brand">${item.thuongHieu}</div>
            <a href="chi-tiet-san-pham.html?id=${item.id}" class="product-title" style="display:block;">${item.ten}</a>
          </div>
          <div class="price-ref">${dinhDangVND(item.giaThamKhao)}</div>
        </article>
      `
      )
      .join("");
  }
}

document.addEventListener("DOMContentLoaded", renderChiTietSanPham);