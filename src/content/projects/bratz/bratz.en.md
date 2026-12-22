---
title: Bratz
summary: A management system for grocery stores built by the 4Before team, of which I was a member, with a core API I wrote and a Flutter checkout app.
---

## About the project

**Bratz** was a project by the **4Before** team for the Web Development III course at the Instituto Federal Catarinense. Its goal was a management ecosystem for neighborhood grocery stores, designed as several pieces that talk to each other. The most notable were the point of sale and the API itself.

- **BratzCORE**, the core API, which I wrote on my own.
- **BratzCAIXA**, the desktop checkout app in [[flutter|Flutter]].

**BratzCORE** is the center of it all: it creates accounts, stores the data and serves every other piece.

### The checkout

**BratzCAIXA**, in [[flutter|Flutter]] ([[dart|Dart]]), is the cashier's screen, with login, product search by code or name, a cart with totals, change and receipt, customer records with discounts, creating products and discounts, and a finance screen. Everything goes through the API. It works as a full point of sale, with operational settings.

![[dashboard.jpg|BratzCAIXA home screen, with tiles for System, Products, Finances, Clients and Settings]]

### What the API covers

- **Accounts and permissions.** JWT login and accounts with per-area privileges, checked by decorators (`@token_required`, `@admin_required`), so a cashier and a manager see different things.
- **Records.** Products (with pricing tools and per-category discounts), customers and suppliers.
- **Stock.** Stock movements tied to sales, so stock goes down automatically with every recorded sale. The update locks the stock row and only goes through if there is enough quantity, so two simultaneous sales can never push stock below zero.
- **Finance.** Sale registration with the items sold, sales per register, daily and monthly summaries, and reports on sales flow, payment methods and profit margin.

### How it was built

[[flask|Flask]] with per-domain blueprints under the `/bratz` prefix, [[sqlalchemy|SQLAlchemy]] on [[postgresql|PostgreSQL]], a standardized response format and centralized error handling. A seeder fills the database with realistic data so the API's clients could be tested from day one.

### The site

Later I revitalized both repositories (the sale contract computed on the server, an [[openapi|OpenAPI]] spec, [[pytest|pytest]] tests against a real [[postgresql|PostgreSQL]], a [[docker|Docker]] image and CI on [[github-actions|GitHub Actions]]) and built the [4Before presentation site](https://4before-ifc.github.io/). It shows what Bratz is, how it works, with screenshots and a video of the real app, the engineering behind it and who did what, in English and Portuguese.

The site is built with [[sveltekit|SvelteKit]] and [[svelte|Svelte 5]] in [[typescript|TypeScript]], prerendered as static files for GitHub Pages, with scroll animations in [[gsap|GSAP]] that turn off when the system asks for reduced motion and end-to-end tests in [[playwright|Playwright]].
