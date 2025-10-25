import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { chatWithOpenAI } from "../lib/openai";
import { useState } from "react";

interface WelcomeScreenProps {
  onStart?: () => void;
}

export function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  const [loading, setLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<string | null>(null);

  const handleStart = async () => {
    setLoading(true);
    setAiResponse(null);

    // استدعاء OpenAI برد ترحيبي بسيط
    const response = await chatWithOpenAI("قل مرحبًا بي في تطبيق نبض");
    setAiResponse(response);

    setLoading(false);

    // لو في دالة خارجية بتتنفذ بعد البداية
    if (onStart) onStart();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex items-center justify-center h-full"
    >
      <div className="text-center max-w-md px-6">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="mb-6 flex justify-center"
        >
          <div className="w-24 h-24 bg-gradient-to-br from-blue-400 to-blue-500 dark:from-blue-500 dark:to-blue-600 rounded-full flex items-center justify-center shadow-lg">
            <Heart size={48} className="text-white" fill="white" />
          </div>
        </motion.div>

        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-3xl font-bold text-gray-800 dark:text-white mb-3"
        >
          مرحبًا بك في <span className="text-blue-400">نبض 💙</span>
        </motion.h1>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-gray-600 dark:text-gray-300 mb-8 text-lg"
        >
          كيف تشعر اليوم؟
        </motion.p>

        <motion.button
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleStart}
          className="bg-gradient-to-r from-blue-400 to-blue-500 hover:from-blue-500 hover:to-blue-600 text-white px-8 py-3 rounded-full font-medium shadow-lg transition-all"
          disabled={loading}
        >
          {loading ? "جارٍ الاتصال..." : "ابدأ المحادثة"}
        </motion.button>

        {aiResponse && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-6 text-gray-800 dark:text-gray-200 text-lg bg-white/10 p-4 rounded-2xl shadow-inner"
          >
            💬 {aiResponse}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
