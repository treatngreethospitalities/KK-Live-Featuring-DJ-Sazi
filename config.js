/* =====================================================================
   INVITATION CONFIGURATION
   ---------------------------------------------------------------------
   Edit ONLY this file to change text, links, RSVP storage or any
   image / video / audio / logo path. The main code in script.js reads
   everything from here.

   - Paths are relative to index.html.
   - To swap an asset: drop the new file into /assets/... and change
     the path below. Keep the same aspect ratio where noted.
   - Any path that is missing or fails to load shows an elegant
     placeholder instead of breaking the page.
   ===================================================================== */
window.INVITE_CONFIG = {

  /* ---------- Event details ---------- */
  event: {
    artist: "Kanika Kapoor",
    title: "Kanika Kapoor Live in Concert",
    openingAct: "DJ Sazi",
    dateISO: "2027-01-15",                       // used for the calendar file
    dateLabel: "Friday Night\n15 January",   // \n = new line
    dateShort: "15 January 2027",
    venueName: "India Expo Centre & Mart",
    venueArea: "Greater Noida, Uttar Pradesh",
    city: "Delhi NCR",
    organiser: "Treat N Greet Hospitalities Pvt. Ltd.",
    associate: "Ojas Occasion",
    // Optional – leave "" to hide. e.g. "Gates open 6:00 PM"
    timeNote: "Starts from 5 PM onwards"
  },

  /* ---------- Instagram (artist sections) ---------- */
  instagram: {
    kanika: { handle: "@kanik4kapoor", url: "https://www.instagram.com/kanik4kapoor/" },
    djSazi: { handle: "@djsazii",      url: "https://www.instagram.com/djsazii/" },
    organiser: { handle: "@treatngreethospitalitiespvtltd", url: "https://www.instagram.com/treatngreethospitalitiespvtltd/" },
    associate: { handle: "@ojasoccasion", url: "https://www.instagram.com/ojasoccasion/" }
  },

  /* ---------- Slideshow ---------- */
  slideshow: {
    intervalMs: 3700      // time each photo stays on screen (was 4200)
  },

  /* ---------- Venue / map ---------- */
  venue: {
    // "Get Directions" button – the Google link you shared
    directionsUrl: "https://share.google/woKHWkds4NLS7ncdj",
    // Text used for the embedded map
    mapQuery: "India Expo Centre & Mart, Knowledge Park II, Greater Noida"
  },

  /* ---------- Asset paths ---------- */
  assets: {
    poster: "assets/images/concert-poster.jpg",
    banner: "assets/images/concert-banner.jpg",     // full-width landscape banner (1200 × 628)

    // Opening screen: artist photos on each side of the envelope
    intro: {
      left:  "assets/images/dj-sazi-1.jpg",
      right: "assets/images/kanika-black-1.jpg"
    },

    kanika: {
      hero: "assets/images/kanika-black-2.jpg",      // opening hero (portrait)
      live: "assets/images/kanika-live.jpg",         // wide stage shot
      gallery: [                                     // artist section slideshow
        "assets/images/kanika-black-1.jpg",
        "assets/images/kanika-gold.jpg",
        "assets/images/kanika-blue.jpg",
        "assets/images/kanika-black-2.jpg"
      ]
    },

    djSazi: {
      gallery: [
        "assets/images/dj-sazi-1.jpg",
        "assets/images/dj-sazi-7.jpg",
        "assets/images/dj-sazi-6.jpg",
        "assets/images/dj-sazi-2.jpg",
        "assets/images/dj-sazi-3.jpg",
        "assets/images/dj-sazi-4.jpg",
        "assets/images/dj-sazi-5.jpg"
      ]
    },

    videos: {
      kanika: { src: "assets/videos/kanika-reel.mp4",  poster: "assets/images/kanika-reel-poster.jpg",  label: "Kanika Kapoor" },
      djSazi: { src: "assets/videos/dj-sazi-reel.mp4", poster: "assets/images/dj-sazi-reel-poster.jpg", label: "DJ Sazi" }
      // To add an event promo video later, add another entry here, e.g.
      // promo: { src: "assets/videos/event-promo.mp4", poster: "assets/images/event-promo-poster.jpg", label: "The Night" }
    },

    audio: {
      theme: "assets/audio/concert-theme.mp3"
    },

    logos: {
      organiser: "assets/logos/treat-n-greet-logo.png",
      associate: "assets/logos/ojas-occasion-logo.png"
    },

    // Partner strip in the footer. Remove the array entries to hide.
    partners: [
      { label: "Beverage Partner",   name: "Kingfisher Ultra Premium Soda", logo: "assets/logos/partner-kingfisher-ultra.png" },
      { label: "Finance Partner",    name: "Omkaar Finmax Pvt. Ltd.",       logo: "assets/logos/partner-omkaar-finmax.png" },
      { label: "Education Partner",  name: "Ducat School of AI",            logo: "assets/logos/partner-ducat.png" },
      { label: "Fashion Partner",    name: "Ptraani by Nupur",              logo: "assets/logos/partner-ptraani.png" },
      { label: "Healthcare Partner", name: "SPES Super Specialty Hospital", logo: "assets/logos/partner-spes-hospital.png" },
      { label: "Radio Partner",      name: "Red FM 93.5",                   logo: "assets/logos/partner-red-fm.png" }
    ]
  },

  /* ---------- RSVP storage ----------
     Paste your Google Apps Script Web App URL here (see README,
     "RSVP setup"). While this is empty the page runs in PREVIEW
     mode and clearly tells the guest that nothing was recorded. */
  rsvp: {
    endpoint: "https://script.google.com/macros/s/AKfycbxsWD7Yg03DsS_GGAzCvQorbPWPnV1KnmhIZI5dbH-vO8jHE4dKZ80J2ucsipaRLB6K/exec"
  },

  /* ---------- Music ---------- */
  music: {
    volume: 0.6       // 0 – 1 starting volume
  }
};
