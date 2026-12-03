/**
 * Pedagogy content: misconception taxonomy + hint ladder text in English / Hindi / Kannada.
 * Every example uses DIFFERENT numbers from the student's problem, and nothing here states a final answer.
 * (Hindi and Kannada copy should get a native-speaker review before production - see README.)
 */
import type { Lang, MisconceptionId } from "../types";

type L3 = Record<Lang, string>;
const T = (en: string, hi: string, kn: string): L3 => ({ en, hi, kn });

export interface Mini {
  question: L3;
  /** accepted answers (lower-case); "*" accepts any non-trivial reply */
  accept: string[];
}

export interface MisconceptionContent {
  name: L3;
  /** L2 - a diagnostic question that points at the idea, not the fix */
  question: L3;
  /** L3 - a much smaller problem on the same idea */
  mini: Mini;
  /** L4 - a worked example with different numbers */
  example: L3;
}

export const CONTENT: Record<MisconceptionId, MisconceptionContent> = {
  sign_error: {
    name: T("Sign slip", "चिह्न (साइन) की गलती", "ಚಿಹ್ನೆ (ಸೈನ್) ತಪ್ಪು"),
    question: T(
      "Go through the terms one by one. Which term did you change, and what happens to its sign when it changes sides or becomes a root?",
      "एक-एक पद देखिए। आपने कौन-सा पद बदला, और पक्ष बदलने या मूल बनने पर उसका चिह्न क्या होता है?",
      "ಪದಗಳನ್ನು ಒಂದೊಂದಾಗಿ ನೋಡಿ. ಯಾವ ಪದವನ್ನು ಬದಲಿಸಿದಿರಿ? ಪಕ್ಷ ಬದಲಾದಾಗ ಅದರ ಚಿಹ್ನೆ ಏನಾಗುತ್ತದೆ?",
    ),
    mini: { question: T("Smaller problem: if y + 7 = 10, what is y?", "छोटा सवाल: अगर y + 7 = 10 है, तो y क्या है?", "ಚಿಕ್ಕ ಪ್ರಶ್ನೆ: y + 7 = 10 ಆದರೆ y ಎಷ್ಟು?"), accept: ["3"] },
    example: T(
      "Worked example (other numbers): y + 7 = 10. To remove +7 we subtract 7 from BOTH sides: y = 10 − 7 = 3. The +7 became −7 when it crossed the '='.",
      "हल किया हुआ उदाहरण (दूसरी संख्याएँ): y + 7 = 10. +7 हटाने के लिए दोनों तरफ से 7 घटाइए: y = 10 − 7 = 3. '=' पार करते ही +7 बदलकर −7 हो गया।",
      "ಉದಾಹರಣೆ (ಬೇರೆ ಸಂಖ್ಯೆಗಳು): y + 7 = 10. +7 ತೆಗೆಯಲು ಎರಡೂ ಬದಿಗಳಿಂದ 7 ಕಳೆಯಿರಿ: y = 10 − 7 = 3. '=' ದಾಟಿದಾಗ +7 ಎಂಬುದು −7 ಆಯಿತು.",
    ),
  },
  factor_root_sign: {
    name: T("Root of a factor read with the wrong sign", "गुणनखंड का मूल गलत चिह्न से पढ़ना", "ಅಪವರ್ತನದ ಮೂಲವನ್ನು ತಪ್ಪು ಚಿಹ್ನೆಯಿಂದ ಓದುವುದು"),
    question: T(
      "Take ONE factor alone and set it equal to 0. What number makes that factor zero? Check it by putting your value back into the factor.",
      "सिर्फ़ एक गुणनखंड लीजिए और उसे 0 के बराबर रखिए। कौन-सी संख्या उसे शून्य बनाती है? अपनी संख्या वापस रखकर जाँचिए।",
      "ಒಂದೇ ಅಪವರ್ತನವನ್ನು ತೆಗೆದುಕೊಂಡು 0 ಕ್ಕೆ ಸಮ ಮಾಡಿ. ಯಾವ ಸಂಖ್ಯೆ ಅದನ್ನು ಸೊನ್ನೆ ಮಾಡುತ್ತದೆ? ನಿಮ್ಮ ಸಂಖ್ಯೆಯನ್ನು ಅದರಲ್ಲಿ ಹಾಕಿ ಪರೀಕ್ಷಿಸಿ.",
    ),
    mini: { question: T("Smaller problem: if (m − 4) = 0, what is m?", "छोटा सवाल: अगर (m − 4) = 0 है, तो m क्या है?", "ಚಿಕ್ಕ ಪ್ರಶ್ನೆ: (m − 4) = 0 ಆದರೆ m ಎಷ್ಟು?"), accept: ["4"] },
    example: T(
      "Worked example (other numbers): (m − 4)(m + 1) = 0. Factor 1: m − 4 = 0 → m = 4 (check: 4 − 4 = 0 ✓). Factor 2: m + 1 = 0 → m = −1 (check: −1 + 1 = 0 ✓).",
      "हल किया हुआ उदाहरण (दूसरी संख्याएँ): (m − 4)(m + 1) = 0. पहला: m − 4 = 0 → m = 4 (जाँच: 4 − 4 = 0 ✓). दूसरा: m + 1 = 0 → m = −1 (जाँच: −1 + 1 = 0 ✓).",
      "ಉದಾಹರಣೆ (ಬೇರೆ ಸಂಖ್ಯೆಗಳು): (m − 4)(m + 1) = 0. ಮೊದಲನೆಯದು: m − 4 = 0 → m = 4 (ಪರೀಕ್ಷೆ: 4 − 4 = 0 ✓). ಎರಡನೆಯದು: m + 1 = 0 → m = −1 (ಪರೀಕ್ಷೆ: −1 + 1 = 0 ✓).",
    ),
  },
  transposition_sign: {
    name: T("Moved a term without flipping its sign", "पद इधर से उधर करते समय चिह्न नहीं बदला", "ಪದವನ್ನು ಸರಿಸುವಾಗ ಚಿಹ್ನೆ ಬದಲಿಸಲಿಲ್ಲ"),
    question: T(
      "When a term jumps across the '=', it changes its sign. Look at the term that moved between these two lines — did its sign change?",
      "जब कोई पद '=' के पार जाता है तो उसका चिह्न बदलता है। इन दो लाइनों में जो पद खिसका, क्या उसका चिह्न बदला?",
      "ಪದ '=' ದಾಟಿದಾಗ ಅದರ ಚಿಹ್ನೆ ಬದಲಾಗುತ್ತದೆ. ಈ ಎರಡು ಸಾಲುಗಳ ನಡುವೆ ಸರಿದ ಪದದ ಚಿಹ್ನೆ ಬದಲಾಯಿತೇ?",
    ),
    mini: { question: T("Smaller problem: if p + 6 = 15, what is p?", "छोटा सवाल: अगर p + 6 = 15 है, तो p क्या है?", "ಚಿಕ್ಕ ಪ್ರಶ್ನೆ: p + 6 = 15 ಆದರೆ p ಎಷ್ಟು?"), accept: ["9"] },
    example: T(
      "Worked example (other numbers): p + 6 = 15. Move +6 to the right: it becomes −6. So p = 15 − 6 = 9. Check: 9 + 6 = 15 ✓.",
      "हल किया हुआ उदाहरण (दूसरी संख्याएँ): p + 6 = 15. +6 को दाईं ओर ले जाइए: यह −6 बन जाता है। इसलिए p = 15 − 6 = 9. जाँच: 9 + 6 = 15 ✓.",
      "ಉದಾಹರಣೆ (ಬೇರೆ ಸಂಖ್ಯೆಗಳು): p + 6 = 15. +6 ಅನ್ನು ಬಲಕ್ಕೆ ಸರಿಸಿದರೆ ಅದು −6 ಆಗುತ್ತದೆ. ಹಾಗಾಗಿ p = 15 − 6 = 9. ಪರೀಕ್ಷೆ: 9 + 6 = 15 ✓.",
    ),
  },
  square_of_sum: {
    name: T("(a + b)² treated as a² + b²", "(a + b)² को a² + b² समझना", "(a + b)² ಅನ್ನು a² + b² ಎಂದು ಭಾವಿಸುವುದು"),
    question: T(
      "(a + b)² means (a + b) multiplied by (a + b). If you multiply every term of the first bracket with every term of the second, how many terms do you get?",
      "(a + b)² का मतलब है (a + b) × (a + b)। पहले कोष्ठक के हर पद को दूसरे के हर पद से गुणा करें तो कितने पद मिलते हैं?",
      "(a + b)² ಎಂದರೆ (a + b) × (a + b). ಮೊದಲ ಬ್ರಾಕೆಟ್‌ನ ಪ್ರತಿ ಪದವನ್ನು ಎರಡನೆಯ ಪ್ರತಿ ಪದದಿಂದ ಗುಣಿಸಿದರೆ ಎಷ್ಟು ಪದಗಳು ಸಿಗುತ್ತವೆ?",
    ),
    mini: {
      question: T("Smaller problem: expand (y + 2)(y + 2). What is the coefficient of y (the number in front of y)?", "छोटा सवाल: (y + 2)(y + 2) फैलाइए। y के आगे की संख्या (गुणांक) क्या है?", "ಚಿಕ್ಕ ಪ್ರಶ್ನೆ: (y + 2)(y + 2) ವಿಸ್ತರಿಸಿ. y ಮುಂದಿನ ಸಂಖ್ಯೆ (ಗುಣಾಂಕ) ಎಷ್ಟು?"),
      accept: ["4", "4y"],
    },
    example: T(
      "Worked example (other numbers): (y + 5)² = (y + 5)(y + 5) = y² + 5y + 5y + 25 = y² + 10y + 25. The middle term 10y is the one that is easy to forget.",
      "हल किया हुआ उदाहरण (दूसरी संख्याएँ): (y + 5)² = (y + 5)(y + 5) = y² + 5y + 5y + 25 = y² + 10y + 25. बीच वाला पद 10y भूलना आसान है।",
      "ಉದಾಹರಣೆ (ಬೇರೆ ಸಂಖ್ಯೆಗಳು): (y + 5)² = (y + 5)(y + 5) = y² + 5y + 5y + 25 = y² + 10y + 25. ಮಧ್ಯದ ಪದ 10y ಮರೆಯುವುದು ಸುಲಭ.",
    ),
  },
  distribution: {
    name: T("Multiplied (or divided) only one term of a bracket", "कोष्ठक के सिर्फ़ एक पद को गुणा/भाग किया", "ಬ್ರಾಕೆಟ್‌ನ ಒಂದೇ ಪದವನ್ನು ಗುಣಿಸಿದಿರಿ/ಭಾಗಿಸಿದಿರಿ"),
    question: T(
      "The number outside the bracket multiplies EVERYTHING inside it. Which terms inside the bracket did you multiply?",
      "कोष्ठक के बाहर की संख्या अंदर के हर पद को गुणा करती है। आपने अंदर के कौन-से पदों को गुणा किया?",
      "ಬ್ರಾಕೆಟ್ ಹೊರಗಿನ ಸಂಖ್ಯೆ ಒಳಗಿನ ಎಲ್ಲಾ ಪದಗಳನ್ನು ಗುಣಿಸುತ್ತದೆ. ನೀವು ಒಳಗಿನ ಯಾವ ಪದಗಳನ್ನು ಗುಣಿಸಿದಿರಿ?",
    ),
    mini: { question: T("Smaller problem: 3(y + 2) = 3y + ?  What number goes in place of ?", "छोटा सवाल: 3(y + 2) = 3y + ?  ? की जगह कौन-सी संख्या आएगी?", "ಚಿಕ್ಕ ಪ್ರಶ್ನೆ: 3(y + 2) = 3y + ?  ? ಬದಲು ಯಾವ ಸಂಖ್ಯೆ ಬರುತ್ತದೆ?"), accept: ["6"] },
    example: T(
      "Worked example (other numbers): 4(m + 5) = 4×m + 4×5 = 4m + 20. Both terms inside got multiplied by 4.",
      "हल किया हुआ उदाहरण (दूसरी संख्याएँ): 4(m + 5) = 4×m + 4×5 = 4m + 20. अंदर के दोनों पद 4 से गुणा हुए।",
      "ಉದಾಹರಣೆ (ಬೇರೆ ಸಂಖ್ಯೆಗಳು): 4(m + 5) = 4×m + 4×5 = 4m + 20. ಒಳಗಿನ ಎರಡೂ ಪದಗಳು 4 ರಿಂದ ಗುಣಿಸಲ್ಪಟ್ಟವು.",
    ),
  },
  one_side_only: {
    name: T("Did something to only one side of '='", "'=' के सिर्फ़ एक तरफ़ क्रिया की", "'=' ನ ಒಂದೇ ಬದಿಗೆ ಕ್ರಿಯೆ ಮಾಡಿದಿರಿ"),
    question: T(
      "An equation is a balanced scale. Whatever you do to one side, the other side must get too. Compare both sides in the two lines — did both change in the same way?",
      "समीकरण एक तराज़ू है। एक तरफ़ जो करें, दूसरी तरफ़ भी वही करना होगा। दोनों लाइनों में दोनों पक्ष देखिए — क्या दोनों एक जैसे बदले?",
      "ಸಮೀಕರಣ ಒಂದು ತಕ್ಕಡಿ. ಒಂದು ಬದಿಗೆ ಮಾಡಿದ್ದನ್ನು ಇನ್ನೊಂದು ಬದಿಗೂ ಮಾಡಬೇಕು. ಎರಡೂ ಸಾಲುಗಳಲ್ಲಿ ಎರಡೂ ಬದಿಗಳು ಒಂದೇ ರೀತಿ ಬದಲಾದವೇ?",
    ),
    mini: { question: T("Smaller problem: 4k = 28. What is k?", "छोटा सवाल: 4k = 28 है। k क्या है?", "ಚಿಕ್ಕ ಪ್ರಶ್ನೆ: 4k = 28. k ಎಷ್ಟು?"), accept: ["7"] },
    example: T(
      "Worked example (other numbers): 4k = 28. Divide BOTH sides by 4: (4k)/4 = 28/4, so k = 7. The right side changed too.",
      "हल किया हुआ उदाहरण (दूसरी संख्याएँ): 4k = 28. दोनों तरफ़ 4 से भाग दीजिए: (4k)/4 = 28/4, इसलिए k = 7. दाईं ओर भी बदलाव हुआ।",
      "ಉದಾಹರಣೆ (ಬೇರೆ ಸಂಖ್ಯೆಗಳು): 4k = 28. ಎರಡೂ ಬದಿಗಳನ್ನು 4 ರಿಂದ ಭಾಗಿಸಿ: (4k)/4 = 28/4, ಹಾಗಾಗಿ k = 7. ಬಲಬದಿಯೂ ಬದಲಾಯಿತು.",
    ),
  },
  zero_product_nonzero: {
    name: T("Zero-product rule used when the other side is not 0", "शून्य-गुणनफल नियम तब लगाया जब दूसरी तरफ़ 0 नहीं था", "ಇನ್ನೊಂದು ಬದಿ 0 ಅಲ್ಲದಿದ್ದಾಗ ಶೂನ್ಯ-ಗುಣಲಬ್ಧ ನಿಯಮ ಬಳಸಿದಿರಿ"),
    question: T(
      "If a × b = 0, then a = 0 or b = 0. But if a × b = 6, can you say a = 6 or b = 6? Try a = 2, b = 3. What does the rule need on the right side?",
      "अगर a × b = 0 हो तो a = 0 या b = 0। पर a × b = 6 हो तो क्या a = 6 या b = 6 कह सकते हैं? a = 2, b = 3 लेकर देखिए। नियम के लिए दाईं ओर क्या चाहिए?",
      "a × b = 0 ಆದರೆ a = 0 ಅಥವಾ b = 0. ಆದರೆ a × b = 6 ಆದಾಗ a = 6 ಅಥವಾ b = 6 ಎನ್ನಬಹುದೇ? a = 2, b = 3 ತೆಗೆದು ನೋಡಿ. ನಿಯಮಕ್ಕೆ ಬಲಬದಿಯಲ್ಲಿ ಏನು ಬೇಕು?",
    ),
    mini: { question: T("Smaller problem: if m × n = 0 and m = 5, what is n?", "छोटा सवाल: अगर m × n = 0 और m = 5 है, तो n क्या है?", "ಚಿಕ್ಕ ಪ್ರಶ್ನೆ: m × n = 0 ಮತ್ತು m = 5 ಆದರೆ n ಎಷ್ಟು?"), accept: ["0"] },
    example: T(
      "Worked example (other numbers): (y − 1)(y − 4) = 10 can't be split directly. First expand: y² − 5y + 4 = 10, move everything to one side: y² − 5y − 6 = 0, THEN factorise and use the rule.",
      "हल किया हुआ उदाहरण (दूसरी संख्याएँ): (y − 1)(y − 4) = 10 को सीधे नहीं तोड़ सकते। पहले फैलाइए: y² − 5y + 4 = 10, सब कुछ एक तरफ़ लाइए: y² − 5y − 6 = 0, फिर गुणनखंड करके नियम लगाइए।",
      "ಉದಾಹರಣೆ (ಬೇರೆ ಸಂಖ್ಯೆಗಳು): (y − 1)(y − 4) = 10 ಅನ್ನು ನೇರವಾಗಿ ಒಡೆಯಲಾಗದು. ಮೊದಲು ವಿಸ್ತರಿಸಿ: y² − 5y + 4 = 10, ಎಲ್ಲವನ್ನೂ ಒಂದು ಬದಿಗೆ ತನ್ನಿ: y² − 5y − 6 = 0, ನಂತರ ಅಪವರ್ತನ ಮಾಡಿ ನಿಯಮ ಬಳಸಿ.",
    ),
  },
  lost_solution: {
    name: T("A solution got lost", "एक हल खो गया", "ಒಂದು ಉತ್ತರ ಕಳೆದುಹೋಯಿತು"),
    question: T(
      "Between these lines you cancelled or divided by something that contains the unknown. Could that something ever be 0? Which value of the unknown would it hide?",
      "इन लाइनों के बीच आपने किसी ऐसी चीज़ से काटा/भाग दिया जिसमें अज्ञात है। क्या वह कभी 0 हो सकती है? कौन-सा मान छिप जाएगा?",
      "ಈ ಸಾಲುಗಳ ನಡುವೆ ಅಜ್ಞಾತವಿರುವ ಯಾವುದೋ ಒಂದರಿಂದ ಭಾಗಿಸಿದಿರಿ/ಕತ್ತರಿಸಿದಿರಿ. ಅದು 0 ಆಗಬಹುದೇ? ಯಾವ ಮೌಲ್ಯ ಮರೆಯಾಗುತ್ತದೆ?",
    ),
    mini: { question: T("Smaller problem: for y² = 5y, is y = 0 a solution? (yes / no)", "छोटा सवाल: y² = 5y के लिए क्या y = 0 एक हल है? (हाँ / नहीं)", "ಚಿಕ್ಕ ಪ್ರಶ್ನೆ: y² = 5y ಗೆ y = 0 ಒಂದು ಉತ್ತರವೇ? (ಹೌದು / ಇಲ್ಲ)"), accept: ["yes", "y", "haan", "हाँ", "हां", "ಹೌದು"] },
    example: T(
      "Worked example (other numbers): y² = 5y. Don't divide by y. Move: y² − 5y = 0 → y(y − 5) = 0 → y = 0 or y = 5. Dividing by y would have lost y = 0.",
      "हल किया हुआ उदाहरण (दूसरी संख्याएँ): y² = 5y. y से भाग मत दीजिए। y² − 5y = 0 → y(y − 5) = 0 → y = 0 या y = 5. y से भाग देने पर y = 0 खो जाता।",
      "ಉದಾಹರಣೆ (ಬೇರೆ ಸಂಖ್ಯೆಗಳು): y² = 5y. y ನಿಂದ ಭಾಗಿಸಬೇಡಿ. y² − 5y = 0 → y(y − 5) = 0 → y = 0 ಅಥವಾ y = 5. y ನಿಂದ ಭಾಗಿಸಿದ್ದರೆ y = 0 ಕಳೆದುಹೋಗುತ್ತಿತ್ತು.",
    ),
  },
  calculation_slip: {
    name: T("Arithmetic slip", "गणना की चूक", "ಲೆಕ್ಕಾಚಾರದ ತಪ್ಪು"),
    question: T(
      "The idea looks right but a number changed. Redo just the arithmetic between these two lines, slowly, one term at a time. Which number doesn't match?",
      "तरीका सही लगता है, पर कोई संख्या बदल गई। इन दो लाइनों के बीच का हिसाब धीरे-धीरे, एक पद करके दोबारा कीजिए। कौन-सी संख्या मेल नहीं खाती?",
      "ವಿಧಾನ ಸರಿ ಎನಿಸುತ್ತದೆ, ಆದರೆ ಒಂದು ಸಂಖ್ಯೆ ಬದಲಾಗಿದೆ. ಈ ಎರಡು ಸಾಲುಗಳ ನಡುವಿನ ಲೆಕ್ಕವನ್ನು ನಿಧಾನವಾಗಿ, ಒಂದೊಂದು ಪದವಾಗಿ ಮತ್ತೆ ಮಾಡಿ. ಯಾವ ಸಂಖ್ಯೆ ಹೊಂದುತ್ತಿಲ್ಲ?",
    ),
    mini: { question: T("Warm-up: what is 12 − 5 × 2 ?", "वार्म-अप: 12 − 5 × 2 कितना होता है?", "ವಾರ್ಮ್-ಅಪ್: 12 − 5 × 2 ಎಷ್ಟು?"), accept: ["2"] },
    example: T(
      "Worked example (other numbers): 3n + 8 = 20 → 3n = 20 − 8 → 3n = 12. Write the subtraction on its own line: 20 − 8 = 12.",
      "हल किया हुआ उदाहरण (दूसरी संख्याएँ): 3n + 8 = 20 → 3n = 20 − 8 → 3n = 12. घटाने वाला हिसाब अलग लाइन में लिखिए: 20 − 8 = 12.",
      "ಉದಾಹರಣೆ (ಬೇರೆ ಸಂಖ್ಯೆಗಳು): 3n + 8 = 20 → 3n = 20 − 8 → 3n = 12. ಕಳೆಯುವ ಲೆಕ್ಕವನ್ನು ಬೇರೆ ಸಾಲಿನಲ್ಲಿ ಬರೆಯಿರಿ: 20 − 8 = 12.",
    ),
  },
  unknown: {
    name: T("Something changed that shouldn't have", "कुछ ऐसा बदला जो नहीं बदलना चाहिए था", "ಬದಲಾಗಬಾರದಿದ್ದದ್ದು ಬದಲಾಗಿದೆ"),
    question: T(
      "Say in words what you did to get from the earlier line to this one. Then ask: is that operation allowed on BOTH sides, and did every term follow it?",
      "शब्दों में बताइए कि पिछली लाइन से इस लाइन तक आपने क्या किया। फिर पूछिए: क्या यह क्रिया दोनों तरफ़ मान्य है, और क्या हर पद ने इसे माना?",
      "ಹಿಂದಿನ ಸಾಲಿನಿಂದ ಈ ಸಾಲಿಗೆ ಬರಲು ನೀವು ಏನು ಮಾಡಿದಿರಿ ಎಂದು ಮಾತಿನಲ್ಲಿ ಹೇಳಿ. ಆ ಕ್ರಿಯೆ ಎರಡೂ ಬದಿಗೆ ಸರಿಯೇ? ಪ್ರತಿ ಪದವೂ ಅದನ್ನು ಪಾಲಿಸಿತೇ?",
    ),
    mini: { question: T("Warm-up: write, in one word, the operation you used between the two lines.", "वार्म-अप: दोनों लाइनों के बीच जो क्रिया की, उसे एक शब्द में लिखिए।", "ವಾರ್ಮ್-ಅಪ್: ಎರಡು ಸಾಲುಗಳ ನಡುವೆ ಬಳಸಿದ ಕ್ರಿಯೆಯನ್ನು ಒಂದು ಪದದಲ್ಲಿ ಬರೆಯಿರಿ."), accept: ["*"] },
    example: T(
      "Worked example (other numbers): 5a − 3 = 12. Add 3 to BOTH sides: 5a = 15. Then divide BOTH sides by 5: a = 3. Each line names its operation.",
      "हल किया हुआ उदाहरण (दूसरी संख्याएँ): 5a − 3 = 12. दोनों तरफ़ 3 जोड़िए: 5a = 15. फिर दोनों तरफ़ 5 से भाग दीजिए: a = 3. हर लाइन अपनी क्रिया का नाम बताती है।",
      "ಉದಾಹರಣೆ (ಬೇರೆ ಸಂಖ್ಯೆಗಳು): 5a − 3 = 12. ಎರಡೂ ಬದಿಗೆ 3 ಕೂಡಿಸಿ: 5a = 15. ನಂತರ ಎರಡೂ ಬದಿಯನ್ನು 5 ರಿಂದ ಭಾಗಿಸಿ: a = 3. ಪ್ರತಿ ಸಾಲೂ ತನ್ನ ಕ್ರಿಯೆಯನ್ನು ಹೇಳುತ್ತದೆ.",
    ),
  },
};

