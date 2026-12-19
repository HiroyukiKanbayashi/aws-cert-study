import { useEffect, useState } from "react";
import type { AnswerRecord, StudyQuestion } from "../../shared/quizTypes";
import { getDomainById } from "../data/saaC03Questions";
import {
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconRotateCcw,
  IconX,
} from "./Icons";

interface PracticeViewProps {
  question: StudyQuestion | undefined;
  currentIndex: number;
  totalCount: number;
  answerRecord: AnswerRecord | undefined;
  onSubmitAnswer: (question: StudyQuestion, selectedIds: string[]) => void;
  onPrev: () => void;
  onNext: () => void;
  onResetFilters: () => void;
}

export function PracticeView({
  question,
  currentIndex,
  totalCount,
  answerRecord,
  onSubmitAnswer,
  onPrev,
  onNext,
  onResetFilters,
}: PracticeViewProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isRetrying, setIsRetrying] = useState(false);

  // Sync selection when switching questions or when answerRecord updates
  useEffect(() => {
    if (!question) {
      setSelectedIds([]);
      setIsRetrying(false);
      return;
    }
    if (answerRecord) {
      setSelectedIds(answerRecord.selectedOptionIds);
      setIsRetrying(false);
    } else {
      setSelectedIds([]);
      setIsRetrying(false);
    }
  }, [question?.id, answerRecord?.answeredAt]);

  const isSubmitted = Boolean(answerRecord) && !isRetrying;

  // Keyboard shortcuts: 1-5 select, Enter submit/next, ArrowLeft/ArrowRight navigate
  useEffect(() => {
    if (!question) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "ArrowLeft" && currentIndex > 0) {
        e.preventDefault();
        onPrev();
        return;
      }
      if (e.key === "ArrowRight" && currentIndex < totalCount - 1) {
        e.preventDefault();
        onNext();
        return;
      }

      if (!isSubmitted && e.key >= "1" && e.key <= "9") {
        const idx = Number(e.key) - 1;
        const opt = question.options[idx];
        if (opt) {
          e.preventDefault();
          toggleOption(opt.id);
        }
        return;
      }

      if (e.key === "Enter" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        if (!isSubmitted && selectedIds.length === question.selectCount) {
          e.preventDefault();
          onSubmitAnswer(question, selectedIds);
        } else if (isSubmitted && currentIndex < totalCount - 1) {
          e.preventDefault();
          onNext();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [question, isSubmitted, selectedIds, currentIndex, totalCount, onPrev, onNext, onSubmitAnswer]);

  if (!question) {
    return (
      <div className="empty-state">
        <p className="empty-state-title">該当する問題がありません</p>
        <p className="empty-state-desc">
          選択中のドメインまたはステータス条件に一致する問題が見つかりませんでした。
        </p>
        <button type="button" className="btn" onClick={onResetFilters}>
          絞り込みを解除する
        </button>
      </div>
    );
  }

  const domain = getDomainById(question.domainId);

  const toggleOption = (optionId: string) => {
    if (isSubmitted) return;
    if (question.type === "single") {
      setSelectedIds([optionId]);
      return;
    }
    setSelectedIds((prev) => {
      if (prev.includes(optionId)) {
        return prev.filter((id) => id !== optionId);
      }
      if (prev.length >= question.selectCount) {
        return [...prev.slice(1), optionId];
      }
      return [...prev, optionId];
    });
  };

  const handleSubmit = () => {
    if (selectedIds.length !== question.selectCount) return;
    onSubmitAnswer(question, selectedIds);
  };

  const handleRetry = () => {
    setSelectedIds([]);
    setIsRetrying(true);
  };

  const canSubmit = !isSubmitted && selectedIds.length === question.selectCount;

  return (
    <article className="practice-container">
      {/* Meta header */}
      <div className="question-meta">
        <div className="question-meta-left">
          <span className="pill pill-mono">{question.examCode}</span>
          {domain && (
            <span className="pill">
              {domain.code}: {domain.shortName}
            </span>
          )}
          <span className="question-id tabular-nums">{question.id}</span>
        </div>
        <div className="question-counter tabular-nums">
          {currentIndex + 1} / {totalCount}
        </div>
      </div>

      {/* Question title & scenario */}
      <header className="question-header">
        <h2 className="question-title">{question.title}</h2>
        <p className="question-scenario">{question.scenario}</p>
        <div className="question-instruction">
          {question.type === "multiple"
            ? `当てはまる選択肢を ${question.selectCount} つ選んでください（選択中: ${selectedIds.length} / ${question.selectCount}）`
            : "最も適切な選択肢を 1 つ選んでください"}
        </div>
      </header>

      {/* Options list */}
      <div
        className="options-list"
        role={question.type === "single" ? "radiogroup" : "group"}
        aria-label="回答の選択肢"
      >
        {question.options.map((option, idx) => {
          const isSelected = selectedIds.includes(option.id);
          const isCorrectOption = question.correctOptionIds.includes(option.id);

          let stateClass = "";
          if (isSubmitted) {
            if (isCorrectOption) {
              stateClass = "option-correct";
            } else if (isSelected && !isCorrectOption) {
              stateClass = "option-incorrect";
            } else {
              stateClass = "option-dimmed";
            }
          } else if (isSelected) {
            stateClass = "option-selected";
          }

          return (
            <button
              key={option.id}
              type="button"
              className={`option-item ${stateClass}`}
              onClick={() => toggleOption(option.id)}
              disabled={isSubmitted}
              aria-pressed={isSelected}
            >
              <span className="option-key tabular-nums" aria-hidden="true">
                {option.id}
              </span>
              <span className="option-text">{option.text}</span>
              <span className="option-indicator" aria-hidden="true">
                {isSubmitted ? (
                  isCorrectOption ? (
                    <IconCheck size={16} className="icon-correct" />
                  ) : isSelected ? (
                    <IconX size={16} className="icon-incorrect" />
                  ) : null
                ) : (
                  <span className="option-shortcut tabular-nums">{idx + 1}</span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Action bar */}
      <div className="practice-actions">
        {!isSubmitted ? (
          <button
            type="button"
            className="btn btn-primary"
            disabled={!canSubmit}
            onClick={handleSubmit}
          >
            回答を確定する
          </button>
        ) : (
          <div className="practice-actions-submitted">
            <button type="button" className="btn" onClick={handleRetry}>
              <IconRotateCcw size={14} />
              もう一度解く
            </button>
            {currentIndex < totalCount - 1 && (
              <button type="button" className="btn btn-primary" onClick={onNext}>
                次の問題へ
                <IconChevronRight size={15} />
              </button>
            )}
          </div>
        )}

        <div className="practice-nav">
          <button
            type="button"
            className="btn btn-ghost"
            disabled={currentIndex <= 0}
            onClick={onPrev}
            aria-label="前の問題"
          >
            <IconChevronLeft size={15} />
            前へ
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            disabled={currentIndex >= totalCount - 1}
            onClick={onNext}
            aria-label="次の問題"
          >
            次へ
            <IconChevronRight size={15} />
          </button>
        </div>
      </div>

      {/* Immediate explanation panel */}
      {isSubmitted && answerRecord && (
        <section className="explanation-section" aria-live="polite">
          <div
            className={`verdict-bar ${
              answerRecord.isCorrect ? "verdict-correct" : "verdict-incorrect"
            }`}
          >
            <div className="verdict-main">
              {answerRecord.isCorrect ? (
                <IconCheck size={17} />
              ) : (
                <IconX size={17} />
              )}
              <span className="verdict-label">
                {answerRecord.isCorrect ? "正解" : "不正解"}
              </span>
              <span className="verdict-answer tabular-nums">
                正答: {question.correctOptionIds.join(", ")}
              </span>
            </div>
            <span className="verdict-attempts tabular-nums">
              回答回数 {answerRecord.attempts}
            </span>
          </div>

          <div className="explanation-block">
            <h3 className="explanation-heading">解説</h3>
            <p className="explanation-summary">{question.summary}</p>
          </div>

          <div className="takeaway-box">
            <div className="takeaway-label">試験のポイント</div>
            <p className="takeaway-text">{question.keyTakeaway}</p>
          </div>

          <div className="explanation-block">
            <h3 className="explanation-heading">各選択肢の正誤理由</h3>
            <ul className="option-explanations">
              {question.options.map((option) => {
                const isCorrectOption = question.correctOptionIds.includes(option.id);
                const wasSelected = answerRecord.selectedOptionIds.includes(option.id);
                return (
                  <li key={option.id} className="option-explanation-item">
                    <div className="option-explanation-head">
                      <span
                        className={`option-badge tabular-nums ${
                          isCorrectOption ? "badge-correct" : "badge-neutral"
                        }`}
                      >
                        {option.id}
                      </span>
                      <span
                        className={`option-verdict-tag ${
                          isCorrectOption ? "text-correct" : "text-muted"
                        }`}
                      >
                        {isCorrectOption ? "正解" : "不正解"}
                      </span>
                      {wasSelected && (
                        <span className="pill-subtle">あなたの選択</span>
                      )}
                    </div>
                    <p className="option-explanation-body">{option.explanation}</p>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="services-row">
            <span className="services-label">関連サービス</span>
            <div className="services-tags">
              {question.services.map((service) => (
                <span key={service} className="pill">
                  {service}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="shortcut-hint">
        ショートカット: <code>1</code>-<code>{question.options.length}</code> 選択 /{" "}
        <code>Enter</code> 確定・次へ / <code>←</code> <code>→</code> 問題移動
      </div>
    </article>
  );
}
