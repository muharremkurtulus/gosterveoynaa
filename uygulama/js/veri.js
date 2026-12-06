/*
  Veri kaydı (araştırmanın verisi)
  --------------------------------
  Tüm kayıtlar bu bilgisayarın tarayıcısında, IndexedDB içinde saklanır.
  İnternete / buluta hiçbir şey gönderilmez. Öğrenci adı ve görüntü kaydedilmez.

  İki tür kayıt var:
    cevaplar : Oyunun kendi kaydettiği her cevap (bir soruda birden fazla deneme olabilir).
    elle     : Öğretmenin elle girdiği oturum sonuçları (örn. materyalsiz "başlama düzeyi" ölçümü).

  ÖNEMLİ: Tarayıcı verileri adrese göre ayırır. Oyunu hep aynı adresten açın
  (örn. http://localhost:8000). Başka adresten açılırsa kayıtlar orada görünmez.
*/
const OGRENCILER = ['Ö1', 'Ö2', 'Ö3', 'Ö4', 'Ö5', 'Ö6'];

/* Her öğrenci koduna bir hayvan simgesi: öğretmen kodu ezberlemeden doğru öğrenciyi seçsin.
   Öğrencinin adı programa hiç girmez; "Ö1 = kim" listesi öğretmenin kâğıdında durur. */
const OGRENCI_SIMGELERI = { 'Ö1': '🐱', 'Ö2': '🐦', 'Ö3': '🐶', 'Ö4': '🐟', 'Ö5': '🐰', 'Ö6': '🐢' };
const ogrenciEtiketi = (kod) => `${OGRENCI_SIMGELERI[kod] || ''} ${kod}`.trim();

const ASAMALAR = {
  baslama: 'Başlama düzeyi',
  uygulama: 'Uygulama',
  izleme: 'İzleme',
  deneme: 'Deneme',
};

const OYUN_ADLARI = {
  say: 'Say ve Göster',
  ari: 'Sayı Yolu',
  akvaryum: 'Akvaryum',
  agac: 'Elma Ağacı',
  pizza: 'Pizzayı Tamamla',
  sekil: 'Şekil Avı',
  toplama: 'Toplama',
};

const Veri = {
  _db: null,

  ac() {
    if (this._db) return Promise.resolve(this._db);
    return new Promise((tamam, hata) => {
      const istek = indexedDB.open('goster-ve-ogren', 1);
      istek.onupgradeneeded = () => {
        const db = istek.result;
        const cevaplar = db.createObjectStore('cevaplar', { keyPath: 'uid' });
        cevaplar.createIndex('oturumId', 'oturumId');
        db.createObjectStore('elle', { keyPath: 'uid' });
      };
      istek.onsuccess = () => {
        this._db = istek.result;
        // Tarayıcıdan, yer açmak için verileri silmemesini iste
        if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
        tamam(this._db);
      };
      istek.onerror = () => hata(istek.error);
    });
  },

  async _islem(depo, tur, is) {
    const db = await this.ac();
    return new Promise((tamam, hata) => {
      const tx = db.transaction(depo, tur);
      const sonuc = is(tx.objectStore(depo));
      tx.oncomplete = () => tamam(sonuc && 'result' in sonuc ? sonuc.result : undefined);
      tx.onerror = () => hata(tx.error);
    });
  },

  yeniKimlik() {
    return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  },

  /** Bir kaydı ekler (yoksa uid verir). */
  ekle(depo, kayit) {
    const k = { uid: this.yeniKimlik(), ...kayit };
    return this._islem(depo, 'readwrite', (s) => s.put(k)).then(() => k);
  },

  hepsi(depo) {
    return this._islem(depo, 'readonly', (s) => s.getAll());
  },

  sil(depo, uid) {
    return this._islem(depo, 'readwrite', (s) => s.delete(uid));
  },

  /** Yanlış öğrenciye kaydedilmiş bir oturumu doğru öğrenciye taşır. */
  async oturumOgrencisiniDegistir(oturumId, kaynak, yeniOgrenci) {
    if (kaynak === 'elle') {
      const k = (await this.hepsi('elle')).find((x) => x.uid === oturumId);
      if (k) await this._islem('elle', 'readwrite', (s) => s.put({ ...k, ogrenci: yeniOgrenci }));
      return;
    }
    const kayitlar = (await this.hepsi('cevaplar')).filter((k) => k.oturumId === oturumId);
    await this._islem('cevaplar', 'readwrite', (s) => kayitlar.forEach((k) => s.put({ ...k, ogrenci: yeniOgrenci })));
  },

  async oturumuSil(oturumId) {
    const kayitlar = (await this.hepsi('cevaplar')).filter((k) => k.oturumId === oturumId);
    await this._islem('cevaplar', 'readwrite', (s) => kayitlar.forEach((k) => s.delete(k.uid)));
  },

  /** Yedek: tüm veriyi tek bir JSON nesnesi olarak verir. */
  async yedek() {
    return {
      uygulama: 'goster-ve-ogren',
      surum: 1,
      tarih: new Date().toISOString(),
      cevaplar: await this.hepsi('cevaplar'),
      elle: await this.hepsi('elle'),
    };
  },

  /** Yedekten yükler. Aynı kayıt (uid) zaten varsa üstüne yazar, kopya oluşmaz. */
  async yedektenYukle(veri) {
    if (!veri || veri.uygulama !== 'goster-ve-ogren') throw new Error('Bu dosya bir Göster ve Öğren yedeği değil.');
    await this._islem('cevaplar', 'readwrite', (s) => (veri.cevaplar || []).forEach((k) => s.put(k)));
    await this._islem('elle', 'readwrite', (s) => (veri.elle || []).forEach((k) => s.put(k)));
    return { cevap: (veri.cevaplar || []).length, elle: (veri.elle || []).length };
  },
};

