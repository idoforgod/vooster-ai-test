import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Workeasy',
    short_name: 'Workeasy',
    description: 'Shift scheduling, change requests, chat, and onboarding',
    start_url: '/',
    display: 'standalone',
    background_color: '#FDFDFD',
    theme_color: '#FF6B2C',
    icons: [
      { src: '/easynext.png', sizes: '512x512', type: 'image/png' }
    ],
  };
}




