#!/usr/bin/env python3
"""Patch v2.1 "UI 3D Gempak" — ROMBAKAN REKA BENTUK SAHAJA.
Ganti keseluruhan blok <style> dengan _audit/v21_style.css, tambah pautan
Google Fonts, kemas kini rentetan versi (2.0 -> 2.1, cache arc-relief-v2-1),
sw.js + manifest.json (theme_color navy baharu).
GAGAL KUAT jika mana-mana penanda tidak dijumpai tepat sekali.
JANGAN sentuh: id elemen, struktur DOM, teks kandungan lain, logik JS,
WEB_APP_URL baris 5, Code.gs (disemak sama bait selepas patch).
Jalankan dari folder asc-relief-converter-v2.1:  python3 _audit/patch_v21.py
"""
import hashlib
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
HTML = ROOT / "index.html"
SW = ROOT / "sw.js"
MANIFEST = ROOT / "manifest.json"
STYLE = pathlib.Path(__file__).resolve().parent / "v21_style.css"
V202 = ROOT.parent / "asc-relief-converter-v2.0.2"


def sha(p):
    return hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest()


def ganti_sekali(teks, lama, baharu, label):
    n = teks.count(lama)
    assert n == 1, f"{label}: dijumpai {n}x (jangka 1): {lama[:80]!r}"
    return teks.replace(lama, baharu)


def main():
    # 0. Pra-syarat: Code.gs v2.0.2 belum disentuh + URL baris 5 betul.
    assert sha(ROOT / "Code.gs") == sha(V202 / "Code.gs"), "Code.gs BERBEZA dari v2.0.2 — berhenti!"
    html = HTML.read_text(encoding="utf-8")
    assert "AKfycbwxlOftwv0LEpYh3dVtzD8w2bNDSrrrg5e73ytdnO2PBAUPmQ7vWyVk_YFW_jWhF5NM" in html, "WEB_APP_URL baris 5 tiada/salah — berhenti!"
    assert 'Content-Type":"text/plain"' in html or '"text/plain"' in html, "baukan CORS text/plain tiada — berhenti!"

    # 1. Ganti keseluruhan blok <style>...</style> dengan CSS baharu.
    mula = html.index("<style>\n")
    tamat = html.index("</style>", mula) + len("</style>")
    css_baharu = STYLE.read_text(encoding="utf-8").rstrip("\n")
    assert "<style>" not in css_baharu[7:], "CSS baharu ada <style> kedua — semak v21_style.css"
    html = html[:mula] + css_baharu + html[tamat:]

    # 2. Pautan Google Fonts (selepas <link rel="icon"...>).
    fon = (
        '<link rel="preconnect" href="https://fonts.googleapis.com">\n'
        '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
        '<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&family=Poppins:wght@700&family=Inter:wght@400;600;700&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet">'
    )
    html = ganti_sekali(html, '<link rel="icon" href="ikon.svg" type="image/svg+xml">',
                        '<link rel="icon" href="ikon.svg" type="image/svg+xml">\n' + fon, "pautan fon")

    # 3. Rentetan versi paparan sahaja (bukan komen sejarah JS).
    html = ganti_sekali(html, '<meta name="theme-color" content="#0f766e">',
                        '<meta name="theme-color" content="#0b2545">', "theme-color meta")
    html = ganti_sekali(html, '<title>Penukar Relief aSc (v2.0) — Komersial</title>',
                        '<title>Penukar Relief aSc (v2.1) — Komersial</title>', "tajuk")
    html = ganti_sekali(html, '<b>Penukar Relief aSc (v2.0)</b>',
                        '<b>Penukar Relief aSc (v2.1)</b>', "header p")
    html = ganti_sekali(html, 'Penukar Relief aSc v2.0 — Komersial',
                        'Penukar Relief aSc v2.1 — Komersial', "footer")
    html = ganti_sekali(html, 'const ARC_VERSI = "2.0";',
                        'const ARC_VERSI = "2.1";', "ARC_VERSI")
    html = ganti_sekali(html, 'const ARC_CACHE = "arc-relief-v2-0-2";',
                        'const ARC_CACHE = "arc-relief-v2-1";', "ARC_CACHE")
    html = ganti_sekali(html, 'versi:"v2.0"', 'versi:"v2.1"', "ping demo")
    html = ganti_sekali(html, '"Dalam talian — Komersial v2.0"',
                        '"Dalam talian — Komersial v2.1"', "lencana live")

    HTML.write_text(html, encoding="utf-8")

    # 4. sw.js — cache + komen versi sahaja.
    sw = SW.read_text(encoding="utf-8")
    sw = ganti_sekali(sw, "/* Penukar Relief aSc v2.0 — Service Worker",
                      "/* Penukar Relief aSc v2.1 — Service Worker", "sw komen")
    sw = ganti_sekali(sw, "const ARC_CACHE = 'arc-relief-v2-0-2';",
                      "const ARC_CACHE = 'arc-relief-v2-1';", "sw cache")
    SW.write_text(sw, encoding="utf-8")

    # 5. manifest.json — theme_color ikut navy header baharu sahaja.
    man = MANIFEST.read_text(encoding="utf-8")
    man = ganti_sekali(man, '"theme_color":"#0f766e"', '"theme_color":"#0b2545"', "manifest theme_color")
    MANIFEST.write_text(man, encoding="utf-8")

    # 6. Pasca-semak: Code.gs + URL + CORS kekal.
    assert sha(ROOT / "Code.gs") == sha(V202 / "Code.gs"), "Code.gs berubah semasa patch!"
    html2 = HTML.read_text(encoding="utf-8")
    assert "AKfycbwxlOftwv0LEpYh3dVtzD8w2bNDSrrrg5e73ytdnO2PBAUPmQ7vWyVk_YFW_jWhF5NM" in html2
    assert '"text/plain"' in html2 and '"Content-Type":"application/json"' not in html2
    print("patch_v21 OK: CSS + fon + versi v2.1; Code.gs/URL/CORS kekal.")


if __name__ == "__main__":
    main()
