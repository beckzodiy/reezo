/**
 * The cars are photos that other people have put under a free licence. They were cut out and put into a studio
 * look, with another number plate, for some also with another badge or paint. A picture made from a CC BY-SA
 * photo is under the same licence.
 */
interface Credit {
  author: string;
  licence: string;
  /** Name of the photo on Wikimedia Commons */
  file: string;
}

const CREDITS: Record<string, Credit> = {
  "malibu-2-silver": { author: "Kevauto", licence: "CC BY-SA 4.0", file: "2017 Chevrolet Malibu Premier 2.0L front 4.18.19.jpg" },
  "captiva-red": { author: "Autosdeprimera", licence: "CC BY 3.0", file: "Chevrolet Captiva 2020 (Colombia) front view 5.png" },
  "tracker-white": { author: "Maxi-Napo-99", licence: "CC BY 4.0", file: "2023 Chevrolet Tracker 1.2 Premier.jpg" },
  "onix-white": { author: "User3204", licence: "CC BY-SA 4.0", file: "2020 SAIC-GM Chevrolet Onix sedan.jpg" },
  "cobalt-graphite": { author: "Milhouse35", licence: "CC BY-SA 3.0", file: "Chevrolet Cobalt 2013 in Russia.JPG" },
  "gentra-red": { author: "Throwawayacc222", licence: "CC0 1.0", file: "2014 Daewoo Gentra CDX red front.jpg" },
  "gentra-black": { author: "Throwawayacc222", licence: "CC0 1.0", file: "2016 Ravon Gentra (XWB) black front.jpg" },
  "nexia-3-blue": { author: "Throwawayacc222", licence: "CC0 1.0", file: "2016 Ravon Nexia R3 grey front far.jpg" },
  "nexia-3-graphite": { author: "Throwawayacc222", licence: "CC0 1.0", file: "2016 Ravon Nexia R3 grey front far.jpg" },
  "lacetti-white": { author: "Jeremy", licence: "CC BY 2.0", file: "2008 Holden Viva (JF MY09) sedan (21974412059).jpg" },
  "nexia-2-champagne": { author: "Milhouse35", licence: "CC BY-SA 3.0", file: "Daewoo Nexia 2008.JPG" },
  "nexia-1-green": { author: "Ilya Plekhanov", licence: "CC BY-SA 4.0", file: "Daewoo Nexia in Tashkent 01.jpg" },
  "nexia-1-cherry": { author: "Ilya Plekhanov", licence: "CC BY-SA 4.0", file: "Daewoo Nexia in Tashkent 01.jpg" },
};

/** Who took the photo behind a picture, with links to the photo and to its licence */
export function getCredit(item: string, variant: string) {
  const credit = CREDITS[`${item}-${variant}`];
  if (!credit) return null;
  const [, kind, version] = credit.licence.match(/^CC ?(\S+) (\S+)$/)!;
  return {
    ...credit,
    photoUrl: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(credit.file.replace(/ /g, "_"))}`,
    licenceUrl: `https://creativecommons.org/${kind === "0" ? "publicdomain/zero" : `licenses/${kind.toLowerCase()}`}/${version}/`,
  };
}
