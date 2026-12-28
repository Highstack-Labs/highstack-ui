import { Component, computed, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import {
  TableCellDirective,
  TableComponent,
} from '../../../components/atoms/table/table.component';
import { CodeBlockComponent } from '../code-block/code-block.component';
import { Block } from './markdown';

const LANGS: Record<string, string> = { ts: 'typescript', '': 'texto' };

type ViewBlock = Exclude<Block, { type: 'table' }> | ReturnType<typeof toTable>;

/** Pinta los bloques de `parseMarkdown` con las piezas del sitio. El título principal lo pone la página. */
@Component({
  selector: 'app-markdown',
  imports: [CodeBlockComponent, NgTemplateOutlet, TableCellDirective, TableComponent],
  templateUrl: './markdown.component.html',
  host: { class: 'block wrap-break-word' },
})
export class MarkdownComponent {
  readonly blocks = input.required<readonly Block[]>();

  /**
   * Una sección por título de segundo nivel, con su id: así el índice de la página sabe en cuál
   * estás aunque el título ya no se vea.
   */
  protected readonly sections = computed(() => {
    const sections: { id: string | null; blocks: ViewBlock[] }[] = [{ id: null, blocks: [] }];
    for (const block of this.blocks()) {
      if (block.type === 'heading' && block.level === 2)
        sections.push({ id: block.id, blocks: [] });
      sections.at(-1)!.blocks.push(block.type === 'table' ? toTable(block) : block);
    }
    return sections.filter((section) => section.blocks.length);
  });

  protected lang(lang: string) {
    return LANGS[lang] ?? lang;
  }
}

/** La tabla en la forma que pide ui-table. */
function toTable({ header, rows }: Extract<Block, { type: 'table' }>) {
  return {
    type: 'table' as const,
    columns: header.map((cell, i) => ({
      field: `c${i}`,
      header: cell.map((part) => part.text).join(''),
    })),
    data: rows.map((row) => Object.fromEntries(row.map((cell, i) => [`c${i}`, cell]))),
  };
}
