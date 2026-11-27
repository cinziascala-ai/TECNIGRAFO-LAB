import type {
  ProjectionType,
  StandardExerciseKind,
  StandardExercisePayload,
} from '../src/geometry/schema.ts';
import type { ExternalReference } from '../src/geometry/types.ts';

const HEADERS = {
  'User-Agent': 'TecnigrafoApp/1.0 (Educational Technical Drawing)',
};

const POLYGON_SIDES_MAP: Array<[string, number]> = [
  ['triangolo', 3],
  ['quadrato', 4],
  ['pentagono', 5],
  ['esagono', 6],
  ['ettagono', 7],
  ['ottagono', 8],
  ['ennagono', 9],
  ['decagono', 10],
  ['dodecagono', 12],
];

/**
 * Mappa un titolo/descrizione recuperato da API esterne (Wikipedia, Wikimedia, Wikidata)
 * nello schema JSON standardizzato dell'applicazione.
 */
export function mapExternalRecordToStandardPayload(params: {
  title: string;
  description: string;
  provider: StandardExercisePayload['sourceApi']['provider'];
  externalId?: string;
  url?: string;
}): StandardExercisePayload {
  const text = `${params.title} ${params.description}`.toLowerCase();

  let kind: StandardExerciseKind = 'poligono-lato';
  let tipoProiezione: ProjectionType = 'piana';
  let solido: StandardExercisePayload['geometry']['solido'];
  let motivo: StandardExercisePayload['geometry']['motivo'];
  let numeroLati: number | undefined;
  let latoMm: number | undefined;
  let raggioMm: number | undefined;

  if (text.includes('proiezion') || text.includes('monge') || text.includes('ortogonal')) {
    kind = 'proiezione-ortogonale';
    tipoProiezione = 'ortogonale';
    if (text.includes('piramide')) solido = 'piramide';
    else if (text.includes('cilindr')) solido = 'cilindro';
    else if (text.includes('esagon')) solido = 'prisma-esagonale';
    else solido = 'parallelepipedo';
  } else if (
    text.includes('assonometria') ||
    text.includes('isometrica') ||
    text.includes('cavaliera') ||
    text.includes('monometrica')
  ) {
    kind = 'assonometria';
    tipoProiezione = text.includes('cavaliera')
      ? 'cavaliera'
      : text.includes('monometrica')
      ? 'monometrica'
      : 'isometrica';
    if (text.includes('piramide')) solido = 'piramide';
    else if (text.includes('esagon')) solido = 'prisma-esagonale';
    else if (text.includes('gradin') || text.includes('mensola')) solido = 'solido-l';
    else solido = 'parallelepipedo';
  } else if (
    text.includes('roson') ||
    text.includes('fiore della vita') ||
    text.includes('stella') ||
    text.includes('ottagramma') ||
    text.includes('dodecagramma') ||
    text.includes('spirale')
  ) {
    kind = 'motivo-decorativo';
    if (text.includes('8') || text.includes('ottagramma')) motivo = 'stella-8';
    else if (text.includes('12') || text.includes('dodecagramma')) motivo = 'stella-12';
    else if (text.includes('spirale')) motivo = 'spirale-4';
    else motivo = 'rosetta-6';
    raggioMm = motivo === 'rosetta-6' ? 30 : 55;
  } else {
    for (const [name, sides] of POLYGON_SIDES_MAP) {
      if (text.includes(name)) {
        numeroLati = sides;
        break;
      }
    }
    if (!numeroLati) numeroLati = 6;

    if (text.includes('inscritt') || text.includes('circonferenza') || text.includes('raggio')) {
      kind = 'poligono-circonferenza';
      raggioMm = 55;
    } else {
      kind = 'poligono-lato';
      latoMm = numeroLati >= 7 ? 35 : numeroLati === 6 ? 45 : 50;
    }
  }

  const slug = params.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  return {
    schemaVersion: '1.0',
    id: `ext-${params.provider}-${slug || 'esercizio'}`,
    title: params.title,
    description: params.description || 'Esercizio recuperato da archivio esterno e normalizzato.',
    sourceApi: {
      provider: params.provider,
      externalId: params.externalId,
      url: params.url,
    },
    kind,
    geometry: {
      tipoProiezione,
      ...(latoMm ? { latoMm } : {}),
      ...(raggioMm ? { raggioMm } : {}),
      ...(numeroLati ? { numeroLati } : {}),
      ...(solido ? { solido } : {}),
      ...(motivo ? { motivo } : {}),
    },
  };
}

