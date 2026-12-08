"""Bounded RSS parser for the opt-in author workflow, not a runtime dependency.

Python's maintained standard-library XML/HTML parsers do not execute markup.
Reject all DTD/entity declarations before XML parsing; never dereference URLs.
"""
import sys
import json
import re
from datetime import timezone
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser
from urllib.parse import urlsplit
from xml.etree import ElementTree

MAX_BYTES = 4 * 1024 * 1024
MEDIA = "{http://search.yahoo.com/mrss/}"
CONTENT = "{http://purl.org/rss/1.0/modules/content/}encoded"
IMAGE_HOSTS = {"cdn-images-1.medium.com", "cdn-images-2.medium.com", "miro.medium.com"}


def safe_image(url):
    if not url or re.search(r"[\x00-\x20\x7f\\]", url):
        return False
    try:
        parsed = urlsplit(url)
        return (parsed.scheme == "https" and parsed.hostname in IMAGE_HOSTS
                and not parsed.username and not parsed.password and not parsed.port and not parsed.fragment)
    except ValueError:
        return False


class ExcerptParser(HTMLParser):
    BLOCKS = {"p", "br", "div", "li", "section", "article", "h1", "h2", "h3", "h4", "blockquote", "pre", "figcaption", "figure", "hr"}
    HIDDEN = {"script", "style", "template", "noscript", "iframe", "object", "svg", "head"}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []
        self.hidden = []
        self.image = None

    def handle_starttag(self, tag, attrs):
        if tag in self.HIDDEN:
            self.hidden.append(tag)
            return
        if self.hidden:
            return
        if tag in self.BLOCKS:
            self.parts.append(" ")
        if tag == "img" and not self.image:
            attrs = dict(attrs)
            source = attrs.get("src") or attrs.get("data-src")
            if safe_image(source):
                self.image = (source, (attrs.get("alt") or "").strip())

    def handle_endtag(self, tag):
        if self.hidden:
            if self.hidden[-1] == tag:
                self.hidden.pop()
            return
        if tag in self.BLOCKS:
            self.parts.append(" ")

    def handle_data(self, data):
        if not self.hidden:
            self.parts.append(data)

    def result(self):
        return " ".join("".join(self.parts).split())


def text(element, name):
    child = element.find(name)
    if child is None:
        return ""
    return "".join(child.itertext()).strip()


def parse_feed(raw):
    if len(raw) > MAX_BYTES:
        raise ValueError("RSS document exceeds 4 MiB")
    # Strict UTF-8 avoids alternative encodings bypassing the declaration check.
    source = raw.decode("utf-8-sig")
    if re.search(r"<!\s*(?:DOCTYPE|ENTITY)\b", source, re.I):
        raise ValueError("DTD and entity declarations are forbidden")
    root = ElementTree.fromstring(source)
    if root.tag != "rss" or root.find("channel") is None:
        raise ValueError("Expected an RSS channel, not an HTML/error response")
    items = root.findall("./channel/item")
    if not items or len(items) > 250:
        raise ValueError("Expected 1 to 250 RSS articles")
    articles = []
    for number, item in enumerate(items, 1):
        title = text(item, "title")
        href = text(item, "link") or text(item, "guid")
        if not title or not href or len(title) > 1000 or len(href) > 4096:
            raise ValueError(f"RSS item {number}: invalid title or link")
        try:
            date = parsedate_to_datetime(text(item, "pubDate"))
            if not date or date.tzinfo is None:
                raise ValueError("Missing timezone")
            published = date.astimezone(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
        except (TypeError, ValueError, OverflowError):
            raise ValueError(f"RSS item {number}: invalid publication date") from None
        description = text(item, "description")
        full_content = text(item, CONTENT)
        parser = ExcerptParser()
        parser.feed(description or full_content)
        parser.close()
        summary = parser.result()
        if len(summary) > 320:
            summary = summary[:319].rsplit(" ", 1)[0] or summary[:319]
            summary += "\u2026"
        article = {"Title": title, "Href": href, "Description": summary, "PublishedAt": published}
        image = None
        for tag in (f"{MEDIA}thumbnail", f"{MEDIA}content", "enclosure"):
            for node in item.findall(f".//{tag}"):
                source_url = node.get("url")
                media_type = node.get("type", "")
                if safe_image(source_url) and (not media_type or media_type.startswith("image/")) and node.get("medium", "image") == "image":
                    image = (source_url, "")
                    break
            if image:
                break
        if not image:
            image = parser.image
        if not image and description and full_content:
            image_parser = ExcerptParser()
            image_parser.feed(full_content)
            image_parser.close()
            image = image_parser.image
        if image:
            article["Image"] = image[0]
            if image[1]:
                article["ImageAlt"] = image[1][:500]
        categories = list(dict.fromkeys(" ".join("".join(node.itertext()).split()) for node in item.findall("category")))
        categories = [category for category in categories if category and len(category) <= 120][:20]
        if categories:
            article["Categories"] = categories
        articles.append(article)
    return articles


if __name__ == "__main__":
    try:
        raw = sys.stdin.buffer.read(MAX_BYTES + 1)
        articles = parse_feed(raw)
        # ASCII JSON is portable across Windows console code pages.
        sys.stdout.write(json.dumps(articles, ensure_ascii=True))
    except (ValueError, ElementTree.ParseError, UnicodeError, RecursionError) as error:
        sys.stderr.write(f"RSS parsing failed: {error}\n")
        sys.exit(1)
