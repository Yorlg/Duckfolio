import 'server-only';

export interface FileChange {
  filePath: string;
  message: string;
}

export interface FileWrite extends FileChange {
  content: string | Buffer;
}

export interface WriteFileResult {
  branch?: string;
  commitUrl?: string;
  mode: 'github' | 'local';
  path: string;
  repo?: string;
}
