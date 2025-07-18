<h1 align="center">Image Service</h1>

<p align="center">
  <b>Dynamic SVG service for animals and items via HTTP API</b><br/>
  <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/Node.js-18%2B-green?logo=node.js" alt="Node.js"/></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-blue?logo=typescript" alt="TypeScript"/></a>
  <a href="https://yarnpkg.com/"><img src="https://img.shields.io/badge/Yarn-berry-blue?logo=yarn" alt="Yarn"/></a>
  <img src="https://img.shields.io/badge/License-ISC-lightgrey.svg" alt="License"/>
</p>

---

## 🚀 Quickstart

```sh
yarn install
yarn build
yarn start # or: node bundle.js (after build)
```

The service runs on **port 8010** by default. All endpoints are under `/api`.

---

## 📦 API Examples

- Duck:     `GET /api/images/DUCK-AAAAAAAA-GG.svg`
- Turtle:   `GET /api/images/TRTL-AAAAAAAA-GG.svg`
- Mutant:   `GET /api/images/MTNT-AAAAAAAA-GG.svg`
- Feline:   `GET /api/images/FELI-AAAAAAAA-GG.svg`
- Canine:   `GET /api/images/CANI-AAAAAAAA-GG.svg`
- Eagle:    `GET /api/images/EAGL-AAAAAAAA-GG.svg?onFarming=true&color=blue`
- Bull:     `GET /api/images/BULL-AAAAAAAA-GG.svg`
- Duckling: `GET /api/images/BABY-AAAAAAAA-GG.svg`
- Perch:    `GET /api/perches/green.svg`
- VPerch:   `GET /api/vperches/pink.svg`
- Mutarium: `GET /api/mutariums/blue.svg`

---

## 🦄 How to Add a New Animal or Gene (Current State)

The image service is now **dynamic and DRY**:
- **Gene lists** for each animal are imported from `shared/constants`.
- **Style mappings** are generated automatically from available CSS files in `src/assets/styles/`.
- **Adding a new gene**: Just update the gene list in `shared/constants` and add the corresponding CSS file.
- **Adding a new animal**: Add its gene list, assets, and a style mapping line—no more manual mapping for every gene.

### 1. Prepare Assets
- [ ] **Create a folder:** `src/assets/mythicalbirds/`
- [ ] **Add parts:**
  ```
  src/assets/mythicalbirds/
    └── parts/
        ├── head/
        │   ├── A.svg
        │   └── B.svg
        ├── body/
        │   ├── A.svg
        │   └── B.svg
        └── tail/
            ├── A.svg
            └── B.svg
  ```
- [ ] **(Optional) Add completed SVGs:**
  ```
  src/assets/mythicalbirds/completed/
    ├── A.svg
    └── B.svg
  ```

### 2. Add Styles
- [ ] **Create CSS:**
  ```css
  /* src/assets/styles/MYTHICALBIRD-A.css */
  .bird-head { fill: #FFD700; }
  .bird-eye { fill: #222; }
  ```

### 3. Update Gene List
- [ ] **Edit:** `shared/constants/mythicalbirds.ts`
  ```ts
  export const genesisGenesMythicalbirds = ['A', 'B'];
  ```

### 4. Register in Configs (Dynamic)
- [ ] **Edit:** `src/services/constants/animalConfig.ts`
  ```ts
  import { genesisGenesMythicalbirds } from '$shared/constants/mythicalbirds';
  // ...
  const ANIMAL_PROPERTIES = {
    // ...existing
    mythicalbird: {
      name: 'mythicalbirds',
      acronym: 'MYTHICALBIRD',
      variants: genesisGenesMythicalbirds,
    },
  };
  ```
- [ ] **Edit:** `src/services/constants/constantsMythicalbird.ts`
  ```ts
  import { genesisGenesMythicalbirds } from '$shared/constants/mythicalbirds';
  const availableMythicalbirdStyles = ['A', 'B']; // Only those with CSS files
  const mythicalbirdStyleKeys = genesisGenesMythicalbirds.filter(key => availableMythicalbirdStyles.includes(key));
  export const COMMON_MYTHICALBIRD_STYLE = Object.fromEntries(
    mythicalbirdStyleKeys.map(key => [key, require(`../../assets/styles/MYTHICALBIRD-${key}.css`).default])
  );
  ```

### 5. Register in Types & Generators
- [ ] **Edit:** `src/types/animals.ts`, `src/services/generators/animals/UnifiedAnimalImageGenerator.ts`, etc. (as before)

### 6. (Optional) Add Staking Item
- [ ] **Edit:** `src/services/generators/getStakingItem.ts` (as before)

### 7. Test
- [ ] **Start the service and try:**
  ```sh
  curl http://localhost:8010/api/images/MYTHICALBIRD-AAAAAAAA-GG.svg
  ```

---

## 🗂️ Project Structure

```
image-service/
├── src/
│   ├── assets/           # SVG & CSS assets
│   │   ├── styles/       # CSS files (auto-mapped)
│   │   └── youranimal/   # Animal-specific SVGs
│   ├── services/
│   │   ├── constants/    # Animal configs & part importers (dynamic)
│   │   └── generators/   # Image generator logic
│   └── types/            # TypeScript enums & types
└── ...
```

---

## 🤝 Contributing

We welcome contributions! Please:
- Follow the code style (see `.eslintrc` and Prettier config)
- Add tests if you add new features
- Open a pull request with a clear description

---

## 📬 Contact

For questions or support, open an issue or contact the maintainer.

<p align="center"><i>Enjoy Image Service 🦆</i></p> 