import { Link } from "react-router";

export default function HomePage() {
  return (
    <>
      <h1>홈</h1>
      <Link to="/sessions/demo/parties">회차별 팟 목록 확인</Link>
    </>
  );
}
