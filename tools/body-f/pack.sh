python3 bake.py && python3 - <<'P'
import base64
b=lambda f:base64.b64encode(open(f,'rb').read()).decode()
open('site/body-data.js','w').write('// Геометрія, скелет і карта м\'язів. Основа: MakeHuman base mesh (CC0). Формат описано в body.js\nexport const meta='+open('out/body.json').read()+';\nexport const mesh="'+b('out/body.bin')+'";\nexport const mask="data:image/png;base64,'+b('out/mask.png')+'";\nexport const height="data:image/webp;base64,'+b('out/height.webp')+'";\n')
P
