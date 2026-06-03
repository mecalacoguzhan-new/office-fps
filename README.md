# 🎮 OfficeFPS — Multiplayer Browser FPS

Ofiste arkadaşlarınla oynayabileceğin, kurulum gerektirmeyen browser tabanlı FPS oyunu.

## Kurulum (1 dakika)

Node.js gereklidir: https://nodejs.org

```bash
# 1. Klasöre gir
cd office-fps

# 2. Bağımlılıkları yükle
npm install

# 3. Sunucuyu başlat
npm start
```

Sunucu `http://localhost:3000` adresinde çalışır.

## Oynama

1. **Sunucuyu başlatan kişi** tarayıcıda `http://localhost:3000` açar
2. "YENİ ODA OLUŞTUR" butonuna basar, 5 haneli **oda kodu** görür
3. **Diğer oyuncular** aynı ağdaysa `http://[sunucu-ip]:3000` adresini açar
4. Oda kodunu girerek katılırlar

> Sunucunun IP'sini öğrenmek için: `ipconfig` (Windows) veya `ifconfig` (Mac/Linux)

## Kontroller

| Tuş | Eylem |
|-----|-------|
| WASD | Hareket |
| Fare | Bakış açısı |
| Sol Tık | Ateş et |
| Shift | Sprint |
| Tab | Skor tablosu |
| ESC | Fare kilidi aç |

## Özellikler

- ✅ Oda kodu sistemi (5 haneli)
- ✅ First-person kamera
- ✅ 3D kapalı arena harita (koridorlar, bariyerler, sütunlar)
- ✅ Sağlık barı + 3 saniyelik respawn
- ✅ Kill feed (kim kimi öldürdü)
- ✅ Skor tablosu (K/D oranı)
- ✅ Renkli oyuncu modelleri (her oyuncuya farklı renk)
- ✅ Mermi görsel efekti
- ✅ Sis/atmosfer efekti
- ✅ 8 farklı spawn noktası

## Teknik Detaylar

- **Frontend**: Three.js r128 (WebGL 3D)
- **Backend**: Node.js + Express + Socket.io
- **Multiplayer**: WebSocket (gerçek zamanlı)
- **Port**: 3000 (değiştirmek için: `PORT=8080 npm start`)
