/*
  Oyun 5 — Pizzayı Tamamla (bütün, yarım, çeyrek)
  -----------------------------------------------
  Tema 5: Nesnelerin Geometrisi (Matematik 10, 4. bölüm "Bütün, Yarım ve Çeyreği Öğrenelim"). Kaynak etkinlikler:
    s. 83: "Verilen görsellerden bütün olanları söyleyelim."
    s. 86: "Verilen görsellerden yarım olanları işaretleyelim."
    s. 89: "Bütün olarak verilen görsellerin çeyreğini bulalım."
    s. 91: "Verilen görsellerden bütün / yarım / çeyrek olanı işaretleyelim."
  Program: MAT5.4 — "Varlıklar arasından istendiğinde bütün (yarım, çeyrek) olanı gösterir.",
           "Gösterilen varlığın yarım olduğunu söyler.", "Bütün, yarım, çeyrek arasındaki ilişkileri belirler."

  Kartlar: her nesnenin kendi bütün, yarım, çeyrek kartı var (pizza 25–27, portakal 28–30, elma 31–33).
  Yarım portakal sorulunca yarım portakal kartı gösterilir; "yarım" kavramı nesneyle karışmaz.
  Pizzanın yarımı ve çeyreği, bütün pizza resminden kırpılarak çizilir; böylece yarım tam yarı, çeyrek tam çeyrek olur.

  1. Seviye · Olanı göster   Bütün, yarım, çeyrek yan yana; "Yarım olanı göster."
  2. Seviye · Bu hangisi?    Tek bir parça (pizza, portakal, elma); "Bu hangisi?"
  3. Seviye · Eksik parça    Tahtadaki pizzanın yarımı ya da çeyreği eksik; "Eksik parça hangisi?"
                             (Boş tahta "bütün" diye sorulmaz: öğrenci için anlaşılır değil.)
                             Doğru cevapta eksik parça yerine gelir, pizza tamamlanır.
*/
/* Seçenek (sayı aralığı yerine): 1 = yalnız pizza, 3 = pizza, portakal, elma. 3. seviye hep pizza. */
const PIZZA_DUZEYLERI = {
  1: { araliklar: [1, 3], aralik: 3 },
  2: { araliklar: [1, 3], aralik: 3 },
  3: { araliklar: [1], aralik: 1 },
};
const PARCALAR = ['butun', 'yarim', 'ceyrek'];
const PARCA_AD = { butun: 'bütün', yarim: 'yarım', ceyrek: 'çeyrek' };

/** Bir nesnenin bütün/yarım/çeyrek görseli. Pizza: bütünden kırpılır. */
function parcaHTML(nesne, parca, sinif = '') {
  if (nesne === 'pizza') return `<div class="parca pizza p-${parca} ${sinif}" data-parca="${parca}"><img src="${parcaResmi('pizza', 'butun')}" alt="" draggable="false"></div>`;
  return `<div class="parca ${sinif}" data-parca="${parca}"><img src="${parcaResmi(nesne, parca)}" alt="" draggable="false"></div>`;
}

