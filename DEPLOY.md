# 🎮 OfficeFPS — Deploy Rehberi

## ADIM 1 — GitHub'a Yükle

### 1.1 Yeni repo oluştur
1. https://github.com adresine git, giriş yap
2. Sağ üstteki **"+"** butonuna tıkla → **"New repository"**
3. Repository name: `office-fps`
4. **Public** seç (ücretsiz deploy için)
5. **"Create repository"** butonuna bas

### 1.2 Dosyaları yükle
Repo sayfasında **"uploading an existing file"** linkine tıkla.

Şu dosyaları sürükle-bırak ile yükle:
- `server.js`
- `package.json`
- `render.yaml`
- `.gitignore`
- `public/` klasörü içindeki `index.html` dosyasını da yükle
  (önce "public" klasörü oluştur: Add file → Create new file → `public/index.html` yaz, içini yapıştır)

**"Commit changes"** butonuna bas.

---

## ADIM 2 — Render.com'a Deploy Et

1. https://render.com adresine git
2. **"Get Started for Free"** → GitHub ile giriş yap
3. **"New +"** → **"Web Service"** seç
4. **"Connect a repository"** → `office-fps` reposunu seç
5. Ayarlar otomatik dolar (render.yaml sayesinde), sadece kontrol et:
   - **Name:** office-fps
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
6. **"Create Web Service"** butonuna bas

Deploy ~2 dakika sürer. Bitince sana şöyle bir link verir:
```
https://office-fps-xxxx.onrender.com
```

Bu linki arkadaşlarınla paylaş, hepiniz aynı anda oynayabilirsiniz! 🎉

---

## ⚠️ Ücretsiz Plan Notu

Render'ın ücretsiz planında sunucu **15 dakika kullanılmazsa uyku moduna** girer.
İlk açılışta 30-60 saniye bekleyebilirsin (uyanması için).
Oyun sırasında bu olmaz, sadece uzun süre kimse bağlanmazsa.
