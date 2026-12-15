/**
 * Vidhilikhit AI Chat Service
 * Connects directly to the JyotishMind_AI FastAPI server running on EC2.
 */

import axios from 'axios';
import { AI_ENDPOINTS } from '../api/endpoints/aiEndpoints';
import { ENV } from '../config/env';
import { getCurrentLanguage } from '../i18n/languageState';

const MAX_HISTORY_TURNS = 8; // 4 user + 4 assistant messages

// Default Vedic workspaces displayed in WorkspaceSelector
export const DEFAULT_AI_WORKSPACES = [
  {
    id: 'kundali',
    name: 'Kundali',
    title: 'Birth Chart & Kundali',
    description: 'Lagna, planetary houses, yogas, doshas and Janam Kundali interpretations.',
    icon: 'IconChakra',
    defaultMode: 'chat',
    suggestedPrompts: [
      'What does my 10th house indicate about career?',
      'Are there any Raj Yogas in my Kundali?',
      'What is the significance of Jupiter in 7th house?',
    ],
  },
  {
    id: 'matchmaking',
    name: 'Matchmaking',
    title: 'Kundali Milan & Compatibility',
    description: 'Ashtakoota 36 Guna Milan, Nadi Dosha, Manglik analysis and marital harmony.',
    icon: 'IconHeart',
    defaultMode: 'chat',
    suggestedPrompts: [
      'How is Bhakoot dosha cancelled in matchmaking?',
      'What is an auspicious Guna Milan score?',
      'How does Mangal Dosha affect marital longevity?',
    ],
  },
  {
    id: 'astrology',
    name: 'Astrology',
    title: 'Vedic Astrology Principles',
    description: 'Sacred Parashari Vedic principles, Rashis, Nakshatras and planetary aspects.',
    icon: 'IconFlame',
    defaultMode: 'chat',
    suggestedPrompts: [
      'What are the characteristics of Rohini Nakshatra?',
      'How do benefic planets balance malefic aspects?',
      'What are the 27 Nakshatras and their ruling planets?',
    ],
  },
  {
    id: 'graha',
    name: 'Graha Positions',
    title: 'Planetary Transits & Dashas',
    description: '9 celestial Grahas (Navagrahas), Gochara (transits), Vimshottari Mahadasha & Antardasha.',
    icon: 'IconSun',
    defaultMode: 'chat',
    suggestedPrompts: [
      'Explain the Vimshottari Dasha cycle according to the book.',
      'What occurs during Rahu Mahadasha Jupiter Antardasha?',
      'How does Saturn Sade Sati affect personal growth?',
    ],
  },
  {
    id: 'general',
    name: 'General Help',
    title: 'Vidhilikhit Sacred Guidance',
    description: 'Chaldean numerology, Nakshatras, Vimshottari Dasha, and traditional Vedic references.',
    icon: 'IconBotTab',
    defaultMode: 'chat',
    suggestedPrompts: [
      'Explain the Chaldean letter-to-number mapping and show an example.',
      'Which gemstone or planet corresponds to number 3 in Chaldean numerology?',
      'Compare Nakshatra-based ideas in the Jyotisha reference books.',
    ],
  },
];

class AIChatService {
  constructor() {
    this.sessions = new Map();
  }

  _getBaseUrl() {
    const raw = (ENV.AI_API_BASE_URL || '').trim().replace(/\/+$/, '');
    if (!raw || raw.includes('<YOUR_EC2_IP_OR_DOMAIN>')) {
      throw new Error(
        'JyotishMind AI server URL is not configured. Set ENV.AI_API_BASE_URL in src/config/env.js to your EC2 URL.'
      );
    }
    return raw;
  }

  _getClient(timeout = ENV.AI_API_TIMEOUT || 120000) {
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'Accept-Language': getCurrentLanguage() || 'en',
    };

    const apiKey = (ENV.JYOTISHMIND_API_KEY || '').trim();
    if (apiKey) {
      headers['X-API-Key'] = apiKey;
    }

