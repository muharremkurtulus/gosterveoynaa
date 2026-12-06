/*
  Oyun 6 — Şekil Avı
  ------------------
  Tema 6: Nesnelerin Geometrisi (Matematik 11, 1. bölüm "Geometrik Şekilleri Tanıyalım"). Kaynak etkinlikler:
    s. 16: "Verilen şekilleri inceleyelim. Gösterilen şeklin adını söyleyelim."
    s. 17–30: "Verilen görsellerden daireyi (kareyi, dikdörtgeni, üçgeni) işaretleyelim.
               İşaretlediğimiz şeklin adını söyleyelim."
    Günlük nesnelerdeki şekiller: kardan adam, tırtıl, uçurtma, yol levhası (s. 31–40).
  Program: MAT6.1 — "Gerçek nesneler/resimli kartlar arasından daireyi gösterir." (kare, dikdörtgen, üçgen)
           MAT5.3 — "Nesneleri şekline göre eşler."

  Kartlar: daire, kare, dikdörtgen, üçgen (kod 21–24). Renkler kitaptaki boyama etkinliğinden:
  daire turuncu, kare mavi, dikdörtgen yeşil, üçgen sarı.

  1. Seviye · Aynısını göster   Ekranda bir şekil; aynı şeklin kartını gösterir (eşleme).
  2. Seviye · Şekli bul         Ekranda dört şekil gri; "Üçgeni göster." Adıyla bulur.
  3. Seviye · Nesnedeki şekil   Ekranda tabak, kapı, çadır…; "Hangi şekle benziyor?" (kitap s. 34)

  Yardım: 1. yanlışta şekil parlar / nesnenin üstüne şeklin çizgisi çizilir ve adı söylenir,
          2. yanlışta doğru kart gösterilir.
*/
const SEKIL_DUZEYLERI = {
  1: { araliklar: [2, 4], aralik: 4 },
  2: { araliklar: [2, 4], aralik: 4 },
  3: { araliklar: [2, 4], aralik: 4 },
};
/* Seçenek (sayı aralığı yerine): 2 = yalnız daire ve kare (kitapta ilk öğretilenler), 4 = dört şekil. */
const SEKIL_SIRASI = ['daire', 'kare', 'dikdortgen', 'ucgen'];
const SEKIL_BELIRTME = { daire: 'daireyi', kare: 'kareyi', dikdortgen: 'dikdörtgeni', ucgen: 'üçgeni' };
const SEKIL_YONELME = { daire: 'daireye', kare: 'kareye', dikdortgen: 'dikdörtgene', ucgen: 'üçgene' };

function sekilSVG(kod, renk, cizgi, sinif = '') {
  return `<svg class="sekil ${sinif}" data-sekil="${kod}" viewBox="0 0 100 100" aria-hidden="true">${sekilCiz(kod, 50, 50, 88, renk, cizgi)}</svg>`;
}

