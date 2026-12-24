[← Powrót do strony głównej](README.pl.md)

# Monitory Seneye

Karta rysuje monitory Seneye Reef, Home i Pond takimi, jakie są, z ożywionymi ikonami na przodzie: każda przyjmuje kolor swojego pomiaru, a mała strzałka obok pokazuje trend mierzony przez Seneye (wzrost ↗, spadek ↘, stabilnie ≈).

<!-- capture: seneye-rings -->
<img src="../img/seneye/rings.png" width="400"/>

## Czego potrzeba

| Integracja                                                                  | Rola                                                                                                                                   |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| [seneye](https://github.com/krisrice1990-alt/seneye) (HACS)                 | Odczytuje monitory z chmury Seneye (jedno urządzenie na zbiornik): pomiary, karta pomiarowa, połączenie, konserwacja                   |
| [ha-reeftank-component](https://github.com/Elwinmage/ha-reeftank-component) | Opcjonalnie: zapisuje NH3, NH4 i O2 monitora jako parametry wody akwarium, w którym jest umieszczony, obok twoich testów (patrz niżej) |

Integracja seneye jest używana bez zmian. Nie nadaje swoim encjom kluczy tłumaczeń: karta znajduje je po nazwach, które nadaje im integracja (`sensor.<zbiornik>_ammonia_nh3`...), a w przypadku encji o zmienionej nazwie po tym, co mówi o sobie (klasa urządzenia, nazwa). `scripts/check_third_party.py` sprawdza te nazwy w integracji przy każdym commicie i co tydzień.

Monitor jest rozpoznawany po domenie (`seneye`); jego model (`Seneye Reef`, `Seneye Home`, `Seneye Pond`) nadaje nazwę widokowi.

## Widok

<!-- capture: seneye-zones -->
<img src="../img/seneye/seneye_zones.png" width="400"/>

### 1. Zasilanie i chmura

- **⏻**: zielony, dopóki monitor jest połączony, czerwony, gdy Seneye zgłasza rozłączenie.
- **Wi-Fi**: zielony, dopóki pomiary są świeże, pomarańczowy (z „!”), gdy ostatni ma ponad dwie godziny, czerwony i przekreślony po rozłączeniu.

### 2. Temperatura, NH3 i pH

Każda tarcza przyjmuje kolor swojego pomiaru:

| Kolor        | Znaczenie                                                                    |
| ------------ | ---------------------------------------------------------------------------- |
| Zielony      | W zakresie referencyjnym parametru                                           |
| Pomarańczowy | Poza zakresem, ale jeszcze w strefie dopuszczalnej                           |
| Czerwony     | Poza strefą dopuszczalną (tarcza miga)                                       |
| Szary        | Brak wartości: brak karty, karta wygasła lub niewłaściwa, poza wodą, offline |

Zakresy pochodzą z parametrów wody [katalogu ReefTech](https://github.com/Elwinmage/reeftech-catalog), tak samo jak w [karcie parametrów](alarms-parameters.pl.md): NH3 powyżej 0,02 ppm jest poza zakresem w każdej wodzie. Zakresy temperatury i pH dotyczą akwarium rafowego, więc Seneye Home lub Pond odczytuje dla tych dwóch alert, który sam Seneye wysyła z każdym pomiarem (czerwony, gdy go zgłasza). Własne zakresy można ustawić w opcjach (patrz niżej).

Strzałka obok tarczy to trend, który Seneye wylicza z ostatnich pomiarów. Dotknięcie tarczy otwiera jej historię.

### 3. Karta pomiarowa

Pierścień pustoszeje w miarę starzenia się karty (pełny pierścień: 30 dni): pomarańczowy w ostatnich 7 dniach, czerwony i migający po wygaśnięciu lub gdy monitor odczyta niewłaściwą kartę.

### 4. Poza wodą, konserwacja

- **Poza wodą**: monitor robi się niebieski, a na jego przodzie miga przekreślona kropla.
- **Konserwacja** (alerty wstrzymane na seneye.me): tarcze bledną, z kluczem.

### 5. Obok monitora

Pomiary, które nie mają miejsca na przodzie, gdy model je posiada (Reef): NH4 i O2 (z kropką ich zakresu), PAR, luksy, temperatura barwowa i światło, każdy z trendem; oraz pozostałe dni karty. Stan monitora wyświetla się jako etykiety obok jego nazwy (rozłączony, nieaktualne pomiary, poza wodą, niewłaściwa lub wygasła karta, konserwacja).

**Widmo światła**: udziały czerwieni, zieleni i błękitu, zatytułowane PAR lub Lux zależnie od widżetu seneye.me, z którego pochodzą (Home lub Pond ma tylko Lux). Te trzy wartości procentowe to wszystko, co podaje Seneye: nie mierzy się długości fali. Nie ma ich w oficjalnym API: integracja odczytuje je ze strony seneye.me, najwyżej co 30 minut (opcja _Light spectrum_), i znikają z karty, gdy brak świeżej wartości.

Z `spectrum_style: curve` — _surowe_ widmo: krzywa przez trzy wartości. **To surowe dane z czujnika 3 kolorów, wszystko, co można odczytać z seneye.me**: nie ma w nich korekty, którą Seneye stosuje na własnych wykresach, więc krzywa różni się od tej z seneye.me. Danymi są tylko trzy punkty; kształt między nimi i ich długości fali (465, 545 i 620 nm) to konwencja rysunku. Gdy brakuje koloru, zamiast krzywej pokazywane są słupki.

## Opcje

<!-- capture: seneye-gauges -->
<img src="../img/seneye/gauges.png" width="400"/>

| Opcja            | Wartości                                          | Efekt                                                                                                                                                                                                                   |
| ---------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `display_style`  | `rings` (domyślnie), `gauges`                     | `rings`: ikona w pierścieniu swojego koloru, z wartością po lewej. `gauges`: każda tarcza to wskaźnik zakresu, z wartością pośrodku i igłą tam, gdzie się znajduje                                                      |
| `side_style`     | `list` (domyślnie), `gauges`                      | Wygląd pomiarów obok monitora                                                                                                                                                                                           |
| `readings`       | lista pomiarów                                    | Pomiary do pokazania, w kolejności: pierwsze cztery dostępne w monitorze są na nim, pozostałe obok; pominięte są ukryte. Spośród `temperature`, `nh3`, `ph`, `slide`, `nh4`, `o2`, `par`, `lux`, `kelvin`, `light`      |
| `show_icons`     | tak (domyślnie), `false`                          | Ikony i symbole (termometr, NH3, pH, karta pomiarowa...), na monitorze i obok. Bez nich wartość jest w pierścieniu                                                                                                      |
| `show_units`     | tak (domyślnie), `false`                          | Jednostki (°C, ppm, pH...), na monitorze i obok                                                                                                                                                                         |
| `show_spectrum`  | tak (domyślnie), `false`                          | Udziały czerwieni, zieleni i błękitu w świetle obok monitora, gdy integracja je ma                                                                                                                                      |
| `spectrum_style` | `bars` (słupki, domyślnie), `curve` (krzywa)      | Wygląd widma światła                                                                                                                                                                                                    |
| `water`          | automatycznie (domyślnie), `marine`, `freshwater` | Woda, dla której przyjmowane są zakresy domyślne. Automatycznie: woda akwarium ReefTank, w którym umieszczono monitor, w przeciwnym razie rafa dla Seneye Reef; Home lub Pond w nieznanej wodzie odczytuje alert Seneye |
| `ranges`         | `{pomiar: [min, dół, góra, max]}`                 | Własne zakresy dla `temperature`, `ph`, `nh3`, `nh4`, `o2`, `par`, `lux` (min/max: strefa dopuszczalna, dół/góra: zakres referencyjny)                                                                                  |

`par` i `lux` nie mają zwykłych granic: bez `ranges` ich wskaźnik to neutralny łuk. Ustaw im 0 jako minimum, inaczej będą czerwone każdej nocy.

Wygląd wybiera się w edytorze karty (_Tarcze_). W YAML:

```yaml
conf:
  Seneye Home:
    devices:
      <id urządzenia>:
        display_style: gauges
        side_style: gauges
        readings: [temperature, nh3, ph, o2, nh4, par, slide]
        ranges:
          temperature: [22, 24, 27, 29]
          ph: [6.5, 6.8, 7.6, 8]
```

## Parametry wody (ReefTank)

Umieść monitor w widoku swojego akwarium (edytor akwarium): ReefTank połączy wtedy jego NH3, NH4 i O2 z parametrami wody tego akwarium. Każdy parametr pokazuje nowszą wartość z twojego ostatniego testu i pomiaru monitora, więc karta parametrów, alarmy i historia śledzą Seneye bez wpisywania testów. Jego pH można przekazać do nadzoru akwarium jako sondę pH.

## Symulator

[reefbeat-devices-simulator](https://github.com/Elwinmage/reefbeat-devices-simulator#seneye-monitors-cloud) udostępnia konto Seneye z monitorem Reef i Home oraz potrafi odegrać skok amoniaku, wygasłą kartę, rozłączenie lub monitor poza wodą.
