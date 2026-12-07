import { useCallback, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  LuArrowRight, LuBell, LuCalendarDays, LuCheck, LuChevronRight, LuClipboardList,
  LuCoins, LuGift, LuLineChart, LuSettings, LuTarget, LuUsers,
} from "react-icons/lu";
import Account from "../../components/common/Account";
import HomePendingRequests from "../../components/Notification/HomePendingRequests";
import profiles from "../../assets/data/profileImages";
import smartMoli from "../../assets/img/common/smartMoli.svg";
import { fetchChildManagementInfo } from "../../services/user";
import { fetchMyAccount, setAccountType } from "../../store/reducers/Account/account";
import { setActiveChild } from "../../store/reducers/Auth/user";
import isLogin from "../../utils/isLogin";
import { useLinkedChildren } from "../../utils/useLinkedChildren";
import { useResource } from "../../utils/useResource";
import "./ParentHome.css";

const sections = [
  { href: "/allowance", title: "용돈 관리", detail: "요청과 지급", icon: LuGift },
  { href: "/mission", title: "미션 관리", detail: "요청과 완료", icon: LuClipboardList },
  { href: "/loan/main", title: "대출 관리", detail: "지급과 상환", icon: LuCoins },
  { href: "/invest", title: "모의투자", detail: "주문과 보유 종목", icon: LuLineChart },
  { href: "/activity/calendar", title: "돈 캘린더", detail: "날짜별 기록", icon: LuCalendarDays },
  { href: "/education/goals", title: "공유 저축 목표", detail: "목표 진행률", icon: LuTarget },
];

const number = new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 2 });

function policyValue(amount, unit) {
  return amount == null || !Number.isFinite(Number(amount)) ? "—" : number.format(amount) + unit;
}

