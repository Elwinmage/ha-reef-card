#!/usr/bin/env python3
"""Check that the translation keys we use in third-party integrations still exist.

The card (and reeftank) find the entities of integrations we do not maintain
(the two chihiros integrations, TheMicDiet/chihiros-led-control and
SH1FT-W/chihiros, for the Chihiros dosing pumps) by their
``translation_key``: these keys are our ids.
An upstream release renaming one silently breaks the view. An integration
without translation keys (seneye, krisrice1990-alt/seneye) is followed by the
keys and English names of its entity descriptions, read from its Python
files (``python`` in ``third_party.json``): Home Assistant derives the object
ids the card finds them by from those names, so the card also lists them
between ``check-third-party: names-begin`` and ``names-end`` (``names`` on
the consumer), and a name that moved upstream is reported (``--update``
writes the new one). This script:

1. gets each third-party repository (``third_party.json``) at the head of its
   branch: a clone kept in ``.third_party/`` (fetched again each run), or a
   local checkout given with ``--local NAME=PATH``;
2. reads the entity translation keys it publishes (its ``strings.json`` or
   ``translations/en.json``, the first of ``strings`` that exists, ``entity``
   section) with their English names;
3. collects the keys our code uses: the ``check-third-party: uses a, b``
   comments of the card, the ``TK_* = "key"`` (``SH_*`` for SH1FT-W)
   constants of reeftank (from a
   sibling checkout, else a clone), ...;
4. fails when a key we use no longer exists upstream, and reports what moved
   since the snapshot kept in ``third_party.lock.json``.

``--update`` also repairs what it can: a key we use that vanished while a new
key carries the very same English name (and platform) is a rename, which is
applied to our files; the snapshot is then rewritten. What it cannot repair
is listed and the exit code is 1.

Run by pre-commit (offline: the last clone, or a warning) and by the
"Third-party translations" workflow (weekly: opens a pull request with the
update, fails when a key cannot be repaired).

    python scripts/check_third_party.py                 # check
    python scripts/check_third_party.py --update        # repair + new snapshot
    python scripts/check_third_party.py --strict        # fail on any upstream change
    python scripts/check_third_party.py --local chihiros=../chihiros-led-control
"""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

SCRIPT_DIR = Path(__file__).resolve().parent
CARD_ROOT = SCRIPT_DIR.parent
CONFIG = SCRIPT_DIR / "third_party.json"
LOCK = SCRIPT_DIR / "third_party.lock.json"
CACHE = CARD_ROOT / ".third_party"

GREEN, RED, YELLOW, BOLD, NC = "\033[0;32m", "\033[0;31m", "\033[1;33m", "\033[1m", "\033[0m"

# How a consumer declares the keys it uses ("comment" or "constant")
PATTERNS = {
    # // check-third-party: uses pump_schedule, pump_daily_dose
    # (one line: the keys of the next lines are on their own comment)
    "comment": re.compile(r"check-third-party:[ \t]*uses[ \t]+([A-Za-z0-9_, \t]+)"),
    # TK_DOSE: Final = "pump_dose"
    "constant": re.compile(r"^TK_[A-Z0-9_]+\s*(?::\s*\w+)?\s*=\s*\"([a-z0-9_]+)\"", re.M),
    # SH_DOSE: Final = "dose" (reeftank: the keys of SH1FT-W's integration)
    "sh_constant": re.compile(r"^SH_[A-Z0-9_]+\s*(?::\s*\w+)?\s*=\s*\"([a-z0-9_]+)\"", re.M),
}


