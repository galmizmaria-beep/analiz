from pathlib import Path
p=Path(__file__).parent
html=(p/'editor-shell.html').read_text()
html=html.replace('<!--CSS-->',(p/'editor.css').read_text())
for label,file in [('MODEL','model.js'),('RUNTIME','runtime.js'),('EDITOR','editor.js')]:
    source=(p/file).read_text()
    assert '</script' not in source.lower(),file
    assert '<!--'+label+'-->' in html,label
    html=html.replace('<!--'+label+'-->','<script>\n'+source+'\n</script>')
(p/'index.html').write_text(html)
print(len(html.encode()),'bytes')
