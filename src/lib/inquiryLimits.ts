/** Маягт ба сервер хоёулаа хэрэглэх хязгаар (клиент багцад зөвхөн энэ жижиг файл орно). */
export const INTENT_VALUES = ['job', 'project', 'partner', 'hi'] as const
export type Intent = (typeof INTENT_VALUES)[number]

export const LIMITS = { name: 80, email: 120, budget: 120, message: 2000, messageMin: 10 } as const
