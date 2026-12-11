export default {
  'postTraining.tokenizerPreview.action': 'Preview tokenization',
  'postTraining.tokenizerPreview.chooseInput':
    'Select a local model directory and a dataset. Select a cluster if more than one is available.',
  'postTraining.tokenizerPreview.queued': 'Waiting for a training worker',
  'postTraining.tokenizerPreview.running': 'Tokenizing sample rows…',
  'postTraining.tokenizerPreview.createFailed':
    'Could not start the tokenizer preview.',
  'postTraining.tokenizerPreview.readFailed':
    'Could not refresh the tokenizer preview.',
  'postTraining.tokenizerPreview.failed': 'The tokenizer preview failed.',
  'postTraining.tokenizerPreview.sample': '{split} #{row}',
  'postTraining.tokenizerPreview.train': 'Train',
  'postTraining.tokenizerPreview.validation': 'Validation',
  'postTraining.tokenizerPreview.completion': 'Completion',
  'postTraining.tokenizerPreview.chosen': 'Chosen',
  'postTraining.tokenizerPreview.rejected': 'Rejected',
  'postTraining.tokenizerPreview.row': 'Sample',
  'postTraining.tokenizerPreview.prompt': 'Prompt',
  'postTraining.tokenizerPreview.input': 'Input',
  'postTraining.tokenizerPreview.retained': 'Retained',
  'postTraining.tokenizerPreview.target': 'Target',
  'postTraining.tokenizerPreview.revision': 'Tokenizer revision {revision}',
  'postTraining.tokenizerPreview.sampleLimit':
    'Sample token counts · Sequence limit {length}. Target tokens contribute to the training loss.',
  'postTraining.tokenizerPreview.noRows': 'No token counts available.',
  'postTraining.deployment.action': 'Deploy from artifact',
  'postTraining.deployment.managedAdapter':
    'This deployment mounts the trained LoRA adapter as an isolated deployment without a model route. A model route can be enabled only after the candidate from this job passes the release gate. The local base model, training cluster, and vLLM backend are fixed.',
  'postTraining.deployment.routeGateRequired':
    'Binding a model route requires the candidate to pass the release gate.',
  'postTraining.deployment.created': 'Deployment created',
  'postTraining.deployment.route': 'LoRA inference route',
  'postTraining.deployment.routeUnavailable':
    'LoRA inference route unavailable.',
  'postTraining.deployment.checkFailed':
    'Could not check deployment readiness.',
  'postTraining.deployment.unavailable':
    'This training artifact is unavailable for deployment.',
  'postTraining.deployment.createFailed': 'Could not create the deployment.',
  'postTraining.deployment.memory': 'GPU memory utilization',
  'postTraining.deployment.memoryRange': 'Enter a number from 0.05 to 0.95.',
  'postTraining.job.resumeConfirm':
    'Resume this job from its saved checkpoint?',
  'postTraining.metrics.labels.training': 'Training',
  'postTraining.metrics.labels.validation': 'Validation',
  'postTraining.metrics.labels.loss': 'Loss',
  'postTraining.metrics.labels.learningRate': 'Learning rate',
  'postTraining.metrics.labels.preferenceAccuracy': 'Preference accuracy',
  'postTraining.metrics.labels.preferenceMargin': 'Preference margin',
  'postTraining.dataset.explorer.noImportableSplits':
    'Importable splits need JSONL, NDJSON, JSON or CSV files within the size limit. Check Files for compatible data.',
  'postTraining.logs.noSavedLogs': 'No logs were saved for this attempt.',
  'postTraining.logs.loadFailed': 'Could not check the training logs.',
  'postTraining.job.copy': 'Copy configuration',
  'postTraining.job.copySuffix': ' (copy)',
  'postTraining.job.copyLoadFailed':
    'Could not load the inputs for this configuration.',
  'postTraining.job.copyRecipeUnavailable':
    'The original training recipe is unavailable.',
  'postTraining.job.copyVllmReset':
    "The copied job used vLLM rollout, which isn't available in the current training image. It has been turned off.",
  'postTraining.job.copyDatasetUnavailable':
    'Select an active dataset for the new job.',
  'postTraining.job.waitingForWorker':
    'This job will wait for a CUDA Worker enabled for training.',
  'postTraining.logs.title': 'Logs',
  'postTraining.logs.attempt': 'Attempt',
  'postTraining.logs.waiting': 'Waiting for the training Worker to start.',
  'postTraining.logs.recent': 'Recent output from the selected attempt.',
  'postTraining.logs.queue.no_training_worker':
    'This cluster has no Worker enabled for training.',
  'postTraining.logs.queue.worker_unavailable':
    'Waiting for a training Worker to come online.',
  'postTraining.logs.queue.no_cuda_worker':
    'Waiting for a training Worker with a CUDA GPU.',
  'postTraining.logs.queue.gpu_pinning_unavailable':
    'Waiting for an updated Docker training Worker that can bind a specific GPU.',
  'postTraining.logs.queue.insufficient_gpu_memory':
    'Waiting for an eligible training Worker with a GPU that meets the minimum total memory.',
  'postTraining.logs.queue.insufficient_gpu_count':
    'Waiting for a training Worker with enough GPUs that can be assigned to one job. Reduce the GPU count or add GPUs to a training Worker.',
  'postTraining.logs.queue.no_vllm_training_worker':
    'No ready training Worker runs a vLLM training image. Ask an administrator to start one with GPUSTACK_POST_TRAINING_IMAGE_VLLM, or copy the job with vLLM generation turned off.',
  'postTraining.logs.queue.insufficient_free_gpus':
    'Waiting for GPUs held by other active training jobs to be released. The job starts when enough GPUs are free on one Worker.',
  'postTraining.logs.queue.inference_busy':
    'Training Workers in this cluster are reserved by inference deployments.',
  'postTraining.logs.queue.training_busy':
    'The available training Workers are running other training jobs.',
  'postTraining.logs.queue.waiting_for_assignment':
    'Waiting for a training Worker to claim this job.',
  'postTraining.dataset.explorer.directoryRoot': 'Repository root',
  'postTraining.dataset.explorer.directoryParent': 'Parent folder',
  'postTraining.dataset.explorer.directoryPagination': 'Folder pages',
  'postTraining.dataset.explorer.directoryFailed':
    'Could not load this folder.',
  'postTraining.dataset.explorer.directoryEmpty':
    'No supported dataset files on this page.',
  'postTraining.dataset.explorer.oversizedFile': '{name} (over 1 MiB)',
  'postTraining.dataset.explorer.searchPlaceholder':
    'Type {shortcut} to search datasets',
  'postTraining.dataset.explorer.searchAriaLabel': 'Repository or search term',
  'postTraining.dataset.explorer.availableSplits': 'Available splits ({count})',
  'postTraining.dataset.explorer.useFor': 'Use for',
  'postTraining.dataset.explorer.title': 'Browse datasets',
  'postTraining.dataset.explorer.searchTitle': 'Find datasets',
  'postTraining.dataset.explorer.provider': 'Dataset source',
  'postTraining.dataset.explorer.openRepository': 'Open repository',
  'postTraining.dataset.explorer.searchFailed':
    'Could not search the dataset Hub.',
  'postTraining.dataset.explorer.inspectFailed':
    'Could not open the repository.',
  'postTraining.dataset.explorer.previewFailed':
    'Could not preview the selected file.',
  'postTraining.dataset.explorer.chooseRepository':
    'Choose a repository to see its splits and files.',
  'postTraining.dataset.explorer.assignments': 'Dataset assignments',
  'postTraining.dataset.explorer.splits': 'Subsets and splits',
  'postTraining.dataset.explorer.files': 'Files',
  'postTraining.dataset.explorer.subset': 'Subset',
  'postTraining.dataset.explorer.file': 'Select a file',
  'postTraining.dataset.explorer.split': 'Select a split',
  'postTraining.dataset.explorer.unavailableSplit': '{name} (unavailable)',
  'postTraining.dataset.explorer.samples': 'Sample rows',
  'postTraining.dataset.explorer.sampleFile': 'Preview from {path}',
  'postTraining.dataset.explorer.unassigned': 'Unassigned',
  'postTraining.dataset.explorer.role.rows': 'Training',
  'postTraining.dataset.explorer.role.validation_rows': 'Validation',
  'postTraining.dataset.explorer.role.evaluation_rows': 'Held-out evaluation',
  'postTraining.dataset.explorer.useSelection': 'Use selection',
  'postTraining.dataset.explorer.useRepository': 'Use repository',
  'postTraining.dataset.compact.mainSource': 'Main data source',
  'postTraining.dataset.compact.browse': 'Browse repositories',
  'postTraining.dataset.compact.subset': 'Default subset',
  'postTraining.dataset.compact.rows': 'Training data',
  'postTraining.dataset.compact.validation_rows': 'Training validation',
  'postTraining.dataset.compact.evaluation_rows': 'Held-out evaluation',
  'postTraining.dataset.compact.chooseSplit': 'Select a split or file',
  'postTraining.dataset.compact.noAssignment': 'Not assigned',
  'postTraining.dataset.compact.advanced': 'Assign files or override sources',
  'postTraining.dataset.compact.browseOverride': 'Browse files or sources',
  'postTraining.dataset.compact.useMainSource': 'Use main source',
  'postTraining.dataset.compact.preview': 'Preview and map columns',
  'postTraining.dataset.compact.retry': 'Retry',
  'postTraining.dataset.compact.tooManyFiles':
    'Select no more than 64 files per split.',
  'postTraining.dataset.compact.changedRevision':
    'The source revision changed. Browse the repository again.',
  'postTraining.dataset.compact.overlap':
    '{first} and {second} include the same source file.',
  'postTraining.dataset.compact.resetTitle': 'Replace the current assignments?',
  'postTraining.dataset.compact.resetBody':
    'Changing the main source or subset clears the current assignments and uploads.',
  'postTraining.dataset.import.local': 'Upload from computer',
  'postTraining.dataset.import.repository': 'Repository or search term',
  'postTraining.dataset.import.repositoryPlaceholder':
    'owner/dataset or keyword',
  'postTraining.dataset.import.revision': 'Revision',
  'postTraining.dataset.import.defaultRevision': 'Default revision',
  'postTraining.dataset.import.searchRepositories': 'Search repositories',
  'postTraining.dataset.import.listFiles': 'Load files',
  'postTraining.dataset.import.sourceFile': 'Dataset file',
  'postTraining.dataset.import.loadPreview': 'Load preview',
  'postTraining.dataset.import.resolvedRevision':
    'Resolved revision: {revision}',
  'postTraining.dataset.import.noRepositories': 'No repositories matched.',
  'postTraining.dataset.import.noFiles':
    'This revision has no supported dataset files.',
  'postTraining.dataset.import.hubFailed': 'Could not load data from this hub.',
  'postTraining.dataset.import.mapColumns': 'Map columns',
  'postTraining.dataset.import.selectColumn': 'Select a column',
  'postTraining.dataset.import.mapping.prompt': 'User instruction',
  'postTraining.dataset.import.mapping.context': 'Additional context',
  'postTraining.dataset.import.mapping.response': 'Assistant response',
  'postTraining.dataset.import.mapping.answer': 'Evaluation answer',
  'postTraining.dataset.import.mapping.chosen': 'Preferred response',
  'postTraining.dataset.import.mapping.rejected': 'Rejected response',
  'postTraining.dataset.import.originalPreview': 'Source rows',
  'postTraining.dataset.import.mappedPreview': 'Mapped sample',
  'postTraining.dataset.import.previewCount':
    'Showing {count} of {total} rows.',
  'postTraining.dataset.import.previewColumns':
    'The preview shows up to 12 columns.',
  'postTraining.dataset.import.mappedSample': 'First normalized row',
  'postTraining.dataset.import.noMappedPreview':
    'Resolve the field errors to preview the normalized row.',
  'postTraining.dataset.import.promptRequired':
    'Select a column for the user instruction.',
  'postTraining.dataset.preview.title': 'Preview {name}',
  'postTraining.dataset.preview.download': 'Download JSONL',
  'postTraining.dataset.preview.downloadFailed':
    'Could not download the dataset split.',
  'postTraining.dataset.lifecycle.active': 'Active',
  'postTraining.dataset.lifecycle.archived': 'Archived',
  'postTraining.dataset.lifecycle.all': 'All statuses',
  'postTraining.dataset.lifecycle.search': 'Search datasets',
  'postTraining.dataset.lifecycle.archivedEmpty': 'No archived datasets',
  'postTraining.dataset.lifecycle.rename': 'Rename',
  'postTraining.dataset.lifecycle.renameTitle': 'Rename dataset',
  'postTraining.dataset.lifecycle.nameRequired': 'Enter a dataset name.',
  'postTraining.dataset.lifecycle.archive': 'Archive',
  'postTraining.dataset.lifecycle.archiveTitle': 'Archive {name}?',
  'postTraining.dataset.lifecycle.archiveBody':
    'Archived datasets are unavailable for new jobs. Existing jobs and reports still use the saved data.',
  'postTraining.dataset.lifecycle.restore': 'Restore',
  'postTraining.dataset.lifecycle.restoreTitle': 'Restore {name}?',
  'postTraining.dataset.lifecycle.restoreBody':
    'This dataset will be available for new jobs again.',
  'postTraining.dataset.lifecycle.failed': 'Could not update the dataset.',
  'postTraining.dataset.preview.tab': '{split} ({count})',
  'postTraining.dataset.preview.rows': 'Training',
  'postTraining.dataset.preview.validation_rows': 'Validation',
  'postTraining.dataset.preview.evaluation_rows': 'Evaluation',
  'postTraining.dataset.preview.source': 'Source',
  'postTraining.dataset.preview.local': 'Local file',
  'postTraining.dataset.preview.repository': 'Repository',
  'postTraining.dataset.preview.revision': 'Revision',
  'postTraining.dataset.preview.subset': 'Subset',
  'postTraining.dataset.preview.hubSplit': 'Hub split',
  'postTraining.dataset.preview.files': 'Files',
  'postTraining.dataset.preview.fileCount': '{count} files',
  'postTraining.dataset.preview.path': 'File',
  'postTraining.dataset.preview.sha256': 'SHA-256',
  'postTraining.dataset.preview.row': 'Sample',
  'postTraining.dataset.preview.prompt': 'User prompt',
  'postTraining.dataset.preview.response': 'Response or reference',
  'postTraining.dataset.preview.rowNumber': 'Sample #{number}',
  'postTraining.dataset.preview.messages': 'Messages',
  'postTraining.dataset.preview.facts': 'Facts',
  'postTraining.dataset.preview.failed': 'Could not load the dataset preview.',
  'postTraining.dataset.preview.empty': 'There are no rows in this split.',
  'postTraining.dataset.selectFile': 'Select file',
  'postTraining.dataset.inputFormats': 'JSONL, NDJSON, JSON or CSV',
  'postTraining.dataset.format': 'Format and examples',
  'postTraining.dataset.evaluationFormatHelp':
    'Use evaluation_method to choose a grader. Set group to compare a topic and critical to block release if the candidate regresses on that case.',
  'postTraining.action': 'Actions',
  'postTraining.id': 'ID',
  'postTraining.jobs': 'Training jobs',
  'postTraining.datasets': 'Datasets',
  'postTraining.createdAt': 'Created',
  'postTraining.dataset.loadFailed': 'Could not load datasets.',
  'postTraining.dataset.noMatch': 'No datasets match the search.',
  'postTraining.job.recipesFailed': 'Could not load training recipes.',
  'postTraining.catalogFailed': 'Could not load training recipes or datasets.',
  'postTraining.jobsFailed': 'Could not load training jobs.',
  'postTraining.noRecipes': 'This server has no training recipes configured.',
  'postTraining.dataset.add': 'Import dataset',
  'postTraining.dataset.catalogSource': 'Source',
  'postTraining.dataset.catalogLocal': 'Local file',
  'postTraining.dataset.catalogMixed': 'Mixed sources',
  'postTraining.dataset.empty': 'No datasets',
  'postTraining.dataset.help':
    'Upload JSONL with a messages array on each line. Add an answer for rule-based rewards. Validation and evaluation files are optional. DPO also accepts chosen and rejected replies or Together preference rows.',
  'postTraining.dataset.rows': 'Training rows',
  'postTraining.dataset.validation_rows': 'Validation rows',
  'postTraining.dataset.evaluation_rows': 'Evaluation rows',
  'postTraining.dataset.reading': 'Reading file…',
  'postTraining.dataset.rowsLoaded': '{count} rows loaded',
  'postTraining.dataset.emptyFile': 'The file contains no rows.',
  'postTraining.dataset.tooManyRows':
    'Each split can contain up to 1,000 rows.',
  'postTraining.dataset.badRow': 'Line {line} is not a valid training row.',
  'postTraining.dataset.readFailed': 'Could not read the selected file.',
  'postTraining.dataset.trainRequired': 'Select a non-empty training file.',
  'postTraining.dataset.payloadTooLarge':
    'The combined dataset must fit in 1 MiB.',
  'postTraining.dataset.createFailed': 'The dataset could not be saved.',
  'postTraining.dataset.fileTooLarge':
    'Each source file must be at most 1 MiB.',
  'postTraining.dataset.unsupportedFile':
    'Select a .jsonl, .ndjson, .json or .csv file.',
  'postTraining.dataset.badEvaluationRow':
    'Line {line} needs a user prompt and a reference that matches the evaluation method.',
  'postTraining.dataset.evaluationCount':
    'Candidate comparisons require 20 to 200 held-out examples.',
  'postTraining.job.add': 'Create job',
  'postTraining.job.recipe': 'Training recipe',
  'postTraining.job.model': 'Base model',
  'postTraining.job.student': 'Student model',
  'postTraining.job.modelSelection.configured': 'Recipe default',
  'postTraining.job.modelSelection.local': 'Local directory',
  'postTraining.job.modelSelection.browse': 'Browse',
  'postTraining.job.modelSelection.browseFor': 'Browse for {model}',
  'postTraining.job.modelSelection.search': 'Search model repositories',
  'postTraining.job.modelSelection.pathHelp':
    'Use an absolute path under the training worker’s mounted model directory. Every eligible worker must be able to read it.',
  'postTraining.job.modelSelection.invalidPath':
    'Enter an absolute model directory path on the training worker, such as /models/my-model.',
  'postTraining.job.modelSelection.invalidRepository':
    'Enter a model repository ID such as owner/model. Use a Transformers checkpoint for training.',
  'postTraining.job.modelSelection.hubHelp':
    'Use a Transformers checkpoint with full Safetensors weights.',
  'postTraining.job.modelSelection.noRepositories':
    'No matching training model repositories were found.',
  'postTraining.job.modelSelection.searchFailed':
    'Could not search model repositories. You can also enter a repo ID directly in the job form.',
  'postTraining.job.modelSelection.inspectFailed':
    'Could not inspect the repository files.',
  'postTraining.job.modelSelection.unsupported':
    'The repository root needs config.json and full Safetensors weights.',
  'postTraining.job.modelSelection.useModel': 'Use model',
  'postTraining.job.dataset': 'Dataset',
  'postTraining.job.minGpuMemory': 'Minimum memory per GPU (GiB)',
  'postTraining.job.minGpuMemoryHelp':
    'Leave blank to estimate GPU capacity from the model and recipe. A manual value overrides the estimate for scheduling.',
  'postTraining.job.minGpuMemoryRange':
    'Enter a whole number from {min} to {max}.',
  'postTraining.job.gpuOptions': 'GPU settings (advanced)',
  'postTraining.job.oomRetryLimit': 'OOM auto-retry count',
  'postTraining.job.oomRetryLimitHelp':
    'If the job runs out of GPU memory, it is requeued automatically with a higher per-GPU memory floor. Set to 0 to disable. A retry can use a checkpoint on the original worker or a portable checkpoint in shared storage.',
  'postTraining.job.oomRetryLimitRange':
    'Enter a whole number from {min} to {max}.',
  'postTraining.job.oomRetries': 'OOM auto-retries',
  'postTraining.job.retryNote': 'Automatic retry',
  'postTraining.job.autoGpuEstimate': 'Automatic estimate',
  'postTraining.gpu.estimate': 'Estimated GPU capacity',
  'postTraining.gpu.unavailable':
    'No estimate available for this model configuration. Using the default single-GPU selection.',
  'postTraining.gpu.unavailableManual':
    'No estimate available for this model configuration. Using the manual GPU memory requirement.',
  'postTraining.gpu.manualSelection':
    'GPU selection uses the manual memory requirement.',
  'postTraining.gpu.precisionSelection':
    'GPU selection uses the estimate for the precision supported by the device.',
  'postTraining.gpu.evidence': 'Estimation details',
  'postTraining.gpu.estimatorVersion': 'Estimator version {version}',
  'postTraining.gpu.schemaVersion': 'Schema version {version}',
  'postTraining.gpu.modelWeights': 'Base model weights',
  'postTraining.gpu.teacherWeights': 'Teacher weights',
  'postTraining.gpu.weightEvidence':
    '{role} · {source} · {elements, number} stored tensor elements · {gib} GiB on disk',
  'postTraining.gpu.source.local_safetensors': 'Local Safetensors',
  'postTraining.gpu.source.huggingface_safetensors': 'Hugging Face Safetensors',
  'postTraining.gpu.source.modelscope_safetensors': 'ModelScope Safetensors',
  'postTraining.gpu.measuredPrompts':
    'Tokenizer measured {sampled, number} of {total, number} prompts · sample P95 {percentile, number} tokens · sample maximum {maximum, number} tokens',
  'postTraining.gpu.historicalPeak':
    '{precision} · highest PyTorch reserved memory {gib} GiB across {count, plural, one {# completed run} other {# completed runs}} · {status}',
  'postTraining.gpu.qualifiedObservation': 'eligible for sizing',
  'postTraining.gpu.advisoryObservation': 'reference only',
  'postTraining.gpu.unknownPrecision': 'Unknown precision',
  'postTraining.gpu.assumptions': 'Estimation assumptions',
  'postTraining.gpu.assumedPrompt':
    'Assumed prompt length: {count, number} tokens',
  'postTraining.gpu.prompt': 'Prompt length: {count, number} tokens',
  'postTraining.gpu.phase.training_update': 'Training update',
  'postTraining.gpu.phase.reference_scoring': 'Reference scoring',
  'postTraining.gpu.phase.rollout': 'Response generation',
  'postTraining.gpu.phase.teacher_scoring': 'Teacher scoring',
  'postTraining.gpu.assumption.single_gpu_lora': 'Single-GPU LoRA training',
  'postTraining.gpu.assumption.no_gradient_checkpointing':
    'Gradient checkpointing disabled',
  'postTraining.gpu.assumption.heuristic_workspace':
    'Includes an allowance for kernel workspace and allocator overhead',
  'postTraining.gpu.assumption.assumed_prompt_length':
    'Prompt length estimated',
  'postTraining.gpu.assumption.tool_context_growth':
    'Includes additional context for tool responses',
  'postTraining.job.dpoHelp':
    'DPO training and validation rows need a user prompt and distinct chosen and rejected replies.',
  'postTraining.job.grpoHelp':
    'GRPO training and validation rows need a reference answer.',
  'postTraining.job.sftHelp':
    'SFT training and validation conversations must end with an assistant message.',
  'postTraining.job.gpuCount': 'GPUs',
  'postTraining.job.gpuCountHelp':
    'Whole GPUs on one training worker. The batch size per GPU applies to each of them.',
  'postTraining.job.forceCancel': 'Force cancel',
  'postTraining.job.forceCancelConfirm': 'Force cancel this training job?',
  'postTraining.job.forceCancelHelp':
    'Use this only when the training worker stopped responding. The job is marked cancelled without waiting for the worker. If the worker is still reporting, the request is rejected; use Cancel job instead.',
  'postTraining.job.forceCancelFailed': 'The job could not be force cancelled.',
  'postTraining.job.heartbeat': 'Last heartbeat',
  'postTraining.job.startedAt': 'Started',
  'postTraining.job.multiGpuMemoryHint':
    'Without a resource estimate, a multi-GPU job needs a minimum memory per GPU. Enter it under GPU settings.',
  'postTraining.job.executor': 'Executor',
  'postTraining.job.stepCount': '{count, plural, one {# step} other {# steps}}',
  'postTraining.job.epochCount':
    '{count, plural, one {# epoch} other {# epochs}}',
  'postTraining.options.title': 'Training parameters',
  'postTraining.options.memoryHelp':
    'Larger batches, longer sequences and more generations use more GPU memory.',
  'postTraining.options.advanced': 'Advanced parameters',
  'postTraining.options.range': 'Range {min}–{max}',
  'postTraining.options.rangeDefault': 'Range {min}–{max} · Default {value}',
  'postTraining.options.default': 'Default {value}',
  'postTraining.options.on': 'On',
  'postTraining.options.off': 'Off',
  'postTraining.options.sameAsSave': 'Same as save interval',
  'postTraining.options.length': 'Training length',
  'postTraining.options.lengthHelp':
    'Stop after a fixed number of optimizer steps, or after a number of passes over the training data.',
  'postTraining.options.lengthSteps': 'Steps',
  'postTraining.options.lengthEpochs': 'Epochs',
  'postTraining.options.max_steps': 'Maximum steps',
  'postTraining.options.max_stepsHelp':
    'Number of optimizer updates. Each step processes per-GPU batch × gradient accumulation × GPUs samples.',
  'postTraining.options.num_train_epochs': 'Epochs',
  'postTraining.options.num_train_epochsHelp':
    'Number of passes over the training data. Fractions stop part way through the last pass.',
  'postTraining.options.generationBatch':
    'Per-GPU batch × gradient accumulation × GPUs is {effective}, which is not divisible by the number of generations ({generations}).',
  'postTraining.options.generationBatchSuggest':
    'For example, set gradient accumulation steps to {value}.',
  'postTraining.options.targetModules.mixed':
    'Use either all-linear or specific module names, not both.',
  'postTraining.options.targetModules.tooMany':
    'Enter at most {max} module names.',
  'postTraining.options.targetModules.invalid':
    'Module names can only contain letters, digits, underscores and dots.',
  'postTraining.options.section.basic': 'Optimization',
  'postTraining.options.section.dpo': 'Preference training',
  'postTraining.options.section.grpo': 'Generation and reward',
  'postTraining.options.section.opd': 'Distillation',
  'postTraining.options.section.lora': 'LoRA',
  'postTraining.options.section.efficiency': 'Memory and parallelism',
  'postTraining.options.section.checkpoint': 'Checkpoints and evaluation',
  'postTraining.options.section.schedule': 'Learning rate schedule',
  'postTraining.options.section.other': 'Other parameters',
  'postTraining.options.learning_rate': 'Learning rate',
  'postTraining.options.learning_rateHelp':
    'Step size of each update. Too high can make training unstable; too low makes little progress.',
  'postTraining.options.per_device_train_batch_size': 'Batch size per GPU',
  'postTraining.options.per_device_train_batch_sizeHelp':
    'Samples each GPU processes at once. Larger values use more GPU memory.',
  'postTraining.options.gradient_accumulation_steps':
    'Gradient accumulation steps',
  'postTraining.options.gradient_accumulation_stepsHelp':
    'Batches accumulated before each update. Increases the effective batch without extra GPU memory.',
  'postTraining.options.max_length': 'Maximum sequence length',
  'postTraining.options.max_lengthHelp':
    'Tokens per sample; longer samples are truncated. Longer sequences use more GPU memory.',
  'postTraining.options.lora_rank': 'LoRA rank',
  'postTraining.options.lora_rankHelp':
    'Size of the adapter. Higher ranks can learn more but use more memory and risk overfitting.',
  'postTraining.options.lora_alpha': 'LoRA alpha',
  'postTraining.options.lora_alphaHelp':
    'Scales the adapter update. The effective scale is alpha / rank.',
  'postTraining.options.lora_dropout': 'LoRA dropout',
  'postTraining.options.lora_dropoutHelp':
    'Randomly drops adapter inputs during training to reduce overfitting.',
  'postTraining.options.target_modules': 'Target modules',
  'postTraining.options.target_modulesHelp':
    'Layers that receive adapters. all-linear covers every linear layer; listing modules such as q_proj reduces memory.',
  'postTraining.options.gradient_checkpointing': 'Gradient checkpointing',
  'postTraining.options.gradient_checkpointingHelp':
    'Recomputes activations during the backward pass. Saves GPU memory at the cost of slower steps.',
  'postTraining.options.distributed': 'Distributed strategy',
  'postTraining.options.distributedHelp':
    'DDP keeps a full copy on each GPU. ZeRO-2 shards optimizer state and gradients; ZeRO-3 also shards weights, using less memory but more communication.',
  'postTraining.options.save_steps': 'Checkpoint interval (steps)',
  'postTraining.options.save_stepsHelp':
    'Steps between checkpoints. Shorter intervals lose less progress on failure but use more disk space.',
  'postTraining.options.eval_steps': 'Evaluation interval (steps)',
  'postTraining.options.eval_stepsHelp':
    'Steps between validation runs. Leave blank to use the checkpoint interval.',
  'postTraining.options.seed': 'Random seed',
  'postTraining.options.seedHelp':
    'Keeps data order and initialization reproducible across runs.',
  'postTraining.options.warmup_ratio': 'Warmup ratio',
  'postTraining.options.warmup_ratioHelp':
    'Fraction of training during which the learning rate ramps up from zero. Helps early stability.',
  'postTraining.options.lr_scheduler_type': 'Learning rate schedule',
  'postTraining.options.lr_scheduler_typeHelp':
    'How the learning rate changes after warmup: cosine decay, linear decay or constant.',
  'postTraining.options.dpoBeta': 'DPO beta',
  'postTraining.options.dpoBetaHelp':
    'How far the model may move from the reference model. Lower values allow larger changes.',
  'postTraining.options.loss_type': 'Loss type',
  'postTraining.options.loss_typeHelp':
    'sigmoid is standard DPO; ipo and hinge are more robust to noisy preference pairs.',
  'postTraining.options.num_generations': 'Generations per prompt',
  'postTraining.options.num_generationsHelp':
    'Completions sampled and compared for each prompt. More generations give a better baseline but use more compute.',
  'postTraining.options.max_completion_length': 'Maximum completion tokens',
  'postTraining.options.max_completion_lengthHelp':
    'Longest generated answer. Longer completions use more memory and time.',
  'postTraining.options.temperature': 'Temperature',
  'postTraining.options.temperatureHelp':
    'Sampling randomness. Higher values explore more diverse answers.',
  'postTraining.options.top_p': 'Top-p',
  'postTraining.options.top_pHelp':
    'Samples only from the most likely tokens that add up to this probability.',
  'postTraining.options.grpoBeta': 'KL coefficient β',
  'postTraining.options.grpoBetaHelp':
    'Penalty for moving away from the reference model. 0 disables the penalty and saves memory.',
  'postTraining.options.use_vllm': 'Generate with vLLM',
  'postTraining.options.use_vllmHelp':
    "vLLM rollout isn't available in the current training image, so generation uses the training model.",
  'postTraining.options.vllm_gpu_memory_utilization': 'vLLM GPU memory share',
  'postTraining.options.vllm_gpu_memory_utilizationHelp':
    'Fraction of GPU memory reserved for vLLM. The rest is left for training.',
  'postTraining.options.max_turns': 'Maximum tool turns',
  'postTraining.options.max_turnsHelp':
    'Tool-call rounds allowed per rollout. More turns use longer contexts.',
  'postTraining.options.lmbda': 'On-policy ratio λ',
  'postTraining.options.lmbdaHelp':
    'Share of samples generated by the student. 1 is fully on-policy; 0 uses only dataset answers.',
  'postTraining.options.opdBeta': 'Divergence coefficient β',
  'postTraining.options.opdBetaHelp':
    '0 uses forward KL, 0.5 uses Jensen–Shannon divergence, and 1 uses reverse KL.',
  'postTraining.error.nextSteps': 'What to try',
  'postTraining.error.raw': 'Original error',
  'postTraining.error.category.oom': 'Out of GPU memory',
  'postTraining.error.category.device': 'GPU error',
  'postTraining.error.category.model_load': 'Model load failed',
  'postTraining.error.category.input': 'Invalid input',
  'postTraining.error.category.network': 'Network error',
  'postTraining.error.category.executor': 'Executor error',
  'postTraining.error.category.worker_lost': 'Worker lost',
  'postTraining.error.category.timeout': 'Timed out',
  'postTraining.error.category.unknown': 'Unclassified',
  'postTraining.error.summary.oom':
    'Training needed more GPU memory than the assigned GPUs have.',
  'postTraining.error.summary.device':
    'A GPU or driver failed during training.',
  'postTraining.error.summary.model_load':
    'The model or its tokenizer could not be loaded.',
  'postTraining.error.summary.input':
    'The dataset or parameters were rejected by the executor.',
  'postTraining.error.summary.network':
    'Downloading the model or other resources failed.',
  'postTraining.error.summary.executor':
    'The training executor stopped unexpectedly.',
  'postTraining.error.summary.worker_lost':
    'The training worker stopped reporting.',
  'postTraining.error.summary.timeout':
    'The job ran longer than the allowed runtime.',
  'postTraining.error.summary.unknown':
    'The job failed for a reason that could not be classified.',
  'postTraining.error.advice.reduceBatch':
    'Reduce the batch size per GPU and raise gradient accumulation to keep the effective batch.',
  'postTraining.error.advice.reduceLength':
    'Reduce the maximum sequence length or completion tokens.',
  'postTraining.error.advice.gradientCheckpointing':
    'Turn on gradient checkpointing, or switch to DeepSpeed ZeRO-2/3 with several GPUs.',
  'postTraining.error.advice.moreMemory':
    'Request more GPUs, or a higher minimum memory per GPU so a larger card is used.',
  'postTraining.error.advice.copyRetry':
    'Copy this job, adjust the parameters and submit it again.',
  'postTraining.error.advice.checkDevice':
    'Check the GPU and driver health on the worker, then retry.',
  'postTraining.error.advice.resumeOrCopy':
    'Resume from the last checkpoint, or copy the job to retry from the start.',
  'postTraining.error.advice.checkModel':
    'Confirm the model path or repository contains Safetensors weights, config.json and a tokenizer.',
  'postTraining.error.advice.checkInput':
    'Check the dataset format for this recipe and the parameter values in the original error.',
  'postTraining.error.advice.checkNetwork':
    'Check that the worker can reach the model hub or mirror, then retry.',
  'postTraining.error.advice.checkLogs': 'Open the training logs for details.',
  'postTraining.error.advice.workerResume':
    'After the worker is back online, resume from the last checkpoint.',
  'postTraining.error.advice.timeoutLimit':
    'Shorten the training length, or ask an administrator to raise the runtime limit.',
  'postTraining.job.opdHelp':
    'Use prompts for training and validation. Each conversation must end with a user message.',
  'postTraining.job.clustersFailed':
    'Could not load clusters with training workers.',
  'postTraining.job.createFailed': 'The training job could not be submitted.',
  'postTraining.job.search': 'Search by name or ID',
  'postTraining.job.empty': 'No matching jobs',
  'postTraining.job.needDataset': 'Import a dataset to create your first job.',
  'postTraining.job.attempt': 'Attempt',
  'postTraining.job.back': 'Back to training jobs',
  'postTraining.job.loadFailed': 'Could not load this training job.',
  'postTraining.job.cancelConfirm': 'Cancel this training job?',
  'postTraining.job.cancel': 'Cancel job',
  'postTraining.job.resume': 'Resume from checkpoint',
  'postTraining.job.worker': 'Worker',
  'postTraining.job.assignedGpu': 'Assigned GPU',
  'postTraining.job.artifact': 'Training artifact',
  'postTraining.job.checkpoint': 'Checkpoint',
  'postTraining.metrics.step': 'Step',
  'postTraining.metrics.title': 'Training metrics',
  'postTraining.metrics.metric': 'Metric',
  'postTraining.metrics.latest': 'Step {step} · {value}',
  'postTraining.metrics.empty': 'No metrics for this attempt yet.',
  'postTraining.metrics.failed': 'Training metrics could not be refreshed.',
  'postTraining.status.queued': 'Queued',
  'postTraining.status.claimed': 'Preparing',
  'postTraining.status.running': 'Running',
  'postTraining.status.cancelling': 'Cancelling',
  'postTraining.status.succeeded': 'Succeeded',
  'postTraining.status.failed': 'Failed',
  'postTraining.status.cancelled': 'Cancelled',
  'postTraining.previous': 'Previous',
  'postTraining.next': 'Next',
  'postTraining.page': 'Page {page}',
  'postTraining.job.downloadArtifact': 'Download artifact',
  'postTraining.job.teacher': 'Teacher model',
  'postTraining.job.teacherHelp':
    'Use a teacher with the same tokenizer vocabulary and token IDs as the student. The teacher stays frozen while it scores the student’s generated tokens.',
  'postTraining.job.modelSelection.teacherRequired':
    'Choose a teacher source and enter a model repository ID or worker directory.',
  'postTraining.dataset.agenticFormat': 'Agentic GRPO dataset format',
  'postTraining.dataset.agenticHelp':
    'One JSONL record per line, with a final user message, an answer and the facts available to the lookup tool. A ToolUseGame tasks JSON file is also accepted. Only direct lookup tasks are imported from that file.',
  'postTraining.dataset.tasksSkipped':
    'Skipped {count} tasks that require tools beyond fact lookup.',
  'postTraining.dataset.badTask':
    'ToolUseGame task {line} has an invalid prompt, target, or facts.',
  'postTraining.dataset.badTasksFile':
    'A .json file must contain a ToolUseGame tasks array. For one record per line, use .jsonl or .ndjson.',
  'postTraining.dataset.noLookupTasks':
    'No direct lookup tasks were found in this file.',
  'postTraining.job.agenticHelp':
    'Agentic GRPO uses a built-in environment with fact listing and lookup. Training and validation rows need a user prompt, a reference answer, and lookup facts.',
  'postTraining.trace.title': 'Tool trajectories',
  'postTraining.trace.rollout': 'Rollout',
  'postTraining.trace.failed': 'Could not refresh tool trajectories.',
  'postTraining.trace.empty': 'No tool trajectories for this attempt yet.',
  'postTraining.trace.started': 'Rollout started',
  'postTraining.trace.toolResult': 'Tool result',
  'postTraining.trace.finished': 'Rollout finished',
  'postTraining.trace.environment': 'Environment',
  'postTraining.trace.taskId': 'Task',
  'postTraining.trace.tool': 'Tool',
  'postTraining.trace.key': 'Fact key',
  'postTraining.trace.ok': 'Tool succeeded',
  'postTraining.trace.result': 'Result',
  'postTraining.trace.reason': 'Stop reason',
  'postTraining.trace.exactMatch': 'Exact match',
  'postTraining.trace.groundedLookup': 'Reference fact retrieved',
  'postTraining.trace.toolCalls': 'Tool calls',
  'postTraining.trace.reward': 'Reward',
  'postTraining.trace.answer': 'Final answer',
  'postTraining.trace.answered': 'Answered',
  'postTraining.trace.noAnswer': 'No final answer',
  'postTraining.trace.unfinished': 'Unfinished tool calls',
  'postTraining.trace.yes': 'Yes',
  'postTraining.trace.no': 'No',
  'postTraining.candidate.title': 'Candidate and release',
  'postTraining.candidate.loadFailed': 'Could not refresh the candidate.',
  'postTraining.candidate.gateHelp':
    'Evaluate both deployments on the same held-out split. Publishing requires at least {count} cases scored validly on both deployments, with at most {invalid} of cases unscorable. The candidate must fix more cases than it breaks, with a one-sided exact McNemar test p < {alpha}, and no protected case may regress. Ties never pass.',
  'postTraining.candidate.routeHelp':
    'Choose a testing route with a single local baseline deployment. Creating the candidate starts an isolated deployment. The route changes when you publish.',
  'postTraining.candidate.testingRoute': 'Testing route',
  'postTraining.candidate.selectRoute': 'Select a testing route',
  'postTraining.candidate.routeLoadFailed':
    'Could not load routes or route targets.',
  'postTraining.candidate.unsupportedRoute':
    'Choose a route with one local deployment target and no fallback or adapter override.',
  'postTraining.candidate.baselineTarget':
    'Baseline target {target} (deployment #{id})',
  'postTraining.candidate.bind': 'Create candidate',
  'postTraining.candidate.actionFailed':
    'The action could not be completed. Refresh and try again.',
  'postTraining.candidate.deployment': 'Candidate deployment',
  'postTraining.candidate.state': 'Release state',
  'postTraining.candidate.state.bound': 'Candidate created',
  'postTraining.candidate.state.evaluated': 'Comparison completed',
  'postTraining.candidate.state.published': 'Published',
  'postTraining.candidate.state.rolled_back': 'Rolled back',
  'postTraining.candidate.baselineScore': 'Correct baseline cases',
  'postTraining.candidate.candidateScore': 'Correct candidate cases',
  'postTraining.candidate.qualityGate': 'Quality gate',
  'postTraining.candidate.scored': 'Scored',
  'postTraining.candidate.notScored': 'Awaiting evaluation',
  'postTraining.candidate.waiting': 'Waiting',
  'postTraining.candidate.passed': 'Passed',
  'postTraining.candidate.blocked': 'Blocked',
  'postTraining.candidate.score': '{correct} / {evaluated}',
  'postTraining.candidate.waitForDeployment':
    'Waiting for the candidate deployment. If GPU capacity is limited, score the baseline first and scale it down to free capacity.',
  'postTraining.candidate.openDeployments': 'Open deployments',
  'postTraining.candidate.compareBaseline': 'Evaluate baseline',
  'postTraining.candidate.compareCandidate': 'Evaluate candidate',
  'postTraining.candidate.compareAgain': 'Evaluate candidate again',
  'postTraining.candidate.run.stageBaseline': 'Baseline evaluation',
  'postTraining.candidate.run.stageCandidate': 'Candidate evaluation',
  'postTraining.candidate.run.queued': 'Queued',
  'postTraining.candidate.run.running': 'Running',
  'postTraining.candidate.run.progress': '{completed} / {total} cases',
  'postTraining.candidate.run.cancel': 'Cancel evaluation',
  'postTraining.candidate.run.failed': 'Evaluation failed',
  'postTraining.candidate.run.cancelled': 'Evaluation cancelled',
  'postTraining.candidate.publish': 'Publish to testing route',
  'postTraining.candidate.rollback': 'Roll back',
  'postTraining.candidate.publishConfirm':
    'Switch the testing route “{route}” to this candidate?',
  'postTraining.candidate.rollbackConfirm':
    'Restore the baseline on testing route “{route}”?',
  'postTraining.candidate.compareBaselineAgain': 'Evaluate baseline again',
  'postTraining.candidate.baselineConfirm':
    'Evaluate the baseline again? You will need to evaluate the candidate again afterwards.',
  'postTraining.candidate.waitForBaseline':
    'Start the original baseline deployment to evaluate it or roll back.',
  'postTraining.candidate.disabled':
    'Candidate evaluation and publishing are unavailable on this server.',
  'postTraining.candidate.evaluationCount':
    'This dataset has {count} held-out cases. To evaluate a candidate, train a job with a dataset containing {minimum}–{maximum} held-out cases.',
  'postTraining.candidate.openDatasets': 'Open datasets',
  'postTraining.candidate.noRoutes':
    'No routes with a single target. Create or configure a testing route first.',
  'postTraining.candidate.openRoutes': 'Open routes',
  'postTraining.candidate.checkingRoute': 'Checking the baseline deployment…',
  'postTraining.candidate.incompatibleBaseline':
    'Choose a standard vLLM deployment in the training cluster, using the same local base model, with at most one replica and no adapter.',
  'postTraining.candidate.baselineDeployment': 'Baseline deployment',
  'postTraining.candidate.releaseChanged':
    'Release conditions changed. Review them before confirming again.',
  'postTraining.candidate.gate.paired': 'Paired valid cases (n)',
  'postTraining.candidate.gate.pairedValue': '{paired} of {evaluated}',
  'postTraining.candidate.gate.changes': 'Broken (b) / fixed (c)',
  'postTraining.candidate.gate.changesValue': '{b} / {c}',
  'postTraining.candidate.gate.pValue': 'McNemar p (one-sided, exact)',
  'postTraining.candidate.gate.diff': 'Accuracy difference',
  'postTraining.candidate.gate.diffValue':
    '{diff} pp (95% CI {low} to {high} pp)',
  'postTraining.candidate.gate.diffOnly': '{diff} pp',
  'postTraining.candidate.gate.invalid': 'Unscorable cases',
  'postTraining.candidate.gate.invalidValue': '{invalid} ({ratio})',
  'postTraining.candidate.gate.thresholds': 'Gate thresholds',
  'postTraining.candidate.gate.thresholdsValue':
    'n ≥ {minimum} · p < {alpha} · unscorable ≤ {maxInvalid}',
  'postTraining.candidate.gate.failed':
    'The candidate did not pass the release gate.',
  'postTraining.candidate.gate.reason.insufficient_pairs':
    'Only {paired} paired valid cases; at least {minimum} are required.',
  'postTraining.candidate.gate.reason.invalid_ratio':
    '{invalid} of {evaluated} cases ({ratio}) could not be scored; at most {maxRatio} is allowed.',
  'postTraining.candidate.gate.reason.not_better':
    'The candidate fixed {c} cases and broke {b}; it must fix more than it breaks.',
  'postTraining.candidate.gate.reason.not_significant':
    'The improvement is not significant: McNemar p = {pValue}, which must be below {alpha}.',
  'postTraining.candidate.gate.reason.critical_regression':
    'Protected cases regressed: {count}.',
  'postTraining.candidate.gate.reason.critical_incomplete':
    'Protected cases without valid results from both deployments: {count}.',
  'postTraining.evaluation.changed':
    'The candidate state changed. Refresh to load the latest evaluation.',
  'postTraining.evaluation.label.answer_extracted': 'Answer extracted',
  'postTraining.evaluation.label.json_valid': 'Valid JSON',
  'postTraining.evaluation.label.schema_valid': 'Schema matches',
  'postTraining.evaluation.label.fields_correct': 'Correct fields',
  'postTraining.evaluation.label.fields_total': 'Expected fields',
  'postTraining.evaluation.label.field_accuracy': 'Field accuracy',
  'postTraining.evaluation.label.valid_choices': 'Valid choices',
  'postTraining.evaluation.label.order_consistent': 'Order consistent',
  'postTraining.evaluation.label.exact_match': 'Exact match',
  'postTraining.evaluation.label.grounded_lookup': 'Grounded lookup',
  'postTraining.evaluation.label.tool_calls': 'Tool calls',
  'postTraining.evaluation.label.tool_errors': 'Tool errors',
  'postTraining.evaluation.label.requests': 'Requests',
  'postTraining.evaluation.label.prompt_tokens': 'Prompt tokens',
  'postTraining.evaluation.label.completion_tokens': 'Completion tokens',
  'postTraining.evaluation.label.latency_p50_ms': 'Median latency',
  'postTraining.evaluation.label.extracted_answer': 'Extracted answer',
  'postTraining.evaluation.label.missing_fields': 'Missing fields',
  'postTraining.evaluation.label.unexpected_fields': 'Unexpected fields',
  'postTraining.evaluation.label.incorrect_fields': 'Incorrect fields',
  'postTraining.evaluation.label.first_order': 'First ordering',
  'postTraining.evaluation.label.reverse_order': 'Reversed ordering',
  'postTraining.evaluation.label.stop_reason': 'Stop reason',
  'postTraining.evaluation.label.answered': 'Answered',
  'postTraining.evaluation.label.no_answer': 'No final answer',
  'postTraining.evaluation.label.length': 'Token limit reached',
  'postTraining.evaluation.label.call_limit': 'Tool call limit reached',
  'postTraining.evaluation.label.invalid_tool_call': 'Invalid tool call',
  'postTraining.evaluation.review': 'Review evaluation',
  'postTraining.evaluation.title': 'Evaluation results',
  'postTraining.evaluation.unavailable':
    'A complete paired evaluation is required to view sample results.',
  'postTraining.evaluation.loadFailed': 'Could not load evaluation results.',
  'postTraining.evaluation.criticalRegressions':
    'Critical regressions: {count}',
  'postTraining.evaluation.back': 'Back to results',
  'postTraining.evaluation.summary.method': 'Results by method',
  'postTraining.evaluation.summary.group': 'Results by group',
  'postTraining.evaluation.summaryMetrics': 'Show metrics',
  'postTraining.evaluation.cases': 'Held-out cases',
  'postTraining.evaluation.outcomeFilter': 'Filter evaluation cases',
  'postTraining.evaluation.outcome.all': 'All cases',
  'postTraining.evaluation.outcome.regressed': 'Regressed',
  'postTraining.evaluation.outcome.improved': 'Improved',
  'postTraining.evaluation.outcome.failed': 'Candidate failures',
  'postTraining.evaluation.sample': 'Case',
  'postTraining.evaluation.details': 'Details',
  'postTraining.evaluation.empty': 'No cases match this filter.',
  'postTraining.evaluation.method': 'Method',
  'postTraining.evaluation.group': 'Group',
  'postTraining.evaluation.baseline': 'Baseline',
  'postTraining.evaluation.candidate': 'Candidate',
  'postTraining.evaluation.method.text': 'Exact text',
  'postTraining.evaluation.method.json': 'JSON fields',
  'postTraining.evaluation.method.numeric': 'Numeric answer',
  'postTraining.evaluation.method.preference': 'Preference pair',
  'postTraining.evaluation.method.tool': 'Tool task',
  'postTraining.evaluation.correct': 'Correct',
  'postTraining.evaluation.incorrect': 'Incorrect',
  'postTraining.evaluation.critical': 'Critical',
  'postTraining.evaluation.prompt': 'Prompt',
  'postTraining.evaluation.role.system': 'System',
  'postTraining.evaluation.role.user': 'User',
  'postTraining.evaluation.role.assistant': 'Assistant',
  'postTraining.evaluation.reference': 'Reference answer',
  'postTraining.evaluation.chosen': 'Preferred response',
  'postTraining.evaluation.rejected': 'Alternative response',
  'postTraining.evaluation.caseNumber': 'Case #{index}',
  'postTraining.evaluation.noOutput': 'No answer',
  'postTraining.evaluation.notScored': 'Not scored',
  'postTraining.evaluation.error.timeout': 'Timed out',
  'postTraining.evaluation.error.request_failed': 'Request failed',
  'postTraining.evaluation.error.invalid_response': 'Invalid response',
  'postTraining.evaluation.latency': 'Latency {value} ms',
  'postTraining.evaluation.toolTrace': 'Tool trace',
  'postTraining.evaluation.toolRound': 'Round {round} · {tool}',
  'postTraining.dataset.upload.inputFormats':
    'JSONL, NDJSON, JSON or CSV files up to {small} are checked in full. Larger files, up to {size} per split, must be JSONL; the first 20 rows are checked here and the server validates the rest.',
  'postTraining.dataset.upload.fileTooLarge':
    'Each file must be at most {size}.',
  'postTraining.dataset.upload.largeFileFormat':
    'Files over 1 MiB must be .jsonl or .ndjson with one training row per line.',
  'postTraining.dataset.upload.headChecked':
    'First {count} rows look valid. The server checks the full file on upload.',
  'postTraining.dataset.upload.uploading': 'Uploading…',
  'postTraining.dataset.upload.processing':
    'Upload complete. The server is validating the rows…',
  'postTraining.dataset.upload.rejected': 'The server rejected the upload.',
  'postTraining.dataset.upload.line': 'Line {line}',
  'postTraining.dataset.split.train': 'Training',
  'postTraining.dataset.split.validation': 'Validation',
  'postTraining.dataset.split.evaluation': 'Evaluation',
  'postTraining.dataset.version.title': 'Versions',
  'postTraining.dataset.version.label': 'v{version}',
  'postTraining.dataset.version.latest': 'Latest',
  'postTraining.dataset.version.previewing': 'Previewing',
  'postTraining.dataset.version.column': 'Version',
  'postTraining.dataset.version.storage': 'Storage',
  'postTraining.dataset.version.storage.inline': 'Inline',
  'postTraining.dataset.version.storage.s3': 'Object storage',
  'postTraining.dataset.version.deleted': 'Deleted',
  'postTraining.dataset.version.splits': 'Splits',
  'postTraining.dataset.version.rows':
    '{count, plural, one {# row} other {# rows}}',
  'postTraining.dataset.version.trainRows':
    '{count, plural, one {# training row} other {# training rows}}',
  'postTraining.dataset.version.jobs': 'Jobs',
  'postTraining.dataset.version.activeJobs':
    '{count, plural, one {# unfinished job or running evaluation uses this version} other {# unfinished jobs or running evaluations use this version}}',
  'postTraining.dataset.version.preview': 'Preview',
  'postTraining.dataset.version.delete': 'Delete version',
  'postTraining.dataset.version.type': 'dataset version',
  'postTraining.dataset.version.deleteTips':
    'Finished jobs keep their reference to this version but can no longer be resumed.',
  'postTraining.dataset.version.deleteBlocked': 'This version is still in use',
  'postTraining.dataset.version.deleteFailed': 'Could not delete the version.',
  'postTraining.dataset.version.loadFailed': 'Could not load dataset versions.',
  'postTraining.dataset.version.inlineHelp':
    'Datasets stored before versioning appear as a read-only v1.',
  'postTraining.dataset.version.upload': 'Upload new version',
  'postTraining.dataset.version.uploadTitle': 'Upload a new version of {name}',
  'postTraining.dataset.version.uploadFailed':
    'The version could not be uploaded.',
  'postTraining.dataset.version.created': 'Version v{version} created.',
  'postTraining.dataset.delete.type': 'dataset',
  'postTraining.dataset.delete.tips':
    'Deletes every version of this dataset. Finished jobs keep their reference but can no longer be resumed.',
  'postTraining.dataset.delete.blocked': 'This dataset is still in use',
  'postTraining.dataset.delete.failed': 'Could not delete the dataset.',
  'postTraining.job.datasetVersion': 'Dataset version',
  'postTraining.job.datasetVersionFailed':
    'Could not load the versions. The latest ready version will be used.',
  'postTraining.job.copyVersionUnavailable':
    'The original dataset version is no longer available. The latest ready version is selected.',
  'postTraining.outputs.title': 'Checkpoints and artifacts',
  'postTraining.outputs.kind': 'Type',
  'postTraining.outputs.kind.checkpoint': 'Checkpoint',
  'postTraining.outputs.kind.artifact': 'Artifact',
  'postTraining.outputs.name': 'Name',
  'postTraining.outputs.step': 'Step',
  'postTraining.outputs.size': 'Size',
  'postTraining.outputs.files': '{count, plural, one {# file} other {# files}}',
  'postTraining.outputs.sha256Help': 'Checksum of the file manifest.',
  'postTraining.outputs.state.uploading': 'Uploading',
  'postTraining.outputs.state.ready': 'Ready',
  'postTraining.outputs.current': 'Current',
  'postTraining.outputs.currentHelp.checkpoint':
    'Resuming the job continues from this checkpoint.',
  'postTraining.outputs.currentHelp.artifact':
    'Downloads and deployments use this artifact.',
  'postTraining.outputs.time': 'Updated',
  'postTraining.job.resumeSharedCheckpoint':
    'The checkpoint is in shared storage. The job can resume on another compatible worker with access to the models.'
};
