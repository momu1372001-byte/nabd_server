export type MoodType = 'happy' | 'sad' | 'anxious' | 'neutral' | 'excited';

interface MoodResult {
  mood: MoodType;
  keywords: string[];
}

const moodKeywords = {
  sad: ['حزين', 'حزن', 'مكتئب', 'تعب', 'يأس', 'وحيد', 'وحدة', 'sad', 'depressed', 'lonely', 'tired'],
  anxious: ['قلق', 'توتر', 'خائف', 'خوف', 'متوتر', 'قلقان', 'anxious', 'worried', 'stressed', 'nervous', 'afraid'],
  happy: ['سعيد', 'فرح', 'مبسوط', 'رائع', 'جميل', 'ممتاز', 'happy', 'joy', 'great', 'wonderful', 'excited', 'amazing'],
  excited: ['متحمس', 'حماس', 'نشيط', 'طاقة', 'excited', 'energetic', 'motivated', 'enthusiastic'],
};

export function detectMood(text: string): MoodResult {
  const lowerText = text.toLowerCase();
  const foundKeywords: string[] = [];
  const moodScores: Record<MoodType, number> = {
    happy: 0,
    sad: 0,
    anxious: 0,
    neutral: 0,
    excited: 0,
  };

  Object.entries(moodKeywords).forEach(([mood, keywords]) => {
    keywords.forEach((keyword) => {
      if (lowerText.includes(keyword.toLowerCase())) {
        moodScores[mood as keyof typeof moodScores]++;
        foundKeywords.push(keyword);
      }
    });
  });

  let dominantMood: MoodType = 'neutral';
  let maxScore = 0;

  Object.entries(moodScores).forEach(([mood, score]) => {
    if (score > maxScore) {
      maxScore = score;
      dominantMood = mood as MoodType;
    }
  });

  return {
    mood: dominantMood,
    keywords: foundKeywords,
  };
}

export function getSupportiveMessage(mood: MoodType): string {
  const messages = {
    sad: 'أفهم مشاعرك. أنا هنا للاستماع إليك ودعمك في هذا الوقت الصعب.',
    anxious: 'التوتر طبيعي، وأنت لست وحدك. دعنا نتحدث عما يقلقك.',
    happy: 'يسعدني أن أراك في مزاج جيد! شاركني المزيد عن يومك الرائع.',
    excited: 'أحب حماسك! أخبرني المزيد عما يجعلك متحمسًا.',
    neutral: 'أنا هنا للاستماع إليك. كيف يمكنني مساعدتك اليوم؟',
  };

  return messages[mood];
}
