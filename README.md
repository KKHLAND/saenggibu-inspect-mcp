# saenggibu-inspect-mcp

**2026학년도 고등학교 학교생활기록부(생기부) 기재 금지 항목 · 대입 블라인드 원칙 · 영어 약자 · NEIS 바이트 점검용 MCP(Model Context Protocol) 서버**입니다.

Claude Desktop, Cursor, Antigravity, Claude Code 등 MCP를 지원하는 모든 AI 도구에 연결해 생기부 문장의 기재 불가 표현과 대입 블라인드 위반 여부를 즉시 점검할 수 있습니다.

- **Zero-dependency**: 외부 npm 패키지 없이 Node.js 20+만으로 동작합니다.
- **무료 · API 키 불필요**: 규칙 기반 즉시 점검으로 별도 AI API 키가 필요 없습니다.
- **로컬(stdio) + 원격(Vercel Streamable HTTP)** 동시 지원.
- **개인정보 보호**: 주민번호·전화번호·이메일·도로명 주소·학교명 패턴을 자동 마스킹하며, 요청 본문을 저장·로그하지 않습니다.
- **AI 대필 금지 원칙 준수**: 2026학년도 기재요령에 따라 완성 문장을 대신 쓰지 않고 문제 구절과 수정 방향·용어 치환·오탈자 교정만 제시합니다.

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

## 빠른 시작

### 1. 로컬 stdio 연결 (Claude Desktop · Cursor · Antigravity · Claude Code)

저장소를 클론합니다(외부 패키지 설치 불필요):

```bash
git clone https://github.com/KKHLAND/saenggibu-inspect-mcp.git
```

사용 중인 MCP 클라이언트의 설정 파일에 아래 항목을 추가하세요.

```json
{
  "mcpServers": {
    "saenggibu-inspect": {
      "command": "node",
      "args": ["/절대경로/saenggibu-inspect-mcp/bin/stdio.mjs"]
    }
  }
}
```

### 2. 원격 Streamable HTTP 연결 (Vercel 배포 또는 로컬 HTTP 서버)

**로컬 HTTP 실행:**
```bash
npm start   # http://localhost:3333/api/mcp
```

**Vercel 배포:**
이 저장소를 그대로 Vercel에 Import해 배포하면 `https://<배포-도메인>/api/mcp` 엔드포인트가 즉시 생성됩니다.

```json
{
  "mcpServers": {
    "saenggibu-inspect": {
      "url": "https://<배포-도메인>/api/mcp"
    }
  }
}
```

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

> 최종 판단 기준: 보편화된 명사 해당 여부와 기재 적절성은 입력 주체인 교사 및 학교 학업성적관리위원회(해당 학년도 학교생활기록부 기재요령) 기준에 따릅니다.

---

## 테스트

```bash
npm test
```

## 관련 프로젝트
- [KKHLAND/multi-inspection](https://github.com/KKHLAND/multi-inspection) — 담임 교사용 생기부 다중 점검 웹앱 (PDF 일괄 업로드 · AI 정밀 점검 · 통합 엑셀)
- [KKHLAND/interview-gen](https://github.com/KKHLAND/interview-gen) — 생기부 점검 및 대입 맞춤 면접 질문·답변 생성기

## 라이선스
MIT License
