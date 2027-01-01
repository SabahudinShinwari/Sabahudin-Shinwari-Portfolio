# 🌐 Sabahudin Shinwari Portfolio

My personal portfolio, with a dashboard for updating it without code and a K-Means clustering demo that runs in the browser.

**[View the live site](https://sabahudin-shinwari.vercel.app)**

## Contents

- [Screenshots](#screenshots)
- [Features](#features)
- [Built with](#built-with)
- [How it works](#how-it-works)
- [Project structure](#project-structure)
- [Run it locally](#run-it-locally)

![Portfolio preview](portfolio-screenshot.png)


## Screenshots

| Projects | K-Means demo |
| --- | --- |
| ![Projects](screenshot-projects.png) | ![K-Means demo](screenshot-kmeans-demo.png) |

**Mobile view**

<img src="screenshot-mobile.png" width="260" alt="Mobile view">

## Features

- **Live K-Means demo:** choose the number of groups, watch the centres move, and compare results with an elbow chart and silhouette score. The algorithm is written in TypeScript without a machine learning library.
- **No-code dashboard:** add, edit, hide and reorder content, upload images and PDFs, preview changes, and restore any of the last 15 versions.
- **Project pages:** every project has its own page.
- **Motion:** a short loading screen, an animated laptop drawing, light text, parts that come in as you scroll, and a small shake on hover. It all stops for visitors who ask their device for less motion.
- **Search ready:** sitemap, page descriptions and structured profile data.
- **Accessible design:** dark and light modes, mobile layout, keyboard support and reduced motion.

## Built with

| Area | Tools |
| --- | --- |
| Front end | Next.js, React, TypeScript, Tailwind CSS |
| Content checks | Zod |
| Storage | Vercel Blob |
| Hosting | Vercel |

## How it works

1. The dashboard checks each change and saves it as a new version in Vercel Blob.
2. Publishing clears the cached pages, so visitors see the update straight away.
3. The dashboard is protected by a password and a signed session cookie.

## Project structure

| Folder | What is inside |
| --- | --- |
| `app` | Pages and server routes |
| `components/site` | Public website |
| `components/admin` | Dashboard |
| `lib` | Content rules, storage, sign-in and K-Means |
| `content` | Starting content |

## Run it locally

You need Node.js 20.9 or newer.

```bash
git clone https://github.com/SabahudinShinwari/Sabahudin-Shinwari-Portfolio.git
cd Sabahudin-Shinwari-Portfolio
npm install
npm run dev
```

Open http://localhost:3000. To use the dashboard at `/admin`, copy `.env.example` to `.env.local` and set `ADMIN_PASSWORD` to at least 12 characters.

## Deploy your own

1. Import the repository into Vercel and add the `ADMIN_PASSWORD` environment variable.
2. Create a Vercel Blob store with **Public** access and connect it to the project.
3. Redeploy, then sign in at `/admin` and replace the content with your own.



## Contact

**Sabahudin Shinwari**, Computer Science student majoring in Data Science

- Website: https://sabahudin-shinwari.vercel.app
- LinkedIn: https://www.linkedin.com/in/sabahudinshinwari
- Email: sabahudinshinwari@gmail.com
## Author

Sabahudin Shinwari, Computer Science (Data Science) student at Albukhary International University, Malaysia.

- Portfolio: https://sabahudin-shinwari.vercel.app
- GitHub: https://github.com/SabahudinShinwari