let oncekiSekilNesne = '';
const sekilOyunu = {
  kod: 'sekil',
  ad: 'Şekil Avı',
  aciklama: 'Tema 6 · Geometrik şekiller. Öğrenci daire, kare, dikdörtgen ve üçgeni kartla gösterir.',
  duzeyler: SEKIL_DUZEYLERI,
  kartTuru: 'sekil',
  klavye: SEKIL_SIRASI,
  aralikAdi: 'Şekiller',
  aralikEtiketi: (a) => (a === 2 ? 'Daire ve kare' : 'Dört şekil'),

  nasilOynanir() {
    return { sahne: sekilSVG('ucgen', SEKIL_TANIM.ucgen.renk, '#2b2b33', 'mini'), cevap: 'ucgen', metin: 'Aynı şekli göster.' };
  },

  duzeyOnizleme(n) {
    if (n === 1) return sekilSVG('ucgen', SEKIL_TANIM.ucgen.renk, '#2b2b33', 'mini');
    if (n === 2) return SEKIL_SIRASI.map((k) => sekilSVG(k, '#eeeae1', '#9a9aa4', 'mini')).join('');
    return '<img src="gorseller/sekil/tabak.png" alt=""><img src="gorseller/sekil/cadir.png" alt="">';
  },

  soruUret(duzey, enBuyuk, onceki) {
    const sekiller = SEKIL_SIRASI.slice(0, enBuyuk);
    if (duzey === 3) {
      const secenek = SEKIL_NESNELERI.filter((n) => sekiller.includes(n.sekil) && n.kod !== oncekiSekilNesne && n.sekil !== onceki?.dogru);
      const nesne = secenek[rastgele(0, secenek.length - 1)];
      oncekiSekilNesne = nesne.kod;
      return { duzey, nesne, dogru: nesne.sekil, kayit: `nesne:${nesne.kod}` };
    }
    const secenek = sekiller.filter((k) => k !== onceki?.dogru);
    const sekil = secenek[rastgele(0, secenek.length - 1)];
    return { duzey, dogru: sekil, sira: karistir(sekiller), kayit: `${duzey === 1 ? 'esle' : 'bul'}:${sekil}` };
  },

  ciz(soru, sahne) {
    let ic;
    if (soru.duzey === 1) {
      ic = `<div class="sekil-tek">${sekilSVG(soru.dogru, SEKIL_TANIM[soru.dogru].renk, '#2b2b33')}</div>`;
    } else if (soru.duzey === 2) {
      ic = `<div class="sekil-dortlu">${soru.sira.map((k) => sekilSVG(k, '#f4f1ea', '#b4b2a9')).join('')}</div>`;
    } else {
      ic = `<div class="sekil-nesne"><img src="${soru.nesne.resim}" alt="" draggable="false"><div class="sekil-iz" id="sekilIz"></div></div>`;
    }
    sahne.innerHTML = `<div class="sekil-duzen">${ic}<div class="cevap-kutu" id="cevapKutu">?</div></div>`;
  },

  yonergeler(soru) {
    if (soru.duzey === 1) return [Yonerge.al('ayniSekil')];
    if (soru.duzey === 2) return [Yonerge.al('sekliGoster', SEKIL_TANIM[soru.dogru].ad, SEKIL_BELIRTME[soru.dogru])];
    return [Yonerge.al('hangiSekle')];
  },

  /** 1. yanlıştan sonra: şekil parlar ya da nesnenin üstüne şeklin çizgisi çizilir; adı söylenir. */
  async ipucu(soru, sahne) {
    if (soru.duzey === 3) {
      this._iziCiz(soru, sahne);
    } else {
      const hedef = sahne.querySelector(`.sekil[data-sekil="${soru.dogru}"]`);
      hedef.classList.add('parla');
      if (soru.duzey === 2) hedef.outerHTML = sekilSVG(soru.dogru, SEKIL_TANIM[soru.dogru].renk, '#2b2b33', 'parla');
    }
    const y = this._adiniSoyle(soru);
    OyunMotoru.mesaj(y.metin, IKONLAR.goz);
    await yonergeSoyle(y);
  },

  /** 1–2. seviyede "Bu bir üçgen.", nesnede "Üçgene benziyor." */
  _adiniSoyle(soru) {
    return soru.duzey === 3 ? Yonerge.al('sekleBenziyor', SEKIL_YONELME[soru.dogru]) : Yonerge.al('buSekil', SEKIL_TANIM[soru.dogru].ad);
  },

  /** Nesnenin üstüne şeklin kesikli çizgisini çizer (kapı dik, pizza dilimi ters üçgen). */
  _iziCiz(soru, sahne) {
    const don = soru.nesne.dikey ? 'rotate(90deg)' : soru.nesne.ters ? 'rotate(180deg)' : 'none';
    sahne.querySelector('#sekilIz').innerHTML = sekilSVG(soru.dogru, 'none', '#2e9d6a', 'iz').replace('<svg ', `<svg style="transform:${don}" `);
  },

  async model(soru, sahne) {
    const kutu = sahne.querySelector('#cevapKutu');
    kutu.innerHTML = kartModelHTML(soru.dogru, 'sekil');
    kutu.classList.add('model');
    const y = this._adiniSoyle(soru);
    OyunMotoru.mesaj(y.metin, IKONLAR.goz);
    await yonergeSoyle(y);
  },

  async kutla(soru, sahne) {
    const kutu = sahne.querySelector('#cevapKutu');
    kutu.classList.remove('model');
    kutu.innerHTML = sekilSVG(soru.dogru, SEKIL_TANIM[soru.dogru].renk, '#2b2b33', 'cevap');
    if (soru.duzey === 2) {
      const hedef = sahne.querySelector(`.sekil-dortlu .sekil[data-sekil="${soru.dogru}"]`);
      if (hedef) hedef.outerHTML = sekilSVG(soru.dogru, SEKIL_TANIM[soru.dogru].renk, '#2b2b33', 'bulundu');
    }
    if (soru.duzey === 3) this._iziCiz(soru, sahne);
    await yonergeSoyle(this._adiniSoyle(soru));
  },
};

OyunMotoru.kur(sekilOyunu);
