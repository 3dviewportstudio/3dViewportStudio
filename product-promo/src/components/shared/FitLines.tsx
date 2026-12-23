import {fitTextOnNLines} from '@remotion/layout-utils';
import type {CSSProperties, ReactNode} from 'react';
import {fontFamily} from './font';
import {CONTENT_WIDTH} from './video';

type Props = {
  text: string;
  maxFontSize: number;
  maxLines?: number;
  width?: number;
  weight?: 500 | 700 | 800;
  /** En em, para que escale con el cuerpo. */
  tracking?: number;
  lineHeight?: number;
  style?: CSSProperties;
  renderLine?: (line: string, index: number) => ReactNode;
};

/** Texto que reduce su cuerpo hasta caber en el ancho y las líneas indicadas. */
export const FitLines = ({
  text,
  maxFontSize,
  maxLines = 1,
  width = CONTENT_WIDTH,
  weight = 800,
  tracking = -0.03,
  lineHeight = 1.08,
  style,
  renderLine = (line) => line,
}: Props) => {
  const {fontSize, lines} = fitTextOnNLines({
    text,
    maxLines,
    maxBoxWidth: width,
    fontFamily,
    fontWeight: weight,
    letterSpacing: `${tracking}em`,
    maxFontSize,
  });

  return (
    <div
      style={{fontFamily, fontWeight: weight, fontSize, lineHeight, letterSpacing: `${tracking}em`, ...style}}
    >
      {lines.map((line, index) => (
        <div key={index} style={{whiteSpace: 'nowrap'}}>
          {renderLine(line, index)}
        </div>
      ))}
    </div>
  );
};
