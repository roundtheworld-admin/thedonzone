# Writing for The Dón Zone

The résumé lives at the root. The blog lives at /blog/. Every post gets its own page, share preview and place in the index. The newest dated post takes the lead spot. Existing undated pieces keep their original order.

## Add or edit a post

1. For a new article, copy `posts/_template.md` to `posts/my-short-title.md`. Use lowercase letters, numbers and hyphens. For an edit, keep the existing filename to preserve the URL.
2. Set the title, category, one-sentence summary and actual date in YYYY-MM-DD format. The date is optional. Keep the metadata together, then leave a blank line before the article. Replace the sample content.
3. To add a cover, put a landscape image in `blog/images/` and add the two lines below to the metadata. A 3:2 crop with the subject near the center works well. Omit both lines to use the default graphic.
4. Remove `Draft: true` when ready for a generated page. Run `node build-blog.mjs` from the repository root. Node 18 or newer works without installing packages.
5. Open `blog/index.html` locally. Check the article at phone width and toggle Dón Zone. Include the source, images, updated index and generated pages in the same GitHub change. Renaming or deleting a post also requires removing its previous generated directory.

```
Cover: images/my-short-title.jpg
Alt: A plain description of the cover image
```

## Formatting

Use a blank line between blocks. The template handles the title, byline, reading time, next article, theme, spacing and mobile layouts. The supported Markdown subset includes paragraphs, `##` headings, **bold**, links, bullet lists, block quotes and triple-backtick code blocks. Use `[link text](https://example.org)` for an external link.

An inline picture takes its path from the blog folder. Put the optional caption directly on the next line.

```
![A useful image description](images/my-short-title.jpg)
A short caption about what to notice.
```

To reuse an interactive example, place one of `[demo:roast]`, `[demo:graduation]` or `[demo:annualization]` on its own line, surrounded by blank lines. Use each at most once per article. Each of the two charts has its own built-in assumptions. Check them before using it in another context.

The template file is ignored by the builder. The draft flag skips page generation only. Source files in a public repository or static web root can be readable. Keep unpublished drafts and private material outside the public repository. No changes go live just from running the build command locally.

## Reusable request for Muse

“Turn these notes into a Dón Zone post using posts/_template.md and MUSE.md. Keep my voice, open with a concrete moment and explain how it worked. Use only the details I supplied. Put any new images in blog/images, set the date, run node build-blog.mjs, and include the Markdown and generated pages in the same proposed GitHub change. Leave the résumé and shared styling alone.”
