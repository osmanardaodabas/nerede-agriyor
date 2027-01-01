# Test Betikleri

Bu klasör, **Nerede Ağrıyor?** projesinin otomatik geometri, kırpma ve regresyon test betiklerini içerir.

> **Not:** Tarayıcı tabanlı test betiklerini çalıştırmadan önce yerel sunucu `4180` portunda açık olmalıdır (ör. `python -m http.server 4180 --bind 127.0.0.1`). `audit-clip.mjs` kendi geçici yerel sunucusunu da otomatik başlatır ve iş bitince kapatır.

## Betikler

- `tests/audit-clip.mjs` — `SILUET_D` ve `clipPath#govde-kirp` yapısını, 5px ızgara kapsamasını (0 boşluk / 0 çakışma), 17 bölgenin tamamında gerçek piksel kırpma sızıntısını, 360px mobil taşmayı ve `?s=a` / `?s=b` senaryolarını doğrular.
- `tests/test-neighbor-leak.mjs` — `360×740` mobil emülasyonda 10 komşu bölge çiftinde ortak sınırın her iki tarafına 3 px ve 5 px içeri toplam 40 noktada `elementFromPoint()` atarak yanlış bölge sızması olup olmadığını kontrol eder (kendi geçici sunucusunu açar, ayrı sunucu gerekmez).

## Çalıştırma

```bash
# Kırpma ve regresyon testi (ekran görüntüsü kaydetmeden)
node tests/audit-clip.mjs

# Ekran görüntülerini belirtilen klasöre kaydederek
node tests/audit-clip.mjs --out-dir ./tmp-screenshots

# Komşu sızma testi (sunucu gerekmez)
node tests/test-neighbor-leak.mjs
```
