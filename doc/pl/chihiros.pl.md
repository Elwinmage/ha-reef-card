[← Powrót do strony głównej](README.pl.md)

# Pompy dozujące Chihiros

Karta rysuje pompy dozujące Chihiros (2 i 4 głowice) jak Reefdoser EVO: pompę, butelkę na głowicę z jej poziomem i liczbą dni, na które wystarczy, okrąg dnia (dozowane dziś / dawka dzienna) oraz kolejkę dawek, które zostały na dziś.

<!-- capture: chihiros-doser4 -->
<img src="../img/chihiros/doser4.png" width="400"/>

## Co jest potrzebne

| Integracja                                                                                                                                         | Rola                                                                                                                                     |
| -------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| [chihiros](https://github.com/TheMicDiet/chihiros-led-control) (TheMicDiet) **or** [chihiros](https://github.com/SH1FT-W/chihiros) (SH1FT-W), HACS | Steruje pompą przez Bluetooth: harmonogramy, dawki ręczne, liczniki, pojemniki, kalibracja                                               |
| [ha-reeftank-component](https://github.com/Elwinmage/ha-reeftank-component)                                                                        | Rozróżnia głowice dla karty i dodaje to, czego pompa nie ma: suplement głowicy, jej **dozowanie wspomagane** i **zadania konserwacyjne** |

Integracja chihiros jest używana bez zmian, niczego się od niej nie wymaga: głowica, do której należy encja, jest zapisana tylko w jej unikalnym identyfikatorze, którego karta nie może odczytać. ReefTank publikuje mapę encji pompy, głowica po głowicy (czujnik `doser_heads`, na urządzeniu pompy). Bez ReefTank karta informuje o tym zamiast rysować pompę, z przyciskiem instalacji z HACS i przyciskiem dodania integracji; gdy ReefTank jest załadowany, ale nie zmapował jeszcze pompy (starsza wersja, pompa znaleziona przed przeładowaniem), przycisk otwiera integrację.

Gdy tylko steruje pompą, ReefTank pobiera **testy wody**, **parametry** i **suplementy** [katalogu ReefTech](https://github.com/Elwinmage/reeftech-catalog) i utrzymuje je aktualne (urządzenie _ReefTank dosing catalog_ z encją aktualizacji dla każdej sekcji, przełącznikiem automatycznych aktualizacji i przyciskiem _Zaktualizuj teraz_): testy oferowane przez dozowanie wspomagane, ich tabele odczytu, cele i tolerancje parametrów. Przed pierwszym pobraniem lub bez połączenia używana jest kopia dostarczona z ReefTank.

Działają obie integracje chihiros, ta, która jest zainstalowana: TheMicDiet (usługa `set_dosing_schedule`; przed 2.0.0 encje edytora harmonogramu) i SH1FT-W (usługa `set_dosing_program`; tylko starsze 4-kanałowe pompy `DYDOSE`). ReefTank czyta i zapisuje każdą na swój sposób i daje karcie tę samą mapę i ten sam program. Integracja SH1FT-W nie ma programu 24-godzinnego, przyjmuje jeden okres własny i kalibruje swoją akcją `chihiros.calibrate_pump`.

Pompa jest rozpoznawana po producencie i modelu (`Chihiros` / `Dosing Pump`); lampy, mieszadła i grzałki tej samej integracji są pomijane. Widok podąża za liczbą głowic ustawioną w integracji chihiros (Konfiguruj): 2 lub 4 (8 jest na razie rysowane jak 4).

## Widok

### 1. Pompa

- **⚙**: kalibracja. _Kalibruj pompę_ otwiera naprawę Home Assistant (dzwonek lub Ustawienia > System > Naprawy), która prowadzi przez kreator aplikacji producenta dla głowicy. Zadanie kalibracji głowicy zostaje potem oznaczone jako wykonane samo.
- **🔧**: zadania konserwacyjne pompy (pomarańczowe, gdy któreś się zbliża, migające przy zaległości).

### 2. Głowica

- **Okrąg**: dozowane dziś względem dawki dziennej. Dotknięcie: konfiguracja głowicy; przytrzymanie: harmonogram wł./wył.
- **Kubek**: dawka ręczna objętości ustawionej w jego oknie.
- **Butelka**: suplement głowicy, jego poziom i liczba dni, na które wystarczy. Dotknięcie: suplement, wybrany z katalogu suplementów jak w ReefDose (zdjęcie, marka, pojemności); potem przycisk dla każdej pojemności ustawia rozmiar pojemnika integracji i oznacza butelkę jako pełną. Później dotknięcie otwiera pojemnik (rozmiar, zawartość, uzupełniony, pozostałe dni, łącznie dozowane, ostatnia kalibracja).

### 3. Konfiguracja głowicy

- **Harmonogram**: edytor ReefDose — pojedynczy, 24 godziny, timer, własny, dni — z typami i liczbą dawek lub okresów, które przyjmuje integracja głowicy. _Zapisz_ wysyła go do pompy przez ReefTank (`reeftank.doser_schedule`), wcześniej nic do niej nie trafia.
- **Program ustawiony w aplikacji Chihiros**: pompa nie potrafi go zwrócić, więc karta go nie zna. Dopóki nie zaobserwowano całego dnia, okrąg pokazuje dozowaną ilość bez celu; potem ReefTank szacuje program na podstawie dawek zliczanych przez pompę (objętość, godziny z dokładnością do około 5 minut, tylko dni, w których zauważono dawkę; ręczna dawka z aplikacji też się liczy), dla okręgu, kolejki i edytora. _Zapisz_ zastępuje program aplikacji: najpierw sprawdź dni i objętości, a potem nie zmieniaj go już w aplikacji.
- **Dozowanie wspomagane**: jak w ReefDose (zob. [dozowanie wspomagane](reefdose.pl.md)): ReefTank proponuje dawkę dzienną na podstawie Twoich testów, zapisanych w akwarium, na którym umieszczono pompę (lub w jedynym akwarium), odczytanych testem z katalogu lub wpisanych. Zastosowanie zapisuje dawkę dzienną (lub przeskalowuje dawki timera) i zapisuje harmonogram. Testy to testy akwarium: wystarczy tam poprawić lub usunąć któryś.

  Od testu wody do pompy: KH przez miareczkowanie, jod za pomocą karty kolorów, a potem z [reef-colorimeter](https://github.com/Elwinmage/reef-colorimeter), który odczytuje fiolkę zamiast oka i wysyła wartość (wartości przykładowe):

  <img src="../img/demo/assisted-dosing.webp" width="800" alt="Dozowanie wspomagane na ReefDose, Reefdoser EVO i pompie Chihiros"/>

### 4. Kolejka

Dawki, które zostały na dziś, z programów pojedynczy, 24 godziny i timer głowic z działającym harmonogramem (program własny pompa rozkłada sama: nie jest wyświetlany).

## Zadania konserwacyjne (ReefTank)

| Zadanie            | Domyślnie  | Zakres                                            |
| ------------------ | ---------- | ------------------------------------------------- |
| Kalibracja głowicy | 4 tygodnie | od 1 do 26 tygodni — oznaczana sama po kalibracji |
| Wymiana wężyka     | 6 miesięcy | od 1 do 24 miesięcy                               |

## Klucze tłumaczeń

Karta i ReefTank znajdują encje integracji chihiros po ich kluczach tłumaczeń. `scripts/check_third_party.py` sprawdza je z jej repozytorium przy każdym commicie i co tydzień (workflow _Third-party translations_, który otwiera pull request, gdy klucz został zmieniony w źródle).
