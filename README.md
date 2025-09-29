# Pong — Généré par 5 prompts LLM

## Résumé

Ce dépôt contient un jeu **Pong** complet conçu pour être généré à partir de **5 prompts** donnés à un LLM. L'objectif pédagogique : montrer qu'une application de qualité peut être créée à partir d'un petit nombre d'instructions précises et cumulatives.

> ** Lancement : ** Depuis le dossier racine du projet :
>
> ```bash
> python3 -m http.server 8000
> # puis ouvrir http://localhost:8000 dans un navigateur (préférence pour Chrome)
> ```

## Fonctionnalités (résumé par prompt)

### Prompt 1 — Version de base

- Canvas plein écran.
- Deux raquettes (gauche/droite), une balle, collisions fonctionnelles.
- Contrôles : `ArrowUp` / `ArrowDown` pour le Joueur 1 ; `T` pour le Top / `B` pour Bottom pour le Joueur 2.
- Score affiché en haut ; premier à 5 gagne. Affichage message victoire/défaite.

### Prompt 2 — Menu & modes

- Menu de démarrage avec boutons : **Human vs Machine**, **Human vs Human**, **Quit** (sera retiré au prompt 5).
- Mode vs Machine : raquette droite contrôlée par une IA qui suit la balle avec un léger délai.
- Mode vs Human : raquette droite contrôlée par `T` / `B`.
- Écran de fin avec nom du gagnant et bouton **Return to Menu**.

### Prompt 3 — Configurations

- Sélection de la vitesse initiale de la balle : **Slow / Medium / Fast** (radio ou dropdown).
- Sélection de la difficulté IA (affichée seulement si `Human vs Machine`) : **Easy / Medium / Hard**.
- Les choix persistent et s'appliquent pendant toute la partie.

### Prompt 4 — Graphismes & Sons

- Visuels : fond en dégradé, raquettes colorées, traînée lumineuse pour la balle, score stylé.
- Sons : rebond, point marqué, fin de partie — implémentés via Web Audio API et embarqués (base64) pour ne pas dépendre de fichiers externes.

### Prompt 5 — Finitions avancées

- Menu amélioré : bordures haut/bas visibles, suppression du bouton "Quit".
- Musique de fond dans le menu ET en jeu, bouton **Mute/Unmute**.
- Pause : bouton visible pendant la partie ; overlay avec **Continue Game**, **Return to Main Menu**, **Start New Game**.
- Personnalisation Human vs Human : chaque joueur peut entrer son nom et choisir son côté (gauche/droite). Les noms s'affichent pendant la partie.

## Contrôles

- Joueur 1 (par défaut) : `ArrowUp`, `ArrowDown`.
- Joueur 2 : `T` (haut), `B` (bas) — ou via choix de côté et configuration dans le menu.
- Écran/Menu : navigation clavier + clic souris.
- Pause : bouton **Pause** visible à l'écran pendant la partie.

## Paramètres et comportements

- **Vitesse** : influe la vitesse initiale de la balle et son accélération au fil du temps.
- **Difficulté IA** : ajuste la latence de réaction et la précision de l'IA.
- **Musique** : activée par défaut ; bouton `Mute/Unmute` dans le menu.


## Prompts utilisés (exacts)

**Remarque :** Les prompts doivent rester concis (ne pas allonger outre mesure) car le copilote/LLM de GitHub a montré des instabilités quand les prompts dépassent une certaine longueur. Conserver les 5 prompts tels quels garantit une génération fiable.

**Prompt 1 :**

```
Create a first version complete Pong game with :
Requirements:
- Fullscreen canvas display.
- Two paddles, one ball, working collisions.
- Player 1 controls with Arrow Up/Arrow Down.
- Player 2 controls with T and B keys.
- Score displayed at the top.
- First player to reach 5 points wins, show a victory/defeat message.
```

**Prompt 2 :**

```
Take the previous code and modify it to add:
- A start menu with buttons:
  - "Human vs Machine"
  - "Human vs Human"
  - "Quit"
- In Human vs Machine mode, the right paddle is controlled by an AI that follows the ball with a slight delay.
- In Human vs Human mode, Player 2 uses T and B keys.
- When the game ends, show an end screen with the winner and a "Return to Menu" button.
```

**Prompt 3 :**

```
Take the previous code and update the start menu to include two new configuration options:

1. Speed selection (radio buttons or dropdown):
   - Slow
   - Medium
   - Fast
   This affects the initial ball speed and acceleration during the match.

2. AI difficulty selection (radio buttons or dropdown, visible only when Human vs Machine is chosen):
   - Easy (AI follows the ball slowly, with delay)
   - Medium (AI tracks reasonably well, balanced difficulty)
   - Hard (AI tracks almost perfectly, very hard to beat)

The selected speed and difficulty should remain active during the entire game.
```

**Prompt 4 :**

```
Take the previous code and improve it with:
- Visuals: gradient background, colored paddles, glowing trail effect for the ball, styled score.
- Sounds:
  - Bounce sound when the ball hits a paddle or wall.
  - Score sound when a player scores.
  - Special sound when the game ends (win or lose).
Use the browser’s Audio API and embed simple sounds (base64 or generated online) so no external files are required.
```

**Prompt 5 :**

```
Take the previous code and finalize it with the following improvements:

1. Menu enhancements:
   - Add visible top and bottom borders to the menu for a cleaner layout.
   - Remove the "Quit" button (not needed in a browser game) to free space.
   - Add background music that plays in the menu and during the game.
     - Provide a "Mute/Unmute" button in the menu to control the music.

2. Pause functionality:
   - Add a "Pause" button visible during gameplay.
   - When paused, show a small overlay menu with buttons:
     - "Continue Game"
     - "Return to Main Menu"
     - "Start New Game"

3. Human vs Human customization:
   - When Human vs Human mode is selected, prompt both players to:
     - Enter their names (replace "Player 1" and "Player 2").
     - Choose which side they want to play on (left or right paddle).
   - Display their chosen names instead of generic labels during the game.


```

## Conseils pour l'intégration dans GitHub / Copilot

- Conserver les prompts courts et atomiques (comme ci‑dessus).
- Ne pas concaténer trop d'instructions additionnelles dans un seul prompt.
- Tester la génération prompt par prompt (appliquer chaque prompt sur la version précédente) pour repérer rapidement où ça plante.

---

## Auteurs

  - Benomar Fadel & Grari Youssef

