# X en français seulement

X traduit automatiquement des posts venus du monde entier et les glisse dans « Pour vous ». Ce petit script les retire de votre fil, ainsi que les publicités.

## Installation : deux clics, dans Firefox sur ordinateur

Il n’y a aucun fichier à télécharger. Ouvrez cette page dans Firefox et cliquez sur les deux boutons, dans l’ordre.

[![1. Installer Violentmonkey](docs/bouton-1.svg)](https://addons.mozilla.org/fr/firefox/addon/violentmonkey/)

Sur la page qui s’ouvre, cliquez sur « Ajouter à Firefox » et acceptez. Cette extension permet d’ajouter des scripts à un site. Revenez ensuite ici.

[![2. Installer le script](docs/bouton-2.svg)](https://raw.githubusercontent.com/olivierhirsch2-art/x-francais/main/x-francais.user.js)

Violentmonkey ouvre une page : cliquez sur son bouton d’installation. Si vous voyez seulement du code, Violentmonkey n’est pas encore installé : reprenez au bouton 1.

**Enfin, rechargez X.** Une étiquette bleue, en bas à gauche, affiche « FR : actif », puis le nombre de posts masqués : le script fonctionne. Si elle n’apparaît pas, rechargez avec Ctrl + Maj + R. Un clic sur l’étiquette la retire jusqu’au prochain chargement.

## Désinstallation

**Pour une simple pause** : cliquez sur l’icône de Violentmonkey dans la barre de Firefox, puis sur le nom du script pour le désactiver. Rechargez X. Un nouveau clic le réactive.

**Pour supprimer le script :**

1. Cliquez sur l’icône de Violentmonkey, puis sur « Ouvrir le tableau de bord ».
2. Sur la ligne « X en français seulement », cliquez sur l’icône de corbeille (« Supprimer »).
3. Rechargez X : votre fil redevient comme avant.

Violentmonkey conserve les scripts supprimés pendant 7 jours dans sa corbeille.

**Pour retirer aussi Violentmonkey**, si vous n’utilisez pas d’autre script : tapez `about:addons` dans la barre d’adresse de Firefox, ouvrez « Extensions », puis choisissez « Supprimer » dans le menu « … » de Violentmonkey.

## Ce que le script retire

- Dans le fil d’accueil et les réponses : les posts écrits dans une autre langue, même traduits en français.
- Dans le fil, les réponses, la recherche et les profils : les posts que X étiquette comme publicités.

## Ce qu’il laisse

- Les posts des comptes que vous suivez, quelle que soit leur langue. Un post étranger simplement reposté par l’un d’eux est retiré.
- Les annonces diffusées au début d’une vidéo et les « partenariats rémunérés ».

Une image ou une vidéo publiée sans texte peut disparaître aussi, car X ne lui attribue pas le français.

## Réglages

Deux lignes, au début du script, peuvent être modifiées dans Violentmonkey :

```js
const LANGUES = ['fr'];   // ['fr', 'en'] pour garder aussi l’anglais
const SANS_PUB = true;    // false pour laisser les publicités
```

Une mise à jour du script peut effacer ces modifications.

## Fonctionnement

Le script lit la langue et l’étiquette publicitaire que X attribue lui-même à chaque post, puis retire les posts concernés avant l’affichage. Il n’envoie aucune donnée et ne contacte aucun autre site ; seul Violentmonkey consulte GitHub pour les mises à jour.

## Limites

Le script a été essayé avec Firefox 161 et Violentmonkey 2.50 sur ordinateur. Il dépend de la structure interne de X, qui peut changer sans prévenir. Ce projet n’a aucun lien avec X.

## Mode d’emploi en image

![Mode d’emploi](docs/mode-emploi.jpg)

[Version PDF](docs/mode-emploi.pdf)

## Licence

MIT
