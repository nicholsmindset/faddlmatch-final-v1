// Supabase Edge Function for AI-powered compatibility analysis
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import OpenAI from 'https://esm.sh/openai@4'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    // Initialize OpenAI
    const openai = new OpenAI({
      apiKey: Deno.env.get('OPENAI_API_KEY') ?? '',
    })

    // Get user from JWT
    const {
      data: { user },
      error: userError,
    } = await supabaseClient.auth.getUser()

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    // Parse request body
    const { targetUserId } = await req.json()

    if (!targetUserId) {
      return new Response(
        JSON.stringify({ error: 'Target user ID is required' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    // Get both user profiles
    const [currentUserProfile, targetUserProfile] = await Promise.all([
      supabaseClient
        .from('user_profiles')
        .select(`
          *,
          users:user_id (
            date_of_birth,
            location,
            gender
          )
        `)
        .eq('user_id', user.id)
        .single(),
      supabaseClient
        .from('user_profiles')
        .select(`
          *,
          users:user_id (
            date_of_birth,
            location,
            gender
          )
        `)
        .eq('user_id', targetUserId)
        .single()
    ])

    if (currentUserProfile.error || targetUserProfile.error) {
      return new Response(
        JSON.stringify({ error: 'User profiles not found' }),
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    // Calculate age from date of birth
    const calculateAge = (dateOfBirth: string): number => {
      const today = new Date()
      const birthDate = new Date(dateOfBirth)
      let age = today.getFullYear() - birthDate.getFullYear()
      const monthDiff = today.getMonth() - birthDate.getMonth()
      
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--
      }
      
      return age
    }

    const currentUser = currentUserProfile.data
    const targetUser = targetUserProfile.data

    // Create AI prompt for compatibility analysis
    const prompt = `
    As an Islamic relationship counselor, analyze the compatibility between these two profiles for marriage:

    Person 1:
    - Age: ${calculateAge(currentUser.users.date_of_birth)}
    - Location: ${currentUser.users.location}
    - Gender: ${currentUser.users.gender}
    - Religiosity: ${currentUser.religiosity}
    - Prayer Frequency: ${currentUser.prayer_frequency}
    - Education: ${currentUser.education}
    - Occupation: ${currentUser.occupation}
    - Marital Status: ${currentUser.marital_status}
    - Children: ${currentUser.children}
    - Bio: ${currentUser.bio || 'Not provided'}

    Person 2:
    - Age: ${calculateAge(targetUser.users.date_of_birth)}
    - Location: ${targetUser.users.location}
    - Gender: ${targetUser.users.gender}
    - Religiosity: ${targetUser.religiosity}
    - Prayer Frequency: ${targetUser.prayer_frequency}
    - Education: ${targetUser.education}
    - Occupation: ${targetUser.occupation}
    - Marital Status: ${targetUser.marital_status}
    - Children: ${targetUser.children}
    - Bio: ${targetUser.bio || 'Not provided'}

    Please provide a comprehensive Islamic compatibility analysis:
    1. Overall compatibility score (0-100)
    2. Key compatibility strengths
    3. Areas that may need discussion
    4. Islamic guidance for the relationship
    5. Recommendations for moving forward

    Format as JSON with keys: score, strengths, concerns, islamicGuidance, recommendations, reasoning
    `

    // Call OpenAI for analysis
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are an experienced Islamic relationship counselor who helps Muslims find compatible spouses according to Islamic principles. Focus on compatibility factors important in Islam: religiosity, character, life goals, and practical considerations. Always provide constructive and positive guidance.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1200,
    })

    const aiAnalysisText = response.choices[0]?.message?.content
    if (!aiAnalysisText) {
      throw new Error('No response from AI')
    }

    let aiAnalysis
    try {
      aiAnalysis = JSON.parse(aiAnalysisText)
    } catch (parseError) {
      // Fallback if JSON parsing fails
      aiAnalysis = {
        score: 75,
        strengths: ['Both value their faith'],
        concerns: ['Consider discussing differences'],
        islamicGuidance: 'Trust in Allah\'s plan and seek guidance through prayer.',
        recommendations: ['Meet in a halal setting', 'Involve families early'],
        reasoning: aiAnalysisText
      }
    }

    // Ensure score is valid
    if (typeof aiAnalysis.score !== 'number' || aiAnalysis.score < 0 || aiAnalysis.score > 100) {
      aiAnalysis.score = 75
    }

    // Save analysis to database
    const analysisRecord = {
      user1_id: user.id,
      user2_id: targetUserId,
      compatibility_score: aiAnalysis.score,
      ai_analysis: {
        ...aiAnalysis,
        generatedAt: new Date().toISOString(),
        model: 'gpt-4o-mini'
      },
      matched_via: 'ai_analysis'
    }

    // Check if analysis already exists
    const { data: existingMatch } = await supabaseClient
      .from('matches')
      .select('id')
      .or(
        `and(user1_id.eq.${user.id},user2_id.eq.${targetUserId}),and(user1_id.eq.${targetUserId},user2_id.eq.${user.id})`
      )
      .single()

    if (existingMatch) {
      // Update existing match
      await supabaseClient
        .from('matches')
        .update({
          compatibility_score: aiAnalysis.score,
          ai_analysis: analysisRecord.ai_analysis
        })
        .eq('id', existingMatch.id)
    } else {
      // Create new match record
      await supabaseClient
        .from('matches')
        .insert(analysisRecord)
    }

    return new Response(
      JSON.stringify({
        compatibility: {
          overallScore: aiAnalysis.score,
          rating: aiAnalysis.score >= 80 ? 'Excellent' : 
                 aiAnalysis.score >= 60 ? 'Good' : 
                 aiAnalysis.score >= 40 ? 'Fair' : 'Consider carefully',
          strengths: aiAnalysis.strengths || [],
          concerns: aiAnalysis.concerns || [],
          islamicGuidance: aiAnalysis.islamicGuidance || 'May Allah guide you both to what is best.',
          recommendations: aiAnalysis.recommendations || [],
          reasoning: aiAnalysis.reasoning || '',
          aiGenerated: true,
          generatedAt: new Date().toISOString()
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )

  } catch (error) {
    console.error('Error in AI compatibility function:', error)
    
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error',
        message: error.message 
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }
})