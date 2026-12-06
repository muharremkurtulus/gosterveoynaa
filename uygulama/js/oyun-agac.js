/*
  Oyun 4 — Elma Ağacı (çıkarma)
  -----------------------------
  Tema 4: İşlemler (Matematik 8, 2. bölüm "Çıkarma İşlemi Yapalım"). Kaynak etkinlikler:
    s. 82: "Ağaçtaki elmalardan üç tanesi yere düşerse ağaçta kaç elma kalır? Söyleyelim."
    s. 74: "Benim adım 'eksi'. Nesneleri çıkarırken size yardım ederim."
    s. 75: "Verilen çıkarma işlemlerini yapalım. Kaç tane nesne kalmıştır?" (çıkarılanların üstü çizili)
  Program: MAT4.2 — "Nesnelerle eksiltme yapar", "Bir basamaklı bir sayıdan bir basamaklı sayıyı çıkarır."

  1. Seviye · Ağaçtan düştü   Ağaçta meyveler var; birkaçı sepete düşer. "Ağaçta kaç kaldı?"
  2. Seviye · Eksi ile        "5 − 2" yazar; çıkarılan meyvelerin üstü çizilir. "Kaç kaldı?"
  3. Seviye · Sayılarla       Yalnız işlem: "7 − 3 = ?". Yardımda meyveler gösterilir.

  Meyveler her soruda değişir (elma, portakal, limon, şeftali, erik, kiraz, nar).
  Yardım: 1. yanlışta ağaçta kalan meyveler birlikte sayılır, 2. yanlışta doğru kart gösterilir.
*/
const AGAC_DUZEYLERI = {
  1: { araliklar: [5, 10], aralik: 5, altSinir: 2 },
  2: { araliklar: [5, 10], aralik: 5, altSinir: 2 },
  3: { araliklar: [5, 10], aralik: 10, altSinir: 2 },
};

/* Ağacın tacındaki meyve yerleri (sahnenin yüzdesi olarak). */
const AGAC_YERLERI = [[30, 19], [50, 14], [70, 19], [22, 33], [42, 30], [62, 30], [80, 34], [33, 46], [53, 45], [71, 47]];

let oncekiMeyve = '';
function meyveSec() {
  const secenek = AGAC_MEYVELERI.filter((m) => m.kod !== oncekiMeyve);
  const m = secenek[rastgele(0, secenek.length - 1)];
  oncekiMeyve = m.kod;
  return m;
}

