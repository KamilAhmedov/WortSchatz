<div align="center">

# 📘 WortSchatz

**Ein selbst gehosteter Vokabeltrainer für Deutsch — mit verteilter Wiederholung, KI-Unterstützung und dreisprachiger Oberfläche.**

Ihre Wörter, Ihre Datenbank, Ihre API-Schlüssel. Nichts wird mit irgendjemandem geteilt.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com)

[English](README.md) · [Türkçe](README.tr.md) · [Azərbaycanca](README.az.md) · **Deutsch**

</div>

---

## Worum geht es?

WortSchatz ist ein persönlicher Vokabeltrainer für Deutsch. Sie fügen Wörter hinzu, die App
entscheidet, wann Sie sie wiedersehen sollten, und lässt Sie auf verschiedene Arten üben.
Optional binden Sie Ihren eigenen KI-Anbieter ein: neue Wörter automatisch ausfüllen, kurze
Geschichten aus Ihrem eigenen Wortschatz schreiben lassen, Übersetzungsübungen machen und mit
einem Deutsch-Tutor chatten.

Es ist **kein** SaaS. Kein zentraler Server, kein gemeinsames Konto-System, keine Telemetrie.
Sie legen Ihr eigenes Supabase-Projekt an, führen eine einzige SQL-Datei aus, und die App gehört
Ihnen. Die Daten jedes Lernenden sind auf Datenbankebene durch Row Level Security getrennt.

