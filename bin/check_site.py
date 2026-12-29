#!/usr/bin/env python3
"""Check the rendered site's structured data, sharing images and paper links offline."""

import argparse
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.meta = {}
        self.json_ld = []
        self.counters = []
        self.visitor_scripts = []
        self.papers = []
        self.repos = []
        self.card = self.link = None
        self.in_json = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = set(attrs.get("class", "").split())
        if tag == "script":
            self.in_json = attrs.get("type") == "application/ld+json"
            if attrs.get("id") == "visitor-filter":
                self.visitor_scripts.append("filter")
            if "data-goatcounter" in attrs:
                self.visitor_scripts.append("counter")
                self.counters.append((attrs["data-goatcounter"], attrs.get("src", "").split("?")[0]))
            if self.in_json:
                self.json_ld.append("")
        elif tag == "meta":
            self.meta[attrs.get("property") or attrs.get("name")] = attrs.get("content", "")
        elif tag == "article" and classes & {"publication-entry", "repo-card"}:
            self.card = {"id": attrs.get("id", "?")}
            cards = self.papers if "publication-entry" in classes else self.repos
            cards.append(self.card)
        elif self.card is not None and tag == "img":
            self.card["image"] = attrs.get("src", "")
        elif self.card is not None and tag == "a":
            self.link = attrs.get("href", "")
            self.label = ""
            self.is_number = "pub-num" in classes
            if {"paper-action", "full-text"} <= classes:
                self.card["full_text"] = self.link

    def handle_data(self, data):
        if self.in_json:
            self.json_ld[-1] += data
        elif self.link is not None:
            self.label += data

    def handle_endtag(self, tag):
        if tag == "script":
            self.in_json = False
        elif tag == "article":
            self.card = None
        elif tag == "a" and self.link is not None:
            if self.is_number:
                self.card["number"] = self.label.strip()
            if self.label.strip() == "Paper":
                self.card["paper"] = self.link
            self.link = None


def require(condition, message):
    if not condition:
        raise SystemExit(message)


def check_cards(papers, repos):
    require(papers, "No publications found")
    require(repos, "No repository cards found")
    diagrams = {}
    for number, paper in enumerate(papers, 1):
        key = paper["id"]
        require(paper.get("number") == str(number), f"{key} should be publication {number}")
        if "full_text" in paper:
            url = urlsplit(paper["full_text"])
            require(url.scheme in ("http", "https") and url.hostname, f"{key} has an invalid full-text link")
        require(paper.get("paper"), f"{key} has no Paper link")
        diagrams[paper["paper"]] = paper.get("image")
    for repo in repos:
        if not repo.get("paper"):
            continue
        image = diagrams.get(repo.get("paper"))
        require(repo["paper"] in diagrams and repo.get("image") == image,
                f"{repo['id']} has an unmatched Paper link or image")


def check_site(root):
    pages = {}
    for path in root.rglob("*.html"):
        page = Page()
        page.feed(path.read_text(encoding="utf-8"))
        page.close()
        if page.counters:
            require(
                page.visitor_scripts == ["filter", "counter"],
                f"{path} must filter visits before loading GoatCounter",
            )
        if "og:url" in page.meta:
            require(page.json_ld, f"{path} has no JSON-LD")
        for data in page.json_ld:
            try:
                json.loads(data)
            except json.JSONDecodeError as error:
                raise SystemExit(f"{path} has invalid JSON-LD: {error}") from error
        pages[path.relative_to(root).as_posix()] = page

    counter = root / "assets/js/count.js"
    require(counter.is_file() and counter.stat().st_size > 0, f"Missing or empty {counter}")
    images = set()
    for name in ("index.html", "publications/index.html", "repositories/index.html"):
        require(name in pages, f"Missing {name}")
        require(
            pages[name].counters == [("https://intlyc.goatcounter.com/count", "/assets/js/count.js")],
            f"{name} must load the local GoatCounter script exactly once",
        )
        meta = pages[name].meta
        require(pages[name].json_ld, f"{name} has no JSON-LD")
        image = meta.get("og:image")
        require(image and image == meta.get("twitter:image"), f"{name} needs matching share tags")
        url = urlsplit(image)
        path = Path(url.path)
        require(
            url.netloc == urlsplit(meta.get("og:url", "")).netloc
            and path.parent == Path("/assets/share") and path.suffix == ".png",
            f"{name} needs a local PNG in /assets/share",
        )
        file = root / "assets/share" / path.name
        require(file.is_file(), f"Missing {file}")
        content = file.read_bytes()
        require(content.startswith(b"\x89PNG\r\n\x1a\n"), f"Invalid PNG: {file}")
        require(int.from_bytes(content[16:20], "big") == 1200 and int.from_bytes(content[20:24], "big") == 630,
                f"{file} must match the 1200 × 630 share tags")
        require(content not in images, f"Duplicate share image: {file}")
        images.add(content)

    papers = pages["publications/index.html"].papers
    repos = pages["repositories/index.html"].repos
    check_cards(papers, repos)
    print(f"Checked {len(pages)} pages, {len(papers)} papers and {len(repos)} repositories.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", nargs="?", type=Path, default=Path("_site"))
    check_site(parser.parse_args().directory)
