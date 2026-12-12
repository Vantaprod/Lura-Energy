import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db/prisma';
import { ProductGallery } from '@/components/public/product-gallery';

export const dynamic = 'force-dynamic';

export default async function ProductDetailPage({ 
  params 
}: { 
  params: Promise<{ slug: string; product: string }> 
}) {
  const { slug, product: productSlug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug: productSlug },
    include: {
      category: true,
      media: { orderBy: { sortOrder: 'asc' } },
      specifications: { orderBy: { sortOrder: 'asc' } }
    }
  });

  if (!product) notFound();

  // Prioritize heroImageUrl, but fall back to gallery image
  const heroImage = product.heroImageUrl || product.media?.find((m) => m.kind === 'IMAGE')?.url;

  const groupedSpecs = product.specifications.reduce((acc, spec) => {
    const group = spec.group || 'General';
    if (!acc[group]) acc[group] = [];
    acc[group].push(spec);
    return acc;
  }, {} as Record<string, typeof product.specifications>);

  return (
    <main className="pdp">
      {/* HERO SECTION */}
      <section className="pdp-hero">
        <div 
          className="pdp-hero__bg" 
          style={{ 
            backgroundImage: heroImage ? `url(${heroImage})` : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }} 
        />
        <div className="pdp-hero__overlay" />
        <div className="pdp-hero__inner">
          <div className="pdp-hero__crumbs">
            <Link href="/products">Products</Link>
            <span>/</span>
            <Link href={`/products/${product.category?.slug}`}>{product.category?.name}</Link>
            <span>/</span>
            <span>{product.name}</span>
          </div>
          <div className="pdp-hero__text">
            {product.brand && <p className="pdp-hero__eyebrow">{product.brand}</p>}
            <h1 className="pdp-hero__title">{product.name}</h1>
          </div>
        </div>
      </section>

      {/* PRODUCT INFO & GALLERY */}
      <section className="pdp-product">
        <div className="pdp-product__gallery">
          {product.media.length > 0 ? (
            <ProductGallery items={product.media} />
          ) : (
            <div className="pdp-product__placeholder">No gallery images available</div>
          )}
        </div>
        <div className="pdp-product__info">
          {product.brand && <p className="pdp-product__brand">{product.brand}</p>}
          <h2 className="pdp-product__title">{product.name}</h2>
          {product.modelNumber && <p className="pdp-product__model">Model: {product.modelNumber}</p>}
          
          {product.summary && (
            <p className="pdp-product__summary">{product.summary}</p>
          )}

          {product.datasheetUrl && (
            <div style={{ marginTop: '1.5rem' }}>
              <a
                href={product.datasheetUrl}
                target="_blank"
                rel="noreferrer"
                className="pdp-datasheet__btn"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="16" y1="13" x2="8" y2="13"></line>
                  <line x1="16" y1="17" x2="8" y2="17"></line>
                  <polyline points="10 9 9 9 8 9"></polyline>
                </svg>
                Download Datasheet (PDF)
              </a>
            </div>
          )}
        </div>
      </section>

      {/* KEY FEATURES */}
      {Array.isArray(product.keyFeatures) && product.keyFeatures.length > 0 && (
        <section className="pdp-features" style={{ marginTop: '4rem', marginBottom: '2rem' }}>
          <h3 className="pdp-specs__title" style={{ fontSize: '1.8rem', marginBottom: '1.5rem' }}>Key Features</h3>
          <ul style={{ 
            listStyleType: 'none', 
            padding: 0, 
            margin: 0, 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
            gap: '1.2rem' 
          }}>
            {(product.keyFeatures as string[]).map((feature, i) => (
              <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', fontSize: '1.05rem', color: '#4A5568' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F58220" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: '2px' }}>
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* SPECIFICATIONS */}
      {product.specifications.length > 0 && (
        <section className="pdp-specs">
          <h3 className="pdp-specs__title" style={{ fontSize: '1.8rem', marginBottom: '2rem' }}>Technical Specifications</h3>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', 
            gap: '2rem',
            alignItems: 'start' 
          }}>
            {Object.entries(groupedSpecs).map(([group, specs]) => (
              <div key={group} style={{ 
                backgroundColor: '#ffffff', 
                borderRadius: '8px', 
                border: '1px solid #E2E8F0',
                overflow: 'hidden'
              }}>
                {group !== 'General' && (
                  <div style={{ 
                    backgroundColor: '#F8FAFC', 
                    padding: '16px', 
                    borderBottom: '1px solid #E2E8F0' 
                  }}>
                    <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--ink)', margin: 0 }}>
                      {group}
                    </h4>
                  </div>
                )}
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <tbody>
                    {specs.map((spec, index) => (
                      <tr key={spec.id} style={{ 
                        borderBottom: index < specs.length - 1 ? '1px solid #E2E8F0' : 'none' 
                      }}>
                        <th style={{ 
                          textAlign: 'left', 
                          padding: '12px 16px', 
                          width: '45%', 
                          color: '#64748B', 
                          fontWeight: 500, 
                          fontSize: '0.9rem',
                          verticalAlign: 'middle' 
                        }}>
                          {spec.label}
                        </th>
                        <td style={{ 
                          padding: '12px 16px', 
                          color: 'var(--ink)', 
                          fontSize: '0.95rem',
                          verticalAlign: 'middle' 
                        }}>
                          {spec.value} {spec.unit}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FEATURE BANNERS - Full Width with Text Underneath */}
      {Array.isArray(product.featureBanners) && product.featureBanners.length > 0 && (
        <section className="pdp-banners" style={{ marginTop: '5rem', marginBottom: '5rem', display: 'flex', flexDirection: 'column', gap: '5rem' }}>
          {(product.featureBanners as { url: string; title: string; alt: string }[]).map((banner, i) => (
            <div key={i} style={{ width: '100%' }}>
              <img
                src={banner.url}
                alt={banner.alt || product.name}
                style={{ width: '100%', display: 'block', objectFit: 'cover' }}
                loading="lazy"
              />
              {(banner.title || banner.alt) && (
                <div className="banner-text-layout">
                  <h3 className="banner-title">
                    {banner.title || 'Product Highlight'}
                  </h3>
                  <p className="banner-desc">
                    {banner.alt}
                  </p>
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      {/* NOTICE */}
      {product.notice && (
        <section className="pdp-notice" style={{ padding: '1.5rem', backgroundColor: '#FFF9F0', borderLeft: '4px solid #F58220', borderRadius: '4px', margin: '2rem 0' }}>
          <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0A1550', marginTop: 0, marginBottom: '0.5rem' }}>
            Important Information
          </h4>
          <p style={{ margin: 0, whiteSpace: 'pre-wrap', color: '#333' }}>
            {product.notice}
          </p>
        </section>
      )}

      {/* DESCRIPTION */}
      {product.description && (
        <section className="pdp-desc">
          <h3 className="pdp-desc__title">Description</h3>
          <div className="pdp-desc__body" style={{ whiteSpace: 'pre-wrap' }}>
            <p>{product.description}</p>
          </div>
        </section>
      )}
    </main>
  );
}