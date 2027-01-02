# Ağrı Haritası

Ağrı Haritası; masa başı çalışan birinin ekrandaki insan silüeti üzerinde ağrıyan bölgeyi tıklayıp ağrı tipini ve süresini seçerek 4 dakikalık kişisel mikro-hareket planı aldığı tek sayfalık bir web uygulamasıdır.

**Canlı uygulama:** https://osmanardaodabas.github.io/nerede-agriyor/

## 3 adımda dene

1. **Bölge seç:** Girişten **Başla** de ve insan silüeti üzerinde en fazla 3 ağrı bölgesi işaretle.
2. **Ağrı tipini işaretle:** Ağrı tipini ve süresini seç; varsa ateş veya travma kutusunu belirt.
3. **Planını al:** 3 hareketten oluşan 4 dakikalık planını gör, **Yapamadım** veya **Bugün tamamladım** ile ilerle.

## Demo senaryoları

- **Senaryo A (sağ omuz + sertlik + 1-3 gün — nazik ağırlıklı, bant yok):** https://osmanardaodabas.github.io/nerede-agriyor/?s=a
- **Senaryo B (sol bel + uyuşma + 6 haftadan fazla — turuncu bant, yumuşak hareketler, katlanma yok):** https://osmanardaodabas.github.io/nerede-agriyor/?s=b

## Hata yönetimi

- Bölge seçmeden Devam (Bölge seçimi ekranı): buton 400ms titrer, altında satır içi hata çıkar, ilk bölgeye odaklanır ve hata `aria-live` ile duyurulur.
- Ağrı tipi seçmeden Devam (Sorular ekranı): buton 400ms titrer, altında satır içi hata çıkar, çip grubuna odaklanır ve hata `aria-live` ile duyurulur.
- Hareket verisi yüklenemezse (Plan ekranı): *"Hareketler yüklenemedi, tekrar dene."* mesajı ve **Tekrar dene** butonu gösterilir.
- `localStorage` boş veya bozuksa (Takip ekranı): uygulama çökmeden boş durum metni gösterir; tüm veriler JSON olarak saklanır.
- Hareket uygun değilse / alternatif yoksa (Plan ekranı — **Yapamadım**): kart solar, varsa aynı süreli alternatif gelir; yoksa kart *atlandı* olur ve toplam süre güncellenir.

## Erişilebilirlik

- **Klavye:** 17 bölgenin tamamı `tabindex="0"`, `role="button"`, `aria-pressed` ve `aria-label` taşır; `Tab`/`Shift+Tab` ile gezilir, `Enter`/`Space` ile seçilir, `Esc` ile bir önceki ekrana dönülür.
- **Canlı duyurular (`aria-live`):** Bölge ekleme/çıkarma, doğrulama hataları, plan oluşumu ve bölge sayacı ekran okuyucuya duyurulur; geçişlerde odak hedef `h2` başlığına taşınır.
- **Kontrast:** Krem zemin (`#f7f5f1`) üzerinde koyu metin (`#1c1b18`) ve tek vurgu rengi (`#0f6b5c`) ile temel renk çiftleri 4.5:1 üzerindedir.
- **Dokunma hedefi ve hareket tercihi:** Etkileşimli kontroller en az `44px` dokunma hedefine sahiptir; `prefers-reduced-motion` ayarında animasyon ve geçişler kapanır. Silüet dışına taşan şeffaf bir dokunma katmanı küçük bölgelerde (el, ayak, bilek, boyun) dokunma hedefini büyütür. En küçük tek eksen 30 px'tir (ayak bölgeleri); WCAG 2.2 AA'nın 24×24 eşiğinin üzerindedir. Bacak bölgesine sızmayı kapatmak için ayak bölgelerinin üst kenarı kilitlendiğinden yükseklikleri 45 px'ten 30 px'e indi; 44×44 AAA hedefine ise yalnızca bazı bölgelerde ulaşılır çünkü genişleme viewBox kenarı ve komşu bölge sınırıyla kısıtlıdır. Görünür dolgu değişmez.

## Teknik yapı

