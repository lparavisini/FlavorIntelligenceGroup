"""Sort the paper list by year, preserving patents and the four-paper preview."""

import re
from pathlib import Path

PUBLICATIONS_PATH = Path(__file__).with_name("publications.html")
UTILS_PATH = Path(__file__).with_name("utils.js")


def publication_year(entry):
    """Read the year from metadata, rather than DOI or title numbers."""
    metadata = re.search(r'<p class="pub-meta">(.*?)</p>', entry, re.DOTALL)
    year = re.search(r"·\s*((?:19|20)\d{2})", metadata.group(1) if metadata else "")
    return int(year.group(1)) if year else 0


def main():
    content = PUBLICATIONS_PATH.read_text()
    listing = re.search(
        r'(<ul class="pub-list" id="paper-list">)(.*?)(</ul>)',
        content,
        re.DOTALL,
    )
    if not listing:
        raise SystemExit("Could not find the paper-list element; no changes made.")

    entries = re.findall(
        r'<li class="pub-entry"(?: hidden(?:="")?)?>.*?</li>',
        listing.group(2),
        re.DOTALL,
    )
    if not entries:
        raise SystemExit("No papers found; no changes made.")

    count = re.search(r"const RECENT_PAPER_COUNT = (\d+);", UTILS_PATH.read_text())
    if not count:
        raise SystemExit("Could not read RECENT_PAPER_COUNT; no changes made.")

    entries.sort(key=publication_year, reverse=True)
    for index, entry in enumerate(entries):
        entry = re.sub(r' hidden(?:="")?', "", entry, count=1)
        if index >= int(count.group(1)):
            entry = entry.replace('<li class="pub-entry">', '<li class="pub-entry" hidden>', 1)
        entries[index] = entry

    body = "\n            " + "\n\n            ".join(entries) + "\n          "
    updated = content[:listing.start(2)] + body + content[listing.end(2):]
    PUBLICATIONS_PATH.write_text(updated)
    print(f"Sorted {len(entries)} papers by year. Run Prettier to format the HTML.")


if __name__ == "__main__":
    main()
