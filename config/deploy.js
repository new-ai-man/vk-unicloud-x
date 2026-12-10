// 部署配置：不同环境只改这里，再运行 npm run deploy:check。
// mode: static（静态前端托管）| ssr（uni-app x Web SSR）
// hosting: unicloud（uniCloud 前端网页托管）| nginx | apache | other
// base: 路由/资源基址，根目录为 '/'，二级目录为 '/docs/'（必须以 / 结尾）
// origin: 正式访问地址，包含 base 路径，例如 https://example.com 或 https://example.com/docs
//         留空时不生成 canonical / OG URL / sitemap
// ssrBase: SSR 时 client 静态资源地址，例如 https://static-xxxx.bspapp.com/
//          留空时使用 origin + '/'
export const DEPLOY = {
  mode: 'static',
  hosting: 'unicloud',
  base: '/',
  origin: 'https://env-00jy5y14aq5l-static.normal.cloudstatic.cn',
  ssrBase: '',
};
