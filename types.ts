
export enum ItemCategory {
  TOPS = '上装',
  BOTTOMS = '下装',
  DRESSES = '裙装',
  ACCESSORIES = '配饰',
  SHOES = '鞋履'
}

export enum BackgroundType {
  ORIGINAL = '保持原图背景',
  URBAN = '城市街头',
  SUBURBS = '郊区公园',
  SEASIDE = '海边沙滩',
  INDOOR = '温馨室内',
  STUDIO = '专业摄影棚',
  NATURE = '自然森林',
  CAFE = '午后咖啡馆'
}

export enum TimeOfDay {
  ORIGINAL = '保持原图光效',
  MORNING = '清晨阳光',
  NOON = '正午强光',
  AFTERNOON = '午后柔光',
  SUNSET = '日落黄昏',
  NIGHT = '夜晚霓虹'
}

export enum PoseType {
  ORIGINAL = '自动识别姿势',
  STANDING = '站立姿态',
  SITTING = '坐姿',
  LYING = '躺卧/半躺',
  WALKING = '动态行走'
}

export interface WardrobeItem {
  id: string;
  name: string;
  category: ItemCategory;
  image: string; // Base64
}

export interface PersonProfile {
  id: string;
  name: string;
  image: string; // Base64
}

export interface TryOnRequest {
  personImage: string;
  garmentImage: string;
  category: ItemCategory;
  additionalPrompt?: string;
  background?: BackgroundType;
  timeOfDay?: TimeOfDay;
  pose?: PoseType;
}

export enum AppState {
  IDLE = 'IDLE',
  GENERATING = 'GENERATING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}
