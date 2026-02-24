# Reddit Post to Markdown

Convert any Reddit post and its comments into clean, readable Markdown.

## Usage

1. Open `index.html` in your browser
2. Paste a Reddit post URL (e.g. `https://www.reddit.com/r/consulting/comments/14vx384/what_softwareapp_do_you_use_for_contact/`)
3. Click **Convert** (or press Enter)
4. Copy the Markdown output or switch to the **Preview** tab to see it rendered

## Features

- Captures the full post (title, author, score, body) plus all comments
- Nested comment threading with blockquote indentation
- Raw Markdown / rendered Preview toggle
- Copy to clipboard with toast notification
- Loading spinner and error handling
- Responsive design (works on mobile)

## Stack

Pure HTML, CSS, and vanilla JavaScript. No build tools, no dependencies. Uses the Reddit JSON API (`{post_url}.json`).

## License

MIT
