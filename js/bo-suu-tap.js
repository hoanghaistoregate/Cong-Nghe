const BO_SUU_TAP = [
  {
    id: "desk-rgb",
    ten: "Neon Desk Setup",
    moTa: "Tập hợp bàn phím, chuột, đèn RGB và phụ kiện trang trí giúp bàn làm việc/học tập nổi bật và gọn gàng.",
    loc: (sp) => sp.danhMuc === "Setup & Đèn RGB" || sp.danhMuc === "Bàn phím & Chuột"
  },
  {
    id: "on-the-go",
    ten: "On-The-Go & Study",
    moTa: "Những món gear cơ động cho ngày dài lên lớp, cà phê hoặc di chuyển: pin dự phòng, tai nghe và đồng hồ thông minh.",
    loc: (sp) => sp.danhMuc === "Sạc & Pin Dự Phòng" || sp.danhMuc === "Tai nghe Audio" || sp.danhMuc === "Smartband & Watch"
  },
  {
    id: "creator-fun",
    ten: "Creator & Gadget Vui",
    moTa: "Camera hành trình, loa nhỏ gọn và các món đồ chơi công nghệ độc lạ phục vụ quay chụp, chill và sáng tạo.",
    loc: (sp) => sp.danhMuc === "Camera & Action Cam" || sp.danhMuc === "Loa Bluetooth" || sp.danhMuc === "Gadget Độc Lạ"
  }
];

let bstHienTai = BO_SUU_TAP[0].id;

function renderBoSuuTap() {
  const tabs = document.getElementById("collectionTabs");
  const desc = document.getElementById("collectionDesc");
  const grid = document.getElementById("collectionGrid");
  const activeBst = BO_SUU_TAP.find((b) => b.id === bstHienTai) || BO_SUU_TAP[0];

  if (tabs) {
    tabs.innerHTML = BO_SUU_TAP.map(
      (b) => `<button class="cat-tab ${b.id === activeBst.id ? "active" : ""}" data-bst="${b.id}">${b.ten}</button>`
    ).join("");
    tabs.querySelectorAll(".cat-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        bstHienTai = btn.dataset.bst;
        renderBoSuuTap();
      });
    });
  }

  if (desc) {
    desc.innerHTML = `<strong style="color:var(--text-main);">${activeBst.ten}:</strong> ${activeBst.moTa}`;
  }

  if (grid) {
    const items = KHO_SAN_PHAM.filter(activeBst.loc).slice(0, 16);
    grid.innerHTML = items
      .map(
        (sp) => `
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
            <a href="chi-tiet-san-pham.html?id=${sp.id}" class="btn btn-primary btn-sm">Chi tiết</a>
            <button class="btn btn-ghost btn-sm" onclick="batTatSoSanh(${sp.id})" title="So sánh">
              <i class="fa-solid fa-scale-balanced"></i>
            </button>
          </div>
        </article>
      `
      )
      .join("");
  }
}

document.addEventListener("DOMContentLoaded", renderBoSuuTap);