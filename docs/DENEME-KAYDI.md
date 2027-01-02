# Kullanıcı testi kaydı

Bu kayıtlar otomatik protokol koşularıyla doldurulmuştur; gerçek kullanıcı koşularıyla değiştirilebilir.

Görsel çiftleri, iki koşuda da gözlenen ortak kusurun (silüetin insan formundan uzak olması) düzeltilmesini belgeler.

Karşılaştırma, silüet ve bölge katmanının yeniden kurulduğu sürüm geçişini gösterir; güncel karelerde bu sürümde eklenen kullanım ipucu ve sayaç da görünür.

## Deneme 1
- Deneyen kişi: Ajan koşusu 1 (masaüstü, yönlendirme okumayan)
- Tarih: 2027-01-01
- Cihaz / tarayıcı: Başsız Chrome 159.0.8154.113, 1280x900
- Verilen tek cümle: "Kendi ağrına uygun bir plan almayı dene."
- Takıldığı adım: Sorular ekranından plan üretimi (0,527 sn; toplam koşu 1,499 sn; `Başla` tıklaması 0,012 sn, bölge seçimi 0,427 sn)
- Gözlem: 17 bölgenin tamamında `cursor: pointer`, `role="button"`, `tabindex="0"`, `aria-label` ve `:hover` kuralı vardı ancak gövde panelinin üstünde kısa kullanım ipucu yoktu (`hasPanelTopHint: false`). `2 / 3 seçili` sayacı görünürdü ve arka planla kontrastı `7.16:1` ölçüldü. Odak halkası (`#1d1d1b`, `2.5px`) odak dolgusuna karşı `7.30:1`, seçili dolguya karşı `5.24:1` kontrast verdi. Plan ekranında `Yapamadım` bağlantısı `85×44px`, `6.41:1` kontrast, çakışma `0` ve `Bugün yaptım` butonundan `57px` uzaktaydı; konsol hatası, 404 ve odak kaybı `0` ölçüldü.
- Yapılan iyileştirme: Gövde panelinin üstüne `"Bölgeye dokun, en fazla 3 seç"` ipucu eklendi (`95fe0aa`); masaüstü panel yüksekliği `526px → 551px` (`< 560px`). Odak halkası ve `Yapamadım` ölçümde zaten uygun çıktığı için değiştirilmedi.
- Önce: ![önce](once.png)
- Sonra: ![sonra](sonra.png)

