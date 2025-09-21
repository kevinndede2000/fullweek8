# Kochieng Multipage Website

A responsive multipage site built with HTML5, CSS, and vanilla JavaScript — including a fun motivational game!

## Live Site

[Kochieng Live](https://kevinndede2000.github.io/fullweek8/)

## Pages

- **Home** — Welcome page  
- **About** — About Kochieng  
- **Services** — What Kochieng offers  
- **Game** — Motivational game with difficulty modes, scoring & high score tracking  
- **Contact** — Get in touch

## Project Structure

fullweek8/
│
├─ index.html
├─ about.html
├─ services.html
├─ game.html
├─ contact.html
├─ assets/
│ ├─ css/
│ │ ├─ styles.css
│ │ └─ game.css
│ ├─ js/
│ │ └─ script.js
│ └─ images/
│ └─ (site images)
└─ README.md

bash
Copy code

## Features

- Mobile-first responsive design  
- Semantic HTML structure with consistent header & footer across pages  
- Interactive game with three difficulty modes: *Simple*, *Average*, *Difficult*  
- Score + high score saved via `localStorage`  
- Navigation toggle for mobile  
- Contact form validation to ensure name & email are filled  

## How to Run Locally

```bash
# Clone the repository
git clone https://github.com/kevinndede2000/fullweek8.git

cd fullweek8

# Open index.html in browser, or run simple static server:
# Using Python:
python -m http.server 8000
# Or using Node.js:
npx http-server .
Then navigate to http://localhost:8000 (or whatever port your server uses) to view the site.

Deployment
This site is hosted using GitHub Pages.
The main (or master) branch is used, with site served from the /fullweek8/ repository folder.
Any changes pushed to this branch update the live site after a few minutes.

Technical Details
CSS is organized into general styles (styles.css) and game-specific styles (game.css).

All JavaScript is in one file (script.js): handles navigation toggle, footer year, contact form validation, and the full game loop & logic.

Game logic includes keyboard input, obstacle spawning, score tracking, and saving high score in browser storage.

To Improve / Future Enhancements
Add custom graphics and sound effects to the game

Implement backend for contact form to send emails

Add user accounts to persist high scores across devices

Improve accessibility (ARIA labels, contrast, keyboard-only navigation)

Add a “Leaderboard” page to display high scores from all players

License
MIT © kochieng

yaml
Copy code

---

If you want, I can also generate a PDF version of this README or add badges (build status, etc.) to it. Do you want that?
::contentReference[oaicite:0]{index=0}

