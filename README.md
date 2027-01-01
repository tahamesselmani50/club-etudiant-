# Club Orbite

Application MERN pour un club tech étudiant à Sousse. Les visiteurs consultent le programme. Les membres réservent leur place, consultent leur carte et publient un avis après le début d’un événement auquel ils sont inscrits. L’administration gère les événements, les ateliers, les membres et les cartes.

## 1. Lancer le projet depuis le Bureau

1. Ouvre **Bureau → Club-Orbite** dans VS Code avec **Fichier → Ouvrir le dossier**.
2. Dans le dossier, double-clique sur **Demarrer-local.cmd**. Ce lanceur Windows utilise Node.js 24 et MongoDB Server installé sur le PC. Au premier lancement, il crée le fichier local `backend/.env`, installe les dépendances si nécessaire, puis lance les services en arrière-plan. Les journaux sont dans `.local`.
3. Dans Edge, ouvre [le site local](http://localhost:5173) et vérifie [la connexion de l’API](http://localhost:5055/api/health). Le diagnostic doit afficher `"database":"connected"`.
4. Si la base est vide, dans le terminal de VS Code à la racine du projet, exécute :

   ```powershell
   cd backend
   npm.cmd run seed
   ```

5. Le compte administrateur déjà créé sur le PC s’appelle **Taha**, avec l’adresse `taha@orbite.test`. Pour créer un admin dans une autre base, inscris le compte depuis le site, puis exécute la commande suivante dans `backend`. Déconnecte-toi et reconnecte-toi.

   ```powershell
   npm.cmd run promote -- ton-adresse@example.com
   ```

6. Pour déboguer le lancement, consulte `.local/api.log`, `.local/vite.log` ou `.local/mongodb.log`. Le lanceur installe une base locale dédiée qui écoute sur le port 27027 en boucle locale. Les événements de démonstration sont fictifs.

### Démarrage manuel dans deux terminaux de VS Code

Après avoir démarré MongoDB local ou configuré Atlas, lance l’API et React dans deux terminaux ouverts à la racine du projet. Le fichier `backend/.env` doit contenir `MONGODB_URI`, `JWT_SECRET`, `CLIENT_ORIGIN` et `PORT`. Sur un nouveau poste, copie `backend/.env.example` vers `backend/.env`, puis génère une valeur pour `JWT_SECRET` avec `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"`.

**Terminal 1**

```powershell
cd backend
npm.cmd ci
npm.cmd run dev
```

**Terminal 2**

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

Si les services sont déjà lancés par le bouton Windows, ouvre directement le site. Pour redémarrer uniquement l’API d’Orbite après avoir édité son fichier `.env`, vérifie le processus qui écoute sur 5055 avant de l’arrêter. Avec le démarrage manuel, utilise simplement Ctrl+C dans le terminal de l’API puis relance la commande.

```powershell
$orbiteProcess = (Get-NetTCPConnection -LocalPort 5055 -State Listen).OwningProcess
Get-CimInstance Win32_Process -Filter "ProcessId=$orbiteProcess" | Select-Object ProcessId,CommandLine
```

## 2. Démonstration à reproduire

1. Ouvre **Événements**, sélectionne **Hackathon**, ouvre un événement et observe les places et les ateliers.
2. Inscris un compte membre depuis **Rejoindre le club**. Réserve une place puis vérifie **Mes inscriptions**. Actualise la page pour montrer la persistance Redux, puis annule la réservation.
3. Connecte-toi en admin. Dans **Administration → Événements**, crée un événement à venir, modifie-le, puis ouvre **Ateliers et inscrits**. Ajoute un atelier et consulte les participants après une réservation membre.
4. Dans **Administration → Cartes**, crée une carte pour le compte membre. Connecte-toi avec ce membre et ouvre **Ma carte**.
5. Pour démontrer les avis, réserve d’abord une place à un événement d’essai futur avec le compte membre. Avec l’admin, règle ensuite l’heure de l’événement dans le passé. Avec le membre, publie, modifie puis retire un avis.
6. Avec un membre, essayer d’ouvrir `/admin` redirige vers l’accueil. Le serveur vérifie aussi le rôle et répond **403** si ce membre tente une écriture réservée à l’admin via Postman.
7. **Assistant atelier** reprend l’exercice Gemini de la séance 9. Pour l’activer, ajoute `GROQ_API_KEY` dans `backend/.env` pour utiliser Groq (GPT-OSS 20B), ou `GEMINI_API_KEY` pour utiliser Gemini. Groq est prioritaire si les deux clés sont renseignées. Redémarre ensuite l’API. Il reçoit un sujet, propose un atelier en français, puis renvoie un titre, un résumé et trois étapes. Le modèle peut être configuré avec `GEMINI_MODEL`.

## 3. Passage à MongoDB Atlas dans Edge

1. Dans [MongoDB Atlas](https://cloud.mongodb.com/), ouvre le projet de ton choix. Crée un cluster **Free (M0)** s’il n’y en a pas dans ce projet.
2. Dans **Database & Network Access**, ouvre la section des utilisateurs de base de données. Crée un utilisateur dédié à l’application avec droits de lecture et d’écriture sur la base `club_orbite`. Ce compte sert à Express.
3. Dans la liste d’accès réseau, ajoute **ton IP actuelle** pour tester Atlas depuis le PC.
4. Sur le cluster, choisis **Connect → Drivers → Node.js**. Copie l’URI. Remplace les paramètres utilisateur et mot de passe par ceux de l’utilisateur MongoDB et ajoute `club_orbite` après le nom d’hôte, avant le `?`. Encode dans l’URI les caractères réservés du mot de passe, par exemple `@` devient `%40`.

   ```dotenv
   MONGODB_URI=mongodb+srv://UTILISATEUR:MOT_DE_PASSE@HOTE/club_orbite?retryWrites=true&w=majority
   ```

5. Remplace la ligne `MONGODB_URI` dans `backend/.env`. Redémarre l’API et vérifie [le diagnostic local](http://localhost:5055/api/health). La base Atlas est distincte. Pour la préparer, lance `npm.cmd run seed`, inscris un nouveau compte **Taha** avec un mot de passe propre à la version en ligne et promeus-le depuis `backend` avec `npm.cmd run promote -- ton-adresse@example.com`.

Documentation officielle [créer le cluster gratuit](https://www.mongodb.com/docs/atlas/tutorial/deploy-free-tier-cluster/) et [connecter un client](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/).

## 4. Mise en ligne demandée dans le cahier

### GitHub

Dans ton compte GitHub, crée un dépôt vide `club-orbite`. Dans un terminal VS Code ouvert à la racine sur le Bureau :

```powershell
git status --short
git log --oneline
git remote add origin https://github.com/TON-COMPTE/club-orbite.git
git push -u origin main
```

Le dossier Bureau contient l’historique Git. Les fichiers `.env` et `.local` sont exclus du dépôt. L’archive ZIP contient le code source pour le transfert.

### Render

1. Crée un **Web Service** et connecte le dépôt GitHub. Choisis **Node**, l’offre **Free** et `backend` comme **Root Directory**.
2. Commande de build `npm ci`. Commande de démarrage `npm start`. Health Check Path `/api/health`.
3. Ajoute `MONGODB_URI` avec l’URI Atlas et `JWT_SECRET` avec une nouvelle valeur aléatoire d’au moins 32 caractères. Configure `CLIENT_ORIGIN` avec le domaine HTTPS de Vercel dès qu’il est disponible, sans slash final.
4. Consulte **Connect → Outbound** dans Render. Ajoute ses plages CIDR dans Atlas, puis relance le déploiement et ouvre `https://ton-api.onrender.com/api/health`.
5. Pour activer l’assistant en ligne, ajoute `GROQ_API_KEY` ou `GEMINI_API_KEY` dans Render. Pour Gemini, configure si nécessaire `GEMINI_MODEL`.

Documentation officielle [créer un service](https://render.com/docs/your-first-deploy), [ajouter les variables](https://render.com/docs/configure-environment-variables) et [trouver les IP sortantes](https://render.com/docs/outbound-ip-addresses).

### Vercel

1. Importe le dépôt GitHub. Choisis **Vite**, **Root Directory** `frontend` et Node **24.x**. Le dossier de sortie est `dist`.
2. Ajoute `VITE_API_URL=https://ton-api.onrender.com/api` avant de déployer.
3. Récupère l’URL HTTPS de Vercel. Ajoute cette origine exacte dans `CLIENT_ORIGIN` sur Render et redéploie l’API. Si tu ajoutes plusieurs origines de test, sépare-les par des virgules.
4. Teste l’inscription, la connexion, la réservation et le rechargement direct d’une page comme `/evenements`. Le fichier `frontend/vercel.json` garantit le routage des URL React lors du rechargement.
5. Pour le rendu, joins le rapport PDF et les trois liens réels du dépôt GitHub, du front Vercel et du diagnostic Render. Le premier appel à un service Render gratuit peut être ralenti par le réveil du service.

Documentation officielle [Vite sur Vercel](https://vercel.com/docs/frameworks/frontend/vite) et [offre gratuite Render](https://render.com/docs/free).

## 5. Les fichiers à ouvrir dans VS Code pour l’oral

| Séance | Fichier à ouvrir | Ce qu’il faut savoir expliquer |
| --- | --- | --- |
| 1 | `backend/server.js` | Requête HTTP, réponse JSON, `GET /api/health`. |
| 2 | `backend/routes/eventRoutes.js`, `backend/controllers/eventController.js` | Le routeur aiguille, le contrôleur fait le travail. CRUD et statuts. |
| 3 | `backend/config/db.js`, `backend/models/Event.js` | Connexion avec `await`, schémas, ObjectId, `ref`, requêtes et `.populate()`. |
| 4 | `backend/controllers/authController.js`, `backend/middlewares/auth.js` | bcrypt, JWT, `protect`, `adminOnly`, identité lue depuis le jeton. |
| 5 | `frontend/src/pages/Events.jsx`, `frontend/src/components/UI.jsx`, `frontend/src/hooks/useResource.js` | JSX, props, listes, clés, `useState`, `useEffect`, états chargement et erreur. |
| 6 | `frontend/src/components/Theme.jsx`, `frontend/src/store/store.js`, `frontend/src/store/authSlice.js` | Context pour le thème, Redux Toolkit pour la session, `dispatch` et sélecteurs. |
| 7 | `frontend/src/main.jsx`, `frontend/src/api.js` | Routes imbriquées, `Outlet`, `useParams`, navigation, Axios et CORS. |
| 8 | `frontend/src/pages/Auth.jsx`, `frontend/src/components/ProtectedRoute.jsx`, `frontend/src/api.js` | Formulaire contrôlé, connexion, Bearer par intercepteur, session persistante, garde de route. |
| 9 | `backend/controllers/aiController.js`, `frontend/vercel.json` | Proxy JWT vers Gemini, réponse structurée et configuration du déploiement. |

### Modèle de données

| Modèle Mongoose | Contenu et relation |
| --- | --- |
| `Member` | Nom, e-mail, empreinte bcrypt, rôle et statut. |
| `MembershipCard` | Une carte par membre. L’index unique sur `member` impose le lien 1:1. |
| `Event` | Titre, description, catégorie, lieu, date, capacité, tableau `participants` d’ObjectId référençant `Member`. |
| `Workshop` | Programme d’atelier, durée, référence à l’événement. Lien 1:N. |
| `Review` | Note, commentaire, références à l’événement et au membre. Index unique sur la paire événement/membre. |

Un événement accueille N membres et un membre peut figurer dans N tableaux `participants`. L’itinéraire `GET /events/mine` retrouve ces événements en recherchant l’ObjectId du membre dans les tableaux. Une seule écriture MongoDB combine le test de capacité, la vérification du doublon et `$addToSet`, même si deux requêtes arrivent en même temps.

Archiver un événement le retire des listes et rend ses ateliers et avis inaccessibles par l’API. Désactiver un membre lui ferme les routes privées et conserve son historique, y compris ses réservations. La carte a un statut distinct de celui du compte.

### Parcours JWT à expliquer

1. Le formulaire React envoie l’e-mail et le mot de passe à `POST /auth/login`.
2. Le contrôleur récupère l’empreinte et utilise `bcrypt.compare`. Ensuite, il signe un JWT d’une heure contenant l’identifiant.
3. Redux enregistre le résultat. Lors des requêtes suivantes, l’intercepteur Axios ajoute `Authorization: Bearer ...`.
4. `protect` vérifie la signature et l’expiration du jeton, puis charge le membre actif. `adminOnly` consulte son rôle en base.
5. Le contrôleur exécute l’opération Mongoose. React reçoit la réponse et recharge les données concernées.

## 6. Vérifier avec Postman

URL de base locale `http://localhost:5055/api`. Dans **Authorization → Bearer Token**, colle le jeton de la réponse de connexion pour les routes privées. Dans **Body → raw → JSON**, envoie les champs attendus.

| Action | Méthode et chemin | Réponse attendue |
| --- | --- | --- |
| Connexion MongoDB | GET `/health` | 200 |
| Inscription | POST `/auth/register` avec `name`, `email`, `password` | 201, 409 si doublon |
| Connexion | POST `/auth/login` avec `email`, `password` | 200, 401 si identifiants incorrects |
| Profil | GET `/auth/me` | 200 ou 401 |
| Lire le programme | GET `/events` ou `/events/:id` | 200 ou 404 |
| Créer / modifier | POST `/events` ou PUT `/events/:id` avec `title`, `description`, `category`, `startsAt`, `location`, `capacity` | 201 / 200, 400 si champs invalides, 403 pour un membre |
| Archiver | DELETE `/events/:id` | 204 |
| Réserver / annuler | POST ou DELETE `/events/:id/registration` | 201 / 200, 409 si complet ou fermé |
| Ateliers | GET, POST `/events/:id/workshops`, PUT, DELETE `/events/:id/workshops/:itemId` | 200, 201 ou 204 |
| Membres | GET `/members`, PUT, DELETE `/members/:id` | 200 ou 204 |
| Cartes | GET, POST `/cards`, PUT, DELETE `/cards/:id`, GET `/cards/mine` | 200, 201 ou 204 |
| Avis | GET, POST `/events/:id/reviews`, PUT, DELETE `/events/:id/reviews/:itemId` | 200, 201 ou 204 |

`startsAt` utilise une date ISO, par exemple `2027-03-15T16:30:00.000Z`. Adapte la date à la démonstration et relève l’identifiant `_id` renvoyé par la création. Pour les ateliers, envoie `title`, `description`, `duration` en minutes. Pour les avis, envoie `rating` et `comment`. Pour les cartes, envoie l’identifiant `member` à la création, et `status` avec la valeur `active` ou `suspended` à la modification.