const agacOyunu = {
  kod: 'agac',
  ad: 'Elma Ağacı',
  aciklama: 'Tema 4 · Çıkarma. Ağaçta kalan meyveleri sayar, kalanın kartını gösterir.',
  duzeyler: AGAC_DUZEYLERI,

  nasilOynanir() {
    const m = '<img src="gorseller/nesne/elma.png" alt="">';
    return { sahne: m + m + m.replace('alt=""', 'alt="" style="opacity:.3"'), cevap: 2, metin: 'Kaç kaldı? Kartı göster.' };
  },

  duzeyOnizleme(n) {
    const m = '<img src="gorseller/agac/portakal.png" alt="">';
    if (n === 1) return '<img src="gorseller/agac/agac.png" alt=""><img src="gorseller/agac/sepet.png" alt="">';
    if (n === 2) return `${m}${m}${m.replace('alt=""', 'alt="" style="opacity:.3"')}`;
    return '<span class="mini-kart">7 − 3</span>';
  },

  soruUret(duzey, enBuyuk, onceki) {
    let n, k;
    for (let deneme = 0; deneme < 30; deneme++) {
      n = rastgele(AGAC_DUZEYLERI[duzey].altSinir, enBuyuk);
      k = rastgele(1, n - 1);
      if (!onceki || n - k !== onceki.dogru) break;
    }
    const meyve = meyveSec();
    // Düşecek (ya da üstü çizilecek) meyveler rastgele seçilir
    const giden = karistir([...Array(n).keys()]).slice(0, k);
    return { duzey, n, k, meyve, giden, dogru: n - k, kayit: `${['', 'dustu', 'eksi', 'sayi'][duzey]}:${n}-${k}:${meyve.kod}` };
  },

  ciz(soru, sahne) {
    const meyveler = Array.from({ length: soru.n }, (_, i) => {
      const [x, y] = AGAC_YERLERI[i];
      const cizik = soru.duzey === 2 && soru.giden.includes(i) ? ' cizik' : '';
      return `<div class="nesne-kutu meyve${cizik}" data-i="${i}" style="left:${x}%; top:${y}%">${nesneSVG(soru.meyve)}<span class="sayac"></span></div>`;
    }).join('');
    const islem = soru.duzey === 1 ? '' : `
      <div class="islem-satir">
        <span class="islem-sayi">${soru.n}</span><span class="isaret">−</span><span class="islem-sayi">${soru.k}</span><span class="isaret">=</span>
      </div>`;
    sahne.innerHTML = `
      <div class="agac-duzen seviye-${soru.duzey}">
        <div class="agac-sahne${soru.duzey === 3 ? ' gizli' : ''}" id="agacSahne">
          <img class="agac-resim" src="gorseller/agac/agac.png" alt="" draggable="false">
          <img class="sepet-resim" id="sepet" src="gorseller/agac/sepet.png" alt="" draggable="false">
          ${meyveler}
        </div>
        <div class="agac-sag">${islem}<div class="cevap-kutu" id="cevapKutu">?</div></div>
      </div>`;
    if (soru.duzey === 1) setTimeout(() => this._dusur(soru, sahne), 500);
  },

  /** 1. seviye: seçilen meyveler ağaçtan sepete düşer (yönergeyle aynı anda). */
  _dusur(soru, sahne) {
    const sepet = sahne.querySelector('#sepet');
    if (!sepet || !sepet.isConnected) return;
    const s = sepet.getBoundingClientRect();
    soru.giden.forEach((i, sira) => {
      const m = sahne.querySelector(`.meyve[data-i="${i}"]`);
      const r = m.getBoundingClientRect();
      const hedefX = s.left + s.width * (0.25 + 0.12 * (sira % 5)) - (r.left + r.width / 2);
      const hedefY = s.top + s.height * 0.12 - (r.top + r.height / 2) - Math.floor(sira / 5) * r.height * 0.3;
      m.style.transition = `transform .8s cubic-bezier(.5,0,.7,1) ${sira * 180}ms`;
      m.style.transform = `translate(${hedefX}px, ${hedefY}px)`;
      m.classList.add('dustu');
    });
  },

  yonergeler(soru) {
    if (soru.duzey === 1) return [Yonerge.al('dustu', soru.k, soru.meyve), Yonerge.al('agactaKacKaldi')];
    return [Yonerge.al('eksiOku', soru.n, soru.k), Yonerge.al('kacKaldi')];
  },

  /** 1. yanlıştan sonra: ağaçta kalan meyveler birlikte sayılır (3. seviyede önce meyveler gösterilir). */
  async ipucu(soru, sahne, gecerli) {
    const agac = sahne.querySelector('#agacSahne');
    if (agac.classList.contains('gizli')) {
      agac.classList.remove('gizli');
      soru.giden.forEach((i) => sahne.querySelector(`.meyve[data-i="${i}"]`).classList.add('cizik'));
      await bekle(500);
    }
    const y = Yonerge.al('birlikteSayalim');
    OyunMotoru.mesaj(y.metin, IKONLAR.goz);
    await yonergeSoyle(y);
    const kalan = [...sahne.querySelectorAll('.meyve:not(.dustu):not(.cizik)')];
    kalan.forEach((k) => { k.classList.remove('sayildi', 'sayiliyor'); k.querySelector('.sayac').textContent = ''; });
    for (let i = 0; i < kalan.length; i++) {
      if (!gecerli()) return;
      kalan.forEach((k) => k.classList.remove('sayiliyor'));
      kalan[i].classList.add('sayiliyor', 'sayildi');
      kalan[i].querySelector('.sayac').textContent = i + 1;
      await yonergeSoyle(Yonerge.al('sayi', i + 1));
      await bekle(200);
    }
    kalan.forEach((k) => k.classList.remove('sayiliyor'));
  },

  async model(soru, sahne, gecerli) {
    const kutu = sahne.querySelector('#cevapKutu');
    kutu.innerHTML = modelKartHTML(soru.dogru);
    kutu.classList.add('model');
    const y = Yonerge.al('cikarma', soru.n, soru.k);
    OyunMotoru.mesaj(y.metin, IKONLAR.goz);
    await yonergeSoyle(y);
    if (gecerli()) await yonergeSoyle(Yonerge.al('buRakam', soru.dogru));
  },

  async kutla(soru, sahne, gecerli) {
    const kutu = sahne.querySelector('#cevapKutu');
    kutu.classList.remove('model');
    kutu.textContent = soru.dogru;
    sahne.querySelectorAll('.meyve:not(.dustu):not(.cizik)').forEach((k, i) => { k.style.animationDelay = `${i * 60}ms`; k.classList.add('zipla'); });
    if (!gecerli()) return;
    await yonergeSoyle(soru.duzey === 1 ? Yonerge.al('kaldi', soru.dogru, soru.meyve) : Yonerge.al('cikarma', soru.n, soru.k));
  },
};

OyunMotoru.kur(agacOyunu);
