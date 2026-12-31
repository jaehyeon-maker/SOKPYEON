/* =========================================================
   가스 판독기 v0.1
   - 3초 음식 판독 / 내 배 기록 & 지뢰 음식 Top 3 / 3분 가스 빼기 루틴
   - 참고용 생활 가이드 (의학적 진단이 아님)
   ========================================================= */

const RISK = [
  { e: '🟢', l: '안심', cls: 'safe' },
  { e: '🟡', l: '주의', cls: 'warn' },
  { e: '🔴', l: '위험', cls: 'danger' }
];

const STATES = [
  { e: '😌', l: '편안' },
  { e: '😮‍💨', l: '살짝 더부룩' },
  { e: '🎈', l: '가스 심함' }
];

const CATS = ['전체', '한식·국물', '밥·면·빵', '고기·단백질', '채소·과일', '유제품·음료', '간식·배달'];

/* r: 0 안심 / 1 주의 / 2 위험 */
const FOODS = [
  // ---------- 한식·국물 ----------
  { id: 'gukbap', n: '국밥', c: '한식·국물', r: 2, cause: '프룩탄(양파·마늘) · 고지방', why: '진한 사골·돼지 국물에 양파·마늘이 기본으로 들어가고 기름기까지 겹쳐요.', tip: '국물은 절반만, 양파 건더기는 빼고 고기와 밥 위주로 드세요.', k: '돼지국밥 순대국밥 소머리국밥 해장국' },
  { id: 'maratang', n: '마라탕', c: '한식·국물', r: 2, cause: '프룩탄(양파·마늘) · 고지방 · 유당(치즈)', why: '탕 베이스에 양파·마늘·기름이 듬뿍 들어가 한 그릇이 무거워요.', tip: '양파·마늘·분모자는 빼고 청경채·숙주·두부 위주로, 소스는 양을 적게 담아요.', k: '마라샹궈 마라' },
  { id: 'ramen', n: '라면', c: '한식·국물', r: 2, cause: '밀(프룩탄·전분) · 양파·마늘 스프', why: '밀가루 면과 자극적인 스프가 둘 다 부담을 줘요.', tip: '스프는 1/2만, 양파 건더기는 빼고 계란·두부를 곁들여요.', k: '컵라면 짬뽕라면 신라면 진라면' },
  { id: 'kimchijjigae', n: '김치찌개', c: '한식·국물', r: 2, cause: '프룩탄(양파·마늘) · 고지방(삼겹살)', why: '양파·마늘에 삼겹살 기름까지 더해지면 부담이 커져요.', tip: '양파 건더기는 빼고 맑게 끓여 두부·돼지고기 위주로 건더기만 먹어요.', k: '김치찌게 참치김치찌개' },
  { id: 'jeyuk', n: '제육볶음', c: '한식·국물', r: 2, cause: '프룩탄(양파·마늘) · 양념(과당)', why: '볶음 양념에 양파·마늘·당이 모두 들어가요.', tip: '양파·마늘은 빼달라고 요청하고, 덮밥보다 밥 절반에 채소를 곁들여요.', k: '제육덮밥 제육' },
  { id: 'doenjang', n: '된장찌개', c: '한식·국물', r: 1, cause: '콩(갈락탄) · 양파·마늘', why: '된장 속 콩 성분은 소량이면 괜찮지만 양파가 더해지면 부담이 돼요.', tip: '양파·마늘 건더기는 빼고 국물은 절반, 두부 위주로 건져 먹어요.', k: '된장국 청국장찌개' },
  { id: 'budae', n: '부대찌개', c: '한식·국물', r: 2, cause: '프룩탄 · 고지방 · 유당(치즈)', why: '라면 사리·햄·치즈가 한 냄비에 가득 들어가요.', tip: '치즈·햄·라면 사리는 줄이고 두부·계란·청경채 위주로 건져 먹어요.', k: '부대찌게' },
  { id: 'sundubu', n: '순두부찌개', c: '한식·국물', r: 1, cause: '프룩탄(양파·마늘) · 순두부(유당 소량)', why: '순두부는 부드럽지만 국물에 양파·마늘이 기본으로 들어가요.', tip: '양파 건더기는 빼고 맵기는 순하게, 두부는 건져서 먹어요.', k: '순두부 해물순두부' },
  { id: 'samgyetang', n: '삼계탕', c: '한식·국물', r: 1, cause: '마늘(프룩탄) · 찹쌀(전분)', why: '닭고기 자체는 안심이지만 마늘과 찹쌀이 들어 있어요.', tip: '국물은 절반만, 마늘은 건지고 살코기 위주로 먹어요.', k: '백숙 영계백숙' },
  { id: 'galbitang', n: '갈비탕', c: '한식·국물', r: 1, cause: '고지방 · 양파', why: '기름진 국물과 양파가 부담을 줄 수 있어요.', tip: '기름을 걷어내고 고기 위주로, 양파는 건더기 빼고 먹어요.', k: '설렁탕 갈비' },
  { id: 'bibimbap', n: '비빔밥', c: '한식·국물', r: 1, cause: '양념(양파·마늘) · 콩나물', why: '양념장과 나물이 종류가 많으면 한 번에 양이 쌓여요.', tip: '고추장은 1/2만, 콩나물은 조금만 넣고 흰쌀밥 위주로 비벼요.', k: '돌솥비빔밥' },
  { id: 'gimbap', n: '김밥', c: '한식·국물', r: 1, cause: '양파(오믈렛) · 햄·단무지', why: '한 줄에 들어가는 양이 적어 보통은 괜찮지만 양파·햄은 부담이 돼요.', tip: '양파 빼고 달걀·오이·당근 위주로 고르고, 국 없이 천천히 씹어요.', k: '참치김밥 충무김밥' },
  { id: 'naengmyeon', n: '냉면', c: '한식·국물', r: 1, cause: '메밀 · 육수(양파·배)', why: '면 자체와 육수에 들어간 양파·배가 주의 요인이에요.', tip: '육수는 절반만, 면은 씹어 천천히 먹어요.', k: '물냉면 비빔냉면' },
  { id: 'cheonggukjang', n: '청국장', c: '한식·국물', r: 2, cause: '콩(갈락탄·프룩탄)', why: '발효된 콩은 가스가 잘 차는 대표 음식이에요.', tip: '반 그릇만, 양파·마늘은 빼고 흰쌀밥과 가볍게 먹어요.', k: '청국장찌개' },
  { id: 'kongguksu', n: '콩국수', c: '한식·국물', r: 2, cause: '콩(갈락탄) · 밀면', why: '콩물과 밀면 조합은 가스가 잘 차는 편이에요.', tip: '콩물은 절반만 붓고 두부·오이를 곁들여요.', k: '콩물국수' },
  { id: 'dakbokkeumtang', n: '닭볶음탕', c: '한식·국물', r: 2, cause: '프룩탄(양파·마늘) · 양념(과당)', why: '닭고기는 안심이지만 양파·마늘·당이 들어간 양념이 부담이에요.', tip: '양파·마늘은 빼달라고 하고 감자·닭고기 위주로 건져 먹어요.', k: '찜닭 닭도리탕' },

  // ---------- 밥·면·빵 ----------
  { id: 'rice', n: '흰쌀밥', c: '밥·면·빵', r: 0, cause: '—', why: '소화가 잘 돼 가스 부담이 거의 없어요.', tip: '가스가 심한 날에는 현미·잡곡보다 흰쌀밥이 안전해요.', k: '쌀밥 공기밥' },
  { id: 'brownrice', n: '현미밥', c: '밥·면·빵', r: 1, cause: '식이섬유 · 피틴', why: '소화가 덜 된 섬유질이 대장에서 가스로 바뀌기 쉬워요.', tip: '흰쌀밥 2 : 현미 1 정도로 섞고 천천히 씹어요.', k: '현미' },
  { id: 'multigrain', n: '잡곡밥', c: '밥·면·빵', r: 1, cause: '식이섬유 · 콩·보리', why: '곡물 종류가 많을수록 대장에서 발효할 재료가 많아져요.', tip: '양을 줄이고 흰쌀밥 비중을 늘려요.', k: '잡곡 보리밥' },
  { id: 'bread', n: '식빵', c: '밥·면·빵', r: 1, cause: '밀(프룩탄)', why: '밀가루 반죽은 양을 많이 먹으면 부담이 돼요.', tip: '1장 이하로, 통밀빵보다 일반 흰 식빵이 더 가벼워요.', k: '빵 토스트' },
  { id: 'croissant', n: '크루아상', c: '밥·면·빵', r: 1, cause: '밀(프룩탄) · 버터(고지방)', why: '밀가루에 버터가 많아 소화가 느려져요.', tip: '절반만 먹고 아메리카노와 함께 곁들여요.', k: '페스추리 빵 베이커리' },
  { id: 'tteok', n: '떡', c: '밥·면·빵', r: 2, cause: '밀·찹쌀(전분) · 당', why: '쫀득한 떡은 소화가 오래 걸리고 가스가 잘 차요.', tip: '2~3개 이하로, 식혜 대신 따뜻한 물과 먹어요.', k: '가래떡 찹쌀떡 인절미' },
  { id: 'sweetpotato', n: '고구마', c: '밥·면·빵', r: 1, cause: '만니톨 · 식이섬유', why: '달고 단단한 고구마는 가스가 차기 쉬운 간식이에요.', tip: '한 번에 1/2개까지만, 삶은 것보다 군고구마가 더 부담돼요.', k: '군고구마' },
  { id: 'potato', n: '감자', c: '밥·면·빵', r: 0, cause: '—', why: '전분이지만 가스 유발 성분이 적어 안심이에요.', tip: '삶거나 쪄서 먹으면 더 편해요.', k: '감자구이 삶은감자' },
  { id: 'corn', n: '옥수수', c: '밥·면·빵', r: 1, cause: '소르비톨 · 전분', why: '소르비톨이 들어 있어 사람에 따라 가스가 차요.', tip: '1/2개까지만, 알갱이를 잘 씹어요.', k: '찐옥수수' },
  { id: 'oatmeal', n: '오트밀', c: '밥·면·빵', r: 1, cause: '식이섬유', why: '따뜻한 죽은 괜찮지만 양이 많으면 부담이 돼요.', tip: '물을 넉넉히 넣은 묽은 죽으로 1/2공기만.', k: '귀리죽 오트' },

  // ---------- 고기·단백질 ----------
  { id: 'chickenbreast', n: '닭가슴살', c: '고기·단백질', r: 0, cause: '—', why: '기름 없는 단백질은 가스와 무관해요.', tip: '가스가 심한 날에도 든든하게 고를 수 있어요.', k: '닭가슴살 샐러드' },
  { id: 'chickenthigh', n: '닭다리살', c: '고기·단백질', r: 1, cause: '고지방', why: '껍질과 기름이 많아 소화가 느려져요.', tip: '껍질은 벗기고 양념 없이 구워요.', k: '닭다리' },
  { id: 'egg', n: '계란', c: '고기·단백질', r: 0, cause: '—', why: '삶은 계란·달걀찜 모두 가스 걱정이 적어요.', tip: '부풀었을 땐 날것보다 삶은 계란이 편해요.', k: '달걀 삶은계란 계란찜' },
  { id: 'beef', n: '소고기', c: '고기·단백질', r: 0, cause: '—', why: '기름 적은 부위는 가스 유발 성분이 없어요.', tip: '안심·우둔살처럼 기름 적은 부위로, 오래 씹어요.', k: '쇠고기 스테이크 불고기' },
  { id: 'pork', n: '돼지고기', c: '고기·단백질', r: 0, cause: '—', why: '안심·등심 같은 살코기는 가스 부담이 적어요.', tip: '기름 적은 부위로, 양념 없이 먹어요.', k: '돼지안심 제육' },
  { id: 'samgyeopsal', n: '삼겹살', c: '고기·단백질', r: 1, cause: '고지방', why: '기름진 부위는 위에 오래 머물러 더부룩하게 해요.', tip: '먹는 양을 줄이고 기름은 키친타월로 닦아요.', k: '목살 오겹살 구이' },
  { id: 'tofu', n: '두부', c: '고기·단백질', r: 0, cause: '—', why: '단단한 두부는 수분이 많아 가스 성분이 희석돼요.', tip: '가스가 심한 날의 든든한 단백질 1순위예요.', k: '두부부침 단단한두부' },
  { id: 'softtofu', n: '연두부', c: '고기·단백질', r: 1, cause: '콩(갈락탄 소량)', why: '부드럽지만 콩물 비율이 높아 조금 부담이 돼요.', tip: '절반만 먹고 간장은 조금만 뿌려요.', k: '순두부 찌개두부' },
  { id: 'blackbean', n: '검은콩', c: '고기·단백질', r: 2, cause: '갈락탄 · 프룩탄(올리고당)', why: '콩 종류는 가스가 많이 차는 대표 식품이에요.', tip: '콩밥에 든 것은 골라내고, 꼭 먹는다면 조금만 오래 불려서.', k: '서리태 콩밥 검정콩' },
  { id: 'lentil', n: '렌틸콩', c: '고기·단백질', r: 2, cause: '갈락탄 · 식이섬유', why: '겉껍질 섬유질이 대장에서 가스로 변해요.', tip: '잘 헹군 통조림을 2큰술 이하로 조금만.' , k: '렌틸 렌즈콩' },
  { id: 'tuna', n: '참치캔', c: '고기·단백질', r: 0, cause: '—', why: '생선 단백질은 가스 걱정이 적어요.', tip: '기름 적은 담백 참치가 가스가 찼을 때 편해요.', k: '참치 통조림' },
  { id: 'shrimp', n: '새우', c: '고기·단백질', r: 0, cause: '—', why: '가스 유발 성분이 없는 순수 단백질이에요.', tip: '양념 없이 쪄서 먹으면 더 가벼워요.', k: '해물' },
  { id: 'sausage', n: '소시지', c: '고기·단백질', r: 1, cause: '양파·마늘 · 전분', why: '가공육에는 양파·마늘 가루와 전분이 들어가요.', tip: '한두 개 이하로, 삶아서 기름을 빼요.', k: '햄 비엔나' },

  // ---------- 채소·과일 ----------
  { id: 'onion', n: '양파', c: '채소·과일', r: 2, cause: '프룩탄', why: '양파는 가스형 장 트러블의 1순위 재료예요.', tip: '익혀도 프룩탄은 그대로라 잘게 썬 것도 골라내고, 파초록잎·쪽파로 대체해요.', k: '양파즙 양파구이' },
  { id: 'garlic', n: '마늘', c: '채소·과일', r: 2, cause: '프룩탄', why: '아주 적은 양도 민감한 사람에겐 부담이 돼요.', tip: '고추장·양념에도 숨어 있어요. 향신료는 생강·강황으로 대체해요.', k: '다진마늘 마늘종' },
  { id: 'cabbage', n: '양배추', c: '채소·과일', r: 2, cause: '프룩탄 · 셀룰로스', why: '채소 중에서 가스가 특히 잘 차는 재료예요.', tip: '절인 양배추 2큰술 이하로, 상추·오이로 대체해요.', k: '양배추쌈 샐러드' },
  { id: 'cauliflower', n: '콜리플라워', c: '채소·과일', r: 2, cause: '만니톨 · 프룩탄', why: '가스가 많이 차는 브로콜리 친척이에요.', tip: '1/2줄기 이하로, 브로콜리 꽃봉오리 소량으로 대체해요.', k: '콜리플라워' },
  { id: 'broccoli', n: '브로콜리', c: '채소·과일', r: 1, cause: '프룩탄(줄기에 많음)', why: '꽃봉오리는 소량 괜찮지만 줄기는 부담이 돼요.', tip: '꽃봉오리만 3~4개, 줄기는 잘라내요.', k: '브로콜리' },
  { id: 'mushroom', n: '양송이버섯', c: '채소·과일', r: 2, cause: '만니톨', why: '버섯 종류는 만니톨이 들어 있어 가스가 잘 차요.', tip: '양송이·표고 대신 팽이버섯 소량으로 바꾸거나 생략해요.', k: '버섯 표고 느타리' },
  { id: 'beansprout', n: '콩나물', c: '채소·과일', r: 0, cause: '—', why: '콩나물·숙주는 섬유질이 부드러워 괜찮아요.', tip: '잘 삶아 국물 없이 먹어요.', k: '숙주나물 숙주' },
  { id: 'cucumber', n: '오이', c: '채소·과일', r: 0, cause: '—', why: '수분 많은 채소는 가스 부담이 적어요.', tip: '껍질을 벗겨 먹으면 더 편해요.', k: '피클 오이무침' },
  { id: 'carrot', n: '당근', c: '채소·과일', r: 0, cause: '—', why: '당근은 가스 유발 성분이 거의 없어요.', tip: '익혀 먹으면 더 부드러워요.', k: '당근라페' },
  { id: 'lettuce', n: '상추', c: '채소·과일', r: 0, cause: '—', why: '상추쌈은 양배추 대신 좋은 선택이에요.', tip: '쌈장 속 양파·마늘은 조금만 올려요.', k: '상추쌈' },
  { id: 'spinach', n: '시금치', c: '채소·과일', r: 0, cause: '—', why: '잎채소 중 가스가 적은 편이에요.', tip: '나물은 물기를 짜서 양 조금만 먹어요.', k: '시금치나물' },
  { id: 'apple', n: '사과', c: '채소·과일', r: 2, cause: '과당 · 소르비톨', why: '사과 한 개에 과당과 소르비톨이 꽤 들어 있어요.', tip: '딸기 5개·키위 1개로 대체하고, 사과는 1/4쪽까지만.', k: '사과즙' },
  { id: 'pear', n: '배', c: '채소·과일', r: 2, cause: '과당 · 소르비톨', why: '배는 과당과 소르비톨이 모두 높은 과일이에요.', tip: '키위·딸기로 대체해요.', k: '배즙 배숙' },
  { id: 'watermelon', n: '수박', c: '채소·과일', r: 2, cause: '과당 · 소르비톨', why: '수분이 많아도 과당 비중이 높아요.', tip: '한입 정도만, 참외·멜론도 비슷해요.', k: '참외 멜론' },
  { id: 'peach', n: '복숭아', c: '채소·과일', r: 2, cause: '소르비톨', why: '소르비톨이 높아 가스·설사를 부를 수 있어요.', tip: '자두·복숭아 대신 베리·키위로 대체해요.', k: '자두 천도복숭아' },
  { id: 'banana', n: '바나나', c: '채소·과일', r: 1, cause: '과당(잘 익을수록 ↑)', why: '덜 익은 초록 바나나는 괜찮지만 노란 바나나는 부담이 돼요.', tip: '1/2개까지, 덜 익은 것으로 골라요.', k: '바나나' },
  { id: 'strawberry', n: '딸기', c: '채소·과일', r: 0, cause: '—', why: '가스가 적은 대표 과일이에요.', tip: '5~6개까지 편하게 먹어요.', k: '딸기' },
  { id: 'kiwi', n: '키위', c: '채소·과일', r: 0, cause: '—', why: '변비에도 좋고 가스가 적어요.', tip: '1~2개까지.', k: '참다래' },
  { id: 'grape', n: '포도', c: '채소·과일', r: 1, cause: '과당', why: '한 송이는 과당이 많아요.', tip: '10알 이하로, 씹어 천천히.', k: '청포도' },
  { id: 'avocado', n: '아보카도', c: '채소·과일', r: 1, cause: '소르비톨', why: '과일치고 소르비톨이 있어 양이 중요해요.', tip: '1/8쪽 정도만.', k: '아보카도' },
  { id: 'tomato', n: '토마토', c: '채소·과일', r: 0, cause: '—', why: '일반적으로 가스 부담이 적어요.', tip: '방울토마토는 4~5개까지만.', k: '방울토마토' },
  { id: 'greenonion', n: '대파', c: '채소·과일', r: 1, cause: '프룩탄(흰 부분)', why: '대파 흰 부분에 프룩탄이 많아요.', tip: '흰 부분은 빼고 초록 잎만, 쪽파도 비슷해요.', k: '파 쪽파' },

  // ---------- 유제품·음료 ----------
  { id: 'milk', n: '우유', c: '유제품·음료', r: 2, cause: '유당', why: '한 잔에 들어 있는 유당 양이 꽤 많아요.', tip: '락토프리 우유나 아몬드밀크로 바꾸면 안심이에요.', k: '흰우유 저지방우유' },
  { id: 'icelatte', n: '아이스라떼', c: '유제품·음료', r: 2, cause: '유당 · 카페인', why: '우유 양이 많아 유당 부담이 커요.', tip: '아메리카노나 락토프리 라떼로 바꿔요.', k: '라떼 아이스커피 카페라떼' },
  { id: 'cafelatte', n: '카페라떼', c: '유제품·음료', r: 2, cause: '유당 · 카페인', why: '우유 양이 많아 유당 부담이 커요.', tip: '락토프리 우유로 바꾸거나 아메리카노로.', k: '라떼 커피' },
  { id: 'americano', n: '아메리카노', c: '유제품·음료', r: 0, cause: '—', why: '블랙커피는 가스 유발 성분이 거의 없어요.', tip: '속이 쓰리면 식후에, 물처럼 홀짝 마셔요.', k: '커피 블랙커피 에스프레소' },
  { id: 'lactofree', n: '락토프리 우유', c: '유제품·음료', r: 0, cause: '—', why: '유당을 미리 분해해 부담이 적어요.', tip: '일반 우유 대신 그대로 바꿔도 맛 차이가 적어요.', k: '무유당우유' },
  { id: 'soymilk', n: '두유', c: '유제품·음료', r: 1, cause: '콩(갈락탄)', why: '통콩으로 만든 두유는 사람에 따라 가스가 차요.', tip: '콩 함량 낮은 두유나 아몬드밀크로 대체해요.', k: '콩물' },
  { id: 'yogurt', n: '요거트', c: '유제품·음료', r: 1, cause: '유당', why: '한 컵은 유당이 꽤 되지만 한두 숟갈은 괜찮아요.', tip: '그릭요거트로 바꾸거나 2~3숟갈만 먹어요.', k: '플레인요거트 요구르트' },
  { id: 'greekyogurt', n: '그릭요거트', c: '유제품·음료', r: 0, cause: '—', why: '유당이 적게 남아 단백질 위주예요.', tip: '딸기·블루베리 소량을 곁들여요.', k: '그릭 요거트' },
  { id: 'cheese', n: '치즈', c: '유제품·음료', r: 1, cause: '유당(가공치즈)', why: '가공 슬라이스 치즈에는 유당과 향료가 들어가기도 해요.', tip: '체다·스위스 자연치즈 한 조각으로 바꿔요.', k: '슬라이스치즈' },
  { id: 'icecream', n: '아이스크림', c: '유제품·음료', r: 2, cause: '유당 · 과당', why: '우유와 당이 같이 들어가 한 번에 부담이 돼요.', tip: '작은 크기 하나로, 우유 없는 셔벗이 더 나아요.', k: '빙수 젤라또' },
  { id: 'soda', n: '탄산음료', c: '유제품·음료', r: 2, cause: '탄산 · 과당', why: '탄산 거품이 위를 채우고 당이 장에서 발효돼요.', tip: '제로라도 탄산은 그대로예요. 물이나 미지근한 차로 바꿔요.', k: '콜라 사이다 환타 스프라이트 제로콜라 제로사이다' },
  { id: 'sparkling', n: '탄산수', c: '유제품·음료', r: 1, cause: '탄산', why: '당이 없어도 거품 자체가 배를 부를 수 있어요.', tip: '김 뺀 생수로, 탄산이 땡기면 한 모금만.', k: '스파클링워터' },
  { id: 'beer', n: '맥주', c: '유제품·음료', r: 2, cause: '탄산 · 알코올 · 보리', why: '거품·알코올·보리가 삼중으로 부담을 줘요.', tip: '한 잔 이하로 홀짝 천천히, 물을 같이 마셔요.', k: '생맥주 캔맥주' },
  { id: 'soju', n: '소주', c: '유제품·음료', r: 2, cause: '알코올', why: '알코올이 장 운동을 흐트러뜨려 가스가 차요.', tip: '잔을 나눠 마시고 물을 함께 마셔요.', k: '술 알코올' },
  { id: 'makgeolli', n: '막걸리', c: '유제품·음료', r: 2, cause: '탄산 · 알코올 · 주정', why: '탄산과 알코올이 함께 들어 있어요.', tip: '한 사발을 나눠 마시고 천천히 홀짝여요.', k: '동동주' },
  { id: 'applejuice', n: '사과주스', c: '유제품·음료', r: 2, cause: '과당 · 소르비톨', why: '사과 여러 개를 한 잔에 담아 더 진해요.', tip: '오렌지주스 반 잔이나 물로 대체해요.', k: '과일주스 주스' },
  { id: 'protein', n: '프로틴 쉐이크', c: '유제품·음료', r: 2, cause: '유당 · 감미료', why: '유청 단백질에는 유당이, 가루에는 감미료가 들어 있어요.', tip: '락토프리 분리유청(WPI)으로 바꾸고 물에 타요.', k: '프로틴 단백질쉐이크 쉐이크' },
  { id: 'milktea', n: '밀크티', c: '유제품·음료', r: 2, cause: '유당 · 카페인', why: '우유와 홍차 조합에 우유 양이 많아요.', tip: '락토프리 밀크나 홍차만으로 바꿔요.', k: '버블티 흑당밀크티' },

  // ---------- 간식·배달 ----------
  { id: 'chicken', n: '치킨', c: '간식·배달', r: 1, cause: '고지방 · 양파·마늘(양념)', why: '튀김옷 기름이 소화를 느리게 해요.', tip: '양념 대신 후라이드로, 껍질과 양념은 덜어내요.', k: '후라이드 양념치킨 치킨무' },
  { id: 'pizza', n: '피자', c: '간식·배달', r: 2, cause: '밀(프룩탄) · 유당(치즈) · 양파', why: '도우·치즈·토핑이 겹쳐 가장 부담이 커요.', tip: '얇은 도우로, 양파 토핑은 빼고 1조각만.', k: '도미노 피자' },
  { id: 'burger', n: '햄버거', c: '간식·배달', r: 1, cause: '밀(빵) · 양파 · 소스', why: '빵과 양파, 달콤한 소스가 같이 들어요.', tip: '양파는 빼고 소스는 적게, 감자튀김 대신 샐러드로.', k: '버거 불고기버거' },
  { id: 'fries', n: '감자튀김', c: '간식·배달', r: 1, cause: '고지방', why: '감자 자체는 안심이지만 튀김옷 기름이 부담이에요.', tip: '에어프라이어 감자로 대체하고 소금은 조금만.', k: '프렌치프라이' },
  { id: 'tteokbokki', n: '떡볶이', c: '간식·배달', r: 2, cause: '밀떡(프룩탄) · 양념(과당·양파)', why: '밀떡과 단 양념이 가스를 부를 수 있어요.', tip: '치즈·라면 사리는 빼고 떡은 소량, 삶은 계란을 곁들여요.', k: '라볶이' },
  { id: 'jjolmyeon', n: '쫄면', c: '간식·배달', r: 2, cause: '밀(프룩탄) · 양배추 · 양념', why: '밀면에 양배추가 기본으로 들어가요.', tip: '양배추는 덜어내고 면은 절반만.', k: '쫄면' },
  { id: 'chocolate', n: '초콜릿', c: '간식·배달', r: 1, cause: '유당 · 설탕', why: '밀크초콜릿은 우유와 당이 함께 들어요.', tip: '다크초콜릿 한 조각으로 바꿔요.', k: '초코' },
  { id: 'cake', n: '케이크', c: '간식·배달', r: 2, cause: '밀 · 유당 · 과당', why: '빵·크림·당이 한 조각에 다 들어 있어요.', tip: '작은 조각 하나를 나눠 먹어요.', k: '조각케이크' },
  { id: 'almond', n: '아몬드', c: '간식·배달', r: 1, cause: '올리고당 · 식이섬유', why: '10알을 넘어가면 가스가 차기 쉬워요.', tip: '10알 이하로, 씹어 천천히.', k: '견과류 호두' },
  { id: 'popcorn', n: '팝콘', c: '간식·배달', r: 1, cause: '식이섬유 · 옥수수', why: '양이 많으면 소화가 덜 돼요.', tip: '한 줌 이하로 조금만.', k: '팝콘' },
  { id: 'cereal', n: '시리얼', c: '간식·배달', r: 1, cause: '밀 · 건포도 · 당', why: '건포도와 밀가루가 들어간 종류가 많아요.', tip: '건포도는 골라내고 오트 씨리얼로 바꿔요.', k: '씨리얼 콘푸레이크' },
  { id: 'granola', n: '그래놀라', c: '간식·배달', r: 1, cause: '꿀 · 건과일 · 견과', why: '건과일과 꿀이 더해져 주의가 필요해요.', tip: '요거트는 그릭요거트로, 그래놀라는 2숟갈만 올려요.', k: '그래놀라' },

  // ---------- 세계 음식·편의점·PX (2026-12-20 추가) ----------
  { id: 'sushi', n: '초밥', c: '밥·면·빵', r: 0, cause: '—', why: '흰쌀밥과 생선 살코기 조합이라 가스 유발 성분이 거의 없어요.', tip: '유부초밥이나 마요네즈 롤보다는 생선초밥 위주로, 락교(절임)는 빼고 드세요.', k: '스시 연어초밥 광어초밥 회' },
  { id: 'creampasta', n: '크림파스타', c: '밥·면·빵', r: 2, cause: '밀(프룩탄) · 유당(생크림) · 마늘·양파', why: '밀가루 면에 생크림 유당과 볶은 마늘·양파, 고지방까지 한꺼번에 겹쳐요.', tip: '크림 대신 오일·토마토 베이스에 마늘·양파를 줄이거나 리조또·생선구이로 바꿔요.', k: '파스타 까르보나라 알프레도 투움바 스파게티' },
  { id: 'pho', n: '쌀국수', c: '밥·면·빵', r: 1, cause: '프룩탄(육수 양파·마늘)', why: '쌀면 자체는 속이 편하지만 육수와 고명의 양파절임이 가스를 부를 수 있어요.', tip: '양파절임은 빼고 숙주·레몬·소고기 고명 위주로, 국물은 절반만 마셔요.', k: '베트남쌀국수 포 양지쌀국수' },
  { id: 'jjajangmyeon', n: '짜장면', c: '밥·면·빵', r: 2, cause: '밀(프룩탄) · 양파 · 고지방', why: '굵은 밀가루 면에 춘장 소스 속 다진 양파와 기름기가 많이 들어가요.', tip: '중국집에서는 짜장면 대신 계란볶음밥(양파 적게)을 소량으로 고르는 편이 덜 부풀어요.', k: '자장면 간짜장 중식' },
  { id: 'energydrink', n: '에너지드링크', c: '유제품·음료', r: 2, cause: '탄산 · 고카페인 · 액상과당·감미료', why: '탄산 거품과 높은 카페인, 당·인공감미료가 위장과 대장을 동시에 자극해요.', tip: '잠을 깨야 할 땐 탄산 없는 아이스 아메리카노 반 잔이나 찬물로 대체해요.', k: '몬스터 핫식스 레드불 박카스 PX음료' },

  // ---------- 세계 음식·편의점·PX (2026-12-21 추가) ----------
  { id: 'poke', n: '포케', c: '고기·단백질', r: 0, cause: '—', why: '흰쌀밥에 연어·참치 살코기, 오이·당근 등 가스가 적은 재료 위주예요.', tip: '양파 후레이크와 마늘칩은 빼고, 아보카도는 소량만 얹어 먹어요.', k: '연어포케 하와이안포케 샐러드볼' },
  { id: 'tonkatsu', n: '돈카츠', c: '고기·단백질', r: 1, cause: '고지방(튀김) · 밀(빵가루) · 소스(양파·사과)', why: '돼지 등심 자체는 괜찮지만 두꺼운 튀김 기름과 소스의 양파·과일 성분이 소화를 더디게 해요.', tip: '경양식 소스 대신 소금·와사비에 찍어 먹고, 양배추 샐러드는 조금만 곁들여요.', k: '돈까스 등심카츠 치즈카츠 일식' },
  { id: 'padthai', n: '팟타이', c: '밥·면·빵', r: 1, cause: '프룩탄(마늘·샬롯) · 고지방(볶음유)', why: '쌀면·계란·새우·숙주는 편하지만 볶을 때 들어가는 마늘·샬롯과 기름기가 변수예요.', tip: '고수는 괜찮고 튀긴 마늘·양파 고명은 덜어낸 뒤 라임을 뿌려 가볍게 먹어요.', k: '태국음식 볶음쌀국수 동남아' },
  { id: 'taco', n: '타코', c: '간식·배달', r: 1, cause: '프룩탄(살사 양파·마늘) · 소르비톨(아보카도)', why: '옥수수 또띠아는 비교적 무난하지만 살사 소스의 생양파와 강낭콩·과카몰리가 가스를 만들어요.', tip: '콩 토핑과 생양파는 빼고, 그릴드 치킨·고수·라임 위주의 타코를 1~2개만 먹어요.', k: '멕시칸 브리또 부리또 나초 퀘사디아' },
  { id: 'mandu', n: '만두', c: '간식·배달', r: 2, cause: '밀(프룩탄) · 양파·부추·마늘·양배추', why: '밀가루 피 안에 양파·부추·마늘·양배추까지 가스 유발 재료가 한데 모여 있어요.', tip: '군만두·왕만두보다 찐만두 2~3개만 먹고, 속이 부푼 날엔 물만두도 피하는 게 좋아요.', k: '냉동만두 비비고 교자 군만두 찐만두 PX만두' },

  // ---------- 세계 음식·편의점·PX (2026-12-22 추가) ----------
  { id: 'gyudon', n: '규동', c: '밥·면·빵', r: 1, cause: '프룩탄(양파) · 양념(당)', why: '흰쌀밥과 소고기는 편하지만 달큰하게 푹 익힌 양파가 기본으로 많이 들어가요.', tip: '양파는 건져내고 고기와 밥 위주로, 생강절임이나 온센타마고를 곁들여 드세요.', k: '소고기덮밥 일식덮밥 요시노야 스키야 규동' },
  { id: 'udon', n: '우동', c: '밥·면·빵', r: 1, cause: '밀(프룩탄) · 고지방(튀김·유부)', why: '굵은 밀가루 면과 튀김 부스러기·유부의 기름기가 속을 더부룩하게 만들 수 있어요.', tip: '튀김우동보다 맑은 가케우동·키츠네우동으로 고르고, 국물은 절반만 마셔요.', k: '가케우동 튀김우동 어묵우동 일식면 사누키우동' },
  { id: 'jjamppong', n: '짬뽕', c: '한식·국물', r: 2, cause: '밀(프룩탄) · 양파·마늘·양배추 · 고지방(고추기름)', why: '밀면과 볶은 양파·마늘·양배추, 매운 고추기름이 한 그릇에 겹쳐 가스 부담이 커요.', tip: '면과 국물은 줄이고 해산물·청경채 건더기 위주로, 속이 예민한 날엔 계란국이나 백반으로 바꿔요.', k: '해물짬뽕 차돌짬뽕 짬뽕밥 중식' },
  { id: 'risotto', n: '리조또', c: '밥·면·빵', r: 1, cause: '유당(생크림·치즈) · 고지방(버터) · 양파·버섯', why: '쌀이라 파스타보다 낫지만 크림·버터·치즈와 볶은 양파·양송이버섯이 변수예요.', tip: '크림·버섯 리조또 대신 토마토·해산물 베이스로 고르고 양파는 적게 요청해요.', k: '리조토 크림리조또 트러플리조또 양식' },
  { id: 'chocopie', n: '초코파이', c: '간식·배달', r: 2, cause: '밀(프룩탄) · 당(물엿·설탕) · 유당·고지방', why: '밀가루 비스킷에 물엿·마시멜로, 초콜릿 코팅이 더해져 한두 개만 먹어도 가스가 쉽게 차요.', tip: '공복이나 야식 대신 식후에 1/2~1개만 천천히, 우유 대신 따뜻한 물이나 아메리카노와 먹어요.', k: '초코파이 몽쉘 오예스 빅파이 PX간식 편의점과자' },

  // ---------- 세계 음식·편의점·PX (2026-12-23 추가) ----------
  { id: 'steak', n: '스테이크', c: '고기·단백질', r: 0, cause: '—', why: '기름기가 적은 소고기 살코기 자체는 가스 유발 성분이 거의 없어요.', tip: '마늘 버터나 진한 양파 소스 대신 소금·후추로 간하고, 가니시 구운 마늘·양파는 덜어내요.', k: '안심스테이크 등심스테이크 채끝스테이크 양식' },
  { id: 'japaneseramen', n: '일본라멘', c: '한식·국물', r: 2, cause: '밀(프룩탄) · 고지방(돈코츠 육수) · 마늘·양파', why: '밀가루 면에 진한 돼지뼈·기름 육수와 다진 마늘·대파가 겹쳐 소화가 꽤 무거워요.', tip: '돈코츠보다 맑은 시오·쇼유라멘으로 고르고, 국물과 기름진 차슈는 절반만 먹어요.', k: '라멘 돈코츠라멘 쇼유라멘 미소라멘 일식면' },
  { id: 'dimsum', n: '딤섬', c: '간식·배달', r: 1, cause: '밀·전분(피) · 양파·부추·마늘(소량)', why: '새우 하가우처럼 담백한 메뉴는 무난하지만, 고기 딤섬은 피와 소의 양파·부추가 변수예요.', tip: '튀긴 춘권 대신 찐 새우 딤섬(하가우) 위주로 2~3알만 가볍게 드세요.', k: '하가우 샤오롱바오 슈마이 얌차 중식' },
  { id: 'burrito', n: '부리또', c: '밥·면·빵', r: 2, cause: '밀(또띠아) · 콩(갈락탄) · 유당(치즈·사워크림) · 양파', why: '밀 또띠아 안에 강낭콩·검은콩, 살사 생양파, 치즈·사워크림까지 가스 유발 요소가 몰려 있어요.', tip: '부리또 대신 밥·닭고기 위주의 부리또볼로 바꾸고, 콩·양파·사워크림은 빼달라고 요청해요.', k: '브리또 부리또볼 멕시칸 치폴레' },
  { id: 'sandwich', n: '샌드위치', c: '밥·면·빵', r: 1, cause: '밀(식빵) · 유당(치즈) · 양파·소스', why: '가벼워 보이지만 빵 2장과 치즈, 소스 속 양파·마늘 가루가 더부룩함을 부를 수 있어요.', tip: '양파·마요네즈는 적게 넣고, 달걀·닭가슴살·오이·상추 위주의 속재료를 고르면 편해요.', k: '서브웨이 에그마요 BLT 편의점샌드위치 PX샌드위치' },

  // ---------- 세계 음식·편의점·PX (2026-12-24 추가) ----------
  { id: 'curry', n: '카레', c: '밥·면·빵', r: 2, cause: '프룩탄(양파·마늘) · 밀(루) · 고지방', why: '카레 루와 소스에 볶은 양파·마늘 가루, 밀가루가 듬뿍 들어가 가스가 쉽게 차요.', tip: '양파가 많이 든 진한 카레 대신 맑은 국물 요리나 흰쌀밥+계란프라이로 대체해요.', k: '카레라이스 일본카레 인도카레 3분카레 커리' },
  { id: 'okonomiyaki', n: '오코노미야끼', c: '간식·배달', r: 2, cause: '밀(프룩탄) · 양배추(셀룰로스·프룩탄) · 소스(과당)', why: '밀가루 반죽에 양배추를 듬뿍 넣고 달달한 소스·마요네즈까지 얹어 배가 꽤 부풀어요.', tip: '철판요리집에선 오코노미야끼 대신 야끼소바나 계란말이(타마고야끼)를 소량으로 골라요.', k: '오코노미야키 일본부침개 철판요리 일식' },
  { id: 'banhmi', n: '반미', c: '밥·면·빵', r: 1, cause: '밀(바게트) · 양파·마늘 양념 · 고지방(파테)', why: '바게트 빵과 고기 양념 속 양파·마늘이 변수지만, 오이·고수·당근 위주면 비교적 무난해요.', tip: '양파와 매운 소스는 빼달라고 요청하고, 그릴드 치킨·오이·고수 위주로 반 개만 먹어요.', k: '베트남샌드위치 바게트샌드위치 동남아' },
  { id: 'dakgangjeong', n: '닭강정', c: '간식·배달', r: 1, cause: '고지방(튀김) · 당(물엿·과당) · 마늘·양파 가루', why: '닭고기 자체는 괜찮지만 튀김옷 기름과 끈적한 물엿 양념이 소화를 더디게 해요.', tip: '양념이 짙은 강정 대신 순살 소금구이나 후라이드 몇 조각만 먹고, 탄산음료는 피해요.', k: '순살치킨 시장닭강정 편의점닭강정 PX간식' },
  { id: 'grilledsalmon', n: '연어구이', c: '고기·단백질', r: 0, cause: '—', why: '오메가-3가 풍부한 생선 단백질이라 가스 유발 성분이 거의 없어요.', tip: '타르타르 소스나 양파 드레싱 대신 레몬즙·소금·후추로 담백하게 구워 드세요.', k: '연어스테이크 생선구이 훈제연어 양식 일식' },

  // ---------- 세계 음식·편의점·PX (2026-12-25 추가) ----------
  { id: 'omelette', n: '오믈렛', c: '고기·단백질', r: 0, cause: '—', why: '달걀 위주라 소화가 잘 되고 가스 유발 성분이 거의 없어요.', tip: '우유·생크림·양파·치즈는 빼고 소금·후추·시금치 정도로 담백하게 만들어 드세요.', k: '에그오믈렛 오믈렛라이스 브런치 양식' },
  { id: 'nasigoreng', n: '나시고렝', c: '밥·면·빵', r: 1, cause: '프룩탄(마늘·샬롯) · 고지방(볶음유)', why: '흰쌀밥과 계란·새우는 무난하지만 볶을 때 쓰는 샬롯·마늘·고추기름이 변수예요.', tip: '튀긴 샬롯 고명은 덜어내고, 오이·토마토와 계란프라이를 곁들여 양을 줄여 먹어요.', k: '인도네시아볶음밥 미고렝 발리음식 동남아' },
  { id: 'mapotofu', n: '마파두부', c: '한식·국물', r: 2, cause: '프룩탄(마늘·양파·대파) · 고지방(고추기름)', why: '두부는 안심이지만 두반장·다진 마늘·양파·고추기름이 겹쳐 장을 자극하고 가스가 차기 쉬워요.', tip: '매운 마파두부 대신 맑은 두부국이나 구운 두부+흰쌀밥으로 바꾸면 훨씬 편해요.', k: '마파두부덮밥 사천요리 중식' },
  { id: 'quesadilla', n: '퀘사디아', c: '간식·배달', r: 2, cause: '밀(또띠아) · 유당·고지방(치즈·사워크림) · 양파', why: '밀 또띠아에 녹은 치즈와 양파·사워크림까지 들어가 한 조각에도 부담이 꽤 커요.', tip: '옥수수 또띠아 타코에 치즈·사워크림을 빼고 그릴드 치킨 위주로 드세요.', k: '치즈퀘사디아 멕시칸 브리또 나초' },
  { id: 'bungeoppang', n: '붕어빵', c: '간식·배달', r: 1, cause: '밀(프룩탄) · 팥(갈락탄·당) / 유당(슈크림)', why: '밀가루 반죽과 팥소·슈크림이 모두 들어 있어 여러 개를 연달아 먹으면 속이 더부룩해요.', tip: '팥·슈크림 모두 1개 정도만 천천히, 우유 대신 따뜻한 물이나 아메리카노와 함께 드세요.', k: '잉어빵 팥붕 슈붕 국화빵 겨울간식' },

  // ---------- 세계 음식·편의점·PX (2026-12-26 추가) ----------
  { id: 'shabu', n: '샤브샤브', c: '고기·단백질', r: 0, cause: '—', why: '맑은 육수에 얇은 소고기와 청경채·숙주·배추를 데쳐 먹어 가스 유발 성분이 거의 없어요.', tip: '마늘·땅콩 소스 대신 폰즈·간장에 찍어 먹고, 마무리 칼국수나 죽은 소량만 드세요.', k: '샤부샤부 맑은전골 일식 소고기전골 외식' },
  { id: 'buncha', n: '분짜', c: '밥·면·빵', r: 1, cause: '프룩탄(마늘·양파) · 당(느억맘 소스)', why: '쌀국수면과 채소는 속이 편하지만 느억맘 소스 속 다진 마늘·설탕과 고기 양념이 변수예요.', tip: '소스는 듬뿍 붓지 말고 살짝 찍어 먹고, 양파절임은 빼고 고기·채소·쌀면 위주로 드세요.', k: '베트남분짜 하노이분짜 쌀국수 동남아' },
  { id: 'onigiri', n: '삼각김밥', c: '밥·면·빵', r: 1, cause: '양파·마늘 양념 · 고지방(마요네즈)', why: '흰쌀밥과 김은 무난하지만 참치마요·불고기·제육 같은 속재료의 양념과 마요네즈가 부담될 수 있어요.', tip: '속이 예민한 날엔 참치마요·불닭 대신 스팸·전주비빔(소량)이나 일반 흰밥·김 위주로 골라요.', k: '삼김 편의점김밥 PX김밥 오니기리 참치마요' },
  { id: 'gambas', n: '감바스', c: '고기·단백질', r: 2, cause: '프룩탄(대량 마늘) · 고지방(올리브유) · 밀(바게트)', why: '새우 자체는 안심이지만 듬뿍 들어간 통마늘·올리브오일, 함께 먹는 바게트 조합이 가스를 쉽게 불러요.', tip: '마늘 조각은 건져내고 새우 위주로 소량만, 바게트 대신 흰쌀밥이나 구운 새우 요리로 바꿔요.', k: '감바스알아히요 스페인요리 새우요리 양식' },
  { id: 'tiramisu', n: '티라미수', c: '간식·배달', r: 2, cause: '유당(마스카포네·생크림) · 밀(시트) · 당·카페인', why: '부드럽지만 치즈·생크림 유당과 밀가루 시트, 설탕, 에스프레소가 겹쳐 한 조각에도 속이 부풀기 쉬워요.', tip: '디저트를 고른다면 작은 스푼으로 반 조각만 천천히, 아메리카노 대신 따뜻한 물·허브차와 드세요.', k: '티라미수케이크 카페디저트 이탈리안디저트 케이크' },

  // ---------- 세계 음식·편의점·PX (2026-12-27 추가) ----------
  { id: 'springroll', n: '월남쌈', c: '고기·단백질', r: 0, cause: '—', why: '라이스페이퍼(쌀)에 오이·당근·파프리카·새우·닭고기를 싸 먹어 가스 유발 성분이 거의 없어요.', tip: '마늘이 듬뿍 든 피쉬소스·땅콩소스 대신 간장+라임즙을 살짝 찍고, 양파·파인애플은 적게 넣어요.', k: '스프링롤 베트남쌈 라이스페이퍼 동남아 다이어트' },
  { id: 'alioolio', n: '알리오올리오', c: '밥·면·빵', r: 2, cause: '밀(프룩탄) · 대량 마늘(프룩탄) · 고지방(올리브유)', why: '크림이 없어 가벼워 보이지만 밀가루 면과 볶은 통마늘·편마늘, 오일이 합쳐져 가스가 꽤 잘 차요.', tip: '마늘은 건져내고 면 양을 줄이거나, 파스타 대신 올리브유에 볶은 새우·구운 채소 샐러드로 바꿔요.', k: '오일파스타 갈릭파스타 스파게티 알리오올리오 양식' },
  { id: 'tangsuyuk', n: '탕수육', c: '간식·배달', r: 1, cause: '고지방(튀김) · 당(물엿·과당 소스) · 양파·당근', why: '돼지고기와 전분 튀김옷 자체보다 튀김 기름과 달콤한 소스 속 과당·양파가 소화를 더디게 해요.', tip: '부먹 대신 찍먹으로 소스를 최소한만 찍고, 4~5조각만 천천히 씹어 드세요.', k: '탕슉 꿔바로우 중식 튀김 배달' },
  { id: 'bagel', n: '베이글', c: '밥·면·빵', r: 1, cause: '밀(프룩탄) · 유당(크림치즈)', why: '밀가루를 밀도 높게 빚은 빵이라 포만감·가스 부담이 있고, 크림치즈를 두껍게 바르면 유당까지 더해져요.', tip: '플레인 베이글 반 개에 크림치즈 대신 락토프리 치즈나 버터·딸기잼을 얇게 발라 먹어요.', k: '크림치즈베이글 어니언베이글 카페빵 브런치 편의점' },
  { id: 'matchalatte', n: '말차라떼', c: '유제품·음료', r: 1, cause: '유당(우유) · 카페인 · 당(시럽)', why: '우유 유당과 녹차 가루 카페인, 달달한 시럽이 섞여 속이 예민한 날엔 더부룩함을 부를 수 있어요.', tip: '유당에 예민하면 두유·귀리우유(오트밀크)로 바꾸고 시럽은 절반이나 빼서 마셔요.', k: '그린티라떼 녹차라떼 말차 카페음료 디저트' },

  // ---------- 세계 음식·편의점·PX (2026-12-28 추가) ----------
  { id: 'sashimi', n: '연어회', c: '고기·단백질', r: 0, cause: '—', why: '생선 살코기와 오메가3 지방 위주라 발효되는 당(FODMAP)이 거의 없어 속이 편안해요.', tip: '생양파 채나 홀스래디시·타르타르 소스는 적게 곁들이고 간장·레몬즙으로 깔끔하게 드세요.', k: '사시미 회 연어 참치회 광어회 일식 다이어트' },
  { id: 'yakisoba', n: '야키소바', c: '밥·면·빵', r: 1, cause: '밀(프룩탄) · 양배추·양파 · 소스 당분', why: '밀가루 볶음면에 양배추·양파와 달짝지근한 우스터 기반 소스가 들어가 소화가 살짝 더딜 수 있어요.', tip: '양배추와 양파는 적게, 가쓰오부시·계란·고기 위주로 먹고 면 양을 평소보다 3분의 2만 드세요.', k: '볶음면 일본볶음면 철판면 데판야키 일식' },
  { id: 'lasagna', n: '라자냐', c: '밥·면·빵', r: 2, cause: '밀(프룩탄) · 유당(치즈·베샤멜) · 양파·마늘 · 고지방', why: '넓은 밀 파스타 시트, 진한 치즈·화이트소스 유당, 토마토 라구의 양파·마늘이 겹쳐 가스가 쉽게 차요.', tip: '배가 더부룩한 날엔 피하고, 먹는다면 작은 조각만 샐러드와 함께 천천히 씹어 드세요.', k: '라자니아 이탈리안 치즈파스타 오븐파스타 양식' },
  { id: 'waffle', n: '와플', c: '간식·배달', r: 1, cause: '밀(프룩탄) · 유당(우유·버터·생크림) · 당(시럽)', why: '바삭한 밀 반죽 자체보다 위에 얹는 생크림·아이스크림 유당과 사과잼·시럽 과당이 복부팽만을 부르기 쉬워요.', tip: '생크림 대신 플레인 와플에 딸기잼·시럽만 얇게 바르거나 반쪽만 드시는 게 편해요.', k: '크로플 벨기에와플 길거리와플 카페디저트 브런치' },
  { id: 'hotdog', n: '핫도그', c: '간식·배달', r: 1, cause: '밀(프룩탄) · 고지방(튀김·소시지) · 양념·케첩', why: '빵·튀김옷과 기름진 가공 소시지 속 마늘·양파 분말, 설탕·케첩이 함께 들어가 속이 묵직해지기 쉬워요.', tip: '치즈·소스 범벅 대신 기본 핫도그에 설탕은 빼고 머스터드만 살짝 뿌려 한 개만 드세요.', k: '명랑핫도그 편의점핫도그 PX핫도그 소시지빵 간식 분식' },

  // ---------- 세계 음식·편의점·PX (2026-12-29 추가) ----------
  { id: 'mackerel', n: '고등어구이', c: '고기·단백질', r: 0, cause: '—', why: '생선 단백질과 불포화지방 위주라 발효되는 당(FODMAP)이 없어 가스가 거의 생기지 않아요.', tip: '양념 조림(마늘·양파·물엿)보다 소금만 살짝 뿌린 담백한 구이로 드시고, 와사비 간장을 곁들이면 깔끔해요.', k: '고등어 생선구이 백반 일식 정식 반찬 도시락' },
  { id: 'takoyaki', n: '타코야끼', c: '간식·배달', r: 1, cause: '밀(프룩탄) · 고지방(마요네즈) · 소스 당분', why: '문어 자체는 편하지만 밀가루 반죽과 달큰한 타코야끼 소스, 기름진 마요네즈가 겹쳐 소화가 느려질 수 있어요.', tip: '소스·마요네즈는 반만 뿌려 달라고 하고, 한 판(8알) 대신 4~6알만 천천히 드세요.', k: '타코야키 문어빵 길거리간식 일식 야식' },
  { id: 'nachos', n: '나초', c: '간식·배달', r: 1, cause: '유당(치즈소스) · 양파·마늘(살사) · 고지방', why: '옥수수 칩은 비교적 무난하지만, 녹인 치즈소스 유당과 살사의 생양파·할라피뇨가 장을 자극해 더부룩할 수 있어요.', tip: '치즈·살사 딥은 칩에 푹 찍기보다 살짝만 찍고, 플레인 나초에 라임즙만 곁들이면 훨씬 편해요.', k: '나쵸 나초칩 영화관 팝콘세트 멕시칸 편의점 안주' },
  { id: 'malaxiangguo', n: '마라샹궈', c: '고기·단백질', r: 2, cause: '고지방(마라유) · 마늘·양파 · 향신료 · 당면·버섯', why: '국물 없이 진한 마라 기름과 산초·고추·마늘에 볶아내 위장 자극이 크고, 버섯·양배추·중국당면까지 더해져 가스가 쉽게 차요.', tip: '덜 매운 0~1단계로 주문하고, 청경채·숙주·두부·소고기 위주로 담아 기름을 최대한 털어 드세요.', k: '마라향궈 마라 볶음마라 중식 배달 야식' },
  { id: 'cupnoodle', n: '컵라면', c: '밥·면·빵', r: 2, cause: '밀(프룩탄) · 고지방(유탕면) · 마늘·양파 분말', why: '기름에 튀긴 밀면과 분말스프 속 농축 양파·마늘 가루, 매운 향신료가 겹쳐 빠르게 먹으면 가스가 확 차요.', tip: '면만 건져 드시고 국물은 남기거나, 건면·쌀국수 컵면으로 바꿔 천천히 드세요.', k: '사발면 컵우동 PX컵라면 편의점라면 야식 군대' },

  // ---------- 세계 음식·편의점·PX (2026-12-30 추가) ----------
  { id: 'eel', n: '장어구이', c: '고기·단백질', r: 0, cause: '—', why: '민물장어·바다장어 살코기 위주라 발효되는 당(FODMAP)이 거의 없어 속이 편안해요.', tip: '달달한 데리야키 양념 대신 소금구이로 담백하게 드시고, 기름기가 많으니 천천히 적당량만 드세요.', k: '민물장어 바닷장어 우나기동 장어덮밥 한식 일식 보양식' },
  { id: 'katsudon', n: '가츠동', c: '밥·면·빵', r: 1, cause: '고지방(튀김) · 프룩탄(양파) · 밀(빵가루)', why: '흰쌀밥과 계란은 무난하지만 돈카츠 튀김옷과 푹 익힌 양파, 달큰한 간장 소스가 속을 살짝 묵직하게 만들어요.', tip: '양파 건더기는 덜어내고 소스 국물은 바닥에 남긴 채 고기·계란·밥 위주로 천천히 드세요.', k: '돈까스덮밥 일식덮밥 카츠동 점심 정식' },
  { id: 'eggtart', n: '에그타르트', c: '간식·배달', r: 1, cause: '밀(프룩탄) · 버터(고지방) · 유당(우유·생크림)', why: '작은 크기라 한 개는 괜찮지만, 겹겹이 버터가 들어간 페이스트리와 커스터드 속 유당이 여러 개 먹으면 부담돼요.', tip: '한 번에 1개만 천천히 드시고, 라떼 대신 따뜻한 아메리카노나 물과 곁들이면 훨씬 편해요.', k: '포르투갈에그타르트 카페디저트 베이커리 빵 편의점' },
  { id: 'cheeseball', n: '치즈볼', c: '간식·배달', r: 2, cause: '유당(치즈) · 고지방(튀김) · 밀·당 · 시즈닝(양파·마늘)', why: '기름에 튀긴 반죽 안에 녹은 모짜렐라·크림치즈와 달달한 설탕·양파 시즈닝이 겹쳐 가스가 쉽게 차요.', tip: '치킨 시킬 땐 1~2알만 나눠 먹고, 뿌링 시즈닝 같은 양파·마늘 가루는 털어내는 게 나아요.', k: 'bhc치즈볼 찹쌀치즈볼 배달 사이드 군PX 에어프라이어 야식' },
  { id: 'zerocola', n: '제로콜라', c: '유제품·음료', r: 1, cause: '탄산가스 · 대체당(감미료) · 카페인', why: '설탕·액상과당은 없지만 탄산가스 자체가 배를 직접 부풀리고, 인공감미료가 예민한 장을 자극할 수 있어요.', tip: '식사 직후 원샷은 피하고 뚜껑을 열어 김을 살짝 뺀 뒤 얼음 없이 몇 모금만 나눠 마셔요.', k: '제로음료 제로사이다 콜라 편의점 PX 탄산음료 다이어트음료' },

  // ---------- 세계 음식·편의점·PX (2026-12-31 추가) ----------
  { id: 'bossam', n: '보쌈', c: '고기·단백질', r: 0, cause: '—', why: '물에 푹 삶은 돼지고기 수육 자체는 기름이 빠지고 발효 당(FODMAP)이 거의 없어 속이 편안해요.', tip: '양념이 진한 보쌈김치·마늘·쌈장·무말랭이는 덜어내고, 상추와 새우젓·소금만 살짝 곁들여 드세요.', k: '수육 돼지수육 보쌈정식 한식 배달 외식 회식' },
  { id: 'omurice', n: '오므라이스', c: '밥·면·빵', r: 1, cause: '프룩탄(양파) · 과당(케첩) · 밀·버터(데미글라스)', why: '흰쌀밥과 계란 지단은 무난하지만, 볶음밥에 들어간 양파와 달큰한 케첩·데미글라스 소스가 변수예요.', tip: '소스는 반만 뿌려 달라고 하고, 완두콩·양파는 조금 남긴 채 밥과 달걀 위주로 천천히 드세요.', k: '오무라이스 케첩볶음밥 경양식 일식 편의점 도시락 점심' },
  { id: 'macaron', n: '마카롱', c: '간식·배달', r: 1, cause: '유당·고지방(버터크림) · 고당분 · 아몬드(소량)', why: '아몬드 가루로 만들어 밀가루 부담은 적지만, 필링 크림의 유당·버터와 진한 설탕이 여러 개 먹으면 속을 더부룩하게 해요.', tip: '달달한 크림·치즈 맛 대신 1~2개만 천천히 드시고, 우유 대신 따뜻한 아메리카노나 물과 곁들여요.', k: '뚱카롱 다쿠아즈 디저트 카페 베이커리 선물 간식' },
  { id: 'buldak', n: '불닭볶음면', c: '밥·면·빵', r: 2, cause: '밀(프룩탄) · 고지방(유탕면) · 캡사이신 · 마늘·양파 분말', why: '튀긴 밀면과 강렬한 매운 양념 속 마늘·양파 농축액, 설탕이 겹쳐 위장 자극과 가스 부담이 매우 커요.', tip: '속이 예민한 날엔 피하고, 먹는다면 액상 소스를 절반만 넣어 계란프라이나 두부와 함께 나눠 드세요.', k: '불닭 까르보불닭 볶음면 매운라면 군PX 편의점 야식' },
  { id: 'milkshake', n: '밀크쉐이크', c: '유제품·음료', r: 2, cause: '유당(우유·아이스크림) · 고지방 · 고당분 · 찬 온도', why: '우유와 아이스크림의 유당·지방이 한 컵에 농축돼 있고 차가운 온도까지 겹쳐 배가 금방 부풀거나 꾸르륵거려요.', tip: '유당에 예민하면 피하고, 정 마시고 싶을 땐 몇 모금만 천천히 마시거나 따뜻한 음료·스무디 소량으로 바꿔요.', k: '바닐라쉐이크 초코쉐이크 쉐이크 패스트푸드 버거집 카페 음료' }
];