let oncekiParcaNesne = '';
const pizzaOyunu = {
  kod: 'pizza',
  ad: 'Pizzayı Tamamla',
  aciklama: 'Tema 5 · Bütün, yarım, çeyrek. Öğrenci bütün, yarım ya da çeyreği kartla gösterir.',
  duzeyler: PIZZA_DUZEYLERI,
  kartTuru: 'parca',
  // Her nesnenin kendi kartı var (kod 25–33): yarım portakal sorulunca yarım portakal kartı gösterilir.
  klavye: PARCA_NESNELERI.flatMap((n) => PARCALAR.map((p) => `${n}-${p}`)),
  aralikAdi: 'Nesneler',
  aralikEtiketi: (a) => (a === 1 ? 'Yalnız pizza' : 'Pizza, portakal, elma'),

  nasilOynanir() {
    return { sahne: parcaHTML('pizza', 'yarim', 'mini'), cevap: 'pizza-yarim', metin: 'Bu hangisi? Kartı göster.' };
  },

  duzeyOnizleme(n) {
    if (n === 1) return PARCALAR.map((p) => parcaHTML('pizza', p, 'mini')).join('');
    if (n === 2) return parcaHTML('portakal', 'yarim', 'mini');
    return `<span class="pizza-tahta mini"><img src="${parcaResmi('pizza', 'tahta')}" alt=""><span class="parca pizza eksik-ceyrek"><img src="${parcaResmi('pizza', 'butun')}" alt=""></span></span>`;
  },

  soruUret(duzey, enBuyuk, onceki) {
    if (duzey === 3) {   // eksik parça yalnız yarım ya da çeyrek olur (boş tahta "bütün" diye sorulmaz)
      const parca = ['yarim', 'ceyrek'][rastgele(0, 1)];
      return { duzey, nesne: 'pizza', parca, dogru: `pizza-${parca}`, kayit: `eksik:${parca}` };
    }
    const havuz = enBuyuk === 1 ? ['pizza'] : PARCA_NESNELERI;
    const nesneler = havuz.length > 1 ? havuz.filter((n) => n !== oncekiParcaNesne) : havuz;
    const nesne = nesneler[rastgele(0, nesneler.length - 1)];
    oncekiParcaNesne = nesne;
    const secenek = PARCALAR.filter((p) => p !== onceki?.parca);
    const parca = secenek[rastgele(0, secenek.length - 1)];
    return { duzey, nesne, parca, dogru: `${nesne}-${parca}`, sira: karistir(PARCALAR), kayit: `${duzey === 1 ? 'goster' : 'hangisi'}:${nesne}:${parca}` };
  },

  ciz(soru, sahne) {
    let ic;
    if (soru.duzey === 1) ic = `<div class="parca-uclu">${soru.sira.map((p) => parcaHTML(soru.nesne, p)).join('')}</div>`;
    else if (soru.duzey === 2) ic = `<div class="parca-tek">${parcaHTML(soru.nesne, soru.parca)}</div>`;
    else {
      ic = `<div class="pizza-tahta" id="tahta"><img src="${parcaResmi('pizza', 'tahta')}" alt="" draggable="false">
              <div class="parca pizza eksik-${soru.parca}" id="eksikPizza"><img src="${parcaResmi('pizza', 'butun')}" alt="" draggable="false"></div>
              <div class="eksik-iz iz-${soru.parca}" id="eksikIz"></div></div>`;
    }
    sahne.innerHTML = `<div class="pizza-duzen">${ic}<div class="cevap-kutu" id="cevapKutu">?</div></div>`;
  },

  yonergeler(soru) {
    if (soru.duzey === 1) return [Yonerge.al('olaniGoster', PARCA_AD[soru.parca])];
    if (soru.duzey === 2) return [Yonerge.al('buHangisi')];
    return [Yonerge.al('eksikParca')];
  },

  /** 1. yanlıştan sonra: doğru parça parlar (3. seviyede eksik yerin çizgisi görünür) ve adı söylenir. */
  async ipucu(soru, sahne) {
    if (soru.duzey === 1) sahne.querySelector(`.parca-uclu [data-parca="${soru.parca}"]`).classList.add('parla');
    if (soru.duzey === 2) sahne.querySelector('.parca-tek .parca').classList.add('parla');
    if (soru.duzey === 3) sahne.querySelector('#eksikIz').classList.add('gorunur');
    const y = Yonerge.al('buParca', PARCA_AD[soru.parca]);
    OyunMotoru.mesaj(y.metin, IKONLAR.goz);
    await yonergeSoyle(y);
  },

  async model(soru, sahne) {
    const kutu = sahne.querySelector('#cevapKutu');
    kutu.innerHTML = kartModelHTML(soru.dogru, 'parca');
    kutu.classList.add('model');
    const y = Yonerge.al('buParca', PARCA_AD[soru.parca]);
    OyunMotoru.mesaj(y.metin, IKONLAR.goz);
    await yonergeSoyle(y);
  },

  async kutla(soru, sahne) {
    const kutu = sahne.querySelector('#cevapKutu');
    kutu.classList.remove('model');
    kutu.innerHTML = `<span class="cevap-yazi">${PARCA_AD[soru.parca]}</span>`;
    if (soru.duzey === 1) sahne.querySelector(`.parca-uclu [data-parca="${soru.parca}"]`).classList.add('bulundu');
    if (soru.duzey === 3) {   // eksik parça yerine gelir, pizza tamamlanır
      sahne.querySelector('#eksikIz').classList.remove('gorunur');
      sahne.querySelector('#eksikPizza').classList.add('tamam');
    }
    await yonergeSoyle(Yonerge.al('buParca', PARCA_AD[soru.parca]));
  },
};

OyunMotoru.kur(pizzaOyunu);
