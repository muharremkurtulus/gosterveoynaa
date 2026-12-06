/*
  Oyun 3 — Akvaryum (toplama)
  ---------------------------
  Tema 4: İşlemler (Matematik 8, 1. bölüm "Toplama İşlemi Yapalım"). Kaynak etkinlikler:
    s. 14: "Akvaryumun dışındaki balıklara bakalım. Balıkları akvaryumun içine taşıdığımızda
            toplam kaç balık olur? Sayalım ve sonucu söyleyelim."
    s. 16–17: "artı" ve "eşittir" işaretleri tanıtılır.
    s. 18: "Meyveleri sırayla sayalım. Toplam kaç tane olduklarını söyleyelim." (nesneli işlem)
    s. 29: "Bulduğumuz hayvan sayısını verilen sayıya ekleyelim ve sonucu söyleyelim." (sayı + nesne)
  Program: MAT4.1 — "nesne gruplarını birleştirerek oluşan toplamı sayı kartlarıyla ifade etmeleri".

  1. Seviye · Akvaryumdaki balıklar  Balıklar baştan akvaryumun içinde, karışık; toplam kaç?
     Burada gruplama yok, toplam sayma var: geri bildirim "5 balık." (işlem okunmaz).
     Balıklar yerinde hafifçe yüzer (ilerlemez), suda hafif dalga ve birkaç soluk kabarcık var.
  2. Düzey · Nesnelerle topla  [🐟🐟] + [🐟] = ?   (işaretler görünür)
  3. Düzey · Sayıya ekle       [4] + [🐟🐟] = ?    (sayıdan devam ederek sayma)

  Balıklar: 10 türden her soruda iki tür (gorseller/balik). Bir soruda en fazla iki tür.

  Kartlar: sonuç, mevcut rakam kartlarıyla gösterilir. Kartların ön yüzünde rakamın altında
  o kadar nokta olduğundan ayrıca "3 balık" gibi resimli karta gerek yoktur.

  Yardım: 1. yanlışta balıklar birlikte sayılır (3. düzeyde "4'ten devam et"),
          2. yanlışta doğru kart gösterilir ve işlem okunur: "Üç artı iki eşittir beş."
*/
const AKVARYUM_DUZEYLERI = {
  1: { araliklar: [5, 10], aralik: 5, altSinir: 2 },
  2: { araliklar: [5, 10], aralik: 5, altSinir: 2 },
  3: { araliklar: [5, 10], aralik: 10, altSinir: 3 },
};

/* Her soruda 10 türden iki farklı balık türü seçilir (bir soruda en fazla iki tür: kafa karışmasın).
   2. ve 3. seviyede iki grup türle ayrılır; bir önceki sorudaki türler art arda gelmez. */
let oncekiTurler = [];
function balikTurleriSec() {
  const secenek = karistir(BALIK_TURLERI.filter((t) => !oncekiTurler.includes(t.kod)));
  oncekiTurler = [secenek[0].kod, secenek[1].kod];
  return [secenek[0], secenek[1]];
}

/* İşlem torbası: tüm uygun (a, b) çiftleri karışık sırayla gelir; aynı toplam art arda gelmez. */
const akvTorba = { liste: [], anahtar: '' };
function akvCiftCek(duzey, enBuyuk, oncekiToplam) {
  const anahtar = `${duzey}-${enBuyuk}`;
  if (akvTorba.anahtar !== anahtar || !akvTorba.liste.length) {
    const ciftler = [];
    for (let a = 1; a < enBuyuk; a++) {
      for (let b = 1; a + b <= enBuyuk; b++) {
        if (duzey === 3 && (a < 2 || b > 3)) continue;
        ciftler.push([a, b]);
      }
    }
    akvTorba.anahtar = anahtar;
    akvTorba.liste = karistir(ciftler);
  }
  let i = akvTorba.liste.findIndex(([a, b]) => a + b !== oncekiToplam);
  if (i < 0) i = 0;
  return akvTorba.liste.splice(i, 1)[0];
}

function balikHTML(tur, i) {
  return `<div class="nesne-kutu balik-${tur.kod}" data-sira="${i}">${nesneSVG(tur)}<span class="sayac"></span></div>`;
}

