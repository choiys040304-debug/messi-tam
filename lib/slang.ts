/**
 * 카톡·문자에서 자주 보이는 줄임말·신조어 사전.
 * 브라우저 안에서만 찾으므로 대화가 서버로 전송되지 않는다.
 *
 * 새 단어 추가: SLANG 배열에 { word, meaning, example, tip } 한 줄을 넣으면 된다.
 * - aliases: 같은 뜻의 다른 표기 (띄어쓰기·영문 대소문자는 자동으로 무시)
 * - '썸', '각'처럼 한 글자이거나 평범한 단어와 겹치는 말은 대화 속 자동 찾기에서 오탐이 나므로 넣지 않는다.
 */
export interface SlangEntry {
  word: string
  aliases?: string[]
  meaning: string
  example: string
  tip: string
}

export const SLANG: SlangEntry[] = [
  // ── 초성 줄임말 ──
  { word: 'ㅇㅇ', meaning: '응, 그래', example: 'ㅇㅇ 이따 봐', tip: '가벼운 동의예요. 친한 사이라면 같이 ㅇㅇ로 답해도 돼요.' },
  { word: 'ㅇㅋ', aliases: ['ㅇㅋㅇㅋ'], meaning: '오케이, 알겠어', example: 'ㅇㅋ 그때 보자', tip: '확인했다는 뜻이라 따로 답하지 않아도 대화가 끝나도 괜찮아요.' },
  { word: 'ㄴㄴ', meaning: '노노, 아니야', example: 'ㄴㄴ 그거 아님', tip: '거절이나 부정이에요. 왜 아닌지 물어보면 대화가 이어져요.' },
  { word: 'ㄱㄱ', meaning: '고고, 가자·하자', example: '밥 ㄱㄱ?', tip: '제안에 동의할 때 쓰는 말이에요. 좋으면 "ㄱㄱ"로 똑같이 답하면 돼요.' },
  { word: 'ㄱㅊ', aliases: ['ㄱㅊㄱㅊ'], meaning: '괜찮아', example: 'ㄱㅊ 신경 쓰지 마', tip: '진짜 괜찮은지 애매하면 "진짜 괜찮아?" 하고 한 번 더 챙겨 주세요.' },
  { word: 'ㄹㅇ', meaning: '레알, 진짜', example: 'ㄹㅇ 맛있음', tip: '강조하는 말이에요. 공감하면 "ㄹㅇ"나 "인정"으로 받아 주세요.' },
  { word: 'ㅇㅈ', meaning: '인정', example: 'ㅇㅈ 그건 맞지', tip: '내 말에 동의한다는 뜻이에요.' },
  { word: 'ㄱㅅ', aliases: ['ㄱㅅㄱㅅ'], meaning: '감사', example: '자료 ㄱㅅ', tip: '고맙다는 뜻이에요. "ㄴㄴ 별거 아님"처럼 가볍게 받으면 돼요.' },
  { word: 'ㅈㅅ', meaning: '죄송, 미안', example: 'ㅈㅅ 늦음', tip: '가벼운 사과예요. 괜찮으면 "ㄱㅊ"로 답해 주세요.' },
  { word: 'ㅊㅋ', aliases: ['ㅊㅋㅊㅋ'], meaning: '축하', example: '합격 ㅊㅋㅊㅋ', tip: '"ㄱㅅㄱㅅ"나 "고마워!"로 답하면 돼요.' },
  { word: 'ㅎㅇ', meaning: '하이, 안녕', example: 'ㅎㅇ 뭐함', tip: '인사예요. 똑같이 "ㅎㅇ"로 받아도 돼요.' },
  { word: 'ㅂㅂ', aliases: ['ㅂㅇ', 'ㅃㅇ', 'ㅃㅃ'], meaning: '바이바이, 잘 가', example: '나 먼저 감 ㅂㅂ', tip: '대화를 끝내는 인사예요.' },
  { word: 'ㄷㄷ', aliases: ['ㅎㄷㄷ'], meaning: '덜덜, 놀랍거나 무섭다', example: '시험 범위 ㄷㄷ', tip: '놀랐다는 반응이에요. "그치 미쳤음"처럼 같이 놀라 주면 좋아요.' },
  { word: 'ㅁㄹ', meaning: '몰라', example: 'ㅁㄹ 알아서 해', tip: '정말 모를 수도, 귀찮거나 서운한 걸 수도 있어요. 앞뒤 분위기를 같이 보세요.' },
  { word: 'ㅇㄷ', meaning: '어디', example: 'ㅇㄷ야?', tip: '위치를 묻는 말이에요.' },
  { word: 'ㅅㄱ', aliases: ['ㅅㄱㅇ'], meaning: '수고, 수고해', example: '오늘 ㅅㄱ', tip: '헤어질 때나 일이 끝났을 때 쓰는 인사예요.' },
  { word: 'ㅊㅊ', meaning: '추천', example: '맛집 ㅊㅊ 좀', tip: '추천을 부탁하는 말이에요.' },
  { word: 'ㄱㄴ', meaning: '가능', example: '내일 ㄱㄴ?', tip: '되는지 묻는 말이에요. "ㄱㄴ"이나 "ㄴㄴ"로 짧게 답해도 돼요.' },
  { word: 'ㄹㅈㄷ', meaning: '레전드, 대단하다', example: '어제 경기 ㄹㅈㄷ', tip: '엄청나다는 감탄이에요.' },
  { word: 'ㅁㅊ', meaning: '미쳤다 (놀람·감탄)', example: 'ㅁㅊ 이게 된다고?', tip: '욕이라기보다 놀람이나 감탄일 때가 많아요.' },
  { word: 'ㅇㄱㄹㅇ', meaning: '이거 레알, 이거 진짜야', example: 'ㅇㄱㄹㅇ 꿀팁임', tip: '강하게 강조하는 말이에요.' },
  { word: 'ㅂㄷㅂㄷ', meaning: '부들부들, 화나서 떨림', example: '아 ㅂㄷㅂㄷ', tip: '장난스럽게 화났다는 표현이에요. 진짜 화난 건지 분위기를 보세요.' },
  { word: 'ㄱㅇㄷ', meaning: '개이득, 아주 이득', example: '1+1 ㄱㅇㄷ', tip: '좋은 일이 생겼다는 뜻이에요.' },
  { word: 'ㅈㄱㄴ', meaning: '제목이 곧 내용', example: 'ㅈㄱㄴ', tip: '할 말을 제목·첫 줄에 다 적었다는 뜻이에요.' },
  { word: 'ㅂㄱㅅㄷ', aliases: ['ㅂㄱㅍ'], meaning: '보고 싶다 / 배고파', example: 'ㅂㄱㅅㄷ', tip: '"ㅂㄱㅅㄷ"는 보고 싶다, "ㅂㄱㅍ"는 배고파예요.' },
  { word: 'ㅇㅉ', aliases: ['ㅇㅉㄹㄱ'], meaning: '어쩔, 어쩌라고', example: 'ㅇㅉ', tip: '장난스러운 받아치기예요. 친한 사이에서만 써요.' },
  { word: 'ㄱㄷ', aliases: ['ㄱㄷㄱㄷ'], meaning: '기다려', example: 'ㄱㄷ 5분만', tip: '잠깐 기다려 달라는 말이에요.' },
  { word: 'ㅇㄴ', meaning: '아니 (어이없을 때)', example: 'ㅇㄴ 이게 뭐야', tip: '어이없거나 놀랐을 때 앞에 붙이는 말이에요.' },
  { word: 'ㅈㅂ', meaning: '제발', example: 'ㅈㅂ 답장 좀', tip: '간절히 부탁하는 말이에요.' },
  { word: 'ㄴㅇㅂㅈ', meaning: '노인정, 인정 못 해', example: 'ㄴㅇㅂㅈ', tip: '동의하지 않는다는 장난스러운 표현이에요.' },

  // ── 대화·연락 ──
  { word: '읽씹', meaning: '읽고 답장하지 않음', example: '왜 읽씹해?', tip: '서운하다는 뜻이에요. 바빴다면 이유를 짧게 말해 주세요.' },
  { word: '안읽씹', meaning: '메시지를 읽지도 않고 답하지 않음', example: '하루 종일 안읽씹이네', tip: '연락이 안 돼서 서운하다는 말이에요.' },
  { word: '칼답', meaning: '바로 하는 답장', example: '칼답 감사', tip: '빨리 답해 줘서 좋다는 뜻이에요.' },
  { word: '선톡', meaning: '먼저 보내는 연락', example: '웬일로 선톡?', tip: '먼저 연락해서 반갑다는 뜻일 때가 많아요.' },
  { word: '갠톡', meaning: '개인 톡, 1:1 대화', example: '갠톡으로 말할게', tip: '단톡방 말고 따로 얘기하자는 뜻이에요.' },
  { word: '단톡', aliases: ['단톡방'], meaning: '단체 톡방', example: '단톡에 올려 줘', tip: '여러 명이 있는 대화방이에요.' },
  { word: '프사', meaning: '프로필 사진', example: '프사 바꿨네?', tip: '관심의 표현일 때가 많아요. 가볍게 받아 주세요.' },
  { word: '상메', meaning: '상태 메시지', example: '상메 무슨 뜻이야?', tip: '프로필 아래 적힌 한 줄 문구예요.' },
  { word: '무물', meaning: '무엇이든 물어보세요', example: '무물 받아요', tip: '궁금한 걸 아무거나 물어보라는 뜻이에요.' },
  { word: 'TMI', meaning: '너무 많은 정보 (굳이 안 알려 줘도 되는 얘기)', example: 'TMI지만 나 오늘 3시간 잠', tip: '사소한 얘기를 꺼내는 말이에요. 리액션해 주면 좋아해요.' },
  { word: '많관부', meaning: '많은 관심 부탁드려요', example: '새 영상 올림 많관부', tip: '홍보하는 말이에요. 봤다고 한마디 해 주면 좋아요.' },
  { word: '반모', meaning: '반말 모드, 반말로 하자', example: '우리 반모 할래?', tip: '친해지고 싶다는 신호예요.' },
  { word: '존모', meaning: '존댓말 모드', example: '존모 하실까요?', tip: '존댓말로 하자는 뜻이에요.' },

  // ── 감정·반응 ──
  { word: '킹받네', aliases: ['킹받아', '킹받는', '킹받'], meaning: '열받네 (장난스럽게)', example: '아 진짜 킹받네 ㅋㅋ', tip: '대부분 장난이에요. 진지하게 사과하기보다 같이 웃어 넘기면 돼요.' },
  { word: '어쩔티비', aliases: ['저쩔티비'], meaning: '어쩌라고 (장난)', example: '어쩔티비~', tip: '장난스러운 말싸움이에요. 친한 사이에서만 써요.' },
  { word: '현타', meaning: '현실 자각 타임, 갑자기 허무해짐', example: '시험 끝나니까 현타 옴', tip: '공감해 주거나 위로해 주면 좋아요.' },
  { word: '멘붕', meaning: '멘탈 붕괴, 정신이 혼란스러움', example: '과제 날아가서 멘붕', tip: '힘든 상황이에요. "헐 괜찮아?" 하고 챙겨 주세요.' },
  { word: '마상', meaning: '마음의 상처', example: '나 좀 마상...', tip: '서운하다는 뜻이에요. 장난이어도 한마디 달래 주세요.' },
  { word: '웃프다', aliases: ['웃픈'], meaning: '웃기면서 슬프다', example: '이거 완전 웃프다', tip: '씁쓸한 웃음이에요.' },
  { word: '웃참', meaning: '웃음 참기', example: '수업 중에 웃참 실패', tip: '너무 웃겼다는 얘기예요.' },
  { word: '갑분싸', meaning: '갑자기 분위기 싸해짐', example: '내 농담에 갑분싸', tip: '분위기가 어색해졌다는 뜻이에요.' },
  { word: '노잼', aliases: ['핵노잼'], meaning: '재미없음', example: '그 영화 노잼', tip: '' },
  { word: '꿀잼', meaning: '아주 재미있음', example: '오늘 꿀잼이었다', tip: '즐거웠다는 뜻이에요. "나도!"로 받아 주면 좋아요.' },
  { word: '노답', meaning: '답이 없음, 해결이 안 됨', example: '이 과제 노답이다', tip: '막막하다는 하소연이에요.' },
  { word: '극혐', meaning: '극도로 혐오함, 너무 싫음', example: '벌레 극혐', tip: '아주 싫다는 강한 표현이에요.' },
  { word: '실화냐', aliases: ['실화임'], meaning: '진짜야? 믿을 수 없다', example: '이 가격 실화냐', tip: '놀랐다는 반응이에요.' },
  { word: '뭥미', meaning: '뭐임? 뭐야?', example: '이게 뭥미', tip: '황당하다는 반응이에요.' },
  { word: '할많하않', meaning: '할 말은 많지만 하지 않겠다', example: '오늘 회의... 할많하않', tip: '불만이 있다는 뜻이에요. 무슨 일인지 물어봐 주세요.' },
  { word: '감다살', meaning: '감 다 살았다, 센스가 돌아옴', example: '이번 신곡 감다살', tip: '칭찬이에요.' },
  { word: '감다뒤', meaning: '감 다 뒤졌다, 센스가 사라짐', example: '요즘 감다뒤임', tip: '센스가 떨어졌다는 장난스러운 말이에요.' },
  { word: '럭키비키', meaning: '오히려 좋아, 긍정적으로 생각하기', example: '비 와서 집콕, 완전 럭키비키잖아', tip: '나쁜 일도 좋게 보는 긍정 표현이에요.' },
  { word: '오히려좋아', meaning: '안 좋아 보여도 오히려 잘됐다', example: '취소됐네? 오히려 좋아', tip: '긍정적인 반응이에요.' },
  { word: '가보자고', meaning: '해 보자, 가자 (의욕)', example: '내일 여행 가보자고', tip: '신나 있다는 뜻이에요. 같이 텐션을 맞춰 주세요.' },
  { word: '찐텐', meaning: '진짜 텐션, 진심으로 신남', example: '선물 받고 찐텐 나옴', tip: '진심으로 기뻐한다는 뜻이에요.' },

  // ── 칭찬·평가 ──
  { word: '레전드', aliases: ['레게노'], meaning: '전설적이다, 대단하다', example: '이 장면 레게노', tip: '엄청나다는 감탄이에요.' },
  { word: '존맛', aliases: ['존맛탱', 'JMT', 'ㅈㅁㅌ'], meaning: '아주 맛있음', example: '여기 떡볶이 존맛탱', tip: '맛있다는 강한 표현이에요.' },
  { word: '존예', meaning: '아주 예쁨', example: '오늘 사진 존예', tip: '칭찬이에요. "고마워"로 받으면 돼요.' },
  { word: '존잘', meaning: '아주 잘생김 / 아주 잘함', example: '이 배우 존잘', tip: '칭찬이에요.' },
  { word: '꾸안꾸', meaning: '꾸민 듯 안 꾸민 듯 자연스러움', example: '오늘 꾸안꾸 느낌', tip: '자연스럽게 멋있다는 칭찬이에요.' },
  { word: '넘사벽', meaning: '넘을 수 없는 사차원의 벽, 수준 차이가 큼', example: '쟤 실력은 넘사벽', tip: '상대가 아주 뛰어나다는 뜻이에요.' },
  { word: '띵작', meaning: '명작 (모양이 비슷한 글자로 바꾼 말)', example: '이 드라마 띵작', tip: '아주 좋은 작품이라는 칭찬이에요.' },
  { word: '킹정', aliases: ['킹정합니다'], meaning: '완전 인정', example: 'ㅇㅇ 킹정', tip: '강한 동의예요.' },
  { word: '쌉가능', meaning: '완전 가능', example: '그거 쌉가능', tip: '충분히 된다는 자신감이에요.' },
  { word: '쌉인정', meaning: '완전 인정', example: '쌉인정', tip: '강한 동의예요.' },
  { word: '인생샷', meaning: '인생 최고의 사진', example: '여기서 인생샷 건짐', tip: '사진이 잘 나왔다고 칭찬해 주면 좋아요.' },
  { word: '귀염뽀짝', meaning: '아주 귀엽다', example: '강아지 귀염뽀짝', tip: '' },
  { word: '댕댕이', meaning: '멍멍이, 강아지', example: '우리 댕댕이 봐', tip: '강아지 사진엔 칭찬이 최고의 답장이에요.' },
  { word: '그잡채', meaning: '그 자체', example: '여름 그잡채', tip: '딱 그 느낌이라는 뜻이에요.' },
  { word: '개꿀', meaning: '아주 좋음, 이득', example: '오늘 휴강 개꿀', tip: '좋은 일이 생겼다는 뜻이에요.' },

  // ── 생활·약속 ──
  { word: '점메추', meaning: '점심 메뉴 추천해 줘', example: '점메추 좀', tip: '메뉴 하나 골라 주면 돼요.' },
  { word: '저메추', meaning: '저녁 메뉴 추천해 줘', example: '저메추 ㄱㄱ', tip: '메뉴 하나 골라 주면 돼요.' },
  { word: '얼죽아', meaning: '얼어 죽어도 아이스 아메리카노', example: '나 얼죽아임', tip: '겨울에도 아이스만 마시는 사람이에요.' },
  { word: '생파', meaning: '생일 파티', example: '토요일 생파 올 거지?', tip: '초대예요. 갈 수 있는지 답해 주세요.' },
  { word: 'N빵', aliases: ['엔빵', '1/N'], meaning: '돈을 사람 수대로 나눠 냄', example: '오늘 N빵 하자', tip: '정산 얘기예요. 계좌나 금액을 확인하세요.' },
  { word: '혼밥', meaning: '혼자 밥 먹기', example: '오늘 혼밥함', tip: '같이 먹자고 해 볼 기회일 수도 있어요.' },
  { word: '혼술', meaning: '혼자 술 마시기', example: '오랜만에 혼술', tip: '' },
  { word: '오운완', meaning: '오늘 운동 완료', example: '오운완!', tip: '칭찬해 주면 좋아해요.' },
  { word: '갓생', meaning: '부지런하고 모범적인 삶', example: '이번 방학엔 갓생 산다', tip: '응원해 주세요.' },
  { word: '소확행', meaning: '작지만 확실한 행복', example: '퇴근길 붕어빵이 소확행', tip: '' },
  { word: '스불재', meaning: '스스로 불러온 재앙', example: '밤샘은 스불재', tip: '자기 탓이라는 자조예요. 웃으며 공감해 주세요.' },
  { word: '국룰', meaning: '국민 룰, 당연한 규칙', example: '치킨엔 콜라가 국룰', tip: '누구나 그렇게 한다는 뜻이에요.' },
  { word: '사바사', aliases: ['케바케'], meaning: '사람 by 사람 / 케이스 by 케이스, 경우마다 다름', example: '그건 사바사지', tip: '' },
  { word: '별다줄', meaning: '별걸 다 줄인다', example: '별다줄 ㅋㅋ', tip: '줄임말이 너무 많다는 장난이에요.' },
  { word: '손민수', meaning: '남이 가진 걸 따라 사는 것', example: '네 가방 손민수 해도 돼?', tip: '따라 사도 되냐는 칭찬 섞인 말이에요.' },
  { word: '존버', meaning: '끝까지 버티기', example: '월급날까지 존버', tip: '응원해 주면 좋아요.' },
  { word: '중꺾마', meaning: '중요한 건 꺾이지 않는 마음', example: '시험 망해도 중꺾마', tip: '포기하지 않겠다는 다짐이에요.' },
  { word: '알잘딱깔센', meaning: '알아서 잘 딱 깔끔하고 센스 있게', example: '알잘딱깔센으로 부탁해', tip: '센스 있게 알아서 해 달라는 부탁이에요.' },
  { word: '꿀팁', meaning: '아주 유용한 정보', example: '꿀팁 공유함', tip: '고맙다고 하면 돼요.' },

  // ── 관계 ──
  { word: '썸타다', aliases: ['썸타', '썸탐', '썸남', '썸녀'], meaning: '사귀기 전 서로 호감을 주고받는 사이', example: '요즘 썸타는 사람 있어', tip: '연애 얘기예요. 궁금한 걸 물어봐 주세요.' },
  { word: '밀당', meaning: '밀고 당기기, 관심을 줬다 뺐다 함', example: '밀당하지 마', tip: '연락이나 태도가 애매하다는 불만일 수 있어요.' },
  { word: '플러팅', meaning: '호감을 표현하며 꼬시는 말이나 행동', example: '이거 플러팅이야?', tip: '' },
  { word: '금사빠', meaning: '금방 사랑에 빠지는 사람', example: '나 금사빠임', tip: '' },
  { word: '자만추', meaning: '자연스러운 만남 추구', example: '소개팅보단 자만추', tip: '' },
  { word: '찐친', meaning: '진짜 친한 친구', example: '우리 찐친이잖아', tip: '친밀감의 표현이에요.' },
  { word: '남사친', aliases: ['여사친'], meaning: '남자인 친구 / 여자인 친구', example: '그냥 남사친이야', tip: '연인이 아니라 친구라는 뜻이에요.' },
  { word: '인싸', aliases: ['핵인싸'], meaning: '사람들과 잘 어울리는 사람', example: '역시 인싸', tip: '' },
  { word: '아싸', meaning: '아웃사이더, 무리에 잘 어울리지 않는 사람 ("아싸!"처럼 신나서 외치는 말일 수도 있어요)', example: '나 원래 아싸임', tip: '스스로를 낮추는 농담일 때가 많아요.' },
  { word: '낄끼빠빠', meaning: '낄 때 끼고 빠질 때 빠져라', example: '낄끼빠빠 해야지', tip: '눈치껏 행동하라는 뜻이에요.' },
  { word: '너T야', aliases: ['너티야', '너 T야', 'T야?'], meaning: '공감 대신 사실만 말하냐 (MBTI의 T 성향)', example: '아니 너 T야?', tip: '위로가 필요했다는 뜻이에요. 해결책보다 공감을 먼저 해 주세요.' },

  // ── 말투·대화 기술 ──
  { word: '팩폭', meaning: '팩트 폭력, 사실로 아프게 찌름', example: '팩폭 그만해', tip: '너무 직설적이었다는 반응이에요.' },
  { word: '뇌절', meaning: '같은 드립을 지나치게 반복함', example: '그만해 뇌절이야', tip: '그 농담은 그만하라는 뜻이에요.' },
  { word: '억까', meaning: '억지로 까기, 억지 비난', example: '그건 억까지', tip: '부당한 비판이라는 뜻이에요.' },
  { word: '억빠', meaning: '억지로 빨아 주기, 지나친 칭찬', example: '억빠 아님 진짜임', tip: '' },
  { word: '핑프', meaning: '핑거 프린세스·프린스, 검색 안 하고 묻기만 하는 사람', example: '핑프냐 ㅋㅋ', tip: '직접 찾아보라는 핀잔이에요.' },
  { word: '엄근진', meaning: '엄격·근엄·진지', example: '갑자기 엄근진', tip: '분위기가 진지해졌다는 뜻이에요.' },
  { word: '머선129', aliases: ['머선일이고'], meaning: '무슨 일이고, 무슨 일이야', example: '이게 머선129', tip: '놀란 반응이에요.' },
  { word: '반박시니말맞', aliases: ['반박시 니말맞', '반박시 니말이맞음'], meaning: '반박하면 네 말이 맞다', example: '내 생각엔 그래. 반박시 니말맞', tip: '내 의견일 뿐이니 편하게 받아 달라는 뜻이에요.' },
  { word: '킹리적갓심', meaning: '합리적 의심 (강조)', example: '이건 킹리적갓심이다', tip: '' },
]

