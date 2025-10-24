import { getRequestConfig } from 'next-intl/server';

export default getRequestConfig(({ request }) => {
  if(!request){
    return {locale : 'en'};
  }

  const pathname = new URL(request.url).pathname;
  const locale = pathname.split('/')[1];

  const locales = ['en', 'ar'];
  if (locales.includes(locale)) {
    return { locale };
  }
  return { locale: 'en' };
});
