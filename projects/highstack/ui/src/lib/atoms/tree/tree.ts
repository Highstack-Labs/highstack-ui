import { IconData } from '../icon/icons';

/** Un elemento del árbol, con los suyos dentro. */
export interface TreeNode {
  /** Único en todo el árbol. */
  id: string;
  label: string;
  icon?: IconData;
  children?: readonly TreeNode[];
  disabled?: boolean;
}

/** Un nodo a la vista, con lo que hace falta para dibujarlo y anunciarlo. */
export interface TreeRow {
  node: TreeNode;
  level: number;
  /** Posición entre sus hermanos, desde 1. */
  position: number;
  siblings: number;
  parent: string | null;
  branch: boolean;
  expanded: boolean;
}

/** Las filas que se ven: los hijos de un nodo cerrado no están. */
export function visibleRows(
  nodes: readonly TreeNode[],
  expanded: ReadonlySet<string>,
  level = 1,
  parent: string | null = null,
): TreeRow[] {
  return nodes.flatMap((node, i) => {
    const branch = !!node.children?.length;
    const open = branch && expanded.has(node.id);
    const row = { node, level, position: i + 1, siblings: nodes.length, parent, branch };
    return [
      { ...row, expanded: open },
      ...(open ? visibleRows(node.children!, expanded, level + 1, node.id) : []),
    ];
  });
}

/** Lo que se marca de verdad: las hojas. Una rama está marcada si lo están todas las suyas. */
export function leaves(node: TreeNode): string[] {
  if (!node.children?.length) return node.disabled ? [] : [node.id];
  return node.disabled ? [] : node.children.flatMap(leaves);
}

export type CheckState = 'all' | 'some' | 'none';

export function checkState(node: TreeNode, checked: ReadonlySet<string>): CheckState {
  const own = leaves(node);
  // Un nodo deshabilitado conserva la marca con la que llegó.
  if (!own.length) return checked.has(node.id) ? 'all' : 'none';
  const marked = own.filter((id) => checked.has(id)).length;
  return marked === 0 ? 'none' : marked === own.length ? 'all' : 'some';
}
