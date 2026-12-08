import type { ReactNode, SVGProps } from "react";

type StrokeIconProps = Omit<SVGProps<SVGSVGElement>, "children"> & { size?: number; strokeWidth?: number };

function createStrokeIcon(paths: ReactNode, defaultStrokeWidth = 1.8) {
  return function StrokeIcon({ size = 18, strokeWidth = defaultStrokeWidth, ...svgProps }: StrokeIconProps) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
        {...svgProps}
      >
        {paths}
      </svg>
    );
  };
}

export const IconeDeBusca = createStrokeIcon(
  <>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </>,
);

export const IconeDeCarrinho = createStrokeIcon(
  <>
    <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 2-1.5L21 8H6.2" />
    <circle cx="10" cy="20.5" r="1.2" />
    <circle cx="17" cy="20.5" r="1.2" />
  </>,
);

export const IconeDeMais = createStrokeIcon(<path d="M12 5v14M5 12h14" />, 2);
export const IconeDeMenos = createStrokeIcon(<path d="M5 12h14" />, 2);
export const IconeSetaParaBaixo = createStrokeIcon(<path d="M12 5v14M6 13l6 6 6-6" />);
export const IconeSetaParaCima = createStrokeIcon(<path d="M12 19V5M6 11l6-6 6 6" />);
export const IconeSetaParaDireita = createStrokeIcon(<path d="M5 12h14M13 6l6 6-6 6" />);
export const IconeSetaParaEsquerda = createStrokeIcon(<path d="M19 12H5M11 6l-6 6 6 6" />);
export const IconeDivisaParaDireita = createStrokeIcon(<path d="m9 6 6 6-6 6" />);
export const IconeDivisaParaBaixo = createStrokeIcon(<path d="m6 9 6 6 6-6" />);
export const IconeDuplaDivisaParaDireita = createStrokeIcon(<path d="m13 6 6 6-6 6M5 6l6 6-6 6" />);
export const IconeDuplaDivisaParaEsquerda = createStrokeIcon(<path d="m11 18-6-6 6-6M19 18l-6-6 6-6" />, 2);
export const IconeDeFechar = createStrokeIcon(<path d="M6 6l12 12M18 6 6 18" />);
export const IconeDeConfirmacao = createStrokeIcon(<path d="m5 12.5 4.5 4.5L19 7.5" />, 2);

export const IconeDeLixeira = createStrokeIcon(
  <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />,
);

export const IconeDeEditarPerfil = createStrokeIcon(
  <>
    <circle cx="10" cy="8" r="4" />
    <path d="M3 21c1.2-3.6 3.8-5.5 7-5.5M15.5 20.5l.6-2.6 4.6-4.6a1.4 1.4 0 0 1 2 2l-4.6 4.6z" />
  </>,
);

export const IconeDeRecibo = createStrokeIcon(
  <>
    <path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" />
    <path d="M9 8h6M9 12h6" />
  </>,
);

export const IconeDeSair = createStrokeIcon(<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3" />);
export const IconeDeEntrar = createStrokeIcon(<path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M14 17l5-5-5-5M19 12H8" />);

export const IconeDePessoa = createStrokeIcon(
  <>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
  </>,
);

export const IconeDeMarcadorDeMapa = createStrokeIcon(
  <>
    <path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" />
    <circle cx="12" cy="9" r="2.5" />
  </>,
);

export const IconeDeCadeado = createStrokeIcon(
  <>
    <rect x="4" y="10" width="16" height="11" rx="3" />
    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
  </>,
);

export const IconeDeOlho = createStrokeIcon(
  <>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </>,
);

export const IconeDeOlhoRiscado = createStrokeIcon(
  <>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
    <path d="M4 4l16 16" />
  </>,
);

export const IconeDeAtualizar = createStrokeIcon(<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" />);
