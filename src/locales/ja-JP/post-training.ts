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
    '学習済み LoRA アダプターをマウントし、推論ルートを作成します。ローカルのベースモデル、学習クラスター、vLLM バックエンドは固定されています。',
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
  'postTraining.job.maxSteps': '最大ステップ数',
  'postTraining.job.minGpuMemory': 'GPU 1 枚あたりの最小メモリ（GiB）',
  'postTraining.job.minGpuMemoryHelp':
    '空欄にするとモデルとレシピから GPU メモリを見積もります。値を入力すると、その値で割り当てます。',
  'postTraining.job.minGpuMemoryRange':
    '{min} から {max} までの整数を入力してください。',
  'postTraining.job.gpuOptions': 'GPU 設定（詳細）',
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
  'postTraining.opd.advanced': '詳細パラメータ',
  'postTraining.opd.optimizer': '最適化',
  'postTraining.opd.lora': 'LoRA',
  'postTraining.opd.sampling': 'サンプリング',
  'postTraining.opd.loss': '蒸留損失',
  'postTraining.opd.memoryHelp':
    'バッチサイズや生成長を増やすと、GPU メモリの使用量が増加します。',
  'postTraining.opd.range': '設定範囲 {min}～{max}',
  'postTraining.opd.learning_rate': '学習率',
  'postTraining.opd.per_device_train_batch_size': 'GPU あたりのバッチサイズ',
  'postTraining.opd.gradient_accumulation_steps': '勾配累積ステップ数',
  'postTraining.opd.lora_rank': 'LoRA ランク',
  'postTraining.opd.lora_alpha': 'LoRA Alpha',
  'postTraining.opd.max_completion_length': '最大生成トークン数',
  'postTraining.opd.temperature': '温度',
  'postTraining.opd.top_p': 'Top-p',
  'postTraining.opd.beta': '損失係数 β',
  'postTraining.opd.betaHelp':
    '0 は順方向 KL、0.5 は Jensen–Shannon ダイバージェンス、1 は逆方向 KL を使用します。',
  'postTraining.dpo.loss': '選好学習',
  'postTraining.dpo.memoryHelp':
    '各サンプルには 2 つの回答があります。バッチサイズや系列長を増やすと GPU メモリの使用量が増えます。',
  'postTraining.dpo.max_length': '最大系列長',
  'postTraining.dpo.beta': 'DPO β',
  'postTraining.dpo.betaHelp': '参照モデルに対する選好目的の強さを調整します。',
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
    '同じホールドアウトデータで 2 つのデプロイを評価します。公開には {count} 件以上の評価、候補の正解 1 件以上、ベースライン以上のスコアが必要です。 重要なケースで精度が低下すると公開できません。',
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
  'postTraining.evaluation.latency': 'レイテンシ {value} ms',
  'postTraining.evaluation.toolTrace': 'ツールの実行履歴',
  'postTraining.evaluation.toolRound': 'ラウンド {round} · {tool}'
};
