# Nerede Ağrıyor?

Masa başı çalışan biri, ekrandaki insan silüeti üzerinde ağrıyan bölgeyi tıklar, ağrı tipini ve süresini seçer, karşılığında 4 dakikalık kişisel mikro-hareket planı alır.

BİLP2135 Web II final projesi. Tamamen istemci tarafında (saf HTML, CSS, vanilla JS ES modülleri) çalışır; framework, bundler, backend veya hesap sistemi yoktur.

**Canlı uygulama:** https://osmanardaodabas.github.io/nerede-agriyor/

## 3 Adımlık Hızlı Deneme

1. Giriş ekranından **Başla** butonuna bas.
2. İnsan silüeti üzerinde ağrıyan bölgeyi seç (en fazla 3 bölge; klavyeyle `Tab` + `Enter`).
3. Ağrı tipini ve süresini seçip **Planımı oluştur** de; çıkan kartlarda **Yapamadım**, **Yazdır** ve **Bugün yaptım** butonlarını dene.

## Demo senaryoları

Sunumda doğrudan hazır plan ekranına gitmek için:

- **Senaryo A (sağ omuz + sertlik + 1-3 gün — nazik ağırlıklı, bant yok):** https://osmanardaodabas.github.io/nerede-agriyor/?s=a
- **Senaryo B (sol bel + uyuşma + 6 haftadan fazla — turuncu bant, yumuşak hareketler, katlanma yok):** https://osmanardaodabas.github.io/nerede-agriyor/?s=b

## Hata yönetimi

- Bölge seçmeden Devam (Bölge seçimi ekranı): buton 400ms titrer, altında satır içi hata çıkar, odak ilk bölgeye gider ve hata `aria-live` ile duyurulur.
- Ağrı tipi seçmeden Devam (Sorular ekranı): buton 400ms titrer, altında satır içi hata çıkar, odak çip grubuna gider ve hata `aria-live` ile duyurulur.
- Hareket verisi yüklenemezse (Plan ekranı): *"Hareketler yüklenemedi, tekrar dene."* mesajı ve **Tekrar dene** butonu gösterilir.
- `localStorage` boş veya bozuksa (Takip ekranı): uygulama çökmeden boş durum metni gösterir, tüm veriler JSON olarak saklanır.
- Hareket uygun değilse / alternatif yoksa (Plan ekranı — **Yapamadım**): kart solar, varsa aynı süreli alternatif gelir; yoksa kart *atlandı* olur ve toplam süre güncellenir.

## Proje Yapısı

- `index.html` — Tek sayfa kabuğu ve 5 ekran bölümü
- `styles/tokens.css` — Renk, boşluk, punto, yarıçap ve gölge değişkenleri
- `styles/base.css` — Reset, tipografi, odak halkaları, `prefers-reduced-motion`
- `styles/app.css` — Mobil öncelikli ekran düzenleri (360px+)
- `styles/print.css` — Plan yazdırma düzeni (A4)
- `js/main.js` — Başlatma, yönlendirme, URL senaryoları (`?s=a` / `?s=b`)
- `js/state.js` — Merkezi `state` nesnesi ve güncelleme fonksiyonları
- `js/govde.js` — Birleşik inline gövde SVG'si, vurgulama ve klavye gezinmesi
- `js/plan.js` — Saf puanlama, filtreleme ve güvenlik bayrakları
- `js/render.js` — Ekran render'ları, hata/uyarı duyuruları ve odak yönetimi
- `js/store.js` — `localStorage` JSON katmanı (son plan, 7 günlük şerit, tercih)
- `data/movements.json` — 12 bölge için 40 mikro-hareket kaydı
- `docs/` — [KARARLAR.md](docs/KARARLAR.md), [KOD-REHBERI.md](docs/KOD-REHBERI.md), [KAYNAKCA.md](docs/KAYNAKCA.md), [DENEME-KAYDI.md](docs/DENEME-KAYDI.md)

## Yapay Zekâ Beyanı

Veri taslağı ve düzen için yapay zekâdan destek alındı; hareket açıklamaları kaynaklarla karşılaştırılarak elle kontrol edildi.

## Not ve Lisans

Tıbbi tavsiye değildir. MIT lisansı ile yayınlanmıştır (`LICENSE`).
