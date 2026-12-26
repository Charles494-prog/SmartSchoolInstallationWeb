# Tagalog review list

All Tagalog lives in `i18n/tl.json` (plus `summary_tl`, `alt_tl`, `caption_tl` and `tl` fields in `data/*.json`).
The goal is natural, everyday Tagalog/Taglish that teachers actually use – not textbook Filipino.
Please have a native speaker (ideally a teacher) check these first:

| Key | Current Tagalog | Question |
|---|---|---|
| `hero.title` | Sa paaralan dapat napupunta ang pera, hindi sa software na hindi nagagamit. | Strong enough? Too long for a headline? |
| `hero.subtitle` | Malaking pondo ng bayan ang ginagastos… | "pondo ng bayan" vs "pera ng taumbayan" – which sounds more natural? |
| `problem.intro` | …Galing sa buwis ng mamamayan ang perang iyan… | Tone: factual, not accusatory? |
| `problem.closing` | Hindi kami kontra sa teknolohiya… | "kontra" vs "laban" |
| `who.c1.title` | Mga paaralan sa probinsya at may kakaunting gamit | Better phrase for "low-resource"? |
| `features.f4.title` | Mas kaunting papeles para sa guro | "papeles" vs "paperwork" (Taglish) |
| `install.detected` | Mukhang {device} ang gamit mo. Puwede kang pumili ng iba. | OK? |
| `download.checksum_text` | Ang checksum ay parang fingerprint ng file… | Is "checksum" understandable? Keep the English term? |
| `faq.q4` | Sino ang nag-aalaga nito? | "nag-aalaga" vs "nagme-maintain" |
| `oss.intro` | …Walang kompanyang puwedeng magkulong sa inyo… | "magkulong" (lock-in) clear enough? |
| `footer.disclaimer` | Hindi ito kaanib, inendorso, o konektado sa DepEd… | Legal tone correct? |
| `data/install-steps.json` | All `tl` step texts | Button names (e.g. "More info", "Run anyway") are kept in English on purpose because that's what Windows shows. |

General choices to confirm:
- English UI words kept as-is: *download, install, Wi-Fi, laptop, password, email, server, hosting, browser, QR, report card, grades, attendance, section*.
- Polite but friendly: "mo/ninyo" instead of "inyo po"; tell us if "po" should be added for teachers/principals.

## New on 2026-12-25: phone section
All of these are new or rewritten and have not been checked by a native speaker. “Install unknown apps” and “Add to Home Screen” stay in English because they are the names shown on screen. The E-Skwela menu item and the app’s scan button use the Filipino names from E-Skwela, with the English name beside them.

