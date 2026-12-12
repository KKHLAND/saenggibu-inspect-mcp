# saenggibu-inspect-mcp

**2026학년도 고등학교 학교생활기록부(생기부) 기재 금지 항목 · 대입 블라인드 원칙 · 영어 약자 · NEIS 바이트 점검용 MCP(Model Context Protocol) 서버**입니다.

Claude, ChatGPT, Antigravity, Cursor, Claude Code 등 MCP를 지원하는 AI 도구에 연결해 생기부 문장의 기재 불가 표현과 대입 블라인드 위반 여부를 바로 점검할 수 있습니다.

- **설치 불필요(원격 URL)**: 배포된 URL 한 줄만 AI 도구에 등록하면 바로 사용 가능합니다.
- **Zero-dependency(로컬 실행)**: 외부 npm 패키지 없이 Node.js 20+만으로 오프라인 실행도 가능합니다.
- **무료 · API 키 불필요**: 규칙 기반 즉시 점검으로 별도 AI API 키가 필요 없습니다.
- **개인정보 보호**: 주민번호·전화번호·이메일·도로명 주소·학교명 패턴을 자동 마스킹하며, 요청 본문을 저장·로그하지 않습니다.
- **AI 대필 금지 원칙 준수**: 2026학년도 기재요령에 따라 완성 문장을 대신 쓰지 않고 문제 구절과 수정 방향·용어 치환·오탈자 교정만 제시합니다.

---

## 선생님용 초간단 사용 가이드 (비개발자용)

### 방법 1. 가장 쉬운 방법 — 원격 URL 등록 (프로그램 설치 없음 · 추천)

> 배포된 MCP URL: **`https://saenggibu-inspect-mcp.vercel.app/api/mcp`** *(직접 Vercel에 배포한 경우 본인 도메인으로 대체)*

1. **Claude (웹 · 데스크톱)**
   - **설정(Settings) → 플러그인 → 커넥터(Connectors) → 커스텀 커넥터 추가**
   - 이름: `생기부 점검` / URL: `https://saenggibu-inspect-mcp.vercel.app/api/mcp` 입력 후 저장
2. **ChatGPT (웹)**
   - **설정 → 앱 및 커넥터(Apps & Connectors)**에서 사용자 지정 MCP 커넥터 추가
   - URL에 `https://saenggibu-inspect-mcp.vercel.app/api/mcp` 입력
3. **Antigravity · Cursor · Claude Code**
   - MCP 설정 파일에 아래 내용 추가:
     ```json
     {
       "mcpServers": {
         "saenggibu-inspect": {
           "url": "https://saenggibu-inspect-mcp.vercel.app/api/mcp"
         }
       }
     }
     ```

### 방법 2. 내 PC에서만 실행 — 로컬 stdio (외부 서버 전송 없음)

학교 보안 정책상 외부 URL 연결이 어렵거나 완전 오프라인으로 쓰고 싶을 때 사용합니다. 외부 패키지 설치(`npm install`)도 필요 없습니다.

