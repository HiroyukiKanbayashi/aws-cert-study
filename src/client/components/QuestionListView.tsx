import type { AnswerMap, StudyQuestion } from "../../shared/quizTypes";
import { getDomainById } from "../data/saaC03Questions";
import { IconCheck, IconX } from "./Icons";

interface QuestionListViewProps {
  questions: StudyQuestion[];
  answers: AnswerMap;
  onSelectQuestion: (questionId: string) => void;
  onResetFilters: () => void;
}

export function QuestionListView({
  questions,
  answers,
  onSelectQuestion,
  onResetFilters,
}: QuestionListViewProps) {
  if (questions.length === 0) {
    return (
      <div className="empty-state">
        <p className="empty-state-title">該当する問題がありません</p>
        <p className="empty-state-desc">
          絞り込み条件を変更して再度確認してください。
        </p>
        <button type="button" className="btn" onClick={onResetFilters}>
          絞り込みを解除する
        </button>
      </div>
    );
  }

  return (
    <div className="list-container">
      <div className="list-header-row">
        <span>問題</span>
        <span>ドメイン</span>
        <span>状態</span>
      </div>
      <div className="list-body" role="list">
        {questions.map((q, idx) => {
          const domain = getDomainById(q.domainId);
          const record = answers[q.id];
          return (
            <button
              key={q.id}
              type="button"
              role="listitem"
              className="list-row"
              onClick={() => onSelectQuestion(q.id)}
            >
              <span className="list-col-title">
                <span className="list-index tabular-nums">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="list-title-text">{q.title}</span>
              </span>
              <span className="list-col-domain">
                {domain ? domain.shortName : q.domainId}
              </span>
              <span className="list-col-status">
                {!record ? (
                  <span className="status-text status-unanswered">未回答</span>
                ) : record.isCorrect ? (
                  <span className="status-text status-correct">
                    <IconCheck size={14} />
                    正解
                  </span>
                ) : (
                  <span className="status-text status-incorrect">
                    <IconX size={14} />
                    不正解
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
