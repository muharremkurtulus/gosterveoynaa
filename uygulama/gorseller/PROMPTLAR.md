# Görsel promptları — ilk 3 oyun

Bu promptlar ChatGPT'de (görsel üretme) kullanılmak için hazırlandı. Prompt metinleri İngilizce,
çünkü görsel modelleri ayrıntılı kuralları İngilizcede daha tutarlı uyguluyor. Açıklamalar Türkçe.

## Nasıl kullanılır

1. **Tek bir sohbet aç.** Önce aşağıdaki **STİL KURALLARI** metnini yapıştır. Sonra görselleri
   **aynı sohbette, birer birer** iste. Böylece hepsi aynı çizim tarzında olur.
2. İlk görsel (elma) beğenilene kadar onu düzelt. Sonra diğerlerinde
   *"Same style as the apple."* diye hatırlat.
3. Her görseli **PNG** olarak indir, aşağıdaki **dosya adıyla** bu klasöre koy. Kod bu adlarla
   arayacak; yerleştirmeyi sonra ben yaparım.
4. Arka planı şeffaf olmayan bir nesne gelirse: *"Make the background fully transparent."* yaz.

## Uyulması gereken üç kural (neden önemli)

- **Arka planda sayılabilecek tekrar eden nesne olmasın.** Çocuk balık sayarken arka planda
  balık, yıldız, çiçek varsa onları da sayar. Bu, cevabı bozar ve ölçümü geçersiz kılar.
- **Görselde rakam, harf, yazı olmasın.** Sayılar kodla yazılıyor; resimdeki bir sayı karışıklık yaratır.
- **Aynı nesnenin her kopyası birebir aynı olsun.** "3 balık" sayılırken balıkların farklı
  görünmesi, çocuğun "bunlar aynı türden" sınıflamasını zorlaştırır.

---

## STİL KURALLARI (sohbetin başına bir kez yapıştır)

```
I am making a set of illustrations for a math learning game used on a tablet by children
(ages 7–14) with moderate to severe intellectual disabilities and autism. Please follow these
rules for EVERY image I ask for in this chat:

STYLE
- Flat 2D vector illustration, clean and professional, like a high-quality children's
  educational app. Simple rounded shapes, very little detail.
- Soft, friendly, calm. No visual noise: no patterns, no textures, no glitter, no sparkles,
  no motion lines, no decorative extras.
- Very subtle shading only (one soft lighter/darker tone per shape). No strong shadows,
  no 3D, no photorealism.
- Clear, recognizable silhouette: the object must be identifiable at a glance even when small.
- Consistent line style: either no outline, or one soft darker outline of the same color family.
  Keep the same choice for all images.

COLOR PALETTE (use these, soft but clearly distinct)
- red #E0574F, blue #3B8FD8, orange #E39A3B, yellow #F2C14E, green #5AA469,
  pink #E877A8, brown #7A5230, dark #2B2B33, cream #FBF0D9

CONTENT
- NO text, NO letters, NO numbers anywhere in the image.
- One single object per image, centered, front or side view, filling about 80% of the canvas.
- Objects have no faces (apple, ball, star, flower, hive). Animals (fish, bee) may have one
  simple dot eye; no mouth or exaggerated expression.
- Background: fully transparent PNG, unless I say "background".
- Square 1024×1024 unless I say otherwise.

Reply "Ready" and wait for my first request.
```

---

## Durum (6 Aralık 2026)

| Görsel | Durum |
|---|---|
| 6 nesne (elma, 2 balık, top, yıldız, çiçek) | **Oyunda.** Tek sayfa olarak geldi; `araclar/gorsel-hazirla.py` ayırdı, kırıntıları temizledi. |
| Akvaryum | **Oyunda.** Dıştaki mavi parlama kesilerek temizlendi. |
| Arka plan: krem duvar + masa (`say`) | **Oyunda** (Say ve Göster). |
| Arka plan: mavi duvar + raf (`akvaryum`) | **Oyunda** (Akvaryum). |
| Arı, kovan | **Oyunda.** İkinci deneme (`ham/ari-kovan-petek-2.png`) temiz geldi; beyaz zemin silindi. |
| Arka plan: çayır (`ari`) | **Oyunda** (Arıyı Kovana Götür). |
| Sepet | **İptal.** İlerleme göstergesi kaldırıldı. |

