# momo-client

momo client 레포입니다.

## 로컬 실행

- Node.js `22.22.2` 사용
- pnpm `10.33.0`

```bash
pnpm install --frozen-lockfile
pnpm dev
```

- 공통 컴포넌트 확인(Storybook) `pnpm storybook`
- 린트 `pnpm lint`
- 코드 형식 정리 `pnpm format`
- 코드 형식 검사 `pnpm format:check`
- 타입 검사 `pnpm typecheck`
- 빌드 `pnpm build`

## 앱 구조&페이지 추가

- `apps/client/src/app/`에서 앱 진입점, 전역 스타일, 라우터, 레이아웃을 관리한다.
- 페이지는 `apps/client/src/pages/`에 만들고 `apps/client/src/app/router/AppRouter.tsx`에 등록한다. 하단 탭바가 필요한 페이지는 `TabLayout` 아래에 등록한다.
- 같은 페이지의 로딩·빈 목록·오류는 해당 페이지 안에서 처리한다. 직접 접속하거나 공유할 수 있어야 하는 독립 화면은 별도 라우트로 분리한다.
- 페이지 전용 컴포넌트와 훅은 해당 페이지 폴더에 둔다. 다른 페이지의 전용 코드는 직접 가져오지 않고, 여러 화면에서 재사용하는 코드는 책임에 맞는 공통 위치로 옮긴다.
- `app`은 페이지와 공통 코드를 조립한다.
- `shared/`와 `features/`는 필요한 코드가 생길 때 추가한다. `shared/`에는 여러 기능에서 쓰는 공통 코드(예: API 클라이언트)를, `features/`에는 특정 기능의 UI와 로직(예: 팟 참여)을 둔다.
- `shared/`는 `app`, `pages`, `features`의 코드를 가져오지 않는다.
- `@/`는 `apps/client/src/`를 가리킨다.
