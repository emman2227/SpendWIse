import { useLocalSearchParams, useRouter } from 'expo-router';
import { AlertCircle, ChevronLeft, RotateCcw, Send, Sparkles, Trash2 } from 'lucide-react-native';
import { type ComponentRef, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { Badge, type BadgeVariant, Skeleton, SurfaceCard } from '../../src/components/ui';
import { useDeepDiveInsight, useInsightDetails } from '../../src/lib/api/hooks/use-insights';
import { DEFAULT_STARTER_QUESTIONS, useInsightChatStore } from '../../src/store/insight-chat-store';
import { radii, spacing } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/use-theme';

const getSeverityVariant = (severity?: string): BadgeVariant => {
  switch (severity) {
    case 'critical':
      return 'danger';
    case 'warning':
      return 'warning';
    case 'positive':
      return 'success';
    default:
      return 'info';
  }
};

export default function InsightDeepDiveScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    id?: string;
    title?: string;
    message?: string;
    severity?: string;
  }>();

  const insightId = typeof params.id === 'string' ? params.id : '';
  const { colors, isDark } = useTheme();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const [questionText, setQuestionText] = useState('');
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const { data: insight, isLoading, isError } = useInsightDetails(insightId);
  const deepDive = useDeepDiveInsight(insightId);

  const thread = useInsightChatStore((state) => state.threads[insightId]);
  const appendUserMessage = useInsightChatStore((state) => state.appendUserMessage);
  const appendAiResponse = useInsightChatStore((state) => state.appendAiResponse);
  const markUserMessageFailed = useInsightChatStore((state) => state.markUserMessageFailed);
  const clearMessageFailed = useInsightChatStore((state) => state.clearMessageFailed);
  const clearThread = useInsightChatStore((state) => state.clearThread);

  const messages = thread?.messages ?? [];
  const suggestedFollowUps = thread?.suggestedFollowUps ?? DEFAULT_STARTER_QUESTIONS;

  const displayTitle = insight?.title ?? params.title ?? 'Financial Insight';
  const displayMessage =
    insight?.message ??
    params.message ??
    'Ask SpendWise AI about this spending pattern or how to adjust your budget.';
  const displaySeverity = insight?.severity ?? params.severity ?? 'info';

  useEffect(() => {
    const timer = setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 80);
    return () => clearTimeout(timer);
  }, [messages.length, deepDive.isPending]);

  const submitQuestion = async (rawQuestion: string, retryMessageId?: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed || !insightId || deepDive.isPending) return;

    setErrorBanner(null);
    let msgId = retryMessageId;
    if (msgId) {
      clearMessageFailed(insightId, msgId);
    } else {
      msgId = appendUserMessage(insightId, trimmed);
      setQuestionText('');
    }

    try {
      const result = await deepDive.mutateAsync(trimmed);
      appendAiResponse(insightId, result.answer, result.suggestedFollowUps);
    } catch (err) {
      if (msgId) {
        markUserMessageFailed(insightId, msgId);
      }
      setErrorBanner(
        err instanceof Error && err.message
          ? err.message
          : 'Could not reach SpendWise AI. Tap retry on your message.',
      );
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.bg }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Top Bar */}
        <View style={[styles.topBar, { borderBottomColor: colors.line }]}>
          <TouchableOpacity
            style={[styles.iconBtn, { backgroundColor: colors.paper, borderColor: colors.line }]}
            onPress={() => router.back()}
            accessibilityLabel="Back"
          >
            <ChevronLeft size={20} color={colors.ink} />
          </TouchableOpacity>

          <View style={styles.topTitleWrap}>
            <Sparkles size={15} color={colors.brand} />
            <Text style={[styles.topBarTitle, { color: colors.ink }]}>Ask SpendWise</Text>
          </View>

          {messages.length > 0 ? (
            <TouchableOpacity
              style={[styles.iconBtn, { backgroundColor: colors.paper, borderColor: colors.line }]}
              onPress={() => {
                setErrorBanner(null);
                clearThread(insightId);
              }}
              accessibilityLabel="Clear chat"
            >
              <Trash2 size={16} color={colors.inkSoft} />
            </TouchableOpacity>
          ) : (
            <View style={styles.topBarSpacer} />
          )}
        </View>

        {/* Scrollable Context + Chat Thread */}
        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Insight Context Card */}
          {isLoading && !params.title ? (
            <SurfaceCard tone="mint" style={styles.contextCard}>
              <Skeleton width={80} height={20} borderRadius={radii.full} />
              <Skeleton width="85%" height={18} borderRadius={radii.sm} />
              <Skeleton width="100%" height={14} borderRadius={radii.sm} />
            </SurfaceCard>
          ) : isError && !insight && !params.title ? (
            <SurfaceCard tone="default" style={styles.contextCard}>
              <Text style={[styles.contextTitle, { color: colors.ink }]}>Insight unavailable</Text>
              <Text style={[styles.contextMessage, { color: colors.inkSoft }]}>
                This insight may have been replaced after refreshing AI insights. Go back and choose
                a current insight.
              </Text>
            </SurfaceCard>
          ) : (
            <SurfaceCard tone="mint" style={styles.contextCard}>
              <View style={styles.contextTopRow}>
                <Badge variant={getSeverityVariant(displaySeverity)}>
                  {String(displaySeverity)}
                </Badge>
                {insight?.category ? (
                  <Text style={[styles.contextCategory, { color: colors.brand }]}>
                    {insight.category}
                  </Text>
                ) : null}
              </View>
              <Text style={[styles.contextTitle, { color: colors.ink }]}>{displayTitle}</Text>
              <Text style={[styles.contextMessage, { color: colors.inkSoft }]}>
                {displayMessage}
              </Text>
              {insight?.recommendation ? (
                <Text style={[styles.contextRec, { color: colors.brandStrong }]}>
                  Tip: {insight.recommendation}
                </Text>
              ) : null}
            </SurfaceCard>
          )}

          {/* Error Banner */}
          {errorBanner ? (
            <View
              style={[
                styles.errorBanner,
                {
                  backgroundColor: isDark ? 'rgba(226, 99, 77, 0.16)' : '#FEF2F2',
                  borderColor: isDark ? 'rgba(226, 99, 77, 0.4)' : '#FECACA',
                },
              ]}
            >
              <AlertCircle size={15} color={colors.danger} />
              <Text style={[styles.errorBannerText, { color: colors.danger }]}>{errorBanner}</Text>
            </View>
          ) : null}

          {/* Empty Chat Hint */}
          {messages.length === 0 ? (
            <View style={styles.starterNotice}>
              <Text style={[styles.starterNoticeText, { color: colors.inkSoft }]}>
                Tap a prompt below or type your own question about this insight.
              </Text>
            </View>
          ) : null}

          {/* Messages */}
          <View style={styles.messagesList}>
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <View
                  key={msg.id}
                  style={[styles.bubbleRow, isUser ? styles.bubbleRowRight : styles.bubbleRowLeft]}
                >
                  <View
                    style={[
                      styles.bubble,
                      isUser
                        ? {
                            backgroundColor: colors.brand,
                            borderBottomRightRadius: 6,
                          }
                        : {
                            backgroundColor: colors.paper,
                            borderColor: colors.line,
                            borderWidth: 1,
                            borderBottomLeftRadius: 6,
                          },
                    ]}
                  >
                    <Text style={[styles.bubbleText, { color: isUser ? '#FFFFFF' : colors.ink }]}>
                      {msg.content}
                    </Text>

                    {isUser && msg.failed ? (
                      <TouchableOpacity
                        style={styles.retryRow}
                        onPress={() => void submitQuestion(msg.content, msg.id)}
                        disabled={deepDive.isPending}
                      >
                        <RotateCcw size={12} color="#FFFFFF" />
                        <Text style={styles.retryText}>Failed · Tap to retry</Text>
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </View>
              );
            })}

            {deepDive.isPending ? (
              <View style={[styles.bubbleRow, styles.bubbleRowLeft]}>
                <View
                  style={[
                    styles.bubble,
                    styles.thinkingBubble,
                    {
                      backgroundColor: colors.paper,
                      borderColor: colors.line,
                      borderWidth: 1,
                    },
                  ]}
                >
                  <ActivityIndicator size="small" color={colors.brand} />
                  <Text style={[styles.thinkingText, { color: colors.inkSoft }]}>
                    Analyzing your spending...
                  </Text>
                </View>
              </View>
            ) : null}
          </View>
        </ScrollView>

        {/* Suggested Prompts + Composer */}
        <View
          style={[styles.composerDock, { backgroundColor: colors.bg, borderTopColor: colors.line }]}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
            keyboardShouldPersistTaps="handled"
          >
            {suggestedFollowUps.map((prompt) => (
              <TouchableOpacity
                key={prompt}
                style={[
                  styles.promptChip,
                  { backgroundColor: colors.paper, borderColor: colors.line },
                ]}
                onPress={() => void submitQuestion(prompt)}
                disabled={deepDive.isPending || !insightId}
              >
                <Text style={[styles.promptChipText, { color: colors.ink }]} numberOfLines={1}>
                  {prompt}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.inputRow}>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.paper,
                  borderColor: colors.line,
                  color: colors.ink,
                },
              ]}
              value={questionText}
              onChangeText={setQuestionText}
              placeholder="Ask a follow-up question..."
              placeholderTextColor={colors.inkSoft}
              multiline
              maxLength={400}
              editable={!deepDive.isPending}
            />
            <TouchableOpacity
              style={[
                styles.sendBtn,
                { backgroundColor: colors.brand },
                (!questionText.trim() || deepDive.isPending || !insightId) && styles.disabledSend,
              ]}
              onPress={() => void submitQuestion(questionText)}
              disabled={!questionText.trim() || deepDive.isPending || !insightId}
              accessibilityLabel="Send question"
            >
              <Send size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: 1,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  topBarTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  topBarSpacer: {
    width: 36,
  },
  scrollContent: {
    padding: spacing.md,
    gap: spacing.md,
    paddingBottom: spacing.lg,
  },
  contextCard: {
    padding: spacing.md,
    gap: 8,
  },
  contextTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  contextCategory: {
    fontSize: 12,
    fontWeight: '700',
  },
  contextTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  contextMessage: {
    fontSize: 13,
    lineHeight: 19,
  },
  contextRec: {
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 17,
    marginTop: 2,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: radii.lg,
    borderWidth: 1,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
  },
  starterNotice: {
    paddingVertical: spacing.xs,
    alignItems: 'center',
  },
  starterNoticeText: {
    fontSize: 12,
    textAlign: 'center',
  },
  messagesList: {
    gap: 10,
  },
  bubbleRow: {
    flexDirection: 'row',
  },
  bubbleRowRight: {
    justifyContent: 'flex-end',
  },
  bubbleRowLeft: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '84%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radii.xl,
    gap: 6,
  },
  bubbleText: {
    fontSize: 14,
    lineHeight: 20,
  },
  retryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingTop: 2,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  thinkingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  thinkingText: {
    fontSize: 13,
    fontWeight: '600',
  },
  composerDock: {
    borderTopWidth: 1,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm + 4,
    gap: spacing.sm,
  },
  chipsRow: {
    paddingHorizontal: spacing.md,
    gap: 8,
  },
  promptChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.full,
    borderWidth: 1,
    maxWidth: 260,
  },
  promptChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.md,
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: radii.xl,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    maxHeight: 100,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledSend: {
    opacity: 0.45,
  },
});
