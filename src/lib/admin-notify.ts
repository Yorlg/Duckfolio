import { toast } from 'sonner';

type MessageType = 'success' | 'error' | 'warning' | 'info';

export function notify(content: string, type: MessageType = 'info') {
  if (content) toast[type](content);
}
