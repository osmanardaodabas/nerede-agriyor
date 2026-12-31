# Kullanıcı testi kaydı

Bu kayıtlar otomatik protokol koşularıyla doldurulmuştur; gerçek kullanıcı koşularıyla değiştirilebilir.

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
- Takıldığı adım: 3. bölge seçimi tamamlandığında sınır uyarısının görünmemesi (`ayak-sol` tıklamasından ~0,099 sn sonra `warningHidden: true`; uyarı ancak 4. tıklama olan `bel-sag`'dan ~0,099 sn sonra çıktı)
- Gözlem: 360x740 açılışında yatay taşma yoktu (`scrollWidth: 360`), gövde SVG'sinin %100'ü ilk ekrandaydı (`panelTop: 256`, `panelBottom: 728`, `hostHeightRatioVisible: 1`). `getBoundingClientRect()` ölçümünde 13/17 bölgenin en az bir kenarı `44px` altındaydı; `elementFromPoint()` ile gerçek kırpılmış dokunma alanları `el-sag: 14×18px`, `el-sol: 16×18px`, `ayak-sag: 24×20px`, `ayak-sol: 22×20px`, `elbilegi-sag: 14×20px`, `boyun: 34×16px` ölçüldü. 4. seçimde `Baş` seçimden düşüp `aria-live="polite"` ile duyuruldu; konsol hatası ve 404 sayısı `0` idi.
- Yapılan iyileştirme: 3. seçim tamamlandığında hemen `"En fazla 3 bölge seçebilirsin. Yeni bir bölge seçersen en eski seçim çıkarılır."` uyarısı gösterilip `aria-live="polite"` ile duyuruldu (`1d0df84`); 3. seçimden sonra uyarı görünmeme sorunu giderildi, seçim 3'ün altına inince uyarı temizleniyor. Kırpılmış küçük dokunma hedeflerini `g[clip-path]` dışına taşıma denemesi `tests/audit-clip.mjs` katman sırası kontrolüyle çakıştığı için uygulanmadı ve kalan risk olarak bırakıldı.
- Önce: ![önce](once.png)
- Sonra: ![sonra](sonra.png)
