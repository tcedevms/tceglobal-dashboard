# 🌊 Liquid Glass Design System

Design system inspiré d'iOS avec des effets de glassmorphism avancés.

## 📦 Classes disponibles

### 1. **liquid-glass** - Effet de base
Effet de verre liquide basique pour les éléments standards.

```jsx
<div className="liquid-glass p-6 rounded-xl">
  Contenu avec effet de verre
</div>
```

**Caractéristiques :**
- Transparence : 8%
- Blur : 20px
- Bordure subtile blanche
- Animation au hover

---

### 2. **liquid-glass-card** - Cartes premium
Pour les cartes et conteneurs principaux.

```jsx
<div className="liquid-glass-card p-8">
  <h3 className="text-white font-bold">Titre de la carte</h3>
  <p className="text-white/80">Description...</p>
</div>
```

**Caractéristiques :**
- Transparence : 10%
- Blur : 24px
- Border-radius : 20px
- Effet inset lumineux
- Animation scale au hover

---

### 3. **liquid-glass-button** - Boutons interactifs
Pour tous les boutons de l'application.

```jsx
<button className="liquid-glass-button px-6 py-3 rounded-xl text-white font-semibold">
  Cliquez ici
</button>
```

**Caractéristiques :**
- Transparence : 15%
- Blur : 16px
- Effet inset lumineux
- Animation scale au hover/active
- Feedback tactile

---

### 4. **liquid-glass-input** - Champs de formulaire
Pour les inputs, textarea, select.

```jsx
<input 
  type="text" 
  className="liquid-glass-input w-full px-4 py-3 rounded-lg text-white placeholder-white/50"
  placeholder="Entrez votre texte..."
/>
```

**Caractéristiques :**
- Transparence : 8%
- Blur : 12px
- Shadow inset
- Focus ring bleu
- Transition douce

---

### 5. **liquid-glass-modal** - Modales et dialogues
Pour les modales, popups, dialogues.

```jsx
<div className="liquid-glass-modal p-8">
  <h2 className="text-white text-2xl font-bold mb-4">Modal Title</h2>
  <p className="text-white/80">Modal content...</p>
</div>
```

**Caractéristiques :**
- Transparence : 12%
- Blur : 32px (le plus fort)
- Border-radius : 24px
- Bordure épaisse
- Ombres multiples

---

### 6. **glass-divider** - Séparateurs
Ligne de séparation avec effet de verre.

```jsx
<div className="glass-divider my-6"></div>
```

**Caractéristiques :**
- Dégradé horizontal
- Transparence variable
- Hauteur : 1px

---

### 7. **liquid-glass-shimmer** - Effet de brillance
Ajoute un effet de brillance animé.

```jsx
<div className="liquid-glass-card liquid-glass-shimmer p-6">
  Carte avec effet shimmer
</div>
```

**Caractéristiques :**
- Animation de brillance
- Loop infini (3s)
- Non-interactif (pointer-events: none)

---

## 🎨 Exemples d'utilisation

### Card Dashboard
```jsx
<div className="liquid-glass-card liquid-glass-shimmer p-6">
  <div className="flex items-center justify-between mb-4">
    <h3 className="text-white font-bold text-xl">Statistiques</h3>
    <span className="liquid-glass-button px-3 py-1 rounded-lg text-sm">
      Voir plus
    </span>
  </div>
  <div className="glass-divider my-4"></div>
  <p className="text-white/80">Données...</p>
</div>
```

### Formulaire
```jsx
<form className="liquid-glass-card p-8 space-y-4">
  <input 
    type="text"
    className="liquid-glass-input w-full px-4 py-3 rounded-lg text-white"
    placeholder="Nom"
  />
  <input 
    type="email"
    className="liquid-glass-input w-full px-4 py-3 rounded-lg text-white"
    placeholder="Email"
  />
  <button className="liquid-glass-button w-full py-3 rounded-xl text-white font-semibold">
    Soumettre
  </button>
</form>
```

### Modal
```jsx
<div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center">
  <div className="liquid-glass-modal max-w-md w-full mx-4">
    <h2 className="text-white text-2xl font-bold mb-4">Confirmation</h2>
    <p className="text-white/80 mb-6">Êtes-vous sûr de vouloir continuer ?</p>
    <div className="flex gap-3">
      <button className="liquid-glass-button flex-1 py-2 rounded-lg text-white">
        Annuler
      </button>
      <button className="liquid-glass-button flex-1 py-2 rounded-lg text-white">
        Confirmer
      </button>
    </div>
  </div>
</div>
```

---

## 🎯 Bonnes pratiques

### ✅ À faire
- Utiliser sur fond coloré (gradient violet/bleu)
- Combiner avec du texte blanc ou blanc/80
- Ajouter des border-radius généreux (12px, 16px, 20px)
- Espacer les éléments (padding généreux)
- Utiliser `liquid-glass-shimmer` avec parcimonie

### ❌ À éviter
- Sur fond blanc (effet invisible)
- Trop d'éléments avec shimmer (distraction)
- Border-radius trop petits (< 8px)
- Texte sombre sur verre clair
- Superposition excessive d'effets

---

## 🔧 Personnalisation

Pour ajuster l'intensité du blur :
```css
/* Dans votre composant */
.custom-glass {
  backdrop-filter: blur(40px) saturate(200%);
}
```

Pour changer la transparence :
```css
.custom-glass {
  background: rgba(255, 255, 255, 0.2); /* Plus opaque */
}
```

---

## 🌈 Palette de couleurs recommandée

Avec le background violet/bleu actuel :
- **Texte principal** : `text-white`
- **Texte secondaire** : `text-white/80` ou `text-white/60`
- **Accents** : `text-blue-300`, `text-purple-300`
- **Bordures** : `border-white/20`

---

## 📱 Responsive

Toutes les classes sont responsive. Ajustez selon les breakpoints :

```jsx
<div className="liquid-glass-card p-4 md:p-6 lg:p-8">
  {/* Padding adaptatif */}
</div>
```

---

## 🚀 Performance

Les effets de blur peuvent impacter les performances sur :
- Appareils mobiles anciens
- Navigateurs non-Webkit

**Solution** : Utiliser `will-change` pour les animations :
```css
.liquid-glass-card {
  will-change: transform;
}
```

---

## 🎬 Animations

Toutes les classes utilisent :
- **Timing** : `cubic-bezier(0.4, 0, 0.2, 1)` (iOS-like)
- **Durée** : 200ms - 400ms
- **Transform** : GPU-accelerated

---

Profitez du nouveau design Liquid Glass ! 🌊✨
