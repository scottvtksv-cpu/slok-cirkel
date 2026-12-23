# SlokCirkel

3D-fysicapuzzel: beweeg de cirkel, laat gestapelde voorwerpen vallen, groei groter en verzamel de doelvoorwerpen.

## GitHub Pages

De speelbare productiebuild staat in `docs/`.

Stel GitHub Pages zo in:

1. Open https://github.com/scottvtksv-cpu/slok-cirkel/settings/pages
2. Source: **Deploy from a branch**
3. Branch: **main**
4. Folder: **/docs**
5. Save

Daarna opent het spel op https://scottvtksv-cpu.github.io/slok-cirkel/

Assetpaden zijn relatief (`./assets/...`), dus ze werken onder `/slok-cirkel/`.

## Lokaal

```bash
npm install
npm run dev
```

Productiebuild:

```bash
npm run build
```