> [!NOTE]
> Die Registrierung ist bewusst geschlossen. Konten legen Sie im Supabase-Dashboard an — siehe
> [Konten & Benutzerverwaltung](#-konten--benutzerverwaltung). Für eine persönliche oder kleine
> Installation ist das die sicherste Variante.

---

## 📑 Inhalt

- [Funktionen](#-funktionen)
- [Screenshots](#-screenshots)
- [Technik](#-technik)
- [Erste Schritte](#-erste-schritte)
- [Konten & Benutzerverwaltung](#-konten--benutzerverwaltung)
- [KI — mit eigenem Schlüssel](#-ki--mit-eigenem-schlüssel)
- [Veröffentlichen](#-veröffentlichen)
- [Limits der kostenlosen Tarife](#-limits-der-kostenlosen-tarife)
- [Sicherheitshinweise](#-sicherheitshinweise)
- [Bekanntes Verhalten](#-bekanntes-verhalten)
- [Mehrsprachige Oberfläche](#-mehrsprachige-oberfläche)
- [Projektstruktur](#-projektstruktur)
- [Roadmap](#-roadmap)
- [Lizenz](#-lizenz)

---

## ✨ Funktionen

Die App besteht aus **sieben Bildschirmen** und einem **Assistenten**, der von überall erreichbar
ist. Dieser Abschnitt erklärt, wofür jeder einzelne da ist.

### 🔁 Wiederholen — die Kernschleife

Der Bildschirm, den Sie täglich öffnen. Er zeigt nur die Wörter, die tatsächlich fällig sind —
eine Karte nach der anderen.

Tippen Sie die Karte an, um sie umzudrehen. Vorne steht das deutsche Wort mit farbig markiertem
Artikel (`der` blau, `die` rot, `das` grün); hinten die Bedeutung, die Grammatiknotiz (Plural,
Partizip II, geforderter Kasus) und ein Beispielsatz. Eine Lautsprecher-Schaltfläche liest das
Wort auf Deutsch vor.

Danach bewerten Sie sich auf vier Stufen — **Schwer · Mit Mühe · Gewusst · Sehr leicht** — und
der Plan entscheidet, wann das Wort zurückkommt. Dahinter steckt der klassische
SM-2-Algorithmus: Jedes Wort hat sein eigenes Intervall und seinen Ease-Faktor, richtige
Antworten schieben es weiter hinaus, Fehler holen es zurück. Die Intervalle wachsen schrittweise
und enden bei 60 Tagen, damit nichts für immer aus der Rotation verschwindet.

Zwei Extras: ein Schalter, der bestimmt, ob **das deutsche Wort oder die Bedeutung** vorne steht
(nützlich, um beide Richtungen zu üben), und eine Liste dessen, was heute noch übrig ist — tippen
Sie ein Wort an, um es nach vorn zu holen.

### 📋 Wortliste — Ihr Wörterbuch

Alles, was Sie je hinzugefügt haben, an einem Ort. Am Desktop als Tabelle, auf dem Handy als
Karten; beide zeigen Artikel, Wort, Bedeutung, Schlagwörter, Lernstand und nächsten Termin.

- **Suche, die Tippfehler verzeiht.** Sie toleriert Schreibfehler und normalisiert Umlaute
  (`ö` ↔ `oe`), `ß` sowie türkische und aserbaidschanische Zeichen. Gibt es keine exakte
  Übereinstimmung, sagt sie das und zeigt die nächstbesten Treffer statt einer leeren Seite.
- **Filter und Sortierung** nach Artikel, Kategorie und Fortschritt — neueste, älteste, A→Z, am
  wenigsten gelernt, meiste Fehler.
- **Alles direkt bearbeitbar**, auch die rohen SRS-Werte (Intervall und nächstes Datum), falls
  Sie ein Wort von Hand neu einplanen wollen.
- **Aktionen mit einem Klick:** ein Wort als vollständig gelernt markieren oder löschen (mit
  Rückfrage).
- **Lange Beispielsätze** öffnen sich in einem kleinen, verschiebbaren Fenster zum Kopieren.
- **Export** nach Excel oder PDF: Spalten, Kategorie, Seitenausrichtung und Farbschema wählbar.
  Inhalt *und* Dateiname folgen der Oberflächensprache.
- **Seitennavigation** mit 20 / 50 / 100 Zeilen pro Seite, die Auswahl wird gemerkt.

### ➕ Wort hinzufügen — einzeln oder von der KI

Ein kurzes dreistufiges Formular: das deutsche Wort, dann Bedeutung und Artikel, dann die
optionalen Details (Beispielsatz, Grammatiknotiz, Kategorien).

Mit einem KI-Schlüssel füllt die Schaltfläche **Mit KI ausfüllen** alles allein aus dem Wort:
Artikel, die wichtigsten Bedeutungen in sinnvoller Reihenfolge, ein Beispielsatz und eine
kompakte Grammatiknotiz. In welcher Sprache die Bedeutung geschrieben wird, wählen Sie
unabhängig von der Oberflächensprache. Gespeichert wird erst, wenn Sie es geprüft haben.

Das Formular **warnt außerdem, wenn ein Wort schon in Ihrer Liste steht**, und zeigt den
vorhandenen Eintrag — so entstehen keine unbemerkten Dubletten.

### 🎮 Üben — fünf Wege zum Drill

Ein Spielbereich getrennt vom Wiederholungsplan; für zusätzliche Runden, ohne den SRS-Rhythmus
zu stören.

| Modus | Was Sie tun |
|-------|-------------|
| **Gemischt** | Abwechselnd den Artikel raten und das deutsche Wort schreiben. |
| **Gegen die Zeit** | 60 Sekunden, so viele Artikel wie möglich. |
| **Multiple Choice** | Die richtige Bedeutung aus vier Optionen wählen. |
| **Zuordnen** | Deutsche Wörter mit ihren Bedeutungen verbinden, fünf Paare pro Runde. |
| **KI-Übung** | Vorgegebene Sätze ins Deutsche übersetzen und bewerten lassen. |

Vor jeder Runde wählen Sie, **wie viele** Wörter und **welche**: völlig zufällig, geringster
Fortschritt, meiste Fehler, nie geübt oder am längsten nicht wiederholt. Sie sammeln Punkte,
bauen mit richtigen Antworten in Folge eine Serie auf und sehen am Ende eine Auswertung — Bestwert
und längste Serie werden je Modus gespeichert.

Der **KI-Modus** ist der umfangreichste. Er schreibt Beispielsätze rund um Ihren eigenen
Wortschatz auf dem gewählten Niveau, zeigt den Satz in Ihrer Sprache (beim Überfahren erscheint
die Wort-für-Wort-Zuordnung) und bewertet Ihre deutsche Übersetzung. Zwei Dinge machen ihn
praktisch:

- **Gestaffelte Tipps.** Zusätzlich zu den Hinweisen des Modells leitet die App kostenlose aus
  dem Satz selbst ab: die Wortanzahl, dann eine Anfangsbuchstaben-Maske
  (`D·· F······ i·· o·····`), dann die ersten Wörter.
- **Sofortiger Selbstvergleich.** Vergleicht Ihre Antwort Wort für Wort mit dem Ziel, ganz ohne
  Modellanfrage — richtig, nur Groß-/Kleinschreibung, fehlend oder zu viel, jeweils farbig. Sofort
  und ohne Verbrauch von API-Kontingent.

### 📈 Fortschritt — Ihre Tagesübersicht

Der „Wo stehe ich heute"-Bildschirm. Oben sagt Ihnen ein Panel, wie viele Wörter fällig sind, und
bringt Sie direkt zur Wiederholung — oder gratuliert, wenn der Tag geschafft ist. Daneben zeigt
ein Ring, welcher Anteil Ihres Wortschatzes bereits gelernt ist.

Darunter: Ihre **Lernserie**, die heutige Aktivität und wie viele Wörter warten; anschließend
vier Karten, die den Wortschatz in gesamt / gelernt / im Lernen / neu aufteilen.

Auf diesem Bildschirm liegt auch die **Geschichte des Tages** — eine optionale KI-Funktion, die
einen kurzen deutschen Text aus *Ihren* Wörtern schreibt. Sie wählen das Niveau (A1–C1), eines
von 14 Genres (Alltag, Dialog, lustig, Rätsel, Abenteuer, Nachrichten, Brief, Tagebuch,
Interview, Rezept, Märchen, Science-Fiction, Rezension, Anleitung), die Länge und die Auswahl der
Wörter. Die Geschichte lässt sich vorlesen, in die von Ihnen gewählte Sprache übersetzen und mit
einem kleinen Glossar der schwierigeren Wörter versehen.

Ganz unten: die Kategorien, die Sie am meisten nutzen, und die Wörter, bei denen Sie am
häufigsten danebenliegen.

### 📊 Statistik — die ausführliche Sicht

Hier wohnen die Zahlen, in sieben Panels:

- Übersicht: Wörter gesamt, wie viele gelernt sind, Lernserie, heutige Aktivität.
- **Lernstand** — Ring aus gelernt / im Lernen / neu.
- **Artikelverteilung** — wie sich Ihr Wortschatz auf `der`, `die`, `das` verteilt.
- **7-Tage-Vorschau** — wie viele Wiederholungen die kommenden Tage bringen, damit Sie kein
  Stau überrascht.
- **Beherrschung nach Kategorie** — ein Fortschrittsbalken je Kategorie.
- **30-Tage-Aktivität** — Wiederholungen und Übungsfragen des letzten Monats.
- **Persönliche Rekorde** — Bestwert und längste Serie je Übungsmodus, mit den Abzeichen
  Neuling / Meister / Legende.

Unten finden Sie einen **Bericht zu einem einzelnen Wort**: Suchen Sie es und sehen Sie, wie oft
Sie ihm begegnet sind, wie oft Sie falschlagen, den Lernstand und einen Schwierigkeitsindex, der
steigt, wenn Sie sich schwertun, und fällt, wenn Sie richtigliegen.

### ⚙️ Einstellungen

Zwei Tabs.

**API-Schlüssel** — ein Feld je Dienst (Groq, Gemini, ElevenLabs), standardmäßig maskiert mit
Anzeigen/Verbergen-Schalter, einem Status-Hinweis, ob ein Schlüssel gesetzt ist, und einem
direkten Link zur Ausgabestelle. Beim ElevenLabs-Feld gibt es eine **Testschaltfläche**, die
einen Beispielsatz spricht — so prüfen Sie den Schlüssel sofort.

**KI** — weisen Sie jeder KI-Aufgabe getrennt einen Anbieter *und* ein Modell zu: Wörter
hinzufügen, Geschichte des Tages, KI-Übung und Chat-Assistent. Jede Modellkarte zeigt geschätzte
**Stärke** und **Geschwindigkeit** und markiert das stärkste verfügbare Modell, damit ein starkes
Modell die Grammatik erklärt und ein schnelles den Alltag erledigt. Änderungen gelten sofort.

### 💬 Assistent — auf jedem Bildschirm

Eine Chat-Blase in der Ecke, erreichbar, während Sie etwas anderes tun. Er kennt Ihren
Wortschatz, Sie können ihn also zu Ihren eigenen Wörtern befragen.

Schnellzugriffe decken die häufigen Anliegen ab: Wort hinzufügen, meinen Satz korrigieren, ein
Wort erklären, Grammatikfrage, Sprechübung, meine schweren Wörter, Prüfen Sie mich,
Beispielsätze. Sie können auch frei schreiben.

Wenn Sie ihn bitten, ein Wort hinzuzufügen, schreibt er nicht direkt in Ihre Liste — er füllt
eine Karte aus, die Sie zuerst bearbeiten und bestätigen. Seine **Antwortsprache ist eine eigene
Einstellung**: Sie können Erklärungen auf Türkisch lesen, während die deutschen Beispiele deutsch
bleiben. Anbieter und Modell lassen sich ebenfalls hier wechseln, ohne das Gespräch zu verlassen.

### Überall in der App

- **Drei Oberflächensprachen** — Türkisch, Aserbaidschanisch und Deutsch — jederzeit über die
  Navigationsleiste umschaltbar, die Wahl wird gespeichert.
- **Sofortige Synchronisierung.** Ihre Wortliste wird einmal geladen, von allen Bildschirmen
  geteilt und über Supabase Realtime aktuell gehalten. Ein Tab-Wechsel lädt nichts neu; eine
  Änderung an einer Stelle erscheint überall gleichzeitig.
- **Funktioniert am Handy.** Das Layout passt sich kleinen Bildschirmen an: Navigationsleiste
  unten, Listen als Karten, Vollbild-Assistent und fingergroße Antwortknöpfe.
- **Aussprache.** Deutsch über ElevenLabs, wenn ein Schlüssel vorhanden ist, sonst automatisch
  die deutsche Stimme des Browsers.
- **Ihre Daten bleiben Ihre.** Jede Zeile gehört genau einem Konto, und die Datenbank selbst
  weigert sich, fremde herauszugeben — siehe [Sicherheitshinweise](#-sicherheitshinweise).

---

## 📸 Screenshots

<div align="center">

| Wiederholen | Wortliste |
|:--:|:--:|
| <img src="docs/screenshots/review.png" width="400" alt="Wiederholungskarten"> | <img src="docs/screenshots/list.png" width="400" alt="Wortliste"> |

| Üben | Fortschritt |
|:--:|:--:|
| <img src="docs/screenshots/practice.png" width="400" alt="Übungsmodi"> | <img src="docs/screenshots/progress.png" width="400" alt="Fortschrittsseite"> |

</div>

---

## 🧱 Technik

| Ebene | Wahl |
|-------|------|
| Oberfläche | React 18 + Vite, schlichtes CSS mit Design-Tokens |
| Backend | Supabase (Postgres, Auth, Row Level Security, Realtime) |
| Diagramme | Recharts |
| Export | ExcelJS, jsPDF |
| KI | Google Gemini und/oder Groq — Schlüssel vom Nutzer, direkt aus dem Browser |
| Sprache | ElevenLabs (optional), mit Web-Speech-API als Rückfall |

Sie müssen kein eigenes Backend schreiben, betreiben oder patchen. Die Sicherheitsregeln setzt
die Datenbank durch.

---

## 🚀 Erste Schritte

Diese Anleitung setzt **keinerlei Vorkenntnisse** voraus. Jeder Schritt sagt genau, worauf Sie
klicken und was Sie eintippen. Lassen Sie sich Zeit — insgesamt dauert es etwa 15 Minuten.

Es gibt zwei Teile:

1. **Datenbank anlegen** (Schritte 1–3) — das muss jeder machen.
2. **App starten** (Schritt 4) — *entweder* online (ohne etwas zu installieren) *oder* auf dem
   eigenen Rechner.

---

### Schritt 1 · Kostenloses Supabase-Projekt anlegen

Supabase ist der Dienst, der Ihre Wörter speichert. Der kostenlose Tarif reicht völlig.

1. Gehen Sie auf **[supabase.com](https://supabase.com)** und klicken Sie auf **Start your
   project**. Melden Sie sich mit GitHub oder einer E-Mail-Adresse an.
2. Klicken Sie danach auf den grünen Knopf **New project**.
3. Füllen Sie das Formular aus:
   - **Name** — beliebig, zum Beispiel `wortschatz`.
   - **Database Password** — auf *Generate a password* klicken und das erzeugte Passwort **in
     eine Textdatei kopieren und sichern**. Es wird Ihnen nicht noch einmal gezeigt. (Für diese
     App brauchen Sie es nicht, aber es später zu verlieren ist lästig.)
   - **Region** — die Region wählen, die Ihrem Wohnort am nächsten liegt. Das macht die App
     schneller.
4. Auf **Create new project** klicken und etwa eine Minute warten.

---

### Schritt 2 · Tabellen anlegen

Ihre Datenbank ist jetzt noch leer. Dieser Schritt legt alles an, was die App braucht — ein
einziges Kopieren und Einfügen.

1. Klicken Sie links in der Seitenleiste auf **SQL Editor**.
2. Klicken Sie oben auf **New query**.
3. Öffnen Sie nun die Datei
   **[`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql)** aus diesem
   Repository. Klicken Sie auf GitHub die Datei an, dann auf **Raw** (oder das Kopiersymbol),
   markieren Sie alles (`Strg+A`, am Mac `Cmd+A`) und kopieren Sie es (`Strg+C` / `Cmd+C`).
4. Zurück im Supabase-SQL-Editor: in das große leere Feld klicken und einfügen
   (`Strg+V` / `Cmd+V`).
5. Auf den grünen Knopf **Run** klicken (unten rechts, oder `Strg+Enter`).

Es sollte **Success. No rows returned** erscheinen. Das ist richtig — der Befehl legt Tabellen an
und liefert keine Daten zurück.

> [!NOTE]
> Diese Datei legt die drei Tabellen an, die Sicherheitsregeln, die die Wörter jedes Nutzers
> privat halten, und die Einstellungen für Live-Aktualisierungen. Ein zweiter Durchlauf schadet
> nicht.

---

### Schritt 3 · Ihre zwei Verbindungswerte kopieren

Die App muss wissen, *wo* Ihre Datenbank liegt und *wie* sie mit ihr spricht. Das sind zwei
Textstücke, die Sie gleich einfügen.

1. Klicken Sie links unten auf das **Zahnrad (Settings)**.
2. Öffnen Sie **API Keys**.
3. Suchen Sie im Tab **API Keys** den **Publishable key**. Er beginnt mit `sb_publishable_…`.
   Klicken Sie auf das Kopiersymbol daneben und legen Sie ihn vorläufig in einer Textdatei ab.
   - Wird noch kein Schlüssel angezeigt, klicken Sie zuerst auf **Create new API keys**.
   - Ist Ihr Projekt älter und bietet nur **Legacy API Keys**, öffnen Sie diesen Tab und kopieren
     stattdessen den **`anon`**-Schlüssel. Er beginnt mit `eyJ…`. Beide funktionieren.
4. Außerdem brauchen Sie die **Project URL**. Klicken Sie oben im Dashboard auf **Connect**; die
   Adresse sieht aus wie `https://abcdefghijklmnop.supabase.co`. Kopieren Sie sie ebenfalls.

> [!IMPORTANT]
> Auf derselben Seite sehen Sie einen **Secret key** (`sb_secret_…`) oder einen
> **`service_role`**-Schlüssel. **Verwenden Sie diese hier niemals** und geben Sie sie nicht
> weiter. Sie gewähren vollen Zugriff auf Ihre Datenbank und ignorieren alle Sicherheitsregeln.
> In diese App gehört nur der **Publishable-/anon**-Schlüssel — er ist dafür gemacht, in einer
> Website sichtbar zu sein.

---

### Schritt 4 · Die App starten

Wählen Sie nun einen der beiden Wege.

<details open>
<summary><b>Weg A — Online stellen, ohne etwas zu installieren (für Einsteiger empfohlen)</b></summary>

<br>

Sie brauchen weder Terminal noch Node.js noch sonst ein Programm. Alles passiert im Browser.

**A1. Den Code in Ihr eigenes GitHub-Konto holen**

- Wenn Sie das hier auf GitHub lesen, klicken Sie oben rechts auf **Fork** und bestätigen Sie.
  Jetzt haben Sie Ihre eigene Kopie.
- (Haben Sie den Code stattdessen als ZIP heruntergeladen, siehe weiter unten
  [Das Projekt zu GitHub hochladen](#das-projekt-zu-github-hochladen).)

**A2. Mit Vercel verbinden**

1. Gehen Sie auf **[vercel.com](https://vercel.com)** und registrieren Sie sich mit Ihrem
   GitHub-Konto.
2. Klicken Sie auf **Add New…** → **Project**.
3. Suchen Sie Ihr `WortSchatz`-Repository in der Liste und klicken Sie auf **Import**.
4. Vercel erkennt das Projekt automatisch. **Ändern Sie die Build-Einstellungen nicht.**

**A3. Ihre zwei Werte einfügen**

Öffnen Sie auf derselben Seite den Bereich **Environment Variables** und legen Sie zwei Einträge
an:

| Name | Value (Wert) |
|------|--------------|
| `VITE_SUPABASE_URL` | die Project URL aus Schritt 3 |
| `VITE_SUPABASE_ANON_KEY` | der Publishable-/anon-Schlüssel aus Schritt 3 |

Links den Namen eintippen, rechts den Wert einfügen und jeweils auf **Add** klicken.

**A4. Veröffentlichen**

Klicken Sie auf **Deploy** und warten Sie ein bis zwei Minuten. Vercel gibt Ihnen eine Adresse
wie `https://wortschatz-ihrname.vercel.app`. Öffnen Sie sie — Sie sollten den Login-Bildschirm
sehen.

Gehen Sie nun zu [Konten & Benutzerverwaltung](#-konten--benutzerverwaltung), um Ihr Konto
anzulegen.

> [!TIP]
> Ändern Sie später einen der beiden Werte, müssen Sie **neu veröffentlichen**, damit er wirkt:
> Vercel → Ihr Projekt → **Deployments** → Menü ⋯ beim obersten Eintrag → **Redeploy**.

</details>

<details>
<summary><b>Weg B — Auf dem eigenen Rechner betreiben</b></summary>

<br>

Wählen Sie das, wenn Sie entwickeln möchten oder lieber lokal arbeiten.

**B1. Node.js installieren**

Node.js ist das Werkzeug, das das Projekt ausführt.

1. Gehen Sie auf **[nodejs.org](https://nodejs.org)** und laden Sie die mit **LTS**
   gekennzeichnete Version herunter.
2. Öffnen Sie die Datei und klicken Sie sich mit den Standardeinstellungen durch die
   Installation.
3. Starten Sie den Rechner neu, falls das Installationsprogramm es verlangt.

**B2. Das Projekt herunterladen**

Auf der GitHub-Seite des Projekts: grüner Knopf **Code** → **Download ZIP**. Danach die
heruntergeladene Datei mit Rechtsklick **Alle extrahieren** (Windows) oder per Doppelklick (Mac)
entpacken. Sie haben nun einen Ordner namens etwa `WortSchatz`.

Verschieben Sie ihn an einen leicht auffindbaren Ort, zum Beispiel auf den Schreibtisch.

**B3. Ein Terminal *in diesem Ordner* öffnen**

An dieser Stelle scheitern die meisten, deshalb hier ganz genau.

*Unter Windows:*
1. Öffnen Sie den Projektordner im Explorer, sodass Sie darin `package.json` sehen.
2. Klicken Sie einmal oben in die **Adressleiste** (wo der Pfad steht) — der Pfad wird markiert
   und bearbeitbar.
3. Tippen Sie dort `cmd` und drücken Sie **Enter**.
4. Ein schwarzes Fenster öffnet sich und zeigt bereits auf Ihren Ordner.

*Unter macOS:*
1. Öffnen Sie **Terminal** (`Cmd+Leertaste`, `Terminal` eintippen, Enter).
2. Tippen Sie `cd ` (mit Leerzeichen dahinter) und ziehen Sie dann den Projektordner aus dem
   Finder in das Terminal-Fenster — der Pfad wird automatisch eingefügt. **Enter** drücken.

Sie haben nun ein Textfenster, in das Sie Befehle tippen können: eine Zeile eintippen, Enter
drücken, der Rechner antwortet darunter.

**B4. Ihre Konfigurationsdatei erstellen**

Im Projekt liegt eine Vorlage namens `.env.example`. Sie brauchen davon eine Kopie mit dem exakten
Namen `.env`, ausgefüllt mit Ihren zwei Werten.

Am einfachsten lassen Sie das Terminal die Kopie machen. Tippen Sie in das eben geöffnete
Fenster:

*Windows:*
```
copy .env.example .env
```

*macOS / Linux:*
```
cp .env.example .env
```

Enter drücken. Öffnen Sie nun die neue Datei `.env` in einem Texteditor:

*Windows:*
```
notepad .env
```

*macOS:*
```
open -e .env
```

Die Datei öffnet sich mit Platzhaltern. Ersetzen Sie den Platzhalter hinter jedem `=` durch den
echten Wert aus Schritt 3, sodass es am Ende so aussieht:

```env
VITE_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_AbCdEf123456...
```

Wichtige Regeln:
- Keine Leerzeichen um das `=`.
- Keine Anführungszeichen um die Werte.
- `VITE_SUPABASE_URL` und `VITE_SUPABASE_ANON_KEY` nicht umbenennen.

Speichern Sie (`Strg+S` / `Cmd+S`) und schließen Sie den Editor.

**B5. Installieren und starten**

Zurück im Terminal, tippen Sie und drücken Enter:

```
npm install
```

Damit werden die verwendeten Bibliotheken heruntergeladen. Das dauert ein bis zwei Minuten und
gibt viel Text aus — das ist normal. Warten Sie, bis Sie die Eingabeaufforderung zurückbekommen.

Dann:

```
npm run dev
```

Sie sehen etwa:

```
  ➜  Local:   http://localhost:5173/
```

Öffnen Sie diese Adresse im Browser. Der Login-Bildschirm erscheint.

Zum Beenden klicken Sie ins Terminal und drücken `Strg+C`. Zum späteren Starten öffnen Sie das
Terminal wie in B3 im Ordner und tippen wieder `npm run dev` — `npm install` ist nur einmal
nötig.

</details>

---

### Wenn etwas nicht klappt

| Was Sie sehen | Bedeutung | Lösung |
|---------------|-----------|--------|
| Weiße Seite, Konsole meldet *Supabase ayarlari eksik* | Die beiden Werte wurden nicht gefunden | Prüfen: existiert `.env`, stehen beide Zeilen drin, ohne Anführungszeichen? Dann `npm run dev` neu starten. Bei Vercel die Environment Variables prüfen und neu deployen. |
| `'npm' is not recognized` / `command not found: npm` | Node.js fehlt, oder das Terminal war vor der Installation offen | Node.js installieren (B1), Terminal schließen und neu öffnen. |
| Anmeldung scheitert mit *Invalid login credentials* | Das Konto existiert noch nicht | In Supabase anlegen — siehe [Konten & Benutzerverwaltung](#-konten--benutzerverwaltung). |
| Login-Seite lädt, aber sonst nichts | Das SQL aus Schritt 2 wurde nicht ausgeführt oder schlug fehl | Schritt 2 wiederholen und auf rote Fehlermeldungen achten. |
| Lief vorher, jetzt lädt nichts mehr | Ein kostenloses Supabase-Projekt wird nach einer Woche Inaktivität pausiert | Im Supabase-Dashboard das Projekt wieder aktivieren. |

---

## 👥 Konten & Benutzerverwaltung

Diese App hat **absichtlich keinen „Registrieren"-Knopf**. Wer Ihre Adresse findet, kann sich
kein Konto anlegen — jedes Konto legen Sie selbst an. Genau das macht eine öffentlich erreichbare
Installation sicher.

Alles auf dieser Seite passiert im **Supabase-Dashboard** — der Website, auf der Sie in Schritt 1
Ihre Datenbank angelegt haben. So kommen Sie dorthin:

1. Öffnen Sie **[supabase.com/dashboard](https://supabase.com/dashboard)** und melden Sie sich an.
2. Klicken Sie auf Ihr Projekt (das, dem Sie in Schritt 1 einen Namen gegeben haben).

Sie sehen jetzt die Steuerzentrale Ihrer eigenen Datenbank. Das Menü links ist gemeint, wenn die
folgenden Anweisungen von der Seitenleiste sprechen.

---

### Ihr erstes Konto anlegen

Das müssen Sie einmal tun, bevor Sie sich überhaupt anmelden können.

1. Klicken Sie links auf **Authentication** (Personen-Symbol).
2. Wählen Sie darin **Users**.
3. Klicken Sie oben rechts auf **Add user**, dann **Create new user**.
4. Ein kleines Fenster erscheint:
   - **Email address** — die Adresse, mit der Sie sich anmelden. Sie muss nicht echt sein, aber
     Sie müssen sie sich genau merken.
   - **Password** — mindestens 6 Zeichen. Notieren Sie es.
   - **Auto Confirm User** — **einschalten.** Sonst wartet Supabase darauf, dass der Nutzer einen
     Bestätigungslink in einer E-Mail anklickt, und Ihre Anmeldung wird abgelehnt.
5. Klicken Sie auf **Create user**.

Öffnen Sie nun Ihre App und melden Sie sich mit dieser E-Mail und dem Passwort an. Ab jetzt
gehört alles, was Sie hinzufügen, zu diesem Konto.

---

### Die Tür ganz schließen

Die App hat kein Registrierungsformular, über die Oberfläche kann sich also niemand anmelden. Um
es zusätzlich auf Datenbankebene zu sperren — zehn Sekunden, lohnt sich:

1. Links → **Authentication**.
2. **Sign In / Providers** öffnen.
3. Die Einstellung **Allow new users to sign up** suchen und **ausschalten**.

Damit können sich nur noch die von Ihnen angelegten Konten anmelden.

---

### Jemandem ein Konto geben

Wiederholen Sie die Schritte aus *Ihr erstes Konto anlegen* mit dessen E-Mail-Adresse und
schicken Sie der Person:

- die Adresse Ihrer App,
- die E-Mail und das Passwort, das Sie vergeben haben.

Sagen Sie ihr, sie soll sonst nichts ändern. Jede Person sieht **nur ihre eigenen** Wörter,
Statistiken und Rekorde — sie sieht Ihre nicht und Sie ihre nicht. Diese Trennung erzwingt die
Datenbank selbst, nicht die Oberfläche; sie gilt also auch, wenn jemand am Website-Code
herumbastelt.

Jede Person trägt außerdem **ihre eigenen KI-Schlüssel** auf der Einstellungsseite ein; Schlüssel
werden nicht zwischen Konten geteilt.

---

### Passwort ändern oder jemanden entfernen

Links → **Authentication** → **Users**. Suchen Sie die Zeile und öffnen Sie das Menü an ihrem
Ende (Schaltfläche **⋯**):

- **Reset password** — Sie vergeben direkt ein neues Passwort.
- **Send password recovery** — schickt der Person einen Link. Das funktioniert nur, wenn Sie in
  Supabase den E-Mail-Versand eingerichtet haben; für eine kleine private Installation ist
  *Reset password* einfacher.
- **Delete user** — löscht das Konto **und alles, was ihm gehört**: sämtliche Wörter,
  Statistiken und Rekorde dieser Person. Das lässt sich nicht rückgängig machen.

---

### Wie die Trennung funktioniert

Jedes Wort, jede Tagesstatistik und jeder Rekord trägt die Kennung des Kontos, das ihn erzeugt
hat. In der Datenbank gilt die Regel: *Gib diese Zeile nur heraus, wenn sie dem anfragenden Konto
gehört.*

Es gibt in der App keinen „zeig mir alles"-Weg und keine Administrator-Umgehung. Selbst wenn
jemand die Browser-Konsole öffnete und den Frontend-Code neu schriebe, würde die Datenbank
weiterhin nichts zurückgeben.

---

## 🤖 KI — mit eigenem Schlüssel

Die KI ist vollständig optional. Ohne Schlüssel ist die App ein vollwertiger Vokabeltrainer; die
KI-Schaltflächen melden lediglich, dass ein Schlüssel fehlt.

**Schlüssel werden weder im Repository noch im Build noch auf einem Server gespeichert.** Jeder
Nutzer trägt seinen eigenen Schlüssel auf der Seite **Einstellungen** ein; er bleibt allein im
lokalen Speicher dieses Browsers.

### Welcher Anbieter für welche Aufgabe

Unter Einstellungen → **KI** weisen Sie jeder Aufgabe getrennt Anbieter und Modell zu:

| Aufgabe | Was sie tut |
|---------|-------------|
| Wort hinzufügen | Füllt Artikel, Bedeutungen, Beispielsatz, Grammatiknotiz |
| Geschichte des Tages | Schreibt den deutschen Text und die Übersetzung |
| KI-Übung | Bildet die Übungssätze und bewertet Ihre Antwort |
| Chat-Assistent | Beantwortet Ihre Fragen |

Jede Modellkarte zeigt geschätzte **Stärke** und **Geschwindigkeit** und markiert das stärkste
verfügbare Modell. So können Sie schwierige Grammatikerklärungen einem starken und den Alltag
einem schnellen Modell überlassen.

Fehlt für den gewählten Anbieter der Schlüssel, wechselt die App automatisch zum anderen,
anstatt fehlzuschlagen.

### Wo Sie Schlüssel bekommen

| Anbieter | Wofür | Schlüssel |
|----------|-------|-----------|
| **Google Gemini** | Alle KI-Aufgaben | [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey) |
| **Groq** | Alle KI-Aufgaben | [console.groq.com/keys](https://console.groq.com/keys) |
| **ElevenLabs** | Natürliche Stimme (optional) | [elevenlabs.io](https://elevenlabs.io/app/settings/api-keys) |

Alle drei haben kostenlose Kontingente. Da sich die Limits häufig ändern, prüfen Sie die
Preisseite des Anbieters statt einer hier notierten Zahl. Praktische Hinweise:

- Kostenlose Kontingente gelten meist **pro Minute** und **pro Tag**. Wird eines erreicht, sagt
  die App das ausdrücklich — kurz warten oder in den Einstellungen ein leichteres Modell wählen.
- Am meisten Tokens verbrauchen **Geschichte** und **KI-Übung**. Weniger Wörter pro Geschichte
  oder eine kürzere Länge senken den Verbrauch deutlich.
- Der **Selbstvergleich** in der KI-Übung kostet nichts — er vergleicht lokal.

---

## 🌍 Veröffentlichen

Die App ist eine statische Seite, jeder statische Host funktioniert. Am einfachsten ist
[Vercel](https://vercel.com).

### Vercel

1. Laden Sie das Projekt in Ihr eigenes GitHub-Repository.
2. Klicken Sie bei Vercel auf **Add New… → Project** und importieren Sie das Repository.
3. Vercel erkennt Vite automatisch (Build `npm run build`, Ausgabe `dist`).
4. Öffnen Sie vor dem Deployment **Environment Variables** und tragen Sie dieselben zwei Werte
   wie in Ihrer `.env` ein: `VITE_SUPABASE_URL` und `VITE_SUPABASE_ANON_KEY`.
5. Auf **Deploy** klicken.

> [!TIP]
> Umgebungsvariablen werden **beim Build** gelesen. Ändern Sie später eine, ist ein erneutes
> Deployment nötig.

Vercels kostenloser **Hobby**-Tarif ist für nicht-kommerzielle Projekte gedacht und enthält
100 GB Datentransfer pro Monat — weit mehr, als ein persönlicher Vokabeltrainer braucht.

### Andere Hosts

Jeder Anbieter für statische Dateien geht: Netlify, Cloudflare Pages, GitHub Pages oder ein
eigener nginx. Mit `npm run build` bauen und den Ordner `dist/` ausliefern. Achten Sie darauf,
dass unbekannte Pfade auf `index.html` zurückfallen.

### Das Projekt zu GitHub hochladen

Wenn Sie den Code als ZIP heruntergeladen statt geforkt haben, können Sie ihn trotzdem ganz ohne
Terminal veröffentlichen:

1. Gehen Sie auf **[github.com/new](https://github.com/new)** (vorher anmelden).
2. **Repository name:** `WortSchatz`. Wählen Sie **Public** oder **Private** — beides
   funktioniert mit Vercel. Setzen Sie keine Häkchen (**kein** README, **keine** .gitignore
   hinzufügen; beides ist schon im Projekt).
3. Klicken Sie auf **Create repository**.
4. Klicken Sie auf der nächsten Seite auf den Link **uploading an existing file**.
5. Öffnen Sie Ihren Projektordner und markieren Sie alles darin — die Ordner (`src`,
   `public`, `supabase`, `scripts`, `docs`) *und* die einzelnen Dateien
   (`package.json`, `index.html`, `README.md`, …). Ziehen Sie alles ins Browserfenster.
6. Warten Sie, bis alle Dateien in der Liste stehen, schreiben Sie eine kurze Nachricht wie
   `erster Upload` und klicken Sie auf **Commit changes**.

> [!CAUTION]
> Der Web-Upload **ignoriert `.gitignore`**. Vergewissern Sie sich vor dem Ziehen, dass der
> Ordner **kein** `.env`, `node_modules` und `dist` enthält. Falls doch, vorher löschen oder
> verschieben — eine hier hochgeladene `.env` veröffentlicht Ihren Datenbankschlüssel im
> gesamten Internet.

Ihr README erscheint automatisch auf der Startseite des Repositories; Sie müssen nichts
aktivieren. GitHub zeigt immer die Datei `README.md` aus dem obersten Ordner an.

---

## 📊 Limits der kostenlosen Tarife

**Supabase Free** (gegen die Preisseite von Supabase geprüft):

| Ressource | Kostenlos |
|-----------|-----------|
| Datenbankgröße | 500 MB |
| Ausgehender Datenverkehr | 5 GB / Monat |
| Monatlich aktive Nutzer | 50.000 |
| API-Anfragen | Unbegrenzt |
| Dateispeicher | 1 GB |
| Aktive Projekte | 2 |

> [!WARNING]
> **Kostenlose Projekte werden nach einer Woche Inaktivität pausiert.** Nutzen Sie die App eine
> Woche lang nicht, wird das Projekt pausiert und die App lädt erst wieder, wenn Sie es im
> Dashboard reaktivieren. Es gehen keine Daten verloren — wer die App täglich braucht, sollte
> sie regelmäßig öffnen oder den Tarif wechseln.

In der Praxis sind diese Grenzen schwer zu erreichen:

- Ein Wortschatz von ~1.200 Wörtern liegt deutlich unter **1 MB**.
- Die App hält **eine gemeinsame Kopie** der Wortliste im Speicher und aktualisiert sie über
  Realtime; ein Tab-Wechsel lädt nichts neu. Die komplette Liste mit ~1.200 Wörtern kostet
  gzip-komprimiert etwa **140 KB** — Sie bräuchten Tausende vollständiger Ladevorgänge, um an
  die 5-GB-Grenze zu kommen.
- Die Tagesstatistik ist eine kleine Zeile pro Tag — ein Jahr sind einige zehn Kilobyte. Bitte
  nicht löschen: die Lernserie wird darüber rückwärts berechnet.

---

## 🔐 Sicherheitshinweise

- **Row Level Security ist für jede Tabelle aktiv.** Eine abgemeldete Anfrage liest nichts, eine
  angemeldete sieht nur ihre eigenen Zeilen. Das erzwingt Postgres, nicht die Oberfläche.
- **Der Publishable- bzw. `anon`-Schlüssel ist für die Öffentlichkeit gedacht.** Er identifiziert
  die App, nicht den Nutzer, und gewährt für sich genommen keinen Zugriff auf fremde Daten.
- **Legen Sie den Secret- bzw. `service_role`-Schlüssel niemals in dieses Projekt.** Er umgeht
  RLS vollständig. Was ihn braucht, gehört auf eine Serverkomponente — die dieses Projekt nicht
  hat.
- **KI-Schlüssel bleiben im Browser.** Sie liegen im lokalen Speicher des Nutzers und gehen nur
  an die API des jeweiligen Anbieters. Sie stehen weder im Repository noch im Build.
- **`.env` wird von Git ignoriert**, `.env.example` enthält nur Platzhalter.
- Wenn Sie das Projekt forken und veröffentlichen, prüfen Sie, dass nie eine echte `.env`
  committet wurde. Der Datei-Upload über die GitHub-Weboberfläche **ignoriert `.gitignore`** —
  laden Sie nur Dateien hoch, die Sie tatsächlich geprüft haben.

---

## 🗓️ Bekanntes Verhalten

**Der Lerntag richtet sich nach der Uhr Ihres Geräts.** Beim Wiederholen speichert die App das
Datum des benutzten Geräts. Das ist für die meisten das gewünschte Verhalten: Ihr Tag wechselt
um Ihre lokale Mitternacht, wo immer Sie leben, ganz ohne Konfiguration.

Der Preis dafür: Nutzen Sie dasselbe Konto auf Geräten in verschiedenen Zeitzonen oder reisen
Sie über eine Zeitzonengrenze, kann eine Sitzung auf den Nachbartag fallen und kurzzeitig die
Serie beeinflussen. Ihre Wörter und der Wiederholungsplan bleiben unberührt — nur der
Tageszähler. Eine Zeitzoneneinstellung pro Nutzer steht auf der Roadmap.

---

## 🌐 Mehrsprachige Oberfläche

Die Oberfläche gibt es auf **Türkisch, Aserbaidschanisch und Deutsch**, jederzeit über die
Navigationsleiste umschaltbar. Die Wahl wird gespeichert.

Drei Dinge sind bewusst *unabhängig* von der Oberflächensprache, weil sie Inhalt sind und nicht
Rahmen:

- die Sprache, in der die **Bedeutung eines neuen Wortes** geschrieben wird (Türkisch /
  Aserbaidschanisch / Englisch),
- die Sprache der **Geschichten-Übersetzung** (Türkisch / Aserbaidschanisch / Englisch),
- die Sprache, in der der **Chat-Assistent antwortet**.

Für Wortbedeutungen wird Deutsch nicht angeboten — eine deutsche Definition eines deutschen
Wortes hilft dort nicht. Im Assistenten *wird* es angeboten, für volle Immersion.

### Eine Sprache hinzufügen

1. Kopieren Sie `src/i18n/az.js` nach `src/i18n/<code>.js` und übersetzen Sie die Werte.
2. Registrieren Sie sie in `src/i18n/index.jsx` (`DILLER` und `SOZLUKLER`).
3. Führen Sie die Prüfung aus:

```bash
node scripts/dil-yoxla.cjs
```

Sie meldet Schlüssel, die in einem Wörterbuch fehlen, im Code benutzt werden aber nicht
definiert sind, oder definiert aber nie benutzt werden. Alle drei müssen sauber sein.

---

## 🧩 Projektstruktur

```
src/
├── components/     Pro Bildschirm eine Komponente + CSS
├── i18n/           Sprachwörterbücher (flacher Schlüssel → Text) und Provider
├── lib/
│   ├── aiClient.js   Gemeinsame Gemini/Groq-Schicht: JSON-Modus, Fehlerübersetzung
│   ├── aiTasks.js    Welcher Anbieter/welches Modell für welche KI-Aufgabe
│   ├── apiKeys.js    Sicherer Zugriff auf den lokalen Speicher für Nutzerschlüssel
│   ├── db.js         Supabase-Abfragen und -Änderungen
│   └── store.js      Gemeinsamer Wort-Cache + Realtime-Abo
└── utils/          SRS-Algorithmus, Suche, Export, Sprache, Prompts

supabase/migrations/   Eine SQL-Datei, die das ganze Schema aufbaut
scripts/dil-yoxla.cjs  Prüfung auf Übersetzungslücken
```

---

## 🗺️ Roadmap

- [ ] Admin-Bereich: Benutzerverwaltung und ein Schalter für die Registrierung direkt in der App
      (braucht eine Serverkomponente, damit der geheime Schlüssel nie in den Browser gelangt)
- [ ] Zeitzoneneinstellung pro Nutzer für die Tagesgrenze
- [ ] Weitere Oberflächensprachen
- [ ] Import aus CSV / Anki

---

## 📄 Lizenz

[MIT](LICENSE) — machen Sie damit, was Sie möchten; ohne Gewähr.
