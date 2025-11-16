# New Frontend (new-front) Guidelines

## 1. 목적
- 기존 `legacy-front`를 대체하여 **코인 커뮤니티 게시판** 전면 개편.
- Django REST 백엔드(`/api/*`)와 완전 호환, 동일 기능 커버 + 향후 확장 고려.
- 아래 지침은 Claude Code가 개발할 때 참고하는 **단일 소스 문서**.

## 2. 레퍼런스 백엔드 스펙 요약
| 리소스 | 엔드포인트 | 비고 |
| --- | --- | --- |
| 갤러리 | `GET /api/galleries/`, `GET /api/galleries/{slug}/` | `search`, `ordering` 지원 |
| 게시글 | `GET/POST /api/posts/`, `GET/PATCH/DELETE /api/posts/{id}/` | `gallery` 필터, `view`, `vote` 액션 |
| 댓글 | `GET/POST /api/comments/`, `POST /api/comments/{id}/vote/` | `post` 필터, parent 대댓글 |
| 핫피드 | `GET /api/hot/` | 48시간 내 추천순 |
| 인증 | `POST /api/auth/jwt/create/`, `POST /api/auth/jwt/refresh/` | SimpleJWT |
| 유저 | `POST /api/users/register/`, `GET/PATCH /api/users/me/`, `POST /api/users/verify/` | 이메일 인증 토큰 |

> 닉네임 필수 규칙: 미로그인 작성/댓글은 `nickname` 없으면 400 (backend/core/serializers.py 로직). UI에서 사전 검증.

## 3. 기술 스택 & 도구
- React 19 + TypeScript + Vite.
- 상태: TanStack Query(서버), Zustand 또는 Jotai(클라이언트). JWT/Refresh 흐름은 Axios 인터셉터 + React Query mutation으로 묶기.
- 스타일: Tailwind CSS + shadcn/ui 또는 Radix 기반 커스텀 컴포넌트.
- 폼: React Hook Form + Zod.
- 아이콘: Lucide.
- 테스트: Vitest + React Testing Library, 핵심 플로우는 Playwright E2E.

## 4. 프로젝트 구조 (제안)
```
src/
├── api/                # Axios 인스턴스 + 엔드포인트 모듈
├── features/           # FSD-ish structure (posts, galleries, comments, auth, profile)
│   └── posts/
│       ├── components/
│       ├── hooks/
│       └── types.ts
├── pages/              # Router-level 컴포넌트
├── stores/             # 클라이언트 상태(Zustand)
├── components/ui/      # 디자인 시스템 (Button, Card, Dialog...)
├── lib/                # util, query key creator, formatter
├── routes/             # route config, loader guards
└── styles/             # globals, tailwind config 확장
```

## 5. 데이터 흐름 & 상태
1. **Axios 인스턴스**: `api/client.ts`에 baseURL (`VITE_API_BASE_URL`) 설정, Authorization 헤더/refresh 처리.
2. **Query Keys**: `lib/queryKeys.ts`에서 create helper → `['posts', { gallery, ordering }]` 식으로 일관.
3. **Optimistic Update**:
   - 게시글/댓글 추천: mutation 직후 local cache update → 실패 시 rollback.
   - 조회수 증가: `/posts/{id}/view/` 결과만 반영.
4. **에러 처리**: 401 → 토큰 재발급, 실패 시 로그인 페이지 redirect. 기타 에러는 toast + query error boundary.
5. **닉네임 입력**: `useAuthStore`의 `isAuthenticated`값으로 nickname 필드 토글, 미입력 시 FormError.

## 6. UI/UX 원칙
- 좌측 갤러리 리스트 고정, 메인 콘텐츠는 카드형 리스트. 모바일에서는 상단 드롭다운으로 전환.
- 다크모드 지원 (prefers-color-scheme), 토글 버튼 제공.
- Loading Skeleton, Empty State, Error Fallback 필수.
- Toast/Alert 컴포넌트로 성공/실패 피드백 통일.
- 접근성: 키보드 포커스, aria-label, 대체 텍스트, 대비 비율 4.5:1 이상.

## 7. 주요 페이지 요구사항
1. **홈(`/`)**: 전체 갤러리 리스트 + 핫피드 일부 카드. 검색바.
2. **갤러리 상세(`/g/:slug`)**:
   - 리스트 필터: 검색, 정렬(최신/조회/추천), 익명글 표시.
   - Notice(`is_notice=true`)는 상단 고정.
3. **게시글 상세(`/g/:slug/:postId`)**:
   - 조회수 즉시 증가, 추천/비추천 버튼, 이미지 뷰어, 신고 placeholder.
   - 댓글 트리(최대 2 depth), 대댓글 접기/펼치기.
4. **게시글 작성/수정**:
   - 갤러리 선택, 제목, 내용(마크다운 지원 optional), 이미지 업로드 허용 여부는 `gallery.allow_images` 참고.
   - 미로그인 시 닉네임 필수, 비번 없이 작성.
