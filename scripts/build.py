"""Package only public Diamond website assets; backend, tests and secrets stay private."""
from pathlib import Path
import shutil
import json
from html import escape
root = Path(__file__).resolve().parents[1]
out = root / 'dist'
if out.exists():
    shutil.rmtree(out)
out.mkdir()
for source in root.iterdir():
    if source.is_file() and (
        source.suffix in {'.html', '.css', '.js', '.xml', '.txt'}
        or source.name in {'availability.json', 'nz-availability.json'}
    ):
        shutil.copy2(source, out / source.name)
# Edit guest-reviews.json to publish a review on every relevant page.
reviews = json.loads((root / 'guest-reviews.json').read_text(encoding='utf-8'))

def review_section(destination):
    cards = []
    for review in reviews:
        if destination != 'all' and review['destination'] != destination:
            continue
        name = escape(review['name'])
        quote = escape(review['quote'])
        rating = review['rating']
        stars = '★' * rating + '☆' * (5 - rating)
        url = review.get('url')
        link = (
            f'<a class="guest-review-link" href="{escape(url, quote=True)}" target="_blank" rel="noopener">Read the full review ↗</a>'
            if url else ''
        )
        cards.append(f"""<figure class="guest-review-card">
  <div class="guest-review-stars" aria-label="{rating} out of 5 stars">{stars}</div>
  <blockquote>“{quote}”</blockquote>
  <figcaption><strong>{name}</strong>Google review{('<br>' + link) if link else ''}</figcaption>
</figure>""")
    return f"""<section class="guest-reviews" aria-labelledby="guest-reviews-heading">
  <h2 id="guest-reviews-heading">What our guests <em>say.</em></h2>
  <div class="guest-review-grid">{''.join(cards)}</div>
  <a class="guest-reviews-all" href="https://www.google.com/maps?cid=13461053937669930272" target="_blank" rel="noopener">Read our Google reviews ↗</a>
</section>"""

for filename, destination in [('index.html', 'all'), ('japan.html', 'japan')]:
    page = out / filename
    markup = page.read_text(encoding='utf-8')
    placeholder = f'<!-- guest-reviews:{destination} -->'
    assert markup.count(placeholder) == 1, f'Missing guest reviews placeholder in {filename}'
    page.write_text(markup.replace(placeholder, review_section(destination)), encoding='utf-8')

shutil.copytree(root / 'images', out / 'images')
shutil.copytree(root / 'terms', out / 'terms')
(out / '_routes.json').write_text('{"version":1,"include":["/*"],"exclude":[]}\n')
print('Built Diamond static website in dist; API routes handled by Pages Functions.')
