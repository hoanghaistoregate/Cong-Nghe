const THEME_KEY = "vibe_tech_showcase_theme";
const COMPARE_KEY = "vibe_tech_compare_ids";

let danhSachSoSanh = JSON.parse(localStorage.getItem(COMPARE_KEY) || "[]");
let sanPhamVuaChonSoSanh = null;

function dinhDangVND(soTien) {
  return Number(soTien || 0).toLocaleString("vi-VN") + "đ";
}

function debounce(fn, cho = 180) {
  let id;
  return (...args) => {
    clearTimeout(id);
    id = setTimeout(() => fn(...args), cho);
  };
}

function laTrangConTrongThuMucHtml() {
  return window.location.pathname.toLowerCase().includes("/html/");
}

function duongDanTrang(tenFileHtml) {
  return laTrangConTrongThuMucHtml() ? tenFileHtml : `html/${tenFileHtml}`;
}

/**
 * Hiển thị thông báo Toast chuyên nghiệp
 * @param {string} noiDung - Mô tả chi tiết
 * @param {"info"|"remove"|"warn"} loai - Loại thông báo
 * @param {string} tieuDeTuyChon - Tiêu đề ngắn gọn
 */
function hienThongBao(noiDung, loai = "info", tieuDeTuyChon = "") {
  const hop = document.getElementById("toastContainer");
  if (!hop) return;

  const cauHinh = {
    info: {
      icon: "fa-circle-check",
      title: tieuDeTuyChon || "Cập nhật thành công",
      cls: ""
    },
    remove: {
      icon: "fa-trash-can",
      title: tieuDeTuyChon || "Đã gỡ khỏi danh sách",
      cls: "toast-remove"
    },
    warn: {
      icon: "fa-circle-exclamation",
      title: tieuDeTuyChon || "Giới hạn so sánh",
      cls: "toast-warn"
    }
  }[loai] || {
    icon: "fa-circle-info",
    title: tieuDeTuyChon || "Thông báo hệ thống",
    cls: ""
  };

  const el = document.createElement("div");
  el.className = `toast ${cauHinh.cls}`;
  el.innerHTML = `
    <div class="toast-icon"><i class="fa-solid ${cauHinh.icon}"></i></div>
    <div class="toast-content">
      <div class="toast-title">${cauHinh.title}</div>
      <div class="toast-desc">${noiDung}</div>
    </div>
    <button class="toast-close" aria-label="Đóng thông báo"><i class="fa-solid fa-xmark"></i></button>
    <div class="toast-progress"></div>
  `;

  el.querySelector(".toast-close")?.addEventListener("click", () => el.remove());
  hop.appendChild(el);
  setTimeout(() => el.remove(), 2800);
}

function apDungCheDoGiaoDien(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const icon = document.querySelector("#themeToggle i");
  if (icon) {
    icon.className = theme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon";
  }
}

function khoiTaoCheDoGiaoDien() {
  const saved = localStorage.getItem(THEME_KEY) || "dark";
  apDungCheDoGiaoDien(saved);

  document.getElementById("themeToggle")?.addEventListener("click", () => {
    const hienTai = document.documentElement.getAttribute("data-theme");
    const tiepTheo = hienTai === "dark" ? "light" : "dark";
    apDungCheDoGiaoDien(tiepTheo);
    localStorage.setItem(THEME_KEY, tiepTheo);
  });
}

function luuVaDongBoSoSanh() {
  localStorage.setItem(COMPARE_KEY, JSON.stringify(danhSachSoSanh));
  capNhatSoLuongSoSanh();
  if (typeof renderTrangChu === "function") renderTrangChu();
  if (typeof renderDanhSachSP === "function") renderDanhSachSP();
  if (typeof renderBoSuuTap === "function") renderBoSuuTap();
  if (typeof renderBangSoSanh === "function") renderBangSoSanh();
}

function capNhatSoLuongSoSanh() {
  danhSachSoSanh = JSON.parse(localStorage.getItem(COMPARE_KEY) || "[]");
  document.querySelectorAll("#compareCount").forEach((el) => {
    el.textContent = danhSachSoSanh.length;
  });
}

function xoaTatCaSoSanh() {
  danhSachSoSanh = [];
  sanPhamVuaChonSoSanh = null;
  luuVaDongBoSoSanh();
  dongModalSoSanhNhanh();
  hienThongBao("Toàn bộ thiết bị đã được gỡ khỏi bảng đối chiếu.", "remove", "Đã làm trống bảng so sánh");
}