Ham dosyalar `gorseller/ham/` içinde. Tek sayfada birden çok nesne gelmesi sorun değil, ayırma
betiği halleder; tek şart **şeffaf arka plan ve parlama olmaması**.

## 2. TUR · Her oyun için 10 nesnelik A4 sayfası (7 Aralık 2026)

> **Durum:** Üç sayfa da geldi ve oyunlarda (`gorseller/nesne`, `gorseller/yol`, `gorseller/balik`).
> Ayırma: `python3 araclar/gorsel-hazirla.py --ikinci-tur`. Arı oyunu bu turla **Sayı Yolu** oldu
> (her soruda farklı karakter ve evi).

Amaç: her oyunda çeşitlilik (çocuğun ilgisi). Her prompt **tek bir A4 sayfası** üretir: beyaz zemin,
2 sütun × 5 satır, **her birinden yalnız bir tane** olmak üzere 10 farklı görsel. Ekranda kaç tane
görüneceğini (3 elma, 5 balık) kod ayarlar. Promptlarda sayı yazılmaz: "2 pear" iki armut çizdirir. Sayfaları ayırma betiği keser; **sıra önemli** (dosya adları sıraya göre verilir).

Her üç sayfa için aynı sohbette, önce STİL KURALLARI'nı yapıştır. Sonra bu ek kuralı yapıştır:

```
Extra rules for the A4 sheets:
- Portrait A4 sheet (1240×1754), plain pure white background (#FFFFFF), no shadows, no glow, no frame.
- Exactly 10 separate objects in a clean grid: 2 columns × 5 rows, all the same size, evenly spaced,
  with a wide white gap between them (objects must never touch each other or the edge).
- Draw exactly ONE of each item in my list (10 different items, 10 drawings in total). Never draw two of the same item.
- Place them left-to-right, top-to-bottom, in the order of my list.
- Every object has one closed, soft darker outline of its own color family (so it stays separate from the white background).
- No pure-white parts touching the outline; if a part is white (stripes, petals), keep it inside the outline.
- No text, no numbers, no labels. Same style as the apple from before.
```

### Sayfa 1 · Say ve Göster — 10 sayılacak nesne → `ham/nesneler-10.png`

Kitapta en çok sayılan türlerden (meyve, sebze, oyuncak, okul eşyası, doğa). Silüetleri birbirine benzemesin.

```
Sheet 1: ten different everyday objects, one of each:
- a red apple with a leaf
- a green pear
- a red strawberry
- an orange carrot with a green top
- a brown mushroom with a cream stem
- a red balloon with a short string
- a yellow ball with two curved stripes
- a small blue toy car (side view, facing left)
- a yellow pencil (diagonal)
- a purple butterfly (top view, no face)
```
Dosyalar: elma, armut, cilek, havuc, mantar, balon, top, araba, kalem, kelebek

### Sayfa 2 · Sayı Petekleri — 5 karakter + 5 hedef → `ham/yol-karakterleri.png`

Beyin fırtınası sonucu önerilen yön: her soruda farklı bir karakter kendi evine gider
(arı → kovan, kuş → yuva, kelebek → çiçek, tavşan → havuç, kurbağa → nilüfer yaprağı).
Karakterler **sağa** bakar (yol soldan sağa). Kurallar: tek nokta göz, ağız yok.

```
Sheet 2: ten different drawings, one of each: five small characters and five destinations.
Put each character in the left column and its destination next to it in the right column:
- a bee flying, facing right — next to it: a beehive (skep) with a dark round entrance
- a small bird flying, facing right — next to it: an empty bird's nest
- a butterfly flying, side view facing right — next to it: one big flower (front view, round petals)
- a rabbit hopping, side view facing right — next to it: one carrot lying down
- a green frog sitting, side view facing right — next to it: one round green lily pad seen from above
Animals: one simple dot eye, no mouth, no expression.
```
Dosyalar: ari, kovan, kus, yuva, kelebek-ucan, cicek-buyuk, tavsan, havuc-yatay, kurbaga, nilufer

### Sayfa 3 · Akvaryum — 10 farklı balık → `ham/baliklar-10.png`