| Key | Tagalog | English |
|---|---|---|
| `hero.phone_link` | Nasa phone ka? Kunin ang phone app | On a phone? Get the phone app |
| `hero.phone_steps` | Paano i-set up ang phone mo | How to set up your phone |
| `hero.iphone_steps` | I-set up sa iPhone | Set up on iPhone |
| `hero.school_pc` | Sine-set up ang computer ng paaralan? Kunin ang installer para sa Windows | Setting up the school computer? Get the Windows installer |
| `download.file_name` | SmartSchool-Setup.exe ang pangalan ng file. Iyan ang installer ng E-Skwela. | The file is named SmartSchool-Setup.exe. That is the E-Skwela installer. |
| `download.load_failed` | Hindi nag-load ang download link. Tingnan ang internet mo, tapos i-reload ang page na ito. | The download link did not load. Check your internet, then reload this page. |
| `phone.title` | Ilagay ang E-Skwela sa phone mo | Get E-Skwela on your phone |
| `phone.lead` | Iisang QR code ang ibibigay ng paaralan. I-scan ito ng lahat gamit ang sarili nilang phone. | The school shares one QR code. Everyone scans it with their own phone. |
| `phone.school_title` | Para sa paaralan (isang beses lang gawin) | For the school (do this once) |
| `phone.s1` | Mag-log in sa E-Skwela bilang admin. | Log in to E-Skwela as admin. |
| `phone.s2` | Sa menu sa gilid, buksan ang “E-Skwela sa phone” (“E-Skwela on phones” sa English). Nasa ibaba lang ito ng Home. Nandoon na ang QR code. | In the side menu, open “E-Skwela on phones”. It is right below Home. The QR code is already there. |
| `phone.s3` | I-print ito, ipakita nang full screen, o ipadala bilang picture. | Print it, show it full screen, or send it as a picture. |
| `phone.menu_group` | Home | Home |
| `phone.menu_item` | E-Skwela sa phone | E-Skwela on phones |
| `phone.people_title` | Para sa mga estudyante, magulang at guro | For students, parents and teachers |
| `phone.android_title` | Android phone | Android phone |
| `phone.a1` | I-scan ang QR code ng paaralan gamit ang camera ng phone mo. | Scan the school’s QR code with your phone’s camera. |
| `phone.a2` | I-tap ang Download at i-install ang app. | Tap Download and install the app. |
| `phone.a3` | I-tap ang “Buksan ang app” at mag-log in. | Tap “Open the app” and log in. |
| `phone.direct_title` | May QR ka na? Kunin ang app dito | Already have the QR? Get the app here |
| `phone.direct_unknown` | Kung magtanong ang Android tungkol sa “Install unknown apps”, payagan ito para sa browser mo, tapos bumalik. | If Android asks about “Install unknown apps”, allow it for your browser, then go back. |
| `phone.direct_scan` | Tapos, buksan ang app at i-tap ang “I-scan ang QR code ng paaralan” (“Scan the school’s QR code” sa English). | Then open the app and tap “Scan the school’s QR code”. |
| `phone.download_android` | I-download para sa Android | Download for Android |
| `phone.apk_from` | APK file mula sa GitHub | APK file from GitHub |
| `phone.apk_pending` | Tinatapos pa ang Android app | The Android app is being finished |
| `phone.ios_title` | iPhone | iPhone |
| `phone.i1` | I-scan ang QR code ng paaralan gamit ang Camera at buksan ang link. | Scan the school’s QR code with the Camera and open the link. |
| `phone.i2` | I-tap ang Share, tapos ang “Add to Home Screen”. | Tap Share, then “Add to Home Screen”. |
| `phone.i3` | Buksan ang E-Skwela mula sa Home Screen at mag-log in. | Open E-Skwela from your Home Screen and log in. |
| `phone.pic_install` | I-install | Install |
| `phone.pic_scan` | I-scan ang QR | Scan the QR |
| `phone.pic_login` | Mag-log in | Log in |
| `phone.pic_camera` | I-scan ang QR | Scan the QR |
| `phone.pic_share` | I-tap ang Share | Tap Share |
| `phone.pic_home` | Buksan at mag-log in | Open and log in |
| `phone.drawn` | Mga simpleng drawing lang ito, hindi totoong screenshot. Hindi gumagana ang mga QR code na nasa drawing. | The pictures are simple drawings, not real screenshots. The QR codes shown here do not work. |
| `phone.help_title` | Kailangan ng tulong? | Need help? |
| `phone.h3` | Kung ayaw nang gumana ng lumang QR code, humingi ng bago sa admin ng paaralan. | If an old QR code stopped working, ask the school admin for the new one. |
| `phone.online_only` | Kailangan ng Online mode para sa phone. Sa Offline (school Wi-Fi) mode, sa mga computer ng paaralan lang ginagamit ang E-Skwela. | Phones need Online mode. In Offline (school Wi-Fi) mode, E-Skwela is used on school computers only. |
| `phone.h0` | Kailangan ng phone mo ng internet, Wi-Fi man o mobile data. | Your phone needs internet, by Wi-Fi or mobile data. |
| `phone.h1` | Hindi makita ang “E-Skwela sa phone” sa menu sa gilid? Baka naka-Offline mode ang paaralan ninyo. Kailangan ng Online mode para sa phone. | Can’t find “E-Skwela on phones” in the side menu? Your school may be in Offline mode. Phones need Online mode. |
| `phone.h2` | Kung walang phone na makabukas ng E-Skwela, ipatingin sa admin ng paaralan kung umaandar ang server. | If no phone can open E-Skwela, ask the school admin to check that the server is running. |
| `who.c1.text` | Sapat na ang isang ordinaryong computer – kahit luma. Kumokonekta ang mga laptop sa Wi-Fi o cable ng paaralan, kahit walang internet. Kailangan ng Online mode para sa phone. | One ordinary computer – even an older one – is enough. Laptops connect through the school Wi-Fi or cable, with no internet needed. Phones need Online mode. |
| `features.f5.text` | Walang internet? Walang problema. Magagamit pa rin ito sa mga computer ng paaralan na nakakonekta sa iisang Wi-Fi. | No internet? No problem. School computers on the same Wi-Fi can still use it. |
| `faq.a2` | Hindi. Sa offline mode, isang computer ang nagpapatakbo ng E-Skwela at kumokonekta ang ibang computer sa Wi-Fi ng paaralan. Kailangan lang ng internet kung gusto mong gumamit ng phone, o magamit ito ng mga magulang at estudyante mula sa bahay. | No. In offline mode, one computer runs E-Skwela and other computers connect through the school Wi-Fi. You only need internet if you want to use phones, or want parents and students to use it from home. |
| `req.r3_lan` | Mga computer at laptop sa parehong Wi-Fi, kahit anong browser. Kailangan ng Online mode para sa phone. | Computers and laptops on the same Wi-Fi, any browser. Phones need Online mode. |
| `req.r3_online` | Kahit anong browser, kahit saan, sa computer at phone | Any browser, anywhere, on computers and phones |
| `story.net_lead` | Isang computer sa paaralan ang nagpapatakbo ng E-Skwela. Kumokonekta rito ang mga laptop sa Wi-Fi ng paaralan. Gusto mong gumamit ng phone, o magamit ito ng magulang sa bahay? Lumipat sa Online. | One computer at school runs E-Skwela. Laptops on the school Wi-Fi connect to it. Want to use phones, or let parents use it from home? Switch to Online. |
| `story.net_alt` | Diagram ng network: isang computer ng paaralan sa gitna ang nagbibigay ng Wi-Fi sa mga laptop. Sa Online mode, kumokonekta rin ang mga phone, at umaabot ito sa internet at sa bahay ng magulang. | Network diagram: one school computer in the center sends Wi-Fi to laptops. In Online mode, phones connect too, and it reaches the cloud and a parent's home. |
