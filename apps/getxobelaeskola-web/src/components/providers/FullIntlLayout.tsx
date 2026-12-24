import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';

export default async function FullIntlLayout({
  children,
  locale,
}: {
  children: React.ReactNode;
  locale: string;
}) {
  const messages = await getMessages({ locale });
  return (
    <NextIntlClientProvider messages={messages} locale={locale} timeZone="Europe/Madrid">
      {children}
    </NextIntlClientProvider>
  );
}
