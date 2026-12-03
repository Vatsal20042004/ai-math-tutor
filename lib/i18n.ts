import type { Lang } from "./types";

const D = {
  tagline: { en: "I won't give you the answer. I'll point at the line where your thinking bent.", hi: "मैं उत्तर नहीं दूँगा। मैं उस लाइन पर इशारा करूँगा जहाँ आपकी सोच मुड़ गई।", kn: "ನಾನು ಉತ್ತರ ಕೊಡುವುದಿಲ್ಲ. ನಿಮ್ಮ ಯೋಚನೆ ಎಲ್ಲಿ ತಿರುಗಿತೋ ಆ ಸಾಲನ್ನು ತೋರಿಸುತ್ತೇನೆ." },
  pickSample: { en: "Try a sample notebook", hi: "नमूना कॉपी चुनिए", kn: "ಮಾದರಿ ನೋಟ್‌ಬುಕ್ ಆರಿಸಿ" },
  upload: { en: "Upload a photo of your notebook", hi: "अपनी कॉपी की फ़ोटो अपलोड करें", kn: "ನಿಮ್ಮ ನೋಟ್‌ಬುಕ್ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ" },
  typeIt: { en: "Or type your steps", hi: "या अपने स्टेप टाइप करें", kn: "ಅಥವಾ ನಿಮ್ಮ ಹಂತಗಳನ್ನು ಟೈಪ್ ಮಾಡಿ" },
  rewrite: { en: "Rewrite line", hi: "लाइन दोबारा लिखिए", kn: "ಸಾಲು ಮತ್ತೆ ಬರೆಯಿರಿ" },
  send: { en: "Check", hi: "जाँचिए", kn: "ಪರೀಕ್ಷಿಸಿ" },
  stuck: { en: "I'm stuck", hi: "मैं अटक गया", kn: "ನಾನು ಸಿಲುಕಿದ್ದೇನೆ" },
  answer: { en: "Your answer", hi: "आपका उत्तर", kn: "ನಿಮ್ಮ ಉತ್ತರ" },
  explain: { en: "Explain in your own words", hi: "अपने शब्दों में समझाइए", kn: "ನಿಮ್ಮ ಮಾತಿನಲ್ಲಿ ವಿವರಿಸಿ" },
  yourNotebook: { en: "Your notebook", hi: "आपकी कॉपी", kn: "ನಿಮ್ಮ ನೋಟ್‌ಬುಕ್" },
  tutor: { en: "Tutor", hi: "ट्यूटर", kn: "ಟ್ಯೂಟರ್" },
  readRight: { en: "Did I read your lines right? Tap ✎ to fix a line.", hi: "क्या मैंने आपकी लाइनें सही पढ़ीं? ठीक करने के लिए ✎ दबाइए।", kn: "ನಿಮ್ಮ ಸಾಲುಗಳನ್ನು ಸರಿಯಾಗಿ ಓದಿದ್ದೇನೆಯೇ? ಸರಿಪಡಿಸಲು ✎ ಒತ್ತಿ." },
  twin: { en: "Try the twin problem", hi: "जुड़वाँ सवाल आज़माइए", kn: "ಜೋಡಿ ಪ್ರಶ್ನೆ ಪ್ರಯತ್ನಿಸಿ" },
  newProblem: { en: "New problem", hi: "नया सवाल", kn: "ಹೊಸ ಪ್ರಶ್ನೆ" },
  mode_fast: { en: "Quick", hi: "तेज़", kn: "ವೇಗ" },
  mode_steady: { en: "Steady", hi: "स्थिर", kn: "ಸ್ಥಿರ" },
  mode_confused: { en: "Needs support", hi: "सहारा चाहिए", kn: "ಸಹಾಯ ಬೇಕು" },
} as const;

export type Key = keyof typeof D;
export const t = (k: Key, lang: Lang): string => D[k][lang];
export const LANG_LABEL: Record<Lang, string> = { en: "English", hi: "हिन्दी", kn: "ಕನ್ನಡ" };
