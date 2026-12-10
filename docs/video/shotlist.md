# WasteLink — WFEO Challenge 3 çekim planı

**Hedef kurgu 4:58.** İngilizce anlatım 0:00’da başlar, son altyazı 4:55 civarında biter. Sessiz kapanış kartı 4:58’e kadar kalır. Canlı akışı gerçek uygulamadan kaydedin ve yükleme bekleyişlerini kurguda kesin. Çevrimdışı bölümü ayrı bir uygulama çekimi olarak alın.

| Zaman | Süre | Görüntü ve tıklama sırası |
|---|---:|---|
| 0:00–0:30 | 30 sn | Açılışta konuşmacıyla birlikte WasteLink ve Challenge 3 başlığı. Ekibin çizdiği iki basit rota şemasını gösterin. Mevcut varış noktası, potansiyel alıcı ve “Would the alternative shorten the haul?” sorusu. Sembolik şemaya mesafe veya tasarruf sayısı koymayın. |
| 0:30–1:10 | 40 sn | Mimariyi sırayla vurgulayın. **PRTR → local files → sector rules → web app → OSRM + scenario inputs → comparison.** Teknik tasarım diyagramını kullanın. Coğrafi eleme ile karayolu rotasını ayırın. |
| 1:10–1:30 | 20 sn | **Industrial Map** sekmesini kaynak modunda açın. Pilot tesis sayısını gösterin. **Search facilities** alanına provada belirlediğiniz üretici adını yazın. Sonuca veya işarete tıklayın. |
| 1:30–1:50 | 20 sn | Seçili tesis şeridindeki profil düğmesine tıklayın. **Factory Intelligence** ekranında kaynak, raporlama yılı, sektör ve **Historical aggregate** etiketini gösterin. **Explore candidate opportunities** düğmesine tıklayın. |
| 1:50–2:15 | 25 sn | **Opportunity Explorer** ekranında tesis filtresini ve genel pilot aday sayısını ayırın. Provada belirlediğiniz kaydı açın. **Original explanation** bölümünü genişletin, **Compatibility rule** ve **Low confidence** etiketini gösterin. Coğrafi çizgi mevcut değilse **View candidate on map** ile ayrı bir kısa çekim alın, aynı adayın detayına dönün ve **Evaluate opportunity** düğmesine tıklayın. |
| 2:15–2:40 | 25 sn | Simülatörde önceden seçilen iki tesisi ve boş miktar/fiyat alanlarını gösterin. Ardından önceden hazırladığınız bağımsız **Impact Simulator** sekmesine geçin. **Load hypothetical pilot demonstration** düğmesine tıklayın. Yük, oran ve faktör alanları görünürken ekrana **Illustrative scenario** etiketi ekleyin. |
| 2:40–3:08 | 28 sn | **Calculate scenario** düğmesine tıklayın. Sonuçlara kaydırın ve **Road distance comparison → Travel time comparison → Transport CO₂e comparison → Scenario sensitivity** sırasıyla vurgulayın. Sistem faydası kartı için gerekirse sonuçların üstüne kısa kesme yapın. Referans değerler **49.14 → 42.10 km**, **−8.30 kg CO₂e**, **€257.18 modelled system benefit**. Dakika farkını çalışan karttan gösterin. **Illustrative scenario** etiketi sonuçlar boyunca görünür kalsın. |
| 3:08–3:30 | 22 sn | Ayrı çevrimdışı çekime kesin. Referans örneği yükleyin ve **Calculate scenario** düğmesine tıklayın. **Estimated (offline mode)**, **straight-line × 1.3** ve bilinmeyen süreyi gösterin. Bu çekimde canlı OSRM sayılarını ekrana bindirmeyin. |
| 3:30–4:10 | 40 sn | Dar görünümde **Switch language** ile EN/TR geçişini, ardından kaynak kartını gösterin. Kısa kartlarda yerel çalışma, yeni bölge için veri gereksinimleri ve **OSRM: coordinates + fixed options** ifadeleri yer alsın. Son görüntüde insan onayı ve sahada kontrol edilecekler görünsün. |
| 4:10–4:45 | 35 sn | **0 approved exchanges** ile başlayın. Ardından üç adımı gösterin. **Verify material and quotes → Measure real trips → Assess regional coverage and traffic impacts.** İşletim ve toplumsal etkiyi plan olarak işaretleyin. |
| 4:45–4:55 | 10 sn | Son konuşmacı kamerada. Ekranda WasteLink ve “Industrial freight decision support” kalabilir. |
| 4:55–4:58 | 3 sn | Sessiz kapanış kartı. WasteLink, Challenge 3 ve ekip adı. Varsa gerekli kısa medya atıflarını önceki uygun kareye yerleştirin. |

## Kayıt öncesi hazırlık

1. Video dalındaki prototipten çalışın. PowerShell’de depo kökünde, uv ve Docker Compose hazırken aşağıdaki komutları çalıştırın. İlk kurulum için kaynak arşivini önceden indirin. Docker yoksa README’deki yerel Uvicorn/Vite akışını kullanın.

   ```powershell
   $env:OSRM_BASE_URL = 'https://router.project-osrm.org'
   ./scripts/import_prtr.ps1 -Compose
   uv run --project backend python scripts/verify_pilot.py
   Invoke-RestMethod 'http://localhost:8000/health/ready'
   ```

2. `http://localhost:5173` adresinde **source mode** seçili olsun. Sağlık yanıtında `status: ready` ve `data_loaded: true`, denetimde 486 tesis ve 620 benzersiz aday bekleyin. Ön incelemede referans üretici profilini açabilir ve görünen adı aramada kullanabilirsiniz. `http://localhost:8000/api/v1/facilities/de-prtr-004c51b476ff04d1547d`
3. Aday için üreticiden türeyen bir kaydı, malzeme kuralını ve **View candidate on map** dönüşünü önceden deneyin. İkinci sekmede bağımsız simülatörü açın. Referans senaryoyu çalıştırıp iki dolu OSRM süre değeri ve çevrimdışı etiket bulunmadığını kontrol edin. Sonuçlar belgelenen referanstan değişmişse ya kendi doğrulanmış referans çekiminizi **recorded reference** olarak kullanın ya da anlatımı, ekran yazısını ve SRT’yi birlikte güncelleyin.
4. Çevrimdışı bölümü ayrı çekin. Compose akışında, çekim için ayrılmış yerel ortamda `$env:OSRM_BASE_URL = 'http://127.0.0.1:1'` ayarlayıp aynı import/Compose komutuyla API’yi yeniden başlatın. Yerel Uvicorn kullanıyorsanız API’yi aynı kaynak dosyasıyla ve bu ortam değişkeniyle yeniden başlatın. Örneği tekrar çalıştırın. Etiket göründüğünde ve süre bilinmiyor olduğunda kaydedin. Diğer canlı çekimlere dönmeden önce çalışan OSRM URL’sini geri yükleyin.
5. Masaüstü için 1920×1080 kayıt alanı ve %100 tarayıcı yakınlaştırmasıyla başlayın. Deneme karesinde kartlar veya etiketler kesiliyorsa yakınlaştırmayı çekim öncesi ayarlayın. Mobil çekimi dar görünümde ayrı alın. İşletim sistemi ve tarayıcı bildirimlerini, sohbet uygulamalarını ve e-posta önizlemelerini kapatın. Temiz tarayıcı profili, okunabilir imleç ve görünür OpenStreetMap atfı kullanın.

Kaynaklar: [kurulum](../../README.md) · [mimari ve pilot](../WFEO_SUBMISSION.md) · [hesap referansı](../FEASIBILITY_STUDY.md)
