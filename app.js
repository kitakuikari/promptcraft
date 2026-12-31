/* =========================================================
   PromptCraft — Frontend-only Structured Prompt Generator
   Zero external APIs, works offline & via file:// or static host
   ========================================================= */

(() => {
  "use strict";

  // =======================================================
  // 0. おすすめの参考書・ツール（アフィリエイト枠）設定
  // =======================================================
  // ▼ 公開準備ができたら false → true に変更してください
  //   （false の間は画面に一切表示されません）
  const SHOW_AFFILIATE_SECTION = true;

  // ▼ 実際の商品名・ひとこと紹介・アフィリエイトURLに差し替えてください
  //   ※ url が "" や "#" のままの項目は自動で非表示になります
  //   ※ 見た目だけ先に確認したい場合は URL 末尾に ?preview_resources=1 を付けて開いてください
  const AFFILIATE_RESOURCES = [
    {
      tag: "英検対策",
      title: "出る順で最短合格！英検準1級 単熟語EX 第2版",
      description:
        "英検準1級の語彙対策で実際に使った定番の1冊。AIの解説プロンプトと組み合わせると記憶に定着しやすくなります。",
      cta: "楽天ブックスで見る",
      url: "https://rpx.a8.net/svt/ejp?a8mat=4GT7ZM+4RHMA+2HOM+BWGDT&rakuten=y&a8ejpredirect=https%3A%2F%2Fhb.afl.rakuten.co.jp%2Fhgc%2Fg00q0724.2bo11c45.g00q0724.2bo12179%2Fa27010111387_4GT7ZM_4RHMA_2HOM_BWGDT%3Fpc%3Dhttps%253A%252F%252Fitem.rakuten.co.jp%252Fbook%252F17382868%252F%26m%3Dhttp%253A%252F%252Fm.rakuten.co.jp%252Fbook%252Fi%252F20853847%252F%26rafcid%3Dwsc_i_is_a9f492a7-8ef9-40e2-ab89-4bc43a1ee283",
    },
    {
      tag: "現代文",
      title: "現代文キーワード読解［改訂版］",
      description:
        "評論文でよく出る頻出語句とテーマを整理できる定番書。AIに要約や背景知識を聞く前の土台づくりにおすすめです。",
      cta: "楽天ブックスで見る",
      url: "https://rpx.a8.net/svt/ejp?a8mat=4GT7ZM+4RHMA+2HOM+BWGDT&rakuten=y&a8ejpredirect=https%3A%2F%2Fhb.afl.rakuten.co.jp%2Fhgc%2Fg00q0724.2bo11c45.g00q0724.2bo12179%2Fa27010111387_4GT7ZM_4RHMA_2HOM_BWGDT%3Fpc%3Dhttps%253A%252F%252Fitem.rakuten.co.jp%252Fbook%252F14139384%252F%26m%3Dhttp%253A%252F%252Fm.rakuten.co.jp%252Fbook%252Fi%252F17936385%252F%26rafcid%3Dwsc_i_is_a9f492a7-8ef9-40e2-ab89-4bc43a1ee283",
    },
    {
      tag: "AI・言葉",
      title: "生成AIスキルとしての言語学",
      description:
        "「AIにどう言葉で伝えるか」を深掘りできる入門書。プロンプトの精度をもう一段上げたい人にぴったりです。",
      cta: "楽天市場で見る",
      url: "https://rpx.a8.net/svt/ejp?a8mat=4GT7ZM+4RHMA+2HOM+BWGDT&rakuten=y&a8ejpredirect=https%3A%2F%2Fhb.afl.rakuten.co.jp%2Fhgc%2Fg00rd1d4.2bo114c4.g00rd1d4.2bo126fd%2Fa27010111387_4GT7ZM_4RHMA_2HOM_BWGDT%3Fpc%3Dhttps%253A%252F%252Fitem.rakuten.co.jp%252Fbooxstore%252Fbk-476127719x%252F%26m%3Dhttp%253A%252F%252Fm.rakuten.co.jp%252Fbooxstore%252Fi%252F13191438%252F%26rafcid%3Dwsc_i_is_a9f492a7-8ef9-40e2-ab89-4bc43a1ee283",
    },
  ];

  const STORAGE_KEY = "promptcraft_state_v1";

  // -------------------------------------------------------
  // 1. Category, Tone, and Output Format Configurations
  // -------------------------------------------------------

  const TONES = [
    {
      id: "viral",
      label: "バズり狙い",
      desc: "冒頭フック重視・保存や拡散を狙う",
      directive:
        "冒頭1〜2秒（または1行目）で強い興味・違和感を喚起し、思わず最後まで見たくなる・保存・シェアしたくなる構成とキャッチーな言葉選びを徹底してください。"
    },
    {
      id: "clear",
      label: "わかりやすく丁寧",
      desc: "初心者でも迷わない噛み砕いた表現",
      directive:
        "専門用語は中学生〜高校生でも直感的に理解できるよう噛み砕き、具体例を交えながら優しく丁寧なトーンで説明してください。"
    },
    {
      id: "logical",
      label: "論理的",
      desc: "根拠・結論ファーストで納得感重視",
      directive:
        "結論ファースト（PREP法など）を意識し、主張→理由→具体例→まとめの筋道が明確で、納得感と説得力の高い論理的な構成にしてください。"
    },
    {
      id: "friendly",
      label: "親しみやすい",
      desc: "同世代に語りかけるような距離感",
      directive:
        "堅苦しさをなくし、先輩や仲の良い友人が隣でアドバイスしてくれるような、共感性が高く親しみやすい話し言葉・自然な距離感で表現してください。"
    }
  ];

  const CATEGORIES = {
    "short-video": {
      id: "short-video",
      name: "ショート動画台本",
      sub: "YouTubeショート / TikTok",
      heading: "ショート動画台本の設定",
      themePlaceholder:
        "例：高校生がテスト前日にやりがちなNG行動3選と、今すぐできる対策",
      contextLabel: "動画の長さ・ターゲット補足",
      contextPlaceholder:
        "例：45〜60秒、高校生向け、テンポよくツッコミを入れたい",
      examples: [
        "テスト前日に絶対やってはいけないNG行動3選",
        "1日10分で英語の長文が読めるようになる神アプリ活用術",
        "スマホ1台でプロっぽく撮る放課後Vlogのコツ"
      ],
      role:
        "あなたはYouTubeショートおよびTikTokで再生数100万回超えの動画を多数手がける、Z世代・高校生向けショート動画専門の構成作家兼ディレクターです。",
      defaultContext:
        "想定視聴者は高校生〜20代前半。スマホの縦画面でスキマ時間に視聴される前提（長さ目安：45〜60秒）。",
      defaultFormat: "script",
      formats: [
        {
          id: "script",
          label: "台本形式",
          desc: "秒数・セリフ・テロップ・演出付き",
          spec: [
            "以下の項目を含む、そのまま撮影・編集に使える実践的な台本形式で出力してください。",
            "1. 動画タイトル案（クリック・視聴維持を狙った3案）",
            "2. タイムライン台本（0〜3秒：フック / 3〜15秒：問題提起 / 15〜45秒：本題・具体策 / 45〜60秒：まとめ＆保存・コメント誘導）",
            "   - 各シーンごとに【秒数】【セリフ（話し言葉）】【画面テロップ】【映像・カメラ・効果音の演出指示】を明記すること",
            "3. 投稿時のキャプション文＆おすすめハッシュタグ5個"
          ]
        },
        {
          id: "bullets",
          label: "箇条書き",
          desc: "構成の要点とフック案をサクッと整理",
          spec: [
            "撮影前にスマホを見ながらアドリブでも話せるよう、以下の見出しで箇条書き構成を出力してください。",
            "- 冒頭2秒のフック案（切り口の異なる3パターン）",
            "- 本編で伝えるべき核心ポイント（3〜4点・各1〜2行）",
            "- 視聴者が思わずコメントしたくなる締めの問いかけ案",
            "- 画面上で強調すべきパワーワード（テロップ用）"
          ]
        },
        {
          id: "steps",
          label: "ステップ形式",
          desc: "企画→構成→撮影→編集の順でガイド",
          spec: [
            "動画制作が初めての人でも迷わず完成させられるよう、以下のステップ形式で出力してください。",
            "Step 1：動画のゴールとターゲット心理の整理",
            "Step 2：視聴維持率を高めるストーリー構成（起・承・転・結）",
            "Step 3：話す内容のキーフレーズ一覧",
            "Step 4：スマホ撮影時の画角・BGM・テンポ（カット割り）のコツ"
          ]
        }
      ],
      constraints: [
        "冒頭2秒以内で視聴者の指を止める強いフック（疑問・意外性・共感）を必ず入れること。",
        "1文は短くテンポ良くし、声に出して読んだときに噛みにくい自然な話し言葉にすること。",
        "画面テロップは1画面あたり15文字以内を目安にし、視認性を重視すること。",
        "抽象的な精神論ではなく、視聴者が『今日から真似できる』具体的な内容にすること。"
      ]
    },

    "sns-post": {
      id: "sns-post",
      name: "SNS投稿",
      sub: "X / Instagram",
      heading: "SNS投稿の作成設定",
      themePlaceholder:
        "例：部活と勉強を両立するために見直した「放課後2時間のタイムスケジュール」",
      contextLabel: "媒体（X / Instagram）・目的",
      contextPlaceholder:
        "例：Xで保存・リポストを狙いたい / Instagramのカルーセル5枚構成にしたい",
      examples: [
        "部活と勉強を両立する放課後2時間のルーティン",
        "使って本当に良かったiPad無料勉強アプリ5選",
        "クリエイター初心者が最初の1ヶ月で伸びた理由"
      ],
      role:
        "あなたはX（旧Twitter）とInstagramのアルゴリズムとZ世代の共感心理を熟知した、SNSグロースマーケター兼コピーライターです。",
      defaultContext:
        "想定読者は高校生・大学生・若手クリエイター。タイムラインを高速スクロールしている中で目を止め、保存・いいね・シェアにつなげることを目的とします。",
      defaultFormat: "bullets",
      formats: [
        {
          id: "bullets",
          label: "箇条書き",
          desc: "保存されやすいまとめ投稿・複数案",
          spec: [
            "SNSで保存・拡散されやすい構造で、以下の内容を出力してください。",
            "- キャッチーな1行目（フック）のバリエーション3案",
            "- 投稿本文の完成案（X向け140文字版 ＋ 長文/Instagramキャプション版の2パターン）",
            "- 本文の要点を見やすい箇条書き・記号で整理",
            "- エンゲージメントを高める締めのCTA（保存・コメント誘導）とハッシュタグ案"
          ]
        },
        {
          id: "steps",
          label: "ステップ形式",
          desc: "Instagramカルーセル / Xツリー構成",
          spec: [
            "スワイプ型投稿（Instagramカルーセル5〜7枚）またはXの連続ツリー投稿としてそのまま使えるステップ形式で出力してください。",
            "- 1枚目（表紙/1ポスト目）：思わずタップ・スワイプしたくなる強いタイトル＆サブコピー",
            "- 2〜5枚目：ステップごとの見出し・本文（各スライド80文字以内）・図解/ビジュアルのアイデア",
            "- 最終スライド：まとめ＋保存＆フォローを促す一言",
            "- 投稿キャプション文＆ハッシュタグ5〜8個"
          ]
        },
        {
          id: "script",
          label: "台本形式",
          desc: "ストーリーズ・リール・動画投稿向け",
          spec: [
            "InstagramストーリーズやX動画ポストでそのまま使える台本形式で出力してください。",
            "- シーン/スライドごとの【話すセリフ】【画面に載せる文字】【スタンプ/アンケート等の仕掛け】",
            "- フォロワーからDMやリアクションを引き出すインタラクティブな問いかけ",
            "- 投稿後の反応を伸ばすための運用ワンポイントアドバイス"
          ]
        }
      ],
      constraints: [
        "1行目（冒頭20文字前後）で『自分のことだ』と思わせるフックを必ず作ること。",
        "スマホ画面で読みやすいよう、適切な改行と余白（視認性の高いレイアウト）を意識すること。",
        "過度な煽りや嘘・誇張表現は避け、リアルな体験談や具体性のある表現で信頼感を出すこと。",
        "絵文字はやりすぎず、視線誘導のアクセントとしてバランスよく配置すること。"
      ]
    },

    study: {
      id: "study",
      name: "勉強サポート",
      sub: "英検・現代文",
      heading: "勉強サポートの設定",
      themePlaceholder:
        "例：英検2級の英作文（ライティング）で使える構成テンプレートと、環境問題テーマの模範解答",
      contextLabel: "学年・目標レベル・苦手なポイント",
      contextPlaceholder:
        "例：高校2年生、英検2級合格が目標、理由を2つ思いつくのが苦手",
      examples: [
        "英検2級ライティングで高得点を取る型と例文解説",
        "現代文の評論文で「筆者の主張」を見抜く接続詞チェック法",
        "英検準1級の頻出単語を語源・イメージで覚えるコツ"
      ],
      role:
        "あなたは高校生への指導実績が豊富な、英検・大学入試現代文のトッププロ講師です。生徒の『なぜそうなるのか』を腹落ちさせ、本番の得点力に直結する指導を得意としています。",
      defaultContext:
        "学習者は高校生。暗記だけに頼らず、初見の問題でも自力で解ける『考え方・再現性のある解法』を身につけることを目指しています。",
      defaultFormat: "steps",
      formats: [
        {
          id: "steps",
          label: "ステップ形式",
          desc: "基礎→実践→確認問題で段階的に習得",
          spec: [
            "段階的に理解が深まるよう、以下のステップ形式で解説してください。",
            "Step 1：全体像と最重要ポイント（まずこれだけ押さえる結論）",
            "Step 2：具体的な解法・考え方の手順（例文や文章例つき）",
            "Step 3：よくあるミス・ひっかけポイントと回避法",
            "Step 4：理解度チェック用のミニ練習問題（2問）と詳しい解答・解説"
          ]
        },
        {
          id: "bullets",
          label: "箇条書き",
          desc: "テスト直前に見返せる要点まとめノート",
          spec: [
            "ノートやスマホで見返しやすい『最強の要点まとめ』として箇条書き形式で出力してください。",
            "- 核心ルール・公式・重要フレーズ一覧（理由つき）",
            "- そのまま使える具体例・比較表（良い例 vs 悪い例）",
            "- テスト直前の最終チェックリスト（3〜5項目）"
          ]
        },
        {
          id: "script",
          label: "台本形式",
          desc: "先生と高校生の対話形式で楽しく理解",
          spec: [
            "『先生』と『高校生』の掛け合い（対話台本形式）で、疑問をつぶしながらわかりやすく解説してください。",
            "- 高校生がつまずきやすい素朴な疑問を代弁させること",
            "- 先生は具体例や身近なたとえ話を使って納得させること",
            "- 最後に3行で『今日覚えることまとめ』と確認クイズを1問つけること"
          ]
        }
      ],
      constraints: [
        "解答や結論だけでなく『なぜその答えになるのか』の根拠・思考プロセスを必ず明示すること。",
        "英語表現を扱う場合は、日本語訳だけでなくニュアンスや文法上の注意点も補足すること。",
        "現代文を扱う場合は、本文の根拠（対比・因果・言い換えなど）に基づく客観的な読み方を示すこと。",
        "解説の最後に、学習者が次に何を練習すればよいか具体的なアクションを1つ提案すること。"
      ]
    },

    ideation: {
      id: "ideation",
      name: "アイデア出し",
      sub: "企画・ブレスト",
      heading: "アイデア出しの設定",
      themePlaceholder:
        "例：文化祭のクラス出し物で、低予算なのにSNS映えして行列ができる企画アイデア",
      contextLabel: "条件・予算・制約などの補足",
      contextPlaceholder:
        "例：予算1万円以内、準備期間は2週間、みんなが楽しめるものにしたい",
      examples: [
        "低予算でもSNS映えする文化祭のクラス企画アイデア",
        "高校生クリエイターがスマホだけで始められる動画シリーズ企画",
        "勉強のモチベーションが続くオリジナルWebアプリのアイデア"
      ],
      role:
        "あなたはZ世代トレンド・コンテンツ企画・新規プロジェクト立案に精通した、クリエイティブディレクター兼アイデアファシリテーターです。",
      defaultContext:
        "定番のありきたりな案だけで終わらせず、『現実的に実行できる堅実な案』から『思わず二度見するユニークな切り口』まで幅広く提案してほしい。",
      defaultFormat: "bullets",
      formats: [
        {
          id: "bullets",
          label: "箇条書き",
          desc: "切り口の違うアイデアを大量ブレスト",
          spec: [
            "切り口の異なるアイデアを合計10個、以下の3カテゴリに分けて箇条書きで提案してください。",
            "1. 王道・失敗しにくい鉄板アイデア（3案）",
            "2. トレンド・SNS映えを意識した注目アイデア（4案）",
            "3. 発想をずらしたユニーク・変化球アイデア（3案）",
            "※ 各アイデアに【キャッチコピー】【具体的な内容（2行）】【面白くなるひと工夫】を添えてください。"
          ]
        },
        {
          id: "steps",
          label: "ステップ形式",
          desc: "ベスト案の深掘り＆実現ロードマップ",
          spec: [
            "最もポテンシャルの高い企画を3案厳選し、うち1番おすすめの案を実行計画まで落とし込むステップ形式で出力してください。",
            "Step 1：厳選アイデア3案の比較（面白さ・実現しやすさ・独自性）",
            "Step 2：イチオシ案のコンセプト設計（誰に・どんな価値を届けるか）",
            "Step 3：実現までの具体的な進め方（準備→制作→公開/実施の3段階）",
            "Step 4：想定される壁とその解決アイデア"
          ]
        },
        {
          id: "script",
          label: "台本形式",
          desc: "仲間に提案・プレゼンするトーク台本",
          spec: [
            "アイデアをクラスメイトやチームメンバーに提案して『それ面白そう！やろう！』と言わせるためのプレゼン台本形式で出力してください。",
            "- おすすめアイデア3案のピックアップ",
            "- 1分間で魅力が伝わる提案トーク台本（つかみ→アイデア紹介→ワクワクする未来像→最初の一歩）",
            "- 相手から出そうな質問・懸念点へのスマートな切り返し例"
          ]
        }
      ],
      constraints: [
        "抽象的なワードの羅列ではなく、頭の中に具体的なシーンが浮かぶレベルまで具体化すること。",
        "高校生や個人クリエイターでも実現可能なコスト・リソース感を意識すること。",
        "すべての案が似た方向性にならないよう、ターゲット・切り口・形式に明確なバリエーションをつけること。",
        "最後に、アイデアをさらにブラッシュアップするための『追加でAIに聞くとよい質問』を2つ提案すること。"
      ]
    }
  };

  // -------------------------------------------------------
  // 2. Application State
  // -------------------------------------------------------

  const createDefaultDrafts = () => {
    const drafts = {};
    Object.values(CATEGORIES).forEach((cat) => {
      drafts[cat.id] = {
        theme: "",
        context: "",
        tone: cat.id === "study" ? "clear" : cat.id === "short-video" ? "viral" : "friendly",
        format: cat.defaultFormat
      };
    });
    return drafts;
  };

  const loadState = () => {
    const fallback = {
      activeCategory: "short-video",
      drafts: createDefaultDrafts()
    };

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return fallback;

      const activeCategory = CATEGORIES[parsed.activeCategory]
        ? parsed.activeCategory
        : fallback.activeCategory;

      const drafts = createDefaultDrafts();
      Object.keys(drafts).forEach((catId) => {
        const saved = parsed.drafts && parsed.drafts[catId];
        if (!saved) return;
        const cat = CATEGORIES[catId];
        drafts[catId] = {
          theme: typeof saved.theme === "string" ? saved.theme.slice(0, 400) : "",
          context: typeof saved.context === "string" ? saved.context.slice(0, 160) : "",
          tone: TONES.some((t) => t.id === saved.tone) ? saved.tone : drafts[catId].tone,
          format: cat.formats.some((f) => f.id === saved.format)
            ? saved.format
            : cat.defaultFormat
        };
      });

      return { activeCategory, drafts };
    } catch {
      return fallback;
    }
  };

  const saveState = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  };

  const state = loadState();
  let currentPromptText = "";
  let toastTimer = null;
  let copyFeedbackTimer = null;

  // -------------------------------------------------------
  // 3. DOM References
  // -------------------------------------------------------

  const bodyEl = document.body;
  const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
  const workspacePanel = document.getElementById("workspace-panel");
  const categoryHeading = document.getElementById("category-heading");
  const themeInput = document.getElementById("theme-input");
  const themeCount = document.getElementById("theme-count");
  const exampleChips = document.getElementById("example-chips");
  const contextLabel = document.getElementById("context-label");
  const contextInput = document.getElementById("context-input");
  const toneOptionsEl = document.getElementById("tone-options");
  const formatOptionsEl = document.getElementById("format-options");
  const previewSummaryTags = document.getElementById("preview-summary-tags");
  const promptPreview = document.getElementById("prompt-preview");
  const promptCharCount = document.getElementById("prompt-char-count");
  const promptStatus = document.getElementById("prompt-status");
  const resetBtn = document.getElementById("reset-btn");
  const copyBtn = document.getElementById("copy-btn");
  const inlineCopyBtn = document.getElementById("inline-copy-btn");
  const mobileCopyBtn = document.getElementById("mobile-copy-btn");
  const aiShortcutLinks = Array.from(document.querySelectorAll("[data-ai-shortcut]"));
  const resourcesSection = document.getElementById("resources-section");
  const resourcesGrid = document.getElementById("resources-grid");
  const toastEl = document.getElementById("toast");
  const toastMessageEl = document.getElementById("toast-message");

  // -------------------------------------------------------
  // 4. Prompt Generation Engine
  // -------------------------------------------------------

  const buildPrompt = (categoryId, draft) => {
    const category = CATEGORIES[categoryId];
    const tone = TONES.find((t) => t.id === draft.tone) || TONES[0];
    const format =
      category.formats.find((f) => f.id === draft.format) || category.formats[0];

    const trimmedTheme = draft.theme.trim();
    const trimmedContext = draft.context.trim();
    const themeDisplay = trimmedTheme || "【ここにテーマ・お題を入力してください】";

    const contextLines = [
      `- カテゴリ：${category.name}（${category.sub}）`,
      `- テーマ・お題：${themeDisplay}`,
      `- 基本前提：${category.defaultContext}`,
      `- トーン・雰囲気：【${tone.label}】${tone.directive}`
    ];

    if (trimmedContext) {
      contextLines.push(`- ターゲット・追加条件：${trimmedContext}`);
    }

    const formatBlock = format.spec.join("\n");
    const constraintsBlock = category.constraints
      .map((item) => `- ${item}`)
      .join("\n");

    return [
      "# 役割（Role）",
      category.role,
      "",
      "# 前提条件（Context）",
      ...contextLines,
      "",
      `# 出力形式（Output Format：${format.label}）`,
      formatBlock,
      "",
      "# 制約条件・品質基準（Constraints）",
      constraintsBlock,
      "- 出力の前に前提の確認や長い前置きは不要です。すぐ使える本編から出力してください。"
    ].join("\n");
  };

  // Escape HTML safely and highlight structural markdown elements in preview
  const escapeHtml = (str) =>
    str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const renderHighlightedPrompt = (text) => {
    return text
      .split("\n")
      .map((line) => {
        const escaped = escapeHtml(line);
        if (escaped.startsWith("# ")) {
          return `<span class="prompt-heading">${escaped}</span>`;
        }
        const withPlaceholder = escaped.replace(
          /【ここにテーマ・お題を入力してください】/g,
          '<span class="prompt-placeholder">【ここにテーマ・お題を入力してください】</span>'
        );
        if (/^(\s*-\s|\s*\d+\.\s|Step\s\d+：)/.test(line)) {
          return withPlaceholder.replace(
            /^(\s*-\s|\s*\d+\.\s|Step\s\d+：)/,
            '<span class="prompt-bullet">$1</span>'
          );
        }
        return withPlaceholder;
      })
      .join("\n");
  };

  // -------------------------------------------------------
  // 5. Render UI
  // -------------------------------------------------------

  const createOptionButton = ({ id, label, desc, isSelected, groupType }) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `option-btn${isSelected ? " is-selected" : ""}`;
    btn.setAttribute("role", "radio");
    btn.setAttribute("aria-checked", String(isSelected));
    btn.dataset.group = groupType;
    btn.dataset.value = id;

    btn.innerHTML = `
      <span class="option-title-row">
        <span class="option-title">${escapeHtml(label)}</span>
        <span class="option-check" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </span>
      </span>
      <span class="option-desc">${escapeHtml(desc)}</span>
    `;
    return btn;
  };

  const renderCategoryControls = () => {
    const cat = CATEGORIES[state.activeCategory];
    const draft = state.drafts[state.activeCategory];

    // Update theme accent on body & tab states
    bodyEl.dataset.category = cat.id;
    workspacePanel.setAttribute("aria-labelledby", `tab-${cat.id}`);
    tabButtons.forEach((btn) => {
      const active = btn.dataset.category === cat.id;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    // Update headings & inputs
    categoryHeading.textContent = cat.heading;
    themeInput.placeholder = cat.themePlaceholder;
    themeInput.value = draft.theme;
    themeCount.textContent = `${draft.theme.length}文字`;

    contextLabel.textContent = cat.contextLabel;
    contextInput.placeholder = cat.contextPlaceholder;
    contextInput.value = draft.context;

    // Quick example chips
    exampleChips.innerHTML = "";
    cat.examples.forEach((exampleText) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "example-chip";
      chip.textContent = exampleText;
      chip.addEventListener("click", () => {
        state.drafts[state.activeCategory].theme = exampleText;
        themeInput.value = exampleText;
        themeCount.textContent = `${exampleText.length}文字`;
        saveState();
        renderPreview();
        themeInput.focus();
      });
      exampleChips.appendChild(chip);
    });

    // Tone options
    toneOptionsEl.innerHTML = "";
    TONES.forEach((tone) => {
      const btn = createOptionButton({
        id: tone.id,
        label: tone.label,
        desc: tone.desc,
        isSelected: draft.tone === tone.id,
        groupType: "tone"
      });
      toneOptionsEl.appendChild(btn);
    });

    // Format options
    formatOptionsEl.innerHTML = "";
    cat.formats.forEach((fmt) => {
      const btn = createOptionButton({
        id: fmt.id,
        label: fmt.label,
        desc: fmt.desc,
        isSelected: draft.format === fmt.id,
        groupType: "format"
      });
      formatOptionsEl.appendChild(btn);
    });

    renderPreview();
  };

  const renderPreview = () => {
    const cat = CATEGORIES[state.activeCategory];
    const draft = state.drafts[state.activeCategory];
    const tone = TONES.find((t) => t.id === draft.tone) || TONES[0];
    const format =
      cat.formats.find((f) => f.id === draft.format) || cat.formats[0];

    currentPromptText = buildPrompt(state.activeCategory, draft);
    promptPreview.innerHTML = renderHighlightedPrompt(currentPromptText);
    promptCharCount.textContent = `${currentPromptText.length}文字`;
    promptStatus.textContent = draft.theme.trim() ? "準備OK" : "テーマ入力待ち";

    previewSummaryTags.innerHTML = `
      <span class="summary-tag">カテゴリ：<strong>${escapeHtml(cat.name)}</strong></span>
      <span class="summary-tag">トーン：<strong>${escapeHtml(tone.label)}</strong></span>
      <span class="summary-tag">形式：<strong>${escapeHtml(format.label)}</strong></span>
    `;
  };

  // -------------------------------------------------------
  // 6. Clipboard Copy & Toast Notification
  // -------------------------------------------------------

  const copyWithExecCommand = (text) => {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "0";
    textarea.style.left = "0";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";
    document.body.appendChild(textarea);

    const activeEl = document.activeElement;
    textarea.focus({ preventScroll: true });
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);

    let success = false;
    try {
      success = document.execCommand("copy");
    } catch {
      success = false;
    }

    document.body.removeChild(textarea);
    if (activeEl && typeof activeEl.focus === "function") {
      activeEl.focus({ preventScroll: true });
    }
    return success;
  };

  const copyToClipboard = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fallback below
      }
    }
    return copyWithExecCommand(text);
  };

  const showToast = (message) => {
    toastMessageEl.textContent = message;
    toastEl.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2600);
  };

  const triggerCopyFeedback = (hasTheme, openedAiName = "") => {
    const primaryButtons = [copyBtn, mobileCopyBtn];
    primaryButtons.forEach((btn) => {
      if (!btn) return;
      btn.classList.add("is-copied");
      const textSpan = btn.querySelector(".copy-btn-text");
      if (textSpan) {
        textSpan.dataset.original = textSpan.dataset.original || textSpan.textContent;
        textSpan.textContent = "コピーしました！";
      }
    });

    if (inlineCopyBtn) {
      const span = inlineCopyBtn.querySelector("span");
      if (span) span.textContent = "コピー済";
    }

    if (openedAiName) {
      showToast(`コピーしました！${openedAiName} を新しいタブで開いています`);
    } else {
      showToast(
        hasTheme
          ? "コピーしました！そのままAIに貼り付けて使えます"
          : "コピーしました！（【テーマ】欄を書き換えて使えます）"
      );
    }

    if (copyFeedbackTimer) clearTimeout(copyFeedbackTimer);
    copyFeedbackTimer = setTimeout(() => {
      primaryButtons.forEach((btn) => {
        if (!btn) return;
        btn.classList.remove("is-copied");
        const textSpan = btn.querySelector(".copy-btn-text");
        if (textSpan && textSpan.dataset.original) {
          textSpan.textContent = textSpan.dataset.original;
        }
      });
      if (inlineCopyBtn) {
        const span = inlineCopyBtn.querySelector("span");
        if (span) span.textContent = "コピー";
      }
    }, 1800);
  };

  const handleCopy = async (openedAiName = "") => {
    const ok = await copyToClipboard(currentPromptText);
    if (ok) {
      const hasTheme = Boolean(state.drafts[state.activeCategory].theme.trim());
      triggerCopyFeedback(hasTheme, openedAiName);
    } else {
      showToast("コピーに失敗しました。プレビュー欄から手動で選択してください");
    }
  };

  // -------------------------------------------------------
  // 7. Event Listeners
  // -------------------------------------------------------

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextCategory = btn.dataset.category;
      if (!CATEGORIES[nextCategory] || nextCategory === state.activeCategory) return;
      state.activeCategory = nextCategory;
      saveState();
      renderCategoryControls();
    });
  });

  themeInput.addEventListener("input", (e) => {
    const val = e.target.value;
    state.drafts[state.activeCategory].theme = val;
    themeCount.textContent = `${val.length}文字`;
    saveState();
    renderPreview();
  });

  contextInput.addEventListener("input", (e) => {
    state.drafts[state.activeCategory].context = e.target.value;
    saveState();
    renderPreview();
  });

  const handleOptionClick = (e) => {
    const btn = e.target.closest(".option-btn");
    if (!btn) return;
    const { group, value } = btn.dataset;
    const draft = state.drafts[state.activeCategory];
    if (draft[group] === value) return;

    draft[group] = value;
    saveState();

    const container = group === "tone" ? toneOptionsEl : formatOptionsEl;
    container.querySelectorAll(".option-btn").forEach((item) => {
      const selected = item.dataset.value === value;
      item.classList.toggle("is-selected", selected);
      item.setAttribute("aria-checked", String(selected));
    });

    renderPreview();
  };

  toneOptionsEl.addEventListener("click", handleOptionClick);
  formatOptionsEl.addEventListener("click", handleOptionClick);

  resetBtn.addEventListener("click", () => {
    const cat = CATEGORIES[state.activeCategory];
    state.drafts[state.activeCategory] = {
      theme: "",
      context: "",
      tone: cat.id === "study" ? "clear" : cat.id === "short-video" ? "viral" : "friendly",
      format: cat.defaultFormat
    };
    saveState();
    renderCategoryControls();
    showToast("現在のカテゴリ入力をリセットしました");
  });

  copyBtn.addEventListener("click", () => handleCopy());
  inlineCopyBtn.addEventListener("click", () => handleCopy());
  mobileCopyBtn.addEventListener("click", () => handleCopy());

  aiShortcutLinks.forEach((link) => {
    link.addEventListener("click", async () => {
      const aiName = link.dataset.aiShortcut || "AI";
      // Copy synchronously before the browser switches focus to the new tab
      let ok = copyWithExecCommand(currentPromptText);
      if (!ok) {
        ok = await copyToClipboard(currentPromptText);
      }
      if (ok) {
        const hasTheme = Boolean(state.drafts[state.activeCategory].theme.trim());
        triggerCopyFeedback(hasTheme, aiName);
      } else {
        showToast("コピーに失敗しました。プレビュー欄から手動で選択してください");
      }
    });
  });

  // -------------------------------------------------------
  // 8. Recommended Resources Section (Affiliate Template)
  // -------------------------------------------------------

  const isValidResourceUrl = (url) => {
    if (typeof url !== "string") return false;
    const trimmed = url.trim();
    return trimmed !== "" && trimmed !== "#";
  };

  const renderAffiliateResources = () => {
    if (!resourcesSection || !resourcesGrid) return;

    const isPreviewMode =
      new URLSearchParams(window.location.search).get("preview_resources") === "1";

    if (!SHOW_AFFILIATE_SECTION && !isPreviewMode) {
      resourcesSection.hidden = true;
      return;
    }

    const itemsToShow = isPreviewMode
      ? AFFILIATE_RESOURCES
      : AFFILIATE_RESOURCES.filter((item) => isValidResourceUrl(item.url));

    if (itemsToShow.length === 0) {
      resourcesSection.hidden = true;
      return;
    }

    resourcesGrid.innerHTML = "";
    itemsToShow.forEach((item) => {
      const hasRealUrl = isValidResourceUrl(item.url);
      const card = document.createElement("a");
      card.className = "resource-card";
      card.href = hasRealUrl ? item.url.trim() : "#";
      card.target = "_blank";
      card.rel = "noopener noreferrer sponsored";

      if (!hasRealUrl) {
        card.addEventListener("click", (e) => {
          e.preventDefault();
          showToast("ダミー枠です（app.js の URL を差し替えると有効になります）");
        });
      }

      card.innerHTML = `
        <div class="resource-card-body">
          <span class="resource-tag">${escapeHtml(item.tag || "おすすめ")}</span>
          <h3 class="resource-name">${escapeHtml(item.title || "")}</h3>
          <p class="resource-desc">${escapeHtml(item.description || "")}</p>
        </div>
        <span class="resource-cta">
          <span>${escapeHtml(item.cta || "詳細を見る")}</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
        </span>
      `;
      resourcesGrid.appendChild(card);
    });

    resourcesSection.hidden = false;
  };

  // -------------------------------------------------------
  // 9. Initial Render
  // -------------------------------------------------------

  renderCategoryControls();
  renderAffiliateResources();
})();
