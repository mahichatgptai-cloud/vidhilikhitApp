/**
 * BotScreen Component
 * Integrated AnythingLLM + Ollama AI Chatbot for Vidhilikhit
 * Wraps AIChatScreen with navigation bindings
 */

import React from 'react';
import AIChatScreen from '../chatbot/AIChatScreen';

export const BotScreen = (props) => {
  return <AIChatScreen {...props} />;
};

export default BotScreen;
