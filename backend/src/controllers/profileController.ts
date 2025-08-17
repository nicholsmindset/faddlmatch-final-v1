import { Request, Response } from 'express';
import { dbConfig } from '../config/database';
import logger from '../config/logger';
import { 
  createValidationError, 
  createNotFoundError, 
  createForbiddenError 
} from '../middleware/errorHandler';

export class ProfileController {
  // Get current user's profile
  async getMyProfile(req: Request, res: Response) {
    try {
      const userId = req.user!.id;

      const profile = await dbConfig('users')
        .leftJoin('user_profiles', 'users.id', 'user_profiles.user_id')
        .leftJoin('user_photos', 'users.id', 'user_photos.user_id')
        .select(
          'users.id',
          'users.email',
          'users.first_name',
          'users.last_name',
          'users.date_of_birth',
          'users.gender',
          'users.location',
          'users.subscription_tier',
          'users.verification_status',
          'user_profiles.*',
          dbConfig.raw('JSON_ARRAYAGG(JSON_OBJECT("id", user_photos.id, "url", user_photos.photo_url, "isBlurred", user_photos.is_blurred, "isPrimary", user_photos.is_primary)) as photos')
        )
        .where('users.id', userId)
        .groupBy('users.id')
        .first();

      if (!profile) {
        throw createNotFoundError('Profile');
      }

      // Parse photos JSON
      const photos = profile.photos ? JSON.parse(profile.photos).filter((p: any) => p.id !== null) : [];

      res.json({
        message: 'Profile retrieved successfully',
        profile: {
          ...profile,
          photos
        },
        islamicGreeting: req.islamicFeatures?.quranicQuotes.daily,
        profileCompleteness: calculateProfileCompleteness(profile)
      });

    } catch (error) {
      logger.error('Get profile error:', error);
      throw error;
    }
  }

