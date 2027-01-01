import { importSave } from '../core/saveCodec';
import { normalize, type Save } from '../core/game';
export const parseBackup = (code: string): Save => normalize(importSave(code));
