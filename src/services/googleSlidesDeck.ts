import {
  BUSINESS_PLAN_META,
  BUSINESS_PLAN_SLIDES,
  type BusinessPlanSlide,
} from '../data/businessPlan';

interface RgbColor {
  red: number;
  green: number;
  blue: number;
}

const COLORS = {
  alabaster: { red: 0.98, green: 0.976, blue: 0.965 },
  white: { red: 1, green: 1, blue: 1 },
  midnight: { red: 0.071, green: 0.078, blue: 0.18 },
  slate: { red: 0.31, green: 0.34, blue: 0.44 },
  royal: { red: 0.114, green: 0.306, blue: 0.847 },
  softBlue: { red: 0.925, green: 0.945, blue: 0.988 },
  cardBg: { red: 0.945, green: 0.95, blue: 0.968 },
  lightInk: { red: 0.86, green: 0.88, blue: 0.95 },
} as const;

function textBoxRequests(params: {
  id: string;
  slideId: string;
  x: number;
  y: number;
  w: number;
  h: number;
  text: string;
  fontSize: number;
  color: RgbColor;
  bold?: boolean;
  fontFamily?: string;
}): Record<string, unknown>[] {
  const {
    id,
    slideId,
    x,
    y,
    w,
    h,
    text,
    fontSize,
    color,
    bold = false,
    fontFamily = 'Plus Jakarta Sans',
  } = params;

  return [
    {
      createShape: {
        objectId: id,
        shapeType: 'TEXT_BOX',
        elementProperties: {
          pageObjectId: slideId,
          size: {
            width: { magnitude: w, unit: 'PT' },
            height: { magnitude: h, unit: 'PT' },
          },
          transform: {
            scaleX: 1,
            scaleY: 1,
            translateX: x,
            translateY: y,
            unit: 'PT',
          },
        },
      },
    },
    {
      insertText: {
        objectId: id,
        insertionIndex: 0,
        text,
      },
    },
    {
      updateTextStyle: {
        objectId: id,
        style: {
          fontFamily,
          fontSize: { magnitude: fontSize, unit: 'PT' },
          bold,
          foregroundColor: { opaqueColor: { rgbColor: color } },
        },
        textRange: { type: 'ALL' },
        fields: 'fontFamily,fontSize,bold,foregroundColor',
      },
    },
  ];
}

function filledBoxRequests(params: {
  id: string;
  slideId: string;
  x: number;
  y: number;
  w: number;
  h: number;
  fill: RgbColor;
  shapeType?: 'RECTANGLE' | 'ROUND_RECTANGLE';
}): Record<string, unknown>[] {
  const { id, slideId, x, y, w, h, fill, shapeType = 'ROUND_RECTANGLE' } = params;
  return [
    {
      createShape: {
        objectId: id,
        shapeType,
        elementProperties: {
          pageObjectId: slideId,
          size: {
            width: { magnitude: w, unit: 'PT' },
            height: { magnitude: h, unit: 'PT' },
          },
          transform: {
            scaleX: 1,
            scaleY: 1,
            translateX: x,
            translateY: y,
            unit: 'PT',
          },
        },
      },
    },
    {
      updateShapeProperties: {
        objectId: id,
        shapeProperties: {
          shapeBackgroundFill: {
            solidFill: { color: { rgbColor: fill } },
          },
          outline: { propertyState: 'NOT_RENDERED' },
        },
        fields: 'shapeBackgroundFill.solidFill.color,outline.propertyState',
      },
    },
  ];
}

