import {useTranslation} from 'react-i18next';

export enum LanguageTypeEnum {
  ENGLISH = 'en',
  SPANISH = 'sp',
}
export const useTranslate = () => {
  const {t, i18n} = useTranslation();
  const changeLanguage = async (lngKey: LanguageTypeEnum) => {
    await i18n.changeLanguage(lngKey);
  };

  const translate = (text: string) => {
    return t(text);
  };
  return {changeLanguage, translate};
};
