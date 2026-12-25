const CRISIS_PATTERN =
  /\b(suicid\w*|kill(ing)? my ?self|(end|ending|take|taking) my (own )?life|end it all|(harm|harming|hurt|hurting|cut|cutting|hang|shoot|drown) myself|self harm|(want to|wanna|going to) die|better off dead|(dont|do not) want to live|no reason to live|wish i (was|were) dead|overdose|want to disappear|cant take it|khud ?kushi|mar ?jana|marna chaht[ai]|jaan (de dung[ai]|len[ae])|zindagi khata+m|zeh[ae]r|pha+nsi)\b/;

const NEGATION_PATTERN =
  /\b(not|no|never|cant|cannot|dont|doesnt|didnt|isnt|arent|wasnt|wont|hardly|without|nothing|but|nahi|nahin|nai)\b/;

const normalize = (text: string) =>
  text
    .toLowerCase()
    .replace(/['\u2018\u2019`\u00b4]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

export const isCrisis = (text: string) => CRISIS_PATTERN.test(normalize(text));

export const isNegated = (text: string) => NEGATION_PATTERN.test(normalize(text));

export const CRISIS_REPLY =
  "I hear how overwhelmed you are, and it sounds like you are going through an incredibly critical moment. Please know you are not alone. Please contact a local crisis support helpline or a trusted mental health professional immediately.";
