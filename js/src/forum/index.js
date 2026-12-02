import app from 'flarum/forum/app';
import { override } from 'flarum/common/extend';
import Post from 'flarum/common/models/Post';
import linkify, { compile } from './linkify';

app.initializers.add('gautambjain-autolink', () => {
  let rules;
  let compiled = null;
  const cache = new Map();

  // Link the HTML before Mithril renders it. Editing the rendered DOM instead
  // would conflict with Mithril's redraws, and the stored post is not touched.
  override(Post.prototype, 'contentHtml', function (original) {
    const html = original();

    if (!html) return html;

    const current = app.forum.attribute('autolinks');

    if (current !== rules) {
      rules = current;
      compiled = compile(rules);
      cache.clear();
    }

    // contentHtml() is called on every redraw, so remember the results.
    let result = cache.get(html);

    if (result === undefined) {
      if (cache.size >= 500) cache.clear();

      result = linkify(html, compiled);
      cache.set(html, result);
    }

    return result;
  });
});
