import { Helmet } from 'react-helmet-async';
import PropTypes from 'prop-types';

export default function SEO({ title, description, image, url }) {
  const defaultTitle = 'DealWear - Nền Tảng Chợ Đồ Cũ & Săn Sale Hàng Đầu';
  const defaultDescription = 'DealWear giúp bạn săn deal hàng hiệu từ Shopee, Lazada và mua bán đồ cũ uy tín.';
  const defaultImage = 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1200&h=630&fit=crop';
  const defaultUrl = 'https://dealwear.vn';

  const seoTitle = title ? `${title} | DealWear` : defaultTitle;
  const seoDescription = description || defaultDescription;
  const seoImage = image || defaultImage;
  const seoUrl = url || defaultUrl;

  return (
    <Helmet>
      {/* Standard metadata */}
      <title>{seoTitle}</title>
      <meta name="description" content={seoDescription} />

      {/* OpenGraph / Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={seoUrl} />
      <meta property="og:title" content={seoTitle} />
      <meta property="og:description" content={seoDescription} />
      <meta property="og:image" content={seoImage} />

      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={seoUrl} />
      <meta property="twitter:title" content={seoTitle} />
      <meta property="twitter:description" content={seoDescription} />
      <meta property="twitter:image" content={seoImage} />
    </Helmet>
  );
}

SEO.propTypes = {
  title: PropTypes.string,
  description: PropTypes.string,
  image: PropTypes.string,
  url: PropTypes.string,
};
