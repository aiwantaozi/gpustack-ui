export default {
  'postTraining.tokenizerPreview.action': 'トークン化をプレビュー',
  'postTraining.tokenizerPreview.chooseInput':
    'ローカルモデルのディレクトリとデータセットを選択してください。クラスターが複数ある場合は対象を選択してください。',
  'postTraining.tokenizerPreview.queued': '学習ワーカーを待機中',
  'postTraining.tokenizerPreview.running': 'サンプルをトークン化しています…',
  'postTraining.tokenizerPreview.createFailed':
    'トークン化プレビューを開始できませんでした。',
  'postTraining.tokenizerPreview.readFailed':
    'トークン化プレビューを更新できませんでした。',
  'postTraining.tokenizerPreview.failed':
    'トークン化プレビューに失敗しました。',
  'postTraining.tokenizerPreview.sample': '{split} #{row}',
  'postTraining.tokenizerPreview.train': '学習',
  'postTraining.tokenizerPreview.validation': '検証',
  'postTraining.tokenizerPreview.completion': '応答',
  'postTraining.tokenizerPreview.chosen': '選好する応答',
  'postTraining.tokenizerPreview.rejected': '選好しない応答',
  'postTraining.tokenizerPreview.row': 'サンプル',
  'postTraining.tokenizerPreview.prompt': 'プロンプト',
  'postTraining.tokenizerPreview.input': '切り詰め前',
  'postTraining.tokenizerPreview.retained': '保持',
  'postTraining.tokenizerPreview.target': '学習対象',
  'postTraining.tokenizerPreview.revision':
    'トークナイザーのリビジョン {revision}',
  'postTraining.tokenizerPreview.sampleLimit':
    'サンプルのトークン数 · 最大シーケンス長 {length}。学習対象トークンは損失計算に使われます。',
  'postTraining.tokenizerPreview.noRows': '表示できるトークン数がありません。',
  'postTraining.deployment.action': '成果物からデプロイ',
  'postTraining.deployment.managedAdapter':
    '学習済み LoRA アダプターをマウントし、モデルルートのない分離されたデプロイメントとして作成します。モデルルートは、このジョブの候補がリリースゲートに合格した後にのみ有効にできます。ローカルのベースモデル、学習クラスター、vLLM バックエンドは固定されています。',
  'postTraining.deployment.routeGateRequired':
    'モデルルートをバインドするには、候補がリリースゲートに合格する必要があります。',
  'postTraining.deployment.created': 'デプロイメントを作成しました',
  'postTraining.deployment.route': 'LoRA 推論ルート',
  'postTraining.deployment.routeUnavailable':
    'LoRA 推論ルートを利用できません。',
  'postTraining.deployment.checkFailed':
    'デプロイの準備状況を確認できませんでした。',
  'postTraining.deployment.unavailable': 'この学習成果物はデプロイできません。',
  'postTraining.deployment.createFailed':
    'デプロイメントを作成できませんでした。',
  'postTraining.deployment.memory': 'GPU メモリ使用率',
  'postTraining.deployment.memoryRange':
    '0.05 から 0.95 までの数値を入力してください。',
  'postTraining.job.resumeConfirm':
    '保存済みのチェックポイントからこのジョブを再開しますか？',
  'postTraining.metrics.labels.training': '学習',
  'postTraining.metrics.labels.validation': '検証',
  'postTraining.metrics.labels.loss': '損失',
  'postTraining.metrics.labels.learningRate': '学習率',
  'postTraining.metrics.labels.preferenceAccuracy': '選好の正解率',
  'postTraining.metrics.labels.preferenceMargin': '選好マージン',
  'postTraining.dataset.explorer.noImportableSplits':
    'インポートできる分割にはサイズ制限内の JSONL、NDJSON、JSON または CSV が必要です。互換データは「ファイル」で確認できます。',
  'postTraining.logs.noSavedLogs': 'この試行のログは保存されていません。',
  'postTraining.logs.loadFailed': '学習ログを確認できませんでした。',
  'postTraining.job.copy': '設定をコピー',
  'postTraining.job.copySuffix': '（コピー）',
  'postTraining.job.copyLoadFailed':
    '設定をコピーするための入力を読み込めませんでした。',
  'postTraining.job.copyRecipeUnavailable':
    '元の学習レシピは現在利用できません。',
  'postTraining.job.copyVllmReset':
    'コピー元のジョブは vLLM ロールアウトを使用していましたが、現在のトレーニングイメージでは利用できないためオフにしました。',
  'postTraining.job.copyDatasetUnavailable':
    '新しいジョブに有効なデータセットを選択してください。',
  'postTraining.job.waitingForWorker':
    '学習が有効な CUDA Worker が利用可能になるまで待機します。',
  'postTraining.logs.title': 'ログ',
  'postTraining.logs.attempt': '試行',
  'postTraining.logs.waiting': '学習 Worker の起動を待っています。',
  'postTraining.logs.recent': '選択した試行の最新ログです。',
  'postTraining.logs.queue.no_training_worker':
    'このクラスターに学習が有効な Worker がありません。',
  'postTraining.logs.queue.worker_unavailable':
    '学習 Worker がオンラインになるまで待機しています。',
  'postTraining.logs.queue.no_cuda_worker':
    'CUDA GPU を備えた学習 Worker を待っています。',
  'postTraining.logs.queue.gpu_pinning_unavailable':
    '特定の GPU を割り当てられる新しい Docker 学習 Worker を待っています。',
  'postTraining.logs.queue.insufficient_gpu_memory':
    '総メモリが最小要件を満たす GPU を備えた、割り当て可能な学習 Worker を待っています。',
  'postTraining.logs.queue.insufficient_gpu_count':
    '1 つのジョブに割り当て可能な GPU を十分に備えた学習 Worker を待っています。GPU 数を減らすか、学習 Worker に GPU を追加してください。',
  'postTraining.logs.queue.no_vllm_training_worker':
    'vLLM 対応の学習イメージで動作している準備済みの学習 Worker がありません。管理者に GPUSTACK_POST_TRAINING_IMAGE_VLLM 付きで起動してもらうか、vLLM 生成をオフにしてジョブをコピーしてください。',
  'postTraining.logs.queue.insufficient_free_gpus':
    '他の実行中の学習ジョブが使用している GPU の解放を待っています。1 つの Worker で十分な GPU が空くとジョブが開始されます。',
  'postTraining.logs.queue.inference_busy':
    '学習 Worker は推論デプロイメントで使用中です。',
  'postTraining.logs.queue.training_busy':
    '利用可能な学習 Worker は他の学習ジョブを実行中です。',
  'postTraining.logs.queue.waiting_for_assignment':
    '学習 Worker がジョブを取得するまで待機しています。',
  'postTraining.dataset.explorer.directoryRoot': 'リポジトリのルート',
  'postTraining.dataset.explorer.directoryParent': '親フォルダー',
  'postTraining.dataset.explorer.directoryPagination': 'フォルダーのページ',
  'postTraining.dataset.explorer.directoryFailed':
    'フォルダーを読み込めませんでした。',
  'postTraining.dataset.explorer.directoryEmpty':
    'このページに対応するデータセットファイルはありません。',
  'postTraining.dataset.explorer.oversizedFile': '{name}（1 MiB 超）',
  'postTraining.dataset.explorer.searchPlaceholder':
    '{shortcut} キーでデータセットを検索',
  'postTraining.dataset.explorer.searchAriaLabel': 'リポジトリまたは検索語句',
  'postTraining.dataset.explorer.availableSplits': '利用可能な分割（{count}）',
  'postTraining.dataset.explorer.useFor': '用途',
  'postTraining.dataset.explorer.title': 'データセットを参照',
  'postTraining.dataset.explorer.searchTitle': 'データセットを検索',
  'postTraining.dataset.explorer.provider': 'データセットの取得元',
  'postTraining.dataset.explorer.openRepository': 'リポジトリを開く',
  'postTraining.dataset.explorer.searchFailed':
    'データセット Hub を検索できませんでした。',
  'postTraining.dataset.explorer.inspectFailed':
    'リポジトリを開けませんでした。',
  'postTraining.dataset.explorer.previewFailed':
    '選択したファイルをプレビューできませんでした。',
  'postTraining.dataset.explorer.chooseRepository':
    'リポジトリを選択すると分割とファイルを確認できます。',
  'postTraining.dataset.explorer.assignments': 'データの割り当て',
  'postTraining.dataset.explorer.splits': 'サブセットと分割',
  'postTraining.dataset.explorer.files': 'ファイル',
  'postTraining.dataset.explorer.subset': 'サブセット',
  'postTraining.dataset.explorer.file': 'ファイルを選択',
  'postTraining.dataset.explorer.split': '分割を選択',
  'postTraining.dataset.explorer.unavailableSplit': '{name}（利用不可）',
  'postTraining.dataset.explorer.samples': 'サンプル行',
  'postTraining.dataset.explorer.sampleFile': 'プレビュー元 {path}',
  'postTraining.dataset.explorer.unassigned': '未割り当て',
  'postTraining.dataset.explorer.role.rows': '学習',
  'postTraining.dataset.explorer.role.validation_rows': '検証',
  'postTraining.dataset.explorer.role.evaluation_rows': 'ホールドアウト評価',
  'postTraining.dataset.explorer.useSelection': '選択項目を使用',
  'postTraining.dataset.explorer.useRepository': 'このリポジトリを使用',
  'postTraining.dataset.compact.mainSource': 'メインデータソース',
  'postTraining.dataset.compact.browse': 'リポジトリを参照',
  'postTraining.dataset.compact.subset': 'デフォルトのサブセット',
  'postTraining.dataset.compact.rows': '学習データ',
  'postTraining.dataset.compact.validation_rows': '学習中の検証',
  'postTraining.dataset.compact.evaluation_rows': 'ホールドアウト評価',
  'postTraining.dataset.compact.chooseSplit': '分割またはファイルを選択',
  'postTraining.dataset.compact.noAssignment': '未割り当て',
  'postTraining.dataset.compact.advanced': 'ファイル指定とソースの上書き',
  'postTraining.dataset.compact.browseOverride': 'ファイルやソースを参照',
  'postTraining.dataset.compact.useMainSource': 'メインソースを使用',
  'postTraining.dataset.compact.preview': 'プレビューと列の割り当て',
  'postTraining.dataset.compact.retry': '再試行',
  'postTraining.dataset.compact.tooManyFiles':
    '1 つの分割につき最大 64 ファイルを選択してください。',
  'postTraining.dataset.compact.changedRevision':
    'ソースのリビジョンが変更されました。リポジトリを再度参照してください。',
  'postTraining.dataset.compact.overlap':
    '「{first}」と「{second}」に同じソースファイルが含まれています。',
  'postTraining.dataset.compact.resetTitle': '現在の割り当てを置き換えますか？',
  'postTraining.dataset.compact.resetBody':
    'メインソースやサブセットを変更すると、現在の割り当てとアップロードが解除されます。',
  'postTraining.dataset.import.local': 'コンピューターからアップロード',
  'postTraining.dataset.import.repository': 'リポジトリまたは検索語',
  'postTraining.dataset.import.repositoryPlaceholder':
    '所有者/データセットまたはキーワード',
  'postTraining.dataset.import.revision': 'リビジョン',
  'postTraining.dataset.import.defaultRevision': '既定のリビジョン',
  'postTraining.dataset.import.searchRepositories': 'リポジトリを検索',
  'postTraining.dataset.import.listFiles': 'ファイルを取得',
  'postTraining.dataset.import.sourceFile': 'データファイル',
  'postTraining.dataset.import.loadPreview': 'プレビューを表示',
  'postTraining.dataset.import.resolvedRevision':
    '解決済みリビジョン {revision}',
  'postTraining.dataset.import.noRepositories':
    '一致するリポジトリがありません。',
  'postTraining.dataset.import.noFiles':
    'このリビジョンには対応ファイルがありません。',
  'postTraining.dataset.import.hubFailed':
    'ハブからデータを取得できませんでした。',
  'postTraining.dataset.import.mapColumns': '列の割り当て',
  'postTraining.dataset.import.selectColumn': '列を選択',
  'postTraining.dataset.import.mapping.prompt': 'ユーザー指示',
  'postTraining.dataset.import.mapping.context': '追加コンテキスト',
  'postTraining.dataset.import.mapping.response': 'アシスタントの応答',
  'postTraining.dataset.import.mapping.answer': '評価用の参照回答',
  'postTraining.dataset.import.mapping.chosen': '好ましい応答',
  'postTraining.dataset.import.mapping.rejected': '拒否された応答',
  'postTraining.dataset.import.originalPreview': '元のデータ',
  'postTraining.dataset.import.mappedPreview': '変換後の例',
  'postTraining.dataset.import.previewCount':
    '全 {total} 行のうち {count} 行を表示。',
  'postTraining.dataset.import.previewColumns': 'プレビューは最大 12 列です。',
  'postTraining.dataset.import.mappedSample': '変換後の先頭行',
  'postTraining.dataset.import.noMappedPreview':
    '列のエラーを修正すると変換後の行が表示されます。',
  'postTraining.dataset.import.promptRequired':
    'ユーザー指示の列を選択してください。',
  'postTraining.dataset.preview.title': '{name} のプレビュー',
  'postTraining.dataset.preview.download': 'JSONL をダウンロード',
  'postTraining.dataset.preview.downloadFailed':
    'データセットの分割をダウンロードできませんでした。',
  'postTraining.dataset.lifecycle.active': '有効',
  'postTraining.dataset.lifecycle.archived': 'アーカイブ済み',
  'postTraining.dataset.lifecycle.all': 'すべての状態',
  'postTraining.dataset.lifecycle.search': 'データセットを検索',
  'postTraining.dataset.lifecycle.archivedEmpty':
    'アーカイブ済みのデータセットはありません',
  'postTraining.dataset.lifecycle.rename': '名前を変更',
  'postTraining.dataset.lifecycle.renameTitle': 'データセット名を変更',
  'postTraining.dataset.lifecycle.nameRequired':
    'データセット名を入力してください。',
  'postTraining.dataset.lifecycle.archive': 'アーカイブ',
  'postTraining.dataset.lifecycle.archiveTitle':
    '{name} をアーカイブしますか？',
  'postTraining.dataset.lifecycle.archiveBody':
    'アーカイブ済みのデータセットは新しいジョブで使用できません。既存のジョブとレポートは保存済みのデータを引き続き使用します。',
  'postTraining.dataset.lifecycle.restore': '復元',
  'postTraining.dataset.lifecycle.restoreTitle': '{name} を復元しますか？',
  'postTraining.dataset.lifecycle.restoreBody':
    'このデータセットを新しいジョブで再び使用できるようになります。',
  'postTraining.dataset.lifecycle.failed':
    'データセットを更新できませんでした。',
  'postTraining.dataset.preview.tab': '{split}（{count}）',
  'postTraining.dataset.preview.rows': '学習',
  'postTraining.dataset.preview.validation_rows': '検証',
  'postTraining.dataset.preview.evaluation_rows': '評価',
  'postTraining.dataset.preview.source': 'ソース',
  'postTraining.dataset.preview.local': 'ローカルファイル',
  'postTraining.dataset.preview.repository': 'リポジトリ',
  'postTraining.dataset.preview.revision': 'リビジョン',
  'postTraining.dataset.preview.subset': 'サブセット',
  'postTraining.dataset.preview.hubSplit': 'Hub の分割',
  'postTraining.dataset.preview.files': 'ファイル',
  'postTraining.dataset.preview.fileCount': '{count} 件のファイル',
  'postTraining.dataset.preview.path': 'ファイル',
  'postTraining.dataset.preview.sha256': 'SHA-256',
  'postTraining.dataset.preview.row': 'サンプル',
  'postTraining.dataset.preview.prompt': 'ユーザープロンプト',
  'postTraining.dataset.preview.response': '応答または参照回答',
  'postTraining.dataset.preview.rowNumber': 'サンプル #{number}',
  'postTraining.dataset.preview.messages': 'メッセージ',
  'postTraining.dataset.preview.facts': '事実',
  'postTraining.dataset.preview.failed':
    'データセットのプレビューを読み込めませんでした。',
  'postTraining.dataset.preview.empty': 'この分割にデータ行はありません。',
  'postTraining.dataset.selectFile': 'ファイルを選択',
  'postTraining.dataset.inputFormats': 'JSONL、NDJSON、JSON または CSV',
  'postTraining.dataset.format': '形式とサンプル',
  'postTraining.dataset.evaluationFormatHelp':
    'evaluation_method で採点方法を選択します。group で分類し、critical を設定したケースが悪化すると公開をブロックします。',
  'postTraining.action': '操作',
  'postTraining.id': 'ID',
  'postTraining.jobs': '学習ジョブ',
  'postTraining.datasets': 'データセット',
  'postTraining.createdAt': '作成日時',
  'postTraining.dataset.loadFailed': 'データセットを読み込めませんでした。',
  'postTraining.dataset.noMatch': '一致するデータセットがありません。',
  'postTraining.job.recipesFailed': '学習レシピを読み込めませんでした。',
  'postTraining.catalogFailed':
    '学習レシピまたはデータセットを読み込めませんでした。',
  'postTraining.jobsFailed': '学習ジョブを読み込めませんでした。',
  'postTraining.noRecipes': 'このサーバーに学習レシピが設定されていません。',
  'postTraining.dataset.add': 'データセットを取り込む',
  'postTraining.dataset.catalogSource': 'ソース',
  'postTraining.dataset.catalogLocal': 'ローカルファイル',
  'postTraining.dataset.catalogMixed': '混合ソース',
  'postTraining.dataset.empty': 'データセットがありません',
  'postTraining.dataset.help':
    '各行に messages 配列を含む JSONL をアップロードしてください。ルールベースの報酬には answer を追加します。検証ファイルと評価ファイルは任意です。 DPO では chosen・rejected 応答や Together の選好データにも対応します。',
  'postTraining.dataset.rows': '学習行',
  'postTraining.dataset.validation_rows': '検証行',
  'postTraining.dataset.evaluation_rows': '評価行',
  'postTraining.dataset.reading': 'ファイルを読み込み中…',
  'postTraining.dataset.rowsLoaded': '{count} 行を読み込みました',
  'postTraining.dataset.emptyFile': 'ファイルに行がありません。',
  'postTraining.dataset.tooManyRows': '各分割データは最大 1,000 行です。',
  'postTraining.dataset.badRow': '{line} 行目の学習データが無効です。',
  'postTraining.dataset.readFailed': '選択したファイルを読み込めませんでした。',
  'postTraining.dataset.trainRequired':
    '空でない学習ファイルを選択してください。',
  'postTraining.dataset.payloadTooLarge':
    'データセットの合計サイズは 1 MiB 以下にしてください。',
  'postTraining.dataset.createFailed': 'データセットを保存できませんでした。',
  'postTraining.dataset.fileTooLarge':
    '各ソースファイルは 1 MiB 以下にしてください。',
  'postTraining.dataset.unsupportedFile':
    '.jsonl、.ndjson、.json、.csv のファイルを選択してください。',
  'postTraining.dataset.badEvaluationRow':
    '{line} 行目にはユーザープロンプトと評価方法に合う参照回答が必要です。',
  'postTraining.dataset.evaluationCount':
    '候補を比較するには、20～200 件のホールドアウトサンプルが必要です。',
  'postTraining.job.add': 'ジョブを作成',
  'postTraining.job.recipe': '学習レシピ',
  'postTraining.job.model': 'ベースモデル',
  'postTraining.job.student': '生徒モデル',
  'postTraining.job.modelSelection.configured': 'レシピの既定値',
  'postTraining.job.modelSelection.local': 'ローカルディレクトリ',
  'postTraining.job.modelSelection.browse': '参照',
  'postTraining.job.modelSelection.browseFor': '{model}を参照',
  'postTraining.job.modelSelection.search': 'モデルリポジトリを検索',
  'postTraining.job.modelSelection.pathHelp':
    '学習ワーカーにマウントされたモデルディレクトリ配下の絶対パスを指定してください。ジョブを実行できるすべてのワーカーから読み取れる必要があります。',
  'postTraining.job.modelSelection.invalidPath':
    '学習ワーカー上のモデルディレクトリの絶対パスを入力してください（例 /models/my-model）。',
  'postTraining.job.modelSelection.invalidRepository':
    'owner/model のようなモデルリポジトリ ID を入力してください。学習には Transformers のチェックポイントを使用します。',
  'postTraining.job.modelSelection.hubHelp':
    '完全な Safetensors の重みを含む Transformers のチェックポイントを使用してください。',
  'postTraining.job.modelSelection.noRepositories':
    '一致する学習用モデルリポジトリが見つかりません。',
  'postTraining.job.modelSelection.searchFailed':
    'モデルリポジトリを検索できませんでした。ジョブのフォームにリポジトリ ID を直接入力することもできます。',
  'postTraining.job.modelSelection.inspectFailed':
    'リポジトリのファイルを確認できませんでした。',
  'postTraining.job.modelSelection.unsupported':
    'リポジトリのルートに config.json と完全な Safetensors の重みが必要です。',
  'postTraining.job.modelSelection.useModel': 'モデルを使用',
  'postTraining.job.dataset': 'データセット',
  'postTraining.job.minGpuMemory': 'GPU 1 枚あたりの最小メモリ（GiB）',
  'postTraining.job.minGpuMemoryHelp':
    '空欄にするとモデルとレシピから GPU メモリを見積もります。値を入力すると、その値で割り当てます。',
  'postTraining.job.minGpuMemoryRange':
    '{min} から {max} までの整数を入力してください。',
  'postTraining.job.gpuOptions': 'GPU 設定（詳細）',
  'postTraining.job.oomRetryLimit': 'メモリ不足時の自動再試行回数',
  'postTraining.job.oomRetryLimitHelp':
    'ジョブが GPU メモリ不足で失敗した場合、GPU 1 枚あたりの最小メモリ要件を引き上げて自動的に再キューします。0 にすると無効になります。再試行では、元のワーカーにあるチェックポイント、または共有ストレージにある別のワーカーでも使えるチェックポイントから再開できます。',
  'postTraining.job.oomRetryLimitRange':
    '{min} から {max} までの整数を入力してください。',
  'postTraining.job.oomRetries': 'メモリ不足時の自動再試行',
  'postTraining.job.retryNote': '自動再試行',
  'postTraining.job.autoGpuEstimate': '自動見積もり',
  'postTraining.gpu.estimate': 'GPU 1 枚の推定メモリ容量',
  'postTraining.gpu.unavailable':
    'このモデル設定ではメモリ容量を見積もれません。既定の方法で GPU を 1 枚選択します。',
  'postTraining.gpu.unavailableManual':
    'このモデル設定ではメモリ容量を見積もれません。手動で指定した最小メモリ容量を使用します。',
  'postTraining.gpu.manualSelection':
    'GPU の選択には手動で指定した最小メモリ容量を使用します。',
  'postTraining.gpu.precisionSelection':
    'GPU が対応する学習精度に応じた見積もりを使用して割り当てます。',
  'postTraining.gpu.evidence': '見積もりの詳細',
  'postTraining.gpu.estimatorVersion': '推定器のバージョン {version}',
  'postTraining.gpu.schemaVersion': 'スキーマバージョン {version}',
  'postTraining.gpu.modelWeights': '基盤モデルの重み',
  'postTraining.gpu.teacherWeights': '教師モデルの重み',
  'postTraining.gpu.weightEvidence':
    '{role} · {source} · 保存されたテンソル要素 {elements, number} 個 · ディスク上 {gib} GiB',
  'postTraining.gpu.source.local_safetensors': 'ローカル Safetensors',
  'postTraining.gpu.source.huggingface_safetensors': 'Hugging Face Safetensors',
  'postTraining.gpu.source.modelscope_safetensors': 'ModelScope Safetensors',
  'postTraining.gpu.measuredPrompts':
    'トークナイザーで全 {total, number} 件中 {sampled, number} 件を計測 · サンプルの P95 は {percentile, number} トークン、最大は {maximum, number} トークン',
  'postTraining.gpu.historicalPeak':
    '{precision} · 完了した {count, number} 回の学習で PyTorch が予約したメモリの最大値 {gib} GiB · {status}',
  'postTraining.gpu.qualifiedObservation': '見積もりに利用可能',
  'postTraining.gpu.advisoryObservation': '参考値',
  'postTraining.gpu.unknownPrecision': '精度不明',
  'postTraining.gpu.assumptions': '見積もりの前提',
  'postTraining.gpu.assumedPrompt':
    '想定プロンプト長は {count, number} トークン',
  'postTraining.gpu.prompt': 'プロンプト長は {count, number} トークン',
  'postTraining.gpu.phase.training_update': '学習更新',
  'postTraining.gpu.phase.reference_scoring': '参照モデルの評価',
  'postTraining.gpu.phase.rollout': '応答生成',
  'postTraining.gpu.phase.teacher_scoring': '教師モデルの評価',
  'postTraining.gpu.assumption.single_gpu_lora': 'GPU 1 枚での LoRA 学習',
  'postTraining.gpu.assumption.no_gradient_checkpointing':
    '勾配チェックポイントは無効',
  'postTraining.gpu.assumption.heuristic_workspace':
    'カーネルの作業領域とメモリアロケータ用の余裕を含む',
  'postTraining.gpu.assumption.assumed_prompt_length': 'プロンプト長は推定値',
  'postTraining.gpu.assumption.tool_context_growth':
    'ツール応答によるコンテキストの増加を含む',
  'postTraining.job.dpoHelp':
    'DPO の学習・検証行には、最後のユーザーメッセージと異なる chosen・rejected 応答が必要です。',
  'postTraining.job.grpoHelp': 'GRPO の学習行と検証行には参照回答が必要です。',
  'postTraining.job.sftHelp':
    'SFT の学習・検証会話は assistant メッセージで終わる必要があります。',
  'postTraining.job.gpuCount': 'GPU 数',
  'postTraining.job.gpuCountHelp':
    '1 台のトレーニングワーカー上で使用する GPU の枚数です。GPU あたりのバッチサイズは各 GPU に適用されます。',
  'postTraining.job.forceCancel': '強制キャンセル',
  'postTraining.job.forceCancelConfirm':
    'このトレーニングジョブを強制キャンセルしますか？',
  'postTraining.job.forceCancelHelp':
    'トレーニングワーカーが応答しなくなった場合にのみ使用してください。ワーカーを待たずにジョブをキャンセル済みにします。ワーカーがまだ報告している場合は拒否されるため、「ジョブをキャンセル」を使用してください。',
  'postTraining.job.forceCancelFailed':
    'ジョブを強制キャンセルできませんでした。',
  'postTraining.job.heartbeat': '最終ハートビート',
  'postTraining.job.startedAt': '開始時刻',
  'postTraining.job.multiGpuMemoryHint':
    'リソース見積もりがない場合、複数 GPU のジョブには GPU あたりの最小メモリが必要です。GPU 設定で入力してください。',
  'postTraining.job.executor': '実行環境',
  'postTraining.job.stepCount': '{count} ステップ',
  'postTraining.job.epochCount': '{count} エポック',
  'postTraining.options.title': 'トレーニングパラメータ',
  'postTraining.options.memoryHelp':
    'バッチ、シーケンス長、生成数を増やすと GPU メモリの使用量が増加します。',
  'postTraining.options.advanced': '詳細パラメータ',
  'postTraining.options.range': '設定範囲 {min}～{max}',
  'postTraining.options.rangeDefault': '設定範囲 {min}～{max} · 既定値 {value}',
  'postTraining.options.default': '既定値 {value}',
  'postTraining.options.on': 'オン',
  'postTraining.options.off': 'オフ',
  'postTraining.options.sameAsSave': '保存間隔と同じ',
  'postTraining.options.length': 'トレーニング期間',
  'postTraining.options.lengthHelp':
    '一定のオプティマイザーステップ数、またはトレーニングデータの周回数で停止します。',
  'postTraining.options.lengthSteps': 'ステップ',
  'postTraining.options.lengthEpochs': 'エポック',
  'postTraining.options.max_steps': '最大ステップ数',
  'postTraining.options.max_stepsHelp':
    'オプティマイザーの更新回数です。1 ステップで GPU あたりのバッチ × 勾配累積 × GPU 数のサンプルを処理します。',
  'postTraining.options.num_train_epochs': 'エポック数',
  'postTraining.options.num_train_epochsHelp':
    'トレーニングデータを周回する回数です。小数の場合は最後の周回の途中で停止します。',
  'postTraining.options.generationBatch':
    'GPU あたりのバッチ × 勾配累積 × GPU 数は {effective} で、プロンプトあたりの生成数（{generations}）で割り切れません。',
  'postTraining.options.generationBatchSuggest':
    '例えば勾配累積ステップ数を {value} に設定してください。',
  'postTraining.options.targetModules.mixed':
    'all-linear と個別のモジュール名は同時に指定できません。',
  'postTraining.options.targetModules.tooMany':
    'モジュール名は最大 {max} 個まで入力できます。',
  'postTraining.options.targetModules.invalid':
    'モジュール名に使用できるのは英数字、アンダースコア、ドットのみです。',
  'postTraining.options.section.basic': '最適化',
  'postTraining.options.section.dpo': '選好トレーニング',
  'postTraining.options.section.grpo': '生成と報酬',
  'postTraining.options.section.opd': '蒸留',
  'postTraining.options.section.lora': 'LoRA',
  'postTraining.options.section.efficiency': 'メモリと並列化',
  'postTraining.options.section.checkpoint': 'チェックポイントと評価',
  'postTraining.options.section.schedule': '学習率スケジュール',
  'postTraining.options.section.other': 'その他のパラメータ',
  'postTraining.options.learning_rate': '学習率',
  'postTraining.options.learning_rateHelp':
    '各更新の大きさです。高すぎると不安定になり、低すぎると学習が進みません。',
  'postTraining.options.per_device_train_batch_size':
    'GPU あたりのバッチサイズ',
  'postTraining.options.per_device_train_batch_sizeHelp':
    '各 GPU が一度に処理するサンプル数です。大きいほど GPU メモリを多く使用します。',
  'postTraining.options.gradient_accumulation_steps': '勾配累積ステップ数',
  'postTraining.options.gradient_accumulation_stepsHelp':
    '更新前に累積するバッチ数です。GPU メモリを増やさずに実効バッチを大きくできます。',
  'postTraining.options.max_length': '最大シーケンス長',
  'postTraining.options.max_lengthHelp':
    'サンプルあたりのトークン上限で、超過分は切り詰められます。長いほど GPU メモリを多く使用します。',
  'postTraining.options.lora_rank': 'LoRA ランク',
  'postTraining.options.lora_rankHelp':
    'アダプターの容量です。高いほど表現力が増しますが、メモリ使用量と過学習のリスクも増えます。',
  'postTraining.options.lora_alpha': 'LoRA alpha',
  'postTraining.options.lora_alphaHelp':
    'アダプター更新のスケールです。実効スケールは alpha / ランクです。',
  'postTraining.options.lora_dropout': 'LoRA ドロップアウト',
  'postTraining.options.lora_dropoutHelp':
    'トレーニング中にアダプター入力をランダムに落として過学習を抑えます。',
  'postTraining.options.target_modules': '対象モジュール',
  'postTraining.options.target_modulesHelp':
    'アダプターを追加する層です。all-linear はすべての線形層を対象とし、q_proj などを指定するとメモリを節約できます。',
  'postTraining.options.gradient_checkpointing': '勾配チェックポイント',
  'postTraining.options.gradient_checkpointingHelp':
    '逆伝播時に活性値を再計算し、速度と引き換えに GPU メモリを節約します。',
  'postTraining.options.distributed': '分散方式',
  'postTraining.options.distributedHelp':
    'DDP は各 GPU に完全なコピーを保持します。ZeRO-2 はオプティマイザー状態と勾配を分割し、ZeRO-3 は重みも分割してメモリを節約しますが通信が増えます。',
  'postTraining.options.save_steps': 'チェックポイント間隔（ステップ）',
  'postTraining.options.save_stepsHelp':
    'チェックポイントを保存する間隔です。短いほど失敗時に失う進捗が少なくなりますが、ディスクを多く使用します。',
  'postTraining.options.eval_steps': '評価間隔（ステップ）',
  'postTraining.options.eval_stepsHelp':
    '検証を実行する間隔です。空欄の場合はチェックポイント間隔と同じです。',
  'postTraining.options.seed': '乱数シード',
  'postTraining.options.seedHelp':
    'データの順序と初期化を実行間で再現可能にします。',
  'postTraining.options.warmup_ratio': 'ウォームアップ比率',
  'postTraining.options.warmup_ratioHelp':
    '学習率を 0 から徐々に上げる期間の割合です。初期の安定性を高めます。',
  'postTraining.options.lr_scheduler_type': '学習率スケジュール',
  'postTraining.options.lr_scheduler_typeHelp':
    'ウォームアップ後の学習率の変化方法：コサイン減衰、線形減衰、一定。',
  'postTraining.options.dpoBeta': 'DPO beta',
  'postTraining.options.dpoBetaHelp':
    '参照モデルからどれだけ離れてよいかを制御します。小さいほど大きな変化を許容します。',
  'postTraining.options.loss_type': '損失の種類',
  'postTraining.options.loss_typeHelp':
    'sigmoid は標準の DPO です。ipo と hinge はノイズの多い選好ペアに対して頑健です。',
  'postTraining.options.num_generations': 'プロンプトあたりの生成数',
  'postTraining.options.num_generationsHelp':
    '各プロンプトでサンプリングして比較する回答数です。多いほどベースラインが安定しますが計算量が増えます。',
  'postTraining.options.max_completion_length': '最大生成トークン数',
  'postTraining.options.max_completion_lengthHelp':
    '生成する回答の最大長です。長いほどメモリと時間を多く使用します。',
  'postTraining.options.temperature': '温度',
  'postTraining.options.temperatureHelp':
    'サンプリングのランダム性です。高いほど多様な回答を探索します。',
  'postTraining.options.top_p': 'Top-p',
  'postTraining.options.top_pHelp':
    '累積確率がこの値に達するまでの上位トークンからのみサンプリングします。',
  'postTraining.options.grpoBeta': 'KL 係数 β',
  'postTraining.options.grpoBetaHelp':
    '参照モデルから離れることへのペナルティです。0 にするとペナルティを無効にしてメモリを節約します。',
  'postTraining.options.use_vllm': 'vLLM で生成',
  'postTraining.options.use_vllmHelp':
    '現在のトレーニングイメージでは vLLM ロールアウトを利用できないため、生成はトレーニングモデルで行います。',
  'postTraining.options.vllm_gpu_memory_utilization': 'vLLM の GPU メモリ割合',
  'postTraining.options.vllm_gpu_memory_utilizationHelp':
    'vLLM 用に確保する GPU メモリの割合です。残りはトレーニングに使用します。',
  'postTraining.options.max_turns': '最大ツールターン数',
  'postTraining.options.max_turnsHelp':
    'ロールアウトごとに許可するツール呼び出しの回数です。多いほどコンテキストが長くなります。',
  'postTraining.options.lmbda': 'オンポリシー比率 λ',
  'postTraining.options.lmbdaHelp':
    '生徒モデルが生成するサンプルの割合です。1 は完全なオンポリシー、0 はデータセットの回答のみを使用します。',
  'postTraining.options.opdBeta': 'ダイバージェンス係数 β',
  'postTraining.options.opdBetaHelp':
    '0 は順方向 KL、0.5 は Jensen–Shannon ダイバージェンス、1 は逆方向 KL を使用します。',
  'postTraining.error.nextSteps': '対処方法',
  'postTraining.error.raw': '元のエラー',
  'postTraining.error.category.oom': 'GPU メモリ不足',
  'postTraining.error.category.device': 'GPU エラー',
  'postTraining.error.category.model_load': 'モデルの読み込み失敗',
  'postTraining.error.category.input': '無効な入力',
  'postTraining.error.category.network': 'ネットワークエラー',
  'postTraining.error.category.executor': '実行環境エラー',
  'postTraining.error.category.worker_lost': 'ワーカー喪失',
  'postTraining.error.category.timeout': 'タイムアウト',
  'postTraining.error.category.unknown': '未分類',
  'postTraining.error.summary.oom':
    'トレーニングに必要な GPU メモリが割り当てられた GPU の容量を超えました。',
  'postTraining.error.summary.device':
    'トレーニング中に GPU またはドライバーで障害が発生しました。',
  'postTraining.error.summary.model_load':
    'モデルまたはトークナイザーを読み込めませんでした。',
  'postTraining.error.summary.input':
    'データセットまたはパラメータが実行環境に拒否されました。',
  'postTraining.error.summary.network':
    'モデルなどのリソースのダウンロードに失敗しました。',
  'postTraining.error.summary.executor':
    'トレーニング実行環境が予期せず停止しました。',
  'postTraining.error.summary.worker_lost':
    'トレーニングワーカーからの報告が途絶えました。',
  'postTraining.error.summary.timeout': 'ジョブの実行時間が上限を超えました。',
  'postTraining.error.summary.unknown':
    'ジョブは分類できない理由で失敗しました。',
  'postTraining.error.advice.reduceBatch':
    'GPU あたりのバッチサイズを小さくし、勾配累積を増やして実効バッチを維持してください。',
  'postTraining.error.advice.reduceLength':
    '最大シーケンス長または最大生成トークン数を小さくしてください。',
  'postTraining.error.advice.gradientCheckpointing':
    '勾配チェックポイントを有効にするか、複数 GPU で DeepSpeed ZeRO-2/3 に切り替えてください。',
  'postTraining.error.advice.moreMemory':
    'GPU 数を増やすか、GPU あたりの最小メモリを上げてより大きな GPU を使用してください。',
  'postTraining.error.advice.copyRetry':
    'このジョブをコピーし、パラメータを調整して再送信してください。',
  'postTraining.error.advice.checkDevice':
    'ワーカーの GPU とドライバーの状態を確認してから再試行してください。',
  'postTraining.error.advice.resumeOrCopy':
    '最新のチェックポイントから再開するか、ジョブをコピーして最初からやり直してください。',
  'postTraining.error.advice.checkModel':
    'モデルのパスまたはリポジトリに Safetensors の重み、config.json、トークナイザーがあることを確認してください。',
  'postTraining.error.advice.checkInput':
    'データセットがこのレシピの形式に合っているか、元のエラーに示されたパラメータ値を確認してください。',
  'postTraining.error.advice.checkNetwork':
    'ワーカーがモデルハブまたはミラーに接続できることを確認してから再試行してください。',
  'postTraining.error.advice.checkLogs':
    '詳細はトレーニングログを確認してください。',
  'postTraining.error.advice.workerResume':
    'ワーカーがオンラインに戻ったら、最新のチェックポイントから再開してください。',
  'postTraining.error.advice.timeoutLimit':
    'トレーニング期間を短くするか、管理者に実行時間の上限を引き上げるよう依頼してください。',
  'postTraining.job.opdHelp':
    '学習と検証にはプロンプトを使用します。各会話はユーザーメッセージで終わる必要があります。',
  'postTraining.job.clustersFailed':
    '学習ワーカーのあるクラスターを読み込めませんでした。',
  'postTraining.job.createFailed': '学習ジョブを送信できませんでした。',
  'postTraining.job.search': '名前または ID で検索',
  'postTraining.job.empty': '一致するジョブがありません',
  'postTraining.job.needDataset':
    'データセットを取り込むと、学習ジョブを作成できます。',
  'postTraining.job.attempt': '実行試行',
  'postTraining.job.back': '学習ジョブに戻る',
  'postTraining.job.loadFailed': 'この学習ジョブを読み込めませんでした。',
  'postTraining.job.cancelConfirm': 'この学習ジョブをキャンセルしますか？',
  'postTraining.job.cancel': 'ジョブをキャンセル',
  'postTraining.job.resume': 'チェックポイントから再開',
  'postTraining.job.worker': 'ワーカー',
  'postTraining.job.assignedGpu': '割り当て済み GPU',
  'postTraining.job.artifact': '学習成果物',
  'postTraining.job.checkpoint': 'チェックポイント',
  'postTraining.metrics.step': 'ステップ',
  'postTraining.metrics.title': '学習指標',
  'postTraining.metrics.metric': '指標',
  'postTraining.metrics.latest': 'ステップ {step} · {value}',
  'postTraining.metrics.empty': 'この試行の指標はまだありません。',
  'postTraining.metrics.failed': '学習指標を更新できませんでした。',
  'postTraining.status.queued': '待機中',
  'postTraining.status.claimed': '準備中',
  'postTraining.status.running': '実行中',
  'postTraining.status.cancelling': 'キャンセル中',
  'postTraining.status.succeeded': '完了',
  'postTraining.status.failed': '失敗',
  'postTraining.status.cancelled': 'キャンセル済み',
  'postTraining.previous': '前へ',
  'postTraining.next': '次へ',
  'postTraining.page': 'ページ {page}',
  'postTraining.job.downloadArtifact': '成果物をダウンロード',
  'postTraining.job.teacher': '教師モデル',
  'postTraining.job.teacherHelp':
    '教師モデルと生徒モデルには、同じトークナイザーの語彙とトークン ID を使用してください。教師モデルは重みを固定したまま、生徒モデルが生成したトークンを採点します。',
  'postTraining.job.modelSelection.teacherRequired':
    '教師モデルのソースを選択し、リポジトリ ID またはワーカー上のディレクトリを入力してください。',
  'postTraining.dataset.agenticFormat': 'Agentic GRPO のデータ形式',
  'postTraining.dataset.agenticHelp':
    'JSONL は 1 行に 1 件です。最後のメッセージはユーザーの発言とし、正解と検索可能な facts を指定します。ToolUseGame の tasks JSON からは直接検索できるタスクをインポートします。',
  'postTraining.dataset.tasksSkipped':
    '事実検索以外のツールが必要な {count} 件をスキップしました。',
  'postTraining.dataset.badTask':
    'ToolUseGame のタスク {line} の prompt、target、または facts が無効です。',
  'postTraining.dataset.badTasksFile':
    '.json ファイルには ToolUseGame の tasks 配列が必要です。1 行に 1 レコードの場合は .jsonl または .ndjson を使用してください。',
  'postTraining.dataset.noLookupTasks':
    'このファイルに直接検索できるタスクはありません。',
  'postTraining.job.agenticHelp':
    'Agentic GRPO は事実キーの列挙と検索を行う組み込み環境を使用します。訓練と検証にはユーザーの質問、正解、facts が必要です。',
  'postTraining.trace.title': 'ツール実行トレース',
  'postTraining.trace.rollout': 'ロールアウト',
  'postTraining.trace.failed': 'ツール実行トレースを更新できませんでした。',
  'postTraining.trace.empty': 'この試行のツール実行トレースはまだありません。',
  'postTraining.trace.started': 'ロールアウト開始',
  'postTraining.trace.toolResult': 'ツールの結果',
  'postTraining.trace.finished': 'ロールアウト完了',
  'postTraining.trace.environment': '環境',
  'postTraining.trace.taskId': 'タスク',
  'postTraining.trace.tool': 'ツール',
  'postTraining.trace.key': '事実キー',
  'postTraining.trace.ok': 'ツール実行成功',
  'postTraining.trace.result': '結果',
  'postTraining.trace.reason': '終了理由',
  'postTraining.trace.exactMatch': '完全一致',
  'postTraining.trace.groundedLookup': '正解の事実を取得',
  'postTraining.trace.toolCalls': 'ツール呼び出し回数',
  'postTraining.trace.reward': '報酬',
  'postTraining.trace.answer': '最終回答',
  'postTraining.trace.answered': '回答済み',
  'postTraining.trace.noAnswer': '最終回答なし',
  'postTraining.trace.unfinished': '未完了のツール呼び出し',
  'postTraining.trace.yes': 'はい',
  'postTraining.trace.no': 'いいえ',
  'postTraining.candidate.title': '候補の評価と公開',
  'postTraining.candidate.loadFailed': '候補の状態を更新できませんでした。',
  'postTraining.candidate.gateHelp':
    '同じホールドアウトデータで 2 つのデプロイを評価します。公開には、両方で有効に採点されたケースが {count} 件以上必要で、採点できないケースは {invalid} 以下である必要があります。候補が改善したケース数は悪化させたケース数を上回り、片側の正確 McNemar 検定で p < {alpha} を満たす必要があります。保護された（重要な）ケースが 1 件でも悪化すると公開できません。同数の場合は不合格です。',
  'postTraining.candidate.routeHelp':
    'ローカルのベースラインデプロイが 1 つだけあるテストルートを選択します。候補は別のデプロイに起動され、公開時にルートが切り替わります。',
  'postTraining.candidate.testingRoute': 'テストルート',
  'postTraining.candidate.selectRoute': 'テストルートを選択',
  'postTraining.candidate.routeLoadFailed':
    'ルートまたはターゲットを読み込めませんでした。',
  'postTraining.candidate.unsupportedRoute':
    'ローカルのデプロイターゲットが 1 つだけで、フォールバックやアダプターの上書きがないルートを選択してください。',
  'postTraining.candidate.baselineTarget':
    'ベースラインターゲット {target}（デプロイ #{id}）',
  'postTraining.candidate.bind': '候補を作成',
  'postTraining.candidate.actionFailed':
    '操作を完了できませんでした。更新してから再試行してください。',
  'postTraining.candidate.deployment': '候補デプロイ',
  'postTraining.candidate.state': '公開状態',
  'postTraining.candidate.state.bound': '候補を作成済み',
  'postTraining.candidate.state.evaluated': '比較完了',
  'postTraining.candidate.state.published': '公開済み',
  'postTraining.candidate.state.rolled_back': 'ロールバック済み',
  'postTraining.candidate.baselineScore': 'ベースラインの正解数',
  'postTraining.candidate.candidateScore': '候補の正解数',
  'postTraining.candidate.qualityGate': '公開基準',
  'postTraining.candidate.scored': '評価済み',
  'postTraining.candidate.notScored': '評価待ち',
  'postTraining.candidate.waiting': '待機中',
  'postTraining.candidate.passed': '合格',
  'postTraining.candidate.blocked': '不合格',
  'postTraining.candidate.score': '{correct} / {evaluated}',
  'postTraining.candidate.waitForDeployment':
    '候補の起動を待っています。GPU 容量が不足する場合は、ベースラインを先に評価してから縮小し、容量を解放できます。',
  'postTraining.candidate.openDeployments': 'デプロイを開く',
  'postTraining.candidate.compareBaseline': 'ベースラインを評価',
  'postTraining.candidate.compareCandidate': '候補を評価',
  'postTraining.candidate.compareAgain': '候補を再評価',
  'postTraining.candidate.run.stageBaseline': 'ベースラインの評価',
  'postTraining.candidate.run.stageCandidate': '候補の評価',
  'postTraining.candidate.run.queued': '待機中',
  'postTraining.candidate.run.running': '実行中',
  'postTraining.candidate.run.progress': '{completed} / {total} 件',
  'postTraining.candidate.run.cancel': '評価をキャンセル',
  'postTraining.candidate.run.failed': '評価に失敗しました',
  'postTraining.candidate.run.cancelled': '評価をキャンセルしました',
  'postTraining.candidate.publish': 'テストルートに公開',
  'postTraining.candidate.rollback': 'ロールバック',
  'postTraining.candidate.publishConfirm':
    'テストルート「{route}」をこの候補に切り替えますか？',
  'postTraining.candidate.rollbackConfirm':
    'テストルート「{route}」をベースラインに戻しますか？',
  'postTraining.candidate.compareBaselineAgain': 'ベースラインを再評価',
  'postTraining.candidate.baselineConfirm':
    'ベースラインを再評価しますか？ 続けて候補を再評価してください。',
  'postTraining.candidate.waitForBaseline':
    '評価またはロールバックには元のベースラインデプロイを起動してください。',
  'postTraining.candidate.disabled':
    'このサーバーでは候補の評価と公開が有効になっていません。',
  'postTraining.candidate.evaluationCount':
    'このデータセットの評価用サンプルは {count} 件です。候補を評価するには、評価用サンプルが {minimum}～{maximum} 件のデータセットでトレーニングしてください。',
  'postTraining.candidate.openDatasets': 'データセットを開く',
  'postTraining.candidate.noRoutes':
    'ターゲットが 1 つのルートがありません。テストルートを作成または設定してください。',
  'postTraining.candidate.openRoutes': 'ルートを開く',
  'postTraining.candidate.checkingRoute': 'ベースラインを確認中…',
  'postTraining.candidate.incompatibleBaseline':
    '同じローカルモデルを使用する、トレーニングクラスター内の標準 vLLM デプロイメントを選択してください。レプリカは最大 1 つで、アダプターのないものを選びます。',
  'postTraining.candidate.baselineDeployment': 'ベースラインのデプロイメント',
  'postTraining.candidate.releaseChanged':
    '公開条件が変更されました。確認してから再試行してください。',
  'postTraining.candidate.gate.paired': '有効なペアのケース (n)',
  'postTraining.candidate.gate.pairedValue': '{paired} / {evaluated}',
  'postTraining.candidate.gate.changes': '悪化 (b) / 改善 (c)',
  'postTraining.candidate.gate.changesValue': '{b} / {c}',
  'postTraining.candidate.gate.pValue': 'McNemar p 値（片側・正確）',
  'postTraining.candidate.gate.diff': '正解率の差',
  'postTraining.candidate.gate.diffValue':
    '{diff} ポイント（95% CI {low}〜{high}）',
  'postTraining.candidate.gate.diffOnly': '{diff} ポイント',
  'postTraining.candidate.gate.invalid': '採点できないケース',
  'postTraining.candidate.gate.invalidValue': '{invalid} ({ratio})',
  'postTraining.candidate.gate.thresholds': 'ゲートのしきい値',
  'postTraining.candidate.gate.thresholdsValue':
    'n ≥ {minimum} · p < {alpha} · 採点不可 ≤ {maxInvalid}',
  'postTraining.candidate.gate.failed':
    '候補はリリースゲートに合格しませんでした。',
  'postTraining.candidate.gate.reason.insufficient_pairs':
    '有効なペアのケースは {paired} 件のみです。{minimum} 件以上必要です。',
  'postTraining.candidate.gate.reason.invalid_ratio':
    '{evaluated} 件中 {invalid} 件（{ratio}）を採点できませんでした。許容上限は {maxRatio} です。',
  'postTraining.candidate.gate.reason.not_better':
    '候補は {c} 件を改善し、{b} 件を悪化させました。改善数が悪化数を上回る必要があります。',
  'postTraining.candidate.gate.reason.not_significant':
    '改善は有意ではありません: McNemar p = {pValue}（{alpha} 未満である必要があります）。',
  'postTraining.candidate.gate.reason.critical_regression':
    '保護されたケースが悪化しました: {count} 件。',
  'postTraining.candidate.gate.reason.critical_incomplete':
    '両方のデプロイで有効な結果がない保護されたケース: {count} 件。',
  'postTraining.evaluation.changed':
    '候補の状態が変更されました。更新して最新の評価を表示してください。',
  'postTraining.evaluation.label.answer_extracted': '回答を抽出',
  'postTraining.evaluation.label.json_valid': '有効な JSON',
  'postTraining.evaluation.label.schema_valid': 'スキーマが一致',
  'postTraining.evaluation.label.fields_correct': '正しいフィールド数',
  'postTraining.evaluation.label.fields_total': '期待されるフィールド数',
  'postTraining.evaluation.label.field_accuracy': 'フィールドの正解率',
  'postTraining.evaluation.label.valid_choices': '有効な選択数',
  'postTraining.evaluation.label.order_consistent': '順序を変えても一致',
  'postTraining.evaluation.label.exact_match': '完全一致',
  'postTraining.evaluation.label.grounded_lookup': '参照データを取得',
  'postTraining.evaluation.label.tool_calls': 'ツール呼び出し数',
  'postTraining.evaluation.label.tool_errors': 'ツールエラー数',
  'postTraining.evaluation.label.requests': 'リクエスト数',
  'postTraining.evaluation.label.prompt_tokens': '入力トークン数',
  'postTraining.evaluation.label.completion_tokens': '出力トークン数',
  'postTraining.evaluation.label.latency_p50_ms': 'レイテンシの中央値',
  'postTraining.evaluation.label.extracted_answer': '抽出された回答',
  'postTraining.evaluation.label.missing_fields': '不足フィールド',
  'postTraining.evaluation.label.unexpected_fields': '余分なフィールド',
  'postTraining.evaluation.label.incorrect_fields': '誤ったフィールド',
  'postTraining.evaluation.label.first_order': '最初の順序',
  'postTraining.evaluation.label.reverse_order': '逆順',
  'postTraining.evaluation.label.stop_reason': '終了理由',
  'postTraining.evaluation.label.answered': '回答済み',
  'postTraining.evaluation.label.no_answer': '最終回答なし',
  'postTraining.evaluation.label.length': 'トークンの上限に到達',
  'postTraining.evaluation.label.call_limit': 'ツール呼び出しの上限に到達',
  'postTraining.evaluation.label.invalid_tool_call': '無効なツール呼び出し',
  'postTraining.evaluation.review': '評価結果を確認',
  'postTraining.evaluation.title': '評価結果',
  'postTraining.evaluation.unavailable':
    'ケース別結果を表示するには両方の評価を完了してください。',
  'postTraining.evaluation.loadFailed': '評価結果を読み込めませんでした。',
  'postTraining.evaluation.criticalRegressions': '重要ケースの悪化 {count} 件',
  'postTraining.evaluation.back': '評価結果に戻る',
  'postTraining.evaluation.summary.method': '評価方法別の結果',
  'postTraining.evaluation.summary.group': 'グループ別の結果',
  'postTraining.evaluation.summaryMetrics': '指標を表示',
  'postTraining.evaluation.cases': 'ホールドアウトケース',
  'postTraining.evaluation.outcomeFilter': '評価ケースを絞り込む',
  'postTraining.evaluation.outcome.all': 'すべてのケース',
  'postTraining.evaluation.outcome.regressed': '悪化',
  'postTraining.evaluation.outcome.improved': '改善',
  'postTraining.evaluation.outcome.failed': '候補の失敗',
  'postTraining.evaluation.sample': 'ケース',
  'postTraining.evaluation.details': '詳細',
  'postTraining.evaluation.empty': '条件に一致するケースがありません。',
  'postTraining.evaluation.method': '評価方法',
  'postTraining.evaluation.group': 'グループ',
  'postTraining.evaluation.baseline': 'ベースライン',
  'postTraining.evaluation.candidate': '候補',
  'postTraining.evaluation.method.text': 'テキスト完全一致',
  'postTraining.evaluation.method.json': 'JSON フィールド',
  'postTraining.evaluation.method.numeric': '数値回答',
  'postTraining.evaluation.method.preference': '選好ペア',
  'postTraining.evaluation.method.tool': 'ツールタスク',
  'postTraining.evaluation.correct': '正解',
  'postTraining.evaluation.incorrect': '不正解',
  'postTraining.evaluation.critical': '重要',
  'postTraining.evaluation.prompt': 'プロンプト',
  'postTraining.evaluation.role.system': 'システム',
  'postTraining.evaluation.role.user': 'ユーザー',
  'postTraining.evaluation.role.assistant': 'アシスタント',
  'postTraining.evaluation.reference': '参照回答',
  'postTraining.evaluation.chosen': '優先回答',
  'postTraining.evaluation.rejected': '代替回答',
  'postTraining.evaluation.caseNumber': 'ケース #{index}',
  'postTraining.evaluation.noOutput': '回答なし',
  'postTraining.evaluation.notScored': '未採点',
  'postTraining.evaluation.error.timeout': 'タイムアウト',
  'postTraining.evaluation.error.request_failed': 'リクエスト失敗',
  'postTraining.evaluation.error.invalid_response': '無効な応答',
  'postTraining.evaluation.latency': 'レイテンシ {value} ms',
  'postTraining.evaluation.toolTrace': 'ツールの実行履歴',
  'postTraining.evaluation.toolRound': 'ラウンド {round} · {tool}',
  'postTraining.dataset.upload.inputFormats':
    '{small} 以下の JSONL、NDJSON、JSON、CSV ファイルはすべて検査されます。それより大きいファイル（分割ごとに最大 {size}）は JSONL である必要があり、ここでは先頭 20 行のみ検査し、残りはサーバーが検証します。',
  'postTraining.dataset.upload.fileTooLarge':
    '各ファイルは {size} 以下にしてください。',
  'postTraining.dataset.upload.largeFileFormat':
    '1 MiB を超えるファイルは、1 行に 1 件の学習データを含む .jsonl または .ndjson である必要があります。',
  'postTraining.dataset.upload.headChecked':
    '先頭 {count} 行は有効です。ファイル全体はアップロード時にサーバーが検証します。',
  'postTraining.dataset.upload.uploading': 'アップロード中…',
  'postTraining.dataset.upload.processing':
    'アップロードが完了しました。サーバーが行を検証しています…',
  'postTraining.dataset.upload.rejected':
    'サーバーがアップロードを拒否しました。',
  'postTraining.dataset.upload.line': '{line} 行目',
  'postTraining.dataset.split.train': '学習',
  'postTraining.dataset.split.validation': '検証',
  'postTraining.dataset.split.evaluation': '評価',
  'postTraining.dataset.version.title': 'バージョン',
  'postTraining.dataset.version.label': 'v{version}',
  'postTraining.dataset.version.latest': '最新',
  'postTraining.dataset.version.previewing': 'プレビュー中',
  'postTraining.dataset.version.column': 'バージョン',
  'postTraining.dataset.version.storage': 'ストレージ',
  'postTraining.dataset.version.storage.inline': 'インライン',
  'postTraining.dataset.version.storage.s3': 'オブジェクトストレージ',
  'postTraining.dataset.version.deleted': '削除済み',
  'postTraining.dataset.version.splits': '分割',
  'postTraining.dataset.version.rows': '{count} 行',
  'postTraining.dataset.version.trainRows': '学習データ {count} 行',
  'postTraining.dataset.version.jobs': 'ジョブ',
  'postTraining.dataset.version.activeJobs':
    '未完了のジョブまたは実行中の評価 {count} 件がこのバージョンを使用しています',
  'postTraining.dataset.version.preview': 'プレビュー',
  'postTraining.dataset.version.delete': 'バージョンを削除',
  'postTraining.dataset.version.type': 'データセットのバージョン',
  'postTraining.dataset.version.deleteTips':
    '完了したジョブはこのバージョンへの参照を保持しますが、再開できなくなります。',
  'postTraining.dataset.version.deleteBlocked':
    'このバージョンはまだ使用中です',
  'postTraining.dataset.version.deleteFailed':
    'バージョンを削除できませんでした。',
  'postTraining.dataset.version.loadFailed':
    'データセットのバージョンを読み込めませんでした。',
  'postTraining.dataset.version.inlineHelp':
    'バージョン管理以前に保存されたデータセットは読み取り専用の v1 として表示されます。',
  'postTraining.dataset.version.upload': '新しいバージョンをアップロード',
  'postTraining.dataset.version.uploadTitle':
    '{name} の新しいバージョンをアップロード',
  'postTraining.dataset.version.uploadFailed':
    'バージョンをアップロードできませんでした。',
  'postTraining.dataset.version.created':
    'バージョン v{version} を作成しました。',
  'postTraining.dataset.delete.type': 'データセット',
  'postTraining.dataset.delete.tips':
    'このデータセットのすべてのバージョンを削除します。完了したジョブは参照を保持しますが、再開できなくなります。',
  'postTraining.dataset.delete.blocked': 'このデータセットはまだ使用中です',
  'postTraining.dataset.delete.failed': 'データセットを削除できませんでした。',
  'postTraining.job.datasetVersion': 'データセットのバージョン',
  'postTraining.job.datasetVersionFailed':
    'バージョンを読み込めませんでした。最新の利用可能なバージョンが使用されます。',
  'postTraining.job.copyVersionUnavailable':
    '元のデータセットのバージョンは利用できなくなりました。最新の利用可能なバージョンを選択しました。',
  'postTraining.outputs.title': 'チェックポイントと成果物',
  'postTraining.outputs.kind': '種類',
  'postTraining.outputs.kind.checkpoint': 'チェックポイント',
  'postTraining.outputs.kind.artifact': '成果物',
  'postTraining.outputs.name': '名前',
  'postTraining.outputs.step': 'ステップ',
  'postTraining.outputs.size': 'サイズ',
  'postTraining.outputs.files': '{count} ファイル',
  'postTraining.outputs.sha256Help': 'ファイルマニフェストのチェックサム。',
  'postTraining.outputs.state.uploading': 'アップロード中',
  'postTraining.outputs.state.ready': '準備完了',
  'postTraining.outputs.current': '現在',
  'postTraining.outputs.currentHelp.checkpoint':
    'ジョブを再開すると、このチェックポイントから続行します。',
  'postTraining.outputs.currentHelp.artifact':
    'ダウンロードとデプロイにはこの成果物が使われます。',
  'postTraining.outputs.time': '更新日時',
  'postTraining.job.resumeSharedCheckpoint':
    'チェックポイントは共有ストレージに保存されています。実行要件を満たし、必要なモデルにアクセスできる別のワーカーでジョブを再開できます。'
};
