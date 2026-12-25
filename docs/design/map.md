# The map of the missions

The 225 lessons of the course lie on one road through Uzbekistan. The map only shows the course. Which lesson is open,
what it gives and what a mistake costs is decided elsewhere (`src/lib/coursePlace.ts`, `src/lib/hearts.ts`, the server),
and nothing about the map is stored.

## The journey

Every three units of the course (15 lessons) lie in one region. The regions are the 12 regions of the country, Qoraqalpog'iston
and the city of Tashkent. Tashkent stands at the beginning and, as it is today, at the end. Neighbours follow each other
as far as one road allows.

| Units | Level | Region | First landmark | Second landmark | Third landmark |
| --- | --- | --- | --- | --- | --- |
| 1–3 | A1 | Toshkent | Hazrati Imom majmuasi | Chorsu bozori | Minor masjidi |
| 4–6 | A1 | Toshkent viloyati | Chorvoq suv ombori | Chimyon tog'lari | Parkent: Quyosh pechi |
| 7–9 | A1 | Namangan | Mulla Qirg'iz madrasasi | Gullar festivali | Axsikent qadimgi shahri |
| 10–12 | A1 | Andijon | Jome majmuasi | Bog'ishamol: Bobur bog'i | Asaka: avtomobil zavodi |
| 13–15 | A1 | Farg'ona | Qo'qon: Xudoyorxon saroyi | Rishton kulolchiligi | Marg'ilon: ipak va atlas |
| 16–18 | A2 | Sirdaryo | Mirzacho'l paxtazorlari | Sirdaryo daryosi | Yog'ochli sardoba |
| 19–21 | A2 | Jizzax | Zomin milliy bog'i | Zomin: osma ko'prik | Aydarko'l va o'tovlar |
| 22–24 | A2 | Samarqand | Registon maydoni | Go'ri Amir maqbarasi | Ulug'bek rasadxonasi |
| 25–27 | A2 | Qashqadaryo | Shahrisabz: Oqsaroy | Shahrisabz: Ko'k gumbaz | Qarshi: qadimiy ko'prik |
| 28–30 | A2 | Surxondaryo | Termiz: Hakim at-Termiziy | Termiz: Fayoztepa | Jarqo'rg'on minorasi |
| 31–33 | B1 | Navoiy | Raboti Malik karvonsaroyi | Nurota: Chashma | Sarmishsoy qoyalari |
| 34–36 | B1 | Buxoro | Minorai Kalon | Chor Minor | Toqi Zargaron |
| 37–39 | B1 | Xorazm | Xiva: Kalta Minor | Xiva: Ichan qal'a | Xiva: Toshhovli saroyi |
| 40–42 | B1 | Qoraqalpog'iston | Mo'ynoq: kemalar | Ayozqal'a | Chilpiq qal'asi |
| 43–45 | B1 | Bugungi Toshkent | Toshkent teleminorasi | Toshkent City | Magic City |

These are the places of the units in the course. The picture of a unit has the *number* of the unit instead
(`Unit.number`), which never changes: the third units came later and have the numbers 31 to 45, so the third part of the
road is `31.webp`.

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

The landmarks are simplified models, not plans: they are recognised by their shape, number of domes and towers, and
colours. Houses, bridges, fountains, trees and animals between them are invented and have no name on the map. In
particular the bridge in unit 12 is no real bridge.

The town behind the first page is Samarkand: the Registan in the middle, Gur-e Amir on the left and the mosque of
Bibi-Khanym on the right.

## How it is made

`scripts/city` builds the world with Blender (as a Python module) and draws one picture of 1080 × 1680 points for each
unit, with a fixed camera from above. The road leaves each picture exactly where it enters the next one. In the first unit
of a region it bends to the right, in the second one to the left, and in the third one to both sides, so that it can go
on with the first bend again.

| Script | What it does |
| --- | --- |
| `plan.py` | The camera, the road and the places of the five lessons |
| `kit.py`, `textures.py` | Materials, patterns and parts: domes, portals, houses, trees, lamps … |
| `regions.py` | The regions and landmarks |
| `render.py <folder> [unit …]` | Draws units; sun, sky and lamps each into a file of their own |
| `grade.py <folder> public/map [unit …]` | Mixes these lights into a picture by day and one by night |
| `panorama.py`, `icons.py` | The town behind the first page, and all small pictures |
| `places.py` | Writes `src/components/tg/map/places.json`: names of regions and landmarks, and where the lessons lie |
| `thumbs.py` | The small pictures in the list of regions |

A change of a landmark: edit `regions.py`, draw its unit, grade it. A change of the road: edit `plan.py`, draw all of
them and run `places.py`. Where the neighbour of a picture changes, its strip at the border has to be drawn again
(`render.py <folder> <unit> --part 0 0.13` for the upper one, `--part 0.87 1` for the lower one), because bridges, trees
and shadows reach over it.

Then `EDITION` in `src/components/tg/map/places.ts` goes up by one. Phones and the network keep a picture for a week, and an
old picture does not fit to a new neighbour.

## On the phone

`src/components/tg/map` puts the lessons over the pictures as real buttons, so the map can be used with a screen reader
and a keyboard, and the names stay sharp and can be translated.

- **Zoom:** near is one unit with its five missions; far is the list of the 15 regions, which opens from the name of
  the region at the top. The switch A1 / A2 / B1 leads to the three parts of the journey.
- **States:** done is turquoise with a tick, next is gold with a ring that spreads, locked is sand with a lock. White with
  a turquoise star is *open*: a mission that was left out, because its unit came later or the student has chosen a higher
  level. The test at the end of a unit has a star. Units that are still to come lie under a light mist.
- **New units:** a unit that was put before the place where a student already is says "Yangi" on its board. It pulls nobody
  back, and can be played at any time.
- **After a mission:** its tile falls onto the road, the road behind it is laid, the next tile opens. If a chest or a new
  reward comes first, this waits until it is closed.
