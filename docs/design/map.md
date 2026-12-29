# The map of the missions

The 450 lessons of the course lie on one road: through Uzbekistan, and from the level B2 on through other countries. The
map only shows the course. Which lesson is open, what it gives and what a mistake costs is decided elsewhere
(`src/lib/coursePlace.ts`, `src/lib/hearts.ts`, the server), and nothing about the map is stored.

## The journey

The units of A1, A2 and B1 lie in Uzbekistan, four of them (20 lessons) in every region. The regions are the 12 regions of
the country, Qoraqalpog'iston and the city of Tashkent. Tashkent stands at the beginning and, as it is today, at the end.
Neighbours follow each other as far as one road allows.

| Units | Level | Region | First landmark | Second landmark | Third landmark | Fourth landmark |
| --- | --- | --- | --- | --- | --- | --- |
| 1–4 | A1 | Toshkent | Hazrati Imom majmuasi | Chorsu bozori | Minor masjidi | Navoiy teatri |
| 5–8 | A1 | Toshkent viloyati | Chorvoq suv ombori | Chimyon tog'lari | Parkent: Quyosh pechi | Amirsoy tog' kurorti |
| 9–12 | A1 | Namangan | Mulla Qirg'iz madrasasi | Gullar festivali | Axsikent qadimgi shahri | Qamchiq tunneli |
| 13–16 | A1 | Andijon | Jome majmuasi | Bog'ishamol: Bobur bog'i | Asaka: avtomobil zavodi | Marhamat: Mingtepa |
| 17–20 | A1 | Farg'ona | Qo'qon: Xudoyorxon saroyi | Rishton kulolchiligi | Marg'ilon: ipak va atlas | Shohimardon: Ko'lqubbon |
| 21–24 | A2 | Sirdaryo | Mirzacho'l paxtazorlari | Sirdaryo daryosi | Yog'ochli sardoba | Shirin: issiqlik elektr stansiyasi |
| 25–28 | A2 | Jizzax | Zomin milliy bog'i | Zomin: osma ko'prik | Aydarko'l va o'tovlar | Temur darvozasi |
| 29–32 | A2 | Samarqand | Registon maydoni | Go'ri Amir maqbarasi | Ulug'bek rasadxonasi | Shohi Zinda |
| 33–36 | A2 | Qashqadaryo | Shahrisabz: Oqsaroy | Shahrisabz: Ko'k gumbaz | Qarshi: qadimiy ko'prik | Maydanak rasadxonasi |
| 37–40 | A2 | Surxondaryo | Termiz: Hakim at-Termiziy | Termiz: Fayoztepa | Jarqo'rg'on minorasi | Sangardak sharsharasi |
| 41–44 | B1 | Navoiy | Raboti Malik karvonsaroyi | Nurota: Chashma | Sarmishsoy qoyalari | Muruntov oltin koni |
| 45–48 | B1 | Buxoro | Minorai Kalon | Chor Minor | Toqi Zargaron | Ark qal'asi |
| 49–52 | B1 | Xorazm | Xiva: Kalta Minor | Xiva: Ichan qal'a | Xiva: Toshhovli saroyi | Xiva: Pahlavon Mahmud maqbarasi |
| 53–56 | B1 | Qoraqalpog'iston | Mo'ynoq: kemalar | Ayozqal'a | Chilpiq qal'asi | Nukus: Savitskiy muzeyi |
| 57–60 | B1 | Bugungi Toshkent | Toshkent teleminorasi | Toshkent City | Magic City | Toshkent aeroporti |

From the airport of Tashkent the journey goes on abroad. The units of B2 and C1 lie in ten countries or parts of countries,
three of them (15 lessons) in each, from Dubai to the west and around the world to Sydney.

