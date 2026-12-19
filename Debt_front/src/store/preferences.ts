import { create, type StateCreator } from 'zustand';
import { persist, devtools } from 'zustand/middleware';
import i18n from '../i18n/i18n';

type Theme = { dark: boolean; changeTheme: () => void };
type Language = { language: string; changeLang: (code: string) => Promise<void> };
type Preferences = Theme & Language;

const themeSlice: StateCreator<Preferences, [], [], Theme> = (set, get) => ({
  dark: localStorage.getItem('theme') === 'dark',
  changeTheme() {
    const dark = !get().dark;
    document.body.classList.toggle('dark', dark);
    set({ dark });
  },
});

const languageSlice: StateCreator<Preferences, [], [], Language> = (set) => ({
  language: i18n.language || 'en',
  async changeLang(code) {
    await i18n.changeLanguage(code);
    set({ language: code });
  },
});

export const usePreferences = create<Preferences>()(
  devtools(
    persist(
      (...args) => ({
        ...themeSlice(...args),
        ...languageSlice(...args),
      }),
      { name: 'preferences' },
    ),
    { name: 'Preferences', enabled: import.meta.env.DEV },
  ),
);

const { dark, language } = usePreferences.getState();
document.body.classList.toggle('dark', dark);
if (language !== i18n.language) void i18n.changeLanguage(language);
