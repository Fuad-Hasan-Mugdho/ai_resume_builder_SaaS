import { EB_Garamond, Hind_Siliguri, Inter, Lato, Merriweather, Plus_Jakarta_Sans, Roboto_Mono, Source_Sans_3 } from 'next/font/google';

export const fontUi = Inter({ subsets: ['latin'], variable: '--font-ui', display: 'swap' });
export const fontDisplay = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-display', display: 'swap', weight: ['500', '600', '700', '800'] });
export const fontBangla = Hind_Siliguri({ subsets: ['bengali', 'latin'], variable: '--font-bangla', weight: ['400', '500', '600', '700'], display: 'swap' });

// Resume fonts: not preloaded on every page, fetched only when a resume uses them.
export const fontInter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap', preload: false });
export const fontLato = Lato({ subsets: ['latin'], variable: '--font-lato', weight: ['300', '400', '700', '900'], display: 'swap', preload: false });
export const fontMerriweather = Merriweather({ subsets: ['latin'], variable: '--font-merriweather', weight: ['300', '400', '700', '900'], display: 'swap', preload: false });
export const fontGaramond = EB_Garamond({ subsets: ['latin'], variable: '--font-garamond', display: 'swap', preload: false });
export const fontSource = Source_Sans_3({ subsets: ['latin'], variable: '--font-source', display: 'swap', preload: false });
export const fontMono = Roboto_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap', preload: false });

export const fontVariables = [fontUi, fontDisplay, fontBangla, fontInter, fontLato, fontMerriweather, fontGaramond, fontSource, fontMono].map((font) => font.variable).join(' ');
