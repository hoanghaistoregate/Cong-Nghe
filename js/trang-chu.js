const SO_SP_MOI_TRANG = 24;

const boLocTrangChu = {
  tuKhoa: "",
  danhMuc: "Tất cả",
  thuongHieu: "all",
  khoangGia: "all",
  sapXep: "featured",
  trang: 1
};

function napBoLocThuongHieu() {
  const select = document.getElementById("brandFilter");
  if (!select) return;
  THUONG_HIEU_SAN_PHAM.forEach((brand) => {
    const opt = document.createElement("option");
    opt.value = brand;
    opt.textContent = brand;
    select.appendChild(opt);
  });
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
      boLocTrangChu.danhMuc = btn.dataset.cat;
      boLocTrangChu.trang = 1;
      veTabsDanhMuc();
      renderTrangChu();
    });
  });
}

function veSpotlightNoiBat() {
  const box = document.getElementById("heroSpotlight");
  const sp = KHO_SAN_PHAM[0];
  if (!box || !sp) return;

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
}

function layDanhSachDaLoc() {
  const q = boLocTrangChu.tuKhoa.trim().toLowerCase();

  const ketQua = KHO_SAN_PHAM.filter((sp) => {
    const hopDanhMuc =
      boLocTrangChu.danhMuc === "Tất cả" || sp.danhMuc === boLocTrangChu.danhMuc;
    const hopThuongHieu =
      boLocTrangChu.thuongHieu === "all" || sp.thuongHieu === boLocTrangChu.thuongHieu;
    const hopTuKhoa =
      !q ||
      sp.ten.toLowerCase().includes(q) ||
      sp.danhMuc.toLowerCase().includes(q) ||
      sp.thuongHieu.toLowerCase().includes(q);

    let hopGia = true;
    if (boLocTrangChu.khoangGia === "under-500") hopGia = sp.giaThamKhao < 500000;
    else if (boLocTrangChu.khoangGia === "500-1500")
      hopGia = sp.giaThamKhao >= 500000 && sp.giaThamKhao <= 1500000;
    else if (boLocTrangChu.khoangGia === "1500-3000")
      hopGia = sp.giaThamKhao > 1500000 && sp.giaThamKhao <= 3000000;
    else if (boLocTrangChu.khoangGia === "over-3000") hopGia = sp.giaThamKhao > 3000000;

    return hopDanhMuc && hopThuongHieu && hopTuKhoa && hopGia;
  });

  if (boLocTrangChu.sapXep === "rating-desc") {
    ketQua.sort((a, b) => b.danhGia - a.danhGia);
  } else if (boLocTrangChu.sapXep === "popular-desc") {
    ketQua.sort((a, b) => b.luotQuanTam - a.luotQuanTam);
  } else if (boLocTrangChu.sapXep === "price-asc") {
    ketQua.sort((a, b) => a.giaThamKhao - b.giaThamKhao);
  } else if (boLocTrangChu.sapXep === "price-desc") {
    ketQua.sort((a, b) => b.giaThamKhao - a.giaThamKhao);
  } else {
    ketQua.sort((a, b) => a.id - b.id);
  }

  return ketQua;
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
      document.getElementById("danh-sach-san-pham")?.scrollIntoView({ behavior: "smooth" });
    });
    wrap.appendChild(btn);
  }
}

function renderTrangChu() {
  const danhSach = layDanhSachDaLoc();
  const tongTrang = Math.max(1, Math.ceil(danhSach.length / SO_SP_MOI_TRANG));
  if (boLocTrangChu.trang > tongTrang) boLocTrangChu.trang = tongTrang;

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

  if (items.length === 0) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">Thử đổi danh mục, thương hiệu hoặc từ khóa tìm kiếm khác nhé.</div>`;
    vePhanTrang(0);
    return;
  }

  grid.innerHTML = items
    .map((sp) => {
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
    })
    .join("");

  vePhanTrang(tongTrang);
}

function ganSuKienTrangChu() {
  const input = document.getElementById("searchInput");
  const clearBtn = document.getElementById("clearSearchBtn");

  input?.addEventListener(
    "input",
    debounce((e) => {
      boLocTrangChu.tuKhoa = e.target.value;
      clearBtn?.classList.toggle("hidden", !e.target.value);
      boLocTrangChu.trang = 1;
      renderTrangChu();
    }, 180)
  );

  clearBtn?.addEventListener("click", () => {
    if (input) input.value = "";
    boLocTrangChu.tuKhoa = "";
    clearBtn.classList.add("hidden");
    boLocTrangChu.trang = 1;
    renderTrangChu();
  });

  document.getElementById("brandFilter")?.addEventListener("change", (e) => {
    boLocTrangChu.thuongHieu = e.target.value;
    boLocTrangChu.trang = 1;
    renderTrangChu();
  });

  document.getElementById("priceFilter")?.addEventListener("change", (e) => {
    boLocTrangChu.khoangGia = e.target.value;
    boLocTrangChu.trang = 1;
    renderTrangChu();
  });

  document.getElementById("sortSelect")?.addEventListener("change", (e) => {
    boLocTrangChu.sapXep = e.target.value;
    boLocTrangChu.trang = 1;
    renderTrangChu();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  napBoLocThuongHieu();
  veTabsDanhMuc();
  veSpotlightNoiBat();
  ganSuKienTrangChu();
  renderTrangChu();
});