# Game of Life – Conway (TypeScript)

Projet réalisé dans le cadre de ma formation Développeur Web.

## 🎯 Objectif
Implémenter le **Jeu de la Vie de Conway** en TypeScript à l’aide du canvas HTML, en respectant les règles officielles et en proposant une interface interactive fluide.

## 🛠️ Technologies
- HTML5
- CSS3
- JavaScript
- TypeScript
- Canvas API

## ⚙️ Fonctionnalités
- Génération dynamique d’une grille de cellules
- Application des règles officielles du Jeu de la Vie :
  - sous-population
  - surpopulation
  - survie
  - naissance
- Démarrage / arrêt de la simulation
- Zoom fluide à la molette
- Déplacement de la caméra par glisser-déposer
- Ajout / suppression de cellules à la souris
- Génération aléatoire de la grille
- Rendu optimisé des cellules visibles uniquement

## 🧠 Logique implémentée
- Double grille (grille active + buffer) pour éviter les conflits
- Comptage précis des cellules voisines
- Gestion du viewport (caméra + zoom)
- Séparation claire entre :
  - logique de simulation
  - rendu graphique
  - interactions utilisateur

## 📷 Aperçu
![Aperçu du projet](assets/screenshots/apercu.jpeg)
