#!/usr/bin/env python3
"""
Update the Supplements section of the ReefDose pages: doc/en/reefdose.md and
every doc/<lang>/reefdose.<lang>.md.

The section runs from its localized heading down to the END_MARKER comment,
which is kept so the next run finds the same boundaries.

For each page:
  - Supplements are grouped by brand
  - Each brand is a collapsible <details> block showing:
      * brand name
      * count of supplements with image / total for that brand
  - Images link to the visuals of reeftech-catalog (checked out next to
    this repository, as ../reeftech-catalog)
  - Section heading and intro text are localized per language

Exit code is always 0: pre-commit detects file modifications automatically.
"""


import json
import sys
from collections import defaultdict
from pathlib import Path

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------
SCRIPT_DIR = Path(__file__).resolve().parent
CARD_DIR   = SCRIPT_DIR.parent

DOC_DIR    = CARD_DIR / "doc"

# Supplements and their bottle visuals live in reeftech-catalog, checked out
# next to this repository (like ha-reefbeat-component for the other scripts)
CATALOG_DIR = CARD_DIR.parent / "reeftech-catalog" / "supplements" / "items"
# Visuals are linked on the catalog's main branch: they are not in this repo
CATALOG_RAW = "https://raw.githubusercontent.com/Elwinmage/reeftech-catalog/main/supplements/items"
CATALOG_ISSUES = "https://github.com/Elwinmage/reeftech-catalog/issues/new?labels=supplement"


def load_supplements() -> list[dict]:
    """Supplements of the catalog, with their catalog id and visual (if any)."""
    supplements = []
    for folder in sorted(CATALOG_DIR.iterdir()):
        descriptor = folder / "supplement.json"
        if not descriptor.is_file():
            continue
        data = json.loads(descriptor.read_text(encoding="utf-8"))
        data["catalog_id"] = folder.name
        data["has_image"] = (folder / "image.webp").is_file()
        supplements.append(data)
    return supplements


SUPPLEMENTS: list[dict] = load_supplements() if CATALOG_DIR.is_dir() else []

# ---------------------------------------------------------------------------
# Per-language configuration
# Each entry: (section_heading, intro_text)
# section_heading is the localized "### Supplements" used as start marker.
# ---------------------------------------------------------------------------
LANG_CONFIG: dict[str, tuple[str, str]] = {
    "en": (
        "### Supplements",
        (
            "Here is the list of supported images for supplements, grouped by brand. "
            "If yours has a ❌, you can request its addition "
            "[here](" + CATALOG_ISSUES + ")."
        ),
    ),
    "fr": (
        "### Suppléments",
        (
            "Voici la liste des images de suppléments supportées, regroupées par marque. "
            "Si la vôtre affiche ❌, vous pouvez demander son ajout "
            "[ici](" + CATALOG_ISSUES + ")."
        ),
    ),
    "de": (
        "### Ergänzungsmittel",
        (
            "Hier ist die Liste der unterstützten Bilder für Ergänzungsmittel, nach Marke gruppiert. "
            "Wenn Ihres ein ❌ anzeigt, können Sie dessen Hinzufügung "
            "[hier](" + CATALOG_ISSUES + ") beantragen."
        ),
    ),
    "es": (
        "### Suplementos",
        (
            "Aquí está la lista de imágenes de suplementos compatibles, agrupadas por marca. "
            "Si el tuyo tiene un ❌, puedes solicitar su incorporación "
            "[aquí](" + CATALOG_ISSUES + ")."
        ),
    ),
    "it": (
        "### Integratori",
        (
            "Ecco l'elenco delle immagini supportate per gli integratori, raggruppate per marca. "
            "Se il tuo mostra un ❌, puoi richiederne l'aggiunta "
            "[qui](" + CATALOG_ISSUES + ")."
        ),
    ),
    "nl": (
        "### Supplementen",
        (
            "Hier is de lijst van de ondersteunde afbeeldingen van supplementen, gegroepeerd per merk. "
            "Staat er bij het uwe een ❌, dan kunt u de toevoeging ervan "
            "[hier](" + CATALOG_ISSUES + ") aanvragen."
        ),
    ),
    "pl": (
        "### Suplementy",
        (
            "Oto lista obsługiwanych obrazów dla suplementów, pogrupowanych według marki. "
            "Jeśli Twój wyświetla ❌, możesz poprosić o jego dodanie "
            "[tutaj](" + CATALOG_ISSUES + ")."
        ),
    ),
    "pt": (
        "### Suplementos",
        (
            "Aqui está a lista de imagens suportadas para suplementos, agrupadas por marca. "
            "Se o seu apresenta um ❌, pode solicitar a sua adição "
            "[aqui](" + CATALOG_ISSUES + ")."
        ),
    ),
}

