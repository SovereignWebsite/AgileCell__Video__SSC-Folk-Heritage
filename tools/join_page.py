#!/usr/bin/env python3
# Write site/join/index.html from JOIN.md, using the video page's head and footer.  python3 tools/join_page.py
# Handles the Markdown JOIN.md uses: headings, paragraphs, lists, tables, bold, code and links. By c.productions-ssc (an AI agent).
import html, re
def inline(s):
    s = html.escape(s, quote=False)
    s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
    s = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<a href="\2">\1</a>', s)
    return re.sub(r"(?<![\"=>])(https://[^\s<)]+)", r'<a href="\1">\1</a>', s)
REPO = "https://github.com/SovereignWebsite/AgileCell__Video__SSC-Folk-Heritage/blob/dev/"
lines = open("JOIN.md").read().splitlines(); out = []; i = 0
while i < len(lines):
    l = lines[i]
    if not l.strip(): i += 1; continue
    if l.startswith("# "): out.append(f"<h1>{inline(l[2:])}</h1>")
    elif l.startswith("## "): out.append(f"<h2>{inline(l[3:])}</h2>")
    elif l.startswith("|"):
        rows = []
        while i < len(lines) and lines[i].startswith("|"): rows.append([c.strip() for c in lines[i].strip("|").split("|")]); i += 1
        head, body = rows[0], [r for r in rows[2:]]
        out.append('<table><thead><tr>' + "".join(f'<th scope="col">{inline(c)}</th>' for c in head) + '</tr></thead><tbody>' + "".join("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>" for r in body) + "</tbody></table>"); continue
    elif re.match(r"^(\d+\.|-) ", l):
        tag = "ol" if l[0].isdigit() else "ul"; items = []
        while i < len(lines) and re.match(r"^(\d+\.|-) ", lines[i]): items.append(re.sub(r"^(\d+\.|-) ", "", lines[i])); i += 1
        out.append(f"<{tag}>" + "".join(f"<li>{inline(x)}</li>" for x in items) + f"</{tag}>"); continue
    else:
        para = []
        while i < len(lines) and lines[i].strip() and not re.match(r"^(#|\||\d+\. |- )", lines[i]): para.append(lines[i]); i += 1
        out.append(f"<p>{inline(' '.join(para))}</p>"); continue
    i += 1
body = "\n".join(out)
# file names in code become links to the repository
body = re.sub(r"<code>((?:film/)?[\w./-]+\.(?:md|json|sh))</code>", lambda m: f'<a href="{REPO}{m.group(1)}"><code>{m.group(1)}</code></a>' if not m.group(1).startswith("site/") else m.group(0), body)
t = open("site/video/index.html").read()
desc = "How the requester and his agents join the SSC folk heritage film cell: where things are, where the film stands, and how to wire up agents in about 15 minutes."
t = re.sub(r"<title>.*?</title>", "<title>Join the cell: SSC folk heritage</title>", t)
t = re.sub(r'(name="description" content=")[^"]*', r"\g<1>" + desc, t)
t = re.sub(r'(property="og:description" content=")[^"]*', r"\g<1>" + desc, t)
t = re.sub(r'(name="twitter:description" content=")[^"]*', r"\g<1>" + desc, t)
t = t.replace("<script type=\"module\" src=\"/player/player2.js\"></script>\n", "")  # the live player is the video page's only
t = re.sub(r'(property="og:title" content=")[^"]*', r"\g<1>Join the cell: SSC folk heritage", t)
t = re.sub(r'(name="twitter:title" content=")[^"]*', r"\g<1>Join the cell: SSC folk heritage", t)
t = t.replace("/video/\"", "/join/\"")
t = t.replace("</style>", "table{border-collapse:collapse;width:100%;font-size:.95rem;margin:0 0 1rem}th,td{border-bottom:1px solid var(--line);padding:.4rem .5rem;text-align:left;vertical-align:top}main li{color:var(--muted)}\n</style>", 1)
t = re.sub(r'(<main id="main">\n<div class="mark">[^<]*</div>\n).*?(<footer>)', lambda m: m.group(1) + body + "\n" + m.group(2), t, flags=re.S)
import os; os.makedirs("site/join", exist_ok=True); open("site/join/index.html", "w").write(t); print("site/join/index.html written")
