# 상업 구조 개편 인수인계

## 상태
2026-12-23 사용자의 전체 반영 승인 후 웹사이트·sales 도메인·YouTube 이름과 소개를 공개 반영했다. LinkedIn Company Page도 아래 후속 확인값으로 개설했으며 Instagram만 대상 계정 로그인 확인이 남았다.
기준 저장소: https://github.com/jhbropark/bbbb
기준 커밋: 92c00d3f4fce14d40507a4644a8291fa12b94672

## 구현
- 브랜드 설명: src/data/brand.ts 단일 소스, 웹 카피·SEO·AI 엔티티에 적용.
- 홈: 한 화면 히어로, 기본 로딩·강제 스크롤 시퀀스 제거. 기존 시네마틱은 ?cinematic 옵트인으로 보존.
- 문제별 진입: 6개 고객 상황 → 5개 서비스.
- 서비스: /ko/services/, /en/services/, 각 서비스 상세 경로.
- 서비스 ID: moa-film, patient-hcp, medical-rnd, medical-beauty, exhibition-interactive.
- 세일즈: /ko/sales/, /en/sales/. 고객·문제·결과물·R&D 구분·진행 절차·준비 항목·FAQ.
- 세일즈 호스트: sales.bbbb.beauty의 /, /ko/, /en/은 해당 세일즈 경로로 연결하도록 vercel.json 조건 추가. 실제 sales 도메인의 루트→한국어 세일즈 페이지 연결과 한·영 페이지 HTTP 200을 확인했다.
- 문의: 서비스 query를 안정된 ID로 전달. 필수 6개 항목, 선택 일정·예산·검수 접기. 서버에는 현지화한 서비스명을 전달한다.
- 접수 확정: HTTP 성공만으로 완료 처리하지 않고 ok:true, status:stored, 일치하는 lead_id 확인.
- 기존 api/brief.js는 변경하지 않았다. 운영 CRM 연결·실제 접수는 배포 후 별도 확인 대상이다.
- 포트폴리오: 유형/분야 두 축 필터. Client Work/Medical Education/Medical Beauty는 현재 공개 사례 0개로 표시, 서비스 목록으로 안내.
- 상세 첫 화면: 유형·의뢰 구분·담당 범위·의료 검수·제작 결과물·임상 효능 주장 여부.
- 창업자: 개인 LinkedIn은 설립자 링크로 명시, Organization.sameAs에서 분리. 검증되지 않은 Company Page URL은 추가하지 않음.

## 검수
- tsc --noEmit, eslint ., Vite build, generate-seo.mjs.
- scripts/check-commerce.mjs: 5개 서비스·6개 문제·8개 증거·10개 정적 서비스 상세·16개 정적 프로젝트·CRM 중계 모의 상태 테스트.
- 브라우저: 한·영 14개 서비스/세일즈 경로 × 1440/390px, 총 28회 렌더·언어·수평 넘침 검사.
- 5개 서비스 선택 전달, 모바일 메뉴와 언어 전환 시 query 보존 확인.
- 로컬 문의 모의 서버에서 성공/미확정 응답 오류·입력 보존 확인. 실제 고객 문의·메일·CRM 쓰기 없음.
- 독립 코드 검수 에이전트는 파일 접근 제한으로 수행하지 못했다. 위 검수는 주 작업자와 구현 담당자의 검사이며 독립 검수 완료로 주장하지 않는다.

## 로컬 미리보기
- 127.0.0.1:4188: site/dist 결과물. 프로젝트 상위 qa/preview-server.mjs 사용.
- 이 로컬 서버의 /api/brief는 모의 접수다. 실서버·실제 CRM 접수 확인으로 간주하지 말 것.
- 127.0.0.1:4187: Vite 개발 서버.
- qa/는 사이트 소스와 별도이며 공개 배포에 포함하지 않는다.

## 공개 반영 게이트
1. 웹사이트·공개 저장소 반영 범위 최종 확인.
2. 원격 main 변경 여부 확인 후 기준 커밋과 비교, 충돌이면 변경분만 재적용.
3. Vercel 프로젝트의 Git 저장소/루트/메인 및 sales 도메인 연결 확인.
4. 배포 후 한·영 직접 진입·새로고침·모바일 메뉴·필터·서비스→문의·정적 SEO 확인.
5. 테스트 모드가 실제 저장이나 메일을 만들지 않는지 검증한 경우에만 운영 dry-run 수행. 일반 허위 리드를 운영 CRM에 생성하지 않는다.
6. 소셜은 BRAND.md 문구로 통일하되 계정·작성 권한을 확인하고 게시 후 라이브 재검증. 개인 LinkedIn 이름·프로필 이미지·핸들은 변경하지 않는다.

## 공개 반영 결과 (2026-12-23)
- 구현 커밋: b60b60c7d1684449743815fa4855cc226a006bab. 원격 25개 파일은 검수한 로컬 원본과 바이트 단위로 일치했다.
- Vercel: bbbb 프로젝트의 Production Ready, 배포 ID 5JGaSfEXKN3WyHLwKws5gGQqJFyp. 실제 bbbb.beauty와 sales.bbbb.beauty 콘텐츠 확인.
- 운영 브라우저 검수: 한·영 14개 경로 × 1440/390px = 28회, 모두 제목·푸터 표시 및 수평 넘침 없음. 320px에서 5개 서비스 문의 자동선택과 필수 6개 필드 확인.
- 운영 문의 검수: qa:true, dry_run:true 요청에 HTTP 200 및 status:dry_run 응답. 중계 응답만 확인했으며 실제 리드 저장·메일 전달 성공으로 주장하지 않는다.
- YouTube: https://www.youtube.com/@bbbb.beauty, 채널 ID UCXGrV7o-6sAulpZqRNeTFkQ. bbbb MEDICAL VISUAL 및 BRAND.md 영문 소개 반영 후 Studio 새로고침과 공개 페이지에서 확인. 핸들·이미지·업로드·기타 링크 유지.
- Instagram [blocked]: 현재 기본 세션은 sia.haus_official. 대상 bbbb.beauty_official의 정확한 저장 로그인 없음. 다른 계정은 변경하지 않았으며 격리 Sub-profile ig-bbbb-beauty 로그인 화면 준비. 사용자가 대상 계정에 직접 로그인한 뒤 이름·소개만 반영한다.
- LinkedIn 완료: 사용자가 직원 11–50명·비상장기업으로 직접 확인했다. 표준 Company Page https://www.linkedin.com/company/bbbb-medical-visual/ (companyID 144286598)를 생성했고 이름·태그라인·소개·규모·유형·웹사이트를 공개 About 페이지 새로고침 후 검증했다. 개인 프로필은 변경하지 않았다. 회사 링크는 Company LinkedIn, 개인 링크는 Founder LinkedIn으로 분리하고 Organization.sameAs에는 회사 URL만 포함한다.
- 독립 코드 검수 미완료 사실은 그대로 유지한다. QA 기록은 프로젝트 상위 qa/production-*.json에 보관한다.