/** 비교용: 띄어쓰기 없애고 영문은 소문자로 */
function compact(s: string) {
  return s.replace(/\s+/g, '').toLowerCase()
}

function formsOf(entry: SlangEntry) {
  return [entry.word, ...(entry.aliases ?? [])].map(compact)
}

/**
 * 대화 글에서 사전에 있는 단어를 찾는다.
 * 긴 단어부터 찾고 찾은 자리는 지워서, '안읽씹' 안의 '읽씹'처럼 겹치는 말이 중복으로 잡히지 않게 한다.
 */
export function findSlangInTexts(texts: string[]): SlangEntry[] {
  // 대화 글은 띄어쓰기를 그대로 둔다. 띄어쓰기를 지우면 '반 모임'이 '반모'로 잡히는 식의 오탐이 생긴다.
  let text = texts.join('\n').toLowerCase()
  const candidates = SLANG.flatMap((entry) =>
    [entry.word, ...(entry.aliases ?? [])].map((form) => ({ entry, form: form.toLowerCase() })),
  ).sort(
    (a, b) => b.form.length - a.form.length,
  )

  const found = new Set<SlangEntry>()
  for (const { entry, form } of candidates) {
    if (!form || !text.includes(form)) continue
    found.add(entry)
    text = text.split(form).join(' ')
  }
  // 사전 순서대로 보여준다
  return SLANG.filter((e) => found.has(e))
}

/** 단어 찾기 칸: 정확히 같은 말이 먼저, 그다음 일부가 겹치는 말 */
export function searchSlang(query: string): SlangEntry[] {
  const q = compact(query)
  if (!q) return []
  const exact = SLANG.filter((e) => formsOf(e).includes(q))
  const partial = SLANG.filter(
    (e) => !exact.includes(e) && (formsOf(e).some((f) => f.includes(q)) || (q.length >= 2 && e.meaning.includes(query.trim()))),
  )
  return [...exact, ...partial].slice(0, 8)
}

export function naverDictUrl(word: string) {
  return `https://ko.dict.naver.com/#/search?query=${encodeURIComponent(word.trim())}`
}