1. PC에 [Node.js (20 이상 LTS)](https://nodejs.org)를 한 번만 설치합니다.
2. 이 페이지 상단의 **Code → Download ZIP**으로 내려받아 압축을 풉니다(예: `C:\saenggibu-inspect-mcp`).
   *(또는 터미널에서 `git clone https://github.com/KKHLAND/saenggibu-inspect-mcp.git`)*
3. Claude Desktop · Cursor · Antigravity의 MCP 설정 파일에 아래 내용을 추가합니다:
   ```json
   {
     "mcpServers": {
       "saenggibu-inspect": {
         "command": "node",
         "args": ["C:/saenggibu-inspect-mcp/bin/stdio.mjs"]
       }
     }
   }
   ```
   *(Mac이면 `"/Users/사용자명/saenggibu-inspect-mcp/bin/stdio.mjs"`처럼 본인 경로로 입력)*

### 연결 후 채팅창 질문 예시

연결을 마친 뒤 평소처럼 채팅창에 물어보면 자동으로 MCP 도구가 실행됩니다.

- *"아래 1학년 자율활동 문장에 2026 기재 금지 항목이나 블라인드 위반이 있는지 점검해 줘."*
- *"이 세특 문장의 영어 약자(`AI`, `GPS`, `CRISPR`, `YouTube` 등) 허용 여부를 확인해 줘."*
- *"이 행특 문장이 2026 NEIS 300자(900바이트)를 넘는지 계산해 줘."*
- *"2026 대입 블라인드 원칙 위반 사례표랑 과제형 수행평가 금지 기준 알려 줘."*

> **유의사항**
> - 학생 성명 등 개인 식별 정보는 빼고 서술형 문장만 붙여넣으세요.
> - 2026 기재요령에 따라 AI가 써 준 문장을 학생부에 그대로 붙여넣지 말고, 지적된 항목의 수정 방향만 참고해 교사가 직접 작성하세요.
> - 보편화된 명사 해당 여부와 최종 기재 적절성은 교사 및 학교 학업성적관리위원회(해당 학년도 기재요령) 기준에 따릅니다.

---

## 제공하는 기능

### Tools (5종)

| 도구 이름 | 기능 설명 |
|---|---|
| `inspect_saenggibu_text` | 2026 기재요령·대입 블라인드·영어 약자·나이스 특수문자·맞춤법/띄어쓰기 종합 점검 |
| `check_blind_violations` | 대입 블라인드 원칙(교명·교훈/상징·학교 유형/기숙사·지역명/지자체/지역 교육청·특정 대학/기관) 집중 점검 |
| `check_english_abbreviations` | 영어 약자·과학/수학 단위 허용 여부(`AI, DNA, LED, GPS, MRI, CEO, SNS, PPT, cm, m, kg` 등), 상호명 금지(`YouTube, Instagram, Google` 등), 전공자용 전문 약어 판별 |
| `get_prohibited_rules` | 2026 기재 금지 항목, 강화 작성 원칙(생성형 AI 문구·학생 초안·과제형 수행평가), 블라인드 위반 사례표, 실무 우회 표현 팁을 주제별·키워드별로 조회 |
| `check_neis_bytes` | 2026 NEIS 기준(한글 3B, 줄바꿈 2B, 영문·숫자·공백 1B) 영역별 최대 글자 수·바이트 초과 계산 (창체·세특 500자/1500B, 행특 300자/900B) |

### Resources (3종)
- `saenggibu://rules/2026-guide` — 2026학년도 고등학교 생기부 점검 기준 전문
- `saenggibu://rules/blind-examples` — 대입 블라인드 원칙 위반 유형별 잘못된 사례 vs 수정 사례표
- `saenggibu://rules/english-abbreviations` — 영어 약자·단위 허용 및 주의 기준

### Prompts (2종)
- `inspect_saenggibu_deep` — 도구 점검 + 문맥상 문제(AI 대필 의심·과장·단순 나열·비문) 종합 검토 프롬프트
- `blind_check_review` — 대입 블라인드 원칙 집중 검토 프롬프트

---

## 주요 점검 기준 요약 (2026학년도 고등학교)

1. **주요 기재 금지 항목 (전 항목 공통 · 위반)**
   - 공인어학시험(TOEIC·TOEFL·TEPS·IELTS·OPIc·HSK·JLPT 등) 및 인증시험(한국사능력검정 등)
   - 교외 대회·수상 실적 및 수상경력 외 서술형 항목의 '대회' 용어·참가 사실
   - 민간 자격증·국가기술자격증 명칭과 취득 사실(자격증 항목 외)
   - 논문(학회지) 투고·등재, 소논문(R&E 포함), ISBN 등록 도서 출간
   - 특허·실용신안·상표·디자인 등 지식재산권 출원·등록 및 관련 활동
   - 어학연수·해외 봉사·해외 캠프 등 해외 활동 실적
   - 부모(친인척 포함) 사회·경제적 지위 암시, 장학생·장학금 관련 내용
   - 구체적 특정 대학명·기관명·상호명·브랜드명(YouTube·Instagram·Google 등)·외부 강사명
   - 모의고사·전국연합학력평가 및 사설 모의고사 성적·등급·백분위
2. **2026학년도 강화된 작성 원칙**
   - 생성형 AI 활용 문구 그대로 입력 금지 (사실과 다르거나 과장 시 '학생성적 관련 비위')
   - 학생 작성 초안 제출·반영 금지 (수업 산출물·자기평가서 등은 참고 자료로만 활용)
   - 과제형 수행평가 반영 금지 (정규 수업 시간 내 교사가 직접 관찰한 과정만 기록)
3. **대입 블라인드 원칙 (학교·지역 유추 금지)**
   - 교명 직접·간접 언급 (`OO고`, 본교 특색 사업·고유 축제명)
   - 교훈·교표·교목·교화·교가·학교 상징 언급
   - 학교 유형 암시 (`과학고·외고·자사고·국제고·영재고·특목고·기숙사 생활` 등)
   - 지역명·지자체·지역 교육청 언급 (`남양주시 소재`, `경기도교육청` 등 → `지역 소재`, `교육청`)
   - 특정 대학·기관 연계 (`OO대학교 교수님`, `OO박물관` → `대학 전문가`, `지역 박물관`)
4. **영어 약자 및 우회 표현**
   - 허용 예시: 일상 통용 약어(`CEO, PD, UCC, SNS, PPT, IT, TV, PAPS`), 보편화된 과학·기술·의료 용어(`AI, DNA, LED, GPS, MRI`), 과학·수학 단위(`cm, m, kg` 등)
   - 금지: 상호명·브랜드명(`YouTube, Instagram, Google` 등)
   - 주의: 비전공자에게 낯선 전공자용 전문 약어 한글 풀어쓰기, `특강`·`캠프` 등 우회 표현을 교육과정 내 활동 용어로 순화

---

## 로컬 개발 · 테스트 · 직접 배포

```bash
npm test    # stdio + Streamable HTTP 통합 테스트
npm start   # 로컬 HTTP MCP 서버 실행 (http://localhost:3333/api/mcp)
```

Vercel에 직접 배포하려면 이 저장소를 Vercel에서 Import해 배포하면 바로 `/api/mcp`가 활성화됩니다.

## 관련 프로젝트
- [KKHLAND/multi-inspection](https://github.com/KKHLAND/multi-inspection) — 담임 교사용 생기부 다중 점검 웹앱 (PDF 일괄 업로드 · AI 정밀 점검 · 통합 엑셀)
- [KKHLAND/interview-gen](https://github.com/KKHLAND/interview-gen) — 생기부 점검 및 대입 맞춤 면접 질문·답변 생성기

## 라이선스
MIT License
