# Kod Rehberi (Sunum İçin Akış Zinciri)

Bu rehber, **Nerede Ağrıyor?** uygulamasındaki bir tıklamanın veriden ekrana uzanan zincirini satır satır açıklar.

## 1. Genel Akış Zinciri

Sunumda özet zincir olarak şu sırayı kullanabilirsin:

```text
handleRegionClick → state.toggleRegion → plan.build → render.plan
```

Koddaki birebir fonksiyon eşleşmeleri:

| Özet adım | Dosya | Gerçek fonksiyon |
|---|---|---|
| `handleRegionClick` | `js/govde.js` → `js/main.js` | `mountBodySvg` (`click`/`keydown`) → `handleToggleRegion(regionId)` |
| `state.toggleRegion` | `js/state.js` | `toggleRegion(regionId)` |
| `plan.build` | `js/plan.js` | `buildPlan(state.movements, input)` |
| `render.plan` | `js/render.js` | `renderPlanScreen(handlers)` |

## 2. Bölge Tıklaması Satır Satır (`bacak-sag` örneği)

1. **`js/govde.js` (`mountBodySvg`)**
   - `buildBodySvgMarkup()` ile gövde SVG'si `#body-svg-host` içine inline basılır.
   - Her `<g class="bolge" id="..." tabindex="0" role="button" aria-pressed="false">` elemanına `click` ve `keydown` (`Enter`/`Space`) olayı bağlanır.
   - Kullanıcı sağ bacağa tıkladığında `onToggleRegion("bacak-sag")` çalışır.
2. **`js/main.js` (`handleToggleRegion`)**
   - `toggleRegion("bacak-sag")` ile merkezi `state` güncellenir.
   - `setRegionError("")` eski doğrulama hatasını temizler.
   - `updateRegionSelectionUI(handleToggleRegion)` ekranı günceller.
   - `announce("Sağ bacak seçildi.")` `aria-live="polite"` alanından ekran okuyucuya duyuru yapar.
3. **`js/state.js` (`toggleRegion`)**
   - `REGION_LABELS["bacak-sag"]` ile kimlik doğrulanır (`"Sağ bacak"`).
   - Bölge zaten seçiliyse diziden çıkarılır.
   - Seçili değilse ve `selectedRegions.length >= 3` ise `shift()` ile en eski seçim düşürülür ve `state.regionWarning` doldurulur.
   - Yeni kimlik `state.selectedRegions.push("bacak-sag")` ile eklenir.
4. **`js/render.js` (`updateRegionSelectionUI`)**
   - `updateBodySvgSelection` (`js/govde.js`) kök SVG'ye `.has-selection`, ilgili `<g>`'ye `.is-selected` ve `aria-pressed="true"` verir.
   - Seçim kartı başlığının sağındaki `#region-counter` (`X / 3 seçili`), 3 hücreli ilerleme çubuğu ve çip listesi yenilenir.

## 3. Kırpılmış Silüet + `clipPath` Mimarisi (`js/govde.js`)

SVG `viewBox="74 12 128 345"` ile izlenmiş gövde sınırına kırpılmıştır. Katman sırası sabittir:

1. `<defs><clipPath id="govde-kirp"><path d="${SILUET_D}" /></clipPath></defs>`
2. `<ellipse class="zemin" ... />` — ayak altındaki ince zemin gölgesi
3. `<path class="siluet" d="${SILUET_D}" />` — tek parça taban silüet dolgusu
4. `<g clip-path="url(#govde-kirp)">` — içinde 17 etkileşimli `<g class="bolge">` poligonu ve 13 `<line>` eklem ayırıcısı (`.eklemler`)
5. `<path class="siluet-cizgi" d="${SILUET_D}" aria-hidden="true" />` — `pointer-events: none` ile dolgunun üstünde duran temiz dış kontur

Bu düzen sayesinde dış kenarları gövdeden taşan poligonlar (omuz, bel, bacak vb.) silüetin doğal kıvrımını birebir izler; hiçbir seçili renk dışarı taşmaz.

**17 bölge (DOM / Tab sırası):** `bas`, `boyun`, `omuz-sag`, `omuz-sol`, `ust-sirt`, `bel-sag`, `bel-sol`, `dirsek-sag`, `dirsek-sol`, `elbilegi-sag`, `elbilegi-sol`, `el-sag`, `el-sol`, `bacak-sag`, `bacak-sol`, `ayak-sag`, `ayak-sol`.

Not: Önden görünümde `*-sag` görüntünün sol yarısına (`x <= 138`), `*-sol` sağ yarısına (`x >= 138`) karşılık gelir. Eski `diz-sag` / `diz-sol` kimlikleri tüm bacağı kapsadığı için `bacak-sag` / `bacak-sol` olarak yeniden adlandırılmıştır.

## 4. Plan Üretimi ve Puanlama Fonksiyonu (`js/plan.js`)

`handleGeneratePlan` (`js/main.js`) çift tıklamayı `state.isGeneratingPlan` kilidiyle önler, `data/movements.json` verisini (`55` kayıt) yükler ve `buildPlan` fonksiyonunu çağırır:

1. **`evaluateSafetyFlags`:** `uyusma` veya `6-hafta-plus` + `zonklama` varsa turuncu bant; `hasFeverOrTrauma` işaretliyse kırmızı bant üretir.
2. **Bölge ve kontrendikasyon filtresi:** Yalnızca seçilen bölgelerdeki hareketler alınır. Ağrı tipi `kontrendike` listesindeyse ve geçerli bir `alternatif_id` varsa hareket elenir.
3. **`scoreMovement` puanlaması:**
   - Başlangıç puanı: `0`
   - Ağrı tipi `tipler` listesindeyse: **`+3`**
   - Süre `6 haftadan az` VE seviye `"orta"` ise: **`+2`**
   - Güvenlik bayrağı açık VE seviye `"nazik"` ise: **`+2`**
   - Ağrı tipi `kontrendike` listesindeyse: **`−5`**
4. **Sıralama ve seçim:** Yüksek puandan düşüğe sıralanır; eşitlikte `id`'ye göre alfabetik sabit sıralama uygulanır. İlk 3 hareket seçilir; planda hiç `"nazik"` hareket yoksa son sıra en yüksek puanlı `"nazik"` hareketle değiştirilir.
5. **Kayıt ve render:** Sonuç `saveLastPlan` (`js/store.js`) ile `localStorage`'a JSON olarak yazılır, ardından `renderPlanScreen` (`js/render.js`) kartları çizer ve odağı `h2#plan-title` başlığına taşır.

## 5. `localStorage` Katmanı ve Kısayollar

- **`js/store.js`:** `neredeAgriyor:lastPlan`, `neredeAgriyor:tracking`, `neredeAgriyor:preferences` anahtarları yalnızca `JSON.stringify` / `JSON.parse` ile kullanılır. Bozuk/boş veri durumunda uygulama çökmez.
- **URL senaryoları (`js/main.js`):** `?s=a` (`omuz-sag + sertlik + 1-3-gun`) ve `?s=b` (`bel-sol + uyusma + 6-hafta-plus`) açılışta doğrudan Plan ekranına gider.
- **Klavye `Esc`:** Odak bir form alanında değilse bir önceki ekrana döner (`plan → sorular → bolge → giris`, `takip → giris`).