const FOOD_BY_ID = {};
FOODS.forEach(f => { FOOD_BY_ID[f.id] = f; });

const STEPS = [
  { t: '바람빼기 자세', d: '등을 대고 누워 두 무릎을 가슴 쪽으로 끌어안아요. 숨을 길게 내쉬며 60초, 무릎이 힘들면 한쪽씩 번갈아 해요.' },
  { t: '고양이·소 자세', d: '네 발로 엎드려 숨을 마실 때 배를 아래로(소), 내쉴 때 등을 위로 둥글게(고양이). 5초에 한 번씩 천천히 반복해요.' },
  { t: '시계방향 복부 마사지', d: '배꼽 아래에 손을 올리고 오른쪽 위 → 아래 → 왼쪽 → 위 순서로 원을 그리며 부드럽게 눌러요.' }
];

/* ============ 유틸 ============ */
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function normQ(s) {
  return String(s || '').toLowerCase().replace(/\s+/g, '');
}

function riskTag(r, lg) {
  const x = RISK[r] || RISK[0];
  return `<span class="risk-tag ${x.cls}${lg ? ' lg' : ''}"><span class="re" aria-hidden="true">${x.e}</span>${x.l}</span>`;
}

function stateButtonsHtml() {
  return STATES.map((s, i) =>
    `<button class="state-btn" type="button" data-state="${i}"><span class="se" aria-hidden="true">${s.e}</span><span class="sl">${s.l}</span></button>`
  ).join('');
}

