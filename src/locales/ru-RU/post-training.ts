export default {
  'postTraining.tokenizerPreview.action': 'Предпросмотр токенизации',
  'postTraining.tokenizerPreview.chooseInput':
    'Выберите локальный каталог модели и набор данных. Если доступно несколько кластеров, выберите целевой кластер.',
  'postTraining.tokenizerPreview.queued': 'Ожидание рабочего узла для обучения',
  'postTraining.tokenizerPreview.running': 'Токенизация примеров…',
  'postTraining.tokenizerPreview.createFailed':
    'Не удалось запустить предпросмотр токенизации.',
  'postTraining.tokenizerPreview.readFailed':
    'Не удалось обновить предпросмотр токенизации.',
  'postTraining.tokenizerPreview.failed':
    'Предпросмотр токенизации завершился с ошибкой.',
  'postTraining.tokenizerPreview.sample': '{split} #{row}',
  'postTraining.tokenizerPreview.train': 'Обучение',
  'postTraining.tokenizerPreview.validation': 'Валидация',
  'postTraining.tokenizerPreview.completion': 'Ответ',
  'postTraining.tokenizerPreview.chosen': 'Предпочтённый ответ',
  'postTraining.tokenizerPreview.rejected': 'Отклонённый ответ',
  'postTraining.tokenizerPreview.row': 'Пример',
  'postTraining.tokenizerPreview.prompt': 'Запрос',
  'postTraining.tokenizerPreview.input': 'До обрезки',
  'postTraining.tokenizerPreview.retained': 'Сохранено',
  'postTraining.tokenizerPreview.target': 'Целевые',
  'postTraining.tokenizerPreview.revision': 'Ревизия токенизатора {revision}',
  'postTraining.tokenizerPreview.sampleLimit':
    'Число токенов в примерах · Лимит последовательности {length}. Целевые токены учитываются при вычислении потерь.',
  'postTraining.tokenizerPreview.noRows':
    'Нет доступных данных о числе токенов.',
  'postTraining.deployment.action': 'Развернуть из артефакта',
  'postTraining.deployment.managedAdapter':
    'Развертывание подключает обученный адаптер LoRA и создает маршрут инференса. Локальная базовая модель, кластер обучения и бэкенд vLLM фиксированы.',
  'postTraining.deployment.created': 'Развёртывание создано',
  'postTraining.deployment.route': 'Маршрут инференса LoRA',
  'postTraining.deployment.routeUnavailable':
    'Маршрут инференса LoRA недоступен.',
  'postTraining.deployment.checkFailed':
    'Не удалось проверить готовность к развёртыванию.',
  'postTraining.deployment.unavailable':
    'Этот артефакт обучения недоступен для развёртывания.',
  'postTraining.deployment.createFailed': 'Не удалось создать развёртывание.',
  'postTraining.deployment.memory': 'Доля используемой памяти GPU',
  'postTraining.deployment.memoryRange': 'Введите число от 0.05 до 0.95.',
  'postTraining.job.resumeConfirm':
    'Возобновить задание с сохранённой контрольной точки?',
  'postTraining.metrics.labels.training': 'Обучение',
  'postTraining.metrics.labels.validation': 'Валидация',
  'postTraining.metrics.labels.loss': 'Потери',
  'postTraining.metrics.labels.learningRate': 'Скорость обучения',
  'postTraining.metrics.labels.preferenceAccuracy': 'Точность предпочтений',
  'postTraining.metrics.labels.preferenceMargin': 'Разница предпочтений',
  'postTraining.dataset.explorer.noImportableSplits':
    'Для импорта нужны файлы JSONL, NDJSON, JSON или CSV допустимого размера. Проверьте раздел «Файлы».',
  'postTraining.logs.noSavedLogs': 'Журнал этой попытки не сохранён.',
  'postTraining.logs.loadFailed': 'Не удалось проверить журнал обучения.',
  'postTraining.job.copy': 'Копировать конфигурацию',
  'postTraining.job.copySuffix': ' (копия)',
  'postTraining.job.copyLoadFailed':
    'Не удалось загрузить входные данные конфигурации.',
  'postTraining.job.copyRecipeUnavailable':
    'Исходный рецепт обучения недоступен.',
  'postTraining.job.copyDatasetUnavailable':
    'Выберите активный набор данных для нового задания.',
  'postTraining.job.waitingForWorker':
    'Задание ожидает узел с CUDA и включённым обучением.',
  'postTraining.logs.title': 'Журнал',
  'postTraining.logs.attempt': 'Попытка',
  'postTraining.logs.waiting': 'Ожидание запуска узла обучения.',
  'postTraining.logs.recent': 'Последние записи выбранной попытки.',
  'postTraining.logs.queue.no_training_worker':
    'В кластере нет узла с включённым обучением.',
  'postTraining.logs.queue.worker_unavailable':
    'Ожидание доступного узла обучения.',
  'postTraining.logs.queue.no_cuda_worker':
    'Ожидание узла обучения с CUDA GPU.',
  'postTraining.logs.queue.gpu_pinning_unavailable':
    'Ожидание обновлённого узла обучения Docker с поддержкой назначения конкретного GPU.',
  'postTraining.logs.queue.insufficient_gpu_memory':
    'Ожидание подходящего узла обучения с GPU, общий объём памяти которого соответствует минимуму.',
  'postTraining.logs.queue.inference_busy':
    'Узлы обучения заняты развёртываниями инференса.',
  'postTraining.logs.queue.training_busy':
    'Доступные узлы обучения выполняют другие задания.',
  'postTraining.logs.queue.waiting_for_assignment':
    'Ожидание назначения задания узлу обучения.',
  'postTraining.dataset.explorer.directoryRoot': 'Корень репозитория',
  'postTraining.dataset.explorer.directoryParent': 'Родительская папка',
  'postTraining.dataset.explorer.directoryPagination': 'Страницы папки',
  'postTraining.dataset.explorer.directoryFailed':
    'Не удалось загрузить папку.',
  'postTraining.dataset.explorer.directoryEmpty':
    'На этой странице нет поддерживаемых файлов набора данных.',
  'postTraining.dataset.explorer.oversizedFile': '{name} (больше 1 МиБ)',
  'postTraining.dataset.explorer.searchPlaceholder':
    'Нажмите {shortcut}, чтобы найти набор данных',
  'postTraining.dataset.explorer.searchAriaLabel': 'Репозиторий или запрос',
  'postTraining.dataset.explorer.availableSplits':
    'Доступные разбиения ({count})',
  'postTraining.dataset.explorer.useFor': 'Использовать для',
  'postTraining.dataset.explorer.title': 'Обзор наборов данных',
  'postTraining.dataset.explorer.searchTitle': 'Поиск наборов данных',
  'postTraining.dataset.explorer.provider': 'Источник наборов данных',
  'postTraining.dataset.explorer.openRepository': 'Открыть репозиторий',
  'postTraining.dataset.explorer.searchFailed':
    'Не удалось выполнить поиск в каталоге данных.',
  'postTraining.dataset.explorer.inspectFailed':
    'Не удалось открыть репозиторий.',
  'postTraining.dataset.explorer.previewFailed':
    'Не удалось просмотреть выбранный файл.',
  'postTraining.dataset.explorer.chooseRepository':
    'Выберите репозиторий, чтобы увидеть разбиения и файлы.',
  'postTraining.dataset.explorer.assignments': 'Назначение данных',
  'postTraining.dataset.explorer.splits': 'Подмножества и разбиения',
  'postTraining.dataset.explorer.files': 'Файлы',
  'postTraining.dataset.explorer.subset': 'Подмножество',
  'postTraining.dataset.explorer.file': 'Выберите файл',
  'postTraining.dataset.explorer.split': 'Выберите разбиение',
  'postTraining.dataset.explorer.unavailableSplit': '{name} (недоступно)',
  'postTraining.dataset.explorer.samples': 'Примеры строк',
  'postTraining.dataset.explorer.sampleFile': 'Предпросмотр файла {path}',
  'postTraining.dataset.explorer.unassigned': 'Не назначено',
  'postTraining.dataset.explorer.role.rows': 'Обучение',
  'postTraining.dataset.explorer.role.validation_rows': 'Валидация',
  'postTraining.dataset.explorer.role.evaluation_rows': 'Отложенная оценка',
  'postTraining.dataset.explorer.useSelection': 'Использовать выбранное',
  'postTraining.dataset.explorer.useRepository': 'Использовать репозиторий',
  'postTraining.dataset.compact.mainSource': 'Основной источник',
  'postTraining.dataset.compact.browse': 'Просмотр репозиториев',
  'postTraining.dataset.compact.subset': 'Подмножество по умолчанию',
  'postTraining.dataset.compact.rows': 'Данные обучения',
  'postTraining.dataset.compact.validation_rows': 'Проверка при обучении',
  'postTraining.dataset.compact.evaluation_rows': 'Отложенная оценка',
  'postTraining.dataset.compact.chooseSplit': 'Выберите часть или файл',
  'postTraining.dataset.compact.noAssignment': 'Не назначено',
  'postTraining.dataset.compact.advanced':
    'Назначить файлы или переопределить источники',
  'postTraining.dataset.compact.browseOverride': 'Выбрать файлы или источники',
  'postTraining.dataset.compact.useMainSource':
    'Использовать основной источник',
  'postTraining.dataset.compact.preview':
    'Предпросмотр и сопоставление столбцов',
  'postTraining.dataset.compact.retry': 'Повторить',
  'postTraining.dataset.compact.tooManyFiles':
    'Выберите не более 64 файлов на часть.',
  'postTraining.dataset.compact.changedRevision':
    'Версия источника изменилась. Откройте репозиторий снова.',
  'postTraining.dataset.compact.overlap':
    'В «{first}» и «{second}» используется один и тот же исходный файл.',
  'postTraining.dataset.compact.resetTitle': 'Заменить текущие назначения?',
  'postTraining.dataset.compact.resetBody':
    'При изменении основного источника или подмножества текущие назначения и загруженные файлы будут сброшены.',
  'postTraining.dataset.import.local': 'Загрузить с компьютера',
  'postTraining.dataset.import.repository': 'Репозиторий или запрос',
  'postTraining.dataset.import.repositoryPlaceholder':
    'владелец/набор или ключевое слово',
  'postTraining.dataset.import.revision': 'Ревизия',
  'postTraining.dataset.import.defaultRevision': 'Ревизия по умолчанию',
  'postTraining.dataset.import.searchRepositories': 'Найти репозитории',
  'postTraining.dataset.import.listFiles': 'Показать файлы',
  'postTraining.dataset.import.sourceFile': 'Файл набора',
  'postTraining.dataset.import.loadPreview': 'Загрузить предпросмотр',
  'postTraining.dataset.import.resolvedRevision':
    'Выбранная ревизия {revision}',
  'postTraining.dataset.import.noRepositories': 'Репозитории не найдены.',
  'postTraining.dataset.import.noFiles':
    'В этой ревизии нет поддерживаемых файлов.',
  'postTraining.dataset.import.hubFailed':
    'Не удалось загрузить данные из хаба.',
  'postTraining.dataset.import.mapColumns': 'Сопоставить столбцы',
  'postTraining.dataset.import.selectColumn': 'Выберите столбец',
  'postTraining.dataset.import.mapping.prompt': 'Инструкция пользователя',
  'postTraining.dataset.import.mapping.context': 'Дополнительный контекст',
  'postTraining.dataset.import.mapping.response': 'Ответ ассистента',
  'postTraining.dataset.import.mapping.answer': 'Эталонный ответ',
  'postTraining.dataset.import.mapping.chosen': 'Предпочтительный ответ',
  'postTraining.dataset.import.mapping.rejected': 'Отклонённый ответ',
  'postTraining.dataset.import.originalPreview': 'Исходные строки',
  'postTraining.dataset.import.mappedPreview': 'Пример после преобразования',
  'postTraining.dataset.import.previewCount':
    'Показано {count} из {total} строк.',
  'postTraining.dataset.import.previewColumns':
    'В предпросмотре отображается до 12 столбцов.',
  'postTraining.dataset.import.mappedSample': 'Первая преобразованная строка',
  'postTraining.dataset.import.noMappedPreview':
    'Исправьте ошибки в полях для предпросмотра.',
  'postTraining.dataset.import.promptRequired':
    'Выберите столбец с инструкцией пользователя.',
  'postTraining.dataset.preview.title': 'Просмотр {name}',
  'postTraining.dataset.preview.download': 'Скачать JSONL',
  'postTraining.dataset.preview.downloadFailed':
    'Не удалось скачать раздел набора данных.',
  'postTraining.dataset.lifecycle.active': 'Активный',
  'postTraining.dataset.lifecycle.archived': 'В архиве',
  'postTraining.dataset.lifecycle.all': 'Все статусы',
  'postTraining.dataset.lifecycle.search': 'Поиск наборов данных',
  'postTraining.dataset.lifecycle.archivedEmpty': 'В архиве нет наборов данных',
  'postTraining.dataset.lifecycle.rename': 'Переименовать',
  'postTraining.dataset.lifecycle.renameTitle': 'Переименовать набор данных',
  'postTraining.dataset.lifecycle.nameRequired': 'Введите имя набора данных.',
  'postTraining.dataset.lifecycle.archive': 'Архивировать',
  'postTraining.dataset.lifecycle.archiveTitle': 'Архивировать {name}?',
  'postTraining.dataset.lifecycle.archiveBody':
    'Архивные наборы данных недоступны для новых задач. Существующие задачи и отчёты продолжат использовать сохранённые данные.',
  'postTraining.dataset.lifecycle.restore': 'Восстановить',
  'postTraining.dataset.lifecycle.restoreTitle': 'Восстановить {name}?',
  'postTraining.dataset.lifecycle.restoreBody':
    'Этот набор данных снова будет доступен для новых задач.',
  'postTraining.dataset.lifecycle.failed': 'Не удалось обновить набор данных.',
  'postTraining.dataset.preview.tab': '{split} ({count})',
  'postTraining.dataset.preview.rows': 'Обучение',
  'postTraining.dataset.preview.validation_rows': 'Валидация',
  'postTraining.dataset.preview.evaluation_rows': 'Оценка',
  'postTraining.dataset.preview.source': 'Источник',
  'postTraining.dataset.preview.local': 'Локальный файл',
  'postTraining.dataset.preview.repository': 'Репозиторий',
  'postTraining.dataset.preview.revision': 'Ревизия',
  'postTraining.dataset.preview.subset': 'Подмножество',
  'postTraining.dataset.preview.hubSplit': 'Раздел Hub',
  'postTraining.dataset.preview.files': 'Файлы',
  'postTraining.dataset.preview.fileCount': 'Файлов: {count}',
  'postTraining.dataset.preview.path': 'Файл',
  'postTraining.dataset.preview.sha256': 'SHA-256',
  'postTraining.dataset.preview.row': 'Пример',
  'postTraining.dataset.preview.prompt': 'Запрос пользователя',
  'postTraining.dataset.preview.response': 'Ответ или эталон',
  'postTraining.dataset.preview.rowNumber': 'Пример № {number}',
  'postTraining.dataset.preview.messages': 'Сообщения',
  'postTraining.dataset.preview.facts': 'Факты',
  'postTraining.dataset.preview.failed':
    'Не удалось загрузить предпросмотр набора данных.',
  'postTraining.dataset.preview.empty': 'В этом разделе нет строк.',
  'postTraining.dataset.selectFile': 'Выбрать файл',
  'postTraining.dataset.inputFormats': 'JSONL, NDJSON, JSON или CSV',
  'postTraining.dataset.format': 'Формат и примеры',
  'postTraining.dataset.evaluationFormatHelp':
    'evaluation_method выбирает способ оценки. group задаёт группу, а critical блокирует публикацию при ухудшении на примере.',
  'postTraining.action': 'Действия',
  'postTraining.id': 'ID',
  'postTraining.jobs': 'Задания обучения',
  'postTraining.datasets': 'Наборы данных',
  'postTraining.createdAt': 'Создано',
  'postTraining.dataset.loadFailed': 'Не удалось загрузить наборы данных.',
  'postTraining.dataset.noMatch': 'Подходящие наборы данных не найдены.',
  'postTraining.job.recipesFailed': 'Не удалось загрузить рецепты обучения.',
  'postTraining.catalogFailed':
    'Не удалось загрузить рецепты обучения или наборы данных.',
  'postTraining.jobsFailed': 'Не удалось загрузить задания обучения.',
  'postTraining.noRecipes': 'На сервере не настроены рецепты обучения.',
  'postTraining.dataset.add': 'Импорт набора данных',
  'postTraining.dataset.catalogSource': 'Источник',
  'postTraining.dataset.catalogLocal': 'Локальный файл',
  'postTraining.dataset.catalogMixed': 'Смешанные источники',
  'postTraining.dataset.empty': 'Нет наборов данных',
  'postTraining.dataset.help':
    'Загрузите JSONL с массивом messages в каждой строке. Для вознаграждения по правилам добавьте answer. Файлы валидации и оценки необязательны. Для DPO также подходят ответы chosen и rejected или данные предпочтений Together.',
  'postTraining.dataset.rows': 'Строки обучения',
  'postTraining.dataset.validation_rows': 'Строки валидации',
  'postTraining.dataset.evaluation_rows': 'Строки оценки',
  'postTraining.dataset.reading': 'Чтение файла…',
  'postTraining.dataset.rowsLoaded': 'Загружено строк: {count}',
  'postTraining.dataset.emptyFile': 'В файле нет строк.',
  'postTraining.dataset.tooManyRows':
    'В каждом разделе допускается до 1 000 строк.',
  'postTraining.dataset.badRow': 'Строка {line} содержит некорректные данные.',
  'postTraining.dataset.readFailed': 'Не удалось прочитать выбранный файл.',
  'postTraining.dataset.trainRequired': 'Выберите непустой файл обучения.',
  'postTraining.dataset.payloadTooLarge':
    'Общий размер набора данных не должен превышать 1 МиБ.',
  'postTraining.dataset.createFailed': 'Не удалось сохранить набор данных.',
  'postTraining.dataset.fileTooLarge':
    'Размер каждого исходного файла не должен превышать 1 МиБ.',
  'postTraining.dataset.unsupportedFile':
    'Выберите файл .jsonl, .ndjson, .json или .csv.',
  'postTraining.dataset.badEvaluationRow':
    'В строке {line} должны быть запрос пользователя и эталонный ответ, соответствующий методу оценки.',
  'postTraining.dataset.evaluationCount':
    'Для сравнения кандидата требуется от 20 до 200 отложенных примеров.',
  'postTraining.job.add': 'Создать задание',
  'postTraining.job.recipe': 'Рецепт обучения',
  'postTraining.job.model': 'Базовая модель',
  'postTraining.job.student': 'Модель-ученик',
  'postTraining.job.modelSelection.configured': 'По умолчанию',
  'postTraining.job.modelSelection.local': 'Локальный каталог',
  'postTraining.job.modelSelection.browse': 'Обзор',
  'postTraining.job.modelSelection.browseFor': 'Выбрать модель «{model}»',
  'postTraining.job.modelSelection.search': 'Поиск репозиториев моделей',
  'postTraining.job.modelSelection.pathHelp':
    'Укажите абсолютный путь внутри смонтированного каталога моделей. Любой воркер, который может выполнить задачу, должен иметь доступ на чтение.',
  'postTraining.job.modelSelection.invalidPath':
    'Укажите абсолютный путь к каталогу модели на обучающем воркере, например /models/my-model.',
  'postTraining.job.modelSelection.invalidRepository':
    'Введите ID репозитория модели, например owner/model. Для обучения используйте контрольную точку Transformers.',
  'postTraining.job.modelSelection.hubHelp':
    'Используйте контрольную точку Transformers с полными весами в формате Safetensors.',
  'postTraining.job.modelSelection.noRepositories':
    'Подходящие репозитории моделей для обучения не найдены.',
  'postTraining.job.modelSelection.searchFailed':
    'Не удалось выполнить поиск репозиториев моделей. ID репозитория также можно ввести прямо в форме задачи.',
  'postTraining.job.modelSelection.inspectFailed':
    'Не удалось проверить файлы репозитория.',
  'postTraining.job.modelSelection.unsupported':
    'В корне репозитория должны быть config.json и полные веса в формате Safetensors.',
  'postTraining.job.modelSelection.useModel': 'Использовать модель',
  'postTraining.job.dataset': 'Набор данных',
  'postTraining.job.maxSteps': 'Максимум шагов',
  'postTraining.job.minGpuMemory': 'Минимум памяти на один GPU (GiB)',
  'postTraining.job.minGpuMemoryHelp':
    'Оставьте поле пустым для оценки памяти по модели и рецепту. Указанное вручную значение используется при выборе GPU.',
  'postTraining.job.minGpuMemoryRange':
    'Введите целое число от {min} до {max}.',
  'postTraining.job.gpuOptions': 'Параметры GPU (дополнительно)',
  'postTraining.job.autoGpuEstimate': 'Автоматическая оценка',
  'postTraining.gpu.estimate': 'Оценка памяти на GPU',
  'postTraining.gpu.unavailable':
    'Для этой конфигурации модели оценка недоступна. Используется выбор одного GPU по умолчанию.',
  'postTraining.gpu.unavailableManual':
    'Для этой конфигурации модели оценка недоступна. Применяется заданный вручную минимум памяти.',
  'postTraining.gpu.manualSelection':
    'Для выбора GPU применяется заданный вручную минимум памяти.',
  'postTraining.gpu.precisionSelection':
    'При выборе GPU используется оценка для поддерживаемой точности обучения.',
  'postTraining.gpu.evidence': 'Подробности оценки',
  'postTraining.gpu.estimatorVersion': 'Версия оценщика {version}',
  'postTraining.gpu.schemaVersion': 'Версия схемы {version}',
  'postTraining.gpu.modelWeights': 'Веса базовой модели',
  'postTraining.gpu.teacherWeights': 'Веса модели-учителя',
  'postTraining.gpu.weightEvidence':
    '{role} · {source} · в тензорах хранится {elements, number} элементов · на диске {gib} GiB',
  'postTraining.gpu.source.local_safetensors': 'Локальный Safetensors',
  'postTraining.gpu.source.huggingface_safetensors': 'Hugging Face Safetensors',
  'postTraining.gpu.source.modelscope_safetensors': 'ModelScope Safetensors',
  'postTraining.gpu.measuredPrompts':
    'Токенизатор обработал {sampled, number} из {total, number} запросов · P95 выборки — {percentile, number} токенов · максимум — {maximum, number} токенов',
  'postTraining.gpu.historicalPeak':
    '{precision} · максимум зарезервированной PyTorch памяти — {gib} GiB · число завершённых запусков — {count, number} · {status}',
  'postTraining.gpu.qualifiedObservation': 'пригодно для расчёта',
  'postTraining.gpu.advisoryObservation': 'для справки',
  'postTraining.gpu.unknownPrecision': 'Неизвестная точность',
  'postTraining.gpu.assumptions': 'Допущения оценки',
  'postTraining.gpu.assumedPrompt':
    'Предполагаемая длина запроса в токенах — {count, number}',
  'postTraining.gpu.prompt': 'Длина запроса в токенах — {count, number}',
  'postTraining.gpu.phase.training_update': 'Обновление весов',
  'postTraining.gpu.phase.reference_scoring': 'Оценка опорной моделью',
  'postTraining.gpu.phase.rollout': 'Генерация ответов',
  'postTraining.gpu.phase.teacher_scoring': 'Оценка моделью-учителем',
  'postTraining.gpu.assumption.single_gpu_lora': 'Обучение LoRA на одном GPU',
  'postTraining.gpu.assumption.no_gradient_checkpointing':
    'Контрольные точки градиентов отключены',
  'postTraining.gpu.assumption.heuristic_workspace':
    'Учтён запас для временных буферов ядер и аллокатора памяти',
  'postTraining.gpu.assumption.assumed_prompt_length':
    'Длина запроса оценена приблизительно',
  'postTraining.gpu.assumption.tool_context_growth':
    'Учтён дополнительный контекст ответов инструментов',
  'postTraining.job.dpoHelp':
    'Для обучения и валидации DPO нужны последний запрос пользователя и разные ответы chosen и rejected.',
  'postTraining.job.grpoHelp':
    'Для строк обучения и валидации GRPO нужны эталонные ответы.',
  'postTraining.job.sftHelp':
    'Диалоги обучения и валидации SFT должны завершаться сообщением assistant.',
  'postTraining.opd.advanced': 'Расширенные параметры',
  'postTraining.opd.optimizer': 'Оптимизация',
  'postTraining.opd.lora': 'LoRA',
  'postTraining.opd.sampling': 'Сэмплирование',
  'postTraining.opd.loss': 'Потери дистилляции',
  'postTraining.opd.memoryHelp':
    'Большие пакеты и длинные ответы требуют больше памяти GPU.',
  'postTraining.opd.range': 'Диапазон {min}–{max}',
  'postTraining.opd.learning_rate': 'Скорость обучения',
  'postTraining.opd.per_device_train_batch_size': 'Размер пакета на GPU',
  'postTraining.opd.gradient_accumulation_steps': 'Шаги накопления градиента',
  'postTraining.opd.lora_rank': 'Ранг LoRA',
  'postTraining.opd.lora_alpha': 'LoRA Alpha',
  'postTraining.opd.max_completion_length': 'Максимум токенов ответа',
  'postTraining.opd.temperature': 'Температура',
  'postTraining.opd.top_p': 'Top-p',
  'postTraining.opd.beta': 'Коэффициент потерь β',
  'postTraining.opd.betaHelp':
    '0 — прямая дивергенция KL, 0.5 — дивергенция Дженсена — Шеннона, 1 — обратная дивергенция KL.',
  'postTraining.dpo.loss': 'Обучение на предпочтениях',
  'postTraining.dpo.memoryHelp':
    'Каждый пример содержит два ответа. Больший пакет и более длинные последовательности требуют больше памяти GPU.',
  'postTraining.dpo.max_length': 'Максимальная длина последовательности',
  'postTraining.dpo.beta': 'DPO β',
  'postTraining.dpo.betaHelp':
    'Управляет силой цели предпочтений относительно эталонной модели.',
  'postTraining.job.opdHelp':
    'Используйте запросы для обучения и валидации. Каждый диалог должен заканчиваться сообщением пользователя.',
  'postTraining.job.clustersFailed':
    'Не удалось загрузить кластеры с рабочими узлами для обучения.',
  'postTraining.job.createFailed': 'Не удалось отправить задание обучения.',
  'postTraining.job.search': 'Поиск по имени или ID',
  'postTraining.job.empty': 'Нет подходящих заданий',
  'postTraining.job.needDataset':
    'Импортируйте набор данных, чтобы создать первое задание.',
  'postTraining.job.attempt': 'Попытка',
  'postTraining.job.back': 'К заданиям обучения',
  'postTraining.job.loadFailed': 'Не удалось загрузить задание обучения.',
  'postTraining.job.cancelConfirm': 'Отменить задание обучения?',
  'postTraining.job.cancel': 'Отменить задание',
  'postTraining.job.resume': 'Продолжить с контрольной точки',
  'postTraining.job.worker': 'Рабочий узел',
  'postTraining.job.assignedGpu': 'Назначенный GPU',
  'postTraining.job.artifact': 'Артефакт обучения',
  'postTraining.job.checkpoint': 'Контрольная точка',
  'postTraining.metrics.step': 'Шаг',
  'postTraining.metrics.title': 'Метрики обучения',
  'postTraining.metrics.metric': 'Метрика',
  'postTraining.metrics.latest': 'Шаг {step} · {value}',
  'postTraining.metrics.empty': 'Для этой попытки пока нет метрик.',
  'postTraining.metrics.failed': 'Не удалось обновить метрики обучения.',
  'postTraining.status.queued': 'В очереди',
  'postTraining.status.claimed': 'Подготовка',
  'postTraining.status.running': 'Выполняется',
  'postTraining.status.cancelling': 'Отменяется',
  'postTraining.status.succeeded': 'Завершено',
  'postTraining.status.failed': 'Ошибка',
  'postTraining.status.cancelled': 'Отменено',
  'postTraining.previous': 'Назад',
  'postTraining.next': 'Далее',
  'postTraining.page': 'Страница {page}',
  'postTraining.job.downloadArtifact': 'Скачать артефакт',
  'postTraining.job.teacher': 'Модель-учитель',
  'postTraining.job.teacherHelp':
    'У учителя и ученика должны совпадать словарь токенизатора и идентификаторы токенов. Веса учителя остаются фиксированными, пока он оценивает токены, сгенерированные учеником.',
  'postTraining.job.modelSelection.teacherRequired':
    'Выберите источник модели-учителя и укажите ID репозитория или каталог на воркере.',
  'postTraining.dataset.agenticFormat': 'Формат данных Agentic GRPO',
  'postTraining.dataset.agenticHelp':
    'В каждой строке JSONL укажите сообщения, эталонный ответ и факты для поиска. Последнее сообщение должно быть от пользователя. Из JSON-файла ToolUseGame импортируются задачи прямого поиска.',
  'postTraining.dataset.tasksSkipped':
    'Пропущено задач, требующих других инструментов: {count}.',
  'postTraining.dataset.badTask':
    'В задаче ToolUseGame {line} неверный формат prompt, target или facts.',
  'postTraining.dataset.badTasksFile':
    'Файл .json должен содержать массив tasks ToolUseGame. Для формата с одной записью на строку используйте .jsonl или .ndjson.',
  'postTraining.dataset.noLookupTasks': 'В файле нет задач прямого поиска.',
  'postTraining.job.agenticHelp':
    'Agentic GRPO использует встроенную среду для просмотра ключей и поиска фактов. Для обучения и валидации нужны вопрос пользователя, эталонный ответ и факты.',
  'postTraining.trace.title': 'Трассировки инструментов',
  'postTraining.trace.rollout': 'Траектория',
  'postTraining.trace.failed': 'Не удалось обновить трассировки инструментов.',
  'postTraining.trace.empty': 'В этой попытке пока нет трассировок.',
  'postTraining.trace.started': 'Начало траектории',
  'postTraining.trace.toolResult': 'Результат инструмента',
  'postTraining.trace.finished': 'Конец траектории',
  'postTraining.trace.environment': 'Среда',
  'postTraining.trace.taskId': 'Задача',
  'postTraining.trace.tool': 'Инструмент',
  'postTraining.trace.key': 'Ключ факта',
  'postTraining.trace.ok': 'Инструмент сработал',
  'postTraining.trace.result': 'Результат',
  'postTraining.trace.reason': 'Причина завершения',
  'postTraining.trace.exactMatch': 'Точное совпадение',
  'postTraining.trace.groundedLookup': 'Эталонный факт найден',
  'postTraining.trace.toolCalls': 'Вызовы инструментов',
  'postTraining.trace.reward': 'Награда',
  'postTraining.trace.answer': 'Итоговый ответ',
  'postTraining.trace.answered': 'Ответ получен',
  'postTraining.trace.noAnswer': 'Нет итогового ответа',
  'postTraining.trace.unfinished': 'Незавершённые вызовы инструментов',
  'postTraining.trace.yes': 'Да',
  'postTraining.trace.no': 'Нет',
  'postTraining.candidate.title': 'Кандидат и публикация',
  'postTraining.candidate.loadFailed':
    'Не удалось обновить состояние кандидата.',
  'postTraining.candidate.gateHelp':
    'Оцените оба развёртывания на одной отложенной выборке. Для публикации нужно не менее {count} примеров и хотя бы один правильный ответ кандидата. Результат кандидата должен быть не ниже базового. Ухудшение на критическом примере блокирует публикацию.',
  'postTraining.candidate.routeHelp':
    'Выберите тестовый маршрут с одним локальным базовым развёртыванием. Кандидат создаётся в отдельном развёртывании. Маршрут переключается при публикации.',
  'postTraining.candidate.testingRoute': 'Тестовый маршрут',
  'postTraining.candidate.selectRoute': 'Выберите тестовый маршрут',
  'postTraining.candidate.routeLoadFailed':
    'Не удалось загрузить маршруты или их цели.',
  'postTraining.candidate.unsupportedRoute':
    'Выберите маршрут с одной локальной целью без резерва и переопределения адаптера.',
  'postTraining.candidate.baselineTarget':
    'Базовая цель {target} (развёртывание №{id})',
  'postTraining.candidate.bind': 'Создать кандидата',
  'postTraining.candidate.actionFailed':
    'Не удалось выполнить действие. Обновите данные и повторите попытку.',
  'postTraining.candidate.deployment': 'Развёртывание кандидата',
  'postTraining.candidate.state': 'Состояние публикации',
  'postTraining.candidate.state.bound': 'Кандидат создан',
  'postTraining.candidate.state.evaluated': 'Сравнение завершено',
  'postTraining.candidate.state.published': 'Опубликован',
  'postTraining.candidate.state.rolled_back': 'Выполнен откат',
  'postTraining.candidate.baselineScore': 'Верные ответы базовой модели',
  'postTraining.candidate.candidateScore': 'Верные ответы кандидата',
  'postTraining.candidate.qualityGate': 'Порог публикации',
  'postTraining.candidate.scored': 'Оценено',
  'postTraining.candidate.notScored': 'Ожидает оценки',
  'postTraining.candidate.waiting': 'Ожидание',
  'postTraining.candidate.passed': 'Пройден',
  'postTraining.candidate.blocked': 'Не пройден',
  'postTraining.candidate.score': '{correct} / {evaluated}',
  'postTraining.candidate.waitForDeployment':
    'Ожидается запуск кандидата. При нехватке GPU сначала оцените базовую модель, затем уменьшите её развёртывание, чтобы освободить ресурсы.',
  'postTraining.candidate.openDeployments': 'Открыть развёртывания',
  'postTraining.candidate.compareBaseline': 'Оценить базовую модель',
  'postTraining.candidate.compareCandidate': 'Оценить кандидата',
  'postTraining.candidate.compareAgain': 'Повторно оценить кандидата',
  'postTraining.candidate.publish': 'Опубликовать в тестовый маршрут',
  'postTraining.candidate.rollback': 'Откатить',
  'postTraining.candidate.publishConfirm':
    'Переключить тестовый маршрут «{route}» на кандидата?',
  'postTraining.candidate.rollbackConfirm':
    'Вернуть базовую модель на тестовый маршрут «{route}»?',
  'postTraining.candidate.compareBaselineAgain':
    'Повторно оценить базовую модель',
  'postTraining.candidate.baselineConfirm':
    'Повторно оценить базовую модель? Затем потребуется повторно оценить кандидата.',
  'postTraining.candidate.waitForBaseline':
    'Запустите исходное базовое развёртывание для оценки или отката.',
  'postTraining.candidate.disabled':
    'Оценка и публикация кандидатов недоступны на этом сервере.',
  'postTraining.candidate.evaluationCount':
    'В наборе {count} контрольных примеров. Для оценки кандидата обучите модель на наборе с {minimum}–{maximum} контрольными примерами.',
  'postTraining.candidate.openDatasets': 'Открыть наборы данных',
  'postTraining.candidate.noRoutes':
    'Нет маршрутов с одной целью. Сначала создайте или настройте тестовый маршрут.',
  'postTraining.candidate.openRoutes': 'Открыть маршруты',
  'postTraining.candidate.checkingRoute': 'Проверка базового развёртывания…',
  'postTraining.candidate.incompatibleBaseline':
    'Выберите стандартное развёртывание vLLM в том же кластере с той же локальной моделью, не более чем одной репликой и без адаптера.',
  'postTraining.candidate.baselineDeployment': 'Базовое развёртывание',
  'postTraining.candidate.releaseChanged':
    'Условия публикации изменились. Проверьте их перед повторным подтверждением.',
  'postTraining.evaluation.changed':
    'Состояние кандидата изменилось. Обновите страницу оценки, чтобы увидеть последние результаты.',
  'postTraining.evaluation.label.answer_extracted': 'Ответ извлечён',
  'postTraining.evaluation.label.json_valid': 'Валидный JSON',
  'postTraining.evaluation.label.schema_valid': 'Схема совпадает',
  'postTraining.evaluation.label.fields_correct': 'Правильные поля',
  'postTraining.evaluation.label.fields_total': 'Ожидаемые поля',
  'postTraining.evaluation.label.field_accuracy': 'Точность по полям',
  'postTraining.evaluation.label.valid_choices': 'Допустимые выборы',
  'postTraining.evaluation.label.order_consistent':
    'Порядок не влияет на выбор',
  'postTraining.evaluation.label.exact_match': 'Точное совпадение',
  'postTraining.evaluation.label.grounded_lookup': 'Факт найден',
  'postTraining.evaluation.label.tool_calls': 'Вызовы инструментов',
  'postTraining.evaluation.label.tool_errors': 'Ошибки инструментов',
  'postTraining.evaluation.label.requests': 'Запросы',
  'postTraining.evaluation.label.prompt_tokens': 'Входные токены',
  'postTraining.evaluation.label.completion_tokens': 'Выходные токены',
  'postTraining.evaluation.label.latency_p50_ms': 'Медианная задержка',
  'postTraining.evaluation.label.extracted_answer': 'Извлечённый ответ',
  'postTraining.evaluation.label.missing_fields': 'Отсутствующие поля',
  'postTraining.evaluation.label.unexpected_fields': 'Лишние поля',
  'postTraining.evaluation.label.incorrect_fields': 'Неверные поля',
  'postTraining.evaluation.label.first_order': 'Прямой порядок',
  'postTraining.evaluation.label.reverse_order': 'Обратный порядок',
  'postTraining.evaluation.label.stop_reason': 'Причина остановки',
  'postTraining.evaluation.label.answered': 'Получен ответ',
  'postTraining.evaluation.label.no_answer': 'Нет итогового ответа',
  'postTraining.evaluation.label.length': 'Достигнут лимит токенов',
  'postTraining.evaluation.label.call_limit': 'Достигнут лимит вызовов',
  'postTraining.evaluation.label.invalid_tool_call':
    'Некорректный вызов инструмента',
  'postTraining.evaluation.review': 'Посмотреть оценку',
  'postTraining.evaluation.title': 'Результаты оценки',
  'postTraining.evaluation.unavailable':
    'Завершите оценку базовой модели и кандидата, чтобы просмотреть результаты по примерам.',
  'postTraining.evaluation.loadFailed':
    'Не удалось загрузить результаты оценки.',
  'postTraining.evaluation.criticalRegressions':
    'Критические ухудшения: {count}',
  'postTraining.evaluation.back': 'К результатам',
  'postTraining.evaluation.summary.method': 'Результаты по методам',
  'postTraining.evaluation.summary.group': 'Результаты по группам',
  'postTraining.evaluation.summaryMetrics': 'Показать метрики',
  'postTraining.evaluation.cases': 'Контрольные примеры',
  'postTraining.evaluation.outcomeFilter': 'Фильтр примеров оценки',
  'postTraining.evaluation.outcome.all': 'Все примеры',
  'postTraining.evaluation.outcome.regressed': 'Ухудшение',
  'postTraining.evaluation.outcome.improved': 'Улучшение',
  'postTraining.evaluation.outcome.failed': 'Ошибки кандидата',
  'postTraining.evaluation.sample': 'Пример',
  'postTraining.evaluation.details': 'Подробности',
  'postTraining.evaluation.empty': 'Нет примеров по этому фильтру.',
  'postTraining.evaluation.method': 'Метод',
  'postTraining.evaluation.group': 'Группа',
  'postTraining.evaluation.baseline': 'Базовая модель',
  'postTraining.evaluation.candidate': 'Кандидат',
  'postTraining.evaluation.method.text': 'Точное совпадение текста',
  'postTraining.evaluation.method.json': 'Поля JSON',
  'postTraining.evaluation.method.numeric': 'Числовой ответ',
  'postTraining.evaluation.method.preference': 'Пара предпочтений',
  'postTraining.evaluation.method.tool': 'Задача с инструментами',
  'postTraining.evaluation.correct': 'Верно',
  'postTraining.evaluation.incorrect': 'Неверно',
  'postTraining.evaluation.critical': 'Критический',
  'postTraining.evaluation.prompt': 'Запрос',
  'postTraining.evaluation.role.system': 'Система',
  'postTraining.evaluation.role.user': 'Пользователь',
  'postTraining.evaluation.role.assistant': 'Ассистент',
  'postTraining.evaluation.reference': 'Эталонный ответ',
  'postTraining.evaluation.chosen': 'Предпочтительный ответ',
  'postTraining.evaluation.rejected': 'Альтернативный ответ',
  'postTraining.evaluation.caseNumber': 'Пример № {index}',
  'postTraining.evaluation.noOutput': 'Нет ответа',
  'postTraining.evaluation.latency': 'Задержка {value} мс',
  'postTraining.evaluation.toolTrace': 'Трассировка инструментов',
  'postTraining.evaluation.toolRound': 'Раунд {round} · {tool}'
};
