# Tramvaj Arcade – Samo još jedna stanica

Ovo je nezavisna implementacija od nule, sa vlastitim kodom i vizuelnim identitetom; ne kopira originalne assete ili izvorni kod.

## Funkcionalnosti
- 3D scena u Three.js: tramvaj, šine, cesta, zgrade, drveće i automobili.
- 60-sekundni izazov i slobodna vožnja.
- Gas, kočnica, skretanje i zvono sa bonus bodovima.
- Bodovi, broj vozila, brzina i lokalni rekord (`localStorage`).
- Tastatura i osnovne mobilne kontrole.
- Tri položaja kamere.

## Pokretanje

Potrebni su Node.js 18+ i npm.

```bash
npm install
npm run dev
```

Vite će prikazati lokalnu adresu (obično http://localhost:5173).

## Produkcijski build

```bash
npm run build
npm run preview
```

Gotova statička aplikacija nalazi se u `dist/` i može se objaviti na GitHub Pages, Netlify ili Vercel.

## Kontrole

| Akcija | Tastatura |
|---|---|
| Gas | W ili ↑ |
| Kočnica | S ili ↓ |
| Lijevo / desno | A / D ili ← / → |
| Zvono | SPACE |
| Promjena kamere | C |

## Struktura

```text
.
├── index.html
├── package.json
├── README.md
├── public/
└── src/
    ├── main.js
    └── style.css
```

## Napomena / naredni razvoj
Ovo je igrivi početni prototip. Za punu igru preporučuju se: spline/track sistem sa pravim raskrsnicama i skretnicama, bolja fizika i kolizije, animirani tramvajski zglobovi, zvukovi, modeli grada, ekran pauze, podešavanje težine i testiranje na mobilnim uređajima.
