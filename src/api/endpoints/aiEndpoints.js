/**
 * JyotishMind AI FastAPI Endpoints
 * Direct integration with JyotishMind_AI hosted on EC2 (replaces AnythingLLM + Node bridge)
 */

export const AI_ENDPOINTS = {
  CHAT: '/chat',
  STATUS: '/status',
  HEALTH: '/health',
  DOCUMENTS: '/documents',
  REBUILD: '/rebuild',
  UPLOAD: '/upload',
};

export default AI_ENDPOINTS;