Hepsi **sola** baksın, aynı boyda olsun (yüzme animasyonu ve gruplar için). Bir soruda en fazla
2 tür kullanılacak (kafa karışmasın); türler grupları ayırır, renkleri ayrıca değiştirmeyiz.

```
Sheet 3: ten different kinds of simple fish, one of each, all side view facing LEFT, same size,
one dot eye each, no mouth:
- an orange clownfish with white stripes (stripes inside the outline)
- a blue tang (blue with a yellow tail)
- a yellow round fish
- a red goldfish with a flowing tail
- a green fish with a pointed nose
- a purple fish with a rounded tail
- a pufferfish (round, light brown, small soft spikes)
- an angelfish (tall triangular body, yellow and black)
- a pink fish with a heart-shaped tail
- a striped blue-and-white fish
No bubbles, no water, no plants.
```
Dosyalar: palyaco, cerrah, sari, japon, yesil, mor, balon, melek, pembe, cizgili

## 3. TUR · Elma Ağacı, Şekil Avı, Pizzayı Tamamla (7 Aralık 2026)

> **Durum:** Üç sayfa geldi ve oyunlarda (`gorseller/agac`, `gorseller/sekil`, `gorseller/parca`).
> Ayırma: `python3 araclar/gorsel-hazirla.py --ucuncu-tur`. Yeşil meyveler (yeşil elma, incir) yeşil tacta
> seçilmediği için ağaçta kullanılmıyor; ağaçta kırmızı elma (nesne/elma.png) da var. Pizzanın yarım ve
> çeyreği bütünden kırpılarak çiziliyor (ölçek tam).

Yine aynı sohbette (ya da yeni sohbette önce STİL KURALLARI + 2. turdaki "Extra rules for the A4 sheets").
Her sayfada her nesneden **yalnız bir tane**; sıra yalnızca yerleşim sırası.
Elma Ağacı'nın arka planı için çayır görseli (`arkaplan/ari.jpg`) yeniden kullanılacak, yeni arka plan gerekmez.

### Sayfa 4 · Elma Ağacı (çıkarma) → `ham/agac-meyveler.png`

Ağaçta meyveler durur, bir kısmı sepete düşer: "Kaç kaldı?" Ağacın tacı boş olmalı (meyveleri kod koyar).

```
Sheet 4: ten different drawings, one of each:
- one big leafy fruit tree with a round green crown and a brown trunk, with NO fruit on it (the crown must be plain and empty)
- one empty woven wicker basket, front view, open top, no handle
- an orange
- a lemon
- a peach
- a purple plum
- a single red cherry with its stem (only one cherry)
- a green apple with a leaf
- a pomegranate
- a green fig
```
Dosyalar: agac, sepet, portakal, limon, seftali, erik, kiraz, yesil-elma, nar, incir

### Sayfa 5 · Şekil Avı → `ham/sekil-nesneler.png`

Günlük nesneler, şekli belirgin olacak biçimde tam karşıdan. Sırayla: 3 daire, 2 kare, 3 dikdörtgen, 2 üçgen.

```
Sheet 5: ten different everyday objects, one of each, each seen straight from the front so its basic shape is very clear:
- a round plate (seen from above)
- a round wall clock with only two hands and NO numbers or marks
- a round cookie
- a square window with four panes
- a square gift box with a ribbon (front view)
- a rectangular door
- a closed rectangular book with a plain cover (no title)
- a rectangular tablet with a blank dark screen
- a triangular slice of pizza
- a triangular camping tent (front view)
No text, letters or numbers anywhere.
```
Dosyalar: tabak, saat, kurabiye, pencere, hediye, kapi, kitap, tablet, pizza-dilim, cadir

### Sayfa 6 · Pizzayı Tamamla (bütün, yarım, çeyrek) → `ham/butun-yarim.png`

Yarım ve çeyrek, bütünle **aynı ölçekte** ve onun tam yarısı / tam çeyreği olmalı (yan yana konunca bütünü tamamlasın).
Kitapta pizza, meyve (elma, portakal) ve ekmekle çalışılıyor.