/**
 * Cevap kayıtlarını oturumlara toplar ve elle girilen oturumlarla birleştirir.
 * Her oturum: { oturumId, ogrenci, oyun, asama, duzey, tarih, soruSayisi,
 *               ilkDenemedeDogru, sonundaDogru, ipucu, ortSureSn, yuzde, kaynak }
 * yuzde = ilk denemede doğru / soru sayısı × 100 (grafikte bu çizilir)
 */
function oturumlariHesapla(cevaplar, elle) {
  const gruplar = {};
  for (const k of cevaplar) (gruplar[k.oturumId] ||= []).push(k);

  const oturumlar = Object.values(gruplar).map((liste) => {
    liste.sort((a, b) => a.tarih.localeCompare(b.tarih));
    const sorular = {};
    for (const k of liste) (sorular[k.soruNo] ||= []).push(k);
    const s = Object.values(sorular);
    const ilk = s.filter((d) => d[0].dogru === 1).length;
    const dogrular = liste.filter((k) => k.dogru === 1);
    const ilkKayit = liste[0];
    return {
      oturumId: ilkKayit.oturumId,
      ogrenci: ilkKayit.ogrenci,
      oyun: ilkKayit.oyun,
      asama: ilkKayit.asama || 'deneme',
      duzey: ilkKayit.duzey,
      tarih: ilkKayit.tarih,
      soruSayisi: s.length,
      ilkDenemedeDogru: ilk,
      sonundaDogru: s.filter((d) => d.some((k) => k.dogru === 1)).length,
      ipucu: s.reduce((t, d) => t + Math.max(...d.map((k) => k.ipucuSayisi)), 0),
      ortSureSn: dogrular.length ? +(dogrular.reduce((t, k) => t + Number(k.sureSn), 0) / dogrular.length).toFixed(1) : null,
      yuzde: s.length ? Math.round((ilk / s.length) * 100) : 0,
      kaynak: 'oyun',
    };
  });

  for (const e of elle) {
    oturumlar.push({
      oturumId: e.uid,
      ogrenci: e.ogrenci,
      oyun: e.oyun,
      asama: e.asama,
      duzey: e.duzey ?? '',
      tarih: e.tarih,
      soruSayisi: e.soruSayisi,
      ilkDenemedeDogru: e.dogru,
      sonundaDogru: e.dogru,
      ipucu: null,
      ortSureSn: null,
      yuzde: e.soruSayisi ? Math.round((e.dogru / e.soruSayisi) * 100) : 0,
      kaynak: 'elle',
      not: e.not || '',
    });
  }

  return oturumlar.sort((a, b) => a.tarih.localeCompare(b.tarih));
}
