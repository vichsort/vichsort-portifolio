---
title: Criptografy
summary: Laboratorio web per sperimentare con la crittografia, dai cifrari classici come Cesare e Hill fino ad AES-256-GCM, SHA e codifiche.
---

## Il progetto

**Criptografy** è un laboratorio per capire la crittografia mettendoci le mani. Scegli un algoritmo, regoli la chiave o i parametri, cifri, decifri e vedi subito il risultato. Il progetto è già passato per due fasi e lo sto riscrivendo.

### La prima versione

La versione 1.0, soprannominata "Mino", è nata in pochi giorni per una lezione di matematica, a novembre 2024, in [[javascript|JavaScript]] puro con Web Components in Lit. Faceva una cosa sola: cifrare e decifrare testo con il cifrario di Hill, a partire da una matrice chiave casuale modificabile a mano. L'idea era mostrare la potenza delle matrici e della matematica applicata nella pratica: con una sola matrice casuale si può cifrare di tutto, da password e testi fino alle immagini. È ancora online.

![[mino.jpg|Versione 1.0 di Criptografy, con i campi per cifrare, per la matrice chiave e per decifrare, e la matrice divisa in blocchi 2x2]]

### La riscrittura

A settembre 2026 il progetto è ripartito da zero, diviso in API e front-end, con molti più algoritmi:

- **Cifrari classici:** Cesare, Vigenère e Hill.
- **Crittografia moderna:** AES-256-GCM, con nonce casuale a ogni operazione e tag di autenticazione.
- **Hash:** SHA-256 e SHA-512.
- **Codifiche:** Base64 ed esadecimale, con l'avviso che non nascondono nulla.

![[aes.jpg|Schermata di AES-256-GCM, con il campo della password, il testo in ingresso e il risultato cifrato in Base64]]

L'**API**, in [[laravel|Laravel]] ([[php|PHP]]), è stateless e non salva nulla. Ogni algoritmo è una classe pura che implementa un contratto (cifrario reversibile, hash o codifica) e si descrive da sola, e un registro centrale risolve l'algoritmo dall'identificatore. Aggiungerne uno nuovo significa creare la classe e registrare una riga, senza toccare il resto (principio aperto/chiuso). I controller sono snelli e le eccezioni di dominio diventano 404 o 422 in un solo punto.

![[api.jpg|Pagina sull'API, con la tabella delle rotte, il corpo di ogni richiesta e la risposta di successo]]

Il **front-end**, in [[nextjs|Next.js]] con [[typescript|TypeScript]], [[tailwindcss|Tailwind CSS]] e shadcn/ui, ha un aspetto ispirato agli IDE e ai file explorer, pensato per prestazioni e portabilità. Un explorer laterale in stile VS Code, con gli algoritmi per categoria, controlli dedicati per ogni cifrario (come un editor di matrici per Hill, che verifica che la chiave sia invertibile) e una console divisa tra input e output. Ogni algoritmo è una fetta verticale con tipi, schemi Zod e componenti propri, e l'integrazione con l'API è testata end-to-end su tutti e otto gli algoritmi.

![[hill.jpg|Cifrario di Hill con l'editor di matrici 2x2, la verifica che la chiave sia invertibile e il testo cifrato]]

### Prossimi passi

La riscrittura è ancora in corso.
