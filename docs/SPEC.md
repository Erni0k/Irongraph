# Irongraph: specyfikacja

Darmowa apka na Androida do zapisywania treningów siłowych. Inspiracja: Hevy (zapis treningu, statystyki). Bez funkcji społecznościowych, bez diety, bez kont i bez chmury: wszystkie dane zostają na telefonie.

## 1. Platforma i technologia

- Tylko Android. Expo (React Native), TypeScript w trybie strict, Expo Router.
- Instalacja z pliku APK, bez Google Play.
- Budowanie w chmurze: EAS Build, profile `development` (dev client) i `preview`, oba jako APK. Aktualizacje JS przez EAS Update (`runtimeVersion` liczone z fingerprintu, żeby aktualizacja nigdy nie trafiła na niezgodny build natywny).
- Dane: SQLite (`expo-sqlite`) + Drizzle ORM z migracjami.
- Identyfikator Androida: `com.irongraph.app`. Nie zmieniać, bo zmiana zrywa aktualizacje i dostęp do danych.
- Nazwa wyświetlana: Irongraph.
- Interfejs po angielsku. Wszystkie teksty UI w jednym module (`src/i18n/en.ts`), żeby dało się dodać kolejny język bez grzebania w komponentach.

## 2. Zakres

**Pierwsza wersja:** ćwiczenia, plany i foldery, trening na żywo, timer przerwy działający przy zablokowanym ekranie, historia, statystyki i rekordy, konfigurowalny pulpit, masa ciała, ustawienia, automatyczna kopia zapasowa, import z Hevy.

**Na później:** harmonogram planów (dni tygodnia, co N dni, kolejka w folderze), obwody ciała, Health Connect i zegarki, kalkulator talerzy, podpowiedzi progresji, gotowe szablony planów, przełącznik języka.

**Nigdy:** funkcje społecznościowe, dieta, konta użytkowników.

## 3. Nawigacja

- Dolny pasek z 4 zakładkami: **Dashboard**, **Plans**, **History**, **Stats**.
- **Settings:** okrągła ikona w prawym górnym rogu Dashboardu, obok „+”, który dodaje kafel.
- **Pływający pasek „workout in progress”** nad dolnym paskiem, widoczny na każdej zakładce, gdy trwa trening. Pokazuje czas od startu, nazwę treningu i przycisk powrotu do treningu (jak na drugim mockupie: „17:20 · Legs focus · In progress”).

## 4. Ćwiczenia

