# Tasarım ve Teknik Kararlar

Bu dosya, **Nerede Ağrıyor?** geliştirilirken alınan temel kararları ve gerekçelerini tek paragraflık özetler hâlinde kaydeder.

## Silüet İçin İzlenmiş SVG Kullanılması

İlk el çizimi path denemelerinde insan oranları ve kol/bacak ayrımı yeterince doğal durmadı; `assets/govde.svg` içindeki izlenmiş insan silüeti doğrudan `js/govde.js` içine `SILUET_D` olarak alındı ve `viewBox="74 12 128 345"` ile kadraja kırpıldı. Böylece hem ek ağ isteği olmadan tek inline SVG ile hızlı çizim elde edildi hem de mobil ve masaüstünde dengeli, tanınabilir bir gövde formu korundu.

## Bölgelerin `clipPath` İle Kırpılması

Etkileşimli bölge poligonlarının kenarlarını doğrudan gövde eğrisine uydurmak karmaşık Bézier parçaları gerektirip bakım maliyetini artıracaktı. Bunun yerine tüm 17 bölge poligonu ve 13 eklem çizgisi `<g clip-path="url(#govde-kirp)">` içine alındı, `SILUET_D` dış konturu ise `pointer-events: none` ile en üst katmana (`path.siluet-cizgi`) kondu. Bu sayede poligonlar gövde dışına taşsa bile seçili dolgu pikselleri silüete tam kırpılıyor, dış kontur her zaman net kalıyor ve `tests/audit-clip.mjs` ile 0 boşluk / 0 çakışma / 0 sızıntı doğrulanıyor.

## En Fazla 3 Bölge Sınırı

Projenin temel vaadi, 40 dakikalık videolar arasında kaybolmadan 4 dakikalık uygulanabilir bir mikro-hareket planı sunmaktır. Kullanıcı çok sayıda bölge seçtiğinde 3 hareketlik planın odak noktası kaybolacağından sınır `MAX_REGIONS = 3` olarak belirlendi; 4. bölgeye tıklandığında en eski seçim otomatik çıkarılıp kullanıcıya hem satır içi uyarı hem de `aria-live` duyurusu veriliyor.

## Güvenlik Bantları

Uygulama tanı veya tedavi yerine geçmeyen bir mola rehberi olduğundan riskli durumları sessizce geçmek yerine görünür biçimde işaretlemek gerekir. `evaluateSafetyFlags` fonksiyonu `uyusma` veya `6 haftadan uzun süren zonklama` seçildiğinde turuncu bant, `ateş / travma sonrası` kutusu işaretlendiğinde kırmızı bant gösterir; aynı anda puanlama `"nazik"` hareketlere `+2` ekleyerek planı yumuşatır ve altbilgide her ekranda *"Tıbbi tavsiye değildir."* notu kalır.

## `localStorage` Şeması

Sunucu, hesap sistemi ve API anahtarı olmadan son planı hatırlamak ve 7 günlük takip şeridini göstermek için yalnızca tarayıcıdaki `localStorage` kullanıldı. Üç ayrı anahtar (`neredeAgriyor:lastPlan`, `neredeAgriyor:tracking`, `neredeAgriyor:preferences`) sadece `JSON.stringify` ve `JSON.parse` üzerinden yönetilir; ham string yazılmaz ve depolama boş, bozuk ya da erişilemez olduğunda `readJson` güvenli varsayılan değer döndürerek çökmeyi önler.

## `diz` → `bacak` Yeniden Adlandırması

Kırpılmış silüet üzerindeki alt ekstremite bölgesi kasık altından ayak bileğine kadar tüm bacağı (`y=197..332`) kapsadığı hâlde eski kimliği `diz-sag` / `diz-sol` olarak kalmıştı ve bu isim ekranda kafa karışıklığı yaratıyordu. Ayrıca bölgedeki hareketler (baldır germe, otururken bacak uzatma, üst bacak germe) zaten tüm bacağa hitap ettiğinden kimlikler `bacak-sag` / `bacak-sol`, etiketler `"Sağ bacak"` / `"Sol bacak"` olarak güncellendi; `movements.json` içindeki iki başlık (`Otururken sağ/sol bacak uzatma`) ve tüm `alternatif_id` bağlantıları tutarlı hâle getirildi.

## Dokunma Katmanının Kırpma Dışına Alınması

SVG'de `<clipPath>` yalnızca görsel çizimi değil, işaretçi (`pointer`) hit test'ini de kırpar. `360px` mobilde el (`17–18×21px`), ayak (`25–26×22px`), bilek (`16–17×22px`) ve boyun (`36×18px`) gibi bölgeler silüet içine kırpıldığında parmakla güvenli dokunma için dar kalıyordu. Görünür bölge poligonlarını bozmadan dokunma hedefini büyütmek amacıyla `g.dokunma` katmanı `<g clip-path="url(#govde-kirp)">` sarmalayıcısının **dışına** ve görünür bölgelerin **altına** kondu (`defs → .zemin → .siluet → .dokunma → g[clip-path] → .siluet-cizgi`). Her şeffaf `<path class="dokunma-alani">` `fill="none"`, `pointer-events="all"` ve `aria-hidden="true"` taşır; böylece görünür dolgu ve klavye/Tab sırası değişmez, silüet içindeki tüm tıklamalar hâlâ üstteki kırpılmış `<g class="bolge">` elemanına gider, dış boşluktaki dokunuşlar ise ilgili bölgeyi yakalar. Bu genişletme WCAG 2.2 AA `24×24 px` eşiğini 17/17 bölgede rahatça aşar; en küçük tek eksen 30 px'tir (ayak bölgeleri). Bacak bölgesine sızmayı kapatmak için ayak bölgelerinin üst kenarı (`y=332`) kilitlendiğinden yükseklikleri `45 px`'ten `30 px`'e indi. Genişleme `viewBox` kenarı ve komşu kırpılmış bölge sınırıyla kısıtlı olduğundan `44×44 px` AAA hedefine her bölgede ulaşılamaz.
