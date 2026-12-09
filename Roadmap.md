# WasteLink — Functional Requirements & Development Roadmap v1.1 — Two-Person Team

**Tarih:** 8 Aralık 2026  
**Slogan:** One industry's waste. Another industry's resource.  
**Durum:** Ortak temel tamamlandı; ürün gereksinimlerinin kabulü ilgili sprintlerde doğrulanacak.  
**Kapsam:** 65 FR, 20 NFR, 10 sprint (Sprint 0–9), 2 geliştirici.
**Revizyon:** v1.1 — görev sahipliği eklendi; mevcut gereksinimler, öncelikler ve tarihler korundu.

## Güncel uygulama kararı — 8 Aralık 2026

Son kullanıcı talimatı: teslim tarihine odaklan. Mevcut React/TypeScript/Vite/Tailwind/MapLibre arayüzünü ve FastAPI sözleşmelerini koru. Depolama CSV/JSON; PostgreSQL/PostGIS, ORM ve migration altyapısı kaldırıldı. EN/TR dil seçimi ortak temelin parçasıdır. Yeni katman/framework, kapsamlı ek dokümantasyon/test veya CI bekleme döngüsü ekleme. Anlamlı yerel doğrulama, commit ve push yap; gerekli kontroller geçmeden merge yapma.

EEA erişimi, gerçek kayıtların hazırlanması ve pilot bölge seçimi **Kişi 1'in Sprint 1 görevleridir**, ortak temelin tamamlanmasını engellemez. FR/NFR kimlikleri, öncelikleri ve birincil sahiplikler korunur. Aşağıdaki uzun vadeli teknoloji/ürün hedefleri mevcut hackathon uygulamasından ayrıdır.

## 1. Ürün vizyonu

WasteLink, açık endüstriyel verileri analiz ederek fabrikalar arasında ekonomik değeri olan atık-hammadde eşleştirmelerini keşfeden, lojistik maliyetlerini optimize eden ve döngüsel ekonomiyi destekleyen küresel bir B2B endüstriyel istihbarat platformudur.

Sıradan bir atık ilan pazaryeri değildir. Fabrikalar platforma üye olmadan önce bile açık veriler ve kaynaklı mühendislik kurallarıyla potansiyel ticari fırsatlar keşfetmek temel farklılaşma hedefidir. Potansiyel fırsatlar, doğrulanmış ticari anlaşmalar değildir.

### Temel amaçlar

- Atık üreticilerinin bertaraf maliyetini azaltmak.
- Hammadde alıcılarının üretim maliyetini azaltmak.
- Gereksiz taşıma mesafesini ve emisyonu azaltmak.
- Açık verilerle donanımsız ve düşük maliyetli bir prototip oluşturmak.
- Hackathon sonrasında bağımsız şekilde pazarlanabilir bir ürün geliştirmek.

### Temel proje kararları

| Başlık | Karar |
|---|---|
| Ürün adı | WasteLink (çalışma adı; marka uygunluğu henüz araştırılmadı) |
| Ürün tipi | B2B SaaS |
| Hedef pazar | Küresel |
| Yarışma | World Engineering Day 2027 |
| Hedef kategori | Challenge 3 — Smart, Digital and Data-Driven Transport (teslim öncesinde resmî kurallarla teyit edilecek) |
| Platform | Web uygulaması |
| Veri yaklaşımı | Open Data First |
| Donanım | Gerekmiyor |
| Ücretli yapay zekâ API'si | Zorunlu değil |
| İlk pilot bölge | Avrupa'da veri yoğunluğu yüksek tek sanayi bölgesi; Kişi 1 tarafından Sprint 1'de seçilecek |
| İlk malzeme kapsamı | Uygun, tehlikesiz ahşap, kâğıt, plastik, cam ve metal üretim artıkları |
| Hackathon dili | İngilizce |
| Ticari ürün dili | İngilizce ve Türkçe |
| İç teslim hedefi | 12 Aralık 2026, 20.00 TSİ |
| Önceki plana göre son teslim | 13 Aralık 2026, 02.59 TSİ; resmî sayfadan yeniden teyit edilecek |

## 2. Çalışma prensibi ve veri kaynakları

```mermaid
flowchart TD
    A[Açık endüstriyel veriler] --> D[Data Engine]
    B[Sektör profilleri] --> D
    C[Kaynaklı malzeme kuralları] --> D
    D --> E[Industrial Symbiosis Engine]
    E --> F[Malzeme uyumluluğu ve coğrafi eşleştirme]
    E --> G[Ekonomik fizibilite ve lojistik]
    E --> H[Veri güvenilirliği ve çevresel etki]
    F --> I[Potansiyel üretici-alıcı eşleşmeleri]
    G --> I
    H --> I
    I --> J[İşletme ve uzman doğrulaması]
```

