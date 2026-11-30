# Questions à poser au client - V2

Liste tenue au fil du dev. Fichier de travail, à ne pas commiter.

## Recherche Archive + Editorial

1. **Affichage des résultats Editorial : décidé, version lignes**
   - Un bloc « Editorial (N) » en tête des résultats, aligné sur les colonnes de l'Archive, puis le libellé « Archive » juste au-dessus des entrées.
   - La version cartes (images taguées « Editorial » / « Archive ») a été retirée.
   - Lien de démo -> `/archive?search=the`

## Tags

2. **Le design des tags cliquables vous convient ?**
   - 7 tags sur desktop, 3 sur mobile, puis « · +X others » souligné.
   - Un clic sur un tag filtre l'Archive. Un clic sur « +X others » ouvre la liste complète en petites bulles grises.
   - Le tag actif s'affiche dans le header (« Tag: Stone ») avec le bouton Clear.

3. **Est-ce qu'on doit pouvoir combiner plusieurs tags ?**
   - Aujourd'hui -> un seul filtre à la fois (un tag ou un artiste). En choisir un remplace le précédent, la recherche et les mood tags.
   - Même question pour combiner un tag et un artiste (ex. « Stone » chez « Isamu Noguchi »).
   - Si oui -> une entrée doit-elle avoir tous les tags choisis (plus précis) ou au moins un des tags (plus large) ?

## Filtre artiste

4. **Filtre artiste : info de livraison, pas une question** (le brief demandait de confirmer le champ)
   - Le champ artiste, c'est **Source/Author** (`metadata.source`) : il contient le nom de l'artiste sur les entrées, Credit est vide. Un clic dessus filtre l'Archive (`/archive?artist=…`). Livré en V2 comme prévu au devis.
   - Décidé : on garde le crédit tel qu'il est saisi. Une œuvre créditée « A & B » remonte sous « A & B », pas sous « A » seul.
   - Phrase à mettre dans la livraison :
     > Artist filtering uses Source/Author as entered in the CMS, so jointly credited works (e.g. "A & B") appear under that full credit. The dedicated artist field planned for V3 will allow several artists per entry.
   - Info : ~60 valeurs Source/Author ont des tabulations parasites, sans doute héritées de l'import Excel (« Adam Birkan⇥ »). Le filtre les gère, mais un nettoyage dans Sanity serait plus propre.

5. **Filtre artiste sur mobile ?**
   - Dans la liste mobile, un tap sur l'auteur ouvre l'entrée (l'auteur prend presque toute la ligne, un filtre se déclencherait trop facilement).
   - Dans la vue détaillée mobile, l'auteur est masqué au profit des tags. Il n'y a donc pas de filtre artiste sur mobile aujourd'hui. C'est OK ?

## Bouton Images / List

12. **Info de livraison : « Images » est un choix d'affichage, pas un filtre** (le brief demandait de confirmer ce que fait le bouton)
   - « Images » = grille de vignettes, « List » = tableau. Les deux montrent les mêmes entrées. Cliquer sur le bouton déjà sélectionné ne fait rien, c'est normal.
   - Bug corrigé : pour les visiteurs qui avaient choisi List, la page affichait d'abord « Images » comme sélectionné et la grille d'images, pendant le chargement. Les clics semblaient alors sans effet.
   - Le filtre par type de média (film, photo…) reste une décision à part, prévue en V3.

## Widline Cadet et lecteur radio

13. **En quittant Widline Cadet, la radio est fermée : décidé, info de livraison**
   - La page Widline ouvre le lecteur radio automatiquement. Avant, il restait par-dessus les autres pages.
   - Maintenant, en quittant Widline (Archive, Labs…), le lecteur qu'elle a ouvert est **fermé**, donc le son s'arrête. Un lecteur réduit qui continuerait à jouer serait difficile à retrouver. En revenant sur Widline, il se rouvre.
   - Si le visiteur avait déjà lancé la radio avant d'arriver sur Widline, on n'y touche pas.

14. **Lecteur radio : liens en double et comportement du son** (point « Player controls », non compris au devis)
   - Les liens Menu, Main Site, Instagram et Contact viennent du site outsideobservations.radio, affiché tel quel dans le lecteur. On ne peut pas les modifier depuis ce projet. Qui gère ce site, et peut-il proposer une version « lecteur seul » sans ces liens (par exemple une URL dédiée) ?
   - Comportement actuel du son -> il continue quand on change de section et quand on réduit le lecteur (bouton « – »), il s'arrête quand on ferme le lecteur (bouton « × »). On garde ça ?
   - Si vous voulez un autre comportement, on l'applique dans le 0,1 j prévu.

## Editorial

15. **Bouton retour des articles, ça vous convient ?**
   - En haut à gauche de chaque article, sur la même ligne que la barre d'outils de l'Archive, une bulle grise qui reste visible pendant la lecture (elle défile avec la page sur mobile).
   - Son libellé suit la page d'où l'on vient : « Return to Editorial » (liste Editorial ou lien direct), « Return to Archive » (depuis la recherche de l'Archive), « Back » (ailleurs). Elle ramène à cette page, à la même position.
   - L'indicateur de lecture (« Continue - 42% » dans la liste) est conservé.

## Points notés en passant (à poser si besoin)

6. **Tags sur mobile, vue détaillée** -> la cellule est étroite (3 tags maximum), on lit surtout « Pe… · +19 others ». C'est OK, ou on passe les tags sur une ligne pleine largeur ?
7. **Survol sur desktop** -> le brief le cite en option pour ouvrir la liste des tags. Aujourd'hui c'est au clic seulement, pour éviter les ouvertures accidentelles. Ça vous va ?
8. **Bouton retour d'une entrée ouverte depuis Unexpected Connections** -> il ramène à Unexpected Connections (même paire, même texte) et s'appelle alors « Return to Unexpected Connections » (« Return to Widline Cadet » depuis Widline, « Return to Archive » sinon). Ça vous va, ou le bouton doit toujours aller à l'Archive ?
9. **Contenu du « Menu »** -> Archive, Editorial, Radio, Unexpected Connections, Shop, Work with us. Le Moodboard visualizer (lien externe des Labs) n'y est pas pour garder le menu court. À ajouter ?
10. **Design du « Menu » de l'entrée, ça vous convient ?** -> « Return to Archive » et « Menu ⌄ » en haut à gauche, puis la liste des sections en petites bulles empilées, espacées de 3px.
11. **Survol de ces boutons : décidé, aucun effet** -> « Return to… », « Menu », les liens du menu et le bouton retour des articles n'ont pas d'effet au survol.

## Pour la suite (V3, à chiffrer à part)

- **Séparer les artistes** (vrai champ artiste, plusieurs artistes par entrée) -> c'est une migration de toutes les fiches.
  - Chiffres relevés le 21/11/2026 : 2 337 valeurs Source/Author différentes, dont 174 crédits à plusieurs (« A & B », « A, B ») et 63 avec des tabulations parasites.
  - Un script peut pré-remplir le nouveau champ en découpant sur « & », « , », « and » et en nettoyant les espaces.
  - Une relecture humaine reste nécessaire sur les crédits à plusieurs (musées, agences, collectifs : « Albil Dahlstrom, Moderna Museet », « Agcy. TBWA, Paris »).
