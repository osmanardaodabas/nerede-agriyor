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
- Gözlem: 360x740 açılışında yatay taşma yoktu (`scrollWidth: 360`), gövde SVG'sinin %100'ü ilk ekrandaydı. Kırpma katmanı nedeniyle `elementFromPoint()` ile gerçek hit alanları `el-sag: 17×21px`, `el-sol: 18×21px`, `ayak-sag: 26×22px`, `ayak-sol: 25×22px`, `boyun: 36×18px`, `elbilegi-sag: 17×22px` ölçüldü. (`208b561` sürümünde `el-sag` bölgesi henüz olmadığı için `deneme-2-once.png` karesinde `bas` + `elbilegi-sag`, `deneme-2-sonra.png` karesinde `bas` + `el-sag` seçilidir.)
- Yapılan iyileştirme: (1) 3. seçim tamamlandığında sınır uyarısı gösterilip `aria-live="polite"` ile duyuruldu (`1d0df84`). (2) `g[clip-path]` dışına ve görünür bölgelerin altına şeffaf `g.dokunma` katmanı eklendi (`a268801`, test güncellemesi `9acd398`): `boyun: 36×18 → 137×45px`, `ayak-sag: 26×22 → 68×45px`, `ayak-sol: 25×22 → 69×45px`, `el-sag: 17×21 → 40×45px` (`211 → 1569` hit px), `el-sol: 18×21 → 39×45px` (`212 → 1514` hit px), `elbilegi-sag: 17×22 → 41×33px`, `omuz-sag: 13×48 → 35×59px`, `dirsek-sag: 23×68 → 45×68px`, `bas: 41×45 → 137×45px`, `bacak-sag/sol: 36×158 → 68–69×158px`; 17/17 merkez tıklaması doğru.
- Önce: ![önce](deneme-2-once.png)
- Sonra: ![sonra](deneme-2-sonra.png)
