#!/usr/bin/env python3
"""Valida el contenido de Meollo: JSON, rango de palabras, ids únicos, casos enlazados."""
import json, os, sys

CONTENT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'content')
books = json.load(open(os.path.join(CONTENT, 'index.json')))['libros']
problems, tot, casos = [], 0, 0

for bid in books:
    p = os.path.join(CONTENT, bid + '.json')
    try:
        d = json.load(open(p))
    except Exception as e:
        problems.append(f'{bid}: JSON inválido: {e}'); continue
    ids, bc, bcas = set(), 0, 0
    for cap in d['capitulos']:
        ts, cs = cap.get('tarjetas', []), cap.get('casos', [])
        cids = set(c.get('id') for c in cs)
        for t in ts:
            bc += 1
            w = len(t['texto'].split())
            if not (40 <= w <= 110):
                problems.append(f'{bid}/{t.get("id")}: {w} palabras (fuera de 40-110)')
            if t.get('id') in ids:
                problems.append(f'{bid}: id de tarjeta duplicado {t.get("id")}')
            ids.add(t.get('id'))
            if t.get('casoId') and t['casoId'] not in cids:
                problems.append(f'{bid}/{t.get("id")}: casoId huérfano "{t["casoId"]}"')
        bcas += len(cs)
    tot += bc; casos += bcas
    empty = [c['id'] for c in d['capitulos'] if not c.get('tarjetas')]
    flag = f'  (vacíos: {", ".join(empty)})' if empty else ''
    print(f'{bid:20} tarjetas={bc:3} casos={bcas:2}{flag}')

print(f'\nTOTAL: {tot} tarjetas, {casos} casos, {len(books)} libros')
if problems:
    print(f'\n{len(problems)} PROBLEMAS:')
    for x in problems:
        print('  -', x)
    sys.exit(1)
print('Sin problemas.')
