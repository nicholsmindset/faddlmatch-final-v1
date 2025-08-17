import { Request, Response } from 'express';
import { dbConfig } from '../config/database';
import logger from '../config/logger';
import { 
  createValidationError, 
  createNotFoundError, 
  createConflictError,
  createForbiddenError 
} from '../middleware/errorHandler';

export class MatchingController {
  // Send connection request
  async sendConnectionRequest(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const { userId: targetUserId } = req.params;
      const { message } = req.body;

      if (userId === targetUserId) {
        throw createValidationError('You cannot send a connection request to yourself');
      }

      // Check if target user exists and is verified
      const targetUser = await dbConfig('users')
        .select('id', 'first_name', 'verification_status')
        .where('id', targetUserId)
        .where('verification_status', 'verified')
        .first();

      if (!targetUser) {
        throw createNotFoundError('User');
      }

      // Check if request already exists
      const existingRequest = await dbConfig('connection_requests')
        .where({
          requester_id: userId,
          target_id: targetUserId
        })
        .orWhere({
          requester_id: targetUserId,
          target_id: userId
        })
        .first();

      if (existingRequest) {
        throw createConflictError('A connection request already exists between you and this user');
      }

      // Check daily limits based on subscription tier
      const subscriptionTier = req.user!.subscriptionTier;
      const dailyLimits = { niyyah: 3, sabr: 10, tawakkul: 25 };

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const todayRequestCount = await dbConfig('connection_requests')
        .where('requester_id', userId)
        .where('created_at', '>=', today)
        .where('created_at', '<', tomorrow)
        .count('id as count')
        .first();

      const count = todayRequestCount?.count as number || 0;
      if (count >= dailyLimits[subscriptionTier]) {
        throw createForbiddenError(`Your ${subscriptionTier} subscription allows ${dailyLimits[subscriptionTier]} connection requests per day`);
      }

      // Create connection request
      const connectionRequest = {
        requester_id: userId,
        target_id: targetUserId,
        message: message || 'As-salamu alaykum! I would like to connect with you.',
        status: 'pending',
        created_at: new Date()
      };

      const [requestId] = await dbConfig('connection_requests').insert(connectionRequest);

      logger.info('Connection request sent', { requestId, userId, targetUserId });

      res.json({
        message: 'Connection request sent successfully',
        request: {
          id: requestId,
          ...connectionRequest,
          targetUser: {
            id: targetUser.id,
            firstName: targetUser.first_name
          }
        },
        islamicMessage: 'May Allah bless this connection with barakah'
      });

    } catch (error) {
      logger.error('Send connection request error:', error);
      throw error;
    }
  }

  // Get received connection requests
  async getReceivedRequests(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const { page = 1, limit = 10 } = req.query;

      const offset = (parseInt(page as string) - 1) * parseInt(limit as string);

      const requests = await dbConfig('connection_requests')
        .join('users', 'connection_requests.requester_id', 'users.id')
        .leftJoin('user_profiles', 'users.id', 'user_profiles.user_id')
        .leftJoin('user_photos', function() {
          this.on('users.id', '=', 'user_photos.user_id')
              .andOn('user_photos.is_primary', '=', dbConfig.raw('true'));
        })
        .select(
          'connection_requests.id',
          'connection_requests.message',
          'connection_requests.status',
          'connection_requests.created_at',
          'users.id as requester_id',
          'users.first_name',
          'users.location',
          'users.date_of_birth',
          'user_profiles.occupation',
          'user_profiles.bio',
          'user_photos.photo_url',
          'user_photos.is_blurred'
        )
        .where('connection_requests.target_id', userId)
        .where('connection_requests.status', 'pending')
        .orderBy('connection_requests.created_at', 'desc')
        .limit(parseInt(limit as string))
        .offset(offset);

      res.json({
        message: 'Received requests retrieved successfully',
        requests: requests.map(request => ({
          ...request,
          age: calculateAge(request.date_of_birth)
        })),
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          hasMore: requests.length === parseInt(limit as string)
        }
      });

    } catch (error) {
      logger.error('Get received requests error:', error);
      throw error;
    }
  }

  // Get sent connection requests
  async getSentRequests(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const { page = 1, limit = 10 } = req.query;

      const offset = (parseInt(page as string) - 1) * parseInt(limit as string);

      const requests = await dbConfig('connection_requests')
        .join('users', 'connection_requests.target_id', 'users.id')
        .leftJoin('user_profiles', 'users.id', 'user_profiles.user_id')
        .leftJoin('user_photos', function() {
          this.on('users.id', '=', 'user_photos.user_id')
              .andOn('user_photos.is_primary', '=', dbConfig.raw('true'));
        })
        .select(
          'connection_requests.id',
          'connection_requests.message',
          'connection_requests.status',
          'connection_requests.created_at',
          'users.id as target_id',
          'users.first_name',
          'users.location',
          'users.date_of_birth',
          'user_profiles.occupation',
          'user_profiles.bio',
          'user_photos.photo_url',
          'user_photos.is_blurred'
        )
        .where('connection_requests.requester_id', userId)
        .orderBy('connection_requests.created_at', 'desc')
        .limit(parseInt(limit as string))
        .offset(offset);

      res.json({
        message: 'Sent requests retrieved successfully',
        requests: requests.map(request => ({
          ...request,
          age: calculateAge(request.date_of_birth)
        })),
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          hasMore: requests.length === parseInt(limit as string)
        }
      });

    } catch (error) {
      logger.error('Get sent requests error:', error);
      throw error;
    }
  }

  // Respond to connection request
  async respondToRequest(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const { requestId } = req.params;
      const { response, message } = req.body; // response: 'accept' | 'decline'

      if (!['accept', 'decline'].includes(response)) {
        throw createValidationError('Response must be either "accept" or "decline"');
      }

      // Find the request
      const request = await dbConfig('connection_requests')
        .where('id', requestId)
        .where('target_id', userId)
        .where('status', 'pending')
        .first();

      if (!request) {
        throw createNotFoundError('Connection request');
      }

      // Update request status
      await dbConfig('connection_requests')
        .where('id', requestId)
        .update({
          status: response === 'accept' ? 'accepted' : 'declined',
          response_message: message,
          responded_at: new Date(),
          updated_at: new Date()
        });

      // If accepted, create a match
      if (response === 'accept') {
        const match = {
          user1_id: request.requester_id,
          user2_id: userId,
          created_at: new Date()
        };

        await dbConfig('matches').insert(match);

        logger.info('Connection request accepted - match created', { 
          requestId, 
          user1: request.requester_id, 
          user2: userId 
        });

        res.json({
          message: 'Connection request accepted successfully',
          islamicMessage: 'Alhamdulillah! May Allah bless this connection with barakah and righteousness.',
          matchCreated: true
        });
      } else {
        logger.info('Connection request declined', { requestId, userId });

        res.json({
          message: 'Connection request declined',
          islamicMessage: 'May Allah guide you to find the right person for you.'
        });
      }

    } catch (error) {
      logger.error('Respond to request error:', error);
      throw error;
    }
  }

  // Get matches
  async getMatches(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const { page = 1, limit = 10 } = req.query;

      const offset = (parseInt(page as string) - 1) * parseInt(limit as string);

      // Get matches where user is either user1 or user2
      const matches = await dbConfig('matches')
        .join('users as other_user', function() {
          this.on(function() {
            this.on('matches.user1_id', '=', 'other_user.id')
                .andOn('matches.user2_id', '=', dbConfig.raw('?', [userId]));
          }).orOn(function() {
            this.on('matches.user2_id', '=', 'other_user.id')
                .andOn('matches.user1_id', '=', dbConfig.raw('?', [userId]));
          });
        })
        .leftJoin('user_profiles', 'other_user.id', 'user_profiles.user_id')
        .leftJoin('user_photos', function() {
          this.on('other_user.id', '=', 'user_photos.user_id')
              .andOn('user_photos.is_primary', '=', dbConfig.raw('true'));
        })
        .leftJoin('conversations', function() {
          this.on('conversations.user1_id', '=', 'matches.user1_id')
              .andOn('conversations.user2_id', '=', 'matches.user2_id');
        })
        .select(
          'matches.id as match_id',
          'matches.created_at as matched_at',
          'other_user.id as user_id',
          'other_user.first_name',
          'other_user.location',
          'other_user.date_of_birth',
          'user_profiles.occupation',
          'user_profiles.bio',
          'user_photos.photo_url',
          'user_photos.is_blurred',
          'conversations.id as conversation_id',
          'conversations.last_message_at'
        )
        .orderBy('matches.created_at', 'desc')
        .limit(parseInt(limit as string))
        .offset(offset);

      res.json({
        message: 'Matches retrieved successfully',
        matches: matches.map(match => ({
          ...match,
          age: calculateAge(match.date_of_birth),
          hasConversation: !!match.conversation_id
        })),
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          hasMore: matches.length === parseInt(limit as string)
        },
        islamicMessage: 'May Allah bless these connections with love and understanding'
      });

    } catch (error) {
      logger.error('Get matches error:', error);
      throw error;
    }
  }

  // Get compatibility analysis (Sabr+ feature)
  async getCompatibility(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const { userId: targetUserId } = req.params;

      // Get both user profiles
      const [userProfile, targetProfile] = await Promise.all([
        dbConfig('user_profiles').where('user_id', userId).first(),
        dbConfig('user_profiles').where('user_id', targetUserId).first()
      ]);

      if (!userProfile || !targetProfile) {
        throw createNotFoundError('Profile data required for compatibility analysis');
      }

      // Calculate compatibility score
      const compatibility = calculateCompatibility(userProfile, targetProfile);

      res.json({
        message: 'Compatibility analysis retrieved successfully',
        compatibility,
        islamicMessage: 'True compatibility comes from shared faith and values. May Allah guide your decision.'
      });

    } catch (error) {
      logger.error('Get compatibility error:', error);
      throw error;
    }
  }

  // Add to favorites (Sabr+ feature)
  async addToFavorites(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const { userId: targetUserId } = req.params;

      if (userId === targetUserId) {
        throw createValidationError('You cannot add yourself to favorites');
      }

      // Check if already in favorites
      const existing = await dbConfig('favorites')
        .where({ user_id: userId, favorite_user_id: targetUserId })
        .first();

      if (existing) {
        throw createConflictError('User is already in your favorites');
      }

      // Add to favorites
      await dbConfig('favorites').insert({
        user_id: userId,
        favorite_user_id: targetUserId,
        created_at: new Date()
      });

      logger.info('User added to favorites', { userId, targetUserId });

      res.json({
        message: 'User added to favorites successfully',
        islamicMessage: 'May Allah bless your interest in this person'
      });

    } catch (error) {
      logger.error('Add to favorites error:', error);
      throw error;
    }
  }

  // Remove from favorites (Sabr+ feature)
  async removeFromFavorites(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const { userId: targetUserId } = req.params;

      const deleted = await dbConfig('favorites')
        .where({ user_id: userId, favorite_user_id: targetUserId })
        .delete();

      if (!deleted) {
        throw createNotFoundError('Favorite');
      }

      logger.info('User removed from favorites', { userId, targetUserId });

      res.json({
        message: 'User removed from favorites successfully'
      });

    } catch (error) {
      logger.error('Remove from favorites error:', error);
      throw error;
    }
  }

  // Get favorites (Sabr+ feature)
  async getFavorites(req: Request, res: Response) {
    try {
      const userId = req.user!.id;
      const { page = 1, limit = 10 } = req.query;

      const offset = (parseInt(page as string) - 1) * parseInt(limit as string);

      const favorites = await dbConfig('favorites')
        .join('users', 'favorites.favorite_user_id', 'users.id')
        .leftJoin('user_profiles', 'users.id', 'user_profiles.user_id')
        .leftJoin('user_photos', function() {
          this.on('users.id', '=', 'user_photos.user_id')
              .andOn('user_photos.is_primary', '=', dbConfig.raw('true'));
        })
        .select(
          'favorites.created_at as favorited_at',
          'users.id',
          'users.first_name',
          'users.location',
          'users.date_of_birth',
          'user_profiles.occupation',
          'user_profiles.bio',
          'user_photos.photo_url',
          'user_photos.is_blurred'
        )
        .where('favorites.user_id', userId)
        .orderBy('favorites.created_at', 'desc')
        .limit(parseInt(limit as string))
        .offset(offset);

      res.json({
        message: 'Favorites retrieved successfully',
        favorites: favorites.map(favorite => ({
          ...favorite,
          age: calculateAge(favorite.date_of_birth)
        })),
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          hasMore: favorites.length === parseInt(limit as string)
        }
      });

    } catch (error) {
      logger.error('Get favorites error:', error);
      throw error;
    }
  }
}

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

