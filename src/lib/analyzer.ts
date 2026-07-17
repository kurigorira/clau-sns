import { AnalysisResult, MatchedRule, RiskCategory } from "./types";

interface Rule {
  id: string;
  category: RiskCategory;
  label: string;
  description: string;
  weight: number;
  test: (text: string, raw: { title?: string; body: string }) => boolean;
}

const URL_REGEX = /https?:\/\/[^\s]+/gi;
const SHORTENER_DOMAINS = [
  "bit.ly",
  "tinyurl.com",
  "is.gd",
  "goo.gl",
  "cutt.ly",
  "t.ly",
  "rebrand.ly",
];

function countOccurrences(text: string, patterns: RegExp[]): number {
  return patterns.reduce((sum, p) => sum + (text.match(p)?.length ?? 0), 0);
}

function hasAny(text: string, needles: string[]): boolean {
  return needles.some((n) => text.includes(n));
}

const RULES: Rule[] = [
  // --- 詐欺 / フィッシング ---
  {
    id: "scam-money-urgency",
    category: "scam",
    label: "金銭 + 緊急性ワード",
    description:
      "「今すぐ」「限定」等の緊急性ワードと、送金・口座・当選などの金銭関連ワードが同時に出現しています。",
    weight: 30,
    test: (text) => {
      const urgency = ["今すぐ", "本日中", "24時間以内", "限定", "急いで", "至急"];
      const money = [
        "送金",
        "振込",
        "口座番号",
        "当選しました",
        "高額報酬",
        "副業",
        "簡単に稼げる",
        "必ず儲かる",
        "不労所得",
      ];
      return hasAny(text, urgency) && hasAny(text, money);
    },
  },
  {
    id: "scam-personal-info",
    category: "scam",
    label: "個人情報・認証情報の要求",
    description:
      "パスワード・暗証番号・クレジットカード情報などの入力や返信を求める表現があります。",
    weight: 35,
    test: (text) =>
      hasAny(text, [
        "パスワードを入力",
        "暗証番号",
        "クレジットカード番号",
        "本人確認のため",
        "アカウントが凍結",
        "認証コードを送って",
        "ワンタイムパスワード",
      ]),
  },
  {
    id: "scam-suspicious-url",
    category: "scam",
    label: "不審なURL・短縮URL",
    description:
      "IPアドレス形式のURLや、リンク先が不明瞭な短縮URLサービスが含まれています。",
    weight: 20,
    test: (text) => {
      const urls = text.match(URL_REGEX) ?? [];
      return urls.some((u) => {
        const lower = u.toLowerCase();
        if (/https?:\/\/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/.test(lower)) return true;
        return SHORTENER_DOMAINS.some((d) => lower.includes(d));
      });
    },
  },
  {
    id: "scam-dm-lead",
    category: "scam",
    label: "DM・LINE誘導",
    description:
      "コメント欄やSNS本体ではなく、DMやLINEなど外部の個別チャットへ誘導する表現があります。",
    weight: 15,
    test: (text) =>
      hasAny(text, [
        "この後dmで",
        "詳しくはdmで",
        "line交換",
        "ラインidを交換",
        "公式ラインに登録",
        "プロフィールのリンクから",
      ]),
  },

  // --- 扇動的 / 釣りタイトル ---
  {
    id: "clickbait-phrases",
    category: "clickbait",
    label: "定番の釣りフレーズ",
    description:
      "「衝撃」「知らないと損」など、内容を誇張して興味を引く定型の釣りフレーズが含まれます。",
    weight: 20,
    test: (text) =>
      hasAny(text, [
        "衝撃の真実",
        "知らないと損",
        "誰も教えてくれない",
        "絶対に見て",
        "見ないと後悔",
        "99%の人が知らない",
        "これを見た人だけ",
        "炎上覚悟",
      ]),
  },
  {
    id: "clickbait-exclamation-density",
    category: "clickbait",
    label: "感嘆符・記号の多用",
    description: "感嘆符や疑問符が短い文章の中で過剰に使われています。",
    weight: 15,
    test: (text) => {
      const marks = countOccurrences(text, [/!/g, /！/g, /\?/g, /？/g]);
      return marks >= 5;
    },
  },
  {
    id: "clickbait-caps",
    category: "clickbait",
    label: "全角/半角の強調表現(大文字連続)",
    description: "アルファベットの大文字が連続するなど、過度に強調された表現があります。",
    weight: 10,
    test: (text) => /[A-Z]{6,}/.test(text),
  },
  {
    id: "clickbait-emoji-density",
    category: "clickbait",
    label: "絵文字の過剰な使用",
    description: "短い文章の中で絵文字が非常に多く使われています。",
    weight: 10,
    test: (text) => {
      const emojiMatches = text.match(
        /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu
      );
      return (emojiMatches?.length ?? 0) >= 8;
    },
  },

  // --- スパム / ボット的パターン ---
  {
    id: "spam-repeated-chars",
    category: "spam",
    label: "同一文字・記号の連続",
    description:
      "「！！！！！」「wwwww」のように同じ文字が不自然に連続しています。",
    weight: 15,
    test: (text) => /(.)\1{5,}/.test(text),
  },
  {
    id: "spam-hashtag-flood",
    category: "spam",
    label: "大量のハッシュタグ",
    description: "投稿中のハッシュタグ数が非常に多く、無差別な拡散を狙った投稿の特徴です。",
    weight: 15,
    test: (text) => (text.match(/#[^\s#]+/g)?.length ?? 0) >= 10,
  },
  {
    id: "spam-follow-bait",
    category: "spam",
    label: "フォロー/いいね誘導の定型文",
    description:
      "「フォロバ100%」「相互フォロー」など、機械的に拡散されがちな定型フレーズがあります。",
    weight: 20,
    test: (text) =>
      hasAny(text, [
        "フォロバ100",
        "相互フォロー",
        "いいねした人全員に",
        "rt でもらえる",
        "リポストで応募完了",
        "フォロー&いいねで",
      ]),
  },
  {
    id: "spam-identical-cta-repeat",
    category: "spam",
    label: "同一URLの繰り返し掲載",
    description: "同じURLが本文中に複数回繰り返し貼られています。",
    weight: 15,
    test: (text) => {
      const urls = text.match(URL_REGEX) ?? [];
      if (urls.length < 2) return false;
      const counts = new Map<string, number>();
      for (const u of urls) counts.set(u, (counts.get(u) ?? 0) + 1);
      return [...counts.values()].some((c) => c >= 2);
    },
  },
];

function levelFromScore(score: number): "low" | "medium" | "high" {
  if (score >= 60) return "high";
  if (score >= 30) return "medium";
  return "low";
}

export function analyzePost(input: { title?: string; body: string }): AnalysisResult {
  const combined = `${input.title ?? ""}\n${input.body}`;
  const lower = combined.toLowerCase();

  const matchedRules: MatchedRule[] = [];
  const categoryScores: Record<RiskCategory, number> = {
    scam: 0,
    clickbait: 0,
    spam: 0,
  };

  for (const rule of RULES) {
    if (rule.test(lower, input)) {
      matchedRules.push({
        id: rule.id,
        category: rule.category,
        label: rule.label,
        description: rule.description,
        weight: rule.weight,
      });
      categoryScores[rule.category] = Math.min(
        100,
        categoryScores[rule.category] + rule.weight
      );
    }
  }

  const overallScore = Math.min(
    100,
    Math.round(
      categoryScores.scam * 0.5 +
        categoryScores.clickbait * 0.25 +
        categoryScores.spam * 0.25
    )
  );

  return {
    overallScore,
    level: levelFromScore(overallScore),
    categoryScores,
    matchedRules,
  };
}

export const ANALYSIS_RULES = RULES.map((r) => ({
  id: r.id,
  category: r.category,
  label: r.label,
  description: r.description,
  weight: r.weight,
}));
