# Primers passos en l’alfabetització en IA

Catàleg en català de les deu propostes didàctiques d’*AI Literacy in the Early Learning Classroom: A Guide for Educators* ([ISTE+ASCD](https://iste-ascd.org/), 2026). Inclou materials de suport, un glossari de 65 termes i correspondències curriculars orientatives per a Catalunya.

## Obriu i modifiqueu el catàleg

Obriu `index.html` localment. També podeu executar `python3 -m http.server 8000` des de l’arrel i obrir <http://localhost:8000>. A GitHub Pages, seleccioneu **Deploy from a branch**, la branca `main` i l’arrel `/ (root)`.

- `assets/activitats.js` conté les fitxes, els codis estables, els avisos de protecció de dades i el material de treball que es mostra al catàleg.
- `assets/glossari.js` conté els termes en català, els equivalents en anglès i la pàgina corresponent de la guia.
- `app.js` implementa els filtres, la cerca i els enllaços directes.
- `correspondencies.html` explica l’encaix orientatiu de les propostes didàctiques amb el currículum català.
- `style.css` conté el disseny i carrega Inter localment.

## Decisions d’adaptació

S’han adaptat totes les propostes didàctiques a fitxes docents. Les fitxes resumeixen i reorganitzen l’original, que es pot obrir íntegrament des del web. Els materials del catàleg són propostes adaptades. Els annexos i els recursos externs de la guia es referencien des del PDF.

Les simulacions prescindeixen de comptes i de dades de l’alumnat. A la secció "Abans de portar una proposta a l’aula" d’`index.html` i al camp "Edat, protecció de dades i alternativa" de les propostes amb suport digital (`PRI-A01`, `PRI-A03`, `PRI-A04`, `PRI-A05`) o referències externes (`INI-A03`, `PRI-A02`) s’indiquen les precaucions per a menors de 14 anys i l’alternativa completa sense pantalles. El prototip meteorològic utilitza un cas fictici per practicar la revisió dels avisos.

Els codis `INI` i `PRI` identifiquen propostes didàctiques del catàleg. Les vinculacions curriculars són orientatives, no equivalències oficials, i s’han d’ajustar a la programació d’aula. Les etiquetes originals K–2 i 3–5 es mantenen a la pàgina de correspondències i al peu de cada fitxa.

El web no demana identificació, no desa cerques i no incorpora analítica. La tipografia, les dades i el PDF són locals. Els enllaços externs només s’activen quan se segueixen.

## Autoria i llicències

Guia original © 2026 [ISTE+ASCD](https://iste-ascd.org/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ca). Les fitxes indiquen el nom de qui va redactar cada proposta original. Adaptació web en català sota CC BY 4.0. Els recursos, obres i eines de tercers citats a la guia original (com el llibre *Clink* o aplicacions externes) conserven les seves llicències i drets.

Codi propi sota [GNU GPL v3](LICENSE.txt) (GPL-3.0-only). Les versions anteriors sota MIT mantenen els permisos concedits; vegeu [l’avís anterior](LICENSE-MIT-previous.txt) i [l’abast de la llicència](LICENSE-SCOPE.md). Inter, de Rasmus Andersson, sota [SIL OFL 1.1](fonts/OFL.txt). Icones de Lucide ([ISC/MIT](LICENSE-LUCIDE.txt)).

La IA ha ajudat a sintetitzar la guia, redactar l’adaptació i construir el web. S’han contrastat les fitxes amb les propostes originals i s’han verificat les relacions entre propostes, pàgines, correspondències, glossari i accessibilitat. Queda pendent la validació humana didàctica i lingüística.
