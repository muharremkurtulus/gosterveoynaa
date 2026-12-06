/*
  Oyun 2 — Sayı Yolu
  ----------------
  Tema 1: Sayılar ve Nicelikler. Kaynak etkinlikler (kaynaklar/kitap/ klasöründeki güncel kitaplar):
    Matematik 3, s. 82: "Peteklerde verilen sayıdan sonra gelen sayıları yazalım."
    Matematik 3, s. 73: "Merdivenlerde eksik olan sayıları bulalım ve tamamlayalım."
    Matematik 4, s. 45: "Verilen sayıdan başlayarak birer birer 20'ye kadar sayalım. Arıyı kovana ulaştıralım."
    Matematik 5, s. 37: "Verilen sayıdan geriye birer ritmik sayalım." (10'dan 1'e örnekleri var)
  Kartlarımız 0–10 olduğu için sayılar 10'a kadar tutuldu.

  Ekranda sayılı taşlardan bir yol var; yolun sonunda karakterin evi. Taşlardan birinde "?" var.
  Her soruda karakter değişir (çeşitlilik, ilgi): arı → kovan, kuş → yuva, kelebek → çiçek,
  tavşan → havuç, kurbağa → nilüfer yaprağı (YOL_TEMALARI, js/nesneler.js). Taşların rengi ve
  biçimi karaktere uyar (petek, taş, yaprak).
  Yönerge sayıyı sorar ("Sıradaki sayı hangisi?", "Eksik sayı hangisi?"); arıdan söz edilmez.
  Öğrenci doğru kartı gösterince arı petekten peteğe uçup kovana ulaşır (yalnız kutlama).
  Yönergeler kitaptaki "sonra gelen sayı", "eksik olan sayıları bulalım", "geriye birer ritmik
  sayalım" ifadelerinden ve EBA özel eğitim oyunlarındaki soru biçiminden ("Kaç elma var?") kısaltıldı.

  1. Düzey · Sonra gelen sayı  (MAT1.3 — bir sayıdan sonra geleni bulur)
     1 2 3 ?  → 4.  Arı "?"nin hemen önündeki petekte bekler.
  2. Düzey · Eksik sayı     (MAT1.3 — eksik sayıyı bulur)
     3 4 ? 6 7 → 5.  Boşluk ortada.
  3. Düzey · Geriye say     (MAT1.5 — geriye birer ritmik sayar)
     8 7 6 ? 4 → 5.

  Yardım basamakları: 1. yanlışta arı baştan petek petek uçarak birlikte sayılır,
  "?" peteğine gelince durur; 2. yanlışta doğru kartın resmi gösterilir.
*/
const ARI_DUZEYLERI = {
  1: { araliklar: [5, 10], aralik: 5 },
  2: { araliklar: [5, 10], aralik: 10 },
  3: { araliklar: [5, 10], aralik: 10 },
};

/* Karakterler yapay zekâ ile üretildi (gorseller/yol). Hepsi sağa bakıyor; yol soldan sağa.
   Taşlar kodla çiziliyor: içindeki rakam ve renk durumları (geçti, boş, bulundu) için.
   Her soruda bir önceki sorudan farklı bir karakter gelir. */
let oncekiTema = '';
function temaSec() {
  const secenek = YOL_TEMALARI.filter((t) => t.kod !== oncekiTema);
  const t = secenek[rastgele(0, secenek.length - 1)];
  oncekiTema = t.kod;
  return t;
}

