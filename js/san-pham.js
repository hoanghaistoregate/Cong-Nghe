const SP_MOI_TRANG = 24;
const NHAN_LOC = ["Tất cả", "NỔI BẬT", "MỚI", "PHỔ BIẾN", "TREND"];

const stateSP = {
  tuKhoa: "",
  danhMuc: "Tất cả",
  thuongHieu: "all",
  khoangGia: "all",
  nhan: "Tất cả",
  sapXep: "featured",
  trang: 1
};

function veThanhNhanLoc() {
  const bar = document.getElementById("tagFilterBar");
  if (!bar) return;
  bar.innerHTML = NHAN_LOC.map((nhan) => {
    const active = stateSP.nhan === nhan ? "active" : "";
    return `<button class="tag-chip ${active}" data-tag="${nhan}">${nhan}</button>`;
  }).join("");

  bar.querySelectorAll(".tag-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      stateSP.nhan = btn.dataset.tag;
      stateSP.trang = 1;
      veThanhNhanLoc();
      renderDanhSachSP();
    });
  });
}

function napThuongHieuSP() {
  const sel = document.getElementById("spBrandFilter");
  if (!sel) return;
  THUONG_HIEU_SAN_PHAM.forEach((b) => {
    const opt = document.createElement("option");
    opt.value = b;
    opt.textContent = b;
    sel.appendChild(opt);
  });
}

function veTabsSP() {
  const wrap = document.getElementById("spCategoryTabs");
  if (!wrap) return;
  wrap.innerHTML = DANH_MUC_SAN_PHAM.map((dm) => {
    const so = dm === "Tất cả" ? KHO_SAN_PHAM.length : KHO_SAN_PHAM.filter((x) => x.danhMuc === dm).length;
    return `<button class="cat-tab ${stateSP.danhMuc === dm ? "active" : ""}" data-cat="${dm}">${dm} (${so})</button>`;
  }).join("");

  wrap.querySelectorAll(".cat-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      stateSP.danhMuc = btn.dataset.cat;
      stateSP.trang = 1;
      veTabsSP();
      renderDanhSachSP();
    });
  });
}

function locSP() {
  const q = stateSP.tuKhoa.trim().toLowerCase();
  const list = KHO_SAN_PHAM.filter((sp) => {
    const hopDM = stateSP.danhMuc === "Tất cả" || sp.danhMuc === stateSP.danhMuc;
    const hopTH = stateSP.thuongHieu === "all" || sp.thuongHieu === stateSP.thuongHieu;
    const hopNhan = stateSP.nhan === "Tất cả" || sp.nhan === stateSP.nhan;
    const hopQ =
      !q ||
      sp.ten.toLowerCase().includes(q) ||
      sp.thuongHieu.toLowerCase().includes(q) ||
      sp.danhMuc.toLowerCase().includes(q);

    let hopGia = true;
    if (stateSP.khoangGia === "under-500") hopGia = sp.giaThamKhao < 500000;
    else if (stateSP.khoangGia === "500-1500") hopGia = sp.giaThamKhao >= 500000 && sp.giaThamKhao <= 1500000;
    else if (stateSP.khoangGia === "1500-3000") hopGia = sp.giaThamKhao > 1500000 && sp.giaThamKhao <= 3000000;
    else if (stateSP.khoangGia === "over-3000") hopGia = sp.giaThamKhao > 3000000;

    return hopDM && hopTH && hopNhan && hopQ && hopGia;
  });

  if (stateSP.sapXep === "rating-desc") list.sort((a, b) => b.danhGia - a.danhGia);
  else if (stateSP.sapXep === "popular-desc") list.sort((a, b) => b.luotQuanTam - a.luotQuanTam);
  else if (stateSP.sapXep === "price-asc") list.sort((a, b) => a.giaThamKhao - b.giaThamKhao);
  else if (stateSP.sapXep === "price-desc") list.sort((a, b) => b.giaThamKhao - a.giaThamKhao);
  else list.sort((a, b) => a.id - b.id);

  return list;
}

function renderDanhSachSP() {
  const ds = locSP();
  const tongTrang = Math.max(1, Math.ceil(ds.length / SP_MOI_TRANG));
  if (stateSP.trang > tongTrang) stateSP.trang = tongTrang;

  const start = (stateSP.trang - 1) * SP_MOI_TRANG;
  const end = start + SP_MOI_TRANG;
  const items = ds.slice(start, end);

  const summary = document.getElementById("spSummary");
  if (summary) {
    summary.textContent =
      ds.length === 0
        ? "Không có sản phẩm khớp điều kiện lọc."
        : `Hiển thị ${start + 1}–${Math.min(end, ds.length)} trên ${ds.length} sản phẩm`;
  }

  const grid = document.getElementById("spGrid");
  if (!grid) return;

  if (items.length === 0) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">Thử chọn lại danh mục hoặc bộ lọc khác.</div>`;
    document.getElementById("spPagination").innerHTML = "";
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
          <a href="chi-tiet-san-pham.html?id=${sp.id}" class="product-visual">
            ${anhSanPham(sp)}
          </a>
          <div>
            <div class="product-brand">${sp.thuongHieu} • ${sp.danhMuc}</div>
            <a href="chi-tiet-san-pham.html?id=${sp.id}" class="product-title" style="display:block;">${sp.ten}</a>
            <div class="product-spec">${sp.thongSoNgan}</div>
          </div>
          <div class="price-ref">${dinhDangVND(sp.giaThamKhao)}</div>
          <div class="card-actions">
            <a href="chi-tiet-san-pham.html?id=${sp.id}" class="btn btn-primary btn-sm">Xem chi tiết</a>
            <button class="btn btn-ghost btn-sm ${dangSoSanh ? "active" : ""}" onclick="batTatSoSanh(${sp.id})" title="So sánh">
              <i class="fa-solid fa-scale-balanced"></i>
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  const pag = document.getElementById("spPagination");
  if (!pag) return;
  pag.innerHTML = "";
  if (tongTrang <= 1) return;
  for (let p = 1; p <= tongTrang; p++) {
    const b = document.createElement("button");
    b.className = `page-btn ${p === stateSP.trang ? "active" : ""}`;
    b.textContent = p;
    b.addEventListener("click", () => {
      stateSP.trang = p;
      renderDanhSachSP();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    pag.appendChild(b);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  veThanhNhanLoc();
  napThuongHieuSP();
  veTabsSP();
  renderDanhSachSP();

  const input = document.getElementById("spSearchInput");
  const clearBtn = document.getElementById("spClearSearch");
  input?.addEventListener(
    "input",
    debounce((e) => {
      stateSP.tuKhoa = e.target.value;
      clearBtn?.classList.toggle("hidden", !e.target.value);
      stateSP.trang = 1;
      renderDanhSachSP();
    }, 180)
  );
  clearBtn?.addEventListener("click", () => {
    if (input) input.value = "";
    stateSP.tuKhoa = "";
    clearBtn.classList.add("hidden");
    stateSP.trang = 1;
    renderDanhSachSP();
  });

  document.getElementById("spBrandFilter")?.addEventListener("change", (e) => {
    stateSP.thuongHieu = e.target.value;
    stateSP.trang = 1;
    renderDanhSachSP();
  });
  document.getElementById("spPriceFilter")?.addEventListener("change", (e) => {
    stateSP.khoangGia = e.target.value;
    stateSP.trang = 1;
    renderDanhSachSP();
  });
  document.getElementById("spSortSelect")?.addEventListener("change", (e) => {
    stateSP.sapXep = e.target.value;
    stateSP.trang = 1;
    renderDanhSachSP();
  });
});