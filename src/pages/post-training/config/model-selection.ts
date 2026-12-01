import type {
  TrainingJob,
  TrainingJobInput,
  TrainingModelSource,
  TrainingRecipe
} from './types';

export const modelIdentifierMaxLength = 512;

export interface TrainingModelSelection {
  source: TrainingModelSource | 'configured';
  id?: string;
}

type ModelSelections = {
  baseModel?: TrainingModelSelection;
  teacherModel?: TrainingModelSelection;
};

const ggufName = /(?:^|[/._-])gguf(?:$|[/._-])/i;
const repositoryPart = /^\w[\w.-]{0,95}$/;

export function configuredModelSelections(
  recipe?: TrainingRecipe
): ModelSelections {
  return {
    baseModel: { source: 'configured', id: recipe?.model_id },
    teacherModel:
      recipe?.id === 'opd' && recipe.teacher_model_id
        ? { source: 'configured', id: recipe.teacher_model_id }
        : undefined
  };
}

export function copiedJobModelSelections(
  job: TrainingJob,
  recipe: TrainingRecipe
): ModelSelections {
  const selection = (
    id: string | null,
    source: TrainingModelSource | null | undefined,
    configuredIds: (string | null | undefined)[]
  ): TrainingModelSelection | undefined => {
    if (!id) return undefined;
    if (!source && configuredIds.includes(id)) {
      return { source: 'configured', id };
    }
    return {
      id,
      source: source ?? (id.startsWith('/') ? 'local_path' : 'huggingface')
    };
  };
  return {
    baseModel: selection(job.model_id, job.model_source, [
      recipe.model_id,
      ...(recipe.model_ids ?? [])
    ]),
    teacherModel:
      recipe.id === 'opd'
        ? selection(job.teacher_model_id, job.teacher_model_source, [
            recipe.teacher_model_id
          ])
        : undefined
  };
}

export function modelSelectionError(
  value?: TrainingModelSelection,
  teacher = false
) {
  const id = value?.id?.trim() ?? '';
  if (!value || value.source === 'configured') {
    return teacher && !id ? 'teacherRequired' : undefined;
  }

  if (value.source === 'local_path') {
    const parts = id.replace(/\/$/, '').split('/').slice(1);
    if (
      !id.startsWith('/') ||
      parts.length === 0 ||
      parts.some((part) => !part || part === '.' || part === '..') ||
      /\.gguf$/i.test(parts.at(-1) ?? '') ||
      id.length > modelIdentifierMaxLength ||
      /[%\\\p{Cc}\p{Cs}]/u.test(id)
    ) {
      return 'invalidPath';
    }
    return;
  }

  const parts = id.split('/');
  if (
    parts.length !== 2 ||
    parts.some((part) => !repositoryPart.test(part)) ||
    ggufName.test(id)
  ) {
    return 'invalidRepository';
  }
  return undefined;
}

export function modelSelectionPayload(
  recipe: string,
  { baseModel, teacherModel }: ModelSelections
): Pick<
  TrainingJobInput,
  'model_id' | 'model_source' | 'teacher_model_id' | 'teacher_model_source'
> {
  return {
    ...(baseModel?.source === 'configured'
      ? baseModel.id
        ? { model_id: baseModel.id }
        : {}
      : baseModel && {
          model_id: baseModel.id?.trim(),
          model_source: baseModel.source
        }),
    ...(recipe === 'opd' &&
      teacherModel &&
      teacherModel.source !== 'configured' && {
        teacher_model_id: teacherModel.id?.trim(),
        teacher_model_source: teacherModel.source
      })
  };
}

export function isTrainingRepository(item: {
  name: string;
  tags?: string[];
  libraries?: string[];
}) {
  return (
    !ggufName.test(item.name) &&
    ![...(item.tags ?? []), ...(item.libraries ?? [])].some(
      (tag) => tag.toLowerCase() === 'gguf'
    )
  );
}

export function hasTrainingSnapshot(paths: string[]) {
  return (
    paths.includes('config.json') &&
    (paths.includes('model.safetensors') ||
      (paths.includes('model.safetensors.index.json') &&
        paths.some((path) => /^[^/]+-\d+-of-\d+\.safetensors$/.test(path))))
  );
}