function buildSlideRequests(
  slide: BusinessPlanSlide,
  index: number
): Record<string, unknown>[] {
  const slideId = `veillance_slide_${index + 1}`;
  const isCover = index === 0;
  const bgColor = isCover ? COLORS.midnight : COLORS.alabaster;
  const primaryInk = isCover ? COLORS.white : COLORS.midnight;
  const secondaryInk = isCover ? COLORS.lightInk : COLORS.slate;
  const eyebrowColor = isCover ? COLORS.lightInk : COLORS.royal;

  const reqs: Record<string, unknown>[] = [
    {
      createSlide: {
        objectId: slideId,
        slideLayoutReference: { predefinedLayout: 'BLANK' },
      },
    },
    {
      updatePageProperties: {
        objectId: slideId,
        pageProperties: {
          pageBackgroundFill: {
            solidFill: { color: { rgbColor: bgColor } },
          },
        },
        fields: 'pageBackgroundFill.solidFill.color',
      },
    },
  ];

  // Top subtle accent bar
  reqs.push(
    ...filledBoxRequests({
      id: `${slideId}_bar`,
      slideId,
      x: 42,
      y: 26,
      w: 36,
      h: 3,
      fill: isCover ? COLORS.lightInk : COLORS.royal,
      shapeType: 'RECTANGLE',
    })
  );

  // Eyebrow + slide number
  reqs.push(
    ...textBoxRequests({
      id: `${slideId}_eyebrow`,
      slideId,
      x: 42,
      y: 34,
      w: 560,
      h: 20,
      text: slide.eyebrow,
      fontSize: 9,
      bold: true,
      color: eyebrowColor,
    })
  );

  reqs.push(
    ...textBoxRequests({
      id: `${slideId}_num`,
      slideId,
      x: 626,
      y: 34,
      w: 52,
      h: 20,
      text: `${slide.number} / 10`,
      fontSize: 9,
      bold: true,
      color: secondaryInk,
    })
  );

  // Main title
  reqs.push(
    ...textBoxRequests({
      id: `${slideId}_title`,
      slideId,
      x: 42,
      y: isCover ? 66 : 56,
      w: 636,
      h: isCover ? 54 : 52,
      text: slide.title,
      fontSize: isCover ? 36 : 21,
      bold: true,
      color: primaryInk,
    })
  );

  // Subtitle
  reqs.push(
    ...textBoxRequests({
      id: `${slideId}_sub`,
      slideId,
      x: 42,
      y: isCover ? 124 : 112,
      w: 636,
      h: 40,
      text: slide.subtitle,
      fontSize: isCover ? 13 : 11,
      color: secondaryInk,
    })
  );

  let cursorY = isCover ? 178 : 158;

  // Metrics row (3 crisp cards)
  if (slide.metrics && slide.metrics.length > 0) {
    const count = slide.metrics.length;
    const gap = 14;
    const cardW = (636 - gap * (count - 1)) / count;
    const cardH = 68;

    slide.metrics.forEach((metric, mIdx) => {
      const cardX = 42 + mIdx * (cardW + gap);
      reqs.push(
        ...filledBoxRequests({
          id: `${slideId}_mbg_${mIdx}`,
          slideId,
          x: cardX,
          y: cursorY,
          w: cardW,
          h: cardH,
          fill: isCover ? COLORS.royal : COLORS.white,
        })
      );
      reqs.push(
        ...textBoxRequests({
          id: `${slideId}_mlbl_${mIdx}`,
          slideId,
          x: cardX + 12,
          y: cursorY + 8,
          w: cardW - 24,
          h: 16,
          text: metric.label,
          fontSize: 9,
          color: isCover ? COLORS.lightInk : COLORS.slate,
        })
      );
      reqs.push(
        ...textBoxRequests({
          id: `${slideId}_mval_${mIdx}`,
          slideId,
          x: cardX + 12,
          y: cursorY + 24,
          w: cardW - 24,
          h: 24,
          text: metric.value,
          fontSize: 17,
          bold: true,
          color: isCover ? COLORS.white : COLORS.midnight,
        })
      );
      if (metric.note) {
        reqs.push(
          ...textBoxRequests({
            id: `${slideId}_mnote_${mIdx}`,
            slideId,
            x: cardX + 12,
            y: cursorY + 48,
            w: cardW - 24,
            h: 16,
            text: metric.note,
            fontSize: 8,
            color: isCover ? COLORS.lightInk : COLORS.slate,
          })
        );
      }
    });

    cursorY += cardH + 16;
  }

  // Table block (BOM / Investment / 3-Year Financials)
  if (slide.table) {
    const tableId = `${slideId}_tbl`;
    const rows = 1 + slide.table.rows.length;
    const cols = slide.table.headers.length;
    const tableH = Math.min(200, rows * 24);

    reqs.push({
      createTable: {
        objectId: tableId,
        elementProperties: {
          pageObjectId: slideId,
          size: {
            width: { magnitude: 636, unit: 'PT' },
            height: { magnitude: tableH, unit: 'PT' },
          },
          transform: {
            scaleX: 1,
            scaleY: 1,
            translateX: 42,
            translateY: cursorY,
            unit: 'PT',
          },
        },
        rows,
        columns: cols,
      },
    });

    // Header row background
    reqs.push({
      updateTableCellProperties: {
        objectId: tableId,
        tableRange: {
          location: { rowIndex: 0, columnIndex: 0 },
          rowSpan: 1,
          columnSpan: cols,
        },
        tableCellProperties: {
          tableCellBackgroundFill: {
            solidFill: { color: { rgbColor: COLORS.midnight } },
          },
        },
        fields: 'tableCellBackgroundFill.solidFill.color',
      },
    });

    slide.table.headers.forEach((headerText, cIdx) => {
      reqs.push(
        {
          insertText: {
            objectId: tableId,
            cellLocation: { rowIndex: 0, columnIndex: cIdx },
            insertionIndex: 0,
            text: headerText,
          },
        },
        {
          updateTextStyle: {
            objectId: tableId,
            cellLocation: { rowIndex: 0, columnIndex: cIdx },
            style: {
              fontFamily: 'Plus Jakarta Sans',
              fontSize: { magnitude: 9, unit: 'PT' },
              bold: true,
              foregroundColor: { opaqueColor: { rgbColor: COLORS.white } },
            },
            textRange: { type: 'ALL' },
            fields: 'fontFamily,fontSize,bold,foregroundColor',
          },
        }
      );
    });

    slide.table.rows.forEach((rowCells, rIdx) => {
      const targetRow = rIdx + 1;
      const isHighlightRow =
        rIdx === slide.table!.rows.length - 1 &&
        (rowCells[0].includes('TOTAL') || rowCells[0].includes('EBITDA'));

      if (isHighlightRow || rIdx % 2 === 1) {
        reqs.push({
          updateTableCellProperties: {
            objectId: tableId,
            tableRange: {
              location: { rowIndex: targetRow, columnIndex: 0 },
              rowSpan: 1,
              columnSpan: cols,
            },
            tableCellProperties: {
              tableCellBackgroundFill: {
                solidFill: {
                  color: {
                    rgbColor: isHighlightRow ? COLORS.softBlue : COLORS.white,
                  },
                },
              },
            },
            fields: 'tableCellBackgroundFill.solidFill.color',
          },
        });
      }

      rowCells.forEach((cellText, cIdx) => {
        reqs.push(
          {
            insertText: {
              objectId: tableId,
              cellLocation: { rowIndex: targetRow, columnIndex: cIdx },
              insertionIndex: 0,
              text: cellText,
            },
          },
          {
            updateTextStyle: {
              objectId: tableId,
              cellLocation: { rowIndex: targetRow, columnIndex: cIdx },
              style: {
                fontFamily: 'Plus Jakarta Sans',
                fontSize: { magnitude: 8.5, unit: 'PT' },
                bold: isHighlightRow || cIdx === 0,
                foregroundColor: { opaqueColor: { rgbColor: COLORS.midnight } },
              },
              textRange: { type: 'ALL' },
              fields: 'fontFamily,fontSize,bold,foregroundColor',
            },
          }
        );
      });
    });

    cursorY += tableH + 14;
  }

  // Bullets block
  if (slide.bullets && slide.bullets.length > 0) {
    const bulletText = slide.bullets.map((b) => `•  ${b}`).join('\n\n');
    const availableH = Math.max(70, 358 - cursorY);
    reqs.push(
      ...textBoxRequests({
        id: `${slideId}_bullets`,
        slideId,
        x: 42,
        y: cursorY,
        w: 636,
        h: availableH,
        text: bulletText,
        fontSize: slide.metrics ? 10.5 : 11.5,
        color: primaryInk,
      })
    );
  }

  // Footnote / brand footer
  reqs.push(
    ...textBoxRequests({
      id: `${slideId}_foot`,
      slideId,
      x: 42,
      y: 372,
      w: 636,
      h: 22,
      text:
        slide.footnote ??
        'Veillance · Prévenir la chute, sans jamais filmer · Boîtier 499 € + Bipeur OLED 49 €',
      fontSize: 8,
      color: secondaryInk,
    })
  );

  return reqs;
}