@dataclass
class Repo:
    """A git repository: a third-party integration, or one of our consumers."""

    name: str
    url: str
    branch: str = "main"
    sibling: str | None = None
    path: Path | None = None
    commit: str | None = None
    offline: bool = False

    def get(self, local: dict[str, Path], fetch: bool) -> None:
        """Set ``path`` (and ``commit``): local checkout, sibling, or clone."""
        if self.name in local:
            self.path = local[self.name]
        elif self.sibling and (CARD_ROOT.parent / self.sibling / ".git").exists() and not fetch:
            self.path = CARD_ROOT.parent / self.sibling
        else:
            self.path = CACHE / self.name
            self._clone_or_fetch()
        self.commit = _git(self.path, "rev-parse", "HEAD")

    def _clone_or_fetch(self) -> None:
        assert self.path is not None
        try:
            if (self.path / ".git").exists():
                _git(self.path, "fetch", "--depth", "1", "origin", self.branch)
                _git(self.path, "reset", "--hard", "FETCH_HEAD")
            else:
                CACHE.mkdir(exist_ok=True)
                subprocess.run(
                    ["git", "clone", "--quiet", "--depth", "1", "--branch", self.branch, self.url, str(self.path)],
                    check=True,
                    capture_output=True,
                    text=True,
                    env=_git_env(),
                )
        except (subprocess.CalledProcessError, FileNotFoundError) as err:
            if not (self.path / ".git").exists():
                raise RuntimeError(f"{self.name}: cannot get {self.url}: {err}") from err
            # Offline: the last copy fetched
            self.offline = True


@dataclass
class Consumer:
    """Files of ours using the keys of a third-party integration."""

    repo: str  # "card", or the name of a repository of `consumers`
    files: list[str]
    pattern: str
    # key -> files declaring it
    keys: dict[str, set[Path]] = field(default_factory=dict)
    # every file read: a rename is applied to all of them (a key is also
    # written where it is not declared, a dialog row say)
    scanned: set[Path] = field(default_factory=set)


def _git_env() -> dict[str, str]:
    """The environment for git commands run on another repository.

    Run by a pre-commit hook, this script inherits what `git commit` exports to
    its hooks: GIT_INDEX_FILE (the index of the commit being made), GIT_DIR...
    A `git clone` or `git reset --hard` in a third-party checkout would then
    write that checkout's tree into the index of our commit, whose objects are
    not in our repository ("invalid object ... Error building trees"). They are
    dropped, so that each command only sees the repository it is given.
    """
    return {key: value for key, value in os.environ.items() if not key.startswith("GIT_")}


def _git(path: Path, *args: str) -> str:
    return subprocess.run(
        ["git", "-C", str(path), *args],
        check=True,
        capture_output=True,
        text=True,
        env=_git_env(),
    ).stdout.strip()


def load_json(path: Path, default: Any = None) -> Any:
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


def published_keys(repo_path: Path, strings: list[str]) -> dict[str, dict[str, str]]:
    """{platform: {translation_key: English name}} of an integration, from the
    first of its files that exists (``strings.json`` is only a source: some
    integrations publish ``translations/en.json`` alone). Empty without any."""
    path = next((repo_path / name for name in strings if (repo_path / name).exists()), None)
    data = load_json(path, {}) if path else {}
    out: dict[str, dict[str, str]] = {}
    for platform, keys in sorted((data.get("entity") or {}).items()):
        out[platform] = {
            key: str((value or {}).get("name", "")) for key, value in sorted(keys.items())
        }
    return out


# A description: key="nh3", ... name="Ammonia (NH3)"
_DESCRIPTION = re.compile(r'key="([a-z0-9_]+)",\s*\n\s*name="([^"]+)"')
# A class: _attr_name = "Status" ... super().__init__(..., "status")
_ATTR_NAME = re.compile(r'_attr_name\s*=\s*"([^"]+)"')
_INIT_KEY = re.compile(r'super\(\)\.__init__\([^)]*?"([a-z0-9_]+)"\s*\)', re.S)
# A line of the names block of a consumer: nh3: "Ammonia (NH3)",
_NAME_LINE = re.compile(r'^\s*([a-z0-9_]+):\s*"([^"]*)",?\s*$', re.M)


def published_python(repo_path: Path, files: list[str]) -> dict[str, dict[str, str]]:
    """{platform: {key: English name}} read from the entity descriptions and
    classes of an integration that has no translation keys."""
    out: dict[str, dict[str, str]] = {}
    for name in files:
        path = repo_path / name
        if not path.exists():
            continue
        text = path.read_text(encoding="utf-8")
        keys = out.setdefault(path.stem, {})
        for key, label in _DESCRIPTION.findall(text):
            keys[key] = label
        for block in re.split(r"\nclass ", text)[1:]:
            label = _ATTR_NAME.search(block)
            init = _INIT_KEY.search(block)
            if label and init:
                keys[init.group(1)] = label.group(1)
    return {platform: dict(sorted(keys.items())) for platform, keys in sorted(out.items()) if keys}


