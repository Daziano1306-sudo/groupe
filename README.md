# PayFlow - Gestion de Paie

Systeme complet de gestion de paie developpe en Node.js avec Express.

## Fonctionnalites

- **Employes** : Ajout, modification, suppression, recherche
- **Salaires** : Gestion des salaires de base par employe
- **Primes** : Attribution et suivi des primes
- **Deductions** : Gestion des deductions (cotisations, etc.)
- **Bulletins de paie** : Generation et consultation des fiches de paie
- **Candidatures** : Systeme de candidature avec validation automatique — lors de l'approbation, le candidat est ajoute comme employe avec definition du poste et du salaire
- **Authentification** : Gestion des comptes utilisateurs (admin / employe)

## Installation

```bash
npm install
npm start
```

Le serveur demarre sur `http://localhost:3000`

## Technologie

- Backend : Node.js + Express
- Frontend : HTML/CSS/JavaScript (SPA)
- Stockage : Fichier JSON (`data/paie.json`)