```
Sheet 6: ten different drawings, one of each. The halves and quarters must be drawn at exactly the same scale as their whole one:
the half is exactly one half (cut straight through the middle), the quarter is exactly one quarter (two straight cuts at a right angle).
- a whole round pizza seen from above (simple toppings, no tiny details)
- exactly one half of that same pizza
- exactly one quarter of that same pizza
- a whole orange
- an orange cut in half, showing the inside (one half only)
- a quarter of an orange, showing the inside (one quarter only)
- a whole red apple
- a red apple cut in half, showing the inside (one half only)
- a quarter of a red apple, showing the inside (one quarter only)
- an empty round wooden pizza board seen from above
```
Dosyalar: pizza-butun, pizza-yarim, pizza-ceyrek, portakal-butun, portakal-yarim, portakal-ceyrek, elma-butun, elma-yarim, elma-ceyrek, pizza-tahta

## 4. TUR · Arayüz karakterleri (6 Aralık 2026)

> **Durum:** Bekleniyor. Gelince: `ham/karakterler.png` olarak koy, ayırma `python3 araclar/gorsel-hazirla.py --dorduncu-tur`.
> Görseller gelene kadar arayüz eski önizlemelerle çalışıyor; dosyalar gelince kendiliğinden görünür.

Nerede kullanılacak:
- **seviye-1/2/3:** Her oyunun kurulum ekranında, SEVİYE 01/02/03 kartının üst kenarından bakan çocuk
  (şu an orada küçük elma/rakam önizlemesi var). Üç seviye = üç farklı çocuk.
- **ana-sol / ana-sag:** Ana sayfada başlığın iki yanında, kart gösteren çocuklar.
- **rehber:** Yardım penceresinde ve Nasıl oynanır kılavuzunda yol gösteren baykuş.

Yine STİL KURALLARI + 2. turdaki "Extra rules for the A4 sheets" ile; yalnız bu sayfada **6 görsel, 2 sütun × 3 satır**.
Hiçbir markaya, bilinen çizgi film karakterine ya da kurum maskotuna benzememeli; kartların üstü **boş** olmalı (kod ve rakamı biz koyuyoruz).

```
Sheet 7: six different original characters, one of each, in a 2 columns × 3 rows grid (not 10 this time).
Friendly, calm children of different looks (skin tones, hair), simple flat style, big kind eyes, gentle smile,
no exaggerated expressions. They must not resemble any existing cartoon, brand or mascot.
Any card a child holds is a plain blank white rectangle with a soft grey outline: nothing printed on it.

- a boy with round glasses PEEKING over an edge: only his head, shoulders and both hands are visible,
  his fingers gripping a horizontal edge; the drawing is cut off with a perfectly straight horizontal line under his hands
- a girl with short curly hair and a hair clip, PEEKING over an edge in exactly the same way (same size, straight bottom cut)
- a girl with a long ponytail, PEEKING over an edge in exactly the same way (same size, straight bottom cut)
- a full-body girl standing, holding up a blank white card with both hands in front of her chest, facing the viewer
- a full-body boy standing, waving with one hand and holding a blank white card at his side with the other
- a small round friendly owl standing, pointing to the side with one wing, like a guide (no glasses, no hat)
No text, letters or numbers anywhere.
```
Dosyalar: seviye-1, seviye-2, seviye-3, ana-sol, ana-sag, rehber

## Oyun 1 · Say ve Göster — sayılan nesneler

Bu nesneler ekranda 1 ile 10 arasında, yan yana ya da dağınık tekrar edilir. Küçükken de
tanınmaları gerekir.

| Dosya | Prompt |
|---|---|
| `nesne/elma.png` | `A single red apple with a short brown stem and one green leaf. Side view, upright.` |
| `nesne/balik-mavi.png` | `A single simple blue fish, side view facing left, rounded body, small tail fin, one dot eye. No scales pattern.` |
| `nesne/balik-turuncu.png` | `Exactly the same fish as the blue one, same shape and pose, only the color is orange #E39A3B.` |
| `nesne/top.png` | `A single round yellow ball with two simple white curved stripes. Front view.` |
| `nesne/yildiz.png` | `A single five-pointed yellow star with rounded tips. Front view, upright.` |
| `nesne/cicek.png` | `A single simple pink flower seen from the front: five round petals and a yellow center. No stem.` |

