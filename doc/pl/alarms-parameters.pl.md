[← Powrót do strony głównej](README.pl.md)

# Alarm wspólny i parametry wody

Razem z Reef Card dostępne są dwie małe karty. Nie wymagają wyboru urządzenia.

## Alarm wspólny (`custom:reef-alarms-card`)

Jeden wskaźnik wszystkich alarmów akwarium: zielony z napisem **OK**, dopóki nic się nie dzieje, czerwony z liczbą alarmów, gdy tylko któryś jest aktywny. Dotknięcie pokazuje trwające alarmy, ich urządzenie i czas rozpoczęcia; dotknięcie alarmu otwiera jego encję.

Alarm to sensor binarny integracji akwarium (redsea, aquamedic, reeftank, reef_maintenance), którego klasa oznacza problem (problem, safety, moisture dla wycieku, battery dla słabej baterii…) i który jest włączony.

```yaml
type: custom:reef-alarms-card
title: Aquarium # optional
entities: # more alarms, from any integration
  - binary_sensor.sump_float
exclude: # alarms not to show
  - binary_sensor.reefdose_head_3_regulation_alarm
integrations: [redsea, reeftank] # optional, default: the reef integrations
device_classes: [problem, moisture] # optional
```

W [widoku akwarium](aquarium.pl.md) edytor sceny dodaje go przyciskiem **+ Alarm wspólny** (zakładka Urządzenia): to znacznik, który można umieścić w dowolnym miejscu zdjęcia (wymaga reeftank z rolą `alarms`).

## Parametry wody (`custom:reef-parameters-card`)

Jeden wykres na śledzony parametr (KH, Ca, Mg, Fe…), rysowany na jego strefach: zielonej (pożądana), pomarańczowej (dopuszczalna) i czerwonej (niebezpieczna); ostatnia wartość przyjmuje kolor swojej strefy.

Bez `parameters` karta śledzi to, co integracje już prowadzą: najpierw sensory chemii integracji reeftank — źródło podstawowe, w którym zapisywany jest test wpisany ręcznie — a potem głowicę ReefDose w dozowaniu wspomaganym dla parametru, którego reeftank nie obejmuje. W obu przypadkach wykres powstaje z wyników przechowywanych przez integrację, a przycisk ✎ otwiera je, aby dodać wynik z datą wsteczną, poprawić go lub usunąć. Każda inna encja (test zapisany przez automatyzację, wynik ICP…) jest rysowana z historii.

### Śledzenie jednego akwarium

Z opcją `aquarium` karta śledzi tylko ten zbiornik: zapisane dla niego sensory chemii i umieszczone w nim głowice ReefDose, nigdy z innego zbiornika. Edytor wizualny pokazuje listę akwariów i zapisuje ich **id**, a nie nazwę, więc zmiana nazwy zbiornika — lub encji — niczego nie zmienia. Nagłówek nosi wtedy nazwę akwarium, chyba że `title` podaje inną.

`parameters` jest wtedy odczytywane jako **zmiany** nakładane na listę akwarium: własne źródło, `name`, `ranges` lub `hide: true`, aby ukryć parametr. Parametr testowany po raz pierwszy pojawia się sam, a konfiguracja zawiera tylko to, co zostało zmienione.

```yaml
type: custom:reef-parameters-card
aquarium: 01HX… # the id, written by the editor
parameters:
  - chemistry: temperature
    source: sensor.my_own_probe # read it from my probe
  - chemistry: fe
    hide: true # not in this card
```

Bez `aquarium` lista, jak dotychczas, zastępuje wartości domyślne, a parametry wszystkich akwariów są wymieszane na jednej karcie.

```yaml
type: custom:reef-parameters-card
title: Water tests # optional
days: 90 # window of the charts (default 90)
parameters:
  - parameter: kh
    entity: sensor.reefdose_head_1_last_test_result
  - parameter: fe
    entity: sensor.iron_tests
    name: Iron
    ranges: [0.002, 0.005, 0.02, 0.05] # acceptable low, desired low, desired high, acceptable high
```

