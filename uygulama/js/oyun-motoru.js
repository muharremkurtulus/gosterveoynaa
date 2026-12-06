/*
  Ortak oyun motoru
  -----------------
  Tüm oyunların ortak parçaları burada: kurulum ekranı (seviye, sayı aralığı,
  soru sayısı, kamera), "Nasıl oynanır?" animasyonu, soru akışı, kart okuma,
  nazik ipucu basamakları, kayıt ve oturum sonu özeti.

  Öğrenci ve araştırma aşaması seçimi kurulumdan kaldırıldı (sade başlangıç).
  Kayıtlar öğrencisiz tutulur; öğretmen Veriler sayfasında oturumu öğrenciye atayabilir.

  Bir oyun yalnızca kendi sorusunu üretir ve çizer:

    OyunMotoru.kur({
      kod: 'say', ad: 'Say ve Göster', aciklama: '...',
      duzeyler: { 1: { ad, aciklama, cikti, araliklar: [3, 5], aralik: 5 }, ... },
      soruUret(duzey, enBuyuk, onceki)  → { dogru, kayit, ... }
      ciz(soru, sahne)                  → soruyu ekrana çizer
      yonergeler(soru)                  → [Yonerge.al(...), ...]  (sırayla okunur)
      async ipucu(soru, sahne, gecerli) → 1. yanlıştan sonra (örn. birlikte say)
      async model(soru, sahne, gecerli) → 2. yanlıştan sonra doğru cevabı gösterir
      async kutla(soru, sahne, gecerli) → doğru cevapta
      nasilOynanir()                    → { sahne: küçük örnek soru HTML, cevap: n, metin }
      kartTuru: 'rakam' | 'sekil' | 'parca'  (varsayılan rakam; dogru = kartın değeri)
      klavye: ['daire', 'kare', ...]     → kart yokken 1, 2, 3… tuşlarının karşılığı
    })

  İpucu basamakları (en azdan en çoğa yardım; ceza, kırmızı çarpı yok):
    1. deneme yanlış → "Tekrar bak." + oyunun ipucu (örn. birlikte sayma)
    2. deneme ve sonrası yanlış → doğru cevap gösterilir (model), öğrenci kartı gösterir
    20 sn kart gelmezse → yönerge yumuşakça tekrarlanır (ipucu sayılmaz)

  Kayıt: her cevap hemen IndexedDB'ye yazılır. Öğrenci adı, görüntü kaydedilmez.
  Özet, programın izleme ölçeğiyle verilir: Yardımsız / Yardımla / Geliştirilmeli.
*/
const $ = (id) => document.getElementById(id);

