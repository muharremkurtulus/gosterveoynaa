/*
  Oyunlarda kullanılan görseller
  ------------------------------
  Görseller yapay zekâ ile üretildi (gorseller/PROMPTLAR.md, 2. tur), araclar/gorsel-hazirla.py
  ile beyaz zeminden ayrılıp temizlendi. Her türden tek bir çizim var; ekranda kaç tane
  görüneceğini oyun belirler.

  NESNELER     : Say ve Göster'de sayılan nesneler (kitapta en çok sayılan türlerden).
                 ad    : "elma"     → "3 elma."
                 cogul : "elmaları" → "Elmaları say."
  BALIK        : Akvaryum yönergeleri için ad ("5 balık.")
  BALIK_TURLERI: Akvaryumdaki 10 balık türü (hepsi sola bakar, aynı boyda).
  YOL_TEMALARI : Sayı Yolu oyununda her soruda değişen karakter ve evi.
*/
const _nesneTanim = (kod, ad, cogul) => ({ kod, ad, cogul, resim: `gorseller/nesne/${kod}.png` });

const NESNELER = {
  elma: _nesneTanim('elma', 'elma', 'elmaları'),
  armut: _nesneTanim('armut', 'armut', 'armutları'),
  cilek: _nesneTanim('cilek', 'çilek', 'çilekleri'),
  havuc: _nesneTanim('havuc', 'havuç', 'havuçları'),
  mantar: _nesneTanim('mantar', 'mantar', 'mantarları'),
  balon: _nesneTanim('balon', 'balon', 'balonları'),
  top: _nesneTanim('top', 'top', 'topları'),
  araba: _nesneTanim('araba', 'araba', 'arabaları'),
  kalem: _nesneTanim('kalem', 'kalem', 'kalemleri'),
  kelebek: _nesneTanim('kelebek', 'kelebek', 'kelebekleri'),
};

const BALIK = { kod: 'balik', ad: 'balık', cogul: 'balıkları' };

const BALIK_TURLERI = ['palyaco', 'cerrah', 'sari', 'japon', 'yesil', 'mor', 'balon', 'melek', 'pembe', 'cizgili']
  .map((kod) => ({ kod, resim: `gorseller/balik/${kod}.png` }));

/* Karakter sağa bakar (yol soldan sağa). renk: yol taşlarının rengi; sekil: taşın biçimi. */
const YOL_TEMALARI = [
  { kod: 'ari', karakter: 'ari', ev: 'kovan', renk: '#e8b448', sekil: 'petek', hareket: 'uc' },
  { kod: 'kus', karakter: 'kus', ev: 'yuva', renk: '#8fbfe6', sekil: 'petek', hareket: 'uc' },
  { kod: 'kelebek', karakter: 'kelebek', ev: 'cicek', renk: '#d4a6e2', sekil: 'petek', hareket: 'uc' },
  { kod: 'tavsan', karakter: 'tavsan', ev: 'havuc', renk: '#d7c2a3', sekil: 'tas', hareket: 'zipla' },
  { kod: 'kurbaga', karakter: 'kurbaga', ev: 'nilufer', renk: '#8cc56b', sekil: 'yaprak', hareket: 'zipla' },
].map((t) => ({ ...t, karakterResim: `gorseller/yol/${t.karakter}.png`, evResim: `gorseller/yol/${t.ev}.png` }));

function nesneSVG(n, sinif = '', resim = n.resim) {
  return `<img class="nesne ${sinif}" src="${resim}" alt="" draggable="false">`;
}

/* Elma Ağacı: ağaçta duran meyveler (gorseller/agac). Ağaç ve sepet ayrı görsel.
   Yeşil meyveler (yeşil elma, incir) yeşil tacın üstünde seçilmediği için ağaçta kullanılmaz. */
const AGAC_MEYVELERI = [
  { kod: 'elma', ad: 'elma', cogul: 'elmaları', resim: 'gorseller/nesne/elma.png' },
  ...[['portakal', 'portakal', 'portakalları'], ['limon', 'limon', 'limonları'], ['seftali', 'şeftali', 'şeftalileri'],
    ['erik', 'erik', 'erikleri'], ['kiraz', 'kiraz', 'kirazları'], ['nar', 'nar', 'narları']]
    .map(([kod, ad, cogul]) => ({ kod, ad, cogul, resim: `gorseller/agac/${kod}.png` })),
];

/* Şekil Avı: günlük nesneler ve şekilleri (gorseller/sekil). Kitapta şekiller günlük nesnelerle eşleştirilir. */
const SEKIL_NESNELERI = [
  ['tabak', 'daire'], ['saat', 'daire'], ['kurabiye', 'daire'], ['pencere', 'kare'], ['hediye', 'kare'],
  ['kapi', 'dikdortgen', true], ['kitap', 'dikdortgen', true], ['tablet', 'dikdortgen'], ['pizza-dilim', 'ucgen', false, true], ['cadir', 'ucgen'],
].map(([kod, sekil, dikey = false, ters = false]) => ({ kod, sekil, dikey, ters, resim: `gorseller/sekil/${kod}.png` }));
// dikey: dikdörtgen dik duruyor (kapı, kitap); ters: üçgenin ucu aşağıda (pizza dilimi) — yardım çizgisi buna göre döner

/* Pizzayı Tamamla: bütün/yarım/çeyrek görselleri (gorseller/parca). Pizza parçaları bütünden kırpılarak çizilir;
   portakal ve elma parçaları ayrı görseldir. */
const PARCA_NESNELERI = ['pizza', 'portakal', 'elma'];
const parcaResmi = (nesne, parca) => `gorseller/parca/${nesne}-${parca}.png`;
