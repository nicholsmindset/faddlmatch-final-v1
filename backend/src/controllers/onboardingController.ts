import { Request, Response } from 'express';
import { supabase } from '../config/supabase';
import logger from '../config/logger';
import { generateIslamicGuidance } from '../config/openai';
import { 
  createValidationError, 
  createNotFoundError 
} from '../middleware/errorHandler';

export class OnboardingController {
  // Get current onboarding step
  async getCurrentStep(req: Request, res: Response) {
    try {
      const userId = req.user!.id;

      const { data: profile, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      const currentStep = profile?.onboarding_step || 1;
      const isCompleted = profile?.onboarding_completed || false;

      // Get step information
      const stepInfo = this.getStepInfo(currentStep);

      res.json({
        message: 'Onboarding status retrieved successfully',
        currentStep,
        isCompleted,
        stepInfo,
        totalSteps: 7,
        islamicMessage: await this.getStepIslamicMessage(currentStep)
      });

    } catch (error) {
      logger.error('Get current step error:', error);
      throw error;
    }
  }

  // Update specific onboarding step
  async updateStep(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const stepNumber = parseInt(req.params.stepNumber);
      const stepData = req.body;

      if (stepNumber < 1 || stepNumber > 7) {
        throw createValidationError('Invalid step number. Must be between 1 and 7.');
      }

      // Validate step data
      this.validateStepData(stepNumber, stepData);

      // Get or create profile
      let { data: profile } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (!profile) {
        const { data: newProfile, error: createError } = await supabase
          .from('user_profiles')
          .insert({
            user_id: userId,
            onboarding_step: 1,
            onboarding_completed: false
          })
          .select()
          .single();

        if (createError) throw createError;
        profile = newProfile;
      }

      // Update profile with step data
      const updateData = this.prepareStepUpdateData(stepNumber, stepData);
      updateData.onboarding_step = Math.max(stepNumber + 1, profile.onboarding_step || 1);
      updateData.updated_at = new Date().toISOString();

      const { error: updateError } = await supabase
        .from('user_profiles')
        .update(updateData)
        .eq('user_id', userId);

      if (updateError) throw updateError;

      // Get next step info
      const nextStep = updateData.onboarding_step;
      const nextStepInfo = nextStep <= 7 ? this.getStepInfo(nextStep) : null;

      logger.info('Onboarding step updated', { userId, stepNumber, nextStep });

      res.json({
        message: `Step ${stepNumber} completed successfully`,
        currentStep: nextStep,
        nextStepInfo,
        isOnboardingComplete: nextStep > 7,
        islamicMessage: nextStep <= 7 ? 
          await this.getStepIslamicMessage(nextStep) : 
          'Alhamdulillah! Your profile setup is complete. May Allah bless your journey to find your perfect match.'
      });

    } catch (error) {
      logger.error('Update step error:', error);
      throw error;
    }
  }

