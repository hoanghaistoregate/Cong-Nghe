function napSelectSoSanh() {
  const sel = document.getElementById("quickAddCompare");
  if (!sel) return;
  KHO_SAN_PHAM.forEach((sp) => {
    const opt = document.createElement("option");
    opt.value = sp.id;
    opt.textContent = `${sp.ten} (${dinhDangVND(sp.giaThamKhao)})`;
    sel.appendChild(opt);
  });

  sel.addEventListener("change", (e) => {
    const id = Number(e.target.value);
    if (!id) return;
    batTatSoSanh(id, false);
    e.target.value = "";
    renderBangSoSanh();
  });
}

function renderBangSoSanh() {
  const wrap = document.getElementById("compareTableWrap");
  if (!wrap) return;

  capNhatSoLuongSoSanh();
  const items = danhSachSoSanh
    .map((id) => KHO_SAN_PHAM.find((sp) => sp.id === id))
    .filter(Boolean);

  if (items.length === 0) {
    wrap.innerHTML = `
      <div class="empty-state" style="padding:48px 20px;">
        <div style="font-size:2.4rem;color:var(--neon-cyan);margin-bottom:12px;">
          <i class="fa-solid fa-scale-balanced"></i>
        </div>
        <h3 style="margin-bottom:8px;">Chưa có sản phẩm nào trong bảng so sánh</h3>
        <p style="margin-bottom:20px;">Chọn thiết bị từ ô thả xuống phía trên hoặc bấm biểu tượng so sánh trên bất kỳ thẻ sản phẩm nào.</p>
        <a href="san-pham.html" class="btn btn-primary">Khám phá danh mục sản phẩm</a>
      </div>
    `;
    return;
  }

  wrap.innerHTML = `
    <table class="compare-table">
      <tbody>
        <tr>
          <th>Sản phẩm</th>
          ${items
            .map(
              (sp) => `
            <td>
              <div style="height:110px;margin-bottom:8px;">${anhSanPham(sp)}</div>
              <a href="chi-tiet-san-pham.html?id=${sp.id}" style="font-weight:700;display:block;margin-bottom:8px;">${sp.ten}</a>
              <button class="btn btn-ghost btn-sm" onclick="batTatSoSanh(${sp.id}, false); renderBangSoSanh();">
                <i class="fa-solid fa-xmark"></i> Gỡ bỏ
              </button>
            </td>
          `
            )
            .join("")}
        </tr>
        <tr>
          <th>Thương hiệu</th>
          ${items.map((sp) => `<td>${sp.thuongHieu}</td>`).join("")}
        </tr>
        <tr>
          <th>Danh mục</th>
          ${items.map((sp) => `<td>${sp.danhMuc}</td>`).join("")}
        </tr>
        <tr>
          <th>Giá tham khảo</th>
          ${items.map((sp) => `<td class="price-ref">${dinhDangVND(sp.giaThamKhao)}</td>`).join("")}
        </tr>
        <tr>
          <th>Đánh giá</th>
          ${items.map((sp) => `<td>★ ${sp.danhGia} (${sp.luotQuanTam} quan tâm)</td>`).join("")}
        </tr>
        <tr>
          <th>Thông số chính</th>
          ${items.map((sp) => `<td>${sp.thongSoNgan}</td>`).join("")}
        </tr>
        <tr>
          <th>Màu sắc</th>
          ${items.map((sp) => `<td>${sp.mauSac.join(", ")}</td>`).join("")}
        </tr>
      </tbody>
    </table>
  `;
}

document.addEventListener("DOMContentLoaded", () => {
  napSelectSoSanh();
  renderBangSoSanh();

  document.getElementById("clearCompareBtn")?.addEventListener("click", () => {
    xoaTatCaSoSanh();
    renderBangSoSanh();
  });
});