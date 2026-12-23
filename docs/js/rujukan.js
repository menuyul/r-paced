/* Rujukan ilmiah nyata dari Crossref (tanpa AI, tanpa kunci). Yang dikirim hanya kata kunci topik. */
const URL_API = 'https://api.crossref.org/works';
const bersih = s => String(s || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

export const bacaKarya = x => {
  const orang = (x.author || []).map(a => a.family || a.name).filter(Boolean);
  return {
    judul: bersih(x.title?.[0]), doi: x.DOI, url: `https://doi.org/${encodeURI(x.DOI || '')}`,
    penulis: orang.length > 3 ? `${orang[0]} dkk.` : orang.join(', '),
    tahun: x.issued?.['date-parts']?.[0]?.[0] || '', wadah: bersih(x['container-title']?.[0])
  };
};

export async function cariRujukan(topik) {
  const kunci = (topik.kata_kunci?.length ? topik.kata_kunci : [topik.judul]).slice(0, 3);
  const hasil = await Promise.allSettled(kunci.map(async q => {
    const p = new URLSearchParams({
      'query.bibliographic': q, filter: 'from-pub-date:2019,type:journal-article', rows: '4',
      select: 'DOI,title,author,issued,container-title'
    });
    const res = await fetch(`${URL_API}?${p}`, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(String(res.status));
    return (await res.json()).message.items.map(bacaKarya);
  }));
  const baik = hasil.filter(h => h.status === 'fulfilled');
  if (!baik.length) throw new Error('jaringan');
  const unik = new Map();
  baik.flatMap(h => h.value).forEach(k => { if (k.doi && k.judul) unik.set(k.doi.toLowerCase(), k); });
  return [...unik.values()].slice(0, 8);
}
