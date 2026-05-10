# Guide d'Import d'Activités via Excel

## Vue d'ensemble

Cette fonctionnalité permet d'importer rapidement des activités et leurs sous-activités depuis un fichier Excel, évitant ainsi la saisie manuelle fastidieuse.

## Comment utiliser

### 1. Télécharger le template

1. Ouvrez le formulaire de création d'activité
2. Cliquez sur le bouton **"Télécharger le template"**
3. Un fichier `template_activite.xlsx` sera téléchargé

### 2. Remplir le template

Le fichier Excel contient **2 feuilles** :

#### Feuille 1 : Activité Principale

| Champ | Valeur |
|-------|--------|
| Titre | Titre de votre activité |
| Description | Description détaillée |
| Direction | Nom de la direction responsable |
| Province | Province1;Province2 (séparés par **;**) |
| Livrable | Description du livrable principal |
| Type de livrable | Rapport / Support décisionnel / Bilan / PV / Autre |
| Résultat attendu | Description du résultat attendu |
| Budget | Montant en USD (nombre) |

**⚠️ Important :**
- Pour les provinces multiples, séparez-les par un point-virgule (`;`)
- Exemple : `Kinshasa;Lubumbashi;Goma`

#### Feuille 2 : Sous-activités

Tableau avec les colonnes suivantes :

| Titre | Résultat | Province | Division responsable | Date début | Date fin | Budget | Livrable | Type de livrable | Autres services |
|-------|----------|----------|---------------------|------------|----------|--------|----------|------------------|-----------------|
| Sous-activité 1 | Résultat attendu | Kinshasa | Division A | 2025-01-01 | 2025-03-31 | 10000 | Rapport | Rapport | Division B;Division C |

**⚠️ Important :**
- Les dates doivent être au format `YYYY-MM-DD` (ex: 2025-01-15)
- Pour les services multiples, séparez-les par un point-virgule (`;`)
- Le budget doit être un nombre (sans symbole monétaire)

### 3. Importer le fichier

1. Dans le formulaire de création d'activité
2. Cliquez sur **"Choisir un fichier Excel"**
3. Sélectionnez votre fichier rempli
4. ✅ Les champs seront automatiquement pré-remplis !

### 4. Vérifier et modifier

Après l'import :
- Vérifiez tous les champs pré-remplis
- Modifiez si nécessaire
- Ajoutez des sous-activités supplémentaires si besoin
- Cliquez sur **"Soumettre"**

## Format des données

### Provinces acceptées
Utilisez les noms exacts des provinces tels qu'ils apparaissent dans le système.

### Types de livrable acceptés
- Support décisionnel
- Rapport
- Bilan
- PV
- Autre (vous pouvez spécifier un type personnalisé)

### Format des dates
- Format requis : `YYYY-MM-DD`
- Exemples valides :
  - `2025-01-15`
  - `2025-12-31`
  - `2026-06-30`

## Résolution de problèmes

### "Erreur lors de la lecture du fichier"
- Vérifiez que le fichier est bien au format `.xlsx` ou `.xls`
- Assurez-vous que les noms des feuilles n'ont pas été modifiés
- Vérifiez que les colonnes sont dans le bon ordre

### "Format de fichier non supporté"
- Seuls les fichiers Excel (`.xlsx` et `.xls`) sont acceptés
- Les fichiers Word ne sont pas encore supportés

### Les données ne s'affichent pas correctement
- Vérifiez que les noms des colonnes correspondent exactement au template
- Assurez-vous que les dates sont au bon format
- Vérifiez que les séparateurs pour les valeurs multiples sont des point-virgules (`;`)

## Conseils

💡 **Astuce 1** : Gardez une copie du template vierge pour créer rapidement de nouvelles activités

💡 **Astuce 2** : Vous pouvez créer plusieurs fichiers pour différents types d'activités

💡 **Astuce 3** : Après l'import, vous pouvez toujours modifier les données avant de soumettre

💡 **Astuce 4** : Les champs optionnels peuvent être laissés vides dans le fichier Excel

## Support

En cas de problème, contactez l'équipe technique avec :
- Le fichier Excel utilisé
- Une capture d'écran de l'erreur
- Une description du problème rencontré
