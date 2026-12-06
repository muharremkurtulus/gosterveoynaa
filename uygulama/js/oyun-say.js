/*
  Oyun 1 — Say ve Göster
  ----------------------
  Tema 1: Sayılar ve Nicelikler (Matematik 1–4. kitaplar)

  1. Seviye · Rakamı göster  (MAT1.1 — rakamları tanır)
     Ekranda bir rakam. "3'ü göster."  Öğrenci 3 kartını gösterir.
     Kitapta: "Söylenen sayıyı bulalım. Parmağımızla gösterelim."
     (Rakamdan sonra nesne sorma denendi; nesne sayma zaten 2. ve 3. seviyede olduğu için kaldırıldı.)

  2. Düzey · Say ve göster  (MAT1.2, MAT1.4 — sayar, sayıyı çoklukla eşler)
     Nesneler düz bir sırada. "Elmaları say. Kaç tane? Göster."
     Kitapta: "Verilen nesneleri ok yönünde sırayla dokunarak sayalım."

  3. Düzey · Karışık say  (MAT1.2, MAT1.4)
     Nesneler dağınık (karışık dizilim), sayı aralığı 10'a kadar.
     Kitapta: "Verilen nesneleri dokunarak sayalım. Kaç tane olduklarını yazalım."

  Yardım basamakları: 1. yanlışta birlikte sayma (sayılan nesne işaretlenir),
  2. yanlışta doğru kartın resmi gösterilir. Ceza, kırmızı çarpı yok.
*/
const SAY_DUZEYLERI = {
  1: { araliklar: [3, 5, 10], aralik: 5 },
  2: { araliklar: [3, 5], aralik: 5 },
  3: { araliklar: [5, 10], aralik: 10 },
};

/* Sayılar bir torbadan çekilir: her sayı eşit sıklıkta gelir, aynı sayı art arda gelmez. */
const torba = { liste: [], enBuyuk: 0 };
function torbadanCek(enBuyuk, onceki) {
  if (torba.enBuyuk !== enBuyuk || !torba.liste.length) {
    torba.enBuyuk = enBuyuk;
    torba.liste = karistir(Array.from({ length: enBuyuk }, (_, i) => i + 1));
    if (torba.liste[0] === onceki && torba.liste.length > 1) torba.liste.push(torba.liste.shift());
  }
  return torba.liste.shift();
}

let oncekiNesne = '';
function nesneSec() {
  const secenek = Object.keys(NESNELER).filter((k) => k !== oncekiNesne);
  oncekiNesne = secenek[rastgele(0, secenek.length - 1)];
  return NESNELER[oncekiNesne];
}

/** Karışık dizilim: alan ızgaraya bölünür, rastgele hücrelere hafif kaydırılarak konur (üst üste binmez). */
function daginikKonumlar(adet) {
  const sutun = 5, satir = 3;
  const hucreler = karistir(Array.from({ length: sutun * satir }, (_, i) => i)).slice(0, adet);
  return hucreler.map((h) => ({
    x: ((h % sutun) + 0.5 + (Math.random() - 0.5) * 0.45) / sutun * 100,
    y: (Math.floor(h / sutun) + 0.5 + (Math.random() - 0.5) * 0.4) / satir * 100,
  }));
}

