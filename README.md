# LoL Spell & Objective Tracker

Công cụ web theo dõi thời gian hồi chiêu **phép bổ trợ** (Summoner Spells) và **mục tiêu** (Dragon, Baron, Sử giả) trong League of Legends — chạy trực tiếp trên trình duyệt, không cần cài đặt.

> Fan-made tool · Không liên kết với Riot Games

---

## Tính năng

- **Theo dõi theo vị trí**: Mid, Bot, Top, Support, Jungle và khu vực mục tiêu
- **Đếm ngược chính xác** với cooldown mặc định của từng spell/objective
- **Vòng tiến trình** quanh icon spell — trực quan hóa thời gian còn lại
- **Cảnh báo âm thanh & toast** khi còn 20 giây và khi hồi xong
- **Reset từng timer** hoặc **Reset tất cả** một lần
- **Bật/tắt âm thanh** không cần reload trang
- **Giao diện responsive** — dùng được trên desktop lẫn mobile

---

## Tech stack

| Thành phần | Công nghệ |
|---|---|
| Markup | HTML5 |
| Styling | CSS3 + [Bootstrap 5.3.1](https://getbootstrap.com/) |
| Logic | Vanilla JavaScript (ES5) |
| Âm thanh | [Howler.js 2.2.3](https://howlerjs.com/) |

Không dùng framework (React/Vue), không build step — mở file là chạy.

---

## Cài đặt & chạy

### Cách 1 — Mở trực tiếp

```bash
# Clone repo
git clone https://github.com/<username>/spell-countdown-lol.git
cd spell-countdown-lol

# Mở index.html bằng trình duyệt
open index.html        # macOS
xdg-open index.html    # Linux
start index.html       # Windows
```

### Cách 2 — Local server (khuyến nghị)

Một số trình duyệt chặn audio khi mở file `file://`. Dùng local server để tránh lỗi này:

```bash
# Python 3
python3 -m http.server 8080

# Hoặc Node.js (npx)
npx serve .
```

Truy cập: **http://localhost:8080**

---

## Hướng dẫn sử dụng

1. Chọn **lane/vị trí** tương ứng với đối thủ bạn muốn theo dõi
2. Chọn **spell hoặc mục tiêu** từ dropdown
3. Nhấn **Bắt đầu** ngay khi đối thủ dùng spell / objective bị hạ
4. Theo dõi đồng hồ đếm ngược và vòng progress quanh icon
5. Nhận **cảnh báo** khi còn ~20 giây và khi spell/objective sẵn sàng lại
6. Nhấn **Reset** để dừng timer hoặc **Reset tất cả** ở header

---

## Bảng cooldown mặc định

| Spell / Objective | Thời gian (giây) |
|---|---|
| Tốc biến (Flash) | 300 (5:00) |
| Lá chắn (Barrier) | 180 (3:00) |
| Dịch chuyển (Teleport) | 360 (6:00) |
| Kiệt sức (Exhaust) | 210 (3:30) |
| Tăng tốc (Ghost) | 210 (3:30) |
| Hồi máu (Heal) | 240 (4:00) |
| Thiêu đốt (Ignite) | 180 (3:00) |
| Trừng phạt (Smite) | 77 (~1:17) |
| Thanh tẩy (Cleanse) | 210 (3:30) |
| Tốc biến Sách phép | 255 (4:15) |
| Rồng (Dragon) | 300 (5:00) |
| Sử giả (Herald) | 360 (6:00) |
| Baron Nashor | 360 (6:00) |

> Cooldown có thể thay đổi theo patch game. Cập nhật trong `js/spell.js` → object `COOLDOWNS`.

---

## Cấu trúc thư mục

```
spell-countdown-lol/
├── index.html          # Trang chính
├── css/
│   └── spell.css       # Giao diện & theme LoL
├── js/
│   └── spell.js        # Logic đếm ngược & render UI
├── images/             # Icon spell, lane, logo
├── sound/
│   └── analog-timer.mp3
├── backup.html         # Bản backup cũ (dev/test)
└── README.md
```

---

## Tùy chỉnh

**Thêm lane hoặc spell mới** — chỉnh mảng `LANES`, `SUMMONER_SPELLS` hoặc `COOLDOWNS` trong `js/spell.js`.

**Đổi ngưỡng cảnh báo** — sửa hằng số `WARNING_THRESHOLD` (mặc định: 20 giây).

**Đổi theme màu** — chỉnh CSS variables ở `:root` trong `css/spell.css`.

---

## Lịch sử

| Phiên bản | Mô tả |
|---|---|
| v1.0 (08/2023) | Phiên bản đầu — HTML tĩnh, layout cơ bản |
| v2.0 (2026) | Redesign UI, render động bằng JS, sửa bug timer, thêm progress ring & responsive |

---

## Tác giả

**Meaningg17** — © 2023–2026

---

## License

Dự án mã nguồn mở cho mục đích học tập và sử dụng cá nhân. Hình ảnh League of Legends thuộc bản quyền Riot Games.
