import { Link, Outlet, useMatch } from "react-router";
import "./TabLayout.css";

const tabs = [
  { label: "홈", to: "/" },
  { label: "팟", to: "/parties" },
  { label: "채팅", to: "/chats" },
  { label: "MY", to: "/my" },
];

type TabLinkProps = {
  label: string;
  to: string;
  isCurrentSection: boolean;
};

function TabLink({ label, to, isCurrentSection }: TabLinkProps) {
  const isCurrentPage = Boolean(useMatch(to));
  const ariaCurrent = isCurrentPage
    ? "page"
    : isCurrentSection
      ? "location"
      : undefined;

  return (
    <Link to={to} aria-current={ariaCurrent}>
      {label}
    </Link>
  );
}

export default function TabLayout() {
  const isSessionPartiesPage = Boolean(
    useMatch("/sessions/:sessionId/parties"),
  );

  return (
    <div className="tab-layout">
      <main className="tab-layout__content">
        <Outlet />
      </main>

      <nav className="tab-layout__nav" aria-label="하단 메뉴">
        {tabs.map(({ label, to }) => (
          <TabLink
            key={to}
            label={label}
            to={to}
            isCurrentSection={to === "/" && isSessionPartiesPage}
          />
        ))}
      </nav>
    </div>
  );
}