  // Complete onboarding
  async completeOnboarding(req: Request, res: Response) {
    try {
      const userId = req.user!.id;

      const { data: profile, error: fetchError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (fetchError) throw fetchError;

      if (!profile) {
        throw createNotFoundError('Profile');
      }

      if (profile.onboarding_step < 7) {
        throw createValidationError('Please complete all onboarding steps before finishing.');
      }

      // Mark onboarding as completed
      const { error: updateError } = await supabase
        .from('user_profiles')
        .update({
          onboarding_completed: true,
          is_completed: true,
          completed_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId);

      if (updateError) throw updateError;

      // Generate personalized Islamic guidance
      const islamicGuidance = await generateIslamicGuidance(
        profile, 
        'completing profile setup and starting marriage search'
      );

      logger.info('Onboarding completed', { userId });

      res.json({
        message: 'Onboarding completed successfully!',
        islamicMessage: 'Alhamdulillah! Your profile is now complete. May Allah bless your search for a righteous spouse.',
        islamicGuidance,
        nextSteps: [
          'Browse compatible profiles',
          'Send your first connection request',
          'Complete your subscription if desired',
          profile.wali_involvement ? 'Coordinate with your Wali' : null
        ].filter(Boolean)
      });

    } catch (error) {
      logger.error('Complete onboarding error:', error);
      throw error;
    }
  }

  // Setup Wali involvement
  async setupWaliInvolvement(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const { 
        waliInvolvement, 
        waliName, 
        waliRelationship, 
        waliContact 
      } = req.body;

      if (waliInvolvement && (!waliName || !waliRelationship || !waliContact)) {
        throw createValidationError('Wali details are required when enabling Wali involvement');
      }

      const updateData: any = {
        wali_involvement: waliInvolvement,
        updated_at: new Date().toISOString()
      };

      if (waliInvolvement) {
        updateData.wali_name = waliName;
        updateData.wali_relationship = waliRelationship;
        updateData.wali_contact = waliContact;
      } else {
        updateData.wali_name = null;
        updateData.wali_relationship = null;
        updateData.wali_contact = null;
      }

      const { error } = await supabase
        .from('user_profiles')
        .update(updateData)
        .eq('user_id', userId);

      if (error) throw error;

      logger.info('Wali involvement updated', { userId, waliInvolvement });

      res.json({
        message: 'Wali involvement settings updated successfully',
        islamicMessage: waliInvolvement ? 
          'Barakallahu feeki! Involving your Wali is a blessed Sunnah that brings barakah to the marriage process.' :
          'Your privacy settings have been updated. Remember, family guidance is always valuable in this important decision.'
      });

    } catch (error) {
      logger.error('Setup Wali involvement error:', error);
      throw error;
    }
  }

  // Notify Wali about potential match
  async notifyWali(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const { matchUserId, message } = req.body;

      if (!matchUserId) {
        throw createValidationError('Match user ID is required');
      }

      const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (profileError) throw profileError;

      if (!profile?.wali_involvement) {
        throw createValidationError('Wali involvement is not enabled for this user');
      }

      // In a real implementation, you would send an email/SMS to the Wali
      // For now, we'll log it and return success
      logger.info('Wali notification sent', { 
        userId, 
        matchUserId, 
        waliContact: profile.wali_contact 
      });

      res.json({
        message: 'Wali has been notified successfully',
        islamicMessage: 'Your Wali has been informed about this potential match. May Allah guide you both with wisdom.',
        notificationSent: true
      });

    } catch (error) {
      logger.error('Notify Wali error:', error);
      throw error;
    }
  }

  // Get Wali status
  async getWaliStatus(req: Request, res: Response) {
    try {
      const userId = req.user!.id;

      const { data: profile, error } = await supabase
        .from('user_profiles')
        .select('wali_involvement, wali_name, wali_relationship')
        .eq('user_id', userId)
        .single();

      if (error && error.code !== 'PGRST116') throw error;

      res.json({
        message: 'Wali status retrieved successfully',
        waliInvolvement: profile?.wali_involvement || false,
        waliDetails: profile?.wali_involvement ? {
          name: profile.wali_name,
          relationship: profile.wali_relationship
        } : null
      });

    } catch (error) {
      logger.error('Get Wali status error:', error);
      throw error;
    }
  }

