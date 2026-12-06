/*
  Yönergeler
  ----------
  Öğrenciye verilen tüm yönergeler bu dosyada, tek yerde durur.
  Cümleler ders kitabının (Özel Eğitim Uygulama Okulu Matematik 1–11, 2026)
  dilinden kısaltılarak alındı: kısa, net, 2–4 sözcük, kitabın fiilleri
  (göster, say, bul, eşle).

  Her yönergenin:
    metin : Ekranda yazan (rakamla: "3'ü göster.")
    ses   : Sesli okunan (yazıyla: "Üçü göster.")
    dosya : İleride ElevenLabs ile üretilecek ses dosyasının adı.
            ses/yonerge/<dosya>.mp3 varsa o çalınır, yoksa tarayıcının
            Türkçe sesiyle okunur. Yani ses dosyaları sonradan klasöre
            konunca hiçbir kod değişmeden devreye girer.

  Ses dosyası listesini almak için: Yonerge.liste()  (tüm metinler, tekrarsız)
*/

const SAYI_YAZI = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz', 'on'];

/* Belirtme hâli eki: "3'ü göster", "6'yı göster" (Türkçe ses uyumuna göre). */
const SAYI_BELIRTME = ['sıfırı', 'biri', 'ikiyi', 'üçü', 'dördü', 'beşi', 'altıyı', 'yediyi', 'sekizi', 'dokuzu', 'onu'];
const SAYI_BELIRTME_EKI = ["'ı", "'i", "'yi", "'ü", "'ü", "'i", "'yı", "'yi", "'i", "'u", "'u"];

/* Ayrılma hâli eki: "4'ten devam et" */
const SAYI_AYRILMA = ['sıfırdan', 'birden', 'ikiden', 'üçten', 'dörtten', 'beşten', 'altıdan', 'yediden', 'sekizden', 'dokuzdan', 'ondan'];
const SAYI_AYRILMA_EKI = ["'dan", "'den", "'den", "'ten", "'ten", "'ten", "'dan", "'den", "'den", "'dan", "'dan"];

const buyukHarf = (s) => s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1);

