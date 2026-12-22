# BlockCraft Valley

Version 1.1 | Updated 2026-12-22

Build a bridge for Pip the rabbit, then explore a small editable 3D valley. Click the three golden spaces in any order. Tap Pip or the duck for a surprise.

## Play offline

Open `index.html` in a browser with WebGL support. The standalone `BlockCraft Valley.html` also works by itself. No server, account or internet connection is required. Use the EN and FR buttons at any time. Opening the file with `#en` or `#fr` selects a language.

| Action | Desktop | Touch |
| --- | --- | --- |
| Move | W A S D | Drag the round pad |
| Look | Drag the view or use arrow keys | Drag the view |
| Jump | Space | Up arrow button |
| Choose material | 1–7 or click a block | Tap a block |
| Build | Click a face or aim and press Enter | Tap a face |
| Erase | Right-click or use E and click | Pick the eraser and tap |
| Undo | Z or the curved arrow | Curved arrow |
| Return to Pip | H or the house | House button |
| Sound | M or the speaker | Speaker button |
| Help, motion and replay | ? button | ? button |

Replay clears the three bridge blocks and keeps the rest of the build. Your block edits, last 80 undo steps and preferences are stored in this browser when local storage is available. Keep the file in the same place and use the same browser profile to resume. Moving or renaming a local file or clearing site data can change which save is available. Each visit starts with the camera looking toward the bridge.

## Source

- `world.js` generates the terrain, block textures, water and scenery.
- `friends.js` models and animates the animals, plants and bridge markers.
- `game.js` handles controls, construction, saving, translations and synthesized sound.
- `index.html` and `style.css` provide the responsive interface.
- `vendor/` contains Three.js r160 and its MIT licence. `brand/` contains the Pilot Light marks, fonts and their licence files. The game uses procedural artwork and sound.

Run `node package.cjs` from this folder to create one offline HTML file with the assets and licence texts embedded. An optional first argument sets the output filename. No npm packages are needed for packaging. Keep a copy of the previous HTML before replacing it.

## Local checks

With Chrome and Playwright available, run `node tests/play.cjs` for a functional test or `node tests/check.cjs` for screenshots. Both accept a path to the HTML file and a test output directory. Tests use disposable browser profiles. The offline game loads no analytics or remote assets. Site links open only on request.

## Website and recovery

The English and French introductions live at `/blockcraft-valley/` and `/blockcraft-valley/fr/`. Both link to the same game. The introduction pages use the site’s optional analytics. The standalone game has no analytics. Run `node web/build.cjs`, `python3 -I deploy.py check` and `python3 -I test_deploy.py` for the site package. The four generated files are defined in `files.json`. See [CHANGELOG.md](CHANGELOG.md) for recovery.

## Change history

- 1.1 · 2026-12-22 · Named the game BlockCraft Valley. Added bilingual introduction pages, sharing artwork, dark mode and release tests.

- 1.0 · 2026-12-22 · First bilingual offline build. Fixed a shifting bridge target and a French link that scrolled the view. Verified building, erasing, undo, replay, movement, language switching, saving, blocked storage, reduced motion, mute and simulated touch rotation in Chrome.

## Jouer en français

Ouvre `index.html` dans un navigateur compatible avec WebGL. Le fichier autonome `BlockCraft Valley.html` fonctionne aussi tout seul, sans compte, serveur ni connexion Internet. Choisis FR ou ajoute `#fr` à l’adresse. Tu peux passer d’une langue à l’autre sans perdre ta partie.

Remplis les trois cases dorées dans l’ordre de ton choix pour aider Pip à traverser le ruisseau. Touche Pip ou le canard pour une surprise.

| Action | Ordinateur | Écran tactile |
| --- | --- | --- |
| Bouger | W A S D | Glisse le disque |
| Regarder | Glisse la souris ou utilise les flèches | Glisse le doigt |
| Sauter | Espace | Flèche vers le haut |
| Choisir un bloc | 1 à 7 ou clic sur un bloc | Touche un bloc |
| Construire | Clique sur une face ou vise et appuie sur Entrée | Touche une face |
| Effacer | Clic droit ou E puis clic | Choisis la gomme et touche le bloc |
| Annuler | Z ou flèche courbée | Flèche courbée |
| Revenir à Pip | H ou maison | Maison |
| Son | M ou haut-parleur | Haut-parleur |
| Aide, mouvements et reprise du défi | Bouton ? | Bouton ? |

Refaire le pont enlève ses trois blocs et garde tes autres constructions. Le navigateur mémorise tes blocs, tes 80 dernières modifications et tes préférences si le stockage local est disponible. Garde le fichier au même endroit et utilise le même profil de navigateur. Déplacer ou renommer le fichier ou effacer les données du navigateur peut empêcher de retrouver ta partie. La caméra revient face au pont à chaque visite.

## Code et vérification

Le terrain, les textures et l’eau se trouvent dans `world.js`. Le fichier `friends.js` contient les animaux, les plantes et les repères du pont. Le fichier `game.js` gère les commandes, les blocs, les sauvegardes, les traductions et les sons de synthèse. Les fichiers `index.html` et `style.css` définissent l’interface. Les licences de Three.js r160 et des polices accompagnent les fichiers dans `vendor/` et `brand/`. Les marques Pilot Light appartiennent à Arnaud Joakim.

Exécutez `node package.cjs` dans ce dossier pour regrouper le jeu et les licences dans un fichier HTML autonome. Le premier argument facultatif indique le nom du fichier à créer. Conservez une copie de la version précédente. Aucun module npm supplémentaire n’est nécessaire pour cette étape.

Avec Chrome et Playwright, exécutez `node tests/play.cjs` pour vérifier le jeu ou `node tests/check.cjs` pour produire des captures d’écran. Les deux commandes acceptent le chemin du fichier HTML et un dossier de résultats. Les tests utilisent des profils temporaires. Le jeu hors ligne ne charge ni outil d’analyse ni ressource externe. Les liens s’ouvrent seulement sur demande.

## Site et restauration

Les pages de présentation en anglais et en français se trouvent à `/blockcraft-valley/` et à `/blockcraft-valley/fr/`. Les deux mènent au même jeu. Les pages de présentation utilisent les statistiques facultatives du site. Le jeu autonome ne contient aucun outil de suivi. Exécutez `node web/build.cjs`, `python3 -I deploy.py check` et `python3 -I test_deploy.py` pour vérifier les quatre fichiers définis dans `files.json`. Consultez [CHANGELOG.md](CHANGELOG.md) pour restaurer une version.

## Historique

- 1.1 · 2026-12-22 · Nouveau nom BlockCraft Valley, pages de présentation bilingues, image de partage, mode sombre et tests de publication.

- 1.0 · 2026-12-22 · Première version hors ligne bilingue. Correction des cibles du pont et du défilement à l’ouverture du lien français. Tests dans Chrome de la construction, de la gomme, de l’annulation, de la reprise du défi, des déplacements, de la langue, de la sauvegarde, du stockage bloqué, des mouvements réduits, du son et de la rotation tactile simulée.
