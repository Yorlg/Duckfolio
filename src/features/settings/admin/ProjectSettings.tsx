'use client';

import { SettingsSection } from './SettingsSection';
import { EmptyConfigText } from './EmptyConfigText';
import { DeleteButton } from './DeleteButton';
import { createId } from './create-id';
import type { SettingsSectionProps } from './section-props';
import { useTranslation } from 'react-i18next';
import type { ProjectSection, ProjectLink } from '@/features/settings/types';
import { IconPicker } from './IconPicker';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ProjectSettings({
  config,
  onConfigChange,
}: SettingsSectionProps) {
  const { t } = useTranslation('admin');

  const projectSections = config.projectSections || [];

  const updateProjectSection = (
    index: number,
    patch: Partial<ProjectSection>,
  ) => {
    onConfigChange({
      ...config,
      projectSections: projectSections.map((section, sectionIndex) =>
        sectionIndex === index ? { ...section, ...patch } : section,
      ),
    });
  };

  const updateProject = (
    sectionIndex: number,
    projectIndex: number,
    patch: Partial<ProjectLink>,
  ) => {
    onConfigChange({
      ...config,
      projectSections: projectSections.map((section, currentSectionIndex) =>
        currentSectionIndex === sectionIndex
          ? {
              ...section,
              projects: section.projects.map((project, currentProjectIndex) =>
                currentProjectIndex === projectIndex
                  ? { ...project, ...patch }
                  : project,
              ),
            }
          : section,
      ),
    });
  };

  return (
    <SettingsSection
      actionLabel={t('addGroup')}
      description={t('projectsDescription')}
      meta={`${projectSections.length} ${t('groups')}`}
      title={t('projectGroups')}
      onAction={() => {
        onConfigChange({
          ...config,
          projectSections: [
            ...projectSections,
            {
              id: createId('project-section'),
              projects: [],
              title: '',
            },
          ],
        });
      }}
    >
      {projectSections.length ? (
        <div className="grid gap-6">
          {projectSections.map((section, sectionIndex) => (
            <div key={section.id || sectionIndex} className="grid gap-4">
              <div className="grid gap-3 border-b border-[#121212]/10 pb-3 md:grid-cols-[1fr_2fr_auto_auto] dark:border-white/10">
                <input
                  className="admin-input"
                  placeholder={t('groupID')}
                  value={section.id}
                  onChange={(event) =>
                    updateProjectSection(sectionIndex, {
                      id: event.target.value,
                    })
                  }
                />
                <input
                  className="admin-input"
                  placeholder={t('groupTitle')}
                  value={section.title}
                  onChange={(event) =>
                    updateProjectSection(sectionIndex, {
                      title: event.target.value,
                    })
                  }
                />
                <Button
                  className="gap-2"
                  type="button"
                  variant="outline"
                  onClick={() =>
                    updateProjectSection(sectionIndex, {
                      projects: [
                        ...section.projects,
                        {
                          description: '',
                          icon: 'TerminalSquare',
                          id: createId('project'),
                          title: '',
                          url: '',
                        },
                      ],
                    })
                  }
                >
                  <Plus className="size-4" />
                  {t('addProject')}
                </Button>
                <DeleteButton
                  label={t('deleteGroup')}
                  onClick={() =>
                    onConfigChange({
                      ...config,
                      projectSections: projectSections.filter(
                        (_, currentIndex) => currentIndex !== sectionIndex,
                      ),
                    })
                  }
                />
              </div>

              {section.projects.length ? (
                <div className="grid gap-3">
                  {section.projects.map((project, projectIndex) => (
                    <div
                      key={project.id || projectIndex}
                      className="grid gap-3 rounded-lg border border-[#121212]/10 p-4 md:grid-cols-[1fr_1.5fr_2fr_2fr_1fr_auto] dark:border-white/10"
                    >
                      <input
                        className="admin-input"
                        placeholder="id"
                        value={project.id}
                        onChange={(event) =>
                          updateProject(sectionIndex, projectIndex, {
                            id: event.target.value,
                          })
                        }
                      />
                      <input
                        className="admin-input"
                        placeholder={'title'}
                        value={project.title}
                        onChange={(event) =>
                          updateProject(sectionIndex, projectIndex, {
                            title: event.target.value,
                          })
                        }
                      />
                      <input
                        className="admin-input"
                        placeholder="URL"
                        value={project.url}
                        onChange={(event) =>
                          updateProject(sectionIndex, projectIndex, {
                            url: event.target.value,
                          })
                        }
                      />
                      <input
                        className="admin-input"
                        placeholder={'description'}
                        value={project.description || ''}
                        onChange={(event) =>
                          updateProject(sectionIndex, projectIndex, {
                            description: event.target.value,
                          })
                        }
                      />
                      <IconPicker
                        value={project.icon || ''}
                        onChange={(icon) =>
                          updateProject(sectionIndex, projectIndex, {
                            icon,
                          })
                        }
                      />
                      <DeleteButton
                        label={t('deleteProject')}
                        onClick={() =>
                          updateProjectSection(sectionIndex, {
                            projects: section.projects.filter(
                              (_, currentProjectIndex) =>
                                currentProjectIndex !== projectIndex,
                            ),
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyConfigText>
                  {t('thisGroupHasNoProjectsYet')}
                </EmptyConfigText>
              )}
            </div>
          ))}
        </div>
      ) : (
        <EmptyConfigText>{t('noProjectGroupsYet')}</EmptyConfigText>
      )}
    </SettingsSection>
  );
}
