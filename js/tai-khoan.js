// Tài khoản demo: lưu trong localStorage của trình duyệt (không phải máy chủ thật)
const KHOA_DS = "vibe_tai_khoan";

const layDS = () => JSON.parse(localStorage.getItem(KHOA_DS) || "[]");

async function maHoa(chuoi) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(chuoi));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  const $ = (id) => document.getElementById(id);
  let dangKy = false;

  function doiTab(laDangKy) {
    dangKy = laDangKy;
    $("tabDangKy").classList.toggle("active", dangKy);
    $("tabDangNhap").classList.toggle("active", !dangKy);
    document.querySelectorAll(".chi-dang-ky").forEach((el) => el.classList.toggle("hidden", !dangKy));
    $("tkNut").textContent = dangKy ? "Tạo tài khoản" : "Đăng nhập";
    xoaLoi();
    $("tkMatKhau").autocomplete = dangKy ? "new-password" : "current-password";
  }

  $("tabDangNhap").addEventListener("click", () => doiTab(false));
  $("tabDangKy").addEventListener("click", () => doiTab(true));

  function xoaLoi() {
    document.querySelectorAll(".loi").forEach((el) => (el.textContent = ""));
    document.querySelectorAll(".truong").forEach((el) => el.classList.remove("sai"));
    $("tkThongBao").textContent = "";
  }

  function baoLoi(id, chu) {
    $("loi-" + id).textContent = chu;
    $(id).closest(".truong").classList.add("sai");
  }

  document.querySelectorAll(".nut-mat").forEach((nut) => {
    nut.addEventListener("click", () => {
      const input = nut.parentElement.querySelector("input");
      const an = input.type === "password";
      input.type = an ? "text" : "password";
      nut.innerHTML = `<i class="fa-solid ${an ? "fa-eye-slash" : "fa-eye"}"></i>`;
    });
  });

  $("tkMatKhau").addEventListener("input", (e) => {
    const v = e.target.value;
    const diem = [v.length >= 6, v.length >= 10, /[A-Z]/.test(v) && /[a-z]/.test(v), /\d/.test(v) && /[^A-Za-z0-9]/.test(v)].filter(Boolean).length;
    const muc = !v ? 0 : Math.max(1, diem);
    $("thanhManh").style.width = muc * 25 + "%";
    $("thanhManh").style.background = ["transparent", "#ef4444", "#f59e0b", "#84cc16", "#22c55e"][muc];
    $("chuManh").textContent = ["", "Yếu", "Trung bình", "Khá", "Mạnh"][muc];
  });

  $("formTaiKhoan").addEventListener("submit", async (e) => {
    e.preventDefault();
    xoaLoi();
    const ten = $("tkTen").value.trim();
    const email = $("tkEmail").value.trim().toLowerCase();
    const matKhau = $("tkMatKhau").value;
    let hopLe = true;
    const sai = (id, chu) => {
      baoLoi(id, chu);
      hopLe = false;
    };

    if (dangKy && !ten) sai("tkTen", "Bạn chưa nhập họ tên.");
    if (!/^\S+@\S+\.\S+$/.test(email)) sai("tkEmail", "Email chưa đúng định dạng.");
    if (matKhau.length < 6) sai("tkMatKhau", "Mật khẩu cần ít nhất 6 ký tự.");
    if (dangKy && matKhau !== $("tkNhapLai").value) sai("tkNhapLai", "Mật khẩu nhập lại không khớp.");
    if (!hopLe) return;

    const ds = layDS();
    const ma = await maHoa(matKhau);
    let user = ds.find((x) => x.email === email);

    if (dangKy) {
      if (user) return baoLoi("tkEmail", "Email này đã được đăng ký.");
      user = { ten, email, matKhau: ma };
      localStorage.setItem(KHOA_DS, JSON.stringify([...ds, user]));
    } else if (!user || user.matKhau !== ma) {
      return baoLoi("tkMatKhau", "Sai email hoặc mật khẩu.");
    }

    localStorage.setItem("vibe_dang_nhap", JSON.stringify({ ten: user.ten, email }));
    $("tkThongBao").textContent = dangKy ? "Tạo tài khoản thành công!" : "Đăng nhập thành công!";
    $("tkNut").disabled = true;
    setTimeout(() => (location.href = "../index.html"), 1200);
  });

  if (nguoiDangNhap()) location.replace("trang-ca-nhan.html");
});
