import type { RealmDef } from './types';

export const REALMS: readonly RealmDef[] = [
  { id: 'qi_condensation', name: 'Luyện Khí', englishName: 'Qi Condensation', minQi: 0, stoneReward: 0 },
  { id: 'foundation', name: 'Trúc Cơ', englishName: 'Foundation', minQi: 120, stoneReward: 50 },
  { id: 'golden_core', name: 'Kim Đan', englishName: 'Golden Core', minQi: 360, stoneReward: 120 },
  { id: 'nascent_soul', name: 'Nguyên Anh', englishName: 'Nascent Soul', minQi: 780, stoneReward: 250 },
  { id: 'soul_formation', name: 'Hóa Thần', englishName: 'Soul Formation', minQi: 1400, stoneReward: 400 },
  { id: 'void_refining', name: 'Luyện Hư', englishName: 'Void Refining', minQi: 2250, stoneReward: 650 },
  { id: 'body_integration', name: 'Hợp Thể', englishName: 'Body Integration', minQi: 3400, stoneReward: 1000 },
  { id: 'mahayana', name: 'Đại Thừa', englishName: 'Mahayana', minQi: 4900, stoneReward: 1500 },
  { id: 'tribulation', name: 'Độ Kiếp', englishName: 'Tribulation', minQi: 6800, stoneReward: 2200 },
  { id: 'ascension', name: 'Phi Thăng', englishName: 'Ascension', minQi: 9200, stoneReward: 5000 },
];
