import { useEffect, useRef, useState } from "react";
import type { FeedbackCategory, FeedbackResponse } from "../../shared/types";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          action?: string;
          callback?: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
        },
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
  siteKey: string;
  appVersion: string;
}

let turnstileScriptPromise: Promise<void> | null = null;

function loadTurnstileScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.turnstile) return Promise.resolve();
  if (!turnstileScriptPromise) {
    turnstileScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Turnstile の読み込みに失敗しました。"));
      document.head.appendChild(script);
    });
  }
  return turnstileScriptPromise;
}

export function FeedbackModal({
  open,
  onClose,
  siteKey,
  appVersion,
}: FeedbackModalProps) {
  const [category, setCategory] = useState<FeedbackCategory>("feature");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [token, setToken] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [issueUrl, setIssueUrl] = useState<string | null>(null);

  const widgetContainerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!open || !siteKey) return;
    let cancelled = false;

    loadTurnstileScript()
      .then(() => {
        if (cancelled || !widgetContainerRef.current || !window.turnstile) return;
        widgetIdRef.current = window.turnstile.render(
          widgetContainerRef.current,
          {
            sitekey: siteKey,
            action: "feedback",
            callback: (t) => setToken(t),
            "expired-callback": () => setToken(""),
            "error-callback": () => {
              setToken("");
              setError("ボット検証の初期化に失敗しました。再読み込みしてください。");
            },
          },
        );
      })
      .catch(() => {
        if (!cancelled) {
          setError("Turnstile スクリプトの読み込みに失敗しました。");
        }
      });

    return () => {
      cancelled = true;
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
      setToken("");
    };
  }, [open, siteKey]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setIssueUrl(null);

    if (!token) {
      setError("ボット検証が完了するまでお待ちください。");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          title,
          description,
          turnstileToken: token,
          appVersion,
        }),
      });
      const data = (await res.json()) as FeedbackResponse;

      if (!res.ok || !data.ok) {
        setError(data.error ?? "送信に失敗しました。");
      } else {
        setTitle("");
        setDescription("");
        setIssueUrl(data.issueUrl ?? null);
        setSuccessMsg(
          data.dryRun
            ? "送信を受け付けました（ローカル開発モード：GitHub Issue は未起票）。"
            : "ご意見ありがとうございます！GitHub Issue に登録しました。",
        );
      }
    } catch {
      setError("通信エラーが発生しました。時間をおいて再度お試しください。");
    } finally {
      setSubmitting(false);
      setToken("");
      // Turnstile tokens are single-use; always reset after a submission attempt.
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.reset(widgetIdRef.current);
      }
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
    >
      <div className="modal">
        <div className="modal-header">
          <h2 id="feedback-modal-title">要望・不具合を送る</h2>
          <button type="button" className="btn" onClick={onClose}>
            閉じる
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="feedback-category">種別</label>
            <select
              id="feedback-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
            >
              <option value="feature">機能要望</option>
              <option value="bug">不具合報告</option>
              <option value="other">その他</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="feedback-title">タイトル（2〜100文字）</label>
            <input
              id="feedback-title"
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例：〇〇の画面に検索機能を追加してほしい"
            />
          </div>

          <div className="form-field">
            <label htmlFor="feedback-description">詳細（5〜2000文字）</label>
            <textarea
              id="feedback-description"
              rows={5}
              required
              minLength={5}
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="具体的な要望内容や、不具合の再現手順などをご記入ください。"
            />
          </div>

          <div className="form-field">
            <div ref={widgetContainerRef} />
          </div>

          {error && <p className="alert-error">{error}</p>}
          {successMsg && (
            <p className="alert-success">
              {successMsg}{" "}
              {issueUrl && (
                <a href={issueUrl} target="_blank" rel="noreferrer">
                  Issue を確認する
                </a>
              )}
            </p>
          )}

          <div className="form-actions">
            <button type="button" className="btn" onClick={onClose}>
              キャンセル
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || !token}
            >
              {submitting ? "送信中..." : "送信する"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
