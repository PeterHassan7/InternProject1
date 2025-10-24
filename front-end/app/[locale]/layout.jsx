import { NextIntlClientProvider } from 'next-intl';

export async function generateStaticParams() {
  return [{ locale: 'en' }, { locale: 'ar' }];
}

export default async function LocaleLayout({ children, params}) {
  const resolvedparams = await params;
  const {locale} = resolvedparams;
  let messages;
  try {
    messages = (await import(`../../messages/${locale}.json`)).default;
  } catch {
    return <div>Locale not found</div>;
  }

  return (
        <NextIntlClientProvider locale={locale} messages={messages}>
          <div lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
          {children}
          </div>
        </NextIntlClientProvider>
  );
}
