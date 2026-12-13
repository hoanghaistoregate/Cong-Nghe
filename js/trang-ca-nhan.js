// Tài khoản demo: lưu trong localStorage của trình duyệt (không phải máy chủ thật)
const KHOA_DS = "vibe_tai_khoan";

const layDS = () => JSON.parse(localStorage.getItem(KHOA_DS) || "[]");

async function maHoa(chuoi) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(chuoi));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  const $ = (id) => document.getElementById(id);
  const phien = nguoiDangNhap();
  if (!phien) return location.replace("tai-khoan.html");
  $("hoSo").classList.remove("hidden");

  function veTen(ten) {
    $("hsTen").textContent = ten;
    $("hsAvatar").textContent = ten.charAt(0).toUpperCase();
    $("tenMoi").value = ten;
  }
  veTen(phien.ten);
  $("hsEmail").textContent = phien.email;

  function veSoSanh() {
    const ds = danhSachSoSanh.map((id) => KHO_SAN_PHAM.find((sp) => sp.id === id)).filter(Boolean);
    $("hsSoSanh").textContent = ds.length;
    $("hsTongSP").textContent = KHO_SAN_PHAM.length;
    $("hsTongGia").textContent = dinhDangVND(ds.reduce((tong, sp) => tong + sp.giaThamKhao, 0));
    $("dsSoSanh").innerHTML = ds.length
      ? ds.map((sp) => `
        <a href="chi-tiet-san-pham.html?id=${sp.id}">
          <div>${anhSanPham(sp)}</div>
          <strong>${sp.ten}</strong>
          <span class="price-ref">${dinhDangVND(sp.giaThamKhao)}</span>
        </a>`).join("")
      : '<p>Bạn chưa chọn sản phẩm nào. <a href="san-pham.html">Xem danh mục</a></p>';
  }
  veSoSanh();

  const bao = (id, chu, ok) => {
    $(id).textContent = chu;
    $(id).style.color = ok ? "#22c55e" : "#ef4444";
  };
  const timUser = () => {
    const ds = layDS();
    return { ds, user: ds.find((x) => x.email === phien.email) };
  };

  $("formTen").addEventListener("submit", (e) => {
    e.preventDefault();
    const ten = $("tenMoi").value.trim();
    const { ds, user } = timUser();
    if (!ten || !user) return bao("tenThongBao", "Chưa lưu được, bạn kiểm tra lại họ tên.");
    user.ten = ten;
    localStorage.setItem(KHOA_DS, JSON.stringify(ds));
    localStorage.setItem("vibe_dang_nhap", JSON.stringify({ ten, email: phien.email }));
    veTen(ten);
    bao("tenThongBao", "Đã lưu!", true);
  });

  $("formDoiMK").addEventListener("submit", async (e) => {
    e.preventDefault();
    const { ds, user } = timUser();
    if (!user || user.matKhau !== (await maHoa($("mkCu").value))) return bao("mkThongBao", "Mật khẩu hiện tại chưa đúng.");
    if ($("mkMoi").value !== $("mkLai").value) return bao("mkThongBao", "Mật khẩu nhập lại không khớp.");
    user.matKhau = await maHoa($("mkMoi").value);
    localStorage.setItem(KHOA_DS, JSON.stringify(ds));
    e.target.reset();
    bao("mkThongBao", "Đổi mật khẩu thành công!", true);
  });

  $("nutDangXuat").addEventListener("click", () => {
    localStorage.removeItem("vibe_dang_nhap");
    location.href = "../index.html";
  });
});
