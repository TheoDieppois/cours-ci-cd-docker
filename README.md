# TP 3 - Docker, branches et pipeline complet

## Objectif

- Remplacer le stockage fichier JSON par une **base de donnees PostgreSQL** avec **Docker Compose**
- Mettre en place un **workflow Git avec des branches** (feature branch, pull request, merge)
- Avoir un pipeline CI/CD complet : **Lint → Test → Build → Deploy**
- Faire une modification, ouvrir une PR, merger et voir le deploiement automatique

## Ce qui change par rapport au TP 2

- Le backend utilise maintenant **PostgreSQL** au lieu d'un fichier JSON
- Un fichier `docker-compose.yml` est fourni pour lancer la base de donnees
- Le fichier `.env` contient la connexion a la base

## Docker : les bases

Docker permet de lancer des services (base de donnees, etc.) dans des conteneurs isoles.

### Commandes utiles

```bash
# Lancer les services en arriere-plan
docker compose up -d

# Voir les conteneurs en cours
docker compose ps

# Voir les logs de la base
docker compose logs db

# Arreter les services
docker compose down

# Arreter et supprimer les donnees
docker compose down -v
```

### Le fichier docker-compose.yml

Le fichier fourni lance un conteneur PostgreSQL avec :

- Utilisateur : `admin`
- Mot de passe : `admin_password`
- Base de donnees : `cours_cicd`
- Port : `5432`

La base est persistante grace a un **volume** Docker (les donnees survivent a un redemarrage du conteneur).

## Lancer en local

```bash
# 1. Lancer la base de donnees
docker compose up -d

# 2. Backend
cd back
cp .env.example .env
npm install
npm start

# 3. Frontend
cd front
npm install
npm run dev
```

## Etapes du TP

### 1. Mettre a jour vos repositories

Remplacez le code de vos deux repositories (front et back) avec le nouveau code fourni.

Pour le backend, ajoutez aussi le `docker-compose.yml` et le `.env.example`.

### 2. Installer Docker sur le serveur

Connectez-vous en SSH et installez Docker :

```bash
# Ajouter la cle GPG officielle de Docker
sudo apt update
sudo apt install ca-certificates curl -y
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

# Ajouter le repository Docker
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Installer Docker
sudo apt update
sudo apt install docker-ce docker-ce-cli containerd.io docker-compose-plugin -y

# Permettre d'utiliser docker sans sudo
sudo usermod -aG docker $USER
# Se deconnecter et reconnecter en SSH pour que le groupe prenne effet

# Verifier que Docker fonctionne
docker --version
docker compose version
```

### 3. Lancer la base de donnees sur le serveur

```bash
cd ~/votre-repo-back
docker compose up -d
```

Verifiez que le conteneur tourne avec `docker compose ps`.

### 4. Configurer et lancer le backend

- Creez le fichier `.env` a partir de `.env.example`
- Installez les dependances
- Lancez avec PM2
- Verifiez que l'API repond et que la table `tasks` a ete creee automatiquement

### 5. Build et deployer le frontend

Meme chose que le TP 1 : build le frontend et configurez Nginx.

### 6. Workflow Git : faire une modification via une PR

Maintenant que tout fonctionne, on va suivre un vrai workflow Git.

**a) Creer une branche feature**

```bash
git checkout -b feature/update-ui
```

**b) Faire une modification**

Par exemple, changez la couleur de fond ou le titre de l'application dans le frontend :

- Modifiez le `background-color` dans `App.css`
- Ou changez le titre `<h1>Mes Taches</h1>` dans `App.jsx`

**c) Commit et push**

```bash
git add .
git commit -m "feat: change background color"
git push origin feature/update-ui
```

**d) Ouvrir une Pull Request**

- Allez sur GitHub
- Ouvrez une PR de `feature/update-ui` vers `main`
- Verifiez que le pipeline **Lint → Test → Build** se lance automatiquement
- Le job **Deploy ne doit PAS se lancer** (c'est une PR, pas un push sur main)

**e) Merger la PR**

- Une fois le pipeline vert, mergez la PR sur GitHub
- Verifiez que le pipeline complet se relance, **cette fois avec le Deploy**
- Allez sur votre site et verifiez que la modification est en ligne

### 7. Verifier

- [ ] La base PostgreSQL tourne via Docker Compose
- [ ] L'API se connecte a la base et les taches persistent
- [ ] Le pipeline Lint → Test → Build se lance sur une PR
- [ ] Le Deploy ne se lance PAS sur une PR
- [ ] Apres un merge sur main, le Deploy se lance et le site est mis a jour

## Indices

- `docker compose up -d` lance les conteneurs en arriere-plan
- Le `.env` ne doit jamais etre commit (il est dans le `.gitignore`)
- Sur le serveur, creez le `.env` manuellement une seule fois
- `git checkout -b nom-branche` cree et bascule sur une nouvelle branche

## Pour aller plus loin

- Protegez la branche `main` sur GitHub (Settings > Branches > Branch protection rules)
- Exigez que le pipeline soit vert avant de pouvoir merger
- Ajoutez une regle de review obligatoire sur les PRs
