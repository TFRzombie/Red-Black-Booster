const MULTI_PART_SUFFIXES = [
  'github.io', 'gitlab.io', 'bitbucket.io', 'pages.dev', 'workers.dev',
  'netlify.app', 'vercel.app', 'web.app', 'firebaseapp.com', 'herokuapp.com',
  'appspot.com', 'blogspot.com', 'wordpress.com', 'wixsite.com',
  'azurewebsites.net', 'cloudfront.net', 's3.amazonaws.com',
  'ne.jp', 'or.jp', 'go.jp', 'ed.jp', 'gr.jp', 'lg.jp',
  'me.uk', 'ltd.uk', 'plc.uk', 'sch.uk', 'asn.au', 'id.au',
  'govt.nz', 'school.nz', 'ne.kr', 'or.kr', 'go.kr', 're.kr',
  'gen.tr', 'biz.tr', 'info.tr'
];

function siteOf(host) {
  host = String(host).toLowerCase().replace(/\.$/, '');
  if (/^[\d.]+$|:/.test(host)) return host;

  for (const suffix of MULTI_PART_SUFFIXES) {
    if (host === suffix) return host;
    if (host.endsWith('.' + suffix)) {
      const labels = host.split('.');
      return labels.slice(-(suffix.split('.').length + 1)).join('.');
    }
  }

  const parts = host.split('.');
  const multiPart = parts.length > 2 && parts.at(-1).length === 2 &&
    /^(co|com|net|org|gov|edu|ac)$/.test(parts.at(-2));
  return parts.slice(-(multiPart ? 3 : 2)).join('.');
}
