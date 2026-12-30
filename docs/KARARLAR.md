-*# Tasarım ve Teknik Kararlar

Bu dosya, **Nerede Ağrıyor?** geliştirilirken alınan temel kararları ve kısa gerekçelerini listeler.

## Mimari ve Teknoloji
- **Saf HTML + CSS + vanilla JS (ES modülleri):** Build adımı, bundler ve framework kullanılmadı. GitHub Pages üzerinden kök dizinden sıfır yapılandırmayla yayınlanır ve sunumda satır satır okunması kolaydır.
- **Verinin ayrı `data/movements.json` dosyasında tutulması:** Hareket metinlerini koddan ayırır, içerik güncellemelerini kolaylaştırır ve yükleme hatası senaryosunu gerçekçi biçimde test etmeyi sağlar.
- **Tek merkezi `state` nesnesi (`js/state.js`):** 5 ekran arasındaki geçişlerde veri dağınıklığını ve çelişkisini önler.
- **Saf `js/plan.js` modülü:** Puanlama, kontrendike filtreleme ve güvenlik bayrakları DOM'a dokunmaz; Node üzerinden doğrudan test edilebilir.

## Gövde SVG ve Etkileşim
- **Tek inline SVG (`js/govde.js`):** `assets/govde.svg` içindeki izlenmiş insan silüeti (`<path class="siluet">`), zemin gölgesi (`<ellipse class="zemin">`) ve `clipPath` (`#govde-kirp`) içine kırpılmış 17 etkileşimli bölge alanı + eklem ayırıcı çizgileri kırpılmış `viewBox` (`74 12 128 345`) içinde inline basılır. Ek ağ isteği oluşmaz ve her `<g>` bölgesi klavye ve CSS ile doğrudan kontrol edilir.
- **Taşmasız bölge döşemesi:** Bölgeler gövde sınırları içinde düzenli eğri hatlarla birbirine yaslanır; seçili olmayan bölgeler soluklaşır, seçili bölge vurgu rengiyle ayrışır.
- **En fazla 3 bölge sınırı:** Kullanıcı 4. bölgeyi seçtiğinde en eski seçim düşürülür. Böylece plan odaklanmış ve 4 dakika sınırına yakın kalır.
- **Önden görünüm kuralı:** `-sag` id'leri görüntünün sol tarafındadır; bu bilgi hem gövde altında hem `aria-label` metinlerinde açıkça verilir.

## Tasarım ve Erişilebilirlik
- **Tek vurgu rengi (`#0f6b5c`) ve krem zemin (`#f7f5f1`):** Süsleme yerine hiyerarşi hedeflenir. Uyarı turuncusu (`#b45309`) sadece güvenlik bandında kullanılarak dikkati dağıtması önlenir.
- **Görünür gerçek `<input type="radio">`:** Özel çiplerde radyo girdileri gizlenmez; klavye ve ekran okuyucu uyumu doğal olarak korunur.
- **En az 4.5:1 kontrast ve 44px dokunma hedefi:** Mobil kullanıcıların ve klavyeyle gezenlerin rahat kullanması için tüm temel renk çiftleri 5:1 üzeri kontrastta tutuldu.
- **Inline SVG ikonlar:** Lucide sınıf nitelikleri temizlenip doğrudan HTML içine alındı; ek ikon kütüphanesi veya CDN yükü yok.

## Depolama ve Gizlilik
- **Sadece `localStorage` ve JSON zorunluluğu (`js/store.js`):** Hesap, backend ve API anahtarı yoktur. Ham metin yerine sadece `JSON.stringify` / `JSON.parse` kullanılır; bozuk veri durumunda uygulama çökmeden boş durum gösterir.
- **Tıbbi iddia yok:** Hareketler günlük mola/hareket rehberliği olarak sunulur. Altbilgide her zaman *"Tıbbi tavsiye değildir."* notu yer alır.
