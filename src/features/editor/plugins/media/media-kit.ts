'use client';

import { CaptionPlugin } from '@platejs/caption/react';
import {
  AudioPlugin,
  FilePlugin,
  ImagePlugin,
  MediaEmbedPlugin,
  PlaceholderPlugin,
  VideoPlugin,
} from '@platejs/media/react';
import { KEYS } from 'platejs';

import { AudioElement } from '@/features/editor/nodes/interactive/MediaAudioNode';
import { MediaEmbedElement } from '@/features/editor/nodes/interactive/MediaEmbedNode';
import { FileElement } from '@/features/editor/nodes/interactive/MediaFileNode';
import { ImageElement } from '@/features/editor/nodes/interactive/MediaImageNode';
import { PlaceholderElement } from '@/features/editor/nodes/interactive/MediaPlaceholderNode';
import { MediaPreviewDialog } from '@/features/editor/components/media/MediaPreviewDialog';
import { MediaUploadToast } from '@/features/editor/components/media/MediaUploadToast';
import { VideoElement } from '@/features/editor/nodes/interactive/MediaVideoNode';

export const MediaKit = [
  ImagePlugin.configure({
    options: { disableUploadInsert: true },
    render: { afterEditable: MediaPreviewDialog, node: ImageElement },
  }),
  MediaEmbedPlugin.withComponent(MediaEmbedElement),
  VideoPlugin.withComponent(VideoElement),
  AudioPlugin.withComponent(AudioElement),
  FilePlugin.withComponent(FileElement),
  PlaceholderPlugin.configure({
    options: { disableEmptyPlaceholder: true },
    render: { afterEditable: MediaUploadToast, node: PlaceholderElement },
  }),
  CaptionPlugin.configure({
    options: {
      query: {
        allow: [KEYS.img, KEYS.video, KEYS.audio, KEYS.file, KEYS.mediaEmbed],
      },
    },
  }),
];