## Deneme 2
- Deneyen kişi: Ajan koşusu 2 (mobil 360px, sınır zorlayan)
- Tarih: 2027-01-01
- Cihaz / tarayıcı: Başsız Chrome 159.0.8154.113, mobil emülasyon 360x740
- Verilen tek cümle: "Kendi ağrına uygun bir plan almayı dene."
- Takıldığı adım: 3. bölge seçimi tamamlandığında sınır uyarısının görünmemesi (`ayak-sol` tıklamasından ~0,099 sn sonra `warningHidden: true`; uyarı ancak 4. tıklama olan `bel-sag`'dan ~0,099 sn sonra çıktı) ve küçük bölgelerde (el, ayak, boyun) kırpılmış dokunma alanının `44px` altında kalması.
- Gözlem: 360x740 açılışında yatay taşma yoktu (`scrollWidth: 360`), gövde SVG'sinin %100'ü ilk ekrandaydı. Kırpma katmanı nedeniyle `elementFromPoint()` ile gerçek hit alanları `el-sag: 17×21px`, `el-sol: 18×21px`, `ayak-sag: 26×22px`, `ayak-sol: 25×22px`, `boyun: 36×18px`, `elbilegi-sag: 17×22px` ölçüldü. Her iki karşılaştırma karesinde (`deneme-2-once.png` ve `deneme-2-sonra.png`) aynı iki bölge (`bas` + `elbilegi-sag`) seçilidir.
- Yapılan iyileştirme: (1) 3. seçim tamamlandığında sınır uyarısı gösterilip `aria-live="polite"` ile duyuruldu (`1d0df84`). (2) `g[clip-path]` dışına ve görünür bölgelerin altına şeffaf `g.dokunma` katmanı eklendi (`a268801`, test güncellemesi `9acd398`): `boyun: 36×18 → 137×45px`, `ayak-sag: 26×22 → 68×45px`, `ayak-sol: 25×22 → 69×45px`, `el-sag: 17×21 → 40×45px` (`211 → 1569` hit px), `el-sol: 18×21 → 39×45px` (`212 → 1514` hit px), `elbilegi-sag: 17×22 → 41×33px`, `omuz-sag: 13×48 → 35×59px`, `dirsek-sag: 23×68 → 45×68px`, `bas: 41×45 → 137×45px`, `bacak-sag/sol: 36×158 → 68–69×158px`; 17/17 merkez tıklaması doğru.
- Önce: ![önce](deneme-2-once.png)
- Sonra: ![sonra](deneme-2-sonra.png)

## Deneme 3
- Deneyen kişi: Arkadaş (gerçek kullanıcı)
- Tarih: 2027-01-02
- Cihaz / tarayıcı: masaüstü, tarayıcı belirtilmedi
- Verilen tek cümle: "Kendi ağrına uygun bir plan almayı dene."
- Takıldığı adım: bölge seçiminde hover geri bildirimi yalnızca ilk seçimde çalıştı; buton sıraları ve adı kafa karıştırdı
- Gözlem: (1) İlk seçim öncesinde fare bölge üzerine gelince renk değişiyor ancak 1. seçim yapıldıktan sonra (`.has-selection` eklendiğinde) 2. ve 3. bölge üzerinde hover rengi değişmiyordu (`rgba(217, 212, 201, 0.55)` sabit kalıyordu). (2) Giriş ekranında uygulama adının ne yaptığını tek bakışta söyleyen kısa açıklayıcı satır eksik bulundu. (3) Plan ekranında birincil tamamlama butonu solda, `Geri` butonu sağda duruyordu. (4) `"Bugün yaptım"` etiketi yerine `"Bugün tamamladım"` ifadesi daha doğal bulundu. (5) Takip ekranında `Yeni plan oluştur` solda, `Girişe dön` sağda duruyordu.
- Yapılan iyileştirme: (1) `645430c` — `.has-selection` özgüllüğü (`(0,5,0)`) `.bolge:hover` (`(0,4,0)`) kuralını eziyordu; `:hover` ve `:focus-visible` seçicileri güçlendirildi ve `tests/audit-clip.mjs`'e kalıcı hover kontrolü eklendi (0/1/2 seçili: `3/3 PASS`). (2) `2a105f4` → `35d39c0` — ilk turda yalnızca H1 altı satır ve `<title>` eklenmişti; arkadaş tekrar denediğinde isim maddesinin hâlâ açık kaldığını bildirdi. Bunun üzerine görünen ürün adı, `<title>`, `meta description` ve favicon (`N → A`) **`Ağrı Haritası`** olarak değiştirildi (depo adı, canlı URL ve `localStorage` anahtarları bozulmasın diye sabit tutuldu). (3) `15410df` → `b4933ec` — buton sırası canlıda zaten `Geri | Yeni plan | Bugün tamamladım` idi (arkadaş önbellekten eski sürümü görmüş olabilir); buna ek olarak `Geri` plan ekranında sol kenara yaslandı, `Yeni plan` ve `Tamamladım` sağda kaldı. (4) `fd54da3` → `148cd78` — buton etiketi sadeleştirilip `"Tamamladım"` yapıldı (`aria-label`: `"Bugünkü planı tamamladım olarak işaretle"`). (5) `8c9d4bd` → `b4933ec` — takip ekranında `Girişe dön` sola yaslandı, `Yeni plan oluştur` sağda kaldı.
- Görsel notu: Aşağıdaki `deneme-3-once.png` / `deneme-3-sonra.png` çifti (`1280×900`, `?s=a`) plan ekranındaki yeni marka (`Ağrı Haritası`), sola yaslanan `Geri` butonu ve `"Tamamladım"` etiketini (`Bugün yaptım | Yeni plan | Geri` → `Geri ... Yeni plan | Tamamladım`) gösterir; hover düzeltmesi ise alttaki ölçüm tablosuyla kanıtlanmıştır.
- Önce: ![önce](deneme-3-once.png)
- Sonra: ![sonra](deneme-3-sonra.png)

### Hover Ölçüm Tablosu (`1280×900`, CDP fare hareketi)

| Aşama | Bölge | Önceki `fill` (düzeltme öncesi) | Hover `fill` (düzeltme öncesi) | Hover `fill` (düzeltme sonrası) | Sonuç |
|---|---|---|---|---|---|
| 1. seçim öncesi (`0` seçili) | `ust-sirt` | `rgba(0, 0, 0, 0)` | `rgba(15, 107, 92, 0.28)` (`değişti`) | `rgba(15, 107, 92, 0.28)` | PASS |
| 2. seçim öncesi (`1` seçili) | `bacak-sag` | `rgba(217, 212, 201, 0.55)` | `rgba(217, 212, 201, 0.55)` (`değişmedi`) | `rgba(15, 107, 92, 0.28)` | PASS |
| 3. seçim öncesi (`2` seçili) | `omuz-sol` | `rgba(217, 212, 201, 0.55)` | `rgba(217, 212, 201, 0.55)` (`değişmedi`) | `rgba(15, 107, 92, 0.28)` | PASS |
