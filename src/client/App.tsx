import { useEffect, useMemo, useState } from "react";
import type { AppConfigResponse } from "../shared/types";
import type {
  AnswerMap,
  DomainId,
  StatusFilter,
  StudyQuestion,
} from "../shared/quizTypes";
import { SAA_C03_DOMAINS, SAA_C03_QUESTIONS } from "./data/saaC03Questions";
import {
  clearAnswers,
  loadAnswers,
  loadTheme,
  saveAnswers,
  saveTheme,
  type ThemePreference,
} from "./lib/storage";
import { FeedbackModal } from "./components/FeedbackModal";
import { ChangelogModal } from "./components/ChangelogModal";
import { PracticeView } from "./components/PracticeView";
import { QuestionListView } from "./components/QuestionListView";
import {
  IconBook,
  IconHistory,
  IconLayers,
  IconList,
  IconMenu,
  IconMessage,
  IconMoon,
  IconRotateCcw,
  IconSun,
  IconX,
} from "./components/Icons";

const DEFAULT_CONFIG: AppConfigResponse = {
  appName: "AWS Cert Study",
  appVersion: "0.1.0",
  maintenanceMode: false,
  feedbackEnabled: true,
  turnstileSiteKey: "",
};

type ViewMode = "practice" | "list";

function isSameSelection(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const setA = new Set(a);
  return b.every((item) => setA.has(item));
}

