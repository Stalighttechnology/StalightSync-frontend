export const getApiKey = (): string | undefined => {
  return import.meta.env.VITE_PUBLIC_GEMINI_API_KEY as string | undefined;
};