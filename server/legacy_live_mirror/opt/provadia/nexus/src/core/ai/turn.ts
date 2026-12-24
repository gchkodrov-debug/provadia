/**
 * What the user said this turn — so a command can check the model's reading
 * of it against the words themselves (see set_reminder).
 */
let utterance = '';

export const setTurnUtterance = (text: string) => {
  utterance = text;
};

export const turnUtterance = () => utterance;
