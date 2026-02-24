const convertBtn = document.getElementById('convertBtn');
const urlInput = document.getElementById('url');
const outputEl = document.getElementById('output');
const outputSection = document.getElementById('outputSection');
const errorEl = document.getElementById('error');
const previewEl = document.getElementById('preview');
const toastEl = document.getElementById('toast');

// Allow pressing Enter in the input to trigger convert
urlInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') getComments();
});

async function getComments() {
    const rawUrl = urlInput.value.trim();

    // Validate URL
    if (!rawUrl || !rawUrl.includes('reddit.com/')) {
        showError('Please enter a valid Reddit post URL.');
        return;
    }

    // Clean trailing slash and remove query params, then append .json
    const cleanUrl = rawUrl.replace(/\/?(\?.*)?$/, '') + '.json';

    hideError();
    setLoading(true);

    try {
        const response = await fetch(cleanUrl);
        if (!response.ok) throw new Error(`Reddit returned ${response.status}`);
        const data = await response.json();

        if (!Array.isArray(data) || data.length < 2) {
            throw new Error('Unexpected response format. Is this a valid Reddit post URL?');
        }

        const markdown = buildMarkdown(data);
        outputEl.value = markdown;
        renderPreview(markdown);
        outputSection.hidden = false;
    } catch (err) {
        showError(err.message || 'Something went wrong. Check the URL and try again.');
        outputSection.hidden = true;
    } finally {
        setLoading(false);
    }
}

function buildMarkdown(data) {
    const post = data[0].data.children[0].data;
    let md = `# ${post.title}\n\n`;
    md += `**${post.subreddit_name_prefixed}** | Posted by **u/${post.author}** | Score: ${post.score}\n\n`;

    if (post.selftext) {
        md += `${post.selftext}\n\n`;
    } else if (post.url && !post.url.startsWith('https://www.reddit.com/r/')) {
        md += `Link: ${post.url}\n\n`;
    }

    md += `---\n\n## Comments\n\n`;

    const comments = data[1].data.children;
    for (const comment of comments) {
        md += parseComment(comment, 0);
    }

    return md;
}

function parseComment(comment, depth) {
    if (comment.kind !== 't1') return '';

    const indent = '> '.repeat(depth);
    const { author, body } = comment.data;
    let md = `${indent}**${author}** : ${body}\n\n`;

    if (comment.data.replies && comment.data.replies !== '') {
        for (const reply of comment.data.replies.data.children) {
            md += parseComment(reply, depth + 1);
        }
    }

    return md;
}

// --- Tab switching ---

function switchTab(tab) {
    document.querySelectorAll('.tab').forEach(t => {
        t.classList.toggle('active', t.dataset.tab === tab);
    });
    document.querySelectorAll('.tab-content').forEach(el => {
        el.hidden = el.dataset.tab !== tab;
    });
}

// --- Markdown preview (lightweight, no dependencies) ---

function renderPreview(md) {
    let html = md
        // Code blocks (must come before inline code)
        .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>')
        // Headings
        .replace(/^### (.+)$/gm, '<h3>$1</h3>')
        .replace(/^## (.+)$/gm, '<h2>$1</h2>')
        .replace(/^# (.+)$/gm, '<h1>$1</h1>')
        // Horizontal rules
        .replace(/^---$/gm, '<hr>')
        // Bold
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        // Italic
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        // Inline code
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        // Links
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
        // Blockquotes
        .replace(/^((?:> )+)(.*)$/gm, (_, quotes, text) => {
            const level = (quotes.match(/> /g) || []).length;
            return '<blockquote>'.repeat(level) + text + '</blockquote>'.repeat(level);
        })
        // Paragraphs (double newline)
        .replace(/\n{2,}/g, '</p><p>')
        // Single newlines inside paragraphs
        .replace(/\n/g, '<br>');

    previewEl.innerHTML = '<p>' + html + '</p>';
}

// --- Copy ---

async function copyToClipboard() {
    const text = outputEl.value;
    if (!text) return;

    try {
        await navigator.clipboard.writeText(text);
    } catch {
        // Fallback for older browsers
        outputEl.select();
        document.execCommand('copy');
    }

    // Button feedback
    const btn = document.querySelector('.copy-btn');
    btn.classList.add('copied');
    btn.querySelector('span').textContent = 'Copied!';
    setTimeout(() => {
        btn.classList.remove('copied');
        btn.querySelector('span').textContent = 'Copy';
    }, 2000);

    // Toast
    showToast();
}

function showToast() {
    toastEl.hidden = false;
    // Force reflow so the transition plays
    void toastEl.offsetWidth;
    toastEl.classList.add('show');
    setTimeout(() => {
        toastEl.classList.remove('show');
        setTimeout(() => { toastEl.hidden = true; }, 300);
    }, 1800);
}

// --- Loading state ---

function setLoading(on) {
    convertBtn.disabled = on;
    convertBtn.classList.toggle('loading', on);
}

// --- Error handling ---

function showError(msg) {
    errorEl.textContent = msg;
    errorEl.hidden = false;
}

function hideError() {
    errorEl.hidden = true;
}