    return axios.create({
      baseURL: this._getBaseUrl(),
      timeout,
      headers,
    });
  }

  _stripInlineSources(answerText) {
    if (!answerText) return '';
    return String(answerText).split(/\n\nSources:\n/)[0].trim();
  }

  _mapSources(resData) {
    if (Array.isArray(resData?.retrieved) && resData.retrieved.length > 0) {
      return resData.retrieved.map((item) => ({
        title: item.page
          ? `${item.document || 'Reference Book'} • PDF Page ${item.page}`
          : item.document || 'Reference Book',
        text: item.preview || '',
        score: typeof item.score === 'number' ? item.score : null,
      }));
    }

    if (Array.isArray(resData?.sources) && resData.sources.length > 0) {
      return resData.sources.map((src) => ({
        title: src.page
          ? `${src.document || 'Reference Book'} • PDF Page ${src.page}`
          : src.document || 'Reference Book',
        text: '',
        score: null,
      }));
    }

    return [];
  }

  async getWorkspaces() {
    return DEFAULT_AI_WORKSPACES;
  }

  async createNewSession(workspace = 'kundali') {
    const sessionId = `sess_${workspace}_${Date.now()}`;
    const createdAt = new Date().toISOString();

    this.sessions.set(sessionId, {
      sessionId,
      workspace,
      history: [],
      messages: [],
      createdAt,
    });

    return {
      sessionId,
      workspace,
      createdAt,
    };
  }

  async sendMessage({ message, sessionId, workspace = 'kundali' }) {
    const activeSessionId = sessionId || `sess_${workspace}_${Date.now()}`;
    if (!this.sessions.has(activeSessionId)) {
      this.sessions.set(activeSessionId, {
        sessionId: activeSessionId,
        workspace,
        history: [],
        messages: [],
        createdAt: new Date().toISOString(),
      });
    }

    const session = this.sessions.get(activeSessionId);
    const client = this._getClient(ENV.AI_API_TIMEOUT || 120000);

    try {
      const response = await client.post(AI_ENDPOINTS.CHAT, {
        message,
        history: session.history.slice(-MAX_HISTORY_TURNS),
        document: 'All documents',
        workspace,
      });

      const resData = response?.data || {};
      const reply = this._stripInlineSources(resData.answer);
      if (!reply) {
        throw new Error('JyotishMind AI returned an empty response.');
      }

      const sources = this._mapSources(resData);
      const timestamp = new Date().toISOString();

      session.history.push(
        { role: 'user', content: message },
        { role: 'assistant', content: reply }
      );
      if (session.history.length > MAX_HISTORY_TURNS * 2) {
        session.history = session.history.slice(-MAX_HISTORY_TURNS * 2);
      }

      session.messages.push(
        {
          id: `user_${Date.now()}`,
          sender: 'user',
          text: message,
          timestamp,
        },
        {
          id: `bot_${Date.now() + 1}`,
          sender: 'bot',
          text: reply,
          sources,
          timestamp,
        }
      );

      return {
        reply,
        sessionId: activeSessionId,
        workspace,
        sources,
        timestamp,
      };
    } catch (err) {
      const detail = err?.response?.data?.detail;
      const status = err?.response?.status;
      if (status === 401) {
        throw new Error('AI API authentication failed. Check JYOTISHMIND_API_KEY.');
      }
      if (detail) {
        throw new Error(String(detail));
      }
      if (err?.code === 'ECONNABORTED') {
        throw new Error('The AI server took too long to respond. Please try again.');
      }
      throw new Error(err?.message || 'Unable to connect to JyotishMind AI server.');
    }
  }

  async getSessionHistory(sessionId) {
    if (!sessionId || !this.sessions.has(sessionId)) {
      return [];
    }
    return this.sessions.get(sessionId).messages || [];
  }

  async clearSessionHistory(sessionId) {
    if (sessionId && this.sessions.has(sessionId)) {
      const session = this.sessions.get(sessionId);
      session.history = [];
      session.messages = [];
    }
    return true;
  }

  async getDocuments() {
    const client = this._getClient(10000);
    const res = await client.get(AI_ENDPOINTS.DOCUMENTS);
    return res.data;
  }

  async checkHealth() {
    try {
      const client = this._getClient(5000);
      const res = await client.get(AI_ENDPOINTS.STATUS);
      return res.data;
    } catch (err) {
      return {
        ok: false,
        status: 'unreachable',
        error: err?.message || 'Unable to reach JyotishMind AI server.',
      };
    }
  }
}

export default new AIChatService();
