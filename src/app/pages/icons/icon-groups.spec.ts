import * as highstack from '../../../components/atoms/icon/highstack-icons';
import * as set from '../../../components/atoms/icon/icons';
import { ICON_GROUPS } from './icon-groups';

describe('ICON_GROUPS', () => {
  it('muestra cada icono de la librería exactamente una vez', () => {
    const shown = ICON_GROUPS.flatMap((group) => Object.keys(group.icons)).sort();
    expect(shown).toEqual([...Object.keys(set), ...Object.keys(highstack)].sort());
  });
});