  // Update current user's profile
  async updateMyProfile(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const updates = req.body;

      // Remove fields that shouldn't be updated directly
      delete updates.id;
      delete updates.email;
      delete updates.subscription_tier;
      delete updates.verification_status;

      // Update user basic info if provided
      const userUpdates: any = {};
      if (updates.firstName) userUpdates.first_name = updates.firstName;
      if (updates.lastName) userUpdates.last_name = updates.lastName;
      if (updates.location) userUpdates.location = updates.location;

      if (Object.keys(userUpdates).length > 0) {
        userUpdates.updated_at = new Date();
        await dbConfig('users')
          .where('id', userId)
          .update(userUpdates);
      }

      // Update or create profile
      const profileUpdates: any = {};
      if (updates.bio) profileUpdates.bio = updates.bio;
      if (updates.occupation) profileUpdates.occupation = updates.occupation;
      if (updates.education) profileUpdates.education = updates.education;
      if (updates.height) profileUpdates.height = updates.height;
      if (updates.maritalStatus) profileUpdates.marital_status = updates.maritalStatus;
      if (updates.children) profileUpdates.children = updates.children;
      if (updates.religiosity) profileUpdates.religiosity = updates.religiosity;
      if (updates.prayerFrequency) profileUpdates.prayer_frequency = updates.prayerFrequency;
      if (updates.hijabiPreference !== undefined) profileUpdates.hijabi_preference = updates.hijabiPreference;
      if (updates.seekingAgeMin) profileUpdates.seeking_age_min = updates.seekingAgeMin;
      if (updates.seekingAgeMax) profileUpdates.seeking_age_max = updates.seekingAgeMax;
      if (updates.seekingLocation) profileUpdates.seeking_location = updates.seekingLocation;

      if (Object.keys(profileUpdates).length > 0) {
        profileUpdates.updated_at = new Date();

        // Check if profile exists
        const existingProfile = await dbConfig('user_profiles')
          .where('user_id', userId)
          .first();

        if (existingProfile) {
          await dbConfig('user_profiles')
            .where('user_id', userId)
            .update(profileUpdates);
        } else {
          profileUpdates.user_id = userId;
          profileUpdates.created_at = new Date();
          await dbConfig('user_profiles').insert(profileUpdates);
        }
      }

      logger.info('Profile updated successfully', { userId });

      res.json({
        message: 'Profile updated successfully',
        islamicMessage: 'Barakallahu feek, your profile has been updated!'
      });

    } catch (error) {
      logger.error('Update profile error:', error);
      throw error;
    }
  }

  // Upload photo
  async uploadPhoto(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const { photoUrl, isPrimary = false } = req.body;

      if (!photoUrl) {
        throw createValidationError('Photo URL is required');
      }

      // Check subscription limits
      const subscriptionTier = req.user!.subscriptionTier;
      const photoLimits = { niyyah: 1, sabr: 5, tawakkul: 10 };
      
      const currentPhotoCount = await dbConfig('user_photos')
        .where('user_id', userId)
        .count('id as count')
        .first();

      const count = currentPhotoCount?.count as number || 0;
      if (count >= photoLimits[subscriptionTier]) {
        throw createForbiddenError(`Your ${subscriptionTier} subscription allows up to ${photoLimits[subscriptionTier]} photos`);
      }

      // If setting as primary, remove primary flag from other photos
      if (isPrimary) {
        await dbConfig('user_photos')
          .where('user_id', userId)
          .update({ is_primary: false });
      }

      // Add new photo
      const newPhoto = {
        user_id: userId,
        photo_url: photoUrl,
        is_primary: isPrimary || count === 0, // First photo is automatically primary
        is_blurred: subscriptionTier === 'niyyah', // Free tier photos are blurred
        created_at: new Date()
      };

      const [photoId] = await dbConfig('user_photos').insert(newPhoto);

      logger.info('Photo uploaded successfully', { userId, photoId });

      res.json({
        message: 'Photo uploaded successfully',
        photo: {
          id: photoId,
          ...newPhoto
        },
        islamicMessage: 'May Allah bless your search for a righteous spouse'
      });

    } catch (error) {
      logger.error('Upload photo error:', error);
      throw error;
    }
  }

  // Delete photo
  async deletePhoto(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const { photoId } = req.params;

      const photo = await dbConfig('user_photos')
        .where({ id: photoId, user_id: userId })
        .first();

      if (!photo) {
        throw createNotFoundError('Photo');
      }

      await dbConfig('user_photos')
        .where({ id: photoId, user_id: userId })
        .delete();

      logger.info('Photo deleted successfully', { userId, photoId });

      res.json({
        message: 'Photo deleted successfully'
      });

    } catch (error) {
      logger.error('Delete photo error:', error);
      throw error;
    }
  }

  // Complete profile
  async completeProfile(req: Request, res: Response) {
    try {
      const userId = req.user!.id;

      // Check if profile is complete enough
      const profile = await dbConfig('users')
        .leftJoin('user_profiles', 'users.id', 'user_profiles.user_id')
        .leftJoin('user_photos', 'users.id', 'user_photos.user_id')
        .select('users.*', 'user_profiles.*')
        .where('users.id', userId)
        .first();

      const completeness = calculateProfileCompleteness(profile);
      
      if (completeness < 80) {
        throw createValidationError('Profile must be at least 80% complete to finish setup');
      }

      // Mark profile as completed
      await dbConfig('user_profiles')
        .where('user_id', userId)
        .update({ 
          is_completed: true,
          completed_at: new Date(),
          updated_at: new Date()
        });

      logger.info('Profile completed successfully', { userId });

      res.json({
        message: 'Profile completed successfully! You can now browse other profiles.',
        islamicMessage: 'Alhamdulillah! May Allah guide you to find your perfect match.',
        nextSteps: [
          'Upload a profile photo',
          'Browse compatible profiles',
          'Send your first connection request'
        ]
      });

    } catch (error) {
      logger.error('Complete profile error:', error);
      throw error;
    }
  }

  // Submit for verification
  async submitForVerification(req: Request, res: Response) {
    try {
      const userId = req.user!.id;

      // Check if profile is complete
      const profile = await dbConfig('user_profiles')
        .where('user_id', userId)
        .first();

      if (!profile?.is_completed) {
        throw createValidationError('Please complete your profile before submitting for verification');
      }

      // Update verification status
      await dbConfig('users')
        .where('id', userId)
        .update({ 
          verification_status: 'pending',
          updated_at: new Date()
        });

      logger.info('Profile submitted for verification', { userId });

      res.json({
        message: 'Profile submitted for verification successfully',
        islamicMessage: 'InshaAllah, your profile will be reviewed soon. May Allah make the process easy for you.',
        estimatedReviewTime: '24-48 hours'
      });

    } catch (error) {
      logger.error('Submit for verification error:', error);
      throw error;
    }
  }

  // Browse profiles
  async browseProfiles(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const { page = 1, limit = 10, ageMin, ageMax, location } = req.query;

      // Get user's preferences
      const userProfile = await dbConfig('user_profiles')
        .where('user_id', userId)
        .first();

      let query = dbConfig('users')
        .leftJoin('user_profiles', 'users.id', 'user_profiles.user_id')
        .leftJoin('user_photos', function() {
          this.on('users.id', '=', 'user_photos.user_id')
              .andOn('user_photos.is_primary', '=', dbConfig.raw('true'));
        })
        .select(
          'users.id',
          'users.first_name',
          'users.location',
          'users.date_of_birth',
          'user_profiles.occupation',
          'user_profiles.bio',
          'user_profiles.height',
          'user_profiles.religiosity',
          'user_photos.photo_url',
          'user_photos.is_blurred'
        )
        .where('users.id', '!=', userId)
        .where('users.verification_status', 'verified')
        .where('user_profiles.is_completed', true);

      // Apply filters
      if (ageMin) {
        const maxBirthDate = new Date();
        maxBirthDate.setFullYear(maxBirthDate.getFullYear() - parseInt(ageMin as string));
        query = query.where('users.date_of_birth', '<=', maxBirthDate);
      }

      if (ageMax) {
        const minBirthDate = new Date();
        minBirthDate.setFullYear(minBirthDate.getFullYear() - parseInt(ageMax as string));
        query = query.where('users.date_of_birth', '>=', minBirthDate);
      }

      if (location) {
        query = query.where('users.location', 'like', `%${location}%`);
      }

      // Pagination
      const offset = (parseInt(page as string) - 1) * parseInt(limit as string);
      const profiles = await query
        .limit(parseInt(limit as string))
        .offset(offset);

      res.json({
        message: 'Profiles retrieved successfully',
        profiles: profiles.map(profile => ({
          ...profile,
          age: calculateAge(profile.date_of_birth)
        })),
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          hasMore: profiles.length === parseInt(limit as string)
        },
        islamicMessage: 'May Allah guide you to find your perfect match among these profiles'
      });

    } catch (error) {
      logger.error('Browse profiles error:', error);
      throw error;
    }
  }

  // Get specific profile
  async getProfile(req: Request, res: Response) {
    try {
      const { userId: targetUserId } = req.params;
      const userId = req.user!.id;

      if (targetUserId === userId) {
        throw createValidationError('Use /me endpoint to get your own profile');
      }

      const profile = await dbConfig('users')
        .leftJoin('user_profiles', 'users.id', 'user_profiles.user_id')
        .leftJoin('user_photos', 'users.id', 'user_photos.user_id')
        .select(
          'users.id',
          'users.first_name',
          'users.location',
          'users.date_of_birth',
          'users.verification_status',
          'user_profiles.*',
          dbConfig.raw('JSON_ARRAYAGG(JSON_OBJECT("id", user_photos.id, "url", user_photos.photo_url, "isBlurred", user_photos.is_blurred, "isPrimary", user_photos.is_primary)) as photos')
        )
        .where('users.id', targetUserId)
        .where('users.verification_status', 'verified')
        .groupBy('users.id')
        .first();

      if (!profile) {
        throw createNotFoundError('Profile');
      }

      // Parse photos JSON
      const photos = profile.photos ? JSON.parse(profile.photos).filter((p: any) => p.id !== null) : [];

      res.json({
        message: 'Profile retrieved successfully',
        profile: {
          ...profile,
          photos,
          age: calculateAge(profile.date_of_birth)
        }
      });

    } catch (error) {
      logger.error('Get profile error:', error);
      throw error;
    }
  }
}

// Helper functions
function calculateProfileCompleteness(profile: any): number {
  const fields = [
    'first_name', 'last_name', 'date_of_birth', 'location',
    'bio', 'occupation', 'education', 'marital_status',
    'religiosity', 'prayer_frequency'
  ];
  
  const completed = fields.filter(field => profile[field]).length;
  return Math.round((completed / fields.length) * 100);
}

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