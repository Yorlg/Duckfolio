import assert from 'node:assert/strict';
import test from 'node:test';
import { parseSettings } from '@/features/settings/schema';

test('settings retain compatible coercions while dropping stale avatar palettes and unrecognized fields', () => {
  const config = parseSettings({
    profile: {
      name: 42,
      avatar: '/new.png',
      style: 'other',
      extra: true,
      theme: { avatar: '/old.png', primary: '#aaaaaa', secondary: '#bbbbbb' },
    },
    socialLinks: [
      { id: 3, platform: 'Site', url: '/link', icon: false, extra: true },
    ],
    websiteLinks: null,
    projectSections: [
      { title: 'Work', projects: [{ title: 7, id: 0, description: 123 }] },
    ],
  });
  assert.deepEqual(JSON.parse(JSON.stringify(config)), {
    profile: { avatar: '/new.png', bio: '', name: '42', style: 'classic' },
    projectSections: [
      {
        title: 'Work',
        id: '',
        projects: [{ id: '', title: '7', description: '123', url: '' }],
      },
    ],
    socialLinks: [{ id: '3', platform: 'Site', url: '/link', icon: '' }],
    websiteLinks: [],
  });
  assert.throws(
    () => parseSettings({ projectSections: { projects: [] } }),
    /配置保存失败/,
  );
});
