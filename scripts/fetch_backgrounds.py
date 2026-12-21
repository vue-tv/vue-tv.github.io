#!/usr/bin/env python3
# Fetch up to 2 free (CC/PD) landmark photos per country from Wikimedia Commons, darken them to
# match VUE's dim moving background, and save as assets/content/backgrounds/cc-<cc>-N.jpg, merging
# into countries.json / countries-credits.json. Runs in GitHub Actions (clean IP, no proxy throttle).
# It only ADDS what is missing (never overwrites a photo already curated in the repo), so re-runs
# gradually fill the gaps and top each country up to 2 photos.
import json, os, re, sys, time, hashlib, io, urllib.parse, urllib.request, urllib.error
from PIL import Image, ImageEnhance

OUT = "assets/content/backgrounds"
API = "https://commons.wikimedia.org/w/api.php"
UA = {"User-Agent": "VUE-TV backgrounds bot (https://vue-tv.github.io)"}
WANT = 2   # up to 2 DISTINCT people-free landmarks per country (photo 2 uses Q2 — a different landmark)
SEARCH_GAP = 1.5
DL_GAP = 1.0

Q = {
 "ae": ["Dubai skyline dusk", "Sheikh Zayed Grand Mosque", "Abu Dhabi skyline"],
 "sa": ["Mecca Masjid al-Haram", "Riyadh skyline", "Prophet's Mosque Medina"],
 "bh": ["Bahrain World Trade Center", "Manama skyline Bahrain", "Bahrain Financial Harbour"],
 "kw": ["Kuwait Towers", "Kuwait City skyline", "Grand Mosque Kuwait"],
 "qa": ["Doha skyline Qatar", "West Bay Doha skyline", "Doha Corniche skyline"],
 "om": ["Sultan Qaboos Grand Mosque", "Muttrah Corniche Muscat", "Muscat Oman"],
 "ye": ["Old City of Sanaa", "Shibam Hadramawt", "Dar al-Hajar Yemen"],
 "iq": ["Great Mosque of Samarra", "Al-Shaheed Monument Baghdad", "Baghdad skyline Tigris"],
 "jo": ["Petra Treasury Jordan", "Amman Citadel Jordan", "Amman skyline"],
 "ps": ["Dome of the Rock Jerusalem", "Al-Aqsa Mosque", "Old City Jerusalem"],
 "lb": ["Raouche Pigeon Rocks Beirut", "Beirut skyline Lebanon", "Baalbek temple Lebanon"],
 "sy": ["Umayyad Mosque Damascus", "Krak des Chevaliers", "Aleppo Citadel"],
 "eg": ["Giza pyramids", "Cairo skyline Nile", "Mosque of Muhammad Ali Cairo"],
 "sd": ["Pyramids of Meroe Sudan", "Khartoum skyline Sudan", "Nile confluence Khartoum"],
 "ly": ["Leptis Magna Libya", "Red Castle Tripoli Libya", "Tripoli Libya skyline"],
 "tn": ["Great Mosque of Kairouan", "Sidi Bou Said Tunisia", "El Djem amphitheatre"],
 "dz": ["Great Mosque of Algiers", "Algiers skyline Algeria", "Timgad Algeria"],
 "ma": ["Hassan II Mosque Casablanca", "Marrakech Koutoubia", "Chefchaouen Morocco"],
 "mr": ["Central mosque Nouakchott", "Chinguetti Mauritania", "Nouakchott city"],
 "so": ["Mogadishu skyline Somalia", "Mogadishu cathedral", "Mogadishu beach Somalia"],
 "dj": ["Hamoudi Mosque Djibouti", "Djibouti city skyline", "Lake Assal Djibouti"],
 "km": ["Moroni Friday Mosque Comoros", "Moroni Comoros waterfront", "Grande Comore mosque"],
 "tr": ["Istanbul Bosphorus skyline", "Hagia Sophia Istanbul", "Blue Mosque Istanbul"],
 "pk": ["Badshahi Mosque Lahore", "Faisal Mosque Islamabad", "Islamabad skyline"],
 "af": ["Blue Mosque Mazar-i-Sharif", "Band-e Amir Afghanistan", "Kabul Afghanistan city"],
 "ir": ["Naqsh-e Jahan Square Isfahan", "Nasir al-Mulk Mosque Shiraz", "Azadi Tower Tehran"],
 "bd": ["Sixty Dome Mosque Bagerhat", "Dhaka skyline Bangladesh", "Ahsan Manzil Dhaka"],
 "my": ["Petronas Towers Kuala Lumpur", "Putra Mosque Putrajaya", "Kuala Lumpur skyline"],
 "id": ["Jakarta skyline Indonesia", "Istiqlal Mosque Jakarta", "Borobudur temple"],
 "ng": ["Abuja National Mosque Nigeria", "Lagos skyline Nigeria", "Zuma Rock Nigeria"],
 "ne": ["Agadez Grand Mosque Niger", "Niamey Grand Mosque", "Niamey city Niger"],
 "ml": ["Great Mosque of Djenne", "Timbuktu mosque Mali", "Bamako skyline Mali"],
 "sn": ["Great Mosque of Touba", "African Renaissance Monument Dakar", "Dakar skyline Senegal"],
 "td": ["N'Djamena Grand Mosque", "N'Djamena Chad city", "Grand Mosque N'Djamena"],
 "gm": ["Arch 22 Banjul Gambia", "Banjul Gambia city", "King Fahad Mosque Banjul"],
 "gn": ["Grand Mosque Conakry Guinea", "Conakry Guinea skyline", "Conakry Guinea city"],
 "gw": ["Bissau Guinea-Bissau city", "Bijagos Guinea-Bissau", "Bissau fortress"],
 "sl": ["Freetown Sierra Leone skyline", "Cotton Tree Freetown", "Freetown Sierra Leone"],
 "bf": ["Grand Mosque Bobo-Dioulasso", "Ouagadougou Burkina Faso city", "Loropeni ruins Burkina Faso"],
 "ci": ["Yamoussoukro Basilica", "Abidjan skyline Ivory Coast", "St Paul Cathedral Abidjan"],
 "kz": ["Bayterek Tower Astana", "Astana skyline Kazakhstan", "Khan Shatyr Astana"],
 "uz": ["Registan Samarkand", "Bukhara Uzbekistan", "Tashkent Uzbekistan city"],
 "tm": ["Turkmenbashy Ruhy Mosque", "Ashgabat Turkmenistan white marble", "Ashgabat monument"],
 "kg": ["Ala Too Square Bishkek", "Issyk Kul Kyrgyzstan", "Bishkek Kyrgyzstan city"],
 "tj": ["Dushanbe Flagpole Tajikistan", "Dushanbe city Tajikistan", "Ismaili Centre Dushanbe"],
 "az": ["Baku Flame Towers", "Baku old city Azerbaijan", "Heydar Aliyev Center Baku"],
 "bn": ["Sultan Omar Ali Saifuddien Mosque Brunei", "Jame Asr Hassanil Bolkiah Mosque", "Bandar Seri Begawan Brunei"],
 "mv": ["Male Maldives city", "Maldives island aerial", "Islamic Centre Male Maldives"],
 "al": ["Berat Albania old town", "Tirana Albania skyline", "Et'hem Bey Mosque Tirana"],
 "xk": ["Prizren Kosovo", "Pristina Kosovo city", "Gazi Mehmet Pasha Mosque Prizren"],
 "ba": ["Stari Most Mostar bridge", "Sarajevo Bosnia skyline", "Gazi Husrev-beg Mosque Sarajevo"],
}

