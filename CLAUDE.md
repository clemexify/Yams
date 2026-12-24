# Mon Yams — Notes projet pour Claude

## Présentation

**monyams.app** — jeu de Yams en ligne, PWA, sans compte, gratuit.
Créé par Clément Cruchon (clement.cruchon@gmail.com).
Stack : HTML/CSS/JS vanilla + Supabase (PostgreSQL + PostgREST).

## Modes de jeu

- **Classique** (1 colonne : Normale)
- **Complexe** (3 colonnes : Normale, Descendante, Montante)
- **Expert** (5 colonnes : Normale, Descendante, Montante, Sèche, Annoncée)
- **Défi du Jour** : mêmes dés pour tous les joueurs chaque jour, sur une variante qui change chaque
  jour (depuis 1.12.0 : rotation fixe de 25 jours avec huit variantes inédites, voir 1.12.0)
- **Mont Yams** (1.14.0, remplace le Parcours) : 8 mondes, 64 niveaux et 8 boss joués par le bot, voir "Mont Yams"

## Architecture

- `index.html` — SPA principale, contient toutes les vues (écrans) en HTML
- `app.js` — toute la logique JS (aucun framework)
- `style.css` — tout le CSS
- `textes-en.js` — textes anglais (statiques et tableaux de données), chargé avant `app.js`, voir "Version anglaise"
- `mont.js`, `mont-bot.js`, `mont-niveaux.js` — le Mont Yams, chargés **avant** `app.js` ; `bots/` — réseaux des 8 boss
- `bot-lab/` — laboratoire du bot (R&D, non déployé), voir son README
- `avent-regles.js` — règles des cases du calendrier (variantes du Défi du jour de décembre), chargé **avant** `app.js`
- `avent.js` — calendrier de l'avent, chargé **après** `app.js` ; `advent-games/` — mini-jeux du calendrier (`shared/kit.js` socle, `shared/scene3d.js` moteur 3D) ; `noel.js` — thème de Noël
- `sw.js` — Service Worker (cache versioning, bump le numéro à chaque déploiement important)
- `regles.html` — page statique SEO sur les règles, accessible via `/regles`
- `grille-yams.html` — choix et impression des grilles PDF, accessible via `/grille-yams`
- `grilles/` — les six PDF de grilles à imprimer et leurs miniatures PNG (publics, dans le sitemap)
- `modeles-de-grilles/` — sources des PDF : `modele.html` et `generer-pdf.py` (non déployé)
- `feuille-de-score-yams.html` — page SEO vers la feuille de score en ligne, via `/feuille-de-score-yams`
- `manifest.json` — PWA manifest
- `favicon.svg` — favicon SVG prioritaire (Y vert sur fond noir)
- `sql/` — fonctions RPC Supabase (à exécuter dans le SQL Editor de Supabase)
- `sql/grille_events.sql` — création de la table de suivi des grilles (à exécuter une fois)
- `sql/suivi_grilles.sql` — requêtes de lecture du tunnel des deux fonctionnalités de grille
- `ROADMAP.md` — feuille de route et suivi des actions issues de l'audit (voir ci-dessous)

## Feuille de route (ROADMAP.md)

`ROADMAP.md` contient les 33 actions issues de l'audit du 3 octobre 2026 (ergonomie, game design,
direction artistique, qualité front), réparties en 6 lots A à F, avec un numéro stable par action.

**À chaque évolution livrée qui correspond à une action de la feuille de route :** cocher l'action,
mettre à jour le compteur d'avancement en haut du fichier, et ajouter une ligne dans le journal des
évolutions en bas. Ne jamais renuméroter les actions. Le tableau "Écarté après vérification" liste
les faux positifs de l'audit, à ne pas rouvrir sans élément nouveau.

## Base de données Supabase

Tables principales :
- `scores` — parties publiées (pseudo, score, grid JSONB, opponents JSONB, duration_s, created_at)
- `daily_scores` — scores du Défi du Jour (pseudo, score, date)
- `parcours_scores` — scores du mode Parcours (pseudo, score, level_id)
- `events` — tracking des parties (type, mode, nb_players, pseudo, score, level_id, nb_cols, ts)
- `grille_events` — tunnel des grilles (type, nb_cols, brelans, pseudo, ts), créée le 2026-10-06
- `parcours_scores_best` — vue/table des meilleurs scores par niveau

La colonne `grid` dans `scores` est un objet JSONB dont les clés sont les colonnes jouées
(`normal`, `desc`, `asc`, `seche`, `annonce`). `Object.keys(grid).length` = nb de colonnes.

Limite PostgREST : 1000 lignes par défaut. Toujours utiliser `count=exact` (HEAD) ou des
filtres serveur pour les stats globales. La fonction RPC `get_homepage_stats()` centralise
tous les calculs côté serveur en une seule requête.

## Fonction RPC Supabase : get_homepage_stats()

Appelée via `POST /rest/v1/rpc/get_homepage_stats`. Retourne :
- `total_games` — scores + daily_scores + parcours_scores
- `total_launched` — COUNT(events WHERE type='game_start')
- `weekly_games` / `today_games` — parties lancées cette semaine / aujourd'hui
- `total_players` — pseudos distincts dans events
- `record` — meilleur score absolu (scores)
- `avg_score` — score moyen (scores)
- `last_defi_winner` — dernier vainqueur du Défi du Jour
- `week_podium_by_mode` — top joueur par mode (1/3/5 colonnes) sur la semaine passée
- `yams_sec_count` — nombre de yams secs obtenus

Quand on modifie cette fonction, toujours redonner le SQL complet à Clément
pour qu'il l'exécute dans le SQL Editor de Supabase.

## Fonctions RPC Supabase : Dashboard

Fichier `sql/get_dashboard_timeline.sql` — deux fonctions à exécuter dans Supabase :
- `get_dashboard_timeline(p_days int)` — timeline N jours : started, published, daily_done, new_players, returning_players
- `get_dashboard_day(p_date date)` — récap d'une journée : tunnel, joueurs, by_mode, by_cols, top_scores, best_daily

Utilisées par `dashboard.html` (local, ignoré par git) et `pilotage-a03bed1fbdbd.html` (public, secret URL).

## Dashboard de pilotage

Deux fichiers HTML :
- `dashboard.html` — dashboard local (ignoré par git)
- `pilotage-a03bed1fbdbd.html` — dashboard public à URL secrète : `https://monyams.app/pilotage-a03bed1fbdbd.html`

Sections : Aujourd'hui (KPIs + tunnel, nouveaux joueurs et leur provenance depuis 1.16.7), Hier (KPIs + tunnel + détail), graphe 30 jours (Chart.js 4.4.1).
Depuis le 2026-10-11 (page publique) :
- frise "Assiduité sur 30 jours" : tous les joueurs ayant lancé au moins une partie sur les 30 jours qui
  finissent au jour sélectionné, un point par jour (vert si actif), triés par nombre de jours actifs ;
