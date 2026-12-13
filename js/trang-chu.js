const SO_SP_MOI_TRANG = 24;
const THOI_GIAN_DOI = 2000; // ô gợi ý đổi sản phẩm sau mỗi 1 giây

const boLocTrangChu = {
  tuKhoa: "",
  danhMuc: "Tất cả",
  thuongHieu: "all",
  khoangGia: "all",
  sapXep: "featured",
  trang: 1,
};

const LOC_GIA = {
  "under-500": (gia) => gia < 500000,
  "500-1500": (gia) => gia >= 500000 && gia <= 1500000,
  "1500-3000": (gia) => gia > 1500000 && gia <= 3000000,
  "over-3000": (gia) => gia > 3000000,
};

const SAP_XEP = {
  featured: (a, b) => a.id - b.id,
  "rating-desc": (a, b) => b.danhGia - a.danhGia,
  "popular-desc": (a, b) => b.luotQuanTam - a.luotQuanTam,
  "price-asc": (a, b) => a.giaThamKhao - b.giaThamKhao,
  "price-desc": (a, b) => b.giaThamKhao - a.giaThamKhao,
};

/* ===== Bộ lọc ===== */
function napBoLocThuongHieu() {
  const select = document.getElementById("brandFilter");
  if (!select) return;
  THUONG_HIEU_SAN_PHAM.forEach((brand) => select.add(new Option(brand, brand)));
}

function veTabsDanhMuc() {
  const wrap = document.getElementById("categoryTabs");
  if (!wrap) return;

  wrap.innerHTML = DANH_MUC_SAN_PHAM.map((dm) => {
    const dem =
      dm === "Tất cả"
        ? KHO_SAN_PHAM.length
        : KHO_SAN_PHAM.filter((sp) => sp.danhMuc === dm).length;
    const active = boLocTrangChu.danhMuc === dm ? "active" : "";
    return `<button class="cat-tab ${active}" data-cat="${dm}">${dm} (${dem})</button>`;
  }).join("");

  wrap.querySelectorAll(".cat-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      capNhatBoLoc("danhMuc", btn.dataset.cat);
      veTabsDanhMuc();
    });
  });
}

function capNhatBoLoc(khoa, giaTri) {
  boLocTrangChu[khoa] = giaTri;
  boLocTrangChu.trang = 1;
  renderTrangChu();
}

/* ===== Ô gợi ý tự đổi sản phẩm ===== */
function veSpotlightNoiBat() {
  const box = document.getElementById("heroSpotlight");
  if (!box || KHO_SAN_PHAM.length === 0) return;

  let viTri = 0;
  let dangRe = false; // rê chuột vào thì tạm dừng để kịp bấm

  function ve() {
    const sp = KHO_SAN_PHAM[viTri];

    box.innerHTML = `
      <div class="product-top" style="margin-bottom:12px;">
        <span class="tag-badge">GỢI Ý TIÊU BIỂU</span>
        <span class="product-spec">★ ${sp.danhGia}</span>
      </div>
      <div class="product-visual" style="height:200px;margin-bottom:14px;" onclick="moModalChiTiet(${sp.id})">
        ${anhSanPham(sp)}
      </div>
      <div class="product-brand">${sp.thuongHieu} • ${sp.danhMuc}</div>
      <h3 style="margin:4px 0 6px;">${sp.ten}</h3>
      <p class="product-spec" style="margin-bottom:12px;">${sp.thongSoNgan}</p>
      <div class="price-ref" style="margin-bottom:14px;">Giá tham khảo: ${dinhDangVND(sp.giaThamKhao)}</div>
      <button class="btn btn-primary btn-block" onclick="moModalChiTiet(${sp.id})">
        Xem thông số chi tiết
      </button>
    `;

    box
      .querySelector(".product-visual")
      .animate([{ opacity: 0.2 }, { opacity: 1 }], {
        duration: 300,
        easing: "ease-out",
      });
  }

  box.onmouseenter = () => (dangRe = true);
  box.onmouseleave = () => (dangRe = false);

  ve();
  setInterval(() => {
    if (dangRe) return;
    viTri = (viTri + 1) % KHO_SAN_PHAM.length;
    ve();
  }, THOI_GIAN_DOI);
}

/* ===== Danh sách sản phẩm ===== */
function layDanhSachDaLoc() {
  const { tuKhoa, danhMuc, thuongHieu, khoangGia, sapXep } = boLocTrangChu;
  const q = tuKhoa.trim().toLowerCase();

  return KHO_SAN_PHAM.filter(
    (sp) =>
      (danhMuc === "Tất cả" || sp.danhMuc === danhMuc) &&
      (thuongHieu === "all" || sp.thuongHieu === thuongHieu) &&
      (!q ||
        [sp.ten, sp.danhMuc, sp.thuongHieu].some((chu) =>
          chu.toLowerCase().includes(q),
        )) &&
      (!LOC_GIA[khoangGia] || LOC_GIA[khoangGia](sp.giaThamKhao)),
  ).sort(SAP_XEP[sapXep] || SAP_XEP.featured);
}

