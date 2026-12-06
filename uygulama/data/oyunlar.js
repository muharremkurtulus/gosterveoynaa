/*
  Oyun kataloğu
  -------------
  Oyunların adı, rengi, seviyeleri, öğrenme çıktıları ve "Nasıl oynanır" anlatımı tek yerde durur.
  Kullananlar: oyunlar.html (menü), nasil-oynanir.html (kılavuz/PDF), Öğrenme çıktıları penceresi
  (js/ust-cubuk.js) ve oyun motoru (kurulum ekranındaki seviye kartları).
  Oyun dosyaları (js/oyun-*.js) yalnızca sayı ayarlarını (aralık, alt sınır) tutar.

  Öğrenme çıktısı kodları: MEB Özel Eğitim Matematik Dersi Öğretim Programı (2025).
*/
const OGRENME_CIKTILARI = {
  'MAT1.1': 'Rakamları tanır.',
  'MAT1.2': 'Nesneleri dokunarak sayar.',
  'MAT1.3': 'Sayı dizisinde önce, sonra ve eksik sayıyı bulur.',
  'MAT1.4': 'Sayıyla çokluğu eşler.',
  'MAT1.5': 'İleriye ve geriye ritmik sayar.',
  'MAT4.1': 'Nesnelerle toplama yapar.',
  'MAT4.2': 'Nesnelerle çıkarma yapar.',
  'MAT5.3': 'Nesneleri şekline göre eşler.',
  'MAT5.4': 'Bütün, yarım ve çeyreği gösterir.',
  'MAT6.1': 'Daire, kare, dikdörtgen ve üçgeni gösterir.',
  'MAT6.2': 'Günlük nesnelerdeki şekilleri bulur.',
};

