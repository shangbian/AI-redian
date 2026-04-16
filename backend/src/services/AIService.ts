import OpenAI from 'openai';

const arkClient = new OpenAI({
  apiKey: 'f2000b05-5578-4a5d-a151-62a7e544a3f5',
  baseURL: 'https://ark.cn-beijing.volces.com/api/coding/v3',
  timeout: 30000,
});

export interface AIExtractionResult {
  keyPoints: string[];
  creativeSuggestions: {
    title: string;
    audience: string;
    tags: string[];
  };
}

function isEnglishText(text: string): boolean {
  // Count ASCII letters vs total letters
  const letters = text.replace(/[^a-zA-Z\u4e00-\u9fff]/g, '');
  if (letters.length === 0) return false;
  const asciiLetters = text.replace(/[^a-zA-Z]/g, '').length;
  return asciiLetters / letters.length > 0.6;
}

async function translateToChineseBatch(texts: string[]): Promise<string[]> {
  try {
    const numbered = texts.map((t, i) => `${i + 1}. ${t}`).join('\n');
    const response = await arkClient.chat.completions.create({
      model: 'ark-code-latest',
      messages: [{
        role: 'user',
        content: `将以下内容翻译成中文，保持原意简洁，输出格式同输入（数字编号），只输出翻译结果：\n${numbered}`,
      }],
      temperature: 0.3,
      max_tokens: 500,
    });
    const content = response.choices[0]?.message?.content || '';
    const lines = content.trim().split('\n').filter(l => l.trim());
    // Parse numbered lines
    const translated: string[] = [];
    for (let i = 0; i < texts.length; i++) {
      const line = lines.find(l => l.startsWith(`${i + 1}.`));
      translated.push(line ? line.replace(/^\d+\.\s*/, '').trim() : texts[i]);
    }
    return translated;
  } catch (e: any) {
    console.error('Translation error:', e?.message);
    return texts;
  }
}

export async function extractHotspotInsights(
  title: string,
  url: string,
  rawContent?: string
): Promise<AIExtractionResult> {
  try {
    const titleIsEnglish = isEnglishText(title);
    const contentIsEnglish = rawContent ? isEnglishText(rawContent) : false;
    const needsTranslation = titleIsEnglish || contentIsEnglish;

    const userPrompt = `分析这篇文章，输出纯JSON（无其他文字）。${needsTranslation ? '标题和内容为英文，请用中文输出所有字段。' : ''}
标题：${title}
${rawContent ? '内容摘要：' + rawContent.substring(0, 1000) : ''}

格式：
{"keyPoints":["要点1","要点2","要点3"],"creativeSuggestions":{"title":"吸引眼球的中文标题","audience":"目标读者","tags":["标签1","标签2","标签3"]}}`;

    const response = await arkClient.chat.completions.create({
      model: 'ark-code-latest',
      messages: [{ role: 'user', content: userPrompt }],
      temperature: 0.7,
      max_tokens: 400,
    });

    const content = response.choices[0]?.message?.content || '{}';
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    const result = JSON.parse(jsonMatch ? jsonMatch[0] : content);

    if (!result.keyPoints || !Array.isArray(result.keyPoints)) {
      throw new Error('Invalid format');
    }

    // If title itself is English and not already translated by the AI, translate it
    let finalTitle = title;
    if (needsTranslation && isEnglishText(title)) {
      const translated = await translateToChineseBatch([title]);
      finalTitle = translated[0] || title;
    }

    return {
      keyPoints: result.keyPoints.slice(0, 5),
      creativeSuggestions: {
        title: result.creativeSuggestions?.title || finalTitle.substring(0, 40),
        audience: result.creativeSuggestions?.audience || 'AI 从业者',
        tags: result.creativeSuggestions?.tags?.slice(0, 5) || ['AI', '技术'],
      },
    };
  } catch (error: any) {
    console.error('AI extraction error:', error?.message || error);
    return {
      keyPoints: [title.substring(0, 30)],
      creativeSuggestions: {
        title: title.substring(0, 20),
        audience: 'AI 从业者',
        tags: ['AI', '技术'],
      },
    };
  }
}

export async function batchExtractInsights(
  items: Array<{ title: string; url: string; rawContent?: string }>,
  concurrency: number = 3
): Promise<Array<{ index: number; result: AIExtractionResult }>> {
  const results: Array<{ index: number; result: AIExtractionResult }> = [];

  for (let i = 0; i < items.length; i += concurrency) {
    const batch = items.slice(i, i + concurrency);
    const batchPromises = batch.map(async (item, batchIndex) => {
      const result = await extractHotspotInsights(item.title, item.url, item.rawContent);
      return { index: i + batchIndex, result };
    });
    const batchResults = await Promise.all(batchPromises);
    results.push(...batchResults);
    if (i + concurrency < items.length) {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }

  return results;
}


/**
 * 批量翻译英文标题
 * 返回 { original, translated } 列表，中文标题原样返回（translated == original）
 */
export async function translateTitles(
  items: Array<{ index: number; title: string }>
): Promise<Array<{ index: number; original: string; translated: string }>> {
  const needTranslation = items.filter(i => isEnglishText(i.title));
  if (needTranslation.length === 0) return items.map(i => ({ ...i, original: i.title, translated: i.title }));

  const translations = await translateToChineseBatch(needTranslation.map(i => i.title));

  const translationMap = new Map<number, string>();
  needTranslation.forEach((item, idx) => {
    translationMap.set(item.index, translations[idx] || item.title);
  });

  return items.map(i => ({
    index: i.index,
    original: i.title,
    translated: translationMap.get(i.index) || i.title,
  }));
}

export { isEnglishText };

export default arkClient;
