import type { z } from 'zod';
import type { settingsSchema } from './schema';

export type ProfileConfig = z.output<typeof settingsSchema>;
export type Profile = ProfileConfig['profile'];
export type SocialLink = ProfileConfig['socialLinks'][number];
export type WebsiteLink = ProfileConfig['websiteLinks'][number];
export type ProjectSection = ProfileConfig['projectSections'][number];
export type ProjectLink = ProjectSection['projects'][number];
