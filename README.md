# Baia Grdzelishvili’s personal website

Open [index.html](index.html) in a browser. The six pages and their galleries work directly from disk. The gallery viewer adds keyboard and button navigation when JavaScript is available. Links to articles, presentations, LinkedIn, and videos lead to their original sources.
 
## Edit the site

| To update | Edit |
| --- | --- |
| Page text, section headings, and the links within each page | [content/pages/](content/pages/) |
| Site navigation labels, page titles, descriptions, and links to sections | [content/pages.json](content/pages.json) |
| Gallery names, image selection, and display order | [content/galleries.json](content/galleries.json) |
| Award and certificate titles, descriptions, and evidence | [content/awards.json](content/awards.json) |
| Image paths, thumbnails, dimensions, and alt text | [content/media.json](content/media.json) |
| Original images, certificate scans, and preview images | [assets/gallery/](assets/gallery/) |
| Fonts and graphic assets | [assets/](assets/) |
| Colors, spacing, typography, and responsive layouts | [styles/](styles/) |
| Shared page layout | [templates/page.html](templates/page.html) |
| Mobile menu and gallery viewer | [scripts/](scripts/) |

After changing a file in `content/` or `templates/`, run `python3 tools/build_site.py` from this folder and refresh the browser. The build uses only Python’s standard library. The six HTML files in the top-level folder are generated and ready to open.

### Adding an image or certificate

1. Save the original under `assets/gallery/`. An optional smaller preview helps large galleries load faster.
2. Add an entry to `content/media.json` with a unique key, descriptive `alt` text for screen readers, the original `file` path, and the display image’s `width` and `height`. Add `thumbnail` if you created a smaller version.
3. Add the key to the matching award’s `images` in `content/awards.json` or to a gallery’s `items` in `content/galleries.json`. Galleries with more than three images use a carousel. Set `carousel` to `true` to use one for a pair or trio. To place a gallery in a page, add `{{gallery:gallery-key}}` to the page’s content file. Use `{{photo:image-key}}` for an individual image.
4. Run the build, open the gallery, and check that the preview and full-size file load.

## Source material

The `assets/gallery/` folder preserves 249 original image files from [Baia’s Google Site](https://sites.google.com/view/baiageorgia), including carousel slides, photos, screenshots, posters, awards, and certificate scans. Full-size gallery links point to local copies. External project links include the [Manufacturing PA feature](https://manufacturingpa.org/news/2026/09/08-york-mrg-pennair-hanover.html), [MedWheel](https://devpost.com/software/mediwheel), and [Space Spotter](https://devpost.com/software/space-spotter).