function moModalSoSanhNhanh(idVuaChon = null) {
  let backdrop = document.getElementById("quickCompareBackdrop");
  if (!backdrop) {
    backdrop = document.createElement("div");
    backdrop.id = "quickCompareBackdrop";
    backdrop.className = "modal-backdrop hidden";
    backdrop.innerHTML = `
      <div class="compare-modal-box glass">
        <button class="icon-btn modal-close" id="closeQuickCompareBtn" title="Đóng bảng so sánh">
          <i class="fa-solid fa-xmark"></i>
        </button>
        <div id="quickCompareBody"></div>
      </div>
    `;
    document.body.appendChild(backdrop);

    backdrop.querySelector("#closeQuickCompareBtn")?.addEventListener("click", dongModalSoSanhNhanh);
    backdrop.addEventListener("click", (e) => {
      if (e.target.id === "quickCompareBackdrop") dongModalSoSanhNhanh();
    });
  }

  const body = document.getElementById("quickCompareBody");
  if (!body) return;

  const items = danhSachSoSanh
    .map((id) => KHO_SAN_PHAM.find((sp) => sp.id === id))
    .filter(Boolean);

  if (items.length === 0) {
    dongModalSoSanhNhanh();
    return;
  }

  body.innerHTML = `
    <div class="compare-modal-head">
      <div>
        <h3 style="font-size:1.35rem;">Bảng So Sánh Trực Tiếp (${items.length}/4 thiết bị)</h3>
        <p style="color:var(--text-muted);font-size:0.86rem;">Đối chiếu ngay sản phẩm vừa chọn với các thiết bị đã lưu trước đó.</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-ghost btn-sm" onclick="xoaTatCaSoSanh()">Xóa tất cả</button>
        <a href="${duongDanTrang("so-sanh.html")}" class="btn btn-primary btn-sm">Mở trang so sánh đầy đủ</a>
      </div>
    </div>

    <div class="compare-modal-table-wrap">
      <table class="compare-modal-table">
        <tbody>
          <tr>
            <th>Thiết bị</th>
            ${items
              .map((sp) => {
                const laMoiChon = sp.id === idVuaChon;
                return `
                  <td class="${laMoiChon ? "compare-highlight-col" : ""}">
                    ${laMoiChon ? `<span class="new-pick-pill">Vừa chọn</span>` : ""}
                    <div style="height:90px;margin-bottom:6px;">
                      ${anhSanPham(sp)}
                    </div>
                    <a href="${duongDanTrang(`chi-tiet-san-pham.html?id=${sp.id}`)}" style="font-weight:700;display:block;margin-bottom:8px;">
                      ${sp.ten}
                    </a>
                    <button class="btn btn-ghost btn-sm" onclick="goKhoiSoSanhTrongModal(${sp.id})">
                      <i class="fa-solid fa-xmark"></i> Gỡ bỏ
                    </button>
                  </td>
                `;
              })
              .join("")}
          </tr>
          <tr>
            <th>Thương hiệu</th>
            ${items.map((sp) => `<td class="${sp.id === idVuaChon ? "compare-highlight-col" : ""}">${sp.thuongHieu}</td>`).join("")}
          </tr>
          <tr>
            <th>Danh mục</th>
            ${items.map((sp) => `<td class="${sp.id === idVuaChon ? "compare-highlight-col" : ""}">${sp.danhMuc}</td>`).join("")}
          </tr>
          <tr>
            <th>Giá tham khảo</th>
            ${items.map((sp) => `<td class="price-ref ${sp.id === idVuaChon ? "compare-highlight-col" : ""}">${dinhDangVND(sp.giaThamKhao)}</td>`).join("")}
          </tr>
          <tr>
            <th>Đánh giá</th>
            ${items.map((sp) => `<td class="${sp.id === idVuaChon ? "compare-highlight-col" : ""}">★ ${sp.danhGia} (${sp.luotQuanTam} quan tâm)</td>`).join("")}
          </tr>
          <tr>
            <th>Thông số chính</th>
            ${items.map((sp) => `<td class="${sp.id === idVuaChon ? "compare-highlight-col" : ""}">${sp.thongSoNgan}</td>`).join("")}
          </tr>
          <tr>
            <th>Màu sắc</th>
            ${items.map((sp) => `<td class="${sp.id === idVuaChon ? "compare-highlight-col" : ""}">${sp.mauSac.join(", ")}</td>`).join("")}
          </tr>
        </tbody>
      </table>
    </div>
  `;

  backdrop.classList.remove("hidden");
}