function matchScore(f, q) {
  if (!q) return 1;
  const name = normQ(f.n);
  const kw = normQ(f.k);
  const cause = normQ(f.cause);
  if (name === q) return 5;
  if (name.indexOf(q) === 0) return 4;
  if (name.indexOf(q) > -1) return 3;
  if (kw.indexOf(q) > -1) return 2;
  if (cause.indexOf(q) > -1) return 1;
  return 0;
}

function isSameDay(a, b) {
  const da = new Date(a), db = new Date(b);
  return da.getFullYear() === db.getFullYear() && da.getMonth() === db.getMonth() && da.getDate() === db.getDate();
}

const DAYS = ['일', '월', '화', '수', '목', '금', '토'];
function todayLabel() {
  const d = new Date();
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${DAYS[d.getDay()]}요일`;
}

let toastTimer = null;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
}

/* ============ 기록 저장 (항목마다 개별 키) ============ */
const REC_PREFIX = 'gl_rec_';

function loadRecords() {
  const out = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || k.indexOf(REC_PREFIX) !== 0) continue;
      try {
        const v = JSON.parse(localStorage.getItem(k));
        if (v && typeof v.t === 'number' && typeof v.n === 'string') {
          out.push({ key: k, t: v.t, f: v.f || '', n: v.n, r: typeof v.r === 'number' ? v.r : 1, s: typeof v.s === 'number' ? v.s : 0 });
        }
      } catch (e) { /* 깨진 값은 무시 */ }
    }
  } catch (e) { /* 저장소를 못 읽어도 화면은 동작 */ }
  return out.sort((a, b) => b.t - a.t);
}

function saveRecord(food, state) {
  const key = REC_PREFIX + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  const val = { t: Date.now(), f: food.id, n: food.n, r: food.r, s: state };
  try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* 저장 실패 시 토스트만 */ }
}

function deleteRecord(key) {
  try { localStorage.removeItem(key); } catch (e) { /* 무시 */ }
}

/* ============ 판독 탭 ============ */
let activeCat = '전체';
let query = '';

function renderChips() {
  $('#catChips').innerHTML = CATS.map(c =>
    `<button class="chip" type="button" data-cat="${esc(c)}" aria-pressed="${c === activeCat}">${esc(c)}</button>`
  ).join('');
}

function foodRowHtml(f) {
  const cause = f.cause === '—' ? '가스 유발 성분 없음' : f.cause;
  return `<button class="food-row" type="button" role="listitem" data-id="${f.id}">
    <span class="fr-main">
      <span class="fr-name">${esc(f.n)}</span>
      <span class="fr-cause">${esc(cause)}</span>
    </span>
    ${riskTag(f.r)}
    <svg class="glyph fr-arrow" aria-hidden="true"><use href="#glyph-chevron-right"></use></svg>
  </button>`;
}

function renderFoods() {
  const q = normQ(query);
  const scored = [];
  FOODS.forEach((f, i) => {
    if (activeCat !== '전체' && f.c !== activeCat) return;
    const s = matchScore(f, q);
    if (s > 0) scored.push({ f, i, s });
  });
  if (q) scored.sort((a, b) => b.s - a.s || a.i - b.i);

  const countEl = $('#resultCount');
  if (q) countEl.textContent = `'${query.trim()}' 검색 결과 ${scored.length}개`;
  else if (activeCat === '전체') countEl.textContent = `전체 ${scored.length}가지 음식`;
  else countEl.textContent = `${activeCat} · ${scored.length}가지`;

  if (!scored.length) {
    $('#foodList').innerHTML = `<div class="empty-state">'${esc(query.trim())}'에 맞는 음식을 못 찾았어요.<br>비슷한 이름이나 재료로 다시 찾아보세요. (예: 라면, 우유, 양배추)</div>`;
    return;
  }
  $('#foodList').innerHTML = scored.map(x => foodRowHtml(x.f)).join('');
}

/* ============ 시트 ============ */
function openSheet(el) {
  el.hidden = false;
  requestAnimationFrame(() => el.classList.add('open'));
}

function closeSheet(el) {
  if (!el) return;
  el.classList.remove('open');
  setTimeout(() => { el.hidden = true; }, 230);
}

let currentDetail = null;

function openDetail(id) {
  const f = FOOD_BY_ID[id];
  if (!f) return;
  currentDetail = f;
  $('#dName').textContent = f.n;
  $('#dRisk').innerHTML = riskTag(f.r, true);
  $('#dWhy').textContent = f.why;
  $('#dCause').textContent = f.cause === '—' ? '가스 유발 성분 없음' : f.cause;
  $('#dTip').textContent = f.tip;
  $('#dActionRow').hidden = false;
  $('#dStateChoose').hidden = true;
  openSheet($('#detailSheet'));
}

/* ============ 기록 탭 ============ */
let selectedFoodId = null;

function renderQuick() {
  const recs = loadRecords();
  const counts = {}, lastSeen = {};
  recs.forEach(r => {
    if (!FOOD_BY_ID[r.f]) return;
    counts[r.f] = (counts[r.f] || 0) + 1;
    if (!(r.f in lastSeen)) lastSeen[r.f] = r.t;
  });
  let quickIds = Object.keys(counts).sort((a, b) => counts[b] - counts[a] || lastSeen[b] - lastSeen[a]).slice(0, 4);
  if (!quickIds.length) quickIds = ['rice', 'ramen', 'americano', 'milk'];
  if (!selectedFoodId || !FOOD_BY_ID[selectedFoodId]) selectedFoodId = quickIds[0];

  const ids = quickIds.indexOf(selectedFoodId) > -1 ? quickIds : [selectedFoodId].concat(quickIds).slice(0, 5);

  $('#quickChips').innerHTML = ids.map(id =>
    `<button class="quick-chip" type="button" data-id="${id}" aria-pressed="${id === selectedFoodId}">${esc(FOOD_BY_ID[id].n)}</button>`
  ).join('') +
    `<button class="quick-chip add" type="button" data-action="picker"><svg class="glyph" aria-hidden="true"><use href="#glyph-search"></use></svg>다른 음식 찾기</button>`;
}

function renderTop3() {
  const recs = loadRecords();
  const agg = {};
  recs.forEach(r => {
    const key = r.f || r.n;
    if (!agg[key]) agg[key] = { name: r.n, r: r.r, total: 0, mild: 0, severe: 0, score: 0, last: 0 };
    const a = agg[key];
    a.total++;
    if (r.s === 1) { a.mild++; a.score += 1; }
    else if (r.s === 2) { a.severe++; a.score += 2; }
    if (r.t > a.last) { a.last = r.t; a.name = r.n; a.r = r.r; }
  });

  const list = Object.values(agg).filter(a => a.score > 0)
    .sort((a, b) => b.score - a.score || b.severe - a.severe || b.total - a.total || b.last - a.last);

  const card = $('#top3Card');
  if (!list.length) {
    card.innerHTML = `<div class="empty-state">${recs.length === 0
      ? '아직 기록이 없어요.<br>오늘 먹은 음식과 배 상태를 기록하면, 내 몸에 안 맞는 음식을 여기서 찾아드려요.'
      : '아직 배가 부풀었다고 기록한 적이 없어요.<br>더부룩하거나 가스가 찬 날 상태를 남기면 Top 3가 여기에 쌓여요.'}</div>`;
    return;
  }

  const top = list.slice(0, 3);
  const max = top[0].score;
  card.innerHTML = `<p class="t3-leading">기록에서 배가 부풀었던 날이 많았던 순서예요.</p>` +
    top.map((a, i) =>
      `<div class="t3-row${i === 0 ? ' top' : ''}">
        <div class="t3-rank" aria-hidden="true">${i + 1}</div>
        <div class="t3-main">
          <div class="t3-name"><span aria-hidden="true">${RISK[a.r] ? RISK[a.r].e : '🟡'}</span><span>${esc(a.name)}</span></div>
          <div class="t3-meta">먹은 ${a.total}번 중 ${a.mild + a.severe}번 부풀림 · 😮‍💨 ${a.mild}회 · 🎈 ${a.severe}회</div>
          <div class="t3-bar" aria-hidden="true"><i style="width:${Math.max(8, Math.round(a.score / max * 100))}%"></i></div>
        </div>
      </div>`).join('');
}

function renderToday() {
  const recs = loadRecords();
  const today = recs.filter(r => isSameDay(r.t, Date.now()));
  $('#todayDate').textContent = todayLabel();
  const card = $('#todayCard');

  if (!today.length) {
    card.innerHTML = `<div class="empty-state">오늘 기록이 아직 없어요.<br>위에서 음식과 배 상태를 골라 첫 기록을 남겨보세요.</div>`;
    return;
  }

  card.innerHTML = today.map(r => {
    const st = STATES[r.s] || STATES[0];
    const d = new Date(r.t);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `<div class="h-row">
      <div class="h-emoji" aria-hidden="true">${st.e}</div>
      <div class="h-main">
        <div class="h-name">${esc(r.n)}</div>
        <div class="h-state">${st.l}</div>
      </div>
      <span class="h-time">${hh}:${mm}</span>
      <button class="h-del" type="button" data-key="${esc(r.key)}" aria-label="${esc(r.n)} 기록 삭제"><svg class="glyph" aria-hidden="true"><use href="#glyph-trash"></use></svg></button>
    </div>`;
  }).join('') + `<p class="today-note">지난 기록도 Top 3에 함께 반영돼요.</p>`;
}

function refreshLog() {
  renderQuick();
  renderTop3();
  renderToday();
}

/* ============ 고르기 시트 ============ */
function renderPicker(qraw) {
  const q = normQ(qraw);
  const scored = [];
  FOODS.forEach((f, i) => {
    const s = matchScore(f, q);
    if (s > 0) scored.push({ f, i, s });
  });
  if (q) scored.sort((a, b) => b.s - a.s || a.i - b.i);

  $('#pickerList').innerHTML = scored.length
    ? scored.map(x => foodRowHtml(x.f)).join('')
    : `<div class="empty-state">맞는 음식을 못 찾았어요.<br>비슷한 이름으로 다시 검색해 보세요.</div>`;
}

/* ============ 3분 루틴 타이머 ============ */
const TOTAL_MS = 180000;
const RING_R = 94;
const RING_C = 2 * Math.PI * RING_R;
const timer = { state: 'idle', remaining: TOTAL_MS, endAt: 0, handle: null, lastStep: 0 };

let audioCtx = null;
function ensureAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try {
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch (e) { /* 소리가 안 나도 타이머는 동작 */ }
}

function beep(freq) {
  if (!audioCtx) return;
  try {
    const t = audioCtx.currentTime;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.07, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    o.connect(g);
    g.connect(audioCtx.destination);
    o.start(t);
    o.stop(t + 0.26);
  } catch (e) { /* 무시 */ }
}

function buzz(pattern) {
  if (navigator.vibrate) {
    try { navigator.vibrate(pattern); } catch (e) { /* 무시 */ }
  }
}

function fmtClock(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

function stepIndex(rem) {
  return Math.min(2, Math.floor((TOTAL_MS - rem) / 60000));
}

function renderSteps() {
  $('#stepsList').innerHTML = STEPS.map((s, i) =>
    `<div class="step-card" data-step="${i}">
      <div class="step-num"><span class="n">${i + 1}</span></div>
      <div class="step-body">
        <div class="step-title"><span>${esc(s.t)}</span><span class="step-dur">60초</span></div>
        <p class="step-desc">${esc(s.d)}</p>
      </div>
    </div>`).join('');
}

function updateTimerUI() {
  const rem = timer.remaining;
  $('#timeText').textContent = fmtClock(rem);

  const ratio = Math.max(0, Math.min(1, rem / TOTAL_MS));
  const fg = $('#ringFg');
  fg.style.strokeDasharray = RING_C.toFixed(2);
  fg.style.strokeDashoffset = (RING_C * (1 - ratio)).toFixed(2);

  const done = timer.state === 'done';
  const idx = done ? 3 : stepIndex(rem);

  $('#stepNow').textContent = done ? '3분 완료!' : `${idx + 1} / 3 · ${STEPS[idx].t}`;

  const cards = $$('#stepsList .step-card');
  cards.forEach((c, i) => {
    const isDone = done || i < idx;
    const isActive = !done && timer.state !== 'idle' && i === idx;
    c.classList.toggle('done', isDone);
    c.classList.toggle('active', isActive);
    const num = c.querySelector('.step-num');
    if (isDone) num.innerHTML = '<svg class="glyph" aria-hidden="true"><use href="#glyph-check"></use></svg>';
    else num.innerHTML = '<span class="n">' + (i + 1) + '</span>';
  });

  const status = {
    idle: '시작을 누르면 바로 3분이 흘러요.',
    running: '천천히 숨을 내쉬며 따라 해요.',
    paused: '잠깐 멈췄어요. 준비되면 계속하기를 눌러요.',
    done: '3분 완료! 물 한 잔 천천히 마셔요.'
  }[timer.state];
  $('#routineStatus').textContent = status;

  $('#timerMain').textContent = {
    idle: '3분 시작',
    running: '일시정지',
    paused: '계속하기',
    done: '다시 하기'
  }[timer.state];
}

function stopInterval() {
  if (timer.handle) {
    clearInterval(timer.handle);
    timer.handle = null;
  }
}

function finishTimer() {
  stopInterval();
  timer.state = 'done';
  timer.remaining = 0;
  buzz([140, 90, 140]);
  beep(880);
  setTimeout(() => { if (timer.state === 'done') beep(660); }, 190);
  updateTimerUI();
}

function tick() {
  timer.remaining = Math.max(0, timer.endAt - Date.now());
  const idx = stepIndex(timer.remaining);
  if (idx > timer.lastStep) {
    timer.lastStep = idx;
    if (timer.remaining > 0) {
      buzz([90, 60, 90]);
      beep(720);
    }
  }
  if (timer.remaining <= 0) { finishTimer(); return; }
  updateTimerUI();
}

function startOrPauseTimer() {
  if (timer.state === 'running') {
    timer.remaining = Math.max(0, timer.endAt - Date.now());
    stopInterval();
    timer.state = 'paused';
    updateTimerUI();
    return;
  }
  ensureAudio();
  if (timer.state === 'idle' || timer.state === 'done') {
    timer.remaining = TOTAL_MS;
    timer.lastStep = 0;
  }
  timer.state = 'running';
  timer.endAt = Date.now() + timer.remaining;
  stopInterval();
  timer.handle = setInterval(tick, 200);
  beep(520);
  updateTimerUI();
}

function resetTimer() {
  stopInterval();
  timer.state = 'idle';
  timer.remaining = TOTAL_MS;
  timer.lastStep = 0;
  updateTimerUI();
}

/* ============ 탭 ============ */
function switchTab(name) {
  $$('.tab').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
  $$('.panel').forEach(p => { p.hidden = p.id !== 'panel-' + name; });
  if (name === 'log') refreshLog();
  if (name === 'routine') updateTimerUI();
  window.scrollTo(0, 0);
}

/* ============ 초기화 ============ */
function init() {
  renderChips();
  renderFoods();
  renderSteps();
  $('#quickStates').innerHTML = stateButtonsHtml();
  $('#dStates').innerHTML = stateButtonsHtml();
  updateTimerUI();
  refreshLog();

  // 탭
  $$('.tab').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));

  // 판독: 카테고리
  $('#catChips').addEventListener('click', e => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    activeCat = chip.dataset.cat;
    renderChips();
    renderFoods();
  });

  // 판독: 검색
  const search = $('#foodSearch');
  const clearBtn = $('#searchClear');
  search.addEventListener('input', () => {
    query = search.value;
    clearBtn.hidden = !query;
    renderFoods();
  });
  clearBtn.addEventListener('click', () => {
    query = '';
    search.value = '';
    clearBtn.hidden = true;
    renderFoods();
    search.focus();
  });

  // 판독: 음식 상세
  $('#foodList').addEventListener('click', e => {
    const row = e.target.closest('.food-row');
    if (row) openDetail(row.dataset.id);
  });

  // 상세 시트: 먹었어요 → 상태 선택 → 저장
  $('#dLogBtn').addEventListener('click', () => {
    $('#dActionRow').hidden = true;
    $('#dStateChoose').hidden = false;
    const sheet = $('#detailSheet .sheet');
    if (sheet) sheet.scrollTo({ top: sheet.scrollHeight, behavior: 'smooth' });
  });

  $('#dStates').addEventListener('click', e => {
    const btn = e.target.closest('.state-btn');
    if (!btn || !currentDetail) return;
    const s = Number(btn.dataset.state);
    const f = currentDetail;
    saveRecord(f, s);
    closeSheet($('#detailSheet'));
    toast(`${f.n} · ${STATES[s].e} ${STATES[s].l} 기록 완료`);
    refreshLog();
  });

  // 시트 닫기
  document.addEventListener('click', e => {
    const closer = e.target.closest('[data-close]');
    if (closer) closeSheet(closer.closest('.sheet-wrap'));
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') $$('.sheet-wrap.open').forEach(closeSheet);
  });

  // 기록: 자주 먹는 음식 칩
  $('#quickChips').addEventListener('click', e => {
    const btn = e.target.closest('.quick-chip');
    if (!btn) return;
    if (btn.dataset.action === 'picker') {
      $('#pickerSearch').value = '';
      renderPicker('');
      openSheet($('#pickerSheet'));
      return;
    }
    selectedFoodId = btn.dataset.id;
    renderQuick();
  });

  // 기록: 배 상태 버튼 → 바로 저장
  $('#quickStates').addEventListener('click', e => {
    const btn = e.target.closest('.state-btn');
    if (!btn) return;
    const f = FOOD_BY_ID[selectedFoodId];
    if (!f) return;
    const s = Number(btn.dataset.state);
    saveRecord(f, s);
    toast(`${f.n} · ${STATES[s].e} ${STATES[s].l} 기록했어요`);
    refreshLog();
  });

  // 고르기 시트
  $('#pickerSearch').addEventListener('input', e => renderPicker(e.target.value));
  $('#pickerList').addEventListener('click', e => {
    const row = e.target.closest('.food-row');
    if (!row) return;
    selectedFoodId = row.dataset.id;
    closeSheet($('#pickerSheet'));
    renderQuick();
    setTimeout(() => {
      const st = $('#quickStates');
      if (st && st.scrollIntoView) st.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 240);
  });

  // 기록: 오늘 기록 삭제
  $('#todayCard').addEventListener('click', e => {
    const btn = e.target.closest('.h-del');
    if (!btn) return;
    deleteRecord(btn.dataset.key);
    toast('기록을 지웠어요');
    refreshLog();
  });

  // 루틴 타이머
  $('#timerMain').addEventListener('click', startOrPauseTimer);
  $('#timerReset').addEventListener('click', resetTimer);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
