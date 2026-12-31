# @momo/icons

SVG 파일을 React 아이콘 컴포넌트로 변환해 제공합니다.

## 아이콘 추가하기

1. SVG 파일을 알맞은 폴더에 넣습니다.
   - `svg/mono/`: 단색 아이콘. 모든 색이 `currentColor`로 바뀝니다. 색이 지정되지 않은 도형도 포함합니다. (`mask` 안의 색은 모양을 가리는 용도라 유지)
   - `svg/color/`: 여러 색을 쓰는 아이콘. 원래 색을 유지합니다.
2. 루트에서 아래 명령을 실행합니다.

```bash
pnpm --filter "@momo/icons" generate
```

`src/icons/`는 자동으로 생성되므로 직접 수정하지 않습니다.

SVG를 추가·수정·삭제한 뒤에는 `generate`를 실행하고, SVG 원본과 생성된 파일을 함께 커밋합니다.

## 파일명

영문 소문자로 시작하는 `이름-icon.svg` 형식의 kebab-case로 짓습니다. `mono`와 `color`를 통틀어 이름이 겹치면 안 됩니다.

- `check-icon.svg` → `CheckIcon`

## 사용하기

```tsx
import { CheckIcon } from "@momo/icons";

<CheckIcon width={24} height={24} color="red" />;
```

- 단색 아이콘은 부모의 글자 색을 따르며, `color`나 `className`으로 바꿀 수 있습니다.
- 아이콘은 기본으로 `aria-hidden="true"`입니다. 아이콘만 있는 버튼에는 버튼에 `aria-label`을 넣습니다.
