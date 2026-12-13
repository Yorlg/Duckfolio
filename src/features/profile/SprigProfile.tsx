import { PencilLine, SquareCode } from 'lucide-react';
import Image from 'next/image';
import { TranslatedText } from '@/components/common/TranslatedText';
import { DUCKFOLIO_URL } from '@/config/navigation';
import { ConfigIcon } from '@/features/settings/icon-registry';
import type { ProfileConfig, ProjectSection } from '@/features/settings/types';
import { ProfileSocialLinks } from './ProfileSocialLinks';
import { SprigHeader } from './SprigHeader';
import { SprigSentence } from './SprigSentence';

function featuredProject(sections: ProjectSection[]) {
  for (const section of sections) {
    const project = section.projects.find(({ title, url }) => title && url);
    if (project) return project;
  }
}

export function SprigProfile({
  config,
  preview,
}: {
  config: ProfileConfig;
  preview: boolean;
}) {
  const {
    profile: { name, avatar, bio },
    socialLinks,
    websiteLinks,
    projectSections,
  } = config;
  const project = featuredProject(projectSections);
  const blog = websiteLinks.find(
    ({ id, url, title, description }) =>
      id === 'blog' && url && (description || title),
  );
  const notebook = blog?.description || blog?.title;
  const Heading = preview ? 'span' : 'h1';
  const Link = preview ? 'span' : 'a';
  const external = (href: string) =>
    preview ? {} : { href, target: '_blank', rel: 'noopener noreferrer' };

  return (
    <>
      {preview && <SprigHeader name={name} preview />}
      <section className="profile-sprig">
        <div className="sprig-mast">
          <Heading className="sprig-name" dir="auto">
            {name || <TranslatedText message="nav.profile" />}
          </Heading>
          {avatar && (
            <span className="sprig-portrait">
              <Image
                src={avatar}
                alt=""
                width={60}
                height={60}
                priority={!preview}
              />
              <svg
                viewBox="0 0 26 29"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="m1 13 4.8-9.5M9.2 17.6 20 9.2M12 26l10.7-1" />
              </svg>
            </span>
          )}
        </div>
        {bio && (
          <p className="sprig-bio" dir="auto">
            {bio === '欢迎来到我的个人主页.' ? (
              <TranslatedText message="profile.sprig.welcome" />
            ) : (
              bio
            )}
          </p>
        )}
        <p className="sprig-copy">
          <SprigSentence message={project ? 'siteWithProject' : 'site'}>
            <Link className="sprig-badge" {...external(DUCKFOLIO_URL)}>
              <Image src="/duckfolio.webp" alt="" width={22} height={22} />
              Duckfolio
            </Link>
          </SprigSentence>
          {project && (
            <>
              <br />
              <SprigSentence
                message={project.title === 'WebSSH' ? 'terminal' : 'project'}
              >
                <Link className="sprig-badge" {...external(project.url)}>
                  <ConfigIcon
                    icon={project.icon}
                    fallback={SquareCode}
                    aria-hidden="true"
                  />
                  <span>{project.title}</span>
                </Link>
              </SprigSentence>
            </>
          )}
        </p>
        {blog && (
          <p className="sprig-copy">
            <SprigSentence message="notes">
              <Link className="sprig-notes" {...external(blog.url)}>
                <PencilLine aria-hidden="true" />
                <span>
                  {notebook === '我的小本本' ? (
                    <TranslatedText message="profile.sprig.notebook" />
                  ) : (
                    notebook
                  )}
                </span>
              </Link>
            </SprigSentence>
          </p>
        )}
        {socialLinks.length > 0 && (
          <>
            <div className="sprig-rule" />
            <div className="sprig-contact">
              <p>
                <TranslatedText message="profile.sprig.contact" />
              </p>
              <ProfileSocialLinks links={socialLinks} preview={preview} />
            </div>
          </>
        )}
      </section>
    </>
  );
}
