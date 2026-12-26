# Kod Rehberi (Sunum İçin Akış Zinciri)

Bu rehber, ekrandaki tek bir tıklamanın `state`'ten DOM'a kadar izlediği yolu satır satır anlatır.

## 1. Bir Bölgeye Tıklama Zinciri (Örn: "Sağ omuz")

1. **Olay dinleyicisi — `js/govde.js` (`mountBodySvg`)**
   - Gövde SVG'si inline olarak `#body-svg-host` içine basılır.
   - Her `<g class="bolge" id="omuz-sag" tabindex="0" role="button">` elemanına `click` ve `keydown` (`Enter` / `Space`) dinleyicisi eklenir.
   - Tıklama olduğunda `onToggleRegion("omuz-sag")` çağrılır.

2. **Yönlendirici işlev — `js/main.js` (`handleToggleRegion`)**
   - `toggleRegion("omuz-sag")` fonksiyonunu çağırarak merkezi `state` nesnesini günceller.
   - Eski hata mesajını `setRegionError("")` ile temizler.
   - Arayüz güncellemesini tetikler: `updateRegionSelectionUI(handleToggleRegion)`.
   - `announce("Sağ omuz seçildi.")` ile ekran okuyucunun `aria-live` alanını günceller.

3. **Durum güncellemesi — `js/state.js` (`toggleRegion`)**
   - `regionId` geçerli mi kontrol edilir (`REGION_LABELS[regionId]`).
   - Zaten seçiliyse diziden çıkarılır.
   - Seçili değilse ve dizide 3 eleman varsa `shift()` ile en eski bölge düşürülür, `state.regionWarning` doldurulur.
   - Yeni bölge `state.selectedRegions.push(regionId)` ile eklenir ve sonuç (`action`, `removedId`) döndürülür.

4. **Ekran güncellemesi — `js/render.js` (`updateRegionSelectionUI`)**
   - `updateBodySvgSelection` çağrılır (`js/govde.js`).
   - Kök SVG'ye `.has-selection` eklenir (diğer bölgeler soluklaşır).
   - Seçilen `<g>` elemanına `.is-selected` eklenir ve `aria-pressed="true"` yapılır.
   - Sağ paneldeki sayaç (`1 / 3 seçili`), seçili bölge listesi (`ul#selected-regions-list`) ve gerekiyorsa 4. bölge uyarısı yenilenir.

## 2. "Planımı oluştur" Akış Zinciri

1. `js/render.js` içindeki `<form id="questions-form">` `submit` olayını yakalar ve `handlers.onSubmit()` (`handleGeneratePlan`) çağrılır.
2. `js/main.js` (`handleGeneratePlan`):
   - `state.isGeneratingPlan` kilit bayrağını kontrol ederek çift tıklamayı engeller.
   - `state.painType` boşsa butonu 400ms titretir (`shakeElement`), `#pain-type-error` içine uyarı yazar, `announce` çalıştırır ve odak `#pain-type-group`'a taşınır.
   - `loadMovements()` ile `data/movements.json` verisi hazır değilse çekilir. Hata varsa plan ekranında yeniden deneme kutusu açılır.
3. `js/plan.js` (`buildPlan`):
   - `evaluateSafetyFlags` ile turuncu veya kırmızı bant koşullarını kontrol eder.
   - Kontrendike olup alternatifi bulunan hareketleri eler.
   - Her adayı `scoreMovement` ile puanlar (`+3`, `+2`, `+2`, `-5`) ve eşitlikte `id`'ye göre sıralar.
   - En yüksek 3 hareketi alır; en az birinin `"nazik"` olmasını garanti eder.
4. `js/store.js` (`saveLastPlan`):
   - Üretilen planı `JSON.stringify` ile `localStorage` içine yazar.
5. `js/main.js` (`openPlanScreen`):
   - `renderPlanScreen` HTML'i basar.
   - `showScreen("plan", "plan-title")` ekranı değiştirir ve odağı `h2` başlığına taşır.

## 3. Dosya Sorumluluk Özeti

| Dosya | Tek sorumluluğu |
|---|---|
| `js/state.js` | Merkezi durum nesnesi ve bölge ekleme/çıkarma |
| `js/govde.js` | Birleşik SVG oluşturma, vurgu ve klavye olayları |
| `js/plan.js` | Saf puanlama, filtreleme, güvenlik bandı ve alternatif |
| `js/store.js` | `localStorage` JSON okuma/yazma (son plan, 7 gün, tercih) |
| `js/render.js` | 5 ekranın HTML çıktısı, hata/uyarı kutuları ve `aria-live` |
| `js/main.js` | Başlatma, olay bağlantıları, `?s=a` / `?s=b` senaryoları |
