export const PRE_PURCHASE_MESSAGES = [
  "Is this {category} really needed, {name}?",
  "Would Future {name} approve this purchase?",
  "On a scale of Need to {category}, how necessary is this?",
  "The budget has requested a discussion, {name}.",
  "Are we making financial decisions or emotional decisions today, {name}?",
  "{name}, your savings goal is watching. It's disappointed.",
  "Breaking: {name}'s willpower is under attack. Budget is concerned.",
  "The Budget Council has convened an emergency meeting about this.",
  "{name}, your wallet would like to speak with you privately.",
  "This is {category} #{count} this month, {name}. Just saying.",
  "{name}, your future self is shaking their head slowly.",
  "The economy thanks you, {name}. Your budget... less so.",
  "{name}, the budget fought bravely. This would be its final stand.",
  "Plot twist: What if you didn't buy this? Wild, right?",
  "{name}, we've been tracking this. It's a pattern now.",
  "Your piggy bank has filed a complaint, {name}.",
  "The financial advisor has left the chat. This is concerning.",
  "{name}, the spreadsheet is crying. Please reconsider.",
  "Fun fact: This money could sit in your bank doing absolutely nothing. That's an option.",
  "ALERT: Impulse detected. Rerouting to common sense. Stand by.",
  "{name}, the budget has requested legal representation.",
  "Are you stress-spending again? The budget can tell.",
  "{name}, what would Buffett do? (Hint: not this)",
  "Your goals called. They said 'please'.",
  "The ₹{amount} could be part of your savings goal. Hypothetically.",
];

export const REGRET_MESSAGES = [
  "{name}, the {category} is gone. The expense remains.",
  "{name}, the snacks were temporary. The charge is forever.",
  "{name}, the budget fought bravely. It lost.",
  "{name}, you are now officially a sponsor of the {category} industry.",
  "{name}, this was not in the plan.",
  "{name}, the chips have won another battle.",
  "{name}, the budget has requested legal representation.",
  "RIP to {name}'s budget this month. Gone too soon.",
  "{name}, the receipt will not forget.",
  "Breaking news: ₹{amount} left {name}'s account. Investigation ongoing.",
  "{name}, financial investigators are looking into this.",
  "The budget held a moment of silence for ₹{amount}.",
  "{name}'s goals have moved their deadline. Again.",
  "{name}, your future self has noted this incident.",
  "Statement from Budget HQ: 'We are not okay.'",
  "The ₹{amount} has gone to a better place. The merchant's account.",
  "{name}, we've updated your impulse score. It's going up.",
  "This transaction has been filed under 'We Don't Talk About This'.",
  "{name}, the {category} budget sent a resignation letter.",
  "Moment of silence for ₹{amount}. It served briefly.",
];

export const ACHIEVEMENT_MESSAGES = [
  "{name} resisted temptation. The budget applauds.",
  "Budget Defender activated! {name} chose savings over snacks.",
  "{name}, your future self is proud of you right now.",
  "The budget is throwing confetti. You said no.",
  "{name} - 1, Impulse - 0. Outstanding.",
  "The piggy bank has recovered from its earlier panic.",
  "{name} is growing as a person. Financially speaking.",
  "Your savings goal just got a little closer, {name}. Nice.",
  "Breaking: {name} made a responsible financial decision. Sources are shocked.",
  "The Budget Council has awarded {name} the Medal of Restraint.",
];

export function getRandomMessage(messages: string[], vars: Record<string, string | number>): string {
  const template = messages[Math.floor(Math.random() * messages.length)];
  return template.replace(/\{(\w+)\}/g, (_, key) => String(vars[key] ?? `{${key}}`));
}
