import { AIChatPlugin } from '@platejs/ai/react';

export const chatOptionsPlugin = AIChatPlugin.extend({
  options: { chatOptions: { api: '/api/ai/command', body: {} } },
});