function dongModalSoSanhNhanh() {
  document.getElementById("quickCompareBackdrop")?.classList.add("hidden");
}

function goKhoiSoSanhTrongModal(idSanPham) {
  const sp = KHO_SAN_PHAM.find((item) => item.id === idSanPham);
  danhSachSoSanh = danhSachSoSanh.filter((id) => id !== idSanPham);
  luuVaDongBoSoSanh();
  if (sp) {
    hienThongBao(`"${sp.ten}" đã được gỡ khỏi bảng đối chiếu.`, "remove", "Đã gỡ khỏi so sánh");
  }
  if (danhSachSoSanh.length > 0) {
    moModalSoSanhNhanh(sanPhamVuaChonSoSanh);
  } else {
    dongModalSoSanhNhanh();
  }
}

function batTatSoSanh(idSanPham, moBangNgay = true) {
  const sp = KHO_SAN_PHAM.find((item) => item.id === idSanPham);
  if (!sp) return;

  const viTri = danhSachSoSanh.indexOf(idSanPham);
  if (viTri > -1) {
    danhSachSoSanh.splice(viTri, 1);
    luuVaDongBoSoSanh();
    hienThongBao(`"${sp.ten}" đã được gỡ khỏi danh sách đối chiếu.`, "remove", "Đã gỡ khỏi so sánh");
    return;
  }

  if (danhSachSoSanh.length >= 4) {
    hienThongBao("Bảng so sánh chỉ hỗ trợ tối đa 4 thiết bị cùng lúc. Hãy gỡ bớt 1 sản phẩm trước.", "warn", "Đã đạt giới hạn 4 sản phẩm");
    if (moBangNgay && !window.location.pathname.endsWith("so-sanh.html")) {
      moModalSoSanhNhanh(sanPhamVuaChonSoSanh);
    }
    return;
  }

  danhSachSoSanh.push(idSanPham);
  sanPhamVuaChonSoSanh = idSanPham;
  luuVaDongBoSoSanh();

  // Nếu đang ở ngoài trang so-sanh.html -> mở thẳng bảng so sánh đối chiếu các sản phẩm đã chọn và sản phẩm vừa chọn
  if (moBangNgay && !window.location.pathname.endsWith("so-sanh.html")) {
    moModalSoSanhNhanh(idSanPham);
  } else {
    hienThongBao(`Đã thêm "${sp.ten}" vào bảng đối chiếu.`, "info", "Đã thêm vào so sánh");
  }
}

function moModalChiTiet(idSanPham) {
  const sp = KHO_SAN_PHAM.find((item) => item.id === idSanPham);
  const backdrop = document.getElementById("detailModalBackdrop");
  const body = document.getElementById("detailModalBody");
  if (!sp || !backdrop || !body) return;

  body.innerHTML = `
    <div class="product-visual" style="height:200px;margin-bottom:16px;">
      ${anhSanPham(sp)}
    </div>
    <div class="product-brand">${sp.thuongHieu} • ${sp.danhMuc}</div>
    <h3 style="margin:6px 0;">${sp.ten}</h3>
    <p class="product-spec" style="margin-bottom:14px;">${sp.moTaChiTiet}</p>
    <div class="price-ref" style="margin-bottom:14px;">Giá tham khảo: ${dinhDangVND(sp.giaThamKhao)}</div>
    <ul style="list-style:disc;padding-left:20px;margin-bottom:16px;font-size:0.9rem;color:var(--text-muted);">
      ${sp.thongSoChiTiet.map((dong) => `<li>${dong}</li>`).join("")}
    </ul>
    <div style="margin-bottom:18px;font-size:0.88rem;">
      <strong>Phiên bản màu sắc:</strong> ${sp.mauSac.join(" • ")}
    </div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;">
      <button class="btn btn-primary" onclick="dongModalChiTiet(); batTatSoSanh(${sp.id}, true);">
        <i class="fa-solid fa-scale-balanced"></i>
        <span>${danhSachSoSanh.includes(sp.id) ? "Gỡ khỏi so sánh" : "So sánh sản phẩm này"}</span>
      </button>
      <a href="${duongDanTrang(`chi-tiet-san-pham.html?id=${sp.id}`)}" class="btn btn-ghost">Trang chi tiết riêng</a>
    </div>
  `;

  backdrop.classList.remove("hidden");
}

