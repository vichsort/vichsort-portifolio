---
title: tera-cli
summary: CLI di documentazione come codice che converte qualsiasi specifica di API in una rappresentazione canonica e da essa genera OpenAPI, Markdown, HTML e Postman.
---

## Il progetto

**tera-cli** separa l'input dall'output nella documentazione delle API. Invece di tradurre il codice direttamente in un formato finale, tutto passa per una rappresentazione intermedia canonica, il `docs.yaml`. Questo file si può estrarre dal codice sorgente, scrivere a mano con l'autocompletamento nell'editor, ricostruire dal traffico di rete, validare in CI ed esportare in vari formati.

```text
Flask / FastAPI (scan) ─┐
OpenAPI / Swagger ──────┤                     ┌─→ OpenAPI 3.0
Postman (da v1 a v3) ───┼─→ docs.yaml (IR) ───┼─→ Markdown
HAR (traffico) ─────────┤                     ├─→ HTML (Redoc)
URL / revisione Git ────┘                     └─→ Postman v2.1
```

### Da dove viene

All'inizio, l'idea era solo un sito: **Tera Docs**, un pannello in [[vue|Vue]] per navigare la documentazione delle API che sviluppavo, letta da file OpenAPI in JSON. tera-cli è nato per alimentare quel pannello, generando i file a partire dal codice. Man mano che la CLI cresceva, ha iniziato a esportare HTML, servire Swagger UI e Redoc in locale e fare tutto quello che faceva il sito, e Tera Docs ha perso senso.

### Cosa fa

Sono 17 comandi, organizzati attorno allo stesso `docs.yaml`:

- **Input.** `scan` legge le app [[flask|Flask]] con l'analisi statica dell'AST (route, convertitori come `<int:id>`, docstring, decoratori di autenticazione, modelli [[pydantic|Pydantic]]) e le app [[fastapi|FastAPI]] per introspezione. `import` accetta [[openapi|OpenAPI]] 3.x e Swagger 2.0, collection di Postman, URL e file `.har`.
- **Output.** `build` genera OpenAPI 3.0; `export` genera Markdown, HTML offline con Redoc e una collection di Postman; `serve` avvia Swagger UI o Redoc in locale, senza dipendenze extra.
- **Evoluzione del contratto.** `diff` confronta due versioni in modo semantico e segnala le modifiche che rompono i client; `semver` consiglia il prossimo numero di versione e `changelog` scrive le note nel formato Keep a Changelog. Ciascun lato può essere una revisione di [[git|Git]], come `HEAD~1:docs.yaml`.
- **Qualità.** `lint`, `validate`, `coverage` (quanto dell'API è documentato), `security` (i decoratori di autenticazione nel codice rispetto a ciò che promette la documentazione) e `audit`, una verifica deterministica di coerenza tra metodi, status e percorsi, senza LLM.
- **Manutenzione.** `sync` unisce il codice alla documentazione esistente: route, parametri e tipi vengono dal codice, e ciò che è stato scritto a mano (riassunti, descrizioni, esempi, errori) viene conservato.

### Scelte tecniche

- **Clean Architecture con livelli isolati.** Il dominio è fatto di modelli Pydantic senza I/O; i contratti di driver, writer e linter sono `Protocol`; driver e writer vengono risolti da un registro con priorità, che permette plugin tramite entry point o tramite il `tera.toml`.
- **Reverse engineering del traffico.** Il driver HAR raggruppa URL concreti in route (`/users/42` diventa `/users/{id}`) riconoscendo numeri, UUID e id esadecimali, e deduce i campi del corpo dai payload osservati.
- **Tipizzazione rigorosa e test.** Il codice passa [[pyright|Pyright]] in modalità strict e ha 227 test di unità e integrazione con [[pytest|pytest]], su Python dalla 3.10 alla 3.12.
- **Pensato per la CI.** Ogni verifica ha un output JSON e flag per far fallire la pipeline (`--fail-on-breaking`, `--min-coverage`, `--strict`). Il repository è anche una action di [[github-actions|GitHub Actions]] e offre hook di pre-commit.

Scritto in [[python|Python]], con [[typer|Typer]] per l'interfaccia a riga di comando e Jinja2 per i template.
