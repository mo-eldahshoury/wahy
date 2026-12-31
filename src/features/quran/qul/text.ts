export type Segment = { text: string; rule?: string };

/** يقرأ وسوم <rule> بمحلل HTML دون تعديل أي حرف. في المتصفح فقط. */
export function segments(raw: string): Segment[] {
    const body = new DOMParser().parseFromString(raw, 'text/html').body;
    const out: Segment[] = [];
    const walk = (node: Node, rule?: string) => {
        if (node.nodeType === Node.TEXT_NODE) {
            if (node.textContent) out.push({ text: node.textContent, rule });
            return;
        }
        const next = node instanceof Element && node.localName === 'rule'
            ? node.getAttribute('class') ?? rule
            : rule;
        node.childNodes.forEach((child) => walk(child, next));
    };
    walk(body);
    return out;
}

export const plain = (raw: string) => segments(raw).map((s) => s.text).join('');