/** Soru: { duzey, dogru, sayilar: [..], eksik: indeks, arıBaslangic: indeks (-1 = yolun başı) } */
function ariSorusu(duzey, enBuyuk) {
  if (duzey === 1) {
    const n = rastgele(3, enBuyuk);
    const bas = Math.max(1, n - 3);
    const sayilar = [];
    for (let s = bas; s <= n; s++) sayilar.push(s);
    return { sayilar, eksik: sayilar.length - 1, ariBas: sayilar.length - 2, yon: 'ileri' };
  }
  if (duzey === 2) {
    const bas = rastgele(1, enBuyuk - 4);
    const sayilar = [0, 1, 2, 3, 4].map((i) => bas + i);
    return { sayilar, eksik: rastgele(1, 3), ariBas: -1, yon: 'ileri' };
  }
  const tepe = rastgele(5, enBuyuk);
  const sayilar = [0, 1, 2, 3, 4].map((i) => tepe - i);
  return { sayilar, eksik: rastgele(1, 4), ariBas: -1, yon: 'geri' };
}

const ariOyunu = {
  kod: 'ari',
  ad: 'Sayı Yolu',
  aciklama: 'Tema 1 · Sayılar ve Nicelikler. Öğrenci sıradaki ya da eksik sayının kartını gösterir; doğru cevapta karakter evine gider.',
  duzeyler: ARI_DUZEYLERI,

  /** "Nasıl oynanır?" animasyonundaki örnek. */
  nasilOynanir() {
    const p = (x) => `<span class="mini-petek buyuk">${x}</span>`;
    return { sahne: p(1) + p(2) + p(3), cevap: 4, metin: 'Sıradaki sayıyı bul. Kartı göster.' };
  },

  /** Seviye kartındaki küçük önizleme (kurulum ekranı). */
  duzeyOnizleme(n) {
    const p = (x) => `<span class="mini-petek${x === '?' ? ' bos' : ''}">${x}</span>`;
    return [['1', '2', '?'], ['1', '?', '3'], ['3', '?', '1']][n - 1].map(p).join('');
  },

  soruUret(duzey, enBuyuk, onceki) {
    // Aynı cevap ya da aynı yol art arda gelmesin
    let s;
    for (let deneme = 0; deneme < 30; deneme++) {
      s = ariSorusu(duzey, enBuyuk);
      s.dogru = s.sayilar[s.eksik];
      if (!onceki || (s.dogru !== onceki.dogru && s.sayilar.join() !== onceki.sayilar.join())) break;
    }
    const tema = temaSec();
    return { ...s, duzey, tema, ilk: !onceki, kayit: `${s.yon}:${s.sayilar.map((x, i) => (i === s.eksik ? '?' : x)).join(',')}:${tema.kod}` };
  },

  ciz(soru, sahne) {
    const petekler = soru.sayilar.map((x, i) => i === soru.eksik
      ? `<div class="petek bos" data-i="${i}"><span>?</span></div>`
      : `<div class="petek" data-i="${i}"><span>${x}</span></div>`).join('');
    sahne.innerHTML = `
      <div class="ari-duzen">
        <div class="yol ${soru.yon} sekil-${soru.tema.sekil} hareket-${soru.tema.hareket}" id="yol" style="--yol-renk:${soru.tema.renk}; --adet:${soru.sayilar.length}">
          <div class="yol-bas" data-i="-1"></div>
          ${petekler}
          <div class="kovan" id="kovan" data-i="kovan"><img src="${soru.tema.evResim}" alt="" draggable="false"></div>
          <div class="ari" id="ari"><img src="${soru.tema.karakterResim}" alt="" draggable="false"></div>
        </div>
        <div class="destek" id="destek"></div>
      </div>`;
    this._ariyiKoy(sahne, soru.ariBas, true);
    soru.ariYer = soru.ariBas;
  },

  yonergeler(soru) {
    if (soru.duzey === 1) return [Yonerge.al('siradakiSayi')];
    if (soru.duzey === 2) return [Yonerge.al('eksikSayiHangisi')];
    return [Yonerge.al('geriyeSayalim'), Yonerge.al('eksikSayiHangisi')];
  },

  /** Arıyı bir peteğin (ya da yolun başının / kovanın) üstüne koyar. */
  _ariyiKoy(sahne, yer, anlik = false) {
    const ari = sahne.querySelector('#ari');
    const hedef = sahne.querySelector(`[data-i="${yer}"]`);
    if (!ari || !hedef) return;
    const x = hedef.offsetLeft + hedef.offsetWidth / 2 - ari.offsetWidth / 2;
    // Arı peteğin üstünde durur, sayıyı kapatmaz
    const y = hedef.offsetTop - ari.offsetHeight;
    if (anlik) ari.classList.add('anlik');
    ari.style.transform = `translate(${x}px, ${y}px)`;
    if (anlik) { void ari.offsetWidth; ari.classList.remove('anlik'); }
  },

  /** Arı bir yerden diğerine petek petek uçar. */
  async _uc(soru, sahne, hedef, gecerli, sesli = false) {
    const ari = sahne.querySelector('#ari');
    ari.classList.add('ucuyor');
    const sira = hedef === 'kovan' ? [...soru.sayilar.keys(), 'kovan'] : [...soru.sayilar.keys()].filter((i) => i <= hedef);
    for (const i of sira) {
      if (!gecerli()) return;
      if (i !== 'kovan' && i <= soru.ariYer) continue;
      this._ariyiKoy(sahne, i);
      soru.ariYer = i;
      const petek = sahne.querySelector(`.petek[data-i="${i}"]`);
      if (petek && !petek.classList.contains('bos')) petek.classList.add('gecti');
      if (sesli && petek && !petek.classList.contains('bos')) await yonergeSoyle(Yonerge.al('sayi', soru.sayilar[i]));
      await bekle(sesli ? 250 : 420);
    }
    ari.classList.remove('ucuyor');
  },

  /** 1. yanlıştan sonra: arı baştan uçar, petekler birlikte sayılır, "?" peteğinde durulur. */
  async ipucu(soru, sahne, gecerli) {
    const y = Yonerge.al('birlikteSayalim');
    OyunMotoru.mesaj(y.metin, IKONLAR.goz);
    sahne.querySelectorAll('.petek').forEach((p) => p.classList.remove('gecti'));
    this._ariyiKoy(sahne, -1);
    soru.ariYer = -1;
    await yonergeSoyle(y);
    if (!gecerli()) return;
    await bekle(300);
    await this._uc(soru, sahne, soru.eksik - 1, gecerli, true);
    if (!gecerli()) return;
    this._ariyiKoy(sahne, soru.eksik);
    soru.ariYer = soru.eksik;
    sahne.querySelector('.petek.bos').classList.add('parla');
    await bekle(500);
  },

  /** 2. yanlıştan sonra: doğru kartın resmi gösterilir. */
  async model(soru, sahne) {
    sahne.querySelector('.petek.bos').classList.add('parla');
    sahne.querySelector('#destek').innerHTML = modelKartHTML(soru.dogru);
    const y = Yonerge.al('buRakam', soru.dogru);
    OyunMotoru.mesaj(y.metin, IKONLAR.goz);
    await yonergeSoyle(y);
  },

  async kutla(soru, sahne, gecerli) {
    const bos = sahne.querySelector('.petek.bos');
    bos.classList.remove('bos', 'parla');
    bos.classList.add('bulundu');
    bos.querySelector('span').textContent = soru.dogru;
    sahne.querySelector('#destek').innerHTML = '';
    const ses = yonergeSoyle(Yonerge.al('sayi', soru.dogru));
    await this._uc(soru, sahne, 'kovan', gecerli);
    if (!gecerli()) return;
    sahne.querySelector('#kovan').classList.add('zipla');
    await ses;
  },
};

// Ekran boyutu değişince arı yerinde kalsın
window.addEventListener('resize', () => {
  const s = OyunMotoru.d.soru;
  if (s && $('ari')) ariOyunu._ariyiKoy($('sahne'), s.ariYer, true);
});

OyunMotoru.kur(ariOyunu);