function calculateCompatibility(user1: any, user2: any): any {
  let score = 0;
  const factors: any[] = [];

  // Religious compatibility (40% weight)
  if (user1.religiosity === user2.religiosity) {
    score += 40;
    factors.push({ factor: 'Religious Level', match: true, weight: 40 });
  } else {
    factors.push({ factor: 'Religious Level', match: false, weight: 40 });
  }

  // Prayer frequency (30% weight)
  if (user1.prayer_frequency === user2.prayer_frequency) {
    score += 30;
    factors.push({ factor: 'Prayer Frequency', match: true, weight: 30 });
  } else {
    factors.push({ factor: 'Prayer Frequency', match: false, weight: 30 });
  }

  // Education level (20% weight)
  if (user1.education === user2.education) {
    score += 20;
    factors.push({ factor: 'Education Level', match: true, weight: 20 });
  } else {
    factors.push({ factor: 'Education Level', match: false, weight: 20 });
  }

  // Location proximity (10% weight)
  if (user1.seeking_location?.includes(user2.location) || user2.seeking_location?.includes(user1.location)) {
    score += 10;
    factors.push({ factor: 'Location Preference', match: true, weight: 10 });
  } else {
    factors.push({ factor: 'Location Preference', match: false, weight: 10 });
  }

  return {
    overallScore: score,
    rating: score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Fair' : 'Low',
    factors,
    islamicGuidance: 'Remember, true compatibility comes from shared Islamic values and good character (akhlaq). Trust in Allah\'s plan for you.'
  };
}