# Second, DISTINCT landmark per country (used only for photo #2, so it never repeats photo #1).
Q2 = {
 "ae": ["Sheikh Zayed Grand Mosque Abu Dhabi", "Louvre Abu Dhabi", "Burj Al Arab Dubai"],
 "sa": ["Edge of the World Riyadh", "Al-Ula Hegra Saudi Arabia", "Kingdom Centre Riyadh"],
 "bh": ["Al Fateh Grand Mosque Manama", "Qal'at al-Bahrain fort", "Bahrain Financial Harbour"],
 "kw": ["Kuwait Towers", "Grand Mosque Kuwait City", "Liberation Tower Kuwait"],
 "qa": ["Museum of Islamic Art Doha", "Katara Mosque Doha", "Zubarah Fort Qatar"],
 "om": ["Sultan Qaboos Grand Mosque Muscat", "Nizwa Fort Oman", "Jebel Shams Oman"],
 "ye": ["Shibam Hadramawt Yemen", "Dar al-Hajar Yemen", "Socotra dragon blood tree"],
 "iq": ["Great Mosque of Samarra Malwiya", "Ziggurat of Ur", "Al-Askari Shrine Samarra"],
 "jo": ["Wadi Rum Jordan", "Jerash Jordan ruins", "Amman Citadel Jordan"],
 "ps": ["Church of the Nativity Bethlehem", "Old City Jerusalem walls", "Hisham's Palace Jericho"],
 "lb": ["Baalbek temple Lebanon", "Jeita Grotto Lebanon", "Byblos Lebanon harbour"],
 "sy": ["Krak des Chevaliers Syria", "Palmyra Syria ruins", "Aleppo Citadel Syria"],
 "eg": ["Abu Simbel temple", "Karnak Temple Luxor", "Mosque of Muhammad Ali Cairo"],
 "sd": ["Pyramids of Meroe Sudan", "Jebel Barkal Sudan", "Tuti Island Khartoum"],
 "ly": ["Red Castle Tripoli Libya", "Sabratha Libya theatre", "Ghadames Libya old town"],
 "tn": ["Sidi Bou Said Tunisia", "El Djem amphitheatre", "Carthage Tunisia ruins"],
 "dz": ["Notre-Dame d'Afrique Algiers", "Casbah of Algiers", "Maqam Echahid Algiers"],
 "ma": ["Hassan II Mosque Casablanca", "Koutoubia Marrakech", "Ait Benhaddou Morocco"],
 "mr": ["Chinguetti Mauritania mosque", "Ben Amera Mauritania", "Nouakchott fish market"],
 "so": ["Mogadishu lighthouse", "Laas Geel Somalia", "Mogadishu cathedral ruins"],
 "dj": ["Lake Assal Djibouti", "Lake Abbe Djibouti", "Gulf of Tadjoura Djibouti"],
 "km": ["Mount Karthala Comoros", "Old Friday Mosque Moroni", "Grande Comore beach"],
 "tr": ["Cappadocia balloons Turkey", "Pamukkale Turkey", "Hagia Sophia Istanbul"],
 "pk": ["Faisal Mosque Islamabad", "K2 mountain Pakistan", "Shah Jahan Mosque Thatta"],
 "af": ["Blue Mosque Mazar-i-Sharif", "Minaret of Jam Afghanistan", "Bamyan valley Afghanistan"],
 "ir": ["Naqsh-e Jahan Square Isfahan", "Nasir al-Mulk Mosque Shiraz", "Persepolis Iran"],
 "bd": ["Ahsan Manzil Dhaka", "Lalbagh Fort Dhaka", "Star Mosque Dhaka"],
 "my": ["Petronas Towers Kuala Lumpur", "Batu Caves Malaysia", "Sultan Abdul Samad Building"],
 "id": ["Borobudur temple Indonesia", "Prambanan temple", "Istiqlal Mosque Jakarta"],
 "ng": ["Zuma Rock Nigeria", "Abuja National Mosque Nigeria", "Olumo Rock Nigeria"],
 "ne": ["Niger River Niamey sunset", "Niamey Grand Mosque", "Kouré giraffes Niger"],
 "ml": ["Great Mosque of Djenne", "Bandiagara Escarpment Mali", "Timbuktu Sankore mosque"],
 "sn": ["Great Mosque of Touba", "African Renaissance Monument Dakar", "Lac Rose Senegal"],
 "td": ["Grand Mosque N'Djamena", "Ennedi Plateau Chad", "Zakouma Chad"],
 "gm": ["Arch 22 Banjul", "Kunta Kinteh Island Gambia", "Tanji beach Gambia"],
 "gn": ["Grand Mosque Conakry", "Mount Nimba Guinea", "Les Cascades Guinea"],
 "gw": ["Bissau Cathedral", "Bijagos Islands Guinea-Bissau", "Bissau Velho old town"],
 "sl": ["River No. 2 beach Sierra Leone", "Cotton Tree Freetown", "Tacugama Sierra Leone"],
 "bf": ["Loropeni ruins Burkina Faso", "Grande Mosquee de Ouagadougou", "Sindou Peaks Burkina Faso"],
 "ci": ["St Paul Cathedral Abidjan", "Abidjan Plateau skyline", "Grand-Bassam Ivory Coast"],
 "kz": ["Bayterek Tower Astana", "Khan Shatyr Astana", "Hazrat Sultan Mosque Astana"],
 "uz": ["Kalyan Minaret Bukhara", "Khiva Itchan Kala", "Shah-i-Zinda Samarkand"],
 "tm": ["Turkmenbashy Ruhy Mosque", "Darvaza gas crater Turkmenistan", "Kow Ata Turkmenistan"],
 "kg": ["Burana Tower Kyrgyzstan", "Song Kol lake Kyrgyzstan", "Ala Archa Kyrgyzstan"],
 "tj": ["Iskanderkul lake Tajikistan", "Pamir Highway Tajikistan", "Hisor Fortress Tajikistan"],
 "az": ["Palace of the Shirvanshahs Baku", "Heydar Aliyev Center Baku", "Gobustan Azerbaijan"],
 "bn": ["Kampong Ayer Brunei", "Istana Nurul Iman Brunei", "Ulu Temburong Brunei"],
 "mv": ["Maldives overwater bungalows", "Grand Friday Mosque Male", "Maldives aerial atoll"],
 "al": ["Berat Albania old town", "Ksamil Albanian Riviera", "Gjirokaster Albania"],
 "xk": ["Prizren Kosovo old town", "Gracanica Monastery Kosovo", "Rugova Canyon Kosovo"],
 "ba": ["Sarajevo Bascarsija", "Kravica waterfall Bosnia", "Gazi Husrev-beg Mosque Sarajevo"],
}

