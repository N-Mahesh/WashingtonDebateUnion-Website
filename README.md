# The Washington Debate Union site

Two courses, Lincoln-Douglas debate and extemp. Everything is plain web pages, so there's nothing to install. Double-click `index.html` to look at the site on your own computer.

## How it gets to wadebate.org

1. **This folder** holds the website's files.
2. **GitHub** keeps an online copy of the folder and remembers every change. The project is called `WashingtonDebateUnion-Website`, and it belongs to Nikhil's account (`N-Mahesh`).
3. **Netlify** watches that project. When the files on GitHub change, Netlify copies them to wadebate.org a few minutes later. If that doesn't happen, ask Nikhil to check the Deploys page in Netlify.

So to change the live site, you change the files, then send the change to GitHub with GitHub Desktop: write a short summary, press **Commit to main**, then **Push origin**. If GitHub Desktop shows **Pull origin** first, press that before you start, so you have everyone else's changes.

## What's in the folder

| | |
|---|---|
| `index.html`, `about.html`, `glossary.html` | The main pages |
| `ld/` and `extemp/` | One file for each lesson, article, practice set and quiz |
| `drills/` | The drill pages: sources, verbs, sources with verbs, and voices |
| `video/` | The videos, their captions (`.vtt`) and their cover pictures (`.jpg`) |
| `audio/` | The two recordings for "Listen and flow" |
| `assets/curriculum.js` | The table of contents. The menus and Next buttons are built from it. |
| `assets/site.css` | Colors, type and spacing |
| `assets/questions.js`, `assets/topics.js` | The extemp questions and LD topics that get drawn at random |
| `assets/drills-data.js` | Everything the drills use: news sources, verbs, the seven voices and the speeches to read out loud |
| `_redirects` | Sends links to the old pages to the new ones |
| `ld-101.html`, `extemp-101.html` and the others like them, `styles.css`, `script.js` | The old site. Nothing links to these pages anymore, and `_redirects` sends anyone who opens one to the new page. |

## Common jobs

**Fix a typo.** Open the page's file in any text editor, find the sentence, change it, save.

**Change a practice question.** Open the page in `ld/` or `extemp/`. The questions are listed near the bottom. `answer: 0` means the first option is right, `answer: 1` means the second, and so on. The site mixes up the order by itself, unless the question says `keep: true`.

**Add a page.** Copy a page of the same kind, give it a new name, and change what's in it, including the `data-page` near the top, which has to match the file's name. Then add a line for it in `assets/curriculum.js` where you want it to show up.

**Change the drills.** Open `assets/drills-data.js`. It has the list of news sources, the verbs with their example endings, the practice speeches, and the voice that goes with each passage. You can add to any of them.

**Add a video.** Put the `.mp4` in `video/`, copy a video page, and change the file names in it. If you don't have captions or a cover picture, delete those parts.

**Play a video from YouTube instead.** In `assets/curriculum.js`, find `YOUTUBE` at the bottom and paste the video's ID next to its name. The ID is the part after `watch?v=`. This is worth doing if the site gets popular: videos in the `video/` folder count toward Netlify's monthly traffic limit, and videos on YouTube don't. The downside is that a lot of schools block YouTube.

**Update the examples.** Some articles use real numbers from December 2026. They're marked with the date and have links to their sources. It's worth replacing them once a year. The rules come from the NSDA's 2026–27 manual and Washington's 2025–26 regulations, so check those each fall too.

## Credits

The typeface is Libre Franklin, which is free to use (`assets/fonts/LICENSE.txt`).
