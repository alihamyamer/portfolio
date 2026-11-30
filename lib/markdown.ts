export interface ParsedMarkdownPost {
  frontmatter: {
    title?: string;
    subtitle?: string;
    excerpt?: string;
    date?: string;
    slug?: string;
    canonicalUrl?: string;
    coverImage?: string;
    tags?: string[];
    draft?: boolean;
  };
  bodyMarkdown: string;
  contentHtml: string;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sanitizeHref(url: string): string {
  const trimmed = url.trim();
  if (/^(https?:\/\/|mailto:|\/|#)/i.test(trimmed)) {
    return escapeHtml(trimmed);
  }
  return '#';
}

function renderInlineMarkdown(text: string): string {
  let result = escapeHtml(text);

  result = result.replace(/`([^`]+)`/g, '<code>$1</code>');

  result = result.replace(
    /!\[([^\]]*)\]\(([^)]+)\)/g,
    (_match, alt: string, src: string) =>
      `<img src="${sanitizeHref(src)}" alt="${alt}" loading="lazy" />`
  );

  result = result.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    (_match, label: string, href: string) => {
      const safeHref = sanitizeHref(href);
      const externalAttrs = /^https?:\/\//i.test(href.trim())
        ? ' target="_blank" rel="noopener noreferrer"'
        : '';
      return `<a href="${safeHref}"${externalAttrs}>${label}</a>`;
    }
  );

  result = result.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  result = result.replace(/\*([^*]+)\*/g, '<em>$1</em>');

  return result;
}

export function markdownToHtml(markdown: string): string {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim() === '') {
      i += 1;
      continue;
    }

    if (line.trim().startsWith('```')) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(escapeHtml(lines[i]));
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push(`<pre><code>${codeLines.join('\n')}</code></pre>`);
      continue;
    }

    if (/^---+$/.test(line.trim())) {
      blocks.push('<hr />');
      i += 1;
      continue;
    }

    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = Math.min(4, Math.max(2, headingMatch[1].length));
      blocks.push(
        `<h${level}>${renderInlineMarkdown(headingMatch[2].trim())}</h${level}>`
      );
      i += 1;
      continue;
    }

    if (line.trim().startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].replace(/^\s*>\s?/, ''));
        i += 1;
      }
      blocks.push(
        `<blockquote><p>${renderInlineMarkdown(quoteLines.join(' '))}</p></blockquote>`
      );
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        const itemText = lines[i].replace(/^\s*[-*]\s+/, '').trim();
        items.push(`<li><p>${renderInlineMarkdown(itemText)}</p></li>`);
        i += 1;
      }
      blocks.push(`<ul>${items.join('')}</ul>`);
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const itemText = lines[i].replace(/^\s*\d+\.\s+/, '').trim();
        items.push(`<li><p>${renderInlineMarkdown(itemText)}</p></li>`);
        i += 1;
      }
      blocks.push(`<ol>${items.join('')}</ol>`);
      continue;
    }

    const paragraphLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !/^---+$/.test(lines[i].trim()) &&
      !/^(#{1,4})\s+/.test(lines[i]) &&
      !lines[i].trim().startsWith('>') &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i])
    ) {
      paragraphLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push(`<p>${renderInlineMarkdown(paragraphLines.join(' '))}</p>`);
  }

  return blocks.join('\n');
}

function stripQuotes(val: string): string {
  const trimmed = val.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

export function parseMarkdownWithFrontmatter(raw: string): ParsedMarkdownPost {
  const normalized = raw.replace(/\r\n/g, '\n');
  const frontmatter: ParsedMarkdownPost['frontmatter'] = {};
  let bodyMarkdown = normalized;

  const fmMatch = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (fmMatch) {
    const fmLines = fmMatch[1].split('\n');
    bodyMarkdown = fmMatch[2].trim();

    for (const rawLine of fmLines) {
      const idx = rawLine.indexOf(':');
      if (idx === -1) continue;
      const key = rawLine.slice(0, idx).trim();
      const rawVal = rawLine.slice(idx + 1).trim();
      if (!rawVal) continue;

      if (key === 'tags') {
        const bracketMatch = rawVal.match(/^\[(.*)\]$/);
        const listSource = bracketMatch ? bracketMatch[1] : rawVal;
        frontmatter.tags = listSource
          .split(',')
          .map((t) => stripQuotes(t))
          .filter(Boolean);
      } else if (key === 'draft') {
        frontmatter.draft = rawVal.toLowerCase() === 'true';
      } else if (
        key === 'title' ||
        key === 'subtitle' ||
        key === 'excerpt' ||
        key === 'date' ||
        key === 'slug' ||
        key === 'canonicalUrl' ||
        key === 'coverImage'
      ) {
        frontmatter[key] = stripQuotes(rawVal);
      }
    }
  }

  return {
    frontmatter,
    bodyMarkdown,
    contentHtml: markdownToHtml(bodyMarkdown),
  };
}