function FamilyPicker({ family, children, child, onSelect }) {
  return (
    <section className="parent-home-family" aria-labelledby="parent-home-family-title">
      <div className="parent-home-section-heading">
        <h2 id="parent-home-family-title">조회 자녀</h2>
        <Link className="parent-home-text-action" to="/mypage"><LuUsers aria-hidden="true" />가족 관리</Link>
      </div>
      {family.status === "loading" && <p className="paper-muted" role="status">연결된 자녀를 확인 중이에요.</p>}
      {family.status === "error" && <div className="paper-inline-state" role="alert">
        <p>연결된 자녀를 불러오지 못했어요.</p>
        <button className="paper-small-button" type="button" onClick={family.refresh}>다시 시도</button>
      </div>}
      {family.status === "ready" && children.length === 0 && <p className="paper-muted">연결된 자녀가 없어요.</p>}
      {children.length > 0 && (
        <ul className="parent-home-children">
          {children.map((member) => (
            <li key={member.id}>
              <button type="button" aria-pressed={child?.id === member.id} onClick={() => onSelect(member)}>
                <img src={(profiles.find(({ id }) => String(id) === String(member.profileId)) || profiles[0]).src}
                  width="32" height="32" alt="" />
                <span>{member.name}</span>
                {child?.id === member.id && <LuCheck className="parent-home-child-check" aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function FeatureLinks({ child, signedIn }) {
  const title = child ? child.name + "의 관리 메뉴" : signedIn ? "자녀 관리 메뉴" : "보호자 서비스";
  return (
    <section className="parent-home-features" aria-labelledby="parent-home-features-title">
      <h2 id="parent-home-features-title">{title}</h2>
      <ul className="parent-home-feature-list">
        {sections.map(({ href, title: label, detail, icon: Icon }, index) => (
          <li key={href}>
            <Link to={href} aria-label={label} aria-describedby={"parent-feature-description-" + index}>
              <span className="parent-home-feature-icon" aria-hidden="true"><Icon /></span>
              <span className="parent-home-feature-copy"><strong>{label}</strong><span id={"parent-feature-description-" + index}>{detail}</span></span>
              <LuChevronRight className="parent-home-feature-arrow" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ChildPolicy({ child, resource }) {
  const policy = resource.data;
  return (
    <section className="parent-home-policy" aria-labelledby="parent-home-policy-title">
      <div className="parent-home-section-heading">
        <h2 id="parent-home-policy-title">관리 조건</h2>
        <Link className="parent-home-text-action" to={"/mypage/child/" + child.id}><LuSettings aria-hidden="true" />설정 보기</Link>
      </div>
      {resource.status === "loading" && !policy && <p className="paper-muted" role="status">관리 조건을 확인 중이에요.</p>}
      {resource.status === "error" && <div className="paper-inline-state" role="alert">
        <p>관리 조건을 불러오지 못했어요.</p>
        <button className="paper-small-button" type="button" onClick={resource.refresh}>다시 시도</button>
      </div>}
      {policy && <dl className="parent-home-policy-values">
        <div><dt>기준 금리</dt><dd>{policyValue(policy.baseRate, "%")}</dd></div>
        <div><dt>신청당 대출 상한액</dt><dd>{policyValue(policy.loanLimit, "만원")}</dd></div>
        <div><dt>모의 주문당 상한액</dt><dd>{policyValue(policy.investLimit, "만원")}</dd></div>
      </dl>}
    </section>
  );
}

export default function Home() {
  const dispatch = useDispatch();
  const signedIn = isLogin();
  const viewer = useSelector((state) => state.user.userInfo?.sn);
  const unread = useSelector((state) => state.noti.owner === String(viewer)
    ? state.noti.noti.filter(({ readAt }) => !readAt).length : 0);
  const selected = useSelector((state) => state.user.selectedChildSn);
  const family = useLinkedChildren(signedIn ? viewer : null);
  const children = family.data || [];
  const child = children.find((member) => member.id === String(selected)) ?? (children.length === 1 ? children[0] : undefined);
  const childId = child?.id;
  const loadChild = useCallback((signal) => fetchChildManagementInfo(childId, signal), [childId]);
  const details = useResource(child ? String(viewer) + ":" + childId : null, loadChild);
  const accountRequest = useRef(null);

  const loadAccount = useCallback(() => {
    accountRequest.current?.abort();
    accountRequest.current = dispatch(fetchMyAccount());
  }, [dispatch]);

  useEffect(() => {
    dispatch(setAccountType(signedIn ? 1 : 0));
    if (!signedIn || !viewer) return;
    loadAccount();
    return () => accountRequest.current?.abort();
  }, [dispatch, signedIn, viewer, loadAccount]);

  return (
    <main className="paper-workspace parent-home" lang="ko">
      <header className="parent-home-header">
        <Link to="/" className="paper-brand" aria-label="iSOL 홈">iSOL</Link>
        {signedIn && <nav aria-label="보호자 설정" className="parent-home-tools">
          <Link to="/notification" aria-describedby={unread ? "guardian-unread-notice" : undefined}>
            <LuBell aria-hidden="true" /><span>알림</span>
            {unread > 0 && <><span className="notification-home-badge" aria-hidden="true">{unread > 99 ? "99+" : unread}</span>
              <span hidden id="guardian-unread-notice">안 읽은 알림 {unread}건</span></>}
          </Link>
          <Link to="/mypage"><LuSettings aria-hidden="true" /><span>마이페이지</span></Link>
        </nav>}
      </header>
      <section className="parent-home-hero" aria-labelledby="parent-home-title">
        <div className="parent-home-intro">
          <div>
            <h1 id="parent-home-title">보호자 홈</h1>
            <p>아이의 용돈과 저축 생활을 함께 살펴봐요.</p>
            {!signedIn && (
              <div className="parent-home-actions">
                <Link className="parent-home-primary" to="/login">로그인 <LuArrowRight aria-hidden="true" /></Link>
                <Link className="parent-home-secondary" to="/signup">회원가입</Link>
              </div>
            )}
          </div>
          <img src={smartMoli} width="252" height="191" alt="" />
        </div>
        {signedIn && <Account onRetry={loadAccount} />}
      </section>
      {signedIn ? (
        <>
          <HomePendingRequests viewer={viewer} />
          <FamilyPicker family={family} children={children} child={child} onSelect={(member) => dispatch(setActiveChild(member))} />
          <div className={"parent-home-content" + (child ? " has-policy" : "")}>
            <FeatureLinks child={child} signedIn />
            {child && <ChildPolicy child={child} resource={details} />}
          </div>
        </>
      ) : <FeatureLinks signedIn={false} />}
    </main>
  );
}