Saf HTML, CSS ve vanilla JS (ES modülleri) ile build adımı olmadan çalışır. `17 bölge / 55 hareket` içerir.

```text
index.html              Tek sayfa kabuğu ve 5 ekran bölümü
styles/
  tokens.css            Renk, boşluk, punto, yarıçap ve gölge değişkenleri
  base.css              Reset, tipografi, odak halkaları, prefers-reduced-motion
  app.css               Mobil öncelikli (360px+) ekran düzenleri
js/
  main.js               Başlatma, yönlendirme, URL senaryoları (?s=a / ?s=b)
  state.js              Merkezi state nesnesi ve bölge güncelleme fonksiyonları
  govde.js              İzlenmiş silüet + clipPath içine kırpılmış 17 bölge SVG'si
  plan.js               Saf filtreleme, puanlama ve güvenlik bayrakları
  render.js             Ekran render'ları, hata/uyarı duyuruları ve odak yönetimi
  store.js              localStorage JSON katmanı (son plan, 7 günlük şerit, tercih)
data/
  movements.json        17 bölge için 55 mikro-hareket kaydı
docs/
  KARARLAR.md           Tasarım ve teknik kararların gerekçeleri
  KOD-REHBERI.md        Tıklamanın state'ten ekrana zinciri (sunum rehberi)
  KAYNAKCA.md           55 hareket için kaynak eşleme tablosu
  DENEME-KAYDI.md       Kullanıcı testi kaydı şablonu ve ajan koşu kayıtları
  once.png              Önce karşılaştırma görseli (208b561, 1040×680)
  sonra.png             Sonra karşılaştırma görseli (güncel hâl, 1040×680)
  deneme-2-once.png     Deneme 2 mobil önce görseli (208b561, 360×740)
  deneme-2-sonra.png    Deneme 2 mobil sonra görseli (güncel hâl, 360×740)
tests/
  audit-clip.mjs        clipPath, 5px ızgara ve piksel sızıntı regresyon testi
  README.md             Test betikleri çalıştırma rehberi
assets/                 İzlenmiş gövde SVG, ikonlar ve favicon
LICENSE                 MIT lisansı
```

**Kırpılmış silüet + bölge katmanı mimarisi:** `js/govde.js` içinde katman sırası `defs (clipPath#govde-kirp) → ellipse.zemin → path.siluet → g[clip-path] (17 bölge + 13 eklem çizgisi) → path.siluet-cizgi` şeklindedir. Dış kenarları gövde dışına taşan bölge poligonları silüet konturuna kırpılır; üstteki `siluet-cizgi` katmanı `pointer-events: none` ile temiz bir dış hat çizer.

**Puanlama formülü (`js/plan.js`):**

- `skor = 0`
- Seçili ağrı tipi hareketin `tipler` listesindeyse: `+3`
- Süre `6 haftadan az` ve hareket seviyesi `"orta"` ise: `+2`
- Güvenlik bayrağı açık ve hareket seviyesi `"nazik"` ise: `+2`
- Seçili ağrı tipi `kontrendike` listesindeyse: `−5` (geçerli alternatifi varsa hiç gösterilmez)
- Eşitlikte `id`'ye göre sabit sıralama yapılır; ilk 3 hareket seçilir ve en az bir `"nazik"` hareket garanti edilir.

## Veri kaynakları

55 hareketin tamamının kaynak eşleme listesi için [docs/KAYNAKCA.md](docs/KAYNAKCA.md) dosyasına bak.

## Yapay zekâ beyanı

Veri taslağı ve düzen için yapay zekâdan destek alındı; hareket açıklamaları kaynaklarla karşılaştırılarak elle kontrol edildi.

## Lisans

MIT lisansı ile yayınlanmıştır — ayrıntılar için [LICENSE](LICENSE).

## Tıbbi tavsiye değildir

Tıbbi tavsiye değildir. Bu uygulama günlük mola ve hafif hareket rehberliği amaçlıdır; tanı veya tedavi yerine geçmez.

Depo adı (`nerede-agriyor`) tarihseldir; ürün adı Ağrı Haritası'dır.
