export function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr.length === 7 ? `${dateStr}-01` : dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: dateStr.length === 7 ? 'short' : 'long',
    day: dateStr.length === 7 ? undefined : 'numeric',
  });
}

export function renderMarkdownBlocks(markdown = '') {
  const lines = String(markdown).split('\n');
  const blocks = [];
  let paragraph = [];

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push({ type: 'p', text: paragraph.join(' ') });
      paragraph = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      continue;
    }
    if (line.startsWith('## ')) {
      flushParagraph();
      blocks.push({ type: 'h2', text: line.slice(3) });
    } else if (line.startsWith('### ')) {
      flushParagraph();
      blocks.push({ type: 'h3', text: line.slice(4) });
    } else if (line.startsWith('• ') || line.startsWith('- ')) {
      flushParagraph();
      blocks.push({ type: 'li', text: line.slice(2) });
    } else {
      paragraph.push(line);
    }
  }
  flushParagraph();
  return blocks;
}
