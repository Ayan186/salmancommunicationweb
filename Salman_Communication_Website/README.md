# Salman Communication - Public Link Page

Upload this whole folder to a host (Netlify, Vercel, Firebase Hosting, GitHub Pages).
This is the page you put in your Instagram / TikTok / Facebook bio.

- It records visits + clicks into your Firebase project (Firestore events).
- It contains NO admin code and NO email - visitors can only add events.
- Add this site domain in Firebase: Authentication -> Settings -> Authorized domains.
- To stop counting YOUR OWN visits: open your page once on each of your devices with ?notrack=1
  at the end (example: https://yoursite.com/?notrack=1). To count again use ?track=1.
