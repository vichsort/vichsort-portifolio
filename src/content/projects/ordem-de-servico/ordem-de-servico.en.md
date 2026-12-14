---
title: Service Order
summary: A service order system for a security camera installer, with a dashboard for the office and an app the technician uses with no signal, with photo proof of every job.
---

## About the project

**Service Order** is a custom system, built as a freelance job, for a security camera and cabling installer that ran everything on paper and WhatsApp. It solves two problems: knowing where each order is, who is on it and what is late, and having proof that the job was done, with photos taken on site. I built it alone, from the database to the app. Since it is client work, the code is private and this is only an overview.

It has two interfaces in the same PWA, built with [[react|React]], [[typescript|TypeScript]], [[vite|Vite]] and [[tailwindcss|Tailwind CSS]]:

- **Office.** On the computer and always online: clients, creating and assigning orders, reviewing executions with their photos, approving or rejecting with a reason, history and a dashboard with the counters.
- **Technician.** On the phone, installable and made to work with no signal: the assigned orders, starting the job, the report, the materials and photos from the camera or the gallery.

The system is multi-tenant from the start, so it can be offered to other companies after the first client.

### The life of an order

The office opens the order, which is numbered per company and assigned to a pair of technicians. The pair starts, does the job and submits it; the office approves or rejects it with a reason, and a rejection goes back to the pair without erasing the previous attempt. After submitting, the technicians can still send supplements, which add to the attempt instead of overwriting it. Nothing disappears from the database: cancelling, rejecting, deleting a client or removing a member requires a reason and is always a soft delete.

### Technical decisions

- **The database decides.** There is no server of my own: the backend is [[supabase|Supabase]], and every business rule lives in [[postgresql|PostgreSQL]]. Every table has RLS, and sensitive writes only go through functions that check who can do what and in which status. Each status change locks the order's row, so two simultaneous submissions become one attempt and one supplement, never two pending attempts.
- **Truly offline.** What the technician does with no signal goes into a queue in IndexedDB and is sent on its own once the connection is back, by the page or by the service worker. The queue resumes where it stopped, sorts each error (network, server, session, rule, bug) and never discards proof: every technician operation can arrive twice and late without duplicating anything.
- **Photo proof.** Photos are compressed on the device, keep their source (camera or gallery), time and location, and raise alerts for the office, such as a gallery photo taken before the job started or a late delivery. They go straight to [[cloudflare|Cloudflare]] R2 through a signed URL.
- **A contract that does not break.** A phone can spend days with queued items written by an older version of the app. So the functions the queue calls only change in backward-compatible ways, and a minimum version blocks devices that are too far behind.
- **Zero cost.** Everything fits in the free plans of Supabase, Cloudflare (Pages and R2) and [[github-actions|GitHub Actions]], which runs the daily backup of the database and the photos.

### Tests

The project was built with TDD. In the database, pgTAP checks every policy per role, every function, every allowed status and every error code; Vitest covers what the database cannot reach, such as races between submissions. The critical flows run in [[playwright|Playwright]] against the local backend, with a computer for the office and an emulated phone for the technician: the pair submitting with no signal at the same time, a technician taken off the order before syncing, an upload that drops in the middle of a photo, the same phone passing from one technician to another, and the review cycle across both interfaces.
