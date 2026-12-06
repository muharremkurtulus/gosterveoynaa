"""
Yapay zekâ ile üretilen ham görselleri oyunlara hazırlar.

    gorseller/ham/nesneler-grid.png   → gorseller/nesne/{elma,balik-mavi,balik-turuncu,top,yildiz,cicek}.png
    gorseller/ham/akvaryum.png        → gorseller/akvaryum/akvaryum.png   (dıştaki mavi parlama silinir)
    gorseller/ham/ari-kovan-petek-2.png → gorseller/ari/{ari,kovan}.png   (beyaz arka plan silinir)
    gorseller/ham/arkaplan-*.png      → gorseller/arkaplan/{say,akvaryum,ari}.jpg  (1920×1080)

Yapılanlar:
  - Nesne sayfası 6 nesneye bölünür; kenarlardaki renkli kırıntılar (küçük lekeler) silinir.
  - Her nesne kare bir tuvale ortalanır, 512×512 kaydedilir (şeffaf arka plan).

Gerekenler: Pillow, NumPy, SciPy.   Çalıştırma (proje klasöründe):
    python3 araclar/gorsel-hazirla.py
"""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

KOK = Path(__file__).resolve().parent.parent
HAM = KOK / "gorseller" / "ham"
G = KOK / "gorseller"


def kirintilari_temizle(rgba, esik=128, min_alan=1500):
    """Alfa maskesindeki küçük lekeleri siler; büyük parçaları (nesneyi) tutar."""
    maske = rgba[..., 3] > esik
    etiket, n = ndimage.label(maske)
    alanlar = ndimage.sum(maske, etiket, range(1, n + 1))
    tut = np.zeros(n + 1, bool)
    tut[1:] = alanlar >= min_alan
    temiz = rgba.copy()
    temiz[..., 3] = np.where(tut[etiket], 255, 0).astype(np.uint8)
    # Kenarları yumuşat: orijinal yarı saydam kenar piksellerini koru
    kenar = ndimage.binary_dilation(tut[etiket], iterations=2) & ~tut[etiket] & (rgba[..., 3] > 40)
    temiz[..., 3][kenar] = rgba[..., 3][kenar] // 2
    return temiz


def kareye_yerlestir(rgba, boy=512, pay=0.06):
    ys, xs = np.nonzero(rgba[..., 3] > 0)
    kirp = rgba[ys.min(): ys.max() + 1, xs.min(): xs.max() + 1]
    h, w = kirp.shape[:2]
    kenar = int(max(h, w) * (1 + 2 * pay))
    tuval = np.zeros((kenar, kenar, 4), np.uint8)
    y0, x0 = (kenar - h) // 2, (kenar - w) // 2
    tuval[y0: y0 + h, x0: x0 + w] = kirp
    return Image.fromarray(tuval).resize((boy, boy), Image.LANCZOS)


def nesneleri_ayir():
    rgba = np.array(Image.open(HAM / "nesneler-grid.png").convert("RGBA"))
    rgba = kirintilari_temizle(rgba, min_alan=400)
    # Parçaları (sap, yaprak, gövde) birleştirmek için maskeyi genişletip grupla
    maske = rgba[..., 3] > 0
    genis = ndimage.binary_dilation(maske, iterations=25)
    etiket, n = ndimage.label(genis)
    alanlar = ndimage.sum(genis, etiket, range(1, n + 1))
    buyukler = sorted(range(1, n + 1), key=lambda i: -alanlar[i - 1])[:6]
    kutular = []
    for i in buyukler:
        ys, xs = np.nonzero(etiket == i)
        kutular.append((ys.mean(), xs.mean(), i))
    # Sırayla: satır satır, soldan sağa
    kutular.sort(key=lambda k: (round(k[0] / 300), k[1]))
    adlar = ["elma", "balik-mavi", "balik-turuncu", "top", "yildiz", "cicek"]
    (G / "nesne").mkdir(exist_ok=True)
    for ad, (_, _, i) in zip(adlar, kutular):
        parca = rgba.copy()
        parca[..., 3] = np.where(etiket == i, parca[..., 3], 0)
        kareye_yerlestir(parca).save(G / "nesne" / f"{ad}.png", optimize=True)
        print("nesne:", ad)


