// UI text in English, Kannada and Hindi. Bird content comes from the database in all three.
// Have a native speaker review Kannada/Hindi before public use.
window.I18N = {
  en: {
    app_title: "Ranganathittu Bird Sanctuary", app_sub: "AI Bird Identification System",
    nav_home: "Home", nav_explore: "Explore Birds", nav_sound: "Identify by Sound", nav_photo: "Identify by Photo",
    nav_library: "Bird Sounds", nav_quiz: "Quiz", nav_more: "More", nav_favs: "Favourites", nav_recent: "Recently Identified",
    nav_visit: "Visitor Info", nav_about: "About", nav_contact: "Contact", nav_qr: "QR Code",
    hero_intro: "Hear a bird but can't see it? Record its call or snap a photo — on-device AI suggests which of the sanctuary's birds it is.",
    btn_explore: "Explore Birds", btn_sound: "Identify Bird by Sound", btn_photo: "Identify Bird by Photo", btn_library: "Bird Sounds Library",
    featured: "Birds of Ranganathittu", qr_section: "Open on your phone", qr_section_text: "Scan this code with a phone on the same Wi-Fi network.",
    search_ph: "Search by English, Kannada, Hindi or scientific name…", all: "All",
    cat_storks: "Storks", cat_pelicans: "Pelicans", cat_ibises: "Ibises & Spoonbills", cat_cormorants: "Cormorants & Darters",
    cat_herons: "Herons & Egrets", cat_terns: "Terns", cat_kingfishers: "Kingfishers", cat_waders: "Lapwings", cat_cuckoos: "Cuckoos",
    no_results: "No birds found.",
    sound_title: "Identify a bird by its call", sound_help: "Hold the phone towards the bird, stay quiet, and record 5–15 seconds. Less wind and talking = better results.",
    start_rec: "Start Recording", stop_rec: "Stop Recording", play_rec: "Play Recording", analyse: "Identify Bird", upload_audio: "Upload audio file",
    recording: "Recording…", rec_ready: "Recording ready", at_sanctuary: "I am at / near Ranganathittu (filter to local species)",
    mic_denied: "Microphone permission was denied. Allow microphone access in your browser settings, or upload an audio file instead.",
    mic_insecure: "Your browser only allows the microphone on secure (https) pages. On a phone, open the app using the https link (run: python run.py --https), or upload an audio file.",
    analysing: "Analysing with AI…", photo_title: "Identify a bird from a photo", photo_help: "Use a clear photo where the bird fills a good part of the picture.",
    upload_image: "Upload Image", take_photo: "Take Photo", use_camera: "Open Camera", capture: "Capture", close_camera: "Close",
    results: "Identification results", top_match: "Best match", other_matches: "Other possible matches",
    conf: "AI confidence", likely: "Likely", possible: "Possible", unlikely: "Low confidence",
    estimate_note: "This is an AI estimate, not a verified identification. Please confirm with a guide or field book.",
    no_match: "No bird could be identified in this recording. Try again closer to the bird, with less background noise.",
    uncertain: "The AI is not sure. Here are the closest possibilities — try another recording or photo for a better result.",
    too_short: "The recording is too short. Please record at least 3 seconds.", silent: "The recording seems silent. Check the microphone and try again.",
    no_bird: "No bird detected in this photo. It looks like: ", bad_image: "This file could not be opened as an image.",
    noise_detected: "Also heard (not birds): ", not_in_db: "Not yet in the sanctuary database",
    engine: "Model", learn_more: "Learn More", share: "Share", copied: "Link copied!", save_fav: "Add to favourites", remove_fav: "Remove favourite",
    english: "English", kannada: "Kannada", hindi: "Hindi", sci_name: "Scientific name",
    characteristics: "Physical features", habitat: "Habitat", food: "Food habits", migration: "Migration", distribution: "Geographical distribution",
    facts: "Interesting fact", conservation: "Conservation status (IUCN)", vocal: "Vocal sound", call: "Bird call",
    no_audio: "No verified recording available yet.", not_birdnet: "This species is not in the BirdNET sound model, so it cannot be identified by sound.",
    photo_credit: "Photo", audio_credit: "Recording", license: "Licence", source: "source",
    cs_LC: "Least Concern", cs_NT: "Near Threatened", cs_VU: "Vulnerable", cs_EN: "Endangered", cs_CR: "Critically Endangered",
    lib_title: "Bird Sounds Library", lib_help: "Tap play to listen. Tick two or more birds to compare their calls side by side.",
    compare: "Compare selected", compare_clear: "Clear", compare_title: "Compare calls",
    favs_empty: "No favourites yet. Tap ♥ on any bird.", recent_empty: "Nothing identified yet.", clear_history: "Clear history",
    quiz_title: "Bird Quiz", quiz_q_photo: "Which bird is this?", quiz_q_sci: "Which bird has the scientific name", quiz_q_fact: "Which bird is this fact about?",
    quiz_next: "Next question", quiz_score: "Score", quiz_restart: "Play again", correct: "Correct!", wrong: "Not quite — it was",
    qr_title: "QR Code Access", qr_link: "Link for phones", qr_download: "Download QR", qr_scan: "Scan a QR code", qr_stop: "Stop scanner",
    qr_found: "QR code found:", qr_open: "Open link", qr_https_note: "Phones need the https link to use the microphone and camera. Start the app with: python run.py --https",
    copy_link: "Copy link", share_link: "Share link",
    contact_title: "Contact & Feedback", name: "Name", email: "Email (optional)", message: "Message", send: "Send", sent: "Thank you! Your message has been saved.",
    model_status: "AI engine status", ready: "Ready", not_ready: "Not available",
    loading: "Loading…", error: "Something went wrong", server_down: "Cannot reach the app server. Is run.py still running?",
    privacy: "Privacy: recordings and photos are analysed on this computer and deleted immediately. Nothing is uploaded to the internet or stored.",
    heard_at: "identified", via_sound: "by sound", via_photo: "by photo"
  },
  kn: {
    app_title: "ರಂಗನತಿಟ್ಟು ಪಕ್ಷಿಧಾಮ", app_sub: "AI ಪಕ್ಷಿ ಗುರುತಿಸುವಿಕೆ ವ್ಯವಸ್ಥೆ",
    nav_home: "ಮುಖಪುಟ", nav_explore: "ಪಕ್ಷಿಗಳನ್ನು ನೋಡಿ", nav_sound: "ಧ್ವನಿಯಿಂದ ಗುರುತಿಸಿ", nav_photo: "ಫೋಟೋದಿಂದ ಗುರುತಿಸಿ",
    nav_library: "ಪಕ್ಷಿ ಧ್ವನಿಗಳು", nav_quiz: "ರಸಪ್ರಶ್ನೆ", nav_more: "ಇನ್ನಷ್ಟು", nav_favs: "ಮೆಚ್ಚಿನವು", nav_recent: "ಇತ್ತೀಚೆಗೆ ಗುರುತಿಸಿದವು",
    nav_visit: "ಸಂದರ್ಶಕರ ಮಾಹಿತಿ", nav_about: "ಬಗ್ಗೆ", nav_contact: "ಸಂಪರ್ಕ", nav_qr: "QR ಕೋಡ್",
    hero_intro: "ಪಕ್ಷಿಯ ಕೂಗು ಕೇಳುತ್ತಿದೆ ಆದರೆ ಕಾಣುತ್ತಿಲ್ಲವೇ? ಅದರ ಧ್ವನಿಯನ್ನು ರೆಕಾರ್ಡ್ ಮಾಡಿ ಅಥವಾ ಫೋಟೋ ತೆಗೆಯಿರಿ — AI ಅದು ಯಾವ ಪಕ್ಷಿ ಇರಬಹುದು ಎಂದು ಸೂಚಿಸುತ್ತದೆ.",
    btn_explore: "ಪಕ್ಷಿಗಳನ್ನು ನೋಡಿ", btn_sound: "ಧ್ವನಿಯಿಂದ ಪಕ್ಷಿ ಗುರುತಿಸಿ", btn_photo: "ಫೋಟೋದಿಂದ ಪಕ್ಷಿ ಗುರುತಿಸಿ", btn_library: "ಪಕ್ಷಿ ಧ್ವನಿ ಗ್ರಂಥಾಲಯ",
    featured: "ರಂಗನತಿಟ್ಟುವಿನ ಪಕ್ಷಿಗಳು", qr_section: "ನಿಮ್ಮ ಫೋನ್‌ನಲ್ಲಿ ತೆರೆಯಿರಿ", qr_section_text: "ಅದೇ Wi-Fi ಜಾಲದಲ್ಲಿರುವ ಫೋನ್‌ನಿಂದ ಈ ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ.",
    search_ph: "ಇಂಗ್ಲಿಷ್, ಕನ್ನಡ, ಹಿಂದಿ ಅಥವಾ ವೈಜ್ಞಾನಿಕ ಹೆಸರಿನಿಂದ ಹುಡುಕಿ…", all: "ಎಲ್ಲಾ",
    cat_storks: "ಕೊಕ್ಕರೆಗಳು", cat_pelicans: "ಹೆಜ್ಜಾರ್ಲೆಗಳು", cat_ibises: "ಕೆಂಬರಲು ಮತ್ತು ಚಮಚ ಕೊಕ್ಕು", cat_cormorants: "ನೀರುಕಾಗೆ ಮತ್ತು ಹಾವಕ್ಕಿ",
    cat_herons: "ಬಕ ಮತ್ತು ಬೆಳ್ಳಕ್ಕಿ", cat_terns: "ರೀವಗಳು", cat_kingfishers: "ಮಿಂಚುಳ್ಳಿಗಳು", cat_waders: "ಟಿಟ್ಟಿಭಗಳು", cat_cuckoos: "ಕೋಗಿಲೆಗಳು",
    no_results: "ಯಾವುದೇ ಪಕ್ಷಿ ಸಿಗಲಿಲ್ಲ.",
    sound_title: "ಕೂಗಿನಿಂದ ಪಕ್ಷಿಯನ್ನು ಗುರುತಿಸಿ", sound_help: "ಫೋನ್ ಅನ್ನು ಪಕ್ಷಿಯ ಕಡೆಗೆ ಹಿಡಿದು, ಮೌನವಾಗಿದ್ದು 5–15 ಸೆಕೆಂಡು ರೆಕಾರ್ಡ್ ಮಾಡಿ. ಗಾಳಿ ಮತ್ತು ಮಾತು ಕಡಿಮೆ ಇದ್ದರೆ ಉತ್ತಮ ಫಲಿತಾಂಶ.",
    start_rec: "ರೆಕಾರ್ಡಿಂಗ್ ಪ್ರಾರಂಭಿಸಿ", stop_rec: "ರೆಕಾರ್ಡಿಂಗ್ ನಿಲ್ಲಿಸಿ", play_rec: "ರೆಕಾರ್ಡಿಂಗ್ ಕೇಳಿ", analyse: "ಪಕ್ಷಿ ಗುರುತಿಸಿ", upload_audio: "ಆಡಿಯೋ ಫೈಲ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    recording: "ರೆಕಾರ್ಡ್ ಆಗುತ್ತಿದೆ…", rec_ready: "ರೆಕಾರ್ಡಿಂಗ್ ಸಿದ್ಧ", at_sanctuary: "ನಾನು ರಂಗನತಿಟ್ಟುವಿನಲ್ಲಿ / ಹತ್ತಿರ ಇದ್ದೇನೆ (ಸ್ಥಳೀಯ ಪಕ್ಷಿಗಳಿಗೆ ಮಿತಿಗೊಳಿಸಿ)",
    mic_denied: "ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ಬ್ರೌಸರ್ ಸೆಟ್ಟಿಂಗ್‌ನಲ್ಲಿ ಅನುಮತಿ ನೀಡಿ, ಅಥವಾ ಆಡಿಯೋ ಫೈಲ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.",
    mic_insecure: "ಬ್ರೌಸರ್ ಸುರಕ್ಷಿತ (https) ಪುಟಗಳಲ್ಲಿ ಮಾತ್ರ ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿಸುತ್ತದೆ. ಫೋನ್‌ನಲ್ಲಿ https ಲಿಂಕ್ ಬಳಸಿ (python run.py --https), ಅಥವಾ ಆಡಿಯೋ ಫೈಲ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.",
    analysing: "AI ವಿಶ್ಲೇಷಿಸುತ್ತಿದೆ…", photo_title: "ಫೋಟೋದಿಂದ ಪಕ್ಷಿಯನ್ನು ಗುರುತಿಸಿ", photo_help: "ಪಕ್ಷಿ ಸ್ಪಷ್ಟವಾಗಿ ಮತ್ತು ದೊಡ್ಡದಾಗಿ ಕಾಣುವ ಫೋಟೋ ಬಳಸಿ.",
    upload_image: "ಚಿತ್ರ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ", take_photo: "ಫೋಟೋ ತೆಗೆಯಿರಿ", use_camera: "ಕ್ಯಾಮೆರಾ ತೆರೆಯಿರಿ", capture: "ಸೆರೆಹಿಡಿಯಿರಿ", close_camera: "ಮುಚ್ಚಿ",
    results: "ಗುರುತಿಸುವಿಕೆ ಫಲಿತಾಂಶ", top_match: "ಅತ್ಯುತ್ತಮ ಹೊಂದಾಣಿಕೆ", other_matches: "ಇತರ ಸಾಧ್ಯತೆಗಳು",
    conf: "AI ವಿಶ್ವಾಸ ಮಟ್ಟ", likely: "ಹೆಚ್ಚು ಸಾಧ್ಯತೆ", possible: "ಸಾಧ್ಯತೆ ಇದೆ", unlikely: "ಕಡಿಮೆ ವಿಶ್ವಾಸ",
    estimate_note: "ಇದು AI ಅಂದಾಜು, ದೃಢೀಕೃತ ಗುರುತಿಸುವಿಕೆ ಅಲ್ಲ. ದಯವಿಟ್ಟು ಮಾರ್ಗದರ್ಶಿ ಅಥವಾ ಪಕ್ಷಿ ಪುಸ್ತಕದೊಂದಿಗೆ ಖಚಿತಪಡಿಸಿ.",
    no_match: "ಈ ರೆಕಾರ್ಡಿಂಗ್‌ನಲ್ಲಿ ಯಾವುದೇ ಪಕ್ಷಿ ಗುರುತಿಸಲಾಗಲಿಲ್ಲ. ಪಕ್ಷಿಗೆ ಹತ್ತಿರವಾಗಿ, ಕಡಿಮೆ ಶಬ್ದದಲ್ಲಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    uncertain: "AI ಖಚಿತವಾಗಿಲ್ಲ. ಹತ್ತಿರದ ಸಾಧ್ಯತೆಗಳು ಇಲ್ಲಿವೆ — ಉತ್ತಮ ಫಲಿತಾಂಶಕ್ಕಾಗಿ ಮತ್ತೊಂದು ರೆಕಾರ್ಡಿಂಗ್ ಅಥವಾ ಫೋಟೋ ಪ್ರಯತ್ನಿಸಿ.",
    too_short: "ರೆಕಾರ್ಡಿಂಗ್ ತುಂಬಾ ಚಿಕ್ಕದು. ಕನಿಷ್ಠ 3 ಸೆಕೆಂಡು ರೆಕಾರ್ಡ್ ಮಾಡಿ.", silent: "ರೆಕಾರ್ಡಿಂಗ್ ಮೌನವಾಗಿದೆ. ಮೈಕ್ರೊಫೋನ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    no_bird: "ಈ ಫೋಟೋದಲ್ಲಿ ಪಕ್ಷಿ ಕಾಣಲಿಲ್ಲ. ಇದು ಹೀಗೆ ಕಾಣುತ್ತದೆ: ", bad_image: "ಈ ಫೈಲ್ ಅನ್ನು ಚಿತ್ರವಾಗಿ ತೆರೆಯಲಾಗಲಿಲ್ಲ.",
    noise_detected: "ಇತರ ಶಬ್ದಗಳು (ಪಕ್ಷಿಯಲ್ಲ): ", not_in_db: "ಪಕ್ಷಿಧಾಮದ ಡೇಟಾಬೇಸ್‌ನಲ್ಲಿ ಇನ್ನೂ ಇಲ್ಲ",
    engine: "ಮಾದರಿ", learn_more: "ಇನ್ನಷ್ಟು ತಿಳಿಯಿರಿ", share: "ಹಂಚಿಕೊಳ್ಳಿ", copied: "ಲಿಂಕ್ ನಕಲಿಸಲಾಗಿದೆ!", save_fav: "ಮೆಚ್ಚಿನವುಗಳಿಗೆ ಸೇರಿಸಿ", remove_fav: "ಮೆಚ್ಚಿನದಿಂದ ತೆಗೆಯಿರಿ",
    english: "ಇಂಗ್ಲಿಷ್", kannada: "ಕನ್ನಡ", hindi: "ಹಿಂದಿ", sci_name: "ವೈಜ್ಞಾನಿಕ ಹೆಸರು",
    characteristics: "ದೈಹಿಕ ಲಕ್ಷಣಗಳು", habitat: "ವಾಸಸ್ಥಾನ", food: "ಆಹಾರ ಪದ್ಧತಿ", migration: "ವಲಸೆ", distribution: "ಭೌಗೋಳಿಕ ಹಂಚಿಕೆ",
    facts: "ಕುತೂಹಲಕಾರಿ ಸಂಗತಿ", conservation: "ಸಂರಕ್ಷಣಾ ಸ್ಥಿತಿ (IUCN)", vocal: "ಧ್ವನಿ", call: "ಪಕ್ಷಿಯ ಕೂಗು",
    no_audio: "ದೃಢೀಕೃತ ರೆಕಾರ್ಡಿಂಗ್ ಇನ್ನೂ ಲಭ್ಯವಿಲ್ಲ.", not_birdnet: "ಈ ಪ್ರಭೇದ BirdNET ಧ್ವನಿ ಮಾದರಿಯಲ್ಲಿ ಇಲ್ಲ, ಆದ್ದರಿಂದ ಧ್ವನಿಯಿಂದ ಗುರುತಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ.",
    photo_credit: "ಫೋಟೋ", audio_credit: "ರೆಕಾರ್ಡಿಂಗ್", license: "ಪರವಾನಗಿ", source: "ಮೂಲ",
    cs_LC: "ಕಡಿಮೆ ಕಳವಳ", cs_NT: "ಅಪಾಯದ ಸಮೀಪ", cs_VU: "ದುರ್ಬಲ", cs_EN: "ಅಳಿವಿನಂಚಿನಲ್ಲಿ", cs_CR: "ತೀವ್ರ ಅಳಿವಿನಂಚಿನಲ್ಲಿ",
    lib_title: "ಪಕ್ಷಿ ಧ್ವನಿ ಗ್ರಂಥಾಲಯ", lib_help: "ಕೇಳಲು ಪ್ಲೇ ಒತ್ತಿ. ಹೋಲಿಸಲು ಎರಡು ಅಥವಾ ಹೆಚ್ಚು ಪಕ್ಷಿಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    compare: "ಆಯ್ದವನ್ನು ಹೋಲಿಸಿ", compare_clear: "ತೆರವುಗೊಳಿಸಿ", compare_title: "ಕೂಗುಗಳ ಹೋಲಿಕೆ",
    favs_empty: "ಇನ್ನೂ ಮೆಚ್ಚಿನವು ಇಲ್ಲ. ಯಾವುದೇ ಪಕ್ಷಿಯ ♥ ಒತ್ತಿ.", recent_empty: "ಇನ್ನೂ ಏನೂ ಗುರುತಿಸಿಲ್ಲ.", clear_history: "ಇತಿಹಾಸ ಅಳಿಸಿ",
    quiz_title: "ಪಕ್ಷಿ ರಸಪ್ರಶ್ನೆ", quiz_q_photo: "ಇದು ಯಾವ ಪಕ್ಷಿ?", quiz_q_sci: "ಈ ವೈಜ್ಞಾನಿಕ ಹೆಸರಿನ ಪಕ್ಷಿ ಯಾವುದು", quiz_q_fact: "ಈ ಸಂಗತಿ ಯಾವ ಪಕ್ಷಿಯ ಬಗ್ಗೆ?",
    quiz_next: "ಮುಂದಿನ ಪ್ರಶ್ನೆ", quiz_score: "ಅಂಕ", quiz_restart: "ಮತ್ತೆ ಆಡಿ", correct: "ಸರಿ!", wrong: "ತಪ್ಪು — ಸರಿಯಾದ ಉತ್ತರ",
    qr_title: "QR ಕೋಡ್ ಪ್ರವೇಶ", qr_link: "ಫೋನ್‌ಗಳಿಗೆ ಲಿಂಕ್", qr_download: "QR ಡೌನ್‌ಲೋಡ್", qr_scan: "QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ", qr_stop: "ಸ್ಕ್ಯಾನರ್ ನಿಲ್ಲಿಸಿ",
    qr_found: "QR ಕೋಡ್ ಸಿಕ್ಕಿದೆ:", qr_open: "ಲಿಂಕ್ ತೆರೆಯಿರಿ", qr_https_note: "ಮೈಕ್ರೊಫೋನ್ ಮತ್ತು ಕ್ಯಾಮೆರಾ ಬಳಸಲು ಫೋನ್‌ಗಳಿಗೆ https ಲಿಂಕ್ ಬೇಕು. ಆಪ್ ಪ್ರಾರಂಭಿಸಿ: python run.py --https",
    copy_link: "ಲಿಂಕ್ ನಕಲಿಸಿ", share_link: "ಲಿಂಕ್ ಹಂಚಿಕೊಳ್ಳಿ",
    contact_title: "ಸಂಪರ್ಕ ಮತ್ತು ಅಭಿಪ್ರಾಯ", name: "ಹೆಸರು", email: "ಇಮೇಲ್ (ಐಚ್ಛಿಕ)", message: "ಸಂದೇಶ", send: "ಕಳುಹಿಸಿ", sent: "ಧನ್ಯವಾದಗಳು! ನಿಮ್ಮ ಸಂದೇಶ ಉಳಿಸಲಾಗಿದೆ.",
    model_status: "AI ಎಂಜಿನ್ ಸ್ಥಿತಿ", ready: "ಸಿದ್ಧ", not_ready: "ಲಭ್ಯವಿಲ್ಲ",
    loading: "ಲೋಡ್ ಆಗುತ್ತಿದೆ…", error: "ಏನೋ ತಪ್ಪಾಗಿದೆ", server_down: "ಆಪ್ ಸರ್ವರ್ ತಲುಪಲಾಗುತ್ತಿಲ್ಲ. run.py ಚಾಲನೆಯಲ್ಲಿದೆಯೇ?",
    privacy: "ಗೌಪ್ಯತೆ: ರೆಕಾರ್ಡಿಂಗ್ ಮತ್ತು ಫೋಟೋಗಳನ್ನು ಈ ಕಂಪ್ಯೂಟರ್‌ನಲ್ಲೇ ವಿಶ್ಲೇಷಿಸಿ ತಕ್ಷಣ ಅಳಿಸಲಾಗುತ್ತದೆ. ಇಂಟರ್ನೆಟ್‌ಗೆ ಏನನ್ನೂ ಕಳುಹಿಸುವುದಿಲ್ಲ.",
    heard_at: "ಗುರುತಿಸಲಾಗಿದೆ", via_sound: "ಧ್ವನಿಯಿಂದ", via_photo: "ಫೋಟೋದಿಂದ"
  },
  hi: {
    app_title: "रंगनथिट्टू पक्षी अभयारण्य", app_sub: "AI पक्षी पहचान प्रणाली",
    nav_home: "होम", nav_explore: "पक्षी देखें", nav_sound: "आवाज़ से पहचानें", nav_photo: "फ़ोटो से पहचानें",
    nav_library: "पक्षियों की आवाज़ें", nav_quiz: "प्रश्नोत्तरी", nav_more: "और", nav_favs: "पसंदीदा", nav_recent: "हाल में पहचाने गए",
    nav_visit: "पर्यटक जानकारी", nav_about: "परिचय", nav_contact: "संपर्क", nav_qr: "QR कोड",
    hero_intro: "पक्षी की आवाज़ सुनाई दे रही है पर दिख नहीं रहा? उसकी आवाज़ रिकॉर्ड करें या फ़ोटो लें — AI बताएगा कि वह कौन-सा पक्षी हो सकता है।",
    btn_explore: "पक्षी देखें", btn_sound: "आवाज़ से पक्षी पहचानें", btn_photo: "फ़ोटो से पक्षी पहचानें", btn_library: "पक्षी ध्वनि पुस्तकालय",
    featured: "रंगनथिट्टू के पक्षी", qr_section: "अपने फ़ोन पर खोलें", qr_section_text: "उसी Wi-Fi नेटवर्क वाले फ़ोन से यह कोड स्कैन करें।",
    search_ph: "अंग्रेज़ी, कन्नड़, हिंदी या वैज्ञानिक नाम से खोजें…", all: "सभी",
    cat_storks: "सारस", cat_pelicans: "हवासिल", cat_ibises: "बाज़ा और चमचा", cat_cormorants: "पनकौवे और बानवर",
    cat_herons: "बगुले", cat_terns: "कुररी", cat_kingfishers: "किलकिले", cat_waders: "टिटहरी", cat_cuckoos: "कोयल",
    no_results: "कोई पक्षी नहीं मिला।",
    sound_title: "आवाज़ से पक्षी पहचानें", sound_help: "फ़ोन को पक्षी की ओर रखें, शांत रहें और 5–15 सेकंड रिकॉर्ड करें। कम हवा और बातचीत से बेहतर परिणाम मिलते हैं।",
    start_rec: "रिकॉर्डिंग शुरू करें", stop_rec: "रिकॉर्डिंग रोकें", play_rec: "रिकॉर्डिंग सुनें", analyse: "पक्षी पहचानें", upload_audio: "ऑडियो फ़ाइल अपलोड करें",
    recording: "रिकॉर्ड हो रहा है…", rec_ready: "रिकॉर्डिंग तैयार", at_sanctuary: "मैं रंगनथिट्टू में / पास हूँ (स्थानीय प्रजातियों तक सीमित करें)",
    mic_denied: "माइक्रोफ़ोन की अनुमति नहीं मिली। ब्राउज़र सेटिंग में अनुमति दें, या ऑडियो फ़ाइल अपलोड करें।",
    mic_insecure: "ब्राउज़र केवल सुरक्षित (https) पेज पर माइक्रोफ़ोन देता है। फ़ोन पर https लिंक खोलें (python run.py --https), या ऑडियो फ़ाइल अपलोड करें।",
    analysing: "AI विश्लेषण कर रहा है…", photo_title: "फ़ोटो से पक्षी पहचानें", photo_help: "ऐसी साफ़ फ़ोटो लें जिसमें पक्षी बड़ा और स्पष्ट दिखे।",
    upload_image: "चित्र अपलोड करें", take_photo: "फ़ोटो लें", use_camera: "कैमरा खोलें", capture: "कैप्चर करें", close_camera: "बंद करें",
    results: "पहचान परिणाम", top_match: "सबसे अच्छा मिलान", other_matches: "अन्य संभावित मिलान",
    conf: "AI विश्वास स्तर", likely: "संभावित", possible: "हो सकता है", unlikely: "कम विश्वास",
    estimate_note: "यह AI का अनुमान है, सत्यापित पहचान नहीं। कृपया गाइड या पक्षी पुस्तक से पुष्टि करें।",
    no_match: "इस रिकॉर्डिंग में कोई पक्षी नहीं पहचाना जा सका। पक्षी के पास जाकर, कम शोर में फिर से प्रयास करें।",
    uncertain: "AI निश्चित नहीं है। ये निकटतम संभावनाएँ हैं — बेहतर परिणाम के लिए दूसरी रिकॉर्डिंग या फ़ोटो आज़माएँ।",
    too_short: "रिकॉर्डिंग बहुत छोटी है। कम से कम 3 सेकंड रिकॉर्ड करें।", silent: "रिकॉर्डिंग में आवाज़ नहीं है। माइक्रोफ़ोन जाँचें और फिर प्रयास करें।",
    no_bird: "इस फ़ोटो में कोई पक्षी नहीं मिला। यह ऐसा दिखता है: ", bad_image: "यह फ़ाइल चित्र के रूप में नहीं खुल सकी।",
    noise_detected: "अन्य आवाज़ें (पक्षी नहीं): ", not_in_db: "अभी अभयारण्य डेटाबेस में नहीं",
    engine: "मॉडल", learn_more: "और जानें", share: "साझा करें", copied: "लिंक कॉपी हो गया!", save_fav: "पसंदीदा में जोड़ें", remove_fav: "पसंदीदा से हटाएँ",
    english: "अंग्रेज़ी", kannada: "कन्नड़", hindi: "हिंदी", sci_name: "वैज्ञानिक नाम",
    characteristics: "शारीरिक विशेषताएँ", habitat: "आवास", food: "भोजन", migration: "प्रवास", distribution: "भौगोलिक वितरण",
    facts: "रोचक तथ्य", conservation: "संरक्षण स्थिति (IUCN)", vocal: "आवाज़", call: "पक्षी की आवाज़",
    no_audio: "अभी कोई सत्यापित रिकॉर्डिंग उपलब्ध नहीं।", not_birdnet: "यह प्रजाति BirdNET ध्वनि मॉडल में नहीं है, इसलिए आवाज़ से पहचानी नहीं जा सकती।",
    photo_credit: "फ़ोटो", audio_credit: "रिकॉर्डिंग", license: "लाइसेंस", source: "स्रोत",
    cs_LC: "कम चिंता", cs_NT: "संकट के निकट", cs_VU: "असुरक्षित", cs_EN: "संकटग्रस्त", cs_CR: "गंभीर रूप से संकटग्रस्त",
    lib_title: "पक्षी ध्वनि पुस्तकालय", lib_help: "सुनने के लिए प्ले दबाएँ। तुलना के लिए दो या अधिक पक्षी चुनें।",
    compare: "चुने हुए की तुलना करें", compare_clear: "साफ़ करें", compare_title: "आवाज़ों की तुलना",
    favs_empty: "अभी कोई पसंदीदा नहीं। किसी भी पक्षी पर ♥ दबाएँ।", recent_empty: "अभी तक कुछ नहीं पहचाना गया।", clear_history: "इतिहास मिटाएँ",
    quiz_title: "पक्षी प्रश्नोत्तरी", quiz_q_photo: "यह कौन-सा पक्षी है?", quiz_q_sci: "किस पक्षी का वैज्ञानिक नाम है", quiz_q_fact: "यह तथ्य किस पक्षी के बारे में है?",
    quiz_next: "अगला प्रश्न", quiz_score: "अंक", quiz_restart: "फिर से खेलें", correct: "सही!", wrong: "गलत — सही उत्तर था",
    qr_title: "QR कोड से प्रवेश", qr_link: "फ़ोन के लिए लिंक", qr_download: "QR डाउनलोड करें", qr_scan: "QR कोड स्कैन करें", qr_stop: "स्कैनर बंद करें",
    qr_found: "QR कोड मिला:", qr_open: "लिंक खोलें", qr_https_note: "माइक्रोफ़ोन और कैमरे के लिए फ़ोन पर https लिंक चाहिए। ऐप ऐसे शुरू करें: python run.py --https",
    copy_link: "लिंक कॉपी करें", share_link: "लिंक साझा करें",
    contact_title: "संपर्क और सुझाव", name: "नाम", email: "ईमेल (वैकल्पिक)", message: "संदेश", send: "भेजें", sent: "धन्यवाद! आपका संदेश सहेज लिया गया।",
    model_status: "AI इंजन स्थिति", ready: "तैयार", not_ready: "उपलब्ध नहीं",
    loading: "लोड हो रहा है…", error: "कुछ गलत हो गया", server_down: "ऐप सर्वर से संपर्क नहीं हो पा रहा। क्या run.py चल रहा है?",
    privacy: "गोपनीयता: रिकॉर्डिंग और फ़ोटो इसी कंप्यूटर पर जाँचे जाते हैं और तुरंत हटा दिए जाते हैं। इंटरनेट पर कुछ नहीं भेजा जाता।",
    heard_at: "पहचाना गया", via_sound: "आवाज़ से", via_photo: "फ़ोटो से"
  }
};

