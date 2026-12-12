/** Константы сайта в одном месте - чтобы смена домена или почты была одной правкой. */
export const SITE = {
  name: 'Nail Designs',
  domain: 'naildesignsco.com',
  url: 'https://naildesignsco.com',
  email: 'info@naildesignsco.com',
  tagline: 'Fresh ideas, curated for your shape, style, and season.',
  /** Сколько обычно занимает ответ - ставится и на страницу, и в разметку. */
  replyTime: '2 business days',
  /**
   * Подтверждение домена в Google Search Console.
   * Мета-тег должен оставаться на всех страницах, пока GSC не подтвердит домен;
   * снимать его после подтверждения не нужно - при удалении верификация слетает.
   */
  /**
   * Рекламные слоты. false: слоты не рендерятся вовсе (ни плашки, ни места под неё).
   * Включить обратно, когда подключена рекламная сеть.
   */
  adsEnabled: false,
  /** Картинка для соцсетей и Pinterest, если у страницы нет своей. */
  ogImage: '/images/ideas/short-french-tip-nails/01.webp',
  googleSiteVerification: '-CwJ80fccP9ypD5EywaTRx1LyfGiZL366AawPpJZ0Ds',
};