const IKONLAR = {
  kart: `<svg class="ikon" viewBox="0 0 48 48"><rect x="12" y="6" width="24" height="34" rx="4" fill="#fff" stroke="#3b7dd8" stroke-width="3"/><path d="M20 44 l4 -6 l4 6" fill="none" stroke="#3b7dd8" stroke-width="3" stroke-linecap="round"/></svg>`,
  yildiz: `<svg class="ikon" viewBox="0 0 48 48"><path d="M24 5l5.6 12 13 1.4-9.7 8.8 2.7 12.8L24 33.5 12.4 40l2.7-12.8L5.4 18.4l13-1.4z" fill="#f2c14e"/></svg>`,
  goz: `<svg class="ikon" viewBox="0 0 48 48"><circle cx="24" cy="24" r="18" fill="#fff" stroke="#e39a3b" stroke-width="3"/><circle cx="24" cy="24" r="6" fill="#e39a3b"/></svg>`,
  sesKapali: `<svg viewBox="0 0 24 24" width="26" height="26"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  hoparlor: `<svg viewBox="0 0 24 24" width="26" height="26"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`,
};

const OVGULER = ['aferin', 'harika', 'cokGuzel'];
const BEKLEME_SN = 20;

const OyunMotoru = {
  oyun: null,
  d: {
    durum: 'kurulum', // kurulum | yonerge | bekliyor | yardim | kutlama | bitti
    ogrenci: '', asama: 'uygulama', oturumId: '', kayitHatasi: false,
    duzey: 1, enBuyuk: 5, soruSayisi: 10, soruNo: 0,
    soru: null, onceki: null, soruZamani: 0, deneme: 0, ipucuSayisi: 0,
    adim: 0, // her yeni adımda artar; süren animasyon/ses kendini durdurur
    kayitlar: [], bekleyici: null,
  },

  kur(oyun) {
    this.oyun = oyun;
    document.title = `${oyun.ad} — Göster ve Öğren`;
    // Seviye adları, açıklamaları ve öğrenme çıktıları katalogdan gelir (data/oyunlar.js)
    const katalog = typeof oyunBilgisi === 'function' ? oyunBilgisi(oyun.kod) : null;
    if (katalog) katalog.seviyeler.forEach((s, i) => { if (oyun.duzeyler[i + 1]) oyun.duzeyler[i + 1] = { ...s, ...oyun.duzeyler[i + 1] }; });
    this.katalog = katalog;
    Kartlar.yukle();   // kurulum ekranındaki kart adları için önce yüklenir
    document.body.insertAdjacentHTML('beforeend', this._sayfaHTML());
    this._kurulumuDoldur();
    this._olaylar();
    kamerayiHazirla((video) => this._okuyucuyuKur(video));
    setTimeout(() => {
      if (!Ses.turkceVarMi()) $('sesUyari').textContent = 'Uyarı: Bu cihazda Türkçe ses bulunamadı; yönergeler başka bir sesle okunabilir.';
    }, 1200);
  },

  /* ---------- Sayfa iskeleti ---------- */
  _sayfaHTML() {
    const o = this.oyun;
    return `
    <div class="oyun">
      <div class="oyun-ust">
        <span id="ustBilgi">${o.ad}</span>
        <div class="ust-dugmeler">
          <button class="ikincil nasil-btn" data-nasil title="Nasıl oynanır?">?<span class="uzun"> Nasıl oynanır</span></button>
          <button class="ikincil ses-dugme" id="sesBtn" title="Sesi kapat" aria-pressed="false"></button>
          <button class="dinle" id="dinleBtn" title="Yönergeyi tekrar dinle">${IKONLAR.hoparlor}</button>
          <button class="ikincil" id="bitirBtn">Bitir</button>
        </div>
      </div>
      <div class="sahne" id="sahne"></div>
      <div class="mesaj" id="mesaj"></div>
    </div>

    <div id="kameraKutu" class="kamera-kutu kose-kamera"><video id="video"></video><canvas id="cizim"></canvas></div>

    <div class="katman" id="kurulum">
      <div class="panel kurulum-panel">
        <div class="kurulum-baslik"${this.katalog ? ` style="--oyun-renk:${this.katalog.renk}"` : ''}>
          <div><h1>${o.ad}</h1><p class="not">${o.aciklama}</p></div>
          ${typeof UstCubuk === 'object' ? UstCubuk.html({ oyun: o.kod, geri: 'oyunlar.html' }) : '<a href="oyunlar.html" class="geri">← Oyunlar</a>'}
        </div>
        <div class="bolum-baslik">Seviye</div>
        <div class="duzey-secim" id="duzeySecim"></div>
        <div class="ayar-izgara">
          <label><span id="aralikAdi">${o.aralikAdi || 'Sayı aralığı'}</span><select id="aralik"></select></label>
          <label>Soru sayısı<select id="soruSayisi"><option>5</option><option selected>10</option></select></label>
          <label>Kamera<select id="kameraSec"></select></label>
        </div>
        <div class="secenekler">
          <label><input type="checkbox" id="ayna" checked> Kamera görüntüsü ayna gibi</label>
          <label><input type="checkbox" id="sesAcik" ${localStorage.getItem('gv-ses') === 'kapali' ? '' : 'checked'}> Sesli yönerge</label>
        </div>
        <p class="not" id="sesUyari"></p>
        <div class="basla-satir">
          <button type="button" class="ikincil buyuk-dugme nasil-btn" data-nasil>▶ Nasıl oynanır?</button>
          <button id="baslaBtn" class="buyuk-dugme">Başla</button>
        </div>
        <p class="not kucuk">${o.klavye ? `Kart yoksa deneme için klavye: ${o.klavye.map((k, i) => `${i + 1} = ${Kartlar.hepsi().find((x) => x.deger === k)?.ad ?? k}`).join(', ')}.`
          : 'Kart yoksa deneme için klavyeden rakam tuşlarına basılabilir (10 için hızlıca 1 ve 0).'}</p>
      </div>
    </div>

    <div class="katman" id="sonEkran" hidden>
      <div class="panel kurulum-panel">
        <h1>Oturum bitti</h1>
        <p class="not" id="sonBilgi"></p>
        <div class="ozet" id="ozet"></div>
        <div class="indir-kutu">
          <label class="kod-alani">Öğrenci kodu <span class="not">(isteğe bağlı, örn. Ö1; ad yazmayın)</span>
            <input id="raporKod" type="text" maxlength="12" placeholder="Ö1" autocomplete="off"></label>
          <div class="indir-dugmeler">
            <button id="sonucBtn">Sonuçları indir (Excel)</button>
            <button id="raporBtn">Raporu indir (PDF)</button>
          </div>
        </div>
        <div class="kontroller">
          <button class="ikincil" id="tekrarBtn">Yeniden oyna</button>
          <button class="ikincil" id="baskaBtn">Seviye değiştir</button>
        </div>
        <p class="not" id="kayitDurum"></p>
        <div class="kontroller"><a href="veriler.html">Veriler ve Grafikler</a><a href="oyunlar.html">Oyunlar</a><a href="index.html">Ana sayfa</a></div>
      </div>
    </div>

    <div class="katman nasil-katman" id="nasilKatman" hidden>
      <div class="panel nasil-panel">
        <h2>Nasıl oynanır?</h2>
        <div class="nasil-sahne" id="nasilSahne"></div>
        <p class="nasil-metin" id="nasilMetin"></p>
        <button id="nasilKapat" class="buyuk-dugme">Tamam</button>
      </div>
    </div>`;
  },

  _kurulumuDoldur() {
    // Seviyeler yıldızla değil numara ve renkle gösterilir: yıldız "başarı puanı" gibi okunabiliyor.
    $('duzeySecim').innerHTML = Object.entries(this.oyun.duzeyler).map(([n, d]) => `
      <button type="button" data-duzey="${n}" class="seviye-${n}">
        <img class="seviye-karakter" src="gorseller/karakter/seviye-${n}.png" alt="" draggable="false"
             onload="this.parentElement.classList.add('karakterli')" onerror="this.remove()">
        <span class="seviye-ust"><span class="seviye-rozet"><small>Seviye</small>0${n}</span>
          <span class="seviye-onizleme" aria-hidden="true">${this.oyun.duzeyOnizleme ? this.oyun.duzeyOnizleme(Number(n)) : ''}</span></span>
        <strong>${d.ad}</strong>
        <span class="aciklama">${d.aciklama}</span>
        <span class="cikti">${d.cikti}</span>
      </button>`).join('');
    this._duzeySec(Number(localStorage.getItem(`gv-${this.oyun.kod}-duzey`)) || 1);
  },

  _duzeySec(n) {
    const d = this.oyun.duzeyler[n];
    if (!d) return;
    this.d.duzey = n;
    $('duzeySecim').querySelectorAll('button').forEach((b) => b.classList.toggle('secili', Number(b.dataset.duzey) === n));
    $('aralik').innerHTML = d.araliklar.map((a) => `<option value="${a}" ${a === d.aralik ? 'selected' : ''}>${this.oyun.aralikEtiketi ? this.oyun.aralikEtiketi(a) : `${d.altSinir ?? 1} – ${a}`}</option>`).join('');
    // Tek seçenek varsa kutu gizlenir; şekil ve pizza oyunları sayı yerine kendi seçeneklerini verir (aralikAdi, aralikEtiketi)
    $('aralik').closest('label').style.display = d.araliklar.length < 2 ? 'none' : '';
  },

  /* ---------- Olaylar ---------- */
  _olaylar() {
    document.querySelectorAll('[data-nasil]').forEach((b) => { b.onclick = () => this.nasilOynanirGoster(); });
    if (typeof UstCubuk === 'object') UstCubuk.kur();
    $('nasilKapat').onclick = () => { $('nasilKatman').hidden = true; $('nasilSahne').innerHTML = ''; };
    $('duzeySecim').addEventListener('click', (e) => {
      const b = e.target.closest('[data-duzey]');
      if (b) this._duzeySec(Number(b.dataset.duzey));
    });
    $('baslaBtn').onclick = () => this.baslat();
    $('tekrarBtn').onclick = () => this.baslat();
    $('baskaBtn').onclick = () => {
      this.d.durum = 'kurulum';
      $('sonEkran').hidden = true;
      $('kurulum').hidden = false;
    };
    $('bitirBtn').onclick = () => { if (!['kurulum', 'bitti'].includes(this.d.durum)) this.bitir(); };
    $('sesBtn').onclick = () => this.sesAyarla(!Ses.acik);
    $('sesAcik').onchange = () => this.sesAyarla($('sesAcik').checked);
    this.sesAyarla($('sesAcik').checked);
    $('dinleBtn').onclick = () => { if (['bekliyor', 'yonerge'].includes(this.d.durum)) this._yonergeVer(); };
    $('sonucBtn').onclick = () => this.sonuclariIndir();
    $('raporBtn').onclick = () => this.raporuIndir();
    // Kod yazılırsa oturumun kayıtları o öğrenciye bağlanır (Veriler sayfasındaki grafikler için)
    $('raporKod').onchange = () => {
      const kod = $('raporKod').value.trim();
      this.d.ogrenci = kod;
      this.d.kayitlar.forEach((k) => { k.ogrenci = kod; });
      if (this.d.oturumId) Veri.oturumOgrencisiniDegistir(this.d.oturumId, 'oyun', kod).catch(() => {});
    };

    // Klavye: kart olmadan deneme
    let tampon = '', zaman;
    document.addEventListener('keydown', (e) => {
      if (!/^[0-9]$/.test(e.key) || ['kurulum', 'bitti'].includes(this.d.durum)) return;
      if (this.oyun.klavye) {   // rakam dışı kartlar: 1, 2, 3… sırayla
        const deger = this.oyun.klavye[Number(e.key) - 1];
        if (deger) this.cevapGeldi(Kartlar.hepsi().find((k) => k.tur === this.oyun.kartTuru && k.deger === deger) || null);
        return;
      }
      tampon += e.key;
      clearTimeout(zaman);
      zaman = setTimeout(() => {
        const deger = Number(tampon);
        tampon = '';
        this.cevapGeldi(Kartlar.hepsi().find((k) => k.tur === 'rakam' && k.deger === deger) || null);
      }, 500);
    });
  },

  _okuyucuyuKur(video) {
    if (this._okuyucu) this._okuyucu.durdur();
    const kutu = $('kameraKutu');
    this._okuyucu = new KartOkuyucu(video, {
      kartOkundu: (k) => this.cevapGeldi(Kartlar.bul(k.id)),
      herKare(s) {
        kodlariCiz($('cizim'), video, s);
        kutu.classList.toggle('okundu', !!s.kabulEdilen);
        kutu.classList.toggle('goruyor', !s.kabulEdilen && !!s.secilen);
      },
    });
    this._okuyucu.baslat();
  },

  /** Sesi açar/kapatır (oyun sırasında üstteki düğmeyle de). Kapatınca o an okunan yönerge susar. */
  sesAyarla(acik) {
    Ses.acik = acik;
    $('sesAcik').checked = acik;
    localStorage.setItem('gv-ses', acik ? 'acik' : 'kapali');
    const b = $('sesBtn');
    b.innerHTML = `${acik ? IKONLAR.hoparlor : IKONLAR.sesKapali}<span>${acik ? 'Ses açık' : 'Ses kapalı'}</span>`;
    b.title = acik ? 'Sesi kapat' : 'Sesi aç';
    b.setAttribute('aria-pressed', String(!acik));
    b.classList.toggle('kapali', !acik);
    $('dinleBtn').hidden = !acik;   // ses kapalıyken "tekrar dinle" anlamsız
    if (!acik && typeof yonergeyiKes === 'function') yonergeyiKes();
  },

  /* ---------- Akış ---------- */
  baslat() {
    const d = this.d;
    d.ogrenci = '';          // öğrenci seçimi yok; Veriler sayfasında atanabilir
    d.asama = 'uygulama';
    d.enBuyuk = Number($('aralik').value);
    d.soruSayisi = Number($('soruSayisi').value);
    d.oturumId = Veri.yeniKimlik();
    d.kayitHatasi = false;
    d.soruNo = 0;
    d.kayitlar = [];
    d.onceki = null;
    this.sesAyarla($('sesAcik').checked);
    localStorage.setItem(`gv-${this.oyun.kod}-duzey`, d.duzey);
    $('kurulum').hidden = true;
    $('sonEkran').hidden = true;
    this.yeniSoru();
  },

  gecerliMi(adim) { return () => adim === this.d.adim; },

  async yeniSoru() {
    const d = this.d;
    d.soruNo++;
    if (d.soruNo > d.soruSayisi) return this.bitir();
    d.soru = this.oyun.soruUret(d.duzey, d.enBuyuk, d.onceki);
    d.onceki = d.soru;
    d.deneme = 0;
    d.ipucuSayisi = 0;
    this._ilerlemeyiCiz();
    $('sahne').className = 'sahne';
    $('sahne').innerHTML = '';
    this.oyun.ciz(d.soru, $('sahne'));
    d.soruZamani = Date.now();
    await this._yonergeVer();
  },

  /** Sorunun yönergelerini sırayla okur; son yönerge ekranda kalır. */
  async _yonergeVer() {
    const d = this.d;
    const adim = ++d.adim;
    const gecerli = this.gecerliMi(adim);
    yonergeyiKes();
    d.durum = 'yonerge';
    const liste = this.oyun.yonergeler(d.soru);
    for (const y of liste) {
      if (!gecerli()) return;
      this.mesaj(y.metin, IKONLAR.kart);
      await yonergeSoyle(y);
    }
    if (!gecerli()) return;
    d.durum = 'bekliyor';
    this._beklemeyiKur(adim);
  },

  /** Uzun süre kart gelmezse yönergeyi yumuşakça tekrarlar (ipucu sayılmaz). */
  _beklemeyiKur(adim) {
    clearTimeout(this.d.bekleyici);
    this.d.bekleyici = setTimeout(() => {
      if (adim === this.d.adim && this.d.durum === 'bekliyor') this._yonergeVer();
    }, BEKLEME_SN * 1000);
  },

  mesaj(metin, ikon = '') {
    $('mesaj').innerHTML = `${ikon}<span>${metin}</span>`;
  },

  _ilerlemeyiCiz() {
    $('ustBilgi').textContent = `${this.oyun.ad} · Seviye ${this.d.duzey}`;
  },

  /*
    "Nasıl oynanır?": 3 saniyelik döngü. Küçük ekranda örnek soru durur; bir kart aşağıdan
    kameraya doğru kalkar, kamera yeşil yanar, "?" yerine doğru sayı gelir, onay işareti çıkar.
  */
  nasilOynanirGoster() {
    const n = this.oyun.nasilOynanir ? this.oyun.nasilOynanir() : null;
    if (!n) return;
    $('nasilSahne').innerHTML = `
      <div class="nasil-ekran">
        <div class="nasil-kamera" aria-hidden="true"></div>
        <div class="nasil-soru">${n.sahne}
          <div class="nasil-cevap"><span class="soru-isareti">?</span><span class="dogru-sayi">${n.cevap}</span></div>
        </div>
        <div class="nasil-onay" aria-hidden="true">✓</div>
      </div>
      <div class="nasil-el">${kartModelHTML(n.cevap, this.oyun.kartTuru)}</div>`;
    $('nasilMetin').textContent = n.metin;
    $('nasilKatman').hidden = false;
  },

  _kaydet(verilen, dogru) {
    const d = this.d;
    const duzey = this.oyun.duzeyler[d.duzey];
    const kayit = {
      oturumId: d.oturumId,
      asama: d.asama,
      ogrenci: d.ogrenci,
      tarih: new Date().toISOString(),
      oyun: this.oyun.kod,
      duzey: d.duzey,
      aralik: this.oyun.aralikEtiketi ? this.oyun.aralikEtiketi(d.enBuyuk) : `${duzey.altSinir ?? 1}-${d.enBuyuk}`,
      cikti: duzey.cikti,
      soruNo: d.soruNo,
      soru: d.soru.kayit,
      dogruCevap: d.soru.dogru,
      verilenCevap: verilen,
      dogru: dogru ? 1 : 0,
      deneme: d.deneme,
      sureSn: ((Date.now() - d.soruZamani) / 1000).toFixed(1),
      ipucuSayisi: d.ipucuSayisi,
    };
    d.kayitlar.push(kayit);
    Veri.ekle('cevaplar', kayit).catch((e) => { console.error('Kayıt hatası', e); d.kayitHatasi = true; });
  },

  /** Kamera bir kart okuduğunda (ya da klavyeden cevap gelince). */
  async cevapGeldi(kart) {
    const d = this.d;
    if (!['bekliyor', 'yonerge', 'yardim'].includes(d.durum)) return;

    if (!kart || kart.tur !== (this.oyun.kartTuru || 'rakam')) {
      // Bu oyunun kartı değil: yanlış sayılmaz, sadece tekrar istenir
      const y = Yonerge.al('kartiGoster');
      this.mesaj(y.metin, IKONLAR.kart);
      yonergeyiKes();
      yonergeSoyle(y);
      return;
    }

    clearTimeout(d.bekleyici);
    const adim = ++d.adim;
    const gecerli = this.gecerliMi(adim);
    yonergeyiKes();
    d.deneme++;
    const sahne = $('sahne');

    if (kart.deger === d.soru.dogru) {
      this._kaydet(kart.deger, true);
      d.durum = 'kutlama';
      sahne.classList.add('dogru');
      basariSesi();
      const ovgu = Yonerge.al(OVGULER[d.soruNo % OVGULER.length]);
      this.mesaj(ovgu.metin, IKONLAR.yildiz);
      await this.oyun.kutla(d.soru, sahne, gecerli);
      if (!gecerli()) return;
      await yonergeSoyle(ovgu);
      await bekle(600);
      if (gecerli()) this.yeniSoru();
      return;
    }

    // Yanlış: ceza yok, yardım basamağı artar
    this._kaydet(kart.deger, false);
    d.ipucuSayisi++;
    d.durum = 'yardim';
    if (d.deneme === 1) {
      const y = Yonerge.al('tekrarBak');
      this.mesaj(y.metin, IKONLAR.goz);
      await yonergeSoyle(y);
      if (!gecerli()) return;
      await this.oyun.ipucu(d.soru, sahne, gecerli);
    } else {
      await this.oyun.model(d.soru, sahne, gecerli);
    }
    if (!gecerli()) return;
    const y = Yonerge.al('simdiGoster');
    this.mesaj(y.metin, IKONLAR.kart);
    await yonergeSoyle(y);
    if (!gecerli()) return;
    d.durum = 'bekliyor';
    this._beklemeyiKur(adim);
  },

  /* ---------- Bitiş ---------- */
  bitir() {
    const d = this.d;
    d.durum = 'bitti';
    d.adim++;
    clearTimeout(d.bekleyici);
    yonergeyiKes();
    const sorular = {};
    for (const k of d.kayitlar) (sorular[k.soruNo] ||= []).push(k);
    const liste = Object.values(sorular);
    const yardimsiz = liste.filter((s) => s[0].dogru === 1).length;
    const yardimla = liste.filter((s) => s[0].dogru !== 1 && s.some((k) => k.dogru === 1)).length;
    const gelistirilmeli = liste.length - yardimsiz - yardimla;
    const dogrular = d.kayitlar.filter((k) => k.dogru === 1);
    const ortSure = dogrular.length ? (dogrular.reduce((t, k) => t + Number(k.sureSn), 0) / dogrular.length).toFixed(1) : '—';
    const duzey = this.oyun.duzeyler[d.duzey];

    $('sonBilgi').textContent = `${duzey.ad} (Seviye ${d.duzey}, ${duzey.altSinir ?? 1}–${d.enBuyuk}) · ${duzey.cikti}`;
    $('ozet').innerHTML = `
      <div class="ozet-yesil"><div class="ozet-sayi">${yardimsiz} / ${liste.length}</div>Yardımsız başardı</div>
      <div class="ozet-sari"><div class="ozet-sayi">${yardimla} / ${liste.length}</div>Yardımla yaptı</div>
      <div><div class="ozet-sayi">${gelistirilmeli} / ${liste.length}</div>Geliştirilmeli</div>
      <div><div class="ozet-sayi">${ortSure} sn</div>Ortalama cevap süresi</div>`;
    $('raporKod').value = '';
    $('kayitDurum').textContent = d.kayitHatasi
      ? 'DİKKAT: Bazı cevaplar cihaza kaydedilemedi. Lütfen hemen "Sonuçları indir" düğmesine basın.'
      : 'Cevaplar bu cihaza da kaydedildi. Her oturumdan sonra sonuçları ya da raporu indirip saklayın.';
    $('kayitDurum').style.color = d.kayitHatasi ? '#b5462f' : '';
    $('tekrarBtn').textContent = 'Yeniden oyna';
    d.ozet = { yardimsiz, yardimla, gelistirilmeli, soru: liste.length, ortSure };
    $('sonEkran').hidden = false;
    if (yardimsiz + yardimla) yonergeSoyle(Yonerge.al('bitti'));
  },
};

/* ---------- Oturum sonu: sonuçları ve raporu indir ---------- */
Object.assign(OyunMotoru, {
  _dosyaAdi(uzanti) {
    const d = this.d;
    const t = new Date();
    const zaman = `${t.toISOString().slice(0, 10)}_${String(t.getHours()).padStart(2, '0')}-${String(t.getMinutes()).padStart(2, '0')}`;
    const kod = (d.ogrenci || '').replace(/[^\p{L}\p{N}_-]/gu, '');
    return `${this.oyun.kod}_seviye${d.duzey}${kod ? '_' + kod : ''}_${zaman}.${uzanti}`;
  },

  /** Bu oturumun her cevabı, Excel'de açılan CSV olarak. */
  sonuclariIndir() {
    const d = this.d;
    const alanlar = [['tarih', 'Tarih'], ['ogrenci', 'Öğrenci kodu'], ['oyun', 'Oyun'], ['duzey', 'Seviye'], ['aralik', 'Sayı aralığı'],
      ['cikti', 'Öğrenme çıktısı'], ['soruNo', 'Soru no'], ['soru', 'Soru'], ['dogruCevap', 'Doğru cevap'], ['verilenCevap', 'Gösterilen kart'],
      ['dogru', 'Doğru mu (1/0)'], ['deneme', 'Deneme'], ['ipucuSayisi', 'Verilen ipucu'], ['sureSn', 'Süre (sn)']];
    const satirlar = d.kayitlar.map((k) => alanlar.map(([a]) => (a === 'oyun' ? this.oyun.ad : a === 'tarih' ? new Date(k.tarih).toLocaleString('tr-TR') : k[a])));
    csvIndir(this._dosyaAdi('csv'), alanlar.map(([, b]) => b), satirlar);
  },

  /** Okunabilir oturum raporu: yazdırma penceresi açılır, "PDF olarak kaydet" seçilir. */
  raporuIndir() {
    const d = this.d, o = d.ozet || {};
    const duzey = this.oyun.duzeyler[d.duzey];
    const sorular = {};
    for (const k of d.kayitlar) (sorular[k.soruNo] ||= []).push(k);
    const satirlar = Object.values(sorular).map((s) => {
      const son = s[s.length - 1];
      const durum = s[0].dogru === 1 ? 'Yardımsız' : s.some((k) => k.dogru === 1) ? 'Yardımla' : 'Geliştirilmeli';
      return `<tr><td>${son.soruNo}</td><td>${son.dogruCevap}</td><td>${s.map((k) => k.verilenCevap).join(' → ')}</td>
        <td>${son.ipucuSayisi}</td><td>${son.sureSn}</td><td>${durum}</td></tr>`;
    }).join('');
    const tarih = d.kayitlar[0] ? new Date(d.kayitlar[0].tarih).toLocaleString('tr-TR') : new Date().toLocaleString('tr-TR');
    const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>${this._dosyaAdi('pdf').replace('.pdf', '')}</title>
      <style>
        body { font-family: system-ui, -apple-system, "Segoe UI", Arial, sans-serif; color: #2b2b33; margin: 18mm; }
        h1 { font-size: 20pt; margin: 0 0 2mm; } .alt { color: #6b6b76; margin: 0 0 6mm; }
        .bilgi { display: grid; grid-template-columns: 1fr 1fr; gap: 2mm 8mm; margin-bottom: 6mm; font-size: 11pt; }
        .ozet { display: grid; grid-template-columns: repeat(4, 1fr); gap: 3mm; margin-bottom: 7mm; }
        .ozet div { border: 1px solid #ded8cb; border-radius: 3mm; padding: 3mm; font-size: 10pt; }
        .ozet b { display: block; font-size: 16pt; }
        table { width: 100%; border-collapse: collapse; font-size: 10.5pt; } th, td { border-bottom: 1px solid #ded8cb; padding: 2mm; text-align: left; }
        th { color: #6b6b76; } .imza { margin-top: 14mm; display: grid; grid-template-columns: 1fr 1fr; gap: 10mm; font-size: 10.5pt; }
        .imza div { border-top: 1px solid #9a9aa4; padding-top: 2mm; } .not { color: #6b6b76; font-size: 9pt; margin-top: 8mm; }
      </style></head><body>
      <h1>${this.oyun.ad} · Oturum raporu</h1>
      <p class="alt">Göster ve Öğren · TÜBİTAK 2204-B</p>
      <div class="bilgi">
        <div><b>Tarih:</b> ${tarih}</div><div><b>Öğrenci kodu:</b> ${d.ogrenci || '……………'}</div>
        <div><b>Seviye:</b> ${d.duzey} · ${duzey.ad}</div><div><b>Sayı aralığı:</b> ${duzey.altSinir ?? 1}–${d.enBuyuk}</div>
        <div><b>Öğrenme çıktısı:</b> ${duzey.cikti}</div><div><b>Soru sayısı:</b> ${o.soru ?? 0}</div>
      </div>
      <div class="ozet">
        <div><b>${o.yardimsiz ?? 0}</b>Yardımsız başardı</div><div><b>${o.yardimla ?? 0}</b>Yardımla yaptı</div>
        <div><b>${o.gelistirilmeli ?? 0}</b>Geliştirilmeli</div><div><b>${o.ortSure ?? '—'} sn</b>Ortalama süre</div>
      </div>
      <table><thead><tr><th>Soru</th><th>Doğru cevap</th><th>Gösterilen kart(lar)</th><th>İpucu</th><th>Süre (sn)</th><th>Durum</th></tr></thead>
        <tbody>${satirlar || '<tr><td colspan="6">Cevap yok.</td></tr>'}</tbody></table>
      <div class="imza"><div>Öğretmen gözlem notu</div><div>Öğretmen</div></div>
      <p class="not">Ölçek MEB Özel Eğitim Matematik Öğretim Programı izleme çizelgesine göredir. Öğrenci adı ve kamera görüntüsü kaydedilmez.</p>
      </body></html>`;
    // Gizli çerçevede yazdırma penceresi açılır; hedef olarak "PDF olarak kaydet" seçilir.
    const cerceve = document.createElement('iframe');
    cerceve.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0';
    document.body.appendChild(cerceve);
    cerceve.contentDocument.open();
    cerceve.contentDocument.write(html);
    cerceve.contentDocument.close();
    setTimeout(() => {
      cerceve.contentWindow.focus();
      cerceve.contentWindow.print();
      setTimeout(() => cerceve.remove(), 60000);
    }, 300);
  },
});

/* ---------- Oyunların ortak yardımcıları ---------- */
function rastgele(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}
function karistir(dizi) {
  const a = [...dizi];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** Herhangi bir türdeki kartın model kopyası (yardımda ve "Nasıl oynanır?"da gösterilir). */
function kartModelHTML(deger, tur = 'rakam') {
  if (tur === 'rakam') return modelKartHTML(deger);
  const kart = Kartlar.hepsi().find((k) => k.tur === tur && k.deger === deger);
  return kart ? `<div class="model-kart svg-kart">${kartOnYuzSVG(kart, { kodsuz: true, kenar: false })}</div>` : '';
}

/** Fiziksel kartın ön yüzünün sade bir kopyası: rakam + noktalar (model olarak gösterilir). */
function modelKartHTML(n) {
  let noktalar = '';
  for (let i = 0; i < n; i++) noktalar += '<i></i>';
  return `<div class="model-kart"><div class="model-rakam">${n}</div><div class="model-noktalar" style="--sutun:${Math.min(5, Math.max(1, n))}">${noktalar}</div></div>`;
}
