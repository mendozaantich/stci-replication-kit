#!/usr/bin/env bash
# three-pass build of STCI ES, STCI EN and the Stage 2 compendium
set -uo pipefail; cd "$(dirname "$0")"
one() { js=$1; base=$2; keys=$3; pj=$4; xi=$5; xo=$6
  for pass in 1 2 3 4; do
    node $js > /dev/null || exit 1
    soffice --headless --convert-to pdf "$base.docx" > /dev/null 2>&1
    python3 pages.py "$base.pdf" $keys $pj > /tmp/pm_$pass.txt; python3 xref.py "$base.pdf" $xi $pj $xo > /tmp/px_$pass.txt; cat $pj $xo > /tmp/pj_$pass.json
  done
  cmp -s /tmp/pj_3.json /tmp/pj_4.json && st=stable || st=CHANGED
  echo "$base: $(pdfinfo $base.pdf | grep Pages | tr -s ' ') · map $st · $(cut -c1-200 /tmp/pm_4.txt)\n  $(cat /tmp/px_4.txt)"
}
[ "${1:-all}" = e2 ] || one umtp_stci_article_content_es_v13.js UMTP_STCI_articulo_v1.3_borrador_es stci_es_keys.json stci_es_pages.json stci_es_xref_in.json stci_es_xref.json
[ "${1:-all}" = e2 ] || one umtp_stci_article_content_en_v13.js UMTP_STCI_article_v1.3_draft_en stci_en_keys.json stci_en_pages.json stci_en_xref_in.json stci_en_xref.json
[ "${1:-all}" = stci ] || one umtp_stage2_reserve_content_es.js UMTP_Reserva_Etapa2_compendio_v1.6_es index_keys.json pages.json e2_xref_in.json e2_xref.json
