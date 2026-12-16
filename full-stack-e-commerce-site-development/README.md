# NOVA — boutique multi-catégories

Boutique Next.js / React / Tailwind avec PostgreSQL et Drizzle : housses iPhone, téléphones, vêtements et chaussures.

## Lancer le projet

```bash
npm install
npx drizzle-kit push
npm run dev
```

La variable `DATABASE_URL` doit pointer vers PostgreSQL. Le catalogue initial est créé automatiquement à la première ouverture.

## Déployer sur Vercel

Le build Next.js peut être collecté sans base connectée, mais PostgreSQL reste nécessaire au runtime pour le catalogue partagé et les commandes.

1. Créez une base PostgreSQL, par exemple **Neon** depuis le Marketplace Vercel, puis récupérez son URL de connexion.
2. Dans **Vercel → Project → Settings → Environment Variables**, ajoutez :
   - `DATABASE_URL` : l’URL PostgreSQL complète (avec `sslmode=require` si demandé par l’hébergeur) ;
   - `ADMIN_PASSWORD` : un mot de passe long et personnel.
   Activez ces variables pour **Production**, et pour **Preview / Development** si nécessaire.
3. Redéployez le projet. Les tables et le catalogue initial sont créés automatiquement à la première ouverture ; aucune commande SQL manuelle n’est nécessaire.
4. Vérifiez `https://votre-domaine.vercel.app/api/health` : la réponse doit contenir `"ok":true,"database":"connected","schema":"ready"`.

La commande `DATABASE_URL="postgresql://votre-url-de-production" npx drizzle-kit push` reste disponible pour appliquer manuellement le schéma depuis un terminal, mais elle n’est plus obligatoire au premier déploiement.

Ne committez jamais `.env` : seules les variables ajoutées dans Vercel sont disponibles pendant ses builds et ses fonctions serverless. Un modèle sans secret est fourni dans `.env.example`.

## Si l’administration indique « synchronisation impossible »

La copie locale reste intacte. Ouvrez `/api/health` sur le domaine concerné : la réponse indique maintenant si le problème vient de la variable absente, de l’authentification PostgreSQL, du certificat SSL, de l’hôte ou des droits utilisateur. Après correction d’une variable Vercel, un **Redeploy** est indispensable. Une nouvelle modification dans l’administration déclenche ensuite une nouvelle tentative de synchronisation.

## Administration

- Ouvrez **Mode Admin / Modifier la boutique** dans le menu ou le pied de page.
- Mot de passe initial : `admin123`.
- Pour le changer, définissez `ADMIN_PASSWORD` dans `.env`, puis redémarrez le serveur.
- Les changements sont visibles immédiatement, enregistrés dans `localStorage`, puis synchronisés avec PostgreSQL.
- **Admin > Données** permet d’exporter ou d’importer une sauvegarde JSON complète.
- Les images locales sont redimensionnées et converties en WebP dans le navigateur avant sauvegarde.

## Parcours client

Recherche instantanée, catégories, tri, disponibilité, favoris, aperçu produit, variantes, panier avec gestion du stock, code `NOVA10`, livraison offerte dès 80 € et formulaire de commande. La commande est enregistrée dans PostgreSQL et décrémente les stocks. Aucun paiement réel n’est traité ; le parcours est explicitement présenté comme une démonstration.
