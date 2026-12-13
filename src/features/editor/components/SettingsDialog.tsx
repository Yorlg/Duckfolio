'use client';

import * as React from 'react';

import { CopilotPlugin } from '@platejs/ai/react';
import {
  Check,
  ChevronsUpDown,
  ExternalLinkIcon,
  Eye,
  EyeOff,
  Loader2,
  Settings,
  Wand2Icon,
} from 'lucide-react';
import { useEditorRef } from 'platejs/react';

import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';
import { adminMessageKeys } from '@/lib/admin-message-keys';

import { chatOptionsPlugin } from '@/features/editor/plugins/ai/chat-options';

import { models, type Model } from '@/features/ai/models';

const AI_SETTINGS_STORAGE_KEY = 'duckfolio-admin-ai-settings';

type AiSettings = {
  apiKey: string;
  baseURL: string;
  model: string;
};

function readSessionSettings(): AiSettings {
  const stored = window.sessionStorage.getItem(AI_SETTINGS_STORAGE_KEY);
  const defaults = { apiKey: '', baseURL: '', model: 'openai/gpt-4o-mini' };
  if (!stored) return defaults;
  try {
    const value = JSON.parse(stored);
    return {
      apiKey: typeof value?.apiKey === 'string' ? value.apiKey : '',
      baseURL: typeof value?.baseURL === 'string' ? value.baseURL : '',
      model:
        typeof value?.model === 'string' && value.model
          ? value.model
          : defaults.model,
    };
  } catch {
    return defaults;
  }
}

