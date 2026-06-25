# Planning Salon

Premiere maquette fonctionnelle mobile pour un salon avec :

- connexion par profil (`admin`, `julie`, `marion`)
- planning partage avec visibilite limitee
- reservation automatique des salles selon la prestation
- prise en compte des prestations exterieures sans bloquer une salle
- ajout manuel d'une reservation
- ajout d'une photo du planning papier comme support de saisie
- annulation des reservations
- calcul automatique des totaux par collaboratrice
- vue administrateur complete

## Fichiers

- [index.html](/mnt/c/Users/titis/Documents/planging%20de%20sale/index.html)
- [styles.css](/mnt/c/Users/titis/Documents/planging%20de%20sale/styles.css)
- [app.js](/mnt/c/Users/titis/Documents/planging%20de%20sale/app.js)

## Lancer la maquette

Ouvrir `index.html` dans un navigateur, ou lancer un petit serveur local :

```bash
python3 -m http.server 8000
```

Puis ouvrir `http://127.0.0.1:8000`.

## Comptes de demonstration

- `admin` / `Admin2026!`
- `julie` / `Julie2026!`
- `marion` / `Marion2026!`

## Limites de cette premiere version

- la photo du planning papier est bien importee dans l'application, mais l'extraction automatique du texte n'est pas encore developpee
- les donnees sont en memoire dans le navigateur, sans vraie base securisee
- l'application est une maquette web mobile, pas encore un APK Android

## Etape suivante recommandee

Construire une vraie application Android ou React Native avec :

- authentification securisee
- base de donnees chiffre
- stockage cloud
- gestion fine des droits
- OCR pour lire automatiquement les agendas papier
