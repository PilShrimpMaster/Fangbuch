# Fangbuch

Persönliches Angel-Fangbuch als Web-App (PWA) für iPhone und Desktop.

**Funktionen:** Fänge mit mehreren Fotos, GPS-Standort und automatischem Wetter (Open-Meteo), Ausrüstung, Schnelleintrag, Angeltage ohne Fang, Spots auf der Karte (OpenStreetMap), Statistik mit Heatmap, Erfolgsquoten und Entwicklung, Beißzeiten-Prognose aus den eigenen Daten, Jahresrückblick, Schonzeiten und Mindestmaße mit Warnung, Abzeichen, Saisonziele, Artenliste, Fischarten-Lexikon, CSV-Export und Backup, Offline-Modus und Sync zwischen Geräten über Supabase.

## Aufbau

- Reines HTML/CSS/JavaScript, kein Build-Schritt. Läuft direkt auf GitHub Pages.
- Daten liegen lokal in IndexedDB und werden optional mit Supabase synchronisiert (`config.js`).
- `sw.js` sorgt dafür, dass die App offline startet.
- Leaflet 1.9.4 und supabase-js 2.45.4 liegen unter `vendor/` (eigene Lizenzen).

## Supabase einrichten

1. Projekt auf supabase.com anlegen.
2. Das SQL aus `supabase.sql` im SQL Editor ausführen.
3. Unter Authentication → Sign In / Providers → Email „Confirm email“ ausschalten.
4. Project URL und den anon/publishable Key in `config.js` eintragen.

Der anon/publishable Key ist für den Browser gedacht. Row Level Security sorgt dafür, dass jede Person nur ihre eigenen Daten und Fotos sieht. Den service_role Key niemals eintragen.

## Hinweis

Schonzeiten und Mindestmaße sind Richtwerte und je Bundesland und Gewässer verschieden. Verbindlich sind die Landesfischereiverordnung und der Erlaubnisschein.