export const UI_TEXT = {
  pointer: (n: number, lang: Lang): string => {
    if (n === 1) {
      return {
        en: "Look at line 1 and compare it with the question. Something changed right at the start.",
        hi: "लाइन 1 को सवाल से मिलाइए। शुरुआत में ही कुछ बदल गया है।",
        kn: "ಸಾಲು 1 ಅನ್ನು ಪ್ರಶ್ನೆಯೊಂದಿಗೆ ಹೋಲಿಸಿ. ಆರಂಭದಲ್ಲೇ ಏನೋ ಬದಲಾಗಿದೆ.",
      }[lang];
    }
    return {
      en: `Look at line ${n}. Everything up to line ${n - 1} holds up — something changed between those two lines. Can you spot it?`,
      hi: `लाइन ${n} देखिए। लाइन ${n - 1} तक सब ठीक है — इन दोनों लाइनों के बीच कुछ बदल गया। क्या आप पकड़ सकते हैं?`,
      kn: `ಸಾಲು ${n} ನೋಡಿ. ಸಾಲು ${n - 1} ವರೆಗೆ ಎಲ್ಲವೂ ಸರಿಯಾಗಿದೆ — ಈ ಎರಡು ಸಾಲುಗಳ ನಡುವೆ ಏನೋ ಬದಲಾಗಿದೆ. ನಿಮಗೆ ಕಂಡುಹಿಡಿಯಬಹುದೇ?`,
    }[lang];
  },
  teachback: (n: number, lang: Lang): string =>
    ({
      en: `Teach it back: in 1–2 sentences, what rule were you using on line ${n}, and why is it allowed? Then rewrite line ${n}.`,
      hi: `समझाकर बताइए: 1–2 वाक्यों में, लाइन ${n} में आप कौन-सा नियम लगा रहे थे और वह क्यों सही है? फिर लाइन ${n} दोबारा लिखिए।`,
      kn: `ವಿವರಿಸಿ: 1–2 ವಾಕ್ಯಗಳಲ್ಲಿ, ಸಾಲು ${n} ರಲ್ಲಿ ಯಾವ ನಿಯಮ ಬಳಸಿದಿರಿ ಮತ್ತು ಅದು ಏಕೆ ಸರಿ? ನಂತರ ಸಾಲು ${n} ಮತ್ತೆ ಬರೆಯಿರಿ.`,
    })[lang],
  teachbackThanks: (n: number, lang: Lang): string =>
    ({
      en: `Thanks — explaining it is half the fix. Now rewrite line ${n} using that rule.`,
      hi: `धन्यवाद — समझाना आधा समाधान है। अब उसी नियम से लाइन ${n} दोबारा लिखिए।`,
      kn: `ಧನ್ಯವಾದ — ವಿವರಿಸುವುದೇ ಅರ್ಧ ಪರಿಹಾರ. ಈಗ ಆ ನಿಯಮ ಬಳಸಿ ಸಾಲು ${n} ಮತ್ತೆ ಬರೆಯಿರಿ.`,
    })[lang],
  teachbackShort: (lang: Lang): string =>
    ({
      en: "Try a bit more — one or two full sentences, in your own words.",
      hi: "थोड़ा और लिखिए — अपने शब्दों में एक-दो पूरे वाक्य।",
      kn: "ಇನ್ನಷ್ಟು ಬರೆಯಿರಿ — ನಿಮ್ಮ ಮಾತಿನಲ್ಲಿ ಒಂದೆರಡು ಪೂರ್ಣ ವಾಕ್ಯಗಳು.",
    })[lang],
  miniRight: (n: number, lang: Lang): string =>
    ({
      en: `Exactly. Now take that same idea back to line ${n} and rewrite it.`,
      hi: `बिल्कुल सही। अब यही विचार लेकर लाइन ${n} पर लौटिए और उसे दोबारा लिखिए।`,
      kn: `ಸರಿಯಾಗಿದೆ. ಈಗ ಅದೇ ಆಲೋಚನೆಯೊಂದಿಗೆ ಸಾಲು ${n} ಗೆ ಹಿಂದಿರುಗಿ ಮತ್ತೆ ಬರೆಯಿರಿ.`,
    })[lang],
  miniWrong: (lang: Lang): string =>
    ({
      en: "Not quite — and that's useful to know. Here's a similar one worked out; read it, then rewrite your line.",
      hi: "बिल्कुल नहीं — और यह जानना काम का है। यह मिलता-जुलता उदाहरण हल करके दिया है; पढ़िए, फिर अपनी लाइन दोबारा लिखिए।",
      kn: "ಸರಿಯಲ್ಲ — ಆದರೆ ಇದನ್ನು ತಿಳಿಯುವುದು ಉಪಯುಕ್ತ. ಇಲ್ಲಿ ಇದೇ ರೀತಿಯದನ್ನು ಬಿಡಿಸಿದೆ; ಓದಿ, ನಂತರ ನಿಮ್ಮ ಸಾಲನ್ನು ಮತ್ತೆ ಬರೆಯಿರಿ.",
    })[lang],
  stillWrong: (n: number, lang: Lang): string =>
    ({
      en: `Line ${n} still doesn't hold — that's okay, each try tells us something. Here's a different angle:`,
      hi: `लाइन ${n} अभी भी ठीक नहीं है — कोई बात नहीं, हर कोशिश कुछ सिखाती है। एक नया नज़रिया:`,
      kn: `ಸಾಲು ${n} ಇನ್ನೂ ಸರಿಯಾಗಿಲ್ಲ — ಪರವಾಗಿಲ್ಲ, ಪ್ರತಿ ಪ್ರಯತ್ನವೂ ಕಲಿಸುತ್ತದೆ. ಬೇರೆ ಕೋನ:`,
    })[lang],
  confusedCare: (lang: Lang): string =>
    ({
      en: "I can see this is tricky. We'll take smaller steps now. Tip: switch to your own language with the buttons above if that feels easier.",
      hi: "मैं देख सकता हूँ कि यह कठिन है। अब हम छोटे-छोटे कदम लेंगे। सुझाव: आसान लगे तो ऊपर के बटन से अपनी भाषा चुनिए।",
      kn: "ಇದು ಕಷ್ಟವೆಂದು ಕಾಣುತ್ತಿದೆ. ಈಗ ಚಿಕ್ಕ ಹೆಜ್ಜೆಗಳಲ್ಲಿ ಹೋಗೋಣ. ಸಲಹೆ: ಸುಲಭ ಎನಿಸಿದರೆ ಮೇಲಿನ ಬಟನ್‌ಗಳಿಂದ ನಿಮ್ಮ ಭಾಷೆ ಆರಿಸಿ.",
    })[lang],
  lineFixed: (n: number, lang: Lang): string =>
    ({
      en: `Line ${n} holds now ✓.`,
      hi: `लाइन ${n} अब सही है ✓.`,
      kn: `ಸಾಲು ${n} ಈಗ ಸರಿಯಾಗಿದೆ ✓.`,
    })[lang],
  solvedFast: (lang: Lang): string =>
    ({
      en: "You found it yourself with one nudge — that's real understanding. Every line now checks out and you've reached the answer. Ready for a harder twin?",
      hi: "आपने सिर्फ़ एक इशारे में खुद पकड़ लिया — यही असली समझ है। हर लाइन अब सही है और आप उत्तर तक पहुँच गए। एक कठिन जुड़वाँ सवाल?",
      kn: "ಒಂದೇ ಸುಳಿವಿನಲ್ಲಿ ನೀವೇ ಕಂಡುಹಿಡಿದಿರಿ — ಇದೇ ನಿಜವಾದ ತಿಳುವಳಿಕೆ. ಈಗ ಪ್ರತಿ ಸಾಲೂ ಸರಿಯಾಗಿದೆ, ಉತ್ತರ ತಲುಪಿದ್ದೀರಿ. ಕಠಿಣ ಜೋಡಿ ಪ್ರಶ್ನೆ ಬೇಕೇ?",
    })[lang],
  solvedSteady: (lang: Lang): string =>
    ({
      en: "You stayed with it and fixed it yourself — that persistence is the real skill. Every line checks out. Want one more of the same type to lock it in?",
      hi: "आप डटे रहे और खुद ठीक किया — यही असली हुनर है। हर लाइन सही है। पक्का करने के लिए इसी तरह का एक और सवाल?",
      kn: "ನೀವು ಬಿಡದೆ ಪ್ರಯತ್ನಿಸಿ ನೀವೇ ಸರಿಪಡಿಸಿದಿರಿ — ಇದೇ ನಿಜವಾದ ಕೌಶಲ. ಪ್ರತಿ ಸಾಲೂ ಸರಿ. ಬಲಪಡಿಸಲು ಇದೇ ರೀತಿಯ ಇನ್ನೊಂದು ಪ್ರಶ್ನೆ ಬೇಕೇ?",
    })[lang],
  validSoFar: (lang: Lang): string =>
    ({
      en: "I can't find a broken line — every line follows from the one before. Keep going until you reach the final answer.",
      hi: "मुझे कोई गलत लाइन नहीं मिली — हर लाइन पिछली लाइन से सही निकलती है। अंतिम उत्तर तक पहुँचिए।",
      kn: "ತಪ್ಪಾದ ಸಾಲು ಕಾಣುತ್ತಿಲ್ಲ — ಪ್ರತಿ ಸಾಲೂ ಹಿಂದಿನದರಿಂದ ಸರಿಯಾಗಿ ಬರುತ್ತದೆ. ಅಂತಿಮ ಉತ್ತರ ತಲುಪುವವರೆಗೆ ಮುಂದುವರಿಸಿ.",
    })[lang],
  ceiling: (n: number, lang: Lang): string =>
    ({
      en: `You've seen every hint I have for line ${n}. Show this line and what we discussed to your teacher or a friend — you're close, and explaining it aloud often unlocks it.`,
      hi: `लाइन ${n} के लिए मेरे सारे संकेत आप देख चुके हैं। यह लाइन और हमारी बातचीत अपने शिक्षक या दोस्त को दिखाइए — आप क़रीब हैं, ज़ोर से समझाने पर अक्सर बात बन जाती है।`,
      kn: `ಸಾಲು ${n} ಗಾಗಿ ನನ್ನ ಎಲ್ಲಾ ಸುಳಿವುಗಳನ್ನು ನೋಡಿದ್ದೀರಿ. ಈ ಸಾಲನ್ನು ಮತ್ತು ನಮ್ಮ ಚರ್ಚೆಯನ್ನು ನಿಮ್ಮ ಶಿಕ್ಷಕರಿಗೆ ಅಥವಾ ಸ್ನೇಹಿತರಿಗೆ ತೋರಿಸಿ — ನೀವು ಹತ್ತಿರದಲ್ಲಿದ್ದೀರಿ, ಗಟ್ಟಿಯಾಗಿ ವಿವರಿಸಿದರೆ ಹೆಚ್ಚಾಗಿ ಅರ್ಥವಾಗುತ್ತದೆ.`,
    })[lang],
  unreadable: (n: number, lang: Lang): string =>
    ({
      en: `I couldn't read line ${n} confidently, so I'm not judging it. Tap the line to correct what I read, then I'll check again.`,
      hi: `मैं लाइन ${n} भरोसे से नहीं पढ़ पाया, इसलिए उसे नहीं परख रहा। लाइन पर टैप करके मेरा पढ़ा हुआ ठीक कीजिए, फिर मैं दोबारा जाँचूँगा।`,
      kn: `ಸಾಲು ${n} ಅನ್ನು ನನಗೆ ಖಚಿತವಾಗಿ ಓದಲಾಗಲಿಲ್ಲ, ಹಾಗಾಗಿ ಅದನ್ನು ಪರೀಕ್ಷಿಸುತ್ತಿಲ್ಲ. ಸಾಲನ್ನು ಒತ್ತಿ ನಾನು ಓದಿದ್ದನ್ನು ಸರಿಪಡಿಸಿ, ನಂತರ ಮತ್ತೆ ಪರೀಕ್ಷಿಸುತ್ತೇನೆ.`,
    })[lang],
};