function vePhanTrang(tongTrang) {
  const wrap = document.getElementById("pagination");
  if (!wrap) return;
  wrap.innerHTML = "";
  if (tongTrang <= 1) return;

  for (let trang = 1; trang <= tongTrang; trang++) {
    const btn = document.createElement("button");
    btn.className = `page-btn ${trang === boLocTrangChu.trang ? "active" : ""}`;
    btn.textContent = trang;
    btn.addEventListener("click", () => {
      boLocTrangChu.trang = trang;
      renderTrangChu();
      document
        .getElementById("danh-sach-san-pham")
        ?.scrollIntoView({ behavior: "smooth" });
    });
    wrap.appendChild(btn);
  }
}

function theSanPham(sp) {
  const dangSoSanh = danhSachSoSanh.includes(sp.id);
  return `
    <article class="product-card glass">
      <div class="product-top">
        <span class="tag-badge">${sp.nhan}</span>
        <span class="product-spec">★ ${sp.danhGia}</span>
      </div>
      <div class="product-visual" onclick="moModalChiTiet(${sp.id})">
        ${anhSanPham(sp)}
      </div>
      <div>
        <div class="product-brand">${sp.thuongHieu} • ${sp.danhMuc}</div>
        <div class="product-title" onclick="moModalChiTiet(${sp.id})">${sp.ten}</div>
        <div class="product-spec">${sp.thongSoNgan}</div>
      </div>
      <div class="price-ref">${dinhDangVND(sp.giaThamKhao)}</div>
      <div class="card-actions">
        <button class="btn btn-primary btn-sm" onclick="moModalChiTiet(${sp.id})">
          Chi tiết
        </button>
        <button class="btn btn-ghost btn-sm ${dangSoSanh ? "active" : ""}" onclick="batTatSoSanh(${sp.id})" title="So sánh">
          <i class="fa-solid fa-scale-balanced"></i>
        </button>
      </div>
    </article>
  `;
}

function renderTrangChu() {
  const danhSach = layDanhSachDaLoc();
  const tongTrang = Math.max(1, Math.ceil(danhSach.length / SO_SP_MOI_TRANG));
  boLocTrangChu.trang = Math.min(boLocTrangChu.trang, tongTrang);

  const batDau = (boLocTrangChu.trang - 1) * SO_SP_MOI_TRANG;
  const ketThuc = batDau + SO_SP_MOI_TRANG;
  const items = danhSach.slice(batDau, ketThuc);

  const summary = document.getElementById("resultSummary");
  if (summary) {
    summary.textContent =
      danhSach.length === 0
        ? "Không tìm thấy sản phẩm phù hợp với bộ lọc hiện tại."
        : `Hiển thị ${batDau + 1}–${Math.min(ketThuc, danhSach.length)} trên ${danhSach.length} sản phẩm`;
  }

  const grid = document.getElementById("productGrid");
  if (!grid) return;

  grid.innerHTML = items.length
    ? items.map(theSanPham).join("")
    : `<div class="empty-state" style="grid-column:1/-1;">Thử đổi danh mục, thương hiệu hoặc từ khóa tìm kiếm khác nhé.</div>`;

  vePhanTrang(items.length ? tongTrang : 0);
}

/* ===== Sự kiện ===== */
function ganSuKienTrangChu() {
  const input = document.getElementById("searchInput");
  const clearBtn = document.getElementById("clearSearchBtn");

  input?.addEventListener(
    "input",
    debounce((e) => {
      clearBtn?.classList.toggle("hidden", !e.target.value);
      capNhatBoLoc("tuKhoa", e.target.value);
    }, 180),
  );

  clearBtn?.addEventListener("click", () => {
    if (input) input.value = "";
    clearBtn.classList.add("hidden");
    capNhatBoLoc("tuKhoa", "");
  });

  [
    ["brandFilter", "thuongHieu"],
    ["priceFilter", "khoangGia"],
    ["sortSelect", "sapXep"],
  ].forEach(([id, khoa]) => {
    document
      .getElementById(id)
      ?.addEventListener("change", (e) => capNhatBoLoc(khoa, e.target.value));
  });
}

document.addEventListener("DOMContentLoaded", () => {
  napBoLocThuongHieu();
  veTabsDanhMuc();
  veSpotlightNoiBat();
  ganSuKienTrangChu();
  renderTrangChu();
});
