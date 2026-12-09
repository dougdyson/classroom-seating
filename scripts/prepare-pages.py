"""Prepare the teacher website from README.md; no separate copy of the prose."""
from pathlib import Path
import re
import shutil

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / '.pages-source'
REPOSITORY = 'https://github.com/dougdyson/classroom-seating/blob/main/'


def prepare():
    readme = (ROOT / 'README.md').read_text()
    # Keep documentation links useful on Pages. Images are shipped with the page.
    def link(match):
        prefix, destination = match.groups()
        if prefix.startswith('!') or re.match(r'(?:https?:|#|mailto:)', destination):
            return match.group(0)
        return f'{prefix}({REPOSITORY}{destination})'

    readme = re.sub(r'(!?\[[^\]]*\])\(([^)]+)\)', link, readme)
    OUT.mkdir(exist_ok=True)
    (OUT / '_layouts').mkdir(exist_ok=True)
    (OUT / 'index.md').write_text('---\nlayout: default\n---\n\n' + readme)
    (OUT / '_config.yml').write_text('markdown: kramdown\nkramdown:\n  input: GFM\n')
    shutil.copyfile(ROOT / 'pages/default.html', OUT / '_layouts/default.html')
    shutil.copytree(ROOT / 'docs/images', OUT / 'docs/images', dirs_exist_ok=True)
    print('Prepared .pages-source from README.md.')


if __name__ == '__main__':
    prepare()
