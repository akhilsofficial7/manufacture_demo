"""Run once after buying the domain:  python set-domain.py www.example.com"""
import sys
from pathlib import Path
domain = sys.argv[1].replace("https://", "").strip("/")
for name in ["index.html", "products.html", "machinery.html", "about.html", "contact.html", "robots.txt", "sitemap.xml"]:
    path = Path(__file__).with_name(name)
    path.write_bytes(path.read_bytes().replace(b"www.YOUR-DOMAIN.com", domain.encode()))
    print("updated", name)
