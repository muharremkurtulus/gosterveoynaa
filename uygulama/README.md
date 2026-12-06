# Göster ve Öğren

Özel gereksinimli öğrenciler için kamera destekli somut matematik materyali (TÜBİTAK 2204-B, 2027).
Öğrenci kartı kameraya gösterir; uygulama kartın arkasındaki ArUco kodunu okur ve geri bildirim verir.
Görüntü tanıma / yapay zekâ kullanılmaz. Kamera görüntüsü kaydedilmez.

## Çalıştırma

Proje klasöründeki **`Başlat.command`** dosyasına çift tıklayın. Program Chrome'da `http://localhost:8000` adresiyle açılır, Terminal penceresinde telefon için adres de yazar. İnternet gerekmez.

HTML dosyalarına doğrudan çift tıklamayın: kamera izni her seferinde sorulur ve kayıtlar ayrı bir yerde tutulur (sayfada kırmızı uyarı çıkar).

Elle başlatmak için: `python3 -m http.server 8000`, sonra Chrome'da `http://localhost:8000`.

## Cihazlar

Bilgisayar, dizüstü, tablet, akıllı tahta ve telefonda çalışır (Chrome ya da Edge). Sayfalar ekran boyuna göre kendini ayarlar.
Tarayıcılar kamerayı yalnız `localhost` ya da `https://` adreste açar: bilgisayar ve akıllı tahtada `Başlat.command` yeterlidir;
tablet/telefonda oyun oynamak için uygulama https bir adrese (ör. okul sunucusu, GitHub Pages) konmalıdır. Yerel ağ adresi (`http://192.168…`)
telefonda yalnız *Telefonda göster* kartları için kullanılır.

## Klasör düzeni

```
tübitak_proje_alya/
├── index.html          Giriş: açınca uygulamaya yönlendirir
├── Başlat.command      Çift tıkla başlatma (yerel sunucu + Chrome)
└── uygulama/
    ├── index.html      Ana sayfa
    ├── oyunlar.html    Oyun haritası (6 oyun)
    ├── oyun-*.html     Oyunlar (say, ari, akvaryum, agac, pizza, sekil; toplama = eski deneme)
    ├── nasil-oynanir.html, kartlar.html, deste.html, veriler.html, kamera-test.html, mesafe-test.html
    ├── css/  js/  data/        Stil, kod, oyun ve kart verisi (data/oyunlar.js = oyun kataloğu)
    ├── gorseller/              Oyun görselleri (ham/ = üretilen sayfalar, PROMPTLAR.md)
    ├── ciktilar/               Hazır PDF'ler (kılavuz, kart desteleri, kart tasarım denemeleri)
    ├── araclar/                Görsel ayırma ve kart resmi üretme betikleri (Python)
    └── kaynaklar/              Ders kitapları, örnek oyun kaydı, eski örnekler, kart resimleri
```

## Kart olmadan deneme

Oyun kurulum ekranının altında klavye tuşları yazar (rakam oyunlarında rakam tuşları; Şekil Avı'nda 1–4, Pizzayı Tamamla'da 1–9).
Ya da `kaynaklar/kart-resimleri/` klasöründeki PNG'leri telefona atıp kameraya gösterin. Yeniden üretmek için: `python3 araclar/kart-resimleri.py`.

## Teknik kararlar

- **Sözlük:** 4x4 bitlik ArUco kodlarının ilk 50'si (OpenCV `DICT_4X4_50` ile aynı). Kutucuklar en büyük olduğu için uzaktan en iyi okunan sözlük.
- **Hata düzeltme yok:** Sadece birebir eşleşen kod kabul edilir (`maxHammingDistance: 1`).
- **Kodlar arası uzaklık (hesaplandı):** 50 kod arasında, dönmüş hâlleri de dahil en küçük Hamming uzaklığı 4; her kodun kendi dönmüş hâline uzaklığı da en az 4. Rakam kartlarında (kod 0–10) kartlar arası en az 5, kendi dönmesine en az 6. Bir kartın başka bir kart sanılması için 16 kutucuğun en az 4'ünün aynı anda yanlış okunması gerekir; 1–3 hata "kart yok" sonucunu verir.
- **Kararlılık:** Aynı kod art arda 4 karede görülünce kart kabul edilir. Kart 8 kare görülmezse "indirildi" sayılır.
- **Yön:** Kodun sol üst köşesinin konumundan 0° / 90° / 180° / 270° bulunur (Oyun 6 için).
- **İnceleme çözünürlüğü:** 1280 px. Testte kod görüntüde ~55 pikselden küçük olunca okunamıyor; 640 px'e küçültmek okuma uzaklığını yarıya indiriyor.
- **Kart:** 100 × 140 mm (A4'e 2×2 sığsın, yazıcı kenar boşluğu kalsın). Ön yüzde 4 cm küçük kod (kart ters tutulsa da okunur), arkada 8 cm büyük kod; iki yüzde aynı kod numarası.
- **Kod numaraları:** 0–39 oyun kartları için, 40–43 mesafe testi kodları.

## Veri

- Her cevap oyun sırasında hemen IndexedDB'ye yazılır (öğrenci kodu, aşama, oturum, soru, verilen kart, doğru/yanlış, süre, ipucu).
- Aşamalar: Başlama düzeyi (elle girilir), Uygulama, İzleme, Deneme (grafiğe girmez).
- Veriler adrese bağlıdır: oyunu hep aynı adresten (`http://localhost:8000`) açın. Düzenli olarak **Yedek al (JSON)**.
