// UI strings for the chat page. PASS/FAIL stay as they are in both languages.
export const LANGS = ["en", "vi"];

export const STRINGS = {
  en: {
    title: "Idemcore chatbot starter",
    heading: "Idemcore chatbot",
    intro: "Every answer comes with a signed receipt, checked on the server with @idemcore/sdk.",
    placeholder: "Ask a question",
    ask: "Ask",
    asking: "Asking...",
    download: "Download receipt bundle",
    receipt: "Receipt",
    model: "Model",
    issued: "Issued",
    logChain: "Log chain",
    receiptCheck: "Receipt check",
    language: "Language",
    errors: {
      no_key: "IDEMCORE_API_KEY is not set. Copy .env.example to .env.",
      no_question: "question is required",
      network: "Could not reach the server.",
      generic: "The request failed.",
    },
  },
  vi: {
    title: "Ứng dụng mẫu chatbot Idemcore",
    heading: "Chatbot Idemcore",
    intro: "Mỗi câu trả lời đi kèm một biên nhận có chữ ký, được kiểm tra trên server bằng @idemcore/sdk.",
    placeholder: "Nhập câu hỏi",
    ask: "Hỏi",
    asking: "Đang hỏi...",
    download: "Tải gói biên nhận",
    receipt: "Biên nhận",
    model: "Model",
    issued: "Phát hành",
    logChain: "Log chain",
    receiptCheck: "Kiểm tra biên nhận",
    language: "Ngôn ngữ",
    errors: {
      no_key: "Chưa đặt IDEMCORE_API_KEY. Hãy chép .env.example thành .env.",
      no_question: "Cần nhập câu hỏi",
      network: "Không kết nối được tới server.",
      generic: "Yêu cầu thất bại.",
    },
  },
};

/** Pick a UI language: a saved choice wins, otherwise the browser language (vi... gives vi, else en). */
export function pickLang(saved, browserLang) {
  if (LANGS.includes(saved)) return saved;
  return String(browserLang || "").toLowerCase().startsWith("vi") ? "vi" : "en";
}

/** Translate one of the starter's own error codes. */
export function errorText(lang, code) {
  return STRINGS[lang].errors[code] || STRINGS[lang].errors.generic;
}
