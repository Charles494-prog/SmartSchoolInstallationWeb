# E-Skwela install website features

Ticked only with evidence (`.verify/`, kept out of git).

- [x] "Get E-Skwela on your phone" section with Android and iPhone steps, EN + TL: `index.html#phone`, `i18n/*.json` phone.*, `css/styles.css` ([evidence](.verify/2026-12-22-phone/), [report](.verify/report.html))
- [x] "Phone" / "Telepono" link in the top menu (wide screens): `index.html` ([evidence](.verify/2026-12-22-phone/1440-TL-after-nav-click.png))
- [x] Phone section rewritten in two parts, "For the school (do this once)" and "For students, parents and teachers", EN + TL: `index.html#phone`, `css/phone.css`, `i18n/*.json` phone.* ([evidence](.verify/2026-12-26-grade/1440-en-direct-phone.png), [report](.verify/report.md))
- [x] "Download for Android" button with version, size and "APK file from GitHub"; empty url = "Coming soon": `data/release.json` android, `js/app.js` ([evidence](.verify/2026-12-26-grade/release-filled-360-en-phone.png), [report](.verify/report.md))
- [ ] School steps say where the QR is (side menu, "E-Skwela on phones" right below Home; "E-Skwela sa phone" in Filipino) with a menu drawing: `index.html#phone-school` (text and drawing seen in [evidence](.verify/2026-12-26-grade/1440-en-direct-phone.png); menu name and place not yet compared with the real app)
- [x] Android in 3 steps (scan, install, open and log in), with the direct download below: `index.html#phone-android` ([evidence](.verify/2026-12-26-grade/1440-en-phone-cards.png), [report](.verify/report.md))
- [x] iPhone in 3 steps (Camera, Add to Home Screen, open and log in): `index.html#phone-iphone` ([evidence](.verify/2026-12-26-grade/1440-en-phone-cards.png), [report](.verify/report.md))
- [x] Closed "Need help?" that opens on tap, with internet, menu, server and QR help: `index.html#phone-help` ([evidence](.verify/2026-12-26-grade/360-android-en-5-help.png), [report](.verify/report.md))
- [x] "Phones need Online mode" note at the top of the phone section, and no text or drawing on the page that shows phones working in Offline mode: `index.html#phone`, `#modes`, `#who`, `#features`, `#requirements`, `#faq` ([evidence](.verify/2026-12-26-grade/360-network-lan.png), [report](.verify/report.md))
- [x] "On a phone?" link beside the main download on every screen width, and "Phone" / "Telepono" in the header below 1360 px: `index.html#top`, `#download` ([evidence](.verify/2026-12-26-grade/1440-en-checksum.png), [report](.verify/report.md))
- [x] Android visitors see the Android download first; iPhone visitors see "Set up on iPhone": `js/app.js` ([evidence](.verify/2026-12-26-grade/360-android-en-1-top.png), [report](.verify/report.md))
- [x] Message when the download details fail to load: `js/app.js` ([evidence](.verify/2026-12-26-grade/release-fail-360-en-hero.png), [report](.verify/report.md))
- [x] Mac/Linux checksum command names `SmartSchool-Setup.exe`, and the Windows button explains the file name: `index.html#download` ([evidence](.verify/2026-12-26-grade/1440-en-checksum.png), [report](.verify/report.md))
- [x] Opening `/#phone`, `/#download` or `/#install` directly lands on that section: `js/app.js` ([evidence](.verify/2026-12-26-grade/regrade-360-TL-download-anchor-off.png), [report](.verify/report.md))

## One-way doors
- The Android button points to `releases/latest/download/E-Skwela.apk`. Publish that file before publishing this site, or the button is a dead link. Test by hand: tap "Download for Android" on a phone and install it. Status: untested by user
- Pushing `main` publishes the public site on Vercel. Test by hand: open the live site on a phone, switch EN/TL, scroll to the phone section. Status: untested by user
