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
    'Dağıtım, eğitilmiş LoRA adaptörünü bağlar ve model rotası olmadan yalıtılmış olarak oluşturulur. Model rotası yalnızca bu işin adayı yayın kapısını geçtikten sonra etkinleştirilebilir. Yerel temel model, eğitim kümesi ve vLLM arka ucu sabittir.',
  'postTraining.deployment.routeGateRequired':
    'Model rotası bağlamak için adayın yayın kapısını geçmesi gerekir.',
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
  'postTraining.job.copyVllmReset':
    'Kopyalanan iş vLLM ile üretim kullanıyordu; mevcut eğitim imajında kullanılamadığı için kapatıldı.',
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
  'postTraining.logs.queue.insufficient_gpu_count':
    "Tek bir işe atanabilecek yeterli GPU'ya sahip bir eğitim Worker bileşeni bekleniyor. GPU sayısını azaltın veya eğitim Worker bileşenine GPU ekleyin.",
  'postTraining.logs.queue.no_vllm_training_worker':
    "vLLM içeren eğitim imajını çalıştıran hazır bir eğitim Worker'ı yok. Bir yöneticiden GPUSTACK_POST_TRAINING_IMAGE_VLLM ile başlatmasını isteyin veya vLLM üretimini kapatarak işi kopyalayın.",
  'postTraining.logs.queue.insufficient_free_gpus':
    "Diğer etkin eğitim işlerinin kullandığı GPU'ların serbest kalması bekleniyor. Tek bir Worker üzerinde yeterli GPU boşaldığında iş başlar.",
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
  'postTraining.job.minGpuMemory': 'GPU başına asgari bellek (GiB)',
  'postTraining.job.minGpuMemoryHelp':
    'Belleği model ve eğitim tarifine göre tahmin etmek için boş bırakın. Girilen değer GPU seçiminde tahminin yerini alır.',
  'postTraining.job.minGpuMemoryRange':
    '{min} ile {max} arasında bir tam sayı girin.',
  'postTraining.job.gpuOptions': 'GPU ayarları (gelişmiş)',
  'postTraining.job.oomRetryLimit':
    'Bellek yetersizliğinde otomatik yeniden deneme sayısı',
  'postTraining.job.oomRetryLimitHelp':
    'İş GPU belleği yetersizliğinden başarısız olursa GPU başına asgari bellek gereksinimi artırılarak otomatik olarak yeniden kuyruğa alınır. Devre dışı bırakmak için 0 girin. Yeniden denemede, ilk Worker üzerindeki kontrol noktası veya paylaşılan depolamadaki taşınabilir bir kontrol noktası kullanılabilir.',
  'postTraining.job.oomRetryLimitRange':
    '{min} ile {max} arasında bir tam sayı girin.',
  'postTraining.job.oomRetries':
    'Bellek yetersizliğinde otomatik yeniden denemeler',
  'postTraining.job.retryNote': 'Otomatik yeniden deneme',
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
  'postTraining.job.gpuCount': 'GPU sayısı',
  'postTraining.job.gpuCountHelp':
    'Tek bir eğitim çalışanındaki tam GPU sayısı. GPU başına toplu iş boyutu her birine ayrı uygulanır.',
  'postTraining.job.forceCancel': 'Zorla iptal et',
  'postTraining.job.forceCancelConfirm':
    'Bu eğitim işi zorla iptal edilsin mi?',
  'postTraining.job.forceCancelHelp':
    'Yalnızca eğitim çalışanı yanıt vermeyi bıraktığında kullanın. İş, çalışan beklenmeden iptal edildi olarak işaretlenir. Çalışan hâlâ rapor gönderiyorsa istek reddedilir; bunun yerine İşi iptal et seçeneğini kullanın.',
  'postTraining.job.forceCancelFailed': 'İş zorla iptal edilemedi.',
  'postTraining.job.heartbeat': 'Son sinyal',
  'postTraining.job.startedAt': 'Başlangıç',
  'postTraining.job.multiGpuMemoryHint':
    'Kaynak tahmini yoksa çoklu GPU işi için GPU başına asgari bellek gerekir. Bunu GPU ayarlarında girin.',
  'postTraining.job.executor': 'Yürütücü',
  'postTraining.job.stepCount': '{count} adım',
  'postTraining.job.epochCount': '{count} dönem',
  'postTraining.options.title': 'Eğitim parametreleri',
  'postTraining.options.memoryHelp':
    'Daha büyük gruplar, daha uzun diziler ve daha fazla üretim daha fazla GPU belleği kullanır.',
  'postTraining.options.advanced': 'Gelişmiş parametreler',
  'postTraining.options.range': 'Aralık {min}–{max}',
  'postTraining.options.rangeDefault':
    'Aralık {min}–{max} · Varsayılan {value}',
  'postTraining.options.default': 'Varsayılan {value}',
  'postTraining.options.on': 'Açık',
  'postTraining.options.off': 'Kapalı',
  'postTraining.options.sameAsSave': 'Kaydetme aralığıyla aynı',
  'postTraining.options.length': 'Eğitim süresi',
  'postTraining.options.lengthHelp':
    'Belirli sayıda optimizasyon adımından ya da eğitim verisi üzerinde belirli sayıda geçişten sonra durur.',
  'postTraining.options.lengthSteps': 'Adım',
  'postTraining.options.lengthEpochs': 'Dönem',
  'postTraining.options.max_steps': 'Maksimum adım',
  'postTraining.options.max_stepsHelp':
    'Optimizasyon güncellemesi sayısı. Her adım GPU başına grup × gradyan biriktirme × GPU sayısı kadar örnek işler.',
  'postTraining.options.num_train_epochs': 'Dönem sayısı',
  'postTraining.options.num_train_epochsHelp':
    'Eğitim verisi üzerinden geçiş sayısı. Kesirli değerler son geçişin ortasında durur.',
  'postTraining.options.generationBatch':
    'GPU başına grup × gradyan biriktirme × GPU sayısı = {effective}; bu değer üretim sayısına ({generations}) tam bölünmüyor.',
  'postTraining.options.generationBatchSuggest':
    'Örneğin gradyan biriktirme adımlarını {value} yapın.',
  'postTraining.options.targetModules.mixed':
    'all-linear ile belirli modül adlarını birlikte kullanmayın.',
  'postTraining.options.targetModules.tooMany':
    'En fazla {max} modül adı girin.',
  'postTraining.options.targetModules.invalid':
    'Modül adları yalnızca harf, rakam, alt çizgi ve nokta içerebilir.',
  'postTraining.options.section.basic': 'Optimizasyon',
  'postTraining.options.section.dpo': 'Tercih eğitimi',
  'postTraining.options.section.grpo': 'Üretim ve ödül',
  'postTraining.options.section.opd': 'Damıtma',
  'postTraining.options.section.lora': 'LoRA',
  'postTraining.options.section.efficiency': 'Bellek ve paralellik',
  'postTraining.options.section.checkpoint':
    'Kontrol noktaları ve değerlendirme',
  'postTraining.options.section.schedule': 'Öğrenme hızı planı',
  'postTraining.options.section.other': 'Diğer parametreler',
  'postTraining.options.learning_rate': 'Öğrenme hızı',
  'postTraining.options.learning_rateHelp':
    'Her güncellemenin büyüklüğü. Çok yüksekse eğitim kararsızlaşır, çok düşükse ilerleme yavaşlar.',
  'postTraining.options.per_device_train_batch_size':
    'GPU başına toplu iş boyutu',
  'postTraining.options.per_device_train_batch_sizeHelp':
    "Her GPU'nun aynı anda işlediği örnek sayısı. Büyük değerler daha fazla GPU belleği kullanır.",
  'postTraining.options.gradient_accumulation_steps':
    'Gradyan biriktirme adımları',
  'postTraining.options.gradient_accumulation_stepsHelp':
    'Her güncellemeden önce biriktirilen grup sayısı. Ek GPU belleği olmadan etkin grubu büyütür.',
  'postTraining.options.max_length': 'Maksimum dizi uzunluğu',
  'postTraining.options.max_lengthHelp':
    'Örnek başına belirteç sınırı; daha uzun örnekler kırpılır. Uzun diziler daha fazla GPU belleği kullanır.',
  'postTraining.options.lora_rank': 'LoRA rank',
  'postTraining.options.lora_rankHelp':
    'Adaptörün kapasitesi. Yüksek rank daha fazla öğrenebilir ancak daha fazla bellek kullanır ve aşırı öğrenme riski taşır.',
  'postTraining.options.lora_alpha': 'LoRA alpha',
  'postTraining.options.lora_alphaHelp':
    'Adaptör güncellemesini ölçekler. Etkin ölçek alpha / rank değeridir.',
  'postTraining.options.lora_dropout': 'LoRA dropout',
  'postTraining.options.lora_dropoutHelp':
    'Aşırı öğrenmeyi azaltmak için eğitim sırasında adaptör girdilerini rastgele düşürür.',
  'postTraining.options.target_modules': 'Hedef modüller',
  'postTraining.options.target_modulesHelp':
    'Adaptör eklenen katmanlar. all-linear tüm doğrusal katmanları kapsar; q_proj gibi modülleri listelemek bellek tasarrufu sağlar.',
  'postTraining.options.gradient_checkpointing': 'Gradyan kontrol noktaları',
  'postTraining.options.gradient_checkpointingHelp':
    'Geri yayılımda aktivasyonları yeniden hesaplar. Daha yavaş adımlar karşılığında GPU belleğinden tasarruf eder.',
  'postTraining.options.distributed': 'Dağıtım stratejisi',
  'postTraining.options.distributedHelp':
    "DDP her GPU'da tam bir kopya tutar. ZeRO-2 optimizasyon durumunu ve gradyanları böler; ZeRO-3 ağırlıkları da böler, daha az bellek ama daha fazla iletişim kullanır.",
  'postTraining.options.save_steps': 'Kontrol noktası aralığı (adım)',
  'postTraining.options.save_stepsHelp':
    'Kontrol noktaları arasındaki adım sayısı. Kısa aralıklar hata durumunda daha az ilerleme kaybettirir ancak daha fazla disk kullanır.',
  'postTraining.options.eval_steps': 'Değerlendirme aralığı (adım)',
  'postTraining.options.eval_stepsHelp':
    'Doğrulama çalıştırmaları arasındaki adım sayısı. Kontrol noktası aralığını kullanmak için boş bırakın.',
  'postTraining.options.seed': 'Rastgele tohum',
  'postTraining.options.seedHelp':
    'Veri sırasını ve başlatmayı çalıştırmalar arasında tekrarlanabilir kılar.',
  'postTraining.options.warmup_ratio': 'Isınma oranı',
  'postTraining.options.warmup_ratioHelp':
    'Öğrenme hızının sıfırdan yükseldiği eğitim oranı. Başlangıçta kararlılığa yardımcı olur.',
  'postTraining.options.lr_scheduler_type': 'Öğrenme hızı planı',
  'postTraining.options.lr_scheduler_typeHelp':
    'Isınmadan sonra öğrenme hızının değişimi: kosinüs azalma, doğrusal azalma veya sabit.',
  'postTraining.options.dpoBeta': 'DPO beta',
  'postTraining.options.dpoBetaHelp':
    'Modelin referans modelden ne kadar uzaklaşabileceğini belirler. Düşük değerler daha büyük değişikliklere izin verir.',
  'postTraining.options.loss_type': 'Kayıp türü',
  'postTraining.options.loss_typeHelp':
    "sigmoid standart DPO'dur; ipo ve hinge gürültülü tercih çiftlerine karşı daha dayanıklıdır.",
  'postTraining.options.num_generations': 'İstem başına üretim',
  'postTraining.options.num_generationsHelp':
    'Her istem için örneklenen ve karşılaştırılan yanıt sayısı. Daha fazla üretim daha iyi bir taban çizgisi sağlar ancak daha fazla işlem gerektirir.',
  'postTraining.options.max_completion_length': 'Maksimum yanıt belirteci',
  'postTraining.options.max_completion_lengthHelp':
    'Üretilen yanıtın en fazla uzunluğu. Uzun yanıtlar daha fazla bellek ve zaman kullanır.',
  'postTraining.options.temperature': 'Sıcaklık',
  'postTraining.options.temperatureHelp':
    'Örnekleme rastgeleliği. Yüksek değerler daha çeşitli yanıtlar keşfeder.',
  'postTraining.options.top_p': 'Top-p',
  'postTraining.options.top_pHelp':
    'Yalnızca toplam olasılığı bu değere ulaşan en olası belirteçlerden örnekler.',
  'postTraining.options.grpoBeta': 'KL katsayısı β',
  'postTraining.options.grpoBetaHelp':
    'Referans modelden uzaklaşma cezası. 0 cezayı kapatır ve bellek tasarrufu sağlar.',
  'postTraining.options.use_vllm': 'vLLM ile üret',
  'postTraining.options.use_vllmHelp':
    'vLLM ile üretim mevcut eğitim imajında kullanılamaz; üretim eğitim modeliyle yapılır.',
  'postTraining.options.vllm_gpu_memory_utilization': 'vLLM GPU bellek payı',
  'postTraining.options.vllm_gpu_memory_utilizationHelp':
    'vLLM için ayrılan GPU belleği oranı. Kalan kısım eğitime bırakılır.',
  'postTraining.options.max_turns': 'Maksimum araç turu',
  'postTraining.options.max_turnsHelp':
    'Üretim başına izin verilen araç çağrısı turu. Daha fazla tur daha uzun bağlam kullanır.',
  'postTraining.options.lmbda': 'Politika içi oran λ',
  'postTraining.options.lmbdaHelp':
    'Öğrenci modelin ürettiği örneklerin payı. 1 tamamen politika içidir; 0 yalnızca veri kümesi yanıtlarını kullanır.',
  'postTraining.options.opdBeta': 'Iraksama katsayısı β',
  'postTraining.options.opdBetaHelp':
    '0 ileri KL, 0.5 Jensen–Shannon ıraksaması, 1 ters KL kullanır.',
  'postTraining.error.nextSteps': 'Deneyebilecekleriniz',
  'postTraining.error.raw': 'Özgün hata',
  'postTraining.error.category.oom': 'GPU belleği yetersiz',
  'postTraining.error.category.device': 'GPU hatası',
  'postTraining.error.category.model_load': 'Model yüklenemedi',
  'postTraining.error.category.input': 'Geçersiz girdi',
  'postTraining.error.category.network': 'Ağ hatası',
  'postTraining.error.category.executor': 'Yürütücü hatası',
  'postTraining.error.category.worker_lost': 'Çalışan kayboldu',
  'postTraining.error.category.timeout': 'Zaman aşımı',
  'postTraining.error.category.unknown': 'Sınıflandırılmamış',
  'postTraining.error.summary.oom':
    "Eğitim, atanan GPU'ların sahip olduğundan daha fazla bellek gerektirdi.",
  'postTraining.error.summary.device':
    'Eğitim sırasında bir GPU veya sürücü arızalandı.',
  'postTraining.error.summary.model_load':
    'Model veya belirteçleyicisi yüklenemedi.',
  'postTraining.error.summary.input':
    'Veri kümesi veya parametreler yürütücü tarafından reddedildi.',
  'postTraining.error.summary.network':
    'Model veya diğer kaynaklar indirilemedi.',
  'postTraining.error.summary.executor':
    'Eğitim yürütücüsü beklenmedik şekilde durdu.',
  'postTraining.error.summary.worker_lost':
    'Eğitim çalışanı rapor göndermeyi bıraktı.',
  'postTraining.error.summary.timeout':
    'İş izin verilen çalışma süresini aştı.',
  'postTraining.error.summary.unknown':
    'İş, sınıflandırılamayan bir nedenle başarısız oldu.',
  'postTraining.error.advice.reduceBatch':
    'GPU başına toplu iş boyutunu azaltın ve etkin grubu korumak için gradyan biriktirmeyi artırın.',
  'postTraining.error.advice.reduceLength':
    'Maksimum dizi uzunluğunu veya yanıt belirteci sınırını azaltın.',
  'postTraining.error.advice.gradientCheckpointing':
    "Gradyan kontrol noktalarını açın veya birden çok GPU ile DeepSpeed ZeRO-2/3'e geçin.",
  'postTraining.error.advice.moreMemory':
    'Daha fazla GPU isteyin veya daha büyük bir kart kullanılması için GPU başına asgari belleği artırın.',
  'postTraining.error.advice.copyRetry':
    'Bu işi kopyalayın, parametreleri ayarlayın ve yeniden gönderin.',
  'postTraining.error.advice.checkDevice':
    'Çalışandaki GPU ve sürücü durumunu kontrol edip yeniden deneyin.',
  'postTraining.error.advice.resumeOrCopy':
    'Son kontrol noktasından sürdürün veya baştan denemek için işi kopyalayın.',
  'postTraining.error.advice.checkModel':
    'Model yolunun veya deposunun Safetensors ağırlıklarını, config.json dosyasını ve belirteçleyiciyi içerdiğini doğrulayın.',
  'postTraining.error.advice.checkInput':
    'Veri kümesinin bu tarife uygunluğunu ve özgün hatada belirtilen parametre değerlerini kontrol edin.',
  'postTraining.error.advice.checkNetwork':
    'Çalışanın model merkezine veya yansıya erişebildiğini doğrulayıp yeniden deneyin.',
  'postTraining.error.advice.checkLogs':
    'Ayrıntılar için eğitim günlüklerini açın.',
  'postTraining.error.advice.workerResume':
    'Çalışan yeniden çevrimiçi olduğunda son kontrol noktasından sürdürün.',
  'postTraining.error.advice.timeoutLimit':
    'Eğitim süresini kısaltın veya bir yöneticiden çalışma süresi sınırını artırmasını isteyin.',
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
    'İki dağıtımı da aynı ayrılmış veri kümesinde değerlendirin. Yayınlama için her iki tarafta da geçerli puanlanan en az {count} örnek gerekir ve puanlanamayan örneklerin oranı en fazla {invalid} olabilir. Aday, bozduğundan daha fazla örneği düzeltmeli, tek yönlü kesin McNemar testinde p < {alpha} olmalı ve hiçbir korumalı örnekte gerileme olmamalıdır. Eşitlik asla geçmez.',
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
  'postTraining.candidate.run.stageBaseline': 'Referans değerlendirmesi',
  'postTraining.candidate.run.stageCandidate': 'Aday değerlendirmesi',
  'postTraining.candidate.run.queued': 'Sırada',
  'postTraining.candidate.run.running': 'Çalışıyor',
  'postTraining.candidate.run.progress': '{completed} / {total} örnek',
  'postTraining.candidate.run.cancel': 'Değerlendirmeyi iptal et',
  'postTraining.candidate.run.failed': 'Değerlendirme başarısız oldu',
  'postTraining.candidate.run.cancelled': 'Değerlendirme iptal edildi',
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
  'postTraining.candidate.gate.paired': 'Geçerli eşleşen örnekler (n)',
  'postTraining.candidate.gate.pairedValue': '{paired} / {evaluated}',
  'postTraining.candidate.gate.changes': 'Bozulan (b) / düzelen (c)',
  'postTraining.candidate.gate.changesValue': '{b} / {c}',
  'postTraining.candidate.gate.pValue': 'McNemar p (tek yönlü, kesin)',
  'postTraining.candidate.gate.diff': 'Doğruluk farkı',
  'postTraining.candidate.gate.diffValue':
    '{diff} yp (%95 GA {low} ile {high} arası)',
  'postTraining.candidate.gate.diffOnly': '{diff} yp',
  'postTraining.candidate.gate.invalid': 'Puanlanamayan örnekler',
  'postTraining.candidate.gate.invalidValue': '{invalid} ({ratio})',
  'postTraining.candidate.gate.thresholds': 'Kapı eşikleri',
  'postTraining.candidate.gate.thresholdsValue':
    'n ≥ {minimum} · p < {alpha} · puanlanamayan ≤ {maxInvalid}',
  'postTraining.candidate.gate.failed': 'Aday yayın kapısını geçemedi.',
  'postTraining.candidate.gate.reason.insufficient_pairs':
    'Yalnızca {paired} geçerli eşleşen örnek var; en az {minimum} gerekir.',
  'postTraining.candidate.gate.reason.invalid_ratio':
    '{evaluated} örnekten {invalid} tanesi ({ratio}) puanlanamadı; en fazla {maxRatio} kabul edilir.',
  'postTraining.candidate.gate.reason.not_better':
    'Aday {c} örneği düzeltti ve {b} örneği bozdu; düzelttiği örnek sayısı bozduğundan fazla olmalıdır.',
  'postTraining.candidate.gate.reason.not_significant':
    'İyileşme anlamlı değil: McNemar p = {pValue}, {alpha} değerinin altında olmalıdır.',
  'postTraining.candidate.gate.reason.critical_regression':
    'Gerileyen korumalı örnek: {count}.',
  'postTraining.candidate.gate.reason.critical_incomplete':
    'Her iki dağıtımdan geçerli sonucu olmayan korumalı örnek: {count}.',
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
  'postTraining.evaluation.notScored': 'Puanlanmadı',
  'postTraining.evaluation.error.timeout': 'Zaman aşımı',
  'postTraining.evaluation.error.request_failed': 'İstek başarısız',
  'postTraining.evaluation.error.invalid_response': 'Geçersiz yanıt',
  'postTraining.evaluation.latency': 'Gecikme {value} ms',
  'postTraining.evaluation.toolTrace': 'Araç izi',
  'postTraining.evaluation.toolRound': 'Tur {round} · {tool}',
  'postTraining.dataset.upload.inputFormats':
    '{small} boyutuna kadar JSONL, NDJSON, JSON veya CSV dosyaları tamamen denetlenir. Daha büyük dosyalar (bölüm başına en fazla {size}) JSONL olmalıdır; burada ilk 20 satır denetlenir, kalanını sunucu doğrular.',
  'postTraining.dataset.upload.fileTooLarge':
    'Her dosya en fazla {size} olabilir.',
  'postTraining.dataset.upload.largeFileFormat':
    '1 MiB üzerindeki dosyalar, her satırda bir eğitim kaydı içeren .jsonl veya .ndjson olmalıdır.',
  'postTraining.dataset.upload.headChecked':
    'İlk {count} satır geçerli. Dosyanın tamamını yükleme sırasında sunucu doğrular.',
  'postTraining.dataset.upload.uploading': 'Yükleniyor…',
  'postTraining.dataset.upload.processing':
    'Yükleme tamamlandı. Sunucu satırları doğruluyor…',
  'postTraining.dataset.upload.rejected': 'Sunucu yüklemeyi reddetti.',
  'postTraining.dataset.upload.line': 'Satır {line}',
  'postTraining.dataset.split.train': 'Eğitim',
  'postTraining.dataset.split.validation': 'Doğrulama',
  'postTraining.dataset.split.evaluation': 'Değerlendirme',
  'postTraining.dataset.version.title': 'Sürümler',
  'postTraining.dataset.version.label': 'v{version}',
  'postTraining.dataset.version.latest': 'En son',
  'postTraining.dataset.version.previewing': 'Önizleniyor',
  'postTraining.dataset.version.column': 'Sürüm',
  'postTraining.dataset.version.storage': 'Depolama',
  'postTraining.dataset.version.storage.inline': 'Satır içi',
  'postTraining.dataset.version.storage.s3': 'Nesne depolama',
  'postTraining.dataset.version.deleted': 'Silindi',
  'postTraining.dataset.version.splits': 'Bölümler',
  'postTraining.dataset.version.rows': '{count} satır',
  'postTraining.dataset.version.trainRows': '{count} eğitim satırı',
  'postTraining.dataset.version.jobs': 'İşler',
  'postTraining.dataset.version.activeJobs':
    'Bu sürümü kullanan tamamlanmamış iş veya çalışan değerlendirme sayısı: {count}',
  'postTraining.dataset.version.preview': 'Önizle',
  'postTraining.dataset.version.delete': 'Sürümü sil',
  'postTraining.dataset.version.type': 'veri kümesi sürümü',
  'postTraining.dataset.version.deleteTips':
    'Tamamlanmış işler bu sürüme olan başvurularını korur ancak artık sürdürülemez.',
  'postTraining.dataset.version.deleteBlocked': 'Bu sürüm hâlâ kullanılıyor',
  'postTraining.dataset.version.deleteFailed': 'Sürüm silinemedi.',
  'postTraining.dataset.version.loadFailed':
    'Veri kümesi sürümleri yüklenemedi.',
  'postTraining.dataset.version.inlineHelp':
    'Sürümlemeden önce saklanan veri kümeleri salt okunur v1 olarak görünür.',
  'postTraining.dataset.version.upload': 'Yeni sürüm yükle',
  'postTraining.dataset.version.uploadTitle': '{name} için yeni sürüm yükle',
  'postTraining.dataset.version.uploadFailed': 'Sürüm yüklenemedi.',
  'postTraining.dataset.version.created': 'v{version} sürümü oluşturuldu.',
  'postTraining.dataset.delete.type': 'veri kümesi',
  'postTraining.dataset.delete.tips':
    'Bu veri kümesinin tüm sürümleri silinir. Tamamlanmış işler başvurularını korur ancak artık sürdürülemez.',
  'postTraining.dataset.delete.blocked': 'Bu veri kümesi hâlâ kullanılıyor',
  'postTraining.dataset.delete.failed': 'Veri kümesi silinemedi.',
  'postTraining.job.datasetVersion': 'Veri kümesi sürümü',
  'postTraining.job.datasetVersionFailed':
    'Sürümler yüklenemedi. En son hazır sürüm kullanılacak.',
  'postTraining.job.copyVersionUnavailable':
    'Özgün veri kümesi sürümü artık kullanılamıyor. En son hazır sürüm seçildi.',
  'postTraining.outputs.title': 'Kontrol noktaları ve eğitim çıktıları',
  'postTraining.outputs.kind': 'Tür',
  'postTraining.outputs.kind.checkpoint': 'Kontrol noktası',
  'postTraining.outputs.kind.artifact': 'Eğitim çıktısı',
  'postTraining.outputs.name': 'Ad',
  'postTraining.outputs.step': 'Adım',
  'postTraining.outputs.size': 'Boyut',
  'postTraining.outputs.files': '{count} dosya',
  'postTraining.outputs.sha256Help': 'Dosya bildiriminin sağlama toplamı.',
  'postTraining.outputs.state.uploading': 'Yükleniyor',
  'postTraining.outputs.state.ready': 'Hazır',
  'postTraining.outputs.current': 'Geçerli',
  'postTraining.outputs.currentHelp.checkpoint':
    'İş sürdürüldüğünde bu kontrol noktasından devam eder.',
  'postTraining.outputs.currentHelp.artifact':
    'İndirmeler ve dağıtımlar bu eğitim çıktısını kullanır.',
  'postTraining.outputs.time': 'Güncellenme',
  'postTraining.job.resumeSharedCheckpoint':
    'Kontrol noktası paylaşılan depolamada. İş, modellere erişebilen başka bir uyumlu Worker üzerinde sürdürülebilir.'
};