def used_names(files: set[Path]) -> dict[str, tuple[str, Path]]:
    """{key: (English name, file)} of the names blocks of our files."""
    found: dict[str, tuple[str, Path]] = {}
    for path in files:
        text = path.read_text(encoding="utf-8")
        start = text.find("check-third-party: names-begin")
        end = text.find("check-third-party: names-end", start)
        if start < 0 or end < 0:
            continue
        for key, label in _NAME_LINE.findall(text[start:end]):
            found[key] = (label, path)
    return found


def used_keys(consumer: Consumer, root: Path) -> None:
    """Fill ``consumer.keys`` from its files under ``root``."""
    pattern = PATTERNS[consumer.pattern]
    for glob in consumer.files:
        for path in sorted(root.glob(glob)):
            if not path.is_file():
                continue
            consumer.scanned.add(path)
            for match in pattern.finditer(path.read_text(encoding="utf-8")):
                for key in re.split(r"[,\s]+", match.group(1)):
                    if key:
                        consumer.keys.setdefault(key, set()).add(path)


def flat(published: dict[str, dict[str, str]]) -> dict[str, tuple[str, str]]:
    """{key: (platform, name)}; a key published on several platforms is
    the same id for us (the card files entities by key only)."""
    return {key: (platform, name) for platform, keys in published.items() for key, name in keys.items()}


def find_rename(key: str, old: dict[str, tuple[str, str]], new: dict[str, tuple[str, str]]) -> str | None:
    """The new key of a vanished one: same platform and English name, and
    unknown before. None when there is no such key, or several."""
    if key not in old:
        return None
    platform, name = old[key]
    candidates = [
        k for k, (p, n) in new.items() if k not in old and p == platform and n == name and name
    ]
    return candidates[0] if len(candidates) == 1 else None


def _shown(path: Path) -> str:
    """A path of ours, from the folder holding the repositories."""
    try:
        return str(path.relative_to(CARD_ROOT.parent))
    except ValueError:
        return str(path)


def rename_in_files(files: set[Path], old: str, new: str) -> None:
    """Replace a key, as a whole word, in our files."""
    word = re.compile(rf"(?<![A-Za-z0-9_]){re.escape(old)}(?![A-Za-z0-9_])")
    for path in files:
        text = path.read_text(encoding="utf-8")
        path.write_text(word.sub(new, text), encoding="utf-8")


def diff(old: dict[str, tuple[str, str]], new: dict[str, tuple[str, str]]) -> tuple[list[str], list[str], list[str]]:
    removed = sorted(set(old) - set(new))
    added = sorted(set(new) - set(old))
    renamed = sorted(k for k in set(old) & set(new) if old[k] != new[k])
    return removed, added, renamed