DEFAULT_LANG = "en"

# End of the generated block in every ReefDose page
END_MARKER = "<!-- supplements:end -->"


def reefdose_page(lang: str) -> Path:
    """ReefDose page of a language."""
    if lang == DEFAULT_LANG:
        return DOC_DIR / "en" / "reefdose.md"
    return DOC_DIR / lang / f"reefdose.{lang}.md"

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def img_path(supplement: dict) -> str:
    """URL of the bottle visual of a supplement in reeftech-catalog."""
    return f"{CATALOG_RAW}/{supplement['catalog_id']}/image.webp"


def build_supplement_block(readme_path: Path, heading: str, intro: str) -> str:
    """
    Build the full Supplements section HTML, grouped by brand,
    with one collapsible <details> per brand.
    """
    brands: dict = defaultdict(list)
    for s in SUPPLEMENTS:
        brands[s["brand"]].append(s)
    for brand in brands:
        brands[brand].sort(key=lambda s: s["fullname"])

    lines = []
    lines.append(f"{heading}\n")
    lines.append(intro + "\n")

    for brand in sorted(brands.keys()):
        brand_supplements = brands[brand]
        total    = len(brand_supplements)
        with_img = sum(1 for s in brand_supplements if s["has_image"])

        summary = f"{brand} &nbsp; <sup>{with_img}/{total} 🖼️</sup>"

        lines.append("<details>")
        lines.append(f"<summary><b>{summary}</b></summary>\n")
        lines.append("<table>")

        for s in brand_supplements:
            name = s["fullname"].split(" - ", 1)[-1]
            if s["has_image"]:
                src = img_path(s)
                lines.append(
                    f"<tr><td>✅</td>"
                    f"<td>{name}</td>"
                    f"<td><img style='width:20%;' src='{src}'/></td></tr>"
                )
            else:
                lines.append(
                    f"<tr><td>❌</td>"
                    f"<td colspan='2'>{name}</td></tr>"
                )

        lines.append("</table>")
        lines.append("</details>\n")

    return "\n".join(lines)


def update_readme(readme_path: Path, lang: str) -> bool:
    """
    Replace the Supplements section of a ReefDose page.
    Returns True if the file was modified.
    """
    if not readme_path.exists():
        print(f"  SKIP (not found): {readme_path}")
        return False

    heading, intro = LANG_CONFIG.get(lang, LANG_CONFIG[DEFAULT_LANG])
    data = readme_path.read_text(encoding="utf-8")

    if END_MARKER not in data:
        print(f"  SKIP (marker '{END_MARKER}' not found): {readme_path}")
        return False
    end = data.index(END_MARKER)
    # Last localized heading before the marker: the same words may title
    # another section earlier in the page.
    start = data.rfind(heading + "\n", 0, end)
    if start < 0:
        print(f"  SKIP (heading '{heading}' not found): {readme_path}")
        return False

    new_section = build_supplement_block(readme_path, heading, intro)
    updated = data[:start] + new_section + "\n" + data[end:]

    if updated == data:
        print(f"  OK        : {readme_path}")
        return False
    else:
        readme_path.write_text(updated, encoding="utf-8")
        print(f"  UPDATED   : {readme_path}")
        return True


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
def main() -> None:
    if not SUPPLEMENTS:
        print(f"SKIP: no reeftech-catalog checkout at {CATALOG_DIR}")
        sys.exit(0)
    print(f"Loaded {len(SUPPLEMENTS)} supplements.")
    print("Checking Supplements section in the ReefDose pages...")
    changed = False

    if DOC_DIR.exists():
        for lang_dir in sorted(DOC_DIR.iterdir()):
            if not lang_dir.is_dir() or lang_dir.name == "img":
                continue
            changed |= update_readme(reefdose_page(lang_dir.name), lang_dir.name)

    if changed:
        print("\n⚠  ReefDose pages were updated.")
    else:
        print("\n✓  All ReefDose pages are up to date.")
    sys.exit(0)


if __name__ == "__main__":
    main()
