import { LuChevronDown, LuChevronRight, LuHash, LuUsers } from "react-icons/lu";
import profiles from "../../assets/data/profileImages";
import AccountSectionSkeleton from "../../components/common/AccountSectionSkeleton";
import "./transfer-recipients.css";

export function FamilyTransferRecipients({ family, disabled, onSelect }) {
  return (
    <section className="transfer-recipients" aria-labelledby="transfer-family-title">
      <h2 className="transfer-recipient-title" id="transfer-family-title">
        <LuUsers aria-hidden="true" /> 연결된 가족
      </h2>
      {family.status === "loading" && <AccountSectionSkeleton label="연결된 가족을 확인하고 있어요" />}
      {family.status === "error" && (
        <div className="transfer-recipient-notice">
          <p role="status">가족 목록을 불러오지 못했어요.</p>
          <button type="button" className="transfer-recipient-retry" onClick={family.refresh}>가족 목록 다시 조회</button>
        </div>
      )}
      {family.status === "ready" && !family.data.length && (
        <p className="transfer-recipient-notice" role="status">받을 수 있는 가족이 없어요.</p>
      )}
      {family.status === "ready" && family.data.length > 0 && (
        <ul className="transfer-recipient-list">
          {family.data.map((recipient) => {
            const avatar = profiles.find(({ id }) => id === recipient.profileId) ?? profiles[0];
            return (
              <li key={recipient.recipientId}>
                <button type="button" className="transfer-recipient-card" disabled={disabled} onClick={() => onSelect(recipient)}>
                  <img className="transfer-recipient-avatar" alt="" src={avatar.src} width="44" height="44" />
                  <span className="transfer-recipient-copy">
                    <strong>{recipient.receiverName}</strong>
                    <small>{recipient.maskedAccountNum}</small>
                  </span>
                  <LuChevronRight className="transfer-recipient-arrow" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export function ManualTransferRecipient({ open, disabled, onToggle, children }) {
  return (
    <div className="transfer-recipient-manual">
      <button type="button" className="transfer-recipient-manual-button" aria-expanded={open} aria-controls="transfer-manual-form"
        disabled={disabled} onClick={onToggle}>
        <LuHash aria-hidden="true" />
        <span>계좌번호로 보내기</span>
        <LuChevronDown className="transfer-recipient-chevron" aria-hidden="true" />
      </button>
      <div className="transfer-recipient-manual-content" id="transfer-manual-form" hidden={!open}>{children}</div>
    </div>
  );
}