def title_from_source(src):
    base = src.rsplit("/wiki/", 1)[-1]
    return "File:" + urllib.parse.unquote(base[5:] if base.startswith("File:") else base).replace("_", " ")

# Reject non-landmark subjects: people/portraits, documents, interiors of books, generic street life.
SKIP = re.compile(r"\b(map|flag|coat of arms|seal|logo|diagram|chart|locator|svg|icon|emblem|"
                  r"banknote|coin|stamp|graph|portrait|man|woman|men|women|boy|girl|child|children|"
                  r"kid|people|person|wedding|dancer|costume|dress|player|team|protest|rally|crowd|"
                  r"market|manuscript|quran|book|page|folio|museum object|office|computer|interior|"
                  r"night)\b", re.I)

def get(url, timeout=45, retries=3):
    for a in range(retries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503) and a < retries - 1:
                time.sleep(10 * (a + 1)); continue
            raise
    raise RuntimeError("get failed")

def search(query, limit=12):
    p = {"action":"query","format":"json","generator":"search","gsrsearch":query,
         "gsrnamespace":"6","gsrlimit":str(limit),"prop":"imageinfo",
         "iiprop":"url|extmetadata|size|mime"}
    d = json.loads(get(API + "?" + urllib.parse.urlencode(p)).decode("utf-8"))
    out = []
    for pg in ((d.get("query") or {}).get("pages") or {}).values():
        ii = (pg.get("imageinfo") or [None])[0]
        if ii: out.append((pg.get("title",""), ii))
    return out

