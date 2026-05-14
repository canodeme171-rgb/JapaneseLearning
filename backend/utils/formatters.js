/**
 * Shared formatters for consistent response formatting
 */

export const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});
