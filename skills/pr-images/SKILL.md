---
name: pr-images
description: Show a visible change in a pull request with before and after images. Use whenever a PR changes something people can see, and before taking any screenshot or recording of a page or app.
---

# PR images

1. **Same shot twice.** Before and after share the page, size and state, so only the change differs. Light and dark where both exist.
2. **Nothing on the user's screen.** Use a browser tool that takes screenshots in the background, otherwise headless Playwright. If you need a window of your own, set `alphaValue = 0` and `ignoresMouseEvents = true` before ordering it in. Off-screen coordinates don't work: macOS moves the window back.
3. **Look at the images** before you use them. No private data: a secret gist opens for anyone who has the link.
4. **Upload through a secret gist,** because `gh` can't attach images: `gh gist create` a placeholder file, clone the gist, add the PNGs, push, and use the raw URLs.
5. **Embed them side by side** in a table: before and after as columns, one row per theme or size.