export function App() {
  const [config, setConfig] = useState<AppConfigResponse>(DEFAULT_CONFIG);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [changelogOpen, setChangelogOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [viewMode, setViewMode] = useState<ViewMode>("practice");
  const [selectedDomain, setSelectedDomain] = useState<DomainId | "all">("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [answers, setAnswers] = useState<AnswerMap>(() => loadAnswers());
  const [currentQuestionId, setCurrentQuestionId] = useState<string>(
    SAA_C03_QUESTIONS[0]?.id ?? "",
  );
  const [confirmReset, setConfirmReset] = useState(false);
  const [theme, setTheme] = useState<ThemePreference>(() => loadTheme());

  // Apply theme attribute to document root
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "system") {
      root.removeAttribute("data-theme");
    } else {
      root.setAttribute("data-theme", theme);
    }
    saveTheme(theme);
  }, [theme]);

  // Load runtime config from Worker
  useEffect(() => {
    fetch("/api/config")
      .then((res) => (res.ok ? (res.json() as Promise<AppConfigResponse>) : null))
      .then((data) => {
        if (data) {
          setConfig(data);
          document.title = `${data.appName} — SAA-C03 演習・解説`;
        }
      })
      .catch(() => {
        // Fallback to default config
      });
  }, []);

  // Filtered question set
  const filteredQuestions = useMemo(() => {
    return SAA_C03_QUESTIONS.filter((q) => {
      if (selectedDomain !== "all" && q.domainId !== selectedDomain) {
        return false;
      }
      const record = answers[q.id];
      if (statusFilter === "unanswered" && record) {
        return false;
      }
      if (statusFilter === "incorrect" && (!record || record.isCorrect)) {
        return false;
      }
      return true;
    });
  }, [selectedDomain, statusFilter, answers]);

  // Keep currentQuestionId valid within filteredQuestions
  const currentIndex = useMemo(() => {
    const idx = filteredQuestions.findIndex((q) => q.id === currentQuestionId);
    return idx >= 0 ? idx : 0;
  }, [filteredQuestions, currentQuestionId]);

  const currentQuestion = filteredQuestions[currentIndex];

  // Overall progress stats
  const stats = useMemo(() => {
    const total = SAA_C03_QUESTIONS.length;
    let answered = 0;
    let correct = 0;
    for (const q of SAA_C03_QUESTIONS) {
      const rec = answers[q.id];
      if (rec) {
        answered += 1;
        if (rec.isCorrect) correct += 1;
      }
    }
    const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;
    return { total, answered, correct, accuracy };
  }, [answers]);

  // Per-domain stats
  const domainStats = useMemo(() => {
    const map: Record<DomainId, { total: number; answered: number; correct: number }> = {
      d1: { total: 0, answered: 0, correct: 0 },
      d2: { total: 0, answered: 0, correct: 0 },
      d3: { total: 0, answered: 0, correct: 0 },
      d4: { total: 0, answered: 0, correct: 0 },
    };
    for (const q of SAA_C03_QUESTIONS) {
      map[q.domainId].total += 1;
      const rec = answers[q.id];
      if (rec) {
        map[q.domainId].answered += 1;
        if (rec.isCorrect) map[q.domainId].correct += 1;
      }
    }
    return map;
  }, [answers]);

  const handleSubmitAnswer = (question: StudyQuestion, selectedIds: string[]) => {
    const isCorrect = isSameSelection(selectedIds, question.correctOptionIds);
    setAnswers((prev) => {
      const existing = prev[question.id];
      const next: AnswerMap = {
        ...prev,
        [question.id]: {
          questionId: question.id,
          selectedOptionIds: [...selectedIds].sort(),
          isCorrect,
          attempts: (existing?.attempts ?? 0) + 1,
          answeredAt: new Date().toISOString(),
        },
      };
      saveAnswers(next);
      return next;
    });
  };

  const handleSelectDomain = (domainId: DomainId | "all") => {
    setSelectedDomain(domainId);
    setMobileNavOpen(false);
    // Move to first matching question if current isn't in new domain
    const firstMatch = SAA_C03_QUESTIONS.find(
      (q) => domainId === "all" || q.domainId === domainId,
    );
    if (firstMatch) {
      setCurrentQuestionId(firstMatch.id);
    }
  };

  const handleSelectQuestionFromList = (questionId: string) => {
    setCurrentQuestionId(questionId);
    setViewMode("practice");
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentQuestionId(filteredQuestions[currentIndex - 1].id);
    }
  };

  const handleNext = () => {
    if (currentIndex < filteredQuestions.length - 1) {
      setCurrentQuestionId(filteredQuestions[currentIndex + 1].id);
    }
  };

  const handleResetFilters = () => {
    setSelectedDomain("all");
    setStatusFilter("all");
  };

  const handleResetProgress = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    clearAnswers();
    setAnswers({});
    setConfirmReset(false);
  };

  const toggleTheme = () => {
    setTheme((prev) => {
      if (prev === "dark") return "light";
      if (prev === "light") return "dark";
      const prefersDark =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;
      return prefersDark ? "light" : "dark";
    });
  };

  const isDarkEffective =
    theme === "dark" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  return (
    <div className="app-shell">
      {/* Mobile backdrop */}
      {mobileNavOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar (Quiet Navigation) */}
      <aside className={`sidebar ${mobileNavOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-top">
          <div className="brand">
            <div className="brand-row">
              <span className="brand-name">{config.appName}</span>
              <span className="brand-badge">SAA-C03</span>
            </div>
            <button
              type="button"
              className="icon-btn mobile-only"
              onClick={() => setMobileNavOpen(false)}
              aria-label="メニューを閉じる"
            >
              <IconX size={16} />
            </button>
          </div>

          <nav className="nav-section" aria-label="メインナビゲーション">
            <button
              type="button"
              className={`nav-item ${viewMode === "practice" ? "nav-item-active" : ""}`}
              onClick={() => {
                setViewMode("practice");
                setMobileNavOpen(false);
              }}
            >
              <IconBook size={15} />
              <span>演習</span>
            </button>
            <button
              type="button"
              className={`nav-item ${viewMode === "list" ? "nav-item-active" : ""}`}
              onClick={() => {
                setViewMode("list");
                setMobileNavOpen(false);
              }}
            >
              <IconList size={15} />
              <span>問題一覧</span>
              <span className="nav-count tabular-nums">{SAA_C03_QUESTIONS.length}</span>
            </button>
          </nav>

          <div className="nav-section">
            <div className="nav-section-label">出題ドメイン</div>
            <button
              type="button"
              className={`nav-item ${selectedDomain === "all" ? "nav-item-active" : ""}`}
              onClick={() => handleSelectDomain("all")}
            >
              <IconLayers size={14} />
              <span>全ドメイン</span>
              <span className="nav-count tabular-nums">
                {stats.answered}/{stats.total}
              </span>
            </button>
            {SAA_C03_DOMAINS.map((domain) => {
              const ds = domainStats[domain.id];
              return (
                <button
                  key={domain.id}
                  type="button"
                  className={`nav-item ${
                    selectedDomain === domain.id ? "nav-item-active" : ""
                  }`}
                  onClick={() => handleSelectDomain(domain.id)}
                  title={`${domain.code}: ${domain.name}（出題比率 ${domain.weightPercent}%）`}
                >
                  <span className="nav-domain-code tabular-nums">
                    D{domain.id.slice(1)}
                  </span>
                  <span className="nav-domain-name">{domain.shortName}</span>
                  <span className="nav-count tabular-nums">
                    {ds.answered}/{ds.total}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quiet utility footer */}
        <div className="sidebar-footer">
          <button type="button" className="nav-utility-item" onClick={toggleTheme}>
            {isDarkEffective ? <IconSun size={14} /> : <IconMoon size={14} />}
            <span>{isDarkEffective ? "ライトモード" : "ダークモード"}</span>
          </button>
          <button
            type="button"
            className="nav-utility-item"
            disabled={!config.feedbackEnabled}
            onClick={() => {
              setMobileNavOpen(false);
              setFeedbackOpen(true);
            }}
          >
            <IconMessage size={14} />
            <span>要望・不具合を送る</span>
          </button>
          <button
            type="button"
            className="nav-utility-item"
            onClick={() => {
              setMobileNavOpen(false);
              setChangelogOpen(true);
            }}
          >
            <IconHistory size={14} />
            <span className="tabular-nums">v{config.appVersion} 更新履歴</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="main-wrapper">
        {/* Top slim bar */}
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="icon-btn mobile-only"
              onClick={() => setMobileNavOpen(true)}
              aria-label="メニューを開く"
            >
              <IconMenu size={18} />
            </button>

            <div className="status-tabs" role="tablist" aria-label="ステータス絞り込み">
              {(
                [
                  { id: "all", label: "すべて" },
                  { id: "unanswered", label: "未回答" },
                  { id: "incorrect", label: "不正解" },
                ] as { id: StatusFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={statusFilter === tab.id}
                  className={`status-tab ${
                    statusFilter === tab.id ? "status-tab-active" : ""
                  }`}
                  onClick={() => setStatusFilter(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="topbar-right">
            <div className="progress-summary tabular-nums">
              <span>
                進捗 <strong>{stats.answered}</strong>/{stats.total}
              </span>
              <span className="divider-dot" aria-hidden="true" />
              <span>
                正答率 <strong>{stats.answered > 0 ? `${stats.accuracy}%` : "—"}</strong>
              </span>
            </div>

            {stats.answered > 0 && (
              <button
                type="button"
                className={`btn-subtle ${confirmReset ? "btn-subtle-danger" : ""}`}
                onClick={handleResetProgress}
                onBlur={() => setConfirmReset(false)}
                title="ローカルの回答履歴をすべてリセット"
              >
                <IconRotateCcw size={13} />
                <span>{confirmReset ? "本当にリセット" : "履歴リセット"}</span>
              </button>
            )}
          </div>
        </header>

        {/* Progress hairline bar */}
        <div className="progress-track" aria-hidden="true">
          <div
            className="progress-fill"
            style={{ width: `${(stats.answered / stats.total) * 100}%` }}
          />
        </div>

        <main className="main-content">
          {config.maintenanceMode && (
            <div className="maintenance-banner" role="status">
              現在メンテナンス中のため、一部機能を一時停止しています。ローカルでの問題演習は引き続き利用できます。
            </div>
          )}

          {viewMode === "practice" ? (
            <PracticeView
              question={currentQuestion}
              currentIndex={currentIndex}
              totalCount={filteredQuestions.length}
              answerRecord={currentQuestion ? answers[currentQuestion.id] : undefined}
              onSubmitAnswer={handleSubmitAnswer}
              onPrev={handlePrev}
              onNext={handleNext}
              onResetFilters={handleResetFilters}
            />
          ) : (
            <QuestionListView
              questions={filteredQuestions}
              answers={answers}
              onSelectQuestion={handleSelectQuestionFromList}
              onResetFilters={handleResetFilters}
            />
          )}
        </main>
      </div>

      <FeedbackModal
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        siteKey={config.turnstileSiteKey}
        appVersion={config.appVersion}
      />
      <ChangelogModal
        open={changelogOpen}
        onClose={() => setChangelogOpen(false)}
      />
    </div>
  );
}
