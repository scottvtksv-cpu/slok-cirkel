# SlokCirkel

3D-fysicapuzzel: beweeg de cirkel, laat gestapelde voorwerpen vallen, groei groter en verzamel de doelvoorwerpen.

Live: https://scottvtksv-cpu.github.io/slok-cirkel/

## GitHub Pages

De site wordt gepubliceerd door GitHub Actions bij elke push naar `main`. De workflow bouwt de game en zet de productiebestanden online.

Assetpaden zijn relatief (`./assets/...`), dus ze werken onder `/slok-cirkel/`.

Dezelfde productiebuild staat ook in `docs/`, met `.nojekyll`. Als Pages later op een branch moet draaien: branch **main**, map **/docs**.

## Lokaal

```bash
npm install
npm run dev
```

Productiebuild:

```bash
npm run build
```
