export default {
  'postTraining.tokenizerPreview.action': 'Tokenizasyonu önizle',
  'postTraining.tokenizerPreview.chooseInput':
    'Yerel bir model dizini ve veri kümesi seçin. Birden fazla küme varsa hedef kümeyi de seçin.',
  'postTraining.tokenizerPreview.queued': 'Eğitim çalışanı bekleniyor',
  'postTraining.tokenizerPreview.running': 'Örnekler tokenize ediliyor…',
  'postTraining.tokenizerPreview.createFailed':
    'Tokenizasyon önizlemesi başlatılamadı.',
  'postTraining.tokenizerPreview.readFailed':
    'Tokenizasyon önizlemesi yenilenemedi.',
  'postTraining.tokenizerPreview.failed':
    'Tokenizasyon önizlemesi başarısız oldu.',
  'postTraining.tokenizerPreview.sample': '{split} #{row}',
  'postTraining.tokenizerPreview.train': 'Eğitim',
  'postTraining.tokenizerPreview.validation': 'Doğrulama',
  'postTraining.tokenizerPreview.completion': 'Yanıt',
  'postTraining.tokenizerPreview.chosen': 'Tercih edilen yanıt',
  'postTraining.tokenizerPreview.rejected': 'Reddedilen yanıt',
  'postTraining.tokenizerPreview.row': 'Örnek',
  'postTraining.tokenizerPreview.prompt': 'İstem',
  'postTraining.tokenizerPreview.input': 'Girdi',
  'postTraining.tokenizerPreview.retained': 'Tutulan',
  'postTraining.tokenizerPreview.target': 'Hedef',
  'postTraining.tokenizerPreview.revision': 'Tokenizer revizyonu {revision}',
  'postTraining.tokenizerPreview.sampleLimit':
    'Örnek token sayıları · Dizi sınırı {length}. Hedef tokenlar eğitim kaybı hesabına katılır.',
  'postTraining.tokenizerPreview.noRows': 'Gösterilecek token sayımı yok.',
  'postTraining.deployment.action': 'Eğitim çıktısından dağıt',
  'postTraining.deployment.managedAdapter':
    'Dağıtım, eğitilmiş LoRA adaptörünü bağlar ve çıkarım rotasını oluşturur. Yerel temel model, eğitim kümesi ve vLLM arka ucu sabittir.',
  'postTraining.deployment.created': 'Dağıtım oluşturuldu',
  'postTraining.deployment.route': 'LoRA çıkarım rotası',
  'postTraining.deployment.routeUnavailable':
    'LoRA çıkarım rotası kullanılamıyor.',
  'postTraining.deployment.checkFailed':
    'Dağıtımın hazır olup olmadığı kontrol edilemedi.',
  'postTraining.deployment.unavailable':
    'Bu eğitim çıktısı dağıtıma uygun değil.',
  'postTraining.deployment.createFailed': 'Dağıtım oluşturulamadı.',
  'postTraining.deployment.memory': 'GPU bellek kullanım oranı',
  'postTraining.deployment.memoryRange':
    '0.05 ile 0.95 arasında bir sayı girin.',
  'postTraining.job.resumeConfirm':
    'Bu görev kayıtlı kontrol noktasından devam etsin mi?',
  'postTraining.metrics.labels.training': 'Eğitim',
  'postTraining.metrics.labels.validation': 'Doğrulama',
  'postTraining.metrics.labels.loss': 'Kayıp',
  'postTraining.metrics.labels.learningRate': 'Öğrenme hızı',
  'postTraining.metrics.labels.preferenceAccuracy': 'Tercih doğruluğu',
  'postTraining.metrics.labels.preferenceMargin': 'Tercih farkı',
  'postTraining.dataset.explorer.noImportableSplits':
    'İçe aktarılabilir bölümler boyut sınırına uyan JSONL, NDJSON, JSON veya CSV dosyaları gerektirir. Uyumlu veriler için Dosyalar bölümüne bakın.',
  'postTraining.logs.noSavedLogs': 'Bu deneme için günlük kaydedilmedi.',
  'postTraining.logs.loadFailed': 'Eğitim günlükleri denetlenemedi.',
  'postTraining.job.copy': 'Yapılandırmayı kopyala',
  'postTraining.job.copySuffix': ' (kopya)',
  'postTraining.job.copyLoadFailed': 'Yapılandırmanın girdileri yüklenemedi.',
  'postTraining.job.copyRecipeUnavailable':
    'Orijinal eğitim tarifi kullanılamıyor.',
  'postTraining.job.copyDatasetUnavailable':
    'Yeni iş için etkin bir veri kümesi seçin.',
  'postTraining.job.waitingForWorker':
    'İş, eğitime açık bir CUDA Worker bileşenini bekleyecek.',
  'postTraining.logs.title': 'Günlükler',
  'postTraining.logs.attempt': 'Deneme',
  'postTraining.logs.waiting':
    'Eğitim Worker bileşeninin başlaması bekleniyor.',
  'postTraining.logs.recent': 'Seçilen denemenin son günlükleri.',
  'postTraining.logs.queue.no_training_worker':
    'Bu kümede eğitim için etkinleştirilmiş Worker yok.',
  'postTraining.logs.queue.worker_unavailable':
    'Eğitim Worker bileşeninin çevrimiçi olması bekleniyor.',
  'postTraining.logs.queue.no_cuda_worker':
    'CUDA GPU içeren eğitim Worker bileşeni bekleniyor.',
  'postTraining.logs.queue.gpu_pinning_unavailable':
    'Belirli bir GPU atayabilen güncel bir Docker eğitim Worker bileşeni bekleniyor.',
  'postTraining.logs.queue.insufficient_gpu_memory':
    'Toplam belleği asgari gereksinimi karşılayan bir GPU içeren uygun eğitim Worker bileşeni bekleniyor.',
  'postTraining.logs.queue.inference_busy':
    'Eğitim Worker bileşenleri çıkarım dağıtımları tarafından kullanılıyor.',
  'postTraining.logs.queue.training_busy':
    'Kullanılabilir eğitim Worker bileşenleri başka eğitim işleri yürütüyor.',
  'postTraining.logs.queue.waiting_for_assignment':
    'Bir eğitim Worker bileşeninin işi alması bekleniyor.',
  'postTraining.dataset.explorer.directoryRoot': 'Depo kökü',
  'postTraining.dataset.explorer.directoryParent': 'Üst klasör',
  'postTraining.dataset.explorer.directoryPagination': 'Klasör sayfaları',
  'postTraining.dataset.explorer.directoryFailed': 'Bu klasör yüklenemedi.',
  'postTraining.dataset.explorer.directoryEmpty':
    'Bu sayfada desteklenen veri kümesi dosyası yok.',
  'postTraining.dataset.explorer.oversizedFile': '{name} (1 MiB üzerinde)',
  'postTraining.dataset.explorer.searchPlaceholder':
    'Veri kümelerini aramak için {shortcut} tuşuna basın',
  'postTraining.dataset.explorer.searchAriaLabel': 'Depo veya arama terimi',
  'postTraining.dataset.explorer.availableSplits':
    'Kullanılabilir bölümler ({count})',
  'postTraining.dataset.explorer.useFor': 'Kullanım amacı',
  'postTraining.dataset.explorer.title': 'Veri kümelerine göz at',
  'postTraining.dataset.explorer.searchTitle': 'Veri kümelerini bul',
  'postTraining.dataset.explorer.provider': 'Veri kümesi kaynağı',
  'postTraining.dataset.explorer.openRepository': 'Depoyu aç',
  'postTraining.dataset.explorer.searchFailed':
    'Veri kümeleri kataloğunda arama yapılamadı.',
  'postTraining.dataset.explorer.inspectFailed': 'Depo açılamadı.',
  'postTraining.dataset.explorer.previewFailed': 'Seçilen dosya önizlenemedi.',
  'postTraining.dataset.explorer.chooseRepository':
    'Bölümleri ve dosyaları görmek için bir depo seçin.',
  'postTraining.dataset.explorer.assignments': 'Veri atamaları',
  'postTraining.dataset.explorer.splits': 'Alt kümeler ve bölümler',
  'postTraining.dataset.explorer.files': 'Dosyalar',
  'postTraining.dataset.explorer.subset': 'Alt küme',
  'postTraining.dataset.explorer.file': 'Dosya seç',
  'postTraining.dataset.explorer.split': 'Bölüm seç',
  'postTraining.dataset.explorer.unavailableSplit': '{name} (kullanılamıyor)',
  'postTraining.dataset.explorer.samples': 'Örnek satırlar',
  'postTraining.dataset.explorer.sampleFile': '{path} dosyasından önizleme',
  'postTraining.dataset.explorer.unassigned': 'Atanmamış',
  'postTraining.dataset.explorer.role.rows': 'Eğitim',
  'postTraining.dataset.explorer.role.validation_rows': 'Doğrulama',
  'postTraining.dataset.explorer.role.evaluation_rows':
    'Ayrılmış değerlendirme',
  'postTraining.dataset.explorer.useSelection': 'Seçimi kullan',
  'postTraining.dataset.explorer.useRepository': 'Depoyu kullan',
  'postTraining.dataset.compact.mainSource': 'Ana veri kaynağı',
  'postTraining.dataset.compact.browse': 'Depolara göz at',
  'postTraining.dataset.compact.subset': 'Varsayılan alt küme',
  'postTraining.dataset.compact.rows': 'Eğitim verisi',
  'postTraining.dataset.compact.validation_rows': 'Eğitim sırasında doğrulama',
  'postTraining.dataset.compact.evaluation_rows': 'Ayrılmış değerlendirme',
  'postTraining.dataset.compact.chooseSplit': 'Bölüm veya dosya seçin',
  'postTraining.dataset.compact.noAssignment': 'Atanmadı',
  'postTraining.dataset.compact.advanced':
    'Dosya atayın veya kaynakları değiştirin',
  'postTraining.dataset.compact.browseOverride':
    'Dosyalara veya kaynaklara göz at',
  'postTraining.dataset.compact.useMainSource': 'Ana kaynağı kullan',
  'postTraining.dataset.compact.preview': 'Önizleme ve sütun eşleştirme',
  'postTraining.dataset.compact.retry': 'Yeniden dene',
  'postTraining.dataset.compact.tooManyFiles':
    'Bölüm başına en fazla 64 dosya seçin.',
  'postTraining.dataset.compact.changedRevision':
    'Kaynak sürümü değişti. Depoya yeniden göz atın.',
  'postTraining.dataset.compact.overlap':
    '{first} ve {second} aynı kaynak dosyayı içeriyor.',
  'postTraining.dataset.compact.resetTitle':
    'Geçerli atamalar değiştirilsin mi?',
  'postTraining.dataset.compact.resetBody':
    'Ana kaynak veya alt küme değiştirilirse geçerli atamalar ve yüklemeler temizlenir.',
  'postTraining.dataset.import.local': 'Bilgisayardan yükle',
  'postTraining.dataset.import.repository': 'Depo veya arama terimi',
  'postTraining.dataset.import.repositoryPlaceholder':
    'sahip/veri-kümesi veya anahtar sözcük',
  'postTraining.dataset.import.revision': 'Revizyon',
  'postTraining.dataset.import.defaultRevision': 'Varsayılan revizyon',
  'postTraining.dataset.import.searchRepositories': 'Depoları ara',
  'postTraining.dataset.import.listFiles': 'Dosyaları yükle',
  'postTraining.dataset.import.sourceFile': 'Veri dosyası',
  'postTraining.dataset.import.loadPreview': 'Önizlemeyi yükle',
  'postTraining.dataset.import.resolvedRevision':
    'Çözümlenen revizyon {revision}',
  'postTraining.dataset.import.noRepositories': 'Eşleşen depo bulunamadı.',
  'postTraining.dataset.import.noFiles':
    'Bu revizyonda desteklenen veri dosyası yok.',
  'postTraining.dataset.import.hubFailed': 'Hub verileri yüklenemedi.',
  'postTraining.dataset.import.mapColumns': 'Sütunları eşleştir',
  'postTraining.dataset.import.selectColumn': 'Bir sütun seçin',
  'postTraining.dataset.import.mapping.prompt': 'Kullanıcı talimatı',
  'postTraining.dataset.import.mapping.context': 'Ek bağlam',
  'postTraining.dataset.import.mapping.response': 'Asistan yanıtı',
  'postTraining.dataset.import.mapping.answer': 'Değerlendirme yanıtı',
  'postTraining.dataset.import.mapping.chosen': 'Tercih edilen yanıt',
  'postTraining.dataset.import.mapping.rejected': 'Reddedilen yanıt',
  'postTraining.dataset.import.originalPreview': 'Kaynak satırlar',
  'postTraining.dataset.import.mappedPreview': 'Eşlenen örnek',
  'postTraining.dataset.import.previewCount':
    '{total} satırdan {count} tanesi gösteriliyor.',
  'postTraining.dataset.import.previewColumns':
    'Önizlemede en fazla 12 sütun gösterilir.',
  'postTraining.dataset.import.mappedSample': 'İlk dönüştürülmüş satır',
  'postTraining.dataset.import.noMappedPreview':
    'Dönüştürülen satırı görmek için alan hatalarını düzeltin.',
  'postTraining.dataset.import.promptRequired':
    'Kullanıcı talimatı için bir sütun seçin.',
  'postTraining.dataset.preview.title': '{name} önizlemesi',
  'postTraining.dataset.preview.download': 'JSONL indir',
  'postTraining.dataset.preview.downloadFailed':
    'Veri kümesi bölümü indirilemedi.',
  'postTraining.dataset.lifecycle.active': 'Etkin',
  'postTraining.dataset.lifecycle.archived': 'Arşivlenmiş',
  'postTraining.dataset.lifecycle.all': 'Tüm durumlar',
  'postTraining.dataset.lifecycle.search': 'Veri kümelerini ara',
  'postTraining.dataset.lifecycle.archivedEmpty': 'Arşivlenmiş veri kümesi yok',
  'postTraining.dataset.lifecycle.rename': 'Yeniden adlandır',
  'postTraining.dataset.lifecycle.renameTitle':
    'Veri kümesini yeniden adlandır',
  'postTraining.dataset.lifecycle.nameRequired': 'Bir veri kümesi adı girin.',
  'postTraining.dataset.lifecycle.archive': 'Arşivle',
  'postTraining.dataset.lifecycle.archiveTitle': '{name} arşivlensin mi?',
  'postTraining.dataset.lifecycle.archiveBody':
    'Arşivlenmiş veri kümeleri yeni işlerde kullanılamaz. Mevcut işler ve raporlar kayıtlı verileri kullanmaya devam eder.',
  'postTraining.dataset.lifecycle.restore': 'Geri yükle',
  'postTraining.dataset.lifecycle.restoreTitle': '{name} geri yüklensin mi?',
  'postTraining.dataset.lifecycle.restoreBody':
    'Bu veri kümesi yeni işlerde yeniden kullanılabilecek.',
  'postTraining.dataset.lifecycle.failed': 'Veri kümesi güncellenemedi.',
  'postTraining.dataset.preview.tab': '{split} ({count})',
  'postTraining.dataset.preview.rows': 'Eğitim',
  'postTraining.dataset.preview.validation_rows': 'Doğrulama',
  'postTraining.dataset.preview.evaluation_rows': 'Değerlendirme',
  'postTraining.dataset.preview.source': 'Kaynak',
  'postTraining.dataset.preview.local': 'Yerel dosya',
  'postTraining.dataset.preview.repository': 'Depo',
  'postTraining.dataset.preview.revision': 'Revizyon',
  'postTraining.dataset.preview.subset': 'Alt küme',
  'postTraining.dataset.preview.hubSplit': 'Hub bölümü',
  'postTraining.dataset.preview.files': 'Dosyalar',
  'postTraining.dataset.preview.fileCount': '{count} dosya',
  'postTraining.dataset.preview.path': 'Dosya',
  'postTraining.dataset.preview.sha256': 'SHA-256',
  'postTraining.dataset.preview.row': 'Örnek',
  'postTraining.dataset.preview.prompt': 'Kullanıcı istemi',
  'postTraining.dataset.preview.response': 'Yanıt veya referans',
  'postTraining.dataset.preview.rowNumber': 'Örnek #{number}',
  'postTraining.dataset.preview.messages': 'Mesajlar',
  'postTraining.dataset.preview.facts': 'Olgular',
  'postTraining.dataset.preview.failed': 'Veri kümesi önizlemesi yüklenemedi.',
  'postTraining.dataset.preview.empty': 'Bu bölümde satır yok.',
  'postTraining.dataset.selectFile': 'Dosya seç',
  'postTraining.dataset.inputFormats': 'JSONL, NDJSON, JSON veya CSV',
  'postTraining.dataset.format': 'Biçim ve örnekler',
  'postTraining.dataset.evaluationFormatHelp':
    'evaluation_method ile puanlama yöntemini seçin. group örnekleri gruplar. critical olarak işaretli bir örnek gerilerse yayın engellenir.',
  'postTraining.action': 'İşlemler',
  'postTraining.id': 'Kimlik',
  'postTraining.jobs': 'Eğitim işleri',
  'postTraining.datasets': 'Veri kümeleri',
  'postTraining.createdAt': 'Oluşturulma',
  'postTraining.dataset.loadFailed': 'Veri kümeleri yüklenemedi.',
  'postTraining.dataset.noMatch': 'Aramayla eşleşen veri kümesi yok.',
  'postTraining.job.recipesFailed': 'Eğitim tarifleri yüklenemedi.',
  'postTraining.catalogFailed':
    'Eğitim tarifleri veya veri kümeleri yüklenemedi.',
  'postTraining.jobsFailed': 'Eğitim işleri yüklenemedi.',
  'postTraining.noRecipes': 'Bu sunucuda eğitim tarifi yapılandırılmamış.',
  'postTraining.dataset.add': 'Veri kümesini içe aktar',
  'postTraining.dataset.catalogSource': 'Kaynak',
  'postTraining.dataset.catalogLocal': 'Yerel dosya',
  'postTraining.dataset.catalogMixed': 'Karma kaynaklar',
  'postTraining.dataset.empty': 'Veri kümesi yok',
  'postTraining.dataset.help':
    'Her satırda bir messages dizisi olan JSONL yükleyin. Kurala dayalı ödüller için answer ekleyin. Doğrulama ve değerlendirme dosyaları isteğe bağlıdır. DPO, chosen ve rejected yanıtlarını veya Together tercih kayıtlarını da kabul eder.',
  'postTraining.dataset.rows': 'Eğitim satırları',
  'postTraining.dataset.validation_rows': 'Doğrulama satırları',
  'postTraining.dataset.evaluation_rows': 'Değerlendirme satırları',
  'postTraining.dataset.reading': 'Dosya okunuyor…',
  'postTraining.dataset.rowsLoaded': '{count} satır yüklendi',
  'postTraining.dataset.emptyFile': 'Dosyada satır yok.',
  'postTraining.dataset.tooManyRows':
    'Her bölüm en fazla 1.000 satır içerebilir.',
  'postTraining.dataset.badRow':
    '{line}. satır geçerli bir eğitim kaydı değil.',
  'postTraining.dataset.readFailed': 'Seçilen dosya okunamadı.',
  'postTraining.dataset.trainRequired': 'Boş olmayan bir eğitim dosyası seçin.',
  'postTraining.dataset.payloadTooLarge':
    'Birleşik veri kümesi en fazla 1 MiB olabilir.',
  'postTraining.dataset.createFailed': 'Veri kümesi kaydedilemedi.',
  'postTraining.dataset.fileTooLarge':
    'Her kaynak dosya en fazla 1 MiB olmalıdır.',
  'postTraining.dataset.unsupportedFile':
    '.jsonl, .ndjson, .json veya .csv dosyası seçin.',
  'postTraining.dataset.badEvaluationRow':
    '{line}. satırda bir kullanıcı istemi ve değerlendirme yöntemine uygun bir referans yanıtı olmalıdır.',
  'postTraining.dataset.evaluationCount':
    'Aday karşılaştırması için 20 ile 200 arasında ayrılmış örnek gerekir.',
  'postTraining.job.add': 'İş oluştur',
  'postTraining.job.recipe': 'Eğitim tarifi',
  'postTraining.job.model': 'Temel model',
  'postTraining.job.student': 'Öğrenci model',
  'postTraining.job.modelSelection.configured': 'Tarif varsayılanı',
  'postTraining.job.modelSelection.local': 'Yerel dizin',
  'postTraining.job.modelSelection.browse': 'Göz at',
  'postTraining.job.modelSelection.browseFor': '{model} için göz at',
  'postTraining.job.modelSelection.search': 'Model depolarında ara',
  'postTraining.job.modelSelection.pathHelp':
    'Eğitim çalışanına bağlanan model dizini altında bir mutlak yol girin. Görevi çalıştırabilecek tüm çalışanlar bu dizini okuyabilmelidir.',
  'postTraining.job.modelSelection.invalidPath':
    'Eğitim çalışanındaki model dizininin mutlak yolunu girin, örneğin /models/my-model.',
  'postTraining.job.modelSelection.invalidRepository':
    'owner/model gibi bir model deposu kimliği girin. Eğitim için bir Transformers kontrol noktası kullanın.',
  'postTraining.job.modelSelection.hubHelp':
    'Tam Safetensors ağırlıkları içeren bir Transformers kontrol noktası kullanın.',
  'postTraining.job.modelSelection.noRepositories':
    'Eşleşen eğitim modeli deposu bulunamadı.',
  'postTraining.job.modelSelection.searchFailed':
    'Model depolarında arama yapılamadı. Depo kimliğini doğrudan görev formuna da girebilirsiniz.',
  'postTraining.job.modelSelection.inspectFailed':
    'Depo dosyaları incelenemedi.',
  'postTraining.job.modelSelection.unsupported':
    'Deponun kök dizininde config.json dosyası ve tam Safetensors ağırlıkları bulunmalıdır.',
  'postTraining.job.modelSelection.useModel': 'Modeli kullan',
  'postTraining.job.dataset': 'Veri kümesi',
  'postTraining.job.maxSteps': 'Maksimum adım',
  'postTraining.job.minGpuMemory': 'GPU başına asgari bellek (GiB)',
  'postTraining.job.minGpuMemoryHelp':
    'Belleği model ve eğitim tarifine göre tahmin etmek için boş bırakın. Girilen değer GPU seçiminde tahminin yerini alır.',
  'postTraining.job.minGpuMemoryRange':
    '{min} ile {max} arasında bir tam sayı girin.',
  'postTraining.job.gpuOptions': 'GPU ayarları (gelişmiş)',
  'postTraining.job.autoGpuEstimate': 'Otomatik tahmin',
  'postTraining.gpu.estimate': 'GPU başına tahmini bellek',
  'postTraining.gpu.unavailable':
    'Bu model yapılandırması için tahmin yok. Varsayılan tek GPU seçimi kullanılır.',
  'postTraining.gpu.unavailableManual':
    'Bu model yapılandırması için tahmin yok. Elle belirlenen asgari GPU belleği kullanılır.',
  'postTraining.gpu.manualSelection':
    'GPU seçiminde elle belirlenen asgari bellek kullanılır.',
  'postTraining.gpu.precisionSelection':
    'GPU seçimi, aygıtın desteklediği eğitim hassasiyetinin bellek tahminine göre yapılır.',
  'postTraining.gpu.evidence': 'Tahmin ayrıntıları',
  'postTraining.gpu.estimatorVersion': 'Tahmin aracı sürümü {version}',
  'postTraining.gpu.schemaVersion': 'Şema sürümü {version}',
  'postTraining.gpu.modelWeights': 'Temel model ağırlıkları',
  'postTraining.gpu.teacherWeights': 'Öğretmen model ağırlıkları',
  'postTraining.gpu.weightEvidence':
    '{role} · {source} · {elements, number} kayıtlı tensör öğesi · diskte {gib} GiB',
  'postTraining.gpu.source.local_safetensors': 'Yerel Safetensors',
  'postTraining.gpu.source.huggingface_safetensors': 'Hugging Face Safetensors',
  'postTraining.gpu.source.modelscope_safetensors': 'ModelScope Safetensors',
  'postTraining.gpu.measuredPrompts':
    'Belirteçleyici ile {total, number} istemin {sampled, number} tanesi ölçüldü · örnek P95 {percentile, number} belirteç · örnek maksimumu {maximum, number} belirteç',
  'postTraining.gpu.historicalPeak':
    '{precision} · tamamlanan {count, number} çalıştırmada PyTorch tarafından ayrılan en yüksek bellek {gib} GiB · {status}',
  'postTraining.gpu.qualifiedObservation': 'bellek tahmininde kullanılabilir',
  'postTraining.gpu.advisoryObservation': 'yalnızca referans',
  'postTraining.gpu.unknownPrecision': 'Bilinmeyen hassasiyet',
  'postTraining.gpu.assumptions': 'Tahmin varsayımları',
  'postTraining.gpu.assumedPrompt':
    'Varsayılan istem uzunluğu: {count, number} token',
  'postTraining.gpu.prompt': 'İstem uzunluğu: {count, number} token',
  'postTraining.gpu.phase.training_update': 'Eğitim güncellemesi',
  'postTraining.gpu.phase.reference_scoring': 'Referans model puanlaması',
  'postTraining.gpu.phase.rollout': 'Yanıt üretimi',
  'postTraining.gpu.phase.teacher_scoring': 'Öğretmen model puanlaması',
  'postTraining.gpu.assumption.single_gpu_lora':
    'Tek GPU üzerinde LoRA eğitimi',
  'postTraining.gpu.assumption.no_gradient_checkpointing':
    'Gradyan denetim noktaları kapalı',
  'postTraining.gpu.assumption.heuristic_workspace':
    'Çekirdeklerin geçici çalışma alanı ve bellek ayırıcısı için pay içerir',
  'postTraining.gpu.assumption.assumed_prompt_length':
    'İstem uzunluğu tahmin edildi',
  'postTraining.gpu.assumption.tool_context_growth':
    'Araç yanıtları için ek bağlam içerir',
  'postTraining.job.dpoHelp':
    'DPO eğitim ve doğrulama satırları bir kullanıcı isteğiyle bitmeli ve farklı chosen ve rejected yanıtları içermelidir.',
  'postTraining.job.grpoHelp':
    'GRPO eğitim ve doğrulama satırları için referans yanıt gerekir.',
  'postTraining.job.sftHelp':
    'SFT eğitim ve doğrulama konuşmaları bir assistant mesajıyla bitmelidir.',
  'postTraining.opd.advanced': 'Gelişmiş parametreler',
  'postTraining.opd.optimizer': 'Optimizasyon',
  'postTraining.opd.lora': 'LoRA',
  'postTraining.opd.sampling': 'Örnekleme',
  'postTraining.opd.loss': 'Damıtma kaybı',
  'postTraining.opd.memoryHelp':
    'Daha büyük gruplar ve daha uzun yanıtlar daha fazla GPU belleği kullanır.',
  'postTraining.opd.range': 'Aralık {min}–{max}',
  'postTraining.opd.learning_rate': 'Öğrenme hızı',
  'postTraining.opd.per_device_train_batch_size': 'GPU başına grup boyutu',
  'postTraining.opd.gradient_accumulation_steps': 'Gradyan biriktirme adımları',
  'postTraining.opd.lora_rank': 'LoRA derecesi',
  'postTraining.opd.lora_alpha': 'LoRA Alfa',
  'postTraining.opd.max_completion_length': 'En fazla yanıt tokeni',
  'postTraining.opd.temperature': 'Sıcaklık',
  'postTraining.opd.top_p': 'Top-p',
  'postTraining.opd.beta': 'Kayıp katsayısı β',
  'postTraining.opd.betaHelp':
    '0 ileri KL, 0.5 Jensen–Shannon sapması ve 1 ters KL kullanır.',
  'postTraining.dpo.loss': 'Tercih eğitimi',
  'postTraining.dpo.memoryHelp':
    'Her örnek iki yanıt içerir. Daha büyük gruplar ve daha uzun diziler daha fazla GPU belleği kullanır.',
  'postTraining.dpo.max_length': 'Maksimum dizi uzunluğu',
  'postTraining.dpo.beta': 'DPO β',
  'postTraining.dpo.betaHelp':
    'Referans modele göre tercih hedefinin gücünü ayarlar.',
  'postTraining.job.opdHelp':
    'Eğitim ve doğrulama için istemler kullanın. Her konuşma bir kullanıcı mesajıyla bitmelidir.',
  'postTraining.job.clustersFailed':
    'Eğitim çalışanları olan kümeler yüklenemedi.',
  'postTraining.job.createFailed': 'Eğitim işi gönderilemedi.',
  'postTraining.job.search': 'Ada veya kimliğe göre ara',
  'postTraining.job.empty': 'Eşleşen iş yok',
  'postTraining.job.needDataset':
    'İlk işinizi oluşturmak için bir veri kümesi içe aktarın.',
  'postTraining.job.attempt': 'Deneme',
  'postTraining.job.back': 'Eğitim işlerine dön',
  'postTraining.job.loadFailed': 'Bu eğitim işi yüklenemedi.',
  'postTraining.job.cancelConfirm': 'Bu eğitim işi iptal edilsin mi?',
  'postTraining.job.cancel': 'İşi iptal et',
  'postTraining.job.resume': 'Kontrol noktasından sürdür',
  'postTraining.job.worker': 'İşçi düğüm',
  'postTraining.job.assignedGpu': 'Atanan GPU',
  'postTraining.job.artifact': 'Eğitim çıktısı',
  'postTraining.job.checkpoint': 'Kontrol noktası',
  'postTraining.metrics.step': 'Adım',
  'postTraining.metrics.title': 'Eğitim metrikleri',
  'postTraining.metrics.metric': 'Metrik',
  'postTraining.metrics.latest': 'Adım {step} · {value}',
  'postTraining.metrics.empty': 'Bu deneme için henüz metrik yok.',
  'postTraining.metrics.failed': 'Eğitim metrikleri yenilenemedi.',
  'postTraining.status.queued': 'Sırada',
  'postTraining.status.claimed': 'Hazırlanıyor',
  'postTraining.status.running': 'Çalışıyor',
  'postTraining.status.cancelling': 'İptal ediliyor',
  'postTraining.status.succeeded': 'Tamamlandı',
  'postTraining.status.failed': 'Başarısız',
  'postTraining.status.cancelled': 'İptal edildi',
  'postTraining.previous': 'Önceki',
  'postTraining.next': 'Sonraki',
  'postTraining.page': 'Sayfa {page}',
  'postTraining.job.downloadArtifact': 'Çıktıyı indir',
  'postTraining.job.teacher': 'Öğretmen model',
  'postTraining.job.teacherHelp':
    'Öğretmen ve öğrenci aynı belirteç sözlüğünü ve belirteç kimliklerini kullanmalıdır. Öğretmen, öğrencinin ürettiği belirteçleri puanlarken ağırlıkları sabit kalır.',
  'postTraining.job.modelSelection.teacherRequired':
    'Öğretmen modelin kaynağını seçip depo kimliğini veya çalışandaki dizini girin.',
  'postTraining.dataset.agenticFormat': 'Agentic GRPO veri biçimi',
  'postTraining.dataset.agenticHelp':
    'Her JSONL satırında iletiler, bir referans yanıtı ve arama aracının kullanacağı facts bulunur. Son ileti kullanıcıya ait olmalıdır. ToolUseGame tasks JSON dosyasından doğrudan arama görevleri alınır.',
  'postTraining.dataset.tasksSkipped':
    'Başka araçlar gerektiren {count} görev atlandı.',
  'postTraining.dataset.badTask':
    'ToolUseGame görev {line} için prompt, target veya facts geçersiz.',
  'postTraining.dataset.badTasksFile':
    '.json dosyası bir ToolUseGame tasks dizisi içermelidir. Satır başına bir kayıt için .jsonl veya .ndjson kullanın.',
  'postTraining.dataset.noLookupTasks':
    'Bu dosyada doğrudan arama görevi bulunamadı.',
  'postTraining.job.agenticHelp':
    'Agentic GRPO, anahtar listeleme ve arama için yerleşik bir ortam kullanır. Eğitim ve doğrulama satırları bir kullanıcı sorusu, referans yanıtı ve facts gerektirir.',
  'postTraining.trace.title': 'Araç izleri',
  'postTraining.trace.rollout': 'Örnekleme',
  'postTraining.trace.failed': 'Araç izleri yenilenemedi.',
  'postTraining.trace.empty': 'Bu denemede henüz araç izi yok.',
  'postTraining.trace.started': 'Örnekleme başladı',
  'postTraining.trace.toolResult': 'Araç sonucu',
  'postTraining.trace.finished': 'Örnekleme bitti',
  'postTraining.trace.environment': 'Ortam',
  'postTraining.trace.taskId': 'Görev',
  'postTraining.trace.tool': 'Araç',
  'postTraining.trace.key': 'Bilgi anahtarı',
  'postTraining.trace.ok': 'Araç başarılı',
  'postTraining.trace.result': 'Sonuç',
  'postTraining.trace.reason': 'Bitiş nedeni',
  'postTraining.trace.exactMatch': 'Tam eşleşme',
  'postTraining.trace.groundedLookup': 'Referans bilgi bulundu',
  'postTraining.trace.toolCalls': 'Araç çağrıları',
  'postTraining.trace.reward': 'Ödül',
  'postTraining.trace.answer': 'Son yanıt',
  'postTraining.trace.answered': 'Yanıtlandı',
  'postTraining.trace.noAnswer': 'Son yanıt yok',
  'postTraining.trace.unfinished': 'Tamamlanmamış araç çağrıları',
  'postTraining.trace.yes': 'Evet',
  'postTraining.trace.no': 'Hayır',
  'postTraining.candidate.title': 'Aday ve yayınlama',
  'postTraining.candidate.loadFailed': 'Aday durumu yenilenemedi.',
  'postTraining.candidate.gateHelp':
    'İki dağıtımı da aynı ayrılmış veri kümesinde değerlendirin. Yayınlama için en az {count} örnek gerekir. Aday en az bir soruyu doğru yanıtlamalı ve referansın puanına ulaşmalıdır. Kritik bir örnekteki gerileme yayınlamayı engeller.',
  'postTraining.candidate.routeHelp':
    'Tek bir yerel referans dağıtımı olan test rotasını seçin. Aday ayrı bir dağıtımda başlar. Rota yayınlama sırasında değişir.',
  'postTraining.candidate.testingRoute': 'Test rotası',
  'postTraining.candidate.selectRoute': 'Test rotası seçin',
  'postTraining.candidate.routeLoadFailed':
    'Rotalar veya rota hedefleri yüklenemedi.',
  'postTraining.candidate.unsupportedRoute':
    'Tek bir yerel dağıtım hedefi olan, yedek hedef veya adaptör geçersiz kılması bulunmayan bir rota seçin.',
  'postTraining.candidate.baselineTarget':
    'Referans hedefi {target} (dağıtım #{id})',
  'postTraining.candidate.bind': 'Aday oluştur',
  'postTraining.candidate.actionFailed':
    'İşlem tamamlanamadı. Yenileyip tekrar deneyin.',
  'postTraining.candidate.deployment': 'Aday dağıtımı',
  'postTraining.candidate.state': 'Yayın durumu',
  'postTraining.candidate.state.bound': 'Aday oluşturuldu',
  'postTraining.candidate.state.evaluated': 'Karşılaştırma tamamlandı',
  'postTraining.candidate.state.published': 'Yayınlandı',
  'postTraining.candidate.state.rolled_back': 'Geri alındı',
  'postTraining.candidate.baselineScore': 'Temel modelin doğru örnekleri',
  'postTraining.candidate.candidateScore': 'Adayın doğru örnekleri',
  'postTraining.candidate.qualityGate': 'Yayınlama eşiği',
  'postTraining.candidate.scored': 'Değerlendirildi',
  'postTraining.candidate.notScored': 'Değerlendirme bekleniyor',
  'postTraining.candidate.waiting': 'Bekleniyor',
  'postTraining.candidate.passed': 'Geçti',
  'postTraining.candidate.blocked': 'Geçemedi',
  'postTraining.candidate.score': '{correct} / {evaluated}',
  'postTraining.candidate.waitForDeployment':
    'Aday dağıtımı bekleniyor. GPU kapasitesi yetersizse önce referansı değerlendirin, ardından kaynakları boşaltmak için dağıtımı küçültün.',
  'postTraining.candidate.openDeployments': 'Dağıtımları aç',
  'postTraining.candidate.compareBaseline': 'Referansı değerlendir',
  'postTraining.candidate.compareCandidate': 'Adayı değerlendir',
  'postTraining.candidate.compareAgain': 'Adayı yeniden değerlendir',
  'postTraining.candidate.publish': 'Test rotasına yayınla',
  'postTraining.candidate.rollback': 'Geri al',
  'postTraining.candidate.publishConfirm':
    '“{route}” test rotası bu adaya geçirilsin mi?',
  'postTraining.candidate.rollbackConfirm':
    '“{route}” test rotası referans modele döndürülsün mü?',
  'postTraining.candidate.compareBaselineAgain':
    'Referansı yeniden değerlendir',
  'postTraining.candidate.baselineConfirm':
    'Referans yeniden değerlendirilsin mi? Ardından adayı yeniden değerlendirmeniz gerekir.',
  'postTraining.candidate.waitForBaseline':
    'Değerlendirmek veya geri almak için özgün referans dağıtımını başlatın.',
  'postTraining.candidate.disabled':
    'Bu sunucuda aday değerlendirme ve yayınlama kullanılamıyor.',
  'postTraining.candidate.evaluationCount':
    'Bu veri kümesinde {count} değerlendirme örneği var. Adayı değerlendirmek için {minimum}–{maximum} örnek içeren bir veri kümesiyle yeniden eğitin.',
  'postTraining.candidate.openDatasets': 'Veri kümelerini aç',
  'postTraining.candidate.noRoutes':
    'Tek hedefli rota yok. Önce bir test rotası oluşturun veya yapılandırın.',
  'postTraining.candidate.openRoutes': 'Rotaları aç',
  'postTraining.candidate.checkingRoute': 'Temel dağıtım kontrol ediliyor…',
  'postTraining.candidate.incompatibleBaseline':
    'Eğitim kümesinde aynı yerel modeli kullanan, en fazla bir replikalı ve adaptörsüz standart bir vLLM dağıtımı seçin.',
  'postTraining.candidate.baselineDeployment': 'Temel dağıtım',
  'postTraining.candidate.releaseChanged':
    'Yayınlama koşulları değişti. Tekrar onaylamadan önce kontrol edin.',
  'postTraining.evaluation.changed':
    'Adayın durumu değişti. Son değerlendirmeyi yüklemek için yenileyin.',
  'postTraining.evaluation.label.answer_extracted': 'Yanıt çıkarıldı',
  'postTraining.evaluation.label.json_valid': 'Geçerli JSON',
  'postTraining.evaluation.label.schema_valid': 'Şema eşleşiyor',
  'postTraining.evaluation.label.fields_correct': 'Doğru alanlar',
  'postTraining.evaluation.label.fields_total': 'Beklenen alanlar',
  'postTraining.evaluation.label.field_accuracy': 'Alan doğruluğu',
  'postTraining.evaluation.label.valid_choices': 'Geçerli seçimler',
  'postTraining.evaluation.label.order_consistent': 'Sıra tutarlı',
  'postTraining.evaluation.label.exact_match': 'Tam eşleşme',
  'postTraining.evaluation.label.grounded_lookup': 'Referans bilgisi bulundu',
  'postTraining.evaluation.label.tool_calls': 'Araç çağrıları',
  'postTraining.evaluation.label.tool_errors': 'Araç hataları',
  'postTraining.evaluation.label.requests': 'İstekler',
  'postTraining.evaluation.label.prompt_tokens': 'Girdi belirteçleri',
  'postTraining.evaluation.label.completion_tokens': 'Çıktı belirteçleri',
  'postTraining.evaluation.label.latency_p50_ms': 'Medyan gecikme',
  'postTraining.evaluation.label.extracted_answer': 'Çıkarılan yanıt',
  'postTraining.evaluation.label.missing_fields': 'Eksik alanlar',
  'postTraining.evaluation.label.unexpected_fields': 'Fazladan alanlar',
  'postTraining.evaluation.label.incorrect_fields': 'Yanlış alanlar',
  'postTraining.evaluation.label.first_order': 'İlk sıra',
  'postTraining.evaluation.label.reverse_order': 'Ters sıra',
  'postTraining.evaluation.label.stop_reason': 'Durdurma nedeni',
  'postTraining.evaluation.label.answered': 'Yanıtlandı',
  'postTraining.evaluation.label.no_answer': 'Nihai yanıt yok',
  'postTraining.evaluation.label.length': 'Belirteç sınırına ulaşıldı',
  'postTraining.evaluation.label.call_limit': 'Araç çağrısı sınırına ulaşıldı',
  'postTraining.evaluation.label.invalid_tool_call': 'Geçersiz araç çağrısı',
  'postTraining.evaluation.review': 'Değerlendirmeyi incele',
  'postTraining.evaluation.title': 'Değerlendirme sonuçları',
  'postTraining.evaluation.unavailable':
    'Örnek sonuçlarını görmek için iki değerlendirmeyi de tamamlayın.',
  'postTraining.evaluation.loadFailed': 'Değerlendirme sonuçları yüklenemedi.',
  'postTraining.evaluation.criticalRegressions': 'Kritik gerilemeler: {count}',
  'postTraining.evaluation.back': 'Sonuçlara dön',
  'postTraining.evaluation.summary.method': 'Yönteme göre sonuçlar',
  'postTraining.evaluation.summary.group': 'Gruba göre sonuçlar',
  'postTraining.evaluation.summaryMetrics': 'Ölçümleri göster',
  'postTraining.evaluation.cases': 'Ayrılmış örnekler',
  'postTraining.evaluation.outcomeFilter': 'Değerlendirme örneklerini filtrele',
  'postTraining.evaluation.outcome.all': 'Tüm örnekler',
  'postTraining.evaluation.outcome.regressed': 'Gerileyenler',
  'postTraining.evaluation.outcome.improved': 'İyileşenler',
  'postTraining.evaluation.outcome.failed': 'Aday hataları',
  'postTraining.evaluation.sample': 'Örnek',
  'postTraining.evaluation.details': 'Ayrıntılar',
  'postTraining.evaluation.empty': 'Bu filtreyle eşleşen örnek yok.',
  'postTraining.evaluation.method': 'Yöntem',
  'postTraining.evaluation.group': 'Grup',
  'postTraining.evaluation.baseline': 'Temel model',
  'postTraining.evaluation.candidate': 'Aday',
  'postTraining.evaluation.method.text': 'Tam metin eşleşmesi',
  'postTraining.evaluation.method.json': 'JSON alanları',
  'postTraining.evaluation.method.numeric': 'Sayısal cevap',
  'postTraining.evaluation.method.preference': 'Tercih çifti',
  'postTraining.evaluation.method.tool': 'Araç görevi',
  'postTraining.evaluation.correct': 'Doğru',
  'postTraining.evaluation.incorrect': 'Yanlış',
  'postTraining.evaluation.critical': 'Kritik',
  'postTraining.evaluation.prompt': 'İstem',
  'postTraining.evaluation.role.system': 'Sistem',
  'postTraining.evaluation.role.user': 'Kullanıcı',
  'postTraining.evaluation.role.assistant': 'Asistan',
  'postTraining.evaluation.reference': 'Referans cevap',
  'postTraining.evaluation.chosen': 'Tercih edilen cevap',
  'postTraining.evaluation.rejected': 'Alternatif cevap',
  'postTraining.evaluation.caseNumber': 'Örnek #{index}',
  'postTraining.evaluation.noOutput': 'Cevap yok',
  'postTraining.evaluation.latency': 'Gecikme {value} ms',
  'postTraining.evaluation.toolTrace': 'Araç izi',
  'postTraining.evaluation.toolRound': 'Tur {round} · {tool}'
};
