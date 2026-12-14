---
title: Dicionário IFC
summary: Dizionario del gergo e delle battute interne di una classe dell'IFC, scritto a più mani in un Google Docs e pubblicato da solo come sito.
---

## Il progetto

**Dicionário IFC** ("Dizionario IFC") è nato come gioco tra amici in un Google Docs condiviso, dove la classe annotava le parole, i soprannomi e le espressioni che hanno senso solo per chi ha vissuto l'istituto, ognuna con pronuncia, definizione e sinonimi. Il sito trasforma quel documento in un vero dizionario, con una pagina per voce.

Il bello è che nessuno deve toccare il codice per scrivere. Si continua a scrivere su Google Docs, come facevano già tutti, e il sito si aggiorna da solo.

### Come funziona

- **Da Docs al repository.** Uno script in Google Apps Script esporta il documento come Markdown e fa il commit su GitHub ogni volta che il testo cambia.
- **Da Markdown al sito.** Prima di ogni build, un parser in Node legge il Markdown, riconosce ogni voce dal termine in grassetto, separa la pronuncia, la definizione e i sinonimi, genera uno slug e crea collegamenti incrociati tra le voci che si citano. Il risultato è un JSON che il front-end importa direttamente.
- **Pubblicazione.** Il commit avvia un nuovo deploy su Vercel, quindi quello che la classe scrive su Docs compare sul sito pochi minuti dopo.

### Il sito

Realizzato in [[react|React]] con [[vite|Vite]] e [[tailwindcss|Tailwind CSS]]:

- Barra laterale con le voci raggruppate per lettera, a fisarmonica, e una ricerca che ignora gli accenti.
- Parola del giorno, scelta in modo deterministico in base alla data, uguale per tutti.
- Pulsante per una voce a caso, scorciatoia al documento originale e tema chiaro o scuro.
- Lettura ad alta voce della pronuncia con la Web Speech API.
