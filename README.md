# Kanika Kapoor Live in Concert · Personalised Invitation Website

A static website (HTML, CSS and JavaScript). There is no server code to run, so it works on any web host.

```
concert-invitation/
  index.html            ← the invitation
  invite.html           ← identical copy, so /invite.html?to=... links also work
  style.css
  script.js             ← behaviour (no need to edit)
  config.js             ← EDIT THIS: text, links, asset paths, RSVP URL
  assets/
    images/   kanika-*.jpg, dj-sazi-*.jpg, concert-poster.jpg, reel posters, og-share.jpg
    videos/   kanika-reel.mp4, dj-sazi-reel.mp4   (compressed 720p, web-optimised)
    audio/    concert-theme.mp3
    logos/    ojas-occasion-logo.png, treat-n-greet-logo.png, partner-*.png
    fonts/    (optional self-hosted fonts)
  backend/
    google-apps-script.gs   ← RSVP storage (Google Sheet)
  tools/
    link-generator.html     ← make personalised links in bulk
```

---

## 1. Personalised links

Add `?to=` and the guest's name to the address:

```
https://yourdomain.com/?to=Mr%20Piyush
https://yourdomain.com/invite.html?to=Ms%20Neha
https://yourdomain.com/?to=Dr.%20Ritu%20Sharma%20%26%20Family
```

- Spaces can be `%20` or `+`. Special characters (`&`, `.`, Hindi script and so on) all work when encoded.
- Without a name, the page shows **"You're Invited!"**.
- The name is cleaned and shown as plain text only, so anything typed into a link (HTML, scripts) cannot run.
- The name appears on the opening envelope screen, the hero, the personal letter, the RSVP card, the confirmation message, the footer and the browser tab title.

### Making links for many guests
Open `tools/link-generator.html` in any browser (straight from your computer, or at `yourdomain.com/tools/link-generator.html`):

1. Enter your live site address.
2. Paste the guest names, one per line. You can copy a whole column from Excel.
3. Click **Generate links**. Each guest gets **Copy**, **Open** and **WhatsApp** buttons, and you can download everything as a CSV.

The generator runs entirely in your browser and never sends names anywhere. If you prefer not to publish it, delete the `tools` folder before uploading.

In Excel or Google Sheets you can also do this with a formula. With names in column A:
`="https://yourdomain.com/?to="&ENCODEURL(A2)`

---

## 2. RSVP setup (Google Sheet, free, about 5 minutes)

Until you do this, the RSVP buttons run in **preview mode**. The guest still sees the confirmation, but with a clear note that the response was **not recorded**.

1. Create a Google Sheet, for example "Kanika Kapoor Concert RSVPs".
2. In the sheet, open **Extensions → Apps Script**. Replace the code with the contents of `backend/google-apps-script.gs` and save.
3. Choose **Deploy → New deployment → Web app**, with *Execute as:* **Me** and *Who has access:* **Anyone**. Click **Deploy** and allow the permissions Google asks for.
4. Copy the **Web app URL** (it ends in `/exec`) and paste it into `config.js`:
   ```js
   rsvp: { endpoint: "https://script.google.com/macros/s/XXXX/exec" }
   ```
5. Upload `config.js` again. Open an invitation link, press **Yes, I'll Be There**, and a row should appear in the **RSVPs** tab.

Each row records the time (IST), the guest's name, Attending / Not attending, the name in the link, the full link and the device.

If saving fails (for example, no internet connection), the guest sees an error and can try again. The page never claims a response was saved unless Google confirms it. A guest's last answer is also remembered on their device, so a returning guest sees their confirmation and can change it.

---

## 3. Deploying to your own domain

Upload **the whole `concert-invitation` folder's contents** (not the folder itself) so that `index.html` sits at the top level of your site.

**Option A: Netlify (easiest)**
Go to app.netlify.com → *Add new site → Deploy manually*, then drag the folder in. To use your own domain: *Domain settings → Add custom domain*, then add the DNS record Netlify shows you at your domain registrar. HTTPS is set up automatically.

**Option B: cPanel / shared hosting (GoDaddy, Hostinger, BigRock and similar)**
Open *File Manager* → `public_html` (or a subfolder such as `public_html/invite`). Upload a zip of the contents and *Extract* it. Your link becomes `https://yourdomain.com/` or `https://yourdomain.com/invite/`.

