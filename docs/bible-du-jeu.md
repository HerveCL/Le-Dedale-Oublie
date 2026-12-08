# Le Dédale oublié – Bible du jeu

2026-12-05 · @Hervé

Ce document rassemble toutes les décisions prises sur le jeu. Il sert de référence pour la conception et pour les demandes à Claude Code.

## En bref

Le Dédale oublié est un jeu d'enquête et de survie au tour par tour, dans l'univers de H. P. Lovecraft, jouable dans un navigateur.

- **Pitch** : un lieutenant de l'armée de Bonaparte, interné à l'asile de Charenton, près de Paris, en 1805, erre dans un labyrinthe qui n'existe que dans sa tête. Pour en sortir, il doit affronter ce qu'il a fui.
- **Piliers** : enquête, réflexion, collecte, action, avec des mécanismes de jeu de rôle (caractéristiques et dés).
- **Joueurs** : moi et quelques proches, par un simple lien. Pas de diffusion publique pour le MVP.
- **Support** : navigateur, sur ordinateur uniquement, pas de téléphone (écran principal conçu en 1440 × 900). Pas de sauvegarde en v1.
- **Durée** : 15 à 30 minutes pour le MVP de test ; parties longues dans les versions suivantes.
- **État** : cadrage, direction artistique, design system et maquette de l'écran principal faits. Pas encore de code.

## Histoire et univers

Toute l'histoire se passe dans la tête du personnage : le labyrinthe est sa folie, et le parcourir est le chemin vers sa guérison.