const sayOyunu = {
  kod: 'say',
  ad: 'Say ve Göster',
  aciklama: 'Tema 1 · Sayılar ve Nicelikler. Öğrenci rakamı ya da saydığı nesne sayısını kartla gösterir.',
  duzeyler: SAY_DUZEYLERI,

  /** Seviye kartındaki küçük önizleme (kurulum ekranı). */
  duzeyOnizleme(n) {
    const e = '<img src="gorseller/nesne/elma.png" alt="">';
    if (n === 1) return '<span class="mini-kart">3</span>';
    if (n === 2) return e.repeat(3);
    return `<span class="dagnik">${[[0, 0], [1.6, .9], [.6, 1.3], [2.3, .1]].map(([x, y]) => e.replace('alt=""', `alt="" style="left:${x}rem;top:${y}rem"`)).join('')}</span>`;
  },

  /** "Nasıl oynanır?" animasyonundaki örnek. */
  nasilOynanir() {
    return { sahne: '<img src="gorseller/nesne/elma.png" alt="">'.repeat(3), cevap: 3, metin: 'Say. Kartı göster.' };
  },

  soruUret(duzey, enBuyuk, onceki) {
    const n = torbadanCek(enBuyuk, onceki?.dogru);
    if (duzey === 1) return { duzey, tip: 'rakam', dogru: n, kayit: `rakam:${n}` };
    const nesne = nesneSec();
    const dizilim = duzey === 2 ? 'sirali' : 'karisik';
    return { duzey, tip: 'nesne', dogru: n, nesne, dizilim, konumlar: duzey === 3 ? daginikKonumlar(n) : null, kayit: `say-${dizilim}:${nesne.kod}:${n}` };
  },

  ciz(soru, sahne) {
    if (soru.tip === 'rakam') {
      sahne.innerHTML = `
        <div class="say-duzen">
          <div class="rakam-kart" id="rakamKart">${soru.dogru}</div>
          <div class="destek" id="destek"></div>
        </div>`;
      return;
    }
    const nesneler = Array.from({ length: soru.dogru }, (_, i) => {
      const k = soru.konumlar?.[i];
      const stil = k ? `style="left:${k.x}%; top:${k.y}%"` : '';
      return `<div class="nesne-kutu" data-sira="${i}" ${stil}>${nesneSVG(soru.nesne)}<span class="sayac"></span></div>`;
    }).join('');
    sahne.innerHTML = `
      <div class="say-duzen">
        <div class="tepsi ${soru.dizilim}" style="--adet:${soru.dogru}">${nesneler}</div>
        <div class="cevap-kutu" id="cevapKutu">?</div>
      </div>`;
  },

  yonergeler(soru) {
    if (soru.tip === 'rakam') return [Yonerge.al('rakamiGoster', soru.dogru)];
    return [Yonerge.al('nesneleriSay', soru.nesne), Yonerge.al('kacTane')];
  },

  /** 1. yanlıştan sonra: birlikte say (2–3. düzey) / rakamın çokluğunu göster (1. düzey). */
  async ipucu(soru, sahne, gecerli) {
    if (soru.tip === 'rakam') {
      const kart = sahne.querySelector('#rakamKart');
      kart.classList.add('parla');
      const y = Yonerge.al('buRakam', soru.dogru);
      OyunMotoru.mesaj(y.metin, IKONLAR.goz);
      sahne.querySelector('#destek').innerHTML = modelKartHTML(soru.dogru).replace('model-kart', 'model-kart sade');
      await yonergeSoyle(y);
      kart.classList.remove('parla');
      return;
    }
    const y = Yonerge.al('birlikteSayalim');
    OyunMotoru.mesaj(y.metin, IKONLAR.goz);
    await yonergeSoyle(y);
    await this._birlikteSay(sahne, gecerli);
  },

  /** Nesneler soldan sağa, yukarıdan aşağıya tek tek sayılır; sayılan işaretli kalır (dokunarak sayma). */
  async _birlikteSay(sahne, gecerli) {
    const kutular = [...sahne.querySelectorAll('.nesne-kutu')];
    kutular.forEach((k) => { k.classList.remove('sayildi', 'sayiliyor'); k.querySelector('.sayac').textContent = ''; });
    const sira = [...kutular].sort((a, b) => {
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      return Math.abs(ra.top - rb.top) > ra.height * 0.6 ? ra.top - rb.top : ra.left - rb.left;
    });
    for (let i = 0; i < sira.length; i++) {
      if (!gecerli()) return;
      sira.forEach((k) => k.classList.remove('sayiliyor'));
      sira[i].classList.add('sayiliyor', 'sayildi');
      sira[i].querySelector('.sayac').textContent = i + 1;
      await yonergeSoyle(Yonerge.al('sayi', i + 1));
      await bekle(200);
    }
    sira.forEach((k) => k.classList.remove('sayiliyor'));
  },

  /** 2. yanlıştan sonra: doğru kartın resmi gösterilir. */
  async model(soru, sahne, gecerli) {
    const yer = soru.tip === 'rakam' ? sahne.querySelector('#destek') : sahne.querySelector('#cevapKutu');
    yer.innerHTML = modelKartHTML(soru.dogru);
    yer.classList.add('model');
    const y = Yonerge.al('buRakam', soru.dogru);
    OyunMotoru.mesaj(y.metin, IKONLAR.goz);
    if (soru.tip === 'nesne') {
      await yonergeSoyle(Yonerge.al('tane', soru.dogru, soru.nesne));
      if (!gecerli()) return;
    }
    await yonergeSoyle(y);
  },

  async kutla(soru, sahne, gecerli) {
    if (soru.tip === 'rakam') {
      const destek = sahne.querySelector('#destek');
      destek.innerHTML = modelKartHTML(soru.dogru).replace('model-kart', 'model-kart sade');
      await yonergeSoyle(Yonerge.al('sayi', soru.dogru));
      return;
    }
    const kutu = sahne.querySelector('#cevapKutu');
    kutu.classList.remove('model');
    kutu.textContent = soru.dogru;
    sahne.querySelectorAll('.nesne-kutu').forEach((k, i) => { k.style.animationDelay = `${i * 60}ms`; k.classList.add('zipla'); });
    if (gecerli()) await yonergeSoyle(Yonerge.al('tane', soru.dogru, soru.nesne));
  },
};

OyunMotoru.kur(sayOyunu);
