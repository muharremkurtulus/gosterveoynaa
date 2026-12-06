/*
  Tüm kartların kaydı. Anahtar = kartın arkasındaki ArUco kod numarası.
  Kod 40–43 mesafe testine ayrıldı.
  0–10 rakam, 21–24 şekil (Şekil Avı), 25–27 bütün/yarım/çeyrek (Pizzayı Tamamla).

  Not: Bu liste .json yerine .js dosyasında duruyor. Böylece sayfalar sunucu
  olmadan (dosyaya çift tıklanarak) açıldığında da kartlar yüklenebiliyor.
*/
const KART_VERISI = {
  "0": {
    "tur": "rakam",
    "deger": 0,
    "ad": "Sıfır"
  },
  "1": {
    "tur": "rakam",
    "deger": 1,
    "ad": "Bir"
  },
  "2": {
    "tur": "rakam",
    "deger": 2,
    "ad": "İki"
  },
  "3": {
    "tur": "rakam",
    "deger": 3,
    "ad": "Üç"
  },
  "4": {
    "tur": "rakam",
    "deger": 4,
    "ad": "Dört"
  },
  "5": {
    "tur": "rakam",
    "deger": 5,
    "ad": "Beş"
  },
  "6": {
    "tur": "rakam",
    "deger": 6,
    "ad": "Altı"
  },
  "7": {
    "tur": "rakam",
    "deger": 7,
    "ad": "Yedi"
  },
  "8": {
    "tur": "rakam",
    "deger": 8,
    "ad": "Sekiz"
  },
  "9": {
    "tur": "rakam",
    "deger": 9,
    "ad": "Dokuz"
  },
  "10": {
    "tur": "rakam",
    "deger": 10,
    "ad": "On"
  },
  "21": { "tur": "sekil", "deger": "daire", "ad": "Daire" },
  "22": { "tur": "sekil", "deger": "kare", "ad": "Kare" },
  "23": { "tur": "sekil", "deger": "dikdortgen", "ad": "Dikdörtgen" },
  "24": { "tur": "sekil", "deger": "ucgen", "ad": "Üçgen" },
  "25": { "tur": "parca", "deger": "pizza-butun", "ad": "Bütün pizza", "etiket": "bütün" },
  "26": { "tur": "parca", "deger": "pizza-yarim", "ad": "Yarım pizza", "etiket": "yarım" },
  "27": { "tur": "parca", "deger": "pizza-ceyrek", "ad": "Çeyrek pizza", "etiket": "çeyrek" },
  "28": { "tur": "parca", "deger": "portakal-butun", "ad": "Bütün portakal", "etiket": "bütün" },
  "29": { "tur": "parca", "deger": "portakal-yarim", "ad": "Yarım portakal", "etiket": "yarım" },
  "30": { "tur": "parca", "deger": "portakal-ceyrek", "ad": "Çeyrek portakal", "etiket": "çeyrek" },
  "31": { "tur": "parca", "deger": "elma-butun", "ad": "Bütün elma", "etiket": "bütün" },
  "32": { "tur": "parca", "deger": "elma-yarim", "ad": "Yarım elma", "etiket": "yarım" },
  "33": { "tur": "parca", "deger": "elma-ceyrek", "ad": "Çeyrek elma", "etiket": "çeyrek" }
};
