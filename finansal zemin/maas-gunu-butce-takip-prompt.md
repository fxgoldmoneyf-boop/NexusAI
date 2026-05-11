# Maaş Günü 7 Adım Bütçe Takip Platformu — Claude Code Promptu

## Genel Görev

Bana bir web uygulaması oluştur: **"Maaş Günü 7 Adım Bütçe Takip Platformu."**

Platform şu 7 adımlı kişisel finans çerçevesini yansıtmalı:

1. **Finansal zemin:** yaşama maliyeti hesapla, gelirinizin %50'sini geçmemeli
2. **Acil durum fonu:** 3–6 aylık yaşama maliyeti hedefi, likit araçlarda tutulmalı
3. **Borçlar:** kartopu metodu (küçükten büyüğe sıralı ödeme)
4. **Yatırım:** BES + borsa/fon, bileşik getiri notu ile
5. **Otomasyon:** "önce kendinize ödeyin" ilkesiyle otomatik havale planı
6. **Zamanı geri satın al:** delege maliyeti ve fırsat maliyeti hesabı
7. **Öngörülmez gider rezervi:** acil fondan ayrı, esneklik tamponu

---

## Navigasyon ve İlerleme

- Adımlar arası gezinme için üstte **pill butonlardan oluşan bir step navigasyonu** olsun. Tamamlanan adımlar farklı renkte işaretlensin.
- Üstte 7 adım için **ince bir ilerleme çubuğu** göster.

---

## Adım Bazlı Gereksinimler

### Adım 1 — Finansal Zemin

- Sabit giderler (kira, faturalar, market, abonelikler) **satır satır girilebilmeli**, satır eklenip silinebilmeli.
- Ayrıca değişken gider girişi.
- Yaşama maliyetinin gelire oranı:
  - **%50 altı → yeşil**
  - **%50–65 arası → sarı**
  - **%65 üstü → kırmızı** etiketle gösterilsin.

### Adım 2 — Acil Durum Fonu

- 3 veya 6 ay seçeneği.
- Mevcut birikim girişi.
- Eksik kalan miktar ve **yüzde tamamlanma** gösterimi.
- Günlük mevduat / para piyasası fonu önerisi notu.

### Adım 3 — Borçlar

- Borç listesi: isim ve tutar **düzenlenebilir**, satır ekle/sil.
- Kartopu metodunu açıklayan bir not.
- **Borç/gelir oranı** metriği.

### Adım 4 — Yatırım

- BES ve borsa/fon için **ayrı inputlar**.
- Toplam yatırım tutarı ve gelire oranı.
- Bileşik getiri notu: *"Yılda %10 → 7 yılda ikiye katlanır."*

### Adım 5 — Otomasyon

- Girilen tüm rakamlardan **otomatik havale planı listesi** oluşsun (acil fon hedef taksidi, BES, yatırım, sabit faturalar).
- *"Gereksiz abonelikleri kontrol et"* uyarısı.

### Adım 6 — Zamanı Geri Satın Al

- Delege edilecek işlerin aylık maliyeti.
- **Tahmini saatlik ücret** hesabı: `maaş ÷ 160 saat`.

### Adım 7 — Öngörülmez Gider Rezervi

- Öngörülmez rezerv miktarı inputu.
- **Kalan serbest para** metriği.
- Tüm adımların verilerini birleştiren bir **doughnut pasta grafiği** (Chart.js kullan):
  - Dilimler: yaşama maliyeti, yatırımlar, borç ödemeleri, delege, öngörülmez rezerv, serbest kalan.
  - Her dilim için **renk + yüzde gösterimi** olan özel bir legend.

---

## Özet ve Claude Entegrasyonu

Son adımda **"Tam özeti gör"** butonu ekle:

- Tüm girilen rakamları derleyip `sendPrompt()` ile Claude'a göndererek **kişisel değerlendirme** istesin.

---

## Aylık Kayıt ve Karşılaştırma

- Her ay **ayrı ayrı kaydedilebilsin**.
- Aydan aya performans karşılaştırması görüntülenebilsin.
- **Aydan aya kıyaslama grafiği** ekle.

---

## Veri Saklama

- Verileri **IndexedDB** formatında kaydet.
- Daima geçmişi göster.

---

## Tasarım Gereksinimleri

- Tüm renkler **CSS değişkenleriyle** tanımlanmalı (light/dark mode uyumlu). Hardcoded renkler yalnızca Chart.js canvas içinde kullanılabilir.
- Tasarım: **flat, temiz**, `border: 0.5px`, `border-radius` değişkenlerle.
- Metric kartlar: `background: var(--color-background-secondary)`.

---

## Sayısal Gösterim

- Tüm sayılar `Math.round()` veya `toLocaleString()` ile yuvarlanmış gösterilsin. **Ondalık sızmaz.**

---

## Lokalizasyon

- Tüm metinler **Türkçe**.
- Kullanılan para birimi **Türk Lirası (₺)**.