export async function fetchExternalArchiveReference(
  topic: string
): Promise<ExternalReference> {
  const cleanTopic = topic.trim();
  const wikiTitle = encodeURIComponent(cleanTopic.replace(/\s+/g, '_'));

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    const summaryUrl = `https://it.wikipedia.org/api/rest_v1/page/summary/${wikiTitle}`;
    const summaryRes = await fetch(summaryUrl, {
      headers: HEADERS,
      signal: controller.signal,
    });

    let title = cleanTopic;
    let summary = '';
    let pageUrl: string | null = null;
    const images: ExternalReference['images'] = [];

    if (summaryRes.ok) {
      const data = (await summaryRes.json()) as {
        title?: string;
        extract?: string;
        content_urls?: { desktop?: { page?: string } };
        thumbnail?: { source?: string };
      };
      title = data.title || cleanTopic;
      summary = data.extract || '';
      pageUrl = data.content_urls?.desktop?.page || null;
      if (data.thumbnail?.source) {
        images.push({
          title,
          url: data.thumbnail.source,
          descriptionUrl: pageUrl || summaryUrl,
        });
      }
    }

    const commonsUrl =
      `https://commons.wikimedia.org/w/api.php?action=query&generator=search` +
      `&gsrsearch=${encodeURIComponent(cleanTopic + ' geometry OR polygon OR axonometric OR descriptive')}` +
      `&gsrnamespace=6&gsrlimit=4&prop=imageinfo&iiprop=url|mime&iiurlwidth=480&format=json&origin=*`;

    const commonsRes = await fetch(commonsUrl, {
      headers: HEADERS,
      signal: controller.signal,
    });

    if (commonsRes.ok) {
      const commonsData = (await commonsRes.json()) as {
        query?: {
          pages?: Record<
            string,
            {
              title?: string;
              imageinfo?: Array<{
                thumburl?: string;
                url?: string;
                descriptionurl?: string;
              }>;
            }
          >;
        };
      };
      const pages = Object.values(commonsData.query?.pages || {});
      for (const pg of pages) {
        const info = pg.imageinfo?.[0];
        if (!info) continue;
        const imgUrl = info.thumburl || info.url;
        if (imgUrl && !images.some((i) => i.url === imgUrl)) {
          images.push({
            title: (pg.title || 'Schema tecnico').replace(/^File:/, ''),
            url: imgUrl,
            descriptionUrl: info.descriptionurl || imgUrl,
          });
        }
      }
    }

    if (!summary && images.length === 0) {
      throw new Error(`Nessuna voce trovata negli archivi per "${cleanTopic}".`);
    }

    return {
      topic: cleanTopic,
      title,
      summary: summary || 'Risorsa grafica recuperata da Wikimedia Commons.',
      pageUrl,
      images: images.slice(0, 4),
      source: summary ? 'wikipedia-it' : 'wikimedia-commons',
    };
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Interroga in parallelo Wikipedia IT Search API e Wikidata Entities API
 * per recuperare argomenti/esercizi di disegno tecnico e mapparli nello Schema JSON Standard.
 */
export async function queryExternalExercisePayloads(
  query: string
): Promise<StandardExercisePayload[]> {
  const q = query.trim();
  if (!q) return [];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    const wikiSearchUrl =
      `https://it.wikipedia.org/w/api.php?action=query&list=search` +
      `&srsearch=${encodeURIComponent(q + ' geometria')}` +
      `&srlimit=4&format=json&origin=*`;

    const wikidataUrl =
      `https://www.wikidata.org/w/api.php?action=wbsearchentities` +
      `&search=${encodeURIComponent(q)}` +
      `&language=it&limit=3&format=json&origin=*`;

    const [wikiRes, wdRes] = await Promise.allSettled([
      fetch(wikiSearchUrl, { headers: HEADERS, signal: controller.signal }),
      fetch(wikidataUrl, { headers: HEADERS, signal: controller.signal }),
    ]);

    const payloads: StandardExercisePayload[] = [];
    const seen = new Set<string>();

    if (wikiRes.status === 'fulfilled' && wikiRes.value.ok) {
      const data = (await wikiRes.value.json()) as {
        query?: {
          search?: Array<{ pageid: number; title: string; snippet?: string }>;
        };
      };
      for (const item of data.query?.search ?? []) {
        const cleanSnippet = (item.snippet || '').replace(/<[^>]+>/g, '');
        const key = item.title.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        payloads.push(
          mapExternalRecordToStandardPayload({
            title: item.title,
            description: cleanSnippet,
            provider: 'wikipedia-it',
            externalId: String(item.pageid),
            url: `https://it.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/\s+/g, '_'))}`,
          })
        );
      }
    }

    if (wdRes.status === 'fulfilled' && wdRes.value.ok) {
      const data = (await wdRes.value.json()) as {
        search?: Array<{ id: string; label?: string; description?: string; concepturi?: string }>;
      };
      for (const item of data.search ?? []) {
        const title = item.label || item.id;
        const key = title.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        payloads.push(
          mapExternalRecordToStandardPayload({
            title,
            description: item.description || 'Entità geometrica Wikidata',
            provider: 'wikidata',
            externalId: item.id,
            url: item.concepturi,
          })
        );
      }
    }

    return payloads.slice(0, 6);
  } finally {
    clearTimeout(timeout);
  }
}
