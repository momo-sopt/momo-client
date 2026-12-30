import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <main>
      <h1 className="text-title-b-24">페이지를 찾을 수 없어요.</h1>
      <Link className="underline" to="/">
        홈으로 돌아가기
      </Link>
    </main>
  );
}
