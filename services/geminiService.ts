import { GoogleGenAI } from "@google/genai";
import { ItemCategory, BackgroundType, TimeOfDay, PoseType } from "../types";

// Helper to strip data URL prefix
const stripBase64 = (dataUrl: string): string => {
  return dataUrl.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');
};

const getMimeType = (dataUrl: string): string => {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z]+);base64,/);
  return match ? match[1] : 'image/png';
};

export const generateTryOnImage = async (
  personImageBase64: string,
  garmentImageBase64: string,
  category: ItemCategory,
  userPrompt?: string,
  background: BackgroundType = BackgroundType.ORIGINAL,
  timeOfDay: TimeOfDay = TimeOfDay.ORIGINAL,
  pose: PoseType = PoseType.ORIGINAL
): Promise<string> => {
  // 在构建过程中，Vite 会将 process.env.API_KEY 替换为实际的字符串值
  // @ts-ignore
  const apiKey = process.env.API_KEY;

  if (!apiKey) {
    throw new Error("环境变量中缺少 API Key。请在部署设置中配置 API_KEY，或在本地 .env 文件中添加。");
  }

  const ai = new GoogleGenAI({ apiKey });

  // Determine prompt logic based on settings
  const shouldChangeBackground = background !== BackgroundType.ORIGINAL;
  const shouldChangeLighting = timeOfDay !== TimeOfDay.ORIGINAL;
  const hasSpecificPose = pose !== PoseType.ORIGINAL;

  let promptText = `
    你是一位专业的时尚造型师和图片编辑。
    任务：逼真的虚拟试穿与场景模拟。

    输入 1：一张人物全身照。
    输入 2：一张衣物或配饰的图片。

    核心指令：
    将人物当前的${category}替换为输入 2 中展示的物品。

    详细要求：
    1. 尺寸与合身度：物品必须完美贴合人物的身材。自然地调整大小和变形，展现衣物的材质重量感。
    2. 真实感：保留高保真纹理。无伪影。
    3. 身份保护：保持人物的面部、身体特征（肤色、体型）不变。
  `;

  // Background Logic
  if (shouldChangeBackground) {
    promptText += `\n    4. 场景生成：将背景替换为"${background}"环境。确保透视和比例正确。`;
  } else {
    promptText += `\n    4. 背景保护：保持原图背景完全不变。`;
  }

  // Lighting Logic
  if (shouldChangeLighting) {
    promptText += `\n    5. 光影重塑：模拟"${timeOfDay}"的光照条件。相应地调整人物和衣物的阴影、色温和反射，使其与新环境完美融合。`;
  } else if (!shouldChangeBackground) {
    promptText += `\n    5. 光影匹配：严格匹配原图的环境光线、阴影和色调。`;
  }

  // Pose Logic
  if (hasSpecificPose) {
    promptText += `\n    6. 姿态适配：人物处于"${pose}"状态，请确保衣物的褶皱和垂坠感符合该姿势的物理规律（例如坐姿时的堆积感，躺卧时的重力方向）。`;
  }

  // Category specific hints
  if (category === ItemCategory.TOPS) {
    promptText += " 确保上衣自然地垂在肩膀上，并根据款式决定是否塞入下装。";
  } else if (category === ItemCategory.BOTTOMS) {
    promptText += " 确保腰带位置正确，长度合适。";
  }

  if (userPrompt) {
    promptText += `\n\n额外用户指令：${userPrompt}`;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image', 
      contents: {
        parts: [
          { text: promptText },
          {
            inlineData: {
              mimeType: getMimeType(personImageBase64),
              data: stripBase64(personImageBase64)
            }
          },
          {
            inlineData: {
              mimeType: getMimeType(garmentImageBase64),
              data: stripBase64(garmentImageBase64)
            }
          }
        ]
      }
    });

    const parts = response.candidates?.[0]?.content?.parts;
    
    if (!parts) {
      throw new Error("未生成任何内容");
    }

    for (const part of parts) {
      if (part.inlineData && part.inlineData.data) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }

    throw new Error("模型生成了响应，但未包含图片。它可能拒绝了该请求。");

  } catch (error) {
    console.error("Gemini Try-On Error:", error);
    throw error;
  }
};