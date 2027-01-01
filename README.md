# Ember for Jellyfin

A dark, picture-first theme for Jellyfin 12, with one soft orange accent. It works on computers, phones and TVs.

[![Surprise me: a wheel of posters spins and lands on a film](docs/surprise-me.webp)](https://cdn.jsdelivr.net/gh/Osysyy/jellyfin-ember@main/docs/ember.mp4)

**[▶ Watch the film](https://cdn.jsdelivr.net/gh/Osysyy/jellyfin-ember@main/docs/ember.mp4)** (1 minute, with sound)

![The home page: a large picture banner with the newest titles, and tiles under it](docs/home.jpg)

## What you get

| | Styling only | Full |
|---|:---:|:---:|
| Dark look, rounded posters, clear highlights, restyled film pages, sign-in and player | ✓ | ✓ |
| Banner with the newest titles you haven't watched | | ✓ |
| Top bar with your libraries on computers and TVs, tab bar on phones | | ✓ |
| One wall for your whole library, with filters for mood, length, year, quality and watched state | | ✓ |
| The same filters on every movie, show and collection page, and in folders | | ✓ |
| **Surprise me**, a wheel of posters that lands on something to watch | | ✓ |
| **Tonight**, the films that finish by the time you choose | | ✓ |
| **Universes**, your film collections as picture tiles | | ✓ |
| Length and rating under posters | | ✓ |
| On TVs, the keyboard opens only when you press OK on a text field | | ✓ |

![The Movies page with filters](docs/movies.jpg)

<table>
  <tr>
    <td width="72%"><img src="docs/tv.jpg" alt="The Movies page on a TV, with one poster highlighted"><br><br><img src="docs/surprise-me.jpg" alt="Surprise me: posters turning around the one it picked"></td>
    <td><img src="docs/phone.jpg" alt="The Movies page on a phone"></td>
  </tr>
</table>

## Install

You need to be an administrator of your Jellyfin server.

### 1. Styling

Go to **Dashboard → Branding**, paste this line at the very top of **Custom CSS**, and save:

```css
@import url("https://cdn.jsdelivr.net/gh/Osysyy/jellyfin-ember@1.0.0/dist/ember.css");
```

Refresh the page. For the styling-only version, you're done.

### 2. Everything else

Custom CSS can only change how Jellyfin looks. The banner, filters and the rest are a script, which needs the free
[JavaScript Injector](https://github.com/n00bcodr/Jellyfin-JavaScript-Injector) plugin:

1. Install the plugin by following [its instructions](https://github.com/n00bcodr/Jellyfin-JavaScript-Injector#%EF%B8%8F-installation), and restart Jellyfin.
2. Open **Dashboard → JS Injector**, choose **Add Script**, and name it `Ember`.
3. Paste this as the code, tick **Enabled**, and save:

   ```js
   const ember = document.createElement('script');
   ember.src = 'https://cdn.jsdelivr.net/gh/Osysyy/jellyfin-ember@1.0.0/dist/ember.js';
   document.head.append(ember);
   ```

4. Refresh the page.

### Update

Change `1.0.0` to the newest version in both places. New versions are listed under
[Releases](https://github.com/Osysyy/jellyfin-ember/releases). Nothing changes on your server until you do this.

### Remove

Delete the line from Custom CSS and the script from JS Injector, then refresh. Ember changes no files on your server.

### Host it yourself

If your server has no internet access, or you'd rather not load files from jsDelivr, put `dist/ember.css` and `dist/ember.js`
in the same folder on any web server your devices can reach, and use those addresses instead.
You can also paste the whole of `dist/ember.css` into Custom CSS and the whole of `dist/ember.js` into JS Injector.

## Change the colour

Add this under the `@import` line, with your own colour. Text on the accent is always black, so pick a light one.

```css
html:root {
  --hm-accent: #8fc7ff;          /* main colour */
  --hm-accent-hover: #b5daff;    /* a little lighter */
  --hm-accent-press: #6aaef0;    /* a little darker */
  --hm-accent-rgb: 143 199 255;  /* the main colour as red, green, blue */
}
```

## Good to know

- **Version:** made for and tested on Jellyfin 12.4. Older versions are untested, and a Jellyfin update can break parts of it.
  If the script fails, Jellyfin carries on as normal without the extras.
- **Devices:** anything that opens your server's own web pages gets everything, such as browsers and the Android and iPhone apps.
  Samsung's store app has its own copy of the pages, so it only gets the styling. Apps with their own design, such as the
  Android TV app, Swiftfin and Infuse, aren't affected.
- **Language:** the added parts are in English only.
- **Music, photos, books and live TV** get the styling, but keep Jellyfin's own layout and filters.
- **Privacy:** Ember only talks to your own Jellyfin server. Your devices do download its two files from jsDelivr, unless you host them yourself.
- **Two copies of a film** are shown as one in the wall, using the sharper copy.

## Work on it

There's nothing to install besides [Node.js](https://nodejs.org).

```sh
node build.mjs      # makes dist/ from src/
node preview.mjs    # shows it on Jellyfin's public demo, at http://localhost:8788/web/
```

Sign in to the demo as `demo` with no password. To preview it on your own server without changing anything there, use
`JELLYFIN_URL=http://your-server:8096 node preview.mjs`. Build again after each change, then refresh.

`src/audit.js` checks every control on a page. In the preview, press Tab once, then run this in the browser's console:

```js
eval(await (await fetch('/audit.js')).text());
await hmClip();     // highlights that are cut off or covered
await hmAudit();    // text and icons that are too faint
```

If a change needs both files, raise `--hm-v` in `src/ember.css` and `STYLES` in `src/ember.js` together.

## Licence

[MIT](LICENSE). The font is [Figtree](https://github.com/erikdkennedy/figtree), under the [SIL Open Font License](fonts/OFL.txt).
The screenshots show media from Jellyfin's public demo server. Ember is not made or endorsed by the Jellyfin project.
