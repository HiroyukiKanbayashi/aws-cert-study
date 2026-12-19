import type { ExamDomain, StudyQuestion } from "../../shared/quizTypes";

export const SAA_C03_DOMAINS: ExamDomain[] = [
  {
    id: "d1",
    code: "Domain 1",
    name: "セキュアなアーキテクチャの設計",
    shortName: "セキュア設計",
    weightPercent: 30,
  },
  {
    id: "d2",
    code: "Domain 2",
    name: "弾力性に優れたアーキテクチャの設計",
    shortName: "弾力性設計",
    weightPercent: 26,
  },
  {
    id: "d3",
    code: "Domain 3",
    name: "高パフォーマンスなアーキテクチャの設計",
    shortName: "高パフォーマンス",
    weightPercent: 24,
  },
  {
    id: "d4",
    code: "Domain 4",
    name: "コストを最適化したアーキテクチャの設計",
    shortName: "コスト最適化",
    weightPercent: 20,
  },
];

export const SAA_C03_QUESTIONS: StudyQuestion[] = [
  // =========================================================
  // Domain 1: セキュアなアーキテクチャの設計 (5問)
  // =========================================================
  {
    id: "saa-d1-01",
    examCode: "SAA-C03",
    domainId: "d1",
    title: "サードパーティへの安全なクロスアカウントアクセス",
    type: "single",
    selectCount: 1,
    scenario:
      "ある企業は、外部のセキュリティ監査パートナーに対して、自社 AWS アカウント内の Amazon S3 バケットにある監査ログへの読み取り専用アクセスを付与する必要があります。監査パートナーは独自の AWS アカウントを運用しています。長期的な認証情報の発行を避け、最小権限かつ「混乱した使節（Confused Deputy）」問題を防止する最も安全な方法はどれですか。",
    options: [
      {
        id: "A",
        text: "監査パートナー専用の IAM ユーザーを作成し、S3 読み取り専用ポリシーをアタッチしてアクセスキーを安全なチャネルで共有する。",
        explanation:
          "IAM ユーザーのアクセスキーは長期的な認証情報であり、漏洩リスクやローテーション運用の負荷が高いため、クロスアカウントアクセスのベストプラクティスではありません。",
      },
      {
        id: "B",
        text: "S3 読み取り専用権限を持つ IAM ロールを作成し、信頼ポリシーでパートナーの AWS アカウントと一意の ExternalId（外部 ID）を指定する。",
        explanation:
          "正解です。IAM ロールによる一時認証情報（STS AssumeRole）を使用し、信頼ポリシーに ExternalId 条件を追加することで、サードパーティ経由の混乱した使節（Confused Deputy）問題も防止できます。",
      },
      {
        id: "C",
        text: "S3 バケットポリシーで Principal に \"*\" を設定し、Condition にパートナーのオフィス IP アドレス範囲のみを許可する。",
        explanation:
          "Principal に \"*\" を指定して IP 制限だけに頼る構成は、同一 IP からの意図しないアクセスや IP 変更時の運用リスクがあり、AWS アカウント間の安全な認証・認可としては不適切です。",
      },
      {
        id: "D",
        text: "AWS Cognito ID プールを作成し、未認証ロールに S3 の読み取り権限を付与してパートナーへエンドポイントを共有する。",
        explanation:
          "Cognito ID プールは主にモバイル／Web アプリのエンドユーザー向け認証基盤であり、AWS アカウント間のクロスアカウント権限委譲の用途には適しません。",
      },
    ],
    correctOptionIds: ["B"],
    summary:
      "異なる AWS アカウント間でのリソースアクセスには、長期認証情報（アクセスキー）ではなく IAM ロール（STS による一時認証情報）を使用するのが原則です。さらに、外部のサードパーティアカウントに権限を委譲する場合は、信頼ポリシーに `sts:ExternalId` 条件を設定することで「混乱した使節（Confused Deputy）」問題を確実に防げます。",
    keyTakeaway:
      "クロスアカウントアクセス = IAM ロール（STS）。外部サードパーティ相手なら信頼ポリシーに ExternalId を必ず組み合わせる。",
    services: ["IAM", "AWS STS", "Amazon S3"],
  },
  {
    id: "saa-d1-02",
    examCode: "SAA-C03",
    domainId: "d1",
    title: "プライベートサブネットから S3 への閉域アクセス制限",
    type: "single",
    selectCount: 1,
    scenario:
      "金融系システムが VPC 内のプライベートサブネット上の EC2 インスタンスで稼働しています。このアプリケーションは Amazon S3 バケットに機密データを保存しますが、コンプライアンス要件によりトラフィックはパブリックインターネットを一切経由してはならず、さらに特定の VPC からのアクセス以外はすべて拒否する必要があります。最適な構成はどれですか。",
    options: [
      {
        id: "A",
        text: "パブリックサブネットに NAT Gateway を配置し、S3 バケットポリシーで NAT Gateway の Elastic IP 以外からのアクセスを拒否する。",
        explanation:
          "NAT Gateway 経由の通信はパブリックインターネット（AWS ネットワーク外縁のパブリック経路）に出るため、インターネット非経由という要件に反します。また NAT のデータ処理料金も発生します。",
      },
      {
        id: "B",
        text: "S3 用のゲートウェイ型 VPC エンドポイントを作成してプライベートサブネットのルートテーブルに関連付け、S3 バケットポリシーで aws:sourceVpce 条件に一致しないアクセスを拒否する。",
        explanation:
          "正解です。ゲートウェイ型 VPC エンドポイントにより通信は完全に AWS プライベートネットワーク内に閉じ、バケットポリシーの Deny + StringNotEquals(aws:sourceVpce) で指定エンドポイント以外からのアクセスを確実に遮断できます。",
      },
      {
        id: "C",
        text: "VPC ピアリングを S3 のマネージド VPC との間に作成し、セキュリティグループでインバウンド通信を制限する。",
        explanation:
          "Amazon S3 は VPC 外部のリージョナルサービスであり、S3 と直接 VPC ピアリングを張ることはできません。",
      },
      {
        id: "D",
        text: "S3 用のインターフェイス型 VPC エンドポイントを作成し、EC2 のセキュリティグループのみでアクセス制御を行う。",
        explanation:
          "セキュリティグループは EC2 側の通信制御であり、バケット自体への外部からのアクセスを拒否できません。また、VPC 内からの閉域アクセスだけであればゲートウェイ型の方が無料でシンプルです。",
      },
    ],
    correctOptionIds: ["B"],
    summary:
      "プライベートサブネットから Amazon S3 へインターネットを経由せずアクセスするには、ゲートウェイ型 VPC エンドポイント（Gateway Endpoint）をルートテーブルに追加します。さらに「特定の VPC 以外からのアクセス拒否」という要件を満たすには、S3 バケットポリシーに `Deny` ステートメントと `StringNotEquals` 条件（`aws:sourceVpce` または `aws:sourceVpc`）を設定します。",
    keyTakeaway:
      "VPC → S3 閉域接続は「Gateway VPC Endpoint（無料）」＋「バケットポリシーの Deny + aws:sourceVpce」が鉄板パターン。",
    services: ["Amazon VPC", "VPC Endpoint", "Amazon S3"],
  },
  {
    id: "saa-d1-03",
    examCode: "SAA-C03",
    domainId: "d1",
    title: "RDS データベース認証情報の安全な管理と自動ローテーション",
    type: "single",
    selectCount: 1,
    scenario:
      "Web アプリケーションが Amazon EC2 上で動作し、Amazon RDS for PostgreSQL に接続しています。セキュリティ監査の結果、アプリケーション設定ファイルにデータベースパスワードがハードコードされている点が指摘されました。認証情報を暗号化して保管し、運用負荷を最小限に抑えながら 30 日ごとにパスワードを自動ローテーションする最適なサービスはどれですか。",
    options: [
      {
        id: "A",
        text: "AWS Systems Manager Parameter Store の標準パラメータ（String）に保存し、EC2 の cron ジョブで 30 日ごとに更新する。",
        explanation:
          "標準の String パラメータは暗号化されません（SecureString が必要）。また、Parameter Store には RDS パスワードの組み込み自動ローテーション機能がなく、cron 運用は負荷が高くなります。",
      },
      {
        id: "B",
        text: "AWS Secrets Manager に認証情報を保存し、RDS 向けの組み込み自動ローテーション機能を 30 日間隔で有効にする。",
        explanation:
          "正解です。AWS Secrets Manager は KMS による暗号化保管に加え、Amazon RDS（PostgreSQL 含む）に対するマネージドな自動ローテーション機能を標準提供しており、最小の運用負荷で要件を満たせます。",
      },
      {
        id: "C",
        text: "パスワードを AWS KMS で暗号化したファイルを Amazon S3 に保存し、EventBridge で毎月通知を送って管理者が手動更新する。",
        explanation:
          "手動更新では自動ローテーションの要件を満たさず、運用負荷とヒューマンエラーのリスクが高まります。",
      },
      {
        id: "D",
        text: "EC2 のユーザーデータに環境変数としてデータベースパスワードを記述し、AMI を毎月再作成する。",
        explanation:
          "ユーザーデータや AMI に認証情報を埋め込むのはアンチパターンであり、平文露出やローテーション困難の原因になります。",
      },
    ],
    correctOptionIds: ["B"],
    summary:
      "AWS Secrets Manager はデータベース認証情報や API キーなどの機密情報を KMS で暗号化管理でき、Amazon RDS・Amazon Redshift・Amazon DocumentDB とのネイティブな自動ローテーション統合を備えています。Parameter Store（SecureString）との最大の違いは「組み込みの自動ローテーション機能」の有無です。",
    keyTakeaway:
      "「RDS 認証情報」＋「自動ローテーション」＋「運用負荷最小」のキーワードが出たら AWS Secrets Manager 一択。",
    services: ["AWS Secrets Manager", "Amazon RDS", "AWS KMS"],
  },
  {
    id: "saa-d1-04",
    examCode: "SAA-C03",
    domainId: "d1",
    title: "CloudFront 経由のみに限定した S3 静的コンテンツ配信",
    type: "single",
    selectCount: 1,
    scenario:
      "ある企業は Amazon S3 に静的アセットを保存し、Amazon CloudFront を通じて世界中のユーザーに配信しています。ユーザーが S3 の直接 URL を推測してアクセスすることを防ぎ、すべてのリクエストが必ず CloudFront 経由になるよう強制したいと考えています。さらに、S3 側では SSE-KMS によるサーバーサイド暗号化も使用しています。最も推奨される構成はどれですか。",
    options: [
      {
        id: "A",
        text: "S3 バケットの静的ウェブサイトホスティングを有効にし、パブリック読み取りポリシーを設定した上で CloudFront のカスタムオリジンとして登録する。",
        explanation:
          "パブリック読み取りを許可すると、S3 の直接 URL から誰でもアクセスできてしまい要件を満たせません。",
      },
      {
        id: "B",
        text: "CloudFront の Origin Access Control（OAC）を作成してディストリビューションに関連付け、S3 バケットポリシーと KMS キーポリシーで該当 CloudFront ディストリビューションからのアクセスのみを許可する。",
        explanation:
          "正解です。OAC は従来の OAI の後継となる推奨機能であり、SSE-KMS で暗号化された S3 バケットにも対応しています。バケットを非公開のまま CloudFront 経由のみに制限できます。",
      },
      {
        id: "C",
        text: "CloudFront のレガシー機能である Origin Access Identity（OAI）を使用し、S3 バケットで SSE-KMS を有効化する。",
        explanation:
          "従来の OAI は SSE-KMS で暗号化された S3 オブジェクトへのアクセスをサポートしていません。SSE-KMS と併用する場合は OAC を使用する必要があります。",
      },
      {
        id: "D",
        text: "S3 署名付き URL（Presigned URL）をすべてのアセットに対して発行し、CloudFront のオリジン設定に埋め込む。",
        explanation:
          "署名付き URL には有効期限があるため、CloudFront のオリジンアクセス制御として運用する仕組みではありません。",
      },
    ],
    correctOptionIds: ["B"],
    summary:
      "Amazon CloudFront から非公開の Amazon S3 バケットへ安全にアクセスさせる場合、現在の推奨方式は Origin Access Control（OAC）です。OAC は AWS 署名バージョン 4（SigV4）を利用するため、旧方式の OAI では非対応だった SSE-KMS 暗号化バケットにも完全対応しています。",
    keyTakeaway:
      "CloudFront → 非公開 S3 のアクセス制御は OAC（Origin Access Control）。特に SSE-KMS 併用時は OAI ではなく OAC が必須。",
    services: ["Amazon CloudFront", "Amazon S3", "AWS KMS"],
  },
  {
    id: "saa-d1-05",
    examCode: "SAA-C03",
    domainId: "d1",
    title: "マルチアカウント環境におけるリージョン利用制限",
    type: "single",
    selectCount: 1,
    scenario:
      "ある企業は AWS Organizations を利用して 30 以上の開発用・検証用 AWS アカウントを管理しています。データレジデンシー規制により、各アカウントの管理者権限（AdministratorAccess）を持つ開発者であっても、東京リージョン（ap-northeast-1）と大阪リージョン（ap-northeast-3）以外ではリソースを作成できないように強制する必要があります。最も効率的な方法はどれですか。",
    options: [
      {
        id: "A",
        text: "全アカウントのすべての IAM ユーザーおよび IAM ロールに、リージョンを制限する IAM ポリシーを手動でアタッチする。",
        explanation:
          "30 以上のアカウントで個別管理するのは運用負荷が高く、新規ロール作成時の適用漏れや、管理者権限ユーザーによるポリシー解除を防げません。",
      },
      {
        id: "B",
        text: "AWS Organizations で aws:RequestedRegion 条件を用いたサービスコントロールポリシー（SCP）を作成し、対象の組織単位（OU）にアタッチする。",
        explanation:
          "正解です。SCP はアカウント内の IAM ユーザーや管理者ロール（ルートユーザー含む）が実行できる最大権限（ガードレール）を定義するため、AdministratorAccess を持つ開発者でも指定外リージョンでの操作を確実にブロックできます。",
      },
      {
        id: "C",
        text: "AWS Config ルールを全アカウントにデプロイし、許可外リージョンにリソースが作成されたら SNS で管理者に通知する。",
        explanation:
          "AWS Config は作成後の検知（発見的統制）であり、リソース作成そのものを事前に防止する（予防的統制）要件を満たせません。",
      },
      {
        id: "D",
        text: "AWS CloudTrail で全リージョンの証跡を有効にし、許可外リージョンの API コールを Amazon GuardDuty でブロックする。",
        explanation:
          "CloudTrail も GuardDuty も監視・脅威検知サービスであり、API 実行を事前に拒否する機能は持っていません。",
      },
    ],
    correctOptionIds: ["B"],
    summary:
      "AWS Organizations のサービスコントロールポリシー（SCP）は、メンバーアカウント全体の権限上限（予防的ガードレール）を一元適用できます。`aws:RequestedRegion` 条件キーで許可リージョン以外を `Deny` することで、アカウント内の管理者であっても制限を回避できなくなります（なお、IAM などのグローバルサービスを除外する `NotAction` の考慮も実務では重要です）。",
    keyTakeaway:
      "マルチアカウントの「管理者でも回避できない予防的統制（リージョン制限・サービス禁止）」= AWS Organizations + SCP。",
    services: ["AWS Organizations", "SCP", "IAM"],
  },

  // =========================================================
  // Domain 2: 弾力性に優れたアーキテクチャの設計 (5問)
  // =========================================================
  {
    id: "saa-d2-01",
    examCode: "SAA-C03",
    domainId: "d2",
    title: "注文処理のスパイク吸収と疎結合アーキテクチャ",
    type: "single",
    selectCount: 1,
    scenario:
      "EC サイトの注文処理システムでは、Web フロントエンドが直接バックエンドの EC2 インスタンス群に同期 API リクエストを送信して請求処理を行っています。大規模セール時にリクエストが通常の 20 倍に急増すると、バックエンドが過負荷でタイムアウトし、注文データが失われてしまいます。注文データの欠損を防ぎつつ、負荷に応じてバックエンドを自動スケールさせる最適なアーキテクチャはどれですか。",
    options: [
      {
        id: "A",
        text: "フロントエンドとバックエンドの間に Amazon SQS キューを配置し、バックエンドの EC2 Auto Scaling グループがキューのメッセージ数（ApproximateNumberOfMessagesVisible）に応じてスケールアウトするよう構成する。",
        explanation:
          "正解です。Amazon SQS をバッファとして挟むことでコンポーネントを疎結合化でき、スパイク時でも注文メッセージを確実に保持し、バックエンドはキュー深度に応じて安全にスケール処理できます。",
      },
      {
        id: "B",
        text: "フロントエンドとバックエンドの間に Application Load Balancer（ALB）を配置し、アイドルタイムアウトを最大値に延長する。",
        explanation:
          "ALB だけでは同期処理のタイムアウトやバックエンド処理能力超過時のデータ欠損リスクを根本的に解決できません。",
      },
      {
        id: "C",
        text: "バックエンド EC2 のインスタンスタイプを最大サイズにスケールアップし、常時 20 倍のキャパシティをプロビジョニングする。",
        explanation:
          "常時ピーク時の 20 倍を確保する構成は弾力性に欠け、コスト効率も極めて悪くなります。",
      },
      {
        id: "D",
        text: "フロントエンドから Amazon SNS トピックに発行し、バックエンド EC2 の HTTP エンドポイントへ直接プッシュ配信する。",
        explanation:
          "SNS から HTTP への直接プッシュでは、バックエンドが過負荷でダウンした際にメッセージが保持されず再処理の制御が難しくなります。バッファリングには SQS が適しています。",
      },
    ],
    correctOptionIds: ["A"],
    summary:
      "突発的なトラフィックスパイクからバックエンドを保護しデータ欠損を防ぐには、Amazon SQS による非同期・疎結合アーキテクチャが最適です。SQS キューの可視メッセージ数（またはバックログ／インスタンス指標）を CloudWatch メトリクスとして Auto Scaling グループのスケーリングポリシーに連動させることで、弾力的な処理が実現します。",
    keyTakeaway:
      "スパイク吸収・データ欠損防止・疎結合 = Amazon SQS + Auto Scaling（キュー深度ベースのターゲット追跡）。",
    services: ["Amazon SQS", "EC2 Auto Scaling", "Amazon CloudWatch"],
  },
  {
    id: "saa-d2-02",
    examCode: "SAA-C03",
    domainId: "d2",
    title: "Amazon RDS の自動フェイルオーバーと高可用性設計",
    type: "single",
    selectCount: 1,
    scenario:
      "基幹業務アプリケーションが単一のアベイラビリティゾーン（AZ）に配置された Amazon RDS for MySQL インスタンスを使用しています。AZ 障害が発生した場合でも、データ損失をゼロ（RPO = 0）に保ち、アプリケーション側の接続文字列を変更せずに数分以内で自動的にデータベースを復旧できるようにする必要があります。最適な対応はどれですか。",
    options: [
      {
        id: "A",
        text: "別 AZ に RDS リードレプリカを作成し、障害発生時にリードレプリカを昇格させる。",
        explanation:
          "リードレプリカは非同期レプリケーションのため障害時にデータ損失（RPO > 0）が発生し得ます。また昇格は手動操作が必要であり、エンドポイントも変わるため要件を満たしません。",
      },
      {
        id: "B",
        text: "RDS インスタンスをマルチ AZ（Multi-AZ）配置に変更する。",
        explanation:
          "正解です。Multi-AZ 配置では別 AZ にスタンバイインスタンスが作成され同期レプリケーションが行われます。AZ 障害時には自動的にスタンバイへフェイルオーバーし、DNS レコードが自動更新されるため接続文字列の変更も不要です。",
      },
      {
        id: "C",
        text: "RDS の自動バックアップ保持期間を 35 日に設定し、障害時に最新スナップショットから復元する。",
        explanation:
          "スナップショットからの復元は手動かつ数十分以上かかる場合があり、自動フェイルオーバーと短時間復旧の要件を満たせません。",
      },
      {
        id: "D",
        text: "RDS Proxy をデータベースの前に配置する。",
        explanation:
          "RDS Proxy はコネクションプーリングやフェイルオーバー時間の短縮に有効ですが、単一 AZ の RDS 自体に冗長性や同期レプリケーションを追加するものではありません。",
      },
    ],
    correctOptionIds: ["B"],
    summary:
      "SAA-C03 では「RDS Multi-AZ」と「RDS リードレプリカ」の役割の違いが頻出です。Multi-AZ は**同期レプリケーション・自動フェイルオーバー・DNS 名不変**による「高可用性（DR/HA）」目的、リードレプリカは**非同期レプリケーション**による「読み取りスケールアウト」目的と明確に区別しましょう。",
    keyTakeaway:
      "高可用性・同期レプリケーション・自動フェイルオーバー = RDS Multi-AZ。読み取り負荷分散 = リードレプリカ。",
    services: ["Amazon RDS", "Multi-AZ"],
  },
  {
    id: "saa-d2-03",
    examCode: "SAA-C03",
    domainId: "d2",
    title: "マルチリージョン構成における自動フェイルオーバー",
    type: "single",
    selectCount: 1,
    scenario:
      "ある企業は東京リージョン（ap-northeast-1）をプライマリ、シンガポールリージョン（ap-southeast-1）をセカンダリ（ウォームスタンバイ）として Web アプリケーションを運用しています。通常時はすべてのトラフィックを東京リージョンの ALB へルーティングし、東京リージョンが応答不能になった場合のみ自動的にシンガポールリージョンの ALB へ切り替える必要があります。Amazon Route 53 で設定すべきルーティングポリシーはどれですか。",
    options: [
      {
        id: "A",
        text: "レイテンシールーティングポリシーを設定し、両リージョンの ALB を登録する。",
        explanation:
          "レイテンシールーティングはユーザーに最も近いリージョンへ振り分けるアクティブ-アクティブ構成向けであり、通常時にすべてを東京リージョンへ向ける要件に合いません。",
      },
      {
        id: "B",
        text: "フェイルオーバールーティングポリシーを設定し、東京リージョンの ALB をプライマリ（ヘルスチェック有効）、シンガポールリージョンの ALB をセカンダリとして登録する。",
        explanation:
          "正解です。アクティブ-パッシブ構成では、フェイルオーバールーティングポリシーと Route 53 ヘルスチェック（または ALB のターゲットヘルス評価）を組み合わせることで、プライマリ障害時のみ自動切り替えできます。",
      },
      {
        id: "C",
        text: "加重ルーティングポリシーを設定し、東京に 100、シンガポールに 0 を割り当てる。",
        explanation:
          "重み 0 のレコードにはトラフィックが一切ルーティングされず、プライマリ障害時の自動フェイルオーバーとしても機能しません。",
      },
      {
        id: "D",
        text: "複数値回答ルーティングポリシーを設定し、両方の ALB を登録する。",
        explanation:
          "複数値回答ルーティングは最大 8 件の正常なレコードをランダムに返す仕組みであり、アクティブ-パッシブの優先制御はできません。",
      },
    ],
    correctOptionIds: ["B"],
    summary:
      "通常時はプライマリリージョンのみにトラフィックを送り、障害時だけセカンダリへ切り替えるアクティブ-パッシブ構成では、Amazon Route 53 の**フェイルオーバールーティングポリシー**を使用します。プライマリレコードにヘルスチェック（またはエイリアスレコードの `Evaluate Target Health`）を有効にすることで、自動フェイルオーバーが機能します。",
    keyTakeaway:
      "アクティブ-パッシブの DR 構成 = Route 53 フェイルオーバールーティング ＋ ヘルスチェック。",
    services: ["Amazon Route 53", "Elastic Load Balancing"],
  },
  {
    id: "saa-d2-04",
    examCode: "SAA-C03",
    domainId: "d2",
    title: "ステートレス Web 層におけるセッション情報の永続化",
    type: "single",
    selectCount: 1,
    scenario:
      "Auto Scaling グループ内の複数台の EC2 インスタンスで PHP 製の Web アプリケーションが動作しています。現在、ユーザーのログインセッションは各 EC2 インスタンスのローカルディスクに保存されているため、スケールインやインスタンス障害が発生するとユーザーが強制ログアウトされてしまいます。ALB のスティッキーセッションに頼らず、インスタンス障害時にもセッションを維持する最適な構成はどれですか。",
    options: [
      {
        id: "A",
        text: "セッションデータを Amazon ElastiCache for Redis（マルチ AZ 有効）または Amazon DynamoDB に外部保存し、EC2 インスタンスを完全にステートレス化する。",
        explanation:
          "正解です。セッション状態を ElastiCache や DynamoDB などの外部マネージドストアへ分離することで、どの EC2 インスタンスにリクエストが振り分けられても、またインスタンスが終了してもセッションが失われません。",
      },
      {
        id: "B",
        text: "ALB のスティッキーセッション（セッション維持）を有効にし、Cookie の有効期限を 24 時間に設定する。",
        explanation:
          "スティッキーセッションは同一インスタンスへルーティングを固定するだけであり、そのインスタンス自体が障害やスケールインで終了するとセッションは失われます。",
      },
      {
        id: "C",
        text: "各 EC2 インスタンスの EBS ボリュームを毎分スナップショット取得し、新規インスタンス起動時に復元する。",
        explanation:
          "EBS スナップショットはリアルタイムなセッション共有の仕組みではなく、他インスタンスとの同期もできません。",
      },
      {
        id: "D",
        text: "Auto Scaling グループの最小インスタンス数を固定し、スケールインを完全に無効化する。",
        explanation:
          "スケールインを無効化してもハードウェア障害や AZ 障害によるインスタンス置換時のセッション消失は防げず、弾力性も損なわれます。",
      },
    ],
    correctOptionIds: ["A"],
    summary:
      "弾力性の高い Web 層を設計する基本原則は**ステートレス化**です。セッション情報のように頻繁に読み書きされる一時状態は、各 EC2 インスタンス内ではなく Amazon ElastiCache（インメモリで超低レイテンシ）や Amazon DynamoDB（TTL 付きでサーバーレス管理）へ外出しします。",
    keyTakeaway:
      "Auto Scaling 配下のセッション維持 ＝ EC2 をステートレス化し、ElastiCache または DynamoDB へセッションを外出しする。",
    services: ["Amazon ElastiCache", "Amazon DynamoDB", "EC2 Auto Scaling"],
  },
  {
    id: "saa-d2-05",
    examCode: "SAA-C03",
    domainId: "d2",
    title: "規制対象データの WORM 保護と改ざん・削除防止",
    type: "single",
    selectCount: 1,
    scenario:
      "金融規制への準拠のため、Amazon S3 バケットに保存される取引記録オブジェクトは、保存から 7 年間はいかなるユーザー（AWS アカウントのルートユーザーを含む）であっても削除・上書きできない WORM（Write-Once-Read-Many）状態で保護する必要があります。この要件を満たす設定はどれですか。",
    options: [
      {
        id: "A",
        text: "S3 バケットのバージョニングを有効にし、全 IAM ユーザーに対して s3:DeleteObject を拒否するバケットポリシーを設定する。",
        explanation:
          "バケットポリシーは AWS アカウントのルートユーザーによって変更・削除できるため、ルートユーザーによる削除も防止する要件を満たせません。",
      },
      {
        id: "B",
        text: "S3 Object Lock をコンプライアンスモード（Compliance mode）で有効にし、保持期間を 7 年に設定する。",
        explanation:
          "正解です。S3 Object Lock のコンプライアンスモードでは、指定された保持期間が終了するまで、ルートユーザーを含むいかなるユーザーもオブジェクトの削除・上書き・保持期間の短縮を行えません。",
      },
      {
        id: "C",
        text: "S3 Object Lock をガバナンスモード（Governance mode）で有効にし、保持期間を 7 年に設定する。",
        explanation:
          "ガバナンスモードでは `s3:BypassGovernanceRetention` 権限を持つ特権ユーザーやルートユーザーがロックを上書き・削除できてしまうため、要件を満たせません。",
      },
      {
        id: "D",
        text: "S3 クロスリージョンレプリケーション（CRR）を有効にし、別リージョンにコピーを保管する。",
        explanation:
          "レプリケーションは災害対策には有効ですが、元オブジェクトやレプリカの改ざん・削除自体を禁止する WORM 要件は満たせません。",
      },
    ],
    correctOptionIds: ["B"],
    summary:
      "Amazon S3 Object Lock には 2 つの保持モードがあります。**コンプライアンスモード**はルートユーザーを含め誰にも解除・短縮できない厳格な WORM 保護を提供し、**ガバナンスモード**は特定権限を持つ管理者であれば解除できるテスト・運用保護向けです。",
    keyTakeaway:
      "ルートユーザーでも削除不可な WORM 保護 = S3 Object Lock「コンプライアンスモード」。ガバナンスモードとの違いに注意。",
    services: ["Amazon S3", "S3 Object Lock"],
  },

  // =========================================================
  // Domain 3: 高パフォーマンスなアーキテクチャの設計 (5問)
  // =========================================================
  {
    id: "saa-d3-01",
    examCode: "SAA-C03",
    domainId: "d3",
    title: "グローバルユーザー向け非 HTTP / UDP アプリの低レイテンシ化",
    type: "single",
    selectCount: 1,
    scenario:
      "オンラインゲーム企業は、東京・フランクフルト・バージニアの 3 リージョンに配置された Network Load Balancer（NLB）上で、UDP および TCP ベースのリアルタイムゲームサーバーを運用しています。世界中のプレイヤーに対して、固定のエニーキャスト IP アドレスを提供しつつ、AWS グローバルネットワーク経由で最寄りリージョンへ最小レイテンシで接続させたいと考えています。最適なサービスはどれですか。",
    options: [
      {
        id: "A",
        text: "Amazon CloudFront ディストリビューションを作成し、各リージョンの NLB をオリジンとして登録する。",
        explanation:
          "Amazon CloudFront は HTTP / HTTPS トラフィック向けの CDN であり、UDP プロトコルや任意の TCP ポート、固定エニーキャスト IP の提供には対応していません。",
      },
      {
        id: "B",
        text: "AWS Global Accelerator を作成し、3 リージョンの NLB をエンドポイントグループとして登録する。",
        explanation:
          "正解です。AWS Global Accelerator は 2 つの固定エニーキャスト IP を提供し、最寄りの AWS エッジロケーションから AWS バックボーンネットワーク経由で TCP / UDP トラフィックを最適なリージョンへ低レイテンシ転送します。",
      },
      {
        id: "C",
        text: "Amazon Route 53 の位置情報ルーティングを設定し、各 NLB へ DNS 解決させる。",
        explanation:
          "Route 53 のみでは通信経路自体はパブリックインターネットを通るためネットワーク品質が安定せず、またクライアント側の DNS キャッシュ遅延や固定 IP 要件も満たせません。",
      },
      {
        id: "D",
        text: "AWS Direct Connect をすべてのプレイヤーの ISP と接続する。",
        explanation:
          "Direct Connect はオンプレミスデータセンターと AWS 間の専用線接続であり、不特定多数のグローバルエンドユーザー向けではありません。",
      },
    ],
    correctOptionIds: ["B"],
    summary:
      "SAA-C03 では **Amazon CloudFront** と **AWS Global Accelerator** の使い分けが重要です。HTTP/HTTPS のキャッシュ可能なコンテンツ配信には CloudFront、**非 HTTP（TCP/UDP）・固定エニーキャスト IP・キャッシュ不可のリアルタイム通信・瞬時のリージョンフェイルオーバー**には AWS Global Accelerator を選びます。",
    keyTakeaway:
      "TCP/UDP・固定エニーキャスト IP・AWS バックボーン経由のグローバル高速化 = AWS Global Accelerator。",
    services: ["AWS Global Accelerator", "Network Load Balancer"],
  },
  {
    id: "saa-d3-02",
    examCode: "SAA-C03",
    domainId: "d3",
    title: "RDS 読み取り負荷の軽減とサブミリ秒レスポンス（複数選択）",
    type: "multiple",
    selectCount: 2,
    scenario:
      "ニュース配信サイトが Amazon RDS for MySQL をバックエンドに使用しています。アクセスが集中する時間帯には、トップページの記事一覧取得やランキング集計などの読み取りクエリが全体の 95% を占め、RDS の CPU 使用率が 100% に張り付きレスポンスが大幅に悪化しています。データベースの読み取り負荷を軽減し、レスポンスを劇的に高速化するための有効な対策を 2 つ選択してください。",
    options: [
      {
        id: "A",
        text: "RDS のマルチ AZ（Multi-AZ）配置を有効にし、スタンバイインスタンスへ読み取りクエリを分散する。",
        explanation:
          "通常の RDS Multi-AZ スタンバイインスタンスはフェイルオーバー専用であり、読み取りトラフィックを受け付けることはできません（※Multi-AZ DB クラスターとは区別されます）。",
      },
      {
        id: "B",
        text: "Amazon ElastiCache for Redis を導入し、頻繁に参照される記事一覧やランキング結果をインメモリキャッシュする。",
        explanation:
          "正解です。よく読まれるデータを ElastiCache にキャッシュ（キャッシュアサイド戦略）することで、RDS へのクエリ自体を大幅に削減し、サブミリ秒の応答を実現できます。",
      },
      {
        id: "C",
        text: "Amazon RDS リードレプリカを作成し、アプリケーションの読み取り専用クエリをリードレプリカのエンドポイントへ向ける。",
        explanation:
          "正解です。RDS リードレプリカを追加して読み取りトラフィックをオフロードすることで、プライマリ DB の CPU 負荷を大幅に軽減できます。",
      },
      {
        id: "D",
        text: "RDS のストレージタイプを汎用 SSD（gp3）からマグネティック（standard）に変更する。",
        explanation:
          "マグネティックストレージは旧世代の低速ストレージであり、パフォーマンスは逆に悪化します。",
      },
      {
        id: "E",
        text: "RDS の前に AWS WAF を配置し、読み取りクエリをキャッシュする。",
        explanation:
          "AWS WAF は Web アプリケーションファイアウォールであり、データベースクエリのキャッシュ機能は持っていません。",
      },
    ],
    correctOptionIds: ["B", "C"],
    summary:
      "読み取り中心（Read-heavy）の RDS ワークロードを高速化・負荷分散する王道アプローチは、**① Amazon ElastiCache によるキャッシュ層追加**（同一データの繰り返し参照に絶大な効果）と、**② RDS リードレプリカへの読み取りオフロード**（多様な検索・集計クエリの分散）の組み合わせです。",
    keyTakeaway:
      "RDS の読み取りボトルネック解消 ＝「ElastiCache（キャッシュ）」＋「RDS リードレプリカ（読み取り分散）」。Multi-AZ スタンバイは読み取り不可。",
    services: ["Amazon RDS", "Amazon ElastiCache"],
  },
  {
    id: "saa-d3-03",
    examCode: "SAA-C03",
    domainId: "d3",
    title: "複数 AZ の Linux EC2 間で共有する高スループットファイルシステム",
    type: "single",
    selectCount: 1,
    scenario:
      "コンテンツ管理システム（CMS）が、複数のアベイラビリティゾーン（AZ）にまたがる Auto Scaling グループ内の Linux EC2 インスタンス群で動作しています。すべての EC2 インスタンスから同時に POSIX 準拠のファイルシステムとしてマウントでき、ファイル数の増加に応じて自動的に容量が拡張・縮小されるマネージドストレージが必要です。最適なサービスはどれですか。",
    options: [
      {
        id: "A",
        text: "Amazon EBS ボリュームで Multi-Attach を有効化し、全 AZ の EC2 インスタンスにアタッチする。",
        explanation:
          "EBS Multi-Attach は同一 AZ 内の複数インスタンスに限定され、標準の Linux ファイルシステム（ext4/XFS 等）での同時書き込みにはクラスタ対応ファイルシステムが必要です。また自動容量拡張もありません。",
      },
      {
        id: "B",
        text: "Amazon EFS（Elastic File System）を作成し、各 AZ にマウントターゲットを配置して EC2 から NFS マウントする。",
        explanation:
          "正解です。Amazon EFS は複数 AZ にまたがる多数の Linux EC2 インスタンスから NFS 経由で同時マウントできるフルマネージドな POSIX ファイルシステムであり、容量もペタバイト規模まで自動伸縮します。",
      },
      {
        id: "C",
        text: "Amazon S3 バケットを作成し、各 EC2 インスタンスから直接ブロックデバイスとしてマウントする。",
        explanation:
          "Amazon S3 はオブジェクトストレージであり、POSIX 準拠のネイティブファイルシステムではありません。",
      },
      {
        id: "D",
        text: "EC2 インスタンスストア（NVMe SSD）を全インスタンスで有効化する。",
        explanation:
          "インスタンスストアは各 EC2 にローカル接続される一時（エフェメラル）ストレージであり、インスタンス間で共有できません。",
      },
    ],
    correctOptionIds: ["B"],
    summary:
      "複数 AZ にまたがる Linux EC2 インスタンス間での共有ファイルストレージには **Amazon EFS** が最適です（Windows の SMB 共有なら Amazon FSx for Windows File Server、HPC 向け超高速処理なら Amazon FSx for Lustre を選択します）。",
    keyTakeaway:
      "複数 AZ の Linux EC2 共有ストレージ ＋ POSIX ＋ 自動拡張 = Amazon EFS。Windows SMB = FSx for Windows。",
    services: ["Amazon EFS", "Amazon EC2"],
  },
  {
    id: "saa-d3-04",
    examCode: "SAA-C03",
    domainId: "d3",
    title: "S3 上の大規模ログデータに対するサーバーレス高速 SQL 分析",
    type: "single",
    selectCount: 1,
    scenario:
      "ある企業は毎日数 TB のアプリケーションログを JSON 形式で Amazon S3 に蓄積しています。データアナリストは月に数回、標準 SQL を使って特定の列だけを集計するアドホック分析を行いたいと考えています。インフラ管理を不要にし、クエリの実行速度を高めつつスキャンデータ量（コスト）も最小化する最適な組み合わせはどれですか。",
    options: [
      {
        id: "A",
        text: "JSON ログをそのまま Amazon RDS に毎日ロードし、RDS 上で SQL クエリを実行する。",
        explanation:
          "毎日数 TB のログを RDS に格納するのはコスト・スケーラビリティの両面で非現実的であり、月数回のアドホック分析には過剰です。",
      },
      {
        id: "B",
        text: "AWS Glue などでログを Apache Parquet 形式（列指向・圧縮・パーティション分割）に変換して S3 に保存し、Amazon Athena で SQL クエリを実行する。",
        explanation:
          "正解です。Amazon Athena は S3 上のデータをサーバーレスで直接 SQL 分析でき、データを列指向の Parquet 形式に変換＋日付などでパーティション分割することで、スキャン量とクエリ時間を劇的に削減できます。",
      },
      {
        id: "C",
        text: "常時稼働の Amazon Redshift 大規模クラスターを構築し、全 JSON データをロードしておく。",
        explanation:
          "月数回のアドホック分析のために常時稼働の Redshift クラスターを維持するのはコストと運用負荷が過大です。",
      },
      {
        id: "D",
        text: "Amazon DynamoDB にログを全件投入し、Scan オペレーションで集計する。",
        explanation:
          "DynamoDB はキー・バリュー／ドキュメント型の高速トランザクション DB であり、数 TB 規模のログに対する Scan 集計は極めて高コストかつ低速です。",
      },
    ],
    correctOptionIds: ["B"],
    summary:
      "Amazon S3 上の大量データに対するサーバーレス SQL 分析には **Amazon Athena** が最適です。Athena はスキャンしたデータ量に応じて課金されるため、行指向の JSON/CSV をそのまま読むのではなく、**Apache Parquet / ORC などの列指向・圧縮形式**に変換し、**パーティション分割**を行うことがパフォーマンスとコスト両面のベストプラクティスです。",
    keyTakeaway:
      "S3 上のアドホック SQL 分析 = Amazon Athena ＋ 列指向（Parquet）変換 ＋ パーティション分割。",
    services: ["Amazon Athena", "AWS Glue", "Amazon S3"],
  },
  {
    id: "saa-d3-05",
    examCode: "SAA-C03",
    domainId: "d3",
    title: "Amazon DynamoDB のマイクロ秒単位の読み取り高速化",
    type: "single",
    selectCount: 1,
    scenario:
      "モバイルアプリのバックエンドが Amazon DynamoDB を使用しています。イベント開催時に特定アイテムへの読み取りアクセスが集中し、アプリケーションコードをほぼ変更することなく、結果整合性読み取りのレスポンスをミリ秒単位からマイクロ秒単位へ短縮したいと考えています。最も適したソリューションはどれですか。",
    options: [
      {
        id: "A",
        text: "Amazon DynamoDB Accelerator（DAX）クラスターをデプロイし、アプリケーションの DynamoDB クライアントを DAX エンドポイントへ向ける。",
        explanation:
          "正解です。DAX は DynamoDB 専用のフルマネージド・インメモリキャッシュであり、DynamoDB と API 互換があるためコード変更を最小限に抑えながら読み取りレイテンシをマイクロ秒レベルへ短縮できます。",
      },
      {
        id: "B",
        text: "DynamoDB テーブルにグローバルセカンダリインデックス（GSI）を追加する。",
        explanation:
          "GSI は異なるキーでの検索を可能にする機能であり、同一キーへの高頻度読み取りをマイクロ秒レベルにキャッシュ高速化する仕組みではありません。",
      },
      {
        id: "C",
        text: "DynamoDB Global Tables を複数リージョンで有効化する。",
        explanation:
          "Global Tables はマルチリージョンでのアクティブ-アクティブ複製による低レイテンシ化・DR 向けであり、単一リージョンでのマイクロ秒キャッシュとは目的が異なります。",
      },
      {
        id: "D",
        text: "DynamoDB Streams と AWS Lambda を組み合わせて Amazon S3 にキャッシュする。",
        explanation:
          "S3 からの読み取りは通常数十ミリ秒かかり、DynamoDB 本体より遅くなるためマイクロ秒要件を満たせません。",
      },
    ],
    correctOptionIds: ["A"],
    summary:
      "Amazon DynamoDB Accelerator（DAX）は、DynamoDB と完全な API 互換性を持つ専用インメモリキャッシュです。既存の DynamoDB アプリケーションロジックを大きく書き換えることなく、読み取り負荷の高いワークロードをミリ秒から**マイクロ秒**へ高速化できます（ただし強い整合性読み取りや書き込み主体のワークロードには不向きです）。",
    keyTakeaway:
      "DynamoDB ＋ 最小のコード変更 ＋ マイクロ秒の読み取り高速化 = DynamoDB Accelerator（DAX）。",
    services: ["Amazon DynamoDB", "DynamoDB Accelerator (DAX)"],
  },

  // =========================================================
  // Domain 4: コストを最適化したアーキテクチャの設計 (5問)
  // =========================================================
  {
    id: "saa-d4-01",
    examCode: "SAA-C03",
    domainId: "d4",
    title: "アクセスパターンが予測不能な S3 データのストレージ最適化",
    type: "single",
    selectCount: 1,
    scenario:
      "メディア制作会社が数百万件のプロジェクトファイルを Amazon S3 に保存しています。どのファイルがいつ再びアクセスされるかは完全に不規則で予測できず、必要なときはミリ秒単位で即座に取り出せる必要があります。取り出し料金（Retrieval Fee）やパフォーマンス劣化を避けつつ、運用手間なくストレージコストを自動最適化するストレージクラスはどれですか。",
    options: [
      {
        id: "A",
        text: "S3 Standard-IA（低頻度アクセス）へすべてのファイルを即時移行する。",
        explanation:
          "S3 Standard-IA は取り出し料金（GB あたり）と最低 30 日の保存期間課金が発生するため、頻繁にアクセスされるファイルが混在する予測不能なワークロードでは逆に割高になります。",
      },
      {
        id: "B",
        text: "S3 Intelligent-Tiering を利用する。",
        explanation:
          "正解です。S3 Intelligent-Tiering はオブジェクトのアクセスパターンを自動監視し、高頻度・低頻度・アーカイブ即時アクセス階層の間で自動的にデータを移動します。取り出し料金は不要で、即座にミリ秒アクセスできます。",
      },
      {
        id: "C",
        text: "S3 Glacier Flexible Retrieval に全ファイルを保存する。",
        explanation:
          "Glacier Flexible Retrieval は取り出しに数分〜数時間かかり、ミリ秒単位の即時アクセス要件を満たせません。",
      },
      {
        id: "D",
        text: "S3 One Zone-IA に全ファイルを保存する。",
        explanation:
          "One Zone-IA は取り出し料金が発生するだけでなく、単一 AZ 保存のため AZ 障害時にデータ消失リスクがあります。",
      },
    ],
    correctOptionIds: ["B"],
    summary:
      "アクセスパターンが不明・頻繁に変化する S3 データには **S3 Intelligent-Tiering** が最適です。少額のオブジェクト監視・自動化料金だけで、30 日間アクセスがなければ低頻度階層、90 日間でアーカイブ即時アクセス階層へ自動移行し、アクセスされれば即座に高頻度階層へ戻します（取り出し料金なし）。",
    keyTakeaway:
      "S3 で「アクセスパターンが予測できない・変化する」＋「即時アクセス」＝ S3 Intelligent-Tiering。",
    services: ["Amazon S3", "S3 Intelligent-Tiering"],
  },
  {
    id: "saa-d4-02",
    examCode: "SAA-C03",
    domainId: "d4",
    title: "長期コンプライアンス保管データの最安アーカイブ設計",
    type: "single",
    selectCount: 1,
    scenario:
      "医療機関が診断画像のバックアップデータを Amazon S3 に保存しています。作成から 30 日間は頻繁に参照されますが、30 日経過後は法的要件により 10 年間保持する必要があるものの、アクセスされることはほぼありません（万が一取り出す場合も 12 時間〜48 時間以内で許容されます）。最もコスト効率の高い S3 ライフサイクル構成はどれですか。",
    options: [
      {
        id: "A",
        text: "最初は S3 Standard に保存し、30 日後に S3 Glacier Deep Archive へ移行し、10 年後に削除するライフサイクルルールを設定する。",
        explanation:
          "正解です。S3 Glacier Deep Archive は AWS で最も安価な長期アーカイブストレージクラスであり、標準取り出し時間（12 時間以内）の要件も満たします。ライフサイクルルールで自動移行・自動期限切れにすることで運用コストも最小化できます。",
      },
      {
        id: "B",
        text: "最初は S3 Standard に保存し、30 日後に S3 Standard-IA へ移行し、10 年後に削除する。",
        explanation:
          "S3 Standard-IA は即時アクセス向けであり、10 年間の長期アーカイブ用途としては Glacier Deep Archive と比べて大幅に割高になります。",
      },
      {
        id: "C",
        text: "最初からすべてのデータを S3 Glacier Instant Retrieval に保存する。",
        explanation:
          "作成から 30 日間は頻繁に参照されるため、取り出し料金がかかる Glacier Instant Retrieval に最初から置くとコストが増大します。また 30 日以降の 10 年間も Deep Archive の方がはるかに安価です。",
      },
      {
        id: "D",
        text: "Amazon EBS のコールド HDD（sc1）ボリュームにスナップショットを作成して 10 年間保持する。",
        explanation:
          "長期アーカイブにおいて EBS スナップショットよりも S3 Glacier Deep Archive の方が圧倒的に低コストです。",
      },
    ],
    correctOptionIds: ["A"],
    summary:
      "Amazon S3 のアーカイブ系クラスは「取り出し許容時間」と「最低保存期間」で選びます。即時（ミリ秒）なら **Glacier Instant Retrieval**、数分〜数時間なら **Glacier Flexible Retrieval**、12〜48 時間許容かつ最安なら **Glacier Deep Archive**（最低保存期間 180 日）が最適です。",
    keyTakeaway:
      "年 1〜2 回以下の長期保管・12 時間以上の取り出し許容・最安 = S3 ライフサイクル → S3 Glacier Deep Archive。",
    services: ["Amazon S3", "S3 Glacier Deep Archive"],
  },
  {
    id: "saa-d4-03",
    examCode: "SAA-C03",
    domainId: "d4",
    title: "中断を許容できるバッチ処理のコンピューティングコスト削減",
    type: "single",
    selectCount: 1,
    scenario:
      "ある企業は毎晩、Amazon S3 に保存された数万枚の画像をサムネイル変換するバッチ処理を Amazon EC2 で実行しています。各画像の処理は独立しており、途中でインスタンスが中断されても SQS の可視性タイムアウト経過後に別インスタンスで自動的に再処理できる設計になっています。コンピューティングコストを最大幅で削減できる最適な購入オプションはどれですか。",
    options: [
      {
        id: "A",
        text: "すべてのバッチ処理用 EC2 をオンデマンドインスタンスで起動する。",
        explanation:
          "オンデマンドインスタンスは柔軟ですが単価が最も高く、中断耐性のあるバッチ処理のコスト最適化としては不十分です。",
      },
      {
        id: "B",
        text: "Auto Scaling グループで複数のインスタンスタイプを混在させた Amazon EC2 スポットインスタンスを利用する。",
        explanation:
          "正解です。スポットインスタンスはオンデマンド比で最大 90% の割引を受けられます。中断許容・再実行可能なステートレスバッチ処理に最適であり、複数インスタンスタイプを分散指定することで中断リスクも抑えられます。",
      },
      {
        id: "C",
        text: "専有ホスト（Dedicated Hosts）を 3 年契約で購入する。",
        explanation:
          "専有ホストは BYOL（ライセンス持ち込み）や物理分離コンプライアンス向けであり、最も高コストなオプションです。",
      },
      {
        id: "D",
        text: "キャパシティ予約（On-Demand Capacity Reservations）を毎晩分購入する。",
        explanation:
          "キャパシティ予約は特定 AZ のキャパシティを確実に確保するための仕組みであり、割引は提供されません。",
      },
    ],
    correctOptionIds: ["B"],
    summary:
      "中断してもチェックポイントや SQS キューから安全に再処理できるステートレスなバッチ処理・動画エンコード・CI ビルドなどでは、**EC2 スポットインスタンス**が圧倒的なコスト削減（最大 90% OFF）をもたらします。複数のインスタンスファミリー／サイズを混合（Mixed Instances Policy）することでキャパシティ確保の安定性も高まります。",
    keyTakeaway:
      "中断許容・ステートレス・バッチ処理の最大コスト削減 = EC2 スポットインスタンス（複数インスタンスタイプ混在）。",
    services: ["Amazon EC2", "Spot Instances", "EC2 Auto Scaling"],
  },
  {
    id: "saa-d4-04",
    examCode: "SAA-C03",
    domainId: "d4",
    title: "NAT Gateway のデータ転送料金を削減するネットワーク設計",
    type: "single",
    selectCount: 1,
    scenario:
      "プライベートサブネット上の EC2 インスタンス群が、毎日数十 TB の動画ファイルを Amazon S3 へアップロード・ダウンロードしています。AWS Cost Explorer を確認したところ、NAT Gateway のデータ処理料金が月額コストの大半を占めていることが判明しました。アプリケーションコードを変更せずに、このコストを最も効率的に削減する方法はどれですか。",
    options: [
      {
        id: "A",
        text: "NAT Gateway を削除し、代わりに EC2 インスタンスベースの NAT インスタンスを t3.micro で構築する。",
        explanation:
          "t3.micro の NAT インスタンスは数十 TB の帯域を捌けずボトルネックや単一障害点となり、運用負荷も増大します。",
      },
      {
        id: "B",
        text: "Amazon S3 向けのゲートウェイ型 VPC エンドポイントを作成し、プライベートサブネットのルートテーブルに追加する。",
        explanation:
          "正解です。S3（および DynamoDB）向けのゲートウェイ型 VPC エンドポイントは時間課金もデータ処理課金も無料です。ルートテーブルに追加するだけで S3 宛てのトラフィックが NAT Gateway を経由しなくなり、コード変更なしでコストを劇的に削減できます。",
      },
      {
        id: "C",
        text: "Amazon S3 向けのインターフェイス型 VPC エンドポイント（PrivateLink）を作成し、全サブネットに配置する。",
        explanation:
          "インターフェイス型 VPC エンドポイントは時間課金と GB あたりのデータ処理課金が発生するため、同一 VPC 内からのアクセスであれば無料のゲートウェイ型の方がコスト効率に優れます。",
      },
      {
        id: "D",
        text: "すべての EC2 インスタンスをパブリックサブネットへ移動し、パブリック IP を付与する。",
        explanation:
          "プライベートサブネットにあるべきワークロードをインターネットに直接公開するのはセキュリティ上の重大な後退となります。",
      },
    ],
    correctOptionIds: ["B"],
    summary:
      "プライベートサブネットから S3 や DynamoDB へ大量通信を行う場合、NAT Gateway を経由すると GB あたりのデータ処理料金が膨大になります。**ゲートウェイ型 VPC エンドポイント（S3 / DynamoDB 専用）**は利用料・データ処理料ともに完全無料であり、ルートテーブル設定だけで即座に NAT Gateway コストを削減できます。",
    keyTakeaway:
      "NAT Gateway 料金が高騰（宛先が S3 / DynamoDB）＝ 無料の「Gateway VPC Endpoint」を追加する。",
    services: ["Amazon VPC", "VPC Endpoint", "NAT Gateway", "Amazon S3"],
  },
  {
    id: "saa-d4-05",
    examCode: "SAA-C03",
    domainId: "d4",
    title: "将来のアーキテクチャ変更を見据えたコンピューティング割引の選定",
    type: "single",
    selectCount: 1,
    scenario:
      "ある企業は現在、東京リージョンで多数の Amazon EC2 インスタンスを 24 時間 365 日稼働させています。今後 1 年以内に、一部のワークロードを AWS Fargate（ECS）や AWS Lambda、あるいは別リージョン・別インスタンスファミリーへ段階的に移行する計画があります。この柔軟性を維持しながら、継続的なコンピューティングコストを最大限に割引できる購入オプションはどれですか。",
    options: [
      {
        id: "A",
        text: "スタンダードリザーブドインスタンス（Standard RI）を 1 年契約で購入する。",
        explanation:
          "Standard RI は EC2 のインスタンスファミリーやリージョンに縛られ、Fargate や Lambda への移行には適用できません。",
      },
      {
        id: "B",
        text: "EC2 Instance Savings Plans を 1 年契約で購入する。",
        explanation:
          "EC2 Instance Savings Plans は特定リージョン・特定インスタンスファミリーの EC2 に限定されるため、別リージョンや Fargate / Lambda への移行には適用できません。",
      },
      {
        id: "C",
        text: "Compute Savings Plans を 1 年契約で購入する。",
        explanation:
          "正解です。Compute Savings Plans はインスタンスファミリー、サイズ、AZ、リージョン、OS を問わず、さらに Amazon EC2・AWS Fargate・AWS Lambda を横断して自動的に最大 66% の割引が適用されるため、移行計画がある環境に最適です。",
      },
      {
        id: "D",
        text: "すべての本番ワークロードを EC2 スポットインスタンスへ切り替える。",
        explanation:
          "24 時間 365 日安定稼働が必要な本番ワークロード全体を中断リスクのあるスポットインスタンスのみにするのは可用性面で不適切です。",
      },
    ],
    correctOptionIds: ["C"],
    summary:
      "AWS の長期利用割引（Savings Plans）の使い分けは頻出です。**EC2 Instance Savings Plans** は割引率が最大（最大 72%）な代わりに「同一リージョン・同一インスタンスファミリーの EC2」に限定されます。一方、**Compute Savings Plans**（最大 66%）はリージョン・ファミリー変更に加えて **EC2 / Fargate / Lambda 間を自動横断**できる高い柔軟性を持ちます。",
    keyTakeaway:
      "EC2 ＋ Fargate ＋ Lambda 横断、リージョン・ファミリー変更あり ＝ Compute Savings Plans。",
    services: ["Savings Plans", "Amazon EC2", "AWS Fargate", "AWS Lambda"],
  },
];

export function getDomainById(domainId: string): ExamDomain | undefined {
  return SAA_C03_DOMAINS.find((d) => d.id === domainId);
}