export function SettingsDialog() {
  const { t } = useTranslation('admin');
  const editor = useEditorRef();
  const [aiOptions, setAiOptions] = React.useState(readSessionSettings);
  const { model: tempModelId } = aiOptions;
  const [showKey, setShowKey] = React.useState<Record<string, boolean>>({});
  const [open, setOpen] = React.useState(false);
  const [openModel, setOpenModel] = React.useState(false);
  const [availableModels, setAvailableModels] = React.useState<Model[]>([]);
  const [isLoadingModels, setIsLoadingModels] = React.useState(false);
  const [modelFetchStatus, setModelFetchStatus] = React.useState('');

  const apiKey = aiOptions.apiKey.trim();
  const baseURL = aiOptions.baseURL.trim();
  const modelOptions = baseURL ? availableModels : models;
  const displayedModelFetchStatus =
    baseURL && !apiKey ? t('modelKeyHint') : modelFetchStatus;
  const displayedLoadingModels = baseURL && apiKey && isLoadingModels;
  const tempModel =
    modelOptions.find((model) => model.value === tempModelId) ??
    models.find((model) => model.value === tempModelId) ??
    null;
  const updateEndpoint = (patch: Partial<AiSettings>) => {
    const next = { ...aiOptions, ...patch };
    setAiOptions(next);
    if (apiKey === next.apiKey.trim() && baseURL === next.baseURL.trim())
      return;
    setAvailableModels([]);
    setModelFetchStatus('');
    setIsLoadingModels(false);
  };
  const setTempModelId = (model: string) => {
    setAiOptions((current) => ({ ...current, model }));
  };

  const applyAiOptions = React.useCallback(
    (options: AiSettings) => {
      // Update AI chat options
      const chatOptions =
        editor.getOptions(chatOptionsPlugin).chatOptions ?? {};

      editor.setOption(chatOptionsPlugin, 'chatOptions', {
        ...chatOptions,
        body: {
          ...chatOptions.body,
          ...options,
        },
      });

      // Update AI complete options
      const completeOptions =
        editor.getOptions(CopilotPlugin).completeOptions ?? {};
      editor.setOption(CopilotPlugin, 'completeOptions', {
        ...completeOptions,
        body: {
          ...completeOptions.body,
          ...options,
        },
      });
    },
    [editor],
  );

  React.useEffect(() => {
    window.sessionStorage.setItem(
      AI_SETTINGS_STORAGE_KEY,
      JSON.stringify(aiOptions),
    );
    applyAiOptions(aiOptions);
  }, [aiOptions, applyAiOptions]);

  React.useEffect(() => {
    if (!baseURL || !apiKey) {
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      setIsLoadingModels(true);
      setModelFetchStatus(t('loadingModelList'));

      void fetch('/api/ai/models', {
        body: JSON.stringify({ apiKey, baseURL }),
        headers: {
          'Content-Type': 'application/json',
        },
        method: 'POST',
        signal: controller.signal,
      })
        .then(async (response) => {
          const data = (await response.json()) as {
            message?: string;
            models?: Model[];
          };

          if (controller.signal.aborted) return;
          if (!response.ok) {
            throw new Error(
              data.message
                ? t(adminMessageKeys[data.message] ?? data.message)
                : t('failedToLoadModelList'),
            );
          }

          const nextModels = (data.models || []).filter((model) => model.value);

          setAvailableModels(nextModels);
          setModelFetchStatus(
            nextModels.length
              ? t('loadedCountModels', { count: nextModels.length })
              : t('noModelsFoundYouCanEnterAModelID'),
          );
          setAiOptions((current) =>
            nextModels.length &&
            !nextModels.some((model) => model.value === current.model)
              ? { ...current, model: nextModels[0].value }
              : current,
          );
        })
        .catch((error) => {
          if (controller.signal.aborted) {
            return;
          }

          setAvailableModels([]);
          setModelFetchStatus(
            error instanceof Error
              ? t(adminMessageKeys[error.message] ?? error.message)
              : t('failedToLoadModelList'),
          );
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setIsLoadingModels(false);
          }
        });
    }, 600);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [apiKey, baseURL, t]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOpen(false);
  };

  const toggleKeyVisibility = (key: string) => {
    setShowKey((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const renderTextInput = (
    service: string,
    label: string,
    placeholder?: string,
  ) => (
    <div className="grid gap-2">
      <label className="text-sm text-muted-foreground" htmlFor={service}>
        {label}
      </label>
      <Input
        id={service}
        value={aiOptions.baseURL}
        onChange={(e) => updateEndpoint({ baseURL: e.target.value })}
        placeholder={placeholder ?? ''}
      />
    </div>
  );

  const renderApiKeyInput = (service: string, label: string) => (
    <div className="grid gap-2">
      <label className="text-sm text-muted-foreground" htmlFor={service}>
        {label}
      </label>
      <div className="relative">
        <Input
          id={service}
          className="pr-20"
          value={aiOptions.apiKey}
          onChange={(e) => updateEndpoint({ apiKey: e.target.value })}
          placeholder=""
          data-1p-ignore
          type={showKey[service] ? 'text' : 'password'}
        />
        <div className="absolute top-1/2 right-1 flex -translate-y-1/2 items-center gap-1">
          <Button asChild size="icon-sm" variant="ghost">
            <a
              className="flex items-center"
              href="https://vercel.com/docs/ai-gateway"
              rel="noopener noreferrer"
              target="_blank"
            >
              <ExternalLinkIcon className="size-4" />
              <span className="sr-only">{t('getLabel', { label })}</span>
            </a>
          </Button>
          <Button
            size="icon-sm"
            variant="ghost"
            onClick={() => toggleKeyVisibility(service)}
            type="button"
          >
            {showKey[service] ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
            <span className="sr-only">
              {showKey[service] ? t('hide') : t('show')} {label}
            </span>
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          data-editor-settings-trigger
          aria-label={t('settings')}
          title={t('settings')}
          size="icon"
          variant="ghost"
        >
          <Settings className="size-[1.2rem]" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain">
        <DialogHeader>
          <DialogTitle className="text-xl">{t('settings')}</DialogTitle>
          <DialogDescription>
            {t('configureAIAPIKeysAndPreferences')}
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-10" onSubmit={handleSubmit}>
          {/* AI Settings Group */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="size-8 rounded-full bg-purple-100 p-2 dark:bg-purple-900">
                <Wand2Icon className="size-4 text-purple-600 dark:text-purple-400" />
              </div>
              <h4 className="font-semibold">AI</h4>
            </div>

            <div className="space-y-4">
              {renderApiKeyInput('aiGatewayApiKey', t('aIAPIKey'))}

              {renderTextInput(
                'aiBaseUrl',
                t('baseURLAPIEndpoint'),
                'https://api.openai.com/v1',
              )}

              <div className="grid gap-2">
                <label
                  className="text-sm text-muted-foreground"
                  htmlFor="select-model"
                >
                  {t('model')}
                </label>
                <Popover open={openModel} onOpenChange={setOpenModel}>
                  <PopoverTrigger id="select-model" asChild>
                    <Button
                      size="lg"
                      variant="outline"
                      className="w-full justify-between"
                      aria-expanded={openModel}
                      role="combobox"
                    >
                      <code>{tempModel?.label ?? tempModelId}</code>
                      <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-full p-0"
                    onWheel={(e) => e.stopPropagation()}
                  >
                    <Command>
                      <CommandInput placeholder={t('searchModels')} />
                      <CommandEmpty>
                        {displayedLoadingModels
                          ? t('loadingModels')
                          : t('noModelsFound')}
                      </CommandEmpty>
                      <CommandList>
                        <CommandGroup>
                          {modelOptions.map((m) => (
                            <CommandItem
                              key={m.value}
                              value={m.value}
                              onSelect={() => {
                                setTempModelId(m.value);
                                setOpenModel(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  'mr-2 size-4',
                                  tempModelId === m.value
                                    ? 'opacity-100'
                                    : 'opacity-0',
                                )}
                              />
                              <code>{m.label}</code>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                {displayedModelFetchStatus && (
                  <p className="flex items-center gap-2 text-xs text-muted-foreground">
                    {displayedLoadingModels && (
                      <Loader2 className="size-3 animate-spin" />
                    )}
                    {displayedModelFetchStatus}
                  </p>
                )}
              </div>

              <div className="grid gap-2">
                <label
                  className="text-sm text-muted-foreground"
                  htmlFor="model-id"
                >
                  {t('modelID')}
                </label>
                <Input
                  id="model-id"
                  value={tempModelId}
                  onChange={(e) => setTempModelId(e.target.value)}
                  placeholder="gpt-4o-mini / deepseek-chat / qwen-plus"
                />
              </div>
            </div>
          </div>
          <Button size="lg" className="w-full" type="submit">
            {t('saveSettings')}
          </Button>
        </form>

        <p className="text-sm text-muted-foreground">
          {t('settingsSessionHint')}
        </p>
      </DialogContent>
    </Dialog>
  );
}