def akvaryumu_temizle():
    from PIL import ImageDraw
    rgba = Image.open(HAM / "akvaryum.png").convert("RGBA")
    # Dıştaki parlama camla aynı renkte olduğu için renge göre ayrılamıyor.
    # Camın dış çizgisi piksel ölçümüyle bulundu; akvaryumun şekli (önü dikdörtgen,
    # üstü açık kenar) bu köşelerle çizilip dışı şeffaf yapılır.
    kose = [(59, 894), (59, 238), (118, 157), (1418, 157), (1477, 238), (1477, 894)]
    maske = Image.new("L", rgba.size, 0)
    ImageDraw.Draw(maske).polygon(kose, fill=255)
    rgba.putalpha(maske)
    sonuc = np.array(rgba.crop(maske.getbbox()))
    (G / "akvaryum").mkdir(exist_ok=True)
    Image.fromarray(sonuc).save(G / "akvaryum" / "akvaryum.png", optimize=True)
    print("akvaryum:", sonuc.shape[1], "x", sonuc.shape[0])


def beyaz_zemini_sil(rgb):
    """Kenara bağlı beyaz zemini şeffaf yapar; nesnenin içindeki açık renkler korunur."""
    a = np.asarray(rgb).astype(np.int16)
    beyazlik = a.min(-1)                      # 255'e yakınsa beyaza yakın
    zemin_aday = beyazlik > 232
    etiket, _ = ndimage.label(zemin_aday)
    kenar_etiketleri = np.unique(np.concatenate([etiket[0], etiket[-1], etiket[:, 0], etiket[:, -1]]))
    zemin = np.isin(etiket, kenar_etiketleri[kenar_etiketleri > 0])
    alfa = np.where(zemin, 0, 255).astype(np.uint8)
    # Kenar yumuşatma: zemine komşu açık pikseller beyazlığına göre yarı saydam
    komsu = ndimage.binary_dilation(zemin, iterations=2) & ~zemin
    yumusak = np.clip((255 - beyazlik) * 255 // 60, 0, 255).astype(np.uint8)
    alfa[komsu] = np.minimum(alfa[komsu], yumusak[komsu])
    return np.dstack([np.asarray(rgb), alfa])


def ari_ayir():
    rgba = beyaz_zemini_sil(Image.open(HAM / "ari-kovan-petek-2.png").convert("RGB"))
    maske = rgba[..., 3] > 0
    genis = ndimage.binary_dilation(maske, iterations=8)
    etiket, n = ndimage.label(genis)
    alanlar = ndimage.sum(genis, etiket, range(1, n + 1))
    buyukler = sorted(range(1, n + 1), key=lambda i: -alanlar[i - 1])[:3]
    buyukler.sort(key=lambda i: np.nonzero(etiket == i)[0].mean())   # yukarıdan aşağı
    (G / "ari").mkdir(exist_ok=True)
    for ad, i in zip(["ari", "kovan", "petek"], buyukler):
        parca = rgba.copy()
        parca[..., 3] = np.where(etiket == i, parca[..., 3], 0)
        kareye_yerlestir(parca).save(G / "ari" / f"{ad}.png", optimize=True)
        print("arı:", ad)


def sayfa_ayir(ham_ad, klasor, adlar, birlestir=8):
    """Beyaz zeminli 2 sütun × 5 satır A4 sayfasını sıraya göre ayrı görsellere böler."""
    rgba = beyaz_zemini_sil(Image.open(HAM / ham_ad).convert("RGB"))
    maske = rgba[..., 3] > 0
    genis = ndimage.binary_dilation(maske, iterations=birlestir)
    etiket, n = ndimage.label(genis)
    alanlar = ndimage.sum(genis, etiket, range(1, n + 1))
    buyukler = sorted(range(1, n + 1), key=lambda i: -alanlar[i - 1])[:len(adlar)]
    satir_boyu = rgba.shape[0] / 5
    def sira(i):
        ys, xs = np.nonzero(etiket == i)
        return (int(ys.mean() // satir_boyu), xs.mean())
    buyukler.sort(key=sira)
    (G / klasor).mkdir(parents=True, exist_ok=True)
    for ad, i in zip(adlar, buyukler):
        parca = rgba.copy()
        parca[..., 3] = np.where(etiket == i, parca[..., 3], 0)
        kareye_yerlestir(parca).save(G / klasor / f"{ad}.png", optimize=True)
    print(f"{klasor}: {len(adlar)} görsel ({ham_ad})")


def ikinci_tur():
    """7 Aralık: her oyun için 10'ar görsellik sayfalar (PROMPTLAR.md, 2. tur)."""
    sayfa_ayir("nesneler-10.png", "nesne", ["elma", "armut", "cilek", "havuc", "mantar", "balon", "top", "araba", "kalem", "kelebek"])
    sayfa_ayir("yol-karakterleri.png", "yol", ["ari", "kovan", "kus", "yuva", "kelebek", "cicek", "tavsan", "havuc", "kurbaga", "nilufer"])
    sayfa_ayir("baliklar-10.png", "balik", ["palyaco", "cerrah", "sari", "japon", "yesil", "mor", "balon", "melek", "pembe", "cizgili"])


def ucuncu_tur():
    """7 Aralık: Elma Ağacı, Şekil Avı, Pizzayı Tamamla sayfaları (PROMPTLAR.md, 3. tur)."""
    sayfa_ayir("agac-meyveler.png", "agac", ["agac", "sepet", "portakal", "limon", "seftali", "erik", "kiraz", "yesil-elma", "nar", "incir"])
    sayfa_ayir("sekil-nesneler.png", "sekil", ["tabak", "saat", "kurabiye", "pencere", "hediye", "kapi", "kitap", "tablet", "pizza-dilim", "cadir"])
    sayfa_ayir("butun-yarim.png", "parca", ["pizza-butun", "pizza-yarim", "pizza-ceyrek", "portakal-butun", "portakal-yarim", "portakal-ceyrek", "elma-butun", "elma-yarim", "elma-ceyrek", "pizza-tahta"])


def dorduncu_tur():
    """Arayüz karakterleri (PROMPTLAR.md, 4. tur): seviye kartlarından bakan çocuklar, ana sayfa, rehber baykuş."""
    sayfa_ayir("karakterler.png", "karakter", ["seviye-1", "seviye-2", "seviye-3", "ana-sol", "ana-sag", "rehber"])


def arkaplanlar():
    (G / "arkaplan").mkdir(exist_ok=True)
    for ham, ad in [("arkaplan-krem-masa.png", "say"), ("arkaplan-mavi-raf.png", "akvaryum"), ("arkaplan-cayir.png", "ari")]:
        im = Image.open(HAM / ham).convert("RGB").resize((1920, 1080), Image.LANCZOS)
        im.save(G / "arkaplan" / f"{ad}.jpg", quality=88, optimize=True)
        print("arka plan:", ad)


if __name__ == "__main__":
    import sys
    if "--dorduncu-tur" in sys.argv:
        dorduncu_tur()
        raise SystemExit
    if "--ucuncu-tur" in sys.argv:
        ucuncu_tur()
        raise SystemExit
    if "--ikinci-tur" in sys.argv:
        ikinci_tur()
        raise SystemExit
    nesneleri_ayir()
    akvaryumu_temizle()
    ari_ayir()
    arkaplanlar()
