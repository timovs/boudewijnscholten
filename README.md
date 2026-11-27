# Boudewijn Scholten — site and archive editor

The site builds three English pages. Archive and Listen both use the entries in
`content/archive.json`. The editor lives at `/admin/`.

## Deploy once

1. Create a GitHub repository for the site with a `main` branch. In
   `admin/config.yml`, change `YOUR-GITHUB-USERNAME/YOUR-REPOSITORY` to its actual
   GitHub owner and repository name. Commit the files in this folder at the root
   of that repository.
2. In Netlify, import the GitHub repository as a new project. The included
   `netlify.toml` sets the build command to `node build.mjs` and the publish
   directory to `public`. Use the `main` branch for production.
3. In GitHub, create an OAuth App. Set its homepage to the deployed site URL
   and its authorization callback URL to `https://api.netlify.com/auth/done`.
   Generate a client secret. In the Netlify project, open
   **Project configuration → Access & security → OAuth → Authentication
   providers**, install GitHub, and enter the client ID and secret there.
   Keep the secret in the provider settings.
4. Give Boudewijn write access to this site repository through its GitHub
   collaborator settings. Once he accepts, he can visit `/admin/` on the deployed
   site, sign in with his own GitHub account, and open **Site → Archive & Listen**.

## Add or edit credits

Use **Add entry** in Archive entries. Fill in the category, artist or company,
title and year, then add a credit or link if needed. A SoundCloud or YouTube URL
in the player field adds a player to Listen. Click **Publish**. The resulting
GitHub commit triggers a fresh Netlify deploy.

## Check the generated files locally

With Node.js 22 installed, run `node build.mjs` from the repository root.
Open `public/index.html` to check the public pages. The admin login requires a
deployed URL with GitHub authentication configured.
