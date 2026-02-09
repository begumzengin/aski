# askı Mobile App - Kurulum Hatası ve Çözümü

## ⚠️ "Too Many Open Files" Hatası

Expo başladı ancak MacOS dosya izleme limiti nedeniyle hata aldı.

## 🔧 Çözüm

Aşağıdaki komutu terminalden çalıştırın:

```bash
# Watctman'i yükle (dosya izleme aracı)
brew install watchman

# Veya mevcut file descriptor limitini artır
ulimit -n 4096
```

Sonra Expo'yu tekrar başlatın:

```bash
cd /Users/begumzengin/.gemini/antigravity/scratch/aski/mobile
npx expo start
```

Expo başladığında **`i` tuşuna bas** iOS simulator'u açmak için.

## ✅ Tamamlanan İşler

- ✅ Package versiyonları düzeltildi (Expo SDK 51, React Native 0.74)
- ✅ Dependencies kuruldu (1201 package)
- ✅ TypeScript config düzeltildi
- ✅ Expo server başlatıldı (QR kod göründü)

## 📱 Backend API Durumu

Backend zaten çalışıyor:
- http://localhost:3000

## 🎯 Sıradaki Adımlar

1. **Watchman'i kur** (yukarıdaki komut)
2. **Expo'yu tekrar başlat** (`npx expo start`)
3. **iOS Simulator'u aç** (i tuşuna bas)
4. **Uygulamayı test et:**
   - Register ol
   - Kıyafet ekle  
   - Kombin oluştur
   - İstatistikleri gör

---

**Not:** Eğer watchman yüklemek istemiyorsan, Expo'yu her başlatmadan önce `ulimit -n 4096` komutunu çalıştır.
