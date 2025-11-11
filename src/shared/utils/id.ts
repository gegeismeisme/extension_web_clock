export const generateId = (prefix = 'id') => `${prefix}-${crypto.randomUUID()}`;
