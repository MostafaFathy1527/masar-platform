"""Build a module the way a client's Word file reads after 'save as text': one language,
headings, a case study, numbered questions, and the answer key with explanations at the
END of the file (not under each question). Our own samples only.

  python make_word_module.py <sample dir> <En|Ar> <out stem> [--planted]
writes <out stem>.docx; turn it to text with: textutil -convert txt <out stem>.docx
"""
import copy, json, sys
from pathlib import Path
from docx import Document

L = {'En': dict(case='Case study', choose='If you choose', result='Result', q='Question',
                key='Answer key and explanations', ans='Correct answer', why='Explanation',
                ex='Worked example', pts='Key points', ok='Correct.', no='Incorrect.',
                neg='Which of the following is NOT true?'),
     'Ar': dict(case='دراسة حالة', choose='إذا اخترت', result='النتيجة', q='السؤال',
                key='مفتاح الإجابات والتعليل', ans='الإجابة الصحيحة', why='التعليل',
                ex='مثال محلول', pts='أهم النقاط', ok='صحيح.', no='خطأ.',
                neg='أيّ مما يلي ليس صحيحًا؟')}


def plant(lesson, bank, lang):
    lesson, bank, w = copy.deepcopy(lesson), copy.deepcopy(bank), L[lang]
    used = [b['payload']['itemRef'] for bl in lesson['blocks'].values() for b in bl or []
            if b.get('type') == 'knowledge_check']
    items = {i['key']: i for i in bank['items']}
    a, b = items[used[0]], items[used[1]]
    c = items[used[2]] if len(used) > 2 else b   # two-question samples: 2 and 3 share one
    right = next(o for o in a['options'] if o['isCorrect'])
    wrong = next(o for o in a['options'] if not o['isCorrect'])
    right['isCorrect'], wrong['isCorrect'] = False, True          # 1 wrong key
    b['stem' + lang] = w['neg']                                    # 2 negative stem, old key
    for o in c['options']:                                         # 3 feedback explains nothing
        o['feedback' + lang] = w['ok'] if o['isCorrect'] else w['no']
    for bl in lesson['blocks'].values():                           # 4 consequences rotated
        for blk in bl or []:
            if blk.get('type') == 'scenario':
                ds = blk['payload']['decisions']
                cons = [d['consequence' + lang] for d in ds]
                for d, x in zip(ds, cons[1:] + cons[:1]):
                    d['consequence' + lang] = x
    return lesson, bank


def build(lesson, bank, lang, out):
    w, doc, items = L[lang], Document(), {i['key']: i for i in bank['items']}
    g = lambda p, k: (p.get(k + lang) or '').strip()
    doc.add_heading(lesson.get('title' + lang, ''), 0)
    keyed, n = [], 0
    for blocks in lesson['blocks'].values():
        for b in blocks or []:
            t, p = b.get('type'), b.get('payload') or {}
            if t == 'heading':
                doc.add_heading(g(p, 'text'), 1)
            elif t in ('rich_text', 'job_tip', 'callout'):
                doc.add_paragraph(g(p, 'md'))
            elif t == 'definition_card':
                doc.add_paragraph(f"{g(p, 'term')}: {g(p, 'def')}")
            elif t == 'takeaways':
                doc.add_heading(w['pts'], 2)
                for x in p.get('items' + lang, []):
                    doc.add_paragraph(x, style='List Bullet')
            elif t == 'worked_example':
                doc.add_heading(w['ex'], 2)
                doc.add_paragraph(g(p, 'prompt'))
                for s in p.get('steps', []):
                    doc.add_paragraph(f"{g(s, 'show')} ({g(s, 'why')})", style='List Number')
                doc.add_paragraph(g(p, 'answer'))
            elif t == 'scenario':
                doc.add_heading(w['case'], 2)
                doc.add_paragraph(g(p, 'situation'))
                tb = doc.add_table(rows=0, cols=2)
                for d in p.get('decisions', []):
                    r = tb.add_row().cells
                    r[0].text = f"{w['choose']}: {g(d, 'option')}"
                    r[1].text = f"{w['result']}: {g(d, 'consequence')}"
            elif t == 'knowledge_check' and p.get('itemRef') in items:
                it = items[p['itemRef']]
                n += 1
                doc.add_paragraph(f"{w['q']} {n}. {g(it, 'stem')}")
                for j, o in enumerate(it['options']):
                    doc.add_paragraph(f"{'abcdefg'[j]}. {g(o, 'text')}")
                keyed.append((n, it))
    doc.add_heading(w['key'], 1)
    for n, it in keyed:
        right = ', '.join('abcdefg'[j] for j, o in enumerate(it['options']) if o['isCorrect'])
        doc.add_paragraph(f"{w['q']} {n}. {w['ans']}: {right}")
        for j, o in enumerate(it['options']):
            doc.add_paragraph(f"{w['why']} ({'abcdefg'[j]}): {g(o, 'feedback')}")
    doc.save(out + '.docx')


if __name__ == '__main__':
    src, lang, out = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
    lesson = json.loads((src / 'lesson.json').read_text(encoding='utf-8'))
    bank = json.loads((src / 'items.json').read_text(encoding='utf-8'))
    if '--planted' in sys.argv:
        lesson, bank = plant(lesson, bank, lang)
    build(lesson, bank, lang, out)
