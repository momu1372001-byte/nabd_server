import React, { useState, useEffect, useRef } from "react";
import {
  Send,
  Moon,
  Sun,
  RotateCcw,
  Image as ImageIcon,
  MessageCircle,
  Mic,
  Video,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { WelcomeScreen } from "./components/WelcomeScreen";
import { useTheme } from "./hooks/useTheme";
import { detectMood, getSupportiveMessage } from "./utils/moodDetection";
import { chatWithOpenAI } from "./lib/openai";
import ImageGenerator from "./components/ImageGenerator";
import VoiceChat from "./components/VoiceChat";
import AvatarApp from "./components/AvatarApp";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  mood?: string;
}

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [statusMessage, setStatusMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { theme, toggleTheme } = useTheme();

  // ✅ أضفنا تبويب جديد للأفاتار
  const [activeTab, setActiveTab] = useState<"chat" | "images" | "voice" | "avatar">("chat");

  // اختبار الاتصال بـ OpenAI
  useEffect(() => {
    chatWithOpenAI("اختبر الاتصال").then((res) => console.log("🔵 رد:", res));
  }, []);

  // تحميل المحادثة السابقة
  useEffect(() => {
    const saved = localStorage.getItem("nabd-chat-history");
    const hasSeenWelcome = localStorage.getItem("nabd-seen-welcome");

    if (saved) {
      try {
        const parsedMessages = JSON.parse(saved);
        if (parsedMessages.length > 0) {
          setMessages(parsedMessages);
          setShowWelcome(false);
        }
      } catch (e) {
        console.error("فشل تحميل المحادثة", e);
      }
    }

    if (hasSeenWelcome === "true") {
      setShowWelcome(false);
    }
  }, []);

  // حفظ المحادثة
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem("nabd-chat-history", JSON.stringify(messages));
    }
  }, [messages]);

  // تمرير تلقائي
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleStartChat = () => {
    setShowWelcome(false);
    localStorage.setItem("nabd-seen-welcome", "true");
  };

  const resetConversation = () => {
    if (confirm("هل أنت متأكد من رغبتك في بدء محادثة جديدة؟")) {
      setMessages([]);
      localStorage.removeItem("nabd-chat-history");
      setShowWelcome(true);
      localStorage.removeItem("nabd-seen-welcome");
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: "user",
      content: input.trim(),
      timestamp: Date.now(),
    };

    const moodResult = detectMood(input.trim());
    if (moodResult.mood !== "neutral") {
      userMessage.mood = moodResult.mood;
    }

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);
    setStatusMessage("نبض يستمع إليك...");

    try {
      let systemPrompt =
        'أنت مساعد ذكي اسمه "نبض". تتحدث العربية والإنجليزية. تقدم ردودًا دافئة وإنسانية.';

      if (moodResult.mood !== "neutral") {
        systemPrompt += ` المستخدم يبدو ${moodResult.mood}. ${getSupportiveMessage(moodResult.mood)}`;
      }

      const aiReply = await chatWithOpenAI(
        `${systemPrompt}\n\nسؤال المستخدم: ${userMessage.content}`
      );

      const assistantMessage: Message = {
        role: "assistant",
        content: aiReply,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setStatusMessage("");
    } catch (error) {
      console.error("Error:", error);
      const errorMessage: Message = {
        role: "assistant",
        content: "عذرًا، حدث خطأ. حاول مرة أخرى.",
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMessage]);
      setStatusMessage("");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="min-h-screen pb-28 bg-gradient-to-br from-blue-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex flex-col transition-colors duration-300">

      {/* ✅ الشريط العلوي */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-sm py-4 px-6 flex items-center justify-between border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={resetConversation}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              title="بدء محادثة جديدة"
            >
              <RotateCcw size={20} className="text-gray-600 dark:text-gray-300" />
            </motion.button>
          )}
        </div>

        <h1 className="text-2xl font-bold text-gray-800 dark:text-white absolute left-1/2 transform -translate-x-1/2">
          <span className="text-blue-400">💙</span> Nabd AI
        </h1>

        {/* 🔄 أزرار التبديل بين التبويبات */}
        <div className="flex items-center gap-3">
          <motion.button
            whileHover={{ scale: 1.1 }}
            onClick={() => setActiveTab("chat")}
            className={`p-2 rounded-full ${activeTab === "chat" ? "bg-blue-100 dark:bg-blue-700" : ""}`}
            title="المحادثة النصية"
          >
            <MessageCircle size={20} />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.1 }}
            onClick={() => setActiveTab("images")}
            className={`p-2 rounded-full ${activeTab === "images" ? "bg-blue-100 dark:bg-blue-700" : ""}`}
            title="إنشاء الصور"
          >
            <ImageIcon size={20} />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.1 }}
            onClick={() => setActiveTab("voice")}
            className={`p-2 rounded-full ${activeTab === "voice" ? "bg-blue-100 dark:bg-blue-700" : ""}`}
            title="المحادثة الصوتية"
          >
            <Mic size={20} />
          </motion.button>

          {/* ✅ تبويب Avatar الجديد */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            onClick={() => setActiveTab("avatar")}
            className={`p-2 rounded-full ${activeTab === "avatar" ? "bg-blue-100 dark:bg-blue-700" : ""}`}
            title="توليد فيديو الأفاتار"
          >
            <Video size={20} />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.1, rotate: 180 }}
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            {theme === "light" ? (
              <Moon size={20} className="text-gray-600" />
            ) : (
              <Sun size={20} className="text-yellow-400" />
            )}
          </motion.button>
        </div>
      </header>

      {/* ✅ المحتوى الرئيسي */}
      <main className="flex-1 overflow-y-auto px-4 py-6 max-w-4xl w-full mx-auto h-[calc(100vh-140px)]">
        {activeTab === "chat" && (
          <AnimatePresence mode="wait">
            {showWelcome ? (
              <WelcomeScreen key="welcome" onStart={handleStartChat} />
            ) : (
              <motion.div key="chat" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-gray-400 dark:text-gray-500 text-center">
                    <div>
                      <p className="text-xl mb-2">ابدأ المحادثة</p>
                      <p className="text-sm">أخبرني كيف يمكنني مساعدتك</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 pb-4">
                    {messages.map((message, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-3 rounded-2xl shadow-md ${
                            message.role === "user"
                              ? "bg-gradient-to-br from-blue-400 to-blue-500 text-white rounded-br-none"
                              : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-100 rounded-bl-none"
                          }`}
                        >
                          <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                            {message.content}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                    {isLoading && (
                      <div className="flex justify-start">
                        <div className="max-w-xs px-4 py-3 rounded-2xl bg-gray-100 dark:bg-gray-700 rounded-bl-none shadow-md">
                          <div className="flex space-x-2 rtl:space-x-reverse">
                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        )}

        {activeTab === "images" && <ImageGenerator />}
        {activeTab === "voice" && <VoiceChat />}
        {activeTab === "avatar" && <AvatarApp />} {/* ✅ تبويب Avatar */}
      </main>

      {/* ✅ إدخال الرسالة */}
      {!showWelcome && activeTab === "chat" && (
        <footer className="fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-t border-gray-200 dark:border-gray-700 px-4 py-4 z-50">
          <div className="max-w-4xl w-full mx-auto">
            {statusMessage && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center text-sm text-blue-500 dark:text-blue-400 mb-2 flex items-center justify-center gap-2"
              >
                <span>{statusMessage}</span>
              </motion.div>
            )}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="اكتب رسالتك هنا..."
                disabled={isLoading}
                className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent disabled:bg-gray-100 dark:disabled:bg-gray-700 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={sendMessage}
                disabled={!input.trim() || isLoading}
                className="bg-gradient-to-r from-blue-400 to-blue-500 hover:from-blue-500 hover:to-blue-600 text-white p-3 rounded-full transition-all disabled:opacity-60 flex items-center justify-center shadow-lg"
              >
                {isLoading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  >
                    <RotateCcw size={20} />
                  </motion.div>
                ) : (
                  <Send size={20} />
                )}
              </motion.button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

export default App;
