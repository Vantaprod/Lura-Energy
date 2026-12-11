import Link from 'next/link';
import { prisma } from '@/lib/db/prisma';
import { getServerT } from '@/lib/i18n/server';

export const revalidate = 60;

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
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(3, 1fr)', 
          gap: '1.5rem',
          marginTop: '2rem'
        }}>
          {categories.map((category, index) => {
            const isFeatured = index === 0;
            
            return (
              <Link 
                key={category.id} 
                href={`/products/${category.slug}`}
                style={{
                  display: 'flex',
                  flexDirection: isFeatured ? 'row' : 'column',
                  gridColumn: isFeatured ? 'span 2' : 'span 1',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E4E7EC',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  textDecoration: 'none',
                  color: 'inherit',
                  minHeight: isFeatured ? '400px' : '320px',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                }}
              >
                {/* Image Container */}
                <div style={{ 
                  flex: isFeatured ? '1.2' : '1',
                  backgroundColor: '#F0F4F8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: isFeatured ? '3rem' : '2rem',
                  position: 'relative'
                }}>
                  {category.coverUrl ? (
                    <img 
                      src={category.coverUrl} 
                      alt={category.name} 
                      style={{ 
                        width: '100%', 
                        height: '100%', 
                        objectFit: 'contain',
                        maxHeight: isFeatured ? '350px' : '200px'
                      }} 
                    />
                  ) : (
                    <span style={{ color: '#939AA5', fontSize: '14px' }}>No image available</span>
                  )}
                </div>
                
                {/* Text Container */}
                <div style={{ 
                  flex: '1',
                  padding: isFeatured ? '3rem' : '2rem',
                  display: 'flex', 
                  flexDirection: 'column', 
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}>
                  <p style={{ margin: 0, fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#F58220' }}>
                    {category._count.products} Models
                  </p>
                  <h3 style={{ margin: 0, fontSize: isFeatured ? '2.2rem' : '1.5rem', fontWeight: 800, color: '#0A1550' }}>
                    {category.name}
                  </h3>
                  {category.summary && (
                    <p style={{ margin: '0.5rem 0 0', fontSize: '15px', lineHeight: 1.6, color: '#2B3441' }}>
                      {category.summary}
                    </p>
                  )}
                  <p style={{ margin: '1rem 0 0', fontSize: '14px', fontWeight: 700, color: '#1428A0', display: 'flex', alignItems: 'center', gap: '8px' }}>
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