import Link from 'next/link';
import { prisma } from '@/lib/db/prisma';
import { getServerT } from '@/lib/i18n/server';

export const dynamic = 'force-dynamic';

export default async function ProductsPage() {
  const { t } = await getServerT();

  const categories = await prisma.productCategory.findMany({
    where: { published: true },
    include: {
      _count: {
        select: { products: { where: { published: true } } }
      }
    },
    orderBy: { sortOrder: 'asc' }
  });

  // Sort to ensure Inverter Series is first for the large Bento card
  categories.sort((a, b) => {
    if (a.slug === 'inverter-series') return -1;
    if (b.slug === 'inverter-series') return 1;
    return 0;
  });

  return (
    <main className="section">
      <div className="section-heading" style={{ marginBottom: '3rem' }}>
        <div>
          <p className="eyebrow">Products</p>
          <h1 className="display-2">The Lura product line</h1>
        </div>
        <p className="lead" style={{ maxWidth: 400 }}>
          Explore our range of solar inverters, batteries, panels, and accessories designed for reliability and performance.
        </p>
      </div>

      {categories.length === 0 ? (
        <div className="empty-panel">
          <strong>No products found</strong>
          <p>Product series will appear here once added.</p>
        </div>
      ) : (
        <div className="product-bento-grid">
          {categories.map((category, index) => {
            const isFeatured = index === 0;
            
            return (
              <Link 
                key={category.id} 
                href={`/products/${category.slug}`}
                className={`bento-card ${isFeatured ? 'is-featured' : ''} animate-slide-up`}
                style={{ animationDelay: `${index * 120}ms` }}
              >
                <div className="bento-image-container">
                  {category.coverUrl ? (
                    <img 
                      src={category.coverUrl} 
                      alt={category.name} 
                    />
                  ) : (
                    <span style={{ color: '#939AA5', fontSize: '14px', margin: 'auto' }}>No image available</span>
                  )}
                </div>
                
                <div className="bento-text-container">
                  <p style={{ margin: 0, fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#F58220' }}>
                    {category._count.products} Models
                  </p>
                  <h3 style={{ margin: '0.5rem 0 0', fontSize: isFeatured ? '3rem' : '1.5rem', fontWeight: 800, color: '#0A1550' }}>
                    {category.name}
                  </h3>
                  {category.summary && (
                    <p style={{ margin: '0.5rem 0 0', fontSize: isFeatured ? '18px' : '15px', lineHeight: 1.6, color: '#2B3441' }}>
                      {category.summary}
                    </p>
                  )}
                  <p style={{ margin: '1rem 0 0', fontSize: isFeatured ? '16px' : '14px', fontWeight: 700, color: '#1428A0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    View models →
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}