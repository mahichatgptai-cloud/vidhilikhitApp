/**
 * Application Configuration and Environment Variables
 */

export const ENV = {
  APP_NAME: 'vidhilikhit',
  APP_ENV: 'development', // 'development' | 'staging' | 'production'
  WEB_URL: 'https://www.vidhilikhit.net',
  OFFICIAL_EMAIL: 'official@vidhilikhit.net',
  API_BASE_URL: 'https://vidhilikhit.net/api/v1',
  API_IP_URL: 'https://vidhilikhit.net/api/v1',
  GOOGLE_WEB_CLIENT_ID: '831901723672-vs38v6lll5vrr0hnsgndeljoe0vi6kil.apps.googleusercontent.com',
  // API_BASE_URL: 'http://ec2-32-236-6-146.ap-southeast-2.compute.amazonaws.com/api/v1',
  // API_IP_URL: 'http://32.236.6.146/api/v1',
  // JyotishMind AI FastAPI server URL on AWS EC2 (e.g. 'http://13.234.xx.xx/api' or 'https://ai.vidhilikhit.net/api')
  AI_API_BASE_URL: 'http://<YOUR_EC2_IP_OR_DOMAIN>/api',
  // Optional: must match JYOTISHMIND_API_KEY in EC2 .env if API key protection is enabled
  JYOTISHMIND_API_KEY: '',
  AI_API_TIMEOUT: 120000,
  API_TIMEOUT: 45000,
  ENABLE_LOGS: true,
  ENABLE_ANALYTICS: false,
};

export const isDev = () => ENV.APP_ENV === 'development';
export const isProd = () => ENV.APP_ENV === 'production';

export default ENV;
