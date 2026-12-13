import 'server-only';
import { writeRepositoryFile } from '@/server/storage/repository';
import { parseSettings } from '../schema';
export function saveSettings(input: unknown) {
  return writeRepositoryFile({
    content: `${JSON.stringify(parseSettings(input), null, 2)}\n`,
    filePath: 'public/platform-config.json',
    message: 'chore: update platform config',
  });
}