export interface CreatedDeckResult {
  presentationId: string;
  url: string;
  title: string;
  slideCount: number;
}

export async function createVeillanceGoogleSlidesDeck(
  accessToken: string,
  customTitle?: string
): Promise<CreatedDeckResult> {
  const title = customTitle?.trim() || BUSINESS_PLAN_META.deckTitle;

  const createRes = await fetch('https://slides.googleapis.com/v1/presentations', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title }),
  });

  if (!createRes.ok) {
    const errPayload = await createRes.json().catch(() => null);
    const msg =
      errPayload?.error?.message ||
      `Erreur Google Slides (${createRes.status}) lors de la création.`;
    throw new Error(msg);
  }

  const created = (await createRes.json()) as {
    presentationId: string;
    slides?: { objectId: string }[];
  };

  const presentationId = created.presentationId;
  const initialSlideId = created.slides?.[0]?.objectId;

  const requests: Record<string, unknown>[] = [];
  BUSINESS_PLAN_SLIDES.forEach((slide, idx) => {
    requests.push(...buildSlideRequests(slide, idx));
  });

  if (initialSlideId) {
    requests.push({
      deleteObject: { objectId: initialSlideId },
    });
  }

  const batchRes = await fetch(
    `https://slides.googleapis.com/v1/presentations/${presentationId}:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ requests }),
    }
  );

  if (!batchRes.ok) {
    const errPayload = await batchRes.json().catch(() => null);
    const msg =
      errPayload?.error?.message ||
      `Erreur Google Slides (${batchRes.status}) lors du remplissage des diapositives.`;
    throw new Error(msg);
  }

  return {
    presentationId,
    url: `https://docs.google.com/presentation/d/${presentationId}/edit`,
    title,
    slideCount: BUSINESS_PLAN_SLIDES.length,
  };
}
