# Trứng Đồ Chơi của Bami

Game 3D cho bé tập viết chữ, đếm số và học tiếng Anh. Học xong được sao và xu để quay trứng, sưu tầm 42 đồ chơi trong 4 bộ (12 xe, 6 máy bay, 12 động vật, 12 khủng long). Mỗi bộ mở một mini-game.

- Không quảng cáo, không mua bán, không gửi dữ liệu đi đâu. Tiến độ chỉ lưu trên máy đang chơi.
- Menu bố mẹ: giữ nút bánh răng ở màn hình chào.
- Chạy: mở `index.html` qua một máy chủ web tĩnh (GitHub Pages hoặc `python3 -m http.server`). Không cần cài hay build.

## Mã nguồn

`js/` luật chơi và màn hình, `assets/` đồ chơi 3D, nét chữ và giọng đọc, `vendor/` three.js, `fonts/` phông chữ.

## Ghi công

- three.js r180 (MIT)
- Baloo 2 (SIL OFL 1.1), chữ trên màn hình
- Playwrite Việt Nam của TypeTogether (SIL OFL 1.1), dáng chữ tập viết
- Giọng tiếng Việt tổng hợp bằng VieNeu-TTS, giọng Trúc Ly (Apache 2.0), giọng tiếng Anh tổng hợp bằng Kokoro (Apache 2.0)
- Đồ chơi, nhân vật, nhạc và hiệu ứng âm thanh được làm riêng cho game này