**Option C: Vercel / GitHub Pages / Cloudflare Pages**
Push the folder to a repository and import it. No build step is needed.

**After deploying:**
1. In `index.html` **and** `invite.html`, replace `YOUR-DOMAIN.com` in the `og:` and `twitter:` tags with your real domain. WhatsApp and Facebook link previews only work with full addresses.
2. Check a preview: paste a link into a WhatsApp chat with yourself. WhatsApp caches previews, so test with a fresh link such as `?to=Test1`.
3. Use **HTTPS**. Browsers restrict media and maps on plain HTTP.

---

## 4. Replacing assets

Put the new file in the right `assets/` subfolder and change its path in `config.js`. Nothing else needs to change.

| What | Key in `config.js` | Notes |
|---|---|---|
| Hero photo | `assets.kanika.hero` | Portrait; the face should be near the top |
| Kanika slideshow | `assets.kanika.gallery` | Any number of photos, 4:5 portrait works best |
| DJ Sazi slideshow | `assets.djSazi.gallery` | Same as above |
| Wide stage photo | `assets.kanika.live` | Landscape |
| Poster | `assets.poster` | 4:5 |
| Videos | `assets.videos.*` | Vertical 9:16 MP4 (H.264). Add more entries for extra videos |
| Music | `assets.audio.theme` | MP3 |
| Instagram links | `instagram.kanika`, `instagram.djSazi` | Handle text and URL |
| Slideshow speed | `slideshow.intervalMs` | Milliseconds per photo (now 3700) |
| Logos | `assets.logos.*`, `assets.partners` | PNG; shown at natural proportions, never stretched |

- **Missing files never break the page.** A missing image shows a labelled gold placeholder, a missing video shows a placeholder, and if the music file is missing the music button hides itself.
- **Logos:** the two organiser logos and four partner logos were **cropped from the composite images you sent**. For the sharpest result, replace them with the original logo files (transparent PNG or SVG) using the same file names.
- **Large videos:** compress before uploading, aiming for under about 15 MB. With ffmpeg:
  `ffmpeg -i input.mp4 -vf scale=720:-2 -c:v libx264 -crf 26 -preset veryfast -c:a aac -b:a 128k -movflags +faststart output.mp4`

---

## 5. How the page behaves

- **Opening screen:** spotlight beams, gold dust, the guest's name and a wax-sealed envelope. **Open Your Invitation** opens the flap, slides out the ticket and reveals the invitation.
- **Music** starts on that click, which browsers allow because it follows a real tap or click. It never autoplays before the guest interacts. The floating control offers play/pause and volume. Music pauses when the tab is hidden and resumes when the guest returns. *(iPhones ignore volume sliders by design; guests there use the phone's volume buttons.)*
- **Videos** load only when scrolled near, play **muted** while on screen, and pause when off screen. Tapping the speaker icon turns on that video's sound, mutes the other video and pauses the background music. Muting it again resumes the music.
- **Map** loads only when the guest scrolls to it. **Get Directions** opens the Google link you shared. **Add to Calendar** downloads an all-day calendar entry for 15 Jan 2027.
- Respects the phone's **Reduce Motion** setting; animations are toned down for guests who use it.

## 6. Testing done

Tested in Chromium at desktop (1440 px) and mobile (390 px) sizes:
- Names `Mr Piyush`, `Ms Neha`, `Dr. Ritu Sharma & Family`, Hindi script (`श्री राम`), double-encoded `Mr%2520Amit`, a broken encoding, and an HTML/script injection attempt. The injection showed as harmless plain text and no script ran.
- No horizontal scrolling at either size.
- Music starts only after the click; volume fades in; the music pauses when a video's sound is turned on and resumes when it is muted.
- Videos autoplay muted when in view; the play/pause and sound buttons work.
- RSVP Yes/No, the confirmation message, the preview-mode notice and "change my response".
- All assets blocked at once: no JavaScript errors, placeholders shown, and the music button hidden.

Not testable here: the live Google map and Google Fonts (the test environment has no internet), and saving to a real Google Sheet (which needs your Apps Script URL). Please check these once the site is deployed.

## 7. Text to edit

- Event wording is in `index.html` and is easy to find by searching for the text.
- An optional time line (for example "Gates open 6:00 PM") can be set in `config.js` as `event.timeNote`.
- The artist descriptions in the Artists section are short, general lines. Replace them with approved bios if you have them.
