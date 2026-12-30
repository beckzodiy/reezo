"""How big the widgets of the bot are for Telegram, which refuses more than 4096 bytes after zlib and 32768 before.

python3 scripts/widget-size.py
"""
import re
import zlib

for name in ("wordQuizWidget", "wordleWidget"):
    source = open(f"src/lib/{name}.ts", encoding="utf-8").read()
    html = re.search(r"_HTML = `(.*?)`;", source, re.S).group(1)
    for key, value in re.findall(r'^const (\w+) = "(.*)";$', source, re.M):
        html = html.replace("${%s}" % key, value)
    assert "${" not in html and "\\" not in html, "this script can't read that"
    data = html.encode()
    print(f"{name}: {len(data)} of 32768 bytes, {len(zlib.compress(data, 9))} of 4096 after zlib")