const YONERGELER = {
  /* Ortak */
  kartiGoster:   () => ({ metin: 'Kartı göster.', ses: 'Kartı göster.' }),
  tekrarBak:     () => ({ metin: 'Tekrar bak.', ses: 'Tekrar bak.' }),
  birlikteSayalim: () => ({ metin: 'Birlikte sayalım.', ses: 'Birlikte sayalım.' }),
  simdiGoster:   () => ({ metin: 'Şimdi kartı göster.', ses: 'Şimdi kartı göster.' }),
  aferin:        () => ({ metin: 'Aferin!', ses: 'Aferin!' }),
  harika:        () => ({ metin: 'Harika!', ses: 'Harika!' }),
  cokGuzel:      () => ({ metin: 'Çok güzel!', ses: 'Çok güzel!' }),
  bitti:         () => ({ metin: 'Harika çalıştın!', ses: 'Harika çalıştın!' }),

  /* Sayılar: tek başına okunur ("üç") */
  sayi: (n) => ({ metin: String(n), ses: buyukHarf(SAYI_YAZI[n]) + '.' }),

  /* Say ve Göster — 1. düzey: rakamı göster (MAT1.1) */
  rakamiGoster: (n) => ({ metin: `${n}${SAYI_BELIRTME_EKI[n]} göster.`, ses: `${buyukHarf(SAYI_BELIRTME[n])} göster.` }),
  buRakam:      (n) => ({ metin: `Bu ${n}.`, ses: `Bu ${SAYI_YAZI[n]}.` }),

  /* Say ve Göster — 2. ve 3. düzey: say, göster (MAT1.2, MAT1.4) */
  nesneleriSay: (nesne) => ({ metin: `${buyukHarf(nesne.cogul)} say.`, ses: `${buyukHarf(nesne.cogul)} say.` }),
  kacTane:      () => ({ metin: 'Kaç tane? Göster.', ses: 'Kaç tane? Kartı göster.' }),
  tane:         (n, nesne) => ({ metin: `${n} ${nesne.ad}.`, ses: `${buyukHarf(SAYI_YAZI[n])} ${nesne.ad}.` }),

  /* Sayı Petekleri — sıradaki / eksik sayı, ileri-geri birer ritmik sayma (MAT1.3, MAT1.5)
     Kitapta: "sayıdan sonra gelen sayıları yazalım" (Mat. 3, s. 82), "Eksik olan sayıları bulalım" (Mat. 3, s. 73),
     "Verilen sayıdan geriye birer ritmik sayalım." (Mat. 5, s. 37). EBA özel eğitim oyunları gibi soru biçiminde. */
  siradakiSayi:     () => ({ metin: 'Sıradaki sayı hangisi?', ses: 'Sıradaki sayı hangisi? Kartı göster.' }),
  eksikSayiHangisi: () => ({ metin: 'Eksik sayı hangisi?', ses: 'Eksik sayı hangisi? Kartı göster.' }),
  geriyeSayalim:    () => ({ metin: 'Geriye sayalım.', ses: 'Geriye sayalım.' }),
  sonraGelen:    () => ({ metin: 'Sonra gelen sayıyı göster.', ses: 'Sonra gelen sayıyı göster.' }),
  eksikSayi:     () => ({ metin: 'Eksik sayıyı göster.', ses: 'Eksik sayıyı göster.' }),
  geriyeSay:     () => ({ metin: 'Geriye say.', ses: 'Geriye say.' }),

  /* Akvaryum — toplama (MAT4.1). Matematik 8: "Balıkları akvaryumun içine taşıdığımızda toplam kaç
     balık olur? Sayalım ve sonucu söyleyelim." (s. 14), "Bulduğumuz hayvan sayısını verilen sayıya
     ekleyelim ve sonucu söyleyelim." (s. 29). İşaretlerin adı kitaptaki gibi: "artı", "eşittir". */
  baliklariSay:  () => ({ metin: 'Balıkları say.', ses: 'Balıkları say.' }),
  toplamKac:     () => ({ metin: 'Toplam kaç? Göster.', ses: 'Toplam kaç? Kartı göster.' }),
  sayiyaEkle:    () => ({ metin: 'Sayıya ekle.', ses: 'Sayıya ekle.' }),
  devamEt:       (n) => ({ metin: `${n}${SAYI_AYRILMA_EKI[n]} devam et.`, ses: `${buyukHarf(SAYI_AYRILMA[n])} devam et.` }),
  /* Elma Ağacı — çıkarma (MAT4.2). Matematik 8: "Ağaçtaki elmalardan üç tanesi yere düşerse ağaçta
     kaç elma kalır? Söyleyelim." (s. 82), "Benim adım eksi." (s. 74), "Verilen çıkarma işlemlerini
     yapalım. Kaç tane nesne kalmıştır?" (s. 75). */
  dustu:         (n, nesne) => ({ metin: `${n} ${nesne.ad} düştü.`, ses: `${buyukHarf(SAYI_YAZI[n])} ${nesne.ad} düştü.` }),
  agactaKacKaldi: () => ({ metin: 'Ağaçta kaç kaldı?', ses: 'Ağaçta kaç tane kaldı? Kartı göster.' }),
  kacKaldi:      () => ({ metin: 'Kaç kaldı? Göster.', ses: 'Kaç tane kaldı? Kartı göster.' }),
  eksiOku:       (a, b) => ({ metin: `${a} − ${b}`, ses: `${buyukHarf(SAYI_YAZI[a])} eksi ${SAYI_YAZI[b]}.` }),
  kaldi:         (n, nesne) => ({ metin: `${n} ${nesne.ad} kaldı.`, ses: `${buyukHarf(SAYI_YAZI[n])} ${nesne.ad} kaldı.` }),
  cikarma:       (a, b) => ({ metin: `${a} − ${b} = ${a - b}`, ses: `${buyukHarf(SAYI_YAZI[a])} eksi ${SAYI_YAZI[b]} eşittir ${SAYI_YAZI[a - b]}.` }),

  /* Şekil Avı (MAT6.1, MAT6.2). Matematik 11: "Verilen görsellerden daireyi işaretleyelim. İşaretlediğimiz
     şeklin adını söyleyelim." (s. 17), "Gösterilen şeklin adını söyleyelim." (s. 16).
     Günlük nesneler tam bir şekil olmadığı için "benziyor" denir: "İşaretlediğimiz nesnenin benzediği
     şekli söyleyelim." (s. 34), "Görsellerden hangisine benzediğini söyleyelim." (s. 15). */
  ayniSekil:     () => ({ metin: 'Aynı şekli göster.', ses: 'Aynı şekli göster.' }),
  sekliGoster:   (ad, belirtme) => ({ metin: `${buyukHarf(belirtme)} göster.`, ses: `${buyukHarf(belirtme)} göster.` }),
  hangiSekle:    () => ({ metin: 'Hangi şekle benziyor?', ses: 'Bu hangi şekle benziyor? Kartı göster.' }),
  sekleBenziyor: (yonelme) => ({ metin: `${buyukHarf(yonelme)} benziyor.`, ses: `${buyukHarf(yonelme)} benziyor.` }),
  buSekil:       (ad) => ({ metin: `Bu bir ${ad}.`, ses: `Bu bir ${ad}.` }),

  /* Pizzayı Tamamla (MAT5.4). Matematik 10: "Verilen görsellerden yarım olanı işaretleyelim." (s. 91),
     "Bütün olarak verilen görsellerin çeyreğini bulalım." (s. 89). */
  olaniGoster:   (ad) => ({ metin: `${buyukHarf(ad)} olanı göster.`, ses: `${buyukHarf(ad)} olanı göster.` }),
  buHangisi:     () => ({ metin: 'Bu hangisi? Göster.', ses: 'Bu bütün mü, yarım mı, çeyrek mi? Kartı göster.' }),
  eksikParca:    () => ({ metin: 'Eksik parça hangisi?', ses: 'Eksik parça hangisi? Kartı göster.' }),
  buParca:       (ad) => ({ metin: `Bu ${ad}.`, ses: `Bu ${ad}.` }),

  islem:         (a, b) => ({ metin: `${a} + ${b} = ${a + b}`, ses: `${buyukHarf(SAYI_YAZI[a])} artı ${SAYI_YAZI[b]} eşittir ${SAYI_YAZI[a + b]}.` }),
};

