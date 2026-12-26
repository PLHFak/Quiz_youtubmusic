# Quiz musical

Blind test pour iPhone : décennies, styles, thème libre et 5 niveaux de difficulté. Aucune connexion requise.

- `public/index.html` : toute l'interface
- `api/quiz.js` : l'IA (Vercel AI Gateway) choisit les morceaux et les mauvaises réponses ; en cas de panne, `lib/catalogue.js` prend le relais
- `api/track.js` : trouve l'extrait de 30 secondes (Deezer, puis iTunes)
- Chaque morceau s'ouvre en entier dans YouTube Music

YouTube Music n'a pas d'API publique et son lecteur afficherait la réponse : les extraits viennent donc de Deezer / iTunes.

Aucune clé à configurer sur Vercel : l'accès à l'IA passe par l'identité du projet (OIDC). Chaque `git push` sur `main` redéploie.

## Stream Deck 15 touches (Mac, Chrome)

Quitter l'application Elgato, ouvrir le site dans Chrome, puis « Connecter le Stream Deck ». La page dessine les touches elle-même (WebHID).

## Règles

Premier à 15 points (`GOAL`). De 1 à 8 joueurs, modifiables dans l'application (« Scores et joueurs »). Trois indices par morceau : `api/hints.js`.
