/**
 * AIChatScreen Component
 * Complete Vidhilikhit Vedic AI Chatbot powered by AnythingLLM and Ollama
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  ScrollView,
  StatusBar,
  KeyboardAvoidingView,
  Keyboard,
  Alert,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { images } from '../../assets/images';
import { fontFamily } from '../../theme/typography';
import colors from '../../theme/colors';
import { vw, vh, rem } from '../../theme/responsive';
import { ROUTES } from '../../navigation/navigationTypes';
import {
  IconHomeFilled,
  IconChakra,
  IconHeart,
  IconBotTab,
  IconMenuTab,
} from '../../components/common/VedicIcons';

import aiChatService, { DEFAULT_AI_WORKSPACES } from '../../services/aiChatService';
import { ChatMessage } from './components/ChatMessage';
import { ChatInput } from './components/ChatInput';
import { TypingIndicator } from './components/TypingIndicator';
import { WorkspaceSelector } from './components/WorkspaceSelector';
import { EmptyChatWelcome } from './components/EmptyChatWelcome';
import { ChatHistory } from './components/ChatHistory';
import { useTranslation } from '../../i18n';

export const AIChatScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { t, language } = useTranslation();
  const scrollViewRef = useRef(null);

  // Workspaces state
  const [workspaces, setWorkspaces] = useState(DEFAULT_AI_WORKSPACES);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState('kundali');

  // Chat conversation state
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [errorBanner, setErrorBanner] = useState(null);
  const [lastFailedMessage, setLastFailedMessage] = useState(null);
  const [historyModalVisible, setHistoryModalVisible] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  // Find active workspace object
  const currentWorkspace =
    workspaces.find((w) => w.id === activeWorkspaceId) || workspaces[0];

  /**
   * Load workspaces and initialize chat session on mount
   */
  useEffect(() => {
    let isMounted = true;

    const initializeChat = async () => {
      try {
        const fetchedWorkspaces = await aiChatService.getWorkspaces();
        if (isMounted && fetchedWorkspaces && fetchedWorkspaces.length > 0) {
          setWorkspaces(fetchedWorkspaces);
        }

        // Initialize session for default workspace
        const sessionRes = await aiChatService.createNewSession('kundali');
        if (isMounted && sessionRes?.sessionId) {
          setSessionId(sessionRes.sessionId);
          const history = await aiChatService.getSessionHistory(sessionRes.sessionId);
          if (isMounted && Array.isArray(history) && history.length > 0) {
            setMessages(history);
          }
        }
      } catch (err) {
        console.warn('[AIChatScreen] Init failed:', err.message);
      }
    };

    initializeChat();

    return () => {
      isMounted = false;
    };
  }, []);

  /**
   * Auto-scroll helper
   */
  const scrollToBottom = useCallback((animated = true) => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated });
    }, 100);
  }, []);

  /**
   * Keep ChatInput above Android soft keyboard and hide bottom nav while typing
   */
  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', (e) => {
      setKeyboardHeight(e?.endCoordinates?.height || 0);
      scrollToBottom(true);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });
    return () => {
      showSub?.remove?.();
      hideSub?.remove?.();
    };
  }, [scrollToBottom]);

  /**
   * Switch active workspace module
   */
  const handleSelectWorkspace = async (workspaceId) => {
    if (workspaceId === activeWorkspaceId) {
      return;
    }
    setActiveWorkspaceId(workspaceId);
    setErrorBanner(null);

    try {
      setIsLoading(true);
      const sessionRes = await aiChatService.createNewSession(workspaceId);
      if (sessionRes?.sessionId) {
        setSessionId(sessionRes.sessionId);
        // Load any existing history for this workspace session
        const history = await aiChatService.getSessionHistory(sessionRes.sessionId);
        setMessages(history || []);
      } else {
        setMessages([]);
      }
    } catch (err) {
      console.warn('[AIChatScreen] Workspace switch error:', err.message);
      setMessages([]);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Send chat message
   */
  const handleSendMessage = async (textToSend) => {
    const messageContent = (textToSend || inputText).trim();
    if (!messageContent || isTyping) {
      return;
    }

    // Format local timestamp
    const now = new Date();
    let hours = now.getHours();
    const minutes = now.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    const strMinutes = minutes < 10 ? `0${minutes}` : minutes;
    const timeFormatted = `${hours}:${strMinutes} ${ampm}`;

    const userMessage = {
      id: `user_${Date.now()}`,
      sender: 'user',
      text: messageContent,
      time: timeFormatted,
      timestamp: now.toISOString(),
    };

    // Append user message immediately
    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setErrorBanner(null);
    setLastFailedMessage(null);
    setIsTyping(true);
    scrollToBottom(true);

    try {
      const response = await aiChatService.sendMessage({
        message: messageContent,
        sessionId,
        workspace: activeWorkspaceId,
        mode: currentWorkspace?.defaultMode || 'chat',
      });

      if (response?.sessionId && response.sessionId !== sessionId) {
        setSessionId(response.sessionId);
      }

      const botMessage = {
        id: `bot_${Date.now()}`,
        sender: 'bot',
        text: response.reply,
        sources: response.sources || [],
        timestamp: response.timestamp || new Date().toISOString(),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      console.error('[AIChatScreen] Send message error:', err);
      setErrorBanner(
        err.message || t('bot.unableConsult')
      );
      setLastFailedMessage(messageContent);
    } finally {
      setIsTyping(false);
      scrollToBottom(true);
    }
  };

  /**
   * Retry failed message
   */
  const handleRetry = () => {
    if (lastFailedMessage) {
      const toRetry = lastFailedMessage;
      setLastFailedMessage(null);
      setErrorBanner(null);
      handleSendMessage(toRetry);
    }
  };

  /**
   * Start New Chat Session
   */
  const handleNewChat = async () => {
    try {
      setIsLoading(true);
      const sessionRes = await aiChatService.createNewSession(activeWorkspaceId);
      if (sessionRes?.sessionId) {
        setSessionId(sessionRes.sessionId);
      }
      setMessages([]);
      setErrorBanner(null);
      setLastFailedMessage(null);
    } catch (err) {
      Alert.alert(t('bot.newChatTitle'), t('bot.newChatError'));
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Clear Chat History
   */
  const handleClearChat = async () => {
    Alert.alert(
      t('bot.clearConfirmTitle'),
      t('bot.clearConfirmMsg'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('bot.clearBtn'),
          style: 'destructive',
          onPress: async () => {
            try {
              if (sessionId) {
                await aiChatService.clearSessionHistory(sessionId);
              }
              setMessages([]);
            } catch (err) {
              console.warn('[AIChatScreen] Clear chat error:', err);
              setMessages([]);
            }
          },
        },
      ]
    );
  };

  /**
   * Quick Vedic Prompt Attachment
   */
  const handleAttachment = () => {
    Alert.alert(
      t('bot.attachmentTitle'),
      t('bot.attachmentMsg'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('bot.promptAnalyze'),
          onPress: () => {
            handleSendMessage('Please analyze my birth chart kundali planetary positions.');
          },
        },
        {
          text: t('bot.promptCompat'),
          onPress: () => {
            handleSendMessage('Can you assess Ashtakoota compatibility with my partner?');
          },
        },
        {
          text: t('bot.promptDasha'),
          onPress: () => {
            handleSendMessage('What are my current planetary transits and Vimshottari Mahadasha?');
          },
        },
      ]
    );
  };

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate(ROUTES.HOME);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />

      <ImageBackground
        source={images.homeBg}
        style={styles.backgroundImage}
        resizeMode="cover"
       imageStyle={{ opacity: 0.45 }}>
        {/* Soft Ambient Parchment Scrim */}
        <View style={styles.parchmentScrim} pointerEvents="none" />

        <KeyboardAvoidingView
          style={styles.keyboardContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
        >
          <View
            style={[
              styles.mainContent,
              {
                paddingTop: Math.max(insets.top, vh(1.8)),
                paddingBottom:
                  keyboardHeight > 0
                    ? Platform.OS === 'android'
                      ? keyboardHeight + vh(0.8)
                      : vh(0.8)
                    : vh(7.4) + Math.max(insets.bottom, vh(1.2)),
              },
            ]}
          >
            {/* Top Header Bar */}
            <View style={styles.headerBar}>
              <TouchableOpacity
                style={styles.backButtonCircle}
                onPress={handleBack}
                activeOpacity={0.75}
                hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
                accessibilityRole="button"
                accessibilityLabel={t('common.back')}
              >
                <Text style={styles.backButtonText}>←</Text>
              </TouchableOpacity>

              <Text style={styles.headerTitle}>{t('bot.title')}</Text>

              {/* History & Session Manager Toggle */}
              <TouchableOpacity
                style={styles.cornerActionBtn}
                onPress={() => setHistoryModalVisible(true)}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityRole="button"
                accessibilityLabel={t('bot.sessionManager')}
              >
                <Text style={styles.cornerActionText}>📜</Text>
              </TouchableOpacity>
            </View>

            {/* Subtitle */}
            <Text style={styles.headerSubtitle}>
              {t('bot.subtitle')}
            </Text>

            {/* Workspace Modules Selector Pills */}
            <WorkspaceSelector
              workspaces={workspaces}
              activeWorkspaceId={activeWorkspaceId}
              onSelectWorkspace={handleSelectWorkspace}
            />

            {/* Error Banner with Retry */}
            {Boolean(errorBanner) && (
              <View style={styles.errorBannerRow}>
                <Text style={styles.errorBannerText} numberOfLines={2}>
                  {errorBanner}
                </Text>
                {Boolean(lastFailedMessage) && (
                  <TouchableOpacity
                    style={styles.retryButton}
                    onPress={handleRetry}
                    activeOpacity={0.75}
                  >
                    <Text style={styles.retryButtonText}>{t('common.retry')}</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

            {/* Scrollable Chat Area */}
            <ScrollView
              ref={scrollViewRef}
              style={styles.chatScrollView}
              contentContainerStyle={styles.chatScrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              onContentSizeChange={() => scrollToBottom(false)}
            >
              {/* If no messages, render EmptyChatWelcome */}
              {messages.length === 0 ? (
                <EmptyChatWelcome
                  workspace={currentWorkspace}
                  onSelectPrompt={(p) => handleSendMessage(p)}
                />
              ) : (
                <>
                  {messages.map((item) => (
                    <ChatMessage key={item.id} message={item} />
                  ))}
                </>
              )}

              {/* Typing indicator */}
              {isTyping && <TypingIndicator />}
            </ScrollView>

            {/* Bottom Input Capsule Bar */}
            <ChatInput
              inputText={inputText}
              onChangeText={setInputText}
              onSend={() => handleSendMessage()}
              onAttachmentPress={handleAttachment}
              disabled={isTyping || isLoading}
              placeholder={t('bot.askPlaceholder', {
                workspace: t(`bot.workspaces.${currentWorkspace?.id}`, currentWorkspace?.name || ''),
              })}
            />
          </View>
        </KeyboardAvoidingView>

        {/* Fixed Vedic Bottom Navigation Bar with Bot tab highlighted */}
        {keyboardHeight === 0 && (
        <View
          style={[
            styles.bottomNavBar,
            { paddingBottom: Math.max(insets.bottom, vh(1)) + 2 },
          ]}
        >
          {/* Tab 1: Home */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.HOME)}
            activeOpacity={0.7}
          >
            <IconHomeFilled size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>{t('nav.home')}</Text>
          </TouchableOpacity>

          {/* Tab 2: Kundali */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MY_KUNDALI)}
            activeOpacity={0.7}
          >
            <IconChakra size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>{t('nav.kundali')}</Text>
          </TouchableOpacity>

          {/* Tab 3: Match */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MATCHMAKING)}
            activeOpacity={0.7}
          >
            <IconHeart size={rem(19)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>{t('nav.match')}</Text>
          </TouchableOpacity>

          {/* Tab 4: Bot (ACTIVE) */}
          <TouchableOpacity style={styles.navTab} activeOpacity={0.9}>
            <View style={styles.activeNavBadge}>
              <IconBotTab size={rem(20)} color={colors.white} />
            </View>
            <Text style={[styles.navTabLabel, styles.navTabLabelActive]}>
              {t('nav.bot')}
            </Text>
          </TouchableOpacity>

          {/* Tab 5: More */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MORE)}
            activeOpacity={0.7}
          >
            <IconMenuTab size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>{t('nav.more')}</Text>
          </TouchableOpacity>
        </View>
        )}

        {/* Session Management History Modal */}
        <ChatHistory
          visible={historyModalVisible}
          onClose={() => setHistoryModalVisible(false)}
          sessionId={sessionId}
          workspaceName={t(`bot.workspaces.${currentWorkspace?.id}`, currentWorkspace?.name || '')}
          messageCount={messages.length}
          onNewChat={handleNewChat}
          onClearChat={handleClearChat}
        />
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
  },
  parchmentScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 248, 235, 0.05)',
  },
  keyboardContainer: {
    flex: 1,
  },
  mainContent: {
    flex: 1,
    paddingHorizontal: vw(4.5),
  },

  // Header Bar
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: vh(0.4),
    paddingHorizontal: vw(0.5),
  },
  backButtonCircle: {
    width: rem(42),
    height: rem(42),
    borderRadius: rem(21),
    backgroundColor: 'rgba(248, 238, 222, 0.92)',
    borderWidth: 1.2,
    borderColor: 'rgba(212, 168, 83, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  backButtonText: {
    fontFamily: fontFamily.bold,
    fontSize: rem(22),
    fontWeight: '700',
    color: colors.primaryText,
    marginTop: -2,
  },
  headerTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(23),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
    textAlign: 'center',
    flex: 1,
  },
  cornerActionBtn: {
    width: rem(40),
    height: rem(40),
    borderRadius: rem(20),
    backgroundColor: 'rgba(248, 238, 222, 0.92)',
    borderWidth: 1.2,
    borderColor: 'rgba(212, 168, 83, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  cornerActionText: {
    fontSize: rem(18),
  },
  headerSubtitle: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(14),
    fontWeight: '600',
    color: colors.secondaryText,
    lineHeight: rem(19.5),
    textAlign: 'center',
    paddingHorizontal: vw(3),
    marginBottom: vh(1.2),
  },

  // Error Banner
  errorBannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(163, 59, 46, 0.12)',
    borderRadius: rem(10),
    borderWidth: 1,
    borderColor: colors.error,
    paddingVertical: vh(0.8),
    paddingHorizontal: vw(3),
    marginBottom: vh(1),
  },
  errorBannerText: {
    flex: 1,
    fontFamily: fontFamily.regular,
    fontSize: rem(12),
    color: colors.error,
    marginRight: vw(2),
  },
  retryButton: {
    backgroundColor: colors.error,
    paddingVertical: vh(0.4),
    paddingHorizontal: vw(2.5),
    borderRadius: rem(6),
  },
  retryButtonText: {
    fontFamily: fontFamily.bold,
    fontSize: rem(11.5),
    color: colors.white,
  },

  // Chat Area
  chatScrollView: {
    flex: 1,
  },
  chatScrollContent: {
    paddingBottom: vh(1.8),
    paddingTop: vh(0.5),
  },

  // Bottom Navigation Bar
  bottomNavBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(255, 248, 235, 0.97)',
    borderTopWidth: 1.5,
    borderTopColor: colors.border,
    paddingTop: vh(0.8),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.12,
    shadowRadius: 5,
    elevation: 10,
  },
  navTab: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingVertical: 2,
  },
  activeNavBadge: {
    width: rem(36),
    height: rem(36),
    borderRadius: rem(18),
    backgroundColor: colors.primaryTeal,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primaryTeal,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 3,
    elevation: 3,
    marginBottom: 2,
  },
  navTabLabel: {
    fontFamily: fontFamily.regular,
    fontSize: rem(11),
    color: colors.secondaryText,
    marginTop: 2,
  },
  navTabLabelActive: {
    fontFamily: fontFamily.bold,
    color: colors.primaryTeal,
    fontWeight: '700',
  },
});

export default AIChatScreen;