def ok_license(ii):
    em = ii.get("extmetadata") or {}
    s = (((em.get("LicenseShortName") or {}).get("value") or "") + " " +
         ((em.get("UsageTerms") or {}).get("value") or "")).lower()
    if "fair use" in s or "non-free" in s: return False
    return ("cc" in s) or ("public domain" in s) or ("attribution" in s)

def thumb_url(title, width):
    fn = (title.split(":", 1)[1] if ":" in title else title).replace(" ", "_")
    h = hashlib.md5(fn.encode("utf-8")).hexdigest()
    q = urllib.parse.quote(fn)
    return ("https://upload.wikimedia.org/wikipedia/commons/thumb/"
            + h[0] + "/" + h[0:2] + "/" + q + "/" + str(width) + "px-" + q)

def pick(results, used, want, block=frozenset()):
    out = []
    for title, ii in results:
        if len(out) >= want: break
        if title in block: continue          # permanently rejected (bad/mislabeled photo)
        if SKIP.search(title): continue
        if (ii.get("mime") or "") != "image/jpeg": continue
        w, h = ii.get("width",0), ii.get("height",0)
        if w < 1400 or h < 820: continue
        r = w / h if h else 0
        if r < 1.35 or r > 2.3: continue
        if not ok_license(ii): continue
        if title in used: continue
        used.add(title)
        out.append((title, ii, thumb_url(title, 1920 if w >= 1920 else 1280)))
    return out

