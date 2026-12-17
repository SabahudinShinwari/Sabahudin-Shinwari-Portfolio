# Portfolio with a no-code dashboard

A fast portfolio website. You change everything from your own dashboard at `/admin`: text, photos, projects, certificates, colours and section order. No coding is needed after setup.

Built with Next.js, React, TypeScript and Tailwind CSS.

## Set up (about 20 minutes, once)

You need a free GitHub account and a free Vercel account. Sign in to Vercel with GitHub.

### 1. Put the files on GitHub
1. On GitHub, press **New repository**. Name it `portfolio`, then press **Create repository**.
2. Choose **uploading an existing file**.
3. Unzip this folder on your computer and open it. Select everything inside it and drag it into the GitHub page.
4. Press **Commit changes**.

`package.json` must be at the top level of the repository, not inside another folder.

### 2. Put the site online
1. On Vercel, press **Add New**, then **Project**, and import the `portfolio` repository.
2. Set the project name to your own name, such as `firstname-lastname`. This becomes your address: `firstname-lastname.vercel.app`.
3. Open **Environment Variables** and add:
   - Name: `ADMIN_PASSWORD`
   - Value: a new password with at least 12 characters. Do not use a password from another site.
4. Press **Deploy**.

### 3. Connect storage, so the dashboard can save
1. In your Vercel project, open **Storage**.
2. Press **Create Storage**, choose **Blob**, then **Continue**.
3. Set the access to **Public**. This matters: pictures do not show with Private.
4. Press **Create**.
5. Open **Deployments**, open the menu of the newest one and press **Redeploy**.

### 4. Use the dashboard
Open `your-address.vercel.app/admin` and sign in. Change something, press **Preview**, then **Publish**. The site updates straight away.

### 5. Appear on Google
Open **Google** in the dashboard and follow the steps there.

## Good to know

- **Undo a mistake:** open **Backup and history** and load an earlier version. The newest 15 are kept.
- **Forgot the password:** change `ADMIN_PASSWORD` in Vercel under Settings, Environment Variables, then redeploy.
- **Everything published is public.** Do not upload ID documents, passports or other people's contact details.
- **Free limits:** Vercel's free plan is for personal, non-commercial sites. Blob storage includes 1 GB. If you go over a free limit, storage pauses instead of charging you.

## Share this with someone else

Give them the blank template zip, not this one if it holds your details. They follow the same steps with their own GitHub and Vercel accounts. Their site, password and content are separate from yours.

## Run it on your own computer (optional)

Install Node.js 20.9 or newer, then in this folder:

```
npm install
npm run dev
```

Open http://localhost:3000. For the dashboard, copy `.env.example` to `.env.local` and set `ADMIN_PASSWORD`. Changes made here are saved in the `.data` folder and do not affect the live site.

## Where things are

| Folder | What is inside |
| --- | --- |
| `app` | Pages and the dashboard's server code |
| `components/site` | The public website |
| `components/admin` | The dashboard |
| `lib` | Content rules, storage, sign-in and the K-Means code |
| `content` | The content the site starts with |
