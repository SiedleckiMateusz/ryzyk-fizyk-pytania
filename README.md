# Ryzyk fizyk — pytania

Statyczna aplikacja do losowania pytań i odkrywania odpowiedzi.

Prosta aplikacja do losowania pytań i odkrywania odpowiedzi. Po pokazaniu odpowiedzi można oznaczyć pytanie jako użyte. Nie bierze ono wtedy udziału w losowaniu aż do resetu oznaczeń. Nieoznaczone pytanie może się powtórzyć.

## Przygotowanie pytań

Zastąp przykładowy plik `questions.csv` własnym plikiem z Excela: wybierz **Zapisz jako → CSV UTF-8**. W pierwszym wierszu wpisz dokładnie `pytanie` i `odpowiedz`, w tej kolejności; w kolejnych wierszach umieść pytania i odpowiedzi. Obsługiwane są separatory przecinek i średnik oraz pola ujęte w cudzysłów.

```csv
pytanie,odpowiedz
Jaka jest stolica Polski?,Warszawa
"Ile to 2,5 + 2,5?",5
```

Wgraj plik do katalogu głównego repozytorium pod nazwą `questions.csv`. Pytania i odpowiedzi w publicznym repozytorium są dostępne dla wszystkich, nawet przed odkryciem odpowiedzi w aplikacji.

## GitHub Pages

Umieść pliki aplikacji w katalogu głównym domyślnej gałęzi repozytorium. W GitHub przejdź do **Settings → Pages**, wybierz **Deploy from a branch**, gałąź domyślną i katalog **/(root)**, a następnie zapisz. Adres strony pojawi się w ustawieniach Pages po wdrożeniu.

## Uruchomienie lokalne

W katalogu aplikacji uruchom `python3 -m http.server 8000` i otwórz `http://localhost:8000/`. Nie otwieraj `index.html` bezpośrednio jako pliku: przeglądarka może zablokować odczyt CSV. Testy można uruchomić poleceniem `npm test` (wymagany Node.js).

## Oznaczenia

Oznaczenia są przechowywane w pamięci przeglądarki (`localStorage`) na danym urządzeniu, również po zamknięciu strony. Nie są synchronizowane między urządzeniami; wyczyszczenie danych witryny je usuwa. Kolejność różnych wierszy w pliku można zmieniać bez utraty oznaczeń, ale zmieniona treść pytania lub odpowiedzi jest traktowana jak nowa para. Powtórzone identyczne pary są liczone osobno. Jeśli pamięć przeglądarki jest niedostępna lub zapisane dane są uszkodzone, aplikacja wyświetli komunikat i nie będzie oznaczać pytań; sprawdź ustawienia pamięci witryny lub usuń jej dane w przeglądarce.