| Units | Level | Region | First landmark | Second landmark | Third landmark |
| --- | --- | --- | --- | --- | --- |
| 61–63 | B2 | Arab Amirliklari | Dubay: Burj Xalifa | Dubay: shamol minoralari | Abu-Dabi: Shayx Zoyid masjidi |
| 64–66 | B2 | Misr | Giza ehromlari va Sfinks | Luksor: Karnak ibodatxonasi | Nil daryosi |
| 67–69 | B2 | Turkiya | Istanbul: Ko'k masjid | Istanbul: Galata minorasi | Kappadokiya: havo sharlari |
| 70–72 | B2 | Italiya | Rim: Kolizey | Piza minorasi | Venetsiya: Rialto ko'prigi |
| 73–75 | B2 | Fransiya | Parij: Eyfel minorasi | Parij: Zafar arki | Mon-Sen-Mishel |
| 76–78 | C1 | Angliya | London: Big Ben | London: Tauer ko'prigi | Stounhenj |
| 79–81 | C1 | Shotlandiya | Edinburg qal'asi | Lox-Ness ko'li | Glenfinnan ko'prigi |
| 82–84 | C1 | AQSh sharqi | Nyu-York: Ozodlik haykali | Nyu-York: Empayr-Steyt-Bilding | Vashington: Kapitoliy |
| 85–87 | C1 | AQSh g'arbi | Katta kanyon | Sekvoya milliy bog'i | San-Fransisko: Oltin Darvoza |
| 88–90 | C1 | Avstraliya | Uluru qoyasi | Katta to'siq rifi | Sidney opera teatri |

These are the places of the units in the course. The picture of a unit has the *number* of the unit instead
(`Unit.number`), which never changes. The third units of the regions came later and have the numbers 31 to 45, and the
fourth ones the numbers 46 to 60. So the third part of the road is `31.webp`, and the fourth one is `46.webp`. The units
abroad have the numbers 61 to 90.

## Where every landmark stands