`ranges` jest opcjonalne dla `kh ca mg k no2 no3 po4 i fe salinity ph`, które mają typowe strefy; atrybut `ranges` encji ma pierwszeństwo, jeśli istnieje.

### Pasek lub wskaźnik, kolory, woda

Te opcje dotyczą całej karty i wszystkie są dostępne w edytorze wizualnym:

| Opcja           | Wartości                                          | Działanie                                                                                                                                 |
| --------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `display_style` | `bar` (domyślnie), `gauge`                        | Pasek ze znacznikiem lub tarcza ze wskazówką                                                                                              |
| `columns`       | automatycznie (domyślnie), od `1` do `6`          | Kafelki obok siebie, uproszczone, gdy są wąskie; na telefonie tyle, ile się zmieści. Automatycznie: dwa, jeden na telefonie               |
| `water`         | automatycznie (domyślnie), `marine`, `freshwater` | Woda, dla której przyjmowane są granice domyślne. Automatycznie: woda śledzonego akwarium, bez akwarium rafa                              |
| `stats`         | `true` (domyślnie), `false`                       | Minimum, średnia i maksimum w oknie, wartości skrajne z datą                                                                              |
| `graph_fill`    | `true` (domyślnie), `false`                       | Obszar pod krzywymi jest cieniowany kolorami stref                                                                                        |
| `colors`        | pięć kolorów                                      | Kolory stref: niebezpieczna niska, dopuszczalna niska, pożądana, dopuszczalna wysoka, niebezpieczna wysoka. `null` zachowuje kolor motywu |

Parametr może mieć własne `ranges` i `colors`: w edytorze każdy kolor znajduje się między granicami swojej strefy, a ↺ przywraca wartości domyślne.

```yaml
type: custom:reef-parameters-card
display_style: gauge
water: freshwater
colors: ["#039be5", "#4fc3f7", null, null, null] # blue when too low
parameters:
  - chemistry: temperature
    source: sensor.seneye_temperature
    ranges: [27, 27.4, 28, 28.5]
  - chemistry: par
    source: sensor.seneye_par
```

Krzywa przyjmuje kolor strefy każdej ze swoich wartości, a nie tylko ostatniej.

W wodzie słodkiej `temperature ph kh no2 no3 po4 o2` mają własne typowe granice, a `nh3 nh4` zachowują swoje; pozostałe są pokazywane bez stref, dopóki nie otrzymają `ranges`. Granice domyślne są zgodne z jednostką sensora (NH4 w ppb lub ppm, °C lub °F); wpisane `ranges` podaje się w tej samej jednostce.

`par`, `lux` i `kelvin` (światło) nie mają typowych granic: zależą od koralowców i pory dnia. Podaj dla nich `ranges`, aby uzyskać wskaźnik.

### Rozmiary (card-mod)

Wysokość wykresu i paska oraz rozmiar wartości można zmienić za pomocą [card-mod](https://github.com/thomasloven/lovelace-card-mod). Zachowaj `ha-card` na początku każdej reguły: bez tego wygrywają style karty.

```yaml
type: custom:reef-parameters-card
card_mod:
  style: |
    ha-card .spark { height: 60px; } /* wykres */
    ha-card .gauge { height: 18px; } /* pasek */
    ha-card .value b { font-size: 34px; } /* wartość */
```

### Kolejność parametrów

W edytorze wizualnym śledzone parametry są na początku listy, w kolejności karty: przeciągaj je za uchwyt (lub użyj przycisków ▲ ▼, gdy Home Assistant nie załadował swojego komponentu sortowania). Przy wybranym akwarium kolejność jest zapisywana w `order`; parametry w nim niewymienione są dalej, więc parametr testowany po raz pierwszy i tak pojawi się na końcu. Bez akwarium kolejność w `parameters` jest kolejnością karty.

```yaml
type: custom:reef-parameters-card
aquarium: 01HX…
order: [ph, nh3, nh4, temperature]
```

Wskaźnik nigdy nie schodzi poniżej zera, gdy wszystkie granice parametru są dodatnie (stężenie).
