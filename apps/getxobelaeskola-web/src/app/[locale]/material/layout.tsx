import FullIntlLayout from '@/components/providers/FullIntlLayout';

export default function MaterialDemoLayout({
  children,
  params: { locale },
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  return <FullIntlLayout locale={locale}>{children}</FullIntlLayout>;
}
