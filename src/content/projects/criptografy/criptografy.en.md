---
title: Criptografy
summary: A web lab for experimenting with cryptography, from classic ciphers like Caesar and Hill to AES-256-GCM, SHA and encodings.
---

## About the project

**Criptografy** is a lab for understanding cryptography by playing with it. Pick an algorithm, tweak the key or parameters, encrypt, decrypt and see the result right away. The project has gone through two phases and is being rewritten.

### The first version

Version 1.0, nicknamed "Mino", came together in a few days for a math class, in November 2024, in plain [[javascript|JavaScript]] with Lit web components. It did one thing: encrypt and decrypt text with the Hill cipher, from a random key matrix you could edit by hand. The point was to show the power of matrices and math applied in practice: a single random matrix can encrypt anything from passwords and text to images. It's still live.

![[mino.jpg|Criptografy version 1.0, with fields to encrypt, for the key matrix and to decrypt, and the matrix split into 2x2 blocks]]

### The rewrite

In September 2026 the project started over from scratch, split into an API and a front end, covering many more algorithms:

- **Classic ciphers:** Caesar, Vigenère and Hill.
- **Modern cryptography:** AES-256-GCM, with a random nonce on every operation and an authentication tag.
- **Hashing:** SHA-256 and SHA-512.
- **Encodings:** Base64 and hex, with a note that they hide nothing.

![[aes.jpg|AES-256-GCM screen, with the password field, the input text and the encrypted result in Base64]]

The **API**, in [[laravel|Laravel]] ([[php|PHP]]), is stateless and stores nothing. Each algorithm is a pure class that implements a contract (reversible cipher, hash or encoding) and describes itself, and a central registry resolves algorithms by identifier. Adding one means writing the class and registering a single line, without touching anything else (the open/closed principle). Controllers are thin, and domain exceptions become 404 or 422 in a single place.

![[api.jpg|About the API page, with the route table, each request body and the success response]]

The **front end**, in [[nextjs|Next.js]] with [[typescript|TypeScript]], [[tailwindcss|Tailwind CSS]] and shadcn/ui, has a look inspired by IDEs and file explorers, built for performance and portability. A VS Code-style explorer sidebar with algorithms grouped by category, dedicated controls for each cipher (such as a matrix editor for Hill that checks the key is invertible) and a split console for input and output. Each algorithm is a vertical slice with its own types, Zod schemas and components, and the API integration is tested end to end across all eight algorithms.

![[hill.jpg|Hill cipher with the 2x2 matrix editor, the check that the key is invertible and the encrypted text]]

### What's next

The rewrite is still in progress.
