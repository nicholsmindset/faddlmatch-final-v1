import OpenAI from 'openai';

if (!process.env.OPENAI_API_KEY) {
  throw new Error('OPENAI_API_KEY is required');
}

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// AI-powered compatibility analysis
export const analyzeCompatibility = async (user1Profile: any, user2Profile: any) => {
  const prompt = `
    As an Islamic relationship counselor, analyze the compatibility between these two profiles for marriage:

    Person 1:
    - Age: ${calculateAge(user1Profile.date_of_birth)}
    - Location: ${user1Profile.location}
    - Religiosity: ${user1Profile.religiosity}
    - Prayer Frequency: ${user1Profile.prayer_frequency}
    - Education: ${user1Profile.education}
    - Occupation: ${user1Profile.occupation}
    - Marital Status: ${user1Profile.marital_status}
    - Children: ${user1Profile.children}
    - Bio: ${user1Profile.bio || 'Not provided'}

    Person 2:
    - Age: ${calculateAge(user2Profile.date_of_birth)}
    - Location: ${user2Profile.location}
    - Religiosity: ${user2Profile.religiosity}
    - Prayer Frequency: ${user2Profile.prayer_frequency}
    - Education: ${user2Profile.education}
    - Occupation: ${user2Profile.occupation}
    - Marital Status: ${user2Profile.marital_status}
    - Children: ${user2Profile.children}
    - Bio: ${user2Profile.bio || 'Not provided'}

    Please provide:
    1. Overall compatibility score (0-100)
    2. Key compatibility factors (positive and concerns)
    3. Islamic guidance for the relationship
    4. Recommendations for moving forward

    Format as JSON with keys: score, positives, concerns, islamicGuidance, recommendations
  `;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are an experienced Islamic relationship counselor who helps Muslims find compatible spouses according to Islamic principles. Focus on compatibility factors important in Islam: religiosity, character, life goals, and practical considerations.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1000,
    });

    const analysis = JSON.parse(response.choices[0]?.message?.content || '{}');
    
    return {
      overallScore: analysis.score || 0,
      strengths: analysis.positives || [],
      concerns: analysis.concerns || [],
      islamicGuidance: analysis.islamicGuidance || 'May Allah guide you both to what is best.',
      recommendations: analysis.recommendations || [],
      aiGenerated: true,
      generatedAt: new Date().toISOString()
    };
  } catch (error) {
    console.error('OpenAI compatibility analysis error:', error);
    // Fallback to rule-based analysis
    return fallbackCompatibilityAnalysis(user1Profile, user2Profile);
  }
};

// Generate AI-powered conversation starters
export const generateConversationStarters = async (profile: any) => {
  const prompt = `
    Based on this person's profile, suggest 3-5 Islamic and respectful conversation starters:

    Profile:
    - Interests: ${profile.bio || 'Not specified'}
    - Occupation: ${profile.occupation || 'Not specified'}
    - Education: ${profile.education || 'Not specified'}
    - Religiosity: ${profile.religiosity || 'Not specified'}
    - Location: ${profile.location || 'Not specified'}

    Create conversation starters that are:
    1. Respectful and Islamic
    2. Relevant to their profile
    3. Open-ended to encourage discussion
    4. Appropriate for getting to know someone for marriage

    Return as JSON array with format: [{"starter": "conversation text", "topic": "topic category"}]
  `;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are helping Muslims start meaningful conversations for marriage purposes. Keep suggestions respectful, Islamic, and appropriate for getting to know someone\'s character and compatibility.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.8,
      max_tokens: 500,
    });

    return JSON.parse(response.choices[0]?.message?.content || '[]');
  } catch (error) {
    console.error('OpenAI conversation starters error:', error);
    return getFallbackConversationStarters();
  }
};

// Generate personalized Islamic guidance
export const generateIslamicGuidance = async (userProfile: any, context: string) => {
  const prompt = `
    Provide personalized Islamic guidance for someone in their marriage search:

    User Context:
    - Age: ${calculateAge(userProfile.date_of_birth)}
    - Marital Status: ${userProfile.marital_status}
    - Religiosity: ${userProfile.religiosity}
    - Current Situation: ${context}

    Provide guidance that includes:
    1. Relevant Quranic verses or Hadith
    2. Practical Islamic advice
    3. Du'a recommendations
    4. Encouragement and wisdom

    Keep it personal, encouraging, and rooted in Islamic teachings.
  `;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are an Islamic counselor providing spiritual guidance for Muslims seeking marriage. Base your advice on Quran and authentic Hadith, focusing on patience, trust in Allah, and proper Islamic conduct.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 800,
    });

    return response.choices[0]?.message?.content || 'May Allah guide you to what is best for your Deen and Dunya.';
  } catch (error) {
    console.error('OpenAI Islamic guidance error:', error);
    return 'Trust in Allah\'s plan. He knows what is best for you. Make du\'a, maintain good character, and be patient. Allah will guide you to your destined partner.';
  }
};

// Helper functions
function calculateAge(dateOfBirth: string): number {
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
}

function fallbackCompatibilityAnalysis(user1: any, user2: any) {
  let score = 0;
  const strengths = [];
  const concerns = [];

  // Religious compatibility (40% weight)
  if (user1.religiosity === user2.religiosity) {
    score += 40;
    strengths.push('Similar level of religious commitment');
  } else {
    concerns.push('Different levels of religious practice may require discussion');
  }

  // Prayer frequency (30% weight)
  if (user1.prayer_frequency === user2.prayer_frequency) {
    score += 30;
    strengths.push('Similar prayer habits and spiritual routine');
  }

  // Education level (20% weight)
  if (user1.education === user2.education) {
    score += 20;
    strengths.push('Similar educational background');
  }

  // Location compatibility (10% weight)
  if (user1.location === user2.location) {
    score += 10;
    strengths.push('Same location - easier to meet and build relationship');
  }

  return {
    overallScore: score,
    strengths,
    concerns,
    islamicGuidance: 'True compatibility comes from shared Islamic values and good character (akhlaq). Trust in Allah\'s plan for you.',
    recommendations: score >= 70 ? ['Consider meeting in a halal setting', 'Involve families early'] : ['Take time to understand differences', 'Seek guidance from elders'],
    aiGenerated: false
  };
}

function getFallbackConversationStarters() {
  return [
    { starter: "As-salamu alaykum! I noticed we both value our faith highly. What role does Islam play in your daily life?", topic: "Faith & Spirituality" },
    { starter: "What are your favorite ways to spend your free time? I believe our hobbies say a lot about who we are.", topic: "Interests & Hobbies" },
    { starter: "What qualities do you value most in building a strong Islamic marriage?", topic: "Marriage Goals" },
    { starter: "How do you like to give back to your community? I believe serving others is an important part of our faith.", topic: "Community & Service" },
    { starter: "What are your aspirations for your family and career? I'd love to hear about your dreams and goals.", topic: "Life Goals" }
  ];
}