5. **핫피드(`/hot`)**: `/api/hot/` 기반 카드. 필터 없음.
6. **인증/회원가입**: 모달 or 페이지. 비밀번호 확인, 동의 체크, 이메일 인증 안내.
7. **프로필**: `/api/users/me/` 필드가 많으므로 탭 분리(기본/연락처/경력/동의).
8. **이메일 인증(`/verify?token=`)**: 토큰 검증 API 호출 → 성공/실패 플래시.

## 8. API 연동 패턴
- `api/endpoints.ts` 예:
  ```ts
  export const fetchPosts = (params) =>
    api.get<PostListResponse>('/posts/', { params });
  export const votePost = (postId, value) =>
    api.post(`/posts/${postId}/vote/`, { value });
  ```
- React Query 훅 랩핑:
  ```ts
  export function usePosts(params) {
    return useQuery({
      queryKey: queryKeys.posts.list(params),
      queryFn: () => fetchPosts(params),
      staleTime: 60_000,
    });
  }
  ```
- 이미지 업로드는 `FormData` 사용. `api` 인스턴스에 `content-type` 자동 설정.

## 9. 인증 & 프로필
- JWT 저장: access/localStorage, refresh/httpOnly 쿠키 대신 localStorage에 저장하되 XSS 주의 (가능하면 secure storage abstraction).
- `useAuthStore`: `{ accessToken, refreshToken, user, login(), logout(), hydrateUser() }`.
- 로그인 흐름: credentials → `/auth/jwt/create/` → store 저장 → `queryClient.invalidateQueries(queryKeys.me)`로 프로필 갱신.
- 회원가입 후 이메일 인증: 백엔드에서 보내는 링크(`FRONT_BASE_URL/verify?token=...`) 처리. 토큰은 24분 만료(backend/users/views.py 참고).

## 10. 테스트 & 품질
- PR 체크리스트:
  1. `npm run lint`
  2. `npm run test`
  3. `npm run build`
- Critical 플로우(P0): 로그인, 게시글 작성, 댓글 작성, 추천, 핫피드 로딩 → Playwright 시나리오.
- Lighthouse 목표 점수: PWA 제외 85+.

## 11. UI 와이어프레임 (텍스트)

### 11.1 글로벌 레이아웃 (Desktop)
```
┌──────────────────────────────────────────────────────────┐
│ Header: 로고 | 검색 | 핫피드 | 로그인/프로필             │
├───────────────┬──────────────────────────────────────────┤
│ Galleries     │  Hero/Hot cards (3열)                    │
│ - 전체보기    │  -------------------------------------   │
│ - 인기        │  Card: [갤러리배지][제목][추천/조회/댓글]│
│ - ...         │  ...                                     │
│ (스크롤)      │  최근 게시글 리스트                     │
├───────────────┴──────────────────────────────────────────┤
│ Footer (정보, 링크)                                      │
└──────────────────────────────────────────────────────────┘
```

### 11.2 갤러리 상세 + 게시글 목록
```
┌───────────────────────────────────────────────┐
│ Breadcrumb > 갤러리명        버튼: 글쓰기    │
│ [검색 입력][정렬 Select][필터 Toggle]        │
├─────┬────────────────────────────────────────┤
│ #   │ [Notice 배지] 제목                      │
│ 추천│ 닉네임 · 시간 · 조회수 · 댓글수         │
├─────┼────────────────────────────────────────┤
│ ... │ 리스트 무한스크롤 or 페이지네이션      │
└─────┴────────────────────────────────────────┘
```

### 11.3 게시글 상세 + 댓글
```
┌───────────────────────────────────────────────┐
│ 제목 [갤러리/닉네임/작성시각]                │
│ 조회수 · 추천수 배치, 버튼: 추천 / 비추천    │
│ -------------------------------------------  │
│ 본문 (이미지 포함)                           │
│ 첨부 썸네일 Grid                              │
├──────────────────────────────────────────────┤
│ 댓글 헤더 [댓글 n개] [정렬: 최신/추천]        │
│ ┌──닉네임 · 시간 · 추천                       │
│ │ 내용                                       │
│ │ 버튼: 추천/비추천/답글                     │
│ ├──┬─ 대댓글 (indent)                         │
│ └──┴─────────────────────────────────────────│
│ 댓글 작성 폼: (닉네임*) + 내용 + 등록        │
└───────────────────────────────────────────────┘
```

### 11.4 인증 모달(로그인 예시)
```
┌────────────┐
│  Login     │
│ [아이디]   │
│ [비밀번호] │
│ ( ) 기억하기    [로그인] 버튼
│ 링크: 비밀번호 찾기 | 회원가입
└────────────┘
```

모바일에서는 갤러리 리스트를 Drawer로 이동하고, 주요 CTA는 하단 고정 버튼으로 노출.

## 12. 향후 To-Do
- 디자인 토큰 정의 (spacing, color, typography).
- i18n 고려 시 `next-intl` 대안 조사.
- 게시글 신고/차단, 말머리, 힛갤 등 후순위 기능 Backlog 정리.

---
이 문서 업데이트 시 changelog 섹션 추가 권장.