- **Le personnage** : un lieutenant d'infanterie français, éduqué, qui exerçait un métier civil avant la guerre. Ce n'est pas un lâche : c'est un homme qui a craqué.
- **La blessure d'origine, en Italie** : pendant la campagne d'Italie, lors d'un combat d'une violence extrême inspiré d'Arcole (novembre 1796), la peur l'a paralysé et il n'a pas réussi à secourir ses frères d'armes. Il a enfoui ce souvenir sans jamais le soigner ; à l'époque, aucun mot n'existait pour ce traumatisme.
- **Le déclencheur, en Égypte** : pendant la campagne d'Égypte, dans les cryptes du temple de Dendérah (1799), le contact avec des mystères antiques et une présence inhumaine fait ressurgir le traumatisme et déclenche sa folie.
- **Le présent** : en 1805 (an XIII), il est interné à la maison de Charenton, près de Paris, où vit aussi le marquis de Sade. Le jeu se déroule dans sa tête.
- **Le labyrinthe** : les souterrains du temple de Dendérah (couloirs, salles funéraires, hiéroglyphes), où surgissent des fragments du champ de bataille italien (boue, fumée, cris) et de sa vie en France.
- **Le lien avec Lovecraft** : chez Lovecraft, l'Égypte abrite des cultes très anciens, notamment Nyarlathotep, une entité qui apparaît sous les traits d'un pharaon. L'expédition aurait réveillé une présence de ce genre sous le temple.
- **Le thème central** : le pardon de soi. Guérir, c'est accepter d'avoir eu peur, sans se juger lâche.
- **La révélation** : le joueur découvre la vérité par petits indices tout au long de la partie. Il croit enquêter sur Dendérah et découvre que la vraie blessure est plus ancienne (double enquête).
- **La part de vérité** : après la guérison, un dernier détail laisse penser que ce qu'il a vu à Dendérah n'était peut-être pas imaginaire, l'amulette d'Hathor (l'objet rituel du jeu), qu'il tient à son réveil s'il l'a gardée.
- **Lucien** : le camarade abandonné à Arcole, de son nom complet Lucien Mercadier, tambour de la compagnie. Le tambour qui se tait, c'est Lucien qui tombe. Blessé, il l'appelait au pied du pont pendant que le lieutenant restait figé. Le lieutenant a gardé sa cocarde et n'a jamais envoyé la lettre commencée pour sa mère. À Dendérah, la présence l'a appelé avec la voix de Lucien.

## Cadre historique

Le jeu s'appuie sur des faits réels et place l'horreur dans les zones d'ombre de l'Histoire, à la manière de Lovecraft.

| Repère | Fait historique | Usage dans le jeu |
| --- | --- | --- |
| Campagne d'Italie (1796-1797) | Première campagne de Bonaparte ; Arcole en novembre 1796, marais et pont disputé | La blessure d'origine, souvenirs et cauchemars |
| Campagne d'Égypte (1798-1801) | L'armée et les savants de la Commission explorent les temples | Le cadre de l'expédition |
| Temple de Dendérah (janvier 1799) | Découvert par Vivant Denon avec les troupes de Desaix ; zodiaque sculpté dans une chapelle obscure sur le toit (source) | Lieu du drame et modèle du labyrinthe ; le zodiaque comme énigme |
| Maison de Charenton (1805) | Asile près de Paris, dirigé par Coulmier ; le marquis de Sade y est interné de 1803 à 1814 et y monte des pièces jouées par les malades | Lieu de l'internement (ouverture et fins) ; détail et sources dans la Bible historique |

**Principes**

- L'unité et les officiers du personnage sont inventés : aucune lâcheté n'est attribuée à une personne réelle.
- Une « bible historique » liste les faits utilisés et leurs sources, pour éviter les anachronismes.
- Le carnet date ses notes au calendrier républicain (« le 4 pluviôse an VII »), en Égypte comme à l'asile : il reste en usage jusqu'à fin 1805.
- Un écran de fin « Vrai ou inventé ? » explique ce qui est historique.
- Les textes de Lovecraft sont dans le domaine public en Europe (auteur mort en 1937).

## Les 5 profils jouables

En début de partie, le joueur choisit le métier civil qu'exerçait le lieutenant avant d'être enrôlé ; ce métier fixe ses points forts, son point faible et un atout.

| Métier civil | Points forts | Point faible | Atout |
| --- | --- | --- | --- |
| Antiquaire (l'archéologue de l'époque) | Occultisme, Force | Discrétion | Déchiffre les inscriptions anciennes |
| Agent de police | Intelligence, Discrétion | Occultisme | Repère plus facilement les indices cachés |
| Chirurgien | Sang-froid | Force | Tire davantage d'apaisement des objets réconfortants |
| Serrurier | Habileté, Discrétion | Intelligence | Crochète certaines portes sans clé |
| Copiste d'une bibliothèque | Occultisme très élevé | Force, Sang-froid | Comprend les textes interdits, au prix de son esprit |

Les valeurs exactes des caractéristiques seront équilibrées pendant les tests. Quel que soit le profil, l'histoire du soldat est la même.

## Règles du jeu

Le jeu se joue au tour par tour : chaque action fait avancer le temps d'un cran, les créatures bougent et la torche baisse.

- **Déplacement automatique** : le joueur touche une salle (dans le récit ou sur la carte) et le lieutenant s'y rend seul en suivant le chemin.
- **Actions** : trois ou quatre choix proposés dans le carnet (examiner, fouiller, déchiffrer, se cacher, fuir, écrire dans le carnet…). Chaque action coûte un tour.
- **Six caractéristiques**, notées en pourcentage : Force, Sang-froid (résister à la peur), Habileté, Discrétion, Intelligence, Occultisme. Charisme et Technique arriveront avec les autres personnages et les machines, après le MVP.
- **Jet de dé** : un dé de 100 ; résultat inférieur ou égal à la caractéristique = réussite. Le lancer s'affiche à l'écran, comme un chiffre tracé à la plume.
  - **Réussite critique** : un très petit résultat.
  - **Échec grave** : un très grand résultat, avec une conséquence (perte d'esprit, torche affaiblie).

- **Indication du risque** : un choix qui demande un jet affiche la caractéristique et sa valeur (« Occultisme 55 % »).

## Jauges

Il n'y a que deux jauges visibles, Esprit et Torche, plus un Isolement caché : comme tout se passe dans sa tête, il n'y a pas de jauge de vie.

| Jauge | Ce qu'elle représente | Ce qui la fait baisser | Ce qui la fait remonter | À zéro |
| --- | --- | --- | --- | --- |
| Esprit | Sa santé mentale, seule jauge « de vie » | L'impossible, le noir, les créatures, l'occulte, l'Isolement élevé | Objets réconfortants (lettre de sa mère, blague à tabac et pipe, chapelet, feuille de chanson) | Fin « Folie » |
| Torche | La lumière et, symboliquement, l'espoir | Chaque tour ; certains échecs graves | Huile de torche | Fin « L'abandon » |
| Isolement (caché) | Le poids de la solitude | Chaque tour sans trace humaine | Traces humaines ; écrire dans le carnet | Pas de fin propre : accélère la perte d'esprit |

- **Toujours visibles** : Esprit et Torche sont affichées en permanence dans la barre du haut, sur le fond noir, d'une seule couleur.
- **Seuil d'alerte** : sous 20 %, la jauge et sa valeur passent au rouge, avec un mot (« presque éteinte »), pour que la couleur ne soit jamais le seul signal.
- **Esprit bas** : l'écran se déforme et de faux indices apparaissent.
- **Torche basse** : le halo de lumière rétrécit, on voit moins de choses.
- **Isolement élevé** : hallucinations (pas, voix qui appelle son nom, silhouette au bout d'un couloir).
- **Rendre l'Isolement compréhensible sans chiffre** : une règle en une phrase au début (« Le silence et la solitude rongent l'esprit. Les traces humaines apaisent. »), des notes du lieutenant dans son carnet (« Je n'ai vu personne depuis des heures… »), et des signaux progressifs (écran plus sombre, bords flous, sons étouffés).

## Créatures et rencontres

Les créatures sont ses peurs et ses camarades abandonnés : chaque rencontre coûte de l'esprit ou de la torche, et fuir reste le choix par défaut.

- **Qui** : ses camarades abandonnés (uniformes déchirés, appels à l'aide) et des horreurs antiques (gardiens à tête animale, formes sans nom). Dans le MVP : le gardien à tête de chacal (strate Égypte) et le camarade sans visage (le marais). S'il n'en reste qu'une, on garde le camarade sans visage, plus lié à la vérité.
- **Inspirations du mythe** : Nyarlathotep, le pharaon noir, comme présence principale ; les créatures de la nouvelle *Sous les pyramides* ; les goules, liées aux cryptes et aux morts ; les maigres bêtes de la nuit, sans visage, comme les frères d'armes qu'il n'ose plus regarder.

| Réaction | Coût |
| --- | --- |
| Se faire atteindre | Grosse perte d'esprit (une vision insoutenable qui l'accuse) |
| Repousser avec un objet rituel rare | Petite perte d'esprit : l'occulte abîme aussi |
| Fuir | Des tours, donc de la torche |
| Se cacher | Jet de Discrétion : réussi, rien ; raté, la créature le trouve |
| Échec grave face à une créature | La torche peut s'affaiblir ou s'éteindre (un souffle glacé) |

## Collecte, enquête et carnet

Le carnet du lieutenant est le cœur du jeu : il rassemble ce qu'on trouve et reconstitue peu à peu la vérité.

- **Objets** : clés, huile de torche, objets réconfortants, un objet rituel. L'inventaire est limité et oblige à faire des choix. Objets réconfortants du MVP (décidé le 6 déc.) : lettre de sa mère, blague à tabac et pipe, chapelet, feuille de chanson.
- **Traces humaines** : lettres du front, lettres de proches, cocarde d'un camarade, plaque de giberne gravée (les plaques d'identité n'existaient pas en 1799), journal d'un ancien prisonnier, initiales gravées. Elles apaisent l'Isolement et servent d'indices.
- **Indices** : notés automatiquement dans le carnet. Recoupés, ils révèlent la vérité et décident de la fin (sortie ignorante ou avec la vérité). Aucune marque ne distingue les indices clés : c'est au joueur de les recouper, de tête. La rubrique Indices liste les indices à gauche et montre à droite le détail de celui qu'on choisit (planche, description, note du lieutenant). Pas de page de recoupements automatiques dans le MVP ; relier soi-même deux indices reste une idée pour la v2. Les faux indices de la folie ne comptent jamais et s'effacent quand l'Esprit remonte.
- **Notes du lieutenant** : écrites à la main, datées au calendrier républicain, elles racontent son état (« Les têtes d'Hathor me regardent… ») et se dérèglent avec la folie (mots barrés, écriture de travers).
- **Rubriques du carnet** : Récit, Carte, Indices, Inventaire, Profil, accessibles par des marque-pages.

## Énigmes

Les énigmes servent l'enquête : chacune ouvre un passage et révèle un morceau de la vérité.

**Principes**

- **Trois façons de réussir** : réfléchir (gratuit), lancer un dé sur une caractéristique (risqué), ou payer en esprit pour une vision occulte (coûteux). Personne ne reste bloqué.
- **Tout est dans le jeu** : la solution s'appuie toujours sur des indices du carnet, jamais sur une culture extérieure.
- **Les profils aident** : l'Antiquaire et le Copiste déchiffrent plus vite, l'Agent de police repère les détails cachés, le Serrurier contourne certains mécanismes.
- **Chaque essai coûte un tour** : la torche baisse pendant qu'on réfléchit.

**Types d'énigmes retenus** : observation de gravure, déchiffrement, mécanismes, souvenir à reconstituer, énigme de la folie (un indice vrai, un halluciné), énigme sous pression.

| Énigme du MVP | Type | Principe | Ce qu'elle révèle |
| --- | --- | --- | --- |
| Le zodiaque de Dendérah | Déchiffrement, observation | Aligner les constellations sur une date du carnet, à convertir du calendrier républicain | La date du drame à Dendérah |
| La tête d'Hathor | Déchiffrement | Compléter une inscription avec les fragments relevés dans les salles précédentes ; en 1799 les hiéroglyphes ne sont pas encore déchiffrés, le lieutenant bâtit sa propre table | La présence réveillée sous le temple |
| L'appel des absents | Souvenir | Retrouver le nom effacé d'un registre de l'unité grâce aux traces humaines | Lucien, le camarade abandonné |
| Le tambour d'Arcole | Folie, pression | Reproduire un rythme de tambour entendu dans un souvenir ; une version hallucinée donne un faux rythme | Le combat d'Arcole, la vraie blessure |

**Solutions et variantes** (détail complet dans @)

| Énigme | Solution | Dé | Vision | Profils |
| --- | --- | --- | --- | --- |
| Le zodiaque | Aligner le Verseau et son premier décan : pluviôse = Verseau, le 4 = première décade = premier décan. Donne la clé de bronze | Intelligence | −10 Esprit | Antiquaire : signes déchiffrés ; Copiste : pas besoin de l'almanach ; Agent : bon cran repéré ; Serrurier : dé en Habileté |
| La tête d'Hathor | Placer les fragments bouche, l'autre, oreille sous les trois scènes de la frise : « Celui d'en bas appelle avec la voix de l'autre. Celui qui entend reste. » Ouvre l'escalier | Occultisme | −15 Esprit | Antiquaire : un fragment déchiffré ; Copiste : lecture sans fragments contre −5 Esprit ; Agent : détails de la frise |
| L'appel des absents | Choisir Lucien Mercadier parmi Laurent Marchand, Louis Mercier, Léon Martel ; 2 traces sur 3 suffisent (initiales, plaque « …ADIER », cocarde « À mon Lucien »). Fait apparaître le pont | Sang-froid | −15 Esprit | Agent : empreinte = une trace ; Copiste : deux noms écartés ; Serrurier : coffre avec la lettre |
| Le tambour | Frapper coup, coup, roulement, coup ; le faux rythme (coup, roulement, coup, coup) est recopié sur un feuillet taché, avec un doute en marge (« Ai-je vraiment entendu cela ? »), si l'Esprit est bas ; 3 essais avant le camarade sans visage | Sang-froid | −20 Esprit | Agent : faux rythme signalé ; Serrurier : dé en Habileté |

Dé raté : 1 tour et −5 Esprit. Échec grave : −10 Esprit et torche affaiblie. Chiffres à équilibrer en test.

## Chaîne d'indices et règle de narration

La chaîne d'indices suit la structure « Les deux strates » : la strate Égypte mène à la sortie, la strate Italie ne s'ouvre que si le lieutenant porte la cocarde de Lucien. Détail salle par salle et plan dans @.

| Indice clé | Ce que le joueur comprend | Source |
| --- | --- | --- |
| V1 · La date | La nuit du drame à Dendérah : le 4 pluviôse an VII (23 janvier 1799) | Énigme du zodiaque |
| V2 · La voix | La présence l'a appelé avec la voix d'un autre | Énigme de la tête d'Hathor |
| V3 · Le nom | Cette voix était celle de Lucien Mercadier | Énigme de l'appel des absents |
| V4 · Le pont | À Arcole, il s'est figé et Lucien est tombé à quelques pas | Énigme du tambour |
| V5 · La cocarde | Il porte la cocarde de Lucien depuis Arcole ; elle ouvre la strate Italie | Trace, crypte des offrandes |
| V6 · La lettre | La lettre jamais envoyée à la mère de Lucien | Trace, tente du campement (bonus) |

- **Fin avec la vérité :** V1 à V4 et au moins une des deux traces, soit 5 indices. Comme la cocarde ouvre l'Italie, la lettre devient un bonus qui enrichit la fin. Sortie de préférence en traversant le pont.
- **Lisibilité :** l'asile n'apparaît qu'à l'écran d'ouverture et sur les écrans de fin. L'Égypte est le seul lieu parcouru. L'Italie est un souvenir sans nom (boue, fumée, tambour, cocarde) : le mot « Arcole » n'apparaît qu'avec V4, avant on dit « Le marais », « La tente », « Le pont », « Le tambour ».
- **Peu de noms propres et de dates à l'écran :** le détail historique va dans l'écran « Vrai ou inventé ? ».

## Plan du labyrinthe

Le labyrinthe du MVP compte 10 salles et 10 passages autour de la salle hypostyle, avec un seul point de départ, la salle de l'éveil. Plan dessiné et détail dans @.

| Salle | Strate | Contenu principal | Passages (tours) |
| --- | --- | --- | --- |
| 1 · Éveil | Égypte | Départ, note datée, lettre de sa mère | Hypostyle (2) |
| 2 · Hypostyle | Égypte | Carrefour, F2, initiales, huile, cachette | Éveil (2), Zodiaque (1), Hathor (2), Marais (2, faille avec la cocarde) |
| 3 · Scribes | Égypte | F1, almanach, huile | Zodiaque (1) |
| 4 · Zodiaque | Égypte | Énigme 1 | Hypostyle (1), Scribes (1), Offrandes (1, porte de bronze) |
| 5 · Offrandes | Égypte | F3, cocarde, amulette | Zodiaque (1) |
| 6 · Hathor | Égypte | Énigme 2 | Hypostyle (2), Sortie (2, après l'énigme 2) |
| 7 · Le marais | Italie | Plaque, tambour, cachette | Hypostyle (2), Tente (1) |
| 8 · La tente | Italie | Énigme 3, lettre, huile, coffre | Marais (1), Pont (2, après l'énigme 3) |
| 9 · Le pont | Italie | Énigme 4 | Tente (2), Sortie (2, après l'énigme 4) |
| 10 · Sortie | Les deux | Fin | Hathor (2), Pont (2) |

- **Torche :** 30 tours au départ, 3 fioles d'huile de 17 tours (une quatrième pour le Serrurier ; 12 au départ, porté à 17 le 8 déc. 2026 pour absorber le coût des créatures). Sortie ignorante : environ 30 tours ; sortie avec la vérité : environ 51 tours, soit 17 à 25 minutes.
- **Créatures :** chacune reste dans sa strate et avance d'un pas tous les 2 tours. Gardien : hypostyle, Hathor, zodiaque. Camarade sans visage : marais et tente, et sur le pont pendant l'énigme du tambour. Après une rencontre, la créature laisse le lieutenant en paix 16 tours ; être atteint coûte 15 d'Esprit (réglages du 8 déc.).
- Tous ces chiffres vont dans le fichier de réglages et seront équilibrés en test.

## Folie et fins

La folie se voit à l'écran en trois temps, et la partie se termine par l'une de quatre fins.

| État de folie | Ce qui change à l'écran |
| --- | --- |
| 1 · Lucide | Halo large, écriture droite, gravures nettes |
| 2 · Troublé | Le noir mange les bords ; même écriture, mais plus serrée et penchée ; des mots se barrent en rouge |
| 3 · Délirant | Encre qui bave, lignes de travers, teintes violettes, tourbillons, légendes qui mentent |

| Fin | Condition | Sens |
| --- | --- | --- |
| Folie | Esprit à zéro | Il reste enfermé dans le dédale |
| L'abandon | Torche éteinte | Il reste assis dans le noir et cesse de lutter |
| Sortir ignorant | Sortie atteinte sans les 5 indices clés | Rémission fragile, le déni continue |
| Sortir avec la vérité | Sortie atteinte avec les 5 indices clés : les 4 des énigmes et au moins une trace (cocarde ou lettre) | Il se pardonne et guérit ; un dernier détail laisse planer le doute |

## Direction artistique et interface

Le style retenu est « le carnet dans la nuit » : le carnet de l'officier, ouvert dans le noir de la crypte, éclairé par la torche, avec des illustrations collées comme des planches gravées de la *Description de l'Égypte*.

**Principes visuels**

- **Sobre d'abord** : le papier et l'encre font presque tout.
- **Une couleur, un sens** : flamme = lumière ; lapis = ce qu'on peut choisir ; sang = danger, rarement ; abîme (violet) = folie. Sable pour l'Égypte, fumée et marais pour l'Italie, jaune et bleu réservés aux hallucinations.
- **Jauges d'une seule couleur**, rouges seulement sous 20 %.
- **Angles droits** partout, pas d'arrondis modernes ; pas de dégradés colorés, d'émojis ni d'icônes modernes.
- **Planches toujours alignées**, jamais penchées : cadre double, légende numérotée (« Pl. XXIV, fig. 1 – Salle hypostyle de Dendérah »).

| Rôle | Police (Google Fonts, gratuites) |
| --- | --- |
| Titres, chiffre du dé | IM Fell English |
| Choix cliquables, indications de jeu, écrans hors carnet | EB Garamond |
| Tout le carnet, écrit à la première personne comme un journal de bord : récit, notes et rubriques | EB Garamond italique, encre sépia (#4E2A12), pour se distinguer des indications de jeu en romain (choix en lapis, coûts en brun clair) ; Italianno abandonnée, trop difficile à lire |
| Légendes des planches | Bodoni Moda italique |

**Illustrations**

- Base : gravures libres de droits de la *Description de l'Égypte* et du *Voyage* de Vivant Denon, planches de Haeckel pour les formes étranges, pack « Silent Legions » (CC0) pour des créatures à l'encre.
- Compléments générés par IA dans le même style (gravure au trait, lavis sable léger), puis harmonisés.
- Outils envisagés : Gemini ou Midjourney pour générer, Photopea pour retoucher et unifier les couleurs, Inkscape pour la carte, Claude Design pour l'interface.

**Écran principal (maquette retenue : « Le carnet ouvert », 1440 × 900)**

- **Barre du haut**, sur la nuit : nom du jeu et lieu (« Cryptes de Dendérah · tour 23 »), jauges Esprit et Torche toujours visibles, bouton Options (pas de bouton Sauvegarder en v1).
- **Double page du carnet** : à gauche, la planche gravée de la salle et la note manuscrite du lieutenant ; à droite, le lieu, le nom de la salle, le récit, les choix numérotés en lapis et le dernier jet de dé.
- **Marque-pages** sur le bord droit : Récit, Carte, Indices, Inventaire, Profil.

## Périmètre MVP et versions suivantes

Le MVP est une partie de test de 15 à 30 minutes dans un petit labyrinthe fixe, qui doit prouver que le mélange enquête, dés, jauges et solitude fonctionne.

**Dans le MVP**

1. Petit labyrinthe fixe (une zone : les cryptes de Dendérah), brouillard et torche, tour par tour, déplacement au clic.
2. Choix parmi les 5 profils, 6 caractéristiques et jet de dé de 100 animé.
3. Jauges Esprit et Torche (toujours visibles, rouges sous 20 %) et Isolement caché, menant aux 4 fins.
4. Objets (clés, huile, objets réconfortants, un objet rituel) avec inventaire limité.
5. Carnet d'indices, traces humaines et les 4 énigmes.
6. Une ou deux créatures qui patrouillent.

**Hors MVP**

- Parties longues, avec sauvegarde de la progression dans le navigateur.
- Labyrinthe plus grand ou en plusieurs zones reliées.
- Points de départ aléatoires, indices et objets placés au hasard.
- Autres personnages (survivants, cultistes), avec Charisme et Technique.
- Sons et musique d'ambiance.
- Plusieurs types de créatures.

**Critères de réussite du MVP**

- Une partie complète se joue en 15 à 30 minutes, sans bug bloquant.
- Les 4 fins sont atteignables et ont été obtenues en test.
- Les 5 profils donnent des parties sensiblement différentes.
- Chaque jet de dé s'affiche clairement avec la caractéristique et le résultat.
- Sans voir l'Isolement, un testeur sait expliquer que la solitude abîme l'esprit.
- Au moins 2 proches sur 3 veulent rejouer pour découvrir une autre fin.

## Technique, outils et budget

Le MVP se fait sans dépense supplémentaire, avec l'abonnement Claude Pro existant ; un budget pourra être débloqué si le projet montre du potentiel.

- **Plateforme** : jeu web dans le navigateur, partagé par un lien.
- **Développement** : Claude Code (inclus dans le plan Pro). Je ne suis pas développeur : les explications doivent rester simples.
- **Règle d'architecture** : le contenu est séparé du code. La carte du labyrinthe (avec plusieurs points de départ possibles), les profils, objets, indices, énigmes, créatures et textes vivent dans des fichiers de données ; tous les chiffres d'équilibrage sont dans un fichier de réglages. C'est ce qui permettra d'agrandir et de varier le jeu sans tout refaire.
- **Données** : aucune donnée personnelle ; l'état de la partie reste en mémoire pendant la partie (sauvegarde dans le navigateur plus tard).
- **Mise en ligne** : gratuite (GitHub Pages ou Netlify).
- **Versionnage** : sauvegarder le projet (Git) avant chaque modification importante.

| Niveau de budget | Contenu | Coût estimé |
| --- | --- | --- |
| 1 – Gratuit (retenu pour le MVP) | Plan Pro existant, hébergement et ressources gratuits | 0 € en plus |
| 2 – Petit budget | Nom de domaine, packs graphiques ou sonores | 20 à 60 € une fois, plus environ 15 € par an |
| 3 – Usage intensif | Plan Max si les limites de Pro bloquent | Environ 100 $ par mois |

**Risques principaux** : trop de systèmes à la fois (construire par étapes jouables et tester à chaque étape) ; écriture de l'enquête sous-estimée (écrire histoire et indices avant de coder les énigmes) ; cohérence visuelle entre gravures anciennes et images générées (suivre le design system).

## Questions ouvertes et documents liés

**Questions ouvertes**

- Détail des 4 énigmes : fait le 5 décembre 2026 (voir la section Énigmes).
- Chaîne d'indices : faite le 5 décembre 2026 (voir la section dédiée).
- Créatures du MVP : choisies le 5 décembre 2026 (voir Créatures et rencontres).
- Plan du labyrinthe du MVP : fait le 5 décembre 2026 (voir la section Plan du labyrinthe).
- Faut-il afficher un chiffre sous la jauge d'Esprit, ou seulement la barre ?
- Maquetter les autres rubriques du carnet (Carte, Indices, Inventaire, Profil), l'écran de choix du profil et les écrans de fin.
- Choisir les outils de génération d'images et produire les premières illustrations.

**Documents liés**

- Cadrage du MVP : le cadrage initial, mis à jour au fil des décisions.
- Design system : couleurs, typographies, composants (Choix, Jauge, Jet de dé, Fiche d'objet, Planche).
- Directions de style : les pistes explorées et le mélange retenu.
- Maquettes de l'écran principal : la maquette 1, « Le carnet ouvert », est retenue.
- @ : la chaîne d'indices salle par salle, avec les plans des deux structures étudiées (« Les deux strates » retenue).

**Sources**

- Le zodiaque de Dendérah – Linda Hall Library
- Bible historique du jeu (faits, sources, fiches « Vrai ou inventé ? »)
- Description de l'Égypte – BnF
- Silent Legions Art Pack – OpenGameArt

## Style des illustrations

Toutes les images du jeu sont générées avec Gemini (Nano Banana), puis détourées et posées sur les écrans. Ces règles valent pour chaque nouvelle image.

### Règles

- **Prompt en anglais** : Gemini le suit mieux.
- **Aucun texte dans l'image** : les textes sont écrits par-dessus, dans les polices du jeu. Seule exception, quelques lettres voulues par une énigme (« L. M. », « ADIER »), avec la mention « the only letters in the image are … ».
- **Fond blanc uni, sans ombre portée**, pour tout objet ou planche à détourer. L'ombre est ajoutée à l'écran.
- **Palette sobre d'époque** : ivoire, ocre, sépia, bleu passé, rouge éteint. Jamais de couleurs criardes.
- **Références** : planches de la *Description de l'Égypte*, dessins de Vivant Denon, *Encyclopédie* de Diderot et d'Alembert, illustrations naturalistes de la fin du XVIIIe siècle.
- **Pas de personnages représentés** : on montre des objets, des lieux, des reliefs.
- **Formats** : carré 1:1 pour les vignettes d'objets, 3:2 pour les planches, 16:9 pour les fonds et la carte.
- **Génération** : Claude peut piloter Gemini dans le Chrome d'Hervé. Le quota est d'environ 6 images, puis il faut attendre. Les images téléchargées sont ensuite glissées dans les fichiers du projet.

### Bases de prompt

**Carte du carnet** (noir et blanc, noms des salles ajoutés ensuite)

```
A hand-drawn map of underground temple crypts, drawn around 1800 by a French army officer in his field notebook: top-down plan of rooms, corridors and stairs, black ink only, fine pen lines with light hatching, small hand-drawn compass rose. Slightly yellowed laid paper with soft stains and worn edges. No text, no labels, no letters. Landscape format, 16:9.
```

**Natures mortes des profils** (une vignette par métier)

```
Five small still-life vignettes in a row, each showing the tools of one trade (antiquarian, police agent, surgeon, locksmith, copyist), drawn with great finesse in the style of late 18th-century engraving and watercolour: delicate pen-and-ink lines, soft muted washes, very sober period colours. No people, no text. Plain cream background. Landscape format, 16:9.
```

**Vignettes d'objets du paquetage** (remplacer [OBJET])

```
A single object drawn as a small still-life vignette, in the style of a fine late 18th-century naturalist illustration: delicate pen-and-ink lines with soft, muted watercolour washes, very sober period colours (ochre, sepia, faded blue, dull red). Subject: [OBJET]. Three-quarter view, centred, filling about 70 % of the frame, soft light from the upper left. No text, no letters, no frame, no border. Isolated on a plain pure white background, no cast shadow. Square format, 1:1.
```

**Planches gravées collées dans le carnet** (indices ; remplacer [SUJET])

```
An antique engraved plate from around 1800, in the style of the Description de l'Égypte: fine copperplate line engraving with cross-hatching, delicately hand-coloured in muted period tones, on cream paper. Subject: [SUJET], centred, with blank margins around it. The plate is a separate piece of slightly thicker paper glued into a notebook: small glue stains showing through at the four corners, edges slightly lifted and wavy, one corner a little curled, a thin printed border line around the image. Discreet foxing spots and light yellowing. No text, no caption, no numbers. Seen from directly above, soft even light. Isolated on a plain pure white background, no shadow. Landscape format, 3:2.
```

**Carnet ouvert** (fond des rubriques)

```
Top-down view of an old open notebook from around 1800, a French officer's field journal, lying perfectly flat and filling almost the whole frame. Two facing pages, completely blank: no writing, no text, no letters, no drawings. Thick laid paper, aged ivory to pale yellow, with soft foxing spots, light water stains at the edges, and a gentle shadow in the central gutter. Worn dark brown leather cover just visible around the pages. A thin faded ribbon bookmark along the gutter. Soft, even, warm light. Muted period colours. No hands, no pen, no objects on the pages. Landscape format, 16:9.
```

**Feuillet abîmé** (faux indice de la folie)

```
A single small loose sheet of old paper from around 1800, torn out of a field notebook, seen from directly above and lying flat. Irregular torn edge on one side, slightly crumpled, one corner folded. Aged yellowed paper with a large brownish stain, a few smudged ink blots, a faint fingerprint in sepia ink, and a small burn mark at one edge. Completely blank: no writing, no letters, no drawings. Realistic paper texture, soft even light, muted period colours. Isolated on a plain pure white background, no shadow.
```