def credit(ii):
    em = ii.get("extmetadata") or {}
    art = re.sub(r"<[^>]+>", "", ((em.get("Artist") or {}).get("value") or "")).strip()
    lic = ((em.get("LicenseShortName") or {}).get("value") or "").strip()
    return {"artist": art[:120] or "Wikimedia Commons", "license": lic or "CC",
            "source": (ii.get("descriptionurl") or "")}

def darken(data, path):
    im = Image.open(io.BytesIO(data)).convert("RGB")
    tw, th = 1920, 1080
    w, h = im.size
    scale = max(tw / w, th / h)
    im = im.resize((max(tw, int(w * scale + 0.5)), max(th, int(h * scale + 0.5))), Image.LANCZOS)
    w, h = im.size
    im = im.crop(((w - tw)//2, (h - th)//2, (w - tw)//2 + tw, (h - th)//2 + th))
    im = ImageEnhance.Brightness(im).enhance(0.90)
    im = ImageEnhance.Contrast(im).enhance(1.06)
    im = ImageEnhance.Color(im).enhance(0.92)
    im = Image.blend(im, Image.new("RGB", (tw, th), (0, 0, 0)), 0.28)   # dim overlay
    im.save(path, "JPEG", quality=85, optimize=True)
    return os.path.getsize(path) > 20000

def load(p):
    try: return json.load(open(p))
    except Exception: return {}

def main():
    os.makedirs(OUT, exist_ok=True)
    manifest = load(f"{OUT}/countries.json")
    credits = load(f"{OUT}/countries-credits.json")
    bl = load(f"{OUT}/blocklist.json")
    block = set(bl if isinstance(bl, list) else [])
    # never reuse a photo already chosen for ANY country (keeps photo #2 different from photo #1)
    for cc0 in credits:
        for c in credits.get(cc0, []):
            block.add(title_from_source(c["source"]))
    block = frozenset(block)
    codes = sys.argv[1:] or list(Q.keys())
    added = 0
    for cc in codes:
        have = manifest.get(cc, 0)
        if have >= WANT or cc not in Q:
            continue
        queries = Q[cc] if have == 0 else (Q2.get(cc) or Q[cc][1:] or Q[cc])
        used, cands = set(), []
        for q in queries:
            if len(cands) >= WANT - have: break
            try:
                cands += pick(search(q), used, (WANT - have) - len(cands), block)
            except Exception as e:
                print(cc, "search skip", q, str(e)[:40], file=sys.stderr)
            time.sleep(SEARCH_GAP)
        clist = list(credits.get(cc, []))
        for title, ii, tu in cands:
            idx = have + 1
            path = f"{OUT}/cc-{cc}-{idx}.jpg"
            try:
                if darken(get(tu, timeout=70), path):
                    have += 1; added += 1; clist.append(credit(ii))
                    print(cc, idx, "OK", title[:50], file=sys.stderr)
            except Exception as e:
                print(cc, "dl skip", str(e)[:50], file=sys.stderr)
            time.sleep(DL_GAP)
        if have:
            manifest[cc] = have; credits[cc] = clist
    manifest = {k: manifest[k] for k in sorted(manifest)}
    json.dump(manifest, open(f"{OUT}/countries.json","w"), ensure_ascii=False)
    json.dump(credits, open(f"{OUT}/countries-credits.json","w"), ensure_ascii=False, indent=0)
    print("added", added, "images; countries with backgrounds:", len(manifest), file=sys.stderr)

if __name__ == "__main__":
    main()
