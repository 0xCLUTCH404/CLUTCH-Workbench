# CLUTCH Workbench

Une boîte à outils locale et gratuite pour les développeurs, étudiants, professionnels et internautes. 21 outils : JSON, CSV, comparaison de texte, hachage SHA, mots de passe, UUID, inspection de JWT et d'URL, masquage de données, conversions et expressions régulières.

## Démarrage

[Ouvrir Workbench en ligne](https://0xclutch404.github.io/CLUTCH-Workbench/) — aucune installation requise. L’interface utilise une nouvelle identité CLUTCH et des illustrations dédiées à chacun des 21 outils.

Installe Node.js 20 ou plus, puis exécute :

```bash
git clone https://github.com/0xCLUTCH404/CLUTCH-Workbench.git
cd CLUTCH-Workbench
npm start
```

Ouvre http://localhost:4173 dans ton navigateur. Aucune inscription et aucune clé API. Les outils calculent localement. Les préférences (thème, favoris, identifiants des outils récents) sont conservées sur l'appareil, mais pas les données traitées.

L'interface est actuellement en anglais. Le masquage de données est une aide heuristique, pas une anonymisation garantie ; le décodage JWT ne vérifie pas la signature. Consulte le guide de sécurité avant d'utiliser des données sensibles.

Les contributions sont bienvenues : corrections utiles, tests, traductions, accessibilité et nouvelles fonctionnalités.
