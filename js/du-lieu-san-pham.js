const DANH_MUC_SAN_PHAM = [
  "Tất cả",
  "Smartband & Watch",
  "Tai nghe Audio",
  "Bàn phím & Chuột",
  "Setup & Đèn RGB",
  "Sạc & Pin Dự Phòng",
  "Gadget Độc Lạ",
  "Loa Bluetooth",
  "Camera & Action Cam"
];

const THUONG_HIEU_SAN_PHAM = [
  "VibeAudio",
  "KeyPulse",
  "LumiGlow",
  "VoltCore",
  "ChronoFit",
  "PixelCam",
  "SonicBoom",
  "NovaLab"
];

// Tên ảnh dùng chung cho từng danh mục, và tên ngắn để đặt tên sản phẩm
const DANH_MUC_INFO = {
  "Smartband & Watch": { anh: "smartwatch", ten: "Smartwatch" },
  "Tai nghe Audio": { anh: "tai-nghe", ten: "Tai nghe" },
  "Bàn phím & Chuột": { anh: "ban-phim-chuot", ten: "Phím & Chuột" },
  "Setup & Đèn RGB": { anh: "den-rgb", ten: "Đèn RGB" },
  "Sạc & Pin Dự Phòng": { anh: "sac-du-phong", ten: "Sạc dự phòng" },
  "Gadget Độc Lạ": { anh: "gadget", ten: "Gadget" },
  "Loa Bluetooth": { anh: "loa", ten: "Loa" },
  "Camera & Action Cam": { anh: "camera", ten: "Camera" }
};

const MAU_SAC_DANH_MUC = [
  "Đen nhám",
  "Trắng ngọc",
  "Tím neon",
  "Xanh cyan",
  "Bạc titan"
];

const KHO_SAN_PHAM = Array.from({ length: 200 }, (_, i) => {
  const id = i + 1;
  const danhMuc = DANH_MUC_SAN_PHAM[(i % 8) + 1];
  const nhom = Math.floor(i / 8);
  const thuongHieu = THUONG_HIEU_SAN_PHAM[(i + nhom) % 8];
  const mucGia = [249000, 490000, 790000, 1190000, 1650000, 2290000, 3190000, 4290000];
  const giaThamKhao = mucGia[nhom % 8] + (i % 5) * 45000;
  const nhan = ["NỔI BẬT", "MỚI", "PHỔ BIẾN", "TREND"][nhom % 4];
  const danhGia = Number((4.4 + ((i * 7) % 6) * 0.1).toFixed(1));
  const luotQuanTam = 150 + ((i * 43) % 2400);

  return {
    id,
    ten: `${thuongHieu} ${DANH_MUC_INFO[danhMuc].ten} Series ${(i % 4) + 1} #${String(id).padStart(3, "0")}`,
    danhMuc,
    thuongHieu,
    giaThamKhao,
    nhan,
    danhGia,
    luotQuanTam,
    thongSoNgan: `Kết nối ${i % 2 === 0 ? "Bluetooth 5.4 / USB-C" : "2.4GHz / Type-C"} • Pin ${14 + (i % 34)}h`,
    moTaChiTiet: `Thiết kế gọn nhẹ, hoàn thiện sắc nét phù hợp góc làm việc, học tập và giải trí hằng ngày của thế hệ Gen Z.`,
    thongSoChiTiet: [
      `Thương hiệu: ${thuongHieu}`,
      `Danh mục: ${danhMuc}`,
      `Thời lượng hoạt động: ${14 + (i % 34)} giờ sử dụng liên tục`,
      `Chuẩn kết nối: Đa nền tảng (Windows, macOS, Android, iOS)`
    ],
    mauSac: [
      MAU_SAC_DANH_MUC[i % MAU_SAC_DANH_MUC.length],
      MAU_SAC_DANH_MUC[(i + 2) % MAU_SAC_DANH_MUC.length],
      MAU_SAC_DANH_MUC[(i + 4) % MAU_SAC_DANH_MUC.length]
    ],
    anhChung: DANH_MUC_INFO[danhMuc].anh
  };
});