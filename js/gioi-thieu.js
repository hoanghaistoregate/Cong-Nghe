const TRU_COT_GIOI_THIEU = [
  {
    icon: "fa-layer-group",
    tieuDe: "Danh mục phong phú",
    moTa: "Tổng hợp 200 mẫu thiết bị trải đều 8 nhóm sản phẩm từ âm thanh, bàn phím cơ đến phụ kiện RGB và gadget sáng tạo."
  },
  {
    icon: "fa-eye",
    tieuDe: "Trình bày rõ ràng, không rườm rà",
    moTa: "Tập trung vào thông số cốt lõi, màu sắc và mức giá tham khảo để bạn đọc nhanh mà vẫn nắm đủ ý chính."
  },
  {
    icon: "fa-moon",
    tieuDe: "Tùy biến giao diện linh hoạt",
    moTa: "Hỗ trợ chuyển đổi mượt mà giữa nền tối neon và nền sáng tinh gọn phù hợp ánh sáng môi trường."
  }
];

document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("pillarGrid");
  if (!grid) return;
  grid.innerHTML = TRU_COT_GIOI_THIEU.map(
    (item) => `
      <article class="pillar-card glass">
        <i class="fa-solid ${item.icon}"></i>
        <h2>${item.tieuDe}</h2>
        <p>${item.moTa}</p>
      </article>
    `
  ).join("");
});