// Long-form pages (About / Visitor info). Timings and fees change, so we point to official sources.
window.PAGES = {
  about: {
    en: `<p>Ranganathittu Bird Sanctuary lies on a cluster of small islets in the Kaveri (Cauvery) river near Srirangapatna, in Mandya district, Karnataka. The islets formed beside a weir built across the river in the 17th century.</p>
<p>Ornithologist Dr. Salim Ali noticed that the islets were important nesting grounds and encouraged their protection; the area was declared a sanctuary in 1940. It is now also recognised as a Ramsar site (a wetland of international importance).</p>
<p>Each year thousands of waterbirds — painted storks, openbills, spoonbills, ibises, egrets, herons, cormorants and pelicans — nest on the trees of the islets. Mugger crocodiles bask on the rocks, and smooth-coated otters and fruit bats are also seen.</p>`,
    kn: `<p>ರಂಗನತಿಟ್ಟು ಪಕ್ಷಿಧಾಮವು ಕರ್ನಾಟಕದ ಮಂಡ್ಯ ಜಿಲ್ಲೆಯ ಶ್ರೀರಂಗಪಟ್ಟಣದ ಬಳಿ ಕಾವೇರಿ ನದಿಯಲ್ಲಿರುವ ಸಣ್ಣ ದ್ವೀಪಗಳ ಸಮೂಹದಲ್ಲಿದೆ. 17ನೇ ಶತಮಾನದಲ್ಲಿ ನದಿಗೆ ಕಟ್ಟಿದ ಒಡ್ಡಿನ ಪಕ್ಕದಲ್ಲಿ ಈ ದ್ವೀಪಗಳು ರೂಪುಗೊಂಡವು.</p>
<p>ಪಕ್ಷಿತಜ್ಞ ಡಾ. ಸಲೀಂ ಅಲಿ ಅವರು ಈ ದ್ವೀಪಗಳು ಪ್ರಮುಖ ಗೂಡು ತಾಣಗಳೆಂದು ಗುರುತಿಸಿ ರಕ್ಷಣೆಗೆ ಪ್ರೋತ್ಸಾಹಿಸಿದರು; 1940ರಲ್ಲಿ ಇದನ್ನು ಪಕ್ಷಿಧಾಮವೆಂದು ಘೋಷಿಸಲಾಯಿತು. ಈಗ ಇದು ರಾಮ್ಸರ್ ತಾಣವೂ (ಅಂತರರಾಷ್ಟ್ರೀಯ ಮಹತ್ವದ ಜೌಗು ಪ್ರದೇಶ) ಆಗಿದೆ.</p>
<p>ಪ್ರತಿ ವರ್ಷ ಸಾವಿರಾರು ಜಲಪಕ್ಷಿಗಳು — ಬಣ್ಣದ ಕೊಕ್ಕರೆ, ಬಾಯ್ಕಳಕ, ಚಮಚ ಕೊಕ್ಕು, ಕೆಂಬರಲು, ಬೆಳ್ಳಕ್ಕಿ, ಬಕ, ನೀರುಕಾಗೆ ಮತ್ತು ಹೆಜ್ಜಾರ್ಲೆ — ದ್ವೀಪಗಳ ಮರಗಳಲ್ಲಿ ಗೂಡು ಕಟ್ಟುತ್ತವೆ. ಬಂಡೆಗಳ ಮೇಲೆ ಮೊಸಳೆಗಳು ಬಿಸಿಲು ಕಾಯಿಸುತ್ತವೆ; ನೀರುನಾಯಿಗಳು ಮತ್ತು ಬಾವಲಿಗಳೂ ಕಾಣಸಿಗುತ್ತವೆ.</p>`,
    hi: `<p>रंगनथिट्टू पक्षी अभयारण्य कर्नाटक के मंड्या ज़िले में श्रीरंगपट्टण के पास कावेरी नदी के छोटे टापुओं के समूह पर स्थित है। ये टापू 17वीं सदी में नदी पर बने एक बाँध के पास बने।</p>
<p>पक्षी विज्ञानी डॉ. सालिम अली ने इन टापुओं को महत्वपूर्ण घोंसला स्थल के रूप में पहचाना और इनके संरक्षण को प्रोत्साहित किया; 1940 में इसे अभयारण्य घोषित किया गया। अब यह रामसर स्थल (अंतरराष्ट्रीय महत्व की आर्द्रभूमि) भी है।</p>
<p>हर साल हज़ारों जलपक्षी — जांघिल, घोंघिल, चमचा, बाज़ा, बगुले, पनकौवे और हवासिल — टापुओं के पेड़ों पर घोंसले बनाते हैं। चट्टानों पर मगरमच्छ धूप सेंकते हैं, और ऊदबिलाव व चमगादड़ भी दिखते हैं।</p>`
  },
  visit: {
    en: `<h3>Getting there</h3><p>About 3–4 km from Srirangapatna and roughly 18 km from Mysuru. The nearest railway station is Srirangapatna; Mysuru has the nearest airport.</p>
<h3>Best time</h3><p>Nesting activity is highest roughly from December to June, with the main stork and pelican breeding in winter and early summer. Early morning and late afternoon are best for birds and photography.</p>
<h3>Boat rides</h3><p>Guided boat rides go close to the nesting islets — a good way to see birds and crocodiles.</p>
<h3>Timings & tickets</h3><p>Opening hours, entry fees and boat charges are revised from time to time. Please check the Karnataka Forest Department / official sanctuary notices or ask at the entrance for current details.</p>
<h3>Please remember</h3><ul><li>Keep noise low and do not disturb nesting birds.</li><li>No feeding birds or crocodiles.</li><li>Carry water, wear a hat; plastics are not allowed.</li><li>Use this app quietly — the microphone works best when everyone is silent.</li></ul>`,
    kn: `<h3>ತಲುಪುವುದು ಹೇಗೆ</h3><p>ಶ್ರೀರಂಗಪಟ್ಟಣದಿಂದ ಸುಮಾರು 3–4 ಕಿ.ಮೀ, ಮೈಸೂರಿನಿಂದ ಸುಮಾರು 18 ಕಿ.ಮೀ. ಹತ್ತಿರದ ರೈಲು ನಿಲ್ದಾಣ ಶ್ರೀರಂಗಪಟ್ಟಣ; ಹತ್ತಿರದ ವಿಮಾನ ನಿಲ್ದಾಣ ಮೈಸೂರು.</p>
<h3>ಉತ್ತಮ ಸಮಯ</h3><p>ಗೂಡು ಕಟ್ಟುವ ಚಟುವಟಿಕೆ ಸುಮಾರು ಡಿಸೆಂಬರ್‌ನಿಂದ ಜೂನ್‌ವರೆಗೆ ಹೆಚ್ಚು. ಬೆಳಗಿನ ಜಾವ ಮತ್ತು ಸಂಜೆ ಪಕ್ಷಿ ವೀಕ್ಷಣೆ ಮತ್ತು ಛಾಯಾಗ್ರಹಣಕ್ಕೆ ಉತ್ತಮ.</p>
<h3>ದೋಣಿ ವಿಹಾರ</h3><p>ಮಾರ್ಗದರ್ಶಿತ ದೋಣಿ ವಿಹಾರವು ಗೂಡು ದ್ವೀಪಗಳ ಹತ್ತಿರ ಕರೆದೊಯ್ಯುತ್ತದೆ — ಪಕ್ಷಿಗಳು ಮತ್ತು ಮೊಸಳೆಗಳನ್ನು ನೋಡಲು ಉತ್ತಮ ಮಾರ್ಗ.</p>
<h3>ಸಮಯ ಮತ್ತು ಟಿಕೆಟ್</h3><p>ಸಮಯ, ಪ್ರವೇಶ ಶುಲ್ಕ ಮತ್ತು ದೋಣಿ ದರಗಳು ಆಗಾಗ ಬದಲಾಗುತ್ತವೆ. ಪ್ರಸ್ತುತ ವಿವರಗಳಿಗೆ ಕರ್ನಾಟಕ ಅರಣ್ಯ ಇಲಾಖೆಯ ಅಧಿಕೃತ ಸೂಚನೆಗಳನ್ನು ನೋಡಿ ಅಥವಾ ಪ್ರವೇಶದ್ವಾರದಲ್ಲಿ ಕೇಳಿ.</p>
<h3>ದಯವಿಟ್ಟು ನೆನಪಿಡಿ</h3><ul><li>ಶಬ್ದ ಕಡಿಮೆ ಮಾಡಿ, ಗೂಡು ಕಟ್ಟುವ ಪಕ್ಷಿಗಳಿಗೆ ತೊಂದರೆ ಕೊಡಬೇಡಿ.</li><li>ಪಕ್ಷಿಗಳಿಗೆ ಅಥವಾ ಮೊಸಳೆಗಳಿಗೆ ಆಹಾರ ಹಾಕಬೇಡಿ.</li><li>ನೀರು ಮತ್ತು ಟೋಪಿ ತನ್ನಿ; ಪ್ಲಾಸ್ಟಿಕ್ ನಿಷೇಧ.</li><li>ಈ ಆಪ್ ಅನ್ನು ಮೌನವಾಗಿ ಬಳಸಿ — ಎಲ್ಲರೂ ಮೌನವಾಗಿದ್ದಾಗ ಮೈಕ್ರೊಫೋನ್ ಉತ್ತಮವಾಗಿ ಕೆಲಸ ಮಾಡುತ್ತದೆ.</li></ul>`,
    hi: `<h3>कैसे पहुँचें</h3><p>श्रीरंगपट्टण से लगभग 3–4 किमी और मैसूरु से लगभग 18 किमी। निकटतम रेलवे स्टेशन श्रीरंगपट्टण; निकटतम हवाई अड्डा मैसूरु।</p>
<h3>सबसे अच्छा समय</h3><p>घोंसला बनाने की गतिविधि लगभग दिसंबर से जून तक सबसे अधिक रहती है। सुबह जल्दी और देर दोपहर पक्षी देखने व फ़ोटोग्राफ़ी के लिए सबसे अच्छे हैं।</p>
<h3>नौका विहार</h3><p>गाइड के साथ नाव घोंसलों वाले टापुओं के पास जाती है — पक्षियों और मगरमच्छों को देखने का अच्छा तरीका।</p>
<h3>समय और टिकट</h3><p>खुलने का समय, प्रवेश शुल्क और नाव शुल्क समय-समय पर बदलते हैं। ताज़ा जानकारी के लिए कर्नाटक वन विभाग की आधिकारिक सूचनाएँ देखें या प्रवेश द्वार पर पूछें।</p>
<h3>कृपया ध्यान दें</h3><ul><li>शोर कम रखें और घोंसले वाले पक्षियों को परेशान न करें।</li><li>पक्षियों या मगरमच्छों को खाना न दें।</li><li>पानी और टोपी साथ रखें; प्लास्टिक वर्जित है।</li><li>इस ऐप को शांति से उपयोग करें — सब शांत हों तो माइक्रोफ़ोन सबसे अच्छा काम करता है।</li></ul>`
  }
};