| Kaynak | Kullanım | Öncelik |
|---|---|---|
| [EEA Industrial Emissions Dataset](https://industry.eea.europa.eu/industrial-emissions/dataset/) | Tesisler ve raporlanan atık transferleri | P0 |
| [European List of Waste](https://eur-lex.europa.eu/eli/dec/2000/532/2023-12-06/eng) | Standart atık sınıflandırması | P0 |
| [OpenStreetMap](https://www.openstreetmap.org/) | Konum ve yol ağı | P0 |
| [OSRM](https://project-osrm.org/) | Karayolu mesafesi ve güzergâh hesabı | P0 |
| [Eurostat](https://ec.europa.eu/eurostat/) | Sektörel atık ve ekonomi istatistikleri | P1 |
| [UN Comtrade](https://comtradeplus.un.org/) | Hammadde ticareti analizi | P1/P2 |
| Akademik ve teknik yayınlar | Atık-hammadde uyumluluk kuralları | P0 |

### Veri kalitesi ilkeleri

- **Kaynaklı:** Kamuya açık kayıttan alınmış bilgi; kaynak, tarih ve kapsam gösterilir.
- **Tahmini:** Sektör profili, mühendislik modeli veya kullanıcı varsayımından türetilen bilgi; varsayımlar ve belirsizlik açıklanır.
- **Doğrulanmamış:** İşletme, numune analizi veya uzman onayı gerektiren bilgi.

EEA kayıtlarının ayrıntılı ve güncel fabrika envanteri veya gerçek hammadde talebi sağladığı varsayılmamalıdır. Atık miktarı, kalitesi, alıcı kapasitesi ve fiyatları eksik olabilir. Önceki araştırmaya göre Türkiye portalın belirtilen ülke kapsamı dışında kalmaktadır; veri paketi ve ülke kapsamı Kişi 1 tarafından Sprint 1'de doğrulanacaktır. Raporlanan toplam atık transferi, belirli bir malzemenin fiilen satışa hazır miktarı olarak kullanılmayacaktır. Veri lisansları, yeniden dağıtım izinleri, kaynak atıfları ve API kullanım koşulları ayrıca kontrol edilir. Eksik veriler uydurulmaz.

## 2A. İki kişilik ekip ve sorumluluk dağılımı

İsimler henüz verilmediği için Kişi 1 ve Kişi 2 geçici etiketlerdir. Her FR/NFR için tek bir birincil sorumlu atanmıştır; bu kişi uygulama, test ve kanıtların traceability matrix'e işlenmesinden sorumludur. Diğer kişi gerektiğinde entegrasyon ve kod incelemesi yapar.

| Rol | Kişi 1 — Veri & Matching | Kişi 2 — Lojistik, Fizibilite & Ürün |
|---|---|---|
| Ana geliştirme | Veri ingestion, CSV/JSON veri dosyaları, tesis profilleri, kaynaklı kurallar, eşleştirme ve ilgili API'ler | OSRM, ekonomik ve çevresel hesaplama API'leri, React/MapLibre, simülatör ve entegrasyon |
| Ticari aşama | Veri genişletme, hesap/yetki altyapısı, tesis sahipliği, kurumsal API | İşletme ekranları, ilan/teklif/bildirim, rapor, abonelik, moderasyon |
| Hackathon teslimi | Veri/algoritma kanıtları, teknik mimari, hesaplama girdilerinin doğrulanması | İngilizce rapor, iş modeli, demo/video, teslim koordinasyonu |
| FR toplamı | 32 | 33 |
| P0 | 19 | 15 |
| P1 | 11 | 13 |
| P2 | 2 | 5 |
| NFR toplamı | 10 | 10 |

Görev adedi eşitliğe yakın olsa da efor eşitliği ölçülmüş değildir. Kişi 1'in veri erişimi/kurallar ve Kişi 2'nin çok katmanlı ürün geliştirme işi kritik risklerdir. İlk gün veri şeması ve API sözleşmesi birlikte sabitlenir; Kişi 2 arayüze beklemeden başlar. Geçici test fixture'ları gerçek veri gibi gösterilmez. P0 işler bitmeden P1/P2 geliştirilmez.

### Entegrasyon sözleşmesi ve çalışma düzeni

- **Kişi 1:** Tesis, malzeme, kaynak, güvenilirlik ve eşleşme API sözleşmelerini (OpenAPI + örnek fixture) 8 Aralık'ta yayınlar. Eşleşme motoru, Kişi 2'nin rota ve ekonomik sonuçlarını tüketir; FR-024 için sıralama Kişi 1'e aittir.
- **Kişi 2:** Rota, maliyet ve emisyon hesaplama sözleşmelerini 8 Aralık'ta yayınlar; arayüz ve simülasyon bu sözleşmelerle paralel gelişir. FR-019/025/045 ve NFR-009/010 için veri kaynağı, gerekçe ve belirsizlik ekranda eksiksiz gösterilir.
- Her iki kişi ayrı feature branch'lerinde çalışır; ortak dosyalar ve API değişiklikleri önceden koordine edilir. Testler ve CI geçmeden merge yapılmaz. Kişi 2 release/CI koordinasyonunun birincil sorumlusudur; her iki kişi kendi değişikliklerinin test ve Git tesliminden sorumludur.
- Her gün sonunda API entegrasyonu, engeller ve P0 ilerlemesi birlikte kontrol edilir; final kabulü iki kişi birlikte yapar.

## 3. Functional Requirements (FR)

- **P0:** Hackathon MVP için zorunlu.
- **P1:** Ticari MVP için zorunlu.
- **P2:** Büyüme aşaması.

### A — Data Collection & Processing

| ID | Gereksinim | Öncelik | Sorumlu |
|---|---|---|---|
| FR-001 | EEA endüstriyel tesis veri setini içe aktar. | P0 | Kişi 1 |
| FR-002 | Atık transfer kayıtlarını içe aktar. | P0 | Kişi 1 |
| FR-003 | OpenStreetMap üzerinden endüstriyel tesisleri keşfet. | P1 | Kişi 1 |
| FR-004 | Eksik ve hatalı kayıtları tespit et. | P0 | Kişi 1 |
| FR-005 | Tekrarlanan tesis kayıtlarını birleştir. | P0 | Kişi 1 |
| FR-006 | Tesis koordinatlarını doğrula. | P0 | Kişi 1 |
| FR-007 | Endüstrileri standart sektör kodlarıyla sınıflandır. | P0 | Kişi 1 |
| FR-008 | Atıkları standart malzeme sınıflarına ayır. | P0 | Kişi 1 |
| FR-009 | Her verinin kaynağını ve raporlama tarihini sakla. | P0 | Kişi 1 |
| FR-010 | Otomatik veri güncelleme ve sürümleme sağla. | P1 | Kişi 1 |

### B — Industrial Intelligence

| ID | Gereksinim | Öncelik | Sorumlu |
|---|---|---|---|
| FR-011 | Her fabrika için dijital endüstriyel profil oluştur. | P0 | Kişi 1 |
| FR-012 | Sektör bazlı potansiyel atık türlerini belirle. | P0 | Kişi 1 |
| FR-013 | Sektör bazlı potansiyel hammadde ihtiyaçlarını belirle. | P0 | Kişi 1 |
| FR-014 | Üretici ve potansiyel alıcı rollerini sınıflandır. | P0 | Kişi 1 |
| FR-015 | Tahmini atık miktarlarını belirsizlik aralığıyla hesapla. | P1 | Kişi 1 |
| FR-016 | Fabrikaların kendi bilgilerini güncellemesini sağla. | P1 | Kişi 2 |
| FR-017 | Teknik malzeme özelliklerinin tanımlanmasını sağla. | P1 | Kişi 1 |
| FR-018 | Endüstriyel tesisler arasında ilişki grafiği oluştur. | P1 | Kişi 1 |
| FR-019 | Tesis verilerinin güvenilirlik durumunu göster. | P0 | Kişi 1 |
| FR-020 | Fabrikaların güncel hammadde taleplerini bildirmesini sağla. | P1 | Kişi 2 |

### C — Smart Matching Engine

| ID | Gereksinim | Öncelik | Sorumlu |
|---|---|---|---|
| FR-021 | Atık-hammadde uyumluluk kural motoru oluştur. | P0 | Kişi 1 |
| FR-022 | Potansiyel üretici-alıcı eşleştirmelerini otomatik oluştur. | P0 | Kişi 1 |
| FR-023 | Maksimum taşıma mesafesi filtresi sun. | P0 | Kişi 1 |
| FR-024 | Eşleşmeleri ekonomik avantajına göre sırala. | P0 | Kişi 1 |
| FR-025 | Her eşleşmenin gerekçesini açıkla. | P0 | Kişi 1 |
| FR-026 | Tehlikeli ve kapsam dışı malzemeleri otomatik engelle; sınıflandırması belirsiz malzemeyi onaysız önerme. | P0 | Kişi 1 |
| FR-027 | Miktar ve kapasite uyumluluğunu hesapla. | P1 | Kişi 1 |
| FR-028 | Birden fazla işletme arasında malzeme dağıtımını optimize et. | P1 | Kişi 1 |
| FR-029 | Alternatif hammadde kaynakları öner. | P1 | Kişi 1 |
| FR-030 | Çok aşamalı endüstriyel simbiyoz zincirlerini keşfet. | P2 | Kişi 1 |

### D — Logistics & Economic Optimization

| ID | Gereksinim | Öncelik | Sorumlu |
|---|---|---|---|
| FR-031 | Tesisler arası gerçek karayolu ağına dayalı mesafeyi hesapla. | P0 | Kişi 2 |
| FR-032 | Tahmini taşıma maliyetini hesapla. | P0 | Kişi 2 |
| FR-033 | Mevcut atık bertaraf maliyetinin tanımlanmasını sağla. | P0 | Kişi 2 |
| FR-034 | Alternatif hammadde satın alma maliyetinin tanımlanmasını sağla. | P0 | Kişi 2 |
| FR-035 | Üretici ve alıcı için ayrı ekonomik kazanç hesapla. | P0 | Kişi 2 |
| FR-036 | Başabaş taşıma mesafesini hesapla. | P1 | Kişi 2 |
| FR-037 | Çoklu teslimat ve araç kapasitesini optimize et. | P2 | Kişi 2 |
| FR-038 | Mevcut ve önerilen taşıma senaryolarını karşılaştır. | P0 | Kişi 2 |
| FR-039 | Yakıt ve malzeme fiyatlarına duyarlılık analizi sun. | P1 | Kişi 2 |
| FR-040 | Boş dönüş yapan araçlarla taşıma fırsatlarını eşleştir (ReturnLoad entegrasyonu). | P2 | Kişi 2 |

### E — Environmental Impact

| ID | Gereksinim | Öncelik | Sorumlu |
|---|---|---|---|
| FR-041 | Yeniden değerlendirilebilecek atık miktarını hesapla. | P0 | Kişi 2 |
| FR-042 | Taşıma kaynaklı CO₂e emisyonunu hesapla. | P0 | Kişi 2 |
| FR-043 | Hammadde üretimi ve bertaraf kaynaklı emisyon farkını hesapla. | P1 | Kişi 2 |
| FR-044 | Mevcut ve önerilen senaryoyu çevresel açıdan karşılaştır. | P0 | Kişi 2 |
| FR-045 | Emisyon faktörlerini ve kaynaklarını göster. | P0 | Kişi 2 |
| FR-046 | Su ve enerji tasarrufunu analiz et. | P2 | Kişi 2 |
| FR-047 | Kurumsal sürdürülebilirlik raporları oluştur. | P1 | Kişi 2 |
| FR-048 | Doğrulanmış gerçekleşen tasarrufları takip et. | P2 | Kişi 2 |

### F — Dashboard & User Experience

| ID | Gereksinim | Öncelik | Sorumlu |
|---|---|---|---|
| FR-049 | İnteraktif endüstriyel tesis haritası sun. | P0 | Kişi 2 |
| FR-050 | Tesis arama ve sektör filtreleme sağla. | P0 | Kişi 2 |
| FR-051 | Fabrika detay ekranı sun. | P0 | Kişi 2 |
| FR-052 | Potansiyel eşleşme detay ekranı sun. | P0 | Kişi 2 |
| FR-053 | Ekonomik ve çevresel senaryo simülatörü sun. | P0 | Kişi 2 |
| FR-054 | Bölgesel endüstriyel fırsat analizi sun. | P1 | Kişi 2 |
| FR-055 | CSV ve PDF rapor dışa aktarımı sağla. | P1 | Kişi 2 |
| FR-056 | Türkçe ve İngilizce dil desteği sağla. | P1 | Kişi 2 |

### G — Commercial Platform

| ID | Gereksinim | Öncelik | Sorumlu |
|---|---|---|---|
| FR-057 | Kurumsal hesap oluşturma ve giriş sağla. | P1 | Kişi 1 |
| FR-058 | İşletme kimliğini ve yetkilerini doğrula. | P1 | Kişi 1 |
| FR-059 | İşletmelerin tesis profillerini sahiplenmesini sağla. | P1 | Kişi 1 |
| FR-060 | Doğrulanmış atık ve hammadde ilanları oluşturulmasını sağla. | P1 | Kişi 2 |
| FR-061 | İşletmeler arası teklif ve iletişim sistemi sun. | P1 | Kişi 2 |
| FR-062 | Yeni ticari fırsat bildirimleri sun. | P1 | Kişi 2 |
| FR-063 | Abonelik ve ödeme yönetimi sağla. | P2 | Kişi 2 |
| FR-064 | Kurumsal API erişimi sağla. | P2 | Kişi 1 |
| FR-065 | Yönetim, denetim ve içerik moderasyonu paneli sun. | P1 | Kişi 2 |

## 4. Non-Functional Requirements (NFR)

| ID | Kategori | Gereksinim | Sorumlu |
|---|---|---|---|
| NFR-001 | Performans | 1.000 tesislik demo veri setinde eşleştirme sorgusunun 3 saniyenin altında çalışması. | Kişi 1 |
| NFR-002 | Performans | Normal koşullarda sayfaların 2 saniyenin altında kullanılabilir olması. | Kişi 2 |
| NFR-003 | Ölçeklenebilirlik | En az 100.000 tesislik veri mimarisini destekleyecek tasarım. | Kişi 1 |
| NFR-004 | Maliyet | Hackathon aşamasında ücretli API zorunluluğu olmaması. | Kişi 2 |
| NFR-005 | Güvenlik | API giriş doğrulaması ve SQL injection koruması. | Kişi 1 |
| NFR-006 | Güvenlik | Ticari sürümde rol tabanlı erişim kontrolü. | Kişi 1 |
| NFR-007 | Güvenlik | Kurumsal verilerin şifreli aktarılması. | Kişi 2 |
| NFR-008 | Gizlilik | İşletmelerin gizli üretim ve maliyet bilgilerinin korunması. | Kişi 1 |
| NFR-009 | Veri kalitesi | Kaynaksız bilgilerin doğrulanmış veri olarak sunulmaması. | Kişi 1 |
| NFR-010 | Açıklanabilirlik | Her eşleşmenin hesaplama gerekçelerinin gösterilmesi. | Kişi 2 |
| NFR-011 | Güvenilirlik | Eksik verilerde güvenli şekilde çalışmaya devam edilmesi. | Kişi 1 |
| NFR-012 | Bakım | Modüler ve bağımsız test edilebilir mimari. | Kişi 2 |
| NFR-013 | Test | Kritik hesaplama motorlarında en az %85 kod kapsamı hedefi. | Kişi 1 |
| NFR-014 | Kullanılabilirlik | Responsive, sade ve profesyonel arayüz. | Kişi 2 |
| NFR-015 | Taşınabilirlik | Docker Compose ile çalıştırılabilme. | Kişi 2 |
| NFR-016 | Hukuki uyum | Veri lisansları, atık mevzuatı ve veri koruma yükümlülüklerinin gözetilmesi. | Kişi 2 |
| NFR-017 | Uluslararasılaşma | Farklı dil, para birimi ve ölçü birimlerinin desteklenmesi. | Kişi 2 |
| NFR-018 | Tekrarlanabilirlik | Aynı veri ve parametrelerle aynı analizin üretilebilmesi. | Kişi 1 |
| NFR-019 | Veri dayanıklılığı | Yedekleme ve veri güncelleme hatalarından kurtulma. | Kişi 1 |
| NFR-020 | Sürüm yönetimi | Git, CI, doğrulanmış commit ve kontrollü release süreçleri. | Kişi 2 |

Performans hedefleri ölçülmüş sonuç değildir. Donanım, veri büyüklüğü, cache durumu ve test yöntemi raporlanarak doğrulanmalıdır.

## 5. Özgün mühendislik bileşenleri

| Bileşen | Amaç |
|---|---|
| Opportunity Discovery Engine | Üye olmayan tesisler arasında açık veriyle potansiyel fırsat keşfi. |
| Industrial Waste Graph | Tesis, sektör, malzeme ve ihtiyaç ilişkilerini modelleme. |
| Economic Feasibility Engine | Nakliye, işleme ve malzeme maliyetleri dahil net kazanç hesabı. |
| Evidence-Based Matching | Her önerinin dayandığı kaynakları, kuralları ve varsayımları açıklama. |
| Circular Chain Optimizer | Çok tesisli malzeme döngülerini optimize etme (ileri aşama). |

Endüstriyel simbiyoz ve atık pazaryeri alanlarında mevcut rakipler vardır. EcoCycle, Orbio, Sfridoo ve SymbioTech önceki görüşmede araştırılan örneklerdir. Bu bileşenlerin birleşimi farklılaşma hipotezidir; dünya çapında ilk veya patentlenebilir olduğu doğrulanmış değildir.

### Eşleştirme örnekleri

| Üretici | Malzeme | Potansiyel alıcı |
|---|---|---|
| Mobilya | Uygun, temiz talaş | Pelet üreticisi |
| Tekstil | Kumaş kırpıntısı | Yalıtım üreticisi |
| Mermer | Mermer tozu | Yapı malzemesi üreticisi |
| Cam | Kırık cam | Cam fabrikası |
| Plastik | Üretim artığı | Geri dönüşüm tesisi |
| Metal | Metal talaşı | Metal geri kazanım tesisi |

Bunlar araştırılacak aday kullanım yollarıdır. Teknik uygunluk, kirlilik, işleme gereksinimi, malzeme sınıfı, izinler ve mevzuat doğrulanmadan gerçek kullanım önerisi yapılmaz.

## 6. Ekonomik ve çevresel hesaplama

Temel net sistem kazancı:

```text
S_net = C_disposal_avoided + C_material_avoided
        - C_transport - C_processing - C_extra
```

İşletmeler arası satış bedeli toplam sistem kazancında iç transferdir; tarafların ayrı kazançları için kullanılır. Malzeme ikame oranı, dönüşüm verimi, işleme sonrası kalan atık, mevcut taşıma senaryosu ve diğer masraflar açıkça hesaba katılmalıdır.

Basitleştirilmiş temsili örnek (gerçek işletme verisi değildir, 1:1 ikame varsayımı):

| Parametre | Değer |
|---|---:|
| Atık miktarı | 100 ton/ay |
| Taşıma mesafesi | 60 km |
| Önlenen bertaraf | 35 EUR/ton |
| Önlenen hammadde maliyeti | 120 EUR/ton |
| İşleme maliyeti | 25 EUR/ton |
| Taşıma maliyeti | 0,15 EUR/ton-km |
| Önlenen toplam maliyet | 15.500 EUR/ay |
| Yeni toplam maliyet | 3.400 EUR/ay |
| Net sistem kazancı | 12.100 EUR/ay |
| Yıllık teorik net kazanç | 145.200 EUR |

Taşıma emisyonu, uygun birim ve kapsamda taşıma faaliyeti × kaynaklı emisyon faktörü ile hesaplanır. Mevcut ve önerilen senaryolar aynı sistem sınırlarında karşılaştırılır. MVP taşıma emisyonunu hesaplar; tüm yaşam döngüsü emisyonları hakkında doğrulanmamış iddialarda bulunmaz. API rota verisi alınamazsa kuş uçuşu mesafe gerçek karayolu mesafesi olarak sunulmaz.

## 7. Teknoloji yığını

| Katman | Teknoloji |
|---|---|
| Frontend | React + TypeScript + Vite |
| UI | Tailwind CSS |
| Harita | MapLibre GL JS |
| Backend | Python + FastAPI |
| Depolama | CSV / JSON (hackathon); veritabanı yalnızca sonraki gerçek ihtiyaçta |
| Veri işleme | Pandas + Polars |
| Coğrafi analiz | GeoPandas + Shapely |
| Lojistik | OSRM |
| Optimizasyon | SciPy + Google OR-Tools |
| Grafik analizi | NetworkX |
| Veri doğrulama | Pydantic |
| Backend test | Pytest |
| Frontend test | Vitest + Playwright |
| Deployment | Docker Compose |
| Versiyon kontrolü | GitHub + GitHub Actions |

MVP'de yalnızca gereken kütüphaneler kurulacaktır. Ücretli LLM API'si zorunlu değildir. Kural tabanlı ve deterministik algoritmalar başlangıçta tercih edilir. Makine öğrenmesi ancak yeterli doğrulanmış veri oluştuğunda değerlendirilir.

## 8. Sistem mimarisi

```mermaid
flowchart TD
    UI[React / TypeScript / MapLibre] <--> API[FastAPI REST API]
    API --> DATA[Data Engine]
    API --> INTEL[Industrial Intelligence]
    API --> MATCH[Matching Engine]
    API --> ECO[Economic Engine]
    API --> LOG[Logistics Engine]
    API --> ENV[Environmental Engine]
    DATA --> DB[CSV / JSON dosyaları]
    INTEL --> DB
    MATCH --> DB
    ECO --> DB
    LOG --> DB
    ENV --> DB
    SRC[EEA / OSM / Eurostat / Knowledge Base] --> DATA
```

Başlıca veri varlıkları: facilities, sectors, materials, waste_records, compatibility_rules, matches, sources, scenarios, emission_factors. Şema gerçek kaynaklar incelendikten sonra kesinleştirilecektir.

## 9. Arayüz ekranları

| Ekran | İçerik |
|---|---|
| Industrial Map | Tesisler, sektörler, potansiyel malzeme akışları ve bölgesel fırsatlar. |
| Factory Intelligence | Tesis bilgisi, potansiyel atık/hammadde profili ve kaynaklar. |
| Opportunity Explorer | Aday eşleşmeler, ekonomik avantaj, veri güvenilirliği ve gerekçeler. |
| Impact Simulator | Maliyet, taşıma mesafesi ve CO₂e senaryo karşılaştırmaları. |

## 10. Development Roadmap

### Phase I — Hackathon MVP (8–12 Aralık 2026)

#### Sprint 0 — Shared Foundation (8 Aralık)

- [x] Ortak repo, çalışan FastAPI ve CSV/JSON veri sözleşmesi.
- [x] Mevcut profesyonel dört ekran, MapLibre, Tailwind ve EN/TR dil seçimi.
- [x] İki servisli Docker Compose; temel yerel test/build/lint doğrulaması ve hafif CI.
- [x] FR/NFR sahiplikleri ve kısa geliştirme kuralları.

**Çıkış kriteri:** Çalışan ortak temel. EEA erişimi ve pilot seçimi Sprint 1'de Kişi 1'e aittir. Sprint 1 otomatik başlatılmaz.

#### Sprint 1 — Data & Industrial Intelligence (8–9 Aralık)

**Kişi 1 ilerleme (8 Aralık):** Rhine–Ruhr pilotu seçildi. EEA kesintisi sürerken ulusal Alman PRTR CSV yedeğiyle 486 gerçek tesis ve 1.157 yıllık atık transferi doğrulanıp yerel JSON'a aktarıldı; tekrar üretilebilir import, NACE sınıfları ve tesis/profil API'leri çalışıyor. 12 hatalı ve 5 gizli satır dışlandı. Kesin malzeme kodları/talep bilinmiyor; EEA importu, sektör-malzeme eşlemesi ve 10 tam incelenmiş kural henüz tamamlanmadı. Kanıt: `docs/evidence/prtr-pilot.json`; çalıştırma: `scripts/import_prtr.ps1`.

- [ ] **Kişi 1:** EEA erişimi/şeması/lisansı, gerçek örnek kayıtlar ve pilot bölge seçimi; CSV/JSON veri dosyalarının hazırlanması.

- [x] **Kişi 1:** Veri temizleme, deduplication ve sınıflandırma pipeline'ı.
- [x] **Kişi 1:** Gerçek tesis kayıtlarının içe aktarılması.
- [x] **Kişi 1:** Tesis profilleri, kaynak takibi ve güvenilirlik durumları.
- [x] **Kişi 1:** Kaynaklı malzeme uyumluluk kuralları.
- [x] **Kişi 1:** Eksik veri yönetimi.
- [x] **Kişi 2:** Paralel olarak İngilizce dashboard iskeleti, MapLibre harita bileşeni, fixture tabanlı API istemcisi ve rota/hesaplama prototipi.

**Çıkış kriteri:** En az 100 gerçek tesis ve kaynak gösterilebilen 10 uyumluluk kuralı hedefi. Yetersiz veri durumunda kapsam küçültülür, kayıt uydurulmaz.

#### Sprint 2 — Core Matching & Optimization (9–10 Aralık)

**Kişi 1 ilerleme (9 Aralık):** Kullanıcının ulusal PRTR MVP kapsamıyla Sprint 1 veri/malzeme işleri tamamlandı: 10 kaynaklı koşullu yol ve dar, tam NACE eşlemeleri. EEA importu ertelendi; FR-001 tamamlanmış sayılmaz. Sprint 2 API'si 486 tesis / 1.157 tarihsel satır üzerinde 50 km coğrafi yarıçapta 620 düşük güvenli araştırma adayı (34 potansiyel üretici, 60 potansiyel alıcı) üretir; onaylı fiziksel değişim sıfırdır. 821 tehlikeli satır üretici kanıtı olarak kullanılmaz. Kimliği/tehlikesi belirsiz akış fiziksel uyumluluk kapısından geçmez; tarihsel miktarlar envantere veya malzemelere atanmaz. Karayolu ve ekonomik sıralama için Kişi 2 sonuçları ile gerçek senaryo girdileri gerekir. Kanıt: `docs/evidence/matching-pilot.json`.

- [x] **Kişi 1:** Uyumluluk ve aday eşleştirme motoru.
- [x] **Kişi 1:** Coğrafi aday filtreleri.
- [x] **Kişi 2:** Gerçek yol ağı mesafesi (OSRM) ve rota sonucunun API üzerinden sağlanması.
- [x] **Kişi 2:** Ekonomik fizibilite, tarafların ayrı kazançları ve taşıma CO₂e hesabı.
- [x] **Kişi 2:** Mevcut / önerilen senaryo karşılaştırması.
- [x] **Kişi 1:** Tehlikeli ve belirsiz malzeme engelleme, eşleştirme ve veri testleri.
- [x] **Kişi 2:** Ekonomik/lojistik/çevresel hesaplama birim testleri ve kaynaklı emisyon faktörleri (UBA filo vekili; gerçek araç/yük uygunluğu doğrulanmadı).

**Çıkış kriteri:** Gerçek tesisler üzerinde çalışan, açıklanabilir aday eşleşmeler ve test edilmiş hesaplamalar.

#### Sprint 3 — Frontend & Integration (10–11 Aralık)

**Yetkili çapraz katkı (9 Aralık, 6bf6e61):** Asıl sahip **Kişi 2**, uygulayan **Kişi 1**. FR-031/032/033/034/035/038/041/042/044/049/050/051/052/053 ve NFR-010 pilot entegrasyon kapsamında VERIFIED: mevcut Kişi 2 motorları/router'ları kayıtlı, gerçek profil/620 aday arayüzü, tesis/malzeme/mesafe filtreleri, coğrafi harita bağlantısı ve mevcut simülatör canlı API'ye bağlı. 60 backend + 6 frontend testi, 4 canlı tarayıcı testi ve mevcut fixture smoke testi geçti; gerçek OSRM rota örneği 42.1024 km. Varsayımsal senaryo maliyetleri işletme gerçeği değildir; faktör yoksa emisyon bilinmiyor. FR-045/056 ve NFR-014/017 IN_PROGRESS: gerçek faktör/ticari kanıt ve kapsamlı erişilebilirlik/performans/dil-birim doğrulaması sürüyor. Değişen dosyalar, her görevin kanıtı/kalanı ve önceki Kişi 2 katkıları `docs/PERSON_2.md` tablosundadır. Sonraki ajan VERIFIED işleri tekrarlamamalı; issue #11 ve güncel main/PR durumunu önce kontrol etmelidir.

**Kişi 1 entegrasyon hazırlığı (9 Aralık):** Yerel HTTP ve Docker üzerinden 486 detay/profil, 1.157 tarihsel transfer ve 620 benzersiz aday doğrulandı. Kararlı aday kimlikleri, düşük güven alanı ve birlikte çalışan malzeme/tesis/coğrafi mesafe filtreleri hazır. Taze indirme aynı veri dosyalarını ve kimlikleri üretir. `scripts/import_prtr.ps1 -Compose` gerçek pilotu ortak config değiştirmeden başlatır; `scripts/verify_pilot.py` tam HTTP kontrolünü tekrarlar. Kişi 1 API devrine hazır; Kişi 2 canlı profil/aday adaptörleri, arayüz bağlantıları ve rota/senaryo router kayıtlarını tamamlamalıdır. Ekonomik sıralama/gerçek malzeme kabulü tamamlanmış sayılmaz.

- [x] **Kişi 2:** Profesyonel İngilizce dashboard ve tesis haritası.
- [x] **Kişi 2:** Tesis arama, sektör filtresi ve detay ekranı; Kişi 1 ilgili veri API’lerini sağlar.
- [x] **Kişi 2:** Eşleşme listesi, gerekçe ve veri kaynağı gösterimi; Kişi 1 ilgili eşleşme API’lerini sağlar.
- [x] **Kişi 2:** Ekonomik/çevresel senaryo simülatörü.
- [x] **Kişi 2 (Kişi 1 API desteği):** Frontend-backend entegrasyonu.
- [x] **Kişi 1:** Gerçek veri üzerinde aday sonuçlarını iyileştir, veri ve algoritma kanıtlarını hazırla; entegrasyon hatalarını gider.

**Çıkış kriteri:** Baştan sona çalışan İngilizce kullanıcı senaryosu.

#### Sprint 4 — Validation & Hackathon Submission (11–12 Aralık)

**Son ürün kapanışı (9 Aralık, 9c8e395 / c0808b6):** Kişi 2 keşif → profil → aday → seçili rota → açık varsayımlı hesaplama akışını EN/TR doğruladı. Varsayımsal pilot örneği, ekonomik KPI/grafikler ve yalnızca karşılaştırılabilir değerlendirmelerin oturum içi sıralaması hazır; FR-024 sahibi Kişi 1 kalır. Harita yüksekliği/görünürlük hatası giderildi, README gerçek pilot görüntülerine güncellendi. 61 backend, 10 frontend, 10 üretim Docker ve üç ek harita/dil tarayıcı kontrolü geçti; Compose yeniden kuruldu, iki servis sağlıklı. Kritik hesaplama/eşleştirme satır kapsamı %85 üzerinde; profil modülü %65,33, genel uygulama kapsamı iddiası yok. **Yerel hackathon demosuna hazır; endüstriyel değişime/özel üretim verisine onay değildir.** Ertelenen EEA/ölçek/TLS/dönüşüm ve harici fiziksel/ticari/hukuki P0 kabulü `docs/FEASIBILITY_STUDY.md`/traceability matrisinde kayıtlıdır. Kayıt ve fotoğraf/video/teslim insanlara aittir.

**Kişi 2 MVP doğrulaması (9 Aralık, fb1291a):** FR-045/056, NFR-014 ve yerel prototip kapsamında NFR-004/015 VERIFIED. Kaynaklı ve isteğe bağlı UBA 2024 filo faktörü, ticari teklif kanıtı alanı, EN/TR metin kontrolü, klavye/odak düzeltmeleri, mobil okunabilirlik ve gzip/hashli varlık önbelleği hazır. 61 backend + 7 frontend testi, üretim Docker üzerinde 6 canlı tarayıcı ve ayrı 1 DEV fixture testi geçti; 486 profil/620 aday değişmedi. NFR-002 IN_PROGRESS: yerel örnekler 532–1185 ms, geniş ağ/donanım garantisi değil. NFR-017 metrik birimlerle EN/TR ve EUR/TRY sunar; kur/birim dönüşümü yoktur. Varsayımsal 10 t ve gerçek OSRM yolları için EUR 257,18 sistem faydası / −8,30248 kg taşıma CO₂e hesaplandı; bunlar gerçekleşen tasarruf değildir. Kalan: gerçek ticari/malzeme/araç/hukuk kabulü ve ortak operasyonel onay. İngilizce teknik metin `docs/HACKATHON_SUBMISSION.md`, girdiler/kaynaklar `docs/FEASIBILITY_STUDY.md`; dosya/test/katkı kaydı `docs/PERSON_2.md`. Kullanıcının talimatıyla kayıt/uygunluk, fotoğraf ve video insanlar tarafından ayrıca hazırlanacak; yazılımı engellemez, teslim yapıldığı iddia edilmez.

- [ ] **Kişi 1:** Veri/algoritma doğrulaması.
- [ ] **Kişi 2:** End-to-end testler; Kişi 1 ile ortak final senaryosu.
- [ ] **Kişi 2 (Kişi 1 veri doğrulaması):** Mevcut durum ile WasteLink senaryosunun ölçülebilir karşılaştırması.
- [ ] **Kişi 1:** Rakip analizi, teknik mimari ve fizibilite raporunun teknik veri/algoritma bölümü.
- [ ] **Kişi 2:** Fizibilite raporunun ekonomik/lojistik/çevresel sonuçları.
- [ ] **Kişi 2:** İş modeli ve sürdürülebilirlik analizi.
- [ ] **Kişi 2 (Kişi 1 teknik içerik ve çekim desteği):** İngilizce proje raporu, 5 dakikalık video ve takım fotoğrafı (resmî kurallarla teyit edilecek).
- [ ] **Kişi 2 (Kişi 1 ortak kabul):** Final release, teslim ve teslim onayı.

**Çıkış kriteri:** Test edilmiş prototip, gerçek ölçümler ile tahminleri ayıran rapor, tüm teslim materyalleri. İç teslim: 12 Aralık saat 20.00 TSİ.

### Phase II — Commercial Product

| Sprint | Hedef tarih | Kapsam | Çıkış kriteri | Sorumluluk |
|---|---|---|---|---|
| Sprint 5 — Data Expansion | Aralık 2026, 1 hafta | Avrupa'da yeni bölgeler, otomatik güncelleme, geniş bilgi tabanı ve endüstriyel ilişki grafiği | Tekrarlanabilir veri yenilemesi ve bölgesel genişleme | Kişi 1: veri ve ilişki grafiği; Kişi 2: bölge analizi ve arayüz. |
| Sprint 6 — Enterprise Platform | Aralık 2026–Ocak 2027, 2 hafta | Kurumsal hesap, rol/yetki, tesis sahiplenme, özel veriler, doğrulanmış ilan, teklif ve bildirim, TR/EN | Yetkili işletmelerin güvenli veri ve teklif yönetimi | Kişi 1: hesap, kimlik/yetki, sahiplenme ve veri erişimi; Kişi 2: kurumsal ekranlar, ilan/teklif/bildirim, TR/EN ve moderasyon. |
| Sprint 7 — Advanced Optimization | Ocak 2027, 2 hafta | Kapasite, miktar, fiyat duyarlılığı, çoklu eşleşme, ileri emisyon ve raporlama | Kısıtlar altında doğrulanmış optimizasyon sonuçları | Kişi 1: kapasite, miktar ve çoklu malzeme eşleşmesi; Kişi 2: fiyat duyarlılığı, taşıma/çevresel optimizasyon ve raporlar. |
| Sprint 8 — Türkiye Pilot Programı | Şubat 2027, 2–4 hafta | OSB/fabrika görüşmeleri, gerçek atık verileri, hukuki ve teknik uygunluk incelemesi | En az bir doğrulanabilir pilot hedefi; gerçek müşteri katılımına bağlı | Kişi 1: gerçek veri, teknik malzeme uygunluğu; Kişi 2: OSB/fabrika görüşmeleri, hukuki koordinasyon ve pilot raporları. |
| Sprint 9 — Commercial Launch | Mart 2027, hedef | Abonelik, kurumsal API, güvenlik, çoklu tesis/döngü optimizasyonu ve pazarlama | Ücretli pilot veya ticari lansman için doğrulanmış hazırlık | Kişi 1: kurumsal API, veri/yetki güvenliği, çok tesisli eşleştirme; Kişi 2: abonelik, lojistik optimizasyon, pazarlama ve release. |

ReturnLoad entegrasyonu, gelişmiş su/enerji analizleri ve gerçekleşen tasarrufların takibi ticari büyüme aşamasında, veri ve müşteri erişimine göre Sprint 7–9 veya sonraki sürümlere alınır. Ticari tarihler taahhüt değil planlama hedefidir.


## 11. Pazarlama ve gelir modeli

WasteLink, ilk müşteriye boş bir pazaryeri yerine açık veriden hazırlanmış, doğrulanması gereken fırsat raporu götürebilir. Önerilen müşteri kazanım sırası: tek sektör ve bölge seçimi, hedef işletme listesi, kişiselleştirilmiş örnek rapor, işletmeyle veri doğrulaması, pilot analiz, ücretli abonelik.

| Müşteri | Sunulan değer |
|---|---|
| Orta ve büyük fabrikalar | Bertaraf ve hammadde maliyeti azaltma fırsatları |
| Geri dönüşüm tesisleri | Yeni malzeme kaynakları |
| OSB'ler | Bölgesel endüstriyel simbiyoz analizi |
| Lojistik şirketleri | Taşıma fırsatları |
| Çevre danışmanları | Analiz ve sürdürülebilirlik raporları |
| Çok tesisli şirketler | Kurum içi malzeme akışı optimizasyonu |

| Paket | Önerilen fiyat | Kapsam |
|---|---:|---|
| Free | 0 EUR | Temel arama, sınırlı fırsat, örnek analiz |
| Professional | 49 EUR/ay | Detaylı eşleşmeler, simülasyon, bildirim |
| Business | 149 EUR/ay | Çoklu tesis, optimizasyon, raporlar |
| Enterprise | Özel teklif | OSB, kurumsal API, özel veri ve analiz |

Fiyatlar pazar doğrulaması yapılmamış hipotezlerdir. İşlem komisyonu ancak yasal ve operasyonel uygunluk doğrulandıktan sonra düşünülür. İlk aşamada veri analizi aboneliği ve ücretli fizibilite raporu tercih edilir.

## 12. Repository yapısı

```text
WasteLink/
├── frontend/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── models/
│   │   ├── ingestion/
│   │   ├── intelligence/
│   │   ├── matching/
│   │   ├── economics/
│   │   ├── logistics/
│   │   └── environmental/
│   └── tests/
├── data/
│   ├── raw/
│   ├── processed/
│   └── knowledge_base/
├── docs/
│   ├── REQUIREMENTS.md
│   ├── ROADMAP.md
│   ├── ARCHITECTURE.md
│   ├── DATA_SOURCES.md
│   ├── DATA_DICTIONARY.md
│   ├── MATCHING_ALGORITHM.md
│   ├── BUSINESS_MODEL.md
│   ├── FEASIBILITY_STUDY.md
│   ├── TRACEABILITY_MATRIX.md
│   └── HACKATHON_SUBMISSION.md
├── scripts/
├── artifacts/
├── .github/workflows/
├── .gitignore
├── .env.example
├── docker-compose.yml
├── AGENTS.md
├── LICENSE
└── README.md
```

## 13. GitHub ve geliştirme kuralları

- Root `AGENTS.md` içinde kalıcı geliştirme kuralları tanımlanır.
- Küçük, anlamlı ve test edilmiş checkpoint'lerde commit/push yapılır.
- PR açıklamasında kapsam, ilgili FR/NFR kimlikleri, test sonuçları ve kalan riskler bulunur.
- CI ve gerekli kontroller geçmeden merge veya release yapılmaz. Branch protection atlatılmaz; force push yapılmaz.
- Başarılı merge sonrasında main doğrulanır, geliştirme branch'i senkronize edilir; commit hash ve push/merge sonucu raporlanır.
- Yetkiler izin verdiği sürece rutin Git/PR işlemleri geliştirici ajan tarafından yürütülür; gerçek yetki veya koruma engelleri kullanıcıya açıkça bildirilir.
- API anahtarları, gizli şirket verileri ve lisansı yeniden dağıtıma izin vermeyen büyük ham veri dosyaları Git'e eklenmez.
- Her sprint sonunda traceability matrix güncellenir: `NOT_STARTED`, `IN_PROGRESS`, `IMPLEMENTED_UNVERIFIED`, `VERIFIED`, `BLOCKED`. Test kanıtı olmadan `VERIFIED` kullanılmaz.

## 14. Risk analizi

| Risk | Düzey | Önlem |
|---|---|---|
| Ayrıntılı atık verisi eksikliği | Yüksek | Kaynaklı bilgi, tahmin ve doğrulanmamış veriyi ayır. |
| Hatalı malzeme eşleşmesi | Yüksek | Kaynaklı kurallar, uzman/işletme doğrulaması ve güvenli varsayılanlar. |
| Atık taşıma ve kullanım mevzuatı | Yüksek | Tehlikesiz dar pilot; ülke bazlı izin ve hukuki kontrol. |
| Rakiplerden ayrışamama | Orta-yüksek | Açık veriyle proaktif keşif ve açıklanabilir fizibilite. |
| Yarışma temasından uzaklaşma | Orta | Taşıma maliyetini, ton-km ve emisyon farkını ölç. |
| Veri lisansları/API kısıtları | Orta | Kaynak bazlı lisans, atıf ve kullanım koşulu takibi. |
| Geliştirme süresinin yetmemesi | Yüksek | Tek bölge, sınırlı malzeme ve P0 kapsamı. |
| İlk müşteri eksikliği | Yüksek | Fabrikaya özel fırsat raporları ve doğrudan satış. |

## 15. Hackathon Definition of Done

- [ ] **Kişi 1:** Gerçek açık veri seti içe aktarıldı.
- [ ] **Kişi 2:** Tesisler haritada gösteriliyor.
- [ ] **Kişi 1:** En az 10 kaynaklı malzeme uyumluluk kuralı hazır.
- [ ] **Kişi 1:** Eşleştirme motoru çalışıyor.
- [ ] **Kişi 2:** Ekonomik fizibilite hesabı doğrulandı.
- [ ] **Kişi 2:** Taşıma ve CO₂e karşılaştırması çalışıyor.
- [ ] **Kişi 2:** Veri kaynakları ve varsayımlar gösteriliyor.
- [ ] **Kişi 2:** Frontend-backend entegrasyonu tamamlandı.
- [ ] **Kişi 1:** Kritik testler başarılı; sonuçlar kayıtlı.
- [ ] **Kişi 1:** Teknik tasarım ve fizibilite raporu hazır.
- [ ] **Kişi 2:** İngilizce yazılı başvuru hazır.
- [ ] **Kişi 2:** Video ve takım fotoğrafı resmî koşullara uygun hazırlandı.
- [ ] **Kişi 2:** GitHub final release ve yarışma teslimi tamamlandı.


## 16. Başlangıç talimatı

Sprint 0 ile başla. Ortak temel CSV/JSON ile tamamlanır; gerçek veri erişimi, şema/lisans doğrulaması ve pilot seçimi Kişi 1'in Sprint 1 işidir. Veri setinde bulunmayan atık türü, miktar veya hammadde talebini gerçekmiş gibi kullanma. Pilot bölge ve 10 kaynaklı uyumluluk kuralı için uygulanabilirlik kontrolü yap. Ardından gerçek veriye göre şema ve mimariyi kesinleştir. Hackathon teslimi için P0 gereksinimlerine odaklan; P1/P2 özellikleri nedeniyle çalışan MVP'yi riske atma.

---

**Plan notu:** v1.1’de görev sahipliği öneri olarak eklenmiştir; ekip üyelerinin becerileri ve müsaitlikleri henüz bilinmediği için efor tahmini doğrulanmamıştır. Bu Markdown dosyası önceki görüşmedeki FR/NFR, roadmap, mimari ve ticari planın tek dosyada düzenlenmiş hâlidir. Veri kaynakları, rakipler, yarışma kategorisi ve teslim şartları bu dosya oluşturulurken yeniden araştırılmamıştır. Tüm test kutuları başlangıçta boştur. Teknik, hukuki ve ticari doğrulamalar geliştirme sürecinde tamamlanacaktır.
