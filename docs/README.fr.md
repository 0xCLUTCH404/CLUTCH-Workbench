# CLUTCH Workbench

Une boîte à outils locale et gratuite pour les développeurs, étudiants, professionnels et internautes. 21 outils : JSON, CSV, comparaison de texte, hachage SHA, mots de passe, UUID, inspection de JWT et d'URL, masquage de données, conversions et expressions régulières.

## Aperçu

[![Interface de Workbench 0.1.2](../assets/screenshots/overview.webp)](https://0xclutch404.github.io/CLUTCH-Workbench/)

[Voir les captures du catalogue complet](../README.md#preview).

## Proposer un outil

**Il te manque un outil ? Propose-le !** Je peux ajouter de nouvelles fonctionnalités en fonction des demandes de la communauté, de leur faisabilité et du respect de la confidentialité locale.

[**Proposer un nouvel outil →**](https://github.com/0xCLUTCH404/CLUTCH-Workbench/issues/new?template=feature.md)

Décris ton besoin et donne un exemple de résultat attendu avec des données fictives. Il n'est pas nécessaire de savoir coder.

## Démarrage

[Ouvrir Workbench en ligne](https://0xclutch404.github.io/CLUTCH-Workbench/) — aucune installation requise. L’interface utilise une nouvelle identité CLUTCH et des illustrations dédiées à chacun des 21 outils.

Installe Node.js 20 ou plus, puis exécute :

```bash
git clone https://github.com/0xCLUTCH404/CLUTCH-Workbench.git
cd CLUTCH-Workbench
npm start
```

Ouvre http://localhost:4173 dans ton navigateur. Aucune inscription et aucune clé API. Les outils calculent localement. Les préférences (thème, favoris, identifiants des outils récents, configurations de workflows enregistrées) sont conservées sur l'appareil, mais pas les données traitées.

## Nouveauté : Workflows (v0.3.0)

Enchaîne jusqu'à huit transformations parmi 17 outils compatibles. Choisis l'un des trois modèles ou compose ton propre workflow : par exemple compacter du JSON puis calculer son empreinte SHA-256, ou supprimer les lignes vides, dédupliquer et trier un texte. Tu peux conserver jusqu'à cinq configurations localement, sans enregistrer les entrées ni les résultats. Chaque étape est limitée à 250 000 caractères. Les générateurs, le hachage de fichiers, les regex et la comparaison de deux textes restent disponibles séparément.

**Partage de workflows :** exporte une recette JSON versionnée et importe-la sur un autre appareil. Seuls les identifiants des outils et les options prédéfinies sont inclus. Un fichier importé (16 Kio maximum) ne déclenche ni exécution ni sauvegarde automatique. Une entrée ou une option modifiée efface les anciens résultats.

L'interface est actuellement en anglais. Le masquage de données est une aide heuristique, pas une anonymisation garantie ; le décodage JWT ne vérifie pas la signature. Consulte le guide de sécurité avant d'utiliser des données sensibles.

Les contributions sont bienvenues : corrections utiles, tests, traductions, accessibilité et nouvelles fonctionnalités.
