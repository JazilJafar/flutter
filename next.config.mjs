/** @type {import('next').NextConfig} */
export default {
  // The guide reads its steps from markdown files at request time.
  outputFileTracingIncludes: { '/guide/**': ['./content/guide/**'], '/guide': ['./content/guide/**'] },
};
