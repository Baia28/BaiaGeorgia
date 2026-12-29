#!/usr/bin/env python3
"""Assemble static HTML pages from the editable content and shared template."""

from html import escape
import json
from pathlib import Path
import re
from string import Template

ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / "content"
TOKEN = re.compile(r"\{\{\s*(image|photo|gallery|awards):([a-z0-9-]+)\s*\}\}")


def read_json(filename):
    return json.loads((CONTENT / filename).read_text(encoding="utf-8"))


def build():
    pages = read_json("pages.json")
    owner = next(page["title"] for page in pages if page["id"] == "index")
    assets = read_json("media.json")
    collections = read_json("galleries.json")
    awards = read_json("awards.json")
    template = Template((ROOT / "templates/page.html").read_text(encoding="utf-8"))

    def image(key, css_class="", eager=False):
        item = assets[key]
        path = item.get("thumbnail", item.get("file"))
        if not path:
            raise ValueError(f"Image {key} has no local file")
        if not (ROOT / path).is_file():
            raise FileNotFoundError(path)
        attributes = 'fetchpriority="high"' if eager else 'loading="lazy" decoding="async"'
        return (f'<img class="{css_class}" src="{escape(path)}" alt="{escape(item["alt"])}" '
                f'width="{item["width"]}" height="{item["height"]}" {attributes}>')

    def photo(key):
        filename = assets[key]["file"]
        if not (ROOT / filename).is_file():
            raise FileNotFoundError(filename)
        return (f'<a class="photo-link" href="{escape(filename)}" data-image>'
                f'{image(key)}<span class="zoom-mark" aria-hidden="true">↗</span></a>')

    def gallery(key, group):
        keys = group["items"]
        title = escape(group["title"])
        carousel = len(keys) > 1 and group.get("carousel", len(keys) > 3)
        grid_class = "media-grid carousel-track" if carousel else "media-grid"
        tiles = "\n".join(f'<li>{photo(item)}</li>' for item in keys)
        controls = ""
        if carousel:
            controls = (
                '<div class="carousel-controls" hidden>'
                '<button type="button" data-slide="-1" aria-label="Previous image">←</button>'
                f'<span class="carousel-position" aria-live="polite">1 / {len(keys)}</span>'
                '<button type="button" data-slide="1" aria-label="Next image">→</button></div>')
        return (f'<div class="media-gallery" id="gallery-{key}" data-album role="group" aria-label="{title}">'
                f'<ul class="{grid_class}" role="list">\n{tiles}\n</ul>{controls}</div>')

    def award_list(key):
        records = awards[key]
        rows = []
        for record in records:
            slug = record["id"]
            title = escape(record["title"])
            description = escape(record["description"])
            label = (f'<span class="award-label"><strong>{title}</strong>'
                     f'<span class="award-description">{description}</span></span>')
            items = record.get("images", [])
            evidence = gallery(slug, {"title": record["title"], "items": items, "carousel": True}) if items else ""
            links = record.get("links", [])
            if links:
                evidence += '<ul class="award-links">' + ''.join(
                    f'<li><a href="{escape(url)}">{escape(name)}</a></li>' for name, url in links
                ) + '</ul>'
            if evidence:
                label = (f'<details class="detail-panel"><summary>{label}</summary>'
                         f'<div class="detail-body">{evidence}</div></details>')
            rows.append(f'<li id="{slug}">{label}</li>')
        return f'<p class="award-count">{len(records)} records</p><ul class="award-list" role="list">\n' + '\n'.join(rows) + '</ul>'

    for page in pages:
        key = page["id"]
        title = escape(page["title"])
        description = escape(page["description"])
        navigation = "".join(
            f'<a href="{entry["id"]}.html"'
            + (' aria-current="page"' if key == entry["id"] else '')
            + f'>{escape(entry["nav"])}</a>'
            for entry in pages if entry["id"] != "contact"
        )
        source = (CONTENT / "pages" / f"{key}.html").read_text(encoding="utf-8")
        render = {"gallery": lambda name: gallery(name, collections[name]), "image": image,
                  "photo": photo, "awards": award_list}
        body = TOKEN.sub(lambda match: render[match[1]](match[2]), source)
        header = ""
        if key != "index":
            banner = assets[page["banner"]]
            feature = page.get("feature")
            intro_class = "page-intro portfolio-intro" if feature else "page-intro"
            intro_copy = (
                '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a></nav>'
                f'<h1>{title}</h1>')
            if feature:
                intro_copy = (f'<div>{intro_copy}<p class="portfolio-lede">{escape(feature["intro"])}</p></div>'
                              f'{image(feature["photo"], "portfolio-portrait", eager=True)}')
            header = (
                f'<div class="{intro_class}"><img class="banner-art" src="{escape(banner["file"])}" alt="">'
                f'<div class="wrap">{intro_copy}</div></div>')
            if page.get("sections"):
                anchors = "".join(
                    f'<a href="#{escape(anchor)}">{escape(label)}</a>'
                    for anchor, label in page["sections"])
                header += (
                    '<div class="section-nav"><nav class="wrap" aria-label="On this page">'
                    + anchors + '</nav></div>')
        output = template.substitute(
            signature=escape(owner.split(maxsplit=1)[0]),
            title=title if key == "index" else f"{title} · Baia Grdzelishvili",
            description=description,
            navigation=navigation,
            contact_current=' aria-current="page"' if key == 'contact' else '',
            page_class="home-page" if key == "index" else f"inner-page {key}-page",
            header=header,
            body=body,
        )
        (ROOT / f"{key}.html").write_text(output, encoding="utf-8")
    print(f"Built {len(pages)} pages")


if __name__ == "__main__":
    build()