- **Baza:** [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (Unlicense). Dołączona do apki jako JSON i wgrywana do SQLite przy pierwszym uruchomieniu. Używane pola: nazwa, mięśnie główne, mięśnie pomocnicze, sprzęt, kategoria, instrukcje.
- **Animacje:** pokazują wykonanie 553 z 897 ćwiczeń z bazy. Należą do Gym visual, więc nie ma ich ani w repo, ani w apce, ani w aktualizacjach. Użytkownik pobiera je raz (50 MB), przyciskiem w ustawieniach albo na ekranie ćwiczenia, które ma animację. Apka bierze je z repo, które je udostępnia, w ustalonej wersji. Bez internetu można je dodać z pliku, który skrypt pakuje na komputerze. Nowe zastępują stare dopiero, gdy są wszystkie. Lista dopasowań (`assets/data/exercise-media.json`) zawiera tylko animacje, które pokazują ten sam ruch z tym samym sprzętem. Bez animacji zostają instrukcje tekstowe.
- **Typ ćwiczenia** (każde ćwiczenie ma dokładnie jeden):
  - `weight_reps`: ciężar × powtórzenia,
  - `bodyweight_reps`: masa ciała × powtórzenia, opcjonalnie z dodatkowym obciążeniem (+kg) albo asystą (−kg),
  - `duration`: czas,
  - `distance_duration`: dystans + czas.

  Domyślny typ wyznacza heurystyka z kategorii i sprzętu w bazie (np. cardio → `distance_duration`, stretching → `duration`, „body only” → `bodyweight_reps`, reszta → `weight_reps`). Użytkownik może typ zmienić.
- **Własne ćwiczenia:** nazwa, typ, mięśnie główne i pomocnicze, sprzęt. Ćwiczenie użyte w historii nie jest usuwane, tylko archiwizowane (znika z wyboru, historia zostaje).
- **Notatka ćwiczenia** (np. „seat on 4”) przypięta do ćwiczenia i widoczna na kolejnych treningach.
- **Domyślny czas przerwy** dla każdego ćwiczenia. Plan może go nadpisać.

## 5. Plany i foldery

- Plan to zwykła lista bez harmonogramu. Odpalasz ten, który chcesz.
- **Foldery są opcjonalne.** Plan może leżeć luzem albo w folderze. Folder tworzysz tylko wtedy, kiedy chcesz coś pogrupować.
- Ekran Plans wygląda jak drugi mockup: kafle folderów w kształcie teczki („Summer · No items”, „Routine · 4 items”) i kafle planów.
- **Zawartość planu:** uporządkowana lista ćwiczeń, superserie (grupa 2+ ćwiczeń), notatka. Dla każdego ćwiczenia: lista serii z typem i opcjonalnymi wartościami docelowymi (powtórzenia, ciężar, czas, dystans) oraz czas przerwy.
- **Tworzenie planu:** od zera albo przez „Save as plan” z dowolnego treningu w historii, także zaimportowanego. Ćwiczenia i serie przechodzą 1:1.
- **„Update plan?”:** jeśli trening różnił się od planu (dodana albo usunięta seria, podmienione ćwiczenie, inna kolejność, nowe wartości), po podsumowaniu treningu apka pyta, czy zapisać zmiany w planie.
- Operacje: zmiana nazwy, duplikowanie, przenoszenie do folderu i z folderu, usuwanie. Usunięcie planu nie rusza historii.
- Model danych musi pozwolić później dodać harmonogram bez migracji niszczącej dane.

## 6. Trening na żywo

- Start z planu albo „Empty workout” (trening bez planu).
- **Typy serii:** normal, warm-up (W), drop set (D), failure (F). Serie rozgrzewkowe nie liczą się do rekordów, objętości ani serii na partię.
- **Wiersz serii:** numer albo litera typu, wynik z poprzedniego razu (na szaro, dotknięcie kopiuje wartości), pola wartości zależne od typu ćwiczenia, opcjonalna kolumna RPE (włączana w ustawieniach), pole odhaczenia.
- **Superserie:** grupa ćwiczeń wykonywana naprzemiennie. Timer przerwy startuje dopiero po serii ostatniego ćwiczenia w grupie.
- **Timer przerwy** startuje sam po odhaczeniu serii. Czas bierze z planu, z ćwiczenia albo z ustawień, w tej kolejności.
- **Edycja w trakcie:** dodawanie i usuwanie serii i ćwiczeń, zmiana kolejności przeciąganiem, podmiana ćwiczenia, notatka ćwiczenia i notatka całego treningu.
- **Haptyka:** lekkie stuknięcie przy odhaczeniu serii, mocniejsze przy nowym rekordzie.
- **Dźwięki:** klik przy odhaczeniu serii (także z powiadomienia) i dwa akordy na koniec treningu. Grają z głośnością multimediów i nie zatrzymują muzyki. Można je wyłączyć w ustawieniach.
- **Komunikat o nowym rekordzie** w momencie odhaczenia serii (definicje w sekcji 9).
- **Trwałość:** stan treningu zapisuje się na bieżąco i przetrwa zamknięcie apki oraz restart telefonu.
- **Koniec:** „Finish” pokazuje podsumowanie (czas, objętość, liczba serii, rekordy), potem ewentualnie „Update plan?”. Trening można też porzucić, z potwierdzeniem.

## 7. Timer przerwy i ekran blokady

- **Stałe powiadomienie przez cały trening**, widoczne na ekranie blokady:
  - w trakcie serii: nazwa ćwiczenia, następna seria („Set 2/3 · 66 kg × 8 reps”), czas od startu i przycisk „Complete set”,
  - w trakcie przerwy: odliczanie, „Next: Set 3/3 · …” i przyciski „−15s”, „+15s” i „Skip”,
  - miniatura ćwiczenia, jeśli jego animacja jest na telefonie: postać wypełnia jasnoszare kółko,
  - ikona na grafitowym tle. Kolor przycisków wybiera Android, tak jak w innych apkach.
- **„Complete set”** działa jak odhaczenie w apce: puste wartości bierze z poprzedniego razu i uruchamia przerwę. Nie ma go, dopóki serii brakuje wartości.
- **Koniec przerwy:** wibracja, punktualnie, także przy zablokowanym ekranie i przy uśpionym telefonie. Dźwięk jest opcjonalny w ustawieniach (domyślnie wyłączony).
- **Niegasnący ekran podczas treningu:** opcja w ustawieniach, domyślnie wyłączona.
- Wymaga natywnego kodu Androida (moduł Expo w Kotlinie). Prośba o zgodę na powiadomienia (Android 13+) przy pierwszym treningu.

## 8. Historia

- Kalendarz miesięczny z zaznaczonymi dniami treningowymi, pod nim lista treningów (najnowsze na górze).
- Szczegóły treningu: ćwiczenia, serie, czas, objętość, rekordy z tego treningu.
- Edycja zakończonego treningu (wartości, serie, ćwiczenia, daty, notatki) i usuwanie z potwierdzeniem. Rekordy przeliczają się po edycji.
- „Save as plan” z dowolnego treningu.

## 9. Statystyki: definicje

**Serie robocze** to wszystkie serie oprócz rozgrzewkowych, odhaczone jako wykonane.

- **Objętość serii:** ciężar × powtórzenia. Dla `bodyweight_reps` liczy się tylko dodatkowe obciążenie (asysta daje 0). Dla `duration` i `distance_duration` objętości nie ma.
- **Szacowany maks na 1 powtórzenie (e1RM):**
  - Epley (domyślnie): `w × (1 + r / 30)`,
  - Brzycki (do wyboru w ustawieniach): `w × 36 / (37 − r)`,
  - dla `r = 1` e1RM = `w`,
  - liczony tylko z serii, w których `r ≤ 10`.
- **Rekordy dla ćwiczenia:**
  - heaviest weight,
  - best e1RM,
  - best set volume,
  - best session volume (suma objętości ćwiczenia w jednym treningu),
  - most reps (w jednej serii),
  - rep records: dla każdego `r` od 1 do 12 największy ciężar z serii o co najmniej `r` powtórzeniach.
- **Nowy rekord w trakcie treningu:** seria pobija dotychczasowy heaviest weight, best e1RM, best set volume albo rep record. Porównanie obejmuje historię sprzed treningu i wcześniejsze serie z bieżącego treningu.
- **Serie na partię mięśniową:** każda seria robocza daje 1 dla każdego mięśnia głównego i 0,5 dla każdego pomocniczego.
- **Grupy mięśni** (tylko wykres radarowy):
  - Chest: chest,
  - Shoulders: shoulders, neck,
  - Arms: biceps, triceps, forearms,
  - Legs: quadriceps, hamstrings, glutes, calves, abductors, adductors,
  - Core: abdominals,
  - Back: lats, middle back, lower back, traps.

  Grupa liczy się jak jeden mięsień: seria daje jej 1, jeśli należy do niej którykolwiek mięsień główny, a 0,5, jeśli tylko pomocnicze. Seria przysiadów to jedna seria na nogi, niezależnie od liczby zaangażowanych mięśni nóg.

**Ekran Stats (góra):**
1. **Last 7 days:** sylwetka (przód i tył) z podświetlonymi trenowanymi mięśniami i liczba treningów.
2. **Sets per muscle group:** wykres z wyborem mięśni. Zakresy: 30 dni, 3 miesiące, rok, całość.
3. **Muscle distribution (chart):** wykres radarowy serii na grupę mięśni, bieżący miesiąc na tle poprzedniego.
4. **Muscle distribution (body):** mapa ciepła na sylwetce dla wybranego tygodnia, przełączana tydzień po tygodniu.

**Ekran Stats (dół):** lista wszystkich ćwiczeń z wyszukiwarką i filtrami (mięsień, sprzęt, własne). Biblioteka ćwiczeń mieszka tutaj.

**Szczegóły ćwiczenia:**
- animacja, jeśli jest na telefonie, z podpisem „© Gym visual” (jeśli nie ma na nim żadnych, przycisk pobierania), a pod nią rozwijane instrukcje z bazy,
- podsumowanie rekordów,
- wykres w czasie dla każdej metryki (heaviest weight, e1RM, best set volume, session volume, total reps), z zakresami jak wyżej,
- tabela rep records,
- historia ćwiczenia (wszystkie treningi, w których wystąpiło).

Bez limitu czasu: wszystkie zakresy, także „całość”, są dostępne.

## 10. Dashboard (kafle)

- Siatka kafli w dwóch rozmiarach: **small** (pół szerokości) i **wide** (cała szerokość).
- **Układ kafla:** wartość (duża liczba albo kółko) na górze, pod nią biała nazwa i mniejszy szary opis. Tak samo wyglądają kafle z wynikami treningu.
- **Ikona suwaków** na każdym kaflu otwiera jego opcje: rozmiar, konfigurację, zmianę układu i usunięcie. Kafel „+” za pozostałymi i „+” w nagłówku dodają nowy.
- Zmiana układu: przytrzymanie kafla albo opcja kafla włącza tryb edycji. Wtedy przeciągasz kafle i usuwasz je krzyżykiem.
- **Typy kafli:**
  - `last_workout` (small, do wyboru wide): liczba serii, nazwa i kiedy, na wide także objętość,
  - `body_weight` (small): ostatnia wartość i kiedy dodana („31 min ago”). Dotknięcie dodaje wpis, szczegóły pokazują wykres i listę wpisów,
  - `dot_calendar` (wide, wyższy od innych): 3 ostatnie miesiące, jedna kropka na dzień, poświata na dniach treningowych, dzisiejszy dzień wyróżniony, przyszłe dni przygaszone. Pod spodem ten tydzień: liczba treningów w kółku i ich nazwy,
  - `volume_7d` (wide, do wyboru small): objętość z ostatnich 7 dni; wide to niski pasek z nazwą po lewej i wartością po prawej,
  - `workouts_week` (small): liczba treningów w tym tygodniu w kółku z cyfrą,
  - `exercise_metric` (small, do wyboru wide): wybrane ćwiczenie i metryka (e1RM albo heaviest weight).
- **Domyślny układ:** last_workout + body_weight, dot_calendar, volume_7d.

## 11. Ustawienia

- Jednostki: kg (domyślnie) albo lbs.
- Wzór e1RM: Epley (domyślnie) albo Brzycki.
- Kolor akcentu: Off (czysty monochrom, domyślnie), Lime, Orange i kilka innych. Akcent pojawia się tylko przy rekordach i aktywnej serii.
- Domyślny czas przerwy.
- Kolumna RPE: włączona albo wyłączona (domyślnie).
- Dźwięki serii i treningu: włączone (domyślnie) albo wyłączone.
- Dźwięk na koniec przerwy: włączony albo wyłączony (domyślnie).
- Niegasnący ekran podczas treningu: włączony albo wyłączony (domyślnie).
- Kopia zapasowa: wybór folderu, „Back up now”, „Restore from backup”, informacja o dacie ostatniej kopii.
- Animacje ćwiczeń: pobranie, dodanie z pliku, informacja, czy są na telefonie, link do Gym visual.
- Import z Hevy.

## 12. Kopia zapasowa

- **Automatyczna:** po każdym zakończonym treningu apka zapisuje pełną kopię do folderu wybranego przez Storage Access Framework (zgoda na folder jest trwała). Trzyma 10 ostatnich plików i usuwa starsze.
- **Format:** jeden plik JSON z `schemaVersion`, datą utworzenia i wszystkimi danymi (ćwiczenia własne, notatki, plany, foldery, treningi, masa ciała, kafle, ustawienia).
- **Przywracanie:** wybór pliku, walidacja, potwierdzenie, zastąpienie wszystkich danych. Plik ze starszą wersją schematu jest migrowany przy przywracaniu.
- Bez ręcznego eksportu przez „Udostępnij” w pierwszej wersji.

## 13. Import z Hevy

- Wejście: plik CSV z eksportu Hevy. Kolumny: `title, start_time, end_time, description, exercise_title, superset_id, exercise_notes, set_index, set_type, weight_kg, reps, distance_km, duration_seconds, rpe`, przy jednostkach imperialnych `weight_lbs` i `distance_miles`. Daty w czasie lokalnym, np. `5 Jan 2026, 18:05`. Serie bez powtórzeń i bez czasu są pomijane, a ich liczba podana.
- **Dopasowanie ćwiczeń:**
  - automatyczne do bazy (normalizacja nazw, np. „Bench Press (Barbell)” → „Barbell Bench Press”, plus słownik aliasów),
  - ekran rozstrzygania dla niedopasowanych: wskaż odpowiednik albo utwórz własne ćwiczenie,
  - zapamiętanie decyzji, żeby kolejny import ich nie powtarzał.
- Ponowny import tego samego pliku nie tworzy duplikatów.
- Prawdziwy plik użytkownika nigdy nie trafia do repo. Testy używają syntetycznego pliku w tym samym formacie.

## 14. Wygląd

- **Tylko ciemny motyw.** Tło czysto czarne, kafle grafitowe z delikatnym pionowym gradientem i cienką jaśniejszą krawędzią, mocno zaokrąglone rogi. Wzór: dwa mockupy, od których zaczął się projekt.
- **Czcionka Inter** (licencja OFL, plik licencji w repo). Wielkie tytuły ekranów, duże cyfry w kaflach z mniejszą, przygaszoną jednostką.
- **Monochrom.** Wyróżnienia przez jasność i poświatę (świecące kropki), nie przez kolor. Poświata oznacza: dzisiejszy dzień w kalendarzu, dni treningowe, nowy rekord, aktywną serię. Mięśnie na sylwetce w skali od ciemnoszarego do białego.
- **Ikony** liniowe, cienkie. Okrągłe przyciski w nagłówku (suwaki, plus).
- **Dolny pasek** w kształcie zaokrąglonej pigułki.
- **Pytania i komunikaty** we własnych okienkach w stylu apki, nigdy w systemowych: ikona, tytuł, treść i przyciski jeden pod drugim, główny na górze i biały. Gdy odpowiedź coś bezpowrotnie usuwa, główny jest przycisk, który nic nie zmienia. Okienka z polem do wpisania wyglądają tak samo.
- **Panele** wysuwane z dołu zamyka „Done”, dotknięcie tła albo pociągnięcie za górę w dół.
- **Czytelność:** każdy tekst ma kontrast co najmniej 4,5:1 na każdym tle z motywu. Liczby od tysiąca mają odstęp („35 895 kg”).
- **Animacje** płynne i sprężyste (otwieranie kafli, przeciąganie, pasek treningu), bez fajerwerków.
- Wszystkie kolory, promienie, odstępy i style tekstu wyłącznie z tokenów motywu.

## 15. Zasady danych

- Ciężar zawsze w kg, dystans w metrach, czas w sekundach, znaczniki czasu jako UTC w milisekundach. Konwersja jednostek tylko przy wyświetlaniu i wprowadzaniu.
- Identyfikatory tekstowe (UUID).
- Migracje nie mogą tracić danych. Nowe funkcje (np. harmonogram) dochodzą jako nowe tabele albo kolumny z wartością domyślną.
- Rekordy i statystyki liczone z danych źródłowych (serie), nie przechowywane jako jedyne źródło prawdy. Cache jest dopuszczalny, jeśli da się go odbudować.