const Yonerge = {
  /** Yönergeyi verir: { metin, ses, dosya } */
  al(ad, ...degerler) {
    const y = YONERGELER[ad](...degerler);
    const ek = degerler.map((d) => (typeof d === 'object' ? d.kod : d)).join('-');
    return { ...y, dosya: ek ? `${ad}-${ek}` : ad };
  },

  /** Seslendirilecek tüm cümleler (ElevenLabs için liste). */
  liste() {
    const sonuc = new Map();
    const ekle = (ad, ...d) => { const y = this.al(ad, ...d); sonuc.set(y.dosya, y.ses); };
    ['kartiGoster', 'tekrarBak', 'birlikteSayalim', 'simdiGoster', 'aferin', 'harika', 'cokGuzel', 'bitti', 'kacTane',
     'siradakiSayi', 'eksikSayiHangisi', 'geriyeSayalim', 'sonraGelen', 'eksikSayi', 'geriyeSay', 'baliklariSay', 'toplamKac', 'sayiyaEkle'].forEach((a) => ekle(a));
    for (let n = 0; n <= 10; n++) { ekle('sayi', n); ekle('rakamiGoster', n); ekle('buRakam', n); ekle('devamEt', n); }
    for (let a = 1; a <= 9; a++) for (let b = 1; a + b <= 10; b++) ekle('islem', a, b);
    if (typeof NESNELER !== 'undefined') {
      for (const nesne of Object.values(NESNELER)) {
        ekle('nesneleriSay', nesne);
        for (let n = 1; n <= 10; n++) ekle('tane', n, nesne);
      }
    }
    if (typeof BALIK !== 'undefined') for (let n = 1; n <= 10; n++) ekle('tane', n, BALIK);
    return [...sonuc].map(([dosya, ses]) => ({ dosya, ses }));
  },
};

/* ---------- Yönergeyi seslendirme ----------
   Önce hazır ses dosyası denenir (ses/yonerge/<dosya>.mp3), yoksa tarayıcı sesi. */
const _sesDosyasiYok = new Set();
let _calanSes = null;

function yonergeSoyle(y) {
  return new Promise((bitti) => {
    if (!Ses.acik) return bitti();
    const taraiciSesi = () => konus(y.ses).then(bitti);
    if (_sesDosyasiYok.has(y.dosya)) return taraiciSesi();
    const ses = new Audio(`ses/yonerge/${y.dosya}.mp3`);
    _calanSes = ses;
    ses.onended = () => bitti();
    ses.onerror = () => { _sesDosyasiYok.add(y.dosya); if (_calanSes === ses) taraiciSesi(); else bitti(); };
    ses.play().catch(() => { _sesDosyasiYok.add(y.dosya); taraiciSesi(); });
  });
}

function yonergeyiKes() {
  if (_calanSes) { _calanSes.pause(); _calanSes = null; }
  konusmayiKes();
}
