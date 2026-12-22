[← Powrót do strony głównej](README.pl.md)

# Widok akwarium

Widok akwarium w akcji:

[![Obejrzyj wideo](https://img.youtube.com/vi/ZtYobmQZf9k/0.jpg)](https://www.youtube.com/watch?v=ZtYobmQZf9k)

Druga karta, `custom:reef-aquarium-card`, pokazuje zdjęcie Twojego akwarium z urządzeniami i encjami, wodę oświetloną Twoimi lampami oraz, jeśli chcesz, żywe ryby i koralowce. Wymaga [integracji ReefTank](https://github.com/Elwinmage/ha-reeftank-component), która przechowuje akwaria i ich zdjęcia.

## Widok

<img src="../img/aquarium/view_tank.png" width="360"/> <img src="../img/aquarium/view_sump.png" width="360"/>

Nie ma stałych stref jak w widokach urządzeń: umieszczasz urządzenia i encje w dowolnym miejscu na swoim obrazie.

- **Obraz**: zdjęcie widoku lub narysowana woda, zabarwiona przez Twoje lampy od poziomu `light`.
- **Urządzenia i encje**: dotknięcie urządzenia otwiera jego widok w tej karcie, a encji — jej zwykłą akcję. Urządzenie można też obrysować na zdjęciu (prostokąt, lasso lub wielokąt) zamiast pokazywać jako miniaturę.
- **Strefy klikalne**: dotknięcie klikalnej strefy otwiera inny widok akwarium (na przykład sump w szafce); przycisk ← wraca do poprzedniego.

## Pierwsze kroki

1. Dodaj **Reef Aquarium Card** do pulpitu (`custom:reef-aquarium-card`).
2. W jej edytorze utwórz akwarium (**Nowe akwarium**), następnie **Edytuj scenę**.
3. **Widoki**: prześlij zdjęcie zbiornika, obrysuj wodę, wyznacz linię piasku i skały.
4. **Urządzenia** i **Światło i przepływ**: umieść urządzenia i encje na obrazie, ustaw lampy.
5. **Obsada**: dodaj ryby, bezkręgowce, koralowce i rośliny, potem zapisz.

Od zdjęcia do żywego akwarium, każde w około dwie minuty: obrysowanie wody i skał, dodanie obsady i urządzeń, światło podążające za lampami, a na koniec akwarium w House View. Akwarium słodkowodne:

<img src="../img/demo/aquarium-freshwater.webp" width="800" alt="Akwarium słodkowodne utworzone ze zdjęcia"/>

… oraz rafa o pojemności 2000 L:

<img src="../img/demo/aquarium-reef.webp" width="800" alt="Akwarium rafowe 2000 L utworzone ze zdjęcia"/>

Konfiguracja karty zawiera tylko id akwarium; resztę przechowuje integracja:

```yaml
type: custom:reef-aquarium-card
aquarium: a1b2 # chosen in the card editor
render: static # optional: static, light or full; can only lower the aquarium's level
view: front # optional: the view to start on
adaptive_resolution: true # optional: lower the resolution of the fish and corals while the display cannot keep up
max_pixel_ratio: 0.75 # optional: cap of the resolution (pixels per screen pixel), e.g. on a wall tablet
show_fps: false # optional: frame rate, resolution and browser id in a corner
browsers: # optional: options per browser, by id or pattern with *; name a browser once with ?browser_id=<name> in the address
  "tablette-*": { render: light, max_pixel_ratio: 0.75 }
```

Z kontem chmury ReefBeat akwarium z chmury wstępnie wypełnia wymiary, lampy i skróty karmienia oraz filtruje urządzenia Red Sea.

## Edytor sceny

Pełnoekranowe okno, otwierane z edytora karty, z siedmioma zakładkami:

### Akwarium

<img src="../img/aquarium/editor_aquarium.png"/>

Nazwa, wymiary, odpowiadające akwarium w chmurze, światło, przy którym zrobiono zdjęcia, poziom renderowania, ciemność wody w nocy.

- **Objętość wody netto (L)**: Zbiornik i sump, bez skał i piasku. Używana przez regulację dozowania ReefDose. → [Regulacja dozowania](reefdose.pl.md#regulacja-dozowania)

### Widoki

<img src="../img/aquarium/editor_views.png"/>

Obrazy; dla każdej wody: obrys, linia piasku (przód i tył), skały i ich głębokość, strefy klikalne, rysowane tło i jego tekstury.

- **Piasek i skały**: narysuj linię piasku przy przedniej szybie (i przy tylnej ścianie, gdy zdjęcie pokazuje powierzchnię piasku) i obrysuj skały wraz z ich głębokością: ryby trzymają się nad piaskiem, pływają za skałami, a gatunki denne po nim pełzają.
- **Rysowany wystrój**: gdy zdjęcia wody nie da się użyć, wodę można narysować (woda, piasek, tekstury skał z katalogu), zachowując resztę zdjęcia.

### Urządzenia

<img src="../img/aquarium/editor_devices.png"/>

Twoje urządzenia i encje według pięter i obszarów, przeciągane na obraz.

Zaznacz **Ukryj etykietę**, aby wyświetlać tylko wartość, i wybierz **Kolor tekstu**: etykieta pozostaje w edytorze.

### Światło i przepływ

<img src="../img/aquarium/editor_lights.png"/>

Lampy oświetlające każdą wodę i ich położenie; pompy poruszające wodę.

- **Podgląd światła**: zaznacz go, aby wypróbować na obrazie temperaturę barwową (od 9000 do 23 000 K, zakres ReefLED) i natężenie. Nic nie jest wysyłane do lamp.

### Obsada

<img src="../img/aquarium/editor_livestock.png"/>

Ryby, bezkręgowce, koralowce i rośliny. Każda grupa otwiera się osobno — tylko jedna naraz, listy są długie — a w niej gatunek pokazuje jedynie swój obrazek i nazwę, dopóki nie klikniesz, aby go edytować.

- **Bezkręgowce**: krewetki, kraby, pustelniki, ślimaki, jeżowce, rozgwiazdy... Każdy gatunek nosi podłoże, na którym żyje, podane obok nazwy: piasek, szyba, skała albo osiadły na stałe. Krewetka czy ślimak poruszają się same; gatunek **osiadły** (trydakna, wieloszczet) jest rysowany tam, gdzie umieścisz jego miejsce, i kołysze się w prądzie, gdy katalog podaje jego giętkość. Krewetka pistoletowa kopie: od czasu do czasu pracuje u wejścia do norki i wypycha z niej obłok piasku.
- **Zachowanie**: ławice, pływaki otwartej wody, gatunki denne, ryby żyjące wokół kryjówki, babki wyglądające z nory; nocą ryby chowają się lub odpoczywają, pod zasłoną, która utrzymuje czytelność akwarium.
- **Gatunki**: ryby, bezkręgowce, koralowce i rośliny pochodzą z [katalogu ReefTank](https://github.com/Elwinmage/reeftank-catalog), pobieranego i aktualizowanego przez integrację. Edytor pokazuje je z miniaturą; nazwa spoza katalogu pływa jako ryba ogólna.

### Karmienie

<img src="../img/aquarium/editor_feeding.png"/>

Encje rejestrujące karmienie i miejsce, gdzie spada pokarm.

- **Punkty karmienia**: urządzenie lub encja z zakładki **Urządzenia** może być punktem karmienia, w którym gromadzą się ryby. Ustawienie karmnika jako punktu dodaje też jego encję karmienia do źródeł i wiąże z nią punkt; każde źródło wyświetla swoje punkty.

### Monitorowanie

<img src="../img/aquarium/editor_monitoring.png"/>

Encje pH, ORP, CO2 w pomieszczeniu i testów KH, to, co sygnalizuje kalibrację, progi alarmów oraz stan monitorowania.

Alarmy porównują akwarium z jego własną niedawną historią.

## Poziomy renderowania

Każde akwarium jest wyświetlane na jednym z trzech poziomów; karta może go obniżyć, np. na wolnym tablecie ściennym:

| Poziom                   | Pokazuje                  |
| ------------------------ | ------------------------- |
| **Statyczny** (`static`) | obraz, urządzenia i encje |
| **Światło** (`light`)    | plus kolor lamp           |
| **Pełny** (`full`)       | plus ryby i koralowce     |

Zdjęcie pomieszczenia technicznego z urządzeniami na żywo to pełnoprawne akwarium `static`.

## W House View

[House View](https://github.com/Elwinmage/ha-house-view-component) rysuje Twój dom w 3D na pulpicie. Widok akwarium zajmuje w nim swoje miejsce, na zbiorniku: strefa wielkości akwarium pokazuje widok na żywo, z poruszającymi się rybami, a dotknięcie otwiera go w oknie. W tej karcie nie trzeba nic ustawiać: strefę dodaje się w edytorze House View (_Strefy do dotykania_ → _Dodaj akwarium_), który sam znajduje Twoje akwaria.

<a href="https://www.youtube.com/watch?v=MyXz5AVbtJI"><img src="https://img.youtube.com/vi/MyXz5AVbtJI/0.jpg" alt="Demo House View" width="300"/></a>

Pełny przewodnik (edytor sceny, encje, usługi, katalog) znajduje się w [README ReefTank](https://github.com/Elwinmage/ha-reeftank-component/blob/main/doc/pl/README.pl.md).
