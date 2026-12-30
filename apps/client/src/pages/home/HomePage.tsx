import { Link } from "react-router";

export default function HomePage() {
  return (
    <>
      <h1 className="text-title-b-24">홈</h1>
      <Link className="underline" to="/sessions/demo/parties">
        회차별 팟 목록 확인
      </Link>
    </>
  );
}