- graphes "Feuille de score" et "Grilles à imprimer" sur 30 jours, lus dans `grille_events` ;
- graphe des clics Ko-fi (`kofi_clic`) sur 30 jours.
Les lectures longues passent par `fetchAll()`, qui pagine par 1000 lignes (limite PostgREST).
Depuis le 2026-11-27, section **Calendrier de l'avent** (sous la Veille) : chiffres clés (ouvertures du calendrier,
Défis de Noël joués et leurs joueurs, mini-jeux lancés, terminés, joueurs), graphe par jour depuis le 27/11, case du jour
choisi dans la frise des dates (podium du Défi, entonnoir du mini-jeu, classement `advent_board`), tableau des 24 cases.
Sources : `daily_scores` (décembre), `grille_events` (types `avent_*`) et la fonction `get_dashboard_avent()`
(`sql/dashboard_avent.sql`, agrégats de `advent_runs`, qui n'est pas lisible par la clé publique). La page charge
`avent-regles.js` (avec `const EN=false`) pour les noms des grilles et des mini-jeux.
Tunnel : Lancées → Publiées (%) → Défi du jour (%).
Auto-refresh toutes les 5 minutes.

## Streak Défi du Jour

Système de streak affiché dans la config Défi du Jour :
- Badge HTML : `<div id="daily-streak">🔥 <strong id="daily-streak-val"></strong> jours de suite</div>`
- Fonction `loadDailyStreak(pseudo)` dans `app.js` : interroge `daily_scores` sur 90 jours, calcule la série consécutive
- Appelée à l'ouverture du mode daily et après publication d'un score

## Anti-triche Défi du Jour

Les dés du Défi du Jour sont générés par un RNG seedé uniquement par la date
(`getDailySeed()`), identique pour tout le monde. Cas détecté le 2026-10-03 (pseudo
"bsl", vérifié via la table `events` sur Supabase) : un joueur relançait le Défi
plusieurs fois via le bouton Quitter pour "scouter" la séquence du jour tour par
tour avant de jouer la partie finale en connaissant déjà les lancers à venir.

Avant le fix, le bouton Quitter (`confirmQuit()`, appelé depuis la modale `#mq`)
effaçait la sauvegarde de progression du Défi (`DAILY_SAVE_KEY`), forçant un
redémarrage à zéro avec la même graine au relancement. Corrigé : `confirmQuit()`
ne vide plus `DAILY_SAVE_KEY` en mode Défi (seulement `SAVE_KEY`, sans impact car
le Défi ne l'utilise pas). Relancer après un Quitter reprend désormais exactement
le tour en cours via `loadDailyGame()`, sans révéler de nouveaux dés. Le texte de
la modale (`#mq-subt`) est mis à jour dynamiquement selon `isDailyMode` à
l'ouverture (dans l'écouteur `hquit`) : "La progression sera sauvegardée." en mode
Défi, "Les scores seront perdus." sinon.

Par ailleurs, l'écran dédié "⚔️ Défi : Classement" (`#sd`, fonction `showDailyLeaderboard()`)
a été entièrement retiré. Il s'affichait à la fois en relançant un Défi déjà joué et via le
bouton "Voir le classement du jour" en fin de partie, en double par rapport à la vraie page
Classements (`#sh`, onglet Défi via `showDefiTab()`). Les deux points d'entrée pointent
maintenant vers `showHS();showDefiTab();`, donc un seul visuel de classement Défi dans tout
le jeu. Les classes CSS partagées (`.sd-myscore`, `.sd-mode`, `.sd-end-score`, `.sh-row.sd-me`)
sont conservées car réutilisées par `showDefiTab()` et le bloc de fin de partie `#se-daily` ;
seules les règles propres à l'écran `#sd` (desktop inclus) ont été supprimées du CSS.

**Régression corrigée le 2026-10-04 (1.8.0)** : `confirmQuit()` conservait bien la sauvegarde en
Défi, mais enchaînait sur `location.reload()`. L'initialisation retrouvait alors cette sauvegarde via
`loadDailyGame()` et remettait aussitôt le joueur dans la partie : la croix de sortie semblait ne
rien faire. En Défi, la sortie revient désormais à l'accueil sans recharger. Le rechargement est
conservé pour les autres modes, où il s'agit d'un vrai abandon et où il garantit un état propre face
à un tour de bot déjà programmé que l'on ne sait pas annuler.

**Second contournement fermé le 2026-11-10 (1.12.0)** : le bouton Annuler restait proposé en Défi,
car `launchDaily()` passe `mode` à `'solo'`. Or `startTurn()` tire les 15 nombres du tour suivant
(`dailyTurnPool`) dès que le placement est fait : annuler puis relancer faisait jouer les dés du tour
suivant, ce qui désynchronisait le joueur et lui montrait la suite. Trouvé par l'agent testeur de la
recette 1.12.0. `place()` et `cross()` ne créent plus d'`undoState` quand `isDailyMode` est vrai, et la
page Règles le précise.

**Limite connue** : ce fix couvre le contournement observé (clic sur Quitter) mais
pas un joueur qui viderait manuellement les données du site/navigation privée,
ni un pseudo changé à chaque tentative (pas de système de compte). Pour fermer
ça complètement il faudrait persister la progression côté serveur plutôt qu'en
`localStorage` seul. Non fait à ce stade, jugé disproportionné pour le cas observé.

## Corrections manuelles en base

- **2026-11-05** : score du Défi inséré à la main dans `daily_scores` pour "Mana" (877, tante de
  Clément), qui avait joué sans réseau : ni score, ni événement à son nom ce jour-là. Insertion faite
  avec la clé publique, comme le ferait le jeu ; `created_at` est l'heure de l'insertion (23 h 19),
  `duration_s` est vide, et aucune ligne `events` ne lui correspond, donc le tunnel du pilotage de ce
  jour compte une publication sans partie lancée. Même score que "Clem" ce jour-là, signalé à Clément,
  qui a confirmé.

## Service Worker

Cache nommé `yams-vN`. **Toujours bumper le numéro** à chaque déploiement
significatif pour forcer l'invalidation du cache sur tous les appareils.
Numéro actuel en production : `yams-v56` (la prochaine mise en ligne passera à `yams-v57`).

## Workflow Git

Branche de travail : `v2`. Branche de prod : `main`.
Après chaque commit sur `v2`, merger sur `main` et pousser les deux :
```
git push origin v2 && git checkout main && git merge v2 && git push origin main && git checkout v2
```

## SEO

- Cible principale : "yams en ligne", "jeu de yams"
- `sitemap.xml` et `robots.txt` à la racine
- JSON-LD : VideoGame (index.html), FAQPage + BreadcrumbList (regles.html)
- OG image : `og-image.png` (URL absolue dans les balises meta)
- Page `/regles` statique pour le SEO longue traîne

## Version anglaise (1.13.0)

**L'adresse décide de la langue** : `/` en français, `/en` en anglais. `/en` est servi par
`en.html`, **copie exacte d'`index.html` fabriquée au déploiement** (`cp index.html en.html` dans
`.github/workflows/deploy.yml`, le fichier n'existe pas dans le dépôt). `app.js` lit l'adresse
(constante `EN`). **En local `/en` n'existe pas** : l'anglais passe par `?lang=en`, le français
forcé par `?lang=fr`.

**Piège OVH, vécu à la mise en ligne du 2026-11-13** : le serveur associe une adresse sans
extension au fichier du même nom (négociation de contenu, c'est ce qui fait marcher `/regles`), et
cela passe avant les règles de réécriture de `.htaccess`, qui n'ont eu aucun effet. Le fichier de
textes s'appelait `en.js` : `/en` l'a servi à la place de la page, et les visiteurs anglophones
redirigés ont vu du code pendant une dizaine de minutes. D'où `textes-en.js` et `en.html`.
**Ne jamais créer à la racine un fichier dont le nom sans extension est `en`**, ni plus
généralement un fichier qui porte le nom d'une adresse existante. `/en/` avec barre finale répond 404.

**Choix automatique** : script en ligne dans le `<head>` d'`index.html`. Sur l'adresse française, il
envoie vers `/en` le visiteur qui a choisi l'anglais (`localStorage.yams_lang`), ou qui arrive pour
la première fois avec un navigateur dont la première langue n'est pas le français. Langue du
navigateur et non IP : c'est la pratique des sites bien faits (un Français à l'étranger garde le
français). **Les robots ne sont jamais redirigés** (test sur l'agent utilisateur) : Googlebot se
présente en anglais et verrait disparaître la page française. Ne pas retirer ce test.

**Bascule** : bouton `.ss-lang` (globe + « EN » ou « FR ») sur la ligne du copyright de l'accueil,
pour ne pas allonger un écran qui tient pile en 375x667. `changerLangue()` mémorise le choix et
recharge dans l'autre langue ; une partie en cours reprend par sa sauvegarde.

**Où sont les textes** :
- HTML statique : éléments marqués `data-t="clé"` (contenu) ou `data-ta="clé"` (attributs) dans
  `index.html`, traduits dans `textes-en.js` (`EN_TXT`, `EN_ATTR`, `EN_RULES` pour l'écran de règles,
  `EN_META` pour titre et balises). `index.html` reste entièrement en français.
- Tableaux de données (badges, niveaux du Parcours, variantes Solo et Défi, Culman) : surchargés
  depuis `textes-en.js` juste après leur définition dans `app.js`.
- Chaînes construites en JavaScript : `tr(français, anglais)` sur place dans `app.js`.
- `appliquerLangue()` pose le tout au chargement, avant le premier affichage, et met à jour
  `<html lang>`, `<title>`, description, canonical et Open Graph. hreflang dans `index.html` et
  `sitemap.xml`.
**Tout nouveau texte affiché doit exister dans les deux langues**, par l'un de ces trois moyens.

**Glossaire** (en tête de `textes-en.js`) : Normale = Free, Descendante = Down, Montante = Up, Sèche =
One-shot, Annoncée = Called, Milieu = Middle ; paire = pair, brelan = three of a kind, full = full
house, suite = straight, carré = four of a kind ; barrer = scratch, annoncer = call ; Parcours =
Journey, Défi du Jour = Daily Challenge, Classique / Complexe / Expert = Classic / Advanced / Expert.
**Jamais « Yahtzee »**, marque déposée. En-têtes de colonnes en anglais : F, ↓, ↑, O, C, ↕, ×2.

**Non traduit, volontairement** : les pages `/regles`, `/grille-yams`, `/feuille-de-score-yams` et
les PDF. En anglais, l'entrée « Grille à imprimer » du menu est masquée (classe `.fr-seul`) et
« Rules » ouvre l'écran de règles intégré (`ouvrirRegles()`). Les cinq bots autres que Culman ne
sont pas traduits : ils ne sont branchés nulle part, à faire si l'action A2 les rebranche.

**Détails à connaître** : `LOCALE` sert aux dates et nombres affichés, mais les dates
**enregistrées** (records, scores) restent en `fr-FR`. `rang()` donne 1er / 1st. Le prénom par défaut
est « Joueur » ou « Player » (`NOM_DEFAUT`, `estNomDefaut()`), remis dans la langue en cours au
chargement ; les deux apparaissent donc en base comme joueurs anonymes. La logique
`lastCoachMsg.startsWith('💡 Place')` impose que le conseil anglais commence lui aussi par « Place ».
Service worker : `/en` hors ligne retombe sur l'accueil en cache, que `app.js` affiche en anglais d'après l'adresse. Mesure de la fréquentation
anglaise : le chemin `/en` dans GoatCounter.

## Mont Yams (1.14.0)

Remplace l'écran Parcours (onglet de l'accueil, `setMode('parcours')` garde son identifiant). Conçu
avec Clément à partir d'une maquette (« Le Grand Tour », renommé « Mont Yams », jeu de mots sur le site).

**Structure** : 8 mondes du Village (1 000 m) au Sommet (4 810 m), chacun 8 niveaux puis un boss, une
colonne ou une règle nouvelle par monde (Normale, ↓ ↑, Paire/Brelan/petite suite, Annoncée, Sèche,
Milieu, Double, Expert). Trois formats : **Fin de partie** (grille déjà remplie, 3 à 8 tours, étoiles sur
les points marqués d'ici la fin), **Mini-grille** (une colonne, quelques lignes), **Grille complète**.
Battre un boss ouvre le monde suivant et donne un **dé de collection** (8 habillages, `body.de-<nom>`,
s'appliquent aux dés de tous les modes, choix depuis la carte).

**Tout vient du bot** (`bot-lab/`) :
- `bot-lab/mont-spec.js` décrit mondes, niveaux et boss (noms FR/EN, répliques) ;
- `bot-lab/mont-gen.js <monde>` calcule positions de fin de partie et seuils, `merge` écrit `mont-niveaux.js`
  (**fichier généré, ne pas modifier à la main**). Seuils d'étoiles = moyenne du bot sur 500 parties avec
  un bruit de 50, 25 et 10 points sur son évaluation des cases. Mini-grilles : solveur exact (le réseau
  est hors de son domaine sur une grille partielle). `node mont-gen.js <monde> boss` ou `<monde> 1,3`
  ne refait que le boss ou ces niveaux ;
- `bot-lab/mont-export.js` écrit `bots/<boss>.json` (poids arrondis à 4 décimales, 60 à 105 Ko) et vérifie
  que `mont-bot.js` joue exactement comme le bot du labo sur les mêmes dés.

**Duel** : le joueur garde sa grille, le boss la sienne. `startTurn()` tire 15 dés d'avance
(`dailyTurnPool`, comme le Défi), le joueur joue, puis `doNext()` appelle `montAvantSuite()` qui fait
jouer le boss sur la même réserve. Son coup s'affiche dans le bandeau (`#my-band`), avec une jauge
d'avance ; toucher son visage affiche sa grille. Force : bruit 50 (Gégé, Le Moniteur), 40, 35, 30, 25,
15, puis le bot complet (Grand Maître, ~1 105). Étoiles : victoire, puis marges de 6 % et 18 % de sa moyenne.
Pas d'annulation dans ce mode (`mode==='mont'`), sinon le joueur verrait la suite de la réserve.

**Branchements dans app.js** (repérés par « Mont Yams ») : réserve de dés dans `startTurn()` et
`doRoll()`, `montAvantSuite()` en tête de `doNext()`, `finMont()` en tête de `endGame()`,
`majBandeMont()` en fin de `renderTable()`, sauvegarde (`mont`, `pool`) dans `saveGame()`/`loadSave()`,
retour à la carte dans `confirmQuit()`. Une partie de l'ancien Parcours en cours est abandonnée à la reprise.

**Progression** : `localStorage.yams_mont` (`etoiles`, `best`, `des`, `de`). Tout le monde part du
niveau 1, y compris les joueurs de l'ancien Parcours (décision de Clément le 2026-11-16 : la reprise
qui ouvrait des mondes d'office, livrée dans la 1.14.0, leur faisait sauter les premiers boss ; le champ
`ouvert` est retiré au chargement). `PARCOURS_TIERS` reste dans app.js : il fournit les variantes du Défi.

**Suivi** : `events` avec `mode` **NULL** (la contrainte `events_mode_check` refuse tout mode nouveau) et
`level_id='mont-<niveau>'` ; scores dans `parcours_scores` avec le même `level_id`, seulement avec au moins
une étoile.

**Écarté pour plus tard** (proposés dans la maquette) : formats Commande, Lancers comptés et Dé piégé,
coffre du jour et bonus, pseudos sur la carte, bouton « Pourquoi ? » sous le coup du boss.

## Thème de Noël (préparé le 2026-11-23, première brique du calendrier de l'avent)

Repris du thème de Villodoku (`~/Documents/dev/Villodoku/components/advent/`). Tout est dans `noel.js`,
chargé **après** `app.js`, et dans le bloc « THÈME DE NOËL » en fin de `style.css`.
- **Période** : du 1er décembre au 6 janvier, chaque année (`estNoel()`, lit `jourDuDefi()`). Hors
  production : `?jour=2026-12-05` comme pour le Défi, ou `?noel=1` / `?noel=0` pour forcer.
- **Bonnet** sur le « s » jaune du logo (le `<i>`), pointe vers la droite, à l'accueil et sur le logo de
  jeu sur ordinateur, en `em` pour suivre la taille du logo. Sur le « Y » il faisait bizarre (avis de Clément).
- **Décorations qui tombent** : moitié flocons générés (100, graine fixe), moitié pictos du Yams (100 :
  dés, gobelets, feuille de score, colonnes ↓ ↑ ↕ ×2, Mont Yams, récompenses, hybrides Noël-Yams).
  **Toujours au trait, jamais d'aplat**, dorés ou argentés au hasard, nouveau dessin à chaque chute.
  16 éléments sur téléphone, 26 sur grand écran. Planche de tous les dessins : `NOEL_PLANCHE()` en console.
- **Ne gêne pas le jeu** : la couche `#neige` est à z-index 5, **sous** les écrans (10), qui deviennent
  transparents pendant la période ; la zone des dés, l'en-tête de grille et les fenêtres restent
  opaques. Opacité 0,6, ramenée à 0,3 pendant la partie grâce à `body[data-ecran]`, posé par `show()`.
  Les écrans du Mont Yams gardent leur fond, donc sans neige. Immobile si l'animation est réduite.
- **Gerbes au toucher** (même mécanique que Villodoku) : taper fait jaillir 6 décorations sous le doigt,
  l'appui maintenu en relance une toutes les 90 ms, mouvement calculé image par image (élan freiné, gravité
  faible, balancement), 70 au plus, couche à z-index 45 (sous les fenêtres). Zones (`zoneLibre()`) :
  accueil au-dessus des onglets de mode, bandeau `.hdr` en partie, marges autour du jeu sur ordinateur ;
  jamais sur un bouton, un lien, un champ, une case ou un dé. Sélection de texte et menu contextuel
  coupés sur ces zones pendant la période.
- Position de la couche et des éléments aussi en style en ligne : sans cela, une feuille de style
  périmée en cache empilait les décorations en haut de page (vécu sur Villodoku).
- **À faire** : le calendrier lui-même (contenu des 24 cases à décider).

## Calendrier de l'avent (en ligne depuis le 2026-11-27, case 25 ajoutée le 2026-12-24)

Du 1er au 24 décembre 2026, plus une case bonus le 25 (retirée le 2026-11-27, remise le 2026-12-24 à la demande de
Clément, voir 1.17.0), tout jouable jusqu'au 31. **Badge « Noël »** (« Xmas » en anglais) posé en pastille sur l'onglet
Défi de l'accueil les jours de case (`#mt-noel`, `updateDailyDesc()`), à la place de « Spécial Noël » dans le titre. Chaque case :
un défi Yams (variante), qui **se débloque une fois le Défi du jour terminé** (décision de Clément,
c'est une récompense), puis un mini-jeu d'arcade débloqué par le défi. **Pas de compte** : prénom
et `localStorage` comme aujourd'hui. Hébergement OVH, pas Vercel. Version anglaise prévue.
- **Lot 1 (fait)** : écran `#sav` (24 portes dans un ordre mélangé fixe, `AVENT_ORDRE`,
  la 25 en grande porte à la fin), entrée « Calendrier de l'avent » en tête du menu, **étoile scintillante** sur
  le bouton menu et sur l'entrée tant qu'il y a du nouveau (avant le 1er : calendrier jamais
  ouvert ; ensuite : case du jour pas encore vue). Visible du 23 novembre au 6 janvier.
  État local : `localStorage.yams_avent` (`vu`, `cases[n].defi/jeu`).
- **Jour à Paris lu sur le serveur** : en-tête `Date` d'une requête HEAD sur `/manifest.json`,
  converti en Europe/Paris (`aventLireJour()`). Repli sur l'horloge du téléphone hors ligne.
  `advent_today()` (SQL) prendra le relais pour l'enregistrement des scores.
- **Adresses `/avent/N`** : le déploiement fabrique `avent/index.html` et `avent/1.html` …
  `avent/24.html`, copies de l'accueil avec `<base href="/">` (chemins relatifs) et `noindex`.
  Même mécanisme que `/regles` et `/en`. Le dossier `avent/` est ignoré par git. **À vérifier
  sur OVH au premier déploiement.** En local : `?avent=7`, ou une copie `avent/7.html`.
- **Langue sur `/avent/N`** : pas de redirection vers `/en` (le script de l'en-tête et `EN` dans
  app.js font une exception) ; la langue suit le choix mémorisé, sinon celle du navigateur.
- **Mini-jeux** : `advent-games/NN-nom.html`, pages autonomes (canvas). Police arrondie du système
  (pas de Fredoka, règle « aucune police externe »), pas de tiret cadratin affiché. Ouverts dans une
  iframe plein écran (`#av-jeu`) avec un bouton de retour. Chaque jeu charge `shared/pont.js` et appelle
  `AventPont.debut()` puis `AventPont.fin(score, rang)` : la page enregistre le meilleur score
  (`cases[n].jeu`) et l'envoie au classement. **Augmenter `AVENT_JEUX_V` (avent.js) à chaque
  modification d'un jeu**, sinon le navigateur garde l'ancienne page. Graine encore propre à chaque jeu.
- **Lot 2, premier jet (2026-11-23)** : cases 1 à 4 et 24 jouables (`AVENT_CASES`, dans
  **`avent-regles.js`, chargé avant `app.js`**). **En décembre, le Défi du jour EST la partie inédite
  de la case** (précision de Clément) : `getDailyVariantForDate()` passe d'abord par `aventVariante()`,
  donc mêmes dés pour tous (graine du Défi), classement `daily_scores`, série, sauvegarde et reprise
  du Défi comme d'habitude, hors de « Mes records ». Le finir débloque le **mini-jeu**, rejouable à
  volonté (bouton doré `#se-avent` en fin de Défi, `aventApresDefiDuJour()` note `cases[n].defi`).
  **La fiche d'une case ne propose que le mini-jeu** (son record, son classement, le partage), avec
  un renvoi vers le Défi du jour tant qu'il le verrouille. Une case est cochée quand son mini-jeu a été joué.
  **Jour manqué** (choix de Clément) : le Défi de ce jour est perdu, le mini-jeu s'ouvre librement
  (`aventJeuOuvert()`). Les jours de décembre sans case préparée gardent la rotation habituelle.
  Modifier une case passée réécrit la variante affichée dans l'historique du Défi.
  **Programme des 24 jours** (validé avec Clément le 2026-11-26, `AVENT_PROGRAMME` dans avent-regles.js) :
  chaque jour du 1er au 25 a sa grille inédite, combinant quatre modes (`feu` feu d'artifice, `bonus` lancer
  bonus, `cadeau`, `etoile` dé étoile), les colonnes classiques, la Milieu, la Double ×2 et la nouvelle
  **Triple ×3** (`triple`, points triplés si posés au 1er lancer, bonus +90 à partir de 180, `tripleActif()`),
  avec ou sans Paire et Brelan, ou avec les suites. 2 à 4 colonnes en semaine, 4 ou 5 le week-end. La règle
  affichée est composée des modes du jour (`REGLES_MODES`, `REGLES_COLS`). Le 25 a la sienne depuis 1.17.0.
  **Lancer bonus** : une fois par partie, au 3e lancer, le bouton propose « ✦ Bonus » (`aventBonusPossible()`,
  `aventUtiliserBonus()`) ; le 4e lancer est tiré d'un générateur à part (graine du Défi + numéro du tour + 50),
  donc mêmes dés pour tous, sauvegardé avec la partie. Le Cadeau = colonne inédite **Cadeau** (`cadeau`, en-tête ✦ rouge) :
  ordre libre, une case emballée par tour (tirée hors + et − par un générateur à part, graine du
  Défi et numéro de tour, pour ne pas décaler les dés) compte double.
  Moteur : branchements dans app.js repérés par `aventActif()` (vrai seulement en Défi du jour avec
  une case) : `maxLancers()`, `sc()` (dé étoile = valeur 7, joker au mieux, au pire pour la case −),
  `valeur()` (`aventMult` : feu d'artifice et cadeau), `startTurn()` (`aventTourDebut`), `doRoll()`,
  `renderDice()`, `cellH()`, `place()`/`cross()` (`aventApresPose`), `renderTable()` (bandeau
  `#my-band`), `saveDailyGame()`/`loadDailyGame()` (champ `avent` : mèche et case emballée),
  `launchDaily()` (`aventLierDefi`). Le tableau `advent_runs` ne sert plus qu'aux mini-jeux.
  Hors production : `?avent_libre=1` ouvre le mini-jeu du jour sans jouer le Défi.
- **Mini-jeux 4 à 17 (2026-11-23)**, sur un socle commun `advent-games/shared/kit.js` + `kit.css` :
  page (en-tête, canvas à l'échelle, écrans de début, pause, fin), langue (`?lang=` passé par le calendrier),
  sons synthétisés, dés dessinés comme dans le jeu, `K.main()` au barème de Mon Yams (meilleure main de 5
  si plus de dés), particules, record local (`yams_avent_jeu_<id>`), pause automatique, partage.
  Chaque jeu : `K.jeu({id, case, titre, accroche, regles, stats, demarrer, maj, dessiner, bas, glisse, haut,
  touche, relache, zone})` et un accès de test `window.__<nom>()`. **Affectation du 2026-11-27** (décision de Clément) :
  1 Tir aux dés (traduit en anglais ce jour-là), 2 Dé-Tan (français seulement), 3 Fusion, 4 Le métro des dés (gestion de réseau : stations en dés qui apparaissent peu
  à peu, passagers mini-dés, lignes tracées au doigt, correspondances, renfort chaque semaine ; remplace Blizzard le
  2026-11-28),
  9 La descente du Père Noël (slalom créé le 2026-11-27 : portes et série, fourches à dés pour la main de Yams,
  tremplins et salto, hotte de 3 cadeaux), 10 Le lancer du sucre d'orge (lancer de javelot : élan en tapant gauche-droite sans vitesse
  maximale, timing à la ligne, angle parfait à 40°, trois essais, dés des zones de 10 m en bonus ; remplace Snake dés le
  2026-11-28), 11 Le Grand Prix du pôle Nord (circuit vu de dessus, 3 tours contre 3 pilotes,
  gauche ou droite de l'écran pour tourner, dés sur la piste qui donnent un turbo ; remplace Livraison express,
  écartée à la demande de Clément qui préférait un circuit), 13 Le vélo des neiges (collines vues de côté, doigt posé pour peser, levé pour
  décoller, réceptions parfaites, chalets qui rajoutent du temps), 14 Tape le lutin (taupe dans 9 cheminées,
  le Grinch fait perdre des points, déguisé en lutin après 25 s), tous trois créés le 2026-11-27, 19 Opération Cadeau (tir à la lunette : le Père Noël en embuscade livre les cadeaux dans
  les fenêtres, chaussettes et cheminées, au bon moment et contre le vent, avant la fin de la nuit et sans réveiller les
  enfants ; remplace le Démineur de Noël le 2026-11-28), 20 La nuit des lutins zombies (survie : le Père Noël tient la place face à des vagues de
  lutins zombies, tir automatique, joystick sous le doigt, chaque figure du Yams donne un pouvoir ; remplace Dé roulant
  le 2026-11-28, que Clément ne comprenait pas), 23 L'awalé du lutin (awalé, variante abapa, contre l'ordinateur qui voit 3 coups ;
  apprentissage intégré : un toucher montre le trajet et la prise, un second joue, panneau d'explication ; remplace
  Pluie de dés le 2026-11-28), 24 Traîneaux en approche (contrôle aérien de Noël créé le 2026-11-28 : on trace la route de
  chaque traîneau jusqu'à la piste de sa couleur, deux traîneaux qui se touchent arrêtent la tournée) ;
  Lancer du yéti, La pince à cadeaux, Bille & dés, Air hockey de dés, Coup franc, Invasion de dés, Livraison express, La Cascade, Dé roulant, Pluie de dés, Blizzard, Démineur de Noël et Snake dés écartés, rangés dans `advent-games-ecartes/` (exclu du déploiement).
  Le numéro de case d'un jeu vient de `?case=` (le préfixe du fichier n'est qu'un repère).
  **Pas de point en fin de ligne** dans les règles en liste des jeux (demande de Clément, « ça fait IA ») : le kit
  les retire à l'affichage, les quatre jeux hors kit sont écrits sans. Autres cases : 5 Casse dés,
  6 Dé glisse, 7 Dés tranchés, 8 Dés croqués, 12 La tour,
  15 Dés runner, 16 Jingle dés (Jingle Bells, domaine public), 17 Jetpack
  Yams, 18 Flipper de Noël, 
  21 Coup d'œil, 22 Le 100 m des dés, 
  (25 Le roi du gobelet, écarté avec la case 25). `K.main()` : une figure passe toujours avant la somme des dés.
  **Règle du jour** : l'accueil affiche un résumé court (`aventResume()` : modes, colonnes, lignes), la règle
  complète (`regle`, composée de `REGLES_MODES` et `REGLES_COLS` dans l'ordre de la grille, plus les suites)
  s'affiche au début de la partie (après la fenêtre « Comment jouer » si elle est ouverte, `tipApresRegles()`)
  et en touchant le bandeau `#my-band` (`aventRegle()`). La règle complète va jusqu'à 530 signes : trop pour l'accueil.
  **Lancer bonus** : au 3e lancer, tant que le bonus est disponible, les dés restent sélectionnables
  (`renderDice`, `dieTap`) pour choisir ce que garde le 4e lancer.
  **Ligne Total** : la référence (3 dés par chiffre posé) est multipliée par `seuilBonus(col)/60`, soit ×2 dans
  la Double et ×3 dans la Triple ; même règle dans `bonusReach`, `bonusProj` et le coach.
  **Recette du 2026-11-27** : six agents, les 24 grilles jouées en entier, environ 750 poses recalculées, aucun
  écart de calcul. Points d'équilibre relevés, non tranchés : bonus de la Triple (180) presque inaccessible,
  bonus facile dans la colonne Cadeau, Feu très rentable avec Paire et Brelan (jour 24 vers 2 600 points).
  Diff élevé dans la ×2 et la ×3 : laissé tel quel (choix de Clément, c'est une astuce de joueur).
  Recette : un agent testeur par jeu (consignes dans le scratchpad de la session), retours appliqués.
  **Publication des scores des mini-jeux** (avent.js, `aventPublier`) : toute partie est publiée, sans
  condition (décision de Clément) ; le classement garde le meilleur score par prénom (`advent_board`). Sans
  prénom connu, l'écran de fin du jeu le demande (le kit reçoit `avent-pub` de la page et renvoie
  `avent-publier`), puis affiche le rang et le podium de la case. `advent_finish` reçoit le prénom
  (`p_pseudo`) et, dans `p_meta`, l'identifiant du jeu et `AVENT_JEUX_V`. La nouvelle version de
  `advent_finish` (fin de `sql/avent.sql`) a été exécutée le 2026-11-23 ; si elle manquait, le site
  renverrait le score sans prénom.
  Les cases 1 à 3 gardent leurs anciens jeux, hors socle.
- **Base, exécutée le 2026-11-23** (migration `calendrier_avent_2026`, `sql/avent.sql`) : tables
  `advent_cases` (25 cases) et `advent_runs`, RLS sans politique, fonctions `advent_today`,
  `advent_case`, `advent_start`, `advent_finish`, `advent_board`. Un défi par prénom et par case ;
  « Joueur » et « Player » ni bloqués ni classés. Durée minimale 60 s (défi) et 5 s (jeu), plafonds
  de score vides pour l'instant. Les lectures `advent_board`, `advent_case`, `advent_today` passent le
  blocage hors production. Les règles des cases sont dans avent.js, donc lisibles d'avance.

## Version actuelle

**1.17.0** — (2026-12-24) case bonus du 25 décembre : **La bûche** (`advent-games/25-la-buche.html`), débloquée comme les
autres par le Défi du jour, « Joyeux Noël » (N, ↕, ✦, ×3, sans dé étoile ni lancer bonus, à la demande de Clément). `AVENT_NB` passe à 25 :
grande porte pleine largeur sous les 24 (`.av-porte.bonus`), compteur sur 25, page `/avent/25` au déploiement, pilotage.
La case 25 existait déjà dans `advent_cases`, aucune modification de la base.
- **Choix du jeu** d'après les 621 parties de mini-jeux jouées du 1er au 24 : les plus rejoués (La tour, 256 parties à elle
  seule, puis Tir aux dés, Dés tranchés, Le lancer du sucre d'orge) ont un geste simple, une partie courte et une erreur visible.
- **Principe** : le dé de l'invité donne la part (1 à 6 crans), on touche pour trancher. Chaque écart entame la réserve ;
  à zéro, c'est fini. Cinq invités font une tablée, dont les parts réussies forment une main de Yams (×4). Mêmes dés pour
  tous : huit mains écrites (`MAINS`, yams en huitième), puis graine fixe. Règle nouvelle à chaque tablée (`tours`).
- **Rivaux** : `aventRivaux()` (avent.js) envoie au jeu le classement de la case (message `avent-rivaux`) ; les joueurs à
  dépasser viennent à table sous leur prénom, avec « Ton record ».
- **Vraie 3D** : `advent-games/shared/scene3d.js`, moteur WebGL 1 écrit à la main, sans bibliothèque (maillages générés,
  matières procédurales, ombres portées, halos). Définition abaissée seule si l'appareil peine. **Le navigateur headless
  gstack n'a pas de WebGL** : tester avec Playwright et Chrome (`--use-angle=metal --enable-gpu`).
- **Recette** : deux agents critiques (gameplay 7 puis 8/10, esthétique 7,5 puis 8,5/10), Défi du 25 joué en entier par un robot
  en français et en anglais (48 tours, aucun écart). Fluidité mesurée sur Mac seulement, pas sur téléphone.
- Accès de test : `__buche()` (état), `__buche.trancher()`, `__buche.rivaux([...])`.
- **La case oubliée** (`advent-games/25-oubli.html`, 3D, environ 9 s, bouton Passer) : en fin de Défi du 25, le père Noël
  recompte son calendrier, s'aperçoit que la 25 manque, court la chercher et la plaque. Elle démarre 1,8 s après la
  publication du score, ou 7 s après la fin de partie (`aventOubli*` dans avent.js) ; si elle ne charge pas en 6 s, le cadeau
  habituel la remplace. La porte 25 reste cachée jusque-là (`avent25Cachee()`), et devient visible pour tous le 26. Accès de
  test : `__oubli.T`. Les badges attendent la fin de la scène ou du mini-jeu (`_processToast()`, `body.av-jeu-on`).
- Kit des mini-jeux en `v=6` : Espace ou Entrée ne relance une partie qu'une fois l'écran de fin affiché.

**1.16.7** — (2026-12-03) provenance des nouveaux visiteurs. À la toute première visite d'un appareil (aucune clé `yams_`
en mémoire, relevé dans le script de l'en-tête : `window.__nouveauVisiteur`), `noterArrivee()` (app.js) écrit dans
`grille_events` une ligne `arrivee:<source>:<page>:<appareil>`, puis `noterJoueurArrive()` une ligne
`joueur:<source>:<page>:<appareil>` avec le prénom à sa première partie (appelée par `trackEvent('game_start')`).
- Source : paramètre `?s=` des liens (`wa-defi` et `wa-solo` pour WhatsApp en fin de Défi ou de partie Solo, `partage` pour
  une case du calendrier, `jeu` pour un score de mini-jeu, ou tout lien posté à la main, par exemple `?s=reddit`), sinon
  `utm_source`, sinon le site précédent (`google.fr`, `site/regles`, et deux niveaux d'adresse pour un site qui n'est pas un
  moteur : `reddit.com/r/boardgames`), sinon `direct`. Page : `/`, `/en`, `/avent/7`, `/feuille`. Appareil : `m` téléphone,
  `t` tablette, `o` ordinateur. Aucun « : » dans les champs (nettoyés par `nettoyer()`).
- Le paramètre `s` est retiré de l'adresse après lecture. Le site précédent, perdu par la redirection vers `/en`, est gardé
  par l'en-tête dans `sessionStorage.yams_ref`. Robots et navigateurs headless exclus (pour tester en local : agent
  utilisateur de téléphone, et service worker désinscrit).
- La table n'a pas d'autre champ texte libre que `type`, d'où ce format, sans modification de la base.
- **Pilotage** : carte « Nouveaux joueurs » sous « Jouées par joueur » (même définition que le KPI Nouveaux : prénom dont la
  première partie a lieu ce jour ; pour chacun heure, source, page, appareil, parties lancées et finies, Défi, scores
  publiés, jours revenus depuis ; à droite les appareils nouveaux par catégorie de source et leur taux de passage à une
  partie ; mention des joueurs déjà connus sur un nouvel appareil). Section « D'où viennent les nouveaux (30 jours) » après
  Évolution : premières visites par jour empilées par catégorie (moteurs, partages WhatsApp, partages du calendrier, réseaux
  sociaux, pages du site, direct, autres sites) et tableau par source (visites, ont joué, taux, revenus un autre jour).
- Kit des mini-jeux en `v=5`, `AVENT_JEUX_V` 32, service worker `yams-v55`.
Constat qui a motivé la version : le 3 décembre, cinq nouveaux prénoms, aucune trace de leur provenance, et aucun n'a publié
de score (le Défi se publie par un bouton : Amelie l'a fini à 747 sans publier).

**1.16.6** — (2026-12-01) pilotage uniquement : plus aucune limite d'affichage (tous les joueurs dans « Jouées » et
« Publications », tous les scores du Défi, « Scores Solo du jour » recalculés sur la page au lieu du top 5 de
`get_dashboard_day`, classements complets de la case du jour) ni de lecture (requêtes de la journée par `fetchAll`).
Prénoms échappés dans ces pavés.

**1.16.5** — (2026-12-01) Classements, onglet Défi de décembre : les deux colonnes (grille et mini-jeu) affichent tout
le classement, sans « Tout voir ». Pilotage : le pavé « Lancées par joueur » devient « Jouées par joueur », lancées ou
terminées : pour chaque joueur et chaque mode (Solo, Défi, Mont Yams), le plus grand du nombre de lancements
(`events` game_start) et du nombre de publications, pour compter une partie dont le lancement n'a pas été enregistré.

**1.16.4** — échange de mini-jeux (demande de Clément le 2026-11-29) : case 2 La tour, case 12 Dé-Tan, case 4 Tape le
lutin, case 14 Le métro des dés. Les fichiers gardent leur ancien préfixe : le numéro de case vient de `?case=` (Dé-Tan,
hors kit, affichait « Case 2 » en dur : corrigé en 12).

**1.16.3** — Classements, onglet Défi : les jours de décembre qui ont une case, le classement de la grille du jour
et celui du mini-jeu de la case côte à côte (top 5 chacun, ta ligne et ton rang en dessous, « Tout voir » qui déplie
une colonne sur toute la largeur, bouton « Jouer » si le mini-jeu est débloqué, ★ sur les scores faits le jour même).
Empilés sous 340 px. Hors décembre, rien ne change. Lecture par `advent_board` (aucune modification de la base).
`loadDailyLB()` lit désormais jusqu'à 300 scores du jour pour donner ton rang. Mise en ligne le 2026-11-29.

**1.16.2** — mise en ligne le 2026-11-29 (numéro choisi par Clément). Six nouveaux mini-jeux, chacun validé à 8/10
par un agent testeur : 4 Le métro des dés, 10 Le lancer du sucre d'orge, 19 Opération Cadeau, 20 La nuit des lutins
zombies, 23 L'awalé du lutin, 24 Traîneaux en approche (voir « Calendrier de l'avent »). Flipper (case 18) : deux
rampes, trois cloches, flèches et tablier (non repassé par un testeur). Prénom obligatoire au premier « Jouer ! »
(option « Jouer sans prénom » retirée), prénom en gris discret en haut à gauche. Lancer bonus en doré brillant,
cadeau qui s'ouvre sous le score en fin de Défi. Règles des mini-jeux sans point final. Métro : on peut faire passer
une ligne par une nouvelle station en appuyant entre deux stations.

**1.16.0** — description du Défi sur l'accueil sans redite : les colonnes n'y figurent qu'une fois, en symboles colorés
comme les en-têtes de la grille (`colsSymboles()`, classes `.dsym-<colonne>`), suivies de « avec paire et brelan » ou
« avec petite et grande suite » (`lignesTexte()`). Les explications des nouveautés restent devant. Pour Noël
(`aventResume()`), les modes en mots, puis les symboles, et quelques mots pour les seules colonnes inédites
(↕ part du centre, ✦ une case cadeau par tour, ×2 points doublés, ×3 points triplés). Mise en ligne le 2026-11-28.

**1.15.1** — page de pilotage : section Calendrier de l'avent, suivi des ouvertures du calendrier, des fiches,
des lancements de mini-jeux et des cadeaux ouverts (`grille_events`, types `avent_*`), fonction `get_dashboard_avent()`
exécutée par Clément le 2026-11-27.

**1.15.0** — calendrier de l'avent mis en ligne le 2026-11-27 (voir « Calendrier de l'avent ») : 24 cases du 1er au
24 décembre, le Défi du jour de chaque case est une grille inédite, son mini-jeu se débloque en le finissant (cadeau
qui s'ouvre sous le score, puis bouton doré). Visible dès la mise en ligne : entrée de menu avec picto doré, étoile
permanente sur le bouton menu, portes fermées jusqu'au 1er. Aussi : prénom en petit en haut à gauche de l'accueil avec
invite au premier « Jouer ! », indicateur de la ligne Total juste dans la Double, tirets cadratins retirés des grilles,
grille et bouton Lancer tenus en 320 px. Recette : six agents sur les 24 grilles (aucun écart de calcul), un agent
« plaisir de jeu » par nouveau mini-jeu (8/10 minimum).

**1.14.2** — thème de Noël mis en ligne le 2026-11-26, actif du 25 novembre au 6 janvier (`noel.js`,
bloc « THÈME DE NOËL » de `style.css`) : bonnet sur le « s » du logo, décorations qui tombent derrière
les écrans, gerbes au toucher, et compte à rebours jusqu'à Noël sous la fréquentation de l'accueil
(« 4 J 16 H 11 M », `compteNoel()`) : jusqu'à l'ouverture du calendrier de l'avent, minuit le 1er décembre à
Paris, puis il disparaît (demande de Clément). Le calendrier de l'avent n'est pas encore en ligne.

**1.14.1** — tout le monde repart du niveau 1 du Mont Yams (plus de reprise de l'ancien Parcours).

**1.14.0** — Mont Yams à la place du Parcours, mis en ligne le 2026-11-16. Voir "Mont Yams" ci-dessus.
Le premier niveau a des dés préparés (un seul carré possible, au 3e tour) pour que le débutant réussisse
s'il garde les bons dés. La page de pilotage a une carte Mont Yams (niveaux lancés, terminés, réussis).


**1.13.0** — version anglaise du jeu sur `/en`, avec choix automatique d'après la langue du
navigateur et bouton de bascule en bas de l'accueil. Voir "Version anglaise" ci-dessus. Mise en
production le 2026-11-13 à la demande de Clément avant la fin de la recette de l'agent testeur.

**1.12.1** — page Classements.
- L'onglet "Classement" s'appelle **"Solo"**, comme le mode de l'accueil : Mes records | Solo | Défi.
- Les frises de semaines, de mois et de jours du Défi **défilent vers la gauche** jusqu'aux premiers
  scores (`SCORES_DEBUT`, 14 mai 2026, pour le Solo ; `DEFI_DEBUT`, 16 mai 2026, pour le Défi), au
  lieu des 7 dernières périodes. Sept cases restent visibles, la plus récente à droite à l'ouverture,
  avec un fondu à gauche tant qu'il reste du passé. Sur ordinateur, la molette fait défiler la frise.
  Fonction commune `friseDefilante()`.
- Frise du Défi : tous les jours sont posés d'emblée, les vainqueurs se chargent par tranches de
  30 jours au fil du défilement (`remplirVainqueurs()`). Cela évite de lire tout `daily_scores`
  (plus de 1000 lignes, au-delà de la limite PostgREST) à chaque ouverture. Choisir un jour ne
  reconstruit plus la frise, la position de défilement reste. Un jour sans vainqueur affiche « · »
  au lieu d'un tiret cadratin.
- `getLast7Weeks()` et `getLast7Months()` deviennent `getWeeks()` et `getMonths()`, qui servent aussi
  au rang de la semaine en fin de partie Solo. Les mois d'une autre année portent l'année (« Déc 26 »).

**1.12.0** — nouveautés du Défi du jour et accueil sur le Défi.
- L'accueil s'ouvre sur l'onglet Défi tant que celui du jour n'est pas joué (action D2), **sauf à la
  toute première visite** : le Défi coupe le coach et peut compter 5 colonnes, le débutant commence
  donc en Solo.
- Colonne **Milieu** (`milieu`, en-tête `↕`, bleu) : départ par la case + ou −, puis chaque case
  doit toucher le bloc déjà rempli (`milieuOk()`). Colonne **Double** (`double`, en-tête `×2` doré
  brillant, toujours en dernier) : ordre libre, points doublés si posés en 1 ou 2 lancers, simples au
  3e (`valeur()`, `doubleActif()`). Bonus propre à la Double : **+60 à partir de 120**
  (`seuilBonus()`, `primeBonus()`, choix de Clément), +30 à 60 ailleurs. Les badges testent
  `bonus>0`, jamais `===30`. Diff calculé sur les valeurs posées.
- **Petite et grande suite** (`SUITES_ROWS`) : `psuite` vaut 30 pour 4 dés qui se suivent ; la grande
  garde l'identifiant `suite`, son calcul ne change pas, ce qui préserve badges, coach et grilles.
- Huit variantes inédites (`DAILY_NEW_VARIANTS`) en rotation fixe de 25 jours depuis le
  2026-11-11 (`DAILY_ROTATION`) : une inédite, deux anciennes. Règles de composition : 5 colonnes
  maximum, Double en dernier, jamais les suites avec Paire et Brelan. **Modifier ces listes réécrit
  l'historique affiché des jours passés** : pour en ajouter, prévoir une nouvelle date de bascule.
  Badge « new » jusqu'au 2027-01-11 (`NOUVEAU_JUSQUAU`), explication sur l'accueil et en bulle au
  premier tour.
- Ces Défis ne vont pas dans « Mes records » (la Double gonflerait les records Solo).
  `renderGridHTML()` affiche désormais les colonnes et lignes de la grille enregistrée.
- Correctifs de défauts antérieurs révélés par la recette : **blocage définitif d'un tour** quand il ne
  restait que des cases Sèche (dés gardés) ou Annoncées (sans annonce) au 3e lancer, désormais
  barrables (`barrageForce()`) ; **annulation désactivée en Défi**, elle faisait jouer les dés du tour
  suivant ; grille resserrée au-delà de 14 lignes (`#tbl.dense`).
- Test hors production : `?jour=AAAA-MM-JJ` simule la date du Défi (`jourDuDefi()`).
- Calendrier des inédites : 11/11 Quitte ou double (N, ↓, ↑, ×2), 14/11 Plein centre (N, ↕),
  17/11 Petite et grande (N, ↓, ↑ + suites), 20/11 Coup double (N, S, ×2), 23/11 Dans tous les sens
  (↓, ↑, ↕), 26/11 Suites doublées (N, ×2 + suites), 29/11 Le juste milieu (N, ↕, A + suites),
  02/12 Le grand jeu (↓, ↑, ↕, A, ×2). Puis le cycle recommence le 06/12.
- Recette : une passe d'un agent testeur (26 min, 8 parties complètes recalculées case par case,
  aucune erreur sur les nouvelles règles), puis vérification de chaque correctif dans le navigateur.
  Décidé avec Clément : petite suite à 30 points fixes, badge en anglais (« new »), Défis inédits
  hors records.
- **Point ouvert** : dans la Double, un + doublé et un − posé au 3e lancer donnent un Diff jusqu'à
  environ 55, contre 25 en Normale. Laissé tel quel volontairement, à revoir si les scores s'envolent.
- Autres défauts relevés par la recette, antérieurs et non traités : tirets cadratins affichés comme
  valeur vide (cases Diff et Bonus, tuiles de fin de Défi, historique), accueil qui défile et bouton
  Lancer qui déborde en 320x568, anciens Défis toujours mélangés aux records Solo.

**1.11.1** — suivi des clics sur "Soutenir sur Ko-fi" : type `kofi_clic` dans `grille_events` (table
sans contrainte ni filtre sur `type`, vérifié en production le 2026-10-09, donc aucune modification de
la base). Lecture : requête 5 de `sql/suivi_grilles.sql`.

**1.11.0** — accueil épuré, menu plein écran. Conçu avec un agent UX sur quatre maquettes validées
par Clément.
- Sous le logo, à la place du bandeau déroulant et du slogan : "156 joueurs | 36 parties aujourd'hui"
  (chiffres en vert puis jaune, libellés en gris), lus dans `get_homepage_stats()`. Joueurs = même
  définition que la page de pilotage.
- L'accueil ne garde que le jeu : logo, fréquentation, onglets de mode, configuration, "Jouer !"
  (isolé, plus grand), puis en pied "Soutenir sur Ko-fi" et "© <année> monyams.app" (année calculée).
- Bouton menu (trois traits fins, en haut à droite) qui ouvre `#mmenu`, un menu plein écran sur fond
  uni, sans titre ni sous-titre : Jouer, Classements, Mes badges | Feuille de score, Grille à imprimer |
  Règles, Un avis ? Écris-moi, chaque entrée précédée d'un picto fin, version en pied de menu.
  `#mmenu` réutilise `.mov` (Échap, focus, retour Android gérés par app.js). Fonctions `ouvrirMenu()`,
  `fermerMenu()`, `menuPuis(fn)` dans app.js.
- Feuille de score et Grille à imprimer ouvrent chacune leur modale de choix (`#mgs`, `#mgi`), la
  seconde avec la miniature du PDF. Ce sont des liens `<a>` vers les pages SEO : garder ces `href`.
- Ko-fi : pastille lavande tirée de `--p`, tasse qui s'agite toutes les 5 s (coupée sous
  `prefers-reduced-motion`), jamais en capitales, lien https://ko-fi.com/clem583984.
- Points à surveiller : Classements, badges, feuille et grille ne sont plus visibles sans ouvrir le
  menu. Suivre leur fréquentation (`grille_events` pour les grilles). L'accueil tient pile en 375x667 :
  tout ajout le fera défiler sur iPhone SE.
Écritures vers Supabase bloquées hors de monyams.app, voir "Tests hors production".

**1.10.0** — grilles à imprimer refaites en PDF : six fichiers (1, 3, 5 colonnes, avec ou sans
paire et brelan) aux couleurs du jeu, avec métadonnées SEO. `/grille-yams` affiche la miniature du
PDF choisi et l'ouvre pour l'imprimer. Voir "Grille à imprimer et feuille de score".

**1.9.5** — suppression du saut de 27 px entre l'en-tête et la première ligne de la grille, visible
sur iPhone uniquement. Voir "Pas de `<caption>` dans la grille de score" ci-dessus.

**1.9.4** — zoom au double tap désactivé sur tout le site. Garder deux dés d'affilée sur iPhone
déclenchait un zoom. Voir "Zoom au double tap" ci-dessus, et ne pas retirer la seconde règle.

**1.9.3** — le suivi déménage dans sa propre table `grille_events` au lieu de `events`, pour ne
pas fausser les comptages de parties. Ajout du suivi de l'option brelans.

**1.9.2** — suivi du tunnel des deux fonctionnalités de grille, de l'entrée au clic sur Imprimer.
Voir "Suivi des deux fonctionnalités de grille" et surtout "Table `events` : contrainte piégeuse
sur `mode`" ci-dessus.

**1.9.1** — la feuille de score en ligne a enfin son choix de variante : 1, 3 ou 5 colonnes et
option brelans, au lieu de suivre en silence les pastilles de l'accueil (elle était donc toujours
en 1 colonne pour qui n'y avait pas touché). Resserrement de l'en-tête de la grille, qui occupait
une bande presque aussi haute qu'une ligne de score pour afficher une lettre.

**1.9.0** — grille de yams à imprimer en A4 (six par page), feuille de score en ligne, deux pages
SEO vers ces usages, et nettoyage des questions fréquentes devenues sans valeur pour le
référencement. Voir "Grille à imprimer et feuille de score" et "Balisage structuré" ci-dessus.

**1.8.1** — boutons Classements et Mes badges alignés sur le langage des autres actions
secondaires, avec pictos. Bandeau déroulant ralenti de 30 % (56 px/s au lieu de 80). Correction
d'une régression de la 1.3.2 : la croix de sortie du Défi ne sortait pas.

**1.8.0** — qualité technique (lot F sauf F6) : jeu utilisable au clavier (cellules actionnables et
dés passés en `<button>`, bague de focus via `:focus-visible`), tableau de score sémantique
(légende, `scope="col"` et `scope="row"`), contrastes remontés (nouveau jeton `--mu2`), modales aux
normes (rôle, Échap, focus capturé et restitué), bouton retour Android géré via l'historique,
canvas d'effets corrigé, code mort nettoyé.

**Points à ne pas défaire :** les cellules non actionnables restent des `<span>` volontairement, pour
ne pas encombrer l'ordre de tabulation. Le CSS du sélecteur de bots est conservé bien qu'inutilisé,
l'action A2 prévoit de le rebrancher.

**1.7.0** — direction artistique (lot E complet) : pictos en trait fin à la place des emojis du
chrome, palette disciplinée (jaune réservé aux scores), échelle typographique ramenée à 6 jetons
`--f1` à `--f6`, rayons et ombres en jetons, en-têtes de grille colorés par type de contrainte,
états de survol, composition de l'accueil stabilisée.

**Jetons de style disponibles dans `:root`** : `--f1`..`--f6` (11 à 22px), `--r1`..`--r3` et `--rp`
pour les rayons, `--sh1`..`--sh3` pour les ombres. S'en servir plutôt que de réintroduire des
valeurs en dur. Deux exceptions volontaires : le bandeau déroulant reste à 8px (choix de Clem) et
les tailles d'affichage (logo, grand score) restent des pièces uniques.

**1.6.1** — retrait des liens "Voir les records" et "Mes badges" des écrans de fin.

**1.6.0** — écran de fin solo refait sur le même modèle que le Défi : nom de la variante, score en
grand, tuiles rang de la semaine et record personnel, publication directe quand le prénom est connu,
partage WhatsApp. Le rang de la semaine est calculé côté client (le nombre de colonnes vit dans la
grille JSON, le serveur ne peut pas compter) en reproduisant exactement la logique du classement
affiché : filtre par colonnes, meilleur score par pseudo, tri décroissant.

**1.5.0** — écran de fin du Défi du Jour refait en carte (intitulé et date, score en grand, tuiles
rang et série animée, compte à rebours vers minuit) et partage WhatsApp après publication.
Actions D1 et D4 de `ROADMAP.md`. À noter : le calcul de la série a été vérifié, il est exact,
voir le tableau "Écarté après vérification" de la feuille de route.

**1.4.1** — le bouton Rejouer relance une partie au lieu de recharger l'application. Devient
"Retour à l'accueil" en secondaire après un Défi. Action C6 de `ROADMAP.md`.

**1.4.0** — écran de jeu : la grille s'adapte à la hauteur de l'appareil (les cellules passent de
24 px fixes à 25-39 px selon l'écran, plus d'espace mort), boutons d'en-tête à 34 px avec libellés
accessibles, nom du joueur retiré de la zone de dés. Actions C1, C2 et C3 de `ROADMAP.md`.

**1.3.5** — correctif visuel : soulignement des en-têtes de colonnes resserré sur la lettre.

**1.3.4** — accueil du néophyte : modale de règles raccourcie, explications au tap sur les colonnes
et les lignes de la grille, coach automatique et indice sur les dés à la première partie.
Actions B1 à B4 de `ROADMAP.md`.

**1.3.3** — badges : libellés honnêtes (3 colonnes minimum pour "Madame Parfaite" et "De la Suite"),
badges négatifs repoussés après la 5e partie, ajout de "Première partie" et "Le Bonus".
Actions A4 et A5 de `ROADMAP.md`.

**1.3.2** — anti-triche Défi du Jour (reprise de progression au lieu de perte au Quitter),
suppression de l'écran Défi/Classement en double. Voir "Anti-triche Défi du Jour" ci-dessous.

**1.3.1** — revue de code complète (sécurité, fiabilité offline, SEO, accessibilité). Voir
"Revue de code 1.3.1" ci-dessous pour le détail.

**1.2.2** — streak défi du jour, RPC homepage stats, podium semaine par mode, parties lancées, nb_cols dans events.

## Revue de code 1.3.1 (audit + corrections)

Audit complet du projet (hors logique de jeu) à la demande de Clément : sécurité, fiabilité
multi-device, performance, documentation. Correctifs appliqués :

- **Faille XSS stockée corrigée.** Le pseudo (saisie libre, non filtré) était injecté tel
  quel via `innerHTML` dans tous les affichages de classement (global, Défi du Jour, Parcours,
  bandeau d'accueil), rendant possible l'exécution de code arbitraire via un pseudo malveillant
  publié directement sur l'API Supabase. Fonction `escapeHtml()` ajoutée dans `app.js` (à côté
  de `fmtDate`) et appliquée à tous les rendus de pseudo distant. **Toujours utiliser
  `escapeHtml()` pour toute nouvelle donnée issue de Supabase insérée via `innerHTML`**
  (`textContent` reste sûr nativement et n'a pas besoin d'échappement).
- **Service Worker corrigé.** `sw.js` référençait `icon-192.png`/`icon-512.png`, des fichiers
  inexistants depuis le renommage en `web-app-manifest-*.png`. `caches.addAll()` étant
  atomique, l'event `install` échouait systématiquement et le Service Worker ne s'activait
  jamais, sur aucun appareil (pas de mode hors-ligne, pas de cache). Corrigé, cache bumpé à
  `yams-v8`.
- **Cache-busting ajouté sur `app.js`** (`?v=8`, aligné sur `style.css?v=8`). Le matching
  d'URL dans `sw.js` a été adapté pour ignorer les query strings (`url.split('?')[0]`), sinon
  la stratégie network-first ne matchait plus ces fichiers.
- **Tirets cadratins résiduels retirés** (règle du projet, voir "Règles de style") : textes
  en jeu, `<title>`, meta Open Graph/Twitter, titres de la page `/regles`.
- **Zones de sécurité iOS (`env(safe-area-inset-*)`)** ajoutées sur l'en-tête (`.hdr`) et la
  zone de jeu basse (`.dzone`), absentes jusqu'ici malgré `viewport-fit=cover` et le statut
  `black-translucent`. Évite que l'en-tête ou le bouton Lancer soient rognés par l'encoche ou
  la barre gestuelle sur iPhone en PWA installée.
- **`og-image.png` compressée** : 759 Ko → 148 Ko, redimensionnée à 1200×630 (taille standard
  recommandée pour les previews sociales), aucune perte visible.
- **Accessibilité** : `aria-live="polite"` ajouté sur le score en-tête (`.hdr-score`) et le
  total de fin de partie (`#desk-summary`) pour les lecteurs d'écran. `user-scalable=no`
  conservé volontairement (choix de Clément, mise en page fixe type app).
- **Duplication supprimée** : le bloc HTML du bouton Lancer/Place (répété 4 fois à l'identique)
  factorisé en une fonction `rollBtnLabel()`.

Non traité à ce stade (proposé mais pas prioritaire) : absence de `'use strict'`/structure en
modules (tout le JS est en scope global), pas d'outil de minification/build.

## Design page d'accueil (dernières modifications)

- **Prénom (2026-11-27, demande de Clément)** : plus de champ de saisie sur l'accueil. Le prénom s'affiche en petit en
  haut à gauche (`#ss-prenom`, pointillés et « Ton prénom » quand il est inconnu) ; le toucher ouvre la fenêtre `#mprenom`
  pour le changer. Un nouveau joueur sans prénom la voit en touchant « Jouer ! » (`onGo()`) : le prénom est
  obligatoire pour jouer (option « Jouer sans prénom » retirée le 2026-11-28, demande de Clément). Les champs `#mn0`, `#dname-daily`, `#pname-parcours` restent dans la page,
  masqués et remplis par `majPrenom()`, parce que le reste du code les lit encore. « Joueur » ou « Player » compte comme inconnu.

- Bandeau déroulant de stats et slogan retirés en 1.11.0, remplacés sous le logo par `.ss-stats` (Joueurs, Parties aujourd'hui)
- Tagline : 12px, opacité retirée
- Dots 1/3/5 colonnes : 36px (44px grand écran), cibles tactiles agrandies
- Onglet "Local" renommé "Solo"
- "colonne(s)" → "colonnes" / "colonne" selon sélection (mis à jour dynamiquement dans `setColsVariant`)
- Description du mode solo : nom sans la partie "(N colonnes)" car redondant avec les dots
- Boutons Classements / Mes badges : style "onglet" (border-radius arrondi en haut, carré en bas, dégradé transparent vers le bas, texte gris clair)
- Séparateur `.ss-sep` retiré en 1.11.0
- Pied d'accueil (1.11.0) : `.ss-kofi` puis `.ss-copy`. Règles, avis et version sont dans le menu. La tasse Ko-fi est chargée depuis `storage.ko-fi.com`, donc absente hors ligne (le texte reste)
- "Feuille de score" et "Grille à imprimer" sont des liens `<a>` vers `/feuille-de-score-yams` et
  `/grille-yams` dont le clic ouvre la modale : les moteurs suivent toujours l'accueil vers ces pages SEO,
  c'est ce qui a permis de retirer le lien du pied de page. Garder ces `href`.
- Animation d'entrée CSS (`ssItemIn`) en cascade sur les enfants de `#ss.on`
- "Ecris-moi" corrigé en "Écris-moi"
- Version : opacité 55%

## Grille à imprimer et feuille de score (1.9.0)

Deux portes d'entrée SEO vers le jeu, ciblant les recherches "grille yams", "grille de yams à
imprimer", "feuille de yams" et "feuille de score yams" (1k à 10k recherches par mois chacune).

**Grilles à imprimer en PDF (1.10.0).** Six PDF A4 statiques dans `grilles/`, nommés
`grille-yams-<1-colonne|3-colonnes|5-colonnes>[-paire-brelan]-a-imprimer.pdf`, chacun avec une
miniature PNG du même nom. Ils remplacent l'ancienne grille HTML imprimée par `window.print()`.
**Ne pas renommer ces fichiers** : les noms portent les mots-clés, ils sont dans le sitemap et
`grille-yams.html` les reconstruit dans `fichier()`.

Fabrication : `modeles-de-grilles/modele.html?cols=5&brelans=1` est la page source (Chrome
l'imprime), `modeles-de-grilles/generer-pdf.py` produit les six PDF et miniatures puis pose les
métadonnées (titre, sujet, mots-clés, auteur, XMP, langue fr) avec pypdf. Pour toute retouche :
modifier `modele.html`, relancer `python generer-pdf.py`, vérifier les six rendus. Le dossier est
exclu du déploiement FTP dans `.github/workflows/deploy.yml`.

Mise en page : colonnes de score de **7,78 mm** et colonne des libellés de 15 mm dans toutes les
variantes, seul le nombre de grilles par page change : **12 en 1 colonne, 8 en 3 colonnes, 6 en
5 colonnes**, sur deux rangées. Paire et Brelan ajoutent deux lignes, compensées par des cases
moins hautes (4,65 mm au lieu de 5,35, classe `.br`). La grille 5 colonnes sans brelans tient au
dixième de millimètre près : toute ligne ajoutée impose de réduire la hauteur des cases.

Rendu : fond blanc, aucun aplat. Logo du jeu, dés dessinés devant As à Six, en-têtes de colonne
colorés comme en jeu (Normale, Descente, Montée, Sèche, Annoncée), cases en pastille, Score et
Total en jaune. Choix validés par Clément : pas de capitales, pas de point médian, pas de ciseaux
ni de pointillés de découpe, pas de "3 lancers par tour". Le mot "Grille" figure dans le
sous-titre imprimé pour le référencement.

`grille-yams.html` : choix 1, 3 ou 5 colonnes et case paire et brelan, miniature du PDF
correspondant, bouton "Imprimer la grille" qui ouvre le PDF dans un nouvel onglet (l'impression se
fait depuis la visionneuse, seule méthode fiable sur iOS et Android) et lien "Télécharger le PDF".
Une liste en dur des six liens PDF sert à leur découverte par les moteurs.

**Feuille de score en ligne** : `lancerFeuille()` dans `app.js` ouvre le jeu en mode saisie
manuelle (`feuilleMode`), pour jouer avec de vrais dés pendant que l'application calcule. Les
animations de figure sont conservées volontairement, elles rendent la grille plus vivante. État
sauvegardé sous `FEUILLE_KEY` (`yams_feuille`), qui mémorise les colonnes **et les lignes** (sans
quoi l'option brelans sautait à la reprise). Accessible via `/?feuille=1` et par le bouton
"Grilles de score" de l'accueil.

La feuille a sa propre configuration depuis la 1.9.1, indépendante des pastilles 1/3/5 de
l'accueil : nombre de colonnes et case "Je joue avec les brelans", mémorisés sous
`FEUILLE_CFG_KEY` (`yams_feuille_cfg`). Le panneau s'affiche dans la modale `#mgs` après le choix
"Feuille de score en ligne". **Une feuille déjà commencée se reprend sans reposer la question** :
`aUneFeuille()` teste la présence d'au moins une case remplie. Le seul moyen de changer de variante
en cours de route est le bouton "Nouvelle grille", qui repasse par le panneau.

## Balisage structuré : ne pas réintroduire de FAQPage

Google a retiré les résultats enrichis FAQ de la recherche le **7 mai 2026**, achevant une
suppression entamée en 2023. Le rapport dédié dans la Search Console et le support dans l'outil de
test ont suivi entre juin et août 2026. Un balisage `FAQPage` ne produit plus **aucune** surface
visible dans les résultats.

Les trois blocs `FAQPage` du projet ont été supprimés en 1.9.0, ainsi que les sections de questions
qui ne visaient aucune requête réelle. Deux d'entre eux décrivaient des questions qui n'étaient même
pas affichées sur la page. **Ne pas en rajouter.** Écrire une question seulement si elle correspond
à une recherche que les gens font vraiment ; sinon en faire du contenu ordinaire.

Le balisage `HowTo` de `grille-yams.html` est dans la même situation (résultats enrichis retirés en
2023) mais conservé pour l'instant. `BreadcrumbList` reste utile, il produit toujours le fil
d'Ariane dans les résultats.

## Table `events` : contrainte piégeuse sur `mode`

**`events_mode_check` n'accepte que `'local'`, `'daily'` et `'bot'`.** Toute ligne portant un autre
mode est rejetée par PostgREST, et comme `trackEvent()` avale les erreurs (`.catch(()=>{})`), le
rejet est totalement silencieux. C'est ce qui s'est passé pour le mode Parcours : **zéro événement
enregistré depuis le lancement**, vérifié le 2026-10-06 sur la base de production.

Une seconde contrainte, `events_nb_players_check`, impose `nb_players` entre 1 et 3. `NULL` passe
dans les deux cas, une contrainte CHECK étant satisfaite dès que l'expression n'est pas fausse.

**Conséquence pratique :** pour tout nouveau suivi, laisser `mode` à `NULL` et distinguer les
étapes par le seul champ `type`, qui n'a aucune contrainte. Ne jamais introduire un mode inédit
sans avoir d'abord étendu la contrainte côté SQL, sinon la mesure sera vide sans prévenir.

## Suivi des deux fonctionnalités de grille (1.9.3)

Tunnel posé de l'entrée jusqu'au clic sur Imprimer. Fonction `suiviGrille(type, options)` dans
`app.js`, et une fonction `suivi()` autonome dans `grille-yams.html`, qui n'a pas de client
Supabase.

**Les événements vont dans la table dédiée `grille_events`, pas dans `events`.** Un clic de tunnel
n'est pas une partie : le mélanger fausserait tous les comptages existants (parties lancées,
joueurs distincts, tunnel de publication) qui agrègent `events` sans filtrer sur le type. Création
dans `sql/grille_events.sql`, lecture dans `sql/suivi_grilles.sql`.

Cette table ne porte **volontairement aucune contrainte CHECK sur `type`**, pour les raisons
exposées juste au-dessus : une liste figée reproduirait la panne silencieuse du mode Parcours au
premier type nouveau. Pas davantage de contrainte sur `nb_cols` : `events_nb_players_check` montre
le même risque.

Créée et vérifiée de bout en bout le 2026-10-06 : chaîne complète validée depuis un vrai appareil
(menu, choix, démarrage en 5 colonnes), puis table vidée de ses lignes de test. **Elle démarre donc
à zéro, les premières données réelles sont postérieures au 6 octobre 2026 au soir.** Les
identifiants reprennent à 7, le compteur n'a pas été remis à zéro volontairement : le redémarrer
pendant qu'une ligne arrive créerait un doublon de clé, donc un rejet silencieux de plus.

| `type` | Déclencheur |
|---|---|
| `grille_menu` | ouverture de la fenêtre "Grilles de score" (jusqu'à 1.10.0, fenêtre supprimée) |
| `feuille_choix` | clic sur "Feuille de score en ligne" |
| `feuille_start` | clic sur "Commencer" |
| `feuille_reprise` | reprise d'une feuille déjà commencée |
| `feuille_saisie` | première case remplie, une seule fois par feuille |
| `feuille_fin` | clic sur "Terminer" |
| `grille_lien` | clic sur "Grille à imprimer" depuis le jeu (depuis 1.11.0 : ouvre la modale `#mgi`) |
| `grille_page` | affichage de `/grille-yams` |
| `grille_print` | clic sur "Imprimer la grille" ou sur la miniature (ouvre le PDF) |
| `grille_telechargement` | clic sur "Télécharger le PDF" (depuis 1.10.0) |
| `grille_app_print` | clic sur "Imprimer la grille" dans la modale de l'accueil (depuis 1.11.0) |
| `kofi_clic` | clic sur "Soutenir sur Ko-fi" en pied d'accueil (depuis 1.11.1, hors tunnel des grilles) |
| `avent_ouvert` | ouverture de l'écran du calendrier (menu, frise du Défi, adresse `/avent/N`) ; `nb_cols` = case visée ou vide |
| `avent_fiche` | ouverture de la fiche d'une case ; `nb_cols` = numéro de la case |
| `avent_jeu` | lancement d'un mini-jeu ; `nb_cols` = numéro de la case |
| `avent_surprise` | clic sur le bouton doré du cadeau en fin de Défi ; `nb_cols` = numéro de la case |
| `arrivee:<source>:<page>:<appareil>` | première visite d'un appareil (depuis 1.16.7), voir la version 1.16.7 |
| `joueur:<source>:<page>:<appareil>` | première partie de ce nouvel appareil, avec le prénom (depuis 1.16.7) |

`nb_cols` porte la variante choisie (1, 3 ou 5) et `brelans` l'état de l'option. Jusqu'à 1.10.0 le
clic `grille_lien` quittait la page et partait en `navigator.sendBeacon` ; il ouvre désormais une
modale, un `fetch` ordinaire suffit.

**Deux pièges à ne pas défaire.** `grille_page` est filtré par `estRobot()` sur l'agent utilisateur,
sans quoi l'exploration par les moteurs gonflerait les entrées et écraserait le taux d'impression,
cette page étant précisément faite pour être explorée. Et `effacerFeuille()` rouvre la
configuration par `montrerConfigFeuille()`, sans suivi : le retour au panneau par "Nouvelle grille"
ne doit pas compter comme une nouvelle entrée dans le tunnel.

## Zoom au double tap : désactivé, ne pas retirer les règles

Garder deux dés d'affilée sur iPhone déclenchait un zoom. Cause : iOS Safari
**ignore délibérément `user-scalable=no` et `maximum-scale`** depuis iOS 10, pour ne pas priver
d'agrandissement ceux qui en ont besoin. Ces deux valeurs sont donc **sans aucun effet** dans la
balise viewport d'`index.html`, elles y restent par choix de Clément mais ne corrigent rien. Le
double tap restait actif, et deux dés de 45 px séparés de 10 px sont deux cibles assez proches dans
le temps et dans l'espace pour être lues comme un double tap.

Correctif en 1.9.4 : `touch-action:manipulation`, qui supprime les gestes non standard comme le
double tap tout en conservant le défilement et le pincement pour agrandir. L'accessibilité est
préservée, contrairement à ce que tente la balise viewport.

**La règle est posée deux fois, volontairement, sur les quatre pages du site :**

```css
html{touch-action:manipulation}
button,a,label,summary,th.cc,th.cl,.ss-link-item{touch-action:manipulation}
```

`touch-action` ne s'hérite pas. La spécification prévoit que le navigateur croise la valeur de
l'élément touché avec celle de ses ancêtres, ce qui rendrait la règle sur `html` suffisante, mais
ce croisement n'est pas vérifiable depuis un navigateur piloté et c'est précisément sur iOS que le
correctif doit tenir. **Ne pas supprimer la seconde règle en la croyant redondante.**

Les champs de saisie sont laissés en `auto` : des retours signalent des zooms parasites sur les
petits champs quand la propriété est posée trop largement. À noter par ailleurs que `.sinput` est
en 15 px, sous le seuil de 16 px en dessous duquel iOS agrandit parfois la page à la prise de
focus. Mécanisme différent, correctif différent, non traité.

## Pas de `<caption>` dans la grille de score

La grille portait un `<caption class="sr-only">` ajouté en 1.8.0 pour nommer le tableau aux
lecteurs d'écran. Sur **WebKit uniquement**, et seulement quand le tableau se trouve dans un
conteneur **flexible qui défile** (ce qu'est `.tzone`), le moteur réserve la hauteur du **texte**
de la légende alors qu'il la dessine à 1 px : une bande vide de 27 px s'intercalait entre l'en-tête
et la première ligne sur iPhone. Invisible sous Chrome, à n'importe quelle largeur.

Mesuré le 2026-10-08 sur iPhone 12, en modifiant un facteur à la fois sur la page réelle :

| Variante | Écart |
|---|---|
| État livré en 1.9.4 | 26,9 px |
| En-tête non collant | 26,9 px |
| **Sans la légende** | **0,0 px** |
| Zone à hauteur fixe au lieu de flexible | 0,3 px |
| Bordures en mode séparé | 0,0 px |

L'en-tête collant est **innocent**, contrairement au premier soupçon. Et une reconstitution isolée
ne reproduit rien si elle utilise une zone à hauteur fixe : c'est la conjonction légende + conteneur
flexible défilant qui déclenche le défaut.

**Correctif en 1.9.5 :** le nom du tableau passe par `aria-label` posé sur `#tbl` dans
`renderTable()`. Même nom accessible, aucun élément qui occupe de la place. **Ne pas réintroduire
de `<caption>` dans cette grille.** Les trois autres solutions mesurées ont été écartées : bordures
séparées change l'aspect de toute la grille, en-tête en groupe de lignes casse sa sémantique et son
adhérence, hauteur fixe annule l'adaptation à l'écran livrée en 1.4.0.

**Méthode à réutiliser** pour un défaut qui n'apparaît que sur iPhone : servir une copie
instrumentée de `index.html` sur le serveur local, qui modifie un facteur à la fois en direct et
affiche les mesures en surimpression. Penser à mettre un jeton unique sur `app.js` et `style.css`
et à désinscrire le service worker, sinon Safari resert l'ancien code et le test ment.

## Tests hors production

Depuis 1.11.0, `app.js` remplace `window.fetch` et `navigator.sendBeacon` dès que le site ne tourne
pas sur monyams.app (serveur local, téléphone sur le réseau local) : toute requête d'écriture vers
Supabase (POST, PATCH, DELETE) est bloquée et journalisée en console `[hors prod]`, seules les
lectures et `rpc/get_homepage_stats` passent. `grille-yams.html` fait de même pour son suivi.
Tester en local ne pollue donc plus la base.

**Simuler une date de Défi (1.12.0)** : `?jour=AAAA-MM-JJ`, pris en compte uniquement hors
monyams.app, par exemple `http://127.0.0.1:8765/?jour=2026-12-02`. La date invalide est ignorée.

**Recette par agent testeur** : serveur local, navigateur headless gstack
(`~/.claude/skills/gstack/browse/dist/browse`), état du jeu lu et piloté par les variables globales
(`players[0].sc`, `COLS`, `ROWS`, `rollN`, `doRoll()`, `place()`). Compter environ 25 minutes pour une
passe sérieuse. Clément a préféré s'arrêter à une passe pour la 1.12.0. Pour un test sur téléphone :
`python3 -m http.server 8765 --bind 0.0.0.0` puis `http://<IP du Mac>:8765/` (pas de Service Worker
en HTTP sur une adresse IP, c'est normal).

## Règles de style (à respecter absolument)

- **Tirets cadratins (`—`) interdits** dans tout texte affiché (UI, labels, descriptions, titres, dashboard).
  Remplacer par `:`, `,`, `.` ou reformuler. Exception : dans le code si c'est une valeur technique jamais affichée.
  **Relire tout texte visible avant de livrer.**

## Typographie / Polices

Aucune police externe. Uniquement des piles système :
- App principale (`style.css`) : `-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', sans-serif`
- Page règles (`regles.html`) : `-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`

Résultat : SF Pro sur Apple, Segoe UI sur Windows, Roboto sur Android.

## À faire (idées en attente)

- **Suites de la version anglaise** : traduire `/regles` et les deux pages de grilles, produire
  des PDF de grilles en anglais (`modele.html` paramétrable), puis faire connaître `/en` (Reddit
  r/boardgames, r/dicegames).

- **Réparer le tracking du mode Parcours** (le Mont Yams, qui le remplace, contourne le problème en
  envoyant `mode` à NULL ; la correction ci-dessous reste utile pour distinguer ses parties) : `events_mode_check` n'accepte que `'local'`,
  `'daily'` et `'bot'`, donc **tous** les événements du Parcours sont rejetés en silence depuis le
  lancement (zéro ligne, vérifié le 2026-10-06). Le mode est invisible dans toutes les statistiques.
  Correctif côté SQL, à exécuter dans Supabase :
  ```sql
  alter table public.events drop constraint events_mode_check;
  alter table public.events add constraint events_mode_check
    check (mode in ('local','daily','bot','parcours'));
  ```
  Vérifier ensuite que `trackEvent()` envoie bien `'parcours'`. Les données passées sont perdues,
  seules les parties à venir seront comptées.

- **Supprimer `bot_count` de la fonction Supabase** : le champ existe encore dans
  `get_homepage_stats()` côté SQL mais n'est plus affiché (mode bot supprimé).
  Pas urgent — le JS l'ignore simplement.

- **Pistes de développement proposées le 2026-11-09, non lancées** (constat : sur 22 nouveaux
  pseudos entre le 15/09 et le 25/10, un seul est revenu un autre jour ; Défi porté par 6 habitués) :
  publication automatique du Défi et demande du prénom en fin de première partie (D3) ; grille du
  vainqueur montrée après son Défi (nécessite une colonne JSONB `grid` dans `daily_scores`) ; ligue
  privée entre amis par code de groupe ; feuille de score à plusieurs joueurs (le public des grilles
  joue en groupe) ; classement cumulé de la semaine du Défi.

- **Fausser moins les stats de parties lancées** : "bsl" représentait 1 614 des 2 913 `game_start`
  sur les 30 jours au 2026-11-09 (environ 55 par jour en Solo). L'exclure ou le plafonner dans le
  pilotage, sinon les tendances ne veulent rien dire.

## Fichiers ignorés (git)

Dev/test locaux : `dashboard.html`, `stats-joueurs.html`, `test-*.html`,
`simulate.js`, `simulate.html`, `coach_system.md`, `roadmap-seo.md`, `regles.md`.
