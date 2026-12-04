
const postsRepo = require('./../repository/postsRepo');
const votesRepo = require('./../repository/votesRepo');
const AppError = require('./../utils/AppError');

/**
 * Domain rule: cast a vote, one per user per post.
 *
 * Implement these guards before writing:
 *
 * 1. The post must exist
 *    -> AppError('Post not found', 404)
 *
 * 2. The user must not have voted already
 *    -> AppError('You have already voted on this post', 409)
 *
 * Only when both pass:
 * return votesRepo.insert(postId, userId).
 */
exports.castVote = async (postId, userId) => {
  // 1. Check whether the post exists
  const post = await postsRepo.findById(postId);

  if (!post) {
    throw new AppError('Post not found', 404);
  }

  // 2. Check whether the user has already voted on this post
  const existingVote = await votesRepo.findByPostAndUser(postId, userId);

  if (existingVote) {
    throw new AppError(
      'You have already voted on this post',
      409
    );
  }

  // Both validations passed. Insert the vote.
  return votesRepo.insert(postId, userId);
};

exports.countFor = async (postId) => votesRepo.countByPost(postId);
