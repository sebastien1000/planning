# Planning Salon Android

Ce projet embarque l'application web locale du MVP dans `android-web/` pour une vraie application Android via Capacitor.

## Ce qui est deja prepare

- base web locale autonome dans `android-web/`
- configuration Capacitor
- dependances NPM declarees
- icones PWA reutilisables pour Android
- bouton photo avec fallback Web et prise en charge du plugin Camera Capacitor

## Commandes prevues

```bash
npm install
npx cap add android
npx cap sync android
npx cap open android
```

Puis, en ligne de commande :

```bash
cd android
./gradlew assembleDebug
```

APK attendu :

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

## Points Android a verifier dans Android Studio

- permissions Camera
- icone application
- splash screen
- lancement plein ecran sur telephone Android
- fonctionnement du bouton photo
- affichage correct jour / semaine / mois
- donnees locales conservees via localStorage

## Limite de cette session

La configuration a ete preparee localement, mais la generation effective du dossier `android/` et de l'APK depend de :

- Node.js / npm installes
- dependances Capacitor installees
- Android SDK / Gradle disponibles

Si ces outils sont absents, il faut les installer avant de lancer les commandes ci-dessus.
