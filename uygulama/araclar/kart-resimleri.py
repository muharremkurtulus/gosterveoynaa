"""
Kart resimleri (PNG) üretir: telefona atıp ekrandan kameraya göstermek için.

Her resimde üstte kartın kodu (kameranın okuduğu yüz), altta kartın ne olduğu
(rakam ve noktalar) var. Ek kütüphane gerekmez.

Çalıştırma (proje klasöründe):
    python3 araclar/kart-resimleri.py
Resimler kaynaklar/kart-resimleri/ klasörüne yazılır.
"""
import json
import re
import struct
import zlib
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
CIKIS = KOK / "kaynaklar" / "kart-resimleri"

# --- Kart listesi ve sözlük, uygulamanın kullandığı dosyalardan okunur ---
kart_js = (KOK / "data" / "kartlar.js").read_text(encoding="utf-8")
KARTLAR = json.loads(re.search(r"KART_VERISI\s*=\s*(\{.*\});", kart_js, re.S).group(1))

sozluk_js = (KOK / "js" / "lib" / "aruco_4x4_1000.js").read_text(encoding="utf-8")
KODLAR = json.loads(re.search(r"codeList:\s*(\[\[.*?\]\])", sozluk_js, re.S).group(1))


def kod_bitleri(kod_no):
    """4x4 kodun 16 biti, satır satır. 1 = beyaz kutucuk."""
    b1, b2 = KODLAR[kod_no]
    bitler = format(b1, "08b") + format(b2, "08b")
    return [[bitler[y * 4 + x] == "1" for x in range(4)] for y in range(4)]


# --- Basit 5x7 rakam yazı tipi ---
RAKAM_FONT = {
    "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
    "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
    "2": ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
    "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
    "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
    "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
    "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
    "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
    "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
    "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
}

BEYAZ, SIYAH = (255, 255, 255), (0, 0, 0)
YAZI, MAVI, GRI = (43, 43, 51), (59, 125, 216), (200, 196, 186)


class Tuval:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.p = [[BEYAZ] * w for _ in range(h)]

    def kutu(self, x, y, w, h, renk):
        for yy in range(max(0, y), min(self.h, y + h)):
            satir = self.p[yy]
            for xx in range(max(0, x), min(self.w, x + w)):
                satir[xx] = renk

    def daire(self, cx, cy, r, renk):
        for yy in range(cy - r, cy + r + 1):
            for xx in range(cx - r, cx + r + 1):
                if (xx - cx) ** 2 + (yy - cy) ** 2 <= r * r:
                    self.p[yy][xx] = renk

    def yazi(self, metin, cx, y, olcek, renk):
        genislik = len(metin) * 6 * olcek - olcek
        x = cx - genislik // 2
        for harf in metin:
            for sy, satir in enumerate(RAKAM_FONT[harf]):
                for sx, b in enumerate(satir):
                    if b == "1":
                        self.kutu(x + sx * olcek, y + sy * olcek, olcek, olcek, renk)
            x += 6 * olcek

    def png(self, yol):
        ham = b"".join(b"\x00" + bytes(c for px in satir for c in px) for satir in self.p)
        def parca(tur, veri):
            return struct.pack(">I", len(veri)) + tur + veri + struct.pack(">I", zlib.crc32(tur + veri) & 0xFFFFFFFF)
        with open(yol, "wb") as f:
            f.write(b"\x89PNG\r\n\x1a\n")
            f.write(parca(b"IHDR", struct.pack(">IIBBBBB", self.w, self.h, 8, 2, 0, 0, 0)))
            f.write(parca(b"IDAT", zlib.compress(ham, 9)))
            f.write(parca(b"IEND", b""))


def kart_resmi(kod_no, kart):
    W, H = 1080, 1700
    t = Tuval(W, H)
    # Kod: 4 veri + 2 siyah çerçeve kutucuğu; etrafında 1 kutucuk beyaz boşluk
    hucre = 125
    kod_x = (W - 6 * hucre) // 2
    kod_y = 110
    t.kutu(kod_x, kod_y, 6 * hucre, 6 * hucre, SIYAH)
    for y, satir in enumerate(kod_bitleri(kod_no)):
        for x, beyaz in enumerate(satir):
            if beyaz:
                t.kutu(kod_x + (x + 1) * hucre, kod_y + (y + 1) * hucre, hucre, hucre, BEYAZ)
    # Ayırıcı çizgi ve kartın ne olduğu
    t.kutu(80, 990, W - 160, 4, GRI)
    if kart["tur"] == "rakam":
        t.yazi(str(kart["deger"]), W // 2, 1050, 40, YAZI)
        n = kart["deger"]
        for i in range(n):
            sira, sutun = divmod(i, 5)
            bu_sira = min(5, n - sira * 5)
            x = W // 2 - (bu_sira - 1) * 80 // 2 + sutun * 80
            t.daire(x, 1400 + sira * 80, 30, MAVI)
    return t


if __name__ == "__main__":
    CIKIS.mkdir(exist_ok=True)
    for kod_no, kart in sorted(KARTLAR.items(), key=lambda k: int(k[0])):
        ad = kart["ad"].translate(str.maketrans("çğıöşüİÇĞÖŞÜ", "cgiosuiCGOSU")).lower().replace(" ", "-")
        yol = CIKIS / f"kart-{int(kod_no):02d}-{ad}.png"
        kart_resmi(int(kod_no), kart).png(yol)
        print("yazıldı:", yol.name)
