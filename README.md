# Schundblatt

Lückensatzspiel für 3 bis 20 Personen im selben Raum. Reihum ist jemand Chefredaktion und liest eine Schlagzeile mit Lücke vor. Alle anderen füllen sie am Handy mit einem Begriff aus ihrer Hand. Die beste kommt auf die Titelseite, die schwächste in den Papierkorb.

## Aufbau

| Datei | Zweck |
| --- | --- |
| `karten.js` | Alle Sätze und Begriffe, dazu die Beugung. Oben steht, wie ihr eigene ergänzt |
| `texte.js` | Bildunterschriften des Mopses und Sprüche im Abspann |
| `engine.js` | Alle Spielregeln |
| `dienst.js` | Verarbeitet Anfragen, prüft Rechte |
| `app.js`, `style.css` | Handy, Leitung, großer Bildschirm |
| `zeichnung.js`, `bilder.js` | Gezeichneter Mops, eigene Hintergründe |
| `ton.js` | Geräusche und Musik |
| `supabase/` | Serverfunktion `schundblatt` und Tabellen |
| `test/` | Rechentest, Probeserver, Browser-Test |

`engine.js`, `karten.js` und `dienst.js` laufen auch auf dem Server. Nach einer Änderung nach `supabase/functions/schundblatt/` kopieren und die Function neu einspielen. Bei jeder Veröffentlichung `?v=N` in `index.html` erhöhen.

## Datenschutz

Wer welche Schlagzeile geschrieben hat, verlässt den Server erst nach der Wahl. Beim Beenden wird alles gelöscht, sonst automatisch nach sechs bis sieben Stunden ohne Aktivität.
