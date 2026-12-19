import { CHANGELOG_ENTRIES } from "../../shared/changelog";

interface ChangelogModalProps {
  open: boolean;
  onClose: () => void;
}

export function ChangelogModal({ open, onClose }: ChangelogModalProps) {
  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="changelog-modal-title"
    >
      <div className="modal">
        <div className="modal-header">
          <h2 id="changelog-modal-title">更新履歴（Changelog）</h2>
          <button type="button" className="btn" onClick={onClose}>
            閉じる
          </button>
        </div>

        {CHANGELOG_ENTRIES.map((entry) => (
          <section key={entry.version} className="changelog-entry">
            <div className="changelog-meta">
              <strong>v{entry.version}</strong>
              <span style={{ color: "var(--muted)", fontSize: "0.85rem" }}>
                {entry.date}
              </span>
            </div>
            <ul className="changelog-list">
              {entry.changes.map((c, idx) => (
                <li key={idx}>
                  <span className="badge">{c.type}</span>
                  {c.text}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