  // Helper methods
  private getStepInfo(step: number) {
    const steps = {
      1: {
        title: 'Welcome to Faddl',
        description: 'Let\'s start your journey to find your perfect match',
        fields: ['welcome_message'],
        islamicFocus: 'Begin with Bismillah and pure intention (Niyyah)'
      },
      2: {
        title: 'Basic Information',
        description: 'Tell us about yourself',
        fields: ['bio', 'occupation', 'education'],
        islamicFocus: 'Honesty and authenticity in presenting yourself'
      },
      3: {
        title: 'Physical Attributes',
        description: 'Help others know you better',
        fields: ['height'],
        islamicFocus: 'Remember that inner beauty and character matter most'
      },
      4: {
        title: 'Family & Background',
        description: 'Share your family situation',
        fields: ['marital_status', 'children'],
        islamicFocus: 'Family is the foundation of Islamic society'
      },
      5: {
        title: 'Religious Practice',
        description: 'Your relationship with Allah',
        fields: ['religiosity', 'prayer_frequency', 'hijabi_preference'],
        islamicFocus: 'Deen is the most important criterion for marriage'
      },
      6: {
        title: 'Partner Preferences',
        description: 'What are you looking for?',
        fields: ['seeking_age_min', 'seeking_age_max', 'seeking_location'],
        islamicFocus: 'Seek someone who will strengthen your Deen'
      },
      7: {
        title: 'Wali Involvement',
        description: 'Family guidance in your marriage journey',
        fields: ['wali_involvement', 'wali_name', 'wali_relationship', 'wali_contact'],
        islamicFocus: 'Involving family brings barakah to the marriage process'
      }
    };

    return steps[step as keyof typeof steps] || null;
  }

  private validateStepData(step: number, data: any) {
    const validations = {
      1: () => true, // Welcome step, no validation needed
      2: () => data.bio || data.occupation || data.education,
      3: () => !data.height || (data.height >= 100 && data.height <= 250),
      4: () => ['never_married', 'divorced', 'widowed'].includes(data.marital_status),
      5: () => ['very_religious', 'religious', 'moderate', 'cultural'].includes(data.religiosity),
      6: () => data.seeking_age_min >= 18 && data.seeking_age_max <= 80 && data.seeking_age_min <= data.seeking_age_max,
      7: () => !data.wali_involvement || (data.wali_name && data.wali_relationship && data.wali_contact)
    };

    const validator = validations[step as keyof typeof validations];
    if (validator && !validator()) {
      throw createValidationError(`Invalid data for step ${step}`);
    }
  }

  private prepareStepUpdateData(step: number, data: any) {
    const stepMappings = {
      1: () => ({}), // Welcome step
      2: () => ({
        bio: data.bio,
        occupation: data.occupation,
        education: data.education
      }),
      3: () => ({
        height: data.height ? parseInt(data.height) : null
      }),
      4: () => ({
        marital_status: data.marital_status,
        children: data.children
      }),
      5: () => ({
        religiosity: data.religiosity,
        prayer_frequency: data.prayer_frequency,
        hijabi_preference: data.hijabi_preference
      }),
      6: () => ({
        seeking_age_min: parseInt(data.seeking_age_min) || 18,
        seeking_age_max: parseInt(data.seeking_age_max) || 65,
        seeking_location: data.seeking_location
      }),
      7: () => ({
        wali_involvement: data.wali_involvement,
        wali_name: data.wali_involvement ? data.wali_name : null,
        wali_relationship: data.wali_involvement ? data.wali_relationship : null,
        wali_contact: data.wali_involvement ? data.wali_contact : null
      })
    };

    const mapper = stepMappings[step as keyof typeof stepMappings];
    return mapper ? mapper() : {};
  }

  private async getStepIslamicMessage(step: number): Promise<string> {
    const messages = {
      1: 'Begin your journey with Bismillah. May Allah bless your search for a righteous spouse.',
      2: 'Honesty is a pillar of faith. Present yourself truthfully as Allah loves those who are honest.',
      3: 'Beauty fades, but good character lasts forever. Focus on building your inner beauty.',
      4: 'Family is a blessing from Allah. Honor your past and trust in Allah\'s plan for your future.',
      5: 'Seek someone whose faith complements yours. A righteous spouse is a gift from Allah.',
      6: 'Make du\'a for Allah to guide you to someone who is best for your Deen and Dunya.',
      7: 'Involving family brings barakah. Trust in their guidance and Allah\'s wisdom.'
    };

    return messages[step as keyof typeof messages] || 'May Allah guide you on this blessed journey.';
  }
}