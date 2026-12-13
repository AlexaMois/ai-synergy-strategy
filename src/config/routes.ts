// Маршруты, которые работают (всё остальное показывает "в разработке")
export const ALLOWED_ROUTES = [
  '/',
  '/services',
  '/products',
  '/products/knowledge-management',
  '/mini-agents',
  '/ai-agents',
  '/ai-agents/hermes',
  '/ai-agents/custom',
  '/expert',
  '/services/avtomatizaciya-transportnoy-kompanii',
  '/services/avtomatizaciya-proizvodstva',
  '/services/avtomatizaciya-stroitelstva',
  '/services/avtomatizaciya-snabzheniya',
  '/services/avtomatizaciya-otdela-prodazh',
  '/services/automation',
  '/services/neurotenderolog',
  '/services/diagnostics',
  '/services/architecture',
  '/services/support',
  '/services/add-ons',
  '/services/owner-digital-session',
  '/services/digital-development-strategy',
  '/services/digital-audit',
  '/services/digital-tools-program',
  '/services/implementation-support',
  '/services/digital-solution-design',
  '/services/digital-tools-support',
  '/services/avtomatizaciya-biznes-processov',
  '/services/avtomatizaciya-biznes-processov/',
  '/services/cifrovizaciya-biznesa',
  '/services/cifrovizaciya-biznesa/',
  '/services/vnedrenie-ii-v-biznes',
  '/services/vnedrenie-ii-v-biznes/',
  '/cases',
  '/cases/aktransservice',
  '/cases/kraypotrebsoyuz',
  '/cases/cargo-express',
  '/cases/production-doc-search',
  '/cases/neurotenderolog',
  '/cases/caregiver-matching',
  '/cases/business-travel',
  '/about',
  '/pricing',
  '/faq',
  '/start',
  '/legal',
  '/legal/consent',
  '/legal/privacy-policy',
  '/legal/cookies',
  '/legal/terms',
  '/materials',
  '/materials/resources',
  '/materials/blog',
  '/materials/checklist-30',
  '/materials/plaud-guide',
  '/newyear',
  '/portal',
  '/portal/admin',
];

export const isRouteAllowed = (path: string): boolean => {
  // Разрешаем якорные ссылки
  if (path.startsWith('#')) return true;
  // Разрешаем внешние ссылки
  if (path.startsWith('http') || path.startsWith('mailto:') || path.startsWith('tel:')) return true;
  // Разрешаем динамические маршруты блога (/blog/:slug)
  if (path.startsWith('/blog/')) return true;
  // Разрешаем динамические маршруты блога в материалах (/materials/blog/:slug)
  if (path.startsWith('/materials/blog/')) return true;
  // Проверяем по списку статических маршрутов
  return ALLOWED_ROUTES.includes(path.split(/[?#]/)[0].replace(/\/$/, '') || '/') || /^\/mini-agents\/[a-z0-9-]+\/?$/.test(path);
};