def check(name: str, spec: dict[str, Any], args: argparse.Namespace, local: dict[str, Path], lock: dict[str, Any]) -> tuple[int, dict[str, Any] | None]:
    """Check one third-party integration; (errors, its new lock entry)."""
    repo = Repo(name, spec["repo"], spec.get("branch", "main"), spec.get("sibling"))
    try:
        repo.get(local, fetch=True)
    except RuntimeError as err:
        print(f"{YELLOW}⚠ {err}: not checked{NC}")
        return (1 if args.strict else 0), None
    assert repo.path is not None
    if "python" in spec:
        published = published_python(repo.path, spec["python"])
    else:
        published = published_keys(repo.path, spec["strings"])
    current = flat(published)
    known = flat(lock.get(name, {}).get("keys", {}))
    where = f"{repo.commit[:10] if repo.commit else '?'}{' (offline copy)' if repo.offline else ''}"
    print(f"{BOLD}{name}{NC} {spec['repo']} @ {where}: {len(current)} keys")
    if not current:
        # Its files moved: one error, not every key we use reported as removed
        files = ", ".join(spec.get("python") or spec["strings"])
        print(f"{RED}✗ no key found in {files}: moved upstream? (fix {CONFIG.name}){NC}")
        return 1, None

    consumers = [Consumer(c["repo"], c["files"], c["pattern"]) for c in spec.get("consumers", [])]
    with_names = {id(consumer) for consumer, c in zip(consumers, spec.get("consumers", [])) if c.get("names")}
    for consumer in consumers:
        if consumer.repo == "card":
            root = CARD_ROOT
        else:
            other = spec.get("consumer_repos", {}).get(consumer.repo, {})
            source = Repo(consumer.repo, other.get("repo", ""), other.get("branch", "main"), other.get("sibling"))
            try:
                source.get(local, fetch=False)
            except RuntimeError as err:
                print(f"{YELLOW}⚠ {err}: its keys are not checked{NC}")
                continue
            assert source.path is not None
            root = source.path
        used_keys(consumer, root)

    errors = 0
    for consumer in consumers:
        for key in sorted(consumer.keys):
            if key in current:
                continue
            files = consumer.keys[key]
            renamed = find_rename(key, known, current)
            shown = ", ".join(_shown(p) for p in sorted(files))
            if renamed and args.update:
                rename_in_files(consumer.scanned, key, renamed)
                print(f"{GREEN}✓ {consumer.repo}: {key} renamed upstream to {renamed}, updated in {shown}{NC}")
            elif renamed:
                print(f"{RED}✗ {consumer.repo}: {key} is now {renamed} upstream (--update applies it){NC}")
                errors += 1
            else:
                print(f"{RED}✗ {consumer.repo}: {key} no longer exists upstream ({shown}){NC}")
                errors += 1

    # The names the object ids derive from (integrations without keys)
    for consumer in consumers:
        if id(consumer) not in with_names:
            continue
        for key, (label, path) in sorted(used_names(consumer.scanned).items()):
            upstream = current.get(key, (None, None))[1]
            if upstream is None or upstream == label:
                continue
            if args.update:
                text = path.read_text(encoding="utf-8")
                path.write_text(text.replace(f'{key}: "{label}"', f'{key}: "{upstream}"'), encoding="utf-8")
                print(f"{GREEN}✓ {consumer.repo}: name of {key} is now {upstream!r} upstream, updated in {_shown(path)}{NC}")
            else:
                print(f"{RED}✗ {consumer.repo}: {key} is named {upstream!r} upstream, not {label!r} (--update applies it){NC}")
                errors += 1

    removed, added, changed = diff(known, current)
    if known and (removed or added or changed):
        print(f"{YELLOW}  upstream changes since the snapshot:{NC}")
        for label, keys in (("removed", removed), ("added", added), ("platform/name changed", changed)):
            if keys:
                print(f"    {label}: {', '.join(keys)}")
        if args.strict and not args.update:
            errors += 1
    elif not known:
        print(f"{YELLOW}  no snapshot yet (--update writes it){NC}")
    total = sum(len(c.keys) for c in consumers)
    if not errors:
        print(f"{GREEN}  ✓ the {total} keys we use exist upstream{NC}")
    entry = {"repo": spec["repo"], "branch": repo.branch, "commit": repo.commit, "keys": published}
    # A key left broken keeps the old snapshot: its rename is still to find
    return errors, (None if errors else entry)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--update", action="store_true", help="apply the renames and rewrite the snapshot")
    parser.add_argument("--strict", action="store_true", help="fail on any upstream change since the snapshot")
    parser.add_argument("--local", action="append", default=[], metavar="NAME=PATH", help="use a local checkout")
    parser.add_argument("--only", help="check this integration only")
    args = parser.parse_args(argv)

    local = {}
    for item in args.local:
        name, _sep, path = item.partition("=")
        local[name] = Path(path).resolve()
    config = load_json(CONFIG, {})
    lock = load_json(LOCK, {})
    new_lock = dict(lock)
    errors = 0
    for name, spec in config.items():
        if args.only and name != args.only:
            continue
        found, entry = check(name, spec, args, local, lock)
        errors += found
        if entry is not None:
            new_lock[name] = entry
    if args.update and new_lock != lock:
        LOCK.write_text(json.dumps(new_lock, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"{GREEN}snapshot written: {LOCK.relative_to(CARD_ROOT)}{NC}")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