| Landmark | Place | Source |
| --- | --- | --- |
| Hazrati Imom: two domes, two minarets of about 53 m | Tashkent, Olmazor district | [advantour.com](https://www.advantour.com/uzbekistan/tashkent/khast-imam.htm) |
| Chorsu bazaar: one great dome and seven small ones | Tashkent | [tashkent.uz](https://sergeli.tashkent.uz/en/city/interesting-places/103) |
| Charvak reservoir, Chimgan mountains | Tashkent Region, Bostanlyk district | [aaa.com](https://www.aaa.com/tripcanvas/thing-to-do/tashkent-chimgan-mountains-charvak-reservoir-and-amirsoy-resort-423864P26) |
| Mulla Kirgiz madrasa, 1910 | Namangan | [eurasia.travel](https://eurasia.travel/uzbekistan/namangan/mullo-kirgiz-madrasah/) |
| Flower festival in Babur park, since 1961 | Namangan | [wikipedia](https://en.wikipedia.org/wiki/Flower_Festival_in_Uzbekistan) |
| Jome complex, 1883–1890, minaret of 32 m | Andijan | [wikipedia](https://en.wikipedia.org/wiki/Andijan_Jame_Mosque_Complex) |
| Babur park on the hill Bog'ishamol, with his symbolic tomb and a ropeway | near Andijan | [advantour.com](https://www.advantour.com/uzbekistan/andijan/bobur-park.htm) |
| Palace of Khudayar Khan, four minarets | Kokand, Fergana Region | [wikipedia](https://en.wikipedia.org/wiki/Palace_of_Khud%C3%A1y%C3%A1r_Kh%C3%A1n) |
| Potteries of Rishton | Fergana Region | [advantour.com](https://www.advantour.com/uzbekistan/fergana-valley/rishtan.htm) |
| Cotton of Mirzacho'l, the river Syr Darya | Sirdaryo Region | [wikipedia](https://en.wikipedia.org/wiki/Sirdaryo_Region), [gov.uz](https://gov.uz/oz/sirdaryo/pages/about) |
| Zaamin national park, hanging bridge of about 300 m | Jizzakh Region | [gov.uz](https://gov.uz/en/eco/news/view/22809), [euronews.com](https://www.euronews.com/travel/2025/06/10/hiking-heritage-and-highland-air-discovering-jizzakh-and-zaamin-national-park-in-uzbekista) |
| Registan, Gur-e Amir | Samarkand | not looked up, generally known |
| Ak-Saray palace, Kok Gumbaz mosque | Shahrisabz, Kashkadarya Region | [worldheritagesite.org](https://www.worldheritagesite.org/list/id/885) |
| Hakim at-Termizi, Fayaztepa | Termez, Surkhandarya Region | [wikivoyage](https://en.wikivoyage.org/wiki/Termez), [uzbekistan.travel](https://uzbekistan.travel/en/o/mausoleum-of-al-khakim-at-termizi) |
| Rabati Malik caravanserai with its sardoba | near Navoi | [advantour.com](https://www.advantour.com/us/uzbekistan/navoi/rabat-i-malik.htm) |
| Chashma spring and the fortress Nur | Nurota, Navoiy Region | [uzbekistan.travel](https://uzbekistan.travel/en/o/chashma-complex) |
| Kalon minaret, Chor Minor | Bukhara | [eurasia.travel](https://eurasia.travel/uzbekistan/bukhara/poi-kalyan-ensemble/) |
| Kalta Minor, Islam Khoja, Itchan Kala | Khiva, Khorezm Region | [uzbekistan.travel](https://uzbekistan.travel/en/o/islam-khoja-minaret-khiva), [orexca.com](https://www.orexca.com/uzbekistan/khiva/kalta_minor.htm) |
| Ships of Moynaq, fortress Ayaz-Kala | Karakalpakstan | [eurasia.travel](https://eurasia.travel/aral-vanishing-sea/), [visitsilkroad.org](https://visitsilkroad.org/destination/uzbekistan/karakalpakstan/) |
| Television tower, 375 m on three supports | Tashkent | [wikipedia](https://en.wikipedia.org/wiki/Tashkent_Tower) |
| Tashkent City | Tashkent | not looked up, generally known |
| Minor mosque: white marble, a turquoise dome, two minarets, by the canal Ankhor | Tashkent | [advantour.com](https://www.advantour.com/uzbekistan/tashkent/minor-mosque.htm) |
| Solar furnace: a wall of mirrors on a hill, 62 mirrors before it | Parkent district, Tashkent Region | [wikipedia](https://en.wikipedia.org/wiki/Solar_furnace_of_Uzbekistan) |
| Excavations of the old town Akhsikent | Namangan Region | [eurasia.travel](https://eurasia.travel/uzbekistan/namangan/ahsikent/) |
| Car factory of Asaka | Andijan Region | [uzavtosanoat.uz](https://uzavtosanoat.uz/en/company/ao-uzauto-motors) |
| Silk and *atlas* of Margilan | Fergana Region | [advantour.com](https://www.advantour.com/uzbekistan/margilan/silk-factory.htm) |
| Sardoba of Yog'ochli: a well under a round dome | Sirdaryo Region | [wikipedia](https://en.wikipedia.org/wiki/Og%CA%BBoch_Sardoba) |
| Lake Aydarkul with yurts on its shore | Jizzakh and Navoiy Regions | [orexca.com](https://www.orexca.com/uzbekistan/aydarkul_lake.htm) |
| Observatory of Ulugh Beg | Samarkand | not looked up, generally known |
| Old brick bridge of Karshi over the Kashkadarya | Kashkadarya Region | [wikipedia](https://en.wikipedia.org/wiki/Qarshi_Bridge) |
| Minaret of Jarkurgan with its pleated shaft | Surkhandarya Region | [wikipedia](https://en.wikipedia.org/wiki/Jarkurgan_minaret) |
| Rock pictures of Sarmishsay | Navoiy Region | [wikipedia](https://en.wikipedia.org/wiki/Sarmishsay) |
| Trading dome Toki Zargaron | Bukhara | [orexca.com](https://www.orexca.com/uzbekistan/bukhara/trading_domes.htm) |
| Palace Tash Khauli | Khiva, Khorezm Region | not looked up, generally known |
| Round fortress Chilpik on its hill | Karakalpakstan | [unesco.org](https://whc.unesco.org/fr/listesindicatives/6902/) |
| Magic City | Tashkent | [advantour.com](https://www.advantour.com/uzbekistan/tashkent/magic-city.htm) |
| Navoi theater, 1942–1947, with a fountain like a boll of cotton | Tashkent | [wikipedia](https://en.wikipedia.org/wiki/Navoi_Theater), [tashkent.uz](https://tashkent.uz/en/city/interesting-places/62) |
| Mountain resort Amirsoy with its ropeway | Tashkent Region | [wikipedia](https://en.wikipedia.org/wiki/Amirsoy_Mountain_Resort), [amirsoy.com](https://www.amirsoy.com/en/about-us) |
| Railway tunnel of Kamchik, 19.2 km, 2016 | on the way to the Fergana valley, Namangan Region | [wikipedia](https://en.wikipedia.org/wiki/Kamchiq_Tunnel) |
| Mingtepa, the old town Ershi, known for its horses | Marhamat, Andijan Region | [uzbekistan.travel](https://uzbekistan.travel/en/o/the-ancient-settlement-of-mingtepa), [visitsilkroad.org](https://visitsilkroad.org/destination/remains-of-the-settlement-of-ershi-mingtepa/) |
| Mountain lake Kurbankul | Shohimardon, Fergana Region | [gov.uz](https://gov.uz/en/uzbektourism/news/view/87004), [eurasia.travel](https://eurasia.travel/uzbekistan/shakhimardan/kurbankul-lake/) |
| Power plant with a chimney of 350 m | Shirin, Sirdaryo Region | [wikipedia](https://en.wikipedia.org/wiki/Syrdarya_Power_Plant) |
| Gates of Timur, a gorge with a railway | Jizzakh Region | [uzbek-travel.com](https://uzbek-travel.com/about-uzbekistan/monuments/timur-gates/), [wikiwand](https://www.wikiwand.com/en/articles/Ilan_Uti) |
| Shah-i-Zinda | Samarkand | not looked up, generally known |
| Observatory on the mountain Maydanak | Kashkadarya Region | [eurasia.travel](https://eurasia.travel/uzbekistan/kitob/maydanak-observatory/), [uzbekistan.travel](https://uzbekistan.travel/en/o/in-the-way-of-stars-and-quasars-maydanak-high-altitude-observatory) |
| Waterfall of Sangardak | Surkhandarya Region | [uzbekistan.travel](https://uzbekistan.travel/en/o/sangardak-waterfall) |
| Gold mine Muruntau | Navoiy Region | [wikipedia](https://en.wikipedia.org/wiki/Muruntau_mine), [nasa.gov](https://earthobservatory.nasa.gov/images/150159/muruntau-gold-mine) |
| Fortress Ark | Bukhara | not looked up, generally known |
| Mausoleum of Pahlavon Mahmud | Khiva, Khorezm Region | not looked up, generally known |
| Museum of Savitsky | Nukus, Karakalpakstan | [wikipedia](https://en.wikipedia.org/wiki/Nukus_Museum_of_Art), [archnet.org](https://archnet.org/sites/16759) |
| Airport | Tashkent | not looked up, generally known |
| All 30 landmarks abroad | the country that the map says | not looked up, generally known |

The landmarks are simplified models, not plans: they are recognised by their shape, number of domes and towers, and
colours. Houses, bridges, fountains, trees and animals between them are invented and have no name on the map. In
particular the bridge in picture 12 is no real bridge.

The town behind the first page is Samarkand: the Registan in the middle, Gur-e Amir on the left and the mosque of
Bibi-Khanym on the right.

## How it is made

`scripts/city` builds the world with Blender (as a Python module) and draws one picture of 1080 × 1680 points for each
unit, with a fixed camera from above. The road leaves each picture exactly where it enters the next one. In the first unit
of a region it bends to the right, in the second one to the left, and in the third one to both sides, so that it can go
on with the first bend again. The fourth unit has the same road as the third one, and also its ground: so nothing had to be
drawn again when it was put between the third unit and the next region.

| Script | What it does |
| --- | --- |
| `plan.py` | The camera, the road and the places of the five lessons |
| `kit.py`, `textures.py` | Materials, patterns and parts: domes, portals, houses, trees, lamps … |
| `regions.py` | The regions, and the first three landmarks of those in Uzbekistan |
| `fourth.py`, `abroad.py` | The fourth landmarks, and the landmarks abroad |
| `render.py <folder> [unit …]` | Draws units; sun, sky and lamps each into a file of their own |
| `grade.py <folder> public/map [unit …]` | Mixes these lights into a picture by day and one by night |
| `panorama.py`, `icons.py` | The town behind the first page, and all small pictures |
| `places.py` | Writes `src/components/tg/map/places.json`: names of regions and landmarks, and where the lessons lie |
| `thumbs.py` | The small pictures in the list of regions |
| `snow.py` | Snow for the New Year mode: `render.py --snow`, and `thumbs.py --snow` for the list of regions |
| `clouds.py <folder>` | `clouds.webp` and `clouds-night.webp`, which lie over all lessons that are still to come |
| `trains.py <folder> --sheets --ways` | The trains and the tram: every wagon from all sides, and where on the map they are seen |

A change of a landmark: edit its script, draw its unit, grade it. A change of the road: edit `plan.py`, draw all of
them and run `places.py`. Where the neighbour of a picture changes, its strip at the border has to be drawn again
(`render.py <folder> <unit> --part 0 0.13` for the upper one, `--part 0.87 1` for the lower one), because bridges, trees
and shadows reach over it.

Nothing stands in water that does not belong there. `rivers_of` in `regions.py` says where the rivers of a unit are, also
those at its two ends, which belong to the next region. A house that would stand in one gives way to the bank with reeds,
bushes and a tapchan (`shore`), and `scatter` leaves out trees there. Where the rails, a tram or a stream of a landmark lead
out of its place, `WAYS` keeps trees off them. A railway, street or stream never ends in the open: it goes behind a rock, into
a tunnel or out of the picture.

The rails in the pictures are empty, because the trains drive in the app: a fast train through the tunnel of Qamchiq and the
Gates of Timur, a steam train over the viaduct of Glenfinnan and the tram of Istanbul. A landmark says with `track` where they
go. `trains.py` draws each wagon every 5 degrees on one sheet, by day and by night, and for each railway a mask: a train is only
seen where it is white, so it goes behind cliffs, poles and a tower and comes out of a tunnel. `trains.ts` lays the wagons on
their way, with their shadows and the smoke. When a railway or something before it changes, draw its way again
(`trains.py <folder> --ways 48`).

In the New Year mode the same places lie under snow (`1-snow.webp`, `1-snow-night.webp`). It is a real layer in the 3D world and
not painted over the pictures: `snow.py` looks at everything from above and puts snow on what lies flat, with round edges. Roads,
squares, water and rails stay clear, so that the lessons are easy to see and the trains still fit. What must stay clear is told by
the names of materials in `CLEAR`: water or a street in a new colour has to be added there. A unit that is drawn again needs its
picture with snow drawn again too, and then `SNOW_EDITION` goes up. 16 samples are enough (`--samples 16`).

Then `EDITION` in `src/components/tg/map/places.ts` goes up by one. Phones and the network keep a picture for a week, and an
old picture does not fit to a new neighbour.

Push the pictures first, and `EDITION` in a second push when the first one is live. For some seconds after a release a part of
the network still answers with the old files. Whoever opens the map just then gets an old picture at the new address, and that
place of the network keeps it there for a week. This happened with edition 4.

## On the phone

`src/components/tg/map` puts the lessons over the pictures as real buttons, so the map can be used with a screen reader
and a keyboard, and the names stay sharp and can be translated.

- **Level:** the map shows the level of the next mission, and the button at the top says which one it is. There is no switch
  between the levels, because the app has asked every student for the own one.
- **Zoom:** near is one unit with its five missions; far is the list of the regions of this level, which opens from the
  button at the top. All levels below the own one follow in the same list, because their lessons can be done again. A higher
  level is there only if something is finished in it. *Darajani o'zgartirish* below the list asks for the level again.
- **States:** done is turquoise with a tick, next is gold with a ring that spreads, locked is sand with a lock. White with
  a turquoise star is *open*: a mission that was left out, because its unit came later or the student has chosen a higher
  level. The test at the end of a unit has a star. All that is still to come lies under
  mist and heaps of clouds. They begin right behind the next lesson, so each lesson clears a piece of the road.
- **New units:** a unit that was put before the place where a student already is says "Yangi" on its board. It pulls nobody
  back, and can be played at any time.
- **Trains:** one train is already there when the unit comes into sight. They are drawn 30 times in a second on a small canvas,
  and only while they are seen. With "reduce motion" or a phone that saves data a train stands still on the rails.
- **After a mission:** its tile falls onto the road, the road behind it is laid, the next tile opens. If a new
  reward comes first, this waits until it is closed.
- **The first page:** since 29 December 2026 the app opens with the map, at the next mission. The streak stands at the top on
  the left and opens its sheet. The bonus of the day lies under the bar as a golden button until it is taken; whoever is new sees
  it after the first lesson.