**Arka plan** — `arkaplan/say.png`
```
Background image, 1920×1080, landscape. A very calm, soft, low-contrast scene: a plain
light cream wall (#FBF0D9 family) and the edge of a light wooden table at the very bottom.
The whole center area must be empty and plain, because game items will be placed there.
Any detail only at the outer edges and very faint. Absolutely no objects that could be
counted: no apples, fruit, balls, stars, flowers, fish, toys, dots or repeated shapes.
No people, no animals, no text, no numbers. Keep important content away from the left
and right edges (it will be cropped to 4:3 on an iPad).
```

---

## Oyun 2 · Arıyı Kovana Götür

Peteklerin içindeki sayıları kod yazar; petek görselinde sayı olmamalı.

> **6 Aralık durumu:** İlk deneme (`ham/ari-kovan-petek.png`) **kullanılamadı**: arı ve kovanın
> etrafında turuncu-mavi **parlama (glow)** var ve bu parlama resme gömülü. Krem zemin üstünde
> kirli bir hale gibi görünür, temizlenemiyor. Aşağıdaki düzeltilmiş promptlarla yeniden üretilmeli.
> Petek altıgenini artık kod çiziyor (içindeki rakam daha net olsun diye), **petek üretmeye gerek yok**.
>
> Düzeltme cümlesi (stil kurallarından sonra, arıdan önce yapıştır):
> `Important: no glow, no outer light, no halo, no drop shadow around the object. The object sits on a fully transparent background; the pixels right next to its outline must be fully transparent.`

| Dosya | Prompt |
|---|---|
| `ari/ari.png` | `A single friendly bee flying, side view facing RIGHT. Round yellow body with two dark stripes, two light blue translucent wings, one dot eye, small stinger. Simple and cute, no mouth.` |
| `ari/kovan.png` | `A single traditional beehive (skep), front view: dome made of stacked rounded honey-yellow rings, small dark round entrance at the bottom. No bees.` |
| ~~`ari/petek.png`~~ | Gerek yok: petek kodla çiziliyor. |

**Arka plan** — `arkaplan/ari.png`
```
Background image, 1920×1080, landscape. A very calm, soft, pastel meadow: pale sky
taking most of the image, and gentle light-green rolling hills only along the bottom
quarter. The center must be empty and plain, because a horizontal path of honeycomb
cells will be placed there. No flowers, no bees, no insects, no trees, no clouds with
shapes, no repeated objects, no people, no text, no numbers. Low contrast so the game
items stand out. Keep important content away from the left and right edges (4:3 crop).
```

---

## Oyun 3 · Akvaryum

Balıklar `nesne/balik-mavi.png` ve `nesne/balik-turuncu.png` (Oyun 1'deki) olacak; ayrıca balık çizdirme.

| Dosya | Prompt |
|---|---|
| `akvaryum/akvaryum.png` | `A single empty rectangular glass aquarium, front view, wider than tall (about 3:2 canvas, 1536×1024). Thin light-blue glass edges, open top, pale blue water filling most of it, a thin strip of smooth sand at the bottom and one small green plant in a bottom corner. Absolutely no fish, no bubbles, no pebbles that could be counted. Transparent outside the aquarium.` |

**Arka plan** — `arkaplan/akvaryum.png`
```
Background image, 1920×1080, landscape. A very calm, soft room: plain light wall in a
pale blue-grey tone and a light wooden shelf line near the bottom. The center must be
empty and plain, because an aquarium and other game items will be placed there.
No fish, no aquarium, no plants, no shells, no bubbles, no repeated objects, no people,
no text, no numbers. Low contrast. Keep important content away from the left and right
edges (4:3 crop).
```

---

## Hazırsa: klasör düzeni

```
gorseller/
  nesne/     elma.png  balik-mavi.png  balik-turuncu.png  top.png  yildiz.png  cicek.png
  ari/       ari.png  kovan.png  petek.png
  akvaryum/  akvaryum.png
  arkaplan/  say.png  ari.png  akvaryum.png
```

Rapor notu: Görseller bir yapay zekâ aracıyla üretilirse bunu raporun yöntem/materyal kısmında
belirtmek doğru olur ("görseller … aracı ile üretilmiş, araştırmacılarca uyarlanmıştır").