const akvaryumOyunu = {
  kod: 'akvaryum',
  ad: 'Akvaryum',
  aciklama: 'Tema 4 · Toplama. Öğrenci akvaryumdaki balıkları sayar ya da iki grubu toplar, kartı gösterir.',
  duzeyler: AKVARYUM_DUZEYLERI,

  /** "Nasıl oynanır?" animasyonundaki örnek. */
  nasilOynanir() {
    const m = '<img src="gorseller/balik/palyaco.png" alt="">', t = '<img src="gorseller/balik/cerrah.png" alt="">';
    return { sahne: m + t + m, cevap: 3, metin: 'Balıkları say. Kartı göster.' };
  },

  /** Seviye kartındaki küçük önizleme (kurulum ekranı). */
  duzeyOnizleme(n) {
    const m = '<img src="gorseller/balik/palyaco.png" alt="">', t = '<img src="gorseller/balik/cerrah.png" alt="">';
    if (n === 1) return m + m + t;
    if (n === 2) return `${m}${m}<span>+</span>${t}`;
    return '<span class="mini-kart">3</span><span>+</span>' + t;
  },

  soruUret(duzey, enBuyuk, onceki) {
    const [a, b] = akvCiftCek(duzey, enBuyuk, onceki?.dogru);
    const tur = { 1: 'akvaryum', 2: 'nesne', 3: 'sayiya-ekle' }[duzey];
    const [turA, turB] = balikTurleriSec();
    return { duzey, a, b, turA, turB, dogru: a + b, kayit: `${tur}:${a}+${b}:${turA.kod}+${turB.kod}` };
  },

  ciz(soru, sahne) {
    let i = 0;
    const grupA = Array.from({ length: soru.a }, () => balikHTML(soru.turA, i++)).join('');
    const grupB = Array.from({ length: soru.b }, () => balikHTML(soru.turB, i++)).join('');

    if (soru.duzey === 1) {
      // Toplam sayma: balıklar baştan içeride ve renkler karışık sırada
      let j = 0;
      const hepsi = karistir([...Array(soru.a).fill(soru.turA), ...Array(soru.b).fill(soru.turB)]).map((t) => balikHTML(t, j++)).join('');
      sahne.innerHTML = `
        <div class="akv-duzen">
          <div class="akvaryum">
            <span class="dalga" aria-hidden="true"></span>
            <span class="kabarcik k1" aria-hidden="true"></span><span class="kabarcik k2" aria-hidden="true"></span><span class="kabarcik k3" aria-hidden="true"></span>
            <div class="akv-su" id="su">${hepsi}</div>
          </div>
          <div class="cevap-kutu" id="cevapKutu">?</div>
        </div>`;
      return;
    }
    const ilk = soru.duzey === 2 ? grupA : `<div class="kap-rakam" id="kapRakam">${soru.a}</div>`;
    sahne.innerHTML = `
      <div class="akv-duzen islem">
        <div class="kap ${soru.duzey === 3 ? 'sayi' : ''}">${ilk}</div>
        <span class="isaret">+</span>
        <div class="kap">${grupB}</div>
        <span class="isaret">=</span>
        <div class="cevap-kutu" id="cevapKutu">?</div>
      </div>`;
  },

  yonergeler(soru) {
    if (soru.duzey === 3) return [Yonerge.al('sayiyaEkle'), Yonerge.al('toplamKac')];
    if (soru.duzey === 1) return [Yonerge.al('baliklariSay'), Yonerge.al('kacTane')];
    return [Yonerge.al('baliklariSay'), Yonerge.al('toplamKac')];
  },

  /** 1. yanlıştan sonra: birlikte say. 3. düzeyde sayıdan devam edilir. */
  async ipucu(soru, sahne, gecerli) {
    const kutular = [...sahne.querySelectorAll('.nesne-kutu')];
    kutular.forEach((k) => { k.classList.remove('sayildi', 'sayiliyor'); k.querySelector('.sayac').textContent = ''; });
    let sayi = 0;
    if (soru.duzey === 3) {
      const y = Yonerge.al('devamEt', soru.a);
      OyunMotoru.mesaj(y.metin, IKONLAR.goz);
      const rakam = sahne.querySelector('#kapRakam');
      rakam.classList.add('parla');
      await yonergeSoyle(y);
      if (!gecerli()) return;
      await yonergeSoyle(Yonerge.al('sayi', soru.a));
      rakam.classList.remove('parla');
      sayi = soru.a;
    } else {
      const y = Yonerge.al('birlikteSayalim');
      OyunMotoru.mesaj(y.metin, IKONLAR.goz);
      await yonergeSoyle(y);
    }
    for (const k of kutular) {
      if (!gecerli()) return;
      sayi++;
      kutular.forEach((x) => x.classList.remove('sayiliyor'));
      k.classList.add('sayiliyor', 'sayildi');
      k.querySelector('.sayac').textContent = sayi;
      await yonergeSoyle(Yonerge.al('sayi', sayi));
      await bekle(200);
    }
    kutular.forEach((x) => x.classList.remove('sayiliyor'));
  },

  /** 2. yanlıştan sonra: doğru kart ve işlemin okunuşu. */
  async model(soru, sahne, gecerli) {
    const kutu = sahne.querySelector('#cevapKutu');
    kutu.innerHTML = modelKartHTML(soru.dogru);
    kutu.classList.add('model');
    // 1. seviyede toplam sayılır, işlem okunmaz: "5 balık."
    const y = soru.duzey === 1 ? Yonerge.al('tane', soru.dogru, BALIK) : Yonerge.al('islem', soru.a, soru.b);
    OyunMotoru.mesaj(y.metin, IKONLAR.goz);
    await yonergeSoyle(y);
    if (gecerli()) await yonergeSoyle(Yonerge.al('buRakam', soru.dogru));
  },

  async kutla(soru, sahne, gecerli) {
    const kutu = sahne.querySelector('#cevapKutu');
    kutu.classList.remove('model');
    kutu.textContent = soru.dogru;
    sahne.querySelectorAll('.nesne-kutu').forEach((k, i) => { k.style.animationDelay = `${i * 60}ms`; k.classList.add('zipla'); });
    if (!gecerli()) return;
    await yonergeSoyle(soru.duzey === 1 ? Yonerge.al('tane', soru.dogru, BALIK) : Yonerge.al('islem', soru.a, soru.b));
  },
};

OyunMotoru.kur(akvaryumOyunu);
