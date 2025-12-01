"use client";
import { useEffect, useRef, useState } from "react";
import { useChatStore } from "@/lib/openkola-ai/store";
import {
  User,
  ChevronDown,
  ChevronUp,
  Brain,
  Target,
  TrendingUp,
  Lightbulb,
} from "lucide-react";
import Image from "next/image";
import IntelligentInsights from "./IntelligentInsights";

export default function ChatMessages() {
  const conv = useChatStore((s) => s.getActive());
  const wsStatus = useChatStore((s) => s.wsStatus);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [expandedInsights, setExpandedInsights] = useState<string | null>(null);

  useEffect(() => {
    const scrollToBottom = () => {
      if (scrollerRef.current) {
        scrollerRef.current.scrollTop = scrollerRef.current.scrollHeight;
      }
    };
    const timeoutId = setTimeout(scrollToBottom, 100);
    return () => clearTimeout(timeoutId);
  }, [conv?.messages.length, wsStatus]);

  if (!conv) return null;

  // Extract quick insight preview from coach data
  const getInsightPreview = (coachJSON: any) => {
    if (!coachJSON) return null;
    const insights = [];
    if (coachJSON.levelGuess)
      insights.push({ icon: Target, text: `Level: ${coachJSON.levelGuess}` });
    if (coachJSON.language)
      insights.push({ icon: Brain, text: coachJSON.language });
    if (coachJSON.culturalNote)
      insights.push({
        icon: Lightbulb,
        text:
          coachJSON.culturalNote.substring(0, 30) +
          (coachJSON.culturalNote.length > 30 ? "..." : ""),
      });
    if (coachJSON.confidence && insights.length < 3)
      insights.push({
        icon: TrendingUp,
        text: `${Math.round(coachJSON.confidence * 100)}% conf.`,
      });
    return insights.length > 0 ? insights.slice(0, 3) : null;
  };

  return (
    <div className="h-full flex flex-col relative">
      <div className="flex-1 relative">
        <div className="absolute inset-0 overflow-y-auto" ref={scrollerRef}>
          <div className="px-4 py-4 sm:px-6 space-y-4">
            {conv.messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-center px-4">
                <div className="w-12 h-12 bg-yellow-400 rounded-lg p-1.5 mb-4">
                  <div className="w-full h-full rounded-md overflow-hidden">
                    <Image
                      src="/openkola-ai.png"
                      alt="OpenKola AI"
                      width={48}
                      height={48}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <h3 className="text-lg font-medium text-black dark:text-white mb-2">
                  Start a conversation
                </h3>
                <p className="text-sm text-gray-500 dark:text-[#71717A] max-w-sm">
                  Ask me anything about African languages, get lessons, or
                  practice pronunciation.
                </p>
              </div>
            )}

            {conv.messages.map((m) => {
              const insightPreview =
                m.role === "assistant"
                  ? getInsightPreview(m.payload?.coachJSON)
                  : null;
              const hasInsights =
                m.payload?.coachJSON || m.payload?.stateDelta?.learningProgress;

              return (
                <div
                  key={m.id}
                  className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}
                >
                  {/* Avatar */}
                  <div className="w-7 h-7 flex-shrink-0 rounded-full overflow-hidden">
                    {m.role === "user" ? (
                      <div className="w-full h-full bg-gray-200 dark:bg-[#27272A] flex items-center justify-center">
                        <User className="w-3.5 h-3.5 text-gray-600 dark:text-gray-300" />
                      </div>
                    ) : (
                      <div className="w-full h-full bg-yellow-400 p-0.5 rounded-full">
                        <Image
                          src="/openkola-ai.png"
                          alt="AI"
                          width={28}
                          height={28}
                          className="w-full h-full object-cover rounded-full"
                        />
                      </div>
                    )}
                  </div>

                  {/* Message Content */}
                  <div
                    className={`flex-1 max-w-[80%] sm:max-w-[75%] ${m.role === "user" ? "text-right" : ""}`}
                  >
                    <div
                      className={`inline-block rounded-2xl px-3.5 py-2.5 ${
                        m.role === "user"
                          ? "bg-black dark:bg-white text-white dark:text-black"
                          : "bg-gray-100 dark:bg-[#1F1F23] text-black dark:text-white"
                      }`}
                    >
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">
                        {m.text}
                      </p>
                    </div>

                    {/* Inline Insight Preview Chips */}
                    {m.role === "assistant" && insightPreview && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {insightPreview.map((insight, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 px-2 py-0.5 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 text-xs rounded-full"
                          >
                            <insight.icon className="w-3 h-3" />
                            {insight.text}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Expandable Full Insights */}
                    {m.role === "assistant" && hasInsights && (
                      <div className="mt-2">
                        <button
                          onClick={() =>
                            setExpandedInsights(
                              expandedInsights === m.id ? null : m.id,
                            )
                          }
                          className="inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors"
                        >
                          {expandedInsights === m.id ? (
                            <>
                              <ChevronUp className="w-3 h-3" />
                              Hide details
                            </>
                          ) : (
                            <>
                              <ChevronDown className="w-3 h-3" />
                              Show details
                            </>
                          )}
                        </button>

                        {expandedInsights === m.id && (
                          <div className="mt-2 p-3 rounded-xl bg-gray-50 dark:bg-[#18181B] border border-gray-200 dark:border-[#27272A]">
                            <IntelligentInsights
                              coachJSON={m.payload?.coachJSON}
                              learningProgress={
                                m.payload?.stateDelta?.learningProgress
                              }
                              onExerciseStart={(exercise) =>
                                console.log("Starting:", exercise)
                              }
                            />
                          </div>
                        )}
                      </div>
                    )}

                    <p className="text-[10px] text-gray-400 dark:text-[#52525B] mt-1 px-1">
                      {new Date(m.createdAt).toLocaleTimeString("en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              );
            })}

            {/* Thinking indicator */}
            {wsStatus === "thinking" && (
              <div className="flex gap-3">
                <div className="w-7 h-7 flex-shrink-0 bg-yellow-400 rounded-full p-0.5">
                  <Image
                    src="/openkola-ai.png"
                    alt="AI"
                    width={28}
                    height={28}
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>
                <div className="bg-gray-100 dark:bg-[#1F1F23] rounded-2xl px-4 py-2.5">
                  <div className="flex gap-1">
                    <div
                      className="w-1.5 h-1.5 bg-gray-400 dark:bg-[#71717A] rounded-full animate-bounce"
                      style={{ animationDelay: "0ms" }}
                    />
                    <div
                      className="w-1.5 h-1.5 bg-gray-400 dark:bg-[#71717A] rounded-full animate-bounce"
                      style={{ animationDelay: "150ms" }}
                    />
                    <div
                      className="w-1.5 h-1.5 bg-gray-400 dark:bg-[#71717A] rounded-full animate-bounce"
                      style={{ animationDelay: "300ms" }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Bottom spacer */}
            <div className="h-4" />
          </div>
        </div>
      </div>
    </div>
  );
}
