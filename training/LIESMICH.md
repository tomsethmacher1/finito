# Bots für Finito trainieren

Die Bots haben zwei Arten von Netzen. Sie werden getrennt trainiert und liegen in getrennten Dateien.

- **Kampf** (`kampf-1`, `-2`, `-3` für Leicht, Mittel, Schwer): Bewegung im Gefecht, Zielen, Vorhalten, Deckung, Fähigkeiten.
- **Strategie** (`strategie-dm`, `-tdm`, `-zone`, `-sd`, eins je Modus): wohin ein Bot geht und wann er kämpft, hält oder sich zurückzieht.

Beim Training des einen Netzes bleibt das andere unverändert.

## Am einfachsten (Windows)

1. Node.js von https://nodejs.org installieren.
2. `Training starten.bat` doppelklicken und eine Zahl eingeben.

## Mit Befehlen

    node train.mjs kampf --stufe 3 --min 20          Kampf auf Schwer, 20 Minuten
    node train.mjs strategie --modus zone --min 20   Strategie für Zonen
    node train.mjs alles --min 10                    alle sieben Netze, je 10 Minuten
    node train.mjs test --spiele 80                  prüfen, nichts ändern
    node train.mjs uebernehmen --spiele 80           prüfen und Besseres übernehmen

Mit `--weiter` geht es beim besten bisherigen Stand weiter. Ohne `--weiter` beginnt das Netz neu.

## Wie ein Netz ins Spiel kommt

`uebernehmen` lässt jedes Netz auf neuen Matches gegen die ursprünglichen Bots antreten. Es kommt nur hinein, wenn seine Siegquote sicher über 50 % liegt. Das Ergebnis steht in `brain.json` neben `index.html`. Löschst du die Datei, spielen die Bots wieder nach den festen Regeln.

Ändern sich Waffen, Karten oder Fähigkeiten im Spiel, muss auch der Ordner `regeln` erneuert werden.
