const ASSETS_START_MARKER = '<!--WAGNER_ASSETS_START-->';
const ASSETS_END_MARKER = '<!--WAGNER_ASSETS_END-->';
const PORTRAITS_START_MARKER = '<!--WAGNER_PORTRAITS_START-->';
const PORTRAITS_END_MARKER = '<!--WAGNER_PORTRAITS_END-->';
const SEED_START_MARKER = '<!--EL_COLOSO_SEED_START-->';
const SEED_END_MARKER = '<!--EL_COLOSO_SEED_END-->';

function replaceMarkedSection(
  html: string,
  startMarker: string,
  endMarker: string,
  replacementBlock: string,
): string {
  const startIdx = html.indexOf(startMarker);
  const endIdx = html.indexOf(endMarker);
  let cleaned = html;
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    cleaned =
      html.slice(0, startIdx) + html.slice(endIdx + endMarker.length);
  }
  const headCloseIdx = cleaned.indexOf('</head>');
  if (headCloseIdx === -1) {
    return cleaned;
  }
  return (
    cleaned.slice(0, headCloseIdx) +
    replacementBlock +
    '\n  ' +
    cleaned.slice(headCloseIdx)
  );
}

function buildMarkedScript(
  startMarker: string,
  endMarker: string,
  globalVarName: string,
  payload: unknown,
): string {
  const serialized = JSON.stringify(payload).replace(/</g, '\\u003c');
  return (
    startMarker +
    '<scr' +
    'ipt>window.' +
    globalVarName +
    '=' +
    serialized +
    ';</scr' +
    'ipt>' +
    endMarker
  );
}

export function injectStandalonePayloads(
  htmlContent: string,
  options: {
    assets?: Record<string, string>;
    portraits?: Record<string, string>;
    backup?: unknown;
  },
): string {
  let nextHtml = htmlContent;

  if (options.assets && Object.keys(options.assets).length > 0) {
    nextHtml = replaceMarkedSection(
      nextHtml,
      ASSETS_START_MARKER,
      ASSETS_END_MARKER,
      buildMarkedScript(
        ASSETS_START_MARKER,
        ASSETS_END_MARKER,
        '__WAGNER_ASSETS__',
        options.assets,
      ),
    );
  }

  if (options.portraits && Object.keys(options.portraits).length > 0) {
    nextHtml = replaceMarkedSection(
      nextHtml,
      PORTRAITS_START_MARKER,
      PORTRAITS_END_MARKER,
      buildMarkedScript(
        PORTRAITS_START_MARKER,
        PORTRAITS_END_MARKER,
        '__WAGNER_PORTRAITS__',
        options.portraits,
      ),
    );
  }

  if (options.backup !== undefined) {
    nextHtml = replaceMarkedSection(
      nextHtml,
      SEED_START_MARKER,
      SEED_END_MARKER,
      buildMarkedScript(
        SEED_START_MARKER,
        SEED_END_MARKER,
        '__EL_COLOSO_INITIAL_BACKUP__',
        options.backup,
      ),
    );
  }

  return nextHtml;
}