function dongModalChiTiet() {
  document.getElementById("detailModalBackdrop")?.classList.add("hidden");
}

document.addEventListener("DOMContentLoaded", () => {
  khoiTaoCheDoGiaoDien();
  capNhatSoLuongSoSanh();

  document.getElementById("closeDetailModal")?.addEventListener("click", dongModalChiTiet);
  document.getElementById("detailModalBackdrop")?.addEventListener("click", (e) => {
    if (e.target.id === "detailModalBackdrop") dongModalChiTiet();
  });
});

// Đồng bộ ngay khi người dùng chuyển tab hoặc quay lại trang từ trang so-sanh.html
window.addEventListener("pageshow", capNhatSoLuongSoSanh);
window.addEventListener("storage", (e) => {
  if (e.key === COMPARE_KEY) capNhatSoLuongSoSanh();
});
// Ảnh sản phẩm: thử ảnh theo id, rồi ảnh theo danh mục, cuối cùng là ảnh mặc định
const DUOI_ANH = ["jpg", "webp", "png", "jpeg"];

function thuMucAnh() {
  return laTrangConTrongThuMucHtml() ? "../images/" : "images/";
}

function anhSanPham(sp) {
  return `<img class="anh-sp" src="${thuMucAnh()}${sp.id}.${DUOI_ANH[0]}" alt="${sp.ten}" loading="lazy"
    data-id="${sp.id}" data-chung="${sp.anhChung}" data-buoc="0" onerror="doiAnhDuPhong(this)">`;
}

function doiAnhDuPhong(img) {
  const buoc = Number(img.dataset.buoc) + 1;
  img.dataset.buoc = buoc;
  const ten = [img.dataset.id, img.dataset.chung];
  if (buoc < ten.length * DUOI_ANH.length) {
    img.src = `${thuMucAnh()}${ten[Math.floor(buoc / DUOI_ANH.length)]}.${DUOI_ANH[buoc % DUOI_ANH.length]}`;
  } else {
    img.onerror = null;
    img.src = thuMucAnh() + "mac-dinh.svg";
  }
}

// Menu trên điện thoại
document.addEventListener("DOMContentLoaded", () => {
  const nav = document.querySelector(".nav-links");
  const actions = document.querySelector(".header-actions");
  if (!nav || !actions) return;
  const nut = document.createElement("button");
  nut.className = "icon-btn menu-btn";
  nut.title = "Mở menu";
  nut.innerHTML = '<i class="fa-solid fa-bars"></i>';
  nut.addEventListener("click", () => nav.classList.toggle("mo"));
  actions.appendChild(nut);
});

// Nút tài khoản trên thanh menu
function nguoiDangNhap() {
  try {
    return JSON.parse(localStorage.getItem("vibe_dang_nhap"));
  } catch {
    return null;
  }
}

// Nút cài đặt (gồm cả tài khoản)
document.addEventListener("DOMContentLoaded", () => {
  const actions = document.querySelector(".header-actions");
  if (!actions) return;
  document.documentElement.style.fontSize = localStorage.getItem("vibe_co_chu") || "";
  const user = nguoiDangNhap();
  const trang = duongDanTrang(user ? "trang-ca-nhan.html" : "tai-khoan.html");

  const nut = document.createElement("button");
  nut.className = "icon-btn";
  nut.title = "Cài đặt";
  nut.innerHTML = '<i class="fa-solid fa-gear"></i>';

  const bang = document.createElement("div");
  bang.className = "bang-cai-dat hidden";
  // Đã đăng nhập: "Trang cá nhân". Chưa đăng nhập: "Đăng nhập / Đăng ký"
  bang.innerHTML = `
    <a href="${trang}">${user ? "Trang cá nhân" : "Đăng nhập / Đăng ký"}</a>
    <button data-viec="giaodien">Đổi sáng / tối</button>
    <button data-viec="18px">Chữ lớn</button>
    <button data-viec="">Chữ bình thường</button>`;

  nut.addEventListener("click", () => bang.classList.toggle("hidden"));
  bang.addEventListener("click", (e) => {
    const viec = e.target.dataset.viec;
    if (viec === undefined) return;
    if (viec === "giaodien") return document.getElementById("themeToggle")?.click();
    document.documentElement.style.fontSize = viec;
    localStorage.setItem("vibe_co_chu", viec);
  });
  actions.append(nut, bang);
});
