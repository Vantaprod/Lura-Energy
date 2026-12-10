import { getCurrentUser } from '@/lib/auth/session';
import { redirect } from 'next/navigation';
import { SeriesManager } from '@/components/admin/series-manager';
import { getServerT } from '@/lib/i18n/server';

export default async function AdminProductCategoriesPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/admin/login');

  const { t } = await getServerT('admin');

  return (
    <section>
      <p className="eyebrow">{t('admin.categories.eyebrow')}</p>
      <h1 style={{ fontSize: '3rem' }}>{t('admin.categories.title')}</h1>
      <p className="form-note">{t('admin.categories.intro')}</p>
      <SeriesManager />
    </section>
  );
}