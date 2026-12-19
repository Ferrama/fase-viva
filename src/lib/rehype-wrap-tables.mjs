function visit(node, parents, visitFn) {
  if (!node || typeof node !== 'object') return;
  visitFn(node, parents);
  const children = node.children;
  if (!Array.isArray(children)) return;
  for (const child of children) {
    visit(child, [...parents, node], visitFn);
  }
}

/** Wraps Markdown tables so overflow-x works without breaking column layout. */
export function rehypeWrapTables() {
  return (tree) => {
    const replacements = [];
    visit(tree, [], (node, parents) => {
      if (node.type !== 'element' || node.tagName !== 'table') return;
      const parent = parents[parents.length - 1];
      if (!parent?.children) return;
      if (parent.type === 'element' && parent.tagName === 'div') {
        const classes = parent.properties?.className;
        if (Array.isArray(classes) && classes.includes('table-wrap')) return;
      }
      replacements.push({ parent, node });
    });

    for (const { parent, node } of replacements) {
      const index = parent.children.indexOf(node);
      if (index === -1) continue;
      parent.children[index] = {
        type: 'element',
        tagName: 'div',
        properties: { className: ['table-wrap'] },
        children: [node],
      };
    }
  };
}