const OYUN_KATALOGU = [
  {
    kod: 'say', ad: 'Say ve Göster', sayfa: 'oyun-say.html', renk: '#e8604f', resim: 'gorseller/nesne/top.png',
    tema: 'Tema 1 · Sayılar ve Nicelikler', kisa: 'Rakamı tanı, say, kartı göster.', deste: 'rakam',
    seviyeler: [
      { ad: 'Rakamı göster', aciklama: 'Ekrandaki rakamın kartını gösterir.', cikti: 'MAT1.1',
        ekran: 'Ekranda büyük bir rakam görünür.', yonerge: '"3\'ü göster."' },
      { ad: 'Say ve göster', aciklama: 'Sıralı nesneleri sayar, kartı gösterir.', cikti: 'MAT1.2 · MAT1.4',
        ekran: 'Nesneler bir sıra hâlinde dizilir.', yonerge: '"Elmaları say. Kaç tane? Göster."' },
      { ad: 'Karışık say', aciklama: 'Dağınık nesneleri sayar, kartı gösterir.', cikti: 'MAT1.2 · MAT1.4',
        ekran: 'Nesneler ekrana dağınık yerleşir.', yonerge: '"Balonları say. Kaç tane? Göster."' },
    ],
    yardim: 'Yanlışta nesneler tek tek parlayarak birlikte sayılır. İkinci yanlışta doğru kart ekranda gösterilir.',
  },
  {
    kod: 'ari', ad: 'Sayı Yolu', sayfa: 'oyun-ari.html', renk: '#e9a92c', resim: 'gorseller/yol/ari.png',
    tema: 'Tema 1 · Sayılar ve Nicelikler', kisa: 'Sıradaki ve eksik sayıyı bul.', deste: 'rakam',
    seviyeler: [
      { ad: 'Sonra gelen sayı', aciklama: 'Yoldaki sayıdan sonra geleni gösterir.', cikti: 'MAT1.3',
        ekran: 'Yolda sayılar var, sonuncusu boş.', yonerge: '"Sıradaki sayı hangisi?"' },
      { ad: 'Eksik sayı', aciklama: 'Eksik sayıyı bulur, kartı gösterir.', cikti: 'MAT1.3',
        ekran: 'Yolun ortasındaki bir taş boş.', yonerge: '"Eksik sayı hangisi?"' },
      { ad: 'Geriye say', aciklama: 'Geriye doğru sayar, eksik sayıyı gösterir.', cikti: 'MAT1.5',
        ekran: 'Sayılar büyükten küçüğe dizilir.', yonerge: '"Geriye sayalım."' },
    ],
    yardim: 'Yanlışta yoldaki sayılar baştan birlikte okunur. Doğru cevapta karakter (arı, kuş, tavşan…) evine gider.',
  },
  {
    kod: 'akvaryum', ad: 'Akvaryum', sayfa: 'oyun-akvaryum.html', renk: '#3a9ad9', resim: 'gorseller/balik/palyaco.png',
    tema: 'Tema 4 · Toplama', kisa: 'Balıkları say, toplamı göster.', deste: 'rakam',
    seviyeler: [
      { ad: 'Akvaryumdaki balıklar', aciklama: 'Akvaryumdaki tüm balıkları sayar, kartı gösterir.', cikti: 'MAT1.2 · MAT4.1',
        ekran: 'İki tür balık akvaryumda yüzer.', yonerge: '"Balıkları say. Kaç tane? Göster."' },
      { ad: 'Nesnelerle topla', aciklama: 'Artı ve eşittir ile; balıkları sayıp toplar.', cikti: 'MAT4.1',
        ekran: 'İki balık grubu arasında + ve = vardır.', yonerge: '"Balıkları say. Toplam kaç? Göster."' },
      { ad: 'Sayıya ekle', aciklama: 'Sayıdan devam ederek sayar, toplamı gösterir.', cikti: 'MAT4.1',
        ekran: 'Bir sayı ve yanında balıklar vardır.', yonerge: '"Sayıya ekle. Toplam kaç? Göster."' },
    ],
    yardim: 'Yanlışta balıklar birlikte sayılır. İkinci yanlışta işlem ve doğru kart gösterilir.',
  },
  {
    kod: 'agac', ad: 'Elma Ağacı', sayfa: 'oyun-agac.html', renk: '#5aa64b', resim: 'gorseller/agac/agac.png',
    tema: 'Tema 4 · Çıkarma', kisa: 'Kaç kaldı? Kartı göster.', deste: 'rakam',
    seviyeler: [
      { ad: 'Ağaçtan düştü', aciklama: 'Meyveler sepete düşer; ağaçta kalanları sayar, kartı gösterir.', cikti: 'MAT4.2',
        ekran: 'Ağaçtan birkaç meyve sepete düşer.', yonerge: '"3 erik düştü. Ağaçta kaç kaldı?"' },
      { ad: 'Eksi ile', aciklama: 'Çıkarılanların üstü çizili; kalanları sayar, kartı gösterir.', cikti: 'MAT4.2',
        ekran: 'Çıkan meyvelerin üstü çizilidir, yanında "5 − 2 =" yazar.', yonerge: '"Kaç kaldı? Göster."' },
      { ad: 'Sayılarla çıkar', aciklama: 'Bir basamaklı sayılarla çıkarma yapar, kartı gösterir.', cikti: 'MAT4.2',
        ekran: 'Yalnız işlem yazar: "7 − 3 =".', yonerge: '"Kaç kaldı? Göster."' },
    ],
    yardim: 'Yanlışta ağaç görünür ve kalan meyveler birlikte sayılır. İkinci yanlışta doğru kart gösterilir.',
  },
  {
    kod: 'pizza', ad: 'Pizzayı Tamamla', sayfa: 'oyun-pizza.html', renk: '#e57a3c', resim: 'gorseller/parca/pizza-butun.png',
    tema: 'Tema 5 · Bütün, Yarım, Çeyrek', kisa: 'Bütünü, yarımı, çeyreği göster.', deste: 'pizza',
    seviyeler: [
      { ad: 'Olanı göster', aciklama: 'Bütün, yarım, çeyrek arasından istenenin kartını gösterir.', cikti: 'MAT5.4',
        ekran: 'Aynı nesnenin bütünü, yarımı ve çeyreği yan yana durur.', yonerge: '"Yarım olanı göster."' },
      { ad: 'Bu hangisi?', aciklama: 'Gösterilen parçanın bütün, yarım ya da çeyrek olduğunu kartla gösterir.', cikti: 'MAT5.4',
        ekran: 'Tek bir pizza, portakal ya da elma parçası görünür.', yonerge: '"Bu hangisi?"' },
      { ad: 'Eksik parça', aciklama: 'Pizzadan eksik olan parçayı bulur, kartı gösterir.', cikti: 'MAT5.4',
        ekran: 'Tahtadaki pizzanın yarımı ya da çeyreği eksiktir.', yonerge: '"Eksik parça hangisi?"' },
    ],
    yardim: 'Yanlışta istenen parça parlar ya da eksik yer kesikli çizgiyle gösterilir. Doğru cevapta pizza tamamlanır. Seçenek: yalnız pizza ya da pizza, portakal, elma.',
  },
  {
    kod: 'sekil', ad: 'Şekil Avı', sayfa: 'oyun-sekil.html', renk: '#8a68cf', resim: 'gorseller/sekil/hediye.png',
    tema: 'Tema 6 · Geometrik Şekiller', kisa: 'Şekli bul, kartı göster.', deste: 'sekil',
    seviyeler: [
      { ad: 'Aynısını göster', aciklama: 'Ekrandaki şeklin aynısının kartını gösterir.', cikti: 'MAT5.3 · MAT6.1',
        ekran: 'Ekranda renkli bir şekil görünür.', yonerge: '"Aynı şekli göster."' },
      { ad: 'Şekli bul', aciklama: 'Adı söylenen şeklin kartını gösterir.', cikti: 'MAT6.1',
        ekran: 'Dört şekil gri durur.', yonerge: '"Üçgeni göster."' },
      { ad: 'Nesnedeki şekil', aciklama: 'Günlük nesnenin hangi şekil olduğunu kartla gösterir.', cikti: 'MAT6.1 · MAT6.2',
        ekran: 'Tabak, kapı, çadır gibi bir nesne görünür.', yonerge: '"Hangi şekle benziyor?"' },
    ],
    yardim: 'Yanlışta şekil parlar ya da nesnenin üstüne şeklin çizgisi çizilir ("Daireye benziyor."). İkinci yanlışta doğru kart gösterilir. Seçenek: yalnız daire ve kare ya da dört şekil.',
  },
];

const DESTE_ADLARI = { rakam: 'Rakam kartları (0–10)', sekil: 'Şekil kartları (daire, kare, dikdörtgen, üçgen)',
  pizza: 'Bütün, yarım, çeyrek kartları (pizza, portakal ve elma için ayrı ayrı; 9 kart)' };

const oyunBilgisi = (kod) => OYUN_KATALOGU.find((o) => o.kod === kod);

/* Bilgi penceresinde görünür. Boş bırakılan satır gösterilmez. */
const PROJE = {
  ad: 'Göster ve Öğren',
  program: 'TÜBİTAK 2204-B Ortaokul Öğrencileri Araştırma Projeleri',
  ogrenci: '',
  danisman: '',
  okul: '',